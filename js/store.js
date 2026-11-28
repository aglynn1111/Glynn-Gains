// App state, persistence (IndexedDB) and domain operations.
import { BUILTIN_EXERCISES, slug } from './data/exercises.js';
import { DEFAULT_TEMPLATES, V1_PREFILLED } from './data/templates.js';
import { nextWeights, fill, recordKey } from './logic/progression.js';

const DB_NAME = 'glynn-gains';
const KEY = 'state';

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const now = () => Date.now();

function defaultState() {
  const t = now();
  const templates = {};
  for (const tpl of DEFAULT_TEMPLATES) templates[tpl.id] = { ...structuredClone(tpl), updatedAt: t };
  return {
    version: 4,
    settings: {
      updatedAt: t,
      rotation: { primary: 3, secondaryMin: 4, secondaryMax: 4, tertiaryMin: 5, tertiaryMax: 5 },
      rest: { primary: 180, secondary: 120, tertiary: 90 },
      lastUpperFocus: 'chest',
      nextSession: 'shoulders', // 'shoulders' | 'chest' | 'lower'
      strengthIncrement: 2.5,
      showE1rm: true,
    },
    exercises: {}, // custom exercises and user edits of built-ins, keyed by id
    templates,
    sessions: {},
    activeSessionId: null,
  };
}

// ---------------------------------------------------------------- storage
function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore('kv');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function idbGet(key) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const r = db.transaction('kv').objectStore('kv').get(key);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
async function idbSet(key, value) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('kv', 'readwrite');
    tx.objectStore('kv').put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// ---------------------------------------------------------------- store
let state = null;
const listeners = new Set();
let saveTimer = null;

export const getState = () => state;
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function emit() {
  for (const fn of listeners) fn(state);
}

export async function load() {
  let saved = null;
  try {
    saved = await idbGet(KEY);
  } catch (e) {
    console.warn('IndexedDB unavailable, using memory only', e);
  }
  state = saved ? migrate(saved) : defaultState();
  if (needsSave) { needsSave = false; persist(); }
  return state;
}

function migrate(s) {
  const d = defaultState();
  s.settings = { ...d.settings, ...s.settings, rotation: { ...d.settings.rotation, ...(s.settings?.rotation || {}) }, rest: { ...d.settings.rest, ...(s.settings?.rest || {}) } };
  s.exercises ||= {};
  s.templates ||= d.templates;
  s.sessions ||= {};
  if ((s.version || 1) < 2) upgradeToV2(s);
  if (s.version < 3) upgradeToV3(s);
  if (s.version < 4) upgradeToV4(s);
  return s;
}

/**
 * Version 2: the user chooses every exercise. Clear the exercises that
 * version 1 pre-filled (leaving any the user picked), drop rotation
 * suggestion lists, and set cycles to 3 / 6 / 6 sessions.
 */
function upgradeToV2(s) {
  const t = now();
  const groups = {};
  for (const tpl of DEFAULT_TEMPLATES) for (const sl of tpl.slots) groups[sl.id] = sl.group;
  for (const tpl of Object.values(s.templates)) {
    for (const sl of tpl.slots || []) {
      if (V1_PREFILLED[sl.id] && sl.exerciseId === V1_PREFILLED[sl.id]) {
        sl.exerciseId = null;
        sl.used = 0;
      }
      delete sl.pool;
      sl.group ||= groups[sl.id] || builtinById[sl.exerciseId]?.group || s.exercises[sl.exerciseId]?.group || 'chest';
    }
    tpl.updatedAt = t;
  }
  const r = s.settings.rotation;
  if (r.secondaryMin === 6 && r.secondaryMax === 7 && r.tertiaryMin === 7 && r.tertiaryMax === 8) {
    s.settings.rotation = { primary: r.primary, secondaryMin: 4, secondaryMax: 4, tertiaryMin: 5, tertiaryMax: 5 };
  }
  s.settings.nextSession ||= 'shoulders';
  if (s.settings.nextSession === 'shoulders') s.settings.lastUpperFocus = 'chest';
  s.settings.updatedAt = t;
  s.version = 2;
  needsSave = true;
}
let needsSave = false;

/** Version 4: sessions are just Upper and Lower; the back-led day is removed. */
function upgradeToV4(s) {
  const t = now();
  const names = { 'upper-chest': 'Upper', 'upper-shoulders': 'Upper', lower: 'Lower' };
  for (const tpl of Object.values(s.templates)) {
    if (names[tpl.id]) tpl.name = names[tpl.id];
    if (tpl.id === 'upper-back') tpl.deleted = true;
    for (const sl of tpl.slots || []) {
      if (/: primary strength$/.test(sl.label)) sl.label = 'Primary strength';
      if (sl.label === 'Shoulders: tertiary') sl.label = 'Shoulders';
    }
    tpl.updatedAt = t;
  }
  for (const ses of Object.values(s.sessions)) {
    if (/^Upper/.test(ses.name || '')) ses.name = 'Upper';
    if (/^Lower/.test(ses.name || '')) ses.name = 'Lower';
  }
  s.version = 4;
  needsSave = true;
}

/** Version 3: secondary/tertiary slots default to double progression. */
function upgradeToV3(s) {
  for (const tpl of Object.values(s.templates)) {
    for (const sl of tpl.slots || []) {
      if (sl.role !== 'primary' && sl.method === 'triple' && !(sl.used > 0)) {
        sl.method = 'double';
        sl.sets = 2;
      }
    }
    tpl.updatedAt = now();
  }
  s.version = 3;
  needsSave = true;
}

/** Mutate state with fn(draft), then persist and notify. */
export function update(fn) {
  fn(state);
  persist();
  emit();
}

/** Replace the whole state. silent: save without triggering a sync push. */
export function replaceState(next, { silent = false } = {}) {
  state = migrate(next);
  persist(silent);
  emit();
}

let pendingNotify = false;
function persist(silent = false) {
  if (!silent) pendingNotify = true;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    idbSet(KEY, state).catch((e) => console.error('save failed', e));
    if (pendingNotify) onSaved.forEach((fn) => fn());
    pendingNotify = false;
  }, 250);
}
const onSaved = new Set();
export const afterSave = (fn) => onSaved.add(fn);

// ---------------------------------------------------------------- exercises
const builtinById = Object.fromEntries(BUILTIN_EXERCISES.map((e) => [e.id, e]));

/** All exercises: built-ins with the user's edits applied, plus custom ones. */
export function allExercises() {
  const out = BUILTIN_EXERCISES.map((e) => (state.exercises[e.id] ? { ...e, ...state.exercises[e.id], builtin: true } : e));
  for (const e of Object.values(state.exercises)) {
    if (!builtinById[e.id] && !e.deleted) out.push(e);
  }
  return out;
}

export function getExercise(id) {
  if (!id) return null;
  const b = builtinById[id];
  const u = state.exercises[id];
  if (b) return u ? { ...b, ...u, builtin: true } : b;
  return u && !u.deleted ? u : null;
}

export function saveExercise(ex) {
  update((s) => {
    const id = ex.id || uniqueId(slug(ex.name));
    s.exercises[id] = { ...(s.exercises[id] || {}), ...ex, id, updatedAt: now() };
  });
}

/** Create a variation (or new exercise) and return its id. */
export function createExercise(fields) {
  const id = uniqueId(slug(fields.name) || 'exercise');
  const parent = fields.parent ? getExercise(fields.parent) : null;
  const ex = {
    id, name: fields.name.trim(), parent: fields.parent || null,
    group: fields.group || parent?.group || 'chest',
    muscles: fields.muscles || parent?.muscles || [],
    equipment: fields.equipment || parent?.equipment || 'barbell',
    pattern: fields.pattern || parent?.pattern || 'horizontal push',
    pose: fields.pose || parent?.pose || 'stand',
    description: fields.description || (parent ? `Variation of ${parent.name}.` : ''),
    notes: fields.notes || '', image: fields.image || null, builtin: false, updatedAt: now(),
  };
  update((s) => { s.exercises[id] = ex; });
  return id;
}

function uniqueId(base) {
  let id = base, i = 2;
  while (builtinById[id] || state.exercises[id]) id = `${base}-${i++}`;
  return id;
}

export function variationsOf(id) {
  return allExercises().filter((e) => e.parent === id);
}

// ---------------------------------------------------------------- sessions
export function finishedSessions() {
  return Object.values(state.sessions)
    .filter((s) => s.finishedAt && !s.deleted)
    .sort((a, b) => b.startedAt - a.startedAt);
}

/** Most recent finished entry for an exercise under a given method. */
export function lastEntry(exerciseId, method, beforeTs = Infinity) {
  for (const s of finishedSessions()) {
    if (s.startedAt >= beforeTs) continue;
    const e = s.entries.find((x) => x.exerciseId === exerciseId && x.method === method);
    if (e) return { session: s, entry: e };
  }
  return null;
}

/** Target weights for the next time this exercise is done with this method. */
export function targetWeights(exerciseId, method, sets) {
  const last = lastEntry(exerciseId, method);
  if (!last) return fill([], sets);
  const w = last.entry.next && last.entry.next.some((x) => x !== '') ? last.entry.next : last.entry.target.weights;
  return fill(w || [], sets);
}

function makeEntry(slot, exerciseId) {
  const method = slot.method;
  const sets = Number(slot.sets) || 2;
  const weights = targetWeights(exerciseId, method, sets);
  const last = lastEntry(exerciseId, method);
  return {
    uid: uid(), exerciseId, slotId: slot.id, role: slot.role, method,
    target: { sets, repMin: Number(slot.repMin), repMax: Number(slot.repMax), rpe: slot.rpe, weights },
    sets: Array.from({ length: sets }, (_, i) => ({
      type: 'working', weight: weights[i] ?? '', reps: '', rpe: '', done: false,
    })),
    attempts: [],
    notes: '',
    rest: slot.rest || state.settings.rest[slot.role] || 120,
    decision: (method === 'double' || method === 'triple') && Number(last?.entry?.decision?.increment) >= 2 ? { increment: last.entry.decision.increment } : {},
    next: null,
  };
}

/** Which template an upper session should use. focus: chest | shoulders | back */
/** The next session in the rotation: 'shoulders' | 'chest' | 'lower'. */
export function nextSession() {
  const st = state.settings;
  return st.nextSession || (st.lastUpperFocus === 'chest' ? 'shoulders' : 'chest');
}

/** Choose the next session; the rotation carries on from it. */
export function setNextSession(next) {
  if (next === 'upper') next = state.settings.lastUpperFocus === 'chest' ? 'shoulders' : 'chest';
  update((s) => {
    s.settings.nextSession = next;
    if (next === 'chest') s.settings.lastUpperFocus = 'shoulders';
    if (next === 'shoulders') s.settings.lastUpperFocus = 'chest';
    s.settings.updatedAt = now();
  });
}

/** Focus for the next upper session. */
export function suggestedUpperFocus() {
  const n = nextSession();
  if (n === 'chest' || n === 'shoulders') return n;
  return state.settings.lastUpperFocus === 'chest' ? 'shoulders' : 'chest';
}

export function templateFor(kind, focus) {
  return Object.values(state.templates).find((t) => !t.deleted && t.kind === kind && (kind === 'lower' || t.focus === focus));
}

export function startSession(templateId, slotOverrides = {}) {
  const tpl = state.templates[templateId];
  const id = uid();
  update((s) => {
    // Apply rotation / scheme choices made on the preview screen.
    for (const slot of tpl.slots) {
      const o = slotOverrides[slot.id];
      if (!o) continue;
      const live = s.templates[templateId].slots.find((x) => x.id === slot.id);
      if (o.exerciseId && o.exerciseId !== live.exerciseId) {
        live.exerciseId = o.exerciseId;
        live.used = 0;
      }
      if (o.resetCycle) live.used = 0;
      for (const k of ['sets', 'repMin', 'repMax', 'rpe', 'method']) if (o[k] !== undefined) live[k] = o[k];
    }
    const t = s.templates[templateId];
    t.updatedAt = now();
    s.sessions[id] = {
      id, templateId, kind: t.kind, focus: t.focus, name: t.name,
      startedAt: now(), finishedAt: null, updatedAt: now(), notes: '',
      entries: t.slots.filter((sl) => sl.exerciseId).map((sl) => makeEntry(sl, sl.exerciseId)),
    };
    s.activeSessionId = id;
  });
  return id;
}

export function startEmptySession(kind = 'upper') {
  const id = uid();
  update((s) => {
    s.sessions[id] = { id, templateId: null, kind, focus: null, name: 'Free session', startedAt: now(), finishedAt: null, updatedAt: now(), notes: '', entries: [] };
    s.activeSessionId = id;
  });
  return id;
}

export function addEntry(sessionId, exerciseId, opts = {}) {
  const slot = {
    id: null, role: opts.role || 'secondary', method: opts.method || 'double',
    sets: opts.sets || (opts.method === 'triple' ? 3 : opts.method === 'strength' ? 4 : 2),
    repMin: opts.repMin ?? 8, repMax: opts.repMax ?? 12, rpe: opts.rpe ?? '9-9.5',
  };
  update((s) => {
    const ses = s.sessions[sessionId];
    const tpl = ses.templateId && s.templates[ses.templateId];
    if (opts.addToPlan && tpl) {
      // Keep it in the plan: it comes back next time and rotates like the rest.
      const ex = getExercise(exerciseId);
      const g = ex?.group || 'arms';
      slot.id = uid();
      Object.assign(slot, { label: g[0].toUpperCase() + g.slice(1), group: g, exerciseId, used: 0 });
      // Upper has two alternating days; an extra exercise belongs on both.
      const targets = tpl.kind === 'upper' ? Object.values(s.templates).filter((t) => t.kind === 'upper' && !t.deleted) : [tpl];
      for (const t of targets) {
        t.slots.push({ ...slot, id: t === tpl ? slot.id : uid() });
        t.updatedAt = now();
      }
    }
    const e = makeEntry(slot, exerciseId);
    if (opts.index !== undefined) ses.entries.splice(opts.index, 0, e);
    else ses.entries.push(e);
    ses.updatedAt = now();
  });
}

/** Remove an exercise slot from a session plan (it won't come back next time). */
export function removePlanSlot(templateId, slotId) {
  update((s) => {
    const t = s.templates[templateId];
    if (!t) return;
    const exId = t.slots.find((x) => x.id === slotId)?.exerciseId;
    const targets = t.kind === 'upper' ? Object.values(s.templates).filter((x) => x.kind === 'upper') : [t];
    for (const x of targets) {
      x.slots = x.slots.filter((sl) => sl.id !== slotId && !(x !== t && exId && sl.exerciseId === exId && sl.role !== 'primary'));
      x.updatedAt = now();
    }
  });
}

export function updateSession(sessionId, fn) {
  update((s) => {
    const ses = s.sessions[sessionId];
    fn(ses);
    // Editing a finished session keeps its next-time targets in step,
    // unless the user typed them in directly.
    if (ses.finishedAt) for (const e of ses.entries) if (!e.nextEdited) e.next = nextWeights(e, e.decision || {});
    ses.updatedAt = now();
  });
}

/** Finish: lock in next-time weights, advance rotation counters and focus. */
export function finishSession(sessionId) {
  update((s) => {
    const ses = s.sessions[sessionId];
    for (const e of ses.entries) e.next = nextWeights(e, e.decision || {});
    ses.finishedAt = now();
    ses.updatedAt = now();
    if (ses.templateId && s.templates[ses.templateId]) {
      const t = s.templates[ses.templateId];
      for (const e of ses.entries) {
        const slot = t.slots.find((x) => x.id === e.slotId);
        if (slot && slot.exerciseId === e.exerciseId) slot.used = (slot.used || 0) + 1;
      }
      t.updatedAt = now();
    }
    // Rotation: upper (shoulders) -> lower -> upper (chest) -> lower -> ...
    if (ses.kind === 'upper') {
      if (ses.focus === 'chest' || ses.focus === 'shoulders') s.settings.lastUpperFocus = ses.focus;
      s.settings.nextSession = 'lower';
    } else if (ses.kind === 'lower') {
      s.settings.nextSession = s.settings.lastUpperFocus === 'chest' ? 'shoulders' : 'chest';
    }
    s.settings.updatedAt = now();
    if (s.activeSessionId === sessionId) s.activeSessionId = null;
  });
}

export function discardSession(sessionId) {
  update((s) => {
    s.sessions[sessionId] = { ...s.sessions[sessionId], deleted: true, updatedAt: now() };
    if (s.activeSessionId === sessionId) s.activeSessionId = null;
  });
}

// ---------------------------------------------------------------- rotation
export function intervalFor(slot) {
  const r = state.settings.rotation;
  if (slot.interval) return { min: Number(slot.interval), max: Number(slot.interval) };
  if (slot.role === 'primary') return { min: r.primary, max: r.primary };
  if (slot.role === 'secondary') return { min: r.secondaryMin, max: r.secondaryMax };
  return { min: r.tertiaryMin, max: r.tertiaryMax };
}

/** Rotation status for a slot: sessions used, sessions left, due flag. */
export function rotationStatus(slot) {
  const { min, max } = intervalFor(slot);
  const used = slot.used || 0;
  return { used, min, max, left: Math.max(0, min - used), due: used >= min };
}

/** Method lock: a secondary/tertiary method cannot change mid-cycle (SPEC 5.4). */
export function methodLocked(slot) {
  return slot.role !== 'primary' && (slot.used || 0) > 0 && !rotationStatus(slot).due;
}

// ---------------------------------------------------------------- records
/**
 * Personal records per exercise. Double and triple progression records are
 * kept apart: strength/attempt sets are grouped under 'strength'.
 * Returns { [method]: { [reps]: { weight, reps, rpe, date, sessionId } } }
 */
export function recordsFor(exerciseId) {
  const out = {};
  const put = (method, s, date, sessionId) => {
    const w = Number(s.weight), r = Number(s.reps);
    if (!w || !r) return;
    out[method] ||= {};
    const cur = out[method][r];
    if (!cur || w > cur.weight) out[method][r] = { weight: w, reps: r, rpe: s.rpe, date, sessionId };
  };
  for (const ses of finishedSessions()) {
    for (const e of ses.entries) {
      if (e.exerciseId !== exerciseId) continue;
      const m = e.method === 'manual' ? 'manual' : e.method;
      for (const a of e.attempts || []) put('strength', a, ses.startedAt, ses.id);
      for (const s of e.sets) if (s.done && s.type !== 'warmup') put(m, s, ses.startedAt, ses.id);
    }
  }
  return out;
}

/** History rows for an exercise, newest first. */
export function historyFor(exerciseId) {
  const rows = [];
  for (const ses of finishedSessions()) {
    for (const e of ses.entries) if (e.exerciseId === exerciseId) rows.push({ session: ses, entry: e });
  }
  return rows;
}

export { recordKey };

// Shared UI components and helpers.
import { html, useState, useEffect, useMemo, useRef } from './vendor/preact-htm.js';
import { getState, subscribe, allExercises, getExercise, createExercise } from './store.js';
import { figureSVG } from './figure.js';
import { poseSVG } from './pose.js';
import { GROUPS, EQUIPMENT, PATTERNS, MUSCLES } from './data/exercises.js';

export { html, useState, useEffect, useMemo, useRef };

/** Re-render on any store change. */
export function useStore() {
  const [, set] = useState(0);
  useEffect(() => subscribe(() => set((n) => n + 1)), []);
  return getState();
}

export const go = (path) => { location.hash = '#' + path; };
export const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');
export const fmtDate = (ts) => new Date(ts).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
export const fmtDateLong = (ts) => new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const kg = (n) => (n === '' || n === null || n === undefined || Number.isNaN(Number(n)) ? '–' : `${Math.round(Number(n) * 100) / 100}`);

// ------------------------------------------------------------ toast
let toastSet = null;
export function toast(msg) {
  toastSet && toastSet(msg);
  setTimeout(() => toastSet && toastSet(null), 2200);
}
export function ToastHost() {
  const [m, set] = useState(null);
  useEffect(() => { toastSet = set; }, []);
  return m ? html`<div class="toast">${m}</div>` : null;
}

// ------------------------------------------------------------ icons
const P = {
  home: 'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  history: 'M12 8v5l3 2M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
  library: 'M4 4h4v16H4zM10 4h4v16h-4zM16 5l3.5-1 3 15.5-3.5 1z',
  stats: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
  plan: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  back: 'M15 18l-6-6 6-6',
  check: 'M5 12l5 5L20 7',
  plus: 'M12 5v14M5 12h14',
  x: 'M6 6l12 12M18 6L6 18',
  dots: 'M12 6h.01M12 12h.01M12 18h.01',
  up: 'M12 19V5M5 12l7-7 7 7',
  down: 'M12 5v14M5 12l7 7 7-7',
  swap: 'M7 16V4M3 8l4-4 4 4M17 8v12M21 16l-4 4-4-4',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
};
export function Icon({ name, size = 20 }) {
  return html`<svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${P[name]} /></svg>`;
}

export function Nav({ route }) {
  const items = [['/', 'home', 'Home'], ['/history', 'history', 'History'], ['/records', 'trophy', 'Records'], ['/library', 'library', 'Library'], ['/stats', 'stats', 'Stats']];
  const cur = '/' + (route[0] || '');
  return html`<nav class="nav"><div class="nav-inner">${items.map(([p, i, l]) => html`
    <a href=${'#' + p} class=${cur === p || (p === '/' && ['', 'session', 'start'].includes(route[0] || '')) ? 'active' : ''}><${Icon} name=${i} /><span>${l}</span></a>`)}</div></nav>`;
}

export function TopBar({ title, back, right }) {
  return html`<header class="topbar">
    ${back ? html`<button class="btn icon ghost" aria-label="Back" onClick=${() => (typeof back === 'string' ? go(back) : history.back())}><${Icon} name="back" /></button>` : html`<span class="brand">GG</span>`}
    <h1>${title}</h1>${right}</header>`;
}

// ------------------------------------------------------------ images
export function ExImage({ ex, cls = 'thumb' }) {
  if (!ex) return html`<div class=${cls}></div>`;
  if (ex.image) return html`<div class=${cls}><img src=${ex.image} alt=${ex.name} /></div>`;
  if (cls.includes('lg')) {
    // Exercise page: the figure performing the movement, then the front/back muscle chart.
    return html`<div class="ex-visual">
      <div class=${cls} dangerouslySetInnerHTML=${{ __html: poseSVG(ex, { zoom: true, title: ex.name }) }} />
      <div class="anat" dangerouslySetInnerHTML=${{ __html: figureSVG(ex, { view: 'both', title: 'Muscles worked' }) }} />
      <div class="anat-key"><span><i class="k1"></i>Primary</span><span><i class="k2"></i>Secondary</span><span><i class="k3"></i>Also used</span></div>
    </div>`;
  }
  return html`<div class=${cls} dangerouslySetInnerHTML=${{ __html: poseSVG(ex, { zoom: true, title: ex.name }) }} />`;
}

// ------------------------------------------------------------ sheet (modal)
export function Sheet({ onClose, children, title }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, []);
  return html`<div class="sheet-back" onClick=${(e) => e.target === e.currentTarget && onClose()}>
    <div class="sheet" role="dialog" aria-label=${title}>
      <div class="row between" style="margin-bottom:10px"><h2 style="margin:0">${title}</h2>
      <button class="btn icon ghost" aria-label="Close" onClick=${onClose}><${Icon} name="x" /></button></div>
      ${children}
    </div></div>`;
}

// ------------------------------------------------------------ exercise picker
export function ExercisePicker({ onPick, onClose, title = 'Choose exercise', initialGroup = '', parentId = null }) {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState(initialGroup);
  const [eq, setEq] = useState('');
  const [adding, setAdding] = useState(false);
  const list = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    return allExercises()
      .filter((e) => (!group || e.group === group) && (!eq || e.equipment === eq))
      .filter((e) => terms.every((t) => (e.name + ' ' + e.equipment + ' ' + (e.muscles || []).join(' ')).toLowerCase().includes(t)))
      .slice(0, 150);
  }, [q, group, eq]);
  if (adding) {
    return html`<${Sheet} title="New exercise" onClose=${onClose}>
      <${ExerciseForm} initial=${{ name: q, group: group || 'chest', parent: parentId }} onSave=${(f) => { const id = createExercise(f); onPick(id); }} onCancel=${() => setAdding(false)} />
    </${Sheet}>`;
  }
  return html`<${Sheet} title=${title} onClose=${onClose}>
    <input type="search" placeholder="Search 300+ exercises" value=${q} onInput=${(e) => setQ(e.target.value)} autofocus />
    <div class="chips" style="margin:8px 0">
      <button class=${'chip ' + (!group ? 'gold' : '')} onClick=${() => setGroup('')}>All</button>
      ${GROUPS.map((g) => html`<button class=${'chip ' + (group === g ? 'gold' : '')} onClick=${() => setGroup(g)}>${cap(g)}</button>`)}
    </div>
    <div class="chips" style="margin-bottom:6px">
      <button class=${'chip ' + (!eq ? 'gold' : '')} onClick=${() => setEq('')}>Any equipment</button>
      ${EQUIPMENT.map((g) => html`<button class=${'chip ' + (eq === g ? 'gold' : '')} onClick=${() => setEq(g)}>${cap(g)}</button>`)}
    </div>
    <button class="btn block" style="margin:6px 0" onClick=${() => setAdding(true)}><${Icon} name="plus" /> Add new exercise${q ? ` “${q}”` : ''}</button>
    ${list.map((e) => html`<div class="list-item" onClick=${() => onPick(e.id)}>
      <${ExImage} ex=${e} /><div class="grow"><div class="ellipsis"><b>${e.name}</b></div>
      <small>${cap(e.equipment)} · ${(e.muscles || []).slice(0, 3).join(', ')}</small></div></div>`)}
    ${!list.length && html`<div class="empty">No matches. Add it as a new exercise above.</div>`}
  </${Sheet}>`;
}

// ------------------------------------------------------------ exercise form
export function ExerciseForm({ initial = {}, onSave, onCancel, saveLabel = 'Save exercise' }) {
  const parent = initial.parent ? getExercise(initial.parent) : null;
  const [f, setF] = useState({
    name: '', group: parent?.group || 'chest', equipment: parent?.equipment || 'barbell', pattern: parent?.pattern || 'horizontal push',
    muscles: parent?.muscles || [], description: '', notes: '', image: null, pose: parent?.pose, ...initial,
  });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toggleMuscle = (m) => setF({ ...f, muscles: f.muscles.includes(m) ? f.muscles.filter((x) => x !== m) : [...f.muscles, m] });
  const onFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    resizeImage(file, 600).then((url) => setF({ ...f, image: url }));
  };
  const preview = { ...f, pose: f.pose || guessPose(f.pattern, f.equipment) };
  return html`<div class="stack">
    ${parent && html`<div class="chip gold">Variation of ${parent.name}</div>`}
    <label class="field"><span>Name</span><input value=${f.name} onInput=${set('name')} placeholder="e.g. Neutral-grip bench press on SSB" /></label>
    <div class="grid2">
      <label class="field"><span>Muscle group</span><select value=${f.group} onChange=${set('group')}>${GROUPS.map((g) => html`<option value=${g}>${cap(g)}</option>`)}</select></label>
      <label class="field"><span>Equipment</span><select value=${f.equipment} onChange=${set('equipment')}>${EQUIPMENT.map((g) => html`<option value=${g}>${cap(g)}</option>`)}</select></label>
    </div>
    <label class="field"><span>Movement pattern</span><select value=${f.pattern} onChange=${(e) => setF({ ...f, pattern: e.target.value, pose: initial.pose && f.pattern === e.target.value ? f.pose : undefined })}>${PATTERNS.map((g) => html`<option value=${g}>${cap(g)}</option>`)}</select></label>
    <div><small>Muscles worked</small><div class="row wrap" style="gap:6px;margin-top:6px">
      ${MUSCLES.map((m) => html`<button type="button" class=${'chip ' + (f.muscles.includes(m) ? 'gold' : '')} onClick=${() => toggleMuscle(m)}>${m}</button>`)}
    </div></div>
    <div class="row"><${ExImage} ex=${preview} /><div class="grow">
      <small>Image: drawn automatically from the movement, or upload your own photo.</small>
      <div class="row" style="margin-top:6px"><label class="btn sm">Upload photo<input type="file" accept="image/*" hidden onChange=${onFile} /></label>
      ${f.image && html`<button class="btn sm ghost" onClick=${() => setF({ ...f, image: null })}>Use drawing</button>`}</div></div></div>
    <label class="field"><span>Description</span><textarea value=${f.description} onInput=${set('description')} /></label>
    <label class="field"><span>Notes (setup, cues)</span><textarea value=${f.notes} onInput=${set('notes')} /></label>
    <div class="row"><button class="btn ghost" onClick=${onCancel}>Cancel</button>
    <button class="btn primary grow" disabled=${!f.name.trim()} onClick=${() => onSave({ ...f, pose: f.pose || guessPose(f.pattern, f.equipment) })}>${saveLabel}</button></div>
  </div>`;
}

export function guessPose(pattern, equipment) {
  const m = {
    'horizontal push': equipment === 'machine' ? 'seatedpress' : 'bench', 'incline push': 'incline', 'vertical push': 'ohp',
    'horizontal pull': equipment === 'cable' ? 'cablerow' : 'row', 'vertical pull': equipment === 'cable' || equipment === 'machine' ? 'pulldown' : 'pullup',
    squat: equipment === 'machine' ? 'legpress' : 'squat', hinge: 'rdl', lunge: 'splitsquat', 'knee extension': 'legext', 'knee flexion': 'lyingcurl',
    'hip extension': 'hipthrust', fly: 'fly', raise: 'lateral', 'elbow flexion': 'curl', 'elbow extension': 'pushdown', shrug: 'shrug',
    'calf raise': 'calf', core: 'crunch', carry: 'carry',
  };
  return m[pattern] || 'stand';
}

function resizeImage(file, max) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s);
      c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL('image/jpeg', 0.82));
    };
    img.src = URL.createObjectURL(file);
  });
}

// ------------------------------------------------------------ rest timer
let restApi = null;
export const startRest = (secs, label) => restApi && restApi.start(secs, label);

export function RestTimer() {
  const [t, setT] = useState(null); // { end, total, label }
  const [, tick] = useState(0);
  const beeped = useRef(false);
  useEffect(() => {
    restApi = { start: (secs, label) => { beeped.current = false; setT({ end: Date.now() + secs * 1000, total: secs, label }); } };
    const id = setInterval(() => tick((n) => n + 1), 250);
    return () => clearInterval(id);
  }, []);
  if (!t) return null;
  const left = Math.round((t.end - Date.now()) / 1000);
  if (left <= 0 && !beeped.current) {
    beeped.current = true;
    try { navigator.vibrate && navigator.vibrate([300, 120, 300]); } catch {}
    beep();
  }
  const abs = Math.abs(left);
  const txt = `${left < 0 ? '+' : ''}${Math.floor(abs / 60)}:${String(abs % 60).padStart(2, '0')}`;
  return html`<div class=${'rest ' + (left <= 0 ? 'over' : '')}>
    <div class="time">${txt}</div>
    <div class="grow"><small>${left <= 0 ? 'Rest done: next set' : 'Rest'}${t.label ? ' · ' + t.label : ''}</small></div>
    <button class="btn sm" onClick=${() => setT({ ...t, end: t.end - 15000 })}>−15</button>
    <button class="btn sm" onClick=${() => setT({ ...t, end: t.end + 15000 })}>+15</button>
    <button class="btn sm icon" aria-label="Stop timer" onClick=${() => setT(null)}><${Icon} name="x" /></button>
  </div>`;
}

let audioCtx = null;
function beep() {
  try {
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.2, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.6);
    o.connect(g).connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + 0.6);
  } catch {}
}

// ------------------------------------------------------------ line chart
/** series: [{ label, color, points: [{x: ts, y}] }] */
export function LineChart({ series, height = 180, unit = 'kg' }) {
  const all = series.flatMap((s) => s.points);
  if (all.length < 1) return html`<div class="empty">Not enough data yet.</div>`;
  const W = 340, H = height, L = 36, R = 8, T = 10, B = 22;
  const xs = all.map((p) => p.x), ys = all.map((p) => p.y);
  let x0 = Math.min(...xs), x1 = Math.max(...xs);
  if (x0 === x1) { x0 -= 86400000; x1 += 86400000; }
  let y0 = Math.min(...ys), y1 = Math.max(...ys);
  const pad = Math.max(2.5, (y1 - y0) * 0.15);
  y0 = Math.max(0, y0 - pad); y1 += pad;
  const sx = (x) => L + ((x - x0) / (x1 - x0)) * (W - L - R);
  const sy = (y) => T + (1 - (y - y0) / (y1 - y0)) * (H - T - B);
  const ticks = [y0, (y0 + y1) / 2, y1];
  return html`<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img">
    ${ticks.map((v) => html`<g><line x1=${L} x2=${W - R} y1=${sy(v)} y2=${sy(v)} stroke="#262626" /><text x=${L - 4} y=${sy(v) + 4} fill="#8a857b" font-size="10" text-anchor="end">${Math.round(v)}</text></g>`)}
    <text x=${L} y=${H - 6} fill="#8a857b" font-size="10">${fmtDate(x0)}</text>
    <text x=${W - R} y=${H - 6} fill="#8a857b" font-size="10" text-anchor="end">${fmtDate(x1)}</text>
    ${series.map((s) => s.points.length ? html`<g>
      <polyline fill="none" stroke=${s.color} stroke-width="2.2" stroke-dasharray=${s.dash || ''} points=${s.points.map((p) => `${sx(p.x)},${sy(p.y)}`).join(' ')} />
      ${s.points.map((p) => html`<circle cx=${sx(p.x)} cy=${sy(p.y)} r="3" fill=${s.color}><title>${s.label}: ${p.y} ${unit} · ${fmtDateLong(p.x)}${p.note ? ' · ' + p.note : ''}</title></circle>`)}
    </g>` : null)}
  </svg>
  <div class="row wrap" style="gap:12px;margin-top:4px">${series.map((s) => html`<small><span style=${`display:inline-block;width:10px;height:3px;background:${s.color};vertical-align:middle;margin-right:4px`}></span>${s.label}</small>`)}</div>
  </div>`;
}

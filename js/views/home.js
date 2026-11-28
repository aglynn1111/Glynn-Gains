// Home and "Start new session" flow (SPEC 4.1–4.3, 7.2).
// The user chooses the upper focus and every exercise; the app never suggests one.
import { html, useState, useStore, go, TopBar, Icon, ExImage, ExercisePicker, fmtDate, cap, kg } from '../ui.js';
import {
  update, getExercise, suggestedUpperFocus, nextSession, setNextSession, templateFor, startSession, rotationStatus,
  finishedSessions, targetWeights, startEmptySession,
} from '../store.js';
import { METHODS, fmtRpe } from '../logic/progression.js';

const NEXT = [['shoulders', 'Upper', 'Shoulders'], ['lower', 'Lower', 'Quads'], ['chest', 'Upper', 'Chest']];
const nextLabel = (k) => (k === 'lower' ? 'Lower session' : `Upper: ${k} focus`);

export function Home() {
  const s = useStore();
  const active = s.activeSessionId && s.sessions[s.activeSessionId];
  const recent = finishedSessions().slice(0, 5);
  const [choosing, setChoosing] = useState(false);
  const weekAgo = Date.now() - 7 * 86400000;
  const thisWeek = finishedSessions().filter((x) => x.startedAt > weekAgo);
  const next = nextSession();
  return html`<div>
    <${TopBar} title="Glynn Gains" right=${html`<a class="btn icon ghost" href="#/settings" aria-label="Settings"><${Icon} name="gear" /></a>`} />
    ${active ? html`<div class="card gold">
      <h2>Session in progress</h2><p class="muted" style="margin:0 0 10px">${active.name} · started ${new Date(active.startedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>
      <button class="btn primary big block" onClick=${() => go('/session')}>Resume session</button></div>`
    : choosing ? html`<div class="card gold"><h2>Choose a different session</h2>
      <div class="grid2" style="margin-top:10px">
        <button class="btn primary big" onClick=${() => go('/start/upper')}>Upper</button>
        <button class="btn primary big" onClick=${() => go('/start/lower')}>Lower</button>
      </div>
      <div class="row between" style="margin-top:8px"><button class="linkish" onClick=${() => setChoosing(false)}>Cancel</button>
      <button class="linkish" onClick=${() => { startEmptySession('upper'); go('/session'); }}>Empty session (no plan)</button></div></div>`
    : html`<div class="card gold">
      <div class="row between"><h3 style="margin:0">Next session</h3><small class="muted">Tap to change</small></div>
      <div class="grid3" style="margin:10px 0 12px">
        ${NEXT.map(([k, a, b]) => html`<button class=${'btn next-opt ' + (next === k ? 'selected' : '')} onClick=${() => setNextSession(k)}><small>${a}</small><span>${b}</span></button>`)}
      </div>
      <button class="btn primary big block" onClick=${() => go(next === 'lower' ? '/start/lower' : '/start/upper')}>Start new session</button>
      <div class="row between" style="margin-top:6px">
        <small class="muted">Then: ${nextLabel(next === 'lower' ? (s.settings.lastUpperFocus === 'chest' ? 'shoulders' : 'chest') : 'lower')}</small>
        <button class="linkish" onClick=${() => setChoosing(true)}>Something else</button>
      </div>
    </div>`}
    <div class="kpi"><b>${thisWeek.length}</b><span>sessions in the last 7 days</span></div>

    <div class="section-title"><h2>Recent sessions</h2><a href="#/history">All</a></div>
    ${recent.length ? recent.map((r) => html`<div class="card" style="cursor:pointer" onClick=${() => go('/history/' + r.id)}>
      <div class="row between"><b>${r.name}</b><small>${fmtDate(r.startedAt)}</small></div>
      <small>${r.entries.map((e) => getExercise(e.exerciseId)?.name).filter(Boolean).slice(0, 4).join(' · ')}${r.entries.length > 4 ? ' …' : ''}</small>
    </div>`) : html`<div class="card empty">No sessions yet. Tap <b>Start new session</b> to begin.</div>`}
  </div>`;
}

/** Preview before starting: focus, exercise choices, and each new cycle's scheme. */
export function StartSession({ kind }) {
  useStore();
  const suggested = kind === 'upper' ? suggestedUpperFocus() : 'quads';
  const [focus, setFocus] = useState(suggested);
  const tpl = templateFor(kind, focus);
  const [overrides, setOverrides] = useState({});
  const [picking, setPicking] = useState(null);
  if (!tpl) return html`<div><${TopBar} title="Start session" back="/" /><div class="card">No template for this session. Set one up in Programme.</div></div>`;

  const ov = (slot) => overrides[slot.id] || {};
  const setOv = (slot, patch) => setOverrides({ ...overrides, [slot.id]: { ...ov(slot), ...patch } });
  const switchFocus = (f) => { setFocus(f); setOverrides({}); };
  const empty = tpl.slots.filter((sl) => !(ov(sl).exerciseId || sl.exerciseId)).length;

  return html`<div>
    <${TopBar} title=${kind === 'upper' ? 'Upper session' : 'Lower session'} back="/" />
    ${kind === 'upper' && html`<div class="card">
      <div class="row between"><div><small>Focus</small><h2 style="margin:0">${focus === 'back' ? 'Back-led' : cap(focus) + ' focus'}</h2></div>
      ${focus !== 'back' && focus === suggested && html`<span class="chip gold">Up next</span>`}</div>
      <div class="row" style="margin-top:10px">
        <button class=${'btn sm ' + (focus === 'chest' ? 'selected' : '')} onClick=${() => switchFocus('chest')}>Chest</button>
        <button class=${'btn sm ' + (focus === 'shoulders' ? 'selected' : '')} onClick=${() => switchFocus('shoulders')}>Shoulders</button>
      </div>
      ${focus !== 'back'
        ? html`<button class="linkish" onClick=${() => switchFocus('back')}>Start with back instead</button>`
        : html`<small class="muted" style="display:block;margin-top:6px">Back-led sessions don't change the chest/shoulder alternation.</small>`}
    </div>`}

    ${tpl.slots.map((slot) => {
      const o = ov(slot);
      const exId = o.exerciseId || slot.exerciseId;
      const ex = getExercise(exId);
      const rs = rotationStatus(slot);
      const changed = o.exerciseId && o.exerciseId !== slot.exerciseId;
      const newCycle = !!exId && (rs.used === 0 || changed || o.resetCycle);
      const method = o.method ?? slot.method;
      const sets = o.sets ?? slot.sets, repMin = o.repMin ?? slot.repMin, repMax = o.repMax ?? slot.repMax, rpe = o.rpe ?? slot.rpe;
      const w = exId ? targetWeights(exId, method, Number(sets)) : [];
      const cycleDone = !!slot.exerciseId && rs.due && !changed && !o.resetCycle;
      const group = getExercise(slot.exerciseId)?.group || slot.group || '';
      return html`<div class=${'card ' + (slot.role === 'primary' ? 'gold' : '')}>
        <div class="row between"><small>${slot.label}</small><span class=${'chip ' + (slot.role === 'primary' ? 'gold' : '')}>${cap(slot.role)} · ${METHODS[method].label}</span></div>
        ${ex ? html`<div class="ex-head" style="margin-top:6px"><${ExImage} ex=${ex} />
          <div class="grow"><div class="ex-name">${ex.name}</div>
          <div class="target">${sets} × ${repMin === repMax ? repMax : `${repMin}–${repMax}`}${rpe ? ` @ RPE ${fmtRpe(rpe)}` : ''}${w.some((x) => x !== '') ? ` · ${w.map(kg).join(' / ')} kg` : ''}</div>
          <small>${changed ? 'New exercise: cycle starts now' : cycleDone ? html`<span class="due">Cycle complete</span> (${rs.used} of ${rs.min})` : `Session ${rs.used + 1} of ${rs.min} · changes in ${rs.left}`}</small></div>
          <button class="btn icon ghost" aria-label="Change exercise" onClick=${() => setPicking({ slot, group })}><${Icon} name="swap" /></button>
        </div>`
        : html`<button class="btn block" style="margin-top:8px" onClick=${() => setPicking({ slot, group })}><${Icon} name="plus" /> Choose ${slot.group ? slot.group + ' ' : ''}exercise from library</button>`}
        ${cycleDone && html`<div class="decision">
          <h3>Time to change this exercise</h3>
          <small>${ex.name} has done its ${rs.min} sessions. Choose what replaces it.</small>
          <div class="row wrap" style="margin-top:8px">
            <button class="btn sm primary" onClick=${() => setPicking({ slot, group })}>Choose from library</button>
            <button class="linkish" onClick=${() => setOv(slot, { resetCycle: true })}>Keep ${ex.name} for another cycle</button>
          </div></div>`}
        ${newCycle && html`<div class="decision"><h3>New cycle: set the targets</h3>
          ${slot.role !== 'primary' && html`<small style="display:block;margin-bottom:6px">Progression for the next ${rs.min} sessions:</small><div class="row" style="margin-bottom:8px">
            ${['double', 'triple'].map((m) => html`<button class=${'btn sm ' + (method === m ? 'selected' : '')} onClick=${() => setOv(slot, { method: m, sets: m === 'triple' ? 3 : 2 })}>${METHODS[m].label}</button>`)}
          </div>`}
          <div class="grid2" style="grid-template-columns:repeat(4,1fr)">
            <label class="field"><span>Sets</span><input type="number" inputmode="numeric" value=${sets} onInput=${(e) => setOv(slot, { sets: Number(e.target.value) })} /></label>
            <label class="field"><span>Reps min</span><input type="number" inputmode="numeric" value=${repMin} onInput=${(e) => setOv(slot, { repMin: Number(e.target.value) })} /></label>
            <label class="field"><span>Reps max</span><input type="number" inputmode="numeric" value=${repMax} onInput=${(e) => setOv(slot, { repMax: Number(e.target.value) })} /></label>
            <label class="field"><span>RPE</span><input value=${rpe} onInput=${(e) => setOv(slot, { rpe: e.target.value })} /></label>
          </div><small>Held for the whole ${rs.min}-session cycle.</small></div>`}
      </div>`;
    })}
    ${empty > 0 && html`<p class="muted" style="text-align:center">${empty} slot${empty > 1 ? 's have' : ' has'} no exercise yet and will be left out.</p>`}
    <button class="btn primary big block" disabled=${empty === tpl.slots.length} onClick=${() => { startSession(tpl.id, overrides); go('/session'); }}>Start ${tpl.name.toLowerCase()}</button>
    ${picking && html`<${ExercisePicker} title=${'Choose: ' + picking.slot.label} initialGroup=${picking.group}
      onClose=${() => setPicking(null)} onPick=${(id) => {
        const sl = picking.slot;
        const fresh = sl.role === 'primary' ? {} : { method: 'double', sets: 2 }; // new exercise starts on double unless changed
        setOv(sl, id === sl.exerciseId ? { exerciseId: undefined, resetCycle: true } : { exerciseId: id, resetCycle: false, ...fresh });
        setPicking(null);
      }} />`}
  </div>`;
}

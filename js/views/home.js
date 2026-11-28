// Home and "Start new session" flow (SPEC 4.1–4.3, 7.2).
import { html, useState, useStore, go, TopBar, Icon, ExImage, ExercisePicker, fmtDate, cap, kg } from '../ui.js';
import {
  getState, getExercise, suggestedUpperFocus, templateFor, startSession, rotationStatus, suggestRotation,
  finishedSessions, targetWeights, startEmptySession,
} from '../store.js';
import { METHODS, fmtRpe } from '../logic/progression.js';

export function Home() {
  const s = useStore();
  const active = s.activeSessionId && s.sessions[s.activeSessionId];
  const recent = finishedSessions().slice(0, 5);
  const [choosing, setChoosing] = useState(false);
  const weekAgo = Date.now() - 7 * 86400000;
  const thisWeek = finishedSessions().filter((x) => x.startedAt > weekAgo);
  return html`<div>
    <${TopBar} title="Glynn Gains" right=${html`<a class="btn icon ghost" href="#/settings" aria-label="Settings"><${Icon} name="gear" /></a>`} />
    ${active ? html`<div class="card gold">
      <h2>Session in progress</h2><p class="muted" style="margin:0 0 10px">${active.name} · started ${new Date(active.startedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>
      <button class="btn primary big block" onClick=${() => go('/session')}>Resume session</button></div>`
    : choosing ? html`<div class="card gold"><h2>What are you training?</h2>
      <div class="grid2" style="margin-top:10px">
        <button class="btn primary big" onClick=${() => go('/start/upper')}>Upper</button>
        <button class="btn primary big" onClick=${() => go('/start/lower')}>Lower</button>
      </div>
      <div class="row between" style="margin-top:8px"><button class="linkish" onClick=${() => setChoosing(false)}>Cancel</button>
      <button class="linkish" onClick=${() => { startEmptySession('upper'); go('/session'); }}>Empty session (no plan)</button></div></div>`
    : html`<button class="btn primary big block" style="margin-bottom:12px" onClick=${() => setChoosing(true)}><${Icon} name="plus" /> Start new session</button>`}

    <div class="grid2">
      <div class="kpi"><b>${thisWeek.length}</b><span>sessions in the last 7 days</span></div>
      <div class="kpi"><b>${cap(suggestedUpperFocus())}</b><span>next upper focus</span></div>
    </div>

    <div class="section-title"><h2>Recent sessions</h2><a href="#/history">All</a></div>
    ${recent.length ? recent.map((r) => html`<div class="card" style="cursor:pointer" onClick=${() => go('/history/' + r.id)}>
      <div class="row between"><b>${r.name}</b><small>${fmtDate(r.startedAt)}</small></div>
      <small>${r.entries.map((e) => getExercise(e.exerciseId)?.name).filter(Boolean).slice(0, 4).join(' · ')}${r.entries.length > 4 ? ' …' : ''}</small>
    </div>`) : html`<div class="card empty">No sessions yet. Tap <b>Start new session</b> to begin.</div>`}
  </div>`;
}

/** Preview before starting: focus, rotation suggestions, primary rep scheme. */
export function StartSession({ kind }) {
  const s = useStore();
  const suggested = kind === 'upper' ? suggestedUpperFocus() : 'quads';
  const [focus, setFocus] = useState(suggested);
  const tpl = templateFor(kind, focus);
  const [overrides, setOverrides] = useState({});
  const [picking, setPicking] = useState(null);
  if (!tpl) return html`<div><${TopBar} title="Start session" back="/" /><div class="card">No template for this session. Set one up in Programme.</div></div>`;

  const ov = (slot) => overrides[slot.id] || {};
  const setOv = (slot, patch) => setOverrides({ ...overrides, [slot.id]: { ...ov(slot), ...patch } });
  const switchFocus = (f) => { setFocus(f); setOverrides({}); };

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
      const newCycle = slot.role === 'primary' && (rs.used === 0 || changed || o.resetCycle);
      const sets = o.sets ?? slot.sets, repMin = o.repMin ?? slot.repMin, repMax = o.repMax ?? slot.repMax, rpe = o.rpe ?? slot.rpe;
      const w = targetWeights(exId, slot.method, Number(sets));
      const suggestion = rs.due && !changed && !o.keep ? suggestRotation(slot) : null;
      return html`<div class=${'card ' + (slot.role === 'primary' ? 'gold' : '')}>
        <div class="row between"><small>${slot.label}</small><span class=${'chip ' + (slot.role === 'primary' ? 'gold' : '')}>${cap(slot.role)} · ${METHODS[slot.method].label}</span></div>
        <div class="ex-head" style="margin-top:6px"><${ExImage} ex=${ex} />
          <div class="grow"><div class="ex-name">${ex?.name || 'Choose exercise'}</div>
          <div class="target">${sets} × ${repMin === repMax ? repMax : `${repMin}–${repMax}`}${rpe ? ` @ RPE ${fmtRpe(rpe)}` : ''}${w.some((x) => x !== '') ? ` · ${w.map(kg).join(' / ')} kg` : ''}</div>
          <small>${changed ? 'New exercise: cycle starts now' : rs.due ? html`<span class="due">Rotation due</span> (${rs.used} sessions done)` : `Session ${rs.used + 1} of ${rs.min}${rs.max !== rs.min ? '–' + rs.max : ''} · changes in ${rs.left}`}</small></div>
          <button class="btn icon ghost" aria-label="Change exercise" onClick=${() => setPicking(slot)}><${Icon} name="swap" /></button>
        </div>
        ${suggestion && suggestion !== exId && html`<div class="decision">
          <h3>Time to rotate</h3><div>Suggested next: <b>${getExercise(suggestion)?.name}</b></div>
          <div class="row wrap" style="margin-top:8px">
            <button class="btn sm primary" onClick=${() => setOv(slot, { exerciseId: suggestion })}>Accept</button>
            <button class="btn sm" onClick=${() => setPicking(slot)}>Choose another</button>
            <button class="btn sm ghost" onClick=${() => setOv(slot, { keep: true, resetCycle: true })}>Keep ${ex?.name}</button>
          </div></div>`}
        ${newCycle && html`<div class="decision"><h3>New cycle: choose the rep scheme</h3>
          <div class="grid2" style="grid-template-columns:repeat(4,1fr)">
            <label class="field"><span>Sets</span><input type="number" inputmode="numeric" value=${sets} onInput=${(e) => setOv(slot, { sets: Number(e.target.value) })} /></label>
            <label class="field"><span>Reps min</span><input type="number" inputmode="numeric" value=${repMin} onInput=${(e) => setOv(slot, { repMin: Number(e.target.value) })} /></label>
            <label class="field"><span>Reps max</span><input type="number" inputmode="numeric" value=${repMax} onInput=${(e) => setOv(slot, { repMax: Number(e.target.value) })} /></label>
            <label class="field"><span>RPE</span><input value=${rpe} onInput=${(e) => setOv(slot, { rpe: e.target.value })} /></label>
          </div><small>Held for the whole ${rotationStatus(slot).min}-session cycle.</small></div>`}
      </div>`;
    })}
    <button class="btn primary big block" onClick=${() => { startSession(tpl.id, overrides); go('/session'); }}>Start ${tpl.name.toLowerCase()}</button>
    ${picking && html`<${ExercisePicker} title=${'Exercise for ' + picking.label} initialGroup=${getExercise(picking.exerciseId)?.group || ''}
      onClose=${() => setPicking(null)} onPick=${(id) => { setOv(picking, { exerciseId: id }); setPicking(null); }} />`}
  </div>`;
}

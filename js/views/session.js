// Live session logging (SPEC 4.4–4.6, 5, 6) and editing past sessions (8.3).
import { html, useState, useEffect, useStore, go, TopBar, Icon, ExImage, ExercisePicker, Sheet, ExerciseForm, startRest, toast, kg, cap, fmtDateLong } from '../ui.js';
import { getExercise, updateSession, finishSession, discardSession, addEntry, lastEntry, createExercise, getState, update, removePlanSlot } from '../store.js';
import { evaluate, nextWeights, fill, METHODS, STRENGTH_UP, HYPERTROPHY_UP, HYPERTROPHY_MIN, fmtRpe, workingSets, targetSetCount } from '../logic/progression.js';

const RPES = ['', ...Array.from({ length: 19 }, (_, i) => String(10 - i * 0.5))];
const TYPE_ORDER = ['working', 'warmup', 'drop', 'failure'];
const TYPE_LABEL = { working: '', warmup: 'W', drop: 'D', failure: 'F' };

export function ActiveSession() {
  const s = useStore();
  const ses = s.activeSessionId && s.sessions[s.activeSessionId];
  const [, tick] = useState(0);
  useEffect(() => { const id = setInterval(() => tick((n) => n + 1), 30000); return () => clearInterval(id); }, []);
  if (!ses) {
    return html`<div><${TopBar} title="Session" back="/" /><div class="card empty">No session in progress.<br /><br />
      <button class="btn primary" onClick=${() => go('/')}>Start one</button></div></div>`;
  }
  const mins = Math.round((Date.now() - ses.startedAt) / 60000);
  return html`<div>
    <${TopBar} title=${ses.name} back="/" right=${html`<button class="btn primary sm" onClick=${() => go('/finish')}>Finish</button>`} />
    <small class="muted">${mins} min · ${ses.entries.length} exercises</small>
    <${SessionBody} ses=${ses} live=${true} />
  </div>`;
}

export function SessionBody({ ses, live }) {
  const [adding, setAdding] = useState(false);
  return html`<div style="margin-top:10px">
    ${ses.entries.map((e, i) => html`<${EntryCard} key=${e.uid} ses=${ses} entry=${e} index=${i} live=${live} />`)}
    <button class="btn block" onClick=${() => setAdding(true)}><${Icon} name="plus" /> Add exercise</button>
    <label class="field" style="margin-top:12px"><span>Session notes</span>
      <textarea value=${ses.notes} onInput=${(ev) => updateSession(ses.id, (x) => { x.notes = ev.target.value; })} /></label>
    ${adding && html`<${AddExerciseSheet} planName=${ses.templateId ? ses.name : null} onClose=${() => setAdding(false)} onAdd=${(id, opts) => { addEntry(ses.id, id, opts); setAdding(false); }} />`}
  </div>`;
}

function AddExerciseSheet({ onClose, onAdd, planName }) {
  const [keep, setKeep] = useState(!!planName);
  const [exId, setExId] = useState(null);
  const [method, setMethod] = useState('double');
  const [role, setRole] = useState('secondary');
  const [repMin, setRepMin] = useState(8);
  const [repMax, setRepMax] = useState(12);
  if (!exId) return html`<${ExercisePicker} onClose=${onClose} onPick=${setExId} />`;
  const ex = getExercise(exId);
  return html`<${Sheet} title="Add exercise" onClose=${onClose}>
    <div class="ex-head"><${ExImage} ex=${ex} /><b>${ex.name}</b></div>
    <hr />
    <small>Category</small>
    <div class="row wrap" style="margin:6px 0 10px">${['primary', 'secondary', 'tertiary'].map((r) => html`<button class=${'btn sm ' + (role === r ? 'selected' : '')} onClick=${() => { setRole(r); if (r === 'primary') { setMethod('strength'); setRepMin(6); setRepMax(6); } else if (method === 'strength') { setMethod('double'); setRepMin(8); setRepMax(12); } }}>${cap(r)}</button>`)}</div>
    <small>Progression</small>
    <div class="row wrap" style="margin:6px 0 10px">${(role === 'primary' ? ['strength', 'manual'] : ['double', 'triple', 'manual']).map((m) => html`<button class=${'btn sm ' + (method === m ? 'selected' : '')} onClick=${() => setMethod(m)}>${METHODS[m].label}</button>`)}</div>
    <div class="grid2"><label class="field"><span>Reps min</span><input type="number" value=${repMin} onInput=${(e) => setRepMin(Number(e.target.value))} /></label>
    <label class="field"><span>Reps max (target)</span><input type="number" value=${repMax} onInput=${(e) => setRepMax(Number(e.target.value))} /></label></div>
    ${planName && html`<label class="row" style="gap:8px;margin-top:12px"><input type="checkbox" checked=${keep} onChange=${(e) => setKeep(e.target.checked)} />
      <span>Keep it in my ${planName.toLowerCase()} plan: it comes back every ${planName.toLowerCase()} session and rotates like the rest</span></label>`}
    <button class="btn primary block" style="margin-top:12px" onClick=${() => onAdd(exId, { method, role, repMin, repMax, rpe: method === 'strength' ? '8' : '9-9.5', addToPlan: keep })}>Add to session</button>
  </${Sheet}>`;
}

function prevSummary(ses, entry) {
  const last = lastEntry(entry.exerciseId, entry.method, ses.startedAt);
  if (!last) return null;
  const sets = last.entry.sets.filter((x) => x.done && x.type !== 'warmup');
  return { date: last.session.startedAt, text: sets.map((x) => `${kg(x.weight)}×${x.reps}${x.rpe ? ' @' + x.rpe : ''}`).join(', '), sets };
}

function EntryCard({ ses, entry, index, live }) {
  const ex = getExercise(entry.exerciseId);
  const [menu, setMenu] = useState(false);
  const [swap, setSwap] = useState(false);
  const [variation, setVariation] = useState(false);
  const [info, setInfo] = useState(false);
  const [scheme, setScheme] = useState(false);
  const upd = (fn) => updateSession(ses.id, (x) => fn(x.entries.find((e) => e.uid === entry.uid), x));
  const prev = prevSummary(ses, entry);
  const t = entry.target;
  const repText = t.repMin === t.repMax ? `${t.repMax}` : `${t.repMin}–${t.repMax}`;

  const setField = (i, k, v) => upd((e) => { e.sets[i][k] = v; });
  const toggleDone = (i) => {
    const st = entry.sets[i];
    if (!st.done && (st.reps === '' || st.weight === '')) {
      upd((e) => {
        const p = prev?.sets?.[i];
        if (e.sets[i].weight === '' && (e.target.weights[i] ?? '') !== '') e.sets[i].weight = e.target.weights[i];
        if (e.sets[i].reps === '') e.sets[i].reps = p ? p.reps : e.target.repMax;
        e.sets[i].done = true;
      });
    } else upd((e) => { e.sets[i].done = !e.sets[i].done; });
    if (!st.done && live) startRest(entry.rest || 120, ex?.name);
  };
  const cycleType = (i) => upd((e) => { const c = TYPE_ORDER.indexOf(e.sets[i].type); e.sets[i].type = TYPE_ORDER[(c + 1) % TYPE_ORDER.length]; syncTarget(e); });
  const addSet = () => upd((e) => { const l = e.sets[e.sets.length - 1]; e.sets.push({ type: 'working', weight: l?.weight ?? '', reps: '', rpe: '', done: false }); syncTarget(e); });
  const removeSet = () => upd((e) => { if (e.sets.length > 1) e.sets.pop(); syncTarget(e); });
  let workNo = 0;

  return html`<div class=${'card ' + (entry.role === 'primary' ? 'gold' : '')}>
    <div class="ex-head">
      <button style="all:unset;cursor:pointer" onClick=${() => setInfo(true)} aria-label="Exercise info"><${ExImage} ex=${ex} /></button>
      <div class="grow">
        <div class="ex-name">${ex?.name || 'Unknown exercise'}</div>
        <button class="target" style="all:unset;display:block;cursor:pointer;color:var(--gold);font-weight:600;font-size:13px;text-decoration:underline dotted" onClick=${() => setScheme(true)} aria-label="Change sets, reps and RPE">${t.sets} × ${repText}${t.rpe ? ` @ RPE ${fmtRpe(t.rpe)}` : ''}${t.weights.some((w) => w !== '') ? ` · ${t.weights.map(kg).join(' / ')} kg` : ''}</button>
        <small>${cap(entry.role || '')}${entry.role ? ' · ' : ''}${METHODS[entry.method].label}</small>
      </div>
      <button class="btn icon ghost" aria-label="Exercise options" onClick=${() => setMenu(true)}><${Icon} name="dots" /></button>
    </div>
    ${prev && html`<div class="prev" style="margin-top:6px">Last time (${fmtDateLong(prev.date)}): ${prev.text}</div>`}

    ${entry.method === 'strength' && html`<${Attempts} entry=${entry} upd=${upd} />`}

    <table class="sets"><thead><tr><th>Set</th><th>kg</th><th>Reps</th><th>RPE</th><th></th></tr></thead><tbody>
    ${entry.sets.map((st, i) => {
      const isWork = st.type === 'working' || st.type === 'failure';
      if (isWork) workNo++;
      const hint = isWork ? t.weights[workNo - 1] : '';
      return html`<tr class=${st.done ? 'done' : ''}>
        <td><button class=${'set-type ' + st.type} onClick=${() => cycleType(i)} aria-label=${'Set type: ' + st.type}>${TYPE_LABEL[st.type] || workNo}</button></td>
        <td><input type="number" inputmode="decimal" step="0.25" value=${st.weight} placeholder=${hint !== '' && hint !== undefined ? kg(hint) : 'kg'} onInput=${(ev) => setField(i, 'weight', ev.target.value)} /></td>
        <td><input type="number" inputmode="numeric" value=${st.reps} placeholder=${isWork ? repText : ''} onInput=${(ev) => setField(i, 'reps', ev.target.value)} /></td>
        <td><select value=${st.rpe} onChange=${(ev) => setField(i, 'rpe', ev.target.value)} style="padding:4px;min-height:40px">${RPES.map((r) => html`<option value=${r}>${r || '–'}</option>`)}</select></td>
        <td><button class=${'check ' + (st.done ? 'on' : '')} aria-label="Complete set" onClick=${() => toggleDone(i)}><${Icon} name="check" size="18" /></button></td>
      </tr>`;
    })}
    </tbody></table>
    <div class="row between" style="margin-top:6px">
      <div class="row" style="gap:6px">
        <button class="btn sm" onClick=${addSet}><${Icon} name="plus" size="16" /> Add set</button>
        <button class="btn sm" disabled=${entry.sets.length <= 1} onClick=${removeSet}><${Icon} name="x" size="16" /> Remove set</button>
      </div>
    </div>
    <small class="muted" style="display:block;margin-top:4px">Tap a set number to mark it warm-up (W), drop (D) or failure (F).</small>
    <${Decision} entry=${entry} upd=${upd} finished=${!!ses.finishedAt} />
    <input style="margin-top:8px" placeholder="Notes on this exercise" value=${entry.notes} onInput=${(ev) => upd((e) => { e.notes = ev.target.value; })} />

    ${menu && html`<${Sheet} title=${ex?.name || 'Exercise'} onClose=${() => setMenu(false)}><div class="stack">
      <button class="btn block" onClick=${() => { setMenu(false); setSwap(true); }}><${Icon} name="swap" /> Swap exercise</button>
      <button class="btn block" onClick=${() => { setMenu(false); setVariation(true); }}><${Icon} name="plus" /> New variation of this exercise</button>
      <div class="grid2">
        <button class="btn" disabled=${index === 0} onClick=${() => { updateSession(ses.id, (x) => { const [e] = x.entries.splice(index, 1); x.entries.splice(index - 1, 0, e); }); setMenu(false); }}><${Icon} name="up" /> Move up</button>
        <button class="btn" disabled=${index === ses.entries.length - 1} onClick=${() => { updateSession(ses.id, (x) => { const [e] = x.entries.splice(index, 1); x.entries.splice(index + 1, 0, e); }); setMenu(false); }}><${Icon} name="down" /> Move down</button>
      </div>
      <label class="field"><span>Rest between sets (seconds)</span><input type="number" value=${entry.rest} onInput=${(ev) => upd((e) => { e.rest = Number(ev.target.value); })} /></label>
      <button class="btn block" onClick=${() => { setMenu(false); setScheme(true); }}>Change sets, reps and RPE</button>
      <button class="btn block danger" onClick=${() => { if (confirm('Remove this exercise from today\'s session?')) { updateSession(ses.id, (x) => { x.entries.splice(index, 1); }); setMenu(false); } }}>Remove from today's session</button>
      ${ses.templateId && entry.slotId && getState().templates[ses.templateId]?.slots.some((x) => x.id === entry.slotId) && html`<button class="btn block danger" onClick=${() => {
        if (confirm('Remove this exercise from your ' + ses.name.toLowerCase() + ' plan? It won\'t appear in future ' + ses.name.toLowerCase() + ' sessions. Your history is kept.')) {
          removePlanSlot(ses.templateId, entry.slotId); updateSession(ses.id, (x) => { x.entries.splice(index, 1); }); setMenu(false);
        } }}>Remove from my plan</button>`}
    </div></${Sheet}>`}
    ${scheme && html`<${SchemeSheet} ses=${ses} entry=${entry} upd=${upd} onClose=${() => setScheme(false)} />`}
    ${swap && html`<${ExercisePicker} title="Swap exercise" initialGroup=${ex?.group || ''} onClose=${() => setSwap(false)}
      onPick=${(id) => { upd((e) => { e.exerciseId = id; }); setSwap(false); }} />`}
    ${variation && html`<${Sheet} title="New variation" onClose=${() => setVariation(false)}>
      <${ExerciseForm} initial=${{ parent: ex.parent || ex.id, name: '' }} saveLabel="Create and use"
        onCancel=${() => setVariation(false)} onSave=${(f) => { const id = createExercise(f); upd((e) => { e.exerciseId = id; }); setVariation(false); toast('Variation created'); }} />
    </${Sheet}>`}
    ${info && html`<${Sheet} title=${ex.name} onClose=${() => setInfo(false)}>
      <${ExImage} ex=${ex} cls="thumb lg" /><p>${ex.description}</p>${ex.notes && html`<p class="muted">${ex.notes}</p>`}
      <a class="btn block" href=${'#/exercise/' + ex.id} onClick=${() => setInfo(false)}>Records and history</a>
    </${Sheet}>`}
  </div>`;
}

/** The table is the plan: the target set count follows the working sets in it. */
function syncTarget(e) {
  const n = e.sets.filter((x) => x.type === 'working' || x.type === 'failure').length;
  e.target.sets = n;
  e.target.weights = fill(e.target.weights || [], n);
}

/** Change sets x reps @ RPE for this exercise, e.g. 4 x 6 to 3 x 3. */
function SchemeSheet({ ses, entry, upd, onClose }) {
  const t = entry.target;
  const [f, setF] = useState({ sets: t.sets, repMin: t.repMin, repMax: t.repMax, rpe: t.rpe });
  const [keep, setKeep] = useState(true);
  const tpl = ses.templateId && getState().templates[ses.templateId];
  const slot = tpl && tpl.slots.find((x) => x.id === entry.slotId);
  const num = (k) => (ev) => setF({ ...f, [k]: ev.target.value === '' ? '' : Number(ev.target.value) });
  const apply = () => {
    const sets = Math.max(1, Number(f.sets) || 1);
    const repMax = Number(f.repMax) || Number(f.repMin) || 1;
    const repMin = Math.min(Number(f.repMin) || repMax, repMax);
    upd((e) => {
      const isWork = (x) => x.type === 'working' || x.type === 'failure';
      let n = e.sets.filter(isWork).length;
      while (n < sets) {
        const l = e.sets[e.sets.length - 1];
        e.sets.push({ type: 'working', weight: l?.weight ?? '', reps: '', rpe: '', done: false });
        n++;
      }
      while (n > sets) {
        let i = e.sets.length - 1;
        while (i >= 0 && !isWork(e.sets[i])) i--;
        e.sets.splice(i, 1);
        n--;
      }
      Object.assign(e.target, { repMin, repMax, rpe: f.rpe });
      syncTarget(e);
    });
    if (slot && keep) {
      update((st) => {
        const sl = st.templates[ses.templateId].slots.find((x) => x.id === entry.slotId);
        Object.assign(sl, { sets, repMin, repMax, rpe: f.rpe });
        st.templates[ses.templateId].updatedAt = Date.now();
      });
    }
    onClose();
  };
  return html`<${Sheet} title="Sets, reps and RPE" onClose=${onClose}><div class="stack">
    <div class="grid2" style="grid-template-columns:repeat(4,1fr)">
      <label class="field"><span>Sets</span><input type="number" inputmode="numeric" min="1" value=${f.sets} onInput=${num('sets')} /></label>
      <label class="field"><span>Reps min</span><input type="number" inputmode="numeric" value=${f.repMin} onInput=${num('repMin')} /></label>
      <label class="field"><span>Reps max</span><input type="number" inputmode="numeric" value=${f.repMax} onInput=${num('repMax')} /></label>
      <label class="field"><span>RPE</span><input value=${f.rpe} onInput=${(ev) => setF({ ...f, rpe: ev.target.value })} /></label>
    </div>
    <small class="muted">For a fixed target such as 3 × 3, set reps min and max to the same number. The weight goes up when every set hits reps max.</small>
    ${slot && html`<label class="row" style="gap:8px"><input type="checkbox" checked=${keep} onChange=${(ev) => setKeep(ev.target.checked)} />
      <span>Keep this for the rest of the cycle (otherwise this session only)</span></label>`}
    <button class="btn primary block" onClick=${apply}>Apply</button>
  </div></${Sheet}>`;
}

/** Work up to a top single / double / triple before the main sets (SPEC 4.5). */
function Attempts({ entry, upd }) {
  const list = entry.attempts || [];
  const add = (reps) => upd((e) => { e.attempts ||= []; const l = e.attempts[e.attempts.length - 1]; e.attempts.push({ weight: l?.weight ?? '', reps, rpe: '' }); });
  return html`<div style="margin-top:10px">
    <div class="row between"><small>Work up to a top set</small>
      <div class="row" style="gap:6px">${[1, 2, 3].map((r) => html`<button class="btn sm" onClick=${() => add(r)}>+ ${['Single', 'Double', 'Triple'][r - 1]}</button>`)}</div></div>
    ${list.length > 0 && html`<table class="sets"><thead><tr><th>Top</th><th>kg</th><th>Reps</th><th>RPE</th><th></th></tr></thead><tbody>
      ${list.map((a, i) => html`<tr>
        <td><span class="chip gold">${['1', '2', '3'][a.reps - 1] || a.reps}RM</span></td>
        <td><input type="number" inputmode="decimal" step="0.25" value=${a.weight} onInput=${(ev) => upd((e) => { e.attempts[i].weight = ev.target.value; })} /></td>
        <td><input type="number" inputmode="numeric" value=${a.reps} onInput=${(ev) => upd((e) => { e.attempts[i].reps = Number(ev.target.value); })} /></td>
        <td><select value=${a.rpe} onChange=${(ev) => upd((e) => { e.attempts[i].rpe = ev.target.value; })} style="padding:4px;min-height:40px">${RPES.map((r) => html`<option value=${r}>${r || '–'}</option>`)}</select></td>
        <td><button class="btn icon ghost sm" aria-label="Remove attempt" onClick=${() => upd((e) => { e.attempts.splice(i, 1); })}><${Icon} name="x" size="16" /></button></td>
      </tr>`)}</tbody></table>`}
  </div>`;
}

/** End-of-exercise progression decision (SPEC 5). */
export function Decision({ entry, upd, finished }) {
  const ev = evaluate(entry);
  if (ev.status === 'incomplete') {
    const n = targetSetCount(entry), done = workingSets(entry).length;
    return done ? html`<small class="muted">${done} of ${n} working sets logged.</small>` : null;
  }
  const d = entry.decision || {};
  const setD = (patch) => upd((e) => { e.decision = { ...(e.decision || {}), ...patch }; e.nextEdited = false; });
  const next = nextWeights(entry, d);
  const nextTxt = next.map(kg).join(' / ');
  const overrideField = html`<label class="field" style="margin-top:10px"><span>Input weight increase for next session (kg, optional)</span>
    <input type="number" inputmode="decimal" step="0.25" placeholder="Leave blank to use the choice above" value=${d.override ?? ''}
      onInput=${(e) => setD({ override: e.target.value })} /></label>`;
  const nextLine = html`<div class="next-line" style="margin-top:8px">Next time: ${nextTxt} kg</div>`;

  if (ev.status === 'manual') {
    return html`<div class="decision"><h3>Manual progression</h3><small>Set the target weights for next time.</small>
      <div class="row" style="margin-top:6px">${(d.manualNext || ev.weights).map((w, i) => html`<input type="number" inputmode="decimal" value=${w}
        onInput=${(e) => { const m = [...(d.manualNext || ev.weights)]; m[i] = e.target.value; setD({ manualNext: m }); }} />`)}</div></div>`;
  }

  if (entry.method === 'strength') {
    const hit = ev.status === 'hit-level';
    const opts = hit ? STRENGTH_UP : [0, -2.5, -5];
    const cur = d.increment ?? (hit ? STRENGTH_UP[0] : 0);
    return html`<div class="decision">
      <h3>${hit ? 'All sets hit: weight goes up' : 'Reps missed: weight stays the same'}</h3>
      <div class="row wrap">${opts.map((o) => html`<button class=${'btn sm ' + (Number(cur) === o && (d.override ?? '') === '' ? 'selected' : '')} onClick=${() => setD({ increment: o, override: '' })}>
        ${o === 0 ? 'Same weight' : `${o > 0 ? '+' : '−'}${Math.abs(o)} kg (${Math.abs(o) / 2} a side)`}</button>`)}</div>
      ${nextLine}${overrideField}</div>`;
  }

  // Double / triple progression
  if (ev.status === 'miss') {
    return html`<div class="decision"><h3>Not every set hit ${entry.target.repMax}: same weights next time</h3>${nextLine}${overrideField}</div>`;
  }
  if (ev.status === 'hit-staggered') {
    return html`<div class="decision"><h3>All sets hit: the next set catches up</h3>${nextLine}${overrideField}</div>`;
  }
  const chosen = d.choice;
  const inc = d.increment ?? '';
  const n = targetSetCount(entry);
  return html`<div class="decision">
    <h3>All ${n} sets hit ${entry.target.repMax}: the weight goes up</h3>
    <div class="grid2">
      <button class=${'btn ' + (chosen === 'all' ? 'selected' : '')} onClick=${() => setD({ choice: 'all' })}>All sets up</button>
      <button class=${'btn ' + (chosen === 'first' ? 'selected' : '')} onClick=${() => setD({ choice: 'first' })}>First set only</button>
    </div>
    <small style="display:block;margin:10px 0 4px">Increase by (minimum ${HYPERTROPHY_MIN} kg)</small>
    <div class="row wrap">${HYPERTROPHY_UP.map((o) => html`<button class=${'btn sm ' + (Number(inc) === o && (d.override ?? '') === '' ? 'selected' : '')} onClick=${() => setD({ increment: o, override: '' })}>+${o} kg</button>`)}
      <input type="number" inputmode="decimal" step="0.25" style="width:110px" placeholder="Other kg" value=${HYPERTROPHY_UP.includes(Number(inc)) ? '' : inc}
        onInput=${(e) => setD({ increment: e.target.value })} /></div>
    ${inc !== '' && Number(inc) < HYPERTROPHY_MIN && html`<small class="chip bad" style="margin-top:6px">Minimum increase is ${HYPERTROPHY_MIN} kg</small>`}
    ${chosen ? nextLine : html`<div class="due" style="margin-top:8px">Choose all sets or first set only.</div>`}
    ${overrideField}
  </div>`;
}

/** Finish screen: review next-time targets, then save. */
export function FinishSession() {
  const s = useStore();
  const ses = s.activeSessionId && s.sessions[s.activeSessionId];
  if (!ses) return html`<div><${TopBar} title="Finish session" back="/" /><div class="card empty">No session in progress.</div></div>`;
  const rows = ses.entries.map((e) => ({ e, ex: getExercise(e.exerciseId), ev: evaluate(e), next: nextWeights(e, e.decision || {}) }));
  const needs = rows.filter((r) => r.ev.ask && !r.e.decision?.choice && (r.e.decision?.override ?? '') === '');
  const undone = rows.filter((r) => r.ev.status === 'incomplete');
  return html`<div>
    <${TopBar} title="Finish session" back="/session" />
    ${needs.length > 0 && html`<div class="card gold"><b>${needs.length} exercise${needs.length > 1 ? 's need' : ' needs'} a choice</b>
      <p class="muted" style="margin:4px 0 0">${needs.map((r) => r.ex?.name).join(', ')}: choose all sets or first set only. If you finish now, the weight stays the same.</p></div>`}
    ${undone.length > 0 && html`<div class="card"><small>Not all working sets logged for: ${undone.map((r) => r.ex?.name).join(', ')}. Their weights stay the same.</small></div>`}
    <div class="card"><h2>Next time</h2>
      <table class="table"><tbody>${rows.map((r) => html`<tr><td>${r.ex?.name}</td><td style="text-align:right"><b>${r.next.map(kg).join(' / ')}</b> kg</td></tr>`)}</tbody></table></div>
    <button class="btn primary big block" onClick=${() => { const id = ses.id; finishSession(id); toast('Session saved'); go('/history/' + id); }}>Save session</button>
    <div class="row between" style="margin-top:12px">
      <button class="btn ghost" onClick=${() => go('/session')}>Back to session</button>
      <button class="btn ghost danger" onClick=${() => { if (confirm('Discard this session? Nothing will be saved.')) { discardSession(ses.id); go('/'); } }}>Discard</button>
    </div>
  </div>`;
}

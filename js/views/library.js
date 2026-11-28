// Exercise library and exercise detail: records, charts, history (SPEC 3, 8).
import { html, useState, useMemo, useStore, go, TopBar, Icon, ExImage, Sheet, ExerciseForm, LineChart, cap, kg, fmtDateLong, toast } from '../ui.js';
import { allExercises, getExercise, saveExercise, createExercise, variationsOf, recordsFor, historyFor } from '../store.js';
import { GROUPS, EQUIPMENT, PATTERNS } from '../data/exercises.js';
import { e1rm, METHODS } from '../logic/progression.js';

export function Library() {
  useStore();
  const [q, setQ] = useState('');
  const [group, setGroup] = useState('');
  const [eq, setEq] = useState('');
  const [pat, setPat] = useState('');
  const [adding, setAdding] = useState(false);
  const all = allExercises();
  const list = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    return all.filter((e) => (!group || e.group === group) && (!eq || e.equipment === eq) && (!pat || e.pattern === pat))
      .filter((e) => terms.every((t) => (e.name + ' ' + e.equipment + ' ' + (e.muscles || []).join(' ')).toLowerCase().includes(t)))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [q, group, eq, pat, all.length]);
  const shown = list.slice(0, 200);
  return html`<div>
    <${TopBar} title="Exercise library" right=${html`<button class="btn sm primary" onClick=${() => setAdding(true)}><${Icon} name="plus" size="16" /> New</button>`} />
    <input type="search" placeholder=${`Search ${all.length} exercises`} value=${q} onInput=${(e) => setQ(e.target.value)} />
    <div class="chips" style="margin:8px 0">
      <button class=${'chip ' + (!group ? 'gold' : '')} onClick=${() => setGroup('')}>All muscles</button>
      ${GROUPS.map((g) => html`<button class=${'chip ' + (group === g ? 'gold' : '')} onClick=${() => setGroup(g)}>${cap(g)}</button>`)}
    </div>
    <div class="grid2" style="margin-bottom:8px">
      <select value=${eq} onChange=${(e) => setEq(e.target.value)}><option value="">Any equipment</option>${EQUIPMENT.map((x) => html`<option value=${x}>${cap(x)}</option>`)}</select>
      <select value=${pat} onChange=${(e) => setPat(e.target.value)}><option value="">Any movement</option>${PATTERNS.map((x) => html`<option value=${x}>${cap(x)}</option>`)}</select>
    </div>
    <small class="muted">${list.length} exercises${list.length > shown.length ? `, showing ${shown.length}: search to narrow down` : ''}</small>
    <div class="card" style="margin-top:8px;padding-top:4px;padding-bottom:4px">
      ${shown.map((e) => html`<div class="list-item" onClick=${() => go('/exercise/' + e.id)}>
        <${ExImage} ex=${e} /><div class="grow"><div class="ellipsis"><b>${e.name}</b></div>
        <small>${cap(e.equipment)} · ${cap(e.pattern)}${!e.builtin ? ' · custom' : ''}</small></div></div>`)}
      ${!shown.length && html`<div class="empty">No matches. <button class="linkish" onClick=${() => setAdding(true)}>Add “${q}” as a new exercise</button></div>`}
    </div>
    ${adding && html`<${Sheet} title="New exercise" onClose=${() => setAdding(false)}>
      <${ExerciseForm} initial=${{ name: q, group: group || 'chest' }} onCancel=${() => setAdding(false)}
        onSave=${(f) => { const id = createExercise(f); setAdding(false); toast('Exercise added'); go('/exercise/' + id); }} />
    </${Sheet}>`}
  </div>`;
}

const REP_COLORS = { 1: '#f0c75a', 2: '#e08a3c', 3: '#7fb3ff' };

export function ExerciseDetail({ id }) {
  useStore();
  const ex = getExercise(id);
  const [editing, setEditing] = useState(false);
  const [newVar, setNewVar] = useState(false);
  const [showE1, setShowE1] = useState(false);
  if (!ex) return html`<div><${TopBar} title="Exercise" back="/library" /><div class="card empty">Exercise not found.</div></div>`;
  const parent = ex.parent ? getExercise(ex.parent) : null;
  const vars = variationsOf(ex.id);
  const recs = recordsFor(ex.id);
  const hist = historyFor(ex.id);

  // Strength over time: best single / double / triple per session (SPEC 8.2).
  const series = [1, 2, 3].map((r) => ({
    label: ['Singles', 'Doubles', 'Triples'][r - 1], color: REP_COLORS[r],
    points: hist.map(({ session, entry }) => {
      const sets = [...(entry.attempts || []), ...entry.sets.filter((s) => s.done && s.type !== 'warmup')].filter((s) => Number(s.reps) === r);
      if (!sets.length) return null;
      const best = sets.reduce((a, b) => (Number(b.weight) > Number(a.weight) ? b : a));
      return { x: session.startedAt, y: Number(best.weight), note: best.rpe ? 'RPE ' + best.rpe : '' };
    }).filter(Boolean).reverse(),
  }));
  const e1Series = { label: 'Estimated 1RM', color: '#9b968b', dash: '4 3', points: hist.map(({ session, entry }) => {
    const all = [...(entry.attempts || []), ...entry.sets.filter((s) => s.done && s.type !== 'warmup')];
    const best = Math.max(0, ...all.map((s) => e1rm(s.weight, s.reps)));
    return best ? { x: session.startedAt, y: Math.round(best * 10) / 10 } : null;
  }).filter(Boolean).reverse() };
  const methodsWithRecs = Object.keys(recs);

  return html`<div>
    <${TopBar} title=${ex.name} back right=${html`<button class="btn sm" onClick=${() => setEditing(true)}><${Icon} name="edit" size="16" /> Edit</button>`} />
    <${ExImage} ex=${ex} cls="thumb lg" />
    <div class="row wrap" style="gap:6px;margin:10px 0">
      <span class="chip gold">${cap(ex.group)}</span><span class="chip">${cap(ex.equipment)}</span><span class="chip">${cap(ex.pattern)}</span>
      ${(ex.muscles || []).map((m) => html`<span class="chip">${m}</span>`)}
    </div>
    ${parent && html`<p>Variation of <a href=${'#/exercise/' + parent.id}>${parent.name}</a></p>`}
    <p>${ex.description}</p>${ex.notes && html`<p class="muted">${ex.notes}</p>`}

    <div class="section-title"><h2>Personal records</h2></div>
    ${!methodsWithRecs.length && html`<div class="card empty">No records yet.</div>`}
    ${methodsWithRecs.map((m) => html`<div class="card"><h3>${m === 'strength' ? 'Strength and top sets' : METHODS[m]?.label || cap(m)}</h3>
      <table class="table"><thead><tr><th>Reps</th><th>Weight</th><th>RPE</th><th>Date</th></tr></thead><tbody>
      ${Object.values(recs[m]).sort((a, b) => a.reps - b.reps).map((r) => html`<tr><td>${r.reps}</td><td><b>${kg(r.weight)} kg</b></td><td>${r.rpe || '–'}</td><td><a href=${'#/history/' + r.sessionId}>${fmtDateLong(r.date)}</a></td></tr>`)}
      </tbody></table></div>`)}
    ${methodsWithRecs.includes('double') && methodsWithRecs.includes('triple') && html`<small class="muted">Double and triple progression records are kept separately.</small>`}

    <div class="section-title"><h2>Strength over time</h2>
      <label class="row" style="gap:6px;font-size:13px"><input type="checkbox" checked=${showE1} onChange=${(e) => setShowE1(e.target.checked)} /> Est. 1RM</label></div>
    <div class="card"><${LineChart} series=${showE1 ? [...series, e1Series] : series} /></div>

    <div class="section-title"><h2>Variations</h2><button class="btn sm" onClick=${() => setNewVar(true)}><${Icon} name="plus" size="16" /> Add</button></div>
    <div class="card" style="padding-top:4px;padding-bottom:4px">
      ${vars.length ? vars.map((v) => html`<div class="list-item" onClick=${() => go('/exercise/' + v.id)}><${ExImage} ex=${v} /><b class="grow">${v.name}</b></div>`)
      : html`<div class="empty">No variations yet.</div>`}</div>

    <div class="section-title"><h2>History</h2><small>${hist.length} sessions</small></div>
    ${hist.slice(0, 30).map(({ session, entry }) => html`<div class="card" style="cursor:pointer" onClick=${() => go('/history/' + session.id)}>
      <div class="row between"><b>${fmtDateLong(session.startedAt)}</b><small>${METHODS[entry.method].label}</small></div>
      <small>${[...(entry.attempts || []).map((a) => `top ${kg(a.weight)}×${a.reps}${a.rpe ? ' @' + a.rpe : ''}`),
        ...entry.sets.filter((s) => s.done).map((s) => `${kg(s.weight)}×${s.reps}${s.rpe ? ' @' + s.rpe : ''}`)].join(', ')}</small>
    </div>`)}

    ${editing && html`<${Sheet} title=${'Edit ' + ex.name} onClose=${() => setEditing(false)}>
      ${ex.builtin && html`<p class="muted" style="margin-top:0">Built-in exercise: your edits are saved to your library and the original is kept.</p>`}
      <${ExerciseForm} initial=${ex} onCancel=${() => setEditing(false)} onSave=${(f) => { saveExercise({ ...f, id: ex.id }); setEditing(false); toast('Saved'); }} />
    </${Sheet}>`}
    ${newVar && html`<${Sheet} title=${'New variation of ' + ex.name} onClose=${() => setNewVar(false)}>
      <${ExerciseForm} initial=${{ parent: ex.parent || ex.id, name: '' }} onCancel=${() => setNewVar(false)}
        onSave=${(f) => { const vid = createExercise(f); setNewVar(false); go('/exercise/' + vid); }} />
    </${Sheet}>`}
  </div>`;
}

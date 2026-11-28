// Statistics: weekly volume per muscle group, 1RM calculator, best lifts (SPEC 1.1, 8).
import { html, useState, useStore, TopBar, kg, cap, fmtDate } from '../ui.js';
import { finishedSessions, getExercise } from '../store.js';
import { MUSCLE_GROUP, GROUPS } from '../data/exercises.js';
import { e1rm } from '../logic/progression.js';

function weekStart(ts) {
  const d = new Date(ts);
  const day = (d.getDay() + 6) % 7; // Monday = 0
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - day);
  return d.getTime();
}

/** Working sets per muscle group for a week. Primary muscle counts 1, others 0.5. */
function volume(sessions) {
  const sets = {}, tonnage = {};
  for (const g of GROUPS) { sets[g] = 0; tonnage[g] = 0; }
  for (const s of sessions) for (const e of s.entries) {
    const ex = getExercise(e.exerciseId);
    if (!ex) continue;
    const done = e.sets.filter((x) => x.done && x.type !== 'warmup');
    const groups = new Map();
    (ex.muscles || []).forEach((m, i) => {
      const g = MUSCLE_GROUP[m];
      if (g) groups.set(g, Math.max(groups.get(g) || 0, i === 0 ? 1 : 0.5));
    });
    if (!groups.size) groups.set(ex.group, 1);
    for (const [g, w] of groups) {
      sets[g] += done.length * w;
      tonnage[g] += done.reduce((a, x) => a + Number(x.weight || 0) * Number(x.reps || 0), 0) * w;
    }
  }
  return { sets, tonnage };
}

export function Stats() {
  useStore();
  const all = finishedSessions();
  const thisWeek = weekStart(Date.now());
  const [offset, setOffset] = useState(0);
  const ws = thisWeek - offset * 7 * 86400000;
  const inWeek = all.filter((s) => s.startedAt >= ws && s.startedAt < ws + 7 * 86400000);
  const v = volume(inWeek);
  const max = Math.max(1, ...Object.values(v.sets));
  const [w, setW] = useState('');
  const [r, setR] = useState('');
  const est = e1rm(w, r);

  // Best estimated 1RM per exercise, across all time.
  const best = {};
  for (const s of all) for (const e of s.entries) for (const x of [...(e.attempts || []), ...e.sets.filter((y) => y.done && y.type !== 'warmup')]) {
    const v1 = e1rm(x.weight, x.reps);
    if (v1 && (!best[e.exerciseId] || v1 > best[e.exerciseId].e)) best[e.exerciseId] = { e: v1, w: x.weight, r: x.reps, d: s.startedAt };
  }
  const top = Object.entries(best).sort((a, b) => b[1].e - a[1].e).slice(0, 10);

  return html`<div><${TopBar} title="Stats" />
    <div class="grid2">
      <div class="kpi"><b>${all.length}</b><span>sessions logged</span></div>
      <div class="kpi"><b>${inWeek.length}</b><span>sessions this week</span></div>
    </div>

    <div class="section-title"><h2>Weekly volume</h2>
      <div class="row" style="gap:6px"><button class="btn sm" onClick=${() => setOffset(offset + 1)}>‹</button>
      <small>${offset === 0 ? 'This week' : 'w/c ' + fmtDate(ws)}</small>
      <button class="btn sm" disabled=${offset === 0} onClick=${() => setOffset(offset - 1)}>›</button></div></div>
    <div class="card">
      <small class="muted">Working sets per muscle group. Sets count fully for the main muscle and half for others.</small>
      ${GROUPS.map((g) => html`<div class="bar-row"><span>${cap(g)}</span>
        <div class="bar-track"><div class="bar-fill" style=${`width:${(v.sets[g] / max) * 100}%`}></div></div><b style="text-align:right">${Math.round(v.sets[g] * 10) / 10}</b></div>`)}
    </div>

    <div class="section-title"><h2>One-rep max calculator</h2></div>
    <div class="card"><div class="grid2">
      <label class="field"><span>Weight (kg)</span><input type="number" inputmode="decimal" value=${w} onInput=${(e) => setW(e.target.value)} /></label>
      <label class="field"><span>Reps</span><input type="number" inputmode="numeric" value=${r} onInput=${(e) => setR(e.target.value)} /></label></div>
      ${est > 0 && html`<div style="margin-top:10px"><div class="next-line">Estimated 1RM: ${kg(est)} kg</div>
        <table class="table" style="margin-top:6px"><tbody>${[2, 3, 4, 5, 6, 8, 10, 12].map((n) => html`<tr><td>${n} reps</td><td>${kg(Math.round((est / (1 + n / 30)) * 4) / 4)} kg</td></tr>`)}</tbody></table>
        <small class="muted">Epley formula. Estimates are less reliable above 10 reps.</small></div>`}
    </div>

    <div class="section-title"><h2>Best lifts (estimated 1RM)</h2></div>
    <div class="card">${top.length ? html`<table class="table"><tbody>${top.map(([id, b]) => html`<tr>
      <td><a href=${'#/exercise/' + id}>${getExercise(id)?.name}</a></td><td>${kg(b.w)}×${b.r}</td><td><b>${kg(b.e)}</b></td></tr>`)}</tbody></table>`
      : html`<div class="empty">Log some sessions to see your best lifts.</div>`}</div>
  </div>`;
}

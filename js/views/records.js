// Records: recent PRs and the best lifts for every exercise (SPEC 8.1).
import { html, useState, useStore, go, TopBar, ExImage, kg, fmtDateLong } from '../ui.js';
import { finishedSessions, getExercise } from '../store.js';
import { e1rm, METHODS } from '../logic/progression.js';

const methodOf = (e, fromAttempt) => (fromAttempt || e.method === 'strength' ? 'strength' : e.method);
const methodLabel = (m) => (m === 'strength' ? 'Strength' : METHODS[m]?.label || m);

/**
 * Walk all sessions oldest first. A PR is a heavier weight than ever before
 * for the same exercise, rep count and method (double and triple kept apart).
 */
function computeRecords() {
  const best = {}; // exId|method|reps -> { weight, ... }
  const events = [];
  const sessions = [...finishedSessions()].reverse();
  for (const s of sessions) {
    for (const e of s.entries) {
      const sets = [
        ...(e.attempts || []).map((a) => ({ ...a, m: methodOf(e, true) })),
        ...e.sets.filter((x) => x.done && x.type !== 'warmup').map((x) => ({ ...x, m: methodOf(e, false) })),
      ];
      for (const x of sets) {
        const w = Number(x.weight), r = Number(x.reps);
        if (!w || !r) continue;
        const k = `${e.exerciseId}|${x.m}|${r}`;
        const prev = best[k];
        if (!prev || w > prev.weight) {
          const rec = { exerciseId: e.exerciseId, method: x.m, reps: r, weight: w, rpe: x.rpe, date: s.startedAt, sessionId: s.id, prev: prev?.weight ?? null };
          best[k] = rec;
          if (prev) events.push(rec);
        }
      }
    }
  }
  return { best: Object.values(best), events: events.reverse() };
}

export function Records() {
  useStore();
  const [q, setQ] = useState('');
  const { best, events } = computeRecords();
  const recent = events.filter((ev) => ev.date > Date.now() - 30 * 86400000).slice(0, 20);

  // One row per exercise: best single / double / triple (any method) and estimated 1RM.
  const byEx = {};
  for (const r of best) {
    const row = (byEx[r.exerciseId] ||= { id: r.exerciseId, reps: {}, e1: 0, last: 0 });
    if (r.reps <= 3 && (!row.reps[r.reps] || r.weight > row.reps[r.reps].weight)) row.reps[r.reps] = r;
    row.e1 = Math.max(row.e1, e1rm(r.weight, r.reps));
    row.last = Math.max(row.last, r.date);
  }
  const rows = Object.values(byEx)
    .map((r) => ({ ...r, ex: getExercise(r.id) }))
    .filter((r) => r.ex && (!q || r.ex.name.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => b.e1 - a.e1);

  return html`<div><${TopBar} title="Records" />
    <div class="section-title"><h2>New PRs (last 30 days)</h2></div>
    ${recent.length ? html`<div class="card">${recent.map((ev) => html`<div class="list-item" onClick=${() => go('/exercise/' + ev.exerciseId)}>
      <div class="grow"><b>${getExercise(ev.exerciseId)?.name}</b><br /><small>${ev.reps} rep${ev.reps > 1 ? 's' : ''} · ${methodLabel(ev.method)} · ${fmtDateLong(ev.date)}</small></div>
      <div style="text-align:right"><div class="next-line" style="font-size:20px">${kg(ev.weight)} kg</div><small class="muted">was ${kg(ev.prev)} kg</small></div>
    </div>`)}</div>`
    : html`<div class="card empty">Beat a previous best and it appears here.</div>`}

    <div class="section-title"><h2>All records</h2><small>${rows.length} exercises</small></div>
    <input type="search" placeholder="Search your records" value=${q} onInput=${(e) => setQ(e.target.value)} style="margin-bottom:10px" />
    ${rows.length ? html`<div class="card" style="padding-top:4px;padding-bottom:4px">${rows.map((r) => html`<div class="list-item" onClick=${() => go('/exercise/' + r.id)}>
      <${ExImage} ex=${r.ex} />
      <div class="grow"><b class="ellipsis" style="display:block">${r.ex.name}</b>
        <small>${[1, 2, 3].map((n) => (r.reps[n] ? `${n}RM ${kg(r.reps[n].weight)}` : null)).filter(Boolean).join(' · ') || 'Rep records inside'}</small></div>
      <div style="text-align:right"><div class="next-line" style="font-size:19px">${kg(r.e1)}</div><small class="muted">est. 1RM</small></div>
    </div>`)}</div>`
    : html`<div class="card empty">Your records appear here once you've logged sessions.</div>`}
  </div>`;
}

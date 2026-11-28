// Session history: list, view and edit past sessions (SPEC 8.3).
import { html, useState, useStore, go, TopBar, fmtDate, fmtDateLong, kg, Icon } from '../ui.js';
import { finishedSessions, getExercise, updateSession, discardSession } from '../store.js';
import { SessionBody } from './session.js';
import { METHODS } from '../logic/progression.js';

export function HistoryList() {
  useStore();
  const list = finishedSessions();
  const byMonth = {};
  for (const s of list) {
    const k = new Date(s.startedAt).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    (byMonth[k] ||= []).push(s);
  }
  return html`<div><${TopBar} title="History" />
    ${!list.length && html`<div class="card empty">Finished sessions appear here.</div>`}
    ${Object.entries(byMonth).map(([m, ss]) => html`<div class="section-title"><h2>${m}</h2><small>${ss.length} sessions</small></div>
      ${ss.map((s) => html`<div class="card" style="cursor:pointer" onClick=${() => go('/history/' + s.id)}>
        <div class="row between"><b>${s.name}</b><small>${fmtDate(s.startedAt)}</small></div>
        ${s.entries.map((e) => {
          const sets = e.sets.filter((x) => x.done && x.type !== 'warmup');
          return html`<div class="row between" style="font-size:13px"><span class="ellipsis grow">${getExercise(e.exerciseId)?.name}</span>
            <span class="muted">${sets.map((x) => `${kg(x.weight)}×${x.reps}`).join(', ')}</span></div>`;
        })}
      </div>`)}`)}
  </div>`;
}

export function HistoryDetail({ id }) {
  const s = useStore();
  const ses = s.sessions[id];
  const [editing, setEditing] = useState(false);
  if (!ses || ses.deleted) return html`<div><${TopBar} title="Session" back="/history" /><div class="card empty">Session not found.</div></div>`;
  const mins = ses.finishedAt ? Math.round((ses.finishedAt - ses.startedAt) / 60000) : 0;
  return html`<div>
    <${TopBar} title=${ses.name} back="/history" right=${html`<button class=${'btn sm ' + (editing ? 'primary' : '')} onClick=${() => setEditing(!editing)}><${Icon} name="edit" size="16" /> ${editing ? 'Done' : 'Edit'}</button>`} />
    <small class="muted">${fmtDateLong(ses.startedAt)} · ${mins} min</small>
    ${editing ? html`<div>
      <label class="field" style="margin-top:10px"><span>Date</span><input type="date" value=${new Date(ses.startedAt).toISOString().slice(0, 10)}
        onChange=${(e) => { const d = new Date(e.target.value); if (!isNaN(d)) updateSession(id, (x) => { const dur = x.finishedAt - x.startedAt; const o = new Date(x.startedAt); d.setHours(o.getHours(), o.getMinutes()); x.startedAt = d.getTime(); x.finishedAt = x.startedAt + dur; }); }} /></label>
      <${SessionBody} ses=${ses} live=${false} />
      <${NextEditor} ses=${ses} />
      <button class="btn block danger" style="margin-top:12px" onClick=${() => { if (confirm('Delete this session permanently?')) { discardSession(id); go('/history'); } }}>Delete session</button>
    </div>` : html`<div style="margin-top:10px">
      ${ses.entries.map((e) => {
        const ex = getExercise(e.exerciseId);
        return html`<div class="card">
          <div class="row between"><a href=${'#/exercise/' + e.exerciseId}><b>${ex?.name}</b></a><small>${METHODS[e.method].label}</small></div>
          ${(e.attempts || []).length > 0 && html`<small class="muted">Work-up: ${e.attempts.map((a) => `${kg(a.weight)}×${a.reps}${a.rpe ? ' @' + a.rpe : ''}`).join(', ')}</small>`}
          <table class="table"><tbody>${e.sets.filter((x) => x.done).map((x, i) => html`<tr><td>${x.type === 'working' ? i + 1 : x.type}</td><td>${kg(x.weight)} kg</td><td>× ${x.reps}</td><td>${x.rpe ? 'RPE ' + x.rpe : ''}</td></tr>`)}</tbody></table>
          ${e.next && html`<div class="target" style="margin-top:6px">Next time: ${e.next.map(kg).join(' / ')} kg</div>`}
          ${e.notes && html`<small class="muted">${e.notes}</small>`}
        </div>`;
      })}
      ${ses.notes && html`<div class="card"><small>Notes</small><div>${ses.notes}</div></div>`}
    </div>`}
  </div>`;
}

/** Direct edit of the next-time targets a past session produced. */
function NextEditor({ ses }) {
  return html`<div class="card"><h2>Next-time targets</h2><small class="muted">Worked out from the session. Override here if needed.</small>
    ${ses.entries.map((e, ei) => html`<div style="margin-top:8px"><small>${getExercise(e.exerciseId)?.name}</small>
      <div class="row">${(e.next || []).map((w, i) => html`<input type="number" inputmode="decimal" value=${w}
        onInput=${(ev) => updateSession(ses.id, (x) => { x.entries[ei].next[i] = ev.target.value === '' ? '' : Number(ev.target.value); x.entries[ei].nextEdited = true; })} />`)}</div></div>`)}
  </div>`;
}

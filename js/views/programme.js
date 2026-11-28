// Programme editor: session templates, slots, rotation (SPEC 4, 5.4, 7).
import { html, useState, useStore, go, TopBar, Icon, ExImage, ExercisePicker, Sheet, cap, toast } from '../ui.js';
import { getState, update, getExercise, rotationStatus, methodLocked, uid, intervalFor } from '../store.js';
import { METHODS, fmtRpe } from '../logic/progression.js';

export function Programme() {
  const s = useStore();
  const tpls = Object.values(s.templates).filter((t) => !t.deleted);
  const order = { 'upper-chest': 1, 'upper-shoulders': 2, 'upper-back': 3, lower: 4 };
  tpls.sort((a, b) => (order[a.id] || 9) - (order[b.id] || 9));
  const r = s.settings.rotation;
  return html`<div><${TopBar} title="Programme" />
    <div class="card"><h3>Rotation</h3>
      <small>Primary every ${r.primary} sessions of that focus · secondary every ${r.secondaryMin}–${r.secondaryMax} · tertiary every ${r.tertiaryMin}–${r.tertiaryMax}</small>
      <div><a href="#/settings" style="font-size:13px">Change intervals</a></div></div>
    ${tpls.map((t) => html`<div class="card" style="cursor:pointer" onClick=${() => go('/programme/' + t.id)}>
      <div class="row between"><h2 style="margin:0">${t.name}</h2><span class="chip">${cap(t.kind)}</span></div>
      ${t.slots.map((sl) => {
        const rs = rotationStatus(sl);
        return html`<div class="row between" style="font-size:13px;margin-top:4px">
          <span class="ellipsis grow">${sl.role === 'primary' ? html`<b class="target">${getExercise(sl.exerciseId)?.name}</b>` : getExercise(sl.exerciseId)?.name}</span>
          <span class=${rs.due ? 'due' : 'muted'}>${rs.due ? 'rotate now' : `changes in ${rs.left}`}</span></div>`;
      })}
    </div>`)}
    <button class="btn block" onClick=${() => {
      const id = uid();
      update((st) => { st.templates[id] = { id, name: 'New session', kind: 'upper', focus: 'other', slots: [], updatedAt: Date.now() }; });
      go('/programme/' + id);
    }}><${Icon} name="plus" /> New session template</button>
  </div>`;
}

export function TemplateEditor({ id }) {
  const s = useStore();
  const t = s.templates[id];
  const [picking, setPicking] = useState(null);
  const [editSlot, setEditSlot] = useState(null);
  if (!t) return html`<div><${TopBar} title="Template" back="/programme" /><div class="card empty">Not found.</div></div>`;
  const upd = (fn) => update((st) => { fn(st.templates[id]); st.templates[id].updatedAt = Date.now(); });
  const move = (i, d) => upd((x) => { const [sl] = x.slots.splice(i, 1); x.slots.splice(i + d, 0, sl); });
  return html`<div>
    <${TopBar} title=${t.name} back="/programme" />
    <div class="card grid2">
      <label class="field"><span>Name</span><input value=${t.name} onInput=${(e) => upd((x) => { x.name = e.target.value; })} /></label>
      <label class="field"><span>Copy</span><button class="btn block" onClick=${() => {
        const nid = uid();
        update((st) => { st.templates[nid] = { ...structuredClone(t), id: nid, name: t.name + ' (copy)', focus: 'other', slots: t.slots.map((sl) => ({ ...sl, id: uid(), used: 0 })), updatedAt: Date.now() }; });
        toast('Template copied'); go('/programme/' + nid);
      }}>Duplicate template</button></label>
    </div>
    ${t.slots.map((sl, i) => {
      const ex = getExercise(sl.exerciseId);
      const rs = rotationStatus(sl);
      return html`<div class=${'card ' + (sl.role === 'primary' ? 'gold' : '')}>
        <div class="row between"><small>${i + 1}. ${sl.label}</small><span class=${'chip ' + (sl.role === 'primary' ? 'gold' : '')}>${cap(sl.role)}</span></div>
        <div class="ex-head" style="margin-top:6px"><${ExImage} ex=${ex} />
          <div class="grow"><div class="ex-name">${ex?.name || 'No exercise'}</div>
          <div class="target">${METHODS[sl.method].label} · ${sl.sets} × ${sl.repMin === sl.repMax ? sl.repMax : `${sl.repMin}–${sl.repMax}`}${sl.rpe ? ` @ RPE ${fmtRpe(sl.rpe)}` : ''}</div>
          <small class=${rs.due ? 'due' : 'muted'}>${rs.used} of ${rs.min}${rs.max !== rs.min ? '–' + rs.max : ''} sessions${rs.due ? ': rotation due' : ` · changes in ${rs.left}`}</small></div>
        </div>
        <div class="row wrap" style="margin-top:8px">
          <button class="btn sm" onClick=${() => setEditSlot(sl.id)}><${Icon} name="edit" size="16" /> Edit</button>
          <button class="btn sm" onClick=${() => setPicking(sl.id)}><${Icon} name="swap" size="16" /> Exercise</button>
          <button class="btn sm icon" aria-label="Move up" disabled=${i === 0} onClick=${() => move(i, -1)}><${Icon} name="up" size="16" /></button>
          <button class="btn sm icon" aria-label="Move down" disabled=${i === t.slots.length - 1} onClick=${() => move(i, 1)}><${Icon} name="down" size="16" /></button>
        </div>
      </div>`;
    })}
    <button class="btn block" onClick=${() => upd((x) => x.slots.push({ id: uid(), label: 'New exercise', role: 'secondary', method: 'double', sets: 2, repMin: 8, repMax: 12, rpe: '9-9.5', exerciseId: null, used: 0, pool: [] }))}>
      <${Icon} name="plus" /> Add exercise slot</button>
    ${picking && html`<${ExercisePicker} onClose=${() => setPicking(null)} onPick=${(exId) => {
      upd((x) => { const sl = x.slots.find((y) => y.id === picking); if (sl.exerciseId !== exId) { sl.exerciseId = exId; sl.used = 0; } });
      setPicking(null);
    }} />`}
    ${editSlot && html`<${SlotEditor} tplId=${id} slotId=${editSlot} onClose=${() => setEditSlot(null)} />`}
  </div>`;
}

function SlotEditor({ tplId, slotId, onClose }) {
  const s = useStore();
  const t = s.templates[tplId];
  const sl = t.slots.find((x) => x.id === slotId);
  const [unlock, setUnlock] = useState(false);
  const [addPool, setAddPool] = useState(false);
  if (!sl) return null;
  const upd = (fn) => update((st) => { fn(st.templates[tplId].slots.find((x) => x.id === slotId)); st.templates[tplId].updatedAt = Date.now(); });
  const locked = methodLocked(sl) && !unlock;
  const rs = rotationStatus(sl);
  const iv = intervalFor(sl);
  const methods = sl.role === 'primary' ? ['strength', 'manual'] : ['double', 'triple', 'manual'];
  return html`<${Sheet} title="Edit slot" onClose=${onClose}><div class="stack">
    <label class="field"><span>Label</span><input value=${sl.label} onInput=${(e) => upd((x) => { x.label = e.target.value; })} /></label>
    <div><small>Category</small><div class="row wrap" style="margin-top:6px">${['primary', 'secondary', 'tertiary'].map((r) => html`
      <button class=${'btn sm ' + (sl.role === r ? 'selected' : '')} onClick=${() => upd((x) => {
        x.role = r;
        if (r === 'primary') { x.method = 'strength'; x.sets = 4; x.repMin = 6; x.repMax = 6; x.rpe = '8'; }
        else if (x.method === 'strength') { x.method = 'double'; x.sets = 2; x.repMin = 8; x.repMax = 12; x.rpe = '9-9.5'; }
      })}>${cap(r)}</button>`)}</div></div>
    <div><small>Progression method</small>
      ${locked ? html`<div class="row" style="margin-top:6px"><span class="chip gold">${METHODS[sl.method].label}</span>
        <span class="lock">Locked until this exercise rotates (${rs.left} session${rs.left === 1 ? '' : 's'} left)</span></div>`
      : html`<div class="row wrap" style="margin-top:6px">${methods.map((m) => html`<button class=${'btn sm ' + (sl.method === m ? 'selected' : '')}
        onClick=${() => upd((x) => { x.method = m; if (m === 'double') x.sets = 2; if (m === 'triple') x.sets = 3; })}>${METHODS[m].label}</button>`)}</div>`}
    </div>
    <div class="grid2" style="grid-template-columns:repeat(4,1fr)">
      <label class="field"><span>Sets</span><input type="number" value=${sl.sets} disabled=${locked && sl.method !== 'manual'} onInput=${(e) => upd((x) => { x.sets = Number(e.target.value); })} /></label>
      <label class="field"><span>Reps min</span><input type="number" value=${sl.repMin} onInput=${(e) => upd((x) => { x.repMin = Number(e.target.value); })} /></label>
      <label class="field"><span>Reps max</span><input type="number" value=${sl.repMax} onInput=${(e) => upd((x) => { x.repMax = Number(e.target.value); })} /></label>
      <label class="field"><span>RPE</span><input value=${sl.rpe} onInput=${(e) => upd((x) => { x.rpe = e.target.value; })} /></label>
    </div>
    <div class="grid2">
      <label class="field"><span>Rest (seconds)</span><input type="number" placeholder=${s.settings.rest[sl.role]} value=${sl.rest || ''} onInput=${(e) => upd((x) => { x.rest = Number(e.target.value) || null; })} /></label>
      <label class="field"><span>Rotate every (sessions)</span><input type="number" placeholder=${iv.min === iv.max ? iv.min : `${iv.min}–${iv.max}`} value=${sl.interval || ''} onInput=${(e) => upd((x) => { x.interval = Number(e.target.value) || null; })} /></label>
    </div>
    <div class="row between"><small>Sessions done this cycle: <b>${sl.used || 0}</b></small>
      <button class="btn sm ghost" onClick=${() => upd((x) => { x.used = 0; })}>Restart cycle</button></div>

    <div><div class="row between"><small>Rotation order (the app suggests these in turn)</small>
      <button class="btn sm" onClick=${() => setAddPool(true)}><${Icon} name="plus" size="16" /> Add</button></div>
      ${(sl.pool || []).length === 0 && html`<small class="muted">Empty: the app suggests the least recently used exercise for this muscle group.</small>`}
      ${(sl.pool || []).map((pid, i) => html`<div class="row" style="margin-top:4px"><span class="grow ellipsis">${i + 1}. ${getExercise(pid)?.name}${pid === sl.exerciseId ? ' (current)' : ''}</span>
        <button class="btn sm icon ghost" aria-label="Remove" onClick=${() => upd((x) => { x.pool.splice(i, 1); })}><${Icon} name="x" size="16" /></button></div>`)}
    </div>

    <hr />
    <div class="row between">
      <button class="linkish" style="color:var(--bad)" onClick=${() => { if (confirm('Remove this slot from the template?')) { update((st) => { const tt = st.templates[tplId]; tt.slots = tt.slots.filter((x) => x.id !== slotId); }); onClose(); } }}>Remove slot</button>
      ${methodLocked(sl) && !unlock && html`<button class="linkish" onClick=${() => {
        if (confirm('Change the progression method mid-cycle? Normally the method stays the same until this exercise rotates.')) setUnlock(true);
      }}>Advanced: change method mid-cycle</button>`}
    </div>
    ${addPool && html`<${ExercisePicker} initialGroup=${getExercise(sl.exerciseId)?.group || ''} onClose=${() => setAddPool(false)}
      onPick=${(pid) => { upd((x) => { x.pool ||= []; if (!x.pool.includes(pid)) x.pool.push(pid); }); setAddPool(false); }} />`}
  </div></${Sheet}>`;
}

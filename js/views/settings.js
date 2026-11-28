// Settings: rotation and rest defaults, sync, export / import (SPEC 7.1, 9).
import { html, useState, useEffect, useStore, TopBar, toast } from '../ui.js';
import { getState, update, replaceState, finishedSessions, getExercise } from '../store.js';
import { syncConfig, setSyncConfig, signIn, signOut, syncNow, syncStatus, onSyncStatus } from '../sync.js';

function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function csv() {
  const rows = [['date', 'session', 'exercise', 'method', 'set', 'type', 'weight_kg', 'reps', 'rpe', 'notes']];
  for (const s of [...finishedSessions()].reverse()) for (const e of s.entries) {
    const name = getExercise(e.exerciseId)?.name || e.exerciseId;
    (e.attempts || []).forEach((a, i) => rows.push([new Date(s.startedAt).toISOString(), s.name, name, e.method, `top${i + 1}`, 'top', a.weight, a.reps, a.rpe, '']));
    e.sets.filter((x) => x.done).forEach((x, i) => rows.push([new Date(s.startedAt).toISOString(), s.name, name, e.method, i + 1, x.type, x.weight, x.reps, x.rpe, i === 0 ? e.notes : '']));
  }
  return rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
}

export function Settings() {
  const s = useStore();
  const st = s.settings;
  const [cfg, setCfg] = useState(syncConfig());
  const [status, setStatus] = useState(syncStatus());
  useEffect(() => onSyncStatus(setStatus), []);
  const setRot = (k) => (e) => update((x) => { x.settings.rotation[k] = Number(e.target.value); x.settings.updatedAt = Date.now(); });
  const setRest = (k) => (e) => update((x) => { x.settings.rest[k] = Number(e.target.value); x.settings.updatedAt = Date.now(); });
  const signedIn = !!cfg.session;
  return html`<div><${TopBar} title="Settings" back="/" />
    <div class="card"><h2>Rotation intervals</h2><small class="muted">How many sessions before each category suggests a new exercise.</small>
      <div class="grid2" style="margin-top:10px">
        <label class="field"><span>Primary (sessions of that focus)</span><input type="number" value=${st.rotation.primary} onInput=${setRot('primary')} /></label><div></div>
        <label class="field"><span>Secondary from</span><input type="number" value=${st.rotation.secondaryMin} onInput=${setRot('secondaryMin')} /></label>
        <label class="field"><span>Secondary to</span><input type="number" value=${st.rotation.secondaryMax} onInput=${setRot('secondaryMax')} /></label>
        <label class="field"><span>Tertiary from</span><input type="number" value=${st.rotation.tertiaryMin} onInput=${setRot('tertiaryMin')} /></label>
        <label class="field"><span>Tertiary to</span><input type="number" value=${st.rotation.tertiaryMax} onInput=${setRot('tertiaryMax')} /></label>
      </div></div>

    <div class="card"><h2>Rest timer defaults (seconds)</h2><div class="grid2" style="grid-template-columns:repeat(3,1fr)">
      <label class="field"><span>Primary</span><input type="number" value=${st.rest.primary} onInput=${setRest('primary')} /></label>
      <label class="field"><span>Secondary</span><input type="number" value=${st.rest.secondary} onInput=${setRest('secondary')} /></label>
      <label class="field"><span>Tertiary</span><input type="number" value=${st.rest.tertiary} onInput=${setRest('tertiary')} /></label>
    </div><small class="muted">Each exercise can override this in the programme or during a session.</small></div>

    <div class="card"><h2>Next upper session</h2>
      <div class="row"><button class=${'btn sm ' + (st.lastUpperFocus === 'shoulders' ? 'selected' : '')} onClick=${() => update((x) => { x.settings.lastUpperFocus = 'shoulders'; x.settings.updatedAt = Date.now(); })}>Chest focus</button>
      <button class=${'btn sm ' + (st.lastUpperFocus === 'chest' ? 'selected' : '')} onClick=${() => update((x) => { x.settings.lastUpperFocus = 'chest'; x.settings.updatedAt = Date.now(); })}>Shoulder focus</button></div>
      <small class="muted">Alternates automatically. Set it here if it gets out of step.</small></div>

    <div class="card"><h2>Account, sync and backup</h2>
      ${signedIn ? html`<p style="margin-top:0">Signed in${cfg.email ? ' as ' + cfg.email : ''}. Data syncs automatically.</p>
        <p class="muted">${status.message}${status.lastSync ? ' · ' + new Date(status.lastSync).toLocaleTimeString('en-GB') : ''}</p>
        <div class="row"><button class="btn primary" onClick=${syncNow}>Sync now</button><button class="btn ghost" onClick=${() => { signOut(); setCfg(syncConfig()); }}>Sign out</button></div>`
      : html`<p class="muted" style="margin-top:0">Your data is saved on this device and works offline. To back it up and sync between your phone and Chromebook, connect a free Supabase project (see docs/SETUP.md), then sign in with Google.</p>
        <label class="field"><span>Supabase project URL</span><input type="url" placeholder="https://xxxx.supabase.co" value=${cfg.url} onInput=${(e) => setCfg({ ...cfg, url: e.target.value })} /></label>
        <label class="field" style="margin-top:8px"><span>Supabase anon key</span><input value=${cfg.key} onInput=${(e) => setCfg({ ...cfg, key: e.target.value })} /></label>
        <button class="btn primary block" style="margin-top:10px" disabled=${!cfg.url || !cfg.key} onClick=${() => { setSyncConfig(cfg.url, cfg.key); signIn(); }}>Sign in with Google</button>
        ${status.state === 'error' && html`<p class="chip bad">${status.message}</p>`}`}
    </div>

    <div class="card"><h2>Export and import</h2>
      <div class="stack">
        <button class="btn block" onClick=${() => download(`glynn-gains-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(getState()), 'application/json')}>Export everything (JSON backup)</button>
        <button class="btn block" onClick=${() => download(`glynn-gains-sets-${new Date().toISOString().slice(0, 10)}.csv`, csv(), 'text/csv')}>Export sets (CSV for spreadsheets)</button>
        <label class="btn block">Import JSON backup<input type="file" accept="application/json,.json" hidden onChange=${async (e) => {
          const f = e.target.files[0];
          if (!f) return;
          try {
            const data = JSON.parse(await f.text());
            if (!data.sessions || !data.templates) throw new Error('Not a Glynn Gains backup');
            if (confirm('Replace all data on this device with this backup?')) { replaceState(data); toast('Backup restored'); }
          } catch (err) { alert('Could not import: ' + err.message); }
        }} /></label>
      </div></div>
    <p class="muted" style="text-align:center">Glynn Gains · version 1.0</p>
  </div>`;
}

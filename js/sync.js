// Backup and sync between devices through Supabase (SPEC 9).
// The app works fully offline without this; sync is switched on in Settings
// once a Supabase project exists (see docs/SETUP.md).
//
// Data is stored as one JSON document per user in table gg_state, protected
// by row-level security so only the signed-in user can read or write it.
// Devices merge record by record using each record's updatedAt.

import { getState, replaceState, afterSave } from './store.js';
import { CONFIG } from './config.js';

const LS = 'gg-sync';
const listeners = new Set();
let status = { state: 'off', message: '', lastSync: null };
let pushTimer = null;
let syncing = false;

function readCfg() {
  try {
    return JSON.parse(localStorage.getItem(LS)) || {};
  } catch {
    return {};
  }
}
function writeCfg(c) {
  try {
    localStorage.setItem(LS, JSON.stringify(c));
  } catch {}
}

export function syncConfig() {
  const c = readCfg();
  return { url: c.url || CONFIG.supabaseUrl || '', key: c.key || CONFIG.supabaseAnonKey || '', session: c.session || null, email: c.email || '' };
}
export function setSyncConfig(url, key) {
  const c = readCfg();
  writeCfg({ ...c, url: url.trim().replace(/\/$/, ''), key: key.trim() });
}
export const syncStatus = () => status;
export function onSyncStatus(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function setStatus(s) {
  status = { ...status, ...s };
  listeners.forEach((fn) => fn(status));
}

export function signIn() {
  const { url } = syncConfig();
  if (!url) return;
  const redirect = location.origin + location.pathname;
  location.href = `${url}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirect)}`;
}

export function signOut() {
  const c = readCfg();
  delete c.session;
  delete c.email;
  writeCfg(c);
  setStatus({ state: 'off', message: 'Signed out' });
}

/** Pick up tokens from the OAuth redirect (#access_token=...). Returns true if handled. */
export function handleRedirect() {
  const h = location.hash;
  if (!h.includes('access_token=')) return false;
  const p = new URLSearchParams(h.slice(1));
  const c = readCfg();
  c.session = {
    access_token: p.get('access_token'),
    refresh_token: p.get('refresh_token'),
    expires_at: Date.now() + Number(p.get('expires_in') || 3600) * 1000,
  };
  writeCfg(c);
  history.replaceState(null, '', location.pathname + '#/settings');
  return true;
}

async function token() {
  const c = readCfg();
  const { url, key } = syncConfig();
  if (!c.session) return null;
  if (Date.now() < c.session.expires_at - 60_000) return c.session.access_token;
  const r = await fetch(`${url}/auth/v1/token?grant_type=refresh_token`, {
    method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: c.session.refresh_token }),
  });
  if (!r.ok) {
    signOut();
    throw new Error('Session expired, sign in again');
  }
  const j = await r.json();
  c.session = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + j.expires_in * 1000 };
  if (j.user?.email) c.email = j.user.email;
  writeCfg(c);
  return j.access_token;
}

async function api(path, opts = {}) {
  const { url, key } = syncConfig();
  const t = await token();
  if (!t) throw new Error('Not signed in');
  const r = await fetch(`${url}${path}`, {
    ...opts,
    headers: { apikey: key, Authorization: `Bearer ${t}`, 'Content-Type': 'application/json', ...(opts.headers || {}) },
  });
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
  const text = await r.text();
  return text ? JSON.parse(text) : null;
}

async function userInfo() {
  const u = await api('/auth/v1/user');
  const c = readCfg();
  c.email = u.email;
  c.userId = u.id;
  writeCfg(c);
  return u;
}

// ------------------------------------------------------------ merge
function mergeMap(a = {}, b = {}) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) {
    if (!out[k] || (v.updatedAt || 0) > (out[k].updatedAt || 0)) out[k] = v;
  }
  return out;
}

export function mergeStates(local, remote) {
  if (!remote) return local;
  return {
    ...local,
    settings: (remote.settings?.updatedAt || 0) > (local.settings?.updatedAt || 0) ? remote.settings : local.settings,
    exercises: mergeMap(local.exercises, remote.exercises),
    templates: mergeMap(local.templates, remote.templates),
    sessions: mergeMap(local.sessions, remote.sessions),
    activeSessionId: local.activeSessionId,
  };
}

/** Pull, merge and push. Safe to call often. */
export async function syncNow() {
  const { url, key, session } = syncConfig();
  if (!url || !key || !session) {
    setStatus({ state: 'off' });
    return;
  }
  if (!navigator.onLine) {
    setStatus({ state: 'offline', message: 'Offline: will sync when back online' });
    return;
  }
  if (syncing) return;
  syncing = true;
  setStatus({ state: 'syncing', message: 'Syncing…' });
  try {
    const c = readCfg();
    if (!c.userId) await userInfo();
    const { userId } = readCfg();
    const rows = await api(`/rest/v1/gg_state?select=data&user_id=eq.${userId}`);
    const remote = rows?.[0]?.data || null;
    const merged = mergeStates(getState(), remote);
    if (remote) replaceState({ ...merged, activeSessionId: getState().activeSessionId }, { silent: true });
    const toSend = { ...getState(), activeSessionId: null };
    await api('/rest/v1/gg_state', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({ user_id: userId, data: toSend, updated_at: new Date().toISOString() }),
    });
    setStatus({ state: 'ok', message: 'Synced', lastSync: Date.now() });
  } catch (e) {
    setStatus({ state: 'error', message: String(e.message || e) });
  } finally {
    syncing = false;
  }
}

export function startAutoSync() {
  afterSave(() => {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(syncNow, 4000);
  });
  window.addEventListener('online', syncNow);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') syncNow();
  });
  syncNow();
}

// Glynn Gains: app entry point and router.
import { html, render, useState, useEffect } from './vendor/preact-htm.js';
import { load } from './store.js';
import { handleRedirect, startAutoSync } from './sync.js';
import { Nav, RestTimer, ToastHost } from './ui.js';
import { Home, StartSession } from './views/home.js';
import { ActiveSession, FinishSession } from './views/session.js';
import { HistoryList, HistoryDetail } from './views/history.js';
import { Library, ExerciseDetail } from './views/library.js';
import { Records } from './views/records.js';
import { Stats } from './views/stats.js';
import { Settings } from './views/settings.js';

const parse = () => location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);

function App() {
  const [route, setRoute] = useState(parse());
  useEffect(() => {
    const on = () => { setRoute(parse()); window.scrollTo(0, 0); };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  const [a, b] = route;
  let view;
  switch (a) {
    case undefined: view = html`<${Home} />`; break;
    case 'start': view = html`<${StartSession} key=${b} kind=${b === 'lower' ? 'lower' : 'upper'} />`; break;
    case 'session': view = html`<${ActiveSession} />`; break;
    case 'finish': view = html`<${FinishSession} />`; break;
    case 'history': view = b ? html`<${HistoryDetail} key=${b} id=${b} />` : html`<${HistoryList} />`; break;
    case 'library': view = html`<${Library} />`; break;
    case 'exercise': view = html`<${ExerciseDetail} key=${b} id=${b} />`; break;
    case 'records': view = html`<${Records} />`; break;
    case 'stats': view = html`<${Stats} />`; break;
    case 'settings': view = html`<${Settings} />`; break;
    default: view = html`<${Home} />`;
  }
  return html`<div class="app">${view}</div><${RestTimer} /><${ToastHost} /><${Nav} route=${route} />`;
}

async function main() {
  handleRedirect();
  await load();
  render(html`<${App} />`, document.getElementById('app'));
  startAutoSync();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
      // Check for a new version whenever the app is opened or brought back.
      document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && reg.update().catch(() => {}));
    }).catch((e) => console.warn('SW registration failed', e));
    // When a new version takes over just after opening, reload once to show it.
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !reloaded && performance.now() < 20000 && !location.hash.startsWith('#/session')) {
        reloaded = true;
        location.reload();
      }
    });
  }
  if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
}

main().catch((e) => {
  document.getElementById('app').innerHTML = `<div class="card" style="margin:16px">Something went wrong starting the app: ${String(e.message || e)}</div>`;
  console.error(e);
});

// only in the app version: works offline, and shows how to put the game on the Home Screen
(() => {
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  navigator.storage?.persist?.().catch?.(() => {});
  for (const e of ['gesturestart', 'contextmenu']) document.addEventListener(e, v => { if (!/^(INPUT|TEXTAREA)$/.test(v.target.tagName)) v.preventDefault(); });
  const app = navigator.standalone || ['standalone', 'fullscreen'].some(m => matchMedia(`(display-mode:${m})`).matches); if (app) return;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); let ask = null, seen = false; try { seen = !!sessionStorage.getItem('later'); } catch {}
  const show = () => {
    if (seen || document.getElementById('inst')) return; const d = document.createElement('div'); d.id = 'inst';
    d.innerHTML = `<div class="panel" role="dialog" aria-label="Get the app"><img class="px" alt="" src="icon-192.png" width="84" height="84"><h2>Get the app</h2>${ask ? '<p>Put Rogue Car on your Home Screen. It opens full screen and works without internet.</p>' : `<p>It opens full screen and works without internet.</p><ol><li>Tap the <b>Share</b> button ${share} in Safari</li><li>Choose <b>Add to Home Screen</b></li><li>Open Rogue Car from your Home Screen</li></ol><small>Do this before you start playing. The app has its own saves.</small>`}<div class="row"><button id="inlater">Play here</button>${ask ? '<button id="inyes" class="main">Install</button>' : ''}</div></div>`;
    document.getElementById('stage').append(d); const close = () => { d.remove(); seen = true; try { sessionStorage.setItem('later', '1'); } catch {} };
    d.querySelector('#inlater').onclick = close; if (ask) d.querySelector('#inyes').onclick = () => { ask.prompt(); ask = null; close(); };
  };
  // the Share button the way the phone draws it: a box with an arrow up
  const share = '<svg width="20" height="24" viewBox="0 0 20 24" fill="none" stroke="#7db8ff" stroke-width="2" aria-hidden="true"><path d="M6 9H2v13h16V9h-4M10 15V2M5.500 6.500 10 2l4.500 4.500"/></svg>';
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; const wait = () => document.getElementById('tour') ? setTimeout(wait, 500) : window.shift?.mode === 'menu' && show(); wait(); }); addEventListener('appinstalled', () => document.getElementById('inst')?.remove());
  if (ios) show();
})();

// The guide. First a tour through the menu that lights up the real buttons, then a first drive where you learn one thing at a time by doing it.
const TOUR = [
  ['car', 'Welcome to Rogue Car', 'You drive, the guns shoot by themselves, and monsters come from everywhere. I will show you around first. It takes half a minute.', 'battle', null],
  ['siege', 'Battle', 'Here you pick a world. Beat it and the next one opens. Endless mode never stops: see how long you last.', 'battle', '#world'],
  ['truck', 'Vehicles', 'These are your cars. New ones are puzzles: find all the pieces in battles and chests, and the car is yours.', 'rides', '#t-rides'],
  ['gun', 'Gear', 'Here you choose your gun, your bumper, an extra for the roof and a drone that flies with you.', 'gear', '#t-gear'],
  ['bolt', 'Upgrade', 'Scrap from battles makes you stronger here. This is forever, for every car.', 'core', '#t-core'],
  ['bolts', 'The chest shop', 'Here you buy chests with scrap. Tap a chest and it can grow into a better one. Inside are puzzle pieces, gear or a new skin.', 'chest', '#cbuy'],
  ['star', 'More', 'Your goals and prizes are here. A red dot on a button means something is ready for you.', 'more', '#t-more'],
  ['flame', 'Ready?', 'Press Start. I come along on your first drive.', 'battle', '#start']
];
function Tour(G) {
  let i = -1, el = null, done = null; const $ = id => document.getElementById(id);
  const place = () => {
    if (i < 0) return; const t = TOUR[i][4] && document.querySelector(TOUR[i][4]), h = el.querySelector('.hole'), c = el.querySelector('.say'), H = innerHeight, r = t?.getBoundingClientRect(); const on = !!r && r.width > 0; h.hidden = !on; el.classList.toggle('full', !on);
    if (on) { const p = 5, x = Math.max(2, r.left - p), y = Math.max(2, r.top - p), b = Math.min(H - 2, r.bottom + p); h.style.cssText = `left:${x}px;top:${y}px;width:${Math.min(innerWidth - 2, r.right + p) - x}px;height:${b - y}px`; const above = y > H - b, room = above ? y : H - b; if (room > c.offsetHeight + 20) { c.style.top = above ? 'auto' : b + 12 + 'px'; c.style.bottom = above ? H - y + 12 + 'px' : 'auto'; } else { c.style.top = '64px'; c.style.bottom = 'auto'; } } else { c.style.top = Math.max(20, H / 2 - c.offsetHeight / 2) + 'px'; c.style.bottom = 'auto'; }
  };
  // the pages slide in, so the light keeps following its button
  const follow = () => { if (i < 0) return; place(); requestAnimationFrame(follow); };
  const show = n => { i = n; const [ic, t, s, tab] = TOUR[i], end = i === TOUR.length - 1; G.menu(tab); el.querySelector('.say').innerHTML = `<div class="who">${px(ic, 40, '#ffd257', '#b5532c', '#f08a4a')}<h2 id="tourh">${t}</h2></div><p>${s}</p><div class="dots" aria-hidden="true">${TOUR.map((_, j) => `<i class="${j <= i ? 'f' : ''}"></i>`).join('')}</div><div class="foot"><button class="skip">${i ? 'Back' : 'Skip'}</button><button class="main next">${end ? 'Got it' : 'Next'}</button></div>`; el.querySelector('.next').onclick = () => { snd.start(); snd.blip(); end ? stop() : show(i + 1); }; el.querySelector('.skip').onclick = () => { snd.start(); snd.blip(); i ? show(i - 1) : stop(); }; place(); el.querySelector('.next').focus({ preventScroll: true }); };
  const stop = () => { i = -1; el?.remove(); el = null; removeEventListener('resize', place); G.sv.tour = 1; G.save(); G.menu('battle'); done?.(); };
  // ---- the first drive. Each step: picture, text, when it is learned, and how long it waits at most
  const DRIVE = [
    ['car', 'Drag your thumb anywhere to drive', (r, s) => (s.way += Math.hypot(r.p.vx, r.p.vz) * s.dt) > 45, 25],
    ['gun', 'Point the car at monsters. The gun shoots straight ahead', (r, s) => r.kills - s.k0 >= 6, 30],
    ['siege', 'Small monsters? Just drive over them', (r, s) => (r.rams || 0) - s.r0 >= 2, 18],
    ['star', 'Pick up the glowing bits. They give you upgrades', (r, s) => r.p.lvl > s.l0, 40],
    ['flame', 'Nitro is ready! Tap the button and blast through them', r => r.rush > 0, 14, r => r.heat >= 1],
    ['bolt', 'Follow the arrow, fly off the ramp, and swipe in the air for a trick', r => (r.stunts || 0) > 0, 60, (r, s) => !!(s.ramp ||= ramp(r))]
  ];
  let s = null, n = -1; const ramp = r => { let b = null, m = 1e9; const Z = r.zone; for (let x = Z.x0; x < Z.x1; x += 30) for (let z = Z.z0; z < Z.z1; z += 30) for (const o of r.ramps(x, z, 32)) { const d = (o.x - r.p.x) ** 2 + (o.z - r.p.z) ** 2; if (d < m) { m = d; b = o; } } return b; };
  const box = () => $('coach'), put = (ic, t, ok) => { const b = box(); b.hidden = false; b.className = 'panel' + (ok ? ' ok' : ''); b.innerHTML = `${px(ok ? 'star' : ic, 34, '#ffd257', '#b5532c', '#f08a4a')}<p>${t}</p>`; };
  return {
    get on() { return i >= 0; }, place,
    start(after) { done = after; el?.remove(); el = document.createElement('div'); el.id = 'tour'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'tourh'); el.innerHTML = '<div class="hole" hidden></div><div class="say panel"></div>'; document.body.append(el); addEventListener('resize', place); el.onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); stop(); } if (e.key === 'Tab') { const b = [...el.querySelectorAll('button')], k = b.indexOf(document.activeElement); e.preventDefault(); b[(k + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus(); } }; show(0); follow(); },
    drive(on) { n = on ? 0 : -1; s = null; box().hidden = true; },
    // called every frame while you play
    tick(r, dt) {
      if (n < 0 || r.over) { if (n >= 0) { n = -1; box().hidden = true; } return; } if (r.p.drop > 0) return; if (r.boss && !r.boss.dead) { box().hidden = true; return; }
      if (!s || s.n !== n) { s = { n, t: 0, way: 0, k0: r.kills, r0: r.rams || 0, l0: r.p.lvl, ok: 0, ramp: s?.ramp }; s.up = false; } s.dt = dt; const [ic, t, test, max, when] = DRIVE[n];
      if (s.ok) { if ((s.ok -= dt) <= 0) { if (++n >= DRIVE.length) { n = -1; box().hidden = true; G.sv.drove = 1; G.save(); } } return; } if (when && !s.up && !when(r, s)) { box().hidden = true; if ((s.t += dt) > 40) { s.ok = .01; s.t = 0; } return; } if (!s.up) { s.up = true; s.t = 0; put(ic, t); }
      box().hidden = false; s.t += dt; if (test(r, s)) { put(ic, n === DRIVE.length - 1 ? 'That is all. Good luck out there!' : 'Nice!', true); snd.up(); s.ok = n === DRIVE.length - 1 ? 2.6 : 1.1; } else if (s.t > max) s.ok = .01;
    },
    get target() { return n === 5 && s?.ramp && s.up ? s.ramp : null; }
  };
}

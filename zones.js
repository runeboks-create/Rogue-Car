// Car against bad guy is about four zones. The car captures one by staying inside, and monsters inside stop it.
const ZR = 9, ZTIME = 10, ZN = 'ABCD';
// one zone in every quarter of the map, somewhere new each round: a street crossing in town, an open spot everywhere else
function makeZones(run) {
  const Z = run.zone, w = run.w, m = w.map, W = Z.x1 - Z.x0, H_ = Z.z1 - Z.z0, all = m?.bucket ? [...m.bucket.values()].flat() : null, size = t => { const u = w.p[t[0]]?.userData; return u ? (u.pool || (u.box ? Math.max(...u.box) : u.solid ? u.r : .4)) * (t[4] || 1) : 1; }, slick = (x, z) => (run.slicks || []).some(q => Math.hypot(q.x - x, q.z - z) < q.r + ZR);
  return [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => {
    const x0 = Z.x0 + W * (a * .5) + (a ? W * .13 : 18), x1 = Z.x0 + W * (.5 + a * .5) - (a ? 18 : W * .13), z0 = Z.z0 + H_ * (b * .5) + (b ? H_ * .13 : 18), z1 = Z.z0 + H_ * (.5 + b * .5) - (b ? 18 : H_ * .13); let l = [];
    if (!all) { for (let x = Math.ceil(x0 / 72) * 72; x <= x1; x += 72) for (let z = Math.ceil(z0 / 96) * 96; z <= z1; z += 96) l.push([x, z]); l = l.filter(([x, z]) => !w.under(x, z)); }
    else for (let r = ZR; r > 3 && !l.length; r -= 2) for (let t = 0; t < 240 && l.length < 3; t++) { const x = x0 + Math.random() * (x1 - x0), z = z0 + Math.random() * (z1 - z0); if (slick(x, z) || !all.every(t => Math.abs(t[1] - x) > 30 || Math.hypot(t[1] - x, t[2] - z) > size(t) + (t[0].startsWith('ramp') ? 6 : 0) + r)) continue; let bad = !!w.under(x, z); for (let i = 0; i < 12; i++) if (w.under(x + Math.cos(i * .524) * r, z + Math.sin(i * .524) * r)) bad = true; if (!bad) l.push([x, z]); }
    const [x, z] = l.length ? pickOf(l) : [(x0 + x1) / 2, (z0 + z1) / 2]; return { x, z, k: 0, own: false, on: false, hot: false };
  });
}
// the phone of the car keeps the score
function zoneStep(run, dt) {
  const D = run.duo, p = run.p; if (!D.zones?.length || p.drop > 0) return;
  for (const q of D.zones) { if (q.own) continue; q.on = D2(q, p) < ZR * ZR; q.hot = q.on && run.es.some(e => !e.dead && !e.fling && !(e.d.dig && e.st !== 2) && !e.fall && D2(q, e) < ZR * ZR); if (!q.on || q.hot) continue; q.k = Math.min(1, q.k + dt / ZTIME); if (q.k >= 1) { q.own = true; q.on = false; zoneWon(run, q); } }
  if (D.zones.every(q => q.own)) { p.inv = 9; run.cleared(true); }
}
// both phones show it
function zoneWon(run, q) {
  const D = run.duo, fx = run.fx, n = D.zones.filter(z => z.own).length, mine = D.role === 'car'; fx.ring(q.x, q.z, ZR * 2.4, .7, '#7fe4ff'); fx.ring(q.x, q.z, ZR * 1.5, .5, '#ffffff'); for (let i = 0; i < 12; i++) { const a = i * .524, x = q.x + Math.cos(a) * ZR, z = q.z + Math.sin(a) * ZR; fx.burst(x, .6, z, 5, 12, .5, i % 2 ? '#7fe4ff' : '#ffffff', .9); } fx.shake = Math.max(fx.shake, .45); mine ? snd.up() : snd.alarm(); snd.boom(1.6);
  if (n < 4) D.on.banner(n === 3 ? 'One to go' : `${4 - n} to go`, `Zone ${ZN[D.zones.indexOf(q)]} captured`, !mine);
}
// what the other phone hears
function zoneNews(run, l) {
  const D = run.duo; if (D.team || D.auth || !Array.isArray(l) || l.length !== 4) return; const first = !D.zones?.length; if (first) D.zones = l.map(() => ({ k: 0 }));
  l.forEach((a, i) => { if (!Array.isArray(a)) return; const q = D.zones[i], won = !!(a[3] & 4) && !q.own && !first; Object.assign(q, { x: lim(a[0], -5000, 5000), z: lim(a[1], -5000, 5000), k: lim(a[2], 0, 1), on: !!(a[3] & 1), hot: !!(a[3] & 2), own: !!(a[3] & 4) }); if (won) zoneWon(run, q); });
}
const zonePack = D => D.team ? 0 : (D.zones || []).map(q => [r2(q.x), r2(q.z), r2(q.k), (q.on ? 1 : 0) | (q.hot ? 2 : 0) | (q.own ? 4 : 0)]);
// ---- how it looks: a painted circle that fills up, and a flag that comes down and goes up again in the other color
function ZoneArt(G) {
  const FLAGS = { bad: ['#b5332c', '#7d1f24', '#f0ece2', ['..................', '......######......', '.....########.....', '.....########.....', '.....#..##..#.....', '.....#..##..#.....', '.....###..###.....', '......######......', '......#.##.#......', '......#.##.#......', '..................', '..................']],
    car: ['#3aa0d8', '#226a9e', '#ffffff', ['..................', '........##........', '........##........', '.......####.......', '...############...', '....##########....', '.....########.....', '......######......', '.....###..###.....', '.....##....##.....', '..................', '..................']] };
  const tex = ([a, b, c, rows]) => { const d = document.createElement('canvas'); d.width = 18; d.height = 12; const g = d.getContext('2d'); g.fillStyle = a; g.fillRect(0, 0, 18, 12); g.fillStyle = b; g.fillRect(0, 10, 18, 2); g.fillRect(16, 0, 2, 12); g.fillStyle = c; rows.forEach((r, y) => [...r].forEach((v, x) => v === '#' && g.fillRect(x, y, 1, 1))); const t = new THREE.CanvasTexture(d); t.magFilter = t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t; };
  let Z = null; const flat = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide }), H = Math.PI / 2, N = 72;
  const build = () => { const T = { bad: tex(FLAGS.bad), car: tex(FLAGS.car) }, dark = toon('#2a2933'), stone = toon('#8b8894'), gold = toon('#e0a52a');
    const disc = new THREE.CircleGeometry(ZR, 40).rotateX(-H), edge = new THREE.RingGeometry(ZR - 1.15, ZR + .25, 48).rotateX(-H), fill = new THREE.RingGeometry(ZR - .9, ZR, N, 1, H, -Math.PI * 2).rotateX(-H), pole = new THREE.CylinderGeometry(.17, .17, 9.4, 8).translate(0, 4.7, 0), knob = new THREE.SphereGeometry(.42, 8, 6).translate(0, 9.6, 0), foot = new THREE.CylinderGeometry(.9, 1.2, .8, 8).translate(0, .4, 0), post = new THREE.BoxGeometry(.7, 1.3, .7).translate(0, .65, 0);
    return Z = [0, 1, 2, 3].map(i => { const g = new THREE.Group(), add = (geo, mat, y = 0) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.renderOrder = y * 100; g.add(m); return m; }, o = { g, disc: add(disc, flat('#ff5a4a', .16), .12), edge: add(edge, flat('#11100f', .62), .14), base: add(fill.clone(), flat('#ff5a4a', .5), .16), fill: add(fill.clone(), flat('#7fe4ff', 1), .18), up: 0, was: null };
      for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const m = add(post, stone); m.position.set(x * ZR * .735, 0, z * ZR * .735); m.castShadow = true; } o.pole = new THREE.Group(); for (const [a, b] of [[pole, dark], [knob, gold], [foot, stone]]) { const m = new THREE.Mesh(a, b); m.castShadow = true; o.pole.add(m); } const cg = new THREE.PlaneGeometry(4.5, 3, 9, 1).translate(2.35, 0, 0); o.cloth = new THREE.Mesh(cg, new THREE.MeshToonMaterial({ map: T.bad, side: THREE.DoubleSide })); o.cloth.castShadow = true; o.T = T; o.pole.add(o.cloth); g.add(o.pole); g.visible = false; G.sc.add(g); return o; }); };
  const v = new THREE.Vector3();
  return {
    draw(D, dt) {
      if (!Z) { if (!D?.zones?.length) return; build(); } const l = D && !D.team && D.zones || []; Z.forEach((o, i) => { const q = l[i]; o.g.visible = !!q; if (!q) { o.was = null; return; } if (o.was === null || o.q !== q) { o.was = q.own; o.up = q.own ? 1 : 1 - q.k; o.q = q; } if (q.own && !o.was) { o.was = true; o.up = 0; }
        o.g.position.set(q.x, 0, q.z); const t = G.T, c = q.own ? '#7fe4ff' : q.hot ? '#ffd257' : '#ff5a4a'; o.disc.material.color.set(q.own || q.on && !q.hot ? '#7fe4ff' : c); o.disc.material.opacity = q.own ? .2 : q.on ? .2 + (G.still ? .05 : Math.sin(t * (q.hot ? 12 : 6)) * .07) : .13; o.base.material.color.set(c); o.base.material.opacity = q.own ? 1 : q.hot ? .95 : .55; o.fill.visible = q.k > 0 && !q.own; o.fill.geometry.setDrawRange(0, Math.round(q.k * N) * 6);
        // the pole always stands on the far side, so the flag never hides your car
        G.cam.getWorldDirection(v); const n = Math.hypot(v.x, v.z) || 1; o.pole.position.set(v.x / n * (ZR + 1.3), 0, v.z / n * (ZR + 1.3)); o.pole.rotation.y = Math.atan2(v.x, v.z) + Math.PI; o.up += ((q.own ? 1 : 1 - q.k) - o.up) * Math.min(1, dt * (q.own ? 2.2 : 6)); o.cloth.position.y = 2.6 + o.up * 5.3; const M = o.cloth.material, tx = q.own ? o.T.car : o.T.bad; if (M.map !== tx) { M.map = tx; M.needsUpdate = true; }
        const P = o.cloth.geometry.attributes.position; if (!G.still) { for (let j = 0; j < P.count; j++) { const x = P.getX(j); P.setZ(j, Math.sin(x * 1.5 - t * 5 + i) * .11 * x); } P.needsUpdate = true; }
        if (q.on && !q.hot && Math.random() < dt * 26) { const a = Math.random() * 6.28; G.fx.p(q.x + Math.cos(a) * ZR, .3, q.z + Math.sin(a) * ZR, 0, 7, 0, .5, .6, '#7fe4ff'); } });
    },
    // the word and the bar over the zone where something happens
    names(D, at, B, tag) { for (const [i, q] of (D.zones || []).entries()) { if (q.own) continue; const [x, y] = at(q.x, q.on ? 9.5 : 1, q.z); if (x < -60 || y < -40 || x > G.W + 60 || y > G.H + 40) continue; if (!q.on) { tag(ZN[i], x, y + 9, '#fff', 26); continue; } B(x, y - 16, 104, 13, q.k, q.hot ? '#ffd257' : '#7fe4ff', '#11100f55'); tag(q.hot ? D.role === 'car' ? 'Clear the monsters!' : 'Your monsters hold it!' : 'Capturing', x, y - 22, q.hot ? '#ffd257' : '#7fe4ff', 17); } },
    hud(D) { let d = document.getElementById('zp'); if (!D || D.team) return d?.remove(); if (!d) { d = document.createElement('div'); d.id = 'zp'; d.innerHTML = [...ZN].map(c => `<span><i></i><b>${c}</b></span>`).join(''); document.getElementById('goals').append(d); } [...d.children].forEach((s, i) => { const q = D.zones?.[i]; if (!q) return; const c = q.own ? 'zown' : q.hot ? 'zhot' : q.on ? 'zon' : ''; if (s.className !== c) s.className = c; s.firstChild.style.transform = `scaleY(${q.own ? 1 : q.k.toFixed(2)})`; }); },
    // blips that get higher while a zone fills up
    sound(D, dt) { const q = D.zones?.find(q => q.on && !q.hot); if (q && (this.t = (this.t || 0) - dt) < 0) { this.t = .5; snd.tone(380 + q.k * 520, 360 + q.k * 520, .05, .03, 'square'); } }
  };
}

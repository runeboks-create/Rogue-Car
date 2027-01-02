// The big moments: a giant worm in the desert, a mountain that erupts, ramps, fuel barrels, ice that breaks, and the endless mode with a boss from every biome.
{ const old = biomeModels; biomeModels = function (add, P, hard, wood, blob) {
  old(add, P, hard, wood, blob); const L = { A: '#59606e', W: '#f0ece2', B: '#3f434f', C: '#e0a52a', D: '#26242c', S: '#b8b4ac', R: '#a8402f', E: '#ffb84a' };
  let k; for (const id in JUMPS) { k = new Kit(); JUMPS[id].build(k); add('ramp_' + id, bake(k, JUMPS[id].pal), hard, 5, 0, false); P['ramp_' + id].userData.h = 1; }
  // three fuel barrels tied together
  k = new Kit(); for (const [x, z, h] of [[-.75, 0, 1.8], [.75, .1, 1.8], [0, -1.15, 1.8], [0, -.4, 3.3]]) { const y = h - .9; if (h > 3) k.cy(.72, .72, 1.6, 'C', x, y, z, 'y', 10).ring(.74, .08, 'D', x, y + .3, z, 'y').cy(.14, .14, .12, 'D', x + .3, y + .84, z, 'y', 6); else k.cy(.72, .72, 1.75, 'R', x, y, z, 'y', 10).ring(.74, .08, 'S', x, y - .45, z, 'y').ring(.74, .08, 'S', x, y + .45, z, 'y'); } k.bx(.7, .5, .08, 'E', -.75, 1, .72).bx(.7, .5, .08, 'E', .75, 1, .82).bx(3.2, .16, 2.8, 'D', 0, .08, -.45);
  add('keg', bake(k, L), hard, 26, 1.3, false); Object.assign(P.keg.userData, { h: 3, boom: 3, cols: ['#a8402f', '#e0a52a', '#26242c'] });
}; }
// where they stand: always the same place in the same world
{ const old = World.prototype.arena, under = World.prototype.under; World.prototype.arena = function (w) {
  old.call(this, w); const m = this.map, Z = this.zone; if (!m?.bucket) return; let n = 0; const R = () => rnd(++n, w.id.length * 11 + w.id.charCodeAt(2), 7), all = [...m.bucket.values()].flat(), size = t => { const u = this.p[t[0]]?.userData; return u ? (u.pool || (u.box ? Math.max(...u.box) : u.solid ? u.r : .4)) * (t[4] || 1) : 1; };
  const ok = (x, z, r) => x > Z.x0 + 9 && x < Z.x1 - 9 && z > Z.z0 + 9 && z < Z.z1 - 9 && Math.hypot(x - Z.cx, z - Z.cz) > 15 && !(this.theme === 5 && river(x, z) < 9 + r) && all.every(t => Math.abs(t[1] - x) > 26 || Math.hypot(t[1] - x, t[2] - z) > size(t) + r), put = (k, x, z, r, s = 1) => { const q = Math.floor(x / 72) + ',' + Math.floor(z / 96), t = [k, x, z, r, s]; (m.bucket.get(q) || m.bucket.set(q, []).get(q)).push(t); all.push(t); };
  // some ramps point straight over a pool of lava or ice
  let c = 0; const free = (x, z, a) => ok(x, z, 7.5) && ok(x + Math.sin(a) * 19, z + Math.cos(a) * 19, 4) && ok(x - Math.sin(a) * 11, z - Math.cos(a) * 11, 2.5); for (const q of m.pools || []) { if (c > 5 || !/lava|glow|quick/.test(q.k)) continue; const h = Math.min(q.r, 5.5), o = Math.sqrt(q.r * q.r - h * h); for (let i = 0; i < 10; i++) { const a = R() * 6.28, S = Math.sin(a), C = Math.cos(a), x = q.x + C * o - S * (h + 7.6), z = q.z - S * o - C * (h + 7.6); if (free(x, z, a)) { put('ramp_' + w.id, x, z, a); c++; break; } } }
  for (let t = 0; t < 900 && c < 14; t++) { const x = Z.x0 + R() * (Z.x1 - Z.x0), z = Z.z0 + R() * (Z.z1 - Z.z0), a = Math.floor(R() * 8) * PI / 4; if (free(x, z, a) && all.every(o => !o[0].startsWith('ramp') || Math.hypot(o[1] - x, o[2] - z) > 44)) { put('ramp_' + w.id, x, z, a); c++; } }
  c = 0; for (let t = 0; t < 500 && c < 30; t++) { const x = Z.x0 + R() * (Z.x1 - Z.x0), z = Z.z0 + R() * (Z.z1 - Z.z0); if (ok(x, z, 2.4) && all.every(o => o[0] !== 'keg' || Math.hypot(o[1] - x, o[2] - z) > 24)) { put('keg', x, z, R() * 6); c++; } }
};
World.prototype.under = function (x, z) { const k = under.call(this, x, z); if (k !== 'ice') return k; const q = this.map.pools.find(q => q.k === 'icelake' && (q.x - x) ** 2 + (q.z - z) ** 2 < q.r * q.r); return q?.broken ? 'water' : k; }; }
// ---- the bosses. The worm belongs to the desert, the others wait for you in endless mode
Object.assign(FOES, {
  worm: { name: 'Worm Mother', worm: true, ride: 'buggy', hp: 3600, paint: ['#94442e', '#dcc698', '#4c3634'] },
  roller: { name: 'Iron Mayor', ride: 'dozer', paint: ['#6a5a50', '#4a464c', '#8a4a34'], hp: 4000, moves: ['charge', 'mines', 'call', 'ring', 'leap'] },
  bramble: { name: 'Bramble King', ride: 'jeep', paint: ['#4f8238', '#34552e', '#c4582e'], hp: 4000, moves: ['spiral', 'leap', 'call', 'fan', 'charge'] },
  slag: { name: 'Slag Heap', ride: 'hauler', paint: ['#3a3438', '#26222a', '#a8402a'], hp: 4000, moves: ['rain', 'mines', 'ring', 'charge', 'beam'] }
});
WORLDS.find(w => w.id === 'desert').boss = 'worm';
const ENDLESS = ['roller', 'worm', 'bramble', 'blizzard', 'slag', 'violet', 'breaker'];
const WORM = { hp: 520, spd: 0, dmg: 16, r: 2.5, xp: 1, cash: 0, dig: {}, worm: true, w: 1 }, WSEG = 25;
{ const P = Run.prototype, was = {}; for (const k of ['enter', 'step', 'events', 'callBoss', 'bossAI', 'burrow', 'trail', 'part', 'kill', 'blast', 'breakIt', 'fell', 'moveShots', 'moveFoes', 'free', 'collide', 'ground', 'keep', 'back']) was[k] = P[k];
Object.defineProperty(P, 'tough', { configurable: true, get() { return this.idx + this.loop * WORLDS.length + (this.b?.endless ? Math.floor((this.done || 0) / 75) : this.goal?.kill ? Math.floor(Math.max(0, this.prog - 1) * .6) : 0); } });
Object.assign(P, {
  enter() { this.eaten = null; this.leap = null; this.zip = 0; this.lift = { y: 0, p: 0, r: 0 }; if (this.p) this.p.wh = null; this.er = null; this.sky = 0; this.fallers = []; this.erN = 0; this.erT = 32; this.wormT = 11; this.bossT = 50; this.saveT = 30; this.gone_ = []; was.enter.call(this); if (this.b.endless) { this.goal = { time: 1e9, endless: true }; this.done = 0; } },
  back(k) { was.back.call(this, k); this.bossT = 20; },
  step(dt, inp) { const t = this.time, cash = this.scrap; was.step.call(this, dt, inp); const d = this.time - t; if (this.b.endless && this.scrap > cash) this.scrap = cash + (this.scrap - cash) * .4; if (d > 0 && !this.over && !(this.p.drop > 0)) this.wilds(d); },
  // endless: the horde, a golden machine now and then, and a new boss some time after the last one fell
  events(dt) {
    if (!this.b.endless) return was.events.call(this, dt); this.wave = Math.min(4, this.done / 40); if ((this.saveT -= dt) < 0) { this.saveT = 30; if (Math.floor(this.done / 30) % 3 === 0) this.dropPart(this.p.x + spread(14), this.p.z + spread(14)); this.say('save'); }
    if ((this.evT -= dt) < 0) { this.evT = Math.max(17, 32 - this.tough * 1.5); if (this.evN++ % 2) this.elite(); else this.ambush(); }
    if (this.boss && !this.boss.dead) return; if ((this.bossT -= dt) < 0) { this.bossT = Math.max(24, 44 - this.tough * 2); if (!this.bagB?.length) this.bagB = [...ENDLESS].sort(() => Math.random() - .5); let k = this.bagB.pop(); if (k === 'worm' && this.es.some(e => e.d.worm && !e.dead)) k = this.bagB.pop() || 'roller'; this.callBoss(k); this.say('banner', 'Boss', FOES[k].name, true); snd.alarm(); }
  },
  callBoss(who) {
    if (who === 'worm') { const b = this.worm(true); this.boss = b; this.p.inv = Math.max(this.p.inv, 2); } else was.callBoss.call(this, who);
    if (this.b.endless) { const T = this.tough, b = this.boss; b.hp = b.max = 3800 * (who === 'worm' ? .75 : 1) * (1 + T * 1.1 + T * T * .35) * this.wild(1.9) * this.match ** .5; } this.say('foe', who);
  },
  // in endless mode a boss never lets you go: when you drive away it jumps after you, and it rests less
  bossAI(e, dt, d, a) { if (this.b.endless && !this.over) { if (e.act === 'rest') e.at -= dt * .7; if (e.act === 'walk' && d > 30) Object.assign(e, { act: 'leap', n2: 0, at: 1, x0: e.x, z0: e.z }); } was.bossAI.call(this, e, dt, d, a); },
  // ---- the giant worm. It swims under the sand, bursts out where you are going, flies over you and dives in again, or crawls after you
  worm(big) {
    const s = this.spot(34), e = this.add('swarm', ...s), k = e.hp / e.d.hp; this.es.pop(); const F = FOES.worm, hp = big ? F.hp * (1 + this.idx * .45 + this.loop * 4) * this.wild(1.9) * Math.max(1, (this.power / 100 / (3 + this.idx * 2)) ** .55) : WORM.hp * k;
    Object.assign(e, { n: 'worm', d: WORM, big, name: F.name, hp, max: hp, r: big ? 4.9 : 3.7, s: big ? 2.1 : 1.6, st: 0, dt: big ? 1 : 1.6, y: -8, rise: 1, path: [], hx: s[0], hz: s[1], seg: Array.from({ length: big ? WSEG + 6 : WSEG }, () => ({ x: s[0], z: s[1], y: -8 })) }); this.es.push(e); snd.roar(); return e;
  },
  burrow(e, E, dt, d, a, s) { if (!e.d.worm) return was.burrow.call(this, e, E, dt, d, a, s); this.wormAI(e, E, dt); return [0, 0]; },
  trail(e, dt) { if (!e.d.worm) was.trail.call(this, e, dt); },
  part(e, q) { if (!e.d.worm) return was.part.call(this, e, q); let b = e, n = 1e9; if (e.st === 2) for (const o of [e, ...(e.seg || [])]) if (o.y > -1.2) { const l = D2(o, q); if (l < n) { n = l; b = o; } } return [n, b]; },
  eat(e, x, z, r) { for (const o of this.es) if (o !== e && !o.dead && !o.boss && !o.d.worm && !o.d.fly && D2(o, { x, z }) < r * r) this.hit(o, o.max * 1.2 / this.dmg, (o.x - x) * 4, (o.z - z) * 4, { dot: true }); this.crush(x, z, r); if ((e.wt || 0) < this.time) { e.wt = this.time + .3; for (const o of [...this.near_]) if (this.w.inside(x, z, o, r * .6)) this.wound(o, 200, x, z, 3, 1.6); } },
  wormAI(e, E, dt) {
    const p = this.p, fx = this.fx, Z = this.zone, S = e.s; if (!e.seg) e.seg = Array.from({ length: WSEG }, () => ({ x: e.hx, z: e.hz, y: -8 })); e.moving = true; e.kx = e.kz = 0; const ox = e.hx, oz = e.hz, oy = e.y, dx = p.x - e.hx, dz = p.z - e.hz, d = Math.hypot(dx, dz) || 1, a = Math.atan2(dx, dz), dust = (x, z, n, s = 1) => { fx.burst(x, .4, z, n, 13 * s, 1.1, 'dust', .8); fx.burst(x, .4, z, n >> 1, 15 * s, .7, 'junk', .8); };
    if (e.st === 0) {
      e.y = -8; e.yaw = a; if (d > 12) { e.hx += dx / d * 21 * E; e.hz += dz / d * 21 * E; } fx.p(e.hx + spread(5), .3, e.hz + spread(5), spread(5), 5, spread(5), 1.2, .6, Math.random() < .4 ? 'junk' : 'dust'); if ((e.dt -= E) < 0 && d < 46) {
        e.go = (e.go || 0) + 1; e.crawl = e.go % 3 === 0; const t = 1.25 * this.tel, u = e.crawl ? 0 : t * Math.min(.8, .45 + this.tough * .08), r = e.crawl ? 17 : 0, q = { x: Math.max(Z.x0 + 9, Math.min(Z.x1 - 9, p.x + p.vx * u + Math.sin(p.yaw) * r)), z: Math.max(Z.z0 + 9, Math.min(Z.z1 - 9, p.z + p.vz * u + Math.cos(p.yaw) * r)) }; e.hx = q.x; e.hz = q.z; e.st = 1; e.dt = e.T = t; e.path = []; fx.ring(q.x, q.z, 7 * S, t, '#ff4a2a', true); snd.alarm();
      }
    } else if (e.st === 1) {
      e.y = -8; fx.shake = Math.max(fx.shake, .22); for (let i = 0; i < 3; i++) { const q = Math.random() * 6.28, r = Math.random() * 6 * S; fx.p(e.hx + Math.cos(q) * r, .3, e.hz + Math.sin(q) * r, 0, 8, 0, 1, .6, i ? 'dust' : 'junk'); }
      if ((e.dt -= E) <= 0) {
        e.st = 2; e.rise = 0; e.u = 0; e.y = -5; fx.shake = 1; dust(e.hx, e.hz, 34); fx.ring(e.hx, e.hz, 11 * S, .5, '#e8c890'); snd.boom(2.4); snd.roar(); if (D2(p, { x: e.hx, z: e.hz }) < (6.4 * S) ** 2 && !this.leap) { this.hurt(e.d.dmg * 1.3); p.vx += dx / d * 22; p.vz += dz / d * 22; } this.eat(e, e.hx, e.hz, 7 * S); this.waves(e, e.hx, e.hz);
        e.la = d < 5 ? p.yaw : a; e.yaw = e.la; e.ph = e.crawl ? 'crawl' : 'leap'; e.dt = 6; e.cd = .8; if (e.ph === 'leap') { const L = 34; e.tx = Math.max(Z.x0 + 8, Math.min(Z.x1 - 8, e.hx + Math.sin(e.la) * L)); e.tz = Math.max(Z.z0 + 8, Math.min(Z.z1 - 8, e.hz + Math.cos(e.la) * L)); e.sx = e.hx; e.sz = e.hz; fx.ring(e.tx, e.tz, 6.5 * S, 1.7, '#ff4a2a', true); }
      }
    } else if (e.ph === 'leap') {
      e.u = Math.min(1, e.u + E / 1.85); e.hx = e.sx + (e.tx - e.sx) * e.u; e.hz = e.sz + (e.tz - e.sz) * e.u; e.y = -5 + Math.sin(e.u * PI) * 20; if (Math.random() < dt * 30) fx.p(e.hx + spread(3), e.y, e.hz + spread(3), 0, -5, 0, .8, .6, 'dust'); if (e.u > .92 && !e.slam) { e.slam = 1; dust(e.tx, e.tz, 26); fx.ring(e.tx, e.tz, 10 * S, .45, '#e8c890'); fx.shake = 1; snd.boom(2); if (D2(p, { x: e.tx, z: e.tz }) < (6 * S) ** 2 && !this.leap) this.hurt(e.d.dmg * 1.2); this.eat(e, e.tx, e.tz, 7 * S); this.waves(e, e.tx, e.tz); } if (e.u >= 1) { e.slam = 0; e.ph = 'dive'; }
    } else if (e.ph === 'chew') { // somebody is in there. Shoot it and it spits them out
      e.mt -= dt; e.y += (2.3 * S + Math.sin(this.time * 5) * .7 - e.y) * Math.min(1, dt * 5); e.yaw += Math.sin(this.time * 2.2) * dt * 1.6; e.hx += Math.sin(e.yaw) * 4 * dt; e.hz += Math.cos(e.yaw) * 4 * dt; e.jaw = .12 + Math.max(0, Math.sin(this.time * 9)) * .4; if (Math.random() < dt * 14) fx.burst(e.hx + Math.sin(e.yaw) * 2.6 * S, e.y, e.hz + Math.cos(e.yaw) * 2.6 * S, 3, 8, .4, Math.random() < .5 ? 'junk' : 'spark', .5); this.meal(e);
    } else if (e.ph === 'eat') { // it has you: the head goes up, it swallows, and then it is gone
      e.dt -= dt; e.y += ((e.dt > .5 ? 5.2 * S : 1.4 * S) - e.y) * Math.min(1, dt * 5); e.hx += Math.sin(e.yaw) * 3 * dt; e.hz += Math.cos(e.yaw) * 3 * dt; if (Math.random() < dt * 30) fx.p(e.hx + spread(3), e.y, e.hz + spread(3), spread(6), 2, spread(6), .7, .7, Math.random() < .5 ? 'smoke' : 'fire'); if (e.dt < 0) { e.ph = 'dive'; e.y = Math.min(e.y, 3); }
    } else if (e.ph === 'crawl') {
      e.y += (1.4 * S - e.y) * Math.min(1, dt * 5); e.yaw = turn(e.yaw, a + Math.sin(this.time * 2.6) * .5, E * 1.9); const v = 12.5 + Math.min(4, this.tough * .5); e.hx += Math.sin(e.yaw) * v * E; e.hz += Math.cos(e.yaw) * v * E; if (this.mouth(e, dt)) return this.body(e, ox, oz, oy); if (Math.random() < dt * 26) fx.burst(e.hx, .3, e.hz, 2, 7, .9, 'dust', .6); this.eat(e, e.hx, e.hz, 4.2 * S);
      if ((e.cd -= E) < 0) { e.cd = 1.5 * this.haste; const n = 5 + Math.min(4, this.tough >> 1) + (e.big ? 2 : 0), q = Math.atan2(p.x - e.x, p.z - e.z); for (let i = 0; i < n; i++) this.enemyShot(e, q + (i - (n - 1) / 2) * .24, 17, 9, i % 3 === 0, { col: '#ffc06a' }); fx.burst(e.hx, 3, e.hz, 8, 9, .7, 'dust', .4); snd.shoot(true); } if ((e.dt -= E) < 0) e.ph = 'dive';
    } else { e.hx += Math.sin(e.yaw) * 15 * E; e.hz += Math.cos(e.yaw) * 15 * E; e.y = Math.max(-8, e.y - 17 * E); if (e.y < -7 && e.seg.every(q => q.y < -2.2)) { e.st = 0; e.rise = 1; e.dt = (e.big || this.b.endless ? 1.1 : 2.4) * this.haste; } else if (Math.random() < dt * 20) { const q = e.seg.find(q => q.y > -2 && q.y < 1); if (q) fx.burst(q.x, .3, q.z, 3, 7, .9, 'dust', .6); } }
    if (e.ph !== 'crawl' && e.ph !== 'eat' && e.ph !== 'chew') e.jaw = (e.jaw ?? 1) + (1 - (e.jaw ?? 1)) * Math.min(1, dt * 4); this.body(e, ox, oz, oy);
    // its body is as dangerous as its teeth
    if (e.st === 2 && e.ph !== 'eat' && e.ph !== 'chew' && (e.touch = (e.touch || 0) - dt) < 0 && !this.leap && this.p.inv <= 0) for (const q of e.seg) if (q.y > -1 && q.y < 3 && D2(q, p) < (1.7 * S + 1.6) ** 2) { e.touch = .9; this.hurt(e.d.dmg * .7); const l = Math.hypot(p.x - q.x, p.z - q.z) || 1; p.vx += (p.x - q.x) / l * 16; p.vz += (p.z - q.z) / l * 16; break; }
  },
  // how far something is in front of the mouth, and how far beside it
  before(e, q) { const S = Math.sin(e.yaw), C = Math.cos(e.yaw), x = q.x - e.hx, z = q.z - e.hz; return [x * S + z * C, Math.abs(x * C - z * S)]; },
  // when it crawls after you its jaws open wide. Drive in between them and they snap shut: nobody survives that
  mouth(e, dt) {
    const p = this.p, fx = this.fx, S = e.s, [f, g] = this.before(e, p), near = f > -2 && f < 24 && g < 12, want = near ? 1.24 + Math.sin(this.time * 9) * .05 : .95; e.jaw = (e.jaw ?? 1) + (want - (e.jaw ?? 1)) * Math.min(1, dt * 7); if (near) { const mx = e.hx + Math.sin(e.yaw) * 2.6 * S, mz = e.hz + Math.cos(e.yaw) * 2.6 * S; if ((e.mr = (e.mr || 0) - dt) < 0) { e.mr = .34; fx.ring(mx, mz, 1.9 * S, .34, '#ff2a1a', true); } if (Math.random() < dt * 22) fx.p(mx + spread(3), 1 + Math.random() * 3, mz + spread(3), -Math.sin(e.yaw) * 9, .5, -Math.cos(e.yaw) * 9, .5, .4, 'dust'); if (!e.told) { e.told = 1; snd.roar(); this.say('note', 'Stay out of its mouth!'); } }
    if (this.over || this.leap || p.drop > 0 || p.inv > .8 || f < .7 * S || f > 3.3 * S || g > 1.4 * S) return false; this.bite(e); return true;
  },
  bite(e) {
    const p = this.p, fx = this.fx, x = p.x, z = p.z; e.jaw = .04; e.ph = 'eat'; e.dt = 1.25; this.stop = .09; fx.shake = 1; snd.clunk(); snd.boom(3.4); snd.roar(); fx.burst(x, 2.4, z, 26, 15, .5, 'junk', .8); fx.burst(x, 2.4, z, 18, 13, .28, 'spark', .5); fx.burst(x, 1, z, 14, 11, 1, 'dust', .7); fx.num(x, 14, z, 'CHOMP', '#ff5a4a', true); this.gulped(e);
  },
  // the whole car at once. Only a spare spark gets you out again
  gulped(e) { const p = this.p, t = this.plugT; p.inv = 0; p.hp = 1; this.plugT = 1e12; this.hurt(9999); this.plugT = t; if (this.over) { this.eaten = e; p.vx = p.vz = 0; } else { e.jaw = 1.3; e.ph = 'dive'; p.vx = Math.sin(e.yaw) * 30; p.vz = Math.cos(e.yaw) * 30; } },
  // the body runs along the way the head took
  body(e, ox, oz, oy) {
    const Z = this.zone, S = e.s; e.hx = Math.max(Z.x0 + 5, Math.min(Z.x1 - 5, e.hx)); e.hz = Math.max(Z.z0 + 5, Math.min(Z.z1 - 5, e.hz)); e.x = e.hx; e.z = e.hz; const mx = e.hx - ox, mz = e.hz - oz, my = e.y - oy; if (e.st === 2 && Math.hypot(mx, mz) > .02) e.pt = -Math.atan2(my, Math.hypot(mx, mz));
    const W = e.path, gap = 1.42 * S; if (!W.length || Math.hypot(W[0].x - e.x, W[0].z - e.z, W[0].y - e.y) > .5) W.unshift({ x: e.x, z: e.z, y: e.y }); let c = e, i = 0, need = gap, n = 0; while (n < e.seg.length && i < W.length) { const q = W[i], l = Math.hypot(q.x - c.x, q.y - c.y, q.z - c.z); if (l >= need) { const f = need / l, s = e.seg[n++]; s.x = c.x + (q.x - c.x) * f; s.y = c.y + (q.y - c.y) * f; s.z = c.z + (q.z - c.z) * f; c = { x: s.x, y: s.y, z: s.z }; need = gap; } else { need -= l; c = q; i++; } } if (n < e.seg.length) for (; n < e.seg.length; n++) { const s = e.seg[n]; s.x = c.x; s.z = c.z; s.y = e.st === 2 ? -8 : e.y; } else W.length = Math.min(W.length, i + 2);
  },
  // later worms throw a ring of sand when they come out
  waves(e, x, z) { if (!e.big && this.tough < 3) return; const n = 8 + Math.min(6, this.tough); for (let i = 0; i < n; i++) this.enemyShot({ x, z, r: 2, y: 0, boss: true }, i * 6.283 / n, 14, 8, false, { col: '#ffc06a' }); },
  kill(e, o = {}) {
    if (e.dead) return; was.kill.call(this, e, o); if (e.quiet) return; if (this.world.biome === 'snow' && !e.d.fly) this.ice(e.x, e.z, 1, .035);
    if (!e.d.worm) { if (e.boss && this.b.endless) this.gems.push({ ...this.free({ x: e.x, z: e.z }, 1), heal: true, v: 0 }); return; }
    const L = e.seg.filter(q => q.y > -2), at = L.length ? L : [e], need = this.p.need, n = 22; this.worms = (this.worms || 0) + 1; this.wormT = 24; this.stop = .12; this.slow = e.big ? 1.5 : .7; this.fx.shake = 1; snd.roar(); at.forEach((q, i) => this.later.push({ t: i * .05, f: () => { this.fx.boom(q.x, Math.max(1, q.y), q.z, 1.9); this.rubble.chips(q.x, Math.max(1, q.y), q.z, spread(2), spread(2), 2, FOES.worm.paint[i % 3]); } }));
    for (let i = 0; i < n; i++) { const q = this.free({ x: pickOf(at).x + spread(9), z: pickOf(at).z + spread(9) }, 1); this.gems.push({ ...q, v: Math.max(4, Math.round(need * (e.big ? 1.6 : 1.1) / n)) }); } const q = this.free({ x: e.x, z: e.z }, 1.5); this.gems.push({ ...q, heal: true, v: 0 }); for (let i = 0; i < (e.big ? 4 : 1); i++) this.dropPart(q.x + spread(8), q.z + spread(8), null, true); this.scrap += e.big ? 170 : 45; if (e.big) this.bosses++; this.say('note', e.big ? 'The worm is dead' : 'Sandworm destroyed');
  },
  // ---- everything that happens by itself
  wilds(dt) {
    const p = this.p, fx = this.fx, w = this.world, playing = this.cur && !this.cur.boss, calm = this.on.hold?.();
    // the worm that lives in this desert
    if (w.biome === 'desert' && playing && !calm && !this.es.some(e => e.d.worm && !e.dead) && (this.wormT -= dt) < 0) { this.wormT = 20; this.worm(); this.say('banner', 'Something moves under the sand', 'Giant sandworm', true); }
    if (w.biome === 'lava' && !calm) this.mountain(dt, playing);
    for (const q of this.fallers) { q.t -= dt; if (Math.random() < dt * 30) fx.p(q.x - q.t * 14, 1 + q.t * 34, q.z - q.t * 6, 0, 3, 0, 1.2, .5, Math.random() < .6 ? 'fire' : 'smoke'); if (q.t <= 0) this.blast(q.x, q.z, q.r + 1, 26 + this.tough * 10, 16); } this.fallers = this.fallers.filter(q => q.t > 0);
    for (const q of this.w.map?.pools || []) if (q.k === 'icelake') { if (q.broken) { if ((q.broken -= dt) <= 0) { q.broken = 0; q.crack = 0; } else if (Math.random() < dt * 8 && D2(q, p) < 2500) fx.p(q.x + spread(q.r), .3, q.z + spread(q.r), 0, 2, 0, .5, .6, '#a8dcec'); } }
  },
  // ---- the mountain erupts. Get to the green light: nothing falls there
  mountain(dt, on) {
    const p = this.p, fx = this.fx, R = this.er; this.sky = Math.max(0, Math.min(1, this.sky + dt * (R ? .5 : -.6))); if (!R) { if (!on || (this.erT -= dt) > 0) return; const n = ++this.erN; let s = null; for (let i = 0; i < 24; i++) { const [x, z] = this.spot(20); if (!this.w.under(x, z) && this.inside(x, z, 11) && (!s || Math.random() < .3)) { s = { x, z, r: 8 }; if (i > 3) break; } } s ||= { ...this.free({ x: p.x, z: p.z }, 3), r: 8 }; this.er = { n, t: 0, T: 10 + Math.min(8, n * 1.6), safe: s, rk: 3.2, rv: 3 }; this.say('banner', 'Get to the green light', n > 1 ? 'It erupts again' : 'The mountain erupts', true); snd.roar(); snd.boom(4); return; }
    R.t += dt; fx.shake = Math.max(fx.shake, R.t < 3 ? .5 : .16); if (Math.random() < dt * 26) { const a = Math.random() * 6.28, r = 10 + Math.random() * 30; fx.p(p.x + Math.cos(a) * r, 24, p.z + Math.sin(a) * r, 2, -16, 0, .8, 1.3, Math.random() < .5 ? 'fire' : 'smoke'); } if (R.t < R.T - 1.5) {
      if (R.t > R.rk) { R.rk = R.t + Math.max(.09, .34 - R.n * .04); const k = Math.random() < .4, x = p.x + p.vx * (k ? .9 : .2) + spread(k ? 8 : 54), z = p.z + p.vz * (k ? .9 : .2) + spread(k ? 8 : 60), r = 3.2 + Math.random() * 1.6, t = 1.25 * this.tel; if (this.inside(x, z, 3) && D2(R.safe, { x, z }) > (R.safe.r + r + 1) ** 2) { this.danger(x, z, r, t, 13, { pud: Math.random() < .35 ? PUD.fire : 0 }); this.fallers.push({ x, z, r, t }); if (Math.random() < .3) snd.boom(1); } }
      if (R.t > R.rv) { R.rv = R.t + 4.2; for (let i = 0; i < 1 + Math.min(3, R.n >> 1); i++) this.lavaRun(R); } }
    if (R.t > R.T) { this.er = null; this.erT = Math.max(24, 40 - R.n * 3); this.say('note', 'The mountain sleeps again'); }
  },
  // a stream of lava that crawls over the ground past you
  lavaRun(R) { const p = this.p, a = Math.random() * 6.28, o = spread(16), x0 = p.x - Math.sin(a) * 34 + Math.cos(a) * o, z0 = p.z - Math.cos(a) * 34 - Math.sin(a) * o, s = Math.random() * 6; this.fx.lane(x0, z0, a, 66, 5.4, 1.1); for (let i = 0; i < 16; i++) { const x = x0 + Math.sin(a) * i * 4.3 + Math.cos(a) * Math.sin(i * .5 + s) * 2, z = z0 + Math.cos(a) * i * 4.3 - Math.sin(a) * Math.sin(i * .5 + s) * 2; if (!this.inside(x, z, 2) || D2(R.safe, { x, z }) < (R.safe.r + 3) ** 2) continue; this.later.push({ t: 1.1 + i * .13, f: () => { this.puddle(x, z, 3.3, PUD.fire, 5.5, 8); this.fx.burst(x, .5, z, 5, 7, .9, 'fire', .5); for (const e of this.es) if (!e.dead && !e.d.fly && !e.boss && D2(e, { x, z }) < 16) this.hit(e, 22 + this.tough * 9, 0, 0, { dot: true }); } }); } },
  // ---- things to use against them
  ice(x, z, r, n) { for (const q of this.w.map?.pools || []) if (q.k === 'icelake' && !q.broken && D2(q, { x, z }) < (q.r + r * .3) ** 2) { q.crack = (q.crack || 0) + n; if (q.crack < 1) { if (Math.random() < n * 4) { this.fx.burst(x, .3, z, 5, 6, .4, '#e8f6ff', .5); snd.clunk(); } continue; } q.broken = 13; const fx = this.fx; fx.shake = 1; snd.crumble(); snd.boom(2); fx.ring(q.x, q.z, q.r, .6, '#e8f6ff'); for (let i = 0; i < 40; i++) { const a = i * 2.4, l = Math.sqrt(i / 40) * q.r; fx.p(q.x + Math.cos(a) * l, .4, q.z + Math.sin(a) * l, spread(5), 12, spread(5), .9, .8, i % 3 ? '#a8dcec' : '#ffffff'); } this.say('note', 'The ice breaks'); this.later.push({ t: .05, f: () => { for (const e of this.es) if (!e.dead && !e.d.fly && !e.boss && D2(e, q) < q.r * q.r) this.hit(e, e.max * (e.elite || e.d.brute ? .6 : 1.2) / this.dmg, 0, 0, { dot: true }); if (D2(this.p, q) < q.r * q.r && !this.leap) this.hurt(9); } }); } },
  blast(x, z, r, d, k, o) { was.blast.call(this, x, z, r, d, k, o); if (this.world.biome === 'snow') this.ice(x, z, r, Math.min(.16, .03 + d * .0012)); },
  // tall things come down on whoever stands behind them
  timber(x, z, a, len, d) { this.later.push({ t: .55, f: () => { const S = Math.sin(a), C = Math.cos(a); for (const e of this.es) { if (e.dead || e.d.fly) continue; const dx = e.x - x, dz = e.z - z, f = dx * S + dz * C; if (f > 0 && f < len + e.r && Math.abs(dx * C - dz * S) < 2 + e.r) this.hit(e, d * (1 + this.tough * .7), S * 8, C * 8); } for (let i = 1; i < 5; i++) this.fx.p(x + S * len * i / 5, .5, z + C * len * i / 5, 0, 3, 0, 1.1, .6, 'dust'); } }); },
  breakIt(o) {
    if (o.k === 'keg') { this.broke++; this.w.smash(o); this.later.push({ t: .07, f: () => { this.fx.boom(o.x, 1.2, o.z, 3); this.fx.ring(o.x, o.z, 11, .45, '#ffb060'); this.fx.shake = Math.min(1, this.fx.shake + .5); this.blast(o.x, o.z, 11, 60 * (1 + this.tough * .8), 30); snd.boom(3); } }); return; }
    const u = this.w.p[o.k].userData, tall = u.tall || /^(tree|palm|lamp|light|board)$/.test(o.k); was.breakIt.call(this, o); if (tall) this.timber(o.x, o.z, Math.atan2(o.x - this.p.x, o.z - this.p.z), Math.max(6, u.h * o.s), 30);
  },
  fell(o, x, z, power) { was.fell.call(this, o, x, z, power); this.timber(o.x, o.z, Math.atan2(o.x - x, o.z - z), Math.max(8, o.h + o.rad), 70); },
  moveShots(dt) { const K = this.w.items.filter(o => o.k === 'keg'); if (K.length) for (const b of this.shots) for (const o of K) if (!o.hit_ && D2(o, b) < 3.4) { o.hit_ = 1; b.life = b.pierce > 0 ? b.life : 0; this.breakIt(o); } was.moveShots.call(this, dt); },
  // ---- ramps. The car stands on four wheels. Each one follows the slope under it, or falls when there is nothing there.
  // things that must stand on flat ground are moved beside a ramp, whichever side is nearest
  free(e, r) { was.free.call(this, e, r); for (const o of this.ramps(e.x, e.z, 12 + r)) { const S = Math.sin(o.r), C = Math.cos(o.r), dx = e.x - o.x, dz = e.z - o.z; let l = dx * S + dz * C, c = dx * C - dz * S; const a = RAMP.L + .8 + r - Math.abs(l), b = RAMP.W + .8 + r - Math.abs(c); if (a <= 0 || b <= 0) continue; if (a < b) l += (l < 0 ? -1 : 1) * a; else c += (c < 0 ? -1 : 1) * b; e.x = o.x + l * S + c * C; e.z = o.z + l * C - c * S; } return e; },
  ramps(x, z, r = 22) { return this.w.items.filter(o => o.k.startsWith('ramp') && (o.x - x) ** 2 + (o.z - z) ** 2 < r * r); },
  // how high the ground is at a point, for something that is already at height y: a step higher than that is a wall
  floor(l, x, z, y) { let h = 0; for (const o of l) { const S = Math.sin(o.r), C = Math.cos(o.r), dx = x - o.x, dz = z - o.z, a = dx * S + dz * C; if (Math.abs(a) <= RAMP.L && Math.abs(dx * C - dz * S) <= RAMP.W) { const q = RAMP.at(a); if (q < y + 1.1) h = Math.max(h, q); } } return h; },
  wheels(dt) {
    // a jump gives a short push. It starts to run out when you are back on the ground, and the exhaust burns as long as it lasts
    if (this.zip > 0) { const p = this.p, g = this.size, S = Math.sin(p.yaw), C = Math.cos(p.yaw); if (!this.leap) this.zip = Math.max(0, this.zip - dt); if (Math.random() < dt * 60) { const q = Math.random() < .5 ? .7 : -.7; this.fx.p(p.x - S * 2.9 * g + C * q, (this.lift?.y || 0) + .8, p.z - C * 2.9 * g - S * q, -S * 9, .6, -C * 9, .55, .32, 'fire'); } }
    const p = this.p, g = this.size, W = p.wh ||= [0, 1, 2, 3].map(() => ({ y: 0, v: 0 })), L = this.lift ||= { y: 0, p: 0, r: 0 }; if (this.pw.air > 0 || p.drop > 0) { for (const w of W) w.y = w.v = 0; L.y = L.p = L.r = 0; this.leap = null; return; }
    const l = this.ramps(p.x, p.z); if (!l.length && !this.leap && W.every(w => w.y === 0)) { L.y = L.p = L.r = 0; return; }
    const S = Math.sin(p.yaw), C = Math.cos(p.yaw), mean = W.reduce((a, w) => a + w.v, 0) / 4; let down = 0, hit = 0; W.forEach((w, i) => { const f = (i < 2 ? 2.7 : -2.5) * g, s = (i % 2 ? -1.5 : 1.5) * g, h = this.floor(l, p.x + S * f + C * s, p.z + C * f - S * s, w.y), was = w.y; w.v -= 21 * dt; w.y += w.v * dt; if (w.y <= h) { hit = Math.max(hit, -w.v); w.y = Math.min(h, was + dt * 22); w.v = Math.max(0, Math.min(1 + Math.hypot(p.vx, p.vz) * .3, (w.y - was) / dt)); down++; } });
    const a = (W[0].y + W[1].y) / 2, b = (W[2].y + W[3].y) / 2, y = (a + b) / 2, e = Math.exp(-dt * 12), P = Math.max(-.6, Math.min(.6, Math.atan((a - b) / (5.2 * g)))), Q = Math.max(-.5, Math.min(.5, Math.atan((W[0].y + W[2].y - W[1].y - W[3].y) / (6 * g)))); L.y = y; L.p = P + (L.p - P) * e; L.r = Q + (L.r - Q) * e;
    if (down) { // on the slope gravity pulls you back down it
      for (const o of l) { const s = Math.sin(o.r), c = Math.cos(o.r), dx = p.x - o.x, dz = p.z - o.z; if (y > .2 && Math.abs(dx * s + dz * c) < RAMP.L && Math.abs(dx * c - dz * s) < RAMP.W) { p.vx -= s * 5 * dt; p.vz -= c * 5 * dt; if (Math.random() < dt * 34) { const q = Math.random() < .5 ? 1.6 : -1.6; this.fx.p(p.x - S * 2.6 * g + C * q, W[2].y + .3, p.z - C * 2.6 * g - S * q, spread(3), 3 + Math.random() * 3, spread(3), .36, .5, pickOf(JUMPS[this.world.id].kick)); } } }
      if (this.leap) { const J = this.leap; this.leap = null; if (J.t > .22) this.landed(hit, J.t); } return; }
    // in the air: no grip, only momentum. The two ends slowly settle to the same fall
    for (const w of W) w.v = mean + (w.v - mean) * Math.exp(-dt * 4.5) - 21 * dt * (1 - Math.exp(-dt * 4.5)); const J = this.leap ||= { t: 0, y }; if (!J.t) { this.say('hop'); snd.dash(); if (y > 1.2) { this.zip = 1.5; p.vx *= 1.14; p.vz *= 1.14; this.fx.burst(p.x - S * 2.8 * g, y + .8, p.z - C * 2.8 * g, 12, 9, .5, 'fire', .5); } } J.t += dt; J.y = y; if (y > 1.6) p.inv = Math.max(p.inv, .12);
  },
  landed(v, t) {
    const p = this.p, fx = this.fx, k = Math.min(1.6, v / 12), r = (5 + k * 5) * this.size, S = Math.sin(p.yaw), C = Math.cos(p.yaw), K = JUMPS[this.world.id].kick; if (t > .4) this.jumps = (this.jumps || 0) + 1; fx.shake = Math.min(1, fx.shake + .5 * k); this.say('land'); this.say('hop'); snd.boom(.8 + k); fx.ring(p.x, p.z, r, .4, '#e8dcc4'); if (k > .8) fx.mark(p.x, p.z, 2.4);
    for (const s of [-1, 1]) for (const f of [2.7, -2.5]) { const x = p.x + S * f + C * s * 1.6, z = p.z + C * f - S * s * 1.6; fx.burst(x, .3, z, 4, 8 * k, .7, 'dust', .55); fx.burst(x, .3, z, 5, 11 * k, .42, K[0], .6); fx.burst(x, .3, z, 4, 9 * k, .34, K[1], .6); } if (k > .5) this.blast(p.x, p.z, r, (30 + this.tough * 13) * k, 26 * k);
  },
  // the back and the sides of a ramp are solid
  walls(p, sp) {
    const g = this.size, R = 1.55 * g, W = p.wh; if (W && Math.max(...W.map(w => w.y)) > 1.2) return; for (const o of this.ramps(p.x, p.z)) { const s = Math.sin(o.r), c = Math.cos(o.r); for (const [f, y] of W ? [[2.7, (W[0].y + W[1].y) / 2], [0, (W[0].y + W[1].y + W[2].y + W[3].y) / 4], [-2.5, (W[2].y + W[3].y) / 2]] : [[0, 0]]) {
      const dx = p.x + Math.sin(p.yaw) * f * g - o.x, dz = p.z + Math.cos(p.yaw) * f * g - o.z, a = dx * s + dz * c, b = dx * c - dz * s; if (a < -RAMP.L - R || a > RAMP.L + R || Math.abs(b) > RAMP.W + R || RAMP.at(Math.max(-RAMP.L, Math.min(RAMP.L, a))) < y + 1.1) continue;
      const back = RAMP.L + R - a, side = RAMP.W + R - Math.abs(b), q = Math.sign(b) || 1, n = back < side ? [s, c] : [c * q, -s * q], d = Math.min(back, side); p.x += n[0] * d; p.z += n[1] * d; const into = -(p.vx * n[0] + p.vz * n[1]); if (into > 0) { const hard = into > 7; p.vx += n[0] * into * (hard ? 1.35 : 1); p.vz += n[1] * into * (hard ? 1.35 : 1); if (hard && (o.hit || 0) < this.time) { o.hit = this.time + .3; const x = p.x + Math.sin(p.yaw) * 3.6 * g, z = p.z + Math.cos(p.yaw) * 3.6 * g; this.fx.burst(x, 1.2, z, 9, 11, .4, pickOf(JUMPS[this.world.id].kick), .5); this.fx.burst(x, .6, z, 5, 5, .7, 'dust', .5); this.fx.shake = Math.min(1, this.fx.shake + .35); snd.clunk(); } }
    } }
  },
  collide(p, car, sp) {
    if (p !== this.p) return was.collide.call(this, p, car, sp); this.walls(p, sp); if (!this.leap) return was.collide.call(this, p, car, sp);
    // in the air you pass over what is lower than you, and hit what is not
    const y = this.leap.y, low = this.w.items.filter(o => (o.h || 0) < y + .4).map(o => [o, o.rad, o.box]); for (const q of low) { q[0].rad = 0; q[0].box = null; } was.collide.call(this, p, car, sp); for (const [o, r, b] of low) { o.rad = r; o.box = b; }
  },
  ground(dt, sp) { this.wheels(dt); if (!this.leap) was.ground.call(this, dt, sp); },
  // enemies walk over a ramp instead of through it
  moveFoes(dt) { was.moveFoes.call(this, dt); if (this.over && this.eaten && !this.eaten.dead) this.wormAI(this.eaten, dt, dt); const l = this.ramps(this.p.x, this.p.z, 60), k = Math.min(1, dt * 9), f = q => { const h = l.length ? this.floor(l, q.x, q.z, 9) : 0; q.gy = (q.gy || 0) + (h - (q.gy || 0)) * k; if (q.gy < .02) q.gy = 0; }; for (const e of this.es) if (!e.d.fly && !e.boss && (l.length || e.gy)) { f(e); if (e.seg) e.seg.forEach(f); } }
}); }
// ---- drawing them
class Wild {
  constructor(sc) {
    const pal = { A: '#8a5338', B: '#5a3a2c', C: '#cfae80', D: '#1c1514', M: '#6e4a36', S: '#e6d9b4', E: '#ffb04a', N: '#c83a1a', T: '#7e2a28' }, cone = (r, h, n = 5) => new THREE.ConeGeometry(r, h, n), mk = (k, cap) => { const m = pool(bake(k, pal), vmat(.2), cap); m.setColorAt(0, new THREE.Color('#fff')); sc.add(m); return m; };
    // skin is turned on a lathe: a list of [along the body, thickness], so it can fold and bulge. The belly is a paler strip, the back has worn plates of horn
    const skin = (l, n = 14, a = 0, w = PI * 2) => new THREE.LatheGeometry(l.map(q => new THREE.Vector2(q[1], q[0])), n, a, w).rotateX(H), FOLD = [[-.95, 1.42], [-.8, 1.62], [-.52, 1.72], [-.34, 1.6], [-.24, 1.6], [-.06, 1.74], [.18, 1.76], [.32, 1.62], [.42, 1.62], [.6, 1.7], [.78, 1.6], [.95, 1.4]];
    let k = new Kit().add(skin(FOLD), 'A', 0, 0, 0).add(skin(FOLD.map(([z, r]) => [z, r + .035]), 5, -.75, 1.5), 'C', 0, 0, 0); for (const z of [-.29, .37]) k.ring(1.6, .07, 'B', 0, 0, z, 'z', PI * 2, 0, 14);
    for (let i = 0; i < 5; i++) { const a = -1 + i * .5, r = 1.72 - Math.abs(i - 2) * .02; k.add(new THREE.DodecahedronGeometry(.5, 0).scale(.95, .34, 1.35 - Math.abs(i - 2) * .16), i % 2 ? 'B' : 'M', Math.sin(a) * r, Math.cos(a) * r, .1 - (i % 2) * .22, -.12, 0, -a); } k.add(cone(.22, .8, 5), 'S', 0, 2, -.35, -.85); for (const s of [-1, 1]) { k.add(cone(.12, .5, 4), 'S', s * 1.02, 1.6, -.3, -.8, 0, -s * .6).add(new THREE.SphereGeometry(.13, 6, 4), 'D', s * 1.72, -.1, .12); for (const z of [-.4, .5]) k.add(cone(.09, .42, 4), 'S', s * 1.1, -1.42, z, PI - .5, 0, s * .5); } this.seg = mk(k, 90);
    // the head: a thick neck, a rim of lip, three jaws of muscle that fold open, and rings of teeth going down a dark throat
    k = new Kit().add(skin([[-1.4, 1.5], [-1.1, 1.74], [-.75, 1.84], [-.55, 1.72], [-.4, 1.72], [-.1, 1.95], [.25, 2.02], [.5, 1.9], [.72, 1.96], [.95, 1.78], [.98, 1.5], [.5, 1.36]], 18), 'A', 0, 0, 0).ring(1.72, .09, 'B', 0, 0, -.48, 'z', PI * 2, 0, 18).ring(1.92, .09, 'B', 0, 0, .52, 'z', PI * 2, 0, 18).add(skin([[.96, 1.52], [.5, 1.3], [-.3, .8], [-.9, .1]], 16), 'T', 0, 0, 0).cy(.5, .5, .1, 'N', 0, 0, -.45, 'z', 10);
    for (let r = 0; r < 3; r++) { const n = 14 - r * 3; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r * .3, q = 1.42 - r * .3, l = .62 - r * .12; k.add(cone(.12 - r * .015, l, 4).rotateX(H).rotateY(-.55).translate(0, 0, l * .3), 'S', Math.cos(a) * q, Math.sin(a) * q, .82 - r * .42, 0, 0, a); } }
    this.head = mk(k, 4); const jaw = [[0, .95], [.4, 1.06], [.62, .98], [.8, 1], [1.3, .92], [1.5, .8], [1.68, .82], [2.2, .62], [2.65, .36], [2.95, .05]]; { const g = new Kit().add(skin(jaw, 10).scale(1.12, .5, 1), 'A', 0, 0, 0).add(skin(jaw.map(([z, r]) => [z + .03, r * .86]), 10).scale(1.02, .42, .94), 'T', 0, -.13, .06).add(new THREE.DodecahedronGeometry(.62, 0).scale(.95, .32, 1.3), 'M', 0, .46, .75, .06).add(new THREE.DodecahedronGeometry(.44, 0).scale(.9, .32, 1.25), 'B', 0, .36, 1.75, .22).add(cone(.19, 1, 5), 'S', 0, -.16, 3.05, H + .55); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) g.add(cone(.12 - i * .012, .62 - i * .07, 4), 'S', s * (.82 - i * .15), -.36, .55 + i * .56, PI - .2, 0, s * .35); for (const z of [.6, 1.5]) g.ring(.5, .05, 'B', 0, .1, z, 'z', PI, 0, 8);
      this.jaw = mk(g, 12); }
    k = new Kit(); for (let i = 0; i < 5; i++) { const a = -.95 + i * .475; k.add(cone(.2, .9 + (i === 2 ? .5 : 0), 5), 'S', Math.sin(a) * 1.95, Math.cos(a) * 1.95, -.75, -.9, 0, -a * .8); } for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.add(new THREE.SphereGeometry(.13 - i * .02, 6, 5), 'D', s * (1.72 + i * .06), .95 - i * .38, .25 - i * .1).add(new THREE.SphereGeometry(.07, 5, 4), 'E', s * (1.8 + i * .06), .98 - i * .38, .31 - i * .1); this.crown = mk(k, 4);
    const flat = (g, c, o) => { const m = pool(g.rotateX(-H), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false }), 10, false); sc.add(m); return m; }, line = []; for (let i = 0; i < 9; i++) { let x = 0, y = 0, a = i * .698 + (i % 3) * .2; for (let j = 0; j < 5; j++) { const l = .13 + rnd(i, j) * .1, X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l, w = .014 * (1 - j * .15), nx = -Math.sin(a) * w, ny = Math.cos(a) * w; line.push(x - nx, y - ny, 0, X - nx, Y - ny, 0, X + nx, Y + ny, 0, x - nx, y - ny, 0, X + nx, Y + ny, 0, x + nx, y + ny, 0); x = X; y = Y; a += (rnd(i, j, 4) - .5) * 1.5; } } const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(line, 3)); this.crack = flat(cg, '#35607e', .8); this.crack.material.side = THREE.DoubleSide; this.hole = flat(new THREE.CircleGeometry(1, 13), '#1f4a68', .92);
    k = new Kit(); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = Math.sqrt(i / 9) * .8; k.add(new THREE.CylinderGeometry(.13 + rnd(i, 2) * .08, .15, .06, 5), i % 2 ? 'W' : 'I', Math.cos(a) * r, 0, Math.sin(a) * r, rnd(i, 4) * .3, i); } this.floe = pool(bake(k, { W: '#e8f4fb', I: '#a4d2e8' }), vmat(0), 10); sc.add(this.floe);
    this.rock = pool(bake(new Kit().add(new THREE.DodecahedronGeometry(1.5, 0), 'D', 0, 0, 0).add(new THREE.DodecahedronGeometry(1.15, 0), 'N', .4, -.6, .3, 1), { D: '#2e2529', N: '#ff6a1a' }), vmat(.1), 40); sc.add(this.rock);
    const see = o => new THREE.MeshBasicMaterial({ color: '#7dffb0', transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide }); this.safe = new THREE.Group(); this.safe.add(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 34, 24, 1, true).translate(0, 17, 0), see(.16)), new THREE.Mesh(new THREE.RingGeometry(.92, 1, 32).rotateX(-H).translate(0, .16, 0), see(.95)), new THREE.Mesh(new THREE.CircleGeometry(.92, 28).rotateX(-H).translate(0, .13, 0), see(.16))); this.safe.visible = false; sc.add(this.safe);
    this.all = [this.seg, this.head, this.jaw, this.crown, this.crack, this.hole, this.floe, this.rock];
  }
  hide() { for (const m of this.all) m.count = 0; this.safe.visible = false; }
  draw(run, time) {
    this.hide(); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color(), put = (m, x, y, z, k, rx = 0, ry = 0, rz = 0, ky = k) => { if (m.count < m.instanceMatrix.count) m.setMatrixAt(m.count++, M.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), s.set(k, ky, k))); };
    for (const w of run.es) if (w.d.worm && w.st === 2 && w.seg) { const f = w.flash > 0 ? 3 : 1; c.setRGB(f, f, f); this.head.setColorAt(Math.min(3, this.head.count), c); const k0 = w.s * (1 + Math.sin(time * 14) * .03), h = this.head.count; this.crown.setColorAt(Math.min(3, h), c); for (const m of [this.head, this.crown]) put(m, w.x, w.y + .4, w.z, k0, w.pt || 0, w.yaw, Math.sin(time * 2.3) * .22);
      // jaw: 0 is shut, 1 is how it always looks, more is wide open
      if (this.head.count > h) { const H0 = new THREE.Matrix4(), J = new THREE.Matrix4(); this.head.getMatrixAt(h, H0); for (let j = 0; j < 3; j++) { const i = this.jaw.count++; J.copy(H0).multiply(M.makeRotationZ(j * 2.094)).multiply(M.makeTranslation(0, 1.62, .62)).multiply(M.makeRotationX(.5 - (w.jaw ?? 1))); this.jaw.setMatrixAt(i, J); this.jaw.setColorAt(i, c); } } let a = w; const N = w.seg.length; w.seg.forEach((b, i) => { if (b.y > -4) { const k = w.s * Math.min(1, 1.12 - i / N * .75); this.seg.setColorAt(Math.min(89, this.seg.count), c); put(this.seg, b.x, b.y + .3, b.z, k, -Math.atan2(a.y - b.y, Math.hypot(a.x - b.x, a.z - b.z)), Math.atan2(a.x - b.x, a.z - b.z), Math.sin(time * 4 - i * .5) * .14); } a = b; }); }
    for (const o of run.w.map?.pools || []) if (o.k === 'icelake' && (o.x - run.p.x) ** 2 + (o.z - run.p.z) ** 2 < 9000) { if (o.broken) { const k = Math.min(1, o.broken / 2) * o.r; put(this.hole, o.x, .2, o.z, k); put(this.floe, o.x, .32 + Math.sin(time * 2) * .08, o.z, k, 0, time * .08, 0, 5); } else if (o.crack > .12) put(this.crack, o.x, .2, o.z, o.r * Math.min(1.5, .4 + o.crack * 1.1), 0, o.x); }
    for (const o of run.fallers || []) put(this.rock, o.x - o.t * 14, 1 + o.t * 34, o.z - o.t * 6, o.r * .42, time * 6, o.x, time * 4); const S = run.er?.safe; if (S) { this.safe.visible = true; this.safe.position.set(S.x, 0, S.z); this.safe.scale.set(S.r, 1, S.r); }
    for (const m of this.all) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
}

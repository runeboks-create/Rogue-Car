// Monsters that burst into goo, slippery spots on the road, and tricks in the air.
// Living things leave green or purple slime. Bombs, turrets, launchers, flyers and the big ones still blow up.
const GOO = { green: ['#63c832', '#3c8f24', '#a4ee4e'], purple: ['#9a3fd6', '#63249a', '#cf7cff'] };
const WET = { swarm: 1, shooter: 1, snake: 1, dig: 1, charger: 1 };
const gooOf = (force, e) => { if (e.boss || e.d.bomb || e.d.fly || e.d.turret || e.d.brute || e.d.lob || !WET[e.n]) return null; if (force === 'evil' && e.n !== 'swarm') return null; if (force === 'good' && e.n === 'charger') return null; return (e.n === 'swarm' || e.n === 'dig') !== (force === 'jungle' || force === 'cave') ? 'green' : 'purple'; };
// every world has its own slippery stuff: what it is called, its color, its shine, how many
const SLICK = { maple: ['Oil', '#17151f', '#5d4f86', 9], fallen: ['Oil', '#15131c', '#54608a', 10], desert: ['Tar', '#1d1512', '#7a5a44', 9], jungle: ['Mud', '#4a3320', '#8a6a44', 11], snow: ['Ice', '#a9dcf2', '#ffffff', 10], lava: ['Glass', '#221a2c', '#9a5a7a', 9], cave: ['Slime', '#2c5a4a', '#7af0c0', 10] };
const TRICK = { up: ['Front flip', 'fp', -1], down: ['Backflip', 'fp', 1], left: ['Barrel roll', 'fr', 1], right: ['Barrel roll', 'fr', -1] }, TLEN = .46;
Object.assign(FX.prototype, {
  gooSetup() {
    // one splat is a ragged blob with drops around it
    const P = [], blob = (cx, cz, r, n, s) => { const q = i => { const a = i / n * 6.283, k = r * (.66 + rnd(i % n, s) * .5); return [cx + Math.cos(a) * k, cz + Math.sin(a) * k]; }; for (let i = 0; i < n; i++) { const a = q(i), b = q(i + 1); P.push(cx, 0, cz, b[0], 0, b[1], a[0], 0, a[1]); } };
    blob(0, 0, .8, 13, 3); for (let i = 0; i < 8; i++) { const a = i * 2.4, d = .95 + rnd(i, 8) * .55; blob(Math.cos(a) * d, Math.sin(a) * d, .08 + rnd(i, 5) * .17, 6, i); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const m = this.gooM = pool(g, new THREE.MeshBasicMaterial({ transparent: true, opacity: .84, depthWrite: false }), 260, false); m.setColorAt(0, new THREE.Color()); this.gl = []; this.gi = 0; this.gn = []; this.all.add(m);
    const sh = (r0, s) => { const p = []; for (let i = 0; i < 22; i++) { const q = j => { const a = j % 22 / 22 * 6.283, k = r0 * (.84 + rnd(j % 22, s) * .26); return [Math.cos(a) * k, Math.sin(a) * k]; }, a = q(i), b = q(i + 1); p.push(0, 0, 0, b[0], 0, b[1], a[0], 0, a[1]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g; };
    const sl = (g, o) => { const m = pool(g, new THREE.MeshBasicMaterial({ transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide }), 24, false); this.all.add(m); return m; }; this.slk = sl(sh(1, 4), .88); const str = []; for (const [x, z, w, l] of [[-.34, -.2, .07, .5], [-.16, -.34, .05, .3], [.3, .22, .06, .36], [.44, .08, .04, .2]]) { const c = Math.cos(.6), s = Math.sin(.6), q = (a, b) => [x + a * c - b * s, 0, z + a * s + b * c], A = q(-l / 2, -w / 2), B = q(l / 2, -w / 2), C = q(l / 2, w / 2), D = q(-l / 2, w / 2); str.push(...A, ...C, ...B, ...A, ...D, ...C); } const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(str, 3)); this.shn = sl(g2, .6);
  },
  splat(x, z, s, c) { if (!this.gooM) this.gooSetup(); const i = this.gi++ % 260; this.gl[i] = [x, z, s, Math.random() * 6.3]; this.gooM.count = Math.max(this.gooM.count, i + 1); this.gooM.setColorAt(i, this.c.set(c)); this.gooM.instanceColor.needsUpdate = true; this.gn.push([i, 0]); this.gooAt(i, .3); },
  gooAt(i, k) { const [x, z, s, r] = this.gl[i]; this.gooM.setMatrixAt(i, this.M.makeRotationY(r).scale(this.S.set(s * k, 1, s * k)).setPosition(x, .055 + i * .0002, z)); this.gooM.instanceMatrix.needsUpdate = true; },
  // it bursts: drops fly the way it was hit, lumps roll away, and a splat grows on the ground
  gore(x, y, z, s, pal, kx = 0, kz = 0, rub) {
    const l = Math.hypot(kx, kz) || 1, k = Math.min(1, l / 18) * 9, nx = kx / l, nz = kz / l; for (let i = 0; i < 9 + s * 5; i++) { const a = Math.random() * 6.28, v = (3 + Math.random() * 7) * (.7 + s * .3); this.p(x, y + .6, z, Math.cos(a) * v + nx * k, 3 + Math.random() * 8, Math.sin(a) * v + nz * k, (.26 + Math.random() * .4) * (.7 + s * .3), .5 + Math.random() * .3, pal[i % 3]); }
    this.splat(x + nx * 1.2, z + nz * 1.2, 1.1 + s * .85, pal[Math.random() < .5 ? 0 : 1]); if (s > .9) for (let i = 0; i < 2; i++) this.splat(x + nx * 3 + spread(4 * s), z + nz * 3 + spread(4 * s), .4 + Math.random() * .6 * s, pal[0]); rub?.chips(x, y + .6, z, nx * .8 + spread(1), nz * .8 + spread(1), s > .9 ? 3 : 1, pal[Math.random() < .6 ? 1 : 0]); snd.squish(s);
  }
});
{ const tick = FX.prototype.tick, clear = FX.prototype.clear, boom = FX.prototype.boom;
  FX.prototype.tick = function (dt) { tick.call(this, dt); if (this.gn?.length) this.gn = this.gn.filter(q => { q[1] = Math.min(1, q[1] + dt * 7); if (this.gl[q[0]]) this.gooAt(q[0], .3 + .7 * (1 - (1 - q[1]) ** 3)); return q[1] < 1; }); };
  FX.prototype.clear = function () { clear.call(this); if (this.gooM) { this.gl = []; this.gn = []; this.gi = 0; this.gooM.count = this.slk.count = this.shn.count = 0; } };
  // while something wet dies, the explosion it would have made is left out
  FX.prototype.boom = function (x, y, z, s) { if (this.wetKill) return; boom.call(this, x, y, z, s); };
}
snd.squish = function (s = 1) { if (this.gate('sq', .06)) { this.noise(.12 + s * .05, .2, 900, 160); this.tone(190 + Math.random() * 70, 62, .11 + s * .03, .1, 'sine'); this.noise(.05, .12, 2600, 700, .05); } };
{ const P = Run.prototype, was = { kill: P.kill, enter: P.enter, ground: P.ground, wheels: P.wheels, landed: P.landed };
  Object.assign(P, {
    kill(e, o = {}) {
      if (e.dead) return; const g = gooOf(this.world.force, e); if (!g) return was.kill.call(this, e, o); const y = e.y || 0, fx = this.fx, kx = e.kx, kz = e.kz; fx.wetKill = true; try { was.kill.call(this, e, o); } finally { fx.wetKill = false; } if (!e.dead) return;
      e.goo = GOO[g]; fx.gore(e.x, y, e.z, e.d.hp > 70 ? 1.9 : e.d.hp > 30 ? 1.25 : .7, e.goo, kx, kz, this.rubble); if (e.seg) for (let i = 1; i < e.seg.length; i += 2) { const q = e.seg[i]; this.later.push({ t: i * .035, f: () => fx.gore(q.x, .4, q.z, .9, e.goo) }); }
    },
    enter() { was.enter.call(this); this.style = 0; this.slicks = this.spill(); this.drawSlicks(); },
    // the same spots for everybody in the same world, so two phones agree
    spill() {
      const S = SLICK[this.world.id], Z = this.zone, l = []; if (!S || !Z || !this.w.under) return l; let n = [...this.world.id].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7); const R = () => (n = Math.imul(n ^ n >>> 15, 2246822519) + 0x9e3779b9 | 0, (n >>> 0) / 4294967296);
      for (let t = 0; t < 300 && l.length < S[3]; t++) { const r = 5 + R() * 3.4, x = Z.x0 + 10 + R() * (Z.x1 - Z.x0 - 20), z = Z.z0 + 10 + R() * (Z.z1 - Z.z0 - 20), a = R() * 6.28; if (Math.hypot(x - Z.cx, z - Z.cz) < 20 || l.some(q => Math.hypot(q.x - x, q.z - z) < q.r + r + 14)) continue; let bad = false; for (let i = 0; i < 8 && !bad; i++) if (this.w.under(x + Math.cos(i * .785) * r, z + Math.sin(i * .785) * r)) bad = true; if (!bad && !this.w.under(x, z)) l.push({ x, z, r, a }); } return l;
    },
    drawSlicks() { const fx = this.fx, S = SLICK[this.world.id]; if (!fx.gooM) fx.gooSetup(); if (!S) return; fx.slk.material.color.set(S[1]); fx.shn.material.color.set(S[2]); this.slicks.forEach((q, i) => { for (const [m, y] of [[fx.slk, .07], [fx.shn, .1]]) { m.setMatrixAt(i, fx.M.makeRotationY(m === fx.slk ? q.a : 0).scale(fx.S.set(q.r, 1, q.r)).setPosition(q.x, y + i * .0006, q.z)); m.count = this.slicks.length; m.instanceMatrix.needsUpdate = true; } }); },
    ground(dt, sp) {
      was.ground.call(this, dt, sp); if (this.leap || this.pw.air > 0 || !this.slicks) return; const p = this.p, q = this.slicks.find(q => (q.x - p.x) ** 2 + (q.z - p.z) ** 2 < q.r * q.r * .88); if (!q) { this.onS = null; return; } this.slip = Math.max(this.slip, .28); const S = SLICK[this.world.id];
      if (this.onS !== q) { this.onS = q; if (sp > 6) { snd.skid(); this.fx.burst(p.x, .3, p.z, 10, 9, .4, S[1], .5); if (!this.saidS) { this.saidS = 1; this.say('note', S[0] + '! Your car slides'); } } } if (sp > 5 && Math.random() < dt * 40) this.fx.burst(p.x - Math.sin(p.yaw) * 2, .3, p.z - Math.cos(p.yaw) * 2, 2, 6, .34, S[Math.random() < .7 ? 1 : 2], .45);
    },
    // ---- tricks. You swipe while you fly: a whole turn each, and another one can wait its turn
    trick(d) { const J = this.leap, T = TRICK[d]; if (!J || !T || !J.big || this.over) return false; if (J.now) { if (!J.next && J.now.t > TLEN * .35) J.next = d; return true; } J.now = { d, t: 0 }; snd.whoosh(); return true; },
    wheels(dt) {
      const pre = this.leap; was.wheels.call(this, dt); const J = this.leap, L = this.lift; if (!L) return; if (!J) { if (!pre || !pre.big) L.fp = L.fr = 0; return; } if (!pre) { J.big = this.zip > 2.5; if (J.big) for (const w of this.p.wh) w.v += 4.6; J.n = 0; L.fp = L.fr = 0; if (J.big && this.on.swipe) this.on.swipe(); }
      if (!J.big) return; for (const w of this.p.wh) w.v += 6.5 * dt; const q = J.now; if (!q) return; q.t += dt; const T = TRICK[q.d], u = Math.min(1, q.t / TLEN), e = u * u * (3 - 2 * u); L[T[1]] = T[2] * 6.2832 * e; if (Math.random() < dt * 50) { const p = this.p; this.fx.p(p.x + spread(2), L.y + 1.4 + spread(2), p.z + spread(2), 0, 0, 0, .34, .4, '#ffe27a'); }
      if (u >= 1) { L[T[1]] = 0; J.n++; J.now = null; this.say('stunt', T[0], J.n); if (J.next) { const d = J.next; J.next = null; this.trick(d); } }
    },
    landed(v, t) {
      const L = this.lift, J = this.justLeapt; was.landed.call(this, v, t); if (!J?.big) return; const q = J.now, near = q && q.t > TLEN * .78; L.fp = L.fr = 0; if (q && !near) { this.zip = 0; this.style = 0; const p = this.p; p.vx *= .45; p.vz *= .45; this.fx.burst(p.x, .6, p.z, 16, 12, .25, 'spark', .5); this.fx.shake = Math.min(1, this.fx.shake + .4); snd.clunk(); this.say('crook'); return; }
      const n = J.n + (near ? 1 : 0); if (!n) return; this.stunts = (this.stunts || 0) + n; this.zip = 2.6 + Math.min(4, n) * .7; this.style = Math.min(.5, n * .17); this.heat = this.rush > 0 ? this.heat : Math.min(1, this.heat + .14 * n); const p = this.p, k = 1.3 + .1 * Math.min(4, n); p.vx *= k; p.vz *= k; this.fx.ring(p.x, p.z, 7 + n * 2.5, .5, '#ffd257'); this.fx.burst(p.x, .8, p.z, 14 + n * 6, 15, .4, '#ffd257', .7); this.blast(p.x, p.z, 7 + n * 2, (16 + this.tough * 8) * n, 20); snd.up(); this.say('stuck', n);
    }
  });
}
snd.skid = function () { if (this.gate('skid', .5)) { this.noise(.45, .14, 2400, 900); this.tone(880, 520, .35, .035, 'sawtooth'); } };
snd.whoosh = function () { if (this.gate('wh', .1)) { this.noise(.26, .22, 500, 3200); this.tone(260, 620, .2, .05, 'sine'); } };

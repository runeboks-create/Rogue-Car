// The last piece: the whole puzzle clicks together in front of you, its background bursts away, and the picture swells up into the real car, which spins for a moment.
const MERGE = { fly: .85, gap: .06, hold: .35, swell: .22, show: 2.7 };
class Merge {
  constructor(still) {
    this.still = still; const s = this.scene = new THREE.Scene(); s.background = new THREE.Color('#1a1630'); this.cam = new THREE.PerspectiveCamera(24, 1, 8, 260);
    const l = new THREE.DirectionalLight('#fff', 3), b = new THREE.DirectionalLight('#9fb4ff', 1.1); l.position.set(-4, 7, 9); b.position.set(7, 3, -6); s.add(l, b, new THREE.HemisphereLight('#fff', '#5b4d86', 1.9));
    // rays of light behind it
    const P = []; for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2, c = a + PI / 14; P.push(0, 0, 0, Math.cos(a) * 60, Math.sin(a) * 60, 0, Math.cos(c) * 60, Math.sin(c) * 60, 0); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); this.rays = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.DoubleSide })); this.rays.position.z = -26; s.add(this.rays);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 28), new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, side: THREE.DoubleSide })); this.ring.position.z = -3; s.add(this.ring);
    this.mat = vmat(0); this.turn = new THREE.Group(); s.add(this.turn); this.bits = new THREE.InstancedMesh(new THREE.BoxGeometry(.3, .3, .3), new THREE.MeshBasicMaterial({ color: '#fff' }), 90); this.bits.frustumCulled = false; s.add(this.bits); this.bit = [];
  }
  // pic: the car from the side. len: how long the puzzle is in the world
  start(id, pic, need, done) {
    const R = RIDES[id], c = this.car = new Car({ nose: 'stock', chassis: id, paint: R.paint, decal: R.decal || 'none', dcol: R.dcol, side: 'good', col: {} }, true), S = c.root.scale.x;
    this.id = id; this.t = 0; this.done = done; this.pop = false; this.end = 0; this.clicks = 0; this.bit = []; this.turn.clear(); this.col = RIDES[id].color; this.need = need; const len = this.len = pic.b[1] * S, tall = this.tall = pic.b[3] * S;
    this.parts = Array.from({ length: need }, (_, n) => { const g = puzzleSolid(pic, need, n, len), m = new THREE.Mesh(g, this.mat), a = n * 2.4 + 1; m.frustumCulled = false; this.turn.add(m); return { m, x: g.userData.at[0], y: g.userData.at[1], fx: Math.cos(a) * len * (.9 + (n % 3) * .2), fy: Math.sin(a) * len * 1.1, r: (n % 2 ? 1 : -1) * (2 + n % 3) }; });
    const h = new THREE.Group(); c.root.position.z -= (pic.b[0] - pic.b[1] / 2) * S; c.root.position.y -= c.root.position.y + pic.b[2] * S + tall / 2; h.add(c.root); h.rotation.y = -PI / 2; h.visible = false; this.turn.add(h); this.h = h; const G = new Map(); c.root.traverse(o => { for (const m of [o.material].flat()) if (m?.emissive) G.set(m, m.emissive.clone()); }); this.glow = G;
    const q = new THREE.Color(this.col); this.rays.material.color.copy(q).multiplyScalar(.16).add(new THREE.Color('#2a2348')); this.scene.background.copy(q).multiplyScalar(.05).add(new THREE.Color('#171329')); this.fit = Math.min(need - 1, 99) * MERGE.gap + MERGE.fly;
  }
  spray(n, v, cols) { for (let i = 0; i < n && this.bit.length < 90; i++) { const a = Math.random() * PI * 2, u = v * (.4 + Math.random() * .8); this.bit.push({ x: (Math.random() - .5) * this.len * .8, y: (Math.random() - .5) * this.tall * .8, z: 1, vx: Math.cos(a) * u, vy: Math.sin(a) * u + 4, vz: 4 + Math.random() * 7, r: Math.random() * 6, l: .6 + Math.random() * .7, c: cols[i % cols.length] }); } }
  // skip: a tap goes straight to the finished car, a second one closes it
  skip() { if (!this.pop) this.t = this.fit + MERGE.hold + MERGE.swell; else if (this.t - this.pop > .5) this.end = 1; }
  step(dt, on) {
    this.t += dt; const clamp = THREE.MathUtils.clamp, t = this.t, out = k => 1 - (1 - k) ** 3, M = MERGE, a = clamp((t - this.fit - M.hold) / M.swell, 0, 1); let down = 0;
    this.parts.forEach((p, i) => { const k = clamp((t - i * M.gap) / M.fly, 0, 1), e = this.still ? 1 : k < .82 ? out(k / .82) * 1.04 : 1.04 - (k - .82) / .18 * .04, o = 1 - Math.min(1, e); if (k >= .82) down++; p.m.position.set(p.x + p.fx * (1 - e), p.y + p.fy * (1 - e), o * 7); p.m.rotation.set(p.r * o, p.r * o * 1.3, p.r * o * .7); p.m.visible = !this.pop && (k > 0 || this.still); });
    while (this.clicks < down) { this.clicks++; on(this.clicks === this.need ? 'last' : 'click'); if (this.clicks === this.need) { this.ringT = .001; } }
    // the background of the puzzle bursts away and the flat picture stays. Then the picture swells up into the real car and starts to spin
    const lit = this.ringT && !this.pop ? Math.max(0, .5 - this.ringT * 2.4) : 0; this.mat.emissive.set('#fff2c0').multiplyScalar(Math.max(lit, a * .8)); let ry = 0, sc = 1, tip = 0;
    if (a >= 1 && !this.pop) { this.pop = t; this.h.visible = true; this.ringT = .001; this.spray(this.still ? 0 : 85, 15, ['#5a6ba4', '#8fa4e0', '#fff2cf', this.col, '#ffd257']); on('car'); }
    if (this.pop) { const u = t - this.pop, w = clamp(u / M.show, 0, 1), g = clamp((u - .1) / .5, 0, 1), fat = this.still ? 1 : g < 1 ? Math.max(.05, 1 - Math.cos(g * PI * 1.5) * Math.exp(-g * 3.2)) : 1; this.h.scale.x = fat; ry = this.still ? .95 : (1 - (1 - w) ** 2.2) * (PI * 4 + .95); tip = .2 * Math.min(1, u * 2); sc = 1 + (this.still ? 0 : u < .6 ? Math.sin(u / .6 * PI) * .14 : 0); const f = Math.max(0, 1 - u * 3.4); for (const [m, e] of this.glow) m.emissive.copy(e).lerp(WHITE, f * .8); if (u > M.show + .7) this.end = 1; }
    this.turn.rotation.set(tip, ry, 0, 'XYZ'); this.turn.scale.setScalar(sc * (1 + (this.still || this.pop ? 0 : Math.sin(a * PI * .5) * -.07))); this.rays.rotation.z = this.still ? 0 : t * .22; if (this.ringT) { this.ringT += dt; this.ring.scale.setScalar(this.len * (.2 + this.ringT * 1.9)); this.ring.material.opacity = Math.max(0, 1 - this.ringT * 1.7); } this.ring.visible = !!this.ringT && this.ringT < .6 && !this.still;
    const mx = new THREE.Matrix4(), ev = new THREE.Euler(), c = new THREE.Color(); this.bit = this.bit.filter(b => (b.l -= dt) > 0); this.bit.forEach((b, i) => { b.vy -= 26 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.r += dt * 8; const k = Math.min(1, b.l * 3); mx.makeRotationFromEuler(ev.set(b.r, b.r * .7, 0)).scale(new THREE.Vector3(k, k, k)).setPosition(b.x, b.y, b.z); this.bits.setMatrixAt(i, mx); this.bits.setColorAt(i, c.set(b.c)); }); this.bits.count = this.bit.length; this.bits.instanceMatrix.needsUpdate = true; if (this.bits.instanceColor) this.bits.instanceColor.needsUpdate = true;
  }
  look(aspect) { const c = this.cam, d = Math.max(this.len * 1.22 / aspect, this.tall * 2.6) / (2 * Math.tan(12 * PI / 180)); c.aspect = aspect; c.position.set(0, 0, d); c.lookAt(0, 0, 0); c.far = d + 120; c.updateProjectionMatrix(); return d; }
  close() { for (const p of this.parts) p.m.geometry.dispose(); this.car.root.traverse(m => m.geometry?.dispose()); this.turn.clear(); this.car = null; this.parts = []; }
}
const WHITE = new THREE.Color('#fff6dc');

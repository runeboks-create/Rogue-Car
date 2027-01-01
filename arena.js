// The seven worlds. Each is a walled piece of its own biome: cols and rows are blocks of 72 by 96, counted from the middle.
// goal: kills in total, added up over all your rounds (pace: how many it takes in one round until it is as wild as it gets), or how many seconds you must survive in one round. After that comes the boss, if there is one
const WORLDS = [
  { id: 'maple', name: 'Maple Row', text: 'Quiet streets, a park and a playground', map: 'maple', at: [-5, 0, -5, -2], mood: 'day', force: 'good', goal: { kill: 5000, pace: 300 }, mix: { swarm: 6, shooter: 1.8, flyer: 1, charger: .5 }, parts: ['buggy', 'jeep'], wall: 'city', air: 'leaf', song: 0 },
  { id: 'desert', name: 'Rattlesnake Desert', text: 'Snakes in the sand, and worms under it', biome: 'desert', at: [-2, 3, -2, 1], mood: 'desert', force: 'desert', goal: { time: 120 }, mix: { swarm: 6, shooter: 1.8, snake: 1.3, dig: .8, charger: 1, flyer: .8 }, parts: ['buggy'], wall: 'cliff', air: 'sand', song: 1, boss: 'baron' },
  { id: 'jungle', name: 'Tangle Jungle', text: 'Something is always watching from the leaves', biome: 'jungle', at: [-2, 3, -2, 1], mood: 'jungle', force: 'jungle', goal: { kill: 20000, pace: 1000 }, mix: { swarm: 6, shooter: 2, snake: 1.4, flyer: 1.5, bomber: 1.6, turret: .5, charger: 1, brute: .12 }, parts: ['jeep'], wall: 'vines', air: 'fly', song: 0 },
  { id: 'snow', name: 'Whiteout Pass', text: 'Ice under your wheels and wolves behind you', biome: 'snow', at: [-2, 3, -2, 1], mood: 'snow', force: 'snow', goal: { time: 180 }, mix: { swarm: 7, shooter: 2, charger: 1.3, flyer: 1.3, mortar: .9, dig: .9, bomber: 1, turret: .5, brute: .2 }, parts: ['crawler'], wall: 'ice', air: 'snow', song: 2, boss: 'blizzard' },
  { id: 'lava', name: 'Cinder Mountain', text: 'The ground burns. Stay off the lava', biome: 'lava', at: [-2, 3, -2, 1], mood: 'lava', force: 'lava', goal: { kill: 50000, pace: 3000 }, mix: { swarm: 7, shooter: 2, snake: 1.2, charger: 1.4, flyer: 1.4, bomber: 1.6, mortar: .9, dig: .7, turret: .6, brute: .25 }, parts: ['hauler'], wall: 'basalt', air: 'ash', song: 1 },
  { id: 'cave', name: 'Crystal Hollow', text: 'A cave that glows, and spiders that jump', biome: 'cave', at: [-2, 3, -2, 1], mood: 'cave', force: 'cave', goal: { time: 300 }, mix: { swarm: 7, shooter: 2.4, snake: 1, charger: 1.2, flyer: 1.8, bomber: 1.4, mortar: 1, turret: .9, brute: .3 }, parts: ['crawler', 'hauler'], wall: 'rock', air: 'spore', song: 2, boss: 'violet' },
  { id: 'fallen', name: 'Fallen City', text: 'The last stand. Ten minutes against an army', map: 'ruin', at: [-2, 2, -1, 2], mood: 'ruin', force: 'evil', goal: { time: 600 }, mix: { swarm: 7, bomber: 2, flyer: 2, shooter: 2.6, charger: 1.8, mortar: 1.4, turret: 1, brute: .4 }, parts: ['hauler', 'crawler'], wall: 'far', air: 'ash', song: 1, boss: 'breaker' }
];
const FOES = {
  breaker: { name: 'Breaker Nine', ride: 'tank', paint: ['#5c4038', '#3a3436', '#8a3a2a'], head: 'skull', left: 'cannon', hp: 30000, moves: ['fan', 'leap', 'rain', 'ring', 'charge', 'spiral', 'beam'] },
  baron: { name: 'Dust Baron', ride: 'buggy', paint: ['#7a5230', '#4a3c36', '#a8622c'], head: 'horn', left: 'drill', hp: 5000, moves: ['charge', 'leap', 'mines', 'call', 'ring'] },
  blizzard: { name: 'Old Blizzard', ride: 'crawler', paint: ['#7f98ac', '#3f5066', '#c4d8e4'], head: 'horn', left: 'drill', hp: 12000, moves: ['charge', 'rain', 'ring', 'leap', 'fan'] },
  violet: { name: 'Cold Violet', ride: 'hover', paint: ['#3a3450', '#5c3f7a', '#8a3f6a'], head: 'spider', left: 'spiker', hp: 27000, moves: ['spiral', 'beam', 'charge', 'fan', 'leap'] }
};
const MOOD = {
  day: { sun: ['#fff0d4', 2.5, -24, 48, 16], sky: ['#f4f0ff', '#5b4d86', 1.7], grade: [1.03, 1, .97], haze: '#cfe4d8', night: 0, bg: '#7ea64c' },
  desert: { sun: ['#fff0d6', 2.6, -34, 44, 10], sky: ['#f4eeff', '#6a4a5a', 1.5], grade: [1.02, 1, .96], haze: '#f2cf98', night: 0, bg: '#c89a60' },
  jungle: { sun: ['#eef4b4', 2.3, -16, 50, 22], sky: ['#c4e8c0', '#28483e', 1.7], grade: [.97, 1.04, .94], haze: '#86b08a', night: .1, bg: '#3c602c' },
  snow: { sun: ['#fff0e0', 2.1, -40, 34, 12], sky: ['#cfe2ff', '#5a6a9a', 1.45], grade: [.97, 1, 1.05], haze: '#dcebf8', night: 0, bg: '#b4c5d8' },
  lava: { sun: ['#ffd0b0', 2.4, -26, 44, 20], sky: ['#b0a0b4', '#6a3030', 1.8], grade: [1.03, .99, .97], haze: '#6a3a34', night: .35, bg: '#3e343a' },
  cave: { sun: ['#b4acff', 1.5, -18, 48, 22], sky: ['#8a8af0', '#5a3a88', 1.6], grade: [.98, .99, 1.08], haze: '#33286a', night: .8, bg: '#524674' },
  ruin: { sun: ['#ffb08a', 2.5, -30, 40, 16], sky: ['#b494b8', '#4a2a4a', 1.6], grade: [1.05, .98, .98], haze: '#c8604a', night: .3, bg: '#4a3048' }
};
// one piece of the wall, 12 wide
const SEG = 12;
function wallKit(style) {
  const k = new Kit();
  if (style === 'city') { k.bx(12, 1, 2.6, 'D', 0, .5, 0).pr([[-1, 0], [1, 0], [.5, 1.4], [.42, 5.6], [-.42, 5.6], [-.5, 1.4]], 11.8, 'W', 0, .4, 0, .08).bx(12.1, .5, 1.3, 'B', 0, 6.1, 0); for (let i = 0; i < 4; i++) k.bx(.24, 4.4, .3, 'B', -4.5 + i * 3, 3.6, .55, .05).cy(.12, .12, .3, 'S', -3 + i * 3, 4.8, .5, 'z', 8); for (let i = 0; i < 8; i++) k.bx(.8, .1, .1, i % 2 ? 'Y' : 'R', -5.2 + i * 1.5, 1.95, .62, 0, 0, .6); for (let i = 0; i < 10; i++) k.ring(.42, .035, 'S', -5.4 + i * 1.2, 6.8, 0, 'x', PI * 2, 0, 10); for (const x of [-5.6, 0, 5.6]) k.cy(.1, .1, 1.2, 'R', x, 6.8, 0, 'y', 6); k.bx(1.6, 1.1, .1, 'Y', 3, 3.7, .56, .04).bx(1.2, .16, .12, 'R', 3, 3.9, .6, .04).bx(.9, .16, .12, 'R', 3, 3.55, .6, .04); }
  else if (BIOMEPAL[style]) biomeWall(k, style);
  else { k.bx(12, 1.2, 2.4, 'D', 0, .6, 0, 0, 0, 0, .3).pr([[-.9, 1], [.9, 1], [.4, 6.6], [-.4, 6.6]], 10.6, 'W', 0, 0, 0, .1).bx(12.1, .2, .2, 'N', 0, 1.4, 1.1).bx(10.2, .22, .2, 'N', 0, 6.0, .55).bx(12, .6, 1.2, 'B', 0, 6.9, 0, 0, 0, 0, .15); for (const x of [-6, 6]) k.cy(.8, 1.1, 7.6, 'B', x, 3.8, 0, 'y', 8).ring(.95, .12, 'E', x, 5.2, 0, 'y').cy(.5, .5, .5, 'N', x, 7.8, 0, 'y', 8); for (let i = 0; i < 3; i++) k.bx(2.6, 2.4, .2, 'B', -3.4 + i * 3.4, 3.7, .75, -.09, 0, 0, .1).bx(1.6, .14, .1, i % 2 ? 'E' : 'N', -3.4 + i * 3.4, 3.9, .9, -.09); }
  return k;
}
const WALLPAL = { city: { W:'#8f8a94', B:'#6b6874', D:'#4a4654', S:'#a9adb5', R:'#2d2a33', Y:'#d8a03a' }, far: { W:'#5d4f78', B:'#43395e', D:'#2c2742', N:'#3fe0d8', E:'#ff5f9e' }, ...BIOMEPAL };
World.prototype.arena = function (w) {
  this.zone = null; if (w.biome) this.setBiome(w); else this.setMap(w.map); const [a, b, c, d] = w.at, Z = this.zone = { x0: a * 72 - 11, x1: b * 72 + 11, z0: c * 96 - 11, z1: d * 96 + 11 }; this.ground.material.userData.line.value = 0; Z.cx = Math.round((a + b) / 2) * 72; Z.cz = Math.round((c + d) / 2) * 96; Z.w = w;
  if (w.map === 'ruin') this.ground.material.userData.cloud.value = .1;
  if (this.wall) { this.scene.remove(this.wall); this.wall.geometry.dispose(); } const M = new THREE.Matrix4(), l = [], W = Z.x1 - Z.x0, D = Z.z1 - Z.z0, nx = Math.ceil(W / SEG), nz = Math.ceil(D / SEG);
  for (let i = 0; i < nx; i++) { const x = Z.x0 + (i + .5) * W / nx; l.push([x, Z.z0, 0, W / nx / SEG], [x, Z.z1, PI, W / nx / SEG]); } for (let i = 0; i < nz; i++) { const z = Z.z0 + (i + .5) * D / nz; l.push([Z.x0, z, H, D / nz / SEG], [Z.x1, z, -H, D / nz / SEG]); }
  const m = this.wall = pool(bake(wallKit(w.wall), WALLPAL[w.wall]), vmat(.2), l.length); l.forEach(([x, z, r, s], i) => m.setMatrixAt(i, M.makeRotationY(r).scale(new THREE.Vector3(s, 1, 1)).setPosition(x, 0, z))); m.count = l.length; m.instanceMatrix.needsUpdate = true; this.scene.add(m);
};
// what the ground does to your car: slow, slip or burn
World.prototype.under = function (x, z) { const m = this.map; if (!m) return null; if (this.theme === 5) return river(x, z) < 6.6 && !this.items.some(o => o.k === 'planks' && Math.abs(o.z - z) < 3.2 && Math.abs(o.x - x) < 11) ? 'water' : null; for (const q of m.pools || []) { const dx = x - q.x, dz = z - q.z; if (dx * dx + dz * dz < q.r * q.r) return { lavapool: 'lava', icelake: 'ice', oasis: 'water', quick: 'sand', glowpool: 'water' }[q.k]; } return null; };
// nothing may stand in the wall
{ const put = World.prototype.put; World.prototype.put = function (k, x, z, r = 0, s = 1) { const Z = this.zone; if (Z) { const u = this.p[k].userData, q = (u.box ? Math.max(...u.box) : u.r) * s + 1.6, i = x > Z.x0 - q && x < Z.x1 + q && z > Z.z0 - q && z < Z.z1 + q, o = x > Z.x0 + q && x < Z.x1 - q && z > Z.z0 + q && z < Z.z1 - q; if (i && !o) return; } put.call(this, k, x, z, r, s); }; }
// red shapes on the ground that show where an attack will land
FX.prototype.lane = function (x, z, a, len, w, l) { this.lanes ||= Array.from({ length: 30 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-H).translate(0, 0, .5), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, color: '#ff4a2a' })); m.visible = false; m.userData = { l: 0, L: 1 }; this.all.add(m); return m; }); this.li = ((this.li ?? -1) + 1) % 30; const m = this.lanes[this.li]; m.visible = true; m.position.set(x, .14, z); m.rotation.y = a; m.scale.set(w, 1, len); m.userData = { l, L: l }; return m; };
{ const tick = FX.prototype.tick, clear = FX.prototype.clear; FX.prototype.tick = function (dt) { tick.call(this, dt); for (const m of this.lanes || []) if (m.visible) { const d = m.userData; d.l -= dt; if (d.l <= 0) m.visible = false; else m.material.opacity = .25 + .4 * Math.abs(Math.sin((1 - d.l / d.L) * 12)); } }; FX.prototype.clear = function () { clear.call(this); if (this.sk) this.sk.count = 0; this.ki = -1; for (const m of this.lanes || []) m.visible = false; for (const r of this.rings) { r.visible = false; r.userData.l = 0; } this.text = []; }; }

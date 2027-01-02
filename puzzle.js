// Cars you have not built yet are puzzles. Every vehicle part is one piece, and they go in from the front of the car to the back.
// how many pieces across and down
const PUZZLE = { 8: [4, 2], 10: [5, 2], 12: [4, 3], 15: [5, 3], 18: [6, 3] };
// the seven cars that only come out of chests
const BOXED = ['scoop', 'sports', 'medic', 'truck', 'tank', 'dozer', 'hover'];
// which piece every pixel belongs to. Each edge between two pieces gets a round knob that sticks out one way or the other
const puzzleMap = (w, h, need) => {
  const [c, r] = PUZZLE[need], m = new Uint8Array(w * h), cw = w / c, rh = h / r, id = (x, y) => x * r + (r - 1 - y), R = Math.min(cw, rh) * .2, bit = (x, y, s) => rnd(x * 3 + 1, y * 5 + 2, s + need) > .5 ? 1 : -1;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = id(Math.min(c - 1, Math.floor((i + .5) / cw)), Math.min(r - 1, Math.floor((j + .5) / rh)));
  const knob = (x, y, to) => { for (let j = Math.floor(y - R - 1); j <= y + R + 1; j++) for (let i = Math.floor(x - R - 1); i <= x + R + 1; i++) if (i >= 0 && j >= 0 && i < w && j < h && (i + .5 - x) ** 2 + (j + .5 - y) ** 2 < R * R) m[j * w + i] = to; };
  for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) { if (x < c - 1) { const s = bit(x, y, 7); knob((x + 1) * cw + s * R * .62, (y + .5 + (rnd(x, y, 3) - .5) * .16) * rh, s > 0 ? id(x, y) : id(x + 1, y)); } if (y < r - 1) { const s = bit(x, y, 11); knob((x + .5 + (rnd(x, y, 5) - .5) * .16) * cw, (y + 1) * rh + s * R * .62, s > 0 ? id(x, y) : id(x, y + 1)); } }
  return m;
};
// the puzzle as a picture. s: the car seen from the side, { px, w, h }. n: pieces found. only: draw just that piece, the rest stays clear
const puzzleArt = (s, need, n, only = -1) => {
  const { w, h, px } = s, m = s.m ||= puzzleMap(w, h, need), k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d'), im = x.createImageData(w, h), D = im.data, at = (i, j) => i < 0 || j < 0 || i >= w || j >= h ? -1 : m[j * w + i];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const q = (j * w + i) * 4, a = m[j * w + i], on = only < 0 ? a < n : a === only, cut = at(i + 1, j) !== a || at(i, j + 1) !== a, lit = at(i - 1, j) !== a || at(i, j - 1) !== a; if (only >= 0 && !on) continue; let c;
    if (!on) c = cut ? [70, 72, 104] : lit ? [17, 16, 26] : (i + j) % 4 ? [30, 30, 45] : [35, 35, 52];
    else { const t = j / h; c = px[q + 3] > 0 ? [px[q], px[q + 1], px[q + 2]] : t > .87 ? [58, 54, 74] : t > .84 ? [44, 41, 58] : t > .5 ? [104, 120, 164] : [90, 104, 150]; if (cut) c = c.map(v => v * .42); else if (lit) c = c.map(v => Math.min(255, v * 1.15 + 26)); }
    D.set([c[0], c[1], c[2], 255], q);
  }
  x.putImageData(im, 0, 0); return k;
};
// the same cut through the real car: what lies in a missing piece is not drawn, and you look into the open end
const CUT = { cutOn: { value: 0 }, cutM: { value: new THREE.Matrix4() }, cutB: { value: new THREE.Vector4() }, cutT: { value: null } };
const cutMat = m => {
  if (m.userData.cut) return m; m.userData.cut = true; const old = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = s => { old(s); Object.assign(s.uniforms, CUT); s.vertexShader = s.vertexShader.replace('void main() {', 'uniform mat4 cutM;varying vec3 vCut;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\nvCut=(cutM*modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float cutOn;uniform vec4 cutB;uniform sampler2D cutT;varying vec3 vCut;\nvoid main() {\nif(cutOn>.5&&texture2D(cutT,clamp(vec2((cutB.x-vCut.z)/cutB.y,(vCut.y-cutB.z)/cutB.w),.004,.996)).r<.5)discard;').replace('#include <opaque_fragment>', '#include <opaque_fragment>\nif(cutOn>.5&&!gl_FrontFacing)gl_FragColor=vec4(.035,.032,.05,1.);'); };
  m.customProgramCacheKey = () => key + 'cut'; m.needsUpdate = true; return m;
};
const cutDepth = cutMat(patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide })));
// one piece as a real thing: a thick slab in the shape of the piece, with the picture on both sides and cardboard around the edge
// len: every piece at the size it has in a whole puzzle that long, and where it belongs in it
const puzzleSolid = (s, need, n, len) => {
  const { w, h, px } = s, m = s.m ||= puzzleMap(w, h, need), P = [], N = [], C = [], col = new THREE.Color(), on = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i] === n; let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (on(i, j)) { x0 = Math.min(x0, i); x1 = Math.max(x1, i + 1); y0 = Math.min(y0, j); y1 = Math.max(y1, j + 1); }
  const k = len ? len / w : 4.3 / Math.max(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, T = .3, quad = (a, b, c, d, nx, ny, nz, r) => { for (const v of [a, b, c, a, c, d]) { P.push((v[0] - cx) * k, (cy - v[1]) * k, v[2]); N.push(nx, ny, nz); C.push(r.r, r.g, r.b); } };
  for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { if (!on(i, j)) continue; const q = (j * w + i) * 4, rim = !on(i - 1, j) || !on(i + 1, j) || !on(i, j - 1) || !on(i, j + 1);
    if (rim) col.set('#fff2cf'); else if (px[q + 3]) col.setRGB(px[q] / 255, px[q + 1] / 255, px[q + 2] / 255, THREE.SRGBColorSpace); else col.set('#6f8fd0'); const a = [i, j], b = [i, j + 1], c = [i + 1, j + 1], d = [i + 1, j], z = (v, t) => [v[0], v[1], t];
    quad(z(a, T), z(b, T), z(c, T), z(d, T), 0, 0, 1, col); quad(z(d, -T), z(c, -T), z(b, -T), z(a, -T), 0, 0, -1, col); col.set('#c48a4a');
    if (!on(i - 1, j)) quad(z(a, -T), z(b, -T), z(b, T), z(a, T), -1, 0, 0, col); if (!on(i + 1, j)) quad(z(d, T), z(c, T), z(c, -T), z(d, -T), 1, 0, 0, col); if (!on(i, j - 1)) quad(z(d, -T), z(a, -T), z(a, T), z(d, T), 0, 1, 0, col); if (!on(i, j + 1)) quad(z(b, -T), z(c, -T), z(c, T), z(b, T), 0, -1, 0, col); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.userData.at = [(cx - w / 2) * k, (h / 2 - cy) * k]; return g;
};

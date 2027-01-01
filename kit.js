// Geometry kit: small hard-surface pieces merged into one mesh per material.
const PI = Math.PI, H = PI / 2;
const grad = new THREE.DataTexture(new Uint8Array([70, 125, 185, 235]), 4, 1, THREE.RedFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
// uT is the transform progress. Every piece carries its own window, slide and hinge, so panels unlatch one by one.
const uT = { value: 1 }, uTime = { value: 0 };
const PIECE = `attribute vec3 aC,aD,aX;attribute vec3 aW;uniform float uT;uniform float uTime;varying vec3 vO;
vec3 turn(vec3 v,vec3 k,float a){return v*cos(a)+cross(k,v)*sin(a)+k*dot(k,v)*(1.-cos(a));}
float open(){if(aW.y<=0.)return 0.;float x=(uT-aW.x)/aW.y;return smoothstep(0.,.3,x)*(1.-smoothstep(.62,.96,x));}`;
// skins from the chests are painted by the shader. sk picks one, skG is the part that glows by itself
const SKIN_N = { chrome: 1, tiger: 2, ice: 3, toxic: 4, circuit: 5, gold: 6, lava: 7, galaxy: 8, ghost: 9 }, SKIN_SH = `{float L0=dot(diffuseColor.rgb,vec3(.3,.59,.11)),k0=clamp(.45+1.4*L0,.45,1.1);vec3 P=vO;vec3 c0=diffuseColor.rgb;
if(sk>.5){if(sk<1.5){float b=sin(P.y*4.6+P.z*.9+sin(P.x*2.)*.6);c0=mix(vec3(.13,.17,.24),vec3(.55,.64,.74),step(-.1,b));c0=mix(c0,vec3(.95),step(.72,b));c0=mix(c0,vec3(.05,.07,.1),step(b,-.82));}
else if(sk<2.5){float n=sin(P.z*4.4+(ns(P*1.7)-.5)*5.+abs(P.x)*1.2);c0=mix(vec3(.72,.2,.03),vec3(.9,.36,.07),step(.5,ns(P*3.)));c0=mix(c0,vec3(.018,.014,.016),step(.42,n));}
else if(sk<3.5){float n=ns(floor(P*vec3(3.,2.4,3.)+P.yzx*.8)*1.7),e=ns(P*2.6);c0=mix(vec3(.16,.44,.66),vec3(.55,.82,.95),n);c0=mix(c0,vec3(.93,.98,1.),step(.66,e));skG=vec3(.02,.07,.1)*n;}
else if(sk<4.5){float n=ns(P*1.7+vec3(0.,uTime*.35,0.))*.65+ns(P*4.+vec3(0.,uTime*.7,0.))*.35;c0=mix(vec3(.03,.06,.035),vec3(.06,.13,.05),step(.36,n));float g=step(.54,n);c0=mix(c0,vec3(.16,.5,.04),g);skG=g*vec3(.1,.34,.02)+step(.66,n)*vec3(.3,.55,.1);}
else if(sk<5.5){vec3 q=P*2.1+.13,f=abs(fract(q)-.5),i=floor(q);float w=step(.42,max(f.z,f.y))*step(.38,h3(i*vec3(0.,1.,1.)+floor(P.x*1.2)));c0=vec3(.02,.035,.07);float t=fract(P.z*.22+P.y*.13-uTime*.45);skG=w*mix(vec3(.01,.16,.2),vec3(.2,1.1,1.2),smoothstep(.82,1.,t));}
else if(sk<6.5){float b=sin(P.y*3.4+P.z*.7);c0=mix(vec3(.62,.3,.03),vec3(1.,.62,.09),step(-.25,b));c0=mix(c0,vec3(1.,.86,.42),step(.74,b));float sw=fract(P.z*.09+P.y*.05-uTime*.22);skG=vec3(.8,.62,.25)*step(.93,sw);skG+=vec3(1.)*step(.985,h3(floor(P*5.)+floor(uTime*3.)*.1));k0=max(k0,.7);}
else if(sk<7.5){float n=ns(P*1.9)*.7+ns(P*4.3)*.3,r=abs(n-.5),p=.8+.2*sin(uTime*2.6+P.z);c0=mix(vec3(.05,.036,.04),vec3(.11,.075,.075),step(.5,ns(P*3.1+4.)));float g=1.-step(.055,r),h=1.-step(.024,r);skG=g*vec3(.85,.13,.01)*p+h*vec3(1.,.6,.1)*p;c0*=1.-g;}
else if(sk<8.5){float n=ns(P*.9+3.)*.6+ns(P*2.2)*.4;c0=mix(vec3(.025,.02,.1),vec3(.17,.05,.34),smoothstep(.35,.6,n));c0=mix(c0,vec3(.5,.13,.5),smoothstep(.58,.75,n));float s=h3(floor(P*6.5));skG=vec3(.9,.95,1.1)*step(.962,s)*(.45+.55*sin(uTime*2.+s*400.))+c0*.35;k0=max(k0,.8);}
else{c0=vec3(.035,.1,.13);skR=1.;k0=1.;}
diffuseColor.rgb=c0*k0;}}`;
function patch(m, wear = 0, leaf = 0, decal = null, sk = null) {
  m.onBeforeCompile = s => {
    s.uniforms.uT = uT; s.uniforms.uTime = uTime; if (decal) Object.assign(s.uniforms, decal); if (sk) s.uniforms.sk = sk; s.uniforms.wear = { value: wear }; s.uniforms.leaf = { value: leaf };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + PIECE)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nif(aW.y>0.)objectNormal=turn(objectNormal,aX,open()*aW.z);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;if(aW.y>0.){float q=open();transformed=aC+turn(position-aC,aX,q*aW.z)+aD*q;}' + (leaf ? '\n#ifdef USE_INSTANCING\nfloat sw=max(0.,position.y-1.)*.022;transformed.x+=sin(uTime*1.7+instanceMatrix[3].x*.3+position.y*.5)*sw;transformed.z+=cos(uTime*1.3+instanceMatrix[3].z*.3)*sw;\n#endif' : ''));
    if (wear || leaf) s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vO;uniform float wear,leaf;
float h3(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
if(wear>0.){float g=ns(vO*vec3(2.3,1.1,2.3)),t=ns(vO*vec3(9.,1.6,9.)+7.);diffuseColor.rgb*=1.-wear*(.42*smoothstep(.5,.8,g)+.22*step(.68,t));
float ch=ns(vO*7.+3.)*.6+ns(vO*2.)*.4;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.42,.43),wear*.75*step(.74,ch));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.075,.045),wear*.6*step(.765,ns(vO*3.7+19.)));}
if(leaf>0.){float a=ns(vO*2.6),b=h3(floor(vO*5.));diffuseColor.rgb*=.78+.3*step(.5,a)+.16*step(.72,b);}`)
      .replace('#include <opaque_fragment>', `if(wear>0.){float sp=pow(max(dot(normal,normalize(vec3(-.4,.72,.56))),0.),14.);outgoingLight+=wear*(step(.55,sp)*.1+step(.85,sp)*.12);}
#include <opaque_fragment>`);
    // livery: aS is where a panel sits on the car (w=1), so a stripe runs true across the folded shell
    if (decal) { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aS;varying vec4 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=aS;');
      s.fragmentShader = s.fragmentShader.replace('varying vec3 vO;', 'varying vec4 vS;uniform float dk;uniform vec3 dc;varying vec3 vO;').replace('#include <color_fragment>', `#include <color_fragment>
{vec3 p=vS.w>.5?vS.xyz:vO;bool car=vS.w>.5;float a=abs(p.x),d=0.;
if(dk>.5&&dk<1.5){if(car&&p.y>.9&&a>.2&&a<.62)d=1.;}
else if(dk<2.5&&dk>1.5){float q=p.z*.9+p.y;if(car&&a>1.3&&p.y<1.9&&(abs(q-1.7)<.34||abs(q-.6)<.17||abs(q)<.09))d=1.;}
else if(dk<3.5&&dk>2.5){if((car&&(p.y<1.0||p.z>3.6||p.z<-3.7))||(!car&&p.y<-1.2)){d=fract((p.x+p.y+p.z)*1.1)<.5?1.:.0;if(d<.5)diffuseColor.rgb=vec3(.02);}}
else if(dk<4.5&&dk>3.5){vec3 g=floor(p*1.25+vec3(p.z,p.x,p.y)*.7);if(fract(sin(dot(g,vec3(12.99,78.23,37.72)))*4375.85)>.56)d=1.;}
else if(dk<5.5&&dk>4.5){vec2 q=vec2(p.z-.2,p.y-1.2);float r=length(q);if(car&&a>1.3){if(r<.52)d=1.;if((abs(q.y-.24)<.07&&abs(q.x)<.22)||(abs(q.x*(p.x>0.?-1.:1.)-.02-q.y*.35)<.075&&abs(q.y)<.3)){d=0.;diffuseColor.rgb=vec3(.02);}}}
else if(dk>5.5){if(car&&p.y>1.2&&p.z>.8){float w=.09*(1.-pow(abs(p.z-2.6)/1.8,2.));for(int i=0;i<3;i++)if(abs(p.x-.62+float(i)*.42-(p.z-2.6)*.28)<w)d=1.;}}
if(d>.5)diffuseColor.rgb=dc;}`); }
    if (sk) s.fragmentShader = s.fragmentShader.replace('uniform float wear,leaf;', 'uniform float wear,leaf,sk,uTime;').replace('#include <color_fragment>', '#include <color_fragment>\nvec3 skG=vec3(0.);float skR=0.;' + SKIN_SH).replace('#include <opaque_fragment>', `if(sk>.5){outgoingLight+=skG;if(skR>.5){float f=pow(1.-abs(normal.z),1.6);outgoingLight+=vec3(.1,.75,.9)*step(.22,f)*.55+vec3(.5,1.,1.1)*step(.55,f)*(.75+.25*sin(uTime*3.));}}\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => !!decal + (sk ? 's' : '') + m.type + (wear > 0) + (leaf > 0); return m;
}
const toon = (c, wear, leaf) => patch(new THREE.MeshToonMaterial({ color: c, gradientMap: grad, side: THREE.DoubleSide }), wear, leaf);
const glow = c => patch(new THREE.MeshBasicMaterial({ color: c }));
const depthMat = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }));
const normalMat = patch(new THREE.MeshNormalMaterial({ side: THREE.DoubleSide }));
const DECALS = { none:0, stripes:1, slash:2, hazard:3, camo:4, seven:5, claws:6 };
// the three painted materials. Every body part of a player robot has its own set
const skin = decal => ({ A: patch(new THREE.MeshToonMaterial({ color: '#a2a4a8', gradientMap: grad, side: THREE.DoubleSide }), .4, 0, decal, decal.sk), B: patch(new THREE.MeshToonMaterial({ color: '#7f8186', gradientMap: grad, side: THREE.DoubleSide }), .4, 0, null, decal.sk), C: patch(new THREE.MeshToonMaterial({ color: '#55575b', gradientMap: grad, side: THREE.DoubleSide }), .4, 0, null, decal.sk) });
function makeMats() {
  const decal = { dk: { value: 0 }, dc: { value: new THREE.Color('#fff') }, sk: { value: 0 } };
  return { decal, ...skin(decal), D: toon('#1f2024', .3), M: toon('#404247', .5),
    S: toon('#7d7f84', .5), G: toon('#27313a', .2), R: toon('#1f1f22', .4), E: glow('#dfeaf0'), X: glow('#dfeaf0'), L: glow('#e9e2c8'), T: glow('#a3252a'),
    F: glow('#ffc24a'), K: toon('#8a6a38', .5) };
}
class Kit {
  constructor() { this.b = {}; }
  add(g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const n = g.index ? g.toNonIndexed() : g.clone();
    n.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
    (this.b[m] ||= []).push(n); return this;
  }
  // chamfered box
  bx(w, h, d, m, x, y, z, rx, ry, rz, c) {
    c = c ?? Math.min(w, h, d) * .16; const a = w / 2 - c, b = h / 2 - c, s = new THREE.Shape();
    s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * c, bevelSize: c, bevelThickness: c, bevelSegments: 1 });
    g.translate(0, 0, -(d / 2 - c)); return this.add(g, m, x, y, z, rx, ry, rz);
  }
  // cylinder; axis x, y or z
  cy(r, r2, h, m, x, y, z, ax = 'y', n = 14) {
    return this.add(new THREE.CylinderGeometry(r, r2, h, n), m, x, y, z, ax === 'z' ? H : 0, 0, ax === 'x' ? H : 0);
  }
  ring(r, t, m, x, y, z, ax = 'z', arc = PI * 2, rot = 0, n = 18) {
    const g = new THREE.TorusGeometry(r, t, 6, n, arc); g.rotateZ(rot);
    if (ax === 'x') g.rotateY(H); if (ax === 'y') g.rotateX(H); return this.add(g, m, x, y, z);
  }
  // side profile given as [z,y] points, extruded across x
  pr(pts, w, m, x = 0, y = 0, z = 0, c = .06, rx, ry, rz) {
    const s = new THREE.Shape(pts.map(p => new THREE.Vector2(-p[0], p[1])));
    const g = new THREE.ExtrudeGeometry(s, { depth: w - 2 * c, bevelSize: c, bevelOffset: -c, bevelThickness: c, bevelSegments: 1 });
    g.translate(0, 0, -(w / 2 - c)); g.rotateY(H); return this.add(g, m, x, y, z, rx, ry, rz);
  }
  // front outline given as [x,y] points, extruded through z
  fr(pts, d, m, x = 0, y = 0, z = 0, c = .04, rx, ry, rz) {
    const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
    const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * c, bevelSize: c, bevelOffset: -c, bevelThickness: c, bevelSegments: 1 });
    g.translate(0, 0, -(d / 2 - c)); return this.add(g, m, x, y, z, rx, ry, rz);
  }
  rod(a, b, r, m, n = 8) {
    const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p);
    const g = new THREE.CylinderGeometry(r, r, d.length(), n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
    p.add(q).multiplyScalar(.5); return this.add(g, m, p.x, p.y, p.z);
  }
  piston(a, b, r = .1) {
    const mid = a.map((v, i) => v + (b[i] - v) * .55);
    return this.rod(a, mid, r, 'D').rod(mid, b, r * .55, 'S');
  }
  hose(pts, r = .06, m = 'D') {
    return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 12, r, 6), m);
  }
  bolts(list, m = 'S', ax = 'z', r = .055) { list.forEach(p => this.cy(r, r, .07, m, ...p, ax, 6)); return this; }
  // stacked louvre slats facing z
  vent(w, h, n, x, y, z, m = 'D', slat = 'M', d = .08) {
    this.bx(w, h, d, m, x, y, z);
    for (let i = 0; i < n; i++) this.bx(w * .84, h / n * .45, d, slat, x, y - h / 2 + (i + .5) * h / n, z + Math.sign(z || 1) * d * .6, .3);
    return this;
  }
  // sculpted armour shell facing +z. prof: [y, width, forward] rows from top to bottom; bow is the side-to-side curve
  sh(prof, bow, m, x = 0, y = 0, z = 0, rx, ry, rz, th = .09) {
    const P = [], I = [], nu = 8, sub = 4, rows = (prof.length - 1) * sub, cv = new THREE.CatmullRomCurve3(prof.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .35);
    for (const b of [0, 1]) for (let j = 0; j <= rows; j++) { const q = cv.getPoint(j / rows); for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1; P.push(u * q.y / 2 * (1 - b * .04), q.x, q.z - bow * u * u - b * th); } }
    const n = nu + 1, o = n * (rows + 1), f = (a, b, c, d) => I.push(a, b, c, a, c, d);
    for (let j = 0; j < rows; j++) for (let i = 0; i < nu; i++) { const a = j * n + i; f(a, a + n, a + n + 1, a + 1); f(o + a, o + a + 1, o + a + n + 1, o + a + n); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    const E = [], e = (a, b) => E.push(a, b, b + o, a, b + o, a + o); for (let i = 0; i < nu; i++) { e(i, i + 1); e(rows * n + i + 1, rows * n + i); } for (let j = 0; j < rows; j++) { e(j * n + n, j * n); e(j * n + nu, j * n + n + nu); }
    const rim = new THREE.BufferGeometry(); rim.setAttribute('position', new THREE.Float32BufferAttribute(E.flatMap(i => P.slice(i * 3, i * 3 + 3)), 3)); rim.computeVertexNormals();
    this.add(g, m, x, y, z, rx, ry, rz); return this.add(rim, m, x, y, z, rx, ry, rz);
  }
  shift(x, y, z) { for (const m in this.b) this.b[m].forEach(g => g.translate(x, y, z)); return this; }
  // win = [start, end] of the joint's motion; pieces open and lock at staggered times inside it
  build(mats, win, off) {
    const g = new THREE.Group(), all = [], big = [], mid = new THREE.Vector3(), d = new THREE.Vector3();
    for (const k in this.b) for (const q of this.b[k]) { q.computeBoundingBox(); const c = q.boundingBox.getCenter(new THREE.Vector3()), s = q.boundingBox.getSize(new THREE.Vector3());
      const p = { q, c, vol: s.x * s.y * s.z, max: Math.max(s.x, s.y, s.z), min: Math.min(s.x, s.y, s.z) }; all.push(p); mid.add(c); if (p.max > .42) big.push(p); }
    mid.divideScalar(all.length || 1);
    big.forEach((p, i) => { const f = n => { const x = Math.sin((i + 1) * n + big.length) * 9973; return x - Math.floor(x); };
      d.copy(p.c).sub(mid); const a = ['x','y','z'].sort((u, v) => Math.abs(d[v]) - Math.abs(d[u])); 
      const out = new THREE.Vector3(); out[a[0]] = Math.sign(d[a[0]]) || 1; out[a[1]] = (f(3.1) - .5) * .7;
      const amt = p.vol > 1.6 ? .04 : .16 + f(7.7) * .34; p.D = out.multiplyScalar(amt);
      p.X = new THREE.Vector3(); p.X[a[1 + (f(5.3) > .5 ? 1 : 0)]] = 1; const L = win ? win[1] - win[0] : 0;
      p.W = win ? [win[0] + L * f(1.7) * .5, L * (.38 + f(2.9) * .14), p.vol > 1.6 ? 0 : (f(9.1) - .5) * (p.max > 1.6 ? .7 : 2.2)] : [0, 0, 0]; });
    // rivets, lamps and pins ride on their nearest panel
    all.forEach(p => { if (!p.W) { let n = null, e = 1e9; for (const b of big) { const x = b.c.distanceTo(p.c) - b.max * .3; if (x < e) { e = x; n = b; } } p.own = n; } p.q.piece = p; });
    for (const k in this.b) {
      const l = this.b[k], n = l.reduce((a, q) => a + q.attributes.position.count, 0), A = {}; let o = 0;
      for (const x of ['position','normal','aC','aD','aX','aW']) A[x] = new Float32Array(n * 3);
      for (const q of l) { const m = q.attributes.position.count, p = q.piece.own || q.piece; A.position.set(q.attributes.position.array, o * 3); A.normal.set(q.attributes.normal.array, o * 3);
        if (p.W) for (let i = o; i < o + m; i++) { p.c.toArray(A.aC, i * 3); p.D.toArray(A.aD, i * 3); p.X.toArray(A.aX, i * 3); A.aW.set(p.W, i * 3); } o += m; }
      if (k === 'A') { const S = new Float32Array(n * 4); if (off) for (let i = 0; i < n; i++) S.set([A.position[i*3] + off[0], A.position[i*3+1] + off[1], A.position[i*3+2] + off[2], 1], i * 4); A.aS = S; }
      const geo = new THREE.BufferGeometry(); for (const x in A) geo.setAttribute(x, new THREE.BufferAttribute(A[x], x === 'aS' ? 4 : 3));
      const me = new THREE.Mesh(geo, mats[k]); me.customDepthMaterial = depthMat; me.frustumCulled = false; me.castShadow = 'ADMRPB'.includes(k); me.receiveShadow = true; g.add(me);
    }
    g.userData.pieces = big.length; return g;
  }
}

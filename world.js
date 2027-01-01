// Endless ground and scenery. The ground is one plane whose pattern is worked out from world position;
// scenery is placed by a fixed hash, so a street is always the same when you come back to it.
const PX = 72, PZ = 96; // street grid spacing
const rnd = (a, b = 0, c = 0) => { const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return x - Math.floor(x); };
const wrap = (v, p) => ((v + p / 2) % p + p) % p - p / 2;
// merge a Kit into one vertex-coloured geometry for instancing
function bake(kit, pal) {
  const l = []; for (const m in kit.b) for (const g of kit.b[m]) l.push([g, new THREE.Color(pal[m] || '#888'), m === 'N' ? 5 : 'EL'.includes(m) ? 2.6 : 1]);
  const n = l.reduce((a, q) => a + q[0].attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
  for (const [g, c, k] of l) { P.set(g.attributes.position.array, o); N.set(g.attributes.normal.array, o); for (let i = 0; i < g.attributes.position.count; i++) C.set([c.r * k, c.g * k, c.b * k], o + i * 3); o += g.attributes.position.count * 3; g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g;
}
const vmat = (wear = 0, leaf = 0) => { const m = toon('#ffffff', wear, leaf); m.vertexColors = true; return m; };
function pool(geo, mat, cap, shadow = true) { const m = new THREE.InstancedMesh(geo, mat, cap); m.count = 0; m.frustumCulled = false; m.castShadow = shadow; m.receiveShadow = shadow; return m; }

function groundMat() {
  const m = toon('#ffffff'), u = { theme: { value: 0 }, cloud: { value: .3 }, night: { value: 0 }, cells: { value: null }, cdim: { value: new THREE.Vector2(1, 1) }, zone: { value: new THREE.Vector4() }, fld: { value: new THREE.Vector4(9e5, 9e5, 9e5, 9e5) }, line: { value: 1 }, red: { value: 0 } }; m.userData = u;
  const old = m.onBeforeCompile; m.onBeforeCompile = s => { old(s); s.uniforms.theme = u.theme; s.uniforms.cloud = u.cloud; s.uniforms.night = u.night; s.uniforms.uTime = uTime; for (const k of ['cells', 'cdim', 'zone', 'fld', 'line', 'red']) s.uniforms[k] = u[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW;uniform float theme,cloud,night,uTime,line,red;uniform sampler2D cells;uniform vec2 cdim;uniform vec4 zone,fld;
vec3 C(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
vec3 town(vec2 p){
 vec2 q=vec2(mod(p.x+36.,72.)-36.,mod(p.y+48.,96.)-48.),a=abs(q);
 vec3 c=mix(C(126.,166.,76.),C(139.,178.,86.),step(.55,n2(p*.09)));if(h2(floor(p*2.))>.985)c=C(100.,140.,66.);
 float e=min(a.x,a.y),l=a.x<a.y?q.y:q.x;bool road=e<7.5;
 vec2 k=a-12.;if(!road&&k.x<0.&&k.y<0.&&length(k)>4.5)road=true;
 bool cross_=max(a.x,a.y)<13.5&&e<7.5||(road&&e>=7.5);
 float lot=min(min(abs(q.y-31.),abs(q.y+17.)),abs(abs(q.y-55.+(q.y<0.?96.:0.))));
 if(a.x>7.5&&a.x<19.&&lot<2.1&&a.y>13.)c=C(196.,182.,156.);
 if(!road){if(e>10.&&e<13.)c=fract(l*.33)<.03?C(188.,174.,149.):C(217.,205.,180.);if(e<8.1)c=C(88.,84.,95.);}
 else{c=mix(C(103.,98.,110.),C(97.,92.,105.),step(.62,n2(p*.35)));if(!cross_){if(e>.16&&e<.36)c=C(216.,165.,68.);if(e>6.75&&e<6.98)c=C(233.,226.,208.);float m=max(a.x,a.y);if(m>13.6&&m<14.3&&e<6.5&&(a.x<a.y?q.x*q.y:-q.x*q.y)>0.)c=C(233.,226.,208.);}}
 return c;}
${GROUND}
vec4 cell(vec2 i){vec2 c=i+cdim*.5;if(c.x<0.||c.y<0.||c.x>=cdim.x||c.y>=cdim.y)return vec4(0.,1.,1.,1.);return texture2D(cells,(c+.5)/cdim);}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
vec3 city(vec2 p){
 vec2 S=vec2(72.,96.),bi=floor(p/S),li=floor(p/S+.5),q=p-li*S,a=abs(q),o=p-(bi+.5)*S;
 if(cell(vec2(li.x,bi.y)).g<.5)a.x=99.;if(cell(vec2(bi.x,li.y)).b<.5)a.y=99.;
 float ty=floor(cell(bi).r*255.+.5),e=min(a.x,a.y),l=a.x<a.y?q.y:q.x,sp=h2(floor(p*2.));
 vec3 c=mix(C(126.,166.,76.),C(139.,178.,86.),step(.55,n2(p*.09)));if(sp>.985)c=C(100.,140.,66.);
 if(ty==1.){vec2 t=fract(p/4.);float g=h2(floor(p/4.));c=g>.8?C(158.,152.,156.):g<.12?C(138.,132.,140.):C(148.,142.,148.);if(min(t.x,t.y)<.035)c=C(120.,114.,124.);if(n2(p*.2)>.8)c*=.9;}
 else if(ty==2.){c=mix(C(108.,104.,114.),C(102.,98.,109.),step(.6,n2(p*.3)));if(n2(p*.5+9.)>.86)c=C(84.,80.,92.);vec2 t=vec2(mod(o.x+3.2,6.4)-3.2,mod(o.y+9.,18.));if(abs(t.x)<.14&&t.y>3.&&t.y<9.6&&abs(o.x)<23.&&abs(o.y)<30.)c=C(224.,216.,200.);}
 else if(ty==3.||ty==9.){c=mix(C(116.,160.,78.),C(130.,174.,88.),step(.5,n2(p*.06)));if(sp>.982)c=C(238.,214.,120.);else if(sp>.968)c=C(96.,140.,68.);float w=min(abs(p.x-li.x*72.-36.*sign(q.x)+sin(p.y*.09)*7.),abs(o.y+sin(p.x*.08)*8.));if(w<2.1)c=mix(C(206.,186.,144.),C(196.,174.,132.),step(.6,n2(p*.6)));
  if(ty==9.){float d=length(o/vec2(23.,31.))+(n2(p*.12)-.5)*.3;if(d<1.05)c=C(208.,188.,140.);if(d<.97){c=mix(C(74.,146.,176.),C(58.,124.,160.),smoothstep(.5,.96,1.-d));float r=n2(p*vec2(.35,.9)+vec2(uTime*.25,uTime*.12));if(r>.74)c=C(150.,206.,220.);}}}
 else if(ty==4.){vec2 f=p-(distance(p,fld.xy)<distance(p,fld.zw)?fld.xy:fld.zw);if(abs(f.x)<90.&&abs(f.y)<110.){vec2 b=vec2(abs(f.x),max(abs(f.y)-34.,0.));float d=length(vec2(max(b.x-6.,0.),b.y));
   if(d<36.&&d>25.){c=C(176.,86.,66.);if(fract((d-25.)/2.2)<.07)c=C(240.,226.,210.);}else if(d<=25.){c=mod(floor((f.y+60.)/8.),2.)<1.?C(108.,156.,70.):C(122.,170.,80.);vec2 g=abs(f);if(g.x<21.4&&g.y<48.4&&(g.x>20.9||g.y>47.9||g.y<.25||abs(length(f)-7.)<.25||(g.x<11.&&g.x>10.6&&g.y>36.)||(g.x<11.&&abs(g.y-36.)<.25)))c=C(238.,240.,226.);}}
   else{if(abs(o.x+12.)<9.&&abs(o.y-13.)<13.){c=C(86.,122.,142.);vec2 g=abs(o-vec2(-12.,13.));if(g.x>8.5||g.y>12.5||g.y<.2||abs(length(o-vec2(-12.,13.))-3.)<.2)c=C(232.,232.,226.);}if(abs(o.y-6.)<2.)c=C(204.,192.,168.);}}
 else if(ty==5.){float d=n2(p*.05);c=mix(C(168.,132.,92.),C(154.,118.,82.),step(.5,d));float r=abs(sin(o.x*.22+n2(p*.06)*5.));if(r<.06||abs(r-.3)<.05)c=C(126.,94.,66.);if(sp>.975)c=C(190.,158.,118.);if(n2(p*.13+30.)>.78)c=C(118.,92.,72.);}
 else if(ty==6.){c=mix(C(142.,132.,128.),C(128.,118.,116.),step(.5,h2(floor(p*1.4))));if(abs(o.x)>20.)c=mix(C(126.,160.,76.),C(150.,140.,110.),step(.6,n2(p*.2)));}
 else if(ty==7.){vec2 t=fract(p/3.);float r=length(o);c=mod(floor(p.x/3.)+floor(p.y/3.),2.)<1.?C(186.,170.,150.):C(172.,156.,140.);if(min(t.x,t.y)<.04)c=C(140.,126.,116.);if(abs(r-17.)<1.||abs(r-9.)<.5)c=C(150.,92.,74.);}
 else if(ty==10.){c=mix(C(96.,136.,64.),C(110.,150.,72.),step(.5,n2(p*.1)));if(sp>.95)c=C(150.,122.,66.);else if(sp<.05)c=C(80.,116.,58.);}
 bool road=e<7.5;vec2 k=a-12.;if(!road&&k.x<0.&&k.y<0.&&length(k)>4.5)road=true;bool cr=max(a.x,a.y)<13.5&&e<7.5||(road&&e>=7.5);
 float lot=min(min(abs(q.y-31.),abs(q.y+17.)),abs(abs(q.y-55.+(q.y<0.?96.:0.))));if(ty==0.&&a.x>7.5&&a.x<19.&&lot<2.1&&a.y>13.)c=C(196.,182.,156.);
 if(!road){if(e<13.&&(e>10.||ty!=0.))c=fract(l*.33)<.03?C(188.,174.,149.):C(217.,205.,180.);if(e<8.1)c=C(88.,84.,95.);}
 else{c=mix(C(103.,98.,110.),C(97.,92.,105.),step(.62,n2(p*.35)));if(n2(p*.8+50.)>.88)c=C(88.,83.,96.);if(abs(n2(p*.16+7.)-.5)<.008)c=C(76.,72.,84.);
  if(!cr){if(e>.16&&e<.36)c=C(216.,165.,68.);if(e>6.75&&e<6.98)c=C(233.,226.,208.);float m=max(a.x,a.y);if(m<40.){if(m>17.2&&m<17.9&&e<6.5&&(a.x<a.y?q.x*q.y:-q.x*q.y)>0.)c=C(233.,226.,208.);if(m>13.6&&m<16.4&&e<6.6&&fract(e*.45+.2)<.55)c=C(226.,220.,204.);}}}
 return c;}
vec3 home(vec2 p){
 vec2 q=vec2(mod(p.x+36.,72.)-36.,mod(p.y+48.,96.)-48.),a=abs(q);float e=min(a.x,a.y),l=a.x<a.y?q.y:q.x;vec3 c;
 if(e<9.){c=mix(C(70.,58.,92.),C(60.,50.,82.),step(.5,n2(p*.16)));if(e>7.6&&e<8.)c=C(90.,240.,210.)*1.9;if(e<.2&&fract(l*.08)<.6)c=C(255.,190.,90.)*1.7;}
 else{vec2 g=p*.2;g.x+=mod(floor(g.y),2.)*.5;vec2 t=fract(g);c=h2(floor(g))>.6?C(128.,96.,120.):C(114.,86.,112.);if(min(t.x,t.y)<.05)c=C(78.,60.,88.);}
 return c;}`).replace('#include <color_fragment>', `#include <color_fragment>
diffuseColor.rgb=theme<.5?town(vW.xz):theme<1.5?waste(vW.xz):theme<3.5?home(vW.xz):theme<4.5?city(vW.xz):theme<5.5?jungle(vW.xz):theme<6.5?snow(vW.xz):theme<7.5?lava(vW.xz):cave(vW.xz);
float cl=n2(vW.xz*.018+uTime*.05)*.65+n2(vW.xz*.05+uTime*.08)*.35;diffuseColor.rgb*=1.-cloud*step(.54,cl);
if(theme>3.5&&theme<4.5&&line>0.){vec2 zc=(zone.xy+zone.zw)*.5,zd=abs(vW.xz-zc)-(zone.zw-zone.xy)*.5;float d=max(zd.x,zd.y);if(d>0.){diffuseColor.rgb*=vec3(.62,.46,.46);if(fract((vW.x+vW.z)*.09)<.16)diffuseColor.rgb*=.7;}
if(abs(d)<.45)diffuseColor.rgb=vec3(3.4,1.05,.25);else if(abs(d)<1.5&&fract((vW.x+vW.z)*.12-uTime*.5)<.5)diffuseColor.rgb=vec3(1.5,.32,.08);}`); };
  m.customProgramCacheKey = () => 'ground'; return m;
}
class World {
  constructor(scene) {
    this.scene = scene; this.theme = 0; this.map = null; this.reach = 96; this.veil = new Set(); this.hurt = new Map(); this.gone = new Set(); this.items = []; this.cx = this.cz = 1e9;
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(420, 420).rotateX(-H), groundMat()); this.ground.receiveShadow = true; scene.add(this.ground);
    const wood = vmat(0, 1), hard = vmat(.15), P = this.p = {}, add = (n, g, m, cap, r, solid) => { const k = pool(g, m, Math.ceil(cap * 4)); k.userData = { r, solid, box: null, h: 5, hp: 0, big: solid, cols: ['#a59f98', '#5a5660', '#ece6d8'] }; P[n] = k; scene.add(k); };
    const T = { T:'#8d6242', A:'#4c8747', B:'#7fae55', C:'#3d7340' };
    const blob = (k, m, x, y, z, r) => { const g = new THREE.IcosahedronGeometry(r, 1); g.scale(1, .82, 1); k.add(g, m, x, y, z, x, y, z); };
    let k = new Kit().cy(.32,.55,4,'T',0,2,0,'y',7).rod([0,3.2,0],[1.5,5.2,.2],.2,'T').rod([0,3,0],[-1.6,5,-.2],.2,'T');
    [[0,7.2,0,2.6,'A'],[2,6.3,.5,1.9,'B'],[-2.1,6.2,-.2,2,'A'],[.4,6.1,1.9,1.8,'A'],[-.3,6.3,-1.9,1.9,'C'],[1,8.2,-.5,1.6,'B'],[-1,7.9,.8,1.6,'B']].forEach(b => blob(k, b[4], b[0], b[1], b[2], b[3])); add('tree', bake(k, T), wood, 90, .8);
    k = new Kit(); for (let i=0;i<9;i++) k.cy(.24-i*.008,.3-i*.008,1.05,'T',Math.pow(i/8,2)*1.2,.5+i,0,'y',7);
    for (let f=0;f<8;f++) { let x=0,y=0; for (let i=0;i<5;i++) { const t=.45-i*.32, a=f/8*PI*2, g=new THREE.BoxGeometry(1.1,.1,1-i*.16); g.rotateZ(t); g.translate(x+Math.cos(t)*.5,y+Math.sin(t)*.5,0); g.rotateY(a); k.add(g,i%2?'A':'B',1.2,9.3,0); x+=Math.cos(t)*.95; y+=Math.sin(t)*.95; } } add('palm', bake(k, { T:'#94694a', A:'#418a41', B:'#5aa650' }), wood, 70, .6);
    k = new Kit(); [[0,.45,0,.8,'A'],[.8,.35,.2,.6,'B'],[-.7,.3,.3,.55,'B']].forEach(b => blob(k, b[4], b[0], b[1], b[2], b[3])); add('bush', bake(k, T), wood, 130, .9);
    const house = (n, wall, trim, roof, l) => { const k = new Kit().bx(l,3.1,8,'W',0,1.75,0,0,0,0,.05).bx(l+.2,.5,8.2,'D',0,.25,0,0,0,0,.05).pr([[-5,0],[0,2.7],[5,0],[5,.25],[0,3.05],[-5,.25]],l+1.2,'R',0,3.2,0,.03).pr([[-4,0],[0,2.4],[4,0]],l-.05,'W',0,3.2,0,.02);
      for (const x of [-l*.32, l*.32]) k.bx(2,1.4,.12,'T',x,2,4.02).bx(1.7,1.1,.12,'G',x,2,4.07).bx(.08,1.1,.12,'T',x,2,4.1).bx(1.6,1.2,.12,'G',x,2,-4.05);
      k.bx(1.2,2.3,.14,'C',0,1.45,4.05).bx(3.4,.18,2.2,'R',0,3.1,5,.08).bx(3.4,.3,2.2,'D',0,.2,5).bx(.16,2.8,.16,'T',-1.55,1.6,5.9).bx(.16,2.8,.16,'T',1.55,1.6,5.9).bx(1,2.8,1,'K',l*.3,5.3,-1.6).bx(1.2,.25,1.2,'T',l*.3,6.7,-1.6).cy(.3,.3,.7,'D',-l*.3,5.4,-2,'y',8);
      for (let i=0;i<5;i++) k.bx(l+.06,.06,8.06,'T',0,.9+i*.5,0,0,0,0,.01); for (let i=1;i<5;i++) for (const s of [-1,1]) k.bx(l+1.24,.05,.1,'D',0,3.4+(5-i*1.05)*.0+i*.56,s*(5-i*1.02),0,0,0,.01);
      add(n, bake(k, { W:wall, D:'#5d5560', R:roof, T:trim, G:'#28414f', C:'#a34b3c', K:'#9a5a48' }), hard, 24, 5.6, true); };
    house('house0','#c9d3d8','#f0ebdf','#6d6a74',11); house('house1','#dcc9a0','#f3ead2','#8f5a43',12); house('house2','#a9bca0','#eee8d6','#56687a',10);
    k = new Kit(); for (let i=0;i<8;i++) k.bx(.86,1.9+i%3*.06,.12,'T',-3.5+i,.95,0); k.bx(8,.14,.1,'D',0,1.45,-.1).bx(8,.14,.1,'D',0,.5,-.1); add('fence', bake(k, { T:'#8d7460', D:'#6d5848' }), hard, 80, 1.6);
    k = new Kit().cy(.12,.18,8.4,'D',0,4.2,0,'y',8).bx(.16,.16,3.4,'D',0,8.4,1.6).bx(.5,.16,1.1,'L',0,8.28,3); add('lamp', bake(k, { D:'#37353f', L:'#e9e2d0' }), hard, 40, .5);
    k = new Kit().cy(.5,.42,1.3,'A',0,.65,0,'y',10).cy(.54,.54,.14,'D',0,1.35,0,'y',10); add('bin', bake(k, { A:'#2c6a70', D:'#2a2932' }), hard, 40, .6);
    k = new Kit().bx(.12,1.1,.12,'T',0,.55,0).bx(.4,.4,.7,'A',0,1.25,0).bx(.06,.3,.1,'C',.23,1.45,.1); add('mail', bake(k, { T:'#6d4b36', A:'#b9bcc4', C:'#c2483c' }), hard, 40, .5);
    for (const [n, c] of [['car0','#7c2f35'],['car1','#b9bcc4'],['car2','#3f6480']]) { const k = new Kit(); k.pr([[-2.4,.45],[2.35,.45],[2.45,.8],[2.2,1.05],[.95,1.15],[-2.3,1.15],[-2.45,.85]],1.85,'P').pr([[-1.9,1.1],[1.05,1.1],[.35,1.68],[-1.4,1.7]],1.6,'G').bx(1.45,.08,1.6,'P',0,1.7,-.5);
      for (const s of [-1,1]) { k.bx(.4,.14,.08,'W',s*.65,.82,2.4).bx(.4,.14,.08,'T',s*.65,.85,-2.42); for (const q of [-1.5,1.5]) k.cy(.4,.4,.28,'R',s*.85,.4,q,'x',12).cy(.22,.22,.3,'W',s*.86,.4,q,'x',8); } add(n, bake(k, { P:c, G:'#22343f', W:'#e9e2d0', T:'#d2483a', R:'#222126' }), hard, 20, 2); }
    // the dry world
    const rock = (n, r, cap, solid) => { const k = new Kit(); for (let i=0;i<5;i++) { const g = new THREE.DodecahedronGeometry(r*(.55+rnd(i,r)*.5),0); g.scale(1,1.1+rnd(i,3)*.9,1); k.add(g,i%2?'A':'B',(rnd(i,1)-.5)*r*1.5,r*.4,(rnd(i,2)-.5)*r*1.5,i,i*2,0); } add(n, bake(k, { A:'#9a6a52', B:'#7d5548' }), hard, cap, r*1.05, solid); };
    rock('rock', 1, 90, false); rock('crag', 3.6, 30, true);
    k = new Kit().cy(.3,.4,4,'A',0,2,0,'y',8).rod([0,1.8,0],[1.1,2.2,0],.24,'A').rod([1.1,2.1,0],[1.1,3.4,0],.22,'A').rod([0,2.4,0],[-1,2.8,0],.22,'A').rod([-1,2.7,0],[-1,3.7,0],.2,'A'); for (let i=0;i<3;i++) k.add(new THREE.IcosahedronGeometry(.34,0),'E',[0,1.1,-1][i],[4.1,3.5,3.8][i],0); add('spire', bake(k, { A:'#5a7d78', E:'#4fae9a' }), wood, 50, .6);
    k = new Kit().pr([[-3,0],[2.6,0],[1.6,1.3],[-1,1.7],[-3.2,1]],2.2,'A',0,0,0,.05,0,0,.22).bx(.2,2.4,.2,'D',.8,1.6,-1,.5).cy(.7,.7,.4,'D',1.3,.5,1.4,'x',10).bx(1.4,.1,1.2,'D',-1.8,.1,2,0,.6); add('wreck', bake(k, { A:'#77584c', D:'#46393a' }), hard, 24, 1.8);
    for (const [n, w] of [['house0', 11], ['house1', 12], ['house2', 10]]) Object.assign(P[n].userData, { box: [w / 2 + .2, 4.4], h: 6.4, hp: 230, big: false, cols: WALLS[n] });
    cityModels(add, P, hard, wood, blob); homeModels(add, P, hard, wood, blob); biomeModels(add, P, hard, wood, blob);
  }
  // a finite map: theme 4 is painted from its blocks, theme 3 is the home world of the opening
  setMap(id) { this.setTheme(0); this.mapId = id; if (!id) return; const alien = id === 'home' || id === 'ruin', m = this.map = alien ? homeMap(id === 'ruin') : buildMap(id), u = this.ground.material.userData; this.theme = u.theme.value = alien ? 3 : 4; u.cloud.value = .2; if (alien) return; const t = new THREE.DataTexture(m.cells, m.W, m.N); t.needsUpdate = true; u.cells.value?.dispose(); u.cells.value = t; u.cdim.value.set(m.W, m.N); u.zone.value.set(m.x0, m.z0, m.x1, m.z1); const f = m.fields; u.fld.value.set(...(f[0] || [9e5, 9e5]), ...(f[1] || [8e5, 9e5])); }
  // a biome: its own ground and a map full of its own things
  setBiome(w) { this.setTheme(0); this.mapId = w.id; this.map = biomeMap(w); this.theme = this.ground.material.userData.theme.value = { desert: 1, jungle: 5, snow: 6, lava: 7, cave: 8 }[w.biome]; this.ground.material.userData.cloud.value = { desert: .1, jungle: .3, snow: .1, lava: .12, cave: 0 }[w.biome]; }
  wet(x, z) { if (this.theme !== 4) return this.under(x, z) === 'water'; const m = this.map; if (!m?.at || m.at(x, z) !== 'w') return false; const X = x - (Math.floor(x / 72) + .5) * 72, Z = z - (Math.floor(z / 96) + .5) * 96; return Math.hypot(X / 22, Z / 30) < .95; }
  // push a round thing of radius q out of building o; returns true when it touched
  bump(e, q, o) { if (!o.box) { const x = e.x - o.x, z = e.z - o.z, R = q + o.rad, l = x * x + z * z; if (l >= R * R) return null; const n = Math.sqrt(l) || 1; e.x = o.x + x / n * R; e.z = o.z + z / n * R; return [x / n, z / n]; }
    const c = Math.cos(o.r), s = Math.sin(o.r), dx = e.x - o.x, dz = e.z - o.z, u = dx * c - dz * s, v = dx * s + dz * c, w = o.box[0] * o.s, d = o.box[1] * o.s; let nu = 0, nv = 0, k; if (Math.abs(u) < w && Math.abs(v) < d) { const a = w - Math.abs(u), b = d - Math.abs(v); a < b ? nu = Math.sign(u) || 1 : nv = Math.sign(v) || 1; k = Math.min(a, b) + q; } else { const x = u - Math.max(-w, Math.min(w, u)), z = v - Math.max(-d, Math.min(d, v)), l = Math.hypot(x, z); if (l >= q) return null; nu = x / l; nv = z / l; k = q - l; } const n = [nu * c + nv * s, -nu * s + nv * c]; e.x += n[0] * k; e.z += n[1] * k; return n; }
  inside(x, z, o, pad = 0) { if (!o.box) return Math.hypot(x - o.x, z - o.z) < o.rad + pad; const c = Math.cos(o.r), s = Math.sin(o.r), dx = x - o.x, dz = z - o.z; return Math.abs(dx * c - dz * s) < o.box[0] * o.s + pad && Math.abs(dx * s + dz * c) < o.box[1] * o.s + pad; }
  setTheme(t) { this.map = null; this.mapId = null; this.veil.clear(); this.hurt.clear(); this.theme = t; this.ground.material.userData.theme.value = t; this.ground.material.userData.cloud.value = [.2, .13, 0, .1, .2][t]; this.gone.clear(); this.down = []; this.cx = this.cz = 1e9; }
  put(k, x, z, r = 0, s = 1) { const id = k + Math.round(x * 4) + ',' + Math.round(z * 4); if (this.gone.has(id) || this.veil.has(id)) return; const u = this.p[k].userData; this.items.push({ k, x, z, r, s, id, rad: u.r * s, solid: u.solid, box: u.box, h: u.h * s, hp: u.hp, big: u.big }); }
  fill(px, pz) {
    this.items = []; const R = this.reach > 100 ? 118 : 78;
    if (this.map) { const B = this.map.bucket, Q = this.reach; for (let i = Math.floor((px - Q) / 72); i <= (px + Q) / 72; i++) for (let j = Math.floor((pz - Q) / 96); j <= (pz + Q) / 96; j++) for (const t of B.get(i + ',' + j) || []) this.put(...t); }
    else if (this.theme === 0) {
      for (let i = Math.floor((px - R) / PX); i <= Math.ceil((px + R) / PX); i++) for (let j = Math.floor((pz - R) / PZ); j <= Math.ceil((pz + R) / PZ); j++) {
        const X = i * PX, Z = j * PZ;
        for (const s of [-1, 1]) {
          [24, 48, 72].forEach((z, n) => { const h = rnd(i * 2 + s, j, n), f = s > 0 ? -H : H;
            if (h > .16) { this.put('house' + Math.floor(h * 97 % 3), X + s * 24.5, Z + z - 2, f); this.put('mail', X + s * 9.3, Z + z + 10, f); this.put('bin', X + s * 14.4, Z + z + 4.6); if (h > .6) this.put('car' + Math.floor(h * 31 % 3), X + s * 15.5, Z + z + 7, s > 0 ? H : -H); }
            else { this.put('tree', X + s * 22, Z + z - 4, h * 40, 1.1); this.put('tree', X + s * 28, Z + z + 5, h * 90, .95); this.put('bush', X + s * 18, Z + z + 3, h * 9, 1.2); }
            for (const x of [18.5, 26.5]) if (h < .75) this.put('fence', X + s * x, Z + z + 13, 0); });
          for (let n = 0; n < 5; n++) { const h = rnd(i, j * 2 + s, n + 9), z = 17 + n * 15.5; h > .55 ? this.put('palm', X + s * 9.2, Z + z, h * 20, .95 + h * .15) : h > .3 ? this.put('tree', X + s * 15.8, Z + z + 2, h * 30, .75) : this.put('lamp', X + s * 8.9, Z + z, s > 0 ? -H : H); if (h > .82) this.put('car' + Math.floor(h * 57 % 3), X + s * 5.4, Z + z + 6, s > 0 ? PI : 0); }
          for (let n = 0; n < 8; n++) { const a = rnd(i * 3 + s, j, n + 30), b = rnd(j * 3 + s, i, n + 50); this.put('bush', X + s * (17 + a * 18), Z + 15 + b * 68, a * 9, .5 + b * .6); if (n < 2) this.put('tree', X + s * (31.5 + a * 4), Z + 16 + b * 66, a * 9, .9 + b * .3); }
          for (let n = 0; n < 2; n++) this.put('palm', X + s * (18 + n * 13), Z + (n ? 9.2 : -9.2), n * 3 + i, 1);
        }
      }
    }
    // keep only what can be on screen, nearest first, so the draw limits never drop something close by
    const far = o => (o.x - px) ** 2 + (o.z - pz) ** 2; this.items = this.items.filter(o => far(o) < this.reach ** 2).sort((a, b) => far(a) - far(b)); this.down = (this.down || []).filter(d => far(d.o) < 120 * 120);
    this.draw();
  }
  draw() { this.solids = this.items.filter(o => o.solid);
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), y = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3(); for (const k in this.p) this.p[k].count = 0;
    for (const o of this.items) { const m = this.p[o.k]; if (m.count >= m.instanceMatrix.count) continue; m.setMatrixAt(m.count++, M.compose(p.set(o.x, 0, o.z), q.setFromAxisAngle(y, o.r), s.setScalar(o.s))); }
    const ax = new THREE.Vector3(), r = new THREE.Quaternion(); for (const d of this.down || []) { const o = d.o, m = this.p[o.k]; if (m.count >= m.instanceMatrix.count) continue; const u = Math.min(1, d.t / .75), a = 1.5 * (u * u + (u === 1 ? Math.sin(Math.min(1, (d.t - .75) * 4) * PI) * -.06 : 0)); m.setMatrixAt(m.count++, M.compose(p.set(o.x, 0, o.z), q.setFromAxisAngle(ax.set(Math.cos(d.a), 0, -Math.sin(d.a)), a).multiply(r.setFromAxisAngle(y, o.r)), s.setScalar(o.s))); }
    for (const k in this.p) this.p[k].instanceMatrix.needsUpdate = true;
  }
  follow(px, pz) { this.ground.position.set(Math.round(px / 8) * 8, 0, Math.round(pz / 8) * 8); if (Math.hypot(px - this.cx, pz - this.cz) > 14) { this.cx = px; this.cz = pz; this.fill(px, pz); } }
  // tall things fall over, away from the hit, and stay on the ground
  smash(o, a = 0) { if (/^(tree|palm|lamp|light|planter2|flag|floods|board|cross)$/.test(o.k) || this.p[o.k].userData.tall) { this.down.push({ o, a, t: 0 }); if (this.down.length > 60) this.down.shift(); } this.gone.add(o.id); this.items.splice(this.items.indexOf(o), 1); this.dirty = true; }
  leave(k, x, z, r, s) { const t = [k, x, z, r, s]; if (this.map) { const b = Math.floor(x / 72) + ',' + Math.floor(z / 96); (this.map.bucket.get(b) || this.map.bucket.set(b, []).get(b)).push(t); } this.put(...t); this.dirty = true; }
  flush(dt = 0) { for (const d of this.down || []) if (d.t < 1.1) { d.t += dt; this.dirty = true; } if (this.dirty) { this.dirty = false; this.draw(); } }
}

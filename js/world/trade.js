// 開港通商圖層：四大口岸與航線、福爾摩沙茶航線、3D 貿易圖表、經濟重心光柱、慶祝煙火
import * as THREE from 'three';
import * as B from './builders.js';
import { Kit } from './kit.js';
import { TY, EXPORTS, BALANCE, PORTS, northShift } from '../data/port.js';

const CX = 156, STEP = 5, X = y => CX+(y-1868)*STEP, BZ = 100, BASE = 15, BH = y => y*.0095, LZ = 92, LF = 64, LY = LF+3, LH = v => LY+v*.0092;
const UP = '#2c8f6b', DOWN = '#c8402f';

export function createTrade(w, line, lab) {
  const U = { year: 1868 }, S = w.terrain.sample, ticks = [], ov = n => w.ov[n] ||= new THREE.Group();
  // --- 四大口岸：航標、航線與輪船 ---
  const lanes = [
    ['#23764d', [[57,-246],[-40,-262],[-190,-190],[-318,20]], '茶 → 廈門 → 美國', 1862, [-150,-214]],
    ['#6a5acd', [[52,-246],[-70,-240],[-170,-120],[-205,60],[-225,255]], '樟腦 → 香港 → 歐美', 1862, [-196,-20]],
    ['#4f6b78', [[124,-242],[150,-262],[196,-274]], '煤 → 供應輪船', 1863, [172,-262]],
    ['#dd7f9c', [[-122,110],[-178,96],[-250,70],[-316,60]], '糖 → 中國大陸', 1865, [-236,76]],
    ['#dd7f9c', [[-108,160],[-130,215],[-20,268],[120,225],[170,60],[186,-130]], '糖 → 日本', 1864, [150,140]]];
  for (const [c, p, t, from, at] of lanes) { const G = line('ports', p, c, { sea:true, lift:1.2, r:.95, from }); lab('ports', t, at[0], at[1], 5, from); ship(G, from % 2 ? B.junk(1.7) : B.steamer(.95), 'ports', .05); }
  // 進口：鴉片與紡織品由外地輸入
  const im = line('ports', [[-225,245],[-180,190],[-112,158]], '#8b6f47', { sea:true, lift:1.2, r:.95, from:1864 }); lab('ports', '進口：鴉片、紡織品', -196, 212, 5, 1864); ship(im, B.steamer(.95), 'ports', .06);
  for (const p of PORTS) { const G = new THREE.Group(), y = Math.max(0, S(p.x, p.z)), k = new Kit(); k.cyl('stone', '#efe9da', 1.1, 1.7, 9, 0, 0, 0, 16); k.cyl('stone', '#b8392b', 1.35, 1.45, 1.6, 0, 3.6, 0, 16); k.cyl('metal', '#14303f', 1.5, 1.5, .3, 0, 9, 0, 16); k.cyl('glow', '#f2c14e', .85, .85, 1.5, 0, 9.3, 0, 14); k.add('metal', '#14303f', new THREE.ConeGeometry(1.4, 1.3, 16), 0, 11.4, 0); G.add(k.build()); const r = ring('#f2c14e', 3.2, 4); r.position.y = .5; G.add(r); ticks.push(t => { const q = (t*.5)%1; r.scale.setScalar(1+q*1.6); r.material.opacity = 1-q; }); G.position.set(p.x, y, p.z); G.userData.from = p.y; ov('ports').add(G); lab('ports', `${p.n}｜${p.y} 開港`, p.x, p.z, 15, p.y); }
  // --- 福爾摩沙茶：安溪茶苗來臺、直航紐約 ---
  const seed = line('formosa', [[-330,10],[-230,-80],[-70,-222],[46,-240]], '#7fb069', { sea:true, lift:1.2, r:1, from:1865 }), ny = line('formosa', [[56,-248],[150,-276],[190,-215],[196,-60],[192,110],[200,255]], '#f2c14e', { sea:true, lift:1.2, r:1.1, from:1869 });
  lab('formosa', '安溪茶苗 → 淡水', -170, -140, 6, 1865); lab('formosa', '福爾摩沙茶 → 美國紐約', 146, 130, 8, 1869); lab('formosa', '大稻埕', 92, -213, 12, 1865); ship(seed, B.junk(2), 'formosa', .07, true); ship(ny, B.junk(2.3, { flag:'#23764d' }), 'formosa', .05, true); ship(ny, B.junk(2.3, { flag:'#23764d' }), 'formosa', .05, true, -.09);

  function ship(G, o, layer, sp, oneWay = false, off = 0) { G.add(o); const cv = G.userData.curve, q = Math.random(); ticks.push(t => { if (w.layer !== layer) return; const u = oneWay ? Math.min(.97, Math.max(.02, ((t*sp+off+10)%1))) : ((t*sp+q)%1)*.95+.02, p = cv.getPointAt(u), d = cv.getTangentAt(u); o.position.set(p.x, -.5, p.z); o.rotation.y = Math.atan2(-d.z, d.x); }); }
  function ring(c, a, b) { return new THREE.Mesh(new THREE.RingGeometry(a, b, 40).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({ color:c, transparent:true, depthWrite:false, side:THREE.DoubleSide })); }

  // --- 3D 圖表：貿易差額立體柱、出口立體折線 ---
  const C = ov('stats'), std = c => new THREE.MeshStandardMaterial({ color:c, roughness:.55 }), slab = (W, H, D, x, y, z, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(W,H,D), std(c)); m.position.set(x,y,z); m.receiveShadow = true; C.add(m); return m; }, mid = (X(1868)+X(1894))/2, W = 27*STEP+6;
  slab(W, .5, 9, mid, BASE, BZ, '#e9ece4'); for (const x of [mid-W/2+1, mid+W/2-1]) slab(1.2, BASE+2, 1.2, x, BASE/2-1, BZ, '#8b9490'); const box = new THREE.BoxGeometry(3.5, 1, 5.5);
  const bars = BALANCE.map(b => { const m = new THREE.Mesh(box, std(b.v > 0 ? UP : DOWN)); m.castShadow = true; m.position.set(X(b.y), BASE, BZ); C.add(m); return { ...b, m }; });
  const txt = (t, W, H, x, y, z, o = {}) => { const m = plate(t, W, H, o); m.position.set(x,y,z); C.add(m); return m; };
  for (const y of [1868,1873,1878,1883,1888,1893]) { txt(String(y), 8, 3.4, X(y), BASE-2.6, BZ+5, y === 1878 ? { bg:'#f2c14e', fg:'#2b2106' } : {}); txt(String(y), 8, 3.4, X(y), LF-2.2, LZ+17.3, y === 1878 ? { bg:'#f2c14e', fg:'#2b2106' } : {}); }
  txt('貿易差額：綠＝出超，紅＝入超', 60, 6, mid-8, 49, BZ-4); txt('出口值：茶、糖、樟腦等', 48, 6, mid-14, LF+45, LZ-12);
  const clip = new THREE.Plane(new THREE.Vector3(-1,0,0), 1e4), floor = slab(W, .5, 34, mid, LF, LZ, '#e9ece4'); for (const x of [mid-W/2+1, mid+W/2-1]) slab(1.2, LF, 1.2, x, LF/2, LZ-15, '#8b9490'); floor.receiveShadow = true; w.renderer.localClippingEnabled = true; const heads = [];
  Object.entries(EXPORTS).forEach(([k, s], i) => { const z = LZ+[-9,0,9][i], pts = []; s.v.forEach((v, j) => { if (v !== null) pts.push(new THREE.Vector3(X(TY[j]), LH(v), z)); });
    const mt = std(s.c), wall = std(s.c); mt.clippingPlanes = wall.clippingPlanes = [clip]; Object.assign(wall, { transparent:true, opacity:.34, side:THREE.DoubleSide, depthWrite:false });
    const P = [], I = []; pts.forEach((p, j) => { P.push(p.x,LY-2.4,z, p.x,p.y,z); if (j) { const a = j*2; I.push(a-2,a,a-1,a-1,a,a+1); const g = new THREE.Mesh(tube(pts[j-1], p), mt); g.castShadow = true; C.add(g); } const b = new THREE.Mesh(ball, mt); b.position.copy(p); C.add(b); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P,3)); g.setIndex(I); g.computeVertexNormals(); C.add(new THREE.Mesh(g, wall));
    const h = txt(s.s || s.n, (s.s || s.n).length*3.8+2.6, 4.8, 0, 0, z, { bg:s.c, fg: k === 'sugar' ? '#2b1019' : '#ffffff' }); heads.push({ h, pts, z }); });
  const at = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i].x) { const a = pts[i-1], b = pts[i], q = (x-a.x)/(b.x-a.x); return a.y+(b.y-a.y)*Math.max(0, q); } return pts.at(-1).y; };

  // --- 經濟重心光柱 ---
  const path = new THREE.CatmullRomCurve3([[-104,128],[-95,62],[-78,-20],[-38,-92],[24,-160],[82,-205]].map(p => new THREE.Vector3(p[0],0,p[1]))), beam = new THREE.Group(), glow = new THREE.ShaderMaterial({ transparent:true, depthWrite:false, side:THREE.DoubleSide, uniforms:{ c:{ value:new THREE.Color('#ffd76a') }, t:{ value:0 } }, vertexShader:'varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader:'varying vec2 u; uniform vec3 c; uniform float t; void main(){ float a=pow(1.-u.y,1.5)*(.7+.3*sin(u.y*40.-t*6.)); gl_FragColor=vec4(c*1.15,a*.85);\n#include <colorspace_fragment>\n}' });
  for (const [a, b] of [[7,9],[3,4]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(a, b, 120, 32, 1, true), glow); m.position.y = 60; beam.add(m); } const r1 = ring('#ffd76a', 9, 11); r1.position.y = 1; beam.add(r1); ov('shift').add(beam);
  line('shift', [[-104,128],[-95,62],[-78,-20],[-38,-92],[24,-160],[78,-204]], '#f2c14e', { lift:4, r:1.3, from:1862 }); lab('shift', '南部：糖', -112, 92, 12); lab('shift', '北部：茶、樟腦', 96, -214, 14); const bl = w.label('<span>經濟重心</span>', new THREE.Vector3(), 'ov gold'); bl.ov = 'shift';

  // --- 煙火 ---
  const N = 420, fp = new Float32Array(N*3), fc = new Float32Array(N*3), fv = [], fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp,3)); fg.setAttribute('color', new THREE.BufferAttribute(fc,3)); const fw = new THREE.Points(fg, new THREE.PointsMaterial({ size:1, map:dot(), vertexColors:true, transparent:true, depthWrite:false })); fw.visible = false; fw.frustumCulled = false; w.scene.add(fw); let ft = 99, last = 0;
  const api = { U, celebrate() { const o = w.controls.target, sc = w.camera.position.distanceTo(o)/40, pal = ['#ffb81f','#1fae6b','#ff5f8a','#7b62e8'].map(c => new THREE.Color(c)); fv.length = 0; for (let i = 0; i < N; i++) { const b = i%6, a = Math.random()*6.283, u = Math.random()*2-1, s = (4+Math.random()*3)*sc, q = Math.sqrt(1-u*u); fv.push({ o:[o.x+((b*2.7)%5-2.2)*5*sc, o.y+(11+b%3*3)*sc, o.z+((b*1.9)%4-2)*3*sc], v:[Math.cos(a)*q*s, u*s, Math.sin(a)*q*s], d:b*.45 }); pal[b%4].toArray(fc, i*3); } fg.attributes.color.needsUpdate = true; fw.material.size = .62*sc; ft = 0; fw.visible = true; },
    tick(t) {
      const dt = Math.min(.05, Math.max(0, t-last)), y = w.year; last = t; ticks.forEach(f => f(t)); glow.uniforms.t.value = t;
      if (w.layer === 'stats') { for (const b of bars) { const g = Math.max(0, Math.min(1, y-b.y+1)), h = Math.max(.02, Math.abs(BH(b.v))*g); b.m.visible = g > 0; b.m.scale.y = h; b.m.position.y = BASE+(b.v > 0 ? .25+h/2 : -.25-h/2); } const x = X(Math.max(1868, Math.min(1894, y))); clip.constant = x+.8; for (const q of heads) q.h.position.set(Math.min(x, X(1894))+2, at(q.pts, x)+4, q.z+.5); }
      if (w.layer === 'shift') { const p = path.getPointAt(northShift(y)); beam.position.set(p.x, Math.max(0, S(p.x,p.z)), p.z); r1.scale.setScalar(1+Math.sin(t*2.4)*.14); bl.pos.set(p.x, 50, p.z); }
      if (ft < 6) { ft += dt; fv.forEach((f, i) => { const q = ft-f.d; for (let a = 0; a < 3; a++) fp[i*3+a] = q < 0 ? -9999 : f.o[a]+f.v[a]*(1-Math.exp(-q*1.5))-(a === 1 ? q*q*.5*fw.material.size : 0); }); fg.attributes.position.needsUpdate = true; fw.material.opacity = Math.max(0, 1-ft/5); if (ft >= 5) { fw.visible = false; ft = 99; } }
    } };
  return api;
}
const dot = () => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(16,16,13,0,7); g.fill(); return new THREE.CanvasTexture(c); };
// 圖表文字牌：依內容調整字級，保持清晰
function plate(t, W, H, { bg = '#14303f', fg = '#ffffff' } = {}) { const s = Math.min(20, 1024/W), c = document.createElement('canvas'); c.width = Math.round(W*s); c.height = Math.round(H*s); const g = c.getContext('2d'); g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, c.width, c.height, c.height*.16); g.fill(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let f = c.height*.72; g.font = `bold ${f}px "Microsoft JhengHei","PingFang TC","Noto Sans TC",sans-serif`; f *= Math.min(1, c.width*.92/g.measureText(t).width); g.font = `bold ${f}px "Microsoft JhengHei","PingFang TC","Noto Sans TC",sans-serif`; g.fillText(t, c.width/2, c.height*.54); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map:x, transparent:true, side:THREE.DoubleSide, toneMapped:false })); }
const ball = new THREE.SphereGeometry(.95, 14, 10);
const tube = (a, b) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(.62,.62,d.length(),10); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), d.normalize())); g.translate((a.x+b.x)/2, (a.y+b.y)/2, (a.z+b.z)/2); return g; };

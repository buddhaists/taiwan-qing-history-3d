// 建模工具：把許多基本幾何體合併成少量網格，並套用程序化貼圖
import * as THREE from 'three';
import { mergeGeometries } from '../../vendor/BufferGeometryUtils.js';

const rnd = (() => { let s = 7; return () => (s = (s*16807)%2147483647)/2147483647; })();
export const R = (a = 1, b = 0) => b + rnd()*(a-b);
function canvas(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
function tex(c, srgb = true) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const speck = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = rnd() > .5 ? `rgba(0,0,0,${a*rnd()})` : `rgba(255,255,255,${a*rnd()})`; g.fillRect(rnd()*w, rnd()*h, 1+rnd()*3, 1+rnd()*3); } };

const DRAW = {
  plaster: [3, (g, w, h) => { g.fillStyle = '#f3f3f3'; g.fillRect(0,0,w,h); speck(g,w,h,900,.09); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(60,50,35,.05)'; g.fillRect(rnd()*w, 0, 4+rnd()*14, h); } }],
  brick: [1.6, (g, w, h) => { g.fillStyle = '#cbbfae'; g.fillRect(0,0,w,h); const bh = h/10, bw = w/4; for (let r = 0; r < 10; r++) for (let c = -1; c < 5; c++) { const v = 205+rnd()*50|0; g.fillStyle = `rgb(${v},${v-8},${v-12})`; g.fillRect(c*bw+(r%2)*bw/2+1.5, r*bh+1.5, bw-3, bh-3); } speck(g,w,h,700,.12); }],
  tile: [1.5, (g, w, h) => { const n = 6, s = w/n; for (let i = 0; i < n; i++) { const q = g.createLinearGradient(i*s,0,(i+1)*s,0); q.addColorStop(0,'#5c5c5c'); q.addColorStop(.18,'#8b8b8b'); q.addColorStop(.5,'#fff'); q.addColorStop(.82,'#8b8b8b'); q.addColorStop(1,'#5c5c5c'); g.fillStyle = q; g.fillRect(i*s,0,s,h); } for (let r = 0; r < 5; r++) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, r*h/5, w, 3); } speck(g,w,h,500,.13); }],
  wood: [1.8, (g, w, h) => { g.fillStyle = '#e2e2e2'; g.fillRect(0,0,w,h); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(40,25,10,${rnd()*.16})`; g.fillRect(rnd()*w, 0, 1+rnd()*2, h); } for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(20,10,0,.45)'; g.fillRect(i*w/6, 0, 2, h); } }],
  thatch: [1.6, (g, w, h) => { g.fillStyle = '#d6d6d6'; g.fillRect(0,0,w,h); for (let i = 0; i < 1500; i++) { const v = 130+rnd()*125|0; g.strokeStyle = `rgba(${v},${v},${v},.6)`; const x = rnd()*w, y = rnd()*h; g.beginPath(); g.moveTo(x,y); g.lineTo(x+rnd()*6-3, y+14+rnd()*16); g.stroke(); } for (let r = 0; r < 3; r++) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, r*h/3, w, 5); } }],
  stone: [2.2, (g, w, h) => { g.fillStyle = '#9d9d9d'; g.fillRect(0,0,w,h); for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) { const v = 200+rnd()*55|0; g.fillStyle = `rgb(${v},${v},${v-4})`; g.beginPath(); g.roundRect(c*w/5+(r%2?6:0)+2, r*h/6+2, w/5-5, h/6-5, 7); g.fill(); } speck(g,w,h,900,.14); }],
  leaf: [2, (g, w, h) => { g.fillStyle = '#c4c4c4'; g.fillRect(0,0,w,h); for (let i = 0; i < 700; i++) { const v = 120+rnd()*135|0; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(rnd()*w, rnd()*h, 3+rnd()*5, 2+rnd()*3, rnd()*6, 0, 7); g.fill(); } }]
};
export const MAT = {}, SIZE = { cloth: 1, metal: 1, glow: 1 };
export function initMaterials() {
  for (const [k, [s, f]] of Object.entries(DRAW)) {
    const t = tex(canvas(256, 256, f)); SIZE[k] = s;
    MAT[k] = new THREE.MeshStandardMaterial({ vertexColors: true, map: t, bumpMap: t, bumpScale: k === 'tile' ? 2.4 : 1, roughness: k === 'tile' ? .78 : .92, side: ['tile','thatch'].includes(k) ? THREE.DoubleSide : THREE.FrontSide });
  }
  MAT.brickS = MAT.brick; SIZE.brickS = .82; // 街景近看用的小尺寸磚縫
  MAT.cloth = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: THREE.DoubleSide });
  MAT.metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .45 });
  MAT.glow = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: '#ff9a3c', emissiveIntensity: .75, roughness: .6 });
  // 流動水面（圳道、水田共用）
  const wt = tex(canvas(128, 256, (g, w, h) => { g.fillStyle = '#5f9aa0'; g.fillRect(0,0,w,h); for (let i = 0; i < 130; i++) { g.strokeStyle = `rgba(${rnd()>.5?'225,245,245':'30,80,95'},${.12+rnd()*.3})`; g.lineWidth = 1+rnd()*2.5; const x = rnd()*w, y = rnd()*h, l = 15+rnd()*45; for (const o of [0,-h]) { g.beginPath(); g.moveTo(x,y+o); g.quadraticCurveTo(x+rnd()*10-5, y+l/2+o, x, y+l+o); g.stroke(); } } }));
  MAT.flow = new THREE.MeshStandardMaterial({ map: wt, roughness: .16, metalness: .1, transparent: true, opacity: .93 });
  MAT.paddy = new THREE.MeshStandardMaterial({ color: '#7fa39a', roughness: .12, metalness: .15, transparent: true, opacity: .85 });
}

export class Kit {
  constructor() { this.b = {}; this.m = [new THREE.Matrix4()]; }
  at(x, y, z, ry, fn, s = 1) {
    const q = new THREE.Matrix4().compose(new THREE.Vector3(x,y,z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s,s,s));
    this.m.push(this.m.at(-1).clone().multiply(q)); fn(this); this.m.pop(); return this;
  }
  add(kind, color, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, keepUV = false) {
    if (g.index) g = g.toNonIndexed();
    const p = g.attributes.position, n = g.attributes.normal, s = SIZE[kind] || 1;
    if (!keepUV) { const uv = new Float32Array(p.count*2); for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); let u, v; if (ay > ax && ay > az) { u = p.getX(i); v = p.getZ(i); } else if (ax > az) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); } uv[i*2] = u/s; uv[i*2+1] = v/s; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
    const c = new THREE.Color(color), a = new Float32Array(p.count*3); for (let i = 0; i < p.count; i++) { a[i*3] = c.r; a[i*3+1] = c.g; a[i*3+2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    for (const k of Object.keys(g.attributes)) if (!['position','normal','uv','color'].includes(k)) g.deleteAttribute(k);
    const q = new THREE.Matrix4().compose(new THREE.Vector3(x,y,z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)), new THREE.Vector3(1,1,1));
    g.applyMatrix4(this.m.at(-1).clone().multiply(q)); (this.b[kind] ||= []).push(g); return this;
  }
  box(kind, color, w, h, d, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { return this.add(kind, color, new THREE.BoxGeometry(w,h,d), x, y+h/2, z, rx, ry, rz); }
  cyl(kind, color, rt, rb, h, x = 0, y = 0, z = 0, seg = 10, rx = 0, rz = 0) { return this.add(kind, color, new THREE.CylinderGeometry(rt,rb,h,seg), x, y+h/2, z, rx, 0, rz); }
  sph(kind, color, r, x, y, z, sx = 1, sy = 1, sz = 1, d = 1) { const g = new THREE.IcosahedronGeometry(r, d); g.scale(sx,sy,sz); g.computeVertexNormals(); return this.add(kind, color, g, x, y, z); }
  // 兩點之間的桿件
  rod(kind, color, r, a, b, seg = 6) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r,r,d.length(),seg), W = kind === 'wood'; if (W) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i)*.34+A.x*.31+A.z*.17, u.getY(i)*d.length()/1.8); } g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), d.clone().normalize())); const m = A.add(B).multiplyScalar(.5); return this.add(kind, color, g, m.x, m.y, m.z, 0, 0, 0, W); }
  build(shadow = true) { const G = new THREE.Group(); for (const [k, l] of Object.entries(this.b)) { const m = new THREE.Mesh(mergeGeometries(l), MAT[k]); m.castShadow = shadow; m.receiveShadow = true; G.add(m); } this.b = {}; return G; }
}

// 曲面屋頂（閩南式）：中間低、兩端翹起，屋坡微凹
export function roofGeo(w, d, h, lift = .5) {
  const nu = 14, nv = 12, P = [], U = [], I = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i/nu, v = j/nv, t = 1-Math.abs(2*v-1), e = Math.abs(2*u-1);
    P.push((u-.5)*w, h*(t*.72+t*t*.28)+lift*e**3*(.35+.65*t), (v-.5)*d); U.push(u*w/1.5, Math.abs(v-.5)*d/1.5);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j*(nu+1)+i, b = a+1, c = a+nu+1, e = c+1; I.push(a,c,b,b,c,e); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export function ridgeGeo(w, lift, tail, r) {
  const pts = []; for (let i = 0; i <= 16; i++) { const u = i/16, e = Math.abs(2*u-1); pts.push(new THREE.Vector3((u-.5)*(w+tail*2), lift*e**3*1.25+tail*.9*Math.max(0,e-.82)/.18, 0)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 26, r, 5);
}
// 山牆（屋頂下的三角牆面）
export function gableGeo(d, h, t = .25) { const s = new THREE.Shape(); s.moveTo(-d/2,0); for (let i = 0; i <= 10; i++) { const v = i/10, q = 1-Math.abs(2*v-1); s.lineTo((v-.5)*d, h*(q*.72+q*q*.28)); } s.lineTo(d/2,0); const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); g.rotateY(Math.PI/2); return g; }

// 匾額、招牌與旗幟文字
const signCache = {};
export function sign(text, w, h, { bg = '#3a1f16', fg = '#e8c15a', vertical = false, border = '#b98a35', double = false } = {}) {
  const key = [text,w,h,bg,fg,vertical].join();
  const m = signCache[key] ||= (() => {
    const s = 256/Math.max(w,h), c = canvas(Math.round(w*s), Math.round(h*s), (g, W, H) => {
      g.fillStyle = bg; g.fillRect(0,0,W,H); if (border) { g.strokeStyle = border; g.lineWidth = 6; g.strokeRect(5,5,W-10,H-10); }
      g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = [...text], cell = vertical ? Math.min((H-24)/n.length, W-20) : Math.min((W-28)/n.length, H-18);
      g.font = `bold ${cell*.92}px "DFKai-SB","BiauKai","Kaiti TC","Noto Serif TC",serif`;
      n.forEach((ch, i) => vertical ? g.fillText(ch, W/2, H/2+(i-(n.length-1)/2)*cell*1.02) : g.fillText(ch, W/2+(i-(n.length-1)/2)*cell, H/2+2));
    });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return new THREE.MeshStandardMaterial({ map: t, roughness: .7, side: double ? THREE.DoubleSide : THREE.FrontSide });
  })();
  return new THREE.Mesh(new THREE.PlaneGeometry(w,h), m);
}

// 煙與蒸氣
let puff;
export class Smoke {
  constructor(x, y, z, { n = 22, color = '#dfe3e2', rise = 1.3, size = 1.5, spread = .5, life = 4, wind = .35, opacity = .42 } = {}) {
    puff ||= tex(canvas(64, 64, (g) => { const q = g.createRadialGradient(32,32,2,32,32,31); q.addColorStop(0,'rgba(255,255,255,.9)'); q.addColorStop(.5,'rgba(255,255,255,.35)'); q.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0,0,64,64); }));
    this.o = { n, rise, size, spread, life, wind }; this.seed = Array.from({ length: n }, (_, i) => [i/n, R(1,-1), R(1,-1)]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n*3), 3)); g.setAttribute('k', new THREE.BufferAttribute(new Float32Array(n), 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0,3,0), 12);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: puff }, c: { value: new THREE.Color(color) }, s: { value: size }, o: { value: opacity }, px: { value: 800 } },
      vertexShader: 'attribute float k; varying float K; uniform float s,px; void main(){K=k; vec4 p=modelViewMatrix*vec4(position,1.); gl_PointSize=s*(.35+k*1.5)*px/-p.z; gl_Position=projectionMatrix*p;}',
      fragmentShader: 'varying float K; uniform sampler2D map; uniform vec3 c; uniform float o; void main(){ float a=texture2D(map,gl_PointCoord).a*o*smoothstep(0.,.12,K)*(1.-K); gl_FragColor=vec4(c,a);\n#include <colorspace_fragment>\n}' });
    this.obj = new THREE.Points(g, m); this.obj.position.set(x,y,z); this.obj.renderOrder = 3;
  }
  update(t) {
    const { rise, spread, life, wind } = this.o, p = this.obj.geometry.attributes.position, k = this.obj.geometry.attributes.k;
    this.seed.forEach(([o, a, b], i) => { const q = (t/life+o)%1; p.setXYZ(i, a*spread*(.3+q)+wind*q*q*life, q*rise*life, b*spread*(.3+q)); k.setX(i, q); });
    p.needsUpdate = k.needsUpdate = true; this.obj.material.uniforms.px.value = innerHeight;
  }
}

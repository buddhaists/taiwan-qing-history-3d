// 場景總管：渲染器、光影、鏡頭、時代切換、主題圖層與點選
import * as THREE from 'three';
import { OrbitControls } from '../../vendor/OrbitControls.js';
import { CHAPTERS, SPOTS } from '../data/chapters.js';
import { NPCS } from '../data/npcs.js';
import { createTerrain, createOcean, createFujian, settleYear, isEast, fbm } from './terrain.js';
import { Kit, MAT, initMaterials, R } from './kit.js';
import { buildZone } from './zones.js';
import * as B from './builders.js';
import { createTrade } from './trade.js';
import { WaterLab } from './water.js';
import { HarborLab } from './harbor.js';
import { PORTS3D } from '../data/harbor.js';

const gsap = window.gsap, D = Math.PI/180;
const LAYER_ID = { settle: 1, industry: 2, shift: 2, canal: 3, revolt: 3 };
export const LAYERS = {
  settle: { name: '漢人拓墾擴散', desc: '拖曳時間軸，觀察各時期的開發範圍（依課本圖 2-5-1 繪製的示意圖）。', legend: [['#8c211a','荷、鄭時期'],['#c74526','康熙'],['#e67533','雍正'],['#f5a84d','乾隆'],['#fad480','嘉慶'],['#f2ebb8','道光以後']] },
  canal: { name: '四大水利設施', desc: '各水圳的灌溉區域（示意範圍，課本圖 2-5-2）。', legend: [['#2f8fb5','八堡圳'],['#5a6fc0','貓霧捒圳'],['#2aa198','瑠公圳'],['#3f7fd0','曹公圳']] },
  industry: { name: '茶、糖、樟腦產區', desc: '開港後的產業分布與新興市鎮（課本圖 2-5-8）。', legend: [['#23764d','茶：北部丘陵'],['#dd7f9c','糖：南部平原'],['#6a5acd','樟腦：中、北部山區']] },
  ports: { name: '四大通商口岸與航線', desc: '開港後的口岸、進出口貨物與外銷方向（航線為示意）。', legend: [['#23764d','茶：經廈門到美國'],['#dd7f9c','糖：到中國大陸、日本'],['#6a5acd','樟腦：經香港到歐美'],['#4f6b78','煤：供應輪船'],['#8b6f47','進口：鴉片、紡織品']] },
  stats: { name: '3D 貿易圖表', desc: '拖曳時間軸，讓 1868 到 1894 年的立體圖表逐年長出來。', legend: [['#23764d','折線：茶'],['#dd7f9c','折線：南部出口（以糖為主）'],['#6a5acd','折線：北部其他（樟腦、煤等）'],['#2c8f6b','長條：出超（出口大於進口）'],['#c8402f','長條：入超（進口大於出口）']] },
  shift: { name: '經濟重心北移', desc: '光柱隨時間軸由南部移向北部（依茶葉出口成長示意）。', legend: [['#f2c14e','經濟重心的位置'],['#23764d','茶：北部丘陵'],['#dd7f9c','糖：南部平原'],['#6a5acd','樟腦：中、北部山區']] },
  formosa: { name: '福爾摩沙茶航線', desc: '安溪茶苗來臺，1869 年直航紐約（航線為示意）。', legend: [['#7fb069','安溪茶苗 → 淡水'],['#f2c14e','福爾摩沙茶 → 紐約']] },
  trade: { name: '兩岸對渡航線', desc: '清廷指定的對渡港口（課本圖 2-5-3，福建沿岸距離已縮短）。', legend: [['#f2c14e','鹿耳門－廈門（1684）'],['#ef8b5a','鹿港－蚶江（1784）'],['#8fd0c0','八里坌－福州等地（乾隆末年）']] },
  migration: { name: '平埔族群遷徙', desc: '十九世紀的四條遷徙路線（課本圖 2-6-13）。', legend: [['#f2c14e','❶ 中部 → 蘭陽平原'],['#ef8b5a','❷ 中部 → 埔里盆地'],['#8fd0c0','❸ 噶瑪蘭 → 花蓮'],['#e58aa6','❹ 南部 → 臺東、花蓮']] },
  revolt: { name: '三大民變', desc: '事件爆發地與大致範圍（課本圖 2-6-4）。', legend: [['#c8402f','朱一貴事件（1721）'],['#d98a2e','林爽文事件（1786）'],['#7a5bb0','戴潮春事件（1862）']] }
};

export class World {
  constructor(canvas, labels, on) {
    this.on = on; this.labelRoot = labels; this.low = innerWidth < 820 || (navigator.hardwareConcurrency || 8) <= 4; this.year = 1684; this.layer = null; this.labels = []; this.ticks = []; this.t = 0; this.inset = { x: 0, y: 0, tx: 0, ty: 0 };
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.pr = Math.min(devicePixelRatio, this.low ? 1.5 : 2); r.setPixelRatio(this.pr); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
    const s = this.scene = new THREE.Scene(); s.fog = new THREE.Fog('#c9dbe2', 520, 1500);
    const cam = this.camera = new THREE.PerspectiveCamera(42, 1, 1, 3200); cam.position.set(-260, 520, 640);
    const c = this.controls = new OrbitControls(cam, canvas); Object.assign(c, { enableDamping: true, dampingFactor: .07, minDistance: 7, maxDistance: 1900, maxPolarAngle: 1.5, rotateSpeed: .6, zoomSpeed: .9, screenSpacePanning: false }); c.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
    c.addEventListener('start', () => { this.fly?.kill(); this.fly = null; on.user?.(); });
    this.sunDir = new THREE.Vector3(-.55, .68, .48).normalize();
    const sun = this.sun = new THREE.DirectionalLight('#fff0d4', 3.1); sun.castShadow = true; sun.shadow.mapSize.setScalar(this.low ? 1536 : 2560); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; s.add(sun, sun.target); s.add(new THREE.HemisphereLight('#cfe6f2', '#7c7358', 1.35));
    this.resize(); addEventListener('resize', () => this.resize()); this.bindPick(canvas);
  }
  async build(progress) {
    const wait = () => new Promise(r => setTimeout(r)); initMaterials(); this.sky();
    progress(.05, '依海岸線與山脈塑造臺灣地形'); const T = this.terrain = await createTerrain(this.low, async p => { progress(.05+p*.4, '依海岸線與山脈塑造臺灣地形'); await wait(); }); this.scene.add(T.mesh);
    const O = this.ocean = createOcean(T.tex, this.sunDir); this.scene.add(O.mesh, O.floor, createFujian()); progress(.5, '種植森林與聚落'); await wait(); this.forest(); this.villages();
    this.zones = {}; const Z = CHAPTERS.filter(c => !c.overview);
    for (let i = 0; i < Z.length; i++) { progress(.55+.42*i/Z.length, '建造：'+Z[i].title); await wait(); const z = buildZone(Z[i], this.low, (x, y, p) => this.sight(x, y, p)); this.scene.add(z.group); this.zones[Z[i].id] = z; z.pos = new THREE.Vector3(Z[i].x, Z[i].h, Z[i].z); }
    progress(.98, '標示地點'); await wait(); this.makeLabels(); this.overlays(); this.setYear(1684, true); this.overview(0);
    this.clock = new THREE.Timer(); this.renderer.setAnimationLoop(() => this.frame()); progress(1, '完成');
  }
  // 目前場景的地面高度（全島或水利沙盤）
  gh(x, z) { return this.lab ? this.lab.h(x, z) : this.terrain.sample(x, z); }
  vec(x, y, z) { return new THREE.Vector3(x, y, z); }
  // --- 水利沙盤：與全島共用鏡頭與渲染器 ---
  openLab(id) {
    if (this.lab?.id === id) return; const c = this.controls; this.fly?.kill(); this.fly = null; if (!this.lab) this.keep = [this.camera.position.clone(), c.target.clone()]; this.dropLab();
    const L = PORTS3D[id] ? new HarborLab(id, this) : new WaterLab(id, this); this.lab = L; this.minD ??= c.minDistance; c.minDistance = L.P === 'street' ? 1 : this.minD; c.maxDistance = 340; c.target.set(0, 0, 0); this.camera.position.set(-70, 120, 130); this.slow = 0;
  }
  dropLab() { const L = this.lab; if (!L) return; this.labels = this.labels.filter(l => { if (l.lab) l.e.remove(); return !l.lab; }); this.lab = null; L.dispose(); }
  closeLab() { this.dropLab(); this.labels = this.labels.filter(l => { if (l.lab) l.e.remove(); return !l.lab; }); const c = this.controls; c.minDistance = this.minD ?? c.minDistance; c.maxDistance = 1900; this.fly?.kill(); this.fly = null; if (this.keep) { this.camera.position.copy(this.keep[0]); c.target.copy(this.keep[1]); this.keep = null; } this.slow = 0; }
  sky() {
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { s: { value: this.sunDir }, k: { value: 0 } }, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec3 d; uniform vec3 s; uniform float k; void main(){ vec3 n=normalize(d); float h=max(n.y,0.); vec3 c=mix(vec3(.60,.72,.77),vec3(.13,.33,.52),pow(h,.55)); float g=max(dot(n,s),0.); c+=vec3(1.,.8,.5)*(pow(g,8.)*.12+pow(g,350.)*2.); c=mix(c,mix(vec3(.95,.48,.24),vec3(.09,.12,.27),pow(h,.42))+vec3(1.,.5,.2)*pow(g,6.)*.35,k); gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    const k = this.skyMesh = new THREE.Mesh(new THREE.SphereGeometry(2200, 32, 16), m); this.scene.add(k);
    const pm = new THREE.PMREMGenerator(this.renderer), es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), m)); this.scene.environment = pm.fromScene(es, .03, .1, 100).texture; this.scene.environmentIntensity = .45;
  }
  clear(x, z, p = 1.06) { return !Object.values(CHAPTERS).some(c => !c.overview && Math.hypot(x-c.x, z-c.z) < c.r*p); }
  // 尋找不被地形遮住的視角：依代價由小到大嘗試調整俯角與方位
  solve(T, az, p, d) {
    this.tries ||= [0,4,8,13,18,24,30].flatMap(a => [0,-15,15,-30,30,-50,50].map(b => [a,b])).sort((a, b) => a[0]*1.2+Math.abs(a[1])*.5-b[0]*1.2-Math.abs(b[1])*.5);
    for (const [dp,da] of this.tries) { const P = (p+dp)*D, A = (az+da)*D; let ok = true; for (let t = .15; t <= 1.01 && ok; t += .085) { const q = d*t, y = T.y+Math.sin(P)*q; ok = y > this.gh(T.x+Math.sin(A)*Math.cos(P)*q, T.z+Math.cos(A)*Math.cos(P)*q)+Math.min(2.2, q*Math.sin(P)*.5); } if (ok) return [az+da, p+dp]; } return [az, p+20];
  }
  // 導覽與對話鏡頭的視線，植栽與聚落需避開
  sight(x, z, pad) {
    if (!this.lines) { this.lines = []; const add = (tx, ty, tz, az, p, d) => { [az, p] = this.solve({ x: tx, y: ty, z: tz }, az/D, p/D, d).map(v => v*D); d = Math.min(d*1.75, d+45); this.lines.push([tx, ty, tz, tx+Math.sin(az)*Math.cos(p)*d, ty+Math.sin(p)*d, tz+Math.cos(az)*Math.cos(p)*d]); }; for (const c of CHAPTERS) if (!c.overview) { for (const q of c.segs) if (q.v[2] < 60) add(c.x+q.v[3], c.h+q.v[4], c.z+q.v[5], q.v[0]*D, q.v[1]*D, q.v[2]); for (const n of NPCS) if (n.zone === c.id) add(c.x+n.pos[0], c.h+1.3, c.z+n.pos[1], n.pos[2]+14*D, 9*D, 9); } }
    const h = this.terrain.sample(x, z)+7; for (const [a,b,c,d,e,f] of this.lines) { const vx = d-a, vz = f-c, t = Math.max(0, Math.min(1, ((x-a)*vx+(z-c)*vz)/(vx*vx+vz*vz))); if (Math.hypot(a+vx*t-x, c+vz*t-z) < pad+t*3 && b+(e-b)*t < h) return true; } return false;
  }
  forest() {
    this.trees = []; const N = this.low ? 2600 : 6800, L = [[],[],[]]; let n = 0, g = 0; while (n < N && g++ < N*14) { const x = R(205,-190), z = R(262,-262), h = this.terrain.sample(x, z); if (h < 2.4 || h > 42) continue; if (Math.random() > Math.min(1, (h-1)/9)*.9+.04 || fbm(x*.05, z*.05, 2) < .3 || !this.clear(x, z, h > 6 ? 1.02 : 1.15) || this.sight(x, z, 4.5)) continue; L[h > 26 ? 0 : Math.random() < .5 ? 1 : 2].push([x, h-.15, z, R(6), R(1.35,.75)]); n++; }
    const k0 = new Kit(); for (let i = 0; i < 3; i++) k0.add('leaf', i%2 ? '#2f5638' : '#3a6443', new THREE.ConeGeometry(1.25-i*.3, 1.7, 6), 0, 1.2+i*.95, 0);
    const k1 = new Kit(); [['#3f6a35',1.25,0,1.5,0],['#547f3f',.95,.8,1.9,.3],['#48743a',.9,-.6,2,-.5]].forEach(([c,r,x,y,z]) => k1.sph('leaf', c, r, x, y, z, 1.05, .9, 1.05, r > 1 ? 1 : 0)); const k2 = new Kit(); [['#5a8546',1.1,0,1.3,0],['#6a9650',.8,-.7,1.6,.4]].forEach(([c,r,x,y,z]) => k2.sph('leaf', c, r, x, y, z, 1, 1, 1, r > 1 ? 1 : 0)); k2.cyl('wood', '#6b5540', .12, .18, 1.1);
    [k0,k1,k2].forEach((k, i) => { const cell = {}; for (const q of L[i]) (cell[(q[0]/90|0)+'_'+(q[2]/90|0)+(q[0] < 0 ? 'w' : '')+(q[2] < 0 ? 'n' : '')] ||= []).push(q); const src = k.build(); for (const l of Object.values(cell)) { const g = B.instanced({ build: () => src }, l, !this.low); this.trees.push(g); this.scene.add(g); } });
  }
  villages() { // 聚落隨開墾年份增加：依年份排序後調整實例數量
    const l = []; let g = 0; while (l.length < (this.low ? 150 : 340) && g++ < 9000) { const x = R(150,-135), z = R(215,-240), h = this.terrain.sample(x, z); if (h < 1.1 || h > 7 || !this.clear(x, z, 1.5) || this.sight(x, z, 11)) continue; const y = settleYear(x, z, h); if (y > 1895 || (isEast(x, z) && Math.random() < .72)) continue; for (let j = 0; j < 3; j++) { const a = x+(j-1)*6.4+R(.6,-.6), b = z+(j === 1 ? 4.5 : 0)+R(1,-1), q = this.terrain.sample(a, b); if (q > 1.1 && !l.some(o => Math.hypot(o[1]-a, o[3]-b) < 5.6) && this.clear(a, b, 1.15)) l.push([y+R(25), a, q-.1, b, R(.18,-.18), R(.85,.68)]); } } l.sort((a, b) => a[0]-b[0]);
    const k = new Kit(); k.box('plaster', '#c98e6c', 5, 2, 3.2); k.add('tile', '#a8583e', B_roof(), 0, 1.9, 0, 0, 0, 0, true); k.box('wood', '#2b1a12', .9, 1.5, .1, 0, 0, 1.6); this.vill = { years: l.map(a => a[0]), g: B.instanced(k, l.map(a => a.slice(1)), !this.low) }; this.scene.add(this.vill.g);
  }
  // --- 標籤 ---
  label(html, pos, cls, click, title) { const e = document.createElement(click ? 'button' : 'div'); e.className = 'lb '+cls; e.innerHTML = html; if (title) e.setAttribute('aria-label', title); if (click) e.addEventListener('click', click); this.labelRoot.append(e); const l = { e, pos, cls, show: true }; this.labels.push(l); return l; }
  makeLabels() {
    CHAPTERS.forEach((c, i) => { if (c.overview) return; const l = this.label(`<i>${i}</i><span>${c.short}</span>`, new THREE.Vector3(c.x, c.h+8.5, c.z), 'pin '+c.part, () => this.on.zone(c.id), c.title); l.ch = c; });
    SPOTS.forEach(s => { const l = this.label(`<span>${s.title}</span>`, new THREE.Vector3(s.x, this.terrain.sample(s.x, s.z)+3, s.z), 'spot', () => this.on.spot(s), s.title); l.spot = s; });
    for (const z of Object.values(this.zones)) for (const p of z.npcs) { const l = this.label(`<span>${p.n.role}</span>`, new THREE.Vector3(z.pos.x+p.n.pos[0], z.pos.y+2.85, z.pos.z+p.n.pos[1]), 'npc', () => this.on.npc(p.n.id), '和'+p.n.name+'對話'); l.npc = p; l.z = z; }
  }
  layoutLabels() {
    const w = innerWidth, h = innerHeight, v = new THREE.Vector3(), cam = this.camera, td = cam.position.distanceTo(this.controls.target), boxes = [];
    for (const l of this.labels) { v.copy(l.pos); const d = v.distanceTo(cam.position); v.project(cam); let on = l.show && v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
      if (l.lab !== (this.lab || undefined)) on = false; if (l.npc) on = on && d < 48 && l.z.group.visible; if (l.ch) on = on && d > 55 && (td > 85 || d < 120); if (l.spot) on = on && (td > 90 ? w > 820 || td < 380 : d > 20); if (l.ov) on = on && l.ov === this.layer && td > 100 && (!l.from || this.year >= l.from-.5); if (l.stp) on = on && !this.layer && !this.playing && td > 300 && this.year >= 1859.5; if ((l.ch || l.spot) && this.layer === 'stats') on = false;
      if (on !== l.on) { l.e.classList.toggle('on', on); l.on = on; } if (!on) continue; l.x = (v.x*.5+.5)*w; l.y = (-v.y*.5+.5)*h; l.e.style.transform = `translate3d(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px,0) translate(-50%,-100%)`; l.e.style.zIndex = 1000-Math.min(900, d|0); }
    if (this.t-(this.lt || 0) > .18) { this.lt = this.t; const rank = l => l.rt || l.cls.includes('prt') ? 4 : l.hs ? 3 : l.ov || l.stp ? 2 : l.ch || l.town !== undefined ? 1 : 0, order = this.labels.filter(l => l.on && !l.npc).sort((a, b) => rank(b)-rank(a)); for (const l of order) { l.w ||= 0; if (!l.w) { l.e.classList.remove('mini'); l.w = l.e.offsetWidth; } const mk = m => { const q = m ? 13 : l.w/2; return [l.x-q, l.y-30, l.x+q, l.y]; }, hit = b => boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]); const lay = l.ch && this.layer && td > 110; let b = mk(false), mini = lay || hit(b); if (mini) b = mk(true); const hid = mini && (!l.ch || (lay && hit(b))); l.e.classList.toggle('mini', mini && !l.ov); l.e.classList.toggle('hid', hid); if (!hid) boxes.push(b); } }
  }
  // --- 主題圖層 ---
  overlays() {
    const S = this.terrain.sample; this.ov = {}; this.dashU = { t: { value: 0 } };
    const line = (name, pts, color, { lift = 2.5, r = .8, arrow = true, from, sea = false, arc = 0 } = {}) => { const c0 = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0],0,p[1]))), P = []; for (let i = 0; i <= 50; i++) { const p = c0.getPointAt(i/50); let m = 0; if (!sea) for (const [a,b] of [[0,0],[5,0],[-5,0],[0,5],[0,-5]]) m = Math.max(m, S(p.x+a, p.z+b)); p.y = Math.max(0, m)+lift+Math.sin(i/50*Math.PI)*arc; P.push(p); } for (let n = 0; n < 4; n++) for (let i = 1; i < 50; i++) P[i].y = Math.max(P[i].y*.5+(P[i-1].y+P[i+1].y)*.25, sea ? 0 : S(P[i].x, P[i].z)+1.2);
      const cv = new THREE.CatmullRomCurve3(P), g = new THREE.TubeGeometry(cv, 100, r, 7), m = new THREE.ShaderMaterial({ transparent: true, uniforms: { c: { value: new THREE.Color(color) }, t: this.dashU.t, n: { value: cv.getLength()/9 } }, vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u; uniform vec3 c; uniform float t,n; void main(){ float d=fract(u.x*n-t*.9); gl_FragColor=vec4(c*(.75+.45*smoothstep(.0,.5,d)),mix(.35,1.,smoothstep(.02,.12,d)*smoothstep(.72,.62,d)));\n#include <colorspace_fragment>\n}' });
      const G = new THREE.Group(); G.add(new THREE.Mesh(g, m)); if (arrow) { const a = new THREE.Mesh(new THREE.ConeGeometry(r*3.2, r*7, 14), new THREE.MeshBasicMaterial({ color })); a.position.copy(cv.getPointAt(1)); a.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), cv.getTangentAt(1)); G.add(a); } G.userData.from = from; (this.ov[name] ||= new THREE.Group()).add(G); G.userData.curve = cv; return G; };
    const lab = (name, t, x, z, y = 5, from, click, cls = '') => { const l = this.label(`<span>${t}</span>`, new THREE.Vector3(x, Math.max(0, S(x, z))+y, z), 'ov'+cls, click); l.ov = name; l.from = from; };
    line('migration', [[-22,-98],[14,-150],[62,-158],[114,-166]], '#f2c14e', { r:1.1 }); line('migration', [[-46,-72],[-20,-50],[2,-52]], '#ef8b5a', { r:1.1 }); line('migration', [[124,-160],[106,-112],[98,-66]], '#8fd0c0', { r:1.1 }); line('migration', [[-66,104],[-30,122],[12,146],[36,106],[66,16]], '#e58aa6', { r:1.1 });
    lab('migration','❶ 中部平埔族 → 蘭陽平原',72,-158,12); lab('migration','❷ → 埔里盆地',-20,-50,9); lab('migration','❸ 噶瑪蘭族 → 花蓮',108,-108,8); lab('migration','❹ 南部平埔族 → 臺東、花蓮',12,146,10);
    line('trade', [[-122,82],[-200,62],[-316,20]], '#f2c14e', { sea:true, arrow:false, lift:1.2, from:1684 }); line('trade', [[-84,-68],[-190,-78],[-312,-92]], '#ef8b5a', { sea:true, arrow:false, lift:1.2, from:1784 }); line('trade', [[42,-226],[-80,-262],[-200,-240],[-312,-208]], '#8fd0c0', { sea:true, arrow:false, lift:1.2, from:1788 });
    for (const [t,x,z] of [['廈門',-322,20],['泉州・蚶江',-322,-92],['福州',-322,-208],['漳州',-345,62]]) lab('trade', t, x, z, 6); for (const G of this.ov.trade.children) { const j = B.junk(1.7); G.add(j); this.ticks.push(t => { if (this.layer !== 'trade') return; const u = (Math.sin(t*.1+G.id)+1)/2*.96+.02, p = G.userData.curve.getPointAt(u), d = G.userData.curve.getTangentAt(u), s = Math.cos(t*.1+G.id) > 0 ? 1 : -1; j.position.copy(p).y -= 1.6; j.rotation.y = Math.atan2(-d.z*s, d.x*s); }); }
    for (const [pts,c] of [[[[-49,-18],[-58,-44],[-66,-62]],'#2f8fb5'],[[[-49,-18],[-70,-36],[-84,-50]],'#2f8fb5'],[[[-14,-108],[-34,-96],[-48,-82]],'#5a6fc0'],[[[100,-166],[92,-188],[76,-204]],'#2aa198'],[[[-52,140],[-76,138],[-96,136]],'#3f7fd0']]) line('canal', pts, c, { lift:1.6, r:.75, arrow:false });
    for (const [id, t, x, z, y] of [['babao','八堡圳｜1719｜施世榜',-66,-46,1719],['maowu','貓霧捒圳｜雍正｜張達京',-34,-92,1730],['liugong','瑠公圳｜1760｜郭錫瑠父子',88,-190,1760],['caogong','曹公圳｜1838｜曹謹',-80,136,1838]]) lab('canal', '▶ '+t, x, z, 8, y, () => this.on.water(id), ' gold');
    for (const pts of [[[8,-97],[-8,-98],[-25,-101],[-44,-105],[-60,-108]],[[-30,-50],[-40,-64],[-50,-76],[-70,-88]]]) line('canal', pts, '#4f9ec4', { lift:1.2, r:.9, arrow:false }); for (const [t, x, z] of [['大甲溪',-66,-110],['大肚溪',-76,-88],['濁水溪',-108,-22],['新店溪',116,-166],['下淡水溪（高屏溪）',-58,170]]) lab('canal', t, x, z, 3, 0, null, ' riv');
    for (const [t,x,z] of [['關西',40,-172],['大溪',58,-176],['大湖',-4,-118],['東勢',-14,-88],['集集',-14,-34]]) lab('industry', t, x, z, 5, 1860); lab('industry','茶',34,-160,16); lab('industry','糖',-82,86,9); lab('industry','樟腦',24,-120,18);
    lab('revolt','朱一貴事件 1721',-84,122,9,1721); lab('revolt','林爽文事件 1786',-60,20,9,1786); lab('revolt','戴潮春事件 1862',-46,-58,10,1862); lab('settle','由南往北',-96,-10,8); lab('settle','由西至東',60,-40,16); this.trade = createTrade(this, line, lab); this.ticks.push(t => this.trade.tick(t)); this.storyPins(); for (const g of Object.values(this.ov)) { g.visible = false; this.scene.add(g); }
  }
  storyPins() { for (const [id, t, x, z, y] of [['mountain','▶ 山區開發七步驟',78,-84,24],['formosa','▶ 福爾摩沙茶推手',128,-262,6],['shift','▶ 經貿重心北移',118,70,8]]) { const l = this.label(`<span>${t}</span>`, new THREE.Vector3(x, y, z), 'stp', () => this.on.story(id), t.slice(2)); l.stp = id; } }
  // 產區圖層：茶、糖、樟腦可分別開關
  toggleCrop(i) { const v = this.terrain.U.uOn.value; v.setComponent(i, v.getComponent(i) ? 0 : 1); return !!v.getComponent(i); }
  // 劇情鏡頭：有 zone 就以地景為中心，否則以全島座標計算
  viewSeg(s, dur) { const a = this.camera.aspect; if (s.chart && a < 1) { const v = [...s.v]; v[2] = (v[2] < 130 ? 90 : 168)/(.768*a)/Math.min(1.75, .78/a+.02); v[3] = s.v[2] < 130 ? 212 : 220; return this.flyTo(new THREE.Vector3(v[3], v[4], v[5]), v[0], v[1], v[2], dur); } if (s.zone) this.view(s.zone, s.v, dur); else this.flyTo(new THREE.Vector3(s.v[3], s.v[4], s.v[5]), s.v[0], s.v[1], s.v[2], dur); }
  setLayer(n) { if (n === this.layer) return; this.layer = n || null; const U = this.terrain.U; for (const [k,g] of Object.entries(this.ov)) g.visible = k === n; gsap.killTweensOf(U.uMix); const E = (i, x, z, a, b, c) => { U.uEll.value[i].set(x,z,a,b); U.uEllC.value[i].set(c); }, off = i => U.uEll.value[i].set(9999,9999,1,1);
    if (LAYER_ID[n]) { U.uLayer.value = LAYER_ID[n]; U.uMix.value = 0; if (n === 'canal') { E(0,-64,-44,27,27,'#2f8fb5'); E(1,-37,-91,17,17,'#5a6fc0'); E(2,84,-192,24,20,'#2aa198'); E(3,-80,136,26,22,'#3f7fd0'); } if (n === 'revolt') { E(0,-88,112,34,46,'#c8402f'); E(1,-62,-8,38,84,'#d98a2e'); E(2,-48,-62,27,32,'#7a5bb0'); off(3); } gsap.to(U.uMix, { value: 1, duration: .9 }); } else gsap.to(U.uMix, { value: 0, duration: .5 }); this.on.layer?.(this.layer); this.timeVis(); }
  // --- 時代 ---
  setYear(y, silent) { this.year = y; if (!this.terrain) return; this.terrain.U.uYear.value = y; this.timeVis(!silent); this.on.year?.(Math.round(y)); }
  timeVis(pop) {
    const y = this.year; for (const z of Object.values(this.zones)) { const v = y >= (z.c.from || 0)-.5; if (v && !z.group.visible && pop) { gsap.fromTo(z.group.scale, { y: .02 }, { y: 1, duration: 1.1, ease: 'back.out(1.3)' }); } z.group.visible = v; for (const q of z.timed) { const o = y >= q.from && y < q.to; if (o !== q.o.visible && o && pop && q.o.isGroup) gsap.fromTo(q.o.scale, { y: .05 }, { y: 1, duration: 1.4 }); q.o.visible = o; } }
    for (const l of this.labels) { if (l.ch) l.e.classList.toggle('future', y < (l.ch.from || 0)-.5); if (l.spot) l.show = y >= l.spot.year-.5; } if (this.ov) for (const g of Object.values(this.ov)) g.children.forEach(c => c.visible = y >= (c.userData.from || 0)-.5); let n = 0; while (n < this.vill.years.length && this.vill.years[n] <= y) n++; this.vill.g.children.forEach(m => m.count = n);
  }
  tweenYear(y, d = 2.5) { this.yt?.kill(); const o = { y: this.year }; this.yt = gsap.to(o, { y, duration: Math.abs(y-o.y) < 1 ? 0 : d, ease: 'power1.inOut', onUpdate: () => this.setYear(o.y), onComplete: () => this.setYear(y) }); }
  // --- 鏡頭 ---
  flyTo(target, az, pitch, dist, dur = 2.6, raw) {
    const a = this.camera.aspect; if (raw) dist *= a < 1 ? 1.2 : 1; else dist *= a < 1 ? Math.min(1.75, .78/a+.02) * (dist > 250 ? .86 : 1) : 1; if (dist < 300 && !raw) [az, pitch] = this.solve(target, az, pitch, dist); this.fly?.kill(); const c = this.controls, off = this.camera.position.clone().sub(c.target), s0 = { d: off.length(), p: Math.asin(Math.min(1, off.y/off.length())), a: Math.atan2(off.x, off.z) }, t0 = c.target.clone(), A = az*D; let da = A-s0.a; da = Math.atan2(Math.sin(da), Math.cos(da)); const trav = t0.distanceTo(target), hop = trav > 40 ? Math.min(150, trav*.42) : 0, o = { k: 0 };
    const set = () => { const k = o.k, d = Math.exp(Math.log(s0.d)*(1-k)+Math.log(dist)*k)+Math.sin(k*Math.PI)*hop, p = s0.p+(pitch*D-s0.p)*k+Math.sin(k*Math.PI)*(hop ? .16 : 0), b = s0.a+da*k; c.target.lerpVectors(t0, target, k); this.camera.position.set(c.target.x+Math.sin(b)*Math.cos(p)*d, c.target.y+Math.sin(p)*d, c.target.z+Math.cos(b)*Math.cos(p)*d); };
    if (!dur) { o.k = 1; set(); return; } this.fly = gsap.to(o, { k: 1, duration: dur+(hop ? 1 : 0), ease: 'power2.inOut', onUpdate: set, onComplete: () => { this.fly = null; } });
  }
  view(id, v, dur) { const c = CHAPTERS.find(c => c.id === id), b = c.overview ? [0,0,0] : [c.x,c.h,c.z]; this.flyTo(new THREE.Vector3(b[0]+v[3], b[1]+v[4], b[2]+v[5]), v[0], v[1], v[2], dur); }
  overview(d = 2.6, both) { const tall = both && this.camera.aspect < 1; this.flyTo(new THREE.Vector3(tall ? -185 : 0,0,tall ? 0 : 30), tall ? 0 : -14, 52, tall ? 1080 : 735, d); } // 直式螢幕看航線時，拉遠到兩岸都入鏡
  viewNpc(id) { for (const z of Object.values(this.zones)) for (const p of z.npcs) { p.f.userData.talk = p.n.id === id; if (p.n.id === id) this.flyTo(new THREE.Vector3(z.pos.x+p.n.pos[0], z.pos.y+1.35, z.pos.z+p.n.pos[1]), p.n.pos[2]/D+14, 9, 8.5, 1.8); } }
  setInset(x, y) { this.inset.tx = x; this.inset.ty = y; }
  bindPick(cv) { let x, y, t; const ray = new THREE.Raycaster(), m = new THREE.Vector2(), pick = e => { if (this.lab) { m.set(e.clientX/innerWidth*2-1, -(e.clientY/innerHeight)*2+1); ray.setFromCamera(m, this.camera); return !!this.lab.hits && ray.intersectObjects(this.lab.hits, false).length > 0; } m.set(e.clientX/innerWidth*2-1, -(e.clientY/innerHeight)*2+1); ray.setFromCamera(m, this.camera); const hits = []; for (const z of Object.values(this.zones || {})) if (z.group.visible && z.pos.distanceTo(this.camera.position) < 110) hits.push(...z.npcs.map(p => p.hit)); return ray.intersectObjects(hits, false)[0]?.object.userData.npc; }; cv.addEventListener('pointerdown', e => { x = e.clientX; y = e.clientY; t = Date.now(); }); cv.addEventListener('pointerup', e => { if (Math.hypot(e.clientX-x, e.clientY-y) < 7 && Date.now()-t < 600) { if (this.lab) { if (this.lab.tap) { pick(e); this.lab.tap(ray); } return; } const id = pick(e); if (id) return this.on.npc(id); const o = ray.ray, far = this.camera.position.distanceTo(this.controls.target) > 150; let p = null; for (let d = 1; d < 1600; d += Math.max(.6, d*.006)) { const X = o.origin.x+o.direction.x*d, Y = o.origin.y+o.direction.y*d, Z = o.origin.z+o.direction.z*d; if (Y <= Math.max(0, this.terrain.sample(X, Z))) { p = [X, Z]; break; } } if (p) this.on.ground?.(p[0], p[1], far); } }); cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons && (this.fr%4 === 0)) cv.style.cursor = pick(e) ? 'pointer' : 'grab'; }); }
  resize() { const w = innerWidth, h = innerHeight; this.renderer.setSize(w, h, false); this.camera.aspect = w/h; this.camera.updateProjectionMatrix(); this.labels?.forEach(l => l.w = 0); }
  frame() {
    this.clock.update(); const dt = Math.min(.05, this.clock.getDelta()); this.t += dt; const t = this.t, cam = this.camera, c = this.controls; this.fr = (this.fr || 0)+1;
    if (!this.fly) c.update(); else cam.lookAt(c.target); const lab = this.lab; if (lab) c.target.set(Math.max(-62, Math.min(62, c.target.x)), Math.max(-1, Math.min(14, c.target.y)), Math.max(-46, Math.min(46, c.target.z))); else c.target.set(Math.max(-230, Math.min(240, c.target.x)), Math.max(-1, Math.min(90, c.target.y)), Math.max(-270, Math.min(270, c.target.z))); const gh = Math.max(0, lab && (Math.abs(cam.position.x) > (lab.B?.[0] || 64) || Math.abs(cam.position.z) > (lab.B?.[1] || 48)) ? 0 : this.gh(cam.position.x, cam.position.z))+1.3; if (cam.position.y < gh) cam.position.y = gh;
    const I = this.inset; I.x += (I.tx-I.x)*.08; I.y += (I.ty-I.y)*.08; if (Math.abs(I.x)+Math.abs(I.y) > .5) cam.setViewOffset(innerWidth, innerHeight, I.x, I.y, innerWidth, innerHeight); else if (cam.view?.enabled) cam.clearViewOffset(); cam.updateMatrixWorld();
    if (lab) { const nr = lab.P === 'street' ? .25 : 1; if (Math.abs(cam.near-nr) > .1) { cam.near = nr; cam.updateProjectionMatrix(); } lab.frame(t, dt); this.layoutLabels(); this.renderer.render(lab.scene, cam); return this.perf(dt); }
    const d = cam.position.distanceTo(c.target), e = Math.min(330, Math.max(24, d*.85)), sh = this.sun.shadow.camera; this.skyMesh.position.copy(cam.position); this.sun.target.position.copy(c.target); this.sun.position.copy(c.target).addScaledVector(this.sunDir, 420); if (Math.abs(sh.right-e) > e*.06) { sh.left = -e; sh.right = e; sh.top = e; sh.bottom = -e; sh.near = 20; sh.far = 900; sh.updateProjectionMatrix(); }
    this.scene.fog.near = Math.max(520, d*.85); this.scene.fog.far = Math.max(1500, d*2.2); this.ocean.U.fogN.value = this.scene.fog.near; this.ocean.U.fogF.value = this.scene.fog.far; const cs = d < 260 && !this.low; if (cs !== this.cs) { this.cs = cs; this.trees.forEach(g => g.children.forEach(m => m.castShadow = cs)); }
    const near = Math.max(1, Math.min(6, d*.04)); if (Math.abs(near-cam.near) > .4) { cam.near = near; cam.updateProjectionMatrix(); }
    this.ocean.U.t.value = t; this.dashU.t.value = t; MAT.flow.map.offset.y = t*.35; for (const z of Object.values(this.zones)) { const q = z.pos.distanceTo(cam.position), a = z.group.visible && q < 200; if (a !== z.act) { z.act = a; z.people.forEach(p => p.visible = a); } if (a) for (const f of z.anims) f(t); } if (this.zones.firms.act !== undefined) for (const z of Object.values(this.zones)) if (z.act) for (const q of z.timed) q.o.visible = this.year >= q.from && this.year < q.to;
    this.ticks.forEach(f => f(t)); this.layoutLabels(); this.renderer.render(this.scene, cam); this.perf(dt);
  }
  // 效能調節：持續過慢時降低解析度
  perf(dt) {
    if ((this.sf = (this.sf || 0)+1) % (this.lab ? 5 : 3) === 0) this.renderer.shadowMap.needsUpdate = true; // 陰影每三格（水利沙盤每五格）更新一次
    this.slow = dt > .04 ? (this.slow || 0)+1 : Math.max(0, (this.slow || 0)-2); if (this.slow > 90 && this.pr > .8) { this.pr = Math.max(.75, this.pr*.8); this.renderer.setPixelRatio(this.pr); this.resize(); this.slow = 0; }
  }
}
import { roofGeo } from './kit.js';
const B_roof = () => roofGeo(6, 4.4, 1.5, .25);

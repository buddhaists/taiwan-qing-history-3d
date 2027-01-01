// 臺灣地形：由海岸線輪廓、山脈稜線與河道計算高程，並以著色器呈現田地、森林與主題圖層
import * as THREE from 'three';
import { CHAPTERS } from '../data/chapters.js';

const P = (lon, lat) => [(lon - 120.95) * 149, -(lat - 23.6) * 148];
const COAST = [[121.54,25.30],[121.60,25.28],[121.69,25.21],[121.75,25.155],[121.83,25.12],[121.92,25.13],[122.00,25.01],[121.94,24.96],[121.87,24.90],[121.83,24.86],[121.82,24.75],[121.86,24.60],[121.80,24.45],[121.76,24.33],[121.67,24.19],[121.62,24.05],[121.63,23.98],[121.60,23.85],[121.54,23.70],[121.51,23.55],[121.49,23.46],[121.43,23.30],[121.38,23.12],[121.30,22.99],[121.21,22.83],[121.17,22.75],[121.02,22.63],[120.97,22.50],[120.90,22.35],[120.88,22.20],[120.87,22.05],[120.86,21.90],[120.80,21.94],[120.73,21.93],[120.71,22.05],[120.69,22.18],[120.64,22.30],[120.58,22.37],[120.45,22.46],[120.38,22.49],[120.28,22.58],[120.24,22.70],[120.19,22.80],[120.17,22.93],[120.14,23.02],[120.06,23.10],[120.04,23.20],[120.10,23.32],[120.13,23.45],[120.15,23.58],[120.18,23.72],[120.25,23.83],[120.33,23.93],[120.40,24.05],[120.46,24.18],[120.53,24.30],[120.61,24.43],[120.69,24.57],[120.78,24.69],[120.87,24.77],[120.91,24.85],[121.00,25.00],[121.06,25.06],[121.20,25.11],[121.33,25.13],[121.40,25.16],[121.41,25.20],[121.46,25.27]].map(p => P(...p));

// 稜線 [x, z, 高度]
const RIDGES = [
  [[120,-190,11],[98,-150,22],[72,-130,34],[56,-100,42],[46,-74,42],[24,-30,44],[3,19,48],[-13,59,42],[-22,104,36],[-25,148,32],[-20,192,15],[-16,232,6]],
  [[100,-118,30],[74,-96,38],[50,-78,42]]
];
const COASTAL = [[95,-46,9],[75,14,13],[58,58,14],[41,96,8]];
const HILLS = [[89,-236,13,9],[10,-130,9,24],[28,-182,5,16],[-24,-28,7,14],[-34,40,8,16],[120,-214,7,10]];
export const RIVERS = [
  { w: 7, pts: [[34,-244],[46,-226],[46,-210],[48,-196],[51,-180],[74,-171],[98,-170.5],[116,-166]] },
  { w: 7, pts: [[46,-215],[64,-214.5],[79,-214],[79.5,-204],[80,-196]] },
  { w: 7, pts: [[-116,-22],[-90,-20],[-70,-18],[-49,-18],[-32,-19],[-20,-22]] },
  { w: 7, pts: [[-72,176],[-56,160],[-50.5,140],[-48,120],[-40,98]] }
];
const SETTLE = [[-115,85,1630],[-75,140,1690],[-75,25,1700],[-60,-55,1708],[-35,-85,1724],[5,-172,1726],[75,-195,1716],[-45,140,1704],[120,-165,1800],[6,-56,1826],[99,-60,1856],[35,120,1862],[-30,235,1850]];

export const DOM = { x0: -200, z0: -285, w: 410, d: 565 };
const zones = CHAPTERS.filter(c => !c.overview);

// --- 雜訊 ---
const hash = (x, y) => { let n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f*f*(3-2*f), v = g*g*(3-2*g);
  return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v; };
export const fbm = (x, y, o = 4) => { let a = .5, s = 0; for (let k = 0; k < o; k++) { s += a * noise(x, y); x = x*2.03+17; y = y*2.03+5; a *= .5; } return s; };
const ridged = (x, y) => { let a = .55, s = 0; for (let k = 0; k < 4; k++) { s += a * (1 - Math.abs(2*noise(x,y)-1)); x = x*2.1+3; y = y*2.1+9; a *= .48; } return s; };
const ss = (a, b, v) => { v = Math.min(1, Math.max(0, (v-a)/(b-a))); return v*v*(3-2*v); };
const mix = (a, b, t) => a + (b-a)*t;

function segDist(px, pz, a, b) {
  const dx = b[0]-a[0], dz = b[1]-a[1], t = Math.min(1, Math.max(0, ((px-a[0])*dx+(pz-a[1])*dz)/(dx*dx+dz*dz)));
  return [Math.hypot(px-a[0]-dx*t, pz-a[1]-dz*t), t];
}
function coastDist(x, z) {
  let d = 1e9, inside = false;
  for (let i = 0, j = COAST.length-1; i < COAST.length; j = i++) {
    const a = COAST[i], b = COAST[j];
    d = Math.min(d, segDist(x, z, a, b)[0]);
    if ((a[1] > z) !== (b[1] > z) && x < (b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]) inside = !inside;
  }
  return inside ? d : -d;
}
function ridgeH(x, z, line, sw, se, foot, fw, fe) {
  let best = 0;
  for (let i = 0; i < line.length-1; i++) {
    const a = line[i], b = line[i+1], [d, t] = segDist(x, z, a, b), h = mix(a[2], b[2], t), west = x < mix(a[0], b[0], t);
    const s = west ? sw : se, f = west ? fw : fe;
    best = Math.max(best, h*Math.exp(-((d/s)**2)) + foot*Math.exp(-((d/f)**2)));
  }
  return best;
}

export function rawHeight(x, z) {
  let d = coastDist(x, z) + (fbm(x*.09, z*.09, 3)-.45)*5;
  for (const c of zones) {                       // 確保地景腳下是陸地
    const dx = x-c.x, dz = z-c.z, r = Math.hypot(dx, dz);
    if (r < c.r+5 && !(c.port === 'w' && dx < -4)) d = Math.max(d, c.r+5-r);
  }
  if (d < 0) return Math.max(-9, d*.35);
  let h = 1.9*ss(0, 8, d) + fbm(x*.05, z*.05, 3)*.8*ss(4, 20, d);
  let m = Math.max(ridgeH(x, z, RIDGES[0], 25, 21, 12, 50, 28), ridgeH(x, z, RIDGES[1], 20, 18, 9, 30, 22));
  m += ridgeH(x, z, COASTAL, 6, 5.5, 0, 9, 9);
  for (const q of HILLS) m += q[2]*Math.exp(-(((x-q[0])**2+(z-q[1])**2)/(q[3]*q[3])));
  const basin = 1-ss(20, 42, Math.hypot((x-78)*.9, z+194)); // 臺北盆地
  m *= 1-basin*.93;
  m *= 1-.9*(1-ss(21, 33, Math.hypot(x-6, (z+56)*1.05))); // 埔里盆地：四面環山的平坦盆底
  { const r = Math.hypot(x-6, z+56); m += 13*Math.exp(-(((r-28)/5)**2))*ss(7, -6, x); } // 盆地西緣山丘，隔開平原
  m *= ss(-2, 16, d);
  const amp = ss(1.5, 12, m);
  h += m*(.62+.62*ridged(x*.035+4, z*.035)) * mix(.75, 1, amp) + amp*(fbm(x*.14, z*.14, 3)-.45)*5;
  return h;
}
const riverDist = (x, z) => { let m = 1e9; for (const r of RIVERS) for (let i = 0; i < r.pts.length-1; i++) m = Math.min(m, segDist(x, z, r.pts[i], r.pts[i+1])[0]-r.w/2); return m; };

export function heightAt(x, z) {
  let h = rawHeight(x, z);
  for (const c of zones) {
    const dx = x-c.x, dz = z-c.z, r = Math.hypot(dx, dz);
    if (r < c.r*1.9) {
      if (!(c.port === 'w' && dx < -4)) h = mix(h, c.h, 1-ss(c.r, c.r*(c.h > 5 ? 1.9 : 1.5), r));
      if (c.port === 'w' && dx < -3) h = mix(h, -2.6, ss(-3.4, -5.6, dx)*(1-ss(c.r+2, c.r*1.8, r)));
    }
  }
  const rd = riverDist(x, z);
  if (rd < 3 && h < 9) h = mix(h, -2.2, 1-ss(-1.5, 1.4, rd));
  return h;
}
// 中央山脈以東（蘭陽平原除外）：西部的拓墾不會翻山擴散過去
export function isEast(x, z) { if (z < -128 || z > 205) return false; const r = RIDGES[0]; for (let i = 1; i < r.length; i++) { const a = r[i-1], b = r[i], lo = Math.min(a[1], b[1]), hi = Math.max(a[1], b[1]); if (z >= lo && z <= hi) return x > a[0]+(b[0]-a[0])*(z-a[1])/((b[1]-a[1]) || 1); } return false; }
export function settleYear(x, z, h) {
  if (h > 13) return 2100;
  const E = isEast(x, z); let y = 2100; for (const s of SETTLE) if (!E || s[2] >= 1856) y = Math.min(y, s[2]+Math.hypot(x-s[0], z-s[1])*(s[2] > 1790 ? .9 : 1.05));
  if (Math.hypot(x-6, z+56) < 27) y = Math.max(y, 1862); // 埔里盆地：1870 年代開禁前，漢庄不成規模
  return y + (fbm(x*.07, z*.07, 2)-.4)*26 + Math.max(0, h-4)*7;
}

const NOISE_GLSL = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.2;}
`;

export async function createTerrain(low, tick) {
  const step = low ? 1.9 : 1.3, nx = Math.round(DOM.w/step)+1, nz = Math.round(DOM.d/step)+1, N = nx*nz;
  const pos = new Float32Array(N*3), aA = new Float32Array(N*4), aB = new Float32Array(N*3), H = new Float32Array(N);
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const k = j*nx+i, x = DOM.x0+i*step, z = DOM.z0+j*step, h = heightAt(x, z);
      H[k] = h; pos[k*3] = x; pos[k*3+1] = h; pos[k*3+2] = z;
      if (h < -3) continue;
      let yard = 0, near = 0;
      for (const c of zones) { const r = Math.hypot(x-c.x, z-c.z); yard = Math.max(yard, 1-ss(c.r*.35, c.r*.95, r)); near = Math.max(near, 1-ss(c.r*.8, c.r*1.15, r)); }
      const flat = ss(.9, 1.5, h)*(1-ss(4.5, 8, h));
      aA[k*4] = flat*(1-near); aA[k*4+1] = (settleYear(x, z, h)-1600)/300; aA[k*4+2] = yard; aA[k*4+3] = near;
      const n = (fbm(x*.06, z*.06, 2)-.45)*30;
      aB[k*3] = ss(2.2, 5, h)*(1-ss(13, 20, h))*ss(-108, -140, z+n);                       // 茶：北部丘陵
      aB[k*3+1] = (1-ss(5, 9, h))*ss(.5, 1.2, h)*ss(-6, 16, z+n)*(1-ss(-35, -15, x+n*.5)); // 糖：南部平原
      aB[k*3+2] = ss(9, 13, h)*(1-ss(28, 36, h))*(1-ss(10, 45, z+n))*(1-ss(70, 95, x+n));  // 樟腦：中北部山區
    }
    if (j % 60 === 0) await tick(j/nz);
  }
  const idx = [];
  for (let j = 0; j < nz-1; j++) for (let i = 0; i < nx-1; i++) {
    const a = j*nx+i, b = a+1, c = a+nx, d = c+1;
    if (Math.max(H[a], H[b], H[c], H[d]) < -5) continue;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aA', new THREE.BufferAttribute(aA, 4));
  g.setAttribute('aB', new THREE.BufferAttribute(aB, 3));
  g.setIndex(idx); g.computeVertexNormals();

  const U = { uYear: { value: 1684 }, uLayer: { value: 0 }, uOn: { value: new THREE.Vector3(1,1,1) }, uMix: { value: 0 },
    uEll: { value: [0,1,2,3].map(() => new THREE.Vector4(0,0,1,1)) }, uEllC: { value: [0,1,2,3].map(() => new THREE.Color()) } };
  const mat = new THREE.MeshStandardMaterial({ roughness: .95, metalness: 0 });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aA; attribute vec3 aB; varying vec4 vA; varying vec3 vB; varying vec3 vP; varying vec3 vNw;`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvA=aA; vB=aB; vP=position; vNw=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vA; varying vec3 vB; varying vec3 vP; varying vec3 vNw;
uniform vec3 uOn; uniform float uYear,uMix; uniform int uLayer; uniform vec4 uEll[4]; uniform vec3 uEllC[4];
${NOISE_GLSL}
vec3 S(float r,float g,float b){return pow(vec3(r,g,b),vec3(2.2));}`)
      .replace('#include <color_fragment>', `
vec2 p=vP.xz; float h=vP.y; float sl=1.-normalize(vNw).y;
float n1=fb(p*.12), n2=fb(p*.55+9.), n3=vn(p*3.1);
float yr=(uYear-1600.)/300.;
vec3 wild=mix(S(.50,.57,.33),S(.37,.48,.26),smoothstep(.3,.7,n1));
wild=mix(wild,S(.60,.58,.38),smoothstep(.55,.8,n2)*.45);
vec3 forest=mix(S(.17,.31,.20),S(.28,.42,.23),smoothstep(.25,.75,n2));
vec3 rock=mix(S(.45,.44,.40),S(.58,.56,.50),n2);
vec3 c=mix(wild,forest,smoothstep(3.5,10.,h+(n1-.5)*6.));
// 田地：旋轉網格＋逐格色相，依開墾年份出現
float an=floor(vn(p*.018)*4.)*.5; mat2 R=mat2(cos(an),-sin(an),sin(an),cos(an));
vec2 q=R*p/vec2(4.4,2.7); vec2 id=floor(q), f=fract(q); float rnd=h21(id);
vec3 fld=mix(S(.52,.63,.27),S(.70,.68,.34),smoothstep(.45,.75,rnd)); fld=mix(fld,S(.43,.58,.47),step(.82,rnd));
float bund=1.-smoothstep(.0,.07,min(min(f.x,1.-f.x)*1.4,min(f.y,1.-f.y)));
fld=mix(fld,S(.47,.44,.27),bund*.7); fld*=.93+.14*n3;
float on=vA.x*smoothstep(-.012,.012,yr-vA.y)*(1.-smoothstep(.7,.78,rnd*.4+n1*.8));
c=mix(c,fld,on);
c=mix(c,rock,smoothstep(.56,.8,sl+(n2-.5)*.25)*smoothstep(12.,26.,h));
c=mix(c,S(.62,.62,.54),smoothstep(44.,62.,h+n2*10.)*.6);
c=mix(c,mix(S(.66,.57,.41),S(.58,.50,.35),n2),vA.z*(.42+.4*n2));
c=mix(c,S(.83,.76,.58),1.-smoothstep(.55,1.25,h+(n2-.5)*.5));
c=mix(c,S(.45,.47,.38),1.-smoothstep(-.5,.1,h));
c*=.9+.2*n3*n2+.05;
if(uLayer==1){ float y=1600.+vA.y*300.; vec3 t=S(.55,.13,.10);
  if(y>1683.)t=S(.78,.27,.15); if(y>1722.)t=S(.90,.46,.20); if(y>1735.)t=S(.96,.66,.30); if(y>1795.)t=S(.98,.83,.50); if(y>1820.)t=S(.95,.92,.72);
  float a=step(y,uYear)*smoothstep(.5,1.,h)*(1.-smoothstep(13.,17.,h)); c=mix(c,t,a*.8*uMix); c=mix(c,vec3(dot(c,vec3(.33)))*.8,(1.-a)*.45*uMix); }
if(uLayer==2){ vec3 vB=vB*uOn; float a=max(vB.x,max(vB.y,vB.z)); c=mix(c,vec3(dot(c,vec3(.33)))*.85,(1.-a)*.5*uMix);
  c=mix(c,S(.16,.56,.34),vB.x*.78*uMix); c=mix(c,S(.90,.50,.63),vB.y*.78*uMix); c=mix(c,S(.42,.35,.80),vB.z*.78*uMix); }
if(uLayer==3){ for(int i=0;i<4;i++){ vec4 e=uEll[i]; float d=length((p-e.xy)/e.zw)+(n1-.5)*.35; float a=1.-smoothstep(.93,1.,d); float rim=smoothstep(.86,.93,d)*a;
  c=mix(c,uEllC[i],(a*.55+rim*.35)*step(.3,h)*(1.-smoothstep(12.,16.,h))*uMix); } }
diffuseColor.rgb=c;`);
  };
  const mesh = new THREE.Mesh(g, mat); mesh.receiveShadow = true; mesh.name = 'terrain';

  // 供海洋著色器判斷深淺的高程貼圖，並提供快速高度查詢
  const half = new Uint16Array(N); for (let k = 0; k < N; k++) half[k] = THREE.DataUtils.toHalfFloat(H[k]);
  const tex = new THREE.DataTexture(half, nx, nz, THREE.RedFormat, THREE.HalfFloatType);
  tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true;
  const sample = (x, z) => {
    const u = (x-DOM.x0)/step, v = (z-DOM.z0)/step, i = Math.floor(u), j = Math.floor(v);
    if (i < 0 || j < 0 || i >= nx-1 || j >= nz-1) return -9;
    const a = u-i, b = v-j, k = j*nx+i; return mix(mix(H[k], H[k+1], a), mix(H[k+nx], H[k+nx+1], a), b);
  };
  return { mesh, U, tex, sample };
}

export function createOcean(tex, sunDir) {
  const U = { t: { value: 0 }, hm: { value: tex }, sun: { value: sunDir }, dom: { value: new THREE.Vector4(DOM.x0, DOM.z0, DOM.w, DOM.d) },
    fogC: { value: new THREE.Color('#c9dbe2') }, fogN: { value: 520 }, fogF: { value: 1500 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `varying vec3 w; uniform float t,fogN,fogF; uniform sampler2D hm; uniform vec3 sun,fogC; uniform vec4 dom; ${NOISE_GLSL}
    float wv(vec2 p){ return vn(p*.35+vec2(t*.35,t*.2))*.55+vn(p*.9-vec2(t*.3,-t*.45))*.3+vn(p*2.3+vec2(t*.6,t*.5))*.15; }
    void main(){ vec2 p=w.xz; float dist=length(cameraPosition-w); vec2 uv=(p-dom.xy)/dom.zw; float h=-9.;
      if(uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.) h=texture2D(hm,uv).r;
      float e=.35, a=wv(p), k=1.1*exp(-dist*.006)+.10; vec3 n=normalize(vec3((a-wv(p+vec2(e,0.)))*k/e,1.,(a-wv(p+vec2(0.,e)))*k/e));
      vec3 v=normalize(cameraPosition-w); float fr=pow(1.-max(dot(n,v),0.),4.);
      float dep=clamp(-h/7.,0.,1.);
      vec3 shallow=vec3(.16,.42,.42), deep=vec3(.018,.115,.19);
      vec3 c=mix(shallow,deep,smoothstep(0.,.9,dep+(fb(p*.02)-.5)*.25));
      c=mix(c,vec3(.52,.68,.76),fr*.65);
      float sp=pow(max(dot(reflect(-sun,n),v),0.),140.); c+=vec3(1.,.93,.78)*sp*.8;
      float band=sin(h*5.5+t*1.3+fb(p*.3)*5.); float foam=smoothstep(-1.7,-.05,h)*smoothstep(.35,.95,band*.5+.5+(vn(p*1.7+t*.2)-.5)*.5);
      foam=max(foam*.55,smoothstep(-.35,-.02,h)*.75*step(.35,vn(p*2.5-t*.3)+.2)); c=mix(c,vec3(.9,.95,.94),foam*.8);
      float al=mix(.66,.97,smoothstep(0.,.35,dep)); al=max(al,foam);
      float fg=smoothstep(fogN,fogF,dist); c=mix(c,fogC,fg); gl_FragColor=vec4(c,max(al,fg));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3600, 3600).rotateX(-Math.PI/2), m);
  mesh.renderOrder = 1;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(3600, 3600).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({ color: '#0e3a48' }));
  floor.position.y = -9.2;
  return { mesh, floor, U };
}

// 福建沿岸（距離縮短的示意地形）
export function createFujian() {
  const w = 120, d = 460, g = new THREE.PlaneGeometry(w, d, 60, 190).rotateX(-Math.PI/2), p = g.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), e = (w/2-22)+ (fbm(z*.03+9, 3, 3)-.5)*46-x, edge = ss(0, 30, d/2-Math.abs(z));
    const h = Math.min(e*.2, 2)*edge-3*(1-edge)+ss(10, 60, e)*edge*ridged(x*.03, z*.03)*17; p.setY(i, h);
    const c = new THREE.Color(h < .8 ? '#cdbd90' : h < 5 ? '#8a9a5c' : '#5d7a52').offsetHSL(0, 0, (hash(x, z)-.5)*.04); col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); m.position.set(-365, 0, -90); return m;
}

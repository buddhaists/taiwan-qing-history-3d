// 清代港市街屋與文物：依歷史照片、老街調查與博物館藏品重建
import * as THREE from 'three';
import * as B from './builders.js';
import { Kit, R, roofGeo, gableGeo, sign } from './kit.js';

const PI = Math.PI, C = B.COL, T2 = ['#8a5a36','#7a4c2c','#95653f','#6f4427'], RED = '#8e2f24';
// 兩面都看得見的招牌，避免背面文字左右顛倒
export function board(text, w, h, o = {}) { const g = new THREE.Group(); for (const s of [0,1]) { const m = sign(text, w, h, o); m.rotation.y = s*PI; m.position.z = s ? -.03 : .03; m.castShadow = true; g.add(m); } return g; }
const planks = (q, w, h, x, y, z, n = Math.round(w/.3), d = .06) => { for (let i = 0; i < n; i++) q.box('wood', T2[(i*7+(x*3|0)+9)%4], w/n-.012, h, d, x-w/2+(i+.5)*w/n, y, z); };
// 麻袋：圓滑的袋身與紮口
export function sacks(q, x, z, nx, nz, ny, c = ['#c9b68a','#b8a06c','#d2c197']) { for (let y = 0; y < ny; y++) for (let i = 0; i < nx-y*.5; i++) for (let j = 0; j < nz; j++) { const X = x+(i+y*.5)*.8+R(.05,-.05), Y = .26+y*.42, Z = z+j*.6, k = c[(i+j+y)%3], g = new THREE.SphereGeometry(.4, 12, 8); g.scale(1.08, .66, .78); g.computeVertexNormals(); q.add('thatch', k, g, X, Y, Z, 0, R(.3,-.3)); q.rod('thatch', k, .07, [X+.38,Y+.02,Z], [X+.5,Y+.06,Z], 7); } }
const jar = (q, x, y, z, s = 1, c = '#6a4a33') => { q.sph('tile', c, .26*s, x, y+.27*s, z, 1, 1.12, 1, 2); q.cyl('tile', c, .15*s, .17*s, .1*s, x, y+.5*s, z, 12); q.cyl('cloth', '#b8402f', .17*s, .17*s, .05*s, x, y+.58*s, z, 12); };
const basket = (q, x, y, z, c, r = .34) => { q.cyl('thatch', '#b0904f', r, r*.8, .32, x, y, z, 14); q.sph('cloth', c, r*.88, x, y+.3, z, 1, .42, 1, 2); };
const shelf = (q, f) => { q.box('wood', '#5d3a22', 3.1, 2.15, .08, .1, .28, -3.18); for (const y of [.75,1.25,1.75,2.25]) { q.box('wood', '#77502f', 3.1, .05, .46, .1, y, -2.95); f(y); } for (const x of [-1.42,.1,1.62]) q.box('wood', '#77502f', .06, 2.15, .46, x, .28, -2.95); };
// 各行業的店內陳設
const SHOP = {
  rice: q => { for (let i = 0; i < 3; i++) { const x = -.45+i*.85; q.cyl('wood', '#a5794a', .38, .33, .52, x, .28, -.95, 16); q.cyl('wood', '#5d3a22', .385, .385, .05, x, .42, -.95, 16); q.sph('cloth', ['#efe7d2','#d9b777','#e6d3a4'][i], .35, x, .8, -.95, 1, .42, 1, 2); } q.box('wood', '#9a6f42', .26, .2, .26, .4, .86, -.9, .4); sacks(q, -.2, -2.75, 3, 1, 3); },
  cloth: q => { const P = ['#2f4f80','#a33b48','#e6dcc2','#4f7d5b','#c99a3c','#46506a','#7d3f5e']; shelf(q, y => { for (let i = 0; i < 9; i++) q.cyl('cloth', P[(i*3+y*4|0)%7], .1, .1, .42, -1.26+i*.33, y+.02, -2.93, 10, PI/2); }); for (let i = 0; i < 4; i++) q.cyl('cloth', P[(i*2)%7], .1, .1, .9, -.2+i*.32, .88, -1.02, 10, PI/2); q.box('wood', '#7a4f2f', 2.1, .6, .9, .35, .28, -1); },
  med: q => { q.box('wood', '#5d3a22', 3.1, 2.15, .42, .1, .28, -3); for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { q.box('wood', '#8a5c36', .3, .29, .03, -1.27+i*.342, .36+j*.34, -2.77); q.sph('metal', '#c9a24a', .025, -1.27+i*.342, .5+j*.34, -2.74, 1, 1, 1, 0); } for (let i = 0; i < 4; i++) jar(q, -.3+i*.45, .98, -1.1, .55, ['#e6e2d4','#5b7fa0'][i%2]); q.box('wood', '#7a4f2f', 2.1, .7, .6, .35, .28, -1.05); },
  sugar: q => { for (let i = 0; i < 4; i++) { const x = -.6+i*.62; q.cyl('tile', '#a8623c', .29, .06, .62, x, .62, -1, 14); q.cyl('cloth', ['#8a5a2c','#c99a5b','#f0e6cc','#c99a5b'][i], .26, .26, .06, x, 1.2, -1, 14); q.cyl('tile', '#6a4a33', .25, .22, .4, x, .28, -1, 14); } sacks(q, -.3, -2.7, 3, 1, 2, ['#c8ad74','#b9955a','#d6c08c']); },
  incense: q => { shelf(q, y => { for (let i = 0; i < 8; i++) q.cyl('cloth', i%3 ? '#a8322a' : '#d8a93a', .11, .11, .34, -1.22+i*.37, y+.05, -2.93, 8); }); for (let i = 0; i < 9; i++) { q.cyl('wood', '#c9a063', .07, .05, .62, -.5+i*.2, .88, -1, 7); q.cyl('cloth', '#b8352a', .08, .07, .2, -.5+i*.2, 1.42, -1, 7); } q.box('wood', '#7a4f2f', 2.1, .6, .7, .35, .28, -1); },
  jars: q => { for (let i = 0; i < 4; i++) jar(q, -.6+i*.66, .28, -.9, 1+(i%2)*.18, ['#6a4a33','#8a5a3a','#4c5b4a','#7a4630'][i]); shelf(q, y => { for (let i = 0; i < 6; i++) jar(q, -1.1+i*.48, y+.05, -2.92, .58, ['#6a4a33','#59768e','#d9d2be'][(i+(y*4|0))%3]); }); },
  dye: q => { for (const x of [-.4,.7]) { q.cyl('wood', '#6b4a2e', .48, .44, .7, x, .28, -1.3, 18); q.cyl('cloth', '#1f3563', .44, .44, .03, x, .95, -1.3, 18); } for (let i = 0; i < 4; i++) { q.rod('wood', '#9a7a48', .025, [-1.5,2.5,-2.9+i*.4], [1.5,2.5,-2.9+i*.4], 5); q.box('cloth', ['#2b4a86','#3d5f9c','#1f3563','#6f8cbc'][i], .85, 1.5, .02, -.75+i*.5, 1, -2.9+i*.4); } },
  dry: q => { const P = ['#8a4b2c','#d3a14a','#4b3a2c','#b9693d','#e5d9b6','#5e6b3a']; for (let i = 0; i < 6; i++) basket(q, -.55+(i%3)*.8, .28+(i < 3 ? .42 : 0), i < 3 ? -1.55 : -.85, P[i]); q.box('wood', '#7a4f2f', 2.5, .42, .7, .25, .28, -1.55); shelf(q, y => { for (let i = 0; i < 5; i++) q.box('wood', i%2 ? '#a5794a' : '#8e3a2c', .4, .28, .3, -1.05+i*.58, y+.05, -2.93); }); },
  wood: q => { for (let i = 0; i < 9; i++) q.rod('wood', ['#b98c58','#a5763f','#c59b66'][i%3], .09, [-1.2+i*.3,.3,-3], [-1.25+i*.3,2.6,-3.1], 8); for (let i = 0; i < 3; i++) { q.cyl('wood', '#b98c58', .34, .28, .45, -.3+i*.75, .28, -1, 14); q.cyl('wood', '#5d3a22', .345, .345, .04, -.3+i*.75, .55, -1, 14); } q.add('thatch', '#a8854c', new THREE.TorusGeometry(.3, .08, 6, 16), .4, 1, -2.4, PI/2); },
  guild: q => { q.box('wood', '#6b2a1f', 2.9, 2.2, .07, .1, .45, -3.15); q.box('cloth', '#d8c89c', .75, 1.5, .03, .1, .95, -3.09); for (const s of [-1,1]) q.box('cloth', '#b8352a', .26, 1.5, .03, .1+s*.66, .95, -3.09); q.box('wood', '#4b2417', 1.9, .08, .6, .1, 1.1, -2.7); for (const x of [-.75,.95]) q.box('wood', '#4b2417', .08, .82, .5, x, .28, -2.7); for (const s of [-1,1]) q.cyl('glow', '#f2c36a', .05, .07, .24, .1+s*.6, 1.18, -2.7, 8); q.cyl('metal', '#8a6a2c', .13, .09, .16, .1, 1.18, -2.7, 12); for (const s of [-1,1]) { q.box('wood', '#5b2c1c', .5, .06, .5, .1+s*1.15, .72, -1.5); q.box('wood', '#5b2c1c', .06, .62, .5, .1+s*1.38, .74, -1.5); for (const a of [-.2,.2]) for (const b of [-.2,.2]) q.box('wood', '#4b2417', .05, .45, .05, .1+s*1.15+a, .28, -1.5+b); } }
};
const KIND = { 米:'rice', 布:'cloth', 繡:'cloth', 藥:'med', 糖:'sugar', 香:'incense', 金:'incense', 陶:'jars', 油:'jars', 茶:'jars', 錫:'jars', 染:'dye', 南北:'dry', 糕:'dry', 船:'wood', 杉:'wood', 木:'wood', 扇:'cloth', 泉:'guild', 廈:'guild', 北:'guild', 南郊:'guild' };
const kindOf = n => n.includes('郊') && !/[糖布米]/.test(n) ? 'guild' : KIND[Object.keys(KIND).find(k => n.startsWith(k))] || 'dry';

// 一間店屋：店面在 z=0，向 -z 依序是店、天井、後落。st：fu 府城、lk 鹿港、bk 艋舺
export function shophouse(q, name, st, w, i, { rear = false, low = false } = {}) {
  const g = new THREE.Group(), two = st === 'fu' || (st === 'bk' ? i%3 === 1 : true), rc = st === 'bk' ? 1.9 : 0, d = 6.2+rc, hv = [0,.22,-.12,.3,.08,-.2,.16][(i*5+name.length)%7], H = (st === 'fu' ? 5 : two ? 4.9 : 3.4)+hv, br = ['#a9573d','#96492f','#b56a4c','#a4553c','#8f4b38'][(i*3)%5], lime = '#d8cfba', k = kindOf(name), fh = 2.72;
  // 共同壁、台基與地坪
  for (const s of [-1,1]) { q.box('brickS', br, .2, H, d, s*(w/2-.1), 0, -d/2); }
  q.box('stone', C.granite, w-.06, .28, d, 0, 0, -d/2); q.box('stone', '#cfc8b8', w-.5, .14, .34, 0, 0, .15);
  q.box('brickS', br, w, H, .2, 0, 0, -d+.1);
  q.at(0, 0, -rc, 0, a => { // 店內
    a.box('wood', '#3b2618', w-.4, .1, 3.3, 0, fh, -1.7); a.box('wood', '#4d3120', w-.4, fh-.28, .08, 0, .28, -3.3); a.box('cloth', '#35507c', .8, 1.5, .03, -w/2+.75, .85, -3.22); for (const x of [-w*.25,0,w*.25]) a.rod('wood', '#5d3a22', .07, [x,fh-.08,-3.2], [x,fh-.08,0], 6);
    SHOP[k](a); if (k !== 'guild') { a.box('wood', RED, .55, .92, 1.5, -w/2+.62, .28, -1.7); a.box('wood', '#3f2819', .66, .06, 1.62, -w/2+.62, 1.2, -1.7); a.box('wood', '#6b4326', .22, .04, .4, -w/2+.62, 1.26, -1.5); for (let j = 0; j < 7; j++) a.rod('wood', '#2b1a10', .022, [-w/2+.54,1.33,-1.66+j*.053], [-w/2+.7,1.33,-1.66+j*.053], 5); }
    a.cyl('glow', '#f0a04a', .1, .13, .22, .55, 2.2, -2, 8);
    // 可拆卸的門板：白天收在兩側
    a.box('stone', '#bdb5a4', w-.5, .1, .24, 0, .28, 0); planks(a, .62, 2.25, -w/2+.56, .36, -.06, 2); planks(a, .62, 2.25, w/2-.56, .36, -.06, 2); a.box('wood', C.woodD, w-.3, .2, .24, 0, fh-.24, 0);
  });
  if (st === 'fu') { // 木造立面，二樓中央落地門用來吊貨
    for (const s of [-1,1]) q.box('wood', '#5d3a22', .2, H, .22, s*(w/2-.2), 0, .02); const sw = (w-.5-1.25)/2;
    for (const s of [-1,1]) { planks(q, sw, H-fh-.1, s*(1.25/2+sw/2), fh+.1, .02); q.box('wood', '#5d3a22', .1, 1.95, .14, s*.66, fh+.1, .04); q.box('wood', i%2 ? '#9a3a2a' : '#7a4c2c', .62, 1.85, .06, s*1.02, fh+.12, .28, -s*.9); q.box('wood', '#4b2f1d', sw*.55, .62, .05, s*(1.25/2+sw*.55), fh+.95, .08); for (let j = -2; j <= 2; j++) q.box('wood', '#a5794a', .035, .6, .05, s*(1.25/2+sw*.55)+j*.1, fh+.96, .1); }
    q.box('wood', '#1c120b', 1.25, 1.9, .05, 0, fh+.12, -.6); q.at(0, fh+.05, -.28, 0, a => sacks(a, -.35, 0, 2, 1, 1)); q.box('wood', '#5d3a22', w-.3, .18, .2, 0, fh+2.02, .04); q.box('wood', '#5d3a22', w-.3, .14, .3, 0, fh-.02, .08);
    q.rod('wood', '#4b2f1d', .07, [0,H-.14,-.6], [0,H-.14,1.1], 7); q.add('wood', '#7a5433', new THREE.TorusGeometry(.13, .04, 6, 14), 0, H-.36, 1, 0, PI/2); q.box('wood', '#6b4a2e', w, .07, 1, 0, fh-.16, .48, 0, .2);
  }
  if (st === 'lk') { // 磚柱店面，亭頂之上有磚造半樓與花磚窗
    for (const s of [-1,1]) { q.box('brickS', br, .42, H, .46, s*(w/2-.21), 0, .03); q.box('stone', C.granite, .48, .75, .52, s*(w/2-.21), 0, .03); } q.box('brickS', br, w-.8, H-fh-.1, .22, 0, fh+.1, .02); q.box('plaster', lime, w, .1, .5, 0, H-.06, .04); q.box('plaster', lime, w-.8, .07, .28, 0, fh+.16, .06);
    for (const s of [-1,1]) { const x = s*w*.22; q.box('wood', '#1f1610', .95, .95, .05, x, 3.45, .13); for (let j = -3; j <= 3; j++) q.cyl('stone', i%2 ? '#4f8f78' : '#d9cfb4', .048, .048, .95, x+j*.135, 3.45, .17, 7); q.box('plaster', lime, 1.15, .08, .14, x, 3.37, .15); q.box('plaster', lime, 1.15, .08, .14, x, 4.42, .15); }
  }
  if (st === 'bk') { // 亭仔腳：磚柱平梁，店門後退一步架；簷口以磚層層出挑（火庫起）
    for (const s of [-1,1]) { q.box('brickS', br, .46, 2.7, .46, s*(w/2-.23), 0, -.23); q.box('stone', C.granite, .52, .8, .52, s*(w/2-.23), 0, -.23); } q.box('wood', '#5d3a22', w-.2, .3, .3, 0, 2.62, -.23); q.box('wood', '#6b4a30', w-.3, .08, 1.9, 0, 2.9, -1); q.box('brickS', br, w, H-2.95, .3, 0, 2.95, -.2);
    if (two) for (const s of [-1,1]) { const x = s*w*.22; q.box('wood', '#1f1610', .9, 1.05, .05, x, 3.45, -.03); q.box('wood', '#7a4c2c', .42, 1.05, .05, x-s*.62, 3.45, .06, s*.5); for (let j = -2; j <= 2; j++) q.box('wood', '#9a6f42', .04, 1.05, .05, x+j*.18, 3.45, .01); }
    for (let j = 0; j < 3; j++) q.box('brickS', br, w, .09, .3+j*.14, 0, H-.27+j*.09, -.2+j*.07);
  }
  if (st !== 'lk' && i%2) { const Z = st === 'fu' ? .5 : -.5, Y = st === 'fu' ? 1.95 : 2.05, X = -w/2+.55; q.cyl('glow', '#d8432c', .17, .17, .4, X, Y, Z, 12); for (const y of [Y-.04,Y+.4]) q.cyl('wood', '#b98a35', .1, .1, .05, X, y, Z, 8); q.rod('wood', '#3f2819', .012, [X,Y+.42,Z], [X,Y+.72,Z], 4); }
  // 屋頂與馬背山牆
  const roof = (z, dd, h, rise, c) => { q.add('tile', c, roofGeo(w-.12, dd, rise, 0), 0, h-.06, z, 0, 0, 0, true); q.rod('plaster', '#b9694a', .11, [-w/2+.1,h+rise,z], [w/2-.1,h+rise,z], 6); for (const s of [-1,1]) { q.add('brickS', br, gableGeo(dd, rise+.16, .2), s > 0 ? w/2-.2 : -w/2, h-.02, z); let p = null; for (let j = 0; j <= 8; j++) { const v = j/8, t = 1-Math.abs(2*v-1), y = [s*(w/2-.1), h+.16+(rise+.1)*(t*.72+t*t*.28), z+(v-.5)*dd]; if (p) q.rod('plaster', lime, .1, p, y, 5); p = y; } } };
  const tc = ['#a8553a','#8f5240','#b56a4c','#84493a','#9d6148'][(i*3+1)%5]; roof(-d/2+.25, d+(st === 'fu' ? 1.3 : .8), H, 1.25, tc);
  if (st === 'lk') { q.box('wood', '#5d3a22', 1, .28, .8, 0, H+.75, -d*.2, 0, .32); q.box('metal', '#b9cdd0', .86, .05, .68, 0, H+1.02, -d*.2, 0, .32); } // 屋面天窗
  // 天井與後落
  const z2 = -d-2.3, d2 = 4.6, H2 = 3.1+[0,.5,-.2,.25,.9][(i*2)%5]; if (!low || rear) { for (const s of [-1,1]) q.box('brickS', br, .2, 2.5, 2.4, s*(w/2-.1), 0, -d-1.15); q.box('brickS', '#a4644a', w-.4, .1, 2.4, 0, 0, -d-1.15); if (i%2) jar(q, .9, .1, -d-1.1, 1.3); }
  q.box('brickS', br, w, H2, d2, 0, 0, z2-d2/2); roof(z2-d2/2, d2+.9, H2, 1, tc);
  if (rear) { q.box('wood', '#2a1a10', 1.5, 2.2, .05, 0, .2, z2-d2-.02); for (const s of [-1,1]) q.box('wood', RED, .75, 2.1, .05, s*1.1, .2, z2-d2-.1); q.box('wood', '#5d3a22', 1.8, .16, .2, 0, 2.36, z2-d2-.05); for (let j = 0; j < 4; j++) q.box('stone', '#b9b2a1', 1.9, .22, .42, 0, -.06-j*.24, z2-d2-1.75-j*.36); }
  const vs = st === 'lk' ? .62 : .78;
  if (k === 'guild' || name.includes('郊')) { const m = sign(name, 1.7, .56, { bg:'#1d1510', fg:'#e6bf58' }); m.position.set(0, st === 'fu' ? 2.9 : 2.95, st === 'bk' ? .02 : st === 'fu' ? .62 : .2); g.add(m); }
  const m = board(name, .5, name.length > 2 ? 1.6 : 1.3, { vertical:true, bg:i%3 === 1 ? '#20180f' : i%3 ? '#6d1f1a' : '#3c2a14' }); m.rotation.y = PI/2; m.position.set(w/2-.32, st === 'bk' ? 1.95 : 2, vs*.72+.1); g.add(m); return g;
}
export const houseDepth = st => st === 'bk' ? 15 : 13.1;

// 鹿港街路亭：四點金柱撐起亭頂，平頂與斜頂相接，鋪方形尺磚並留天窗
export function pavilion(k, w, L, i, hole) {
  const x = w/2-.12, flat = i%4 === 2, e = 3.5, r = flat ? 3.72 : 4.55, tl = ['#a65c40','#b87253','#8f4c36','#ad6448'];
  for (const s of [-1,1]) for (const z of [-L/2+.1,L/2-.1]) { k.cyl('wood', '#5b3320', .105, .12, e, s*x, 0, z, 9); k.cyl('stone', '#b5aea0', .2, .22, .2, s*x, 0, z, 12); }
  for (const z of [-L/2+.1,L/2-.1]) { k.rod('wood', '#6b3d26', .11, [-x,e-.08,z], [x,e-.08,z], 8); k.rod('wood', '#6b3d26', .08, [-x,e-.55,z], [x,e-.55,z], 7); if (!flat) { for (const s of [-1,1]) { k.cyl('wood', '#8a4a2e', .1, .13, .42, s*x*.5, e, z, 8); k.rod('wood', '#5b3320', .06, [s*x,e+.02,z], [0,r-.06,z], 6); } k.rod('wood', '#6b3d26', .08, [-x*.5,e+.45,z], [x*.5,e+.45,z], 7); k.cyl('wood', '#8a4a2e', .1, .12, r-e-.5, 0, e+.45, z, 8); } for (const s of [-1,1]) k.box('wood', '#9c6a2e', .42, .3, .08, s*(x-.3), e-.45, z); }
  for (const t of flat ? [-1,-.5,0,.5,1] : [-1,-.5,0,.5,1]) k.rod('wood', '#70452b', .065, [t*x,flat ? e+.08 : e+(r-e)*(1-Math.abs(t))-.02,-L/2], [t*x,flat ? e+.08 : e+(r-e)*(1-Math.abs(t))-.02,L/2], 6);
  const n = Math.round(L/.5), m = 5, a = flat ? 0 : Math.atan((r-e)/(w/2)), sl = Math.hypot(w/2, flat ? 0 : r-e);
  for (const s of [-1,1]) for (let p = 0; p < m; p++) for (let j = 0; j < n; j++) { const u = (p+.5)/m, z = -L/2+(j+.5)*L/n; if (hole && Math.abs(z) < .85 && (s < 0 ? u < .55 : u < .15)) continue; k.box('plaster', tl[(p*5+j*3+i)%4], sl/m-.006, .07, L/n-.006, s*u*w/2, (flat ? e+.16 : e+(r-e)*(1-u))+.06, z, 0, 0, -s*a); }
  if (!flat) for (const z of hole ? [[-L/2,-.9],[.9,L/2]] : [[-L/2,L/2]]) k.rod('plaster', '#d3c7ae', .1, [0,r+.16,z[0]], [0,r+.16,z[1]], 7);
  if (hole) for (const z of [-.9,.9]) k.rod('wood', '#5b3320', .06, [.4,flat ? e+.3 : r-.1,z], [-w*.29,flat ? e+.3 : r-(r-e)*.55+.16,z], 6);
}
// 街面：鹿港方磚交丁鋪；府城、艋舺石板
export function paving(k, kind, w, z0, z1, mid) {
  if (kind === 'lk') { const s = .44, n = Math.round(w/s), c = ['#a9583d','#9d4f37','#b4664a','#934a35','#ab6045']; for (let z = z0, r = 0; z < z1; z += s, r++) for (let i = 0; i <= n; i++) { const a = Math.max(0, i-(r%2)*.5)*w/n, b = Math.min(n, i+1-(r%2)*.5)*w/n; if (b-a < .05) continue; k.box('plaster', c[(i*7+r*11+(i*r)%3)%5], b-a-.022, .07, s-.022, mid(z)-w/2+(a+b)/2, -.02+R(.006), z+s/2); } }
  else { const c = kind === 'fu' ? ['#a39d8d','#b0a999','#979182','#a8a08c'] : ['#8f8c84','#9d9a90','#86837c','#a5a196']; for (let z = z0, r = 0; z < z1; z += .72, r++) { let x = -w/2, i = 0; while (x < w/2-.05) { let d = Math.min(w/2-x, .75+((r*5+i*3)%4)*.22); if (w/2-x-d < .35) d = w/2-x; k.box('plaster', c[(r*3+i*5)%4], d-.03, .07, .69, mid(z)+x+d/2, -.02+R(.008), z+.36); x += d; i++; } } }
}
// 竹筏（排仔）：五條港與淡水河常見的平底水運工具
export function raft(cargo = true) { const k = new Kit(); for (let i = 0; i < 8; i++) k.rod('wood', ['#b7a055','#a08a4c','#c2ad66'][i%3], .1, [-2.6,.1+(i%2)*.02,-.72+i*.205], [2.5,.12,-.72+i*.205], 7); for (const x of [-1.9,0,1.8]) k.rod('wood', '#7d6433', .05, [x,.24,-.8], [x,.24,.8], 5); if (cargo) sacks(k, -.9, -.32, 3, 2, 1); return k.build(); }
export function logs(k, x, z, n, L = 7, ry = 0) { k.at(x, 0, z, ry, q => { for (let a = 0; a < 4; a++) for (let b = 0; b < n-a; b++) { const c = ['#a87f50','#97703f','#b98f5f','#8a6338'][(a*3+b)%4], r = .26+((a+b)%3)*.03, y = .28+a*.5, Z = (b-(n-a)/2)*.6; q.rod('wood', c, r, [((a*5+b*3)%4)*.18-L/2,y,Z], [((a*5+b*3)%4)*.18+L/2,y,Z], 10); for (const s of [-1,1]) q.add('cloth', '#d3b07c', new THREE.CylinderGeometry(r*.86, r*.86, .03, 12).rotateZ(PI/2), ((a*5+b*3)%4)*.18+s*L/2, y, Z); } }); }
// 隨光斜下的光束：天窗透進街內的日光
export function shaft(x0, x1, z0, z1, y, sun, half) { const P = [], top = [[x0,z0],[x1,z0],[x1,z1],[x0,z1]], dx = -sun.x/sun.y, dz = -sun.z/sun.y, m = Math.min(y, ...[x0,x1].map(x => dx > 0 ? (half-x)/dx : dx < 0 ? (half+x)/-dx : y)), bot = top.map(([x, z]) => [x+dx*m, z+dz*m]), V = [], A = []; for (let i = 0; i < 4; i++) { const j = (i+1)%4, a = [top[i][0],y,top[i][1]], b = [top[j][0],y,top[j][1]], c = [bot[i][0],y-m,bot[i][1]], d = [bot[j][0],y-m,bot[j][1]]; V.push(...a,...c,...b,...b,...c,...d); A.push(1,0,1,1,0,0); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(A, 1)); return new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent:true, depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending, vertexShader:'attribute float k; varying float K; void main(){K=k; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader:'varying float K; void main(){ gl_FragColor=vec4(1.,.86,.62,.02+.1*K); }' })); }

// --- 文物 ---
const table = (k, w = 1.3, d = .7, h = .82) => { k.box('wood', '#5b2c1c', w, .07, d, 0, h-.07, 0); for (const a of [-1,1]) for (const b of [-1,1]) k.box('wood', '#4b2417', .07, h-.07, .07, a*(w/2-.07), 0, b*(d/2-.07)); k.box('wood', '#4b2417', w-.15, .08, .04, 0, h-.2, d/2-.07); return h; };
const coin = (k, x, y, z, rx = 0, c = '#d3d0c6') => { k.cyl('metal', c, .075, .075, .014, x, y, z, 22, rx); k.cyl('metal', '#8f8d86', .058, .058, .017, x, y-.001, z, 18, rx); k.cyl('metal', c, .05, .05, .02, x, y-.002, z, 18, rx); };
export const RELIC = {
  scale() { const k = new Kit(), h = table(k); // 戥秤：細桿、銅盤、鐘形秤錘，旁為琵琶形木盒
    k.rod('wood', '#4b2417', .02, [-.42,h,0], [-.42,h+.52,0], 7); k.cyl('wood', '#4b2417', .1, .12, .03, -.42, h, 0, 14); k.rod('wood', '#4b2417', .016, [-.42,h+.5,0], [-.18,h+.5,0], 6); k.rod('cloth', '#7a4a8a', .005, [-.2,h+.5,0], [-.2,h+.4,0], 4); k.rod('plaster', '#f0e8d2', .012, [-.34,h+.41,0], [.42,h+.38,0], 8); for (let i = 0; i < 16; i++) k.cyl('cloth', '#2b1a10', .0135, .0135, .004, -.1+i*.032, h+.396, 0, 8, 0, PI/2);
    for (let i = 0; i < 3; i++) { const a = i*2.09; k.rod('cloth', '#7a4a8a', .004, [-.33,h+.41,0], [-.33+Math.cos(a)*.1,h+.14,Math.sin(a)*.1], 3); } k.cyl('metal', '#c9963c', .115, .09, .022, -.33, h+.125, 0, 22); k.sph('metal', '#d9d9d2', .03, -.33, h+.155, 0, 1.3, .6, 1); k.rod('cloth', '#b8352a', .005, [.12,h+.39,0], [.12,h+.27,0], 3); k.cyl('metal', '#c8c8c0', .022, .04, .075, .12, h+.2, 0, 12); k.box('wood', '#7a3b22', .55, .05, .17, .28, h, .18, .2); k.sph('wood', '#7a3b22', .12, .0, h+.03, .235, 1, .25, 1, 2); return k.build(); },
  coins() { const k = new Kit(), h = table(k); k.box('cloth', '#8e2f2f', .95, .012, .5, 0, h, 0); for (let i = 0; i < 5; i++) for (let j = 0; j < 6-i; j++) coin(k, -.34+i*.17, h+.012+j*.016, -.1+(i%2)*.03, 0, ['#d3d0c6','#c5c1b5'][j%2]); for (let i = 0; i < 6; i++) coin(k, -.36+i*.145, h+.012, .12+(i%2)*.06); coin(k, .36, h+.16, -.14, PI/2-.25); k.box('wood', '#4b2417', .2, .05, .1, .36, h, -.14); k.box('cloth', '#35507c', .3, .035, .22, .36, h, .1, .3); k.box('cloth', '#efe5cc', .28, .03, .2, .36, h+.004, .1, .3); return k.build(); },
  steel() { const k = new Kit(); // 公秤：大桿秤吊在三腳木架，配石製秤錘
    const P = [[-.75,0,-.5],[.75,0,-.5],[0,0,.75]]; for (const p of P) k.rod('wood', '#8a6338', .05, p, [0,2.5,0], 8); k.rod('thatch', '#a8854c', .03, [0,2.42,0], [0,1.95,0], 6); k.rod('wood', '#4b2417', .035, [-.45,1.92,0], [1.15,1.84,0], 9); for (let i = 0; i < 14; i++) k.cyl('metal', '#d7b04f', .037, .037, .01, -.1+i*.08, 1.896-i*.004, 0, 8, 0, PI/2); k.rod('metal', '#3a3a3a', .02, [-.4,1.9,0], [-.4,1.5,0], 6); k.sph('cloth', '#cbb98c', .36, -.4, 1.12, 0, .95, 1.15, .95, 2); k.cyl('thatch', '#8d7443', .1, .07, .12, -.4, 1.46, 0, 10);
    k.rod('thatch', '#a8854c', .02, [.72,1.86,0], [.72,1.5,0], 5); k.sph('stone', '#8f8b80', .17, .72, 1.34, 0, 1, 1.15, .9, 2); for (const [x, z, s] of [[.55,.5,1],[.9,.35,.8],[.35,.85,.65]]) { k.sph('stone', '#98948a', .2*s, x, .18*s, z, 1, 1, .9, 2); k.cyl('stone', '#827e74', .05*s, .07*s, .1*s, x, .33*s, z, 8); } k.box('wood', '#9a6f42', .42, .34, .42, -.75, 0, .55, .3); k.box('cloth', '#efe6cf', .36, .03, .36, -.75, .32, .55, .3); const g = k.build(), a = sign('公斗', .3, .2, { bg:'#9a6f42', fg:'#2b1a10', border:null }); a.position.set(-.69,.17,.757); a.rotation.y = .3; g.add(a); return g; },
  rules() { const k = new Kit(), h = table(k, 1.5); k.box('cloth', '#35507c', .5, .03, .36, -.3, h, .05, .08); for (const s of [-1,1]) k.box('cloth', '#f1e8d0', .23, .025, .32, -.3+s*.12, h+.025, .05-s*.01, .08, 0, -s*.06); for (let i = 0; i < 9; i++) k.box('cloth', '#3a3028', .006, .003, .24-(i%3)*.05, -.5+i*.05, h+.052, .04, .08); k.box('wood', '#4b2417', .5, .04, .2, .38, h, -.14); for (let i = 0; i < 9; i++) k.rod('wood', '#2b1a10', .028, [.17+i*.052,h+.07,-.21], [.17+i*.052,h+.07,-.07], 6); k.box('stone', '#a33b2e', .09, .16, .09, .25, h, .17); k.box('stone', '#2b2b2b', .2, .035, .13, .5, h, .17); k.rod('wood', '#b98c58', .01, [.38,h+.04,.1], [.62,h+.05,.28], 5); return k.build(); },
  deed() { const k = new Kit(), h = table(k); k.box('cloth', '#e8d9b0', .62, .01, .44, -.1, h, .02, -.1); for (let i = 0; i < 12; i++) k.box('cloth', '#3a3028', .008, .004, .32-(i*5%4)*.05, .13-i*.042, h+.009, .01, -.1); for (const [x, z] of [[-.22,.1],[.06,-.08]]) k.box('cloth', '#b8352a', .1, .004, .1, x, h+.011, z, -.1); k.box('stone', '#2b2b2b', .18, .04, .12, .42, h, .12); k.box('stone', '#a33b2e', .08, .14, .08, .42, h, -.12); return k.build(); }
};

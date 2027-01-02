// 建築、植栽、船隻、牲畜等構件（單位約略以一人高 1.7 為準）
import * as THREE from 'three';
import { Kit, R, roofGeo, ridgeGeo, gableGeo, sign } from './kit.js';

export const COL = { brick:'#b0573c', brick2:'#9c4a34', tile:'#a8553a', tileGrey:'#6d6f70', wall:'#e9e1cf', stone:'#a7a39a', granite:'#bdb8ab', wood:'#6a4327', woodL:'#9a7148', woodD:'#3f2819', thatch:'#b89a5e', bamboo:'#b7a55a', red:'#a8322a', leaf:'#4e7a3a', leafD:'#35592f', earth:'#9a7e57' };
const PI = Math.PI;

// 閩南式單棟建築
export function house(k, { w = 7, d = 4.6, h = 2.7, rise = 1.5, wall = 'brick', wc, roof = 'tile', rc, lift = .45, tail = .5, doors = 1, pillars = false, base = .25, over = .7 } = {}) {
  wc ||= wall === 'brick' ? COL.brick : COL.wall; rc ||= roof === 'tile' ? COL.tile : COL.thatch;
  k.box('stone', COL.granite, w+.5, base, d+.5, 0, 0, 0);
  const t = .25, dw = 1.25;
  k.box(wall, wc, w, h, t, 0, base, -d/2+t/2);
  k.box(wall, wc, t, h, d-t, -w/2+t/2, base, 0); k.box(wall, wc, t, h, d-t, w/2-t/2, base, 0);
  // 正面：門、窗、石砌牆裙
  const fz = d/2-t/2, side = (w-dw)/2;
  k.box(wall, wc, side, h, t, -(dw+side)/2, base, fz); k.box(wall, wc, side, h, t, (dw+side)/2, base, fz); k.box(wall, wc, dw, h-2.05, t, 0, base+2.05, fz);
  k.box('stone', COL.granite, side+.02, .6, .1, -(dw+side)/2, base, d/2+.02); k.box('stone', COL.granite, side+.02, .6, .1, (dw+side)/2, base, d/2+.02);
  if (doors) { k.box('wood', COL.red, dw/2-.03, 2, .08, -dw/4, base, fz-.03); k.box('wood', COL.red, dw/2-.03, 2, .08, dw/4, base, fz-.03); }
  k.box('wood', COL.woodD, dw+.2, .14, .34, 0, base+2.02, fz);
  for (const s of [-1,1]) { const x = s*(dw+side)/2; k.box('wood', COL.woodD, 1.15, 1.05, .06, x, base+1.05, d/2+.01); k.box('stone', '#d9d2c0', 1.35, .1, .16, x, base+.95, d/2+.03); k.box('stone', '#d9d2c0', 1.35, .1, .16, x, base+2.1, d/2+.03); for (let i = -2; i <= 2; i++) k.cyl('stone', '#5f8a78', .045, .045, 1.05, x+i*.22, base+1.05, d/2+.07, 6); }
  for (const s of [-1,1]) k.add(wall, wc, gableGeo(d, rise), s > 0 ? w/2-.25 : -w/2, base+h, 0);
  const rw = w+over*1.1, rd = d+over*2, y = base+h-.16;
  k.add(roof, rc, roofGeo(rw, rd, rise+.32, lift), 0, y, 0, 0, 0, 0, true);
  if (roof === 'tile') k.add('plaster', '#c7764f', ridgeGeo(rw, lift, tail, .15), 0, y+rise+.38, 0);
  else k.rod('thatch', '#8d7443', .16, [-rw/2, y+rise+.38, 0], [rw/2, y+rise+.38, 0]);
  if (pillars) { for (const s of [-1.5,-.5,.5,1.5]) k.cyl('wood', COL.red, .15, .15, h, s*w/4, base, d/2+over*.85, 8); }
}
// 三合院
export function sanheyuan(k, o = {}) {
  house(k, { w: 9, d: 4.6, h: 2.9, rise: 1.7, tail: .7, lift: .6, ...o });
  for (const s of [-1,1]) k.at(s*5.6, 0, 5.1, -s*PI/2, q => house(q, { w: 6.4, d: 3.5, h: 2.4, rise: 1.15, tail: .1, lift: .15, ...o }));
  k.box('stone', '#b5a488', 7.4, .08, 7, 0, 0, 5.8);
}
// 街屋一列：亭仔腳騎樓
export function shops(k, n, names, w = 3.4) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const x = (i-(n-1)/2)*w, two = i%2, h = two ? 4.6 : 3.1, d = 6;
    k.at(x, 0, 0, 0, q => {
      q.box('brick', two ? COL.brick2 : COL.brick, .22, h, d, -w/2+.11, 0, 0); q.box('brick', COL.brick, .22, h, d, w/2-.11, 0, 0); q.box('brick', COL.brick, w, h, .2, 0, 0, -d/2);
      q.box('wood', '#6b4a30', w-.4, h, .12, 0, 0, d/2-1.7); q.box('wood', '#231710', 1.5, 2.1, .14, 0, 0, d/2-1.69);
      for (const s of [-1,1]) { q.box('wood', COL.woodL, .5, 1.1, .1, s*1.05, .9, d/2-1.66); q.box('brick', COL.brick, .34, 2.5, .34, s*(w/2-.17), 0, d/2-.17); }
      q.box('wood', COL.woodD, w, .3, .3, 0, 2.45, d/2-.17);
      if (two) { q.box('plaster', COL.wall, w-.05, h-2.7, .2, 0, 2.7, d/2-.12); for (const s of [-.75,.75]) q.box('wood', COL.woodD, .8, 1.05, .1, s, 3.1, d/2+.01); }
      q.box('wood', '#8a6a48', w, .1, 1.7, 0, 2.75, d/2-.95);
      q.add('tile', two ? '#99503a' : COL.tile, roofGeo(w+.12, d+1, 1.35, 0), 0, h-.08, 0, 0, 0, 0, true); q.rod('plaster', '#b9694a', .12, [-w/2,h+1.33,0], [w/2,h+1.33,0]);
      for (const s of [-1,1]) q.add('brick', COL.brick2, gableGeo(d, 1.05), s > 0 ? w/2-.25 : -w/2, h, 0);
      q.cyl('glow', '#d2452e', .2, .2, .42, -w/2+.55, 2, d/2+.05, 10);
      // 店前貨物
      if (i%3 === 0) for (let j = 0; j < 3; j++) q.sph('cloth', ['#cbb98c','#b9a06a','#d8ceb0'][j], .3, -.9+j*.45, .22, d/2+.35, 1, .8, 1);
      if (i%3 === 1) for (let j = 0; j < 4; j++) q.cyl('cloth', ['#a33b48','#35557d','#d0a640','#4f7d5b'][j], .11, .11, .85, -.5+j*.26, .55, d/2+.3, 8, PI/2);
      if (i%3 === 2) for (let j = 0; j < 2; j++) q.cyl('thatch', '#a8854c', .32, .26, .5, .6-j*.75, 0, d/2+.35, 10);
    });
    if (names[i]) { const m = sign(names[i], .62, 1.75, { vertical: true, bg: i%2 ? '#20180f' : '#6d1f1a', double: true }); m.position.set(x+w/2-.05, 2.35, 3.45); m.rotation.y = PI/2*.0; m.rotation.y = -.45; out.push(m); }
  }
  return out;
}
// 廟宇：三川殿、正殿與燕尾脊
export function temple(k, name = '天后宮') {
  const sg = [];
  k.box('stone', COL.granite, 13, .5, 12.5, 0, 0, -1);
  const hall = (w, d, h, rise, z, up) => k.at(0, .5+up, z, 0, q => {
    q.box('brick', COL.brick, w, h, .25, 0, 0, -d/2); for (const s of [-1,1]) q.box('brick', COL.brick, .25, h, d, s*(w/2-.12), 0, 0);
    q.box('wood', '#5b2019', w-.5, h, .15, 0, 0, d/2-1.3); q.box('wood', '#1c0f0b', 1.8, 2.3, .16, 0, 0, d/2-1.28); for (const s of [-1,1]) { q.box('wood', '#1c0f0b', 1.1, 2, .16, s*w*.32, 0, d/2-1.28); q.box('wood', COL.red, .85, 2.25, .1, s*.47, 0, d/2-1.18); }
    for (const s of [-1.55,-.55,.55,1.55]) { q.cyl('stone', '#8f948f', .22, .24, h, s*w/4.1, 0, d/2-.2, 10); q.cyl('stone', COL.granite, .34, .36, .28, s*w/4.1, 0, d/2-.2, 10); }
    q.box('wood', '#2f5a53', w, .35, .3, 0, h-.45, d/2-.2); q.box('wood', '#c79a35', w, .1, .34, 0, h-.1, d/2-.2); q.box('wood', '#a8322a', w, .18, .3, 0, h-.72, d/2-.2);
    for (let i = 0; i < 9; i++) q.box('wood', i%2 ? '#2e6a63' : '#b4472f', .3, .32, .75, (i-4)*w/9.5, h-.06, d/2+.1);
    for (const s of [-1,1]) q.add('brick', COL.brick, gableGeo(d, rise), s > 0 ? w/2-.25 : -w/2, h, 0);
    const mid = w*.52; // 三段式屋頂
    for (const s of [-1,1]) { q.add('tile', '#bb6a34', roofGeo(w*.34, d+1.7, rise+.2, .25), s*w*.4, h-.05, 0, 0, 0, 0, true); q.add('plaster', '#d8b36a', ridgeGeo(w*.3, .3, .6, .16), s*w*.4, h+rise+.2, 0); }
    q.add('tile', '#c27239', roofGeo(mid, d+2, rise+.35, .4), 0, h+.45, 0, 0, 0, 0, true); q.add('plaster', '#e2c077', ridgeGeo(mid, .5, 1, .2), 0, h+rise+.9, 0);
    for (const s of [-1,1]) { q.sph('plaster', '#3f8f86', .28, s*mid*.27, h+rise+1.35, 0, 1.8, .8, .6); q.cyl('plaster', '#d9633c', .02, .16, .7, s*mid*.36, h+rise+1.3, 0, 6); } q.sph('glow', '#f0a544', .26, 0, h+rise+1.55, 0);
  });
  hall(11.5, 4.4, 3.4, 1.6, 2.6, 0); hall(10.5, 5.5, 4.4, 2, -4.2, .5);
  const s = sign(name, 2.4, .85); s.position.set(0, 3.15, 5); sg.push(s);
  for (const x of [-4,-2.3,2.3,4]) { k.cyl('glow', '#d8432c', .32, .32, .7, x, 2.65, 5.1, 12); k.cyl('wood', '#c79a35', .2, .2, .08, x, 3.36, 5.1, 10); }
  for (const x of [-1,1]) { k.box('stone', COL.granite, .9, .7, 1.1, x*2.9, 0, 6.2); k.sph('stone', '#9d9a90', .48, x*2.9, 1.15, 6.2, .9, 1.15, 1); k.sph('stone', '#9d9a90', .34, x*2.9, 1.75, 6.5); }
  // 香爐
  k.cyl('metal', '#7a5a2c', .62, .42, .7, 0, .45, 8.3, 14); for (let i = 0; i < 3; i++) k.cyl('metal', '#5c431f', .08, .06, .5, Math.cos(i*2.1)*.35, 0, 8.3+Math.sin(i*2.1)*.35, 6); for (let i = 0; i < 9; i++) k.cyl('wood', '#b23b2e', .015, .015, .55, R(.35,-.35), 1.1, 8.3+R(.35,-.35), 4);
  return sg;
}
export function hut(k, w = 4.2, d = 3.2) { house(k, { w, d, h: 2, rise: 1.35, wall: 'plaster', wc: '#b39a70', roof: 'thatch', lift: 0, over: .55, base: .1 }); }
// 平埔族干欄式與山區竹木屋
// 平埔族家屋：依《臺海使槎錄》番俗六考、《番社采風圖考》所記地區差異
const BAM = ['#b09a5a','#a08a4c','#bba768'];
function bambooWall(k, w, h, d, y) { // 編竹為牆
  k.box('thatch', '#a8935a', w, h, d, 0, y, 0);
  for (const s of [-1,1]) { for (let i = 0; i <= w/.3; i++) k.cyl('wood', BAM[i%3], .05, .05, h, -w/2+i*.3, y, s*(d/2+.03), 5); for (const t of [.3,.75]) k.rod('wood', '#8f7843', .04, [-w/2,y+h*t,s*(d/2+.09)], [w/2,y+h*t,s*(d/2+.09)], 5);
    for (let i = 0; i <= d/.3; i++) k.cyl('wood', BAM[i%3], .05, .05, h, s*(w/2+.03), y, -d/2+i*.3, 5); }
}
// 狀如覆舟的茅屋；base 為土臺高度。門開在兩端山牆，+x 端為正門
export function boatHouse(k, { w = 5.8, d = 3.2, h = 1.35, base = .15, rise = 3, drop = .9, over = 1.1 } = {}) {
  if (base > .5) { const g = new THREE.CylinderGeometry(.5, .56, base, 4, 1).rotateY(PI/4); g.scale((w+1.5)*1.414, 1, (d+1.5)*1.414); g.computeVertexNormals(); k.add('stone', '#b3a382', g, 0, base/2, 0); k.box('plaster', '#a98f66', w+1.4, .06, d+1.4, 0, base-.02, 0); }
  else k.box('plaster', COL.earth, w+.6, base, d+.6);
  bambooWall(k, w, h, d, base); const rd = d+drop*2+over, y = base+h-rise*.44;
  k.add('thatch', '#a98d52', roofGeo(w+1.8, rd, rise, -.4), 0, y, 0, 0, 0, 0, true); k.add('thatch', '#8f7843', roofGeo(w+1.5, rd*.55, rise*.62, -.3), 0, y+rise*.44, 0, 0, 0, 0, true);
  for (const s of [-1,1]) k.add('thatch', '#a8935a', gableGeo(d, rise*.5, .2), s > 0 ? w/2-.15 : -w/2-.05, base+h-.05, 0);
  k.rod('thatch', '#7f6837', .17, [-w/2-.7,y+rise-.13,0], [w/2+.7,y+rise-.13,0], 8); for (let i = -2; i <= 2; i++) { k.rod('wood', '#8f7843', .045, [i*w*.19,y+rise+.1,-.35], [i*w*.19,y+rise-.45,.55], 5); }
  for (const s of [-1,1]) { k.box('wood', '#21160e', .12, 1.35, .95, s*(w/2+.06), base, 0); for (const q of [-1,1]) k.box('wood', s > 0 ? '#a33a2c' : COL.wood, .14, 1.45, .1, s*(w/2+.08), base, q*.52); k.box('wood', s > 0 ? '#a33a2c' : COL.wood, .14, .1, 1.14, s*(w/2+.08), base+1.4, 0); } // 門旁施彩
  if (base > .5) for (const s of [-1,1]) { const x0 = s*(w/2+.75), x1 = s*(w/2+1.6); for (const q of [-.32,.32]) k.rod('wood', COL.woodL, .05, [x0,base+.1,q], [x1,0,q], 5); for (let i = 1; i < 5; i++) { const t = i/5; k.rod('wood', COL.woodL, .04, [x1+(x0-x1)*t,base*t,-.34], [x1+(x0-x1)*t,base*t,.34], 5); } } // 架梯入室
}
// 貓霧捒諸社：鑿山為壁，前面以木為屏，低矮，須俯首出入
export function slopeHouse(k) {
  const g = new THREE.SphereGeometry(1, 22, 10, 0, PI*2, 0, PI/2); g.scale(4.3,2.5,3.1); g.computeVertexNormals(); k.add('plaster', '#8d8a50', g, 0, 0, -2.5); for (let i = 0; i < 26; i++) { const a = R(6.28), r = R(.95,.35); k.add('cloth', '#7c9146', new THREE.ConeGeometry(.07,.5,3), Math.cos(a)*r*4.1, 2.5*Math.sqrt(1-r*r)+.15, -2.5+Math.min(Math.sin(a)*r*2.9, .4)); }
  for (const s of [-1,1]) k.box('plaster', '#94794f', .5, 1.5, 2.6, s*2.35, 0, -.35); for (let i = 0; i < 15; i++) if (Math.abs(i-7) > 1) k.box('wood', i%2 ? COL.woodL : '#8a6540', .3, 1.5, .1, -2.1+i*.3, 0, .95);
  k.box('wood', '#21160e', .95, 1.2, .08, 0, 0, .88); k.box('wood', COL.woodL, 1.1, .3, .12, 0, 1.2, .95); k.box('wood', COL.wood, 4.7, .14, .2, 0, 1.5, .95);
  k.box('thatch', '#a08650', 5.7, .24, 3.1, 0, 1.72, .55, 0, .36); k.box('thatch', '#8f7843', 5.7, .24, 1.6, 0, 1.93, -1.45, 0, -.3); k.rod('thatch', '#7f6837', .17, [-2.85,2.42,-.86], [2.85,2.42,-.86], 8); // 屋頂前長後短
}
export function granary(k) { // 禾間：架高離地，竹牆茅頂，稻穗連稈倒懸
  for (const x of [-1.1,1.1]) for (const z of [-.75,.75]) k.cyl('wood', COL.wood, .1, .12, 2.5, x, 0, z, 7); k.box('wood', COL.woodL, 2.6, .12, 1.9, 0, .8, 0);
  for (let i = 0; i < 9; i++) k.cyl('wood', BAM[i%3], .05, .05, 1.5, -1.1+i*.275, .9, -.78, 5); for (const s of [-1,1]) for (let i = 0; i < 6; i++) k.cyl('wood', BAM[i%3], .05, .05, 1.5, s*1.13, .9, -.72+i*.28, 5); for (let i = 0; i < 4; i++) k.cyl('wood', BAM[i%3], .05, .05, .5, -1.1+i*.73, .9, .78, 5);
  k.rod('wood', COL.woodL, .05, [-1.15,2.3,.45], [1.15,2.3,.45], 5); k.rod('wood', COL.woodL, .05, [-1.15,2.3,-.1], [1.15,2.3,-.1], 5); for (const z of [.45,-.1]) for (let i = 0; i < 7; i++) { k.cyl('thatch', '#c3a552', .04, .09, .5, -.95+i*.32, 1.78, z, 6); k.cyl('cloth', '#d3a63c', .1, .04, .3, -.95+i*.32, 1.5, z, 6); }
  k.add('thatch', '#9d8248', roofGeo(3.5, 2.9, 1.3, -.15), 0, 2.2, 0, 0, 0, 0, true); for (let i = 0; i < 3; i++) k.box('wood', COL.woodL, .6, .06, .1, 0, .2+i*.24, 1.35-i*.14);
}
export function earthHouse(k, { w = 5.6, d = 3.6, h = 2.15 } = {}) { // 十九世紀：漢式土磚牆、茅草頂
  k.box('stone', '#a29b8b', w+.4, .25, d+.4); k.box('plaster', '#b8966a', w, h, d, 0, .25, 0); for (let r = 1; r < 7; r++) k.box('plaster', '#a17f56', w+.02, .025, d+.02, 0, .25+r*h/7, 0);
  k.box('wood', '#2a1c12', 1.05, 1.75, .06, 0, .25, d/2+.01); for (const s of [-1,1]) { k.box('wood', COL.wood, .1, 1.85, .1, s*.57, .25, d/2+.03); k.box('wood', COL.woodD, .75, .6, .05, s*w*.32, 1.15, d/2+.02); for (let i = -1; i <= 1; i++) k.cyl('wood', BAM[1], .03, .03, .6, s*w*.32+i*.2, 1.15, d/2+.06, 5); k.add('plaster', '#b8966a', gableGeo(d, 1.3), s > 0 ? w/2-.25 : -w/2, h+.25, 0); } k.box('wood', COL.wood, 1.3, .1, .12, 0, 2.08, d/2+.03);
  k.add('thatch', '#a58a52', roofGeo(w+1, d+1.5, 1.75, 0), 0, h+.02, 0, 0, 0, 0, true); k.rod('thatch', '#7f6837', .15, [-w/2-.5,h+1.72,0], [w/2+.5,h+1.72,0], 8);
}
export function palisade(k, pts, h = 1.5) { // 編竹為柵
  for (let i = 0; i < pts.length-1; i++) { const [a, b] = [pts[i], pts[i+1]], L = Math.hypot(b[0]-a[0], b[1]-a[1]), n = Math.round(L/.24); for (let j = 0; j <= n; j++) { const t = j/n; k.cyl('wood', BAM[j%3], .045, .055, h*(j%2 ? 1 : .92), a[0]+(b[0]-a[0])*t, 0, a[1]+(b[1]-a[1])*t, 5); } for (const y of [h*.3,h*.72]) k.rod('wood', '#8f7843', .045, [a[0],y,a[1]], [b[0],y,b[1]], 5); }
}
export function taro(k, x, z, w, d) { for (let a = 0; a < w; a += .85) for (let b = 0; b < d; b += .85) { const px = x+a+R(.12,-.12), pz = z+b+R(.12,-.12); k.sph('plaster', COL.earth, .3, px, 0, pz, 1, .4, 1); for (let i = 0; i < 4; i++) { const q = i*1.57+R(.6), c = Math.cos(q)*.26, s = Math.sin(q)*.26; k.rod('leaf', '#6f8f4a', .018, [px,.05,pz], [px+c,.5,pz+s], 4); k.sph('leaf', i%2 ? '#4f8043' : '#5f9150', .17, px+c*1.25, .52, pz+s*1.25, 1, .2, 1.25); } } }
// 泰雅族家屋：平地式單室，正門開在前簷正中。竹壁竹頂或積薪木壁茅頂，兩式並見於大嵙崁一帶
export function atayalHouse(k, { w = 6.4, d = 4, log = false } = {}) {
  const h = 1.9, rise = 1.25, ov = .75; k.box('plaster', '#8a7050', w+.9, .08, d+.9);
  if (log) for (let y = .1; y < h; y += .17) { const c = ['#8a6a45','#775836','#9b7a52'][Math.round(y*6)%3]; for (const s of [-1,1]) { k.rod('wood', c, .085, [s*(w/2+.05),y+.08,-d/2], [s*(w/2+.05),y+.08,d/2], 7); k.rod('wood', c, .085, [-w/2,y+.08,-d/2-.05], [w/2,y+.08,-d/2-.05], 7); k.rod('wood', c, .085, [s*.55,y+.08,d/2+.05], [s*w/2,y+.08,d/2+.05], 7); } }
  else { for (let i = 0; i <= w/.17; i++) { const x = -w/2+i*.17; k.cyl('wood', BAM[i%3], .085, .085, h, x, .08, -d/2, 6); if (Math.abs(x) > .55) k.cyl('wood', BAM[(i+1)%3], .085, .085, h, x, .08, d/2, 6); } for (const s of [-1,1]) for (let i = 0; i <= d/.17; i++) { const z = -d/2+i*.17; k.cyl('wood', BAM[i%3], .085, .085, h+rise*(1-Math.abs(z)/(d/2+ov)), s*w/2, .08, z, 6); } for (const y of [.6,1.45]) for (const s of [-1,1]) { k.rod('wood', '#7d6433', .05, [s*.6,y,d/2+.11], [s*w/2,y,d/2+.11], 5); k.rod('wood', '#7d6433', .05, [s*(w/2+.11),y,-d/2], [s*(w/2+.11),y,d/2], 5); } }
  if (log) for (const s of [-1,1]) k.add('wood', '#775836', gableGeo(d, rise*.84, .16), s > 0 ? w/2-.1 : -w/2-.06, h+.05, 0);
  for (const s of [-1,1]) for (const x of [-w/2-.12,-w*.2,w*.2,w/2+.12]) k.cyl('wood', '#6b4a2e', .09, .1, h+.1, x, 0, s*(d/2+.2), 7);
  k.box('wood', '#1b120b', 1, 1.6, .05, 0, .08, d/2-.02); k.box('wood', '#6b4a2e', 1.3, .1, .16, 0, 1.68, d/2+.06);
  const D = d/2+ov, y0 = h+.02-rise*ov/D*.2, y1 = h+rise;
  if (log) { k.add('thatch', '#8b7548', roofGeo(w+1.1, D*2, rise+.25, 0), 0, h-.1, 0, 0, 0, 0, true); k.rod('thatch', '#6f5c36', .15, [-w/2-.5,h+rise+.1,0], [w/2+.5,h+rise+.1,0], 8); for (const x of [-w*.36,0,w*.36]) for (const s of [-1,1]) k.rod('wood', '#7d6433', .045, [x,h+rise+.2,0], [x,h+.05,s*D], 5); }
  else { for (const s of [-1,1]) for (let i = 0; i <= (w+1)/.17; i++) { const x = -w/2-.5+i*.17, up = i%2*.05; k.rod('wood', i%2 ? '#b09a5a' : '#8f7a40', .09, [x,y1+up,0], [x,y0+up-.1,s*D], 6); } for (const s of [-1,1]) for (const t of [.3,.75]) k.rod('wood', '#6f5a2c', .05, [-w/2-.5,y1+(y0-.1-y1)*t+.16,s*D*t], [w/2+.5,y1+(y0-.1-y1)*t+.16,s*D*t], 5); k.rod('wood', '#8f7a40', .12, [-w/2-.55,y1+.12,0], [w/2+.55,y1+.12,0], 7); } // 剖竹相疊為頂
}
export function atayalGranary(k) { // 穀倉：九柱架高，柱上有圓形防鼠板
  for (const x of [-1.1,0,1.1]) for (const z of [-.85,0,.85]) { k.cyl('wood', '#6b4a2e', .08, .1, 1.35, x, 0, z, 7); k.cyl('wood', '#9b7a52', .27, .27, .07, x, 1.1, z, 14); }
  k.box('wood', COL.woodL, 2.7, .1, 2.1, 0, 1.35, 0); for (const s of [-1,1]) { for (let i = 0; i <= 15; i++) { const x = -1.2+i*.16; if (s < 0 || Math.abs(x) > .36) k.cyl('wood', BAM[i%3], .08, .08, 1.15, x, 1.45, s*.9, 6); } for (let i = 0; i <= 11; i++) k.cyl('wood', BAM[i%3], .08, .08, 1.15+.7*(1-Math.abs(-.88+i*.16)/1.3), s*1.2, 1.45, -.88+i*.16, 6); }
  k.box('wood', '#6b4a2e', .7, 1.05, .07, 0, 1.45, .9); for (const s of [-1,1]) for (let i = 0; i <= 19; i++) k.rod('wood', i%2 ? '#b09a5a' : '#8f7a40', .085, [-1.55+i*.163,3.32+i%2*.04,0], [-1.55+i*.163,2.48+i%2*.04,s*1.35], 6); k.rod('wood', '#8f7a40', .1, [-1.6,3.42,0], [1.6,3.42,0], 7);
  for (const s of [-.2,.2]) k.rod('wood', COL.woodL, .045, [s,0,1.9], [s,1.4,1.05], 5); for (let i = 1; i < 5; i++) k.rod('wood', COL.woodL, .035, [-.22,i*.28,1.9-i*.17], [.22,i*.28,1.9-i*.17], 5);
}
export function atayalTower(k, h = 6.2) { // 望樓：數十根圓木架起，上方小屋外有窄迴廊
  const P = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if (i%4 === 0 || j%4 === 0 || (i === 2 && j === 2)) P.push([i/2-1, j/2-1]); for (const [a, b] of P) k.rod('wood', ['#7d5c38','#8a6a45','#6b4a2e'][Math.abs(Math.round(a*2+b*3))%3], .09, [a*1.75,0,b*1.75], [a*1.3,h,b*1.3], 7);
  for (let y = 1.2; y < h-.5; y += 1.35) { const r = 1.75-.45*y/h; for (const s of [-1,1]) { k.rod('wood', '#7d5c38', .06, [-r,y,s*r], [r,y,s*r], 6); k.rod('wood', '#7d5c38', .06, [s*r,y,-r], [s*r,y,r], 6); } }
  k.box('wood', COL.woodL, 3.5, .12, 3.5, 0, h, 0); for (const s of [-1,1]) { k.rod('wood', BAM[0], .045, [-1.7,h+.7,s*1.7], [1.7,h+.7,s*1.7], 5); k.rod('wood', BAM[1], .045, [s*1.7,h+.7,-1.7], [s*1.7,h+.7,1.7], 5); for (const t of [-1.7,-.85,0,.85,1.7]) { k.cyl('wood', BAM[2], .04, .04, .7, t, h+.1, s*1.7, 5); k.cyl('wood', BAM[2], .04, .04, .7, s*1.7, h+.1, t, 5); } }
  for (let i = 0; i <= 10; i++) { const t = -.95+i*.19; k.cyl('wood', BAM[i%3], .085, .085, 1.5, t, h+.1, -.95, 6); for (const s of [-1,1]) k.cyl('wood', BAM[i%3], .085, .085, 1.5, s*.95, h+.1, t, 6); if (Math.abs(t) > .4) k.cyl('wood', BAM[i%3], .085, .085, 1.5, t, h+.1, .95, 6); }
  k.add('thatch', '#8b7548', roofGeo(2.9, 3, 1, 0), 0, h+1.45, 0, 0, 0, 0, true); for (const s of [-.24,.24]) k.rod('wood', COL.woodL, .055, [s,0,3], [s,h+.1,1.75], 5); for (let i = 1; i < h/.4; i++) k.rod('wood', COL.woodL, .04, [-.26,i*.4,3-i*.4*1.25/h], [.26,i*.4,3-i*.4*1.25/h], 5);
}
export function bambooHouse(k) {
  k.box('stone', '#77746c', 5.6, .3, 4); for (let i = 0; i < 15; i++) { k.cyl('wood', i%2 ? '#a08a52' : '#8f7843', .15, .15, 1.9, -2.3+i*.33, .3, 1.5, 6); k.cyl('wood', '#927b46', .15, .15, 1.9, -2.3+i*.33, .3, -1.5, 6); } for (const s of [-1,1]) k.box('wood', '#8a7340', .2, 2.4, 3, s*2.4, .3, 0);
  k.box('wood', '#1f150d', .9, 1.6, .2, 0, .3, 1.58); k.add('thatch', '#6f6142', roofGeo(6.2, 4.6, 1.5, 0), 0, 2.15, 0, 0, 0, 0, true); for (const s of [-1,0,1]) k.rod('wood', '#8f7843', .07, [s*2.6,2.2,2.35], [s*2.6,3.75,0]);
}
export function tower(k, h = 5.5) { // 望樓／隘寮瞭望臺
  for (const x of [-1,1]) for (const z of [-1,1]) k.rod('wood', COL.woodL, .1, [x*1.25,0,z*1.25], [x*.85,h,z*.85]);
  for (const y of [h*.3,h*.65]) for (const s of [-1,1]) { k.rod('wood', COL.wood, .06, [-1.15,y,s*1.1], [1.15,y+.9,s*1.05]); k.rod('wood', COL.wood, .06, [s*1.1,y,-1.15], [s*1.05,y+.9,1.15]); }
  k.box('wood', COL.woodL, 2.5, .14, 2.5, 0, h, 0); for (const s of [-1,1]) { k.box('thatch', '#a48c55', 2.4, .75, .1, 0, h+.14, s*1.15); k.box('thatch', '#a48c55', .1, .75, 2.4, s*1.15, h+.14, 0); }
  for (const x of [-1,1]) for (const z of [-1,1]) k.cyl('wood', COL.wood, .07, .07, 2, x*1.1, h, z*1.1, 6);
  k.add('thatch', '#8f7843', new THREE.ConeGeometry(2.2, 1.3, 4, 3), 0, h+2.5, 0, 0, PI/4); for (let i = 0; i < h*2.2; i++) k.box('wood', COL.woodL, .6, .06, .06, 0, .35+i*.42, 1.3-i*.03);
}
// 洋行：拱廊外廊樣式
export function firm(k) {
  k.box('stone', COL.granite, 13, .7, 9.5); k.box('plaster', '#f1ece0', 9.6, 6.6, 6.2, 0, .7, -.6);
  for (let f = 0; f < 2; f++) { const y = .7+f*3.3; k.box('plaster', '#ddd5c2', 12.4, .26, 9, 0, y+3.1, 0);
    const arc = (x, z, ry) => k.at(x, y, z, ry, q => { const s = new THREE.Shape(); s.moveTo(-1,0); s.lineTo(-1,3.1); s.lineTo(1,3.1); s.lineTo(1,0); s.lineTo(.72,0); s.lineTo(.72,1.75); s.absarc(0,1.75,.72,0,PI,false); s.lineTo(-.72,0); q.add('plaster', f ? '#f4efe3' : '#eee6d5', new THREE.ExtrudeGeometry(s, { depth: .34, bevelEnabled: false, curveSegments: 10 }), 0, 0, -.17); if (f) { q.box('plaster', '#cfc5ae', 1.44, .1, .2, 0, .85, 0); for (let i = -2; i <= 2; i++) q.cyl('stone', '#5e8d80', .06, .06, .8, i*.28, .05, 0, 6); } });
    for (let i = 0; i < 6; i++) arc(-5+i*2, 4.25, 0); for (let i = 0; i < 4; i++) { arc(-6, -2.9+i*2, PI/2); arc(6, -2.9+i*2, PI/2); }
    for (const x of [-3.4,-1.2,1.2,3.4]) { k.box('wood', '#2f5d58', 1, 2, .1, x, y+(f ? .5 : .1), 2.53); k.box('plaster', '#d8cfba', 1.2, .14, .16, x, y+2.6, 2.55); } }
  const g = new THREE.ConeGeometry(1, 1, 4, 1); g.rotateY(PI/4); g.scale(9.6, 2.3, 7.2); g.computeVertexNormals(); k.add('tile', '#a5583d', g, 0, 8.55, 0); for (const x of [-2.6,2.6]) k.box('brick', COL.brick2, .7, 1.7, .7, x, 8, -1);
  k.cyl('wood', '#e8e2d2', .07, .1, 7, 7.6, 0, 5, 8);
  const s = sign('德記洋行', 3.4, .9, { bg: '#1f3340', fg: '#f2e4bd' }); s.position.set(0, 3.95, 4.5); return [s];
}
// 教會、學堂（牛津學堂造型以紅磚與屋脊小塔為特色）
export function chapel(k, name, oxford) {
  const w = oxford ? 11 : 6.5, d = oxford ? 6 : 9, h = 3.4, wc = oxford ? '#b2593d' : '#ece6d6', kind = oxford ? 'brick' : 'plaster';
  k.box('stone', COL.granite, w+.6, .4, d+.6); k.box(kind, wc, w, h, d, 0, .4, 0);
  const win = (x, z, ry) => k.at(x, 1.3, z, ry, q => { const s = new THREE.Shape(); s.moveTo(-.4,0); s.lineTo(-.4,1.1); s.absarc(0,1.1,.4,PI,0,true); s.lineTo(.4,0); q.add('plaster', '#f0eadb', new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false }), 0, -.05, 0); const t = new THREE.Shape(); t.moveTo(-.3,.06); t.lineTo(-.3,1.1); t.absarc(0,1.1,.3,PI,0,true); t.lineTo(.3,.06); q.add('metal', '#35606b', new THREE.ExtrudeGeometry(t, { depth: .04, bevelEnabled: false }), 0, 0, .04); });
  if (oxford) {
    k.add('tile', '#8e4733', roofGeo(w+1, d+1.4, 1.9, .05), 0, 3.75, 0, 0, 0, 0, true); for (const s of [-1,1]) k.add(kind, wc, gableGeo(d, 1.7), s > 0 ? w/2-.25 : -w/2, 3.8, 0);
    k.rod('brick', '#a44f37', .16, [-w/2,5.7,0], [w/2,5.7,0]); for (const x of [-4.4,-1.5,1.5,4.4]) { k.box('brick', '#b2593d', .5, .5, .5, x, 5.6, 0); k.box('plaster', '#e6dcc6', .62, .1, .62, x, 6.1, 0); k.add('brick', '#b2593d', new THREE.ConeGeometry(.3, .8, 4), x, 6.6, 0, 0, PI/4); }
    k.box('brick', '#a8513a', 2.4, 3.6, 1.2, 0, .4, d/2+.5); k.add('brick', '#a8513a', new THREE.CylinderGeometry(1.3, 1.3, 1.2, 3), 0, 4.45, d/2+.5, PI/2, 0, PI); k.box('wood', '#3c6257', 1.2, 2.3, .1, 0, .4, d/2+1.1); for (const x of [-4.2,-2.5,2.5,4.2]) win(x, d/2, 0); for (const z of [-1.6,1.6]) { win(-w/2, z, -PI/2); win(w/2, z, PI/2); }
  } else {
    const s = new THREE.Shape(); s.moveTo(-w/2,0); s.lineTo(0,2.6); s.lineTo(w/2,0); k.add(kind, wc, new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), 0, .4+h, -d/2);
    for (const q of [-1,1]) k.add('tile', '#7c4a3a', new THREE.BoxGeometry(4.5, .16, d+.9), q*1.82, 5.15, 0, 0, 0, -q*.675);
    k.box('plaster', '#f4efe2', 2.2, 6.6, 2.2, 0, .4, d/2+.6); const c = new THREE.ConeGeometry(1.75, 2.3, 4); k.add('tile', '#7c4a3a', c, 0, 8.15, d/2+.6, 0, PI/4); k.box('wood', '#4a3222', 1.15, 2.2, .1, 0, .4, d/2+1.7); k.at(0, 2.6, d/2+.45, 0, q => {}); win(0, d/2+1.68, 0); for (const z of [-2.6,0,2.6]) { win(-w/2, z, -PI/2); win(w/2, z, PI/2); }
    k.box('wood', '#e9e2cf', .1, 1, .1, 0, 9.2, d/2+.6); k.box('wood', '#e9e2cf', .55, .1, .1, 0, 9.75, d/2+.6);
  }
  const s = sign(name, oxford ? 2.1 : 1.9, .55, { bg: oxford ? '#e7dcc4' : '#3b2a20', fg: oxford ? '#5a2e20' : '#f0d9a0' }); s.position.set(0, oxford ? 3.35 : 4.75, d/2+(oxford ? 1.13 : 1.72)); return [s];
}
export function gate(k, name, w = 3.4) { // 隘門
  for (const s of [-1,1]) { k.box('brick', COL.brick2, .95, 4, 1.3, s*(w/2), 0, 0); k.box('stone', COL.granite, 1, .9, 1.36, s*w/2, 0, 0); }
  const sh = new THREE.Shape(), r = w/2-.48; sh.moveTo(-r,0); sh.absarc(0,0,r,PI,0,true); sh.lineTo(r,1.9); sh.lineTo(-r,1.9); k.add('brick', COL.brick2, new THREE.ExtrudeGeometry(sh, { depth: 1.3, bevelEnabled: false }), 0, 2.1, -.65);
  k.box('brick', COL.brick, w+1.1, .5, 1.4, 0, 4, 0); for (let i = -2; i <= 2; i++) k.box('brick', COL.brick, .5, .5, 1.3, i*w/4.4, 4.5, 0);
  for (const s of [-1,1]) k.at(s*r, 0, -.2, s*1.1, q => q.box('wood', COL.woodD, .95, 2.9, .12, -s*.45, 0, 0));
  const s = sign(name, 1.7, .55, { bg: '#d5cdbb', fg: '#3a1f16', border: '#8d8471' }); s.position.set(0, 3.68, .68); return [s];
}
export function stele(text, { h = 2.2, w = .9, turtle = false } = {}) {
  const k = new Kit(); if (turtle) { k.sph('stone', '#8f8b80', .75, 0, .35, 0, 1, .55, 1.5); k.sph('stone', '#8f8b80', .3, 0, .6, 1.25); for (const x of [-1,1]) for (const z of [-.7,.7]) k.box('stone', '#85817a', .35, .25, .5, x*.65, 0, z); } else k.box('stone', '#8f8b80', w+.5, .3, .7);
  const y = turtle ? .65 : .3; k.box('stone', '#aaa69a', w, h, .24, 0, y, 0); k.cyl('stone', '#aaa69a', w/2, w/2, .24, 0, y+h-.12, 0, 18, PI/2);
  const G = k.build(), s = sign(text, w*.72, h*.9, { vertical: true, bg: '#a5a195', fg: '#7c2018', border: null }); s.position.set(0, y+h*.52, .125); G.add(s); return G;
}
// --- 植栽 ---
export function tree(k, x, z, s = 1, kind = 'broad', y = 0) {
  k.at(x, y, z, R(6), q => {
    if (kind === 'palm') { for (let i = 0; i < 6; i++) q.cyl('wood', '#8d7a5c', .13-.01*i, .15-.01*i, .85, Math.sin(i*.25)*.3, i*.8, 0, 7); for (let i = 0; i < 9; i++) { const a = i/9*PI*2, b = [Math.cos(a), Math.sin(a)]; for (let j = 0; j < 4; j++) { const g = new THREE.BoxGeometry(.75, .04, .42-.08*j); q.add('leaf', j%2 ? '#587f3c' : '#4a7034', g, .3+b[0]*(.3+j*.62), 4.95+.25-j*j*.16, b[1]*(.3+j*.62), 0, -a, -.05-j*.22); } } return; }
    if (kind === 'areca') { for (let i = 0; i < 9; i++) { q.cyl('wood', i%2 ? '#93907c' : '#a5a28c', .085, .095, .62, Math.sin(i*.16)*.16, i*.62, 0, 7); } q.cyl('leaf', '#6f9a4a', .1, .11, .7, .16, 5.55, 0, 8); for (let i = 0; i < 7; i++) { const a = i/7*PI*2; for (let j = 0; j < 4; j++) q.add('leaf', j%2 ? '#4f7f3a' : '#5d8f44', new THREE.BoxGeometry(.5, .03, .46-.09*j), .16+Math.cos(a)*(.25+j*.42), 6.3+.18*j-j*j*.13, Math.sin(a)*(.25+j*.42), 0, -a, .25-j*.3); } for (let i = 0; i < 9; i++) q.sph('cloth', i%3 ? '#7f9a3e' : '#d08a35', .065, .16+Math.cos(i*.7)*.2, 5.42-(i%3)*.12, Math.sin(i*.7)*.2); return; } // 檳榔
    if (kind === 'coral') { q.cyl('wood', '#8d8370', .17, .28, 1.9, 0, 0, 0, 9); for (let i = 0; i < 6; i++) { const a = i*1.05, x = Math.cos(a), z = Math.sin(a), y = 1.5+i*.1; q.rod('wood', '#8d8370', .085, [0,y,0], [x*.95,y+1.15,z*.95], 6); for (const s of [-.45,.45]) { const c = Math.cos(a+s), e = Math.sin(a+s); q.rod('wood', '#9a907c', .045, [x*.95,y+1.15,z*.95], [x*.95+c*.6,y+1.95,z*.95+e*.6], 5); for (let j = 0; j < 5; j++) q.add('cloth', j%2 ? '#c8321f' : '#e04a2c', new THREE.ConeGeometry(.07,.36,5), x*.95+c*.6+Math.cos(j*1.26)*.13, y+2.03+j%2*.1, z*.95+e*.6+Math.sin(j*1.26)*.13, Math.sin(j*1.26)*.9, 0, -Math.cos(j*1.26)*.9); } } return; } // 刺桐：花開時葉落盡，族人以此計歲
    if (kind === 'bamboo') { for (let i = 0; i < 13; i++) { const a = R(6.28), r = R(.8), l = R(5.6,3.8), lx = Math.cos(a)*1.2, lz = Math.sin(a)*1.2, bx = Math.cos(a)*r, bz = Math.sin(a)*r; q.rod('wood', i%3 ? '#8b9a4c' : '#a8a456', .06, [bx,0,bz], [bx+lx*.5,l*.7,bz+lz*.5], 5); q.rod('wood', '#8b9a4c', .04, [bx+lx*.5,l*.7,bz+lz*.5], [bx+lx*1.15,l,bz+lz*1.15], 4); for (let j = 0; j < 3; j++) q.sph('leaf', j%2 ? '#7c9a48' : '#64863c', .55, bx+lx*(.5+j*.3)+R(.3,-.3), l*(.68+j*.14), bz+lz*(.5+j*.3)+R(.3,-.3), 1.1, .5, 1.1); } return; }
    if (kind === 'pine') { q.cyl('wood', '#5d4632', .12, .2, 2, 0, 0, 0, 7); for (let i = 0; i < 4; i++) q.add('leaf', i%2 ? '#2f5638' : '#386342', new THREE.ConeGeometry(1.35-i*.27, 1.5, 9), 0, 1.9+i*.85, 0); return; }
    const big = kind === 'camphor' || kind === 'banyan', H = big ? 3 : 1.7;
    q.cyl('wood', '#6b5540', big ? .34 : .17, big ? .55 : .25, H, 0, 0, 0, 9); for (let i = 0; i < 4; i++) { const a = i*1.57+.4; q.rod('wood', '#6b5540', big ? .15 : .08, [0,H*.8,0], [Math.cos(a)*(big?1.7:.8),H+(big?1.5:.8),Math.sin(a)*(big?1.7:.8)]); }
    const c = kind === 'banyan' ? ['#3d6332','#4b753a','#335529'] : kind === 'camphor' ? ['#4f7a3c','#67914a','#426b35'] : ['#5b843f','#6d9549','#4b7336'];
    for (let i = 0; i < (big ? 11 : 6); i++) { const a = i*2.4, r = (big ? 1.75 : .75)*Math.sqrt(i/(big ? 10 : 6)); q.sph('leaf', c[i%3], R(big?1.5:.95, big?1.15:.7), Math.cos(a)*r, H+(big?1.9:1)+R(.8,-.3)*(big?1.2:.7), Math.sin(a)*r, 1.1, .8, 1.1); }
    if (kind === 'banyan') for (let i = 0; i < 9; i++) q.rod('wood', '#8a765c', .025, [R(1.8,-1.8),H+1.2,R(1.8,-1.8)], [R(1.8,-1.8),R(1.6,.9),R(1.8,-1.8)], 4);
  }, s);
}
export function instanced(geoKit, list, shadow = true) { // list: [x,y,z,ry,s]
  const G = new THREE.Group(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0,1,0);
  for (const src of geoKit.build().children) { const im = new THREE.InstancedMesh(src.geometry, src.material, list.length); list.forEach(([x,y,z,r = 0,s = 1], i) => im.setMatrixAt(i, M.compose(new THREE.Vector3(x,y,z), q.setFromAxisAngle(up, r), new THREE.Vector3(s,s,s)))); im.castShadow = shadow; im.receiveShadow = true; im.computeBoundingSphere(); G.add(im); }
  return G;
}
export function riceTuft(color = '#7fa643') { const k = new Kit(); for (let i = 0; i < 7; i++) { const a = i*.9, l = .5; k.add('cloth', i%2 ? color : '#93b452', new THREE.ConeGeometry(.035, l, 3), Math.cos(a)*.08, l/2, Math.sin(a)*.08, Math.sin(a)*.35, 0, -Math.cos(a)*.35); } return k; }
export function caneClump() { const k = new Kit(); for (let i = 0; i < 5; i++) { const x = R(.22,-.22), z = R(.22,-.22), l = R(2.5,2); k.cyl('wood', i%2 ? '#8e7a4a' : '#8a5a4c', .045, .055, l, x, 0, z, 5); for (let j = 0; j < 5; j++) { const a = j*1.3+i; k.add('cloth', j%2 ? '#7da244' : '#92b155', new THREE.ConeGeometry(.05, 1.15, 3), x+Math.cos(a)*.38, l+.15, z+Math.sin(a)*.38, Math.sin(a)*1.05, 0, -Math.cos(a)*1.05); } } return k; }
export function teaBush() { const k = new Kit(); k.sph('leaf', '#3f7039', .42, 0, .25, 0, 1, .75, 1); k.sph('leaf', '#4f8443', .28, .2, .42, .1, 1, .7, 1); return k; }

// 圳道：長度沿 z，回傳水面網格
export function canal(k, len, w, mat) {
  for (const s of [-1,1]) { k.box('stone', '#99917f', .4, .5, len, s*(w/2+.2), 0, 0); k.box('plaster', COL.earth, .9, .3, len, s*(w/2+.8), 0, 0); }
  const g = new THREE.PlaneGeometry(w, len, 1, 1).rotateX(-PI/2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i)*w/2.2, uv.getY(i)*len/5);
  const m = new THREE.Mesh(g, mat); m.position.y = .3; m.receiveShadow = true; return m;
}
export function waterwheel(r = 1.9) {
  const k = new Kit(); for (const z of [-.42,.42]) { k.add('wood', COL.wood, new THREE.TorusGeometry(r, .07, 6, 28), 0, 0, z); k.add('wood', COL.wood, new THREE.TorusGeometry(r*.55, .05, 6, 20), 0, 0, z); }
  for (let i = 0; i < 14; i++) { const a = i/14*PI*2, c = Math.cos(a), s = Math.sin(a); if (i%2 === 0) for (const z of [-.42,.42]) k.rod('wood', COL.woodL, .045, [0,0,z], [c*r,s*r,z]); k.add('wood', '#8a6540', new THREE.BoxGeometry(.55, .05, .84), c*r, s*r, 0, 0, 0, a); k.add('wood', '#b59a5c', new THREE.CylinderGeometry(.1,.1,.6,7), c*r*1.02, s*r*1.02, .5, PI/2-.25, 0, 0); }
  k.add('wood', COL.woodD, new THREE.CylinderGeometry(.12,.12,1.9,8), 0, 0, 0, PI/2); return k.build();
}
export function snakeCage(L = 4) { // 竹蛇籠：竹篾編成長筒，內裝溪石
  const k = new Kit(), r = .42; for (let i = 0; i < 9; i++) { const a = i/9*PI*2, y = Math.sin(a)*r+r, z = Math.cos(a)*r; k.rod('wood', i%2 ? '#b39b58' : '#9c8446', .03, [-L/2,y,z], [L/2,y,z], 4); }
  for (let j = 0; j <= 8; j++) k.add('wood', '#a88f50', new THREE.TorusGeometry(r, .03, 4, 14), -L/2+j/8*L, r, 0, 0, PI/2); for (let i = 0; i < 34; i++) k.sph('stone', i%2 ? '#8b8b84' : '#a19e94', R(.26,.16), R(L/2-.15,-L/2+.15), r+R(.16,-.2), R(.18,-.18), 1, .8, 1, 0); return k;
}
export function sluice(k, n = 5, gw = 1.05) { // 曹公圳五孔水門：磚砌圓拱，迎水面有船形座墩
  const tot = n*gw, H = 2.15, D = 1.1, s = new THREE.Shape(); s.moveTo(-tot/2-.5, -.7); s.lineTo(tot/2+.5, -.7); s.lineTo(tot/2+.5, H); s.lineTo(-tot/2-.5, H); s.closePath(); const r = gw/2-.17;
  for (let i = 0; i < n; i++) { const x = -tot/2+(i+.5)*gw, p = new THREE.Path(); p.moveTo(x-r, -.6); p.lineTo(x-r, 1.05); p.absarc(x, 1.05, r, PI, 0, true); p.lineTo(x+r, -.6); p.closePath(); s.holes.push(p); for (const z of [-D/2-.02,D/2+.02]) k.add('brick', '#8f3f2c', new THREE.TorusGeometry(r+.06, .06, 5, 12, PI), x, 1.05, z); }
  const g = new THREE.ExtrudeGeometry(s, { depth:D, bevelEnabled:false, curveSegments:8 }); k.add('brick', COL.brick2, g, 0, 0, -D/2);
  for (let i = 0; i <= n; i++) { const q = new THREE.CylinderGeometry(.24, .3, 1.5, 3).rotateY(PI); q.scale(.72, 1, 1.7); q.computeVertexNormals(); k.add('brick', COL.brick, q, -tot/2+i*gw, .05, -D/2-.3); k.box('stone', COL.granite, .34, .1, .8, -tot/2+i*gw, .8, -D/2-.26); }
  k.box('stone', COL.granite, tot+1.2, .16, D+.3, 0, H, 0); for (const z of [-D/2-.05,D/2+.05]) k.box('brick', COL.brick, tot+1.1, .22, .14, 0, H+.16, z);
  for (let i = 0; i <= n; i++) k.box('wood', COL.woodD, .09, 1.3, .09, -tot/2+i*gw, H+.16, -D/2+.05); k.rod('wood', COL.woodL, .07, [-tot/2-.1,H+1.45,-D/2+.05], [tot/2+.1,H+1.45,-D/2+.05]);
}
export function bian(k, w = 1.1) { // 汴：木樁與閘板構成的分水設施
  for (const s of [-1,1]) { k.cyl('wood', COL.woodD, .09, .11, 1.9, s*(w/2+.1), -.5, 0, 7); for (let i = 0; i < 3; i++) k.sph('stone', i%2 ? '#8b8b84' : '#a19e94', .3, s*(w/2+.42), .12+i*.13, -.35+i*.35, 1, .8, 1, 0); }
  k.box('wood', '#8a6540', w+.1, .5, .07, 0, -.02, 0); k.box('wood', COL.wood, w+.6, .1, .14, 0, 1.25, 0); k.box('wood', COL.woodD, .07, 1.1, .07, 0, .3, .06); k.box('wood', COL.woodL, w+.9, .07, .36, 0, .66, .32);
}
export function footbridge(k, L = 4) { // 竹木便橋
  for (let i = -2; i <= 2; i++) k.cyl('wood', BAM[(i+2)%3], .08, .08, L, i*.17, .68-L/2, 0, 6, PI/2); for (const e of [-1,1]) { k.box('wood', COL.woodD, 1.2, .14, .2, 0, .5, e*(L/2-.35)); for (const s of [-1,1]) k.cyl('wood', COL.wood, .05, .05, 1, s*.48, .5, e*(L/2-.5), 5); } k.rod('wood', BAM[1], .035, [.48,1.42,-L/2+.5], [.48,1.42,L/2-.5], 5);
}
export function gabion() { // 籠仔笱（石笱）：頭寬尾狹，狀如倒筍
  const k = new Kit(), h = 2.5; for (let i = 0; i < 12; i++) { const a = i/12*PI*2; k.rod('wood', i%2 ? '#b39b58' : '#9c8446', .035, [Math.cos(a)*.85,0,Math.sin(a)*.85], [Math.cos(a)*.16,h,Math.sin(a)*.16], 4); }
  for (let j = 0; j < 6; j++) { const t = j/6; k.add('wood', '#a88f50', new THREE.TorusGeometry(.85-.69*t, .035, 3, 12), 0, t*h+.06, 0, PI/2); } for (let i = 0; i < 26; i++) { const t = R(.75), r = (.68-.6*t)*Math.sqrt(R()), a = R(6.28); k.sph('stone', i%2 ? '#8b8b84' : '#a19e94', R(.25,.15), Math.cos(a)*r, t*h+.12, Math.sin(a)*r, 1, .8, 1, 0); } return k;
}
// --- 船 ---
function hull(L, B, H, sheer, color, k, kind = 'wood') {
  const n = 16, rows = [], P = [], I = []; for (let i = 0; i <= n; i++) { const t = i/n*2-1, e = Math.abs(t), b = B/2*(1-Math.pow(e,2.6)*(t > 0 ? .86 : .55)), top = H+sheer*e*e*(t < 0 ? 1.25 : 1), bot = .55*H*Math.pow(e,3); rows.push([t*L/2, b, top, bot]); }
  for (const [x,b,t,o] of rows) for (const [z,y] of [[-b,t],[-b*.94,o+(t-o)*.45],[-b*.45,o+.06],[0,o],[b*.45,o+.06],[b*.94,o+(t-o)*.45],[b,t]]) P.push(x,y,z);
  for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const a = i*7+j, b = a+1, c = a+7, d = c+1; I.push(a,b,c,b,d,c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P,3)); g.setIndex(I); g.computeVertexNormals(); k.add(kind === 'metal' ? 'cloth' : 'thatch', color, g);
  const s = new THREE.Shape(); rows.forEach(([x,b], i) => i ? s.lineTo(x,b*.96) : s.moveTo(x,b*.96)); [...rows].reverse().forEach(([x,b]) => s.lineTo(x,-b*.96)); const dg = new THREE.ShapeGeometry(s); dg.rotateX(-PI/2); k.add('wood', '#a07a4e', dg, 0, H*.8, 0); return rows;
}
export function junk(s = 1, { c = '#7a4a2c', eye = true, flag = '#b8352a' } = {}) { // 戎克船
  const k = new Kit(), L = 11; hull(L, 3.1, 1.5, 1.15, c, k); k.box('wood', '#8f2f25', L*.56, .12, 2.75, -.9, 1.42, 0);
  k.box('wood', '#8a5b36', 2.4, 1.15, 2.1, -3.2, 1.4, 0); k.add('thatch', '#a58a52', roofGeo(2.8, 2.7, .5, 0), -3.2, 2.5, 0, 0, 0, 0, true); k.box('wood', COL.woodD, .1, 1.7, .9, -5.5, .1, 0);
  for (const [x,h] of [[.4,7.2],[3.6,5.2]]) k.cyl('wood', '#5b3a22', .07, .14, h, x, 1.2, 0, 7);
  for (let i = 0; i < 6; i++) k.sph('cloth', i%2 ? '#cdbb8d' : '#b9a26c', .42, -.9+(i%3)*.75, 1.75+(i > 2 ? .4 : 0), i%2 ? .5 : -.45, 1.1, .75, .9);
  if (eye) for (const z of [-1,1]) { k.add('cloth', '#f2ecdc', new THREE.CircleGeometry(.24, 14), 4.15, 1.75, z*1.12, 0, z > 0 ? .55 : PI-.55); k.add('cloth', '#1a1512', new THREE.CircleGeometry(.11, 12), 4.16, 1.75, z*1.14, 0, z > 0 ? .55 : PI-.55); }
  const sail = (x, h, w, y) => { const n = 7, sh = new THREE.Shape(); sh.moveTo(-w*.62,0); sh.lineTo(w*.38,.12); sh.lineTo(w*.4,h*.72); sh.quadraticCurveTo(w*.1,h*1.02,-w*.34,h); sh.quadraticCurveTo(-w*.72,h*.55,-w*.62,0); const g = new THREE.ShapeGeometry(sh, 10); k.add('thatch', '#b98e58', g, x, y, .22, 0, .22); for (let i = 0; i <= n; i++) { const t = i/n; k.rod('wood', '#5e3d22', .035, [x-w*(.62-.05*t)*(i === n ? .55 : 1),y+h*t*.97,.27], [x+w*.39*(i === n ? .2 : 1),y+h*t*.97,.18], 4); } };
  sail(.3, 4.9, 3.9, 2.9); sail(3.55, 3.3, 2.5, 2.6); k.box('cloth', flag, .9, .4, .03, .9, 8.15, 0); const g = k.build(); g.scale.setScalar(s); return g;
}
export function steamer(s = 1) { // 蒸汽輪船
  const k = new Kit(); hull(17, 3.7, 2, .8, '#23282b', k, 'metal'); k.box('wood', '#a98a5c', 10, .12, 3.1, -1.4, 1.72, 0); for (const z of [-1,1]) for (let i = 0; i < 12; i++) k.cyl('metal', '#d9d3c2', .03, .03, .7, -6.2+i*.95, 1.9, z*1.62, 5); for (const z of [-1,1]) k.rod('metal', '#d9d3c2', .035, [-6.3,2.6,z*1.62], [4.3,2.6,z*1.62]);
  k.box('plaster', '#efe9da', 6, 1.3, 2.5, -.8, 2, 0); k.box('plaster', '#e5dcc6', 2.5, 1.1, 2.1, 1.2, 3.3, 0); k.box('wood', '#7a5433', 6.5, .1, 2.9, -.8, 3.3, 0); for (let i = 0; i < 6; i++) for (const z of [-1,1]) k.cyl('metal', '#3c6670', .18, .18, .06, -3.2+i*.9, 2.6, z*1.27, 12, PI/2);
  k.cyl('metal', '#1f2223', .46, .5, 3.2, -1.3, 3.3, 0, 16); k.cyl('metal', '#b0472f', .48, .48, .7, -1.3, 5.2, 0, 16); for (const [x,h] of [[5,7],[-6,6]]) { k.cyl('wood', '#7d5a38', .06, .12, h, x, 2, 0, 8); k.rod('metal', '#2a2a2a', .02, [x,2+h,0], [x > 0 ? 8 : -8,2.6,0], 3); k.rod('wood', '#7d5a38', .05, [x,3.2,0], [x-(x > 0 ? 2.5 : -2.5),5.2,0]); }
  const g = k.build(); g.scale.setScalar(s); return g;
}
export function sampan(s = 1) { const k = new Kit(); hull(6, 1.5, .65, .6, '#80532f', k); k.add('thatch', '#9f8450', new THREE.CylinderGeometry(.72,.72,2,12,1,true,0,PI), -.5, .62, 0, 0, 0, PI/2); for (let i = 0; i < 4; i++) k.box('wood', i%2 ? '#b99660' : '#a5814c', .5, .4, .5, 1+(i%2)*.55, .5, i > 1 ? .3 : -.3); const g = k.build(); g.scale.setScalar(s); return g; }
// 水牛與黃牛
export function ox(color = '#5f5148') {
  const G = new THREE.Group(), k = new Kit(); k.sph('cloth', color, .62, 0, 1.15, 0, 1.55, .92, .85, 2); k.sph('cloth', color, .5, .62, 1.28, 0, 1, 1, .85, 2); k.rod('cloth', color, .24, [.85,1.35,0], [1.35,1.5,0]); k.sph('cloth', color, .3, 1.5, 1.45, 0, 1.35, .9, .8, 2); k.sph('cloth', '#3a302a', .17, 1.84, 1.36, 0);
  for (const z of [-1,1]) { k.rod('stone', '#d4c8ac', .06, [1.38,1.68,z*.18], [1.15,1.86,z*.52], 6); k.rod('stone', '#d4c8ac', .035, [1.15,1.86,z*.52], [.9,2.08,z*.6], 5); k.sph('cloth', color, .12, 1.3,1.55,z*.33, .6, .5, 1.5); } k.rod('cloth', '#3a302a', .035, [-.95,1.35,0], [-1.1,.65,0]); G.add(k.build());
  G.userData.legs = [[.6,.28],[.6,-.28],[-.6,.28],[-.6,-.28]].map(([x,z]) => { const q = new Kit(); q.cyl('cloth', color, .15, .1, .95, 0, -.95, 0, 7); const g = q.build(); g.position.set(x,.95,z); G.add(g); return g; }); return G;
}
export function sacks(k, x, z, nx, nz, ny, c = ['#cbb98c','#bda572','#d6c8a2']) { for (let y = 0; y < ny; y++) for (let i = 0; i < nx-y*.5; i++) for (let j = 0; j < nz; j++) k.sph('cloth', c[(i+j+y)%3], .42, x+(i+y*.5)*.82+R(.06,-.06), .28+y*.46, z+j*.62, 1.1, .68, .8); }
export function crates(k, x, z, n, c = '#b08a54') { for (let i = 0; i < n; i++) k.box('wood', c, .78, .62, .62, x+(i%3)*.86, (i/6|0)*.63, z+((i/3|0)%2)*.72, R(.08,-.08)); }

// 牛車：兩輪木車，車上載貨；o.userData.step(t) 帶動牛腳與車輪
export function oxcart(load = 'sugar') {
  const G = new THREE.Group(), o = ox('#8a6238'), k = new Kit(); o.position.x = 2.1; G.add(o); k.box('wood', COL.woodL, 2.6, .12, 1.3, -.6, .95, 0); for (const s of [-1,1]) { k.box('wood', COL.wood, 2.6, .34, .08, -.6, 1.05, s*.62); k.rod('wood', COL.wood, .06, [.6,1,s*.5], [2.3,1.25,s*.42]); } k.rod('wood', COL.woodD, .08, [2.3,1.55,-.5], [2.3,1.55,.5]);
  if (load === 'sugar') for (let i = 0; i < 9; i++) k.sph('cloth', ['#ded0a8','#cfbf93','#e8dcb9'][i%3], .4, -1.5+(i%4)*.62+(i > 3 ? .2 : 0), i > 7 ? 1.95 : i > 3 ? 1.65 : 1.3, (i%2-.5)*.5, 1.1, .7, .9); else for (let i = 0; i < 6; i++) k.box('wood', '#b9935c', .7, .55, .55, -1.45+(i%3)*.78, i > 2 ? 1.62 : 1.06, (i%2-.5)*.35);
  const W = [-1,1].map(s => { const q = new Kit(); q.add('wood', COL.woodD, new THREE.TorusGeometry(.72, .09, 6, 22)); for (let i = 0; i < 4; i++) q.box('wood', COL.woodL, 1.35, .09, .07, 0, -.045, 0, 0, 0, i*PI/4); q.cyl('wood', COL.wood, .14, .14, .2, 0, -.1, 0, 10, PI/2); const g = q.build(); g.position.set(-.7,.8,s*.8); G.add(g); return g; });
  G.add(k.build()); G.userData.step = t => { W.forEach(w => w.rotation.z = -t*1.4); o.userData.legs.forEach((l, i) => l.rotation.z = Math.sin(t*4+(i%3 ? PI : 0))*.32); }; return G;
}
// 碼頭吊桿：回傳可旋轉的桿臂、繩索與貨物
export function crane() {
  const G = new THREE.Group(), k = new Kit(), a = new Kit(); k.cyl('stone', COL.granite, .9, 1.05, .5, 0, 0, 0, 14); k.cyl('wood', COL.woodD, .16, .22, 5.4, 0, .5, 0, 10); G.add(k.build());
  a.rod('wood', COL.woodL, .12, [0,1.4,0], [4.6,5.6,0]); a.rod('wood', COL.woodD, .03, [0,5.7,0], [4.6,5.6,0], 4); a.cyl('wood', COL.wood, .32, .32, .7, -.5, 1.1, 0, 12, PI/2); a.rod('wood', COL.woodD, .03, [-.5,1.5,0], [0,5.7,0], 4); a.add('metal', '#3a3a3a', new THREE.TorusGeometry(.18,.05,6,14), 4.6, 5.5, 0);
  const arm = a.build(), q = new Kit(), r = new Kit(); q.cyl('wood', '#3b2a1c', .025, .025, 1, 0, -1, 0, 5); const rope = q.build(); rope.position.set(4.6,5.4,0); for (let i = 0; i < 4; i++) r.sph('cloth', ['#ded0a8','#e8dcb9'][i%2], .42, (i%2-.5)*.62, .1+(i > 1 ? .5 : 0), 0, 1.1, .7, .95); r.rod('wood', '#3b2a1c', .02, [-.5,.1,0], [0,1.1,0], 4); r.rod('wood', '#3b2a1c', .02, [.5,.1,0], [0,1.1,0], 4); const load = r.build(); load.position.set(4.6,1,0); arm.add(rope, load); G.add(arm);
  G.userData.step = t => { const c = (t*.07)%1, s = v => { v = Math.max(0, Math.min(1, v)); return v*v*(3-2*v); }, up = s(c/.18)-s((c-.42)/.16), sw = s((c-.2)/.2)-s((c-.7)/.25); arm.rotation.y = .25+sw*2.5; const y = .25+up*2.9+(sw > .9 && up < .5 ? .5 : 0); load.position.y = y; load.visible = c < .6; rope.scale.y = 5.4-y-1.1; }; return G;
}
// 剖開的樟腦蒸餾灶：由下而上為爐火、水鍋、木片蒸桶、冷凝桶；缺口朝 +z
export function stillCutaway() {
  const G = new THREE.Group(), k = new Kit(), A = PI*.30, L = PI*1.40, half = (kind, c, r0, r1, h, y, t) => { k.add(kind, c, new THREE.CylinderGeometry(r0, r1, h, 30, 1, true, A, L), 0, y+h/2, 0); k.add(kind, c, flip(new THREE.CylinderGeometry(r0-t, r1-t, h, 30, 1, true, A, L)), 0, y+h/2, 0); for (const e of [A, A+L]) k.add(kind, c, new THREE.BoxGeometry(t, h, .05), Math.sin(e)*((r0+r1)/2-t/2), y+h/2, Math.cos(e)*((r0+r1)/2-t/2), 0, e-PI/2); };
  half('brick', COL.brick2, 1.35, 1.5, 1.15, 0, .28); half('wood', COL.woodL, .98, 1.12, 1.5, 1.45, .12); half('stone', '#8a5f48', .78, 1.0, 1.05, 3.0, .1);
  k.cyl('metal', '#3a3a3a', 1.12, .7, .34, 0, 1.1, 0, 26); k.cyl('glow', '#6fb3cf', .98, .98, .04, 0, 1.4, 0, 26); for (let i = 0; i < 7; i++) k.rod('wood', COL.woodD, .09, [-.7+i*.22,.1,-.5], [-.5+i*.18,.16,.9]); for (let i = 0; i < 5; i++) k.add('glow', i%2 ? '#ffb03c' : '#ff6a2c', new THREE.ConeGeometry(.2,.62,7), -.5+i*.25, .5, .1+(i%2)*.25);
  for (let i = 0; i < 120; i++) { const a = R(6.28), r = Math.sqrt(R())*.84; k.box('wood', ['#c69b6a','#b5875a','#d8b183'][i%3], .3, .05, .13, Math.sin(a)*r, 1.6+R(1.15), Math.cos(a)*r, a, R(.6), R(.6)); } for (let i = 0; i < 90; i++) { const a = A+R(L), y = R(.95); k.sph('plaster', '#fbfcfa', R(.085,.05), Math.sin(a)*(.84-y*.18), 3.05+y, Math.cos(a)*(.84-y*.18), 1, 1, 1, 0); } k.cyl('stone', '#8a5f48', .8, .8, .08, 0, 4.05, 0, 26);
  G.add(k.build()); const geo = new THREE.SphereGeometry(.06, 6, 5), mat = new THREE.MeshBasicMaterial({ color: '#f4fbff', transparent: true, opacity: .75 }), P = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Mesh(geo, mat); m.userData = [i/26, R(.62,-.62), R(.5,-.25)]; G.add(m); return m; }); G.userData.step = t => P.forEach(m => { const [o, x, z] = m.userData, q = (t*.16+o)%1; m.position.set(x*(1-q*.35)+Math.sin(t*2+o*20)*.05, 1.5+q*2.4, z*(1-q*.3)+.28); m.scale.setScalar(.6+q); }); return G;
}
const flip = g => { const i = g.index.array; for (let a = 0; a < i.length; a += 3) { const q = i[a]; i[a] = i[a+1]; i[a+1] = q; } const n = g.attributes.normal; for (let a = 0; a < n.count; a++) n.setXYZ(a, -n.getX(a), -n.getY(a), -n.getZ(a)); return g; };

// 平埔族群服飾：依「地點＋年代」設計，考據對照表見 README「平埔族服飾考據」
// 看得出差別的三個時期：十八世紀前期（岸裡社）、乾隆中期（薙髮令後）、十九世紀（埔里）
import * as THREE from 'three';
import { Kit } from './kit.js';
const SKIN = '#b98560', HAIR = '#1b1614', PI = Math.PI;
const RAMIE = '#e9e1cd', BLACK = '#25242b', INDIGO = '#2f4563', RED = '#b0342c', NAVY = '#27406b', WHITE = '#f6f2e6', HIDE = '#a9713f', SHELL = '#f1ead8', AGATE = '#b5502e', BRASS = '#c49a45';

// top：vest 無袖方衣／sleeve 有袖露臍短衣／ritual 織花短衣／han 漢式大襟衫／gown 長袍馬褂／bare 裸上身
// low：cloth 圍布／tube 桶裙加裹腿／apron 織花前遮布與裹腿／pants 漢式寬褲　hair：crop 剪髮覆額／queue 薙髮留辮／wrap 黑頭巾／flower 盤髮紅帶簪花
export const ATTIRE = {
  // 雍正年間，岸裡社（貓霧捒圳）
  anliChief:  { pp:1, top:'vest', low:'cloth', hair:'crop', hide:1, ear:1, beads:2, bangle:1 },
  anliWoman:  { pp:1, top:'sleeve', low:'tube', hair:'flower', beads:2, bangle:1 },
  anliWorker: { pp:1, top:'bare', low:'cloth', hair:'crop', ear:1, bangle:1 },
  // 乾隆二十三年（1758）薙髮令以後，土牛溝沿線
  interpreter:{ pp:1, top:'gown', low:'pants', hair:'queue', ear:1, shoe:1 },
  guard:      { pp:1, top:'vest', low:'cloth', hair:'queue', ear:1, beads:1 },
  hunter:     { pp:1, top:'bare', low:'cloth', lowC:WHITE, hair:'queue', hide:1, ear:1, bangle:1 },
  // 十八世紀平原聚落（番社采風圖所繪時期）
  plainMan:   { pp:1, top:'vest', low:'cloth', hair:'crop', ear:1, beads:1, bangle:1 },
  plainWoman: { pp:1, top:'sleeve', topC:INDIGO, low:'tube', hair:'wrap', beads:1, bangle:1 },
  plainGirl:  { pp:1, top:'sleeve', low:'tube', hair:'flower', beads:2, bangle:1 },
  plainKid:   { pp:1, top:'vest', low:'cloth', hair:'crop', bangle:1 },
  // 十九世紀埔里：日常漢式化，祭儀仍穿織花衣
  puliMan:    { pp:1, top:'han', topC:'#4b5f72', low:'pants', hair:'queue' },
  puliWoman:  { pp:1, top:'han', topC:INDIGO, low:'tube', hair:'wrap', beads:1, bangle:1 },
  puliLate:   { pp:1, top:'han', topC:'#3d5a6e', low:'pants', hair:'wrap', beads:1, bangle:1 },
  puliElder:  { pp:1, top:'han', topC:'#33405a', low:'tube', hair:'wrap', beads:2, bangle:1, old:1 },
  puliRiteF:  { pp:1, top:'ritual', low:'apron', hair:'rite', beads:2, bangle:1 },
  puliRiteM:  { pp:1, top:'ritual', low:'apron', man:1, hair:'queue', beads:2 }
};

// 環繞圓柱的小織紋（菱形或方點），y 為高度，r 為該處半徑
function ring(k, c, r, y, n, s, turn = PI/4, off = 0) { for (let i = 0; i < n; i++) { const a = (i+off)/n*PI*2, g = new THREE.BoxGeometry(s, s, .012); g.rotateZ(turn); k.add('cloth', c, g, Math.sin(a)*r, y, Math.cos(a)*r, 0, a, 0); } }
const torus = (k, kind, c, R, r, x, y, z, rx = PI/2, n = 20) => k.add(kind, c, new THREE.TorusGeometry(R, r, 6, n), x, y, z, rx);

export function pingpuFigure(l) {
  const G = new THREE.Group(), k = new Kit(), T = l.top, tc = l.topC || RAMIE, tube = l.low === 'tube', wrapLeg = tube || (l.low === 'apron' && !l.man), han = T === 'han' || T === 'gown';
  // 上身：膚色軀幹在內，衣服套在外
  k.cyl('cloth', SKIN, .195, .2, .66, 0, .76, 0, 16); k.sph('cloth', T === 'bare' ? SKIN : T === 'gown' ? '#2a3547' : tc, .215, 0, 1.4, 0, 1.08, .5, .8, 2); k.cyl('cloth', SKIN, .075, .09, .14, 0, 1.47, 0, 10);
  if (T === 'vest' || T === 'sleeve' || T === 'ritual') {
    const y0 = T === 'ritual' ? .9 : .99; k.cyl('cloth', tc, .215, .245, 1.42-y0, 0, y0, 0, 20);
    if (T === 'ritual') { // 苧麻白底，下半部以紅毛線、深藍棉線挑織方點與菱形；白布鑲邊、銅鈴扣、下襬流蘇
      const at = y => .245-(y-y0)/(1.42-y0)*.03+.006;
      for (const [y, h, c] of [[.905,.022,NAVY],[.935,.075,RED],[1.018,.018,NAVY],[1.046,.075,RED],[1.13,.018,NAVY]]) k.cyl('cloth', c, at(y+h), at(y), h, 0, y, 0, 24);
      ring(k, WHITE, at(.972)+.004, .972, 16, .036); ring(k, NAVY, at(.972)+.008, .972, 16, .017); ring(k, WHITE, at(1.083)+.004, 1.083, 16, .036, PI/4, .5); ring(k, RED, at(1.18), 1.18, 20, .018, 0); ring(k, NAVY, at(1.215), 1.215, 20, .014, 0, .5);
      for (let i = 0; i < 26; i++) { const a = i/26*PI*2; k.rod('cloth', i%3 ? RAMIE : RED, .006, [Math.sin(a)*.245,.9,Math.cos(a)*.245], [Math.sin(a)*.255,.82,Math.cos(a)*.255], 4); }
      for (let i = 0; i < 4; i++) k.sph('metal', BRASS, .018, .0, 1.33-i*.1, .262-i*.004);
      for (const s of [-1,1]) k.box('cloth', WHITE, .024, .48, .014, s*.026, .91, .243, 0, -.04);
    } else {
      const c = T === 'sleeve' ? RED : BLACK; k.cyl('cloth', c, .249, .25, .022, 0, y0, 0, 20); for (const s of [-1,1]) k.box('cloth', c, .018, 1.38-y0, .012, s*.022, y0, .236, 0, -.05);
      if (T === 'vest') k.box('cloth', SKIN, .026, 1.36-y0, .01, 0, y0, .238, 0, -.05);
    }
    torus(k, 'cloth', T === 'ritual' ? WHITE : RED, .105, .02, 0, 1.475, .01); // 領緣：茜紅織線；織花衣為白布鑲邊
  }
  if (T === 'han') { k.cyl('cloth', tc, .225, .3, .74, 0, .68, 0, 18); k.cyl('cloth', WHITE, .302, .303, .02, 0, .68, 0, 18); torus(k, 'cloth', WHITE, .1, .018, 0, 1.478, .01); k.rod('cloth', WHITE, .012, [.02,1.45,.165], [.15,1.25,.222], 5); k.rod('cloth', WHITE, .012, [.15,1.25,.222], [.2,.7,.235], 5); for (const [x,y,z] of [[.09,1.35,.215],[.165,1.14,.225],[.185,.94,.228]]) k.sph('cloth', BLACK, .02, x, y, z); }
  if (T === 'gown') { k.cyl('cloth', '#3d5878', .24, .36, .9, 0, .16, 0, 16); k.cyl('cloth', '#2a3547', .23, .3, .5, 0, .92, 0, 16); torus(k, 'cloth', '#d9d3c2', .095, .016, 0, 1.48, .01); for (let i = 0; i < 4; i++) k.box('cloth', '#d9b45a', .09, .014, .014, 0, 1.33-i*.11, .225+i*.018); }
  if (l.hide) { const g = new THREE.CylinderGeometry(.25, .34, .72, 18, 1, true, PI*.55, PI*.9); k.add('cloth', HIDE, g, 0, 1.07, 0); k.add('cloth', HIDE, new THREE.SphereGeometry(.255, 16, 8, PI*.95, PI*1.1, 0, PI/2), 0, 1.36, 0); for (let i = 0; i < 13; i++) { const a = PI*(.68+(i*.37%1)*.66), y = .8+(i*.61%1)*.56, r = .345-(y-.71)/.72*.09; k.add('cloth', WHITE, new THREE.SphereGeometry(.018, 6, 5), Math.sin(a)*r, y, Math.cos(a)*r); } k.rod('cloth', '#7c4f2a', .018, [-.2,1.44,.06], [-.08,1.34,.235], 6); k.rod('cloth', '#7c4f2a', .018, [-.08,1.34,.235], [.14,1.14,.235], 6); k.rod('cloth', '#7c4f2a', .018, [.14,1.14,.235], [.262,1,.06], 6); }
  // 下身
  if (l.low === 'cloth') { const c = l.lowC || BLACK; k.cyl('cloth', c, .225, .275, .42, 0, .43, 0, 16); k.cyl('cloth', l.lowC ? '#dcd5c2' : '#3a3942', .232, .234, .05, 0, .82, 0, 16); k.box('cloth', c, .15, .44, .02, .03, .39, .262, 0, -.05); }
  if (tube) { k.cyl('cloth', BLACK, .24, .27, .54, 0, .32, 0, 18); if (T !== 'han') k.cyl('cloth', RED, .246, .247, .045, 0, .82, 0, 18); k.cyl('cloth', '#4a3b46', .272, .273, .018, 0, .34, 0, 18); }
  if (l.low === 'apron') { k.cyl('cloth', BLACK, .225, .265, .5, 0, .36, 0, 18); k.box('cloth', RAMIE, .3, .42, .016, 0, .4, .272, 0, -.05); for (const [y, c] of [[.43,RED],[.5,NAVY],[.56,RED],[.66,RED]]) k.box('cloth', c, .3, .035, .014, 0, y, .28-(y+.0175-.61)*.05, 0, -.05); for (let i = 0; i < 5; i++) { const g = new THREE.BoxGeometry(.034,.034,.01); g.rotateZ(PI/4); k.add('cloth', WHITE, g, -.12+i*.06, .577, .291); } for (let i = 0; i < 11; i++) k.rod('cloth', i%2 ? RED : RAMIE, .006, [-.14+i*.028,.4,.276], [-.14+i*.028,.33,.28], 4); k.cyl('cloth', RED, .24, .242, .06, 0, .82, 0, 18); }
  if (l.low === 'pants' && T !== 'gown') k.cyl('cloth', BLACK, .25, .27, .2, 0, .5, 0, 16);
  // 瑪瑙珠、螺貝項飾
  for (let q = 0; q < (l.beads || 0); q++) { const n = 17+q*6, rx = .15+q*.035, dy = .11+q*.08; for (let i = 0; i < n; i++) { const a = -PI*.62+i/(n-1)*PI*1.24, f = (Math.cos(a)+.3)/1.3; k.sph('cloth', q ? (i%2 ? SHELL : '#33557d') : i%4 === 2 ? SHELL : AGATE, .019, Math.sin(a)*rx, 1.49-f*dy, Math.cos(a)*(.16+q*.012)+.075*Math.max(f, 0)); } }
  // 頭部
  const H = new THREE.Group(), h = new Kit(); h.sph('cloth', SKIN, .175, 0, .14, 0, .92, 1.12, .98, 2); h.sph('cloth', SKIN, .035, 0, .13, .17, .8, 1, 1);
  const hc = l.old ? '#8f8b86' : HAIR;
  for (const s of [-1,1]) { h.sph('cloth', '#1a1512', .02, s*.065, .17, .158); h.sph('cloth', SKIN, .04, s*.165, .14, 0, .5, 1, .8); h.box('cloth', hc, .06, .012, .02, s*.065, .205, .16);
    if (l.ear) { h.cyl('cloth', T === 'gown' ? '#5f3d2a' : SHELL, .034, .034, .03, s*.178, .06, .005, 12, 0, PI/2); if (T !== 'gown') h.cyl('cloth', AGATE, .014, .014, .036, s*.18, .06, .005, 8, 0, PI/2); } else if (!l.man && l.hair !== 'queue') h.sph('metal', BRASS, .016, s*.18, .075, .01); }
  h.box('cloth', '#8e4f42', .07, .014, .02, 0, .055, .155);
  if (l.hair === 'crop') { h.sph('cloth', hc, .19, 0, .185, -.03, 1, 1.02, .98, 2); for (let i = 0; i < 17; i++) { const a = (i-8)*.13; h.box('cloth', hc, .027, .07+(i%3)*.008, .022, Math.sin(a)*.166, .218-(i%3)*.008, Math.cos(a)*.162, a); } for (let i = 0; i < 9; i++) { const a = PI+(i-4)*.3; h.box('cloth', hc, .065, .14, .035, Math.sin(a)*.17, .03, Math.cos(a)*.165-.01, a); } }
  if (l.hair === 'queue') { h.sph('cloth', hc, .165, 0, .2, -.05, .95, .95, .9, 2); h.rod('cloth', hc, .03, [0,.1,-.19], [0,-.5,-.27], 6); h.sph('cloth', RED, .03, 0, -.5, -.27); }
  if (l.hair === 'wrap') { h.sph('cloth', hc, .18, 0, .17, -.03, 1, 1, .97, 2); h.sph('cloth', BLACK, .2, 0, .225, -.035, 1, .86, 1, 2); torus(h, 'cloth', '#34323c', .178, .034, 0, .225, -.02, PI/2-.12); h.sph('cloth', BLACK, .07, .03, .17, -.235, 1, .8, .7, 1); h.box('cloth', BLACK, .1, .24, .02, .05, -.06, -.235, 0, .1); h.box('cloth', RED, .1, .025, .024, .05, -.045, -.235, 0, .1); }
  if (l.hair === 'flower' || l.hair === 'rite') { h.sph('cloth', hc, .188, 0, .18, -.035, 1, 1.04, .97, 2); h.sph('cloth', hc, .12, 0, .36, -.05, 1.1, .6, 1.1, 2); torus(h, 'cloth', RED, .125, .02, 0, .325, -.05); }
  if (l.hair === 'flower') for (const [a, c] of [[-.9,'#f1e7c4'],[-.5,'#d98aa0'],[.7,'#e7c04c']]) { h.sph('cloth', c, .032, Math.sin(a)*.14, .345, -.05+Math.cos(a)*.14); h.sph('leaf', '#5f7d3c', .024, Math.sin(a+.2)*.145, .325, -.05+Math.cos(a+.2)*.145); }
  if (l.hair === 'rite') { torus(h, 'cloth', WHITE, .182, .022, 0, .245, -.01, PI/2-.1, 24); for (let i = 0; i < 9; i++) { const a = (i-4)*.24, x = Math.sin(a)*.2, z = Math.cos(a)*.2-.01; h.sph('cloth', i%2 ? AGATE : '#33557d', .017, x, .262, z+.008); for (let j = 0; j < 2; j++) h.sph('cloth', j ? SHELL : i%2 ? '#33557d' : AGATE, .009, x, .222-j*.02, z+.004); } } // 布帶額飾與珠串
  H.add(...h.build().children); H.position.y = 1.56; G.add(k.build(), H);
  // 四肢
  const limb = (x, y, f) => { const q = new Kit(); f(q); const g = q.build(); g.position.set(x,y,0); G.add(g); return g; };
  const sl = T === 'sleeve' || T === 'han' ? tc : T === 'gown' ? '#3d5878' : SKIN, long = han;
  const arm = s => limb(s*.26, 1.38, q => { q.cyl('cloth', sl, .065, sl === SKIN ? .056 : .085, .36, 0, -.36, 0, 10); q.cyl('cloth', T === 'sleeve' || long ? sl : SKIN, long ? .07 : .055, long ? .1 : T === 'sleeve' ? .07 : .046, .26, 0, -.58, .01, 10); if (T === 'sleeve') q.cyl('cloth', RED, .072, .073, .022, 0, -.58, .01, 10); if (T === 'han') q.cyl('cloth', WHITE, .101, .102, .018, 0, -.58, .01, 10);
    if (T === 'ritual') q.cyl('cloth', WHITE, .078, .082, .03, 0, -.07, 0, 12); q.sph('cloth', SKIN, .052, 0, -.64, .02); if (l.bangle) for (let i = 0; i < 3; i++) torus(q, 'metal', i === 1 ? SHELL : BRASS, long ? .05 : .056, .009, 0, -.6+(long ? 0 : .05)+i*.02-.005, .015, PI/2, 12); });
  const leg = s => limb(s*.11, .55, q => { const p = l.low === 'pants'; q.cyl('cloth', p ? BLACK : SKIN, .085, p ? .1 : .055, p ? .42 : .5, 0, p ? -.42 : -.5, 0, 10); if (p) q.cyl('cloth', SKIN, .05, .045, .1, 0, -.52, 0, 8);
    if (wrapLeg) { q.cyl('cloth', BLACK, .088, .07, .27, 0, -.49, 0, 12); for (let i = 0; i < 4; i++) q.cyl('cloth', '#3d3c46', .088-i*.0045, .087-i*.0045, .012, 0, -.28-i*.06, 0, 12); } // 女子以烏布緊裹小腿
    q.box('cloth', l.shoe ? '#1b1714' : SKIN, .1, l.shoe ? .09 : .06, .23, 0, -.55, .05); });
  G.userData = { arms: [arm(-1), arm(1)], legs: [leg(-1), leg(1)], head: H, ph: Math.random()*6 };
  return G;
}

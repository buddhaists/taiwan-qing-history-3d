// 人物：清代服飾的簡化造型與動作
import * as THREE from 'three';
import { Kit } from './kit.js';
import { ATTIRE, pingpuFigure } from './attire.js';
const SKIN = '#c99571', HAIR = '#1b1614', PI = Math.PI;

export function figure(l = {}) {
  if (l.attire) return pingpuFigure(ATTIRE[l.attire]); // 平埔族群：依地點與年代考據的服飾
  const G = new THREE.Group(), k = new Kit(), robe = l.robe || '#55697a', west = l.western, skin = west ? '#dcb394' : SKIN;
  const long = !l.short;
  // 軀幹與衣襬
  if (long && !west) { k.cyl('cloth', robe, .25, .36, .95, 0, .18, 0, 14); k.cyl('cloth', robe, .2, .26, .5, 0, .93, 0, 14); }
  else if (west) { k.cyl('cloth', robe, .22, .3, .75, 0, .62, 0, 14); k.box('cloth', '#f0ece0', .12, .3, .04, 0, 1.08, .2); }
  else { k.cyl('cloth', l.bare ? skin : robe, .2, .25, .62, 0, .78, 0, 14); k.cyl('cloth', l.bare ? robe : '#4a4338', .25, .29, .34, 0, .5, 0, 14); }
  if (l.vest) k.cyl('cloth', l.vest, .215, .275, .56, 0, .9, 0, 14);
  if (l.sash) { k.cyl('cloth', l.sash, .27, .275, .12, 0, .86, 0, 14); k.add('cloth', l.sash, new THREE.BoxGeometry(.1,.95,.5), 0, 1.07, 0, 0, 0, .55); }
  if (l.badge) k.box('metal', '#c9a24a', .24, .24, .02, 0, 1.08, .235);
  if (l.skirt) k.cyl('cloth', '#2f2b38', .27, .37, .6, 0, .14, 0, 14);
  k.sph('cloth', robe, .22, 0, 1.42, 0, 1.08, .5, .8, 2); k.cyl('cloth', skin, .075, .09, .14, 0, 1.47, 0, 10);
  // 頭部
  const H = new THREE.Group(), h = new Kit(); h.sph('cloth', skin, .175, 0, .14, 0, .92, 1.12, .98, 2); h.sph('cloth', skin, .035, 0, .13, .17, .8, 1, 1); for (const s of [-1,1]) { h.sph('cloth', '#1a1512', .02, s*.065, .17, .158); h.sph('cloth', skin, .04, s*.165, .14, 0, .5, 1, .8); h.box('cloth', west ? '#5a3d26' : HAIR, .06, .012, .02, s*.065, .205, .16); }
  h.box('cloth', '#8e4f42', .07, .014, .02, 0, .055, .155);
  const hc = west ? '#5a3d26' : HAIR;
  if (!west && l.hat !== 'bun' && l.hat !== 'wrap' && l.hat !== 'feather') { h.sph('cloth', hc, .165, 0, .2, -.05, .95, .95, .9, 2); h.rod('cloth', hc, .03, [0,.1,-.19], [0,-.5,-.27], 6); }
  else h.sph('cloth', hc, .185, 0, .18, -.035, 1, 1.05, .95, 2);
  if (l.hat === 'bun') h.sph('cloth', hc, .1, 0, .2, -.22);
  if (l.hat === 'cone') { const c = new THREE.ConeGeometry(.42, .24, 20, 1, true); h.add('thatch', '#d2b878', c, 0, .38, 0); }
  if (l.hat === 'skullcap') { h.add('cloth', '#17151a', new THREE.SphereGeometry(.195, 16, 8, 0, PI*2, 0, PI/2), 0, .2, 0); h.sph('cloth', '#b5362b', .035, 0, .41, 0); }
  if (l.hat === 'cloth') h.cyl('cloth', '#3c4a57', .18, .2, .1, 0, .2, 0, 14);
  if (l.hat === 'official') { h.cyl('cloth', '#1a1a20', .29, .24, .09, 0, .22, 0, 18); h.add('cloth', '#a3322a', new THREE.ConeGeometry(.21, .2, 16), 0, .4, 0); h.sph('metal', '#d7b04f', .04, 0, .52, 0); }
  if (l.hat === 'bowler') { h.add('cloth', '#1d1c1e', new THREE.SphereGeometry(.2, 16, 8, 0, PI*2, 0, PI/2), 0, .22, 0); h.cyl('cloth', '#1d1c1e', .29, .29, .02, 0, .21, 0, 20); }
  if (l.hat === 'western') { h.cyl('cloth', '#33302c', .17, .19, .2, 0, .23, 0, 16); h.cyl('cloth', '#33302c', .33, .33, .025, 0, .22, 0, 20); }
  if (l.hat === 'band' || l.hat === 'feather') { h.cyl('cloth', '#b23a2c', .19, .19, .07, 0, .19, 0, 16); if (l.hat === 'feather') for (const s of [-.3,0,.3]) h.add('cloth', s ? '#e9e2cf' : '#3a2e28', new THREE.ConeGeometry(.035, .42, 5), s*.3, .45, -.08, -.15, 0, -s); }
  if (l.hat === 'wrap') h.cyl('cloth', '#1f2a3c', .205, .19, .13, 0, .2, 0, 16);
  if (l.beard) { h.sph('cloth', l.longbeard ? '#2c2019' : west ? '#5a3d26' : '#8d8a84', .11, 0, l.longbeard ? -.06 : .0, .1, .9, l.longbeard ? 1.9 : 1, .7, 2); }
  H.add(...h.build().children); H.position.y = 1.56; G.add(k.build(), H);
  const limb = (x, y, f) => { const q = new Kit(); f(q); const g = q.build(); g.position.set(x,y,0); G.add(g); return g; };
  const sl = l.bare ? skin : robe;
  const arm = s => limb(s*.26, 1.38, q => { q.cyl('cloth', sl, .065, .1, .36, 0, -.36, 0, 9); q.cyl('cloth', l.short ? skin : sl, .055, long ? .11 : .05, .28, 0, -.6, .02, 9); q.sph('cloth', skin, .055, 0, -.64, .02); });
  const leg = s => limb(s*.11, .55, q => { q.cyl('cloth', west ? '#26282c' : l.bare ? skin : '#3e3a35', .09, .075, .46, 0, -.46, 0, 8); q.box('cloth', '#1b1714', .12, .08, .26, 0, -.55, .05); });
  G.userData = { arms: [arm(-1), arm(1)], legs: [leg(-1), leg(1)], head: H, ph: Math.random()*6 };
  if (l.book) { const q = new Kit(); q.box('cloth', '#e9dfc5', .3, .03, .22, 0, 0, 0); q.box('cloth', '#35557d', .32, .015, .24, 0, -.015, 0); const g = q.build(); g.position.set(.02,1.05,.36); g.rotation.x = .5; G.add(g); G.userData.hold = true; }
  return G;
}
export function pole(G, c = '#bda572') { const k = new Kit(); k.rod('wood', '#9a7a48', .03, [0,1.5,-1.05], [0,1.5,1.05]); for (const s of [-1,1]) { k.rod('wood', '#6d5636', .01, [0,1.5,s], [.14,.75,s], 3); k.rod('wood', '#6d5636', .01, [0,1.5,s], [-.14,.75,s], 3); k.cyl('thatch', c, .27, .2, .32, 0, .45, s, 12); k.sph('cloth', '#e4dcc0', .22, 0, .78, s, 1, .5, 1); } const g = k.build(); g.position.x = .2; G.add(g); G.userData.pole = g; return G; }

export function animate(G, t, mode = 'idle') {
  const { arms, legs, head, ph, hold } = G.userData, s = Math.sin(t*6+ph);
  if (mode === 'walk') { legs[0].rotation.x = s*.6; legs[1].rotation.x = -s*.6; arms[0].rotation.x = -s*.45; arms[1].rotation.x = G.userData.pole ? -2.5 : s*.45; }
  else if (mode === 'work') { const w = Math.sin(t*3+ph); arms[0].rotation.x = arms[1].rotation.x = -1.15+w*.5; const b = .12+w*.06; G.children[0].rotation.x = b; head.rotation.x = .25; head.position.set(0, 1.56*Math.cos(b), 1.56*Math.sin(b)); for (const a of arms) { a.position.y = 1.38*Math.cos(b); a.position.z = 1.38*Math.sin(b); } } // 頭與手臂隨上身前傾
  else if (mode === 'sit') { legs[0].rotation.x = legs[1].rotation.x = -1.45; const w = Math.sin(t*5+ph); arms[0].rotation.x = -.95+w*.18; arms[1].rotation.x = -.95-w*.18; head.rotation.x = .3; }
  else if (mode === 'raise') { arms[1].rotation.x = -2.5+Math.sin(t*4+ph)*.35; arms[0].rotation.x = -.5; }
  else { const w = Math.sin(t*1.5+ph); arms[0].rotation.x = hold ? -.9 : w*.06; arms[1].rotation.x = hold ? -.9 : -w*.06; arms[1].rotation.z = .1; arms[0].rotation.z = -.1; head.rotation.y = Math.sin(t*.6+ph)*.28; if (G.userData.talk) arms[1].rotation.x = -.9+Math.sin(t*4)*.3; }
}

// Tone.js 環境音：全部即時合成，不需音檔，離線也能播放
let T, on = false, ready = false, bed = 'sea', master, duck, beds = {}, syn = {};
const NOTES = ['D4','E4','G4','A4','B4','D5','E5'];
const pick = a => a[Math.random()*a.length|0];
const MIX = { // 各區環境音的底噪混合比例
  sea:{sea:.9}, harbor:{sea:.8,crowd:.22}, stream:{stream:.85}, market:{crowd:.6,sea:.2}, mill:{wind:.35,fire:.3}, field:{wind:.5}, fire:{fire:.8,wind:.35}, village:{wind:.5,fire:.25}, tense:{wind:.6,crowd:.5}, temple:{crowd:.4}, academy:{wind:.35}, church:{wind:.3,crowd:.1}
};
async function init() {
  if (ready) return; T = window.Tone; await T.start(); ready = true; duck = new T.Gain(1).toDestination(); master = new T.Gain(0).connect(duck); const rev = new T.Freeverb({ roomSize: .7, dampening: 3000, wet: .35 }).connect(master);
  const noise = (type, f, freq, q, lfo) => { const g = new T.Gain(0).connect(master), am = new T.Gain(.6).connect(g), fl = new T.Filter({ type: f, frequency: freq, Q: q }).connect(am); new T.Noise(type).connect(fl).start(); if (lfo) new T.LFO(lfo[0], lfo[1], lfo[2]).connect(am.gain).start(); return g; };
  beds = { sea: noise('brown','lowpass',620,.4,[.11,.15,1]), stream: noise('pink','bandpass',1500,.7,[1.7,.38,.62]), wind: noise('pink','lowpass',420,.3,[.07,.1,.45]), crowd: noise('pink','bandpass',520,1.8,[2.3,.15,.55]), fire: noise('brown','bandpass',900,.5,[5.1,.1,.35]) };
  const s = (o, vol, out = rev) => { const q = new T.PolySynth(T.Synth, o).connect(out); q.volume.value = vol; return q; };
  syn.pluck = s({ oscillator: { type: 'triangle' }, envelope: { attack: .004, decay: .7, sustain: 0, release: .6 } }, -17); syn.flute = s({ oscillator: { type: 'sine' }, envelope: { attack: .25, decay: .3, sustain: .6, release: 1.2 } }, -23); syn.organ = s({ oscillator: { type: 'fatsine', count: 3, spread: 14 }, envelope: { attack: 1.2, decay: .5, sustain: .7, release: 2.5 } }, -25); syn.bird = s({ oscillator: { type: 'sine' }, envelope: { attack: .01, decay: .09, sustain: 0, release: .05 } }, -25); syn.bell = s({ oscillator: { type: 'fmsine', modulationIndex: 7, harmonicity: 3.1 }, envelope: { attack: .002, decay: 2.2, sustain: 0, release: 1 } }, -24);
  syn.drum = new T.MembraneSynth({ octaves: 3, pitchDecay: .04 }).connect(rev); syn.drum.volume.value = -16; syn.crack = new T.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: .001, decay: .025, sustain: 0 } }).connect(master); syn.crack.volume.value = -27;
  setInterval(event, 420); apply();
}
function event() {
  if (!on || document.hidden) return; const r = Math.random, n = T.now()+.03; try {
    if (r() < .13) { const i = r()*4|0; syn.pluck.triggerAttackRelease(NOTES[i], .5, n, .5); if (r() < .6) syn.pluck.triggerAttackRelease(NOTES[i+(r()*3|0)], .5, n+.32, .4); }
    const bird = () => { const f = 2100+r()*1500; for (let i = 0; i < 2+r()*3; i++) syn.bird.triggerAttackRelease(f*(1+r()*.16), .06, n+i*.12, .5); };
    if (['field','stream','village','academy','fire'].includes(bed) && r() < .14) bird(); if (['fire','mill','village'].includes(bed) && r() < .7) syn.crack.triggerAttackRelease(.02, n, .3+r()*.6);
    if (bed === 'mill' && r() < .3) { syn.drum.triggerAttackRelease('C2', .15, n, .35); syn.bell.triggerAttackRelease('A5', .2, n+.2, .15); } if (bed === 'temple' && r() < .34) r() < .25 ? syn.bell.triggerAttackRelease('D4', 1.5, n, .7) : syn.drum.triggerAttackRelease('G3', .05, n, .5); if (bed === 'tense' && r() < .5) syn.drum.triggerAttackRelease('D2', .2, n, .8);
    if ((bed === 'market') && r() < .25) syn.bell.triggerAttackRelease(pick(['E5','G5','A5']), .2, n, .25); if (['academy','village','pingpu'].includes(bed) && r() < .1) syn.flute.triggerAttackRelease(pick(NOTES), 1.2, n, .5); if (bed === 'church' && r() < .1) syn.organ.triggerAttackRelease(pick([['C4','E4','G4'],['F3','A3','C4'],['G3','B3','D4']]), 2.6, n, .5);
    if (['harbor','sea'].includes(bed) && r() < .05) { syn.bird.triggerAttackRelease(1500, .18, n, .4); syn.bird.triggerAttackRelease(1250, .2, n+.2, .3); }
  } catch { /* 單次音效失敗不影響教材 */ }
}
function apply() { if (!ready) return; master.gain.rampTo(on ? .85 : 0, .6); const m = MIX[bed] || MIX.sea; for (const k in beds) beds[k].gain.rampTo((m[k] || 0)*.34, 1.8); }
export const audio = {
  get on() { return on; }, async set(v) { on = v; if (v) await init(); apply(); }, bed(b) { if (b && b !== bed) { bed = b; apply(); } }, duck(v) { if (ready) duck.gain.rampTo(v ? .38 : 1, .5); },
  ding(ok) { if (on && ready) { const n = T.now(); (ok ? ['G4','B4','D5'] : ['E4','D4']).forEach((x, i) => syn.pluck.triggerAttackRelease(x, .4, n+i*.1, .9)); } }
};

// 語音導覽：使用瀏覽器內建 zh-TW 語音；沒有語音時以字幕計時播放
import { CHAPTERS, SPEECH_FIX } from './data/chapters.js';
import { audio } from './audio.js';
const S = window.speechSynthesis; let token = 0;
export const voices = () => (S?.getVoices() || []).filter(v => /^(zh|cmn)[-_]?/i.test(v.lang)).sort((a, b) => rank(b)-rank(a));
const rank = v => { const l = v.lang.replace('_','-').toLowerCase(); let s = /tw|hant/.test(l) ? 100 : /hk|yue/.test(l) ? -20 : 0; if (/natural|online|neural|premium|enhanced/i.test(v.name)) s += 20; if (/hsiao|yun|臺灣|台灣|mei-?jia|美佳/i.test(v.name)) s += 10; return s; };
const fix = t => SPEECH_FIX.reduce((a, [x, y]) => a.replaceAll(x, y), t);
export const sentences = t => (t.match(/[^。？！；]+[。？！；]?/g) || [t]).reduce((a, s) => { if (a.length && (a.at(-1)+s).length < 42) a[a.length-1] += s; else a.push(s); return a; }, []);
export function speak(text, { rate = 1, voice, done, my = ++token } = {}) {
  S?.cancel(); token = my; const v = voice || voices()[0], end = () => { if (token === my && !fin) { fin = true; clearTimeout(w1); clearTimeout(w2); done?.(); } }; let fin = false, w1, w2; const est = text.length*235/rate+500;
  if (!S || !v) { w1 = setTimeout(end, est); return v ? 'voice' : 'silent'; }
  const u = new SpeechSynthesisUtterance(fix(text)); u.voice = v; u.lang = v.lang || 'zh-TW'; u.rate = rate; let started = false; u.onstart = () => { started = true; }; let at = 0; u.onend = () => { const left = est-(performance.now()-at); if (performance.now()-at < est*.3) { if (token === my) { clearTimeout(w1); w1 = setTimeout(end, left); } } else end(); }; u.onerror = e => { if (!['interrupted','canceled'].includes(e.error)) { clearTimeout(w1); w1 = setTimeout(end, est); } }; window.__u = u; // 保留參照，避免部分瀏覽器提早回收
  setTimeout(() => { if (token === my) { at = performance.now(); S.speak(u); } }, 60); // 語音若沒有真的唸出就結束，改依字數計時
  w1 = setTimeout(() => { if (!started) { S.cancel(); w1 = setTimeout(end, est); } }, 3500); w2 = setTimeout(end, est*2.4+6000); return 'voice';
}
export const hush = () => { token++; S?.cancel(); };

export class Narrator {
  constructor(h) { this.h = h; this.ch = 0; this.seg = 0; this.sen = 0; this.playing = false; this.tour = false; this.rate = +localStorage.qRate || 1; this.vname = localStorage.qVoice || ''; }
  get c() { return this.story || CHAPTERS[this.ch]; }
  // 觸發劇情：播放一段獨立的分鏡，結束後回到一般章節
  playStory(s, k = 0) { this.stopVoice(); this.story = s; this.seg = k; this.sen = 0; this.last = -1; this.tour = false; this.h.story(s); this.play(); }
  jump(k) { this.stopVoice(); this.seg = Math.max(0, Math.min(this.c.segs.length-1, k)); this.sen = 0; this.last = -1; this.play(); }
  load(i, play = false, tour = this.tour) { this.stopVoice(); if (this.story) { this.story = null; this.h.story(null); } this.ch = Math.max(0, Math.min(CHAPTERS.length-1, i)); this.seg = this.sen = 0; this.last = -1; this.tour = tour; this.h.chapter(this.ch); if (play) this.play(); else this.sync(); }
  play() { this.playing = true; audio.duck(true); this.sync(); this.step(); }
  pause() { this.playing = false; this.stopVoice(); audio.duck(false); this.sync(); }
  stopVoice() { hush(); clearTimeout(this.tm); }
  toggle() { this.playing ? this.pause() : this.play(); }
  setRate(r) { this.rate = r; localStorage.qRate = r; if (this.playing) { this.stopVoice(); this.step(); } }
  setVoice(n) { this.vname = n; localStorage.qVoice = n; if (this.playing) { this.stopVoice(); this.step(); } }
  step() {
    const s = this.c.segs[this.seg], L = sentences(s.t); if (this.last !== this.seg) { this.last = this.seg; this.h.segment(this.c, this.seg, s); } this.sync(); this.h.subtitle(L[this.sen]);
    speak(L[this.sen], { rate: this.rate, voice: voices().find(v => v.name === this.vname), done: () => { if (!this.playing) return; if (++this.sen < L.length) return this.step(); this.sen = 0; if (++this.seg < this.c.segs.length) { this.tm = setTimeout(() => this.playing && this.step(), 450); return; } this.seg = 0; this.last = -1; if (!this.story && this.tour && this.ch < CHAPTERS.length-1) { this.tm = setTimeout(() => this.playing && this.load(this.ch+1, true), 900); } else { const t = this.tour, st = this.story; this.tour = false; this.pause(); this.h.ended(t, st); } } });
  }
  sync() { const t = this.c.segs.map(s => s.t.length), a = t.reduce((x, y) => x+y, 0), L = sentences(this.c.segs[this.seg].t); let d = t.slice(0, this.seg).reduce((x, y) => x+y, 0); for (let i = 0; i < this.sen; i++) d += L[i].length; this.h.sync(this, d/a); }
}

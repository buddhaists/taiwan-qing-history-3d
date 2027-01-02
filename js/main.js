import { STORIES, CHAINS } from './data/port.js';
import { createWaterUI } from './ui/water.js';
import { createHarborUI } from './ui/harbor.js';
import { portPanel, portYear, portTab, miniBars } from './ui/port.js';
import { CHAPTERS, PARTS, EVENTS } from './data/chapters.js';
import { NPCS } from './data/npcs.js';
import { World, LAYERS } from './world/scene.js';
import { audio } from './audio.js';
import { Narrator, voices, speak, hush } from './narrator.js';
import { panels, store, wireCharts } from './ui/panels.js';

const $ = s => document.querySelector(s), mobile = () => innerWidth <= 820;
const esc = s => s.replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
let cur = 0, panel = null, npc = null, toastT, beat = 0, fxT, momT;
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 3200); };

// 裝置不支援 WebGL 2 或硬體加速關閉時，顯示說明而不是停在「準備中」
const fail = e => { console.error(e); $('#load i').parentElement.hidden = true; $('#load p').textContent = '3D 場景無法啟動。請確認瀏覽器支援 WebGL 2，並開啟硬體加速後重新整理。'; };
const world = (() => { try { return new World($('#gl'), $('#labels'), {
  zone: id => openZone(id), npc: id => openNpc(id), spot: s => { world.view(s.id === 'cepo' ? 'mountain' : 'intro', s.id === 'cepo' ? [60,35,120,31,-18,119] : [-10,38,130,s.x,0,s.z]); showSpot(s); },
  year: y => { $('#yOut').textContent = y; $('#year').value = y; document.querySelectorAll('.era button').forEach(b => b.setAttribute('aria-pressed', String((y >= 1860) === (b.dataset.e === '2')))); if (panel === 'dash') panels.onYear?.(y); if (panel === 'port') portYear(y); if (beat && world.year >= beat) { beat = 0; moment(); } },
  story: id => playStory(id), ground: (x, z, far) => { if (nar.playing || npc || world.year < 1859.5) return; if (Math.hypot(x-92, z+213) < 16 && (far || x < 89)) return playStory('formosa'); if (far && z < -66 && z > -205 && x > -25 && x < 125 && world.terrain.sample(x, z) > 9) playStory('mountain'); },
  water: id => water.enter(id), hotspot: i => labUI().hotspot(i), port: id => harbor.zoom(id), relic: i => harbor.relic(i), ship: (i, out) => harbor.ship(i, out),
  layer: l => { const e = $('#legend'); e.hidden = !l; e.dataset.l = l || ''; if (l) { const d = LAYERS[l]; e.innerHTML = `<b>${d.name}<button aria-label="關閉圖層">✕</button></b>`+d.legend.map(([c,t]) => { const k = ['industry','shift'].includes(l) ? CHAINS.findIndex(q => t.startsWith(q.n)) : -1; return k < 0 ? `<div><i style="background:${c}"></i>${t}</div>` : `<button class="crop" data-crop="${k}" aria-pressed="${!!world.terrain.U.uOn.value.getComponent(k)}"><i style="background:${c}"></i>${t}</button>`; }).join(''); e.querySelectorAll('[data-crop]').forEach(q => q.onclick = () => crop(+q.dataset.crop)); e.querySelector('b button').onclick = () => world.setLayer(null); } document.querySelectorAll('.lay button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === (l || '')))); }
}); } catch (e) { fail(e); throw e; } })();

const nar = new Narrator({
  chapter: i => { cur = i; renderCard(CHAPTERS[i]); audio.bed(CHAPTERS[i].aud); store.visit(CHAPTERS[i].id); if (panel === 'chapters') renderPanel(); },
  segment: (c, k, s) => { if (nar.story?.lab) return labUI().seg(k); if (nar.story) return storySeg(c, k, s); if (!npc) world.view(c.id, s.v, k ? 3.4 : 3); if (k === 0) { world.setLayer(s.layer ?? null); world.tweenYear(c.year); } else if (s.layer !== undefined) world.setLayer(s.layer); if (s.yearTo) world.tweenYear(s.yearTo, 7); },
  story: s => { document.body.classList.toggle('story', !!s); clearTimeout(fxT); beat = 0; if (!s?.lab) { water.leave(); harbor.leave(); } world.viewNpc(null); if (s?.lab) { $('#moment').hidden = true; closeNpc(); closePanel(); world.setLayer(null); document.body.classList.remove('game'); if (s.kind === 'harbor') { water.drop(); $('#wipe').hidden = true; harbor.onStory(s); } else { document.body.classList.remove('harbor'); harbor.drop(); water.onStory(s); } return audio.bed(s.aud); } if (!s) { world.setLayer(null); return; } closeNpc(); closePanel(); renderStory(s); audio.bed(s.aud); },
  subtitle: t => { $('#sub').textContent = t; $('#sub').hidden = false; },
  sync: (n, p) => { world.playing = n.playing; $('#pPlay').classList.toggle('on', n.playing); $('#pPlay').setAttribute('aria-label', n.playing ? '暫停導覽' : '播放導覽'); $('#pName').textContent = n.c.title; $('#pProg').style.width = p*100+'%'; if (!n.playing) $('#sub').hidden = true; },
  ended: (tour, st) => { if (st?.lab) return labUI().ended(); if (st) { const e = $('#card'); e.classList.remove('min'); e.querySelector('.fin').hidden = false; e.scrollTop = e.scrollHeight; if (st.id === 'shift') localStorage.qMile = '1'; return; } if (tour) { toast('導覽完成！接著挑戰「探究」與「檢測」'); openPanel('inquiry'); } }
});

const labCtx = { world, nar, audio, toast, mobile, inset: () => inset(), closePanel: () => closePanel(), home: () => home() }, water = createWaterUI(labCtx), harbor = createHarborUI(labCtx), labUI = () => nar.story?.kind === 'harbor' ? harbor : water, PORTC = { fucheng:['shennong','神農街'], lukang:['wufu','五福街'], manka:['bopiliao','剝皮寮'] }, CANAL = { babao:['babao','八堡圳'], liugong:['liugong','瑠公圳'], caogong:['caogong','曹公圳'], boundary:['maowu','貓霧捒圳'] };
const quitLab = () => { if (nar.story) { nar.load(cur); $('#card').hidden = true; inset(); } };

// --- 地景卡 ---
function renderCard(c) {
  const e = $('#card'), people = NPCS.filter(n => n.zone === c.id); e.hidden = false; e.scrollTop = 0; e.classList.remove('water'); e.classList.toggle('min', mobile());
  e.innerHTML = `<div class="hd"><div><span class="part ${c.part}">${PARTS[c.part]}</span><h2>${c.title}</h2></div><div style="display:flex"><button class="ic" data-min aria-label="收合或展開說明">${mobile() ? '▾' : '▴'}</button><button class="ic" data-x aria-label="關閉說明">✕</button></div></div>
  <p class="lead">${c.lead}</p><ul class="pts">${c.points.map(p => `<li>${p}</li>`).join('')}</ul>
  ${people.length ? `<div class="ppl">${people.map(n => `<button data-n="${n.id}" class="${store.cards.has(n.id) ? 'done' : ''}">和${n.role}對話</button>`).join('')}</div>` : ''}
  ${c.terms ? `<details><summary>歷史名詞</summary><dl>${c.terms.map(([a,b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></details>` : ''}
  <details open><summary><span class="tag 探究">探究</span>動手找答案</summary><p>${c.inquire}</p></details><details><summary><span class="tag 思辨">思辨</span>想一想</summary><p>${c.think}</p></details>
  <div class="btns"><button class="btn" data-play>聽本章解說</button>${PORTC[c.id] ? `<button class="btn gold" data-hb>走進老街：${PORTC[c.id][1]}</button><button class="btn alt" data-hs>${c.id === 'fucheng' ? '看鹿耳門的滄海桑田' : '看兩岸對渡沙盤'}</button>` : ''}${CANAL[c.id] ? `<button class="btn gold" data-wa>走進水利實境：${CANAL[c.id][1]}</button>` : ''}${c.story ? `<button class="btn alt" data-st>▶ 劇情：${STORIES[c.story].title}</button>` : ''}${c.id === 'opening' ? '<button class="btn alt" data-po>打開「開港」面板</button>' : ''}</div>`; const st = e.querySelector('[data-st]'), po = e.querySelector('[data-po]'); const wa = e.querySelector('[data-wa]'); const hb = e.querySelector('[data-hb]'); if (hb) { hb.onclick = () => harbor.enter(PORTC[c.id][0]); e.querySelector('[data-hs]').onclick = () => harbor.enter(c.id === 'fucheng' ? 'taijiang' : 'strait'); } if (wa) wa.onclick = () => water.enter(CANAL[c.id][0]); if (st) st.onclick = () => playStory(c.story); if (po) po.onclick = () => { if (panel !== 'port') openPanel('port'); };
  e.querySelector('[data-x]').onclick = () => { e.hidden = true; inset(); }; e.querySelector('[data-min]').onclick = ev => { const m = e.classList.toggle('min'); if (!mobile()) { [...e.children].slice(1).forEach(x => x.hidden = m); } ev.target.textContent = m ? '▾' : '▴'; };
  e.querySelector('[data-play]').onclick = () => nar.load(CHAPTERS.indexOf(c), true, false); e.querySelectorAll('[data-n]').forEach(b => b.onclick = () => openNpc(b.dataset.n)); inset();
}
// --- 觸發劇情 ---
function playStory(id, k = 0) { closeNpc(); nar.playStory(STORIES[id], k); }
function storySeg(s, k, g) {
  const last = f => { for (let i = k; i >= 0; i--) if (f in s.segs[i]) return s.segs[i][f]; }; const L = last('layer'); if (L !== undefined) world.setLayer(L); const before = s.segs.slice(0, k).reduce((a, q) => q.yearTo || a, s.year), to = g.yearTo || before;
  if (g.yearFrom) world.setYear(g.yearFrom); else if (g.yearTo && Math.abs(world.year-before) > 1) { world.yt?.kill(); world.setYear(before); } beat = g.beat && before < g.beat ? g.beat : 0; if (Math.abs(world.year-to) > .5) world.tweenYear(to, g.yearTo ? 9 : 2.5);
  if (g.npc) world.viewNpc(g.npc); else { world.viewNpc(null); world.viewSeg(g, 3.4); } clearTimeout(fxT); if (g.fx) fxT = setTimeout(() => nar.story && world.trade.celebrate(), 4200); stepMark(k);
}
function stepMark(k) { const e = $('#card'); e.querySelectorAll('.stp-l button').forEach((b, i) => { b.setAttribute('aria-current', String(i === k)); b.classList.toggle('dn', i < k); }); const n = e.querySelector('.nowstep'); if (n) n.textContent = `${k+1}／${nar.c.segs.length}　${nar.c.steps[k]}`; }
function renderStory(s) {
  const e = $('#card'), next = Object.values(STORIES).find(q => q.id !== s.id && q.id !== 'mountain') || STORIES.mountain; e.hidden = false; e.scrollTop = 0; e.classList.remove('water'); e.classList.toggle('min', mobile());
  e.innerHTML = `<div class="hd"><div><span class="part">3D 劇情　<b class="nowstep"></b></span><h2>${s.title}</h2></div><button class="ic" data-x aria-label="結束劇情">✕</button></div><p class="lead">${s.lead}</p><ol class="stp-l">${s.steps.map((t, i) => `<li><button data-k="${i}"><i>${i+1}</i>${t}</button></li>`).join('')}</ol><div class="fin" hidden><p class="exp">${s.end}</p><div class="btns"><button class="btn" data-nx>▶ 下一段：${next.title}</button><button class="btn alt" data-gm>挑戰茶商經營</button></div></div>`;
  e.querySelector('[data-x]').onclick = home; e.querySelectorAll('[data-k]').forEach(b => b.onclick = () => nar.jump(+b.dataset.k)); e.querySelector('[data-nx]').onclick = () => playStory(next.id); e.querySelector('[data-gm]').onclick = () => { portTab('game'); panel === 'port' ? renderPanel() : openPanel('port'); }; stepMark(0); inset();
}
// 1878 年：出口超越進口的提示
function moment(ask) { const e = $('#moment'); e.hidden = false; e.innerHTML = `${miniBars()}<div><b>1878 年　出口 ＞ 進口</b><span>臺灣進入貿易出超的時代</span></div>${ask ? '<button class="btn gold">▶ 播放劇情</button><button class="ic" aria-label="關閉提示">✕</button>' : ''}`; if (ask) { e.querySelector('.btn').onclick = () => { e.hidden = true; playStory('shift'); }; e.querySelector('.ic').onclick = () => e.hidden = true; } audio.ding(true); world.trade.celebrate(); clearTimeout(momT); momT = setTimeout(() => e.hidden = true, ask ? 11000 : 6500); }
function crop(i) { const on = world.toggleCrop(i); document.querySelectorAll(`[data-crop="${i}"]`).forEach(b => b.setAttribute('aria-pressed', String(on))); }
function milestone() { quitLab(); closePanel(); $('#card').hidden = true; inset(); world.setLayer('shift'); world.viewSeg({ v:[-14,50,800,0,0,-45] }, 2.6); world.setYear(1866); world.tweenYear(1890, 8); beat = 1878; toast('解鎖歷史里程碑：貿易出超與經濟重心北移'); setTimeout(() => world.trade.celebrate(), 2600); setTimeout(() => { if (!panel && !nar.playing) { portTab('game'); openPanel('port'); } }, 11500); }
function look(id, y) { quitLab(); closeNpc(); if (nar.playing) nar.pause(); const c = CHAPTERS.find(q => q.id === id); world.view(id, c.segs[Math.min(1, c.segs.length-1)].v, 2.4); if (y) world.tweenYear(y, 1.5); else if (world.year < (c.from || 0)) world.tweenYear(1876, 1.5); }
function showSpot(s) { const e = $('#card'); e.hidden = false; e.classList.remove('min'); e.innerHTML = `<div class="hd"><div><span class="part">地點標記・${s.year} 年</span><h2>${s.title}</h2></div><button class="ic" aria-label="關閉">✕</button></div><p class="lead" style="margin-bottom:0">${s.text}</p>`; e.querySelector('button').onclick = () => { e.hidden = true; inset(); }; inset(); }
function openZone(id, play = false) {
  closeNpc(); const i = CHAPTERS.findIndex(c => c.id === id), c = CHAPTERS[i], was = nar.playing && nar.tour; nar.playing = false; nar.load(i, play || was, was); if (play || was) return;
  world.view(id, c.segs[0].v); if (c.overview) world.tweenYear(c.year); else { const lo = c.from || 1684, hi = id === 'fucheng' ? 1822 : 1895; if (world.year < lo || world.year > hi) { world.tweenYear(c.year); toast(`時間移動到西元 ${c.year} 年`); } } if (mobile()) closePanel();
}
function inset() { const d = panel && !mobile(), k = !$('#card').hidden && !mobile(); world.setInset(((d ? 552 : 75)-(k ? 356 : 0))/2, mobile() ? (panel || npc ? innerHeight*.3 : labUI().game ? -innerHeight*.13 : world.lab ? -innerHeight*.05 : 60) : npc ? 90 : 28); }

// --- 面板 ---
const TITLE = { chapters:'章節與學習進度', layers:'地圖圖層', water:'四大水利工程', harbor:'兩岸對渡與一府二鹿三艋舺', port:'開港通商與三大特產', dash:'農商貿易儀表板', society:'族群與社會結構', inquiry:'探究活動', quiz:'隨堂檢測' };
function openPanel(p) { if (panel === p) return closePanel(); panel = p; $('#moment').hidden = true; $('#drawer').hidden = false; $('#dTitle').textContent = TITLE[p]; document.querySelectorAll('#rail button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === p))); renderPanel(); $('#dBody').scrollTop = 0; inset(); }
function closePanel() { panel = null; $('#drawer').hidden = true; document.querySelectorAll('#rail button').forEach(b => b.setAttribute('aria-pressed', 'false')); inset(); }
function renderPanel() {
  const b = $('#dBody'); if (panel === 'chapters') {
    b.innerHTML = `<div class="stat"><div><strong>${store.visited.size}／${CHAPTERS.length}</strong><span>已造訪章節</span></div><div><strong>${store.cards.size}／${NPCS.length}</strong><span>已收集史料卡</span></div></div>`+Object.entries({ econ:PARTS.econ, soc:PARTS.soc, frame:PARTS.frame }).map(([k,t]) => `<h3>${t}</h3><ol class="list">${CHAPTERS.map((c, i) => c.part === k ? `<li class="${k}"><button data-i="${i}" aria-current="${i === cur}"><b>${i}</b>${c.title}<em class="${store.visited.has(c.id) ? 'v' : ''}">${store.visited.has(c.id) ? '✓ 已造訪' : c.year+' 年'}</em></button></li>` : '').join('')}</ol>`).join('')+`<h3>導覽語音</h3><select id="voice" style="width:100%;padding:8px;border:1.5px solid var(--line)"></select><p class="note" id="vn"></p>`;
    b.querySelectorAll('[data-i]').forEach(x => x.onclick = () => openZone(CHAPTERS[x.dataset.i].id)); fillVoices();
  } else if (panel === 'layers') {
    b.innerHTML = `<p class="note" style="margin-bottom:12px">圖層會疊加在 3D 地形上。搭配下方時間軸可觀察變化。</p><div class="lay"><button data-l="" aria-pressed="${!world.layer}"><b>原始地景</b><span>不顯示主題圖層。</span></button>${Object.entries(LAYERS).map(([k,l]) => `<button data-l="${k}" aria-pressed="${world.layer === k}"><b>${l.name}</b><span>${l.desc}</span></button>`).join('')}</div>`;
    b.querySelectorAll('[data-l]').forEach(x => x.onclick = () => showLayer(x.dataset.l || null));
  } else if (panel === 'water') water.panel(b, { showLayer }); else if (panel === 'harbor') harbor.panel(b, { showLayer }); else if (panel === 'port') portPanel(b, { world, showLayer, openZone, playStory, crop, look, milestone, toast, audio, wireCharts }); else { panels[panel](b, { world, showLayer, openZone, toast, audio }); wireCharts(b); }
}
const LY = { ports:1885, stats:1894, shift:1888, formosa:1885, settle:1820, canal:1840, industry:1880, trade:1800, migration:1870, revolt:1870 };
function showLayer(l, stay) { if (world.lab) quitLab(); closeNpc(); if (nar.playing) nar.pause(); world.setLayer(l); if (!l) return; if (mobile()) $('#card').hidden = true; if (l === 'stats') { world.viewSeg({ chart:'both', v:[0,9,225,224,55,95] }, 2.4); world.setYear(1868); world.tweenYear(1894, 9); } else if (l === 'shift') { world.overview(2); world.setYear(1862); world.tweenYear(1888, 8); } else if (!stay) world.overview(2, ['trade','ports','formosa'].includes(l)); if (['ports','formosa','canal','industry','trade','revolt'].includes(l) ? world.year < LY[l] : l === 'settle') world.tweenYear(LY[l], 4); if (mobile() && !stay) closePanel(); }
function fillVoices() { const s = $('#voice'); if (!s) return; const v = voices(); s.innerHTML = v.length ? v.map((x, i) => `<option value="${esc(x.name)}" ${x.name === nar.vname || (!nar.vname && !i) ? 'selected' : ''}>${esc(x.name)}（${x.lang}）</option>`).join('') : '<option>未找到中文語音</option>'; s.onchange = () => nar.setVoice(s.value); $('#vn').textContent = v.some(x => /tw|hant/i.test(x.lang)) ? '已優先選用臺灣語音（zh-TW）。' : v.length ? '此裝置沒有 zh-TW 語音，改用其他中文語音。可在系統設定安裝臺灣中文語音。' : '此裝置沒有中文語音，導覽會以字幕自動播放。可在系統設定安裝臺灣中文語音。'; }
speechSynthesis?.addEventListener?.('voiceschanged', fillVoices);

// --- 人物對話 ---
function openNpc(id) {
  $('#moment').hidden = true; const n = NPCS.find(x => x.id === id), z = CHAPTERS.find(c => c.id === n.zone); if (nar.playing) nar.pause(); npc = id; if (CHAPTERS[cur].id !== z.id) { nar.tour = false; nar.load(CHAPTERS.indexOf(z)); } if (world.year < (z.from || 0)) world.tweenYear(z.year, 1.2); if (mobile()) closePanel(); world.viewNpc(id); audio.bed(z.aud); inset(); dialog(n, 'talk');
}
function dialog(n, tab, say = n.hello) {
  const e = $('#dialog'); e.hidden = false; e.innerHTML = `<div class="hd"><h2>${n.name}<small>${n.role}</small></h2><div style="display:flex"><button class="ic" data-v aria-label="朗讀這段話" title="朗讀"><svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 0 1 0 6"/></svg></button><button class="ic" data-x aria-label="結束對話">✕</button></div></div>
  <div class="tabs" role="tablist">${[['talk','情境對話'],['card','史料卡'],['quiz','問答']].map(([k,t]) => `<button role="tab" data-t="${k}" aria-selected="${k === tab}">${t}</button>`).join('')}</div><div class="bd"></div>`;
  const b = e.querySelector('.bd'); let text = say;
  if (tab === 'talk') { b.innerHTML = `<p class="say">「${say}」</p><div class="asks">${n.asks.map((a, i) => `<button data-a="${i}" class="${store.asked.has(n.id+i) ? 'rd' : ''}">${a[0]}</button>`).join('')}</div><p class="note" style="margin-top:10px">對話為依課本內容編寫的情境模擬，並非史料原文。</p>`; b.querySelectorAll('[data-a]').forEach(x => x.onclick = () => { store.asked.add(n.id+x.dataset.a); hush(); dialog(n, 'talk', n.asks[x.dataset.a][1]); }); }
  if (tab === 'card') { text = n.card.text; const fresh = !store.cards.has(n.id); store.card(n.id); if (fresh) { audio.ding(true); toast(`收集史料卡：${n.card.title}（${store.cards.size}／${NPCS.length}）`); } b.innerHTML = `<h3 style="font-size:18px;margin-bottom:6px">${n.card.title}</h3><p>${n.card.text}</p><p class="note" style="margin-top:8px">資料來源：${n.card.src}</p>`; }
  if (tab === 'quiz') { const q = n.quiz; text = q.q; b.innerHTML = `<div class="q"><p class="ask">${q.q}</p><div class="opts">${q.o.map((o, i) => `<button data-o="${i}">${'ABCD'[i]}．${o}</button>`).join('')}</div><div class="ex"></div></div>`; b.querySelectorAll('[data-o]').forEach(x => x.onclick = () => { const ok = +x.dataset.o === q.a; audio.ding(ok); b.querySelectorAll('[data-o]').forEach((y, i) => { y.disabled = true; if (i === q.a) y.className = 'ok'; else if (y === x) y.className = 'no'; }); b.querySelector('.ex').innerHTML = `<p class="exp"><b>${ok ? '答對了。' : '再想想。'}</b>${q.e}</p>`; }); }
  e.querySelectorAll('[data-t]').forEach(x => x.onclick = () => { hush(); dialog(n, x.dataset.t); }); e.querySelector('[data-x]').onclick = closeNpc; e.querySelector('[data-v]').onclick = () => { audio.duck(true); speak(text, { rate: nar.rate, voice: voices().find(v => v.name === nar.vname), done: () => audio.duck(false) }); };
}
function closeNpc() { if (!npc) return; hush(); audio.duck(false); npc = null; $('#dialog').hidden = true; world.viewNpc(null); renderCard(CHAPTERS[cur]); }

// --- 操作說明 ---
function help() { closePanel(); panel = 'help'; $('#drawer').hidden = false; $('#dTitle').textContent = '操作說明'; $('#dBody').innerHTML = `<table><tr><th>操作</th><th>滑鼠／鍵盤</th><th>觸控</th></tr><tr><td>旋轉視角</td><td>左鍵拖曳</td><td>單指拖曳</td></tr><tr><td>縮放</td><td>滾輪</td><td>雙指開合</td></tr><tr><td>平移</td><td>右鍵拖曳</td><td>雙指拖曳</td></tr><tr><td>回到全景</td><td>「全景」或 H 鍵</td><td>右上角全景圖示</td></tr><tr><td>播放／暫停</td><td>空白鍵</td><td>黃色播放鍵</td></tr><tr><td>切換章節</td><td>← →</td><td>播放列前後鍵</td></tr></table><h3>怎麼學</h3><ol style="padding-left:20px;margin:0"><li>按播放鍵聽導覽，或點地圖上的編號自由探索。</li><li>靠近地景後，點選頭上有黃色標籤的人物，收集史料卡。</li><li>拖曳時間軸，觀察開港前後地景的變化。</li><li>用圖層和儀表板找證據，再完成探究寫作與檢測。</li><li>開港後，點選北部山區或大稻埕河岸會播放劇情；把時間軸拖過 1878 年，會看到經濟重心北移。</li><li>「水利」面板可以走進四座水圳的沙盤，調整水位、比較興建前後，完成挑戰可得到徽章。</li><li>「港市」面板可以從海峽沙盤走進府城、鹿港、艋舺的老街，看台江內海變成陸地，並挑戰當郊商。</li><li>「開港」面板裡有四大口岸、貿易圖表和茶商挑戰。</li></ol><h3>關於內容</h3><p class="note">地形垂直高度經過誇飾，地景位置與建築為教學示意，不代表精確測繪。建築與服飾為簡化造型。文獻中的「番」帶有歧視意味，只在說明歷史名詞時使用。</p>`; inset(); }

// --- 事件繫結 ---
document.querySelectorAll('#rail button').forEach(b => b.onclick = () => openPanel(b.dataset.p)); $('#dClose').onclick = closePanel; $('#bHelp').onclick = help;
const home = () => { closeNpc(); if (nar.playing) nar.pause(); if (nar.story) nar.load(cur); $('#moment').hidden = true; $('#card').hidden = true; closePanel(); world.overview(); audio.bed('sea'); }; $('#bHome').onclick = home;
const sound = async v => { try { await audio.set(v); } catch { toast('此瀏覽器無法播放環境音'); } $('#bSound').setAttribute('aria-pressed', String(audio.on)); }; $('#bSound').onclick = () => sound(!audio.on);
$('#bFull').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => toast('此裝置不支援全螢幕'));
$('#pPlay').onclick = () => { closeNpc(); if (labUI().game) return labUI().quit(true); if (!nar.playing && !nar.single) nar.tour = true; nar.toggle(); }; const skip = d => { closeNpc(); if (nar.story) return nar.jump(nar.seg+d); const p = nar.playing; nar.playing = false; nar.load(cur+d, true, nar.tour); if (!p) { nar.pause(); } }; $('#pPrev').onclick = () => skip(-1); $('#pNext').onclick = () => skip(1);
$('#pRate').value = String(nar.rate).replace(/^0/, ''); $('#pRate').onchange = e => nar.setRate(+e.target.value);
$('#year').oninput = e => { const a = world.year, v = +e.target.value; world.yt?.kill(); beat = 0; world.setYear(v); if (a < 1878 && v >= 1878 && !nar.playing) { if (!['stats','ports','shift'].includes(world.layer)) { world.setLayer('shift'); if (!npc) world.viewSeg({ v:[-14,50,800,0,0,-45] }, 2); } moment(true); } }; document.querySelectorAll('.era button').forEach(b => b.onclick = () => { const y = b.dataset.e === '2' ? 1885 : 1800; world.tweenYear(y); toast(b.dataset.e === '2' ? '開港通商後：洋行、茶行、輪船與教會陸續出現' : '清領前期：水圳、糖廍與對渡港口興起'); });
const ev = {}; EVENTS.forEach(([y, t, z]) => { const b = document.createElement('button'); b.style.left = (y-1684)/211*100+'%'; b.title = `${y} 年　${t}`; b.setAttribute('aria-label', b.title); b.onclick = () => { world.tweenYear(y, 1.5); toast(b.title); const p = nar.playing; if (!p) { nar.load(CHAPTERS.findIndex(c => c.id === z)); world.view(z, CHAPTERS[cur].segs[0].v); } }; $('#ticks').append(b); });
addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || !$('#start').hidden) return; if (e.key === 'Escape') { npc ? closeNpc() : closePanel(); } if (e.key === 'h' || e.key === 'H') home(); if (e.code === 'Space' && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('#pPlay').click(); } if (e.key === 'ArrowRight') skip(1); if (e.key === 'ArrowLeft') skip(-1); });
addEventListener('resize', inset); document.addEventListener('visibilitychange', () => { if (document.hidden && nar.playing) nar.pause(); });

// --- 啟動 ---
// 離線功能：在 3D 場景啟動前先註冊並檢查新版，避免持續算圖延誤更新（最多等 4 秒）
const offline = async () => {
  if (!('serviceWorker' in navigator) || !(location.protocol === 'https:' || location.hostname === 'localhost')) return;
  const ready = (async () => { const r = await navigator.serviceWorker.register('./sw.js'); if (r.active) await r.update(); })().catch(e => console.warn('離線功能未啟用', e));
  await Promise.race([ready, new Promise(q => setTimeout(q, 4000))]);
};
(async () => {
  await offline();
  try { await world.build((p, t) => { $('#load i').style.width = p*100+'%'; $('#load p').textContent = t; }); }
  catch (e) { fail(e); return; }
  document.body.classList.remove('booting'); $('#load').hidden = true; $('#go').hidden = false; inset();
  const go = tour => { $('#start').classList.add('out'); setTimeout(() => $('#start').hidden = true, 700); sound(true); if (tour) nar.load(0, true, true); else { nar.load(0); $('#card').hidden = mobile(); inset(); world.overview(2); toast('點選地圖上的編號，前往各處地景'); } }; $('#goTour').onclick = () => go(true); $('#goFree').onclick = () => go(false);
})();
window.__app = { world, nar };

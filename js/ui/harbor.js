// 港市實境介面：海峽與老街切換、航路、行郊、台江變遷、對渡郊商大挑戰
import { PORTS3D, ROUTES, GUILDS, CARDS, GNAMES, GAME, harborStory } from '../data/harbor.js';
const IDS = Object.keys(PORTS3D), $ = s => document.querySelector(s), BADGE = '一府二鹿三艋舺', PC = { '米':'#d9b45a', '糖':'#dd7f9c', '布匹':'#35659a', '藥材':'#4f8d6b' };
const won = () => localStorage.qHarbor === '1';
const ship = on => `<svg class="medal${on ? ' on' : ''}" viewBox="0 0 48 48" aria-hidden="true"><path class="rb" d="M15 26 10 45l9-4 5 6 5-6 9 4-5-19z"/><circle cx="24" cy="18" r="15"/><path class="wv" d="M14 22h20l-3 5H17zM23 21V8M24 9q8 3 7 10h-7M21 11q-6 3-5 8h5"/></svg>`;

export function createHarborUI({ world, nar, audio, toast, inset, mobile, closePanel, home }) {
  let p = null, k = 0, G = null, busy = false, guild = false, tip = null, tw = { y:1815 }, zoomT;
  const gsap = window.gsap, card = $('#card'), lab = () => world.lab, sea = id => lab()?.id === id;
  const view = (i, d = 2.6) => { const v = p.views[i], tall = innerWidth < innerHeight, far = tall && v[2] > 45 ? v[2] > 130 ? 1.4 : 1.2 : 1; world.flyTo(world.vec(v[3]-(far > 1.3 ? 3 : 0), v[4], v[5]), v[0], v[1], v[2]*far, d); };
  async function enter(id, seg = 0) {
    if (busy) return; busy = true; if (nar.playing) nar.pause(); closePanel(); const v = $('#veil'); v.classList.add('soft'); v.hidden = false; v.querySelector('p').textContent = `前往${PORTS3D[id].n.replace('　', '・')}`; await new Promise(r => requestAnimationFrame(() => setTimeout(r, 260)));
    try { world.openLab(id); nar.playStory(harborStory(id), seg); } catch (e) { console.error(e); world.closeLab(); leave(); toast('場景無法載入，請重新整理後再試'); } finally { v.hidden = true; v.classList.remove('soft'); busy = false; }
  }
  // 從海峽沙盤拉近到港口，再進入街景
  function zoom(id) { if (busy || G) return; const r = ROUTES.find(r => r.street === id); if (!sea('strait') || !r) return enter(id); if (nar.playing) nar.pause(); const q = lab().labels.find(l => l.e.textContent.includes(r.tw+'｜')); world.flyTo(q.pos.clone(), 0, 30, 14, 1.7); clearTimeout(zoomT); zoomT = setTimeout(() => sea('strait') && enter(id), 1750); }
  function onStory(s) { p = PORTS3D[s.lab]; G = null; guild = false; tip = null; if (mobile()) card.classList.add('min'); document.body.classList.remove('game'); document.body.classList.add('lab', 'harbor'); dock(); }
  function leave() { clearTimeout(zoomT); gsap.killTweensOf(tw); document.body.classList.remove('harbor'); if (!p) return; p = null; G = null; document.body.classList.remove('lab', 'game'); world.closeLab(); }
  function drop() { clearTimeout(zoomT); gsap.killTweensOf(tw); p = null; G = null; } // 改看水利沙盤時清掉狀態
  function seg(i) {
    if (G) endGame(); k = i; guild = false; tip = null; const L = lab(); view(i, 3); clearTimeout(zoomT);
    if (sea('strait')) { L.focus(null); flow('all'); } if (sea('taijiang')) { gsap.killTweensOf(tw); L.attack(i === 1); era(1815); if (i === 1) { $('#tyO').textContent = '1661'; const e = card.querySelector('.sea'); if (e) e.textContent = ''; } if (i === 2) playEra(3.5); } render();
  }
  function ended() { card.classList.remove('min'); const f = card.querySelector('.fin'); if (f) { f.hidden = false; card.scrollTop = card.scrollHeight; } }
  // --- 播放列控制 ---
  function dock() {
    const e = $('#hbctl'), id = lab().id, i = ROUTES.findIndex(r => r.street === id);
    if (id === 'strait') { e.innerHTML = '<div class="era seg3"><button data-f="all">全部航線</button><button data-f="out">臺灣出口</button><button data-f="in">大陸輸入</button></div>'; e.querySelectorAll('[data-f]').forEach(b => b.onclick = () => flow(b.dataset.f)); flow('all'); }
    else if (id === 'taijiang') { e.innerHTML = '<button class="btn gold" data-z>1661 進攻</button><label class="ty"><span><b>1815</b><b class="m">1823 改道</b><b>1840</b></span><input id="ty" type="range" min="1815" max="1840" step=".1" value="1815" aria-label="台江內海變遷年代"></label><output id="tyO">1815</output>'; e.querySelector('[data-z]').onclick = () => nar.jump(1); $('#ty').oninput = x => { gsap.killTweensOf(tw); if (k !== 2) lab().attack(false); era(+x.target.value); }; }
    else { const a = ROUTES[i-1], b = ROUTES[i+1]; e.innerHTML = `<button class="btn gold" data-g="strait">← 海峽沙盤</button>${a ? `<button class="btn lt" data-g="${a.street}">${a.city}</button>` : ''}${b ? `<button class="btn lt" data-g="${b.street}">${b.city}</button>` : ''}`; e.querySelectorAll('[data-g]').forEach(q => q.onclick = () => enter(q.dataset.g)); }
  }
  function flow(m) { lab().setFlow(m); document.querySelectorAll('#hbctl [data-f]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === m))); }
  function era(y) { const L = lab(); if (!sea('taijiang')) return; tw.y = y; L.setEra(y); $('#ty').value = y; $('#tyO').textContent = Math.floor(y); const e = card.querySelector('.sea'), s = y < 1823 ? 0 : y < 1824.6 ? 1 : y < 1831 ? 2 : 3; if (e && e.dataset.s !== String(s)) { e.dataset.s = s; e.textContent = ['台江內海水面寬闊，商船從鹿耳門進出。','暴雨潰堤！曾文溪改道，泥沙沖進台江內海。','內海淤淺，大船無法靠岸，貨物改用小船轉運。','鹿耳門港道成為廢港，內海變成陸地，開闢魚塭與村莊。'][s]; } }
  function playEra(delay = 0) { gsap.killTweensOf(tw); tw.y = 1815; gsap.to(tw, { y:1840, duration:17, delay, ease:'none', onUpdate:() => era(tw.y) }); }
  // --- 資訊卡 ---
  const head = (t, sub) => `<div class="hd"><div><span class="part">${sub}</span><h2>${t}</h2></div><div style="display:flex"><button class="ic" data-min aria-label="收合或展開說明">${card.classList.contains('min') ? '▾' : '▴'}</button><button class="ic" data-x aria-label="離開港市實境">✕</button></div></div>`;
  function wire() { card.querySelector('[data-x]').onclick = home; card.querySelector('[data-min]').onclick = e => { e.target.textContent = card.classList.toggle('min') ? '▾' : '▴'; }; card.querySelectorAll('[data-w]').forEach(b => b.onclick = () => b.dataset.w !== lab().id && (sea('strait') ? zoom(b.dataset.w) : enter(b.dataset.w))); }
  const guildHtml = () => `<div class="deal"><h4>${GUILDS.title}</h4><dl>${GUILDS.rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><table>${GUILDS.kinds.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</table></div>`;
  function render() {
    if (G) return; const id = lab().id, c = p.cards[k], fresh = card.hidden || !card.classList.contains('water'); card.hidden = false; card.classList.add('water'); if (fresh) card.classList.toggle('min', mobile()); card.scrollTop = 0;
    card.innerHTML = `${head(p.n, `港市實境　<b class="nowstep">${p.steps[k]}</b>`)}<div class="wtabs keep five" role="group" aria-label="切換場景">${IDS.map(i => `<button data-w="${i}" aria-pressed="${i === id}"><b>${PORTS3D[i].tab}</b><span>${PORTS3D[i].sub}</span></button>`).join('')}</div>
    <ol class="stp-l keep">${p.steps.map((t, i) => `<li><button data-k="${i}" aria-label="${t}" aria-current="${i === k}"><i>${i+1}</i><span>${t}</span></button></li>`).join('')}</ol>
    ${tip == null ? '' : tipHtml()}<h3 class="ct">${c[0]}</h3><ul class="pts">${c[1].map(t => `<li>${t}</li>`).join('')}</ul>
    ${id === 'strait' ? `<div class="btns go3">${ROUTES.map((r, i) => `<button class="btn alt" data-p="${r.street}">${'一二三'[i]}・${r.city}</button>`).join('')}</div>` : ''}
    ${ROUTES.some(r => r.street === id) && k === 1 ? `<button class="btn alt wide" data-gd aria-expanded="${guild}">${guild ? '收起行郊面板' : '打開行郊面板'}</button><div data-gb ${guild ? '' : 'hidden'}>${guildHtml()}</div>` : ''}
    ${id === 'taijiang' ? `<p class="sea" aria-live="polite"></p>${k === 2 ? '<button class="btn wide" data-re>重播 1823 年的變化</button>' : ''}` : ''}
    <div class="fin" hidden><p class="exp">${p.end}</p></div><div class="btns"><button class="btn gold" data-game>${won() ? '再玩一次' : '挑戰'}：對渡郊商大挑戰</button></div>`; wire(); inset();
    card.querySelectorAll('[data-k]').forEach(b => b.onclick = () => nar.jump(+b.dataset.k)); card.querySelectorAll('[data-p]').forEach(b => b.onclick = () => zoom(b.dataset.p)); card.querySelector('[data-game]').onclick = play; const g = card.querySelector('[data-gd]'), r = card.querySelector('[data-re]'), a = card.querySelector('[data-all]');
    if (g) g.onclick = () => { guild = !guild; card.querySelector('[data-gb]').hidden = !guild; g.textContent = guild ? '收起行郊面板' : '打開行郊面板'; g.setAttribute('aria-expanded', guild); }; if (r) r.onclick = () => playEra(); if (a) a.onclick = () => { tip = null; lab().focus(null); render(); }; if (id === 'taijiang') { era(tw.y); if (k === 1 && lab().fleet.visible) { $('#tyO').textContent = '1661'; const e = card.querySelector('.sea'); e.dataset.s = 'x'; e.textContent = '漲潮了，海水變深，船隊依序通過鹿耳門。'; } }
  }
  const tipHtml = () => { const r = ROUTES[tip.i]; return `<div class="src trip" style="--c:${r.c}"><h4>${r.tw} － ${r.cn}</h4><p><b style="color:#8a5a00">去程</b>　臺灣的米、糖運往${r.cn}</p><p><b style="color:#1d6a98">回程</b>　載回紡織品、藥材</p><small>這艘船正在${tip.out ? '去程，船上是米和糖' : '回程，船上是布匹和藥材'}。${r.year} 年${r.id === 'bl' ? '起' : ''}開放。</small><button class="lk" data-all>顯示全部航線</button></div>`; };
  function onShip(i, out) { if (G || !sea('strait')) return; if (nar.playing) nar.pause(); k = 1; tip = { i, out }; lab().focus(i); flow('all'); audio.ding(true); card.classList.remove('min'); render(); view(1, 2); }
  function hotspot(i) { if (G) return; if (ROUTES.some(r => r.street === lab()?.id)) { if (nar.playing) nar.pause(); k = 1; guild = true; card.classList.remove('min'); view(1, 2); render(); card.querySelector('[data-gb]').scrollIntoView({ block:'nearest' }); } else nar.jump(i); }
  // --- 對渡郊商大挑戰 ---
  async function play() { if (!sea('strait')) { await enter('strait'); if (!sea('strait')) return; } if (nar.playing) nar.pause(); closePanel(); G = { i:0, miss:0, r:null, g:null }; document.body.classList.add('game'); card.classList.remove('min'); lab().focus(null); view(0, 2); order(); }
  function endGame() { G = null; document.body.classList.remove('game'); if (sea('strait')) { lab().focus(null); flow('all'); } }
  function quit(go) { endGame(); nar.jump(0); if (go !== true) nar.pause(); }
  const bars = n => `<div class="qp">${[0,1,2,3,4].map(i => `<i class="${i < n ? 'o' : i === n ? 'c' : ''}"></i>`).join('')}</div>`, foot = '<p class="note">價格與數量是遊戲設定，不是史料。<button class="lk" data-quit>離開挑戰</button></p>';
  function order() {
    const o = GAME.orders[G.i]; G.r = G.g = null; lab().focus(null); flow(o.dir); card.scrollTop = 0;
    card.innerHTML = `${head('對渡郊商大挑戰', `挑戰　第 ${G.i+1}／5 步`)}${bars(G.i)}${G.i ? '' : '<p class="lead">你是清代的郊商。看訂單，選對港口和行郊，把貨物送到對岸。</p>'}<div class="ordr" style="--c:${PC[o.good]}"><b>${o.y} 年　${o.good}</b><span>${o.t}</span></div>
    <p class="ask">走哪一條對渡航線？</p><div class="opts act2" data-s="r">${ROUTES.map((r, i) => `<button data-i="${i}" aria-pressed="false">${o.dir === 'out' ? `${r.tw} → ${r.cn}` : `${r.cn} → ${r.tw}`}</button>`).join('')}</div><p class="ask">找哪一個行郊合作？</p><div class="gds" data-s="g">${GNAMES.map(g => `<button data-g="${g}" aria-pressed="false">${g}</button>`).join('')}</div><div class="btns"><button class="btn" data-ok disabled>開船</button></div><div class="ex" aria-live="polite"></div>${foot}`; wire(); inset(); card.querySelector('[data-quit]').onclick = quit;
    const ok = card.querySelector('[data-ok]'), ex = card.querySelector('.ex'), sel = (box, b) => { box.querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', String(q === b))); ok.disabled = G.r == null || !G.g; ex.innerHTML = ''; };
    const R1 = card.querySelector('[data-s=r]'), R2 = card.querySelector('[data-s=g]'); R1.querySelectorAll('button').forEach(b => b.onclick = () => { G.r = +b.dataset.i; lab().focus(G.r); sel(R1, b); }); R2.querySelectorAll('button').forEach(b => b.onclick = () => { G.g = b.dataset.g; sel(R2, b); });
    ok.onclick = () => { const r = ROUTES[G.r], bad = r.year > o.y ? `${o.y} 年時，${r.tw}還沒有開放對渡。` : G.r !== o.r ? '這條航線到不了訂單上的地方。再看看貨物要從哪裡運到哪裡。' : !o.g.includes(G.g) ? `${G.g}${G.g === '糖郊' || G.g === '布郊' ? '專做'+G.g[0]+'的生意' : { 廈郊:'主要和廈門貿易', 泉郊:'主要和泉州貿易', 北郊:'主要和泉州以北的港口貿易' }[G.g]}，不適合這張訂單。` : ''; audio.ding(!bad); if (bad) G.miss++; ex.innerHTML = `<p class="exp ${bad ? 'bad' : 'good'}"><b>${bad ? '再想想。' : '順利成交。'}</b>${bad || o.ok}</p>${bad ? '' : `<div class="btns"><button class="btn" data-go>${G.i < 3 ? '下一張訂單' : '最後一步：供需平衡'}</button></div>`}`; if (!bad) { card.querySelectorAll('[data-s] button,[data-ok]').forEach(b => b.disabled = true); lab().sail(o.r, o.dir === 'out'); ex.querySelector('[data-go]').onclick = () => { G.i++; G.i < 4 ? order() : balance(); }; } card.scrollTo({ top:card.scrollHeight, behavior:'smooth' }); };
  }
  function balance() {
    lab().focus(null); flow('all'); const v = [0,0,0,0], N = GAME.need; card.scrollTop = 0; card.innerHTML = `${head('對渡郊商大挑戰', '挑戰　第 5／5 步')}${bars(4)}<p class="ask">讓兩岸供需平衡</p><p class="note">去程和回程各有 ${GAME.cap} 個艙位。看市場的反應，決定各載多少貨。</p><div class="act"></div><div class="ex" aria-live="polite"></div>${foot}`; wire(); inset(); card.querySelector('[data-quit]').onclick = quit; const a = card.querySelector('.act');
    const draw = () => { const sum = d => N.reduce((s, n, i) => s+(n[3] === d ? v[i] : 0), 0); a.innerHTML = ['out','in'].map(d => `<h4 class="leg">${d === 'out' ? '去程：臺灣 → 大陸' : '回程：大陸 → 臺灣'}<span>剩 ${GAME.cap-sum(d)} 個艙位</span></h4><div class="crew">${N.map((n, i) => n[3] !== d ? '' : `<div><span class="jn"><b>${n[0]}</b><span>${v[i] === 0 ? n[2] : v[i] < n[1] ? '市場缺貨，價格上漲' : v[i] > n[1] ? '貨太多，價格下跌' : '供需剛好'}</span><em class="bar2"><i style="width:${v[i]/GAME.cap*100}%;background:${PC[n[0]]}"></i></em></span><button class="sp" data-d="-1" data-i="${i}" aria-label="減少${n[0]}" ${v[i] ? '' : 'disabled'}>−</button><output>${v[i]}</output><button class="sp" data-d="1" data-i="${i}" aria-label="增加${n[0]}" ${sum(d) < GAME.cap ? '' : 'disabled'}>＋</button></div>`).join('')}</div>`).join('')+'<div class="btns"><button class="btn" data-ok>船隊出航</button></div>';
      a.querySelectorAll('.sp').forEach(b => b.onclick = () => { const i = +b.dataset.i, d = +b.dataset.d; v[i] += d; draw(); card.querySelector('.ex').innerHTML = ''; (a.querySelector(`[data-i="${i}"][data-d="${d}"]:not(:disabled)`) || a.querySelector(`[data-i="${i}"]:not(:disabled)`))?.focus(); });
      a.querySelector('[data-ok]').onclick = () => { const low = N.filter((n, i) => v[i] < n[1]).map(n => n[0]), hi = N.filter((n, i) => v[i] > n[1]).map(n => n[0]); if (!low.length && !hi.length) return win(); G.miss++; audio.ding(false); card.querySelector('.ex').innerHTML = `<p class="exp bad"><b>還沒平衡。</b>${low.length ? low.join('、')+'不夠。' : ''}${hi.length ? hi.join('、')+'太多。' : ''}</p>`; card.scrollTo({ top:card.scrollHeight, behavior:'smooth' }); }; }; draw();
  }
  const facts = `<dl class="facts"><dt>一府</dt><dd>府城，鹿耳門－廈門（1684）</dd><dt>二鹿</dt><dd>鹿港－蚶江（1784）</dd><dt>三艋舺</dt><dd>八里坌－福州等地（1788 起）</dd><dt>出口</dt><dd>米、糖</dd><dt>輸入</dt><dd>紡織品、藥材</dd></dl>`;
  function win() {
    const m = G.miss; localStorage.qHarbor = '1'; lab().celebrate(); [0,1,2].forEach(i => lab().sail(i, i !== 1)); view(0, 2.5); audio.ding(true); card.scrollTop = 0; card.innerHTML = `${head('兩岸貨暢其流！', '挑戰成功')}<div class="ach">${ship(true)}<div><span>獲得徽章</span><b>${BADGE}</b><small>${m ? `途中修正了 ${m} 次` : '一次就完成，沒有失誤'}</small></div></div><h3 class="ct">歷史成就卡</h3>${facts}<p class="exp">${CARDS[2][1]}</p><p class="note">已收進「港市」面板，隨時可以複習。</p><div class="btns"><button class="btn" data-n>走進府城神農街</button><button class="btn alt" data-b>回到導覽</button></div>`; wire(); inset();
    card.querySelector('[data-n]').onclick = () => { endGame(); enter('shennong'); }; card.querySelector('[data-b]').onclick = quit; toast(`獲得徽章「${BADGE}」`);
  }
  // --- 「港市」面板 ---
  function panel(b, { showLayer }) {
    b.innerHTML = `<p class="note" style="margin-bottom:12px">從海峽沙盤出發，點選港口走進三條老街。</p><div class="wgrid">${IDS.map((i, n) => { const q = PORTS3D[i]; return `<button data-w="${i}" style="--c:${['#23607f','#a8323a','#b0622a','#2f7d6b','#7a6a2e'][n]}" ${n ? '' : 'class="full"'}><b>${q.n}</b><em>${q.steps.join('、')}</em></button>`; }).join('')}</div><button class="btn wide" data-gm>${won() ? '再玩一次' : '挑戰'}：對渡郊商大挑戰</button><button class="btn alt wide" data-map>在全臺地圖上看對渡航線</button>
    <h3>歷史資訊卡</h3>${CARDS.map(([t, x]) => `<div class="src" style="margin-bottom:8px"><h4>${t}</h4><p>${x}</p></div>`).join('')}<h3>三大港市比一比</h3><div class="scroll"><table class="wt"><tr><th></th><th>府城</th><th>鹿港</th><th>艋舺</th></tr>${[['今日位置','臺南市','彰化縣鹿港鎮','臺北市萬華區'],['對渡港口','鹿耳門','鹿港','八里坌'],['對岸','廈門','蚶江（泉州）','福州（五虎門）等地'],['開放','1684 年','1784 年','1788 年起'],['老街','神農街','五福街','剝皮寮']].map(r => `<tr>${r.map((q, i) => i ? `<td>${q}</td>` : `<th>${q}</th>`).join('')}</tr>`).join('')}</table></div>
    <h3>繁榮成就徽章</h3><div class="ach ${won() ? '' : 'off'}">${ship(won())}<div><b>${BADGE}</b><small>${won() ? '已解鎖' : '完成對渡郊商大挑戰即可解鎖'}</small></div></div>${won() ? facts : ''}<h3>行郊</h3>${guildHtml()}<p class="note">沙盤、街屋與店號是教學示意；海峽寬度與街道長度經過縮短。</p>`;
    b.querySelectorAll('[data-w]').forEach(x => x.onclick = () => enter(x.dataset.w)); b.querySelector('[data-map]').onclick = () => showLayer('trade'); b.querySelector('[data-gm]').onclick = play;
  }
  return { enter, zoom, onStory, leave, drop, seg, ended, panel, hotspot, ship:onShip, quit, get game() { return !!G; } };
}

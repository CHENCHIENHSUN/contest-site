/* 畫面與互動。設定在 config.js，競賽資料在 contests.js。 */
(() => {
const S = window.SITE, DAY = 864e5;
const $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`);
const pad = n => String(n).padStart(2, '0');

/* ---------- 日期 ---------- */
const D = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const plus = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
const diff = (a, b) => Math.round((D(a) - D(b)) / DAY);
const TODAY = iso(new Date());
const left = s => diff(s, TODAY);
const md = s => `${+s.slice(5, 7)}/${+s.slice(8)}`;
const week = s => Math.floor(diff(s, S.weekOne) / 7) + 1;
const wk = s => { const w = week(s); return w < 1 ? '開學前' : w > S.weeks ? '學期後' : 'W' + pad(w); };
const until = s => { const n = left(s); return n < 0 ? '已過' : n ? `${n} 天` : '今天'; };

/* ---------- 競賽資料整理 ---------- */
const KIND = { early: '早鳥', reg: '一般', late: '延遲', dl: '截止', ship: '寄達', step: '流程', res: '公布', gala: '頒獎' };
const SYM = { EUR: '€', USD: 'US$', '': 'NT$' };
const DEADLINE = /early|reg|late|dl|ship/;
const GROUP = ['six', 'more', 'dom'];
const byGoal = (a, b) => a.goal < b.goal ? -1 : a.goal > b.goal ? 1 : a.due < b.due ? -1 : a.due > b.due ? 1 : 0;
const LIST = window.CONTESTS.map(c => ({ ...c, home: c.group === 'dom', ev: c.ev.map(([k, a, b, t, fee]) => ({ k, a, b, end: b || a, t, fee })) }))
  .sort((a, b) => GROUP.indexOf(a.group) - GROUP.indexOf(b.group) || byGoal(a, b)); // 各組都依系內提交日排序
const get = k => LIST.find(c => c.k === k);
const SIX = LIST.filter(c => c.group === 'six');
const TOP = LIST.filter(c => c.tag === 'key').sort((a, b) => a.goal < b.goal ? -1 : a.goal > b.goal ? 1 : 0); // 重要競賽：6 項國際＋實務專題
TOP.forEach((c, i) => c.no = i + 1); // 編號跟著日期順序
const span = e => md(e.a) + (e.b ? '–' + md(e.b) : '');
const price = (c, e) => e.fee == null ? '' : e.fee ? SYM[c.cur] + e.fee : '免費';
const color = c => c.home ? 'var(--blue)' : 'var(--ink)';
const badge = c => c.tag === 'must' ? '<em class="badge must">必投</em>' : c.tag === 'key' ? '<em class="badge key">重要</em>' : c.home ? '<em class="badge dom">國內</em>' : '<em class="badge">加碼</em>';
const kz = e => `<span class="kz k-${e.k}">${KIND[e.k]}</span>`;
// 配色跟著 logo 主色：--c 主色、--ct 主色上的字、--cd 白底上夠清楚的深色版
const lum = a => a.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((t, v, i) => t + v * [.2126, .7152, .0722][i], 0);
LIST.forEach(c => {
  const rgb = [1, 3, 5].map(i => parseInt(c.hue.slice(i, i + 2), 16)); let d = [...rgb];
  while (1.05 / (lum(d) + .05) < 4.6) d = d.map(v => v * .95);
  c.ink = `--c:${c.hue};--ct:${1.05 / (lum(rgb) + .05) > 3.4 ? '#fff' : '#1a1a1a'};--cd:rgb(${d.map(Math.round)})`;
});
const logoOf = c => `<span class="lg${c.logo ? '' : ' txt'}" style="--bg:${c.logo ? c.logoBg : c.hue};--s:${Math.sqrt(c.ar || 1).toFixed(2)}">${c.logo ? `<img src="img/${c.logo}" alt="${esc(c.zh)} logo" loading="lazy">` : `<b>${c.mark || c.short}</b>`}</span>`;
const RULE = ['規定投件', '自由投件']; // 兩類的名稱，要改叫法改這裡
const kind = c => c.rule ? 'must-in' : 'free-in';
const rule = c => `<em class="rt ${kind(c)}">${RULE[c.rule ? 0 : 1]}</em>`;
const tick = c => `<em class="rt s ${kind(c)}">${RULE[c.rule ? 0 : 1].slice(0, 2)}</em>`;
const split = (L, draw) => [[true, '規定要投，依日期一項一項完成'], [false, '自己選，作品適合就投']].map(([r, t]) => { const G = L.filter(c => c.rule === r); return G.length ? `<section class="rg ${r ? 'must-in' : 'free-in'}"><header><b>${RULE[r ? 0 : 1]}</b><strong>${G.length}<small>項</small></strong><span>${t}</span></header>${draw(G)}</section>` : ''; }).join('');
const day = s => '日一二三四五六'[D(s).getDay()];
const hot = s => left(s) < 0 ? ' over' : left(s) <= 14 ? ' hot' : '';
const dueBox = c => `<span class="due${hot(c.goal)}"><i>系內提交</i><b>${md(c.goal)}</b><em>週${day(c.goal)}・${left(c.goal) < 0 ? '已過' : left(c.goal) ? `剩 ${left(c.goal)} 天` : '今天提交'}</em></span>`;
const official = c => `官方截止 ${md(c.due)}${c.dueAt ? `・${c.dueAt}` : ''}`;
const out = (url, t, cls = 'ext') => `<a class="${cls}" href="${url}" target="_blank" rel="noopener">${t}</a>`;

/* ---------- 存檔 ---------- */
const KEY = 'contest-site-v1';
let mem; try { mem = JSON.parse(localStorage.getItem(KEY)); } catch { /* 無法存取就用預設值 */ }
mem = Object.assign({ sel: SIX[0].k, how: SIX[0].k, due: 'all', plan: 'all', ev: 'all', rate: { ...S.rate }, desk: {}, kit: {}, log: [] }, mem);
if (!get(mem.sel)) mem.sel = SIX[0].k;
if (!get(mem.how)) mem.how = SIX[0].k;
const rec = c => mem.desk[c.k] ??= { cats: c.group === 'six' ? [{ name: '', n: 1 }] : [], done: {}, tier: null, unit: '', owner: '', no: '', note: '' };
function save() {
  let ok = true; try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { ok = false; }
  $$('[data-saved]').forEach(e => e.textContent = ok ? '已自動存檔 ' + new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' }) : '瀏覽器不允許存檔，關閉後會消失');
}

/* ---------- 頁首、封面、頁尾 ---------- */
document.title = '國內外競賽｜' + S.name;
const logo = `${esc(S.logo[0])}<span>${esc(S.logo[1])}</span>`;
$('#top').innerHTML = `<div class="top-in"><a class="logo" href="#cover"><i>${logo}</i><b>${esc(S.name)}<small>${esc(S.sub)}</small></b></a><button class="menu" type="button" aria-expanded="false">選單</button><nav aria-label="主要選單">${S.nav.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<a class="cta" href="${S.cta[0]}">${S.cta[1]}</a></nav></div>`;
$('.menu').onclick = e => e.target.setAttribute('aria-expanded', $('#top').classList.toggle('open'));
$('#top nav').onclick = () => { $('#top').classList.remove('open'); $('.menu').setAttribute('aria-expanded', false); };
$('#checked').textContent = S.checked;
$('#schoolEn').textContent = S.schoolEn || '先到學校官網查正式寫法，全組統一';
$('#wall').innerHTML = TOP.map(c => `<a class="aw${left(c.goal) < 0 ? ' past' : ''}" style="${c.ink}" href="#c-${c.k}"><span class="aw-n">${rule(c)}<i>剩 ${Math.max(0, left(c.goal))} 天</i></span>${logoOf(c)}<span class="aw-f"><span><b>${c.mark}</b><small>${c.loc}</small></span><span class="aw-d"><i>系內提交</i>${md(c.goal)}</span></span></a>`).join('');
$('#seal').innerHTML = `<svg viewBox="0 0 132 132"><path id="ring" fill="none" d="M66 66m-52 0a52 52 0 1 1 104 0a52 52 0 1 1-104 0"/><circle cx="66" cy="66" r="62"/><circle cx="66" cy="66" r="41"/><text textLength="322"><textPath href="#ring">${esc(S.badge)}</textPath></text></svg><b>${esc(S.logo[0])}<i>${esc(S.logo[1])}</i></b>`;
const DUES = [...LIST].sort(byGoal), next = DUES.find(c => left(c.goal) >= 0);
$('#count').innerHTML = `<div><b>${TOP.length}</b>項重要競賽</div>` + (next ? `<div><b>${left(next.goal)}</b>天後：${next.short} 系內提交（${md(next.goal)}）</div>` : '');
const n = f => LIST.filter(f).length;
$('#logos').innerHTML = split([...LIST].sort((a, b) => a.goal < b.goal ? -1 : a.goal > b.goal ? 1 : 0), G => `<div class="lw">${G.map(c => `<a href="#c-${c.k}" title="${esc(c.zh)}">${logoOf(c)}<small>${c.short}</small><i>${md(c.goal)}</i></a>`).join('')}</div>`);
$('#record').innerHTML = `<p>2027 競賽總覽<small>AT A GLANCE</small></p><div><b>${LIST.length}</b>項國內外競賽</div><div><b>${n(c => c.free)}</b>項免報名費</div><div><b>${n(c => c.rule)}</b>項規定投件</div><div><b>${n(c => c.sure)}</b>項已公布 2027 日期</div>`;
$('#bottom').innerHTML = `<div><div><h4>${esc(S.name)}</h4><p>${[S.school, S.teacher && '授課教師 ' + S.teacher, S.sub].filter(Boolean).map(esc).join('・')}<br>日期與費用以各主辦單位公告為準。</p></div><div><h4>常用工具</h4><ul><li><a href="#desk">報名工作台</a></li><li><a href="#budget">經費試算</a></li><li><a href="#log">寄件紀錄</a></li></ul></div><div><h4>連結</h4><ul><li>${out('https://www.moe-idc.org/', '設計戰國策')}</li><li>${out('https://www.yodex.com.tw/', '新一代設計展')}</li></ul></div></div>`;

/* ---------- 區塊標題與選單 ---------- */
const secs = $$('.sec');
secs.forEach((s, i) => { const h = s.querySelector('h2'), w = document.createElement('div'); w.className = 'sec-h'; h.before(w); w.innerHTML = `<span class="n" aria-hidden="true">${pad(i + 1)}</span><span class="en">${s.dataset.en}</span>`; w.firstChild.after(h); });
$('#secnav').innerHTML = `<div>${secs.map((s, i) => `<a href="#${s.id}"><b>${pad(i + 1)}</b>${s.dataset.t}</a>`).join('')}</div>`;
const spy = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; $$('#secnav a').forEach(a => { const on = a.hash === '#' + e.target.id; a.classList.toggle('on', on); if (on) a.parentNode.scrollTo({ left: a.offsetLeft - 60 }); }); }), { rootMargin: '-30% 0px -65%' });
secs.forEach(s => spy.observe(s));

/* ---------- 系內提交日 ---------- */
$('#next3').innerHTML = DUES.filter(c => left(c.goal) >= 0).slice(0, 3).map((c, i) => `<a class="n3" style="${c.ink}" href="#c-${c.k}"><small>${i ? '接著提交' : '下一個要提交'}${rule(c)}</small>${logoOf(c)}<b>${md(c.goal)}</b><span>週${day(c.goal)}・剩 ${left(c.goal)} 天</span><strong>${c.short}</strong><span>${c.todo}</span><span>${official(c)}</span></a>`).join('');
const months12 = [...Array(12)].map((_, i) => i + 1);
$('#cal').innerHTML = months12.map(m => { const L = DUES.filter(c => +c.goal.slice(5, 7) === m); return L.length ? `<div class="mo${+TODAY.slice(5, 7) === m && TODAY.startsWith('2027') ? ' now' : ''}"><h4>${m}<small>月</small><em>${L.length} 項</em></h4>${L.map(c => `<a class="${kind(c)}" href="#c-${c.k}"><b>${+c.goal.slice(8)}</b><span>${c.short}</span></a>`).join('')}</div>` : ''; }).join('');
function drawDue(f) {
  const ok = { all: () => 1, soon: c => left(c.goal) >= 0, rule: c => c.rule, own: c => !c.rule, free: c => c.free, paid: c => !c.free, dom: c => c.home, int: c => !c.home }[f];
  $('#dueList').innerHTML = split(DUES.filter(ok), G => G.map(c => `<article class="dr" style="${c.ink}">${dueBox(c)}${logoOf(c)}<div class="dn"><h3>${out(c.url, c.zh)}</h3><p>${rule(c)}${badge(c)}<em class="badge own">${c.free ? '免報名費' : '付費'}</em><span class="kz">${c.sure ? '官方' : '推估'}</span></p><p>${c.todo}</p></div><div class="dg"><small>官方截止</small><b>${md(c.due)}</b> <span class="wk">${wk(c.due)}</span><small>${c.dueAt || ''}</small></div><div class="da"><button class="btn sm" type="button" data-how="${c.k}">報名流程</button><a class="det" href="#c-${c.k}">詳細說明 ↓</a></div></article>`).join(''));
}

/* ---------- 一覽 ---------- */
function drawMust() {
  const q = $('#q').value.trim().toLowerCase();
  const hit = TOP.filter(c => [c.short, c.zh, c.en, c.give, c.fit, c.mode, c.country, c.rank, ...c.ev.map(e => `${+e.end.slice(5, 7)} 月 ${+e.end.slice(5, 7)}月 ${e.t}`)].join(' ').toLowerCase().includes(q));
  $('#mustBody').innerHTML = hit.map(c => `<tr><td>${c.no}</td><td>${logoOf(c)}<b class="nm">${out(c.url, c.short)}</b> ${tick(c)} <span class="kz">${c.sure ? '官方' : '推估'}</span><small>${c.zh}</small><a class="det" href="#c-${c.k}">詳細說明 ↓</a><small class="meta">${[c.code, c.rank, c.country].filter(Boolean).join('｜')}</small></td><td>${dueBox(c)}<small>${official(c)}</small>${c.alt ? `<small class="alt">${c.alt}</small>` : ''}</td><td><ul>${c.ev.filter(e => DEADLINE.test(e.k)).map(e => `<li${left(e.end) < 0 ? ' class="past"' : ''}>${kz(e)} ${md(e.end)} <span class="meta">${price(c, e)}</span></li>`).join('')}</ul></td><td>${c.give}<small>適合：${c.fit}</small></td></tr>`).join('') || '<tr><td></td><td colspan="4">找不到符合的競賽，換個關鍵字試試。</td></tr>';
  $('#qn').textContent = q ? `找到 ${hit.length} 項` : '';
}
$('#q').oninput = drawMust; drawMust();

/* ---------- 02 報名流程 ---------- */
const GROUPS = [['重要・國際', c => c.group === 'six'], ['必投', c => c.tag === 'must'], ['重要・國內', c => c.home && c.tag === 'key'], ['加碼國際', c => c.group === 'more' && !c.tag], ['國內其他', c => c.home && !c.tag]];
$('#howPick').innerHTML = GROUPS.map(([t, f]) => `<div><span>${t}</span>${LIST.filter(f).map(c => `<button class="${kind(c)}" type="button" data-k="${c.k}">${c.short}</button>`).join('')}</div>`).join('');
function drawHow() {
  const c = get(mem.how);
  $$('#howPick button').forEach(b => { b.classList.toggle('on', b.dataset.k === c.k); b.setAttribute('aria-pressed', b.dataset.k === c.k); });
  const state = e => left(e.end) < 0 ? '已過' : left(e.a) > 0 && e.b ? `${left(e.a)} 天後開始` : `還有 ${left(e.end)} 天`;
  const fees = c.feeText || c.ev.filter(e => e.fee != null).map(e => `${KIND[e.k]} ${price(c, e)}`).join('、') || '依官網公告';
  $('#howBox').style.cssText = c.ink;
  $('#howBox').innerHTML = `<div class="hw-h"><div>${logoOf(c)}${rule(c)} ${badge(c)}<h3>${out(c.url, c.zh)}</h3><p class="meta">${c.en}</p>${dueBox(c)}</div><dl><div><dt>官方截止</dt><dd>${official(c).slice(5)}</dd></div><div><dt>報名方式</dt><dd>${c.mode}</dd></div><div><dt>每件費用</dt><dd>${fees}</dd></div><div><dt>日期來源</dt><dd>${c.sure ? '2027 官方公告' : '依往年推估'}</dd></div></dl></div>
  <div class="tbl"><table><thead><tr><th>時段</th><th>日期</th><th>週次</th><th>費用</th><th>說明</th><th>狀態</th></tr></thead><tbody>${c.ev.filter(e => DEADLINE.test(e.k)).map(e => `<tr class="${left(e.end) < 0 ? 'past' : ''}${c.due === e.end && /reg|dl|ship/.test(e.k) ? ' goal' : ''}"><td>${kz(e)}</td><td>${span(e)}</td><td>${wk(e.end)}</td><td>${price(c, e) || '—'}</td><td>${e.t}</td><td>${state(e)}</td></tr>`).join('')}</tbody></table></div>
  <div class="res">${c.reg ? out(c.reg, `<small>報名系統</small>${new URL(c.reg).hostname.replace('www.', '')} ↗`, 'red') : ''}${out(c.url, `<small>競賽官網</small>${new URL(c.url).hostname.replace('www.', '')} ↗`, '')}${c.guide ? out(c.guide, '<small>設計戰國策</small>競賽介紹 ↗', '') : ''}</div>
  <ol>${c.steps.map(([h, t], i) => `<li><b>${pad(i + 1)}</b><div><strong>${h}</strong><span>${t}</span></div></li>`).join('')}</ol>
  <div class="btns"><button class="btn sm red" type="button" data-desk="${c.k}">到工作台打勾 →</button><a class="btn sm" href="#c-${c.k}">詳細說明 ↓</a></div>`;
}
$('#howPick').onclick = e => { const k = e.target.dataset.k; if (k) { mem.how = k; save(); drawHow(); } };

/* ---------- 03 工作台、04 經費 ---------- */
const nt = v => 'NT$' + Math.round(v).toLocaleString('en-US');
function calc(c) {
  const r = rec(c), tiers = c.ev.filter(e => e.fee != null), when = left(c.goal) >= 0 ? c.goal : TODAY;
  const auto = tiers.findIndex(e => when >= e.a && when <= e.end);
  const at = r.tier ?? (auto < 0 ? tiers.length - 1 : auto), tier = tiers[at];
  const count = r.cats.reduce((s, x) => s + (+x.n || 0), 0);
  const own = r.unit !== '', unit = own ? +r.unit : c.shipFee ?? (c.free ? 0 : tier ? tier.fee : c.guess ?? null);
  const cur = c.shipFee ? '' : c.cur, one = unit == null ? null : unit * (cur ? mem.rate[cur] : 1);
  return { r, tiers, at, tier, count, unit, cur, one, own, total: one == null ? null : one * count, done: c.prep.filter((_, i) => r.done[i]).length };
}
const show = (x, v) => v == null ? '待填費用' : x.unit === 0 ? '免費' : nt(v);
const stage = (c, x) => x.unit == null ? '費用未公布，可在工作台填寫' : c.shipFee && !x.own ? `免報名費・運費約 ${nt(x.one)}` : x.unit === 0 ? (x.tier ? KIND[x.tier.k] + '・免費' : '免報名費') : `${x.own ? '自填' : x.tier ? KIND[x.tier.k] : '約'}・${SYM[x.cur]}${x.unit}${x.cur ? ' ≈ ' + nt(x.one) : ''}`;

function drawTotals() {
  const all = LIST.map(c => [c, calc(c)]), on = all.filter(([, x]) => x.count);
  const count = on.reduce((s, [, x]) => s + x.count, 0), total = on.reduce((s, [, x]) => s + (x.total || 0), 0), open = on.filter(([, x]) => x.total == null).length;
  $('#ovBody').innerHTML = on.map(([c, x]) => `<tr><td><button type="button" data-desk="${c.k}"><b>${c.zh}</b></button><small>${tick(c)} ${badge(c)} ${c.en}</small></td><td>${dueBox(c)}<small>官方截止 ${md(c.due)}</small></td><td>${x.count}</td><td><span class="bar"><i style="width:${x.done / c.prep.length * 100}%"></i></span>${x.done}/${c.prep.length}</td><td>${show(x, x.total)}</td></tr>`).join('') || '<tr><td colspan="5">還沒有填件數。在上面選一項競賽，按「加一個類別」。</td></tr>';
  $('#ovFoot').innerHTML = `<tr><td>合計</td><td></td><td>${count} 件</td><td></td><td>${nt(total)}${open ? `<small>另有 ${open} 項待填</small>` : ''}</td></tr>`;
  $('#bud').innerHTML = '<div class="bc h"><span></span><span>競賽</span><span>階段・每件</span><span>件數</span><span>報名費</span></div>' + all.map(([c, x]) => `<div class="bc${x.count ? '' : ' zero'}" style="${c.ink};--cc:${c.hue}">${logoOf(c)}<div><button class="nm" type="button" data-desk="${c.k}">${c.zh}</button><small>${tick(c)}${badge(c)}<span class="r"><b>系內提交 ${md(c.goal)}</b></span><span>官方截止 ${md(c.due)}</span></small></div><span class="st">${stage(c, x)}</span><span class="sp"><button type="button" data-k="${c.k}" data-n="-1" aria-label="${c.short} 減一件">−</button><b>${x.count}</b><button type="button" data-k="${c.k}" data-n="1" aria-label="${c.short} 加一件">＋</button></span><span>${x.count ? show(x, x.total) : ''}</span></div>`).join('');
  $('#budSum').innerHTML = `<div><small>共報</small><b>${count} 件</b></div><div><small>報名費與運費合計（約）</small><b>${nt(total)}</b>${open ? `<small>另有 ${open} 項費用待填</small>` : ''}</div>`;
  $('#tabs').innerHTML = LIST.map(c => `<button type="button" data-k="${c.k}" aria-pressed="${c.k === mem.sel}"class="${kind(c)}${calc(c).done === c.prep.length ? ' ok' : ''}">${c.no ? `<i>${pad(c.no)}</i>` : ''}${c.short}</button>`).join('');
}
const calcRows = (c, x) => `<tr><td>件數</td><td>${x.count} 件</td></tr><tr><td>每件</td><td>${x.unit == null ? '待填' : x.unit === 0 ? '免費' : SYM[x.cur] + x.unit + (x.cur ? ' ≈ ' + nt(x.one) : '')}</td></tr><tr><td>合計</td><td>${show(x, x.total)}</td></tr>`;
function drawPane() {
  const c = get(mem.sel), x = calc(c), r = x.r; let last = '';
  $('#pane').innerHTML = `<div class="dk-h" style="${c.ink}">${logoOf(c)}<div class="dk-t">${rule(c)}<p class="kick mono">${c.no ? 'KEY · ' + pad(c.no) + ' · ' : ''}${c.rank || c.country}</p><h3>${out(c.url, c.zh)}</h3><p class="meta">${c.en}</p></div><div class="when">${dueBox(c)}<span>官方截止 ${md(c.due)}</span><small>${c.ev.filter(e => DEADLINE.test(e.k)).map(e => `${KIND[e.k]} ${span(e)}`).join('｜')}</small></div></div>
  <div class="dk-g"><div><h4><span>1</span>準備清單<small>${x.done}/${c.prep.length}</small></h4><div class="bar w"><i style="width:${x.done / c.prep.length * 100}%"></i></div>${c.prep.map(([g, t], i) => { const h = g === last ? '' : `<p class="grp">${g}</p>`; last = g; return `${h}<label class="ck${r.done[i] ? ' done' : ''}"><input type="checkbox" data-ck="${i}"${r.done[i] ? ' checked' : ''}><span>${t}</span></label>`; }).join('')}${x.done === c.prep.length ? `<p class="done-all">全部準備好了，${md(c.goal)} 前送出。</p>` : ''}<p><button class="btn sm" type="button" data-how="${c.k}">看報名流程</button></p></div>
  <div><h4><span>2</span>報名類別與件數</h4>${r.cats.map((q, i) => `<div class="cat"><input data-cat="${i}" data-f="name" value="${esc(q.name)}" placeholder="類別或作品名稱" aria-label="類別或作品名稱"><input type="number" min="0" max="20" data-cat="${i}" data-f="n" value="${+q.n || 0}" aria-label="件數"><span>件</span><button class="x" type="button" data-del="${i}" aria-label="刪除這個類別">×</button></div>`).join('')}<button class="btn sm" type="button" id="catAdd">＋ 加一個類別</button>
  <h4><span>3</span>報名費試算</h4>${x.tiers.length ? `<div class="tiers">${x.tiers.map((e, i) => `<label class="${left(e.end) < 0 ? 'past' : ''}"><input type="radio" name="tier" value="${i}"${!x.own && i === x.at ? ' checked' : ''}><b>${KIND[e.k]}</b><span>${price(c, e)}</span><small>到 ${md(e.end)}${left(e.end) < 0 ? '（已過）' : ''}</small></label>`).join('')}</div>` : ''}${c.feeText ? `<p class="fine">${c.feeText}</p>` : ''}<label class="field"><span>每件費用（${x.cur || 'NT$'}），可自行修改</span><input type="number" min="0" step="any" data-r="unit" value="${esc(r.unit)}" placeholder="${x.unit ?? '公布後填入'}"></label><table class="calc" id="calc">${calcRows(c, x)}</table>
  <h4><span>4</span>報名紀錄</h4><div class="grid g2"><label class="field"><span>負責人</span><input data-r="owner" value="${esc(r.owner)}"></label><label class="field"><span>報名編號或收據</span><input data-r="no" value="${esc(r.no)}"></label></div><label class="field"><span>備註</span><input data-r="note" value="${esc(r.note)}"></label></div></div>`;
}
const redraw = () => { save(); drawTotals(); drawPane(); };
function openDesk(k) { mem.sel = k; redraw(); $('#desk').scrollIntoView(); const t = $('#tabs [aria-pressed=true]'); t.parentNode.scrollLeft = t.offsetLeft - t.parentNode.offsetLeft - 40; }
$('#tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; const x = $('#tabs').scrollLeft; mem.sel = b.dataset.k; redraw(); $('#tabs').scrollLeft = x; $('#tabs [aria-pressed=true]').focus({ preventScroll: true }); };
$('#pane').oninput = e => {
  const t = e.target, c = get(mem.sel), r = rec(c);
  if (t.dataset.cat) r.cats[t.dataset.cat][t.dataset.f] = t.dataset.f === 'n' ? Math.min(20, Math.max(0, Math.floor(+t.value) || 0)) : t.value;
  else if (t.dataset.r) r[t.dataset.r] = t.dataset.r === 'unit' && +t.value < 0 ? '' : t.value;
  else return;
  save(); drawTotals(); $('#calc').innerHTML = calcRows(c, calc(c));
};
$('#pane').onchange = e => {
  const t = e.target, r = rec(get(mem.sel));
  if (t.dataset.ck) { r.done[t.dataset.ck] = t.checked; redraw(); $(`[data-ck="${t.dataset.ck}"]`).focus({ preventScroll: true }); }
  else if (t.name === 'tier') { r.tier = +t.value; r.unit = ''; redraw(); $('[name=tier]:checked').focus({ preventScroll: true }); }
};
$('#pane').onclick = e => {
  const r = rec(get(mem.sel)), t = e.target;
  if (t.id === 'catAdd') { r.cats.push({ name: '', n: 1 }); redraw(); $$('#pane [data-f=name]').pop().focus(); }
  else if (t.dataset.del) { r.cats.splice(t.dataset.del, 1); redraw(); }
};
$('#bud').onclick = e => {
  const { k, n: step } = e.target.dataset; if (!step) return;
  const cats = rec(get(k)).cats;
  if (+step > 0) { if (!cats.length) cats.push({ name: '', n: 0 }); const x = cats.at(-1); x.n = Math.min(20, +x.n + 1); }
  else { const x = cats.findLast(q => +q.n); if (x) { x.n--; if (!x.n && !x.name) cats.splice(cats.indexOf(x), 1); } }
  redraw(); $(`#bud [data-k="${k}"][data-n="${step}"]`).focus({ preventScroll: true });
};
$$('[data-rate]').forEach(i => { i.value = mem.rate[i.dataset.rate]; i.oninput = () => { const k = i.dataset.rate; mem.rate[k] = +i.value > 0 ? +i.value : S.rate[k]; $$(`[data-rate=${k}]`).forEach(o => { if (o !== i) o.value = i.value; }); redraw(); }; });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-desk],[data-how]'); if (!b) return;
  if (b.dataset.desk) openDesk(b.dataset.desk);
  else { mem.how = b.dataset.how; save(); drawHow(); $('#how').scrollIntoView(); }
});

/* ---------- 複製與下載 ---------- */
async function copy(text, b) {
  try { await navigator.clipboard.writeText(text); const o = b.dataset.o ??= b.textContent; b.textContent = '已複製 ✓'; setTimeout(() => b.textContent = o, 1400); }
  catch { $('#copyBox textarea').value = text; $('#copyBox').showModal(); $('#copyBox textarea').select(); }
}
const host = window.claude?.use ? window.claude.use('downloads') : null; // 只有 Claude 預覽頁會用到
async function download(filename, data, type) {
  if (host) { const d = await host; if (d) { try { await d.save({ filename, data }); } catch { /* 使用者取消 */ } return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3);
}
const chosen = () => LIST.map(c => [c, calc(c)]).filter(([, x]) => x.count);
$('#copyAll').onclick = e => copy('競賽報名總表\n' + chosen().map(([c, x]) => `■ ${c.zh}｜系內提交 ${md(c.goal)}｜官方截止 ${md(c.due)}｜${x.count} 件｜${show(x, x.total)}｜準備 ${x.done}/${c.prep.length}${x.r.owner ? '｜' + x.r.owner : ''}\n` + x.r.cats.filter(q => +q.n).map(q => `  - ${q.name || '類別未填'} × ${q.n}`).join('\n')).join('\n'), e.target);
$('#csv').onclick = () => {
  const cell = v => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  const rows = [['競賽', '系內提交', '週次', '官方截止', '投件', '類別', '件數', '每件費用', '幣別', '小計(NT$)', '準備進度', '負責人', '報名編號', '備註']];
  chosen().forEach(([c, x]) => x.r.cats.filter(q => +q.n).forEach(q => rows.push([c.zh, c.goal, wk(c.goal), c.due, c.rule ? '規定投件' : '自由投件', q.name, q.n, x.unit, x.cur || 'TWD', x.one == null ? '' : Math.round(x.one * q.n), `${x.done} of ${c.prep.length}`, x.r.owner, x.r.no, x.r.note])));
  download('競賽報名總表.csv', '\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n'), 'text/csv');
};
const prepDays = c => [[plus(c.goal, -14), c.draft?.[0] || '選圖、完成作品說明初稿', 'prep'], [plus(c.goal, -7), c.draft?.[1] || '老師檢查類別、圖片與文字，確認件數', 'prep'], [c.goal, c.todo, 'goal']];
$('#ics').onclick = () => {
  const flat = s => s.replace(/-/g, ''), stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//contest-site//ZH', 'CALSCALE:GREGORIAN'];
  chosen().forEach(([c]) => [...prepDays(c), ...c.ev.filter(e => DEADLINE.test(e.k)).map(e => e.end === c.due && !/early|late/.test(e.k) ? [c.due, '官方截止日'] : [e.end, `官方${KIND[e.k]}截止`])].forEach(([d, t, k], i) => L.push('BEGIN:VEVENT', `UID:${c.k}-${i}@contest-site`, 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + flat(d), 'DTEND;VALUE=DATE:' + flat(plus(d, 1)), `SUMMARY:${k === 'goal' ? '【系內提交】' : ''}${c.short}｜${t}`.replace(/[,;]/g, '\\$&'), 'END:VEVENT')));
  download('競賽投件.ics', [...L, 'END:VCALENDAR', ''].join('\r\n'), 'text/calendar');
};

/* ---------- 05 時程圖 ---------- */
const [c0, c1] = S.chart, pos = d => Math.max(0, Math.min(100, diff(d, c0) / diff(c1, c0) * 100));
const months = []; for (let d = D(c0); iso(d) < c1; d.setMonth(d.getMonth() + 1)) months.push(iso(d));
const semEnd = plus(S.weekOne, S.weeks * 7 - 1);
const back = `<span class="sem" style="left:${pos(S.weekOne)}%;width:${pos(semEnd) - pos(S.weekOne)}%"></span><span class="vl" style="left:${pos(S.expo.date)}%"></span>${TODAY >= c0 && TODAY <= c1 ? `<span class="vl now" style="left:${pos(TODAY)}%"></span>` : ''}`;
$('#gantt').innerHTML = `<div><div class="g-row head"><span></span><div class="trk">${months.map(m => `<span style="left:${pos(m)}%">${m.slice(5, 7) === '01' ? m.slice(0, 4) + '・' : ''}${+m.slice(5, 7)} 月</span>`).join('')}<span class="lab" style="left:${pos(S.weekOne)}%">本學期</span><span class="lab" style="left:${pos(S.expo.date)}%;color:var(--org)">${S.expo.name}</span></div></div>${LIST.map(c => `<div class="g-row${c.home ? ' dom' : ''}" style="${c.ink}"><b class="${kind(c)}">${c.no ? c.no + ' ' : ''}${c.short}<small>${c.tag === 'must' ? '必投' : c.tag ? '重要' : c.home ? '國內' : '加碼'}・${c.sure ? '官方' : '推估'}</small></b><div class="trk">${back}${c.ev.filter(e => e.a <= c1 && e.end >= c0).map(e => { const L = pos(e.a), w = pos(e.end) - L, tip = `${c.short}｜${KIND[e.k]}｜${e.t}｜${span(e)}${price(c, e) ? '｜' + price(c, e) : ''}`, bar = e.b && e.k !== 'res'; return `<button type="button" class="${bar ? 'g-bar' : 'g-dot'} k-${e.k}" style="left:${L}%${bar ? `;width:${Math.max(w, .8)}%` : ''}" data-tip="${tip}" aria-label="${tip}">${bar && w > 6 && /early|reg/.test(e.k) ? KIND[e.k] : ''}</button>`; }).join('')}${c.goal <= c1 ? `<button type="button" class="flag" style="left:${pos(c.goal)}%" data-tip="${c.short}｜系內提交 ${md(c.goal)}｜${c.todo}" aria-label="${c.short} 系內提交 ${md(c.goal)}"></button>` : ''}${c.due <= c1 ? `<button type="button" class="flag g" style="left:${pos(c.due)}%" data-tip="${c.short}｜官方截止 ${md(c.due)}${c.dueAt ? '｜' + c.dueAt : ''}" aria-label="${c.short} 官方截止 ${md(c.due)}"></button>` : ''}</div></div>`).join('')}</div>`;
for (const t of ['pointerover', 'focusin', 'click']) $('#gantt').addEventListener(t, e => { if (e.target.dataset.tip) $('#gtip').textContent = e.target.dataset.tip; });
const chips = (box, key, draw) => { const go = () => { $$(box + ' button').forEach(b => { const on = b.dataset.f === mem[key]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); draw(mem[key]); }; $(box).onclick = e => { if (e.target.dataset.f) { mem[key] = e.target.dataset.f; save(); go(); } }; go(); };
chips('#dueF', 'due', drawDue);
const side = (c, f) => f === 'dom' ? c.home : f === 'int' ? !c.home : true;
const ALL = LIST.flatMap(c => c.ev.map(e => ({ c, e }))).sort((a, b) => a.e.end < b.e.end ? -1 : 1);
chips('#evF', 'ev', f => { $('#evBody').innerHTML = ALL.filter(({ c, e }) => side(c, f) && (f !== 'soon' || left(e.end) >= 0) && (f !== 'dl' || DEADLINE.test(e.k))).map(({ c, e }) => `<tr${left(e.end) < 0 ? ' class="past"' : ''}><td>${span(e)}</td><td>${wk(e.end)}</td><td><b style="color:${color(c)}">${out(c.url, c.short)}</b></td><td>${kz(e)} ${e.t}</td><td>${price(c, e)}${e.fee && c.cur ? `<small>≈ ${nt(e.fee * S.rate[c.cur])}</small>` : ''}</td><td>${until(e.end)}</td><td>${c.sure ? '官方' : '推估'}</td></tr>`).join(''); });

/* ---------- 06 07 09 競賽卡 ---------- */
for (const g of ['six', 'more', 'dom']) $('#cards-' + g).innerHTML = LIST.filter(c => c.group === g).map(c => `<article class="card" id="c-${c.k}" style="${c.ink}"><div class="band">${logoOf(c)}${c.no ? `<span class="no">${c.no}</span>` : ''}</div><div class="rb">${rule(c)}</div>${badge(c)}<h4>${out(c.url, c.zh)}</h4>${dueBox(c)}<p class="meta">${c.en}</p><p class="meta">${[c.code && '教育部分級 ' + c.code, c.rank, c.country].filter(Boolean).join('｜')}</p><p class="meta">${c.sure ? '2027 日期官方已公布' : '日期依往年推估'}｜${c.mode}</p><p class="gl"><b>${official(c)}</b>${c.todo}${c.alt ? `<small>${c.alt}</small>` : ''}</p><p><b>適合：</b>${c.fit}</p><p><b>要準備：</b>${c.give}</p>${c.feeText ? `<p><b>費用：</b>${c.feeText}</p>` : ''}<details><summary>完整時程（${c.ev.length} 個日期）</summary><ul>${c.ev.map(e => `<li>${kz(e)} ${span(e)} ${e.t} <b>${price(c, e)}</b></li>`).join('')}</ul></details><p class="tip">${c.tip}</p><a class="go" href="#how" data-how="${c.k}">報名流程 →</a>${out(c.url, '官網 ↗', 'go')}</article>`).join('');

/* ---------- 08 週次計畫 ---------- */
const PK = { prep: '準備', goal: '系內提交', off: '官方截止', step: '流程', res: '公布' }, ORDER = Object.keys(PK);
const TASKS = LIST.flatMap(c => [...prepDays(c).map(([d, t, k]) => ({ c, d, t, k })), ...c.ev.map(e => { const off = DEADLINE.test(e.k); return { c, d: off ? e.end : e.a, t: e.t + (off && price(c, e) ? `（${price(c, e)}）` : !off && e.b ? `（${span(e)}）` : ''), k: off ? 'off' : e.k === 'step' ? 'step' : 'res' }; })]).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : ORDER.indexOf(a.k) - ORDER.indexOf(b.k));
const slot = d => Math.max(0, Math.min(S.weeks + 1, week(d))), NOW = slot(TODAY);
chips('#planF', 'plan', f => {
  const by = Map.groupBy ? Map.groupBy(TASKS, x => slot(x.d)) : TASKS.reduce((m, x) => m.set(slot(x.d), [...m.get(slot(x.d)) || [], x]), new Map());
  $('#planList').innerHTML = [...by].map(([w, all]) => {
    const L = all.filter(x => side(x.c, f) && (f !== 'soon' || x.d >= TODAY)); if (!L.length || (f === 'soon' && w < NOW)) return '';
    const mon = plus(S.weekOne, (w - 1) * 7);
    const head = !w ? `<b>寒假</b><span>${md(S.weekOne)} 開學前</span>` : w > S.weeks ? `<b>學期後</b><span>${md(plus(semEnd, 1))} 之後</span>` : `<b>W${pad(w)}</b><span>${md(mon)}–${md(plus(mon, 6))}</span><span>上課日 ${md(plus(mon, S.classDay - 1))}（週${'一二三四五六日'[S.classDay - 1]}）</span>`;
    return `<div class="pw${w === NOW ? ' now' : w < NOW ? ' old' : ''}"><div class="pw-h">${head}</div><ul>${L.map(x => `<li class="${x.k}${x.c.home ? '' : ' int'}"><span class="pk">${PK[x.k]}</span><span>${md(x.d)}</span><b>${x.c.short}${tick(x.c)}</b><span>${x.t}</span></li>`).join('')}</ul></div>`;
  }).join('') || '<p>沒有符合的項目。</p>';
});

/* ---------- 10 作品說明 ---------- */
const fields = $$('#kit [data-k]');
const tally = f => { const c = f.closest('.field').querySelector('.cnt'); if (!c) return; const en = 'en' in f.dataset, k = en ? f.value.length : [...f.value.replace(/\s/g, '')].length; c.textContent = `${k} / ${c.dataset.max} ${en ? '字元' : '字'}`; c.classList.toggle('over', k > +c.dataset.max); };
fields.forEach(f => { f.value = mem.kit[f.dataset.k] || ''; tally(f); f.oninput = () => { mem.kit[f.dataset.k] = f.value; save(); tally(f); }; });
$('#kitCopy').onclick = e => copy(fields.map(f => `【${f.closest('.field').querySelector('span').firstChild.textContent}】\n${f.value}`).join('\n\n'), e.target);
if (window.claude) $('#print').remove(); else $('#print').onclick = () => window.print(); // 預覽頁不能列印

/* ---------- 11 寄件紀錄 ---------- */
const STATUS = ['準備中', '老師檢查', '已送出', '已付款', '已寄件', '入圍', '得獎', '未入選'];
function drawLog() {
  $('#logN').textContent = mem.log.length + ' 筆';
  $('#logBody').innerHTML = mem.log.map((r, i) => `<tr data-i="${i}"><td><select data-f="c" aria-label="競賽">${LIST.map(c => `<option value="${c.k}"${c.k === r.c ? ' selected' : ''}>${c.short}</option>`).join('')}</select></td><td><input data-f="w" value="${esc(r.w)}" aria-label="作品或類別"></td><td><input type="date" data-f="d" value="${esc(r.d)}" aria-label="日期"></td><td><select data-f="s" aria-label="狀態">${STATUS.map(s => `<option${s === r.s ? ' selected' : ''}>${s}</option>`).join('')}</select></td><td><input data-f="m" value="${esc(r.m)}" aria-label="備註"></td><td><button class="x" type="button" aria-label="刪除這筆">×</button></td></tr>`).join('') || '<tr><td colspan="6">還沒有紀錄。按「新增一筆」開始。</td></tr>';
}
$('#logAdd').onclick = () => { mem.log.push({ c: mem.sel, w: '', d: TODAY, s: STATUS[0], m: '' }); save(); drawLog(); $$('#logBody [data-f=w]').pop().focus(); };
$('#logBody').oninput = e => { mem.log[e.target.closest('tr').dataset.i][e.target.dataset.f] = e.target.value; save(); };
$('#logBody').onclick = e => { if (e.target.matches('.x')) { mem.log.splice(e.target.closest('tr').dataset.i, 1); save(); drawLog(); } };
$('#logCopy').onclick = e => copy('競賽寄件紀錄\n' + mem.log.map((r, i) => `${i + 1}. ${get(r.c)?.zh}｜${r.w || '作品未填'}｜${r.d}｜${r.s}${r.m ? '｜' + r.m : ''}`).join('\n'), e.target);

drawHow(); drawTotals(); drawPane(); drawLog();

/* ---------- 動態 ---------- */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, cover = $('#cover');
requestAnimationFrame(() => cover.classList.add('on'));
if (!still) {
  cover.onpointermove = e => { const r = cover.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; for (const [k, v] of [['--gx', x * 100 + '%'], ['--gy', y * 100 + '%']]) cover.style.setProperty(k, v); };
  const up = (el, end) => { const t0 = performance.now(), f = t => { const p = Math.min(1, Math.max(0, (t - t0) / 1200)); el.textContent = Math.round(end * (1 - (1 - p) ** 4)); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  $$('#count b,#record b').forEach(b => up(b, +b.textContent));
  const rise = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rise.unobserve(e.target); } }), { rootMargin: '0px 0px -6%' });
  $$('.sec-h,.how,.tool,.hw,.ready').forEach(x => { x.classList.add('rv'); rise.observe(x); });
}
if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView(); // 內容由程式產生，載入後再定位一次
})();

/* 実践例集 — 催しと告知。型は data/mx-x-core.js（XS.item）。見本は data/mx-x-shop.js */
(function(){
const { clamp, lerp, rng } = MX, { sin, cos, min, max, abs, PI, round } = Math;
const IT = {};
const pad = (n) => String(n).padStart(2, '0'), hm = (m) => `${10 + Math.floor(m / 60)}:${pad(m % 60)}`, dur = (m) => (m >= 60 ? Math.floor(m / 60) + '時間' : '') + (m % 60 ? m % 60 + '分' : m ? '' : '0分');
let uid = 0;
// 同じ見本が2つ並んでも名前が重ならないように、ID- の所へ番号を入れる
const ids = (root, u) => root.querySelectorAll('*').forEach((n) => ['id', 'for', 'name', 'aria-describedby', 'aria-labelledby', 'href'].forEach((a) => { const v = n.getAttribute(a); if (v && v.includes('ID-')) n.setAttribute(a, v.replace(/ID-/g, u + '-')); }));

/* ---------- 文化祭の時間割 ---------- 校舎の廊下。教室の戸1枚が、出し物の1回。開けた戸は、床の1本の敷居にならぶ。敷居の上では、戸は重なれない */
const HEYA = ['体育館', '音楽室', '2年1組', '理科室'];
const DASHI = [   // 出し物（| は、折ってよい所）, 敷居にならべる短い名, 部屋, [始まり, 終わり]（10時からの分）
  ['軽音部|ライブ', '軽音', 0, [[30, 90]]],
  ['劇|「三階の|くじら」', '劇', 0, [[150, 210]]],
  ['じゃん|けん|大会', 'じゃんけん', 0, [[240, 270]]],
  ['吹奏楽の|小さな|音楽会', '吹奏楽', 1, [[60, 105], [225, 270]]],
  ['おばけ|屋敷', 'おばけ', 2, [[0, 30], [75, 105], [180, 210], [240, 270]]],
  ['光る|スライム|作り', 'スライム', 3, [[45, 90], [195, 240]]],
];
const KAI = DASHI.flatMap(([t, st, r, L], k) => L.map(([s, e]) => ({ t:t.replace(/\|/g, ''), oru:t.split('|').map((x) => `<span>${x}</span>`).join(''), st, r, k, s, e }))).map((x, i) => ({ ...x, i }));
const ARUKU = 5;   // 次の部屋まで歩く分
const KATA = '<path class="so" d="M11 2C19 2 21 10 20.500 20C19.500 29 20 36 20 44C20 54 16 58 11 58C5 58 2 54 2 45C2 36 3.500 30 2.500 21C1.500 10 4 2 11 2Z"/><path class="tu" d="M2.600 16C2 8 5 3.500 11 3.500C17.500 3.500 19.800 9 19.300 16C14 19 8 19 2.600 16Z"/><path class="kuchi" d="M11 30C15.500 30 17.500 34 17.500 41C17.500 50 15 54.500 11 54.500C6.500 54.500 4.500 50 4.500 42C4.500 34 6.500 30 11 30Z"/><path class="gm" d="M2.900 23.500H20.200L19.900 29.500H2.900Z"/>', KUTSU = `<svg viewBox="0 0 44 60"><g>${KATA}</g><g transform="translate(44 0) scale(-1 1)">${KATA}</g></svg>`;

const saiHTML = `
  <header data-box><p class="ko">三日月坂中学校　文化祭</p><p class="hi">2027年10月23日（土）　10時から15時</p></header>
  <svg class="gi" width="0" height="0" aria-hidden="true"><filter id="ID-gi" x="-2%" y="-5%" width="104%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter></svg>
  <h3><span>廊下は</span><span>走らない。</span></h3>
  <p class="an">見たい出し物の戸を開けると、床の<ruby>敷居<rt>しきい</rt></ruby>に1列でならびます。時間がかさなる戸は、ぶつかって入りません。</p>
  <form novalidate>
    <fieldset class="kabe" data-box><legend class="sr-only">見たい出し物の戸を開ける</legend>
      <div class="ji" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map((h) => `<span style="--a:${h * 12 + 1}">${10 + h}時</span>`).join('')}</div>
      ${HEYA.map((r, j) => `<div class="heya" role="group" aria-labelledby="ID-r${j}"><p class="fuda" id="ID-r${j}"><b>${r}</b></p><div class="nami">${KAI.filter((x) => x.r === j).map((x) => `<label class="to" style="--a:${x.s / 5 + 1};--n:${(x.e - x.s) / 5}"><input type="checkbox" value="${x.i}"><span class="ita"><i>${hm(x.s)}</i><b>${x.oru}</b></span></label>`).join('')}</div></div>`).join('')}
    </fieldset>
    <div class="yuka" data-box>
      <p class="jibun"><span class="kutsu" data-pic="上ばき" aria-hidden="true">${KUTSU}</span><b>わたしの<br>回り方</b></p>
      <div class="shiki"><p class="kara"><output></output></p><output class="rail" aria-hidden="true"></output><p class="me" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map((h) => `<span style="left:${h * 20}%">${10 + h}</span>`).join('')}</p></div>
      <div class="butsu" hidden><p role="status"><output></output></p><output class="bt" aria-live="off"></output></div>
    </div>
    <div class="kime" data-box>
      <div class="mae"><p class="kei"><output></output></p><div class="okuru"><p class="err" hidden></p><button type="submit" class="go"><output></output></button></div></div>
      <div class="ato" hidden tabindex="-1"><p class="ti">全部、歩いて間に合います。</p><ol></ol><button type="button" class="back">戸を選びなおす</button></div>
    </div>
  </form>
  <footer><p>学校も出し物も、架空です。</p></footer>`;

function sai(S){
  const { $, $$, nar, data } = S, D = (data.on = data.on || [], data);
  const u = 's' + (++uid); ids(S.root, u); S.root.style.setProperty('--gizagiza', `url(#${u}-gi)`); if (nar) $('feDisplacementMap').setAttribute('scale', '3');
  const rail = $('.rail'), W = $('.shiki').clientWidth, px = (m) => m / 300 * W, cks = $$('.to input'), butsu = $('.butsu'), kara = $('.kara'), mae = $('.mae'), ato = $('.ato'), err = $('.err'), go = $('.go');
  const center = (x) => (x.s + x.e) / 2, over = (a, b) => a.s < b.e + ARUKU && b.s < a.e + ARUKU;   // 歩く5分も入れて、かさなるか
  /* 敷居の上の戸。1回ごとに1枚ずつ用意し、開けた物だけ出す */
  const T = KAI.map((x) => {
    const el = document.createElement('div'); el.className = 'fu'; el.hidden = true; el.style.width = px(x.e - x.s) + 'px'; el.style.left = px(x.s) + 'px';
    el.innerHTML = `<span class="ita"><i>${hm(x.s)}</i><b>${x.st}</b></span><span class="ashi" style="width:${px(ARUKU)}px"></span>`; rail.append(el);
    const o = { el, x:0, y:0, r:0, p:{} }, put = () => { el.style.transform = `translate(${o.x.toFixed(2)}px, ${o.y.toFixed(2)}px) rotate(${o.r.toFixed(2)}deg)`; };
    const mk = (k, hz, z) => S.spring({ x:0, hz, z }, (v, p) => { o.p[k] = p; o[k] = v; put(); });
    o.sx = mk('x', 3.2, .3); o.sy = mk('y', 3.6, .42); o.sr = mk('r', 3, .22); return o;
  });
  // 版画の題字：彫刻刀が残した、横むきの細い筋
  { const r = rng(11); let d = ''; for (let i = 0; i < 74; i++){ const x = r() * 420, y = r() * 160, l = 14 + r() * 46, t = .5 + r() * 1.3; d += `M${x.toFixed(1)} ${y.toFixed(1)}q${(l / 2).toFixed(1)} ${(-t).toFixed(1)} ${l.toFixed(1)} ${(r() * 3 - 1.5).toFixed(1)}q${(-l / 2).toFixed(1)} ${(t * 2).toFixed(1)} ${(-l).toFixed(1)} 0Z`; }
    S.root.style.setProperty('--hori', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='420' height='160'><path d='${d}' fill='#f5872a'/></svg>`)}")`); }
  const kage = document.createElement('div'); kage.className = 'kage'; kage.innerHTML = '<b></b>'; kage.hidden = true; rail.append(kage);
  const don = document.createElement('div'); don.className = 'don'; don.innerHTML = '<svg viewBox="0 0 60 26"><path d="M26 24L30 2L34 24ZM14 24L6 7L21 22ZM46 24L54 7L39 22Z"/></svg>'; don.hidden = true; rail.append(don);

  /* どの戸が、どこに立つか。先に開けた戸が、敷居の場所を取る */
  function plan(){
    const P = {}, ok = []; D.on.forEach((i) => {
      const a = KAI[i], hit = ok.filter((j) => over(a, KAI[j])); if (!hit.length){ ok.push(i); P[i] = { m:a.s, side:0 }; return; }
      const b = KAI[hit[0]], side = center(a) >= center(b) ? 1 : -1, m = side > 0 ? b.e + ARUKU : b.s - ARUKU - (a.e - a.s), fits = hit.length === 1 && m >= 0 && m + a.e - a.s <= 300 && !ok.some((j) => j !== hit[0] && m < KAI[j].e && KAI[j].s < m + a.e - a.s);
      P[i] = fits ? { m, side, hit:hit[0] } : { m:a.s, side:0, up:true, hit:hit[0] };
    }); return P;
  }
  let cancel = [];
  function stand(neu){   // neu = いま開けた戸
    const P = plan(); cancel.forEach((f) => f()); cancel = [];
    T.forEach((o, i) => {
      const p = P[i], x = KAI[i]; o.el.hidden = !p; if (!p) return; const to = px(p.m - x.s), tilt = p.hit == null ? 0 : p.side * 3 || 2, y = p.up ? -14 : 0; o.el.classList.toggle('out', p.hit != null);
      if (i !== neu){ o.sx.to(to); o.sy.to(y); o.sr.to(tilt); return; }
      o.sr.set(0);
      if (!p.side){ o.sx.set(to); o.sy.set(nar ? -50 : -90); o.sy.to(y); o.sr.to(tilt); return; }
      const far = p.side * min(nar ? 90 : 240, p.side > 0 ? W - px(p.m) : px(p.m) + 60); don.hidden = true;   // 横からすべってきて、先の戸に当たる
      cancel.push(S.tween(.34, (k) => { o.sx.set(to + far * (1 - k)); o.sy.set(0); if (k >= 1){ hitIt(o, T[p.hit], p.side, to, tilt); place(P); } }, MX.ease.inQuad));
    });
    if (neu == null || P[neu] == null || !P[neu].side) place(P);
  }
  function hitIt(a, b, side, to, tilt){ const k = nar ? .55 : 1; if (S.has('move') && !S.still){ a.p.x.v = side * 360 * k; b.p.x.v = -side * 300 * k; b.p.r.v = -side * 60; a.p.r.v = side * 160; } a.sx.to(to); a.sr.to(tilt); b.sx.to(b.p.x.to); b.sr.to(0); }
  // かさなった分のしるし（先の戸の上に、入るはずだった場所）と、当たったしるし
  function place(P){
    const i = D.on.find((q) => P[q].hit != null); kage.hidden = don.hidden = i == null; if (i == null) return; const a = KAI[i], b = KAI[P[i].hit], s = max(a.s, b.s), e = min(a.e, b.e), n = e - s;
    kage.style.left = px(n > 0 ? s : min(a.e, b.e)) + 'px'; kage.style.width = max(px(n > 0 ? n : ARUKU), 6) + 'px'; kage.firstChild.textContent = n > 0 ? n + '分' : ''; don.hidden = !P[i].side; don.style.left = px(P[i].side > 0 ? b.e + ARUKU / 2 : b.s - ARUKU / 2) + 'px';
  }

  const clash = () => { const P = plan(), i = D.on.find((q) => P[q].hit != null); if (i == null) return null; const a = KAI[i], b = KAI[P[i].hit], n = min(a.e, b.e) - max(a.s, b.s), rest = D.on.filter((q) => q !== i && q !== b.i);
    // かさならない、別の回をさがす（あとから開けた方を先に）
    const alt = [a, b].map((x) => { const other = [...rest, x === a ? b.i : a.i].map((q) => KAI[q]); return KAI.filter((y) => y.k === x.k && y.i !== x.i && !other.some((o) => over(o, y))).sort((p, q) => abs(p.s - x.s) - abs(q.s - x.s)).map((y) => [x, y])[0]; }).find(Boolean); return { a, b, n, alt }; };
  function paint(){
    const c = clash(), L = [...D.on].map((i) => KAI[i]).sort((a, b) => a.s - b.s), sum = L.reduce((n, x) => n + x.e - x.s, 0);
    cks.forEach((x, i) => { x.checked = D.on.includes(i); x.disabled = !!D.sent; });
    kara.firstChild.textContent = L.length ? '' : 'まだ、どの戸も開いていません。'; $('.kei output').textContent = L.length ? `${L.length}つで${dur(sum)}。あいている時間は${dur(300 - sum)}。` : '戸を1つ開けると、ここに合計が出ます。';
    go.firstChild.textContent = L.length ? `${L.length}つを、この順に回る` : 'この順に回る';
    butsu.hidden = !c; butsu.querySelector('output').innerHTML = c ? `<b>${c.n > 0 ? c.n + '分、かさなっています。' : '歩く5分が、ありません。'}</b>${c.b.st} ${hm(c.b.s)}〜${hm(c.b.e)}と、${c.a.st} ${hm(c.a.s)}〜${hm(c.a.e)}` : '';
    const bt = butsu.querySelector('.bt'); bt.replaceChildren(...(c ? [c.alt && [`${c.alt[0].st}を${hm(c.alt[1].s)}の回に替える`, () => { swap(c.alt[0].i, c.alt[1].i); }, 'main'], [`${c.a.st}をやめる`, () => drop(c.a.i)], [`${c.b.st}をやめる`, () => drop(c.b.i)]].filter(Boolean).map(([t, f, m]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (m) b.className = m; b.onclick = () => { f(); go.focus({ preventScroll:true }); }; return b; }) : []));
    if (L.length && !c) err.hidden = true;
    mae.hidden = !!D.sent; ato.hidden = !D.sent;
    ato.querySelector('ol').innerHTML = L.map((x, i) => `<li><b>${hm(x.s)}</b><span><strong>${x.t}</strong><small>${HEYA[x.r]}　${hm(x.e)}まで</small></span></li>${L[i + 1] ? `<li class="ai"><i>${L[i + 1].r === x.r ? '' : KUTSU}</i><small>${L[i + 1].r === x.r ? '同じ部屋で待つ' : '歩いて5分'}${L[i + 1].s - x.e - (L[i + 1].r === x.r ? 0 : 5) > 0 ? `。あき${dur(L[i + 1].s - x.e - (L[i + 1].r === x.r ? 0 : 5))}` : ''}</small></li>` : ''}`).join('');
    return c;
  }
  const say = (c, t) => S.say(t + '。' + (c ? butsu.querySelector('output').textContent : $('.kei output').textContent));
  function open(i){ D.on = D.on.filter((j) => KAI[j].k !== KAI[i].k); D.on.push(i); stand(i); say(paint(), `${KAI[i].t}、${hm(KAI[i].s)}の戸を開けました`); }   // 同じ出し物は、1つの回だけ
  function drop(i){ D.on = D.on.filter((j) => j !== i); stand(); say(paint(), `${KAI[i].t}をやめました`); }
  function swap(i, j){ D.on = D.on.filter((q) => q !== i); open(j); }
  S.on('.to input', 'change', (e) => { const i = +e.target.value; e.target.checked ? open(i) : drop(i); });
  const check = () => { const c = clash(), t = !D.on.length ? 'まだ、戸が1つも開いていません。見たい出し物の戸を、1つ開けてください。' : c ? 'かさなりが残っています。替えるか、やめる方を決めてください。' : ''; err.textContent = t; err.hidden = !t; return !t; };
  S.on('form', 'submit', (e) => { e.preventDefault(); if (S.has('done') && !check()){ (D.on.length ? butsu.querySelector('button') : cks[0]).focus({ preventScroll:!!D.on.length }); return; } D.sent = true; paint(); ato.focus({ preventScroll:true }); });
  S.on('.back', 'click', () => { D.sent = false; paint(); go.focus({ preventScroll:true }); });
  S.onStep(() => { err.hidden = true; });
  S.set = (L, neu) => { D.sent = false; err.hidden = true; D.on = L.filter((i) => i !== neu); stand(); if (neu != null) D.on.push(neu); stand(neu); paint(); };
  S.bump = () => S.set([0, 1, 7], 7);
  S.empty = () => { S.set([]); check(); };
  S.open = open;
  stand(); paint();
}
IT.sai = XS.item({ cls:'mx-x-event-sai', name:'文化祭の時間割：開けた戸が、床の敷居で1列にならぶ', en:'School Festival Route', tags:['時間割'], desc:'…', html:saiHTML, build:sai,
  steps:[['frame'], ['type'], ['color'], ['art'], ['move', { at:'.shiki', show:(S) => S.bump() }], ['done', {}]].map(([id, o]) => ({ id, now:'…', ask:'…', ...o })), fixes:[], recipe:[], prompt:'…', code:'' });

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'event', label:'催しと告知', icon:'※',
  intro:'いつ・どこで・何をするかを知らせて、申しこみまで進む<b>告知の画面</b>です（中身はすべて架空）。',
  sections:[{ title:'', items:pick('sai', 'radio', 'gassho', 'musubi') }] }));
})();

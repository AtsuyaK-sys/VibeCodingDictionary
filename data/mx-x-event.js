/* 実践例集 — 催しと告知。型は data/mx-x-core.js（XS.item）。見本は data/mx-x-shop.js */
(function(){
const { clamp, lerp, rng } = MX, { sin, cos, min, max, abs, PI, round, hypot } = Math, yen = (n) => n.toLocaleString('ja-JP') + '円';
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
    const P = {}, ok = []; if (!S.has('move')){ D.on.forEach((i) => { P[i] = { m:KAI[i].s, side:0 }; }); return P; }
    D.on.forEach((i) => {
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
  S.on('form', 'submit', (e) => { e.preventDefault(); if (!S.has('done')) return; if (!check()){ (D.on.length ? butsu.querySelector('button') : cks[0]).focus({ preventScroll:!!D.on.length }); return; } D.sent = true; paint(); ato.focus({ preventScroll:true }); });
  S.on('.back', 'click', () => { D.sent = false; paint(); go.focus({ preventScroll:true }); });
  S.onStep(() => { err.hidden = true; if (!S.has('done')) D.sent = false; stand(); paint(); });
  S.set = (L, neu) => { D.sent = false; err.hidden = true; D.on = L.filter((i) => i !== neu); stand(); if (neu != null) D.on.push(neu); stand(neu); paint(); };
  S.bump = () => S.set([0, 1, 7], 7);
  S.empty = () => { S.set([]); check(); };
  S.open = open;
  stand(); paint();
}
IT.sai = XS.item({ cls:'mx-x-event-sai', name:'文化祭の時間割：開けた戸が、床の敷居で1列にならぶ', en:'School Festival Route', tags:['時間割'], desc:'…', html:saiHTML, build:sai,
  steps:[['frame'], ['type'], ['color'], ['art'], ['move', { at:'.shiki', show:(S) => S.bump() }], ['done', {}]].map(([id, o]) => ({ id, now:'…', ask:'…', ...o })), fixes:[], recipe:[], prompt:'…', code:'' });

/* ---------- 手回しラジオ ---------- 製品をまん中に大きく。画面いっぱいの目盛りが、周波数を選ぶ所で、案内の目次にもなる */
const F0 = 76, F1 = 99;   // FM の周波数。2025年5月から、99MHz まで
const KYOKU = [   // 周波数, 名前, 流れてくる話, 波の長さ
  [78.5, 'まわす', '1分まわすと、30分鳴ります。電池もコンセントも、いりません。', 150],
  [84, 'きく', '直径57ミリの丸いスピーカーです。人の声が、いちばん前に出る音にしました。', 104],
  [89.5, 'もつ', '重さは380グラム。取っ手をたおすと、そのまま机の上の台になります。', 72],
  [95, 'とどく', '予約した時の周波数に、針を合わせてお届けします。箱から出して、まわすだけです。', 50],
];
const HAKO = [   // 色の名前, 本体, 前の板, 画面の地, 目盛りの針
  ['みずいろ', '#7ba3b0', '#f3ebdb', '#a9c4cc', '#bf3417'],
  ['ミルク', '#efe5d2', '#fbf6ea', '#e6dac3', '#bf3417'],
  ['れんが', '#b0543c', '#fff0da', '#d2a08d', '#1d2b31'],
];
// 線1本でかく数字（幅60・高さ100）。円と直線だけ
const JI = { 0:'M30 2A28 28 0 0 1 58 30V70A28 28 0 0 1 2 70V30A28 28 0 0 1 30 2Z', 1:'M14 18L34 2V98', 2:'M3 30A27 27 0 1 1 51 47L4 98H58', 3:'M6 2H54L28 38A30 30 0 1 1 2 80', 4:'M44 98V2L2 70H60', 5:'M53 2H13L8 42A30 30 0 1 1 3 84', 6:'M43 2L6 55M30 40A29 29 0 1 1 29.900 40Z', 7:'M3 2H57L22 98', 8:'M30 2A21.500 21.500 0 1 1 29.900 2ZM30 45A26.500 26.500 0 1 1 29.900 45Z', 9:'M17 98L54 45M30 60A29 29 0 1 1 30.100 60Z', '.':'M4 97.900V98', ',':'M8 94L2 110' };
const suuji = (t) => { let x = 0; const d = [...String(t)].map((c) => { const w = c === '.' || c === ',' ? 10 : 60, s = `<path transform="translate(${x} 0)" d="${JI[c]}"/>`; x += w + 17; return s; }).join(''); return `<svg class="su" viewBox="-3 -3 ${x - 11} 116" aria-hidden="true">${d}</svg>`; };

const radioHTML = `
  <header data-box><p class="na">手回しラジオ<b>ひとまき</b></p><p class="hi">2027年9月1日（水）発売</p></header>
  <form novalidate>
  <div class="butai">
    <h3><span>まわした分だけ、</span><span>鳴る。</span></h3>
    <svg class="nami" aria-hidden="true"><path/></svg>
    <div class="e"><div class="rippo"></div><i data-pic="ななめ前から見たラジオ"></i></div>
    <fieldset class="iro" data-box><legend>色をえらぶ</legend>${HAKO.map(([n, c], i) => `<label><input type="radio" name="ID-c" value="${i}"><i style="--c:${c}"></i><span>${n}</span></label>`).join('')}</fieldset>
    <div class="te"><button type="button" class="mawasu">ハンドルをまわす</button><button type="button" class="oto" aria-pressed="false"><output>音を出す</output></button><p class="nokori"><output></output></p></div>
  </div>
    <div class="obi" data-box>
      <label for="ID-f" class="sr-only">周波数を合わせる</label>
      <div class="me"><svg aria-hidden="true"></svg><input type="range" id="ID-f" min="${F0}" max="${F1}" step="0.1"><i class="hari" aria-hidden="true"></i></div>
      <div class="kyoku" role="group" aria-label="放送を選ぶ">${KYOKU.map(([f, n], i) => `<button type="button" value="${i}" style="--x:${((f - F0) / (F1 - F0) * 100).toFixed(3)}%"><small>${f.toFixed(1)}</small>${n}</button>`).join('')}</div>
    </div>
    <div class="shita">
      <div class="hanashi"><p class="f"><output><b></b></output><small>MHz</small></p><p class="t"><output></output></p></div>
      <div class="yoyaku" data-box>
        <div class="mae"><p class="nedan"><output><b>14,300円</b></output><small>（税込）</small></p>
          <p class="nam"><label for="ID-n">お名前</label><input type="text" id="ID-n" autocomplete="name" aria-describedby="ID-e"></p>
          <p class="err" id="ID-e" hidden>お名前が、まだです。箱にはる送り状に書きます。</p>
          <button type="submit" class="go"><output></output></button></div>
        <div class="ato" hidden tabindex="-1"><p class="uke">予約を受け付けました。</p><p class="uti"></p><button type="button" class="back">内容を変える</button></div>
      </div>
    </div>
  </form>
  <footer><p>商品も放送も、架空です。実際の放送局ではありません。</p></footer>`;

function radio(S){
  const { $, $$, w, nar, data } = S, D = Object.assign(data, { f:data.f || 84, c:data.c || 0, name:data.name || '' }), u = 'r' + (++uid); ids(S.root, u);
  const st = { ang:0, wait:0, ju:0, hari:0, t:0, body:null }, inp = $('.me input'), pct = (f) => (f - F0) / (F1 - F0), er = $('.err'), nm = $('.nam input'), path = $('.nami path'), H = $('.e').clientHeight;
  const near = () => KYOKU.map((k, i) => [abs(k[0] - D.f), i]).sort((a, b) => a[0] - b[0])[0], clear = () => Math.exp(-((near()[0] / .28) ** 2));   // 1 = 放送がはっきり聞こえる、0 = 雑音だけ
  /* 目盛り */
  { const W = $('.me').clientWidth, sv = $('.me svg'); sv.setAttribute('viewBox', `0 0 ${W} 60`); let d = '', b = '', t = ''; for (let i = 0; i <= (F1 - F0) * 2; i++){ const x = (i / 2 / (F1 - F0) * W), big = i % 8 === 0; if (big) { b += `M${x.toFixed(1)} 0V34`; t += `<text x="${x < 9 ? 0 : x.toFixed(1)}" y="54"${x < 9 ? ' style="text-anchor:start"' : ''}>${F0 + i / 2}</text>`; } else d += `M${x.toFixed(1)} 0V${i % 2 ? 11 : 20}`; } sv.innerHTML = `<path d="${d}"/><path d="${b}"/>${t}`; }
  /* 本体（立体）。色・針・ハンドルの向きは st から読むだけ */
  const off = MX.view3($('.rippo'), (G) => {
    const { T } = G, M = (c, a = .5, m = 0, x) => G.mat(c, a, m, x), BW = 3.7, BH = 2.15, BD = .95, Z = BD / 2;
    const body = st.body = new T.MeshStandardMaterial({ color:HAKO[D.c][1], roughness:.62 }), plate = st.plate = new T.MeshStandardMaterial({ color:HAKO[D.c][2], roughness:.55 }), ko = G.group();
    G.add(new G.G.RBox(BW, BH, BD, 8, .24), body, ko);
    const rr = (a, b, r) => { const s = new T.Shape(), x = a / 2, y = b / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, PI / 2, PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, PI, PI * 1.5); return s; };
    // 前の板：丸い穴を、円の形にあけた1枚の板。奥に、暗いスピーカー
    const s = rr(3.28, 1.73, .1), R = .7, SX = -.78, g = nar ? .125 : .105; for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++){ const x = i * g, y = j * g; if (Math.hypot(x, y) < R){ const h = new T.Path(); h.absarc(SX + x, y, g * .3, 0, PI * 2, true); s.holes.push(h); } }
    const win = new T.Path(), wx = .87, wy = .4, ww = 1.24, wh = .56; win.moveTo(wx - ww / 2, wy - wh / 2); win.lineTo(wx - ww / 2, wy + wh / 2); win.lineTo(wx + ww / 2, wy + wh / 2); win.lineTo(wx + ww / 2, wy - wh / 2); win.closePath(); s.holes.push(win);
    const dark = G.add(new T.ShapeGeometry(rr(3.31, 1.76, .115)), M('#26343a', .9), ko); dark.position.z = Z + .002; dark.castShadow = false;
    const pl = G.add(new T.ExtrudeGeometry(s, { depth:.05, bevelEnabled:false, curveSegments:10 }), plate, ko); pl.position.z = Z + .012;
    // 目盛りの窓と針
    const cv = document.createElement('canvas'); cv.width = 992; cv.height = 448; { const c = cv.getContext('2d'); c.fillStyle = '#fbf7ec'; c.fillRect(0, 0, 992, 448); c.strokeStyle = '#1d2b31'; c.fillStyle = '#1d2b31'; c.lineWidth = 8; c.font = '500 84px "Yu Gothic","Hiragino Sans",sans-serif'; c.textAlign = 'center'; for (let i = 0; i <= F1 - F0; i++){ const x = 70 + i / (F1 - F0) * 852, b = i % 4 === 0; c.beginPath(); c.moveTo(x, 70); c.lineTo(x, b ? 205 : 140); c.stroke(); if (b) c.fillText(F0 + i, x, 300); } c.font = '500 50px "Yu Gothic","Hiragino Sans",sans-serif'; c.fillText('MHz', 860, 400); }
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const face = G.add(new T.PlaneGeometry(ww, wh), new T.MeshBasicMaterial({ map:tx, toneMapped:false }), ko); face.position.set(wx, wy, Z + .014); face.castShadow = false;
    const hari = G.add(new T.BoxGeometry(.018, wh - .06, .012), M('#bf3417', .5), ko); hari.position.set(wx, wy, Z + .04);
    const gl = G.add(new T.PlaneGeometry(ww, wh), new T.MeshPhysicalMaterial({ color:'#ffffff', transparent:true, opacity:.05, roughness:.06 }), ko); gl.position.set(wx, wy, Z + .064); gl.castShadow = false;
    // つまみ：針といっしょに回る
    const knob = G.group(ko); knob.position.set(wx + .27, -.42, Z + .06); { const a = G.cyl(.3, .2, body, 64, knob); a.rotation.x = PI / 2; a.position.z = .1; const b = G.add(new T.TorusGeometry(.3, .018, 12, 64), M('#26343a', .5), knob); b.position.z = 0; const c = G.box3(.03, .17, .02, M('#fbf7ec', .5), 0, knob); c.position.set(0, .18, .2); }
    for (const [i, c] of [[0, '#bf3417'], [1, '#26343a']]){ const a = G.cyl(.045, .04, M(c, .4), 32, ko); a.rotation.x = PI / 2; a.position.set(wx - .42 + i * .2, -.42, Z + .07); }
    // 取っ手（1本の管）と、アンテナ
    const P = (x, y) => new T.Vector3(x, y, 0), metal = M('#c9ced0', .28, .9), hc = new T.CurvePath(), hy = BH / 2, q = .34; hc.add(new T.LineCurve3(P(-1.45, hy - .1), P(-1.45, hy + .3))); hc.add(new T.QuadraticBezierCurve3(P(-1.45, hy + .3), P(-1.45, hy + .3 + q), P(-1.45 + q, hy + .3 + q))); hc.add(new T.LineCurve3(P(-1.45 + q, hy + .3 + q), P(1.45 - q, hy + .3 + q))); hc.add(new T.QuadraticBezierCurve3(P(1.45 - q, hy + .3 + q), P(1.45, hy + .3 + q), P(1.45, hy + .3))); hc.add(new T.LineCurve3(P(1.45, hy + .3), P(1.45, hy - .1)));
    G.add(new T.TubeGeometry(hc, 160, .045, 16), metal, ko); { const a = G.cyl(.085, 1.5, plate, 32, ko); a.rotation.z = PI / 2; a.position.y = hy + .3 + q; }
    const an = G.group(ko); an.position.set(1.5, hy - .05, -.32); an.rotation.z = nar ? -.3 : -.5; [[.034, 1, .5], [.024, .9, 1.4], [.015, .8, 2.2]].forEach(([r, l, y]) => { const a = G.cyl(r, l, metal, 16, an); a.position.y = y * (nar ? .7 : 1); a.scale.y = nar ? .7 : 1; }); G.add(new T.SphereGeometry(.045, 20, 16), metal, an).position.y = nar ? 1.83 : 2.62;
    // ハンドル：右の横腹で回る
    const cr = G.group(ko); cr.position.set(BW / 2, .1, 0); { const a = G.cyl(.2, .1, M('#26343a', .5), 48, cr); a.rotation.z = PI / 2; a.position.x = .03; const b = G.cyl(.11, .2, metal, 32, cr); b.rotation.z = PI / 2; b.position.x = .12; const c = G.box3(.07, .86, .17, metal, .03, cr); c.position.set(.2, .36, 0); const d = G.cyl(.115, .46, plate, 40, cr); d.rotation.z = PI / 2; d.position.set(.46, .72, 0); const e = G.cyl(.05, .56, metal, 24, cr); e.rotation.z = PI / 2; e.position.set(.44, .72, 0); }
    ko.rotation.y = -.36; ko.position.y = BH / 2; const c0 = new T.Color(), c1 = new T.Color(); st.g = G;
    G.frame = (dt) => { cr.rotation.x = st.ang; hari.position.x = wx - ww / 2 + ww * (70 + st.hari * 852) / 992; knob.rotation.z = -st.hari * 4.6 + 2.3; const k = S.has('move') && !S.still ? 1 - Math.exp(-dt * 9) : 1; body.color.lerp(c0.set(HAKO[D.c][1]), k); plate.color.lerp(c1.set(HAKO[D.c][2]), k); };
  }, { cam:nar ? [0, 2.5, 13.4] : [0, 2.7, 11.4], target:nar ? [.1, 1.4, 0] : [.2, 1.52, 0], fov:nar ? 21 : 22, fit:nar ? 1.02 : 1.35, env:.62, sun:2.3, sunAt:[3.2, 8, 6], shadow:4, floor:.2, orbit:false, label:'手回しラジオ。前に丸い穴のスピーカーと目盛りの窓、右の横にハンドルが付いている' });
  S.offs.push(off);
  const redraw = () => { if (S.still) for (const m of MX._live) if (m.adv && m.box !== S.root && S.root.contains(m.box)) m.adv(1 / 60); };   // 動きを減らす設定では、変わった時に1回だけ描く

  /* 音の波：ラジオから左右へ、画面のはしまで出ていく。放送が合えばきれいな波、合わないと雑音のぎざぎざ */
  const cy = () => H * (nar ? .6 : .54); const ny = () => $('.nami').style.setProperty('--ny', $('.e').offsetTop + 'px');
  function wave(){ const A = min(1, st.ju * 1.6) * (nar ? 20 : 34), q = clear(), L = KYOKU[near()[1]][3] * (nar ? .6 : 1), y0 = cy(), step = nar ? 2 : 3; let d = ''; for (let x = 0; x <= w; x += step){ const r = abs(x - w / 2), ph = r - st.t * 190, clean = sin(ph / L * PI * 2) * (.72 + .28 * sin(ph / L * PI * .5)), noise = MX.noise(ph * .19, 3) * 1.1 + MX.noise(ph * .47, 9) * .5; d += (x ? 'L' : 'M') + x + ' ' + (y0 + A * (clean * q + noise * (1 - q) * .75)).toFixed(1); } path.setAttribute('d', d); }
  const sh = S.spring({ x:0, hz:1.7, z:.42 }, (v) => { st.hari = v; });
  const aim = () => sh.to(st.ju > .02 ? pct(D.f) : 0);
  let said = -1; const nokori = () => { const n = Math.ceil(st.ju * 30); if (n !== said){ said = n; $('.nokori output').textContent = n ? `あと${n}分、鳴ります` : 'まわすと、鳴ります'; } };
  S.loop((dt) => { let ch = false; if (st.wait > 0){ const v = min(11, 2 + st.wait * 5), a = min(st.wait, v * dt); st.ang -= a; st.wait -= a; st.ju = min(1, st.ju + a / (PI * 2) * .17); ch = true; aim(); } else if (st.ju > 0){ st.ju = max(0, st.ju - dt / 24); ch = true; if (!st.ju) aim(); }
    if (ch){ if (S.has('move')) st.t += dt; wave(); nokori(); tune(); } });
  // 1回押すと2周。押すほど、たまる
  S.turn = (n = 2) => { if (S.has('move') && !S.still) st.wait = min(PI * 2 * 7, st.wait + PI * 2 * n); else { st.ju = min(1, st.ju + n * .17); aim(); wave(); nokori(); tune(); redraw(); } };

  /* 音：押した時だけ。最初は小さく */
  let ac = null, out = null, nz = null, clk = 0; const NOTE = [[0, 4, 7, 12, 7, 4], [0, 7, 9, 12, 9, 7], [0, 2, 4, 7, 4, 2], [12, 9, 7, 4, 7, 9]];
  const tune = () => { if (!ac) return; const t = ac.currentTime, on = D.oto ? min(1, st.ju * 4) : 0; out.gain.setTargetAtTime(on * .16, t, .05); nz.gain.setTargetAtTime((1 - clear()) * .22, t, .04); };
  function beat(){ if (!ac || !D.oto || st.ju <= 0) return; const i = near()[1], q = clear(), t = ac.currentTime + .02, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = 262 * 2 ** (NOTE[i][clk++ % 6] / 12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.55 * q, t + .02); g.gain.exponentialRampToValueAtTime(.0008, t + .5); o.connect(g).connect(out); o.start(t); o.stop(t + .55); }
  const sound = (on) => { D.oto = on; $('.oto').setAttribute('aria-pressed', String(on)); $('.oto output').textContent = on ? '音を止める' : '音を出す'; if (on && !ac){ ac = new AudioContext(); out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination); const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1800; nz = ac.createGain(); nz.gain.value = 0; s.connect(f).connect(nz).connect(out); s.start(); const iv = setInterval(beat, 290); S.offs.push(() => { clearInterval(iv); ac.close(); ac = null; }); } if (on && ac.state === 'suspended') ac.resume(); tune(); };
  S.on('.oto', 'click', () => { sound(!D.oto); if (D.oto && st.ju < .1) S.turn(); });

  /* 画面の書きかえ */
  function paint(){
    ny(); const [d, i] = near(), k = KYOKU[i], on = d < .25, fs = D.f.toFixed(1); inp.value = D.f; inp.setAttribute('aria-valuetext', `${fs}メガヘルツ。${on ? k[1] + 'の放送' : '雑音'}`);
    S.root.style.setProperty('--f', pct(D.f) * 100 + '%'); $('.f output').innerHTML = `<b>${fs}</b>${suuji(fs)}`; $('.t output').textContent = on ? k[2] : `ザー……。いちばん近い放送は、${k[0] > D.f ? '右' : '左'}の${k[0].toFixed(1)}です。`;
    $$('.kyoku button').forEach((b, j) => b.setAttribute('aria-pressed', String(on && j === i))); $$('.iro input').forEach((x) => { x.checked = +x.value === D.c; x.disabled = !!D.sent; }); S.root.style.setProperty('--ji', HAKO[D.c][3]); S.root.style.setProperty('--hon', HAKO[D.c][1]); S.root.style.setProperty('--shu', HAKO[D.c][4]);
    $('.go output').textContent = `${HAKO[D.c][0]}・${fs}で予約する`; $('.mae').hidden = !!D.sent; $('.ato').hidden = !D.sent; $('.uti').textContent = `${D.name.trim()}様。${HAKO[D.c][0]}の「ひとまき」を、${fs}MHzに合わせて、9月1日（水）にお届けします。`; $('.nedan output').innerHTML = `<b>14,300円</b>${suuji('14,300')}<i>円</i>`;
    aim(); wave(); tune(); redraw();
  }
  let sayT = 0; const go = (f, talk) => { D.f = round(f * 10) / 10; paint(); if (talk){ clearTimeout(sayT); sayT = setTimeout(() => S.say($('.t output').textContent), 500); } }; S.go = go;
  S.on(inp, 'input', () => go(+inp.value, true)); S.on('.kyoku button', 'click', (e) => { if (st.ju < .05) S.turn(); go(KYOKU[+e.currentTarget.value][0], true); }); S.on('.mawasu', 'click', () => { S.turn(); S.say('まわしました。' + $('.t output').textContent); });
  S.on('.iro input', 'change', (e) => { D.c = +e.target.value; paint(); }); S.color = (c) => { D.c = c; paint(); };
  nm.value = D.name; const err = (on) => { er.hidden = !on; nm.setAttribute('aria-invalid', String(on)); }; S.on(nm, 'input', () => { D.name = nm.value; if (nm.value.trim()) err(false); });
  S.on('form', 'submit', (e) => { e.preventDefault(); if (!S.has('done')) return; if (!D.name.trim()){ err(true); nm.focus(); return; } D.sent = true; paint(); $('.ato').focus({ preventScroll:true }); });
  S.on('.back', 'click', () => { D.sent = false; paint(); nm.focus({ preventScroll:true }); });
  S.check = () => { D.sent = false; D.name = nm.value = ''; paint(); err(true); };
  S.onStep(() => { err(false); if (!S.has('done')) D.sent = false; paint(); }); nokori(); paint();
}
IT.radio = XS.item({ cls:'mx-x-event-radio', name:'手回しラジオの新発売：ハンドルをまわすと、針が起きて、音の波が画面のはしまで出ていく', en:'Hand-Crank Radio Launch', tags:['新商品'], desc:'…', html:radioHTML, build:radio,
  steps:[['frame'], ['type'], ['color'], ['art'], ['move', { at:'.te', show:(S) => S.turn(4) }], ['done', {}]].map(([id, o]) => ({ id, now:'…', ask:'…', ...o })), fixes:[], recipe:[], prompt:'…', code:'' });

/* ---------- 合唱団の募集 ---------- たての位置＝声の高さ。4つの声が、高さの順に横へ通る。自分の声が合うと、2本の波が1本になる */
const KOE = [   // 名前, 人数, いちばん低い音, いちばん高い音（どちらも半音で数えた番号。まん中のド＝60）
  ['ソプラノ', 9, 60, 84], ['アルト', 6, 53, 77], ['テノール', 4, 48, 72], ['バス', 5, 40, 64],
];
const SHIRO = Array.from({ length:45 }, (_, i) => 40 + i).filter((m) => [0, 2, 4, 5, 7, 9, 11].includes(m % 12)), ONMEI = { 0:'ド', 2:'レ', 4:'ミ', 5:'ファ', 7:'ソ', 9:'ラ', 11:'シ' };
const hz = (m) => 440 * 2 ** ((m - 69) / 12), oto = (m) => `${ONMEI[m % 12]}（${round(hz(m))}Hz）`;
const KENGAKU = [['4月10日', 0], ['4月17日', 0], ['4月24日', 1], ['5月8日', 0]];   // 4つとも、2027年の土曜日。1 = 満員

const gasshoHTML = `
  <header data-box><p>夕凪町合唱団　<b>見学の募集</b></p></header>
  <h3><span>となりの声と、</span><span>ひとつになる。</span></h3>
  <p class="an">楽譜が読めなくても、だいじょうぶです。らくに出る声の高さから、あなたの席をさがします。</p>
  <form novalidate>
    <div class="ba">
      <svg class="nami" aria-hidden="true"></svg>
      <fieldset class="seki"><legend class="sr-only">歌う席</legend>${KOE.map(([n, k], i) => `<label><input type="radio" name="ID-s" value="${i}"><span><b>${n}</b><small>いま${k}人</small></span></label>`).join('')}</fieldset>
      <p class="fuchi u" aria-hidden="true"><output></output></p><p class="fuchi l" aria-hidden="true"><output></output></p>
    </div>
    <div class="shiraberu" data-box>
      <p class="tsu"><label for="ID-h">らくに出る、高い声</label><output class="oh"></output><input type="range" id="ID-h" class="h" min="0" max="${SHIRO.length - 1}"></p>
      <p class="tsu"><label for="ID-l">らくに出る、低い声</label><output class="ol"></output><input type="range" id="ID-l" class="l" min="0" max="${SHIRO.length - 1}"></p>
      <button type="button" class="oto" aria-pressed="false"><output>音を出して、くらべる</output></button>
      <p class="kotae"><output></output></p>
    </div>
    <div class="moushikomi">
      <fieldset class="hi" data-box><legend>見学の日（どれも土曜、18時30分から）</legend><div>${KENGAKU.map(([d, m], i) => `<label${m ? ' class="off"' : ''}><input type="radio" name="ID-d" value="${i}"${m ? ' disabled' : ''}><span><b>${d.replace(/(\d+)月(\d+)日/, '<i>$1</i><u>月</u><i>$2</i><u>日</u>')}</b><small>${m ? '満員です' : '見学できます'}</small></span></label>`).join('')}</div></fieldset>
      <div class="na" data-box><div class="mae"><p class="nam"><label for="ID-n">お名前</label><input type="text" id="ID-n" autocomplete="name" aria-describedby="ID-e"></p>
        <p class="err" id="ID-e" hidden>お名前が、まだです。当日、入口でお呼びします。</p>
        <button type="submit" class="go"><output></output></button></div>
        <div class="ato" hidden tabindex="-1"><p class="ok"></p><p class="uti"></p><button type="button" class="back">内容を変える</button></div></div>
    </div>
  </form>
  <footer><p>練習は毎週土曜、夕凪町公民館の2階。町も合唱団も、架空です。</p></footer>`;

function gassho(S){
  const { $, $$, w, nar, data } = S, D = Object.assign(data, { l:data.l ?? 10, h:data.h ?? 21, d:data.d ?? 1, name:data.name || '' }), u = 'g' + (++uid); ids(S.root, u);
  const P = nar ? 8.8 : 12, H = 44 * P + (nar ? 16 : 24), T0 = nar ? 8 : 12, Y = (m) => T0 + (84 - m) * P, X0 = nar ? 86 : 214, sv = $('.nami'), nm = $('.nam input'), er = $('.err'), go = $('.go');
  $('.ba').style.height = H + 'px'; sv.setAttribute('viewBox', `0 0 ${w} ${H}`);
  sv.innerHTML = `<rect class="obi" x="0" width="${w}"/>${KOE.map((_, i) => `<path class="sen s${i}"/>`).join('')}<path class="jibun"/>`;
  const obi = sv.querySelector('.obi'), SEN = KOE.map((_, i) => sv.querySelector('.s' + i)), jib = sv.querySelector('.jibun'), mid = KOE.map((k) => (k[2] + k[3]) / 2), A = nar ? 8 : 13, lam = (m) => (nar ? 17500 : 32400) / hz(m);
  $$('.seki label').forEach((l, i) => { l.style.top = Y(mid[i]) + 'px'; });
  // 波1本。f = 何倍の細かさか、g = 自分の声の大きさ、ph = 進んだ距離
  function line(i, g, f, ph){ const L = lam(mid[i]), y0 = Y(mid[i]); let d = ''; for (let x = X0; x <= w + 2; x += nar ? 2 : 3){ const a = (x - ph) / L * PI * 2, v = S.has('art') ? sin(a) + g * sin(a * f) : 0; d += (d ? 'L' : 'M') + x + ' ' + (y0 - v * A).toFixed(1); } return d; }
  const cur = () => D.s ?? sug().i;
  function still2(){ const c = cur(); SEN.forEach((p, i) => { p.setAttribute('d', line(i, i === c ? 1 : 0, 1, 0)); p.classList.toggle('on', i === c); }); jib.setAttribute('d', ''); }
  /* 合わせる：自分の声は、少し高い所から始まる。2つの差が小さくなるほど、ふくらみの間が広がり、0になると1本の波になる */
  let stop = null;
  function match(){
    if (stop) stop(); still2(); const i = cur(), L = lam(mid[i]), y0 = Y(mid[i]);
    if (!S.has('move') || S.still){ tone(i, 0); return; } tone(i, 1);
    stop = S.tween(3.2, (t) => { const near = MX.ease.outCubic(clamp(t / .16)), f = 1 + .19 * (1 - MX.ease.inOutSine(clamp((t - .1) / .72))), ph = t * 210 * (1 - t * .5); if (t >= 1){ still2(); return; }
      SEN[i].setAttribute('d', line(i, near, f, ph)); let d = ''; for (let x = X0; x <= w + 2; x += nar ? 2 : 3) d += (d ? 'L' : 'M') + x + ' ' + (y0 + (1 - near) * P * 5 - sin((x - ph) / L * PI * 2 * f) * A).toFixed(1); jib.setAttribute('d', d); jib.style.opacity = clamp((1 - t) * 4); }, (k) => k);
  }
  /* どの席が合うか：その席の高さのうち、らくに出る所の割合 */
  function sug(){ const l = SHIRO[D.l], h = SHIRO[D.h], R = KOE.map((k, i) => ({ i, p:max(0, min(h, k[3]) - max(l, k[2])) / (k[3] - k[2]), c:abs((l + h) / 2 - mid[i]) })); return { R, i:[...R].sort((a, b) => b.p - a.p || a.c - b.c)[0].i }; }

  /* 音：押した時だけ。小さく始める */
  let ac = null, out = null, on = false; const kill = [];
  function ping(f0, f1, sec, gap = 0){ const t = ac.currentTime + .03, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f0, t); if (gap) o.frequency.linearRampToValueAtTime(f1, t + gap); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5, t + .06); g.gain.setValueAtTime(.5, t + sec - .3); g.gain.linearRampToValueAtTime(0, t + sec); o.connect(g).connect(out); o.start(t); o.stop(t + sec + .05); kill.push(o); }
  const hush = () => { kill.splice(0).forEach((o) => { try{ o.stop(); }catch(e){} }); };
  function tone(i, beat){ if (!on) return; hush(); const f = hz(mid[i]); ping(f, f, 3.6); ping(f + (beat ? 7 : 0), f, 3.6, 2.6); }   // 差が1秒に7回から0へ。うなりが、だんだんゆっくりになって消える
  function sound(v){ on = v; $('.oto').setAttribute('aria-pressed', String(v)); $('.oto output').textContent = v ? '音を止める' : '音を出して、くらべる'; if (v && !ac){ ac = new AudioContext(); out = ac.createGain(); out.gain.value = .14; out.connect(ac.destination); S.offs.push(() => { ac.close(); ac = null; on = false; }); } if (v){ if (ac.state === 'suspended') ac.resume(); ping(hz(SHIRO[D.l]), 0, 1); setTimeout(() => { if (on && ac) ping(hz(SHIRO[D.h]), 0, 1); }, 1050); } else hush(); }
  S.on('.oto', 'click', () => sound(!on));

  let last = -1;
  function paint(){
    const l = SHIRO[D.l], h = SHIRO[D.h], g = sug(), c = cur(), p = round(g.R[c].p * 100), a = Y(h) - P / 2, b = Y(l) + P / 2;
    obi.setAttribute('y', a); obi.setAttribute('height', b - a); $('.fuchi.u').style.top = a + 'px'; $('.fuchi.l').style.top = b + 'px'; $('.fuchi.u output').textContent = '高い方 ' + ONMEI[h % 12]; $('.fuchi.l output').textContent = '低い方 ' + ONMEI[l % 12];
    [['h', h], ['l', l]].forEach(([k, m]) => { $('.o' + k).textContent = oto(m); const x = $('input.' + k); x.value = D[k]; x.setAttribute('aria-valuetext', `${ONMEI[m % 12]}、${round(hz(m))}ヘルツ`); });
    $('.kotae output').innerHTML = `<b>${c === g.i ? `あなたの席は、${KOE[c][0]}です。` : `${KOE[c][0]}で歌います。`}</b><small>${KOE[c][0]}の高さの${p}%が、らくに出ます。${c === g.i ? '' : `いちばん合うのは、${KOE[g.i][0]}です。`}</small>`;
    $$('.seki input').forEach((x) => { x.checked = +x.value === c; x.disabled = !!D.sent; }); $$('.hi input').forEach((x) => { x.checked = +x.value === D.d; x.disabled = !!D.sent || !!KENGAKU[+x.value][1]; }); $$('.tsu input').forEach((x) => { x.disabled = !!D.sent; });
    go.firstChild.textContent = `${KENGAKU[D.d][0]}に、${KOE[c][0]}で見学する`; $('.mae').hidden = !!D.sent; $('.ato').hidden = !D.sent; $('.ok').textContent = `${KENGAKU[D.d][0]}、${KOE[c][0]}の席でお待ちしています。`; $('.uti').textContent = `${D.name.trim()}様。18時20分に、公民館の入口へどうぞ。持ち物は、飲み水だけです。`;
    if (c !== last){ last = c; match(); }
  }
  const slide = (k, v) => { D[k] = v; D.s = null; if (k === 'l') D.h = min(SHIRO.length - 1, max(D.h, v + 6)), D.l = min(D.l, D.h - 6); else D.l = max(0, min(D.l, v - 6)), D.h = max(D.h, D.l + 6); paint(); };
  ['h', 'l'].forEach((k) => { S.on('input.' + k, 'input', (e) => { slide(k, +e.target.value); if (on){ hush(); ping(hz(SHIRO[D[k]]), 0, .9); } }); S.on('input.' + k, 'change', () => S.say($('.kotae').textContent)); });
  S.on('.seki input', 'change', (e) => { D.s = +e.target.value; paint(); S.say($('.kotae').textContent); });
  S.on('.hi input', 'change', (e) => { D.d = +e.target.value; paint(); });
  nm.value = D.name; const err = (v) => { er.hidden = !v; nm.setAttribute('aria-invalid', String(v)); }; S.on(nm, 'input', () => { D.name = nm.value; if (nm.value.trim()) err(false); });
  S.on('form', 'submit', (e) => { e.preventDefault(); if (!S.has('done')) return; if (!D.name.trim()){ err(true); nm.focus(); return; } D.sent = true; paint(); $('.ato').focus({ preventScroll:true }); });
  S.on('.back', 'click', () => { D.sent = false; paint(); nm.focus({ preventScroll:true }); });
  S.check = () => { D.sent = false; D.name = nm.value = ''; paint(); err(true); }; S.match = match; S.voice = (l, h) => { D.l = l; D.h = h; D.s = null; last = -1; paint(); };
  S.onStep(() => { err(false); if (!S.has('done')) D.sent = false; paint(); if (stop) stop(); still2(); }); paint();
}
IT.gassho = XS.item({ cls:'mx-x-event-gassho', name:'合唱団の見学の募集：声の高さがそのまま席になり、2つの波が1つになる', en:'Choir Open Rehearsal', tags:['募集'], desc:'…', html:gasshoHTML, build:gassho,
  steps:[['frame'], ['type'], ['color'], ['art', { label:'波' }], ['move', { at:'.sen.on', show:(S) => S.match() }], ['done', {}]].map(([id, o]) => ({ id, now:'…', ask:'…', ...o })), fixes:[], recipe:[], prompt:'…', code:'' });

/* ---------- 結び目の展覧会 ---------- 1本のひもが、3つの結び目を通って、入場券の穴へ入る。順路も、時刻も、人数も、同じひも */
/* 結び目の形：通る点を順に書き、なめらかにつなぐ。止め結びと8の字結びは、交わるたびに、上・下・上・下とかわる */
const NUSHI = {   // 結び目1つの、通る点（単位は、ひもの太さの約2.3倍）
  tome:[[-2.9, 0], [-1.8, .02], [-.8, .02], [.25, -.04], [1.2, -.32], [1.6, -1.1], [1.15, -1.8], [.2, -2.05], [-.75, -1.75], [-1.12, -1], [-.95, -.1], [-.6, .72], [0, .82], [.32, .1], [.75, -.62], [1.62, -.74], [2.05, -.42], [2.5, -.06], [2.9, 0]],
  hachi:[[-3.1, 0], [-2.2, 0], [-1.1, .1], [0, .52], [1.2, 1], [2, .72], [2.28, 0], [1.98, -.72], [1.2, -1], [.5, -.5], [0, 0], [-.5, .5], [-1.2, 1], [-1.98, .72], [-2.28, 0], [-2, -.72], [-1.2, -1], [0, -.52], [1.1, -.1], [2.2, 0], [3.1, 0]],
  hon:[[-3.2, -.28], [-2.2, -.32], [-1.2, -.34], [0, -.56], [1, -.8], [1.72, -.62], [2, 0], [1.72, .62], [1, .8], [0, .56], [-1.2, .34], [-2.2, .36], [-2.9, .62]],   // 左から来るひも。右から来るひもは、左右を返した形
};
function sen(P, step = 4){   // 点をなめらかにつなぎ、同じ間かくの点にして返す
  const R = []; for (let i = 0; i < P.length - 1; i++){ const a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(P.length - 1, i + 2)], L = (p, q) => hypot(p[0] - q[0], p[1] - q[1]), ab = L(a, b), bc = L(b, c), cd = L(c, d), m = [0, 1].map((q) => (c[q] - a[q]) / (ab + bc) * bc), n = [0, 1].map((q) => (d[q] - b[q]) / (bc + cd) * bc); for (let k = 0; k < 24; k++){ const t = k / 24, t2 = t * t, t3 = t2 * t; R.push([0, 1].map((q) => (2 * t3 - 3 * t2 + 1) * b[q] + (t3 - 2 * t2 + t) * m[q] + (3 * t2 - 2 * t3) * c[q] + (t3 - t2) * n[q])); } } R.push(P[P.length - 1]);
  const O = [R[0]]; let rest = step; for (let i = 1; i < R.length; i++){ let [x, y] = R[i - 1], l = hypot(R[i][0] - x, R[i][1] - y); while (l >= rest){ const k = rest / l; x += (R[i][0] - x) * k; y += (R[i][1] - y) * k; O.push([x, y]); l -= rest; rest = step; } rest -= l; } O.push(R[R.length - 1]); return O;
}
const oku = (P, x, y, u, dir = 1, tate) => P.map(([a, b]) => tate ? [x - b * u, y + a * u] : [x + a * u * dir, y + b * u]);   // 結び目を、場所と大きさと向きを決めて置く
function au(A, B){   // 2本（または1本）が交わる所：[A の何番, B の何番, 角度の sin]
  const R = [], me = A === B; for (let i = 0; i < A.length - 1; i++) for (let j = me ? i + 3 : 0; j < B.length - 1; j++){ const [x, y] = A[i], [X, Y] = B[j]; if (abs(x - X) + abs(y - Y) > 26) continue; const ax = A[i + 1][0] - x, ay = A[i + 1][1] - y, bx = B[j + 1][0] - X, by = B[j + 1][1] - Y, D = ax * by - ay * bx; if (!D) continue; const t = ((X - x) * by - (Y - y) * bx) / D, s = ((X - x) * ay - (Y - y) * ax) / D; if (t >= 0 && t < 1 && s >= 0 && s < 1) R.push([i, j, abs(D) / (hypot(ax, ay) * hypot(bx, by))]); } return R;
}
const kawaru = (C) => { const v = C.flatMap(([i, j], n) => [[i, n], [j, n]]).sort((a, b) => a[0] - b[0]), up = {}; v.forEach(([i, n], k) => { if (k % 2 === 0) up[n] = i; }); return C.map(([i, j, s], n) => [up[n], s]); };   // 上・下・上・下
const HON = [1, 0, 1, 1, 0, 1];   // 本結び：左のひもが、通る順に、上・下・上・上・下・上
const honGo = (A, B) => au(A, B).sort((a, b) => a[0] - b[0]).map(([i, j, s], k) => [HON[k], HON[k] ? i : j, s]);

const TENJI = [['止め結び', '1本のひもに、こぶを1つ。糸の先が、針の穴から抜けないように。'], ['8の字結び', '止め結びより大きいこぶで、ほどきやすい。船やがけで、つなが抜けるのを止めてきた。'], ['本結び', '2本のひもの、両はしをつなぐ。包帯や小包に。体重をかける所には、使いません。']];
const HIDUKE = [['11月3日', '水・祝'], ['11月7日', '日'], ['11月13日', '土'], ['11月28日', '日']];   // 2027年
const JIKAN = [['10:00', 8], ['11:30', 6], ['13:00', 2], ['14:30', 0], ['16:00', 5]];   // 時刻, あと何人
const RYOKIN = 600, NIN = 4;

const musubiHTML = `
  <header data-box><p>海辺の民具館　<b>「結び目」の展覧会</b></p><p>2027年11月3日（水・祝）から28日（日）</p></header>
  <h3><span>ほどける</span><span>ように、</span><span>結ぶ。</span></h3>
  <form novalidate>
    <div class="michi"><svg class="himo" aria-hidden="true"></svg><ol>${TENJI.map(([n, t], i) => `<li class="h${i}"><small>第${i + 1}室</small><b>${n}</b><span>${t}</span></li>`).join('')}</ol></div>
    <div class="ken" data-box>
      <fieldset class="toki"><legend>時刻の穴に、ひもを通す</legend><div>${JIKAN.map(([t, n], i) => `<label${n ? '' : ' class="off"'}><input type="radio" name="ID-t" value="${i}"${n ? '' : ' disabled'}><b>${t}</b><small>${n ? `あと${n}人` : '満員'}</small><i></i></label>`).join('')}</div></fieldset>
      <svg class="mae" aria-hidden="true"></svg>
      <div class="ninzu"><button type="button" class="heru" aria-label="1人へらす">−</button><p><output></output></p><button type="button" class="fuyasu" aria-label="1人ふやす">＋</button><p class="koe">1人ふえるたびに、結び目が1つふえます</p></div>
      <div class="migi">
        <fieldset class="hi"><legend>行く日</legend>${HIDUKE.map(([d, y], i) => `<label><input type="radio" name="ID-d" value="${i}"><span>${d}<small>（${y}）</small></span></label>`).join('')}</fieldset>
        <div class="shime"><p class="kei"><output></output></p><p class="err" hidden></p><button type="submit" class="go"><output></output></button></div>
        <div class="ato" hidden tabindex="-1"><p class="ok"></p><p class="uti"></p><button type="button" class="back">結びなおす</button></div>
      </div>
    </div>
  </form>
  <footer><p>館も展覧会も、架空です。結び方は、本当にある物です。</p></footer>`;

function musubi(S){
  const { $, $$, w, nar, data } = S, D = Object.assign(data, { t:data.t === undefined ? 1 : data.t, d:data.d ?? 1, n:data.n || 2 }), u = 'm' + (++uid); ids(S.root, u);
  const T = nar ? 13 : 26, U = nar ? min(29, (w - 96) / 6.6) : 60, W = nar ? 9 : 14, Ut = W * (nar ? .92 : .95), Ul = W * (nar ? 1.8 : 1.7), GAP = nar ? 42 : 60, r = nar ? 34 : 88, ROW = nar ? [84, 300, 520, 706] : [170, 450, 712, 900], H = nar ? 742 : 950, LX = nar ? 14 : 58, RX = w - LX;
  const sv = $('.himo'), mae = $('.mae'), er = $('.err'), go = $('.go'); $('.michi').style.height = H + 'px'; sv.setAttribute('viewBox', `0 0 ${w} ${H}`);
  const art = () => S.has('art');
  /* ひもを1本かく：地の色のふち → ひもの色 → よりの筋。交わる所だけ、上になる方を、もう1度かく */
  const dd = (P) => 'M' + P.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  function suji(P, a, b, t){ let d = ''; const g = max(2, round(t * .42 / 4)); for (let i = Math.ceil(max(1, a) / g) * g; i < min(P.length - 1, b); i += g){ const x = P[i + 1][0] - P[i - 1][0], y = P[i + 1][1] - P[i - 1][1], l = hypot(x, y) || 1, tx = x / l * t * .26, ty = y / l * t * .26, nx = -y / l * t * .46, ny = x / l * t * .46; d += `M${(P[i][0] - nx - tx).toFixed(1)} ${(P[i][1] - ny - ty).toFixed(1)}L${(P[i][0] + nx + tx).toFixed(1)} ${(P[i][1] + ny + ty).toFixed(1)}`; } return d; }
  const kaku = (P, c, t, a = 0, b = P.length) => { const d = dd(P.slice(max(0, a), b)); return (a || b < P.length ? `<path class="fuchi" d="${d}" stroke-width="${art() ? t * (t > 15 ? 1.3 : 1.38) : nar ? 7 : 11}"/>` : '') + `<path class="${c}" d="${d}" stroke-width="${art() ? t : 2}"/>` + (art() ? `<path class="suji" d="${suji(P, a, b, t)}" stroke-width="${max(1.2, t * .085)}"/>` : ''); };
  const ue = (P, c, t, i, s, stop = 1e9) => { const k = art() ? round((t * .62 / max(.42, s) + 3) / 4) : nar ? 2 : 3; return i - k > stop ? '' : kaku(P, c, t, i - k, min(i + k + 1, stop)); };
  const magari = (x, y0, y1, dir) => [[x - dir * r, y0], [x - dir * r * .45, y0 + r * .1], [x - dir * r * .1, y0 + r * .45], [x, y0 + r], [x, (y0 + y1) / 2], [x, y1 - r], [x - dir * r * .1, y1 - r * .45], [x - dir * r * .45, y1 - r * .1], [x - dir * r, y1]];
  const KX = nar ? [w / 2, w / 2, w / 2] : [w * .27, w * .62, w * .36], Uh = U * (nar ? 1 : 1.02);
  const kuro = sen([[-30, ROW[0]], ...oku(NUSHI.tome, KX[0], ROW[0], U), ...magari(RX, ROW[0], ROW[1], 1), ...oku(NUSHI.hachi, KX[1], ROW[1], Uh, -1), ...magari(LX, ROW[1], ROW[2], -1), ...oku(NUSHI.hon, KX[2], ROW[2] + .28 * Uh, Uh)]);
  const aoAt = (x) => sen([...oku(NUSHI.hon, KX[2], ROW[2] + .28 * Uh, Uh, -1).reverse(), ...magari(RX, ROW[2], ROW[3], 1), ...(RX - r - x > 60 ? [[(RX - r + x + 30) / 2, ROW[3]]] : []), [x + 26, ROW[3]], [x + 7, ROW[3] + 8], [x, ROW[3] + 30], [x, H + 60]]);
  const kC = kawaru(au(kuro, kuro)), kSvg = () => kaku(kuro, 'kuro', T) + kC.map(([i, s]) => ue(kuro, 'kuro', T, i, s)).join('');
  sv.innerHTML = '<g class="g0"></g><g class="g1"></g>'; const g0 = sv.querySelector('.g0'), g1 = sv.querySelector('.g1');
  function ao(x){ const B = aoAt(x), C = honGo(kuro, B); g1.innerHTML = kaku(B, 'ao', T) + C.map(([k, i, s]) => k ? ue(kuro, 'kuro', T, i, s) : ue(B, 'ao', T, i, s)).join(''); }

  /* 券の上のひも：人数だけ、止め結びがならぶ。最後の1つは、ゆるい輪（大きさ Ul）から、締まった形（Ut）まで変わる */
  const bx = $('.toki > div'), hx = (i) => { const e = $$('.toki i')[i], a = e.getBoundingClientRect(), b = $('.ken').getBoundingClientRect(); return a.left + a.width / 2 - b.left; };
  let X = 0, Y0 = 0, size = Ut, reveal = 1, shown = D.n;
  function place(){ const k = $('.ken').getBoundingClientRect(), h = $$('.toki i')[0].getBoundingClientRect(), m = mae.getBoundingClientRect(); Y0 = h.top + h.height / 2 - m.top; }
  function mk(){
    const P = [[X, Y0], [X, Y0 + 20]]; let y = Y0 + (nar ? 50 : 66); const top = y - 1.8 * Ut;
    for (let i = 0; i < shown; i++){ const s = i === shown - 1 ? size : Ut, t = top + i * GAP; P.push(...oku(NUSHI.tome.slice(1, -1), X, t + 1.8 * s, s, 1, true)); }
    const l = P[P.length - 1]; P.push([l[0], l[1] + 12], [l[0] + 2, l[1] + (nar ? 16 : 24)]);
    const L = sen(P, 3), last = top + (shown - 1) * GAP, from = L.findIndex((p) => p[1] > last), stop = reveal >= 1 ? L.length : max(2, round(from + (L.length - from) * reveal)), Q = L.slice(0, stop), C = kawaru(au(L, L));
    mae.innerHTML = D.t == null ? '' : kaku(Q, 'ao', W) + C.map(([i, s]) => i < stop ? ue(Q, 'ao', W, i, s, stop) : '').join('');
  }
  const spX = S.spring({ x:0, hz:2.2, z:.5 }, (v) => { X = v; mk(); ao(v + ($('.ken').offsetLeft)); }), spS = S.spring({ x:Ut, hz:2.8, z:.38 }, (v) => { size = v; mk(); });
  let tw = null, busy = false; const fin = () => { if (tw){ const f = tw; tw = null; f(); } };
  function ninzu(n){   // 1人ふえる：ひもの先が輪をくぐり（0.6秒）、引かれて締まる
    n = clamp(n, 1, NIN); if (n === D.n) return; fin(); const plus = n > D.n; D.n = n; er.hidden = true; paint();
    if (!S.has('move') || S.still){ shown = n; size = Ut; reveal = 1; spS.set(Ut); mk(); return; }
    if (plus){ shown = n; spS.set(Ul); reveal = 0; tw = S.tween(.62, (k) => { reveal = MX.ease.inOutSine(k); mk(); if (k >= 1){ tw = null; reveal = 1; spS.to(Ut); } }, (k) => k); }
    else { shown = n + 1; spS.set(Ut); tw = S.tween(.34, (k) => { size = lerp(Ut, Ul, min(1, k * 2.2)); reveal = 1 - MX.ease.inQuad(k); if (k >= 1){ tw = null; shown = n; size = Ut; reveal = 1; } mk(); }, (k) => k); }
  }
  function toki(i, now){ D.t = i; er.hidden = true; paint(); if (i == null){ mae.innerHTML = ''; ao(-60 + ($('.ken').offsetLeft)); return; } now ? spX.set(hx(i)) : spX.to(hx(i)); }

  function paint(){
    const t = D.t == null ? null : JIKAN[D.t], d = HIDUKE[D.d]; $('.ninzu output').textContent = D.n + '人'; $('.heru').disabled = !!D.sent || D.n <= 1; $('.fuyasu').disabled = !!D.sent || D.n >= NIN;
    $$('.toki input').forEach((x) => { x.checked = +x.value === D.t && D.t != null; x.disabled = !!D.sent || !JIKAN[+x.value][1]; }); $$('.hi input').forEach((x) => { x.checked = +x.value === D.d; x.disabled = !!D.sent; });
    $('.kei output').innerHTML = `<b>${yen(D.n * RYOKIN)}</b><small>1人${RYOKIN}円 × ${D.n}人</small>`; go.firstChild.textContent = `${D.n}人分の入場券を作る`; $('.shime').hidden = !!D.sent; $('.ato').hidden = !D.sent;
    if (D.sent){ $('.ok').textContent = `${d[0]}（${d[1]}）${t[0]}、${D.n}人。`; $('.uti').textContent = `入口で、この券を見せてください。結び目${D.n}つが、${D.n}人の印です。お代${yen(D.n * RYOKIN)}は、当日どうぞ。`; }
  }
  function err(){ const t = D.t == null ? null : JIKAN[D.t]; const m = t == null ? 'ひもが、どの穴にも通っていません。時刻をえらんでください。' : D.n > t[1] ? `${t[0]}に入れるのは、あと${t[1]}人です。人数をへらすか、ほかの時刻の穴へ通してください。` : ''; er.textContent = m; er.hidden = !m; return m; }
  S.on('.fuyasu', 'click', () => { ninzu(D.n + 1); S.say(`${D.n}人、${yen(D.n * RYOKIN)}`); }); S.on('.heru', 'click', () => { ninzu(D.n - 1); S.say(`${D.n}人、${yen(D.n * RYOKIN)}`); });
  S.on('.toki input', 'change', (e) => toki(+e.target.value)); S.on('.hi input', 'change', (e) => { D.d = +e.target.value; paint(); });
  S.on('form', 'submit', (e) => { e.preventDefault(); if (!S.has('done')) return; if (err()){ ($('.toki input:checked') || $('.toki input')).focus(); return; } D.sent = true; paint(); $('.ato').focus({ preventScroll:true }); });
  S.on('.back', 'click', () => { D.sent = false; paint(); $('.fuyasu').focus({ preventScroll:true }); });
  S.tie = () => { if (D.sent) return; fin(); if (D.t == null) toki(1, true); D.n = shown = max(1, D.n - 1); ninzu(D.n + 1); }; S.none = () => { D.sent = false; toki(null); err(); }; S.many = () => { D.sent = false; D.n = shown = 3; toki(2); err(); };
  S.onStep(() => { fin(); er.hidden = true; if (!S.has('done')) D.sent = false; paint(); place(); g0.innerHTML = kSvg(); toki(D.t, true); }); paint();
}
IT.musubi = XS.item({ cls:'mx-x-event-musubi', name:'結び目の展覧会：1本のひもが、順路と時刻と人数をつなぐ', en:'Knot Exhibition', tags:['展覧会'], desc:'…', html:musubiHTML, build:musubi,
  steps:[['frame'], ['type'], ['color'], ['art', { label:'ひも' }], ['move', { at:'.ninzu', show:(S) => S.tie() }], ['done', {}]].map(([id, o]) => ({ id, now:'…', ask:'…', ...o })), fixes:[], recipe:[], prompt:'…', code:'' });

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'event', label:'催しと告知', icon:'※',
  intro:'いつ・どこで・何をするかを知らせて、申しこみまで進む<b>告知の画面</b>です（中身はすべて架空）。',
  sections:[{ title:'', items:pick('sai', 'radio', 'gassho', 'musubi') }] }));
})();

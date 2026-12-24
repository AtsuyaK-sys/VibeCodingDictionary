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
  // かさなった時間のしるし（敷居のすぐ下の帯。戸の字にはかけない）と、当たったしるし
  function place(P){
    const i = D.on.find((q) => P[q].hit != null); kage.hidden = don.hidden = i == null; if (i == null) return; const a = KAI[i], b = KAI[P[i].hit], s = max(a.s, b.s), e = min(a.e, b.e), n = e - s;
    kage.style.left = px(n > 0 ? s : min(a.e, b.e)) + 'px'; kage.style.width = max(px(n > 0 ? n : ARUKU), 6) + 'px'; kage.firstChild.textContent = n > 0 ? n + '分' : ''; don.hidden = !P[i].side; don.style.left = px(P[i].side > 0 ? b.e + ARUKU / 2 : b.s - ARUKU / 2) + 'px';
  }

  const clash = () => { const P = plan(), i = D.on.find((q) => P[q].hit != null); if (i == null) return null; const a = KAI[i], b = KAI[P[i].hit], n = min(a.e, b.e) - max(a.s, b.s), rest = D.on.filter((q) => q !== i && q !== b.i);
    // かさならない、別の回をさがす（あとから開けた方を先に）
    const alt = [a, b].map((x) => { const other = [...rest, x === a ? b.i : a.i].map((q) => KAI[q]); return KAI.filter((y) => y.k === x.k && y.i !== x.i && !other.some((o) => over(o, y))).sort((p, q) => abs(p.s - x.s) - abs(q.s - x.s)).map((y) => [x, y])[0]; }).find(Boolean); return { a, b, n, alt }; };
  function paint(){
    const c = clash(), L = [...D.on].map((i) => KAI[i]).sort((a, b) => a.s - b.s), sum = L.reduce((n, x) => n + x.e - x.s, 0), kasa = L.some((x, i) => L[i + 1] && over(x, L[i + 1]));   // かさなりがある間は、合計を出さない
    cks.forEach((x, i) => { x.checked = D.on.includes(i); x.disabled = !!D.sent; });
    kara.firstChild.textContent = L.length ? '' : 'まだ、どの戸も開いていません。'; $('.kei output').textContent = kasa ? 'かさなりを直すと、ここに合計が出ます。' : L.length ? `${L.length}つで${dur(sum)}。あいている時間は${dur(300 - sum)}。` : '戸を1つ開けると、ここに合計が出ます。';
    go.firstChild.textContent = L.length ? `${L.length}つを、この順に回る` : 'この順に回る';
    butsu.hidden = !c; butsu.querySelector('output').innerHTML = c ? `<b>${c.n > 0 ? c.n + '分、かさなっています。' : '歩く5分が、ありません。'}</b>${c.b.st} ${hm(c.b.s)}〜${hm(c.b.e)}と、${c.a.st} ${hm(c.a.s)}〜${hm(c.a.e)}` : '';
    const bt = butsu.querySelector('.bt'); bt.replaceChildren(...(c ? [c.alt && [`${c.alt[0].st}を|${hm(c.alt[1].s)}の回に|替える`, () => { swap(c.alt[0].i, c.alt[1].i); }, 'main'], [`${c.a.st}を|やめる`, () => drop(c.a.i)], [`${c.b.st}を|やめる`, () => drop(c.b.i)]].filter(Boolean).map(([t, f, m]) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = t.split('|').map((x) => `<span>${x}</span>`).join(''); if (m) b.className = m; b.onclick = () => { f(); go.focus({ preventScroll:true }); }; return b; }) : []));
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
  const check = () => { const c = clash(), t = !D.on.length ? 'まだ、戸が1つも開いていません。見たい出し物の戸を、1つ開けてください。' : c ? 'かさなりが残っています。替えるか、やめる方を決めてください。' : ''; err.textContent = t; err.hidden = !t; if (!D.on.length) kara.firstChild.textContent = $('.kei output').textContent = ''; return !t; };   // 空の時は、同じ意味の文をならべない
  S.on('form', 'submit', (e) => { e.preventDefault(); if (!S.has('done')) return; if (!check()){ S.say(err.textContent); if (D.on.length) butsu.querySelector('button').focus({ preventScroll:true }); return; } D.sent = true; paint(); ato.focus({ preventScroll:true }); });
  S.on('.back', 'click', () => { D.sent = false; paint(); go.focus({ preventScroll:true }); });
  S.onStep(() => { err.hidden = true; if (!S.has('done')) D.sent = false; stand(); paint(); });
  S.set = (L, neu) => { D.sent = false; err.hidden = true; D.on = L.filter((i) => i !== neu); stand(); if (neu != null) D.on.push(neu); stand(neu); paint(); };
  S.bump = () => S.set([0, 1, 7], 7);
  S.empty = () => { S.set([]); check(); };
  S.fin = () => { S.set([0, 1, 8]); D.sent = true; paint(); };
  stand(); paint();
}
const N_SAI = '文化祭の時間割を、[[教室の戸がならぶ廊下]]に見立てて、かさならない回り方が、並べるだけで分かる画面にします。';
const SAI1 = [
  ['題', 'いちばん上の行の左に「三日月坂中学校 文化祭」、右に「2027年10月23日（土） 10時から15時」。見出し「廊下は走らない。」。いちばん下に「学校も出し物も、架空です。」'],
  ['案内', '見たい出し物の戸を開けると、床の敷居に1列でならびます。時間がかさなる戸は、ぶつかって入りません。'],
  ['部屋と出し物', ['体育館：軽音部ライブ 10:30〜11:30／劇「三階のくじら」12:30〜13:30／じゃんけん大会 14:00〜14:30', '音楽室：吹奏楽の小さな音楽会 11:00〜11:45・13:45〜14:30', '2年1組：おばけ屋敷 10:00・11:15・13:00・14:00（各30分）', '理科室：光るスライム作り 10:45〜11:30・13:15〜14:00']],
  ['割り方', '5分を1列にして、10時から15時を60列に。壁の上に「10時」から「15時」。左の96pxは、壁では部屋の名前、床では「わたしの回り方」'],
  ['選び方', '同じ出し物は1つの回だけ。別の回を開けたら、前の回は閉じる'],
  ['敷居の上', '短い名前の戸（軽音・劇・じゃんけん・吹奏楽・おばけ・スライム）。空の時は「まだ、どの戸も開いていません。」。下に、10から15の目もり'],
  ['床の下', '床と同じ紺のまま、左に選んだ数と合計の時間、あいている時間、右にボタン「3つを、この順に回る」。かさなりがある間は、合計を出さず「かさなりを直すと、ここに合計が出ます。」。空の時は「戸を1つ開けると、ここに合計が出ます。」'],
  ['スマホ', '壁は部屋が4列、時間は上から下（5時間で760px）。敷居は横のまま'],
];
const SAI2 = [
  ['書体', 'Noto Sans JP。見出しは900（いちばん太い）。字詰めは palt'],
  ['見出し', '画面の幅の13.1%で1行（上限142px）。スマホは18.6%で「廊下は／走らない。」の2行'],
  ['戸の題', '18pxの縦書き。スマホは12.5pxの横書き'],
  ['時刻', '戸は13px、部屋の名前は16px、選んだ数と合計は18px'],
];
const SAI3 = [
  ['壁と敷居', '橙 #f5872a'], ['床・線・文字', '紺 #17264f'], ['戸・ボタン・床の文字', '生成り #fff3dc'], ['選んだ戸', '地は生成りのまま。□に、紺のチェック'],
];
const SAI4 = [
  ['題字', '字は、ほとんど紺のまま。壁と同じ橙の細い筋を、横むきに74本。長さは14〜60px、太さは1〜3pxで、場所もまちまち。ふちは SVG の feTurbulence と feDisplacementMap で5px（スマホ3px）うねらせる'],
  ['部屋の段', '高さ178px。上と下に6pxの紺の溝。下の30%は、少し濃い橙 #e5741b の腰板'],
  ['戸', '上に時刻の窓、右に引き手、下から20pxに横線。選ぶと、生成りのまま右へ26px（スマホ13px）ずれ、左にのぞいた紺に、黄 #ffd23d のチェック'],
  ['部屋の名前', '紺のわくの札。横に短い棒を出し、壁に付ける'],
  ['床', '62pxごとに、うすい板の目。敷居は橙の線2本（5pxと2px）。左に、つま先と帯が橙の上ばきを、つま先を上にして'],
];
const SAI5 = [
  ['かさなり', '前の戸との間に、歩く5分がない時も、かさなりとする'],
  ['入ってくる戸', '横240px（スマホ90px）から、だんだん速く、0.34秒で当たる。先の戸のとなりで、3度かたむいて止まる'],
  ['ばね', '横は1秒に3.2回・減衰比0.3、かたむきは3回・0.22'],
  ['かさなった時間', '敷居のすぐ下、その時刻の幅だけ、高さ20px（スマホ16px）の紺と黄 #ffd23d のしまの帯。中に「30分」。当たった所の上に、黄のとがった印'],
  ['知らせ', '敷居の下、床の紺の地に、黄の20px（スマホ15px）で「30分、かさなっています。」。その下に、生成りで、2つの名前と時刻'],
  ['直すボタン', '「おばけを14:00の回に替える」（かさならない回がある時だけ）「おばけをやめる」「劇をやめる」。替える先は、いちばん近い時刻で、かさならない回。替える方だけ黄の地、ほかは生成りのわく'],
];
const SAI6 = [
  ['空のまま', '敷居の上と合計の文を消し、ボタンの上に「まだ、戸が1つも開いていません。見たい出し物の戸を、1つ開けてください。」'],
  ['かさなったまま', '「かさなりが残っています。替えるか、やめる方を決めてください。」'],
  ['知らせの形', 'ボタンのすぐ上。白い地に、赤 #a3150a の太い字と紺のわく'],
  ['しおり', '生成りの紙に、紺の字。題は「全部、歩いて間に合います。」。左に時刻を大きく（32px、スマホ25px）、右に題・部屋・終わり。間に、上ばきの印と「歩いて5分。あき25分」。部屋が同じなら、印なしで「同じ部屋で待つ。あき1時間」。ボタン「戸を選びなおす」'],
];
IT.sai = XS.item({
  cls:'mx-x-event-sai', name:'文化祭の時間割：開けた戸が床の敷居に1列でならび、かさなる戸はぶつかって入らない', en:'School Festival Route',
  head:['文化祭の時間割', '見たい出し物の戸を開けて、かさならない回り方を作る'],
  tags:['時間割', '橙と紺', '版画', '衝突'],
  desc:'文化祭で、見たい出し物を時間どおりに回る計画を立てる画面です。戸の幅が、そのまま時間の長さです。壁の戸を開けると、床の1本の敷居に同じ戸が立ちます。時間がかさなると、後の戸がぶつかってかたむき、何分かさなるかと、直し方が出ます。',
  html:saiHTML, build:sai,
  kata:['上に[[選ぶ物の全部]]をならべ、下に、1度に1つしか入らない[[みぞ]]を1本引く。', '物の幅を、そのまま[[長さや量]]にする。上と下で、同じ目もりを使う。', '両方は選べない時は、[[みぞ]]の上で本当に[[ぶつけて]]見せ、直し方をその場に出す。', '決まったら、[[使う順]]にならべた、持って歩ける形に替える。'],
  steps:[
    { id:'frame', now:'戸の幅を、時間の長さにした。壁で選ぶと、床の同じ時刻に立つ。', facts:SAI1,
      ask:N_SAI + '[[壁]]には、部屋ごとの段を4つ重ねます。戸1枚が出し物の1回で、戸の幅が、そのまま時間の長さです。その下の床には、壁と同じ時刻の目もりで、溝を1本（[[敷居]]）だけ引きます。壁の戸を選ぶと、同じ幅の戸が、敷居の同じ時刻に立ちます。床は、画面の下に付いてきます。まず灰色の線と14pxの文字だけで、CSS の grid で作ってください。',
      mine:'戸＝時間の長さがある物。敷居＝1度に1つしか入らない所。会議室の予約や、旅の日程にも。',
      uses:[['html-css/grid', 'またがる（span）', '5分を1列にして、60分の戸は12列またがせました。計算しなくても、幅が時間になります。', '.nami'],
        ['ui-components/input', 'チェックボックス／ラジオボタン', '戸の正体は□です。キーボードでも開けられます。', '.to'],
        ['html-css/position', 'position の5種類', '床は sticky。壁の下の方を見ていても、敷居が見えます。', '.yuka']] },
    { id:'type', now:'見出しを、廊下の貼り紙のように大きく。戸の題は縦書き。', facts:SAI2,
      ask:'[[「廊下は走らない。」]]の貼り紙が、遠くからでも読めるようにします。見出しは、画面のはしからはしまで届く1行にし、字と字の間をつめます。戸の題は、せまい戸にも入るように縦書きです。それぞれの戸のいちばん上には、始まる時刻を小さく置いてください。',
      mine:'見出し＝その場所に、本当に貼ってありそうな言葉。',
      uses:[['color-typography/typo', 'プロポーショナル字詰め（palt）', 'かなの間のすき間をつめて、太い見出しを1つのかたまりにしました。', 'h3']] },
    { id:'color', now:'壁は橙、床は紺。反対の色なので、2つの場所がひと目で分かれる。', facts:SAI3,
      ask:'[[壁]]と[[床]]を、2つの場所だと、ひと目で分かるようにします。壁は橙、床は紺で、いちばん下まで塗ります。橙と紺は、色の輪でほぼ反対の色（補色）です。戸は、どちらの上でも目立つ生成りにします。色は、この3つだけにしてください。',
      mine:'壁と床＝「選ぶ所」と「決まる所」。反対の色で、2つに分ける。',
      uses:[['color-typography/theory', '補色', '橙と、青に寄せた暗い紺。ぶつかりすぎないように、片方を暗くしました。', '.yuka']] },
    { id:'art', now:'箱が、引き手の付いた戸に。題字は、木版画のように。', facts:SAI4,
      ask:'2色だけの[[木版画]]で刷った、学校の廊下に見せます。題字は、彫り残した細い筋が入り、ふちが少しうねった字にします。白い箱は、時刻の窓と引き手が付いた引き戸に替えます。選んだ戸は、生成りのまま横へ少し開いて、奥の暗がりに、チェックのしるしが見えます。床には、[[上ばき]]を1足。写真は使わず、CSS と SVG でかいてください。',
      mine:'木版画＝少ない色でも、手で作った感じが出る刷り方。表の「戸」は、「切符：上に駅名、右にはさみの跡」のように書きかえる。',
      uses:[['motion-design/hero', '木版画の美術館：4枚の版で、魚と題字が1色ずつそろう', '題字のふちと、彫り残しの筋の考え方を借りました。', 'h3']] },
    { id:'move', now:'かさなる戸は、先の戸にぶつかって、かたむいたまま止まる。', facts:SAI5, at:'.shiki', show:(S) => S.bump(),
      ask:'[[時間のかさなり]]を、読む前に「入らない」と分かる動きで見せます。後から開けた戸は、敷居の上を横からすべってきて、先の戸に当たります。当たった力は先の戸にも伝わり、少し押されて戻ります。後の戸は、となりにかたむいたまま残ります。かさなった時間は、敷居のすぐ下に、しまの帯で出し、何分かを書いてください。',
      mine:'ぶつかる＝だめな理由が、場所と大きさで見えること。表の「歩く5分」は、「片づけの15分」のように書きかえる。',
      tries:[['もう一度動かす', (S) => S.bump()], ['かさならない戸を開ける', (S) => S.set([0, 1, 8], 8)]],
      uses:[['motion-machines/vehicle', '貨物列車の連結の遊び', '1つが当たると、となりへ力が移っていく動きを、戸2枚に写しました。', '.rail'],
        ['accessibility/aria', '画面の変化を知らせる（ライブリージョン）', 'ぶつかった事を、読み上げでも伝えます。', '.butsu']] },
    { id:'done', now:'空のままの知らせと、かさなったままの知らせ、回る順のしおりを足した。', facts:SAI6, open:(S) => S.empty(),
      ask:'まちがえても直せて、最後に[[持って歩けるしおり]]が残る画面にします。戸が1つも開いていない時と、かさなりが残っている時は、受け付けずに、何をすればよいかを、ボタンのすぐ上に文で出します。直ったら消します。全部かさならずに決まったら、床の下を、行く順にならべたしおりに替え、次の部屋まで歩く時間と、あき時間も書いてください。',
      mine:'しおり＝その日に、実際に見返す形。選んだ順でなく、使う順にならべる。',
      changes:[['空の知らせ', '.err', '何をすればよいかまで書く', (S) => S.empty()], ['しおり', '.ato', '回る順と、歩く時間', (S) => S.fin()]],
      tries:[['空のまま押してみる', (S) => S.empty(), '.err'], ['しおりを見る', (S) => S.fin(), '.ato']],
      uses:[['ux-writing/errors', 'エラーの3要素', '何が起きたかと、どうすればよいかを、1つの文に入れました。', '.err']] },
  ],
  fixes:[
    ['出し物が、同じ大きさのカードで横に3つずつならんだ。', '同じ大きさのカードにしないでください。[[戸]]の幅を、時間の長さに合わせます（5分が1列）。部屋ごとの段に、始まる時刻の位置へ置き、何もない時間は、あけたままにしてください。'],
    ['かさなると、赤い文字で「時間が重複しています」と出るだけ。', '文だけで伝えないでください。[[敷居]]の上で、後の戸を先の戸にぶつけ、かたむけて止めます。かさなった時間を、敷居の下のしまの帯に「30分」と書き、その下に、別の回へ替えるボタンを出してください。'],
  ],
  recipe:[['時間の割り方', '5分が1列、60列。始まり÷5＋1列めから、長さ÷5列'], ['ぶつかる速さ', '横240px（スマホ90px）を0.34秒。だんだん速く'], ['ばね（横）', '1秒に3.2回・減衰比0.3'], ['ばね（かたむき）', '1秒に3回・減衰比0.22。止まる所は3度'], ['歩く時間', '5分。敷居の戸の右に、すき間として取る'], ['色', '橙 #f5872a、紺 #17264f、生成り #fff3dc、黄 #ffd23d'], ['題字のうねり', 'feTurbulence 0.045、ずれ5px（スマホ3px）']],
  reduce:'戸はすべらず、かたむいて止まった形で、すぐ出ます。しまの「30分」と、直すボタンも同じです。',
  prompt:`${N_SAI}HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：上の[[壁]]に、部屋ごとの段を4つ。戸1枚が出し物の1回で、幅が時間の長さ。下の[[床]]に、同じ目もりの敷居が1本。壁の戸を選ぶと、同じ幅の戸が、敷居の同じ時刻に立つ。床は、画面の下に付いてくる。
・動き：かさなる戸は、横からすべってきて、先の戸に当たり、かたむいて止まる。先の戸も少し押される。
・終わり方：決まったら、床の下を、行く順にならべた[[しおり]]に替える。
・入れない物：写真、同じ大きさのカードの列、紫のグラデーション。
【中身】
${XS.list(SAI1)}
【文字】
${XS.list(SAI2)}
【色】
${XS.list(SAI3)}
【絵】木版画のように
${XS.list(SAI4)}
【動き】
${XS.list(SAI5)}
【状態】
${XS.list(SAI6)}`,
  code:`<!-- このまま .html として保存すると動く。敷居1本と、ぶつかる戸の、いちばん小さい形 -->
<style>
  #shiki{ position:relative; width:600px; height:96px; margin:20px 0; background:#17264f; border-bottom:5px solid #f5872a; }
  #shiki b{ position:absolute; bottom:0; height:84px; box-sizing:border-box; padding:6px; background:#fff3dc; transform-origin:50% 100%; }
</style>
<div id="shiki"></div>
<button onclick="akeru('劇', 150, 210)">劇 12:30〜13:30</button>
<button onclick="akeru('おばけ', 180, 210)">おばけ 13:00〜13:30</button>
<button onclick="akeru('じゃんけん', 240, 270)">じゃんけん 14:00〜14:30</button>
<p id="kotae">戸を開けてください。</p>
<script>
const ARUKU = 5, px = (m) => m * 2, L = [];   // 時刻は10時からの分。1分 = 2px
function akeru(na, s, e){
  if (L.some((d) => d.na === na)) return;
  const saki = L.find((d) => s < d.e + ARUKU && d.s < e + ARUKU);   // 歩く5分も入れて、かさなるか
  const el = document.createElement('b'); el.textContent = na; el.style.width = px(e - s) + 'px'; shiki.append(el);
  const ato = !saki || s + e >= saki.s + saki.e, x = !saki ? s : ato ? saki.e + ARUKU : saki.s - ARUKU - (e - s);
  el.style.left = px(x) + 'px';
  const kara = saki && !ato ? -240 : 240;
  el.animate([{ transform:\`translateX(\${kara}px)\` }, { transform:'none' }], { duration:340, easing:'cubic-bezier(.5, 0, .9, .5)' }).onfinish = () => {
    if (!saki) return;
    const m = ato ? 1 : -1; el.style.transform = \`rotate(\${3 * m}deg)\`;                                    // 当たった戸は、かたむいて残る
    el.animate([0, 9, -1, 5, 3].map((d) => ({ transform:\`rotate(\${d * m}deg)\` })), 500);
    saki.el.animate([0, -8, 4, 0].map((d) => ({ transform:\`translateX(\${d * m}px)\` })), 420);               // 先の戸も、押されて戻る
  };
  const n = saki ? Math.min(e, saki.e) - Math.max(s, saki.s) : 0;
  kotae.textContent = saki ? (n > 0 ? n + '分、かさなっています。' : '歩く5分が、ありません。') : na + 'の戸が入りました。';
  if (!saki) L.push({ na, s, e, el }); else setTimeout(() => el.remove(), 2500);
}
</script>`,
});

/* ---------- 手回しラジオ ---------- 製品をまん中に大きく。画面いっぱいの目盛りが、周波数を選ぶ所で、案内の目次にもなる */
const F0 = 76, F1 = 99;   // FM の周波数。2025年5月から、99MHz まで
const KYOKU = [   // 周波数, 名前, 流れてくる話, 波の長さ
  [78.5, 'まわす', '1分まわすと、30分鳴ります。この画面は早送りで、1周を5分に数えます。電池は、いりません。', 150],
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
  { const W = $('.me').clientWidth, sv = $('.me svg'); sv.setAttribute('viewBox', `0 0 ${W} 60`); let d = '', b = '', t = ''; for (let i = 0; i <= (F1 - F0) * 2; i++){ const x = (i / 2 / (F1 - F0) * W), big = i % 8 === 0; if (big) { b += `M${x.toFixed(1)} 0V34`; t += `<text x="${x.toFixed(1)}" y="54">${F0 + i / 2}</text>`; } else d += `M${x.toFixed(1)} 0V${i % 2 ? 11 : 20}`; } sv.innerHTML = `<path d="${d}"/><path d="${b}"/>${t}`; }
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
    const cr = G.group(ko); cr.position.set(BW / 2, .1, 0); { const a = G.cyl(.2, .1, M('#26343a', .5), 48, cr); a.rotation.z = PI / 2; a.position.x = .03; const b = G.cyl(.11, .2, metal, 32, cr); b.rotation.z = PI / 2; b.position.x = .12; const c = G.box3(.07, .86, .17, metal, .03, cr); c.position.set(.2, .36, 0); const d = G.cyl(.115, .46, plate, 40, cr); d.rotation.z = PI / 2; d.position.set(.46, .72, 0); const e = G.cyl(.05, .56, metal, 24, cr); e.rotation.z = PI / 2; e.position.set(.44, .72, 0); cr.traverse((m) => { m.castShadow = false; }); }   // 回る間、床に細い影の線を出さない
    ko.rotation.y = -.36; ko.position.y = BH / 2; const c0 = new T.Color(), c1 = new T.Color(); st.g = G;
    G.frame = (dt) => { cr.rotation.x = st.ang; hari.position.x = wx - ww / 2 + ww * (70 + st.hari * 852) / 992; knob.rotation.z = -st.hari * 4.6 + 2.3; const k = S.has('move') && !S.still ? 1 - Math.exp(-dt * 9) : 1; body.color.lerp(c0.set(HAKO[D.c][1]), k); plate.color.lerp(c1.set(HAKO[D.c][2]), k); };
  }, { cam:nar ? [0, 2.5, 13.4] : [0, 2.7, 11.4], target:nar ? [.1, 1.4, 0] : [.36, 1.52, 0], fov:nar ? 21 : 22, fit:nar ? 1.02 : 1.35, env:.62, sun:2.3, sunAt:[3.2, 8, 6], shadow:4, floor:.2, orbit:false, label:'手回しラジオ。前に丸い穴のスピーカーと目盛りの窓、右の横にハンドルが付いている' });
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
  const sound = (on) => { D.oto = on; $('.oto').setAttribute('aria-pressed', String(on)); $('.oto output').textContent = on ? '音を止める' : '音を出す'; if (on && !ac){ ac = new AudioContext(); out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination); const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1800; nz = ac.createGain(); nz.gain.value = 0; s.connect(f).connect(nz).connect(out); s.start(); const iv = setInterval(beat, 290); S.offs.push(() => { clearInterval(iv); ac.close().catch(() => {}); ac = null; }); } if (on && ac.state === 'suspended') ac.resume().catch(() => {}); tune(); };
  S.on('.oto', 'click', () => { sound(!D.oto); if (D.oto && st.ju < .1) S.turn(); });

  /* 画面の書きかえ */
  function paint(){
    ny(); const [d, i] = near(), k = KYOKU[i], on = d < .25, fs = D.f.toFixed(1); inp.value = D.f; inp.setAttribute('aria-valuetext', `${fs}メガヘルツ。${on ? k[1] + 'の放送' : '雑音'}`);
    S.root.style.setProperty('--f', pct(D.f) * 100 + '%'); $('.f output').innerHTML = `<b>${fs}</b>${suuji(fs)}`; $$('.me text').forEach((t) => { const f = +t.textContent, W = $('.me').clientWidth, x = pct(f) * W, n = pct(D.f) * W, hit = abs(n - x) < 16, migi = n <= x || n < 26; t.setAttribute('x', hit ? n + (migi ? 7 : -5) : x < 9 ? 0 : x); t.style.textAnchor = hit ? (migi ? 'start' : 'end') : x < 9 ? 'start' : 'middle'; });   // 針と重なる数字は、横へよける
    $('.t output').textContent = on ? k[2] : `ザー……。いちばん近い放送は、${k[0] > D.f ? '右' : '左'}の${k[0].toFixed(1)}です。`;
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
  S.fin = () => { D.name = nm.value = D.name.trim() || '水野 あおい'; err(false); D.sent = true; paint(); };
  S.onStep(() => { err(false); if (!S.has('done')) D.sent = false; paint(); }); nokori(); paint();
}
const N_RADIO = '[[まわした分だけ鳴る]]手回しラジオを、買う前に画面の中でためして、そのまま予約できるページにします。';
const RADIO1 = [
  ['商品', '手回しラジオ「ひとまき」。14,300円（税込）。2027年9月1日（水）発売。見出し「まわした分だけ、鳴る。」'],
  ['目もり', '76から99MHz。0.5ごとに短い線、4ごとに長い線と数字。上に透明な横のつまみ（0.1きざみ）を重ねる。はじめは84.0'],
  ['4つの放送', KYOKU.map(([f, n, t]) => `${f.toFixed(1)}「${n}」：${t}`)],
  ['放送がない所', '「ザー……。いちばん近い放送は、右の89.5です。」'],
  ['ボタン', '「ハンドルをまわす」「音を出す」、その下に「まわすと、鳴ります」'],
  ['目もりの下', '左に、大きな周波数と説明。右に、値段・お名前・ボタン「みずいろ・84.0で予約する」'],
  ['本体の色', 'みずいろ・ミルク・れんが'],
  ['スマホ', '上から、見出し・ラジオ・色・ボタン・目もり・数字と説明・予約'],
];
const RADIO2 = [
  ['書体', 'Hiragino Sans、なければ Yu Gothic。見出しは300（細い）、ほかは400。字の間を0.06字あける'],
  ['見出し', '52pxで2行。絵の左上に重ねる。スマホは画面の幅の10.5%で、絵の上'],
  ['周波数', '円と直線だけの、線1本の数字を SVG でかく。高さ150px、スマホは88pxまで'],
  ['値段', '周波数と同じ形の数字で、高さ40px'],
  ['説明', '17px・行の高さ1.9。スマホは15px'],
];
const RADIO3 = [
  ['みずいろ', '本体 #7ba3b0、地 #a9c4cc、板 #f3ebdb'], ['ミルク', '本体 #efe5d2、地 #e6dac3、板 #fbf6ea'], ['れんが', '本体 #b0543c、地 #d2a08d、板 #fff0da'],
  ['文字と線', '墨 #1d2b31。予約のボタンと、選んだ放送は、墨の地'], ['明るい所', 'ミルク #f8f1e3。回すボタンと、名前の欄と、横の1本線'], ['針', '朱 #bf3417。れんがの時だけ墨'],
];
const RADIO4 = [
  ['本体', '横3.7・縦2.15・奥行き0.95の、角の丸い箱。左へ約21度まわし、右の横も見せる'],
  ['前の板', '左に、小さい穴を円の形にならべたスピーカー。右上に、下の目もりと同じ76から99の窓。その下に、回るつまみ'],
  ['上と横', '管を曲げた取っ手と、ななめのアンテナ。右の横に、ハンドル'],
  ['光', '右の手前の上から。床に、やわらかい影だけ。床の線は出さない'],
];
const RADIO5 = [
  ['ハンドル', '1回押すと2周。本物は1分で30分ぶん、画面は早送りで、1周を約5分に数える。30分までたまり、24秒でなくなる'],
  ['針', 'いちばん左から、合わせた周波数へ。1秒に1.7回・減衰比0.42。力がなくなると左へ戻る'],
  ['音の波', '横の1本線が波になり、ラジオから左右へ1秒に190pxで出ていく。高さは34px（スマホ20px）まで'],
  ['波の長さ', '放送ごとに150・104・72・50px（スマホは6割）。放送から外れると、ぎざぎざの雑音'],
  ['音', '「音を出す」を押した時だけ。音量は0.16。押すと「音を止める」に替わる'],
  ['残り', '「あと21分、鳴ります」'],
];
const RADIO6 = [
  ['名前がない', '欄のすぐ下に「お名前が、まだです。箱にはる送り状に書きます。」。赤 #a3240c の字とわく。欄へ移す'],
  ['受け付けた後', '「予約を受け付けました。」と、名前・色・周波数・届く日。ボタン「内容を変える」。色は選べなくする'],
  ['キーボード', '目もりは、左右のキーで0.1ずつ。目もり全体を、墨のわくで囲む'],
];
IT.radio = XS.item({
  cls:'mx-x-event-radio', name:'手回しラジオの新発売：ハンドルをまわすと、針が起きて、音の波が画面のはしまで出ていく', en:'Hand-Crank Radio Launch',
  head:['手回しラジオの新発売', '色と周波数をためして、予約する'],
  tags:['新商品', '立体', '音', 'みずいろ'],
  desc:'新しいラジオを、ためしてから予約する画面です。ハンドルをまわすと力がたまり、針が起きて、音の波が左右へ出ていきます。画面いっぱいの目もりは、選局つまみで、説明の目次でもあります。気に入った色と周波数のまま予約でき、その周波数に針を合わせて届きます。音は、押した時だけ小さく鳴ります。',
  html:radioHTML, build:radio,
  kata:['[[製品]]を画面のまん中に大きく置き、選ぶ物とボタンは、そのまわりに散らす。', '製品でいちばん手でさわる[[つまみや目もり]]を、画面いっぱいにのばし、[[説明の目次]]を兼ねさせる。', '[[お客さんの動作]]をすると、[[製品の仕事]]が、画面のはしまで広がって見える。', '[[ためした設定]]のまま、下で申しこめるようにする。'],
  steps:[
    { id:'frame', now:'まん中に製品。画面いっぱいの目もりが、つまみで、目次でもある。', facts:RADIO1,
      ask:N_RADIO + '[[ラジオ]]をまん中に大きく置き、左上に見出し、左下に色、右下にハンドルのボタンを、まわりに散らします。そのすぐ下に、画面いっぱいの[[周波数の目もり]]を通します。目もりは選局つまみで、説明の目次でもあります。針を4つの放送に合わせると、下の文が替わり、その色と周波数で予約できます。まず灰色の線と14pxの文字だけで作ってください。',
      mine:'目もり＝その製品で、いちばん手でさわる所。説明も、そこから選ばせる。',
      uses:[['ui-components/input', 'スライダー', '目もりの正体は、透明にした横のつまみです。指でも、左右のキーでも動きます。', '.me']] },
    { id:'type', now:'細い字と、線1本の数字。目もりの線と、同じ細さの仲間に。', facts:RADIO2,
      ask:'[[目もりの細い線]]と、文字の細さをそろえて、静かな道具に見せます。見出しは細い字で大きく、絵の左上に少し重ねます。いちばん大きいのは、いま合わせている[[周波数]]です。数字は、書体を使わず、円と直線だけの線1本でかいてください。太字は使いません。ボタンには、選んだ色と周波数を、そのまま入れます。',
      mine:'線の細さ＝製品にある線（目もり・縫い目・溝）に合わせる。',
      uses:[['color-typography/typo', 'ウェイト（太さ）', '見出しは300。大きい字は、細くても読めます。', 'h3'],
        ['ux-writing/buttons', '動詞のボタン', '「送信」でなく、選んだ色と周波数で「予約する」。', '.go']] },
    { id:'color', now:'本体と地を、同じ色の仲間に。朱は、針だけ。', facts:RADIO3,
      ask:'[[本体の色]]を選ぶと、部屋の空気ごと、その色になったように見せます。画面の地は、本体と同じ色みで、少し明るい色です。みずいろ・ミルク・れんがの3組を用意し、本体と地をいっしょに替えます。目を引く朱は、[[針]]だけに使ってください。',
      mine:'地の色＝製品の色を、少し明るくした物。色の数はふやさない。',
      uses:[['color-typography/theory', 'モノクロマティック（単色）', '本体と地は、同じ色みで、明るさだけを変えました。', '.iro']] },
    { id:'art', now:'四角が、立体のラジオに。右の横に、ハンドルが付いている。', facts:RADIO4,
      ask:'[[手に取れそうなラジオ]]を、three.js の立体でかきます。少しななめから見て、まわすハンドルが、いちばんよく見える向きにします。前の板の窓には、下の大きな目もりと同じ数字と針を入れ、同じ周波数を指すようにしてください。床は画面の地と同じ色で、影だけを落とします。写真は使いません。',
      mine:'向き＝手でさわる所が、手前に来る角度。表の「前の板」は、「ふた：右に、つまみ」のように、部品を大きい順に書きかえる。',
      uses:[['motion-3d/product', '折りたたみ自転車：3つの手順で、長さがほぼ半分になる', '製品を、手でさわる部品が見える角度で置き、その部品だけを動かす考え方です。', '.e']] },
    { id:'move', now:'まわすと、針が起き、波が画面のはしまで出ていく。', facts:RADIO5, at:'.te', show:(S) => S.turn(4),
      ask:'[[まわす → たまる → 鳴る]]の順が、1回押せば分かるようにします。ボタンでハンドルが回り、窓の針と、つまみが起きます。ラジオの後ろの横線は、[[音の波]]になって左右へ出ていきます。放送に合うときれいな波、外れると雑音のぎざぎざです。力は少しずつへり、なくなると、波も針も止まります。本当の音は、別のボタンを押した時だけ、小さく鳴らしてください。',
      mine:'波＝その製品の仕事を、目に見える形にした物。表の「1周で約5分」は、「1回押すと、豆10gがひける」のように書きかえる。',
      tries:[['もう一度動かす', (S) => S.turn(4)], ['放送から外す', (S) => { S.turn(2); S.go(87); }, '.me'], ['「もつ」に合わせる', (S) => { S.turn(2); S.go(89.5); }, '.me']],
      uses:[['motion-machines/ui', 'はずみ車つきの選局つまみ', '局に合うほど、雑音がきれいな波に変わる所を借りました。', '.nami'],
        ['accessibility/media', '勝手に音を出さない', '開いただけでは鳴りません。「音を止める」は、同じボタンです。', '.oto'],
        ['sound/make', '全体の音量はゲインで', '波も雑音も、1つの音量を通し、0.16まで下げました。', '.oto']] },
    { id:'done', now:'名前がない時の知らせ、キーボードのわく、受け付けた後の文を足した。', facts:RADIO6, open:(S) => S.check(),
      ask:'[[ためした色と周波数]]のまま、まちがえずに予約が終わる画面にします。名前が空なら受け付けずに、欄のすぐ下へ、何に使うのかも書いた知らせを出し、欄へ移します。書いたら消します。受け付けたら、予約の欄だけを、選んだ内容の確かめの文に替えてください。ラジオは、その後も、まわせます。',
      mine:'確かめの文＝選んだ物を、全部もう1度書く。',
      changes:[['名前の知らせ', '.err', '欄のすぐ下に、理由も', (S) => S.check()], ['受け付けた後', '.ato', '色・周波数・届く日', (S) => S.fin()]],
      tries:[['空のまま押してみる', (S) => S.check(), '.err'], ['受け付けた後を見る', (S) => S.fin(), '.ato']],
      uses:[['accessibility/forms', 'エラーの特定と説明', 'どの欄が、なぜ要るのかを、欄のすぐ下に書きました。', '.err']] },
  ],
  fixes:[
    ['左に文とボタン、右に商品の絵、という、よくある商品のページになった。', '左右に分けないでください。[[ラジオ]]は画面のまん中に置き、見出し・色・ボタンは、そのまわりの空いた所へ置きます。すぐ下に、[[周波数の目もり]]を、画面の左はしから右はしまで通してください。'],
    ['ハンドルを押しても、くるくる回るだけで、何も変わらない。', '[[ハンドル]]と、針・波・残りの分を、1つの数（たまった力）でつないでください。1周まわすと力が0.17ふえ、力がある間だけ、針が起き、波が出ます。力は24秒で1へり、0になったら針を左へ戻します。'],
  ],
  recipe:[['たまる力', '1周で0.17。1が、30分ぶん'], ['減る速さ', '1を24秒で（早送り）'], ['針のばね', '1秒に1.7回・減衰比0.42'], ['放送に合う広さ', '前後0.25MHzまで。はっきりさは exp(−(ずれ÷0.28)²)'], ['波', '1秒に190px。高さ34px（スマホ20px）'], ['音', '三角の波。1音0.5秒、0.29秒ごと。音量0.16'], ['目もり', '76から99MHz。日本のFMは、2025年5月から99MHzまで広がった']],
  reduce:'ハンドルは回らず、たまった後の形にすぐ替わります。針の場所・波の形・残りの分・音のボタンは同じです。',
  prompt:`${N_RADIO}HTML・CSS・JavaScript と three.js の1ページで、写真は使いません。
・組み方：[[ラジオ]]をまん中に大きく。左上に見出し、左下に色、右下にハンドルのボタン。すぐ下に、画面いっぱいの[[周波数の目もり]]。目もりは、つまみと、説明の目次を兼ねる。その下の左に、大きな周波数と説明、右に予約。
・色：本体と画面の地を、同じ色みにして、いっしょに替える。朱は針だけ。
・動き：ハンドルをまわすと力がたまり、針が起き、後ろの横線が音の波になって、左右のはしまで出ていく。放送から外れると、ぎざぎざ。力がなくなると止まる。音は、押した時だけ。
・終わり方：予約の欄だけを、名前・色・周波数・届く日の文に替える。
・入れない物：左右2つに分けた商品ページ、太字、角丸のカード。
【中身】
${XS.list(RADIO1)}
【文字】
${XS.list(RADIO2)}
【色】
${XS.list(RADIO3)}
【絵】three.js
${XS.list(RADIO4)}
【動き】
${XS.list(RADIO5)}
【状態】
${XS.list(RADIO6)}`,
  code:`<!-- このまま .html として保存すると動く。「まわす → たまる → 鳴る」を、1つの数 ju でつなぐ -->
<body style="margin:0; background:#a9c4cc; font-family:sans-serif">
<svg id="nami" viewBox="0 0 800 160" width="100%"><path fill="none" stroke="#f8f1e3" stroke-width="3"/><rect x="330" y="35" width="140" height="90" rx="12" fill="#7ba3b0"/></svg>
<button id="mawasu">ハンドルをまわす</button>
<label>周波数 <input id="f" type="range" min="76" max="99" step="0.1" value="84"></label> <output id="n"></output>
<script>
const KYOKU = [[78.5, 150], [84, 104], [89.5, 72], [95, 50]];   // 放送の周波数と、波の長さ
let ju = 0, mawaru = 0, t = 0, mae = 0;                          // ju = たまった力（0〜1）
mawasu.onclick = () => { mawaru += 2; };                         // 1回押すと2周
const zatsu = (x) => Math.sin(x * .31) * Math.sin(x * .83 + 2) + Math.sin(x * 1.7) * .4;
requestAnimationFrame(function frame(now){
  const dt = Math.min(.05, (now - mae) / 1000); mae = now; t += dt;
  if (mawaru > 0){ const a = Math.min(mawaru, dt * 1.6); mawaru -= a; ju = Math.min(1, ju + a * .17); }
  else ju = Math.max(0, ju - dt / 24);
  const F = +f.value, k = KYOKU.reduce((a, b) => Math.abs(b[0] - F) < Math.abs(a[0] - F) ? b : a);
  const au = Math.exp(-(((k[0] - F) / .28) ** 2));               // 1 = 放送に合っている、0 = 雑音だけ
  let d = '';
  for (let x = 0; x <= 800; x += 2){
    const r = Math.abs(x - 400) - t * 190;                       // まん中から左右へ出ていく
    const y = 80 + Math.min(1, ju * 1.6) * 34 * (Math.sin(r / k[1] * 2 * Math.PI) * au + zatsu(r) * (1 - au) * .7);
    d += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1);
  }
  nami.querySelector('path').setAttribute('d', d);
  n.textContent = F.toFixed(1) + 'MHz　' + (ju > 0 ? 'あと' + Math.ceil(ju * 30) + '分' : 'まわすと、鳴ります');
  requestAnimationFrame(frame);
});
</script>`,
});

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
    <div class="shiraberu" data-box>
      <p class="tsu"><label for="ID-h">らくに出る、高い声</label><output class="oh"></output><input type="range" id="ID-h" class="h" min="0" max="${SHIRO.length - 1}"></p>
      <p class="tsu"><label for="ID-l">らくに出る、低い声</label><output class="ol"></output><input type="range" id="ID-l" class="l" min="0" max="${SHIRO.length - 1}"></p>
    </div>
    <p class="kotae"><output></output></p>
    <div class="ba">
      <svg class="nami" aria-hidden="true"></svg>
      <fieldset class="seki"><legend class="sr-only">歌う席</legend>${KOE.map(([n, k], i) => `<label><input type="radio" name="ID-s" value="${i}"><span><b>${n}</b><small>いま${k}人</small></span></label>`).join('')}</fieldset>
      <p class="fuchi u" aria-hidden="true"><output></output></p><p class="fuchi l" aria-hidden="true"><output></output></p>
    </div>
    <p class="erabu"><button type="button" class="oto" aria-pressed="false"><output>音を出して、くらべる</output></button></p>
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
  const P = nar ? 8 : 10, H = 44 * P + (nar ? 16 : 24), T0 = nar ? 8 : 12, Y = (m) => T0 + (84 - m) * P, X0 = nar ? 86 : 214, sv = $('.nami'), nm = $('.nam input'), er = $('.err'), go = $('.go');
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
    stop = S.tween(3.2, (t) => { const near = MX.ease.outCubic(clamp(t / .16)), han = 3 * (1 - MX.ease.inOutSine(clamp((t - .1) / .72))), f = 2 ** (han / 12), ph = t * 210 * (1 - t * .5); if (t >= 1){ still2(); return; }
      SEN[i].setAttribute('d', line(i, near, f, ph)); let d = ''; for (let x = X0; x <= w + 2; x += nar ? 2 : 3) d += (d ? 'L' : 'M') + x + ' ' + (y0 - han * P - sin((x - ph) / L * PI * 2 * f) * A).toFixed(1); jib.setAttribute('d', d); jib.style.opacity = min(near, clamp((1 - t) * 5)); }, (k) => k);
  }
  /* どの席が合うか：その席の高さのうち、らくに出る所の割合 */
  function sug(){ const l = SHIRO[D.l], h = SHIRO[D.h], R = KOE.map((k, i) => ({ i, p:max(0, min(h, k[3]) - max(l, k[2])) / (k[3] - k[2]), c:abs((l + h) / 2 - mid[i]) })); return { R, i:[...R].sort((a, b) => b.p - a.p || a.c - b.c)[0].i }; }

  /* 音：押した時だけ。小さく始める */
  let ac = null, out = null, on = false; const kill = [];
  function ping(f0, f1, sec, gap = 0){ const t = ac.currentTime + .03, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f0, t); if (gap) o.frequency.linearRampToValueAtTime(f1, t + gap); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5, t + .06); g.gain.setValueAtTime(.5, t + sec - .3); g.gain.linearRampToValueAtTime(0, t + sec); o.connect(g).connect(out); o.start(t); o.stop(t + sec + .05); kill.push(o); }
  const hush = () => { kill.splice(0).forEach((o) => { try{ o.stop(); }catch(e){} }); };
  function tone(i, beat){ if (!on) return; hush(); const f = hz(mid[i]); ping(f, f, 3.6); ping(f + (beat ? 7 : 0), f, 3.6, 2.6); }   // 差が1秒に7回から0へ。うなりが、だんだんゆっくりになって消える
  function sound(v){ on = v; $('.oto').setAttribute('aria-pressed', String(v)); $('.oto output').textContent = v ? '音を止める' : '音を出して、くらべる'; if (v && !ac){ ac = new AudioContext(); out = ac.createGain(); out.gain.value = .14; out.connect(ac.destination); S.offs.push(() => { ac.close().catch(() => {}); ac = null; on = false; }); } if (v){ if (ac.state === 'suspended') ac.resume().catch(() => {}); ping(hz(SHIRO[D.l]), 0, 1); setTimeout(() => { if (on && ac) ping(hz(SHIRO[D.h]), 0, 1); }, 1050); } else hush(); }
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
  S.check = () => { D.sent = false; D.name = nm.value = ''; paint(); err(true); }; S.fin = () => { D.name = nm.value = D.name.trim() || '水野 あおい'; err(false); D.sent = true; paint(); }; S.match = match; S.voice = (l, h) => { D.l = l; D.h = h; D.s = null; last = -1; paint(); };
  S.onStep(() => { err(false); if (!S.has('done')) D.sent = false; paint(); if (stop) stop(); still2(); }); paint();
}
const N_GASSHO = '合唱団の見学の募集を、[[声の高さ]]が、そのまま自分の席になる画面にします。';
const GASSHO1 = [
  ['催し', '夕凪町合唱団の見学。見出し「となりの声と、ひとつになる。」。楽譜が読めなくてもよい'],
  ['4つの席', ['ソプラノ 9人：まん中のド（262Hz）から2オクターブ', 'アルト 6人：その下のファ（175Hz）から2オクターブ', 'テノール 4人：1つ低いド（131Hz）から2オクターブ', 'バス 5人：さらに低いミ（82Hz）から2オクターブ']],
  ['縦の位置', '1つの線は、その席の高さのまん中。半音を10px（スマホ8px）として、高い声ほど上。席の名前は、線の左はし'],
  ['つまみ', '「らくに出る、高い声」（はじめはミ 659Hz）と「低い声」（ラ 220Hz）。ドレミの白い鍵盤だけ'],
  ['すすめる席', '席の高さのうち、らくに出る所の割合がいちばん大きい席。「あなたの席は、アルトです。」「アルトの高さの79%が、らくに出ます。」。ほかの席も選べる'],
  ['見学の日', '4月10日・17日・24日（満員）・5月8日。2027年の土曜、18時30分から'],
  ['申しこみ', 'お名前と、ボタン「4月17日に、アルトで見学する」'],
  ['スマホ', '上から、つまみ・席の答え・線・音のボタン・日（2つずつ2段）・名前'],
];
const GASSHO2 = [
  ['書体', '明朝（Hiragino Mincho ProN、なければ Yu Mincho）。字の間を0.06字、行の高さは1.8'],
  ['見出し', '64px・字の間0.1字。2行目を3.2字下げる。スマホは画面の幅の9.3%、0.8字下げ'],
  ['席の名前', '24px、下に「いま6人」を13px。スマホは14.5pxと10.5px'],
  ['席の答え', '32px（スマホ22px）'], ['日', '数字34px、月と日の字は15px'],
];
const GASSHO3 = [
  ['地', '深い青緑 #0f4a50'], ['声の帯・名前の欄', '少し明るい青緑 #1b6168'], ['線・ボタン・選んだ日', 'うすい珊瑚色 #f3b5a2。上の字は #0b3539'], ['文字と、選んだ席の線', '白 #fff1ea'],
  ['選ぶ丸', '選んでいない丸は、わくだけ。選んだ丸は、中まで塗る（席は白、日は #0b3539）'],
];
const GASSHO4 = [
  ['波1つの長さ', '32400÷周波数（px）。上から62・93・124・196px。スマホは17500÷周波数'],
  ['波の高さ', '上下に13px（スマホ8px）。選んだ席は、2人ぶんなので2倍'],
  ['線の太さ', '2.5px。選んだ席は5px'],
];
const GASSHO5 = [
  ['始まり', '自分の線は、選んだ席より半音3つ高い所（30px上、スマホ24px上）に出る。波の細かさは1.19倍'],
  ['合わせる', '3.2秒かけて、同じ高さまで下ろす。席の線には、いつも2本を足した形をかく'],
  ['終わり', '差が0になると、ふくらみが消え、大きな1本になる。自分の線は消す'],
  ['音', '「音を出して、くらべる」を押した後だけ。席の高さの音に、7Hz高い音を重ね、2.6秒で差を0に。全体の音量は0.14。ボタンは「音を止める」に替わる'],
];
const GASSHO6 = [
  ['満員の日', '上の線を点線に、日付と「満員です」を薄い字に。丸も点線で、選べない'],
  ['名前がない', '欄のすぐ下に「お名前が、まだです。当日、入口でお呼びします。」。白い地に、赤 #8f1d0c の字と左の太い線。欄へ移す'],
  ['申しこんだ後', '「4月17日、アルトの席でお待ちしています。」と、来る時刻・場所・持ち物。ボタン「内容を変える」'],
];
IT.gassho = XS.item({
  cls:'mx-x-event-gassho', name:'合唱団の見学の募集：声の高さがそのまま席になり、2つの波が合って1つになる', en:'Choir Open Rehearsal',
  head:['合唱団の見学の募集', '自分の声に合う席をさがして、見学の日を決める'],
  tags:['募集', '明朝', '青緑', '音の波'],
  desc:'合唱団の見学を申しこむ画面です。上にあるほど高い声の、4つの席が線でならびます。自分がらくに出る高さを2つのつまみで決めると、明るい帯が線に重なり、合う席が決まります。席が決まると、自分の波が近づいて、ふくらみがだんだんゆっくりになり、1つの大きな波になります。',
  html:gasshoHTML, build:gassho,
  kata:['画面の縦の位置を、[[くらべたい1つの数]]にする。[[行き先]]を、その位置に、横いっぱいの線で引く。', '自分の答えた範囲を、[[明るい帯]]で線に重ねる。いちばん重なった線をすすめる。', '決まったら、[[自分]]と[[行き先]]のずれが、だんだん0になる動きを見せる。', '申しこんだ後は、[[当日にこまる事]]の答えを書く。'],
  steps:[
    { id:'frame', now:'縦の位置を、声の高さにした。帯が重なった所が、自分の席。', facts:GASSHO1,
      ask:N_GASSHO + '2つのつまみで、らくに出る高い声と低い声を決めます。すぐ下に、いちばん合う席を書きます。その下に、画面の右はしまで通る線を4本、声の高い席から順に、上から下へならべます。線の間は、本当の高さの差に合わせます。つまみで決めた高さは、[[横長の明るい帯]]になって線に重なります。いちばん重なった席が、答えです。下で見学の日と名前を決めます。まず灰色の線と14pxの文字だけで作ってください。',
      mine:'縦の位置＝くらべたい1つの数。背の高さ、標高、辛さの度合いにも使える。',
      uses:[['sound/music', '音域の目安', '4つの席の、低い方と高い方のはしを決める時に見ました。', '.ba'],
        ['sound/music', '音名と周波数', 'つまみの「ラ（220Hz）」は、この計算で出しています。', '.shiraberu'],
        ['ui-components/input', 'スライダー', '高い声と低い声に、1つずつ。動かすと、帯がすぐ伸び縮みします。', '.h']] },
    { id:'type', now:'明朝を、広い字間と余白で。2行目を下げて、声を重ねるように。', facts:GASSHO2,
      ask:'[[静かなホール]]で、最初の声が出る前のような、間のある見出しにします。明朝を大きく、字の間を広くとり、2行目を右へずらして、2つの声が追いかけるように見せます。まわりには、文字を置かない所を広く残してください。次に大きいのは、「あなたの席は、アルトです。」の答えです。',
      mine:'2行のずれ＝その催しの中身（重なる・追いかける・はなれる）を、並べ方で見せる。',
      uses:[['color-typography/typo', '字間（文字の間隔）', '見出しは0.1字。大きい明朝は、少し広げると、ゆっくり読まれます。', 'h3']] },
    { id:'color', now:'深い青緑に、うすい珊瑚色。白は、選んだ席の線と文字だけ。', facts:GASSHO3,
      ask:'明かりを落とした[[客席]]から、歌う人の列を見るような色にします。地は、平らな深い青緑を1色で、光やぼかしは入れません。自分の声の帯だけを、少し明るい青緑にします。線・ボタン・選んだ日は、肌に近い、うすい珊瑚色です。白は、選んだ席の線と、文字だけに使ってください。',
      mine:'地＝その場所の暗さ。目立つ1色＝そこにいる人の色。',
      uses:[['accessibility/color', 'コントラスト比', '青緑の地に、珊瑚色と白。どちらも、小さい字で読める差があるか測りました。', '.seki']] },
    { id:'art', label:'波', now:'まっすぐな線が、音の波に。高い声ほど、波が細かい。', facts:GASSHO4,
      ask:'4本のまっすぐな線を、それぞれの声の[[音の波]]に替えて、高い声ほど細かいことが、見て分かるようにします。波は、同じ形をくり返す、なめらかな曲線（サイン波）で、波1つの長さは、周波数に反比例させます。線の高さと、左の席の名前は、動かしません。選んだ席の波だけを、白く、太く、大きくしてください。SVG の線でかきます。',
      mine:'位置と形の2つで、同じ事を伝える。表の「波1つの長さ」は、「山のけわしさ＝標高÷100」のように書きかえる。',
      uses:[['motion-math/waves', 'sin で揺らす', '波1つの長さを、周波数で割って決めました。1オクターブ高いと、半分の長さです。', '.nami']] },
    { id:'move', now:'自分の波が近づき、ふくらみがゆっくりになって、1つになる。', facts:GASSHO5, at:'.sen.on', show:(S) => S.match(),
      ask:'[[2つの声が合う瞬間]]を、目で見せます。席が決まると、自分の細い波が、少し高い所から下りてきます。2つの高さが少しちがう間は、足した波に、大きい所と小さい所ができます（うなり）。差が小さくなるほど、ふくらみの間が広がり、差が0になると、1本の大きな波になります。波は、見えるように、本物よりずっとゆっくり流してください。',
      mine:'うなり＝2つの物のずれ。表の「半音3つ高い所」は、「3日ずれた所」のように、ずれの大きさに書きかえる。',
      tries:[['もう一度動かす', (S) => S.match()], ['低い声の人', (S) => S.voice(0, 13)], ['高い声の人', (S) => S.voice(14, 26)]],
      uses:[['motion-math/waves', '波を重ねる', '2つの波の、同じ場所の高さを足しただけで、ふくらみが出ます。', '.sen.on'],
        ['motion-signals/sound', '和音の彫刻：ぴったり合うと、形が止まる', '合うと形が落ち着く、という見せ方を、波の線に写しました。', '.nami'],
        ['accessibility/media', '勝手に音を出さない', '音は、押した時だけ。小さく始まり、同じボタンで止まります。', '.oto']] },
    { id:'done', now:'満員の日の見分け、名前がない時の知らせ、申しこんだ後の文を足した。', facts:GASSHO6, open:(S) => S.check(),
      ask:'[[初めて来る人]]が、迷わず当日まで行ける画面にします。満員の日は、色だけでなく、点線と「満員です」の字でも分かるようにします。名前が空なら、受け付けずに、欄のすぐ下へ、何に使うのかも書いた知らせを出し、欄へ移します。申しこんだら、名前の欄を、来る時刻・場所・持ち物に替えてください。波と帯は、そのまま残します。',
      mine:'申しこんだ後の文＝当日、その人が最初にこまる事への答え。',
      changes:[['満員の日', '.hi .off', '点線と、薄い字'], ['名前の知らせ', '.err', '欄のすぐ下に、理由も', (S) => S.check()], ['申しこんだ後', '.ato', '時刻・場所・持ち物', (S) => S.fin()]],
      tries:[['空のまま押してみる', (S) => S.check(), '.err'], ['申しこんだ後を見る', (S) => S.fin(), '.ato']],
      uses:[['ux-writing/basics', '明確', '「当日、入口でお呼びします」と、名前を書く理由を先に伝えました。', '.err']] },
  ],
  fixes:[
    ['4つのパートが、アイコン付きの4枚のカードになった。', 'カードにしないでください。[[4つの席]]は、画面の右はしまで通る4本の線にします。線の縦の位置を、本当の声の高さに合わせ（半音が10px）、その上に、自分の声の高さを1つの帯で重ねてください。'],
    ['波が、同じ形のまま横へ流れるだけで、合ったかどうか分からない。', '[[2本の波]]を、同じ速さの飾りにしないでください。自分の波を1.19倍細かくして始め、3.2秒で1倍にします。席の線には、2本の高さを足した形をかき、ふくらみが消えて、1本の大きな波で終わらせてください。'],
  ],
  recipe:[['音の高さから周波数', '440×2の(番号−69)÷12乗。まん中のドが60番'], ['線の高さ', '半音10px（スマホ8px）'], ['波1つの長さ', '32400÷周波数（スマホ17500）px'], ['始まりのずれ', '半音3つ＝周波数で1.19倍'], ['うなりの回数', '2つの音の周波数の差と同じ。7Hzちがえば、1秒に7回'], ['合わせる時間', '画面3.2秒、音2.6秒'], ['色', '青緑 #0f4a50 と #1b6168、珊瑚 #f3b5a2、白 #fff1ea']],
  reduce:'波は流れず、選んだ席の線が、すぐ白く大きな波になります。帯・席の答え・音のボタンは同じです。',
  prompt:`${N_GASSHO}HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：見出しの下に、つまみを2つ。そのすぐ下に、いちばん重なった席の答え。その下に、画面の右はしまで通る線を4本、声の高い席から上から下へ。線の間は、本当の高さの差。つまみで決めた、らくに出る高さが、[[横長の明るい帯]]になって線に重なる。その下に、見学の日と名前。
・見出し：明朝を大きく、字の間を広く、2行目を右へずらす。まわりを広くあける。
・動き：席が決まると、自分の波が少し高い所から下りてきて、うなりがゆっくりになり、1本の大きな波になる。音は、押した時だけ。
・終わり方：名前の欄を、来る時刻・場所・持ち物の文に替える。
・入れない物：カードの列、光やぼかし、音符の飾り。
【中身】
${XS.list(GASSHO1)}
【文字】
${XS.list(GASSHO2)}
【色】
${XS.list(GASSHO3)}
【波】SVG の線
${XS.list(GASSHO4)}
【動き】
${XS.list(GASSHO5)}
【状態】
${XS.list(GASSHO6)}`,
  code:`<!-- このまま .html として保存すると動く。2つの波を足すと、うなりが出て、差が0になると1本になる -->
<body style="margin:0; background:#0f4a50">
<svg viewBox="0 0 900 160" width="100%"><path id="futari" fill="none" stroke="#fff1ea" stroke-width="5"/><path id="jibun" fill="none" stroke="#f3b5a2" stroke-width="2.5"/></svg>
<button id="awaseru">声を合わせる</button>
<script>
const SEKI = 65, hz = (m) => 440 * 2 ** ((m - 69) / 12);   // 65番 = アルトのまん中のファ
const L = 32400 / hz(SEKI), Y = 95, HAN = 10;               // 波1つの長さ、席の線の高さ、半音の高さ
function kaku(zure, susumu, owari){                          // zure = 半音いくつ分、高いか
  const f = 2 ** (zure / 12); let a = '', b = '';
  for (let x = 0; x <= 900; x += 3){
    const p = (x - susumu) / L * 2 * Math.PI, seki = Math.sin(p), jibun_ = Math.sin(p * f), c = x ? 'L' : 'M';
    a += c + x + ' ' + (Y - (seki + jibun_) * 13).toFixed(1);             // 2人を足した波
    b += c + x + ' ' + (Y - zure * HAN - jibun_ * 13).toFixed(1);         // 自分だけの波
  }
  futari.setAttribute('d', a); jibun.setAttribute('d', owari ? '' : b);
}
awaseru.onclick = () => {
  const t0 = performance.now();
  requestAnimationFrame(function frame(now){
    const t = Math.min(1, Math.max(0, now - t0) / 3200), k = Math.min(1, Math.max(0, (t - .1) / .72));
    kaku(3 * (1 + Math.cos(k * Math.PI)) / 2, t * 210 * (1 - t / 2), t === 1);
    if (t < 1) requestAnimationFrame(frame);
  });
};
kaku(0, 0, true);
</script>`,
});

/* ---------- 結び目の展覧会 ---------- 1本のひもが、3つの結び目を通って、入場券の穴へ入る。順路も、時刻も、人数も、同じひも */
/* 結び目の形：通る点を順に書き、なめらかにつなぐ。止め結びと8の字結びは、交わるたびに、上・下・上・下とかわる */
const NUSHI = {   // 結び目1つの、通る点（単位は、ひもの太さの約2.3倍）
  tome:[[-2.9, 0], [-1.8, .02], [-.8, .02], [.25, -.04], [1.2, -.32], [1.6, -1.1], [1.15, -1.8], [.2, -2.05], [-.75, -1.75], [-1.12, -1], [-.95, -.1], [-.6, .72], [0, .82], [.32, .1], [.75, -.62], [1.62, -.74], [2.05, -.42], [2.5, -.06], [2.9, 0]],
  hachi:[[-3.1, 0], [-2.2, 0], [-1.1, .1], [0, .52], [1.2, 1], [2, .72], [2.28, 0], [1.98, -.72], [1.2, -1], [.5, -.5], [0, 0], [-.5, .5], [-1.2, 1], [-1.98, .72], [-2.28, 0], [-2, -.72], [-1.2, -1], [0, -.52], [1.1, -.1], [2.2, 0], [3.1, 0]],
  hon:[[-3.2, -.5], [-1.3, -.5], [1, -1.1], [2.3, 0], [1, 1.1], [-1.3, .5], [-3, .8]],   // 左から来るひも。右から来るひもは、左右を返した形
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

const TENJI = [['止め結び', '1本のひもに、こぶを1つ。糸の先が、針の穴から抜けないように。'], ['8の字結び', '止め結びより大きいこぶで、ほどきやすい。船やがけで、つなが抜けるのを止めてきた。'], ['本結び', '2本のひもの、はしとはしをつなぐ。包帯や小包に。体重をかける所には、使いません。']];
const HIDUKE = [['11月3日', '水・祝'], ['11月7日', '日'], ['11月13日', '土'], ['11月28日', '日']];   // 2027年
const JIKAN = [['10:00', 8], ['11:30', 6], ['13:00', 2], ['14:30', 0], ['16:00', 5]];   // 時刻, あと何人
const RYOKIN = 600, NIN = 4;

const musubiHTML = `
  <header data-box><p>海辺の民具館　<b>「結び目」の展覧会</b></p><p>2027年11月3日（水・祝）から28日（日）</p></header>
  <h3><span>ほどける</span><span>ように、</span><span>結ぶ。</span></h3>
  <form novalidate>
    <div class="michi"><svg class="himo" aria-hidden="true"></svg><ol>${TENJI.map(([n, t], i) => `<li class="h${i}"><small>第${i + 1}室</small><b>${n}</b><span>${t}</span></li>`).join('')}</ol></div>
    <div class="ken" data-box>
      <fieldset class="toki"><legend>時刻の穴に、ひもを通す</legend><div>${JIKAN.map(([t, n], i) => `<label${n ? '' : ' class="off"'}><input type="radio" name="ID-t" value="${i}"${n ? '' : ' disabled'}><b>${t}</b><small>${n ? `<span>あと</span><span>${n}人</span>` : '満員'}</small><i></i></label>`).join('')}</div></fieldset>
      <svg class="mae" aria-hidden="true"></svg>
      <div class="ninzu"><button type="button" class="heru" aria-label="1人へらす">−</button><p><output></output></p><button type="button" class="fuyasu" aria-label="1人ふやす">＋</button><p class="koe">1人ふえるたびに、結び目が1つふえます</p><p class="err" hidden></p></div>
      <div class="migi">
        <fieldset class="hi"><legend>行く日</legend>${HIDUKE.map(([d, y], i) => `<label><input type="radio" name="ID-d" value="${i}"><span>${d}<small>（${y}）</small></span></label>`).join('')}</fieldset>
        <div class="shime"><p class="kei"><output></output></p><button type="submit" class="go"><output></output></button></div>
        <div class="ato" hidden tabindex="-1"><p class="ok"></p><p class="uti"></p><button type="button" class="back">結びなおす</button></div>
      </div>
    </div>
  </form>
  <footer><p>館も展覧会も、架空です。結び方は、本当にある物です。</p></footer>`;

function musubi(S){
  const { $, $$, w, nar, data } = S, D = Object.assign(data, { t:data.t ?? 1, d:data.d ?? 1, n:data.n || 2 }), u = 'm' + (++uid); ids(S.root, u);
  const T = nar ? 13 : 26, U = nar ? min(29, (w - 96) / 6.6) : 60, W = nar ? 11 : 18, Ut = W * (nar ? .92 : .95), Ul = W * (nar ? 1.8 : 1.7), GAP = nar ? 50 : 70, r = nar ? 34 : 88, ROW = nar ? [84, 300, 520, 722] : [170, 450, 712, 900], H = nar ? 758 : 950, LX = nar ? 14 : 58, RX = w - LX;
  const sv = $('.himo'), mae = $('.mae'), er = $('.err'), go = $('.go'); $('.michi').style.height = H + 'px'; sv.setAttribute('viewBox', `0 0 ${w} ${H}`);
  const art = () => S.has('art');
  /* ひもを1本かく：地の色のふち → ひもの色 → よりの筋。交わる所だけ、上になる方を、もう1度かく */
  const dd = (P) => 'M' + P.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  function suji(P, a, b, t){ let d = ''; const g = max(2, round(t * .42 / 4)); for (let i = Math.ceil(max(1, a) / g) * g; i < min(P.length - 1, b); i += g){ const x = P[i + 1][0] - P[i - 1][0], y = P[i + 1][1] - P[i - 1][1], l = hypot(x, y) || 1, tx = x / l * t * .26, ty = y / l * t * .26, nx = -y / l * t * .46, ny = x / l * t * .46; d += `M${(P[i][0] - nx - tx).toFixed(1)} ${(P[i][1] - ny - ty).toFixed(1)}L${(P[i][0] + nx + tx).toFixed(1)} ${(P[i][1] + ny + ty).toFixed(1)}`; } return d; }
  const kaku = (P, c, t, a = 0, b = P.length) => { const d = dd(P.slice(max(0, a), b)); return (a || b < P.length ? `<path class="fuchi" d="${d}" stroke-width="${art() ? t * (t > 15 ? 1.3 : 1.38) : nar ? 7 : 11}"/>` : '') + `<path class="${c}" d="${d}" stroke-width="${art() ? t : 2}"/>` + (art() ? `<path class="suji" d="${suji(P, a, b, t)}" stroke-width="${max(1.2, t * .085)}"/>` : ''); };
  const ue = (P, c, t, i, s, stop = 1e9) => { const k = art() ? round((t * .62 / max(.42, s) + 3) / 4) : nar ? 2 : 3; return i - k > stop ? '' : kaku(P, c, t, i - k, min(i + k + 1, stop)); };
  const magari = (x, y0, y1, dir) => [[x - dir * r, y0], [x - dir * r * .45, y0 + r * .1], [x - dir * r * .1, y0 + r * .45], [x, y0 + r], [x, (y0 + y1) / 2], [x, y1 - r], [x - dir * r * .1, y1 - r * .45], [x - dir * r * .45, y1 - r * .1], [x - dir * r, y1]];
  const KX = nar ? [w / 2, w / 2, w / 2] : [w * .27, w * .62, w * .36], Uh = U * (nar ? 1 : 1.02);
  const kuro = sen([[-30, ROW[0]], ...oku(NUSHI.tome, KX[0], ROW[0], U), ...magari(RX, ROW[0], ROW[1], 1), ...oku(NUSHI.hachi, KX[1], ROW[1], Uh, -1), ...magari(LX, ROW[1], ROW[2], -1), ...oku(NUSHI.hon, KX[2], ROW[2] + .5 * Uh, Uh)]);
  const aoAt = (x) => sen([...oku(NUSHI.hon, KX[2], ROW[2] + .5 * Uh, Uh, -1).reverse(), ...magari(RX, ROW[2], ROW[3], 1), ...(RX - r - x > 60 ? [[(RX - r + x + 30) / 2, ROW[3]]] : []), [x + 26, ROW[3]], [x + 7, ROW[3] + 8], [x, ROW[3] + 30], [x, H + 60]]);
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
    mae.innerHTML = kaku(Q, 'ao', W) + C.map(([i, s]) => i < stop ? ue(Q, 'ao', W, i, s, stop) : '').join('');
  }
  const spX = S.spring({ x:0, hz:2.2, z:.5 }, (v) => { X = v; mk(); ao(v + ($('.ken').offsetLeft)); }), spS = S.spring({ x:Ut, hz:2.8, z:.38 }, (v) => { size = v; mk(); });
  let tw = null, busy = false; const fin = () => { if (tw){ const f = tw; tw = null; f(); } };
  function ninzu(n){   // 1人ふえる：ひもの先が輪をくぐり（0.6秒）、引かれて締まる
    n = clamp(n, 1, NIN); if (n === D.n) return; fin(); const plus = n > D.n, at = document.activeElement; D.n = n; er.hidden = true; paint(); if (at && at.disabled && S.root.contains(at)) $(plus ? '.heru' : '.fuyasu').focus({ preventScroll:true });   // はしまで来て押せなくなったら、もう片方へ
    if (!S.has('move') || S.still){ shown = n; size = Ut; reveal = 1; spS.set(Ut); mk(); return; }
    if (plus){ shown = n; spS.set(Ul); reveal = 0; tw = S.tween(.62, (k) => { reveal = MX.ease.inOutSine(k); mk(); if (k >= 1){ tw = null; reveal = 1; spS.to(Ut); } }, (k) => k); }
    else { shown = n + 1; spS.set(Ut); tw = S.tween(.34, (k) => { size = lerp(Ut, Ul, min(1, k * 2.2)); reveal = 1 - MX.ease.inQuad(k); if (k >= 1){ tw = null; shown = n; size = Ut; reveal = 1; } mk(); }, (k) => k); }
  }
  function toki(i, now){ D.t = i; er.hidden = true; paint(); now ? spX.set(hx(i)) : spX.to(hx(i)); }

  function paint(){
    const t = JIKAN[D.t], d = HIDUKE[D.d]; $('.ninzu output').textContent = D.n + '人'; $('.heru').disabled = !!D.sent || D.n <= 1; $('.fuyasu').disabled = !!D.sent || D.n >= NIN;
    $$('.toki input').forEach((x) => { x.checked = +x.value === D.t; x.disabled = !!D.sent || !JIKAN[+x.value][1]; }); $$('.hi input').forEach((x) => { x.checked = +x.value === D.d; x.disabled = !!D.sent; });
    $('.kei output').innerHTML = `<b>${yen(D.n * RYOKIN)}</b><small>1人${RYOKIN}円 × ${D.n}人</small>`; go.firstChild.textContent = `${D.n}人分の入場券を作る`; $('.shime').hidden = !!D.sent; $('.ato').hidden = !D.sent;
    if (D.sent){ $('.ok').textContent = `${d[0]}（${d[1]}）${t[0]}、${D.n}人。`; $('.uti').textContent = `入口で、この券を見せてください。結び目${D.n}つが、${D.n}人の印です。お代${yen(D.n * RYOKIN)}は、当日どうぞ。`; }
  }
  function err(){ const t = JIKAN[D.t], m = D.n > t[1] ? `${t[0]}に入れるのは、あと${t[1]}人です。人数をへらすか、ほかの時刻の穴へ通してください。` : ''; er.textContent = m; er.hidden = !m; return m; }
  S.on('.fuyasu', 'click', () => { ninzu(D.n + 1); S.say(`${D.n}人、${yen(D.n * RYOKIN)}`); }); S.on('.heru', 'click', () => { ninzu(D.n - 1); S.say(`${D.n}人、${yen(D.n * RYOKIN)}`); });
  S.on('.toki input', 'change', (e) => toki(+e.target.value)); S.on('.hi input', 'change', (e) => { D.d = +e.target.value; paint(); });
  S.on('form', 'submit', (e) => { e.preventDefault(); if (!S.has('done')) return; if (err()){ $('.heru').focus(); return; } D.sent = true; paint(); $('.ato').focus({ preventScroll:true }); });
  S.on('.back', 'click', () => { D.sent = false; paint(); $('.fuyasu').focus({ preventScroll:true }); });
  S.tie = () => { if (D.sent) return; fin(); D.n = shown = max(1, D.n - 1); ninzu(D.n + 1); }; S.move = () => { if (!D.sent) toki({ 1:4, 4:0, 0:2, 2:1 }[D.t] ?? 1); }; S.fin = () => { if (D.n > JIKAN[D.t][1]) toki(1, true); er.hidden = true; D.sent = true; paint(); }; S.many = () => { D.sent = false; D.n = shown = 3; toki(2); err(); };
  S.onStep(() => { fin(); er.hidden = true; if (!S.has('done')) D.sent = false; paint(); place(); g0.innerHTML = kSvg(); toki(D.t, true); }); paint();
}
const N_MUSUBI = '結び目の展覧会を、[[1本のひも]]を目でたどれば、入場券まで着く画面にします。';
const MUSUBI1 = [
  ['催し', '海辺の民具館「結び目」の展覧会。2027年11月3日（水・祝）から28日（日）。見出し「ほどけるように、結ぶ。」。いちばん下に「館も展覧会も、架空です。結び方は、本当にある物です。」'],
  ['3つの展示室', TENJI.map(([n, t], i) => `第${i + 1}室「${n}」：${t}`)],
  ['結び目の場所', '横は約300pxと大きく、左から27%・62%・36%。説明は、ひものすぐ下の空いた所。スマホは3つともまん中'],
  ['時刻の穴', '10:00（あと8人）・11:30（6人）・13:00（2人）・14:30（満員）・16:00（5人）。ひもは、はじめから11:30に通しておく'],
  ['人数', '− と ＋ で1人から4人。はじめは2人。1人600円'],
  ['行く日', '11月3日（水・祝）・7日（日）・13日（土）・28日（日）。はじめは7日'],
  ['ボタン', '「2人分の入場券を作る」。上に「1,200円」'],
  ['券の並び', '左に、横1列の穴と、たれ下がるひも。その下に人数。右に、日・値段・ボタン'],
  ['スマホ', '券は上から、時刻と穴・人数・値段・日'],
];
const MUSUBI2 = [
  ['書体', 'Hiragino Kaku Gothic ProN、なければ Yu Gothic。見出しは800（太い）、本文は500'],
  ['見出し', '52pxで1行、字の間を0.46字。スマホは画面の幅の14.6%で3行、0.3字'],
  ['結び目の名前', '25px・字の間0.24字。スマホは19px'],
  ['券の数字', '値段34px、人数30px、時刻20px（スマホ15px）'],
];
const MUSUBI3 = [
  ['地', '生成りの麻 #e4d8be'], ['券', '明るい生成り #f8f2e3'], ['文字・1本目のひも・穴', '墨 #211e1a。穴のふちは #b9a67c'], ['2本目のひも・ボタン', '藍 #234a86'],
];
const MUSUBI4 = [
  ['ひもの太さ', '26px（スマホ13px）。券の上では18px（スマホ11px）で、止め結びを縦むきに'],
  ['よりの筋', 'ひもに、ななめの短い線を同じ間かくで。#f0e6cf を半分すかす'],
  ['交わる所', '上のひもを、もう1度かく。その前に、ひもの1.3倍の太さの地の色で、両わきにすき間を作る'],
  ['形のかき方', '下の点は（横,縦）で、下がプラス。1を60px（スマホ29px）にし、順になめらかな曲線（Catmull-Rom）でつなぐ'],
  ['止め結び', '(-2.9,0) (-0.8,0) (1.2,-0.3) (1.6,-1.1) (1.2,-1.8) (0.2,-2) (-0.7,-1.7) (-1.1,-1) (-0.6,0.7) (0,0.8) (0.8,-0.6) (1.6,-0.7) (2.9,0)。たどると、上・下・上・下・上・下。交わる所は3つ'],
  ['8の字結び', '(-3.1,0) (-1.1,0.1) (1.2,1) (2.3,0) (1.2,-1) (-1.2,1) (-2.3,0) (-1.2,-1) (1.1,-0.1) (3.1,0)。同じように、上と下がかわるがわる。交わる所は4つ'],
  ['本結び', '左のひもは (-3.2,-0.5) (-1.3,-0.5) (1,-1.1) (2.3,0) (1,1.1) (-1.3,0.5) (-3,0.8)。右のひもは、横のプラスとマイナスを逆にした形。左のひもをたどると、上・下・上・上・下・上。交わる所は6つ'],
  ['麻の地', '縦と横に、3pxごとの、うすい1pxの線'],
];
const MUSUBI5 = [
  ['1人ふえる', 'ひもの先が0.62秒で、ゆるい輪をくぐる。輪は、締まった形の約1.8倍（スマホ約2倍）'],
  ['締まる', '1秒に2.8回・減衰比0.38のばねで、小さく締まる。上のはしは動かさない'],
  ['1人へる', '0.34秒で、逆にほどける'],
  ['時刻を替える', '青いひもが、新しい穴まで横へ動く。1秒に2.2回・減衰比0.5'],
];
const MUSUBI6 = [
  ['満員の穴', '黒い穴でなく、点線の丸。選べない'],
  ['人数が多い', '「13:00に入れるのは、あと2人です。人数をへらすか、ほかの時刻の穴へ通してください。」'],
  ['知らせの形', '人数のボタンのすぐ下。赤 #9a1f10 の字とわく。いまいる所を、− のボタンへ移す'],
  ['作った後', '「11月7日（日）11:30、2人。」と、入口ですること・お代。ボタン「結びなおす」'],
];
IT.musubi = XS.item({
  cls:'mx-x-event-musubi', name:'結び目の展覧会：1本のひもが順路になり、入場券では人数だけ結び目が締まる', en:'Knot Exhibition',
  head:['結び目の展覧会', '日と時刻と人数を決めて、入場券を作る'],
  tags:['展覧会', 'ひも', '生成りと藍', 'SVG'],
  desc:'展覧会の入場券を作る画面です。左はしから入ったひもが、3つの展示室の結び目を通って下り、本結びで青いひもにつながって、入場券の時刻の穴へ入ります。人数を1人ふやすと、ひもの先が輪をくぐり、引かれて、結び目が1つ締まります。結び目の数が、人数の印です。',
  html:musubiHTML, build:musubi,
  kata:['[[1本の長い物]]を、上から下まで切らずに通し、見る順番にする。', '途中の[[目立つ所]]ごとに、説明を1つ、すぐ横に置く。', 'その先を、いちばん下の[[申しこみの紙]]の、選んだ所へつなげる。', '数が1つふえるたびに、[[同じ物が1つ]]、手で作るように、できあがる。'],
  steps:[
    { id:'frame', now:'1本のひもを、順路にした。結び目3つが展示室、行き先が入場券。', facts:MUSUBI1,
      ask:N_MUSUBI + 'ひもは左はしから入り、右で折り返し、左で折り返して、下りていきます。途中の[[3つの結び目]]が、3つの展示室です。3つめで青いひもにつながり、その先が、いちばん下の[[入場券]]の、選んだ時刻の穴へ入ります。穴から出たひもには、人数と同じ数の結び目がならびます。まず、ひもは細い線1本、ほかは14pxの文字だけで作ってください。',
      mine:'ひも＝見る順番。結び目＝止まって見る所。川と橋、線路と駅でもできる。',
      uses:[['ui-components/input', '数量ステッパー', '1人から4人なので、打ちこまずに − と ＋ で。', '.ninzu']] },
    { id:'type', now:'太いゴシックを、字の間を広くあけて、1字ずつ置いた。', facts:MUSUBI2,
      ask:'見出しを、[[ひもに通した玉]]のように、1字ずつ、間をあけてならべます。太いゴシックを、画面の左はしから右はしまで届くように、広い字の間で1行に置いてください。結び目の名前も、同じ広い間にそろえます。説明の文は、読みやすいように、ふつうの間に戻します。券の中では、値段と人数の数字を、大きくします。',
      mine:'字の間＝題材のリズム。広げるのは、短い言葉だけ。',
      uses:[['color-typography/typo', '字間（文字の間隔）', '見出しは0.46字も広げ、本文は0.08字に。差があるので、わざとだと伝わります。', 'h3']] },
    { id:'color', now:'生成りの麻に、墨のひもと藍のひも。色は、この3つ。', facts:MUSUBI3,
      ask:'[[染める前の麻布]]の上に、ひもを2本置いた色にします。地は生成り、1本目のひもと文字は墨、2本目のひもは藍です。藍は、見る人が決める所の色にして、選んだ時刻とボタンにも使います。本結びで墨から藍に替わるので、「見る所」から「決める所」へ移ったことが、色でも分かるようにしてください。',
      mine:'2本目の色＝お客さんが手を動かす所だけの色。',
      uses:[['color-typography/wairo', '生成り色', '漂白していない布の色。白より落ち着き、墨と藍がきれいに見えます。', '.michi'],
        ['color-typography/wairo', '藍色', '青いひもと、決める所の色。', '.go']] },
    { id:'art', label:'ひも', now:'線が、よりの見えるひもに。交わる所の上下も、本物どおり。', facts:MUSUBI4,
      ask:'細い線を、[[手でほどけそうなひも]]に替えます。ひもは太く、ななめのよりの筋を入れます。結び目は、交わる所の上と下が、本当の結び方どおりでなければいけません。上を通るひもを、後からかき、両わきに地の色の細いすき間を入れて、どちらが上かを見せてください。順番は、表のとおりです。画像は使わず、SVG の線でかきます。',
      mine:'上下の順番＝知っている人が、まちがいに気づく所。表の「止め結び」は、「平編み：1目ごとに、上・下」のように書きかえる。形が座標で書けない時は、写真か手がきの図を見せて頼む。',
      uses:[['motion-3d/form', '本結びが締まる：引くほど、輪がたがいを締める', '輪が2つ、向かい合ってかみ合う形を、平らな絵に写しました。', '.himo']] },
    { id:'move', now:'＋を押して、ひもの下を見る。先が輪をくぐり、引かれて締まる。', facts:MUSUBI5, at:'.ninzu', show:(S) => S.tie(),
      ask:'[[1人ふえた]]ことを、結び目が1つ締まる動きで伝えます。＋を押すと、ひもの先がのびて、ゆるい輪をくぐります。そのまま上へ引かれて、小さく締まり、少し行きすぎて止まります。−では、いちばん下の1つだけが、逆にほどけます。ほかの結び目は動かしません。時刻を替えた時は、青いひもが、新しい穴まで横へ動きます。',
      mine:'1つふえる＝その題材で、1つ作る手の動き。表の「輪をくぐる」は、「紙を半分に折る」のように書きかえる。',
      tries:[['もう一度動かす', (S) => S.tie()], ['ほかの時刻へ通す', (S) => S.move(), '.toki']],
      uses:[['web-design/anim', '線を描く（パス描画）', 'ひもの先が進む動きは、線を先から少しずつかく方法です。', '.toki'],
        ['motion-math/spring', '減衰比', '0.38。きゅっと締まって、少しだけ戻ります。', '.toki']] },
    { id:'done', now:'満員の穴、人数が多すぎる時の知らせ、できた券を足した。', facts:MUSUBI6, open:(S) => S.many(),
      ask:'[[入れない時刻]]の券を、作ってしまわない画面にします。満員の時刻は、穴をふさいで、点線の丸にします。残りより人数が多い時は、作らずに、直し方を、人数のボタンのすぐ下に書きます。直したら消します。券ができたら、値段の所を、日・時刻・人数と、入口ですることに替えてください。',
      mine:'ふさがった穴＝選べない理由が、形で分かること。',
      changes:[['満員の穴', '.toki .off', '点線の丸で、ふさがっている'], ['人数の知らせ', '.err', '直し方を2つ', (S) => S.many()], ['できた券', '.ato', '入口ですることまで', (S) => S.fin()]],
      tries:[['人数をこえてみる', (S) => S.many(), '.err'], ['できた券を見る', (S) => S.fin(), '.ato']],
      uses:[['ux-writing/errors', '責めない言い方', '「人数が不正です」でなく、「あと2人です」と直し方を書きました。', '.err']] },
  ],
  fixes:[
    ['ひもは背景のかざりになり、3つの展示室が、横ならびの3枚のカードになった。', 'カードと、背景の絵をやめてください。画面にあるのは、[[1本のひも]]だけです。左右に折り返して下りる途中に結び目を3つ作り、説明は、ひものすぐ下に置きます。ひもの先は、[[入場券]]の選んだ時刻の穴で終わらせてください。'],
    ['結び目が、輪を重ねただけの絵で、引くとほどけてしまう形だった。', '交わる所を1つずつ、上と下に分けてください。[[止め結びと8の字結び]]は、ひもをたどると、上と下がかならずかわるがわるになります。本結びは、左のひもをたどって、上・下・上・上・下・上です。上のひもを後からかき、両わきにすき間を入れます。'],
  ],
  recipe:[['ひも', '太さ26px（スマホ13px）。なめらかにつないだ点を、4pxごとに取る'], ['よりの筋', '太さの0.42倍の間かく'], ['交わる所のすき間', '太さの1.3倍の線を、地の色で先にかく'], ['結ぶ時間', '0.62秒で輪をくぐる'], ['締まるばね', '1秒に2.8回・減衰比0.38'], ['券の上の間', '結び目1つに70px（スマホ50px）'], ['色', '生成り #e4d8be と #f8f2e3、墨 #211e1a、藍 #234a86']],
  reduce:'輪をくぐる動きはなく、締まった結び目が、すぐ1つふえます。ひもの場所と値段も、すぐ替わります。',
  prompt:`${N_MUSUBI}HTML・CSS・JavaScript と SVG の1ページで、外部の画像は使いません。
・組み方：太いひもが左はしから入り、右、左と折り返して下りる。途中の[[3つの結び目]]が、3つの展示室。3つめの本結びで藍のひもにつながり、いちばん下の[[入場券]]の、選んだ時刻の穴へ入る。穴から出たひもに、人数と同じ数の止め結びがならぶ。
・見出し：太いゴシックを、広い字の間で、画面の左右いっぱいに1行。
・動き：1人ふやすと、ひもの先がゆるい輪をくぐり、引かれて締まる。へらすと、逆にほどける。時刻を替えると、ひもが次の穴へ動く。
・終わり方：値段の所を、日・時刻・人数と、入口ですることに替える。
・入れない物：背景のかざりの絵、3枚のカード、写真。
【中身】
${XS.list(MUSUBI1)}
【文字】
${XS.list(MUSUBI2)}
【色】
${XS.list(MUSUBI3)}
【ひも】SVG の線
${XS.list(MUSUBI4)}
【動き】
${XS.list(MUSUBI5)}
【状態】
${XS.list(MUSUBI6)}`,
  code:`<!-- このまま .html として保存すると動く。止め結びを1つ、上下を正しくかいて、締める -->
<body style="margin:0; background:#e4d8be">
<svg id="e" viewBox="-200 -170 400 260" width="100%" height="320" fill="none"></svg>
<button id="musubu">結ぶ／ゆるめる</button>
<script>
// 止め結びが通る点。順になめらかにつなぐ
const P = [[-3.6, 0], [-1.8, .02], [-.8, .02], [.25, -.04], [1.2, -.32], [1.6, -1.1], [1.15, -1.8], [.2, -2.05], [-.75, -1.75], [-1.12, -1], [-.95, -.1], [-.6, .72], [0, .82], [.32, .1], [.75, -.62], [1.62, -.74], [2.05, -.42], [2.5, -.06], [3.6, 0]];
const T = 20, S = [];
for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 20; k++){
  const [a, b, c, d] = [P[i - 1] || P[i], P[i], P[i + 1], P[i + 2] || P[i + 1]], t = k / 20;
  S.push([0, 1].map((q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3)));
}
// 自分と交わる所をさがす
const KOTEN = [];
for (let i = 0; i < S.length - 1; i++) for (let j = i + 8; j < S.length - 1; j++){
  const [x, y] = S[i], [X, Y] = S[j], a = S[i + 1][0] - x, b = S[i + 1][1] - y, c = S[j + 1][0] - X, d = S[j + 1][1] - Y, D = a * d - b * c;
  const t = ((X - x) * d - (Y - y) * c) / D, s = ((X - x) * b - (Y - y) * a) / D;
  if (t >= 0 && t < 1 && s >= 0 && s < 1) KOTEN.push([i, j]);
}
// たどる順に、上・下・上・下。上になる方だけを集める
const UE = KOTEN.flat().sort((a, b) => a - b).filter((v, k) => k % 2 === 0);
function kaku(u){   // u = 輪の大きさ
  const d = (a, b) => 'M' + S.slice(Math.max(0, a), b).map(([x, y]) => (x * u).toFixed(1) + ' ' + (y * u).toFixed(1)).join('L');
  const n = Math.round(T * .9 / u * 14);
  e.innerHTML = \`<path d="\${d(0, S.length)}" stroke="#211e1a" stroke-width="\${T}"/>\` + UE.map((i) =>
    \`<path d="\${d(i - n, i + n)}" stroke="#e4d8be" stroke-width="\${T * 1.3}"/><path d="\${d(i - n - 1, i + n + 1)}" stroke="#211e1a" stroke-width="\${T}"/>\`).join('');
}
// ばね：1秒に2.8回、減衰比0.38
let u = 60, v = 0, to = 60, mae = 0; const w = 2 * Math.PI * 2.8;
musubu.onclick = () => { to = to === 60 ? 32 : 60; };
requestAnimationFrame(function frame(now){
  const dt = Math.min(.03, (now - mae) / 1000); mae = now;
  v += (w * w * (to - u) - 2 * .38 * w * v) * dt; u += v * dt;
  kaku(u); requestAnimationFrame(frame);
});
</script>`,
});

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'event', label:'催しと告知', icon:'※',
  intro:'いつ・どこで・何をするかを知らせて、申しこみまで進む<b>告知の画面</b>です（中身はすべて架空）。',
  sections:[{ title:'', items:pick('sai', 'radio', 'gassho', 'musubi') }] }));
VD.annotate(TABS, {
  [IT.sai.name]:{ verify:'学校・出し物・時刻は架空です。日付の曜日は計算で確かめ、出し物のすべての組み合わせの「かさなり」が、歩く5分もふくめて正しく出ることを確かめました。' },
  [IT.radio.name]:{ checked:'2026-12-24', source:[['総務省のFM放送の案内', 'https://www.soumu.go.jp/menu_seisaku/ictseisaku/housou_suishin/fm-seibi.html']], verify:'商品・放送・鳴る時間は架空です。目もりの範囲（76〜99MHz）だけは、総務省の案内にある、2025年5月19日からのFMの周波数帯に合わせました。実際の放送局の周波数ではありません。' },
  [IT.gassho.name]:{ checked:'2026-12-24', source:[['Wikipedia「Voice type」（英語）', 'https://en.wikipedia.org/wiki/Voice_type']], verify:'合唱団は架空です。4つの席の高さは、資料にある目安の2オクターブで、声には個人差があります。うなりの回数が2つの周波数の差になることは、高校物理の教科書（ウィキブックス）でも確かめました。画面の波は、見えるように遅くしています。' },
  [IT.musubi.name]:{ checked:'2026-12-24', source:[['Wikipedia「Reef knot」（英語）', 'https://en.wikipedia.org/wiki/Reef_knot']], verify:'館と展覧会は架空です。3つの結び目は、かいた線の上下から計算して、本当にその結び方になっていること（本結びは、まちがえやすい「たて結び」でないこと）を確かめました。使い道は、止め結び・8の字結び・本結びの、それぞれの資料によります。' },
});
})();

/* 実践例集 — お店と場所。型は data/mx-x-core.js（XS.item） */
(function(){
const { clamp, lerp, rng } = MX, { sin, cos, min, max, PI } = Math;
const IT = {};

/* ---------- 傘なおし 八本骨 ---------- 雨の中で、傘の下だけが乾いている。そこに用事を全部置く。こわれた所を選ぶと、絵の傘がその場で直る */
const PARTS = [   // 名前, ようす, 値段, 仕事の日数
  ['骨が曲がった', '風で、ひっくり返った', 1800, 3],
  ['<ruby>石突<rt>いしづ</rt></ruby>きがとれた', 'てっぺんの、とがった先', 900, 0],
  ['布がやぶれた', '枝や戸に、ひっかけた', 2400, 5],
  ['<ruby>露先<rt>つゆさき</rt></ruby>がはずれた', '布の角が、骨からぬけた', 600, 0],
  ['持ち手がゆるい', 'にぎると、ぐらぐらする', 1500, 1],
];
const PLAIN = ['骨が曲がった', '石突きがとれた', '布がやぶれた', '露先がはずれた', '持ち手がゆるい'];
const DOW = '日月火水木金土', dow = (d) => DOW[new Date(2027, 5, d).getDay()], yen = (n) => n.toLocaleString('ja-JP') + '円';
const ready = (d, n) => { while (n > 0){ d++; if (dow(d) !== '水') n--; } return d; };   // 水曜は休み。仕事の日数だけ進める
const DAYS = [14, 15, 16, 17, 18, 19, 20];

const kasaHTML = `
  <div class="sky" aria-hidden="true"></div>
  <header class="na" data-box><p><small>傘なおし</small><b>八本骨</b></p></header>
  <p class="kyo">きょう 6月14日（月）　雨</p>
  <div class="kasa">
    <div class="e" data-pic="開いた傘"></div>
    <h3><span class="k1"><b>骨</b>が</span><span class="k2">折れたら、</span><span class="k3"><b>骨</b>を</span><span class="k4">折ります。</span></h3>
    <div class="ban" aria-hidden="true">${[1, 2, 3, 4].map((n) => `<label for="ID-p${n}" class="n n${n}">${n}</label>`).join('')}</div>
  </div>
  <form novalidate>
    <div class="uke">
      <fieldset class="kowa" data-box aria-describedby="ID-e1"><legend>こわれた所を、えらぶ</legend>
        <p class="err" id="ID-e1" hidden>直す所が、まだです。1つ以上、えらんでください。</p>
        <ul>${PARTS.map(([n, s, y, d], i) => `<li><label><input type="checkbox" id="ID-p${i + 1}" value="${i}" aria-labelledby="ID-n${i} ID-s${i} ID-y${i}"><span class="n" aria-hidden="true">${i + 1}</span><span class="nm"><b id="ID-n${i}">${n}</b><small id="ID-s${i}">${s}</small></span><span class="yen" id="ID-y${i}"><b>${yen(y)}</b><small>${d ? d + '日' : '当日'}</small></span></label></li>`).join('')}</ul>
      </fieldset>
      <fieldset class="hi" data-box><legend>店へ、持っていく日</legend>
        <div>${DAYS.map((d, i) => `<label${dow(d) === '水' ? ' class="off"' : ''}><input type="radio" name="ID-d" value="${d}"${i ? '' : ' checked'}${dow(d) === '水' ? ' disabled' : ''}><span><small>${dow(d)}</small><b>${d}</b>${dow(d) === '水' ? '<i>休み</i>' : ''}</span></label>`).join('')}</div>
      </fieldset>
    </div>
    <div class="e2" aria-hidden="true"><i></i><svg viewBox="0 0 90 150"><path d="M28 -8V22" class="r"/><g class="te"><path d="M28 6V104a24 24 0 0 0 48 0v-10" class="h"/><path d="M20.5 22h15" class="w"/></g></svg><label for="ID-p5" class="n n5">5</label></div>
    <div class="fuda" data-box>
      <div class="ana" aria-hidden="true"></div>
      <div class="mae">
        <p class="t">あずかり票</p>
        <dl><div class="dai"><dt>直し代</dt><dd><output class="sum">0円</output></dd></div><div class="deki"><dt>できあがり</dt><dd><output class="rdy">－</output></dd></div></dl>
        <p class="kara">傘の番号か、表の行を押すと、ここに値段と日が出ます。</p>
        <p class="nam"><label for="ID-nm">お名前</label><span><input type="text" id="ID-nm" autocomplete="name" aria-describedby="ID-e2"><i>様</i></span></p>
        <p class="err" id="ID-e2" hidden>お名前が、まだです。傘に付ける札に書きます。</p>
        <button type="submit" class="go">6月14日に持っていく</button>
      </div>
      <div class="ato" hidden tabindex="-1">
        <p class="t">あずかり票</p>
        <p class="ban2"><small>番号</small><b>73</b></p>
        <p class="ok"></p>
        <p class="uti"></p>
        <button type="button" class="back">内容を変える</button>
      </div>
    </div>
  </form>
  <footer data-box><p>しぐれ坂3丁目、石段の下</p><p>10時から18時　水曜休み</p><p>店も町も、架空です</p></footer>`;

let id = 0;
function kasa(S){
  const { $, $$, w, nar, data } = S, D = (data.on = data.on || {}, data.day = data.day || 14, data.name = data.name || '', data);
  /* 傘の形。k = -1〜1 が骨の左右の位置、u = 0〜1 が石突きから骨の先まで */
  const kw = min(w, 1080), R = nar ? w * .445 : kw * .44, cx = nar ? w / 2 : w / 2 + kw * .035, ay = nar ? 104 : 74, H = nar ? R * 1.5 : R * .95, F1 = 82 * PI / 180, by = ay + H, sc = R * .085;
  const pt = (k, u) => { const f = u * F1; return [cx + k * R * sin(f) / sin(F1), ay + H * (1 - cos(f)) / (1 - cos(F1))]; };
  const box = $('.kasa'), ht = by + (nar ? 42 : 66), KS = [-1, -.707, 0, .707, 1], st = { bend:1, top:1, tear:1, tip:1, te:1 };
  box.style.height = ht + 'px';
  S.root.style.setProperty('--cx', cx + 'px'); S.root.style.setProperty('--l', cx - R + 'px'); S.root.style.setProperty('--r', w - cx - R + 'px'); S.root.style.setProperty('--by', by + 'px');
  // 骨1本。左はしの骨は、風で外へ折れ曲がる（bend = 1 が折れた形、0 がまっすぐ）
  const rib = (k, n = 22) => { const L = []; for (let i = 0; i <= n; i++) L.push(pt(k, i / n)); if (k === -1 && st.bend){ const q = nar ? .8 : .84, z = nar ? 1 - .5 * max(0, st.bend) : 1, [px, py] = pt(-1, q), a = (st.bend > 0 ? st.bend : st.bend * .35) * (nar ? 2.2 : 1.7),   // 内側へは、張った布が止めるので、行き過ぎは約3分の1
      c = cos(a), s = sin(a); L.forEach((p, i) => { if (i / n > q){ const x = (p[0] - px) * z, y = (p[1] - py) * z; p[0] = px + x * c - y * s; p[1] = py + x * s + y * c; } }); } return L; };
  const f = (p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1), line = (L) => 'M' + L.map(f).join('L');
  const tipOf = (k, L) => { const p = L[L.length - 1]; return k === 0 ? [p[0] + st.tip * R * .035, p[1] - st.tip * R * .125] : p; };   // 露先がはずれると、布の角だけが上へにげる
  const e = $('.e');
  // 雨。絵の段階から見える。止まったままの線（動きの主役は、直る部品だけ）
  { const r = rng(21); let d = ''; for (let i = 0; i < 46; i++){ const x = r() * 280, y = r() * 330, n = 12 + r() * 30; d += `M${x.toFixed(1)} ${y.toFixed(1)}l${(-n * .13).toFixed(1)} ${n.toFixed(1)}`; } $('.sky').style.setProperty('--ame', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='280' height='360'><path d='${d}' stroke='#fff' stroke-width='1.5' stroke-linecap='round' opacity='.8'/></svg>`)}")`); }
  e.innerHTML = `<svg viewBox="0 0 ${w} ${ht}" width="${w}" height="${ht}" role="img"><g class="ura"></g><path class="jiku" d="M${cx} ${ay - 4}V${ht}"/><g class="uke-b"></g><g class="nuno">${[0, 1, 2, 3].map((i) => `<path class="p p${i}"/>`).join('')}</g><g class="fuchi">${[0, 1, 2, 3].map((i) => `<path/>`).join('')}</g><g class="hone">${KS.map(() => '<path/>').join('')}</g><g class="saki">${KS.map(() => '<circle r="' + (nar ? 2.2 : 3.6) + '"/>').join('')}</g><path class="ana0"/><g class="ito"></g><path class="top0"/><g class="top1"><path/></g><g class="hane"></g></svg>`;
  const q = (c) => e.querySelector(c), P = [...e.querySelectorAll('.nuno path')], FU = [...e.querySelectorAll('.fuchi path')], HO = [...e.querySelectorAll('.hone path')], SA = [...e.querySelectorAll('.saki circle')];
  // 裏側（うしろの布）と、軸から骨へ伸びる受け骨
  const bk = nar ? 9 : 17; { let d = `M${f(pt(-1, 1))}`; [-.707, 0, .707, 1].reduce((a, k) => { const x0 = cx + a * R, x1 = cx + k * R, y1 = k === 1 ? by : by + bk; d += `Q${(x0 + x1) / 2} ${by - sc * .4} ${x1} ${y1}`; return k; }, -1); q('.ura').innerHTML = `<path d="${d}L${Array.from({ length:17 }, (_, i) => f(pt(1, 1 - i / 40))).join('L')}L${Array.from({ length:17 }, (_, i) => f(pt(-1, .6 + i / 40))).join('L')}Z"/>`; }
  const ry = by + (nar ? 26 : 44); q('.uke-b').innerHTML = [-.86, -.34, .34, .86].map((k) => `<path d="M${cx} ${ry}L${cx + k * R * .62} ${by - H * .2}"/>`).join('') + `<rect x="${cx - (nar ? 4.5 : 7)}" y="${ry - 5}" width="${nar ? 9 : 14}" height="${nar ? 11 : 17}" rx="2"/>`;
  // 石突き
  const th = nar ? 25 : 38, tw = nar ? 3.4 : 5; { const d = `M${cx - tw} ${ay + 1}L${cx - tw * .7} ${ay - th}Q${cx} ${ay - th - tw} ${cx + tw * .7} ${ay - th}L${cx + tw} ${ay + 1}Z`; q('.top0').setAttribute('d', d); q('.top1 path').setAttribute('d', d); }
  // 雨つぶが、布の上ではねる
  { const r = rng(8); let d = ''; for (let i = 0; i < (nar ? 15 : 34); i++){ const k = r() < .5 ? -1 : 1, u = .1 + r() * .56, [x, y] = pt(k, u), a = u * F1, g = (nar ? 3 : 5) + r() * 3; for (const s of [-1, 1]) d += `M${(x + k * sin(a) * g * .5 + s * g * .5).toFixed(1)} ${(y - cos(a) * g * .8).toFixed(1)}l${(s * g * .5).toFixed(1)} ${(-g * .7).toFixed(1)}`; } q('.hane').innerHTML = `<path d="${d}"/>`; }
  /* やぶれ目：右はしの布の、ふちから上へ。直すと閉じて、朱の糸が上から順に渡る */
  const tk = .86, TN = 7, tp = (i) => { const u = .56 + .44 * i / TN, p = pt(tk, u); return [p[0] + (i % 2 ? 1 : -1) * R * .012, i === TN ? p[1] - sc * .35 : p[1]]; };
  q('.ito').innerHTML = Array.from({ length:TN }, (_, i) => { const [x, y] = tp(i + .5), g = nar ? 4.5 : 9; return `<path d="M${x - g} ${y - g * .45}L${x + g} ${y + g * .45}"/>`; }).join('');
  const IT0 = [...q('.ito').children];
  function draw(){
    const L = KS.map((k) => rib(k)), T = KS.map((k, i) => tipOf(k, L[i]));
    for (let i = 0; i < 4; i++){
      const a = L[i].slice(0, -1).concat([T[i]]), b = L[i + 1].slice(0, -1).concat([T[i + 1]]).reverse(), m = [(T[i][0] + T[i + 1][0]) / 2, (T[i][1] + T[i + 1][1]) / 2 - sc * 2 * (i === 0 || i === 3 ? .55 : 1)];
      P[i].setAttribute('d', `${line(a)}Q${f(m)} ${f(T[i + 1])}L${b.map(f).join('L')}Z`);
      const o = nar ? 4 : 8; FU[i].setAttribute('d', `M${f([T[i][0], T[i][1] - o])}Q${f([m[0], m[1] - o])} ${f([T[i + 1][0], T[i + 1][1] - o])}`);
    }
    KS.forEach((k, i) => { HO[i].setAttribute('d', line(L[i])); const p = L[i][L[i].length - 1]; SA[i].setAttribute('cx', p[0]); SA[i].setAttribute('cy', p[1] + 1); });
    let l = '', r = ''; for (let i = 0; i <= TN; i++){ const [x, y] = tp(i), g = i / TN * R * .06 * max(0, st.tear) + .5; l += (i ? 'L' : 'M') + f([x - g, y]); r = 'L' + f([x + g * 1.1, y]) + r; } q('.ana0').setAttribute('d', l + r + 'Z');
    IT0.forEach((p, i) => { p.style.opacity = clamp((1 - st.tear) * (TN + 1) - i); });
    q('.top1').setAttribute('transform', `translate(0 ${(-st.top * R * .16).toFixed(2)})`); q('.top1').style.opacity = clamp((1 - st.top) * 2.4); q('.top0').style.opacity = clamp(st.top * 2);
    $('.te').setAttribute('transform', `translate(0 ${(st.te * 13).toFixed(2)}) rotate(${(st.te * -18).toFixed(2)} 28 0)`);
  }
  /* 文字：骨と骨の間に、縦書きで入れる。布の幅が足りる高さから始める */
  const yAt = (x) => { for (let u = 0; u <= 1; u += .005){ const p = pt(.707, u); if (p[0] - cx >= x) return p[1]; } return by; };
  { let F = nar ? 30 : 90; const g = nar ? 5 : 15; for (; F > 8; F -= .5) if (yAt(F * 1.7 + F + g * 2.6) + F * 4.8 < by - sc * 2) break; const B = F * 1.7, y1 = yAt(B + F + g * 2.6), y2 = yAt(F + g * 1.6) + F * .15;
    [['k1', g + F + g * .8, yAt(F + B + g * 2.4), B], ['k2', g, y2, F], ['k3', -g - B, yAt(B + g * 1.6), B], ['k4', -g * 1.7 - B - F, y1, F]].forEach(([c, x, y, s]) => { const n = $('.' + c).style; n.setProperty('--x', cx + x + 'px'); n.setProperty('--y', y + 'px'); n.setProperty('--s', s + 'px'); }); }
  /* 番号の札 */
  { const a = pt(-1, .8), b = tp(3), z = nar ? 24 : 34; [[a[0] + (nar ? 17 : 32), a[1] + 4], [cx + z, ay - (nar ? 16 : 22)], [b[0] - (nar ? 15 : 34), b[1] + (nar ? 14 : 6)], [cx + z * .95, by + (nar ? 6 : 12)]].forEach(([x, y], i) => { const n = $('.kasa .n' + (i + 1)).style; n.left = x + 'px'; n.top = y + 'px'; }); }

  /* 直る動き：部品ごとに、ばねの硬さを変える。骨は細かくふるえ、石突きは落ちてはまる */
  const sp = [['bend', 3.4, .15], ['top', 3.2, .42], ['tear', 1.1, 1], ['tip', 3.8, .2], ['te', 2.6, .22]].map(([k, hz, z], i) => S.spring({ x:D.on[i] ? 0 : 1, hz, z }, (v) => { st[k] = v; draw(); }));

  /* 計算と、画面の書きかえ */
  const form = $('form'), nm = $('.nam input'), mae = $('.mae'), ato = $('.ato'), cks = $$('.kowa input'), e1 = $('.kowa .err'), e2 = $('.fuda .err'), uid = 'k' + (++id);
  S.root.querySelectorAll('[id^="ID-"],[for^="ID-"],[name^="ID-"],[aria-describedby],[aria-labelledby]').forEach((n) => ['id', 'for', 'name', 'aria-describedby', 'aria-labelledby'].forEach((a) => { const v = n.getAttribute(a); if (v) n.setAttribute(a, v.replace(/ID-/g, uid + '-')); }));
  const picked = () => PARTS.map((p, i) => i).filter((i) => D.on[i]);
  function calc(){ const L = picked(), sum = L.reduce((a, i) => a + PARTS[i][2], 0), d = ready(D.day, L.reduce((a, i) => max(a, PARTS[i][3]), 0)); return { L, sum, d, dt:`6月${d}日（${dow(d)}）` }; }
  function paint(){
    const c = calc(); $('.sum').textContent = yen(c.sum); $('.rdy').textContent = c.L.length ? c.dt : '－';
    $('.go').textContent = `6月${D.day}日に持っていく`; $('.fuda').classList.toggle('emp', !c.L.length);
    cks.forEach((x, i) => { x.checked = !!D.on[i]; $$('.n' + (i + 1)).forEach((n) => n.classList.toggle('fx', !!D.on[i])); });
    $$('.hi input').forEach((x) => { x.checked = +x.value === D.day; });
    e.firstChild.setAttribute('aria-label', `黄色い傘の絵。${PLAIN.map((n, i) => n + (D.on[i] ? 'のを、直した' : '')).join('、')}。`);
    if (c.L.length) err(e1, null, false);
    mae.hidden = !!D.sent; ato.hidden = !D.sent; $$('fieldset').forEach((x) => { x.disabled = !!D.sent; });   // 受け付けた後は、「内容を変える」を押すまで変わらない
    $('.ok').textContent = `6月${D.day}日（${dow(D.day)}）に、傘を持ってきてください。`;
    $('.uti').innerHTML = `<span>${D.name.trim() || '（お名前なし）'} 様</span><span>${c.L.length ? c.L.map((i) => PLAIN[i].replace(/が.*/, '')).join('・') : '直す所なし'}</span><span>${yen(c.sum)}</span><span>${c.L.length ? c.dt + 'に、できあがり' : ''}</span>`;
    return c;
  }
  const err = (p, inp, on) => { p.hidden = !on; if (inp) inp.setAttribute('aria-invalid', String(on)); };
  S.on('.kowa input', 'change', (ev) => { const i = +ev.target.value; D.on[i] = ev.target.checked; sp[i].to(D.on[i] ? 0 : 1); const c = paint(); S.say(`${PLAIN[i]}、${D.on[i] ? '直します' : 'やめました'}。合計${yen(c.sum)}。${c.L.length ? 'できあがりは' + c.dt : ''}`); });
  S.on('.hi input', 'change', (ev) => { D.day = +ev.target.value; const c = paint(); if (c.L.length) S.say(`${D.day}日に持っていくと、できあがりは${c.dt}`); });
  S.on(nm, 'input', () => { D.name = nm.value; if (nm.value.trim()) err(e2, nm, false); });
  nm.value = D.name;
  // 仕上げの段階で足す：足りない所を、その場所に出す
  const check = (focus) => { const a = !picked().length, b = !D.name.trim(); err(e1, null, a); err(e2, nm, b); if (focus && (a || b)) (a ? cks[0] : nm).focus(); return !a && !b; };
  S.on(form, 'submit', (ev) => { ev.preventDefault(); if (S.has('done') && !check(true)) return; D.sent = true; paint(); ato.focus({ preventScroll:true }); });
  S.on('.back', 'click', () => { D.sent = false; paint(); nm.focus({ preventScroll:true }); });
  S.onStep(() => { err(e1, null, false); err(e2, nm, false); });
  S.check = () => { D.sent = false; paint(); check(false); };
  S.fix = (i) => { D.sent = false; sp[i].set(1); D.on[i] = true; sp[i].to(0); paint(); };
  paint();
}

IT.kasa = XS.item({
  cls:'mx-x-shop-kasa', name:'傘の修理屋：こわれた所を押すと、絵の傘が直り、値段と日が決まる', en:'Umbrella Repair Desk',
  tags:['予約', '見積もり', '4色', '縦書き'],
  desc:'雨の日に、こわれた傘を持っていく予約をする画面です。大きな傘の下だけが乾いていて、用事は全部そこに入れました。傘の番号か表の行を押すと、曲がった骨がはね戻り、布が縫われ、直し代とできあがりの日が足し算されます。日を選び、名前を書いて押すと、あずかり番号が出ます。',
  html:kasaHTML, build:kasa,
  steps:[
    { id:'frame', now:'用事の順に、場所を決めた。上に絵、左でえらぶ、右で決まる。',
      ask:'傘の修理屋の予約の画面を、まず骨組みだけ、HTML と CSS で作ってください。上に「開いた傘」の絵の場所を横いっぱいに置き、その下を、まん中の柄で左右に分けます。左は「こわれた所（5つ。いくつでも選べる）」と「持っていく日（1つだけ選ぶ）」、右は「あずかり票（直し代・できあがり・名前・ボタン）」です。色と絵はまだ付けず、灰色の線と、同じ大きさの文字にしてください。',
      uses:[['html-css/grid', '名前で区割り', '左・柄・右の3つに名前を付けて、置き場所を決めました。スマホでは、名前を縦に並べかえるだけです。', 'form'],
        ['ui-components/input', 'チェックボックス／ラジオボタン', 'こわれた所は、いくつでも選べる□。日は、1つだけの○。', '.uke']] },
    { id:'type', now:'見出しを縦書きで大きく。「骨」は、本文の5倍をこえる大きさ。',
      ask:'並びと文は変えずに、文字だけを整えてください。見出し「骨が折れたら、骨を折ります。」は、いちばん太いゴシック体の縦書き4行にし、「骨が」「骨を」の2行を、ほかの2行の1.7倍にします。本文は14px、値段の合計は44pxで、数字の幅をそろえます。ボタンの文字は「送信」でなく「6月14日に持っていく」のように、選んだ日を入れた動詞にしてください。',
      uses:[['color-typography/typo', 'ジャンプ率', '「骨」の字と本文の差を、5倍より大きく。店の仕事が、1字で伝わります。', 'h3'],
        ['ux-writing/buttons', '動詞のボタン', '押すと何が起きるかを、日にちまで書きました。', '.go']] },
    { id:'color', now:'灰色の雨に、黄色を1つ。朱は、直した所だけ。',
      ask:'並びと文字は変えずに、4色で塗ってください。雨の灰色 #a9b4b9、傘とあずかり票の黄色 #f8c800、文字の黒 #17191c、直した印の朱 #c22a12 です。広い所は灰色と、傘の下の白っぽい灰色 #f1f3f2 にします。黄色は「傘」と「あずかり票」の2か所だけ、朱は、えらんで直した所の印だけに使ってください。',
      uses:[['color-typography/theory', '60:30:10の法則', '灰色が6、黄色が3、黒と朱で1。黄色の2か所を、目が行き来します。', '.fuda']] },
    { id:'art', now:'黄色い箱が、本物のつくりの傘に。雨は、傘の外だけに降る。',
      ask:'黄色い箱を、SVG で描いた「横から見た、開いた傘」に替え、見出しは布の中に縦書きのまま入れてください。骨5本の間に布を4枚張り、5か所（左の骨が外へ折れる、てっぺんの石突きが無い、右の布が破れる、中央の布の角がぬける、持ち手が傾く）をこわしておきます。雨の線は傘の外側だけに描き、傘の下は乾いたままにします。票は、角を落として穴をあけた荷札の形にしてください。',
      uses:[['motion-machines/everyday', '傘がぱんと開く骨組み', '骨が布を張り、軸の輪が受け骨で支えるつくりを、横から見た平らな絵に使い直しました。', '.e']] },
    { id:'move', now:'押した所だけが、直る。骨は、はね戻って細かくふるえる。', show:(S) => S.fix(0),
      ask:'こわれた所を選んだ時だけ、絵のその場所が直る動きを付けてください。折れた骨は、ばね（1秒に3.4回ゆれる、減衰比0.15）ではね戻し、内側への行き過ぎは、布が止めるので3分の1にします。石突きは上から落ちてはまり、破れた布は約0.6秒で閉じながら、朱の糸が上から順に渡ります。選ぶのをやめたら同じ動きでこわれた形へ戻し、動いている間も、すぐ次を押せるようにしてください。',
      tries:[['骨を直す', (S) => S.fix(0)], ['布を縫う', (S) => S.fix(2)], ['石突きをはめる', (S) => S.fix(1)]],
      uses:[['motion-math/spring', '減衰比', '骨は0.15でよくふるえ、縫い目は1で行き過ぎません。部品の硬さの差が出ます。', '.e']] },
    { id:'done', now:'まちがえた時・休みの日・スマホ・動きを減らす設定まで、そろえた。', show:(S) => S.check(),
      ask:'見た目は変えずに、仕上げをしてください。1つも選ばずに押した時と、名前が空の時は、その欄のすぐそばに「何が足りないか、どうすればよいか」を文と「！」の印で出し、最初の欄へ移します。休みの水曜は選べないようにし、幅600px未満では、傘・えらぶ・日・票の順の縦1列で、押す所を高さ44px以上にします。キーボードだけで最後まで進めるようにし、動きを減らす設定では、ゆれを出さずに直った形へ替えてください。',
      tries:[['空のまま押してみる', (S) => S.check()]],
      uses:[['accessibility/forms', 'エラーの特定と説明', '足りない欄のすぐ下に、文と印で。赤い色だけにはしません。', '.err'],
        ['accessibility/media', '動きを減らす設定に合わせる', 'ゆれを止めても、直った形と足し算は同じに出ます。', '.e']] },
  ],
  fixes:[
    ['左に大見出しとボタン、右に傘の写真、という、よくある店のページになった。', '見出しと写真を左右に分けないでください。傘を画面の上いっぱいに広げて屋根にし、見出しは傘の布の中へ縦書きで入れます。えらぶ欄と票は、傘の幅の内側に、柄をはさんで左右に置いてください。'],
    ['どこを押しても、傘全体がふわっとゆれるだけで、何が直ったか分からない。', '傘全体は動かさないでください。動かすのは、えらんだ部品1つだけです。こわれた形と直った形の2つを部品ごとに用意し、えらんだら、こわれた形から直った形へ、ばねで動かしてください。'],
  ],
  recipe:[['傘の大きさ', '幅は画面の88%（スマホは89%）。骨5本・布4枚'], ['見出し', '「骨が」「骨を」は、ほかの2行の1.7倍。布の幅が足りる高さから書き始める'], ['骨のばね', '1秒に3.4回・減衰比0.15。内側への行き過ぎは0.35倍'], ['縫い目', '1秒に1.1回・減衰比1。糸7本を、上から順に'], ['石突き', '1秒に3.2回・減衰比0.42。傘の半径の16%上から落とす'], ['色', '#a9b4b9・#f8c800・#17191c・#c22a12と、乾いた所の#f1f3f2'], ['できあがり', '持っていく日＋いちばん長い仕事の日数。水曜は数えない']],
  reduce:'部品はゆれずに、こわれた形から直った形へすぐ替わります。値段・日にち・まちがいの知らせは、同じように出ます。',
  prompt:`傘の修理屋「傘なおし 八本骨」（架空）の、予約の画面を1ページで作ってください。HTML・CSS・JavaScript だけで、外部の画像は使いません。雨の日に、こわれた傘を持っていく日を決めるための画面です。
・組み方：横から見た、開いた傘を画面の上いっぱいに広げて、屋根にする。傘の幅の内側だけを「乾いた所」にして、用事を全部そこに入れる。下はまん中の柄で左右に分け、左に「こわれた所」5行と「持っていく日」7日分、右に「あずかり票」。柄の下の端に、Jの形の持ち手。
・文字：太いゴシック体。見出し「骨が折れたら、骨を折ります。」は縦書き4行で、布の中（骨と骨の間）に右から入れる。「骨が」「骨を」の2行は、ほかの2行の1.7倍。本文14px、合計44px。
・色：雨の灰色 #a9b4b9、傘と票の黄色 #f8c800、文字の黒 #17191c、直した印の朱 #c22a12。傘の下は #f1f3f2。
・絵：SVG。骨5本に布4枚。雨の白い線は傘の外だけ。左の骨が折れ、石突きが無く、右の布が破れ、中央の布の角がぬけ、持ち手が傾いている。それぞれに1〜5の番号の札を付け、左の表の行と同じ番号にする。票は角を落とした荷札の形。
・動き：番号か行を押すと、その部品だけが直る。骨はばね（1秒に3.4回、減衰比0.15。内側への行き過ぎは3分の1）ではね戻る。布は約0.6秒で閉じ、朱の糸7本が上から順に渡る。石突きは上から落ちてはまる。もう一度押すと、こわれた形へ戻る。
・計算：骨1,800円・3日、石突き900円・当日、布2,400円・5日、露先600円・当日、持ち手1,500円・1日。合計を出し、できあがりは、持っていく日にいちばん長い日数を足す（休みの水曜は数えない）。
・状態：何もえらんでいない時は票に使い方を出す。空のまま押したら、足りない欄のすぐそばに文と「！」を出す。送った後は、あずかり番号と持ち物の確認、「内容を変える」ボタン。水曜は選べない。
・スマホ（幅600px未満）：傘・えらぶ・日・票の順に縦1列。押す所は高さ44px以上。見出しは傘の中に入れたまま小さくする。
・動きを減らす設定：ゆれを出さず、直った形へすぐ替える。
・入れない物：傘全体のゆれ、降り続ける雨の動き、写真、紫のグラデーション、角丸のカード。`,
  code:`// 布は、左右2本の骨の点の列と、ふちのくぼみだけで描く。だから骨が曲がれば、布もついてくる
const 布 = (左の骨, 右の骨) => {
  const a = 左の骨.at(-1), b = 右の骨.at(-1);           // 骨の先
  const くぼみ = [(a.x + b.x) / 2, (a.y + b.y) / 2 - 深さ];
  return 線(左の骨) + \`Q\${くぼみ} \${b.x} \${b.y}\` + 線(右の骨を逆順に) + 'Z';
};
// 折れ具合 1 → 0 を、ばねで動かす（1秒に hz 回ゆれる。z が減衰比）
速さ += ((2 * PI * hz) ** 2 * (0 - 折れ) - 2 * z * 2 * PI * hz * 速さ) * dt;
折れ += 速さ * dt;`,
});

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push({ id:'shop', label:'お店と場所', icon:'⌂',
  intro:'店・宿・施設の<b>案内と予約</b>の画面です。来る人が、ここで用事を1つすませられます。最初に見えるのは、完成した画面。下の<b>段階のボタン</b>を押すと、同じ画面が骨組みから育つ様子と、その段階でAIに送った文が見られます。店・人・数字は、すべて架空です。',
  sections:[{ title:'来る前に、決まる', layout:'cards lg', items:pick('kasa') }].filter((s) => s.items.length) });
VD.annotate(TABS, { [IT.kasa.name]:{ verify:'店・値段・日数は架空です。計算と操作は、画面の幅1000・320・271pxで確かめました。実際の修理の値段や日数の目安ではありません。' } });
})();

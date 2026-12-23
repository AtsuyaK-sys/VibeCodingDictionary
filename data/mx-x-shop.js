/* 実践例集 — お店と場所。型は data/mx-x-core.js（XS.item） */
(function(){
const { clamp, lerp, rng } = MX, { sin, cos, min, max, PI } = Math;
const IT = {};

/* ---------- 傘なおし 八本骨 ---------- 雨の中で、傘の下だけが乾いている。そこに用事を全部置く。こわれた所を選ぶと、絵の傘がその場で直る */
const PARTS = [   // 名前, ようす, 値段, 仕事の日数
  ['骨が曲がった', '風でめくれた', 1800, 3],
  ['<ruby>石突<rt>いしづ</rt></ruby>きがとれた', 'てっぺんの先', 900, 0],
  ['布がやぶれた', '枝にひっかけた', 2400, 5],
  ['<ruby>露先<rt>つゆさき</rt></ruby>がはずれた', '布の角がぬけた', 600, 0],
  ['持ち手がゆるい', 'ぐらぐらする', 1500, 1],
];
const NAME = ['骨', '石突き', '布', '露先', '持ち手'], PLAIN = ['骨が曲がった', '石突きがとれた', '布がやぶれた', '露先がはずれた', '持ち手がゆるい'];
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
    <div class="e2" aria-hidden="true"><i></i><svg viewBox="0 0 90 150"><path d="M28 -8V22" class="r"/><path d="M46 62q-8 12 -4 27M36 68q-6 9 -3 20M120 70q7 11 4 24M129 67q9 14 5 30" class="yu"/><g class="te mx-x-shop-kasa-te"><path d="M28 6V104a24 24 0 0 0 48 0v-10" class="h"/><path d="M20.5 22h15" class="w"/></g></svg><label for="ID-p5" class="n n5">5</label></div>
    <div class="fuda" data-box>
      <div class="ana" aria-hidden="true"></div>
      <div class="mae">
        <p class="t">あずかり票</p>
        <dl><div class="dai"><dt>直し代</dt><dd><output class="sum">0円</output></dd></div><div class="deki"><dt>できあがり</dt><dd><output class="rdy">－</output></dd></div></dl>
        <p class="kara"><output></output></p>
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
  <div class="obi" aria-hidden="true"><div><svg><use/><use/></svg><output class="o1"></output><output class="o2"></output></div></div>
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
  const tipOf = (k, L) => { const p = L[L.length - 1]; return k === 0 ? [p[0] + st.tip * R * .1, p[1] - st.tip * R * .22] : p; };   // 露先がはずれると、布の角が上へめくれて、骨の先と裏側がのぞく
  const e = $('.e');
  // 雨。絵の段階から見える。止まったままの線（動きの主役は、直る部品だけ）
  { const r = rng(21); let d = ''; for (let i = 0; i < 46; i++){ const x = r() * 280, y = r() * 330, n = 12 + r() * 30; d += `M${x.toFixed(1)} ${y.toFixed(1)}l${(-n * .13).toFixed(1)} ${n.toFixed(1)}`; } $('.sky').style.setProperty('--ame', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='280' height='360'><path d='${d}' stroke='#fff' stroke-width='1.5' stroke-linecap='round' opacity='.8'/></svg>`)}")`); }
  e.innerHTML = `<svg viewBox="0 0 ${w} ${ht}" width="${w}" height="${ht}" role="img"><g class="mx-x-shop-kasa-um" id="ID-um"><g class="ura"></g><path class="jiku" d="M${cx} ${ay - 4}V${ht}"/><g class="uke-b"></g><g class="nuno">${[0, 1, 2, 3].map((i) => `<path class="p p${i}"/>`).join('')}</g><g class="fuchi">${[0, 1, 2, 3].map((i) => `<path/>`).join('')}</g><g class="hone">${KS.map(() => '<path/>').join('')}</g><g class="saki">${KS.map(() => '<circle r="' + (nar ? 2.6 : 4) + '"/>').join('')}</g><circle class="kado" r="${nar ? 4 : 7}"/><path class="ana0"/><g class="ito"></g><path class="top0"/><g class="top1"><path/></g><g class="hane"></g></g></svg>`;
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
    { const c = q('.kado'); c.setAttribute('cx', T[2][0]); c.setAttribute('cy', T[2][1]); }
    let l = '', r = ''; for (let i = 0; i <= TN; i++){ const [x, y] = tp(i), g = i / TN * R * .06 * max(0, st.tear) + .5; l += (i ? 'L' : 'M') + f([x - g, y]); r = 'L' + f([x + g * 1.1, y]) + r; } q('.ana0').setAttribute('d', l + r + 'Z');
    IT0.forEach((p, i) => { p.style.opacity = clamp((1 - st.tear) * (TN + 1) - i); });
    q('.top1').setAttribute('transform', `translate(0 ${(-st.top * R * .16).toFixed(2)})`); q('.top1').style.opacity = clamp((1 - st.top) * 2.4); q('.top0').style.opacity = clamp(st.top * 2);
    $('.te').setAttribute('transform', `translate(0 ${(st.te * 18).toFixed(2)}) rotate(${(st.te * -30).toFixed(2)} 28 0)`); $('.yu').style.opacity = clamp(st.te);
  }
  /* 文字：骨と骨の間に、縦書きで入れる。布の幅が足りる高さから始める */
  const yAt = (x) => { for (let u = 0; u <= 1; u += .005){ const p = pt(.707, u); if (p[0] - cx >= x) return p[1]; } return by; };
  { let F = nar ? 30 : 90; const g = nar ? 5 : 15; for (; F > 8; F -= .5) if (yAt(F * 1.7 + F + g * 2.6) + F * 4.8 < by - sc * 2.7) break; const B = F * 1.7, y1 = yAt(B + F + g * 2.6), y2 = yAt(F + g * 1.6) + F * .15;
    [['k1', g + F + g * .8, yAt(F + B + g * 2.4), B], ['k2', g, y2, F], ['k3', -g - B, yAt(B + g * 1.6), B], ['k4', -g * 1.7 - B - F, y1, F]].forEach(([c, x, y, s]) => { const n = $('.' + c).style; n.setProperty('--x', cx + x + 'px'); n.setProperty('--y', y + 'px'); n.setProperty('--s', s + 'px'); }); }
  /* 番号の札 */
  { const a = pt(-1, .8), b = tp(3), z = nar ? 24 : 34; [[a[0] + (nar ? 17 : 32), a[1] + 4], [cx + z, ay - (nar ? 16 : 22)], [b[0] - (nar ? 15 : 34), b[1] + (nar ? 14 : 6)], [cx + R * (nar ? .2 : .15), by - R * (nar ? .06 : .08)]].forEach(([x, y], i) => { const n = $('.kasa .n' + (i + 1)).style; n.left = x + 'px'; n.top = y + 'px'; }); }

  /* 直る動き：部品ごとに、ばねの硬さを変える。骨は細かくふるえ、石突きは落ちてはまる */
  const sp = [['bend', 3.4, .15], ['top', 3.2, .42], ['tear', 1.1, 1], ['tip', 3.8, .2], ['te', 2.6, .22]].map(([k, hz, z], i) => S.spring({ x:D.on[i] ? 0 : 1, hz, z }, (v) => { st[k] = v; draw(); }));

  /* 計算と、画面の書きかえ */
  const uid = 'k' + (++id), form = $('form'), nm = $('.nam input'), mae = $('.mae'), ato = $('.ato'), cks = $$('.kowa input'), e1 = $('.kowa .err'), e2 = $('.fuda .err');
  $('.te').id = 'ID-te';
  S.root.querySelectorAll('[id^="ID-"],[for^="ID-"],[name^="ID-"],[aria-describedby],[aria-labelledby]').forEach((n) => ['id', 'for', 'name', 'aria-describedby', 'aria-labelledby'].forEach((a) => { const v = n.getAttribute(a); if (v) n.setAttribute(a, v.replace(/ID-/g, uid + '-')); }));
  const picked = () => PARTS.map((p, i) => i).filter((i) => D.on[i]);
  function calc(){ const L = picked(), sum = L.reduce((a, i) => a + PARTS[i][2], 0), d = ready(D.day, L.reduce((a, i) => max(a, PARTS[i][3]), 0)); return { L, sum, d, dt:`6月${d}日（${dow(d)}）` }; }
  const days = (L) => L.reduce((a, i) => max(a, PARTS[i][3]), 0);
  function paint(){
    const c = calc(), n = days(c.L); $('.sum').textContent = yen(c.sum); $('.rdy').textContent = c.L.length ? c.dt : '－';
    $('.kara output').textContent = c.L.length ? c.L.map((i) => NAME[i] + yen(PARTS[i][2])).join('＋') + '。' + (n ? `いちばん長い仕事で${n}日。` : 'その日のうちに直ります。') : '傘の番号か、表の行を押すと、ここに値段と日が出ます。';
    $('.go').textContent = `6月${D.day}日に持っていく`;
    cks.forEach((x, i) => { x.checked = !!D.on[i]; $$('.n' + (i + 1)).forEach((n) => n.classList.toggle('fx', !!D.on[i])); });
    $$('.hi input').forEach((x) => { x.checked = +x.value === D.day; });
    e.firstChild.setAttribute('aria-label', `黄色い傘の絵。${PLAIN.map((n, i) => n + (D.on[i] ? 'のを、直した' : '')).join('、')}。`);
    if (c.L.length) err(e1, null, false);
    mae.hidden = !!D.sent; ato.hidden = !D.sent; $$('fieldset').forEach((x) => { x.disabled = !!D.sent; });   // 受け付けた後は、「内容を変える」を押すまで変わらない
    $('.ok').textContent = `6月${D.day}日（${dow(D.day)}）に、傘を持ってきてください。`;
    $('.uti').innerHTML = `<span>${D.name.trim().replace(/[&<]/g, '') || '（お名前なし）'} 様</span><span>${c.L.length ? c.L.map((i) => NAME[i]).join('・') : '直す所なし'}</span><span>${yen(c.sum)}</span><span>${c.L.length ? c.dt + 'に、できあがり' : ''}</span>`;
    $('.o1').innerHTML = `<small>直し代</small><b>${yen(c.sum)}</b>`; $('.o2').innerHTML = `<small>できあがり</small><b>${c.L.length ? c.dt : '－'}</b>`; lens(); show();
    return c;
  }
  /* スマホだけ：傘が画面の外にある間、下に付いてくる帯。左の窓に、いま押した部品を大きく写す（同じ絵を use で映すので、直る動きもそのまま見える） */
  const obi = $('.obi'), see = { kasa:true, fuda:false }, U = obi.querySelectorAll('use'); U[0].setAttribute('href', `#${uid}-um`); U[1].setAttribute('href', `#${uid}-te`); U[1].setAttribute('x', cx - 28); U[1].setAttribute('y', ht);
  function lens(){
    const s = R * .8, at = [pt(-1, .84), [cx, ay - th * .6], tp(4), [cx, by - R * .1], [cx + 14, ht + 62]][D.last], v = at ? [at[0] - s / 2, at[1] - s / 2, s, s] : [cx - R, ay - th - 10, R * 2, R * 2];
    obi.querySelector('svg').setAttribute('viewBox', v.map((x) => x.toFixed(1)).join(' '));
  }
  function show(){ obi.classList.toggle('on', nar && !see.kasa && !see.fuda && !D.sent); }
  if (nar){ S.seen('.kasa', (v) => { see.kasa = v; show(); }); S.seen('.fuda dl', (v) => { see.fuda = v; show(); }); }
  const err = (p, inp, on) => { p.hidden = !on; if (inp) inp.setAttribute('aria-invalid', String(on)); };
  S.on('.kowa input', 'change', (ev) => { const i = D.last = +ev.target.value; D.on[i] = ev.target.checked; sp[i].to(D.on[i] ? 0 : 1); const c = paint(); S.say(`${PLAIN[i]}、${D.on[i] ? '直します' : 'やめました'}。合計${yen(c.sum)}。${c.L.length ? 'できあがりは' + c.dt : ''}`); });
  S.on('.hi input', 'change', (ev) => { D.day = +ev.target.value; const c = paint(); if (c.L.length) S.say(`${D.day}日に持っていくと、できあがりは${c.dt}`); });
  S.on(nm, 'input', () => { D.name = nm.value; if (nm.value.trim()) err(e2, nm, false); });
  nm.value = D.name;
  // 仕上げの段階で足す：足りない所を、その場所に出す
  const check = (focus) => { const a = !picked().length, b = !D.name.trim(); err(e1, null, a); err(e2, nm, b); if (focus && (a || b)) (a ? cks[0] : nm).focus(); return !a && !b; };
  S.on(form, 'submit', (ev) => { ev.preventDefault(); if (S.has('done') && !check(true)) return; D.sent = true; paint(); ato.focus({ preventScroll:true }); });
  S.on('.back', 'click', () => { D.sent = false; paint(); nm.focus({ preventScroll:true }); });
  S.onStep(() => { err(e1, null, false); err(e2, nm, false); });
  S.check = () => { D.sent = false; D.on = {}; D.last = null; D.name = nm.value = ''; sp.forEach((p) => p.to(1)); paint(); check(false); };   // 空のまま押した時
  S.pick = () => { if (D.sent || !picked().length) S.fix(0); };
  S.fix = (i) => { D.sent = false; D.last = i; sp[i].set(1); D.on[i] = true; sp[i].to(0); paint(); };
  paint();
}

/* 段階ごとの中身の表。段階の文といっしょにコピーされ、まとめて頼む文（prompt）にも、そのまま入る。値は CSS・JS と同じにする */
const NAKA = [
  ['画面の上', '左に店の名前「[[傘なおし 八本骨]]」、右に「きょう 6月14日（月）　雨」'],
  ['見出し', '「[[骨が折れたら、骨を折ります。]]」。絵の場所の中に置く'],
  ['左の上の欄「こわれた所を、えらぶ」（いくつでも選べる）', PARTS.map((q, i) => `${i + 1}　[[${PLAIN[i]}／${q[1]}／${yen(q[2])}／${q[3] ? q[3] + '日' : '当日'}]]`)],
  ['ふりがな', '[[石突き（いしづき）、露先（つゆさき）]]に付ける'],
  ['番号', '1〜5の、直径26pxの丸い札。表の行の頭と、絵の中のこわれた所に、同じ番号を付ける。絵の番号を押しても、選んだり、やめたりできる'],
  ['左の下の欄「店へ、持っていく日」（1つだけ）', '[[2027年6月14日（月）〜20日（日）]]の7日分。曜日と日にちを1ますに。はじめは14日。[[水曜]]の16日は「休み」と書いて、選べなくする'],
  ['あずかり票', '題「あずかり票」、直し代（はじめは0円）、できあがり（はじめは「－」）、説明の文、「お名前」の欄と「様」、ボタン「6月14日に持っていく」（選んだ日に変わる）'],
  ['説明の文', '選ぶ前は「傘の番号か、表の行を押すと、ここに値段と日が出ます。」。選んだ後は「骨1,800円＋布2,400円。いちばん長い仕事で5日。」のような内訳。当日の物だけなら「その日のうちに直ります。」'],
  ['計算', '直し代は、選んだ物の合計。できあがりは、持っていく日から、いちばん長い仕事の日数だけ先（休みの水曜は数えない）。当日の物だけなら、同じ日。例：14日に骨を頼むと、18日（金）'],
  ['ボタンを押した後', '票の中だけが替わる。「番号 73」「6月14日（月）に、傘を持ってきてください。」、名前、直す所、直し代、できあがり、ボタン「内容を変える」。その間、左の2つの欄は押せない。この段階では、名前や直す所が空でも通す'],
  ['スマホだけの帯', '絵も票の合計も、ほとんど見えない間だけ、画面の下に高さ84pxの帯を付ける。左の窓に、いま押した部品の絵、右に直し代とできあがり'],
  ['いちばん下', '「[[しぐれ坂3丁目、石段の下]]」「[[10時から18時　水曜休み]]」「店も町も、架空です」'],
];
const MOJI = [
  ['見出し', '太さ900の縦書き4行。右から「骨が」「折れたら、」「骨を」「折ります。」。「骨が」「骨を」は、ほかの2行の1.7倍。大きい字は、パソコンで本文の約6倍、スマホで2.5〜3倍（絵の幅に合わせて決める）'],
  ['店の名前', 'パソコンは27pxの縦書き、スマホは21pxの横書き。上の「傘なおし」は13px（スマホ12px）'],
  ['欄の見出し', '18px（スマホ17px）、太さ900。票の題と、きょうの日付は13px（スマホの日付は12px）、太さ700'],
  ['品の名前と値段', '16px（スマホ14px）、太さ700。その下の説明と日数は12.5px（スマホ11.5px）'],
  ['日にちの数字', '20px、太さ900。曜日は12px、「休み」は11px'],
  ['直し代の合計', '44px（スマホ36px、幅260px未満は31px）、太さ900。できあがりは20px（スマホ17px）'],
  ['ボタン', '18px（スマホ16px）、太さ900。「内容を変える」は14px'],
  ['番号 73', '104px（スマホ84px）、太さ900。その下の「傘を持ってきてください」は18px（スマホ16px）、太さ900'],
];
const IRO = [
  ['広い所（約6割）', '雨の灰色 #a9b4b9。傘の下は、白っぽい灰色 #f1f3f2'],
  ['主役（約3割）', '黄色 #f8c800。傘と、あずかり票'],
  ['しめる色（約1割）', '黒 #17191c。文字、番号の札、線、ボタン、選んだ日の地'],
  ['合図の色', '朱 #c22a12。選んで直した所の番号'],
  ['小さな所', '日の枠と名前の欄は白。選んだ日の上に、黄色の点。スマホの帯は、黒い地に白い文字'],
];
const E = [
  ['傘', '横から見た、開いた形。幅は画面の88%（いちばん広くて950px）、スマホは89%。高さは幅の約半分、スマホは4分の3'],
  ['骨と布', '見える骨は5本、布は4枚。骨は黒い線で、先に黒い点。まん中に、太さ6pxの黒い柄。布は左から #dcab00・#ffd62e・#f8c800・#cf9e00 と濃さを変え、ふちに点線の縫い目。裏側は #8a6a00'],
  ['傘の内側', '軸の輪から、受け骨が4本ななめに伸びて、骨を支える'],
  ['こわれ方', ['1　左はしの骨が、先の方で外へ折れて、布ごとめくれる', '2　てっぺんの石突きが無く、点線だけが残る', '3　右はしの布が、ふちから縦に大きく破れる（奥は #2c2200）', '4　まん中の布の角が骨の先からぬけて上へめくれ、裏側がのぞく', '5　Jの形の黒い持ち手（黄色の輪が1本）が、下へ18pxぬけて30度かたむき、灰色の軸 #6d777c がのぞく。横に、ぐらつきの線']],
  ['番号の札', '黒い丸に白い数字。こわれた所の、すぐ横に置く。直した番号は朱の丸に、白いふち2px'],
  ['雨', '太さ1.5pxの白い線を、傘の外だけに。布の上には、はねた雨つぶ。雨は動かさない'],
  ['あずかり票', '上の角を34pxずつ落とした荷札。穴のふちは朱。パソコンでは傘から、スマホでは柄から、ひもで下げる'],
];
const UGOKI = [
  ['骨', 'ばね。1秒に3.4回ゆれ、減衰比0.15。内側への行き過ぎだけ、0.35倍にする（張った布が止めるため）'],
  ['石突き', 'ばね。1秒に3.2回、減衰比0.42。傘の半径の16%上から落ちて、はまる'],
  ['布', '1秒に1.1回、減衰比1（行き過ぎない）。約0.7秒で閉じながら、朱の糸7本が上から順に渡る'],
  ['露先', 'ばね。1秒に3.8回、減衰比0.2。めくれた角が、骨の先へもどる'],
  ['持ち手', 'ばね。1秒に2.6回、減衰比0.22。かたむきが0度にもどる'],
];
const SIAGE = [
  ['直す所が空の時', '「こわれた所を、えらぶ」の見出しの下に「直す所が、まだです。1つ以上、えらんでください。」'],
  ['名前が空の時', '名前の欄の下に「お名前が、まだです。傘に付ける札に書きます。」。欄を同じ赤の枠で囲む'],
  ['知らせの見た目', '白い地に、赤 #a01a06 の枠と文字、左に「！」の丸い印'],
  ['休みの日', '灰色のななめのしま（#d5dbdb と #e7ebea）'],
  ['選んだ行', '白い地と、左はしに太さ5pxの朱の線。マウスを乗せた行も、白い地'],
];

IT.kasa = XS.item({
  cls:'mx-x-shop-kasa', name:'傘の修理屋：こわれた所を押すと、絵の傘が直り、値段と日が決まる', en:'Umbrella Repair Desk',
  tags:['予約', '見積もり', '黄色', '縦書き'],
  desc:'雨の日に、こわれた傘を持っていく予約をする画面です。大きな傘の下だけが乾いていて、用事は全部そこに入れました。傘の番号か表の行を押すと、曲がった骨がはね戻り、布が縫われ、直し代とできあがりの日が足し算されます。日を選び、名前を書いて押すと、あずかり番号が出ます。',
  html:kasaHTML, build:kasa,
  steps:[
    { id:'frame', now:'用事の順に、場所を決めた。上に絵、左でえらぶ、右で決まる。', facts:NAKA,
      ask:'[[傘の修理屋の予約]]の画面を、まず骨組みだけ、HTML・CSS・JavaScript で作ってください。上に[[「開いた傘」の絵]]の場所を横いっぱいに置き、その下を、まん中の[[柄]]で左右に分けます。左は「こわれた所」と「店へ、持っていく日」、右は「あずかり票」です。CSS の grid で場所に名前を付けて区割りし、幅600px未満では、絵・こわれた所・日・票・柄・住所の順の縦1列に並べかえてください。こわれた所はチェックボックス、日はラジオボタンにし、中身は下の表のとおりにして、計算もこの段階で動くようにします。色と絵はまだ付けず、灰色の線と、全部同じ14pxの文字にしてください。',
      uses:[['html-css/grid', '名前で区割り', '左・柄・右の3つに名前を付けて、置き場所を決めました。スマホでは、名前を縦に並べかえるだけです。', 'form'],
        ['ui-components/input', 'チェックボックス／ラジオボタン', 'こわれた所は、いくつでも選べる□。日は、1つだけの○。', '.uke']] },
    { id:'type', now:'見出しを縦書きで大きく。「骨」の字は、パソコンで本文の約6倍。', facts:MOJI,
      ask:'並びと文は変えずに、文字の大きさと太さだけを整えてください。書体は、太いゴシック体（Noto Sans JP）の1つだけです。見出しの[[「骨が」「骨を」]]をいちばん大きくして、本文14pxとの差（ジャンプ率）をはっきり付けます。次に目立たせるのは、直し代の合計です。ボタンの文字は「送信」に変えず、「6月14日に持っていく」のように、選んだ日と動詞のままにしてください。',
      uses:[['color-typography/typo', 'ジャンプ率', '「骨」の字と本文の差を、パソコンで約6倍に。店の仕事が、1字で伝わります。', 'h3'],
        ['ux-writing/buttons', '動詞のボタン', '押すと何が起きるかを、日にちまで書きました。', '.go']] },
    { id:'color', now:'灰色の雨に、黄色を1つ。朱は、直した所の合図。', facts:IRO,
      ask:'並びと文字は変えずに、色を付けてください。広さの割合は、[[雨の灰色]]が約6、[[傘の黄色]]が約3、残りの黒と朱が約1（60:30:10）です。黄色の大きな面は[[「傘」と「あずかり票」]]の2つにして、目が行き来するようにします。朱は、選んで直した所の合図に使ってください。',
      uses:[['color-typography/theory', '60:30:10の法則', '測ると、灰色が61%、黄色とその濃い色が33%、黒と朱が5%でした。', '.fuda']] },
    { id:'art', now:'黄色い箱が、本物のつくりの傘に。雨は、傘の外だけに降る。', facts:E,
      ask:'黄色い箱を、SVG で描いた[[「横から見た、開いた傘」]]に替えてください。軸の輪から出た受け骨が骨を支え、骨が布を張る、という[[本物の傘のつくり]]のとおりに描きます。見出しは、縦書きのまま、骨と骨の間の布の中に入れます。5か所を、番号の表と同じにこわしておき、ひと目で故障と分かる大きさにしてください。票は、ひもの付いた荷札の形にします。',
      uses:[['motion-machines/everyday', '傘がぱんと開く骨組み', '軸の輪・受け骨・骨・布のつながりを、この項目の立体の見本から、横向きの平らな絵に写しました。', '.e']] },
    { id:'move', now:'押した所だけが、直る。骨は、はね戻って細かくふるえる。', facts:UGOKI, at:'.saki circle:first-child, .kasa .n1', show:(S) => S.fix(0),
      ask:'[[こわれた所]]を選んだ時だけ、絵のその部品が直る動きを付けてください。部品ごとに、ばねの速さと減衰比（ゆれの止まりやすさ）を変えて、硬さのちがいを出します。選ぶのをやめたら、同じ動きでこわれた形へ戻します。動いている間も、すぐ次を押せるようにし、[[傘]]全体や雨は動かさないでください。スマホの帯の窓にも、同じ動きを映します。',
      tries:[['もう一度動かす', (S) => S.fix(0)], ['布を縫う', (S) => S.fix(2), '.ito'], ['持ち手をしめる', (S) => S.fix(4), '.te']],
      uses:[['motion-math/spring', '減衰比', '骨は0.15でよくふるえ、縫い目は1で行き過ぎません。部品の硬さの差が出ます。', '.e']] },
    { id:'done', now:'足りない時の知らせと、休みの日・選んだ行の見分けを足した。', facts:SIAGE, open:(S) => S.check(),
      ask:'最後の仕上げをしてください。[[直す所]]か名前が空のままボタンを押したら、受け付けずに、足りない欄のすぐそばへ「何が足りないか、どうすればよいか」を文と印で出し、最初の足りない欄へ移します。入力したら、知らせはすぐ消します。休みの[[水曜]]はしま模様にして、選べないことが見て分かるようにします。選んだ行は、チェックの印のほかに、地の色と線でも見分けられるようにしてください。',
      changes:[['休みの日', '.hi .off', 'しま模様で、選べない'], ['選んだ行', '.kowa li:has(:checked)', '白い地と、朱の線', (S) => S.pick()], ['名前の知らせ', '.fuda .err', '欄のすぐ下に、文と印', (S) => S.check()]],
      tries:[['空のまま押してみる', (S) => S.check(), '.kowa .err']],
      uses:[['accessibility/forms', 'エラーの特定と説明', '足りない欄のすぐ下に、文と印で。赤い色だけにはしません。', '.err'],
        ['accessibility/media', '動きを減らす設定に合わせる', 'ゆれを止めても、直った形と足し算は同じに出ます。', '.e']] },
  ],
  fixes:[
    ['左に大見出しとボタン、右に傘の写真、という、よくある店のページになった。', '見出しと写真を左右に分けないでください。[[傘]]を画面の上いっぱいに広げて屋根にし、見出しは[[傘の布]]の中へ縦書きで入れます。えらぶ欄と票は、[[傘の幅]]の内側に、[[柄]]をはさんで左右に置いてください。'],
    ['どこを押しても、傘全体がふわっとゆれるだけで、何が直ったか分からない。', '[[傘]]全体は動かさないでください。動かすのは、えらんだ部品1つだけです。こわれた形と直った形の2つを部品ごとに用意し、えらんだら、こわれた形から直った形へ、ばねで動かしてください。'],
  ],
  recipe:[['傘の大きさ', '幅は画面の88%（スマホは89%）。骨5本・布4枚'], ['見出し', '「骨が」「骨を」は、ほかの2行の1.7倍。布の幅が足りる高さから書き始める'], ['骨のばね', '1秒に3.4回・減衰比0.15。内側への行き過ぎは0.35倍'], ['縫い目', '1秒に1.1回・減衰比1。糸7本を、上から順に'], ['石突き', '1秒に3.2回・減衰比0.42。傘の半径の16%上から落とす'], ['色', '灰 #a9b4b9 と #f1f3f2、黄 #f8c800、黒 #17191c、朱 #c22a12'], ['できあがり', '持っていく日＋いちばん長い仕事の日数。水曜は数えない']],
  reduce:'部品はゆれずに、こわれた形から直った形へすぐ替わります。値段・日にち・まちがいの知らせは、同じように出ます。',
  prompt:`[[傘の修理屋「傘なおし 八本骨」（架空）]]の、予約の画面を1ページで作ってください。HTML・CSS・JavaScript だけで、外部の画像は使いません。[[雨の日に、こわれた傘を持っていく日を決める]]ための画面です。
・組み方：[[横から見た、開いた傘]]を画面の上いっぱいに広げて、屋根にする。[[傘の幅]]の内側だけを乾いた所にして、用事を全部そこに入れる。下はまん中の[[柄]]で左右に分け、左に「こわれた所」と「店へ、持っていく日」、右に「あずかり票」。スマホ（幅600px未満）では、絵・こわれた所・日・票・柄・住所の順の縦1列。
・動き：選んだ部品だけが、こわれた形から直った形へ動く。やめたら、同じ動きで戻る。[[傘]]全体と雨は動かさない。
・入れない物：降り続ける雨の動き、写真、紫のグラデーション、角丸のカード。
【中身】
${XS.list(NAKA.map(([k, v]) => [k, Array.isArray(v) ? v : v.replace('この段階では、名前や直す所が空でも通す', '名前か直す所が空なら、受け付けずに下の知らせを出す')]))}
【文字】太いゴシック体（Noto Sans JP）、本文14px
${XS.list(MOJI)}
【色】
${XS.list(IRO)}
【絵】SVG で描く
${XS.list(E)}
【動き】
${XS.list(UGOKI)}
【状態】
${XS.list(SIAGE)}`,
  code:`<!-- このまま .html として保存すると動く。骨1本と布1枚の、いちばん小さい形 -->
<svg viewBox="0 0 400 260" width="400"><path id="nuno" fill="#f8c800"/><path id="hone" fill="none" stroke="#17191c" stroke-width="3"/></svg>
<button id="naosu">骨を直す／折る</button>
<script>
// 骨 = 点の列。k は左右の位置。先の16%だけを、折れ具合（1 = 折れた、0 = まっすぐ）で外へ回す
function rib(k, ore){
  const L = [], n = 24;
  for (let i = 0; i <= n; i++){ const a = i / n * 1.43; L.push([230 + k * 180 * Math.sin(a) / 0.99, 30 + 170 * (1 - Math.cos(a)) / 0.86]); }
  const m = Math.round(n * .84), [px, py] = L[m], t = (ore > 0 ? ore : ore * .35) * 1.7;   // 内側への行き過ぎは0.35倍
  return L.map(([x, y], i) => i <= m ? [x, y] : [px + (x - px) * Math.cos(t) - (y - py) * Math.sin(t), py + (x - px) * Math.sin(t) + (y - py) * Math.cos(t)]);
}
// 布は、左右の骨の点の列と、ふちのくぼみで描く。だから骨が曲がれば、布もついてくる
function draw(ore){
  const a = rib(-1, ore), b = rib(-.3, 0), p = a.at(-1), q = b.at(-1);
  hone.setAttribute('d', 'M' + a.join('L'));
  nuno.setAttribute('d', 'M' + a.join('L') + 'Q' + [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 30] + ' ' + q + 'L' + b.reverse().join('L') + 'Z');
}
// ばね：1秒に3.4回ゆれる。減衰比0.15
let ore = 1, v = 0, to = 1, last = 0;
const w = 2 * Math.PI * 3.4, z = .15;
naosu.onclick = () => { to = 1 - to; };
requestAnimationFrame(function frame(now){
  const dt = Math.min(.03, (now - last) / 1000); last = now;
  v += (w * w * (to - ore) - 2 * z * w * v) * dt; ore += v * dt;
  draw(ore); requestAnimationFrame(frame);
});
</script>`,
});

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'shop', label:'お店と場所', icon:'⌂',
  intro:'来た人が、用事を1つすませる画面です（すべて架空）。',
  sections:[{ title:'来る前に、決まる', items:pick('kasa') }] }));
VD.annotate(TABS, { [IT.kasa.name]:{ verify:'店・値段・日数は架空です。計算と操作は、画面の幅1000・320・271pxで確かめました。実際の修理の値段や日数の目安ではありません。' } });
})();

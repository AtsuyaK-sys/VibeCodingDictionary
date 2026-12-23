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
  <div class="obi" aria-hidden="true"><div><span class="mado"><svg><use/><use/></svg><i class="n no"></i></span><output class="o1"></output><output class="o2"></output></div></div>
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
  { const r = rng(8); let d = ''; for (let i = 0; i < (nar ? 9 : 16); i++){ const k = r() < .5 ? -1 : 1, u = .1 + r() * .56, [x, y] = pt(k, u), a = u * F1, g = (nar ? 4 : 7) + r() * (nar ? 5 : 11); d += `<circle cx="${(x + k * sin(a) * g).toFixed(1)}" cy="${(y - cos(a) * g).toFixed(1)}" r="${(1.3 + r() * (nar ? .8 : 1.5)).toFixed(1)}"/>`; } q('.hane').innerHTML = d; }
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
  /* 動きの段階から：傘が画面の外にある間、下に付いてくる帯（スマホでは、票の合計が見えていれば出さない）。左の窓に、いま押した部品を大きく写す（同じ絵を use で映すので、直る動きもそのまま見える） */
  const obi = $('.obi'), see = { kasa:true, fuda:false }, U = obi.querySelectorAll('use'); U[0].setAttribute('href', `#${uid}-um`); U[1].setAttribute('href', `#${uid}-te`); U[1].setAttribute('x', cx - 28); U[1].setAttribute('y', ht);
  function lens(){
    const b = obi.querySelector('.no'), on = D.last != null; b.textContent = on ? D.last + 1 : ''; b.hidden = !on; b.classList.toggle('fx', !!D.on[D.last]);
    const s = R * (nar ? .95 : .5), at = [pt(-1, .84).map((z, i) => i ? z : z + s * .35), [cx, ay - th * .6], tp(4), [cx, by - R * .1], [cx + 14, ht + 70]][D.last], v = at ? [at[0] - s, at[1] - s / 2, s * 2, s] : [cx - R, ay - th - 10, R * 2, R * 2];
    obi.querySelector('svg').setAttribute('viewBox', v.map((x) => x.toFixed(1)).join(' '));
  }
  function show(){ obi.classList.toggle('on', S.has('move') && !see.kasa && !(nar && see.fuda) && !D.sent); }
  S.seen('.kasa', (v) => { see.kasa = v; show(); }); S.seen('.fuda dl', (v) => { see.fuda = v; show(); });
  const err = (p, inp, on) => { p.hidden = !on; if (inp) inp.setAttribute('aria-invalid', String(on)); };
  S.on('.kowa input', 'change', (ev) => { const i = D.last = +ev.target.value; D.on[i] = ev.target.checked; sp[i].to(D.on[i] ? 0 : 1); const c = paint(); S.say(`${PLAIN[i]}、${D.on[i] ? '直します' : 'やめました'}。合計${yen(c.sum)}。${c.L.length ? 'できあがりは' + c.dt : ''}`); });
  S.on('.hi input', 'change', (ev) => { D.day = +ev.target.value; const c = paint(); if (c.L.length) S.say(`${D.day}日に持っていくと、できあがりは${c.dt}`); });
  S.on(nm, 'input', () => { D.name = nm.value; if (nm.value.trim()) err(e2, nm, false); });
  nm.value = D.name;
  // 仕上げの段階で足す：足りない所を、その場所に出す
  const check = (focus) => { const a = !picked().length, b = !D.name.trim(); err(e1, null, a); err(e2, nm, b); if (focus && (a || b)) (a ? cks[0] : nm).focus(); return !a && !b; };
  S.on(form, 'submit', (ev) => { ev.preventDefault(); if (!S.has('done')){ VD.toast('受け付けた後の画面は、段階6で足します'); return; } if (!check(true)) return; D.sent = true; paint(); ato.focus({ preventScroll:true }); });
  S.on('.back', 'click', () => { D.sent = false; paint(); nm.focus({ preventScroll:true }); });
  S.onStep(() => { err(e1, null, false); err(e2, nm, false); if (D.sent && !S.has('done')){ D.sent = false; paint(); } else show(); });
  S.check = () => { D.sent = false; D.on = {}; D.last = null; D.name = nm.value = ''; sp.forEach((p) => p.to(1)); paint(); check(false); };   // 空のまま押した時
  S.pick = () => { if (D.sent || !picked().length) S.fix(0); };
  S.fix = (i) => { D.sent = false; D.last = i; sp[i].set(1); D.on[i] = true; sp[i].to(0); paint(); };
  paint();
}

/* 段階ごとの中身の表。段階の文といっしょにコピーされ、まとめて頼む文（prompt）にも、そのまま入る。値は CSS・JS と同じにする */
const NAKA = [
  ['上', '左「[[傘なおし 八本骨]]」、右「きょう 6月14日（月）　雨」'],
  ['見出し', '「[[骨が折れたら、骨を折ります。]]」。傘の四角の中'],
  ['左「こわれた所を、えらぶ」', ['チェックボックス。石突き（いしづき）と露先（つゆさき）は、ふりがな付き', ...PARTS.map((q, i) => `${i + 1} [[${PLAIN[i]}／${q[1]}／${yen(q[2])}／${q[3] ? q[3] + '日' : '当日'}]]`)]],
  ['左「店へ、持っていく日」', 'ラジオボタン。6月14日（月）〜20日（日）。はじめは14日。[[水曜]]は「休み」で選べない'],
  ['右「あずかり票」', '直し代「0円」、できあがり「－」、説明の文、「お名前」の欄と「様」、ボタン「6月14日に持っていく」（日は、選んだ日に変わる）'],
  ['番号', '1〜5の丸い札を、行の頭と絵の中に（5は持ち手）。絵の番号でも選べる'],
  ['説明の文', '選ぶ前「傘の番号か、表の行を押すと、ここに値段と日が出ます。」。選んだ後「骨1,800円＋布2,400円。いちばん長い仕事で5日。」。当日だけなら「その日のうちに直ります。」'],
  ['計算', 'できあがりは、持っていく日から、いちばん長い日数だけ先（水曜は数えない）。14日に骨なら「6月18日（金）」'],
  ['いちばん下', '「[[しぐれ坂3丁目、石段の下]]」「[[10時から18時　水曜休み]]」「店も町も、架空です」'],
  ['スマホ（幅600px未満）', '傘・こわれた所・日・票・持ち手・住所の縦1列。日は2段'],
];
const MOJI = [
  ['見出し', '右から「骨が」「折れたら、」「骨を」「折ります。」。太さ900。「骨が」「骨を」は、ほかの1.7倍で、本文の約6倍（スマホ約3倍）'],
  ['直し代の合計', '44px（スマホ36px）、太さ900。できあがりと日にちは20px'],
  ['店の名前', '27pxの縦書き（スマホ21pxの横書き）'],
  ['欄の見出し・ボタン', '18px、太さ900'],
  ['品の名前と値段', '16px（スマホ14px）、太さ700。説明と日数は12.5px'],
];
const IRO = [
  ['傘の外', '雨の灰色 #a9b4b9'],
  ['傘の下', '白っぽい灰色 #f1f3f2。日のますと名前の欄は白'],
  ['傘と票', '黄色 #f8c800'],
  ['文字・線・番号・ボタン・選んだ日', '黒 #17191c。選んだ日には黄色の点'],
  ['選んだ所の番号', '朱 #c22a12'],
];
const E = [
  ['傘の形', '幅は画面の88%、高さは幅の約半分。スマホは幅89%、高さは幅の4分の3'],
  ['骨と布', '見える骨5本に布4枚。布は左から #dcab00・#ffd62e・#f8c800・#cf9e00、裏側は #8a6a00。ふちに点線の縫い目'],
  ['柄', '太さ6pxの黒。持ち手はJの形で太く、黄色の輪が1本。ぬけた所は灰色 #6d777c'],
  ['こわれ方', ['1 左はしの骨の先が外へ折れ、布ごとめくれる', '2 てっぺんの石突きが無く、点線だけ', '3 右はしの布が、ふちから縦に大きく破れる（奥は #2c2200）', '4 まん中の布の角が、上へめくれる', '5 持ち手が18pxぬけて30度かたむく。横に、ぐらつきの線']],
  ['雨', '長さ12〜42pxの白い線を少しななめに、280×360pxごとに46本。布の上に、はねた丸い粒を少し'],
  ['票', '上の角を34pxずつ落とし、穴のふちは朱。スマホでは、柄からひもで下げる'],
];
const UGOKI = [
  ['骨', '1秒に3.4回ゆれ、減衰比0.15。内側への行き過ぎだけ0.35倍'],
  ['石突き', '1秒に3.2回、減衰比0.42。傘の半径の16%上から落ちて、はまる'],
  ['布', '1秒に1.1回、減衰比1。約0.7秒で閉じ、朱の糸7本が上から順に渡る'],
  ['露先', '1秒に3.8回、減衰比0.2'],
  ['持ち手', '1秒に2.6回、減衰比0.22'],
  ['下の帯', '高さ84px、黒い地に白い文字。左の窓に部品の絵と番号、右に直し代とできあがり'],
];
const SIAGE = [
  ['直す所が空', '「直す所が、まだです。1つ以上、えらんでください。」'],
  ['名前が空', '「お名前が、まだです。傘に付ける札に書きます。」'],
  ['知らせの形', '白い地に、赤 #a01a06 の枠と文字、「！」の丸い印'],
  ['休みの日', '灰色のななめのしま（#d5dbdb と #e7ebea）'],
  ['選んだ行', '白い地と、左はしに太さ5pxの朱の線'],
  ['受け付けた後の票', '「番号 73」（104px、スマホ84px）、「6月14日（月）に、傘を持ってきてください。」、名前、直す所、直し代、できあがり、ボタン「内容を変える」。左の欄は止める'],
];
const NERAI = '[[横から見た、開いた傘]]を画面いっぱいの屋根に見立て、用事は全部その下の乾いた所ですませる画面にします。';

IT.kasa = XS.item({
  cls:'mx-x-shop-kasa', name:'傘の修理屋：こわれた所を押すと、絵の傘が直り、値段と日が決まる', en:'Umbrella Repair Desk',
  head:['傘の修理屋の予約', 'こわれた所を選んで、持っていく日を決める'],
  tags:['予約', '見積もり', '黄色', '縦書き'],
  desc:'雨の日に、こわれた傘を持っていく予約をする画面です。大きな傘の下だけが乾いていて、用事は全部そこに入れました。傘の番号か表の行を押すと、曲がった骨がはね戻り、布が縫われ、直し代とできあがりの日が足し算されます。日を選び、名前を書いて押すと、あずかり番号が出ます。',
  html:kasaHTML, build:kasa,
  steps:[
    { id:'frame', now:'用事の順に、場所を決めた。上に絵、左でえらぶ、右で決まる。', facts:NAKA,
      ask:NERAI + '下の欄は全部、[[傘の幅]]の内側に入れます。[[傘の柄]]は、そのまま下へのびて、左右のしきりになります。左で選ぶと、右の「あずかり票」に答えが出ます。まず骨組みだけを、CSS の grid で区割りして作ってください。傘と持ち手は名前を書いた四角、ほかは灰色の線と14pxの文字だけです。計算は、もう動かします。',
      mine:'屋根＝その題材でいちばん大きい物の形。用事は、その形の中か下に全部入れる。',
      uses:[['html-css/grid', '名前で区割り', '左・柄・右の3つに名前を付けて、置き場所を決めました。スマホでは、名前を縦に並べかえるだけです。', 'form'],
        ['ui-components/input', 'チェックボックス／ラジオボタン', 'こわれた所は、いくつでも選べる□。日は、1つだけの○。', '.uke']] },
    { id:'type', now:'見出しを縦書きで大きく。「骨」の字は、パソコンで本文の約6倍。', facts:MOJI,
      ask:'店の仕事が、見出しの[[「骨」]]の1字で伝わるようにします。見出しは縦書き4行で、[[傘の布]]の中だけに入れ、ふちから出しません。本文14pxとの差（ジャンプ率）を、はっきり付けてください。次に目立たせるのは、直し代の合計です。書体は Noto Sans JP だけ。ボタンは「送信」にせず、日と動詞のままにします。',
      mine:'「骨」＝題材を、1字か1語で表す言葉。直し代＝使う人が、いちばん知りたい答え。',
      uses:[['color-typography/typo', 'ジャンプ率', '「骨」の字と本文の差を、パソコンで約6倍に。店の仕事が、1字で伝わります。', 'h3'],
        ['ux-writing/buttons', '動詞のボタン', '押すと何が起きるかを、日にちまで書きました。', '.go']] },
    { id:'color', now:'灰色の雨に、黄色を1つ。朱は、直した所の合図。', facts:IRO,
      ask:'[[雨の灰色]]の中で、[[傘の黄色]]が真っ先に目に入る画面にします。傘の幅の下は、乾いた所なので、いちばん下まで明るい地にします。その外は、上から下まで雨の灰色です。黄色の大きな面は[[傘とあずかり票]]だけ。広さは、灰色6・黄色3・黒と朱1（60:30:10）ほどにしてください。',
      mine:'灰色＝まわりの景色の色。黄色＝いちばん見せたい物の色。朱＝選んだ印。',
      uses:[['color-typography/theory', '60:30:10の法則', '測ると、灰色が61%、黄色とその濃い色が33%、黒と朱が5%でした。', '.fuda']] },
    { id:'art', now:'黄色い箱が、本物のつくりの傘に。雨は、傘の外だけに降る。', facts:E,
      ask:'[[傘]]が、本当に雨をよけている屋根に見えるようにします。四角を、SVG の、丸く高いドーム形の傘に替えてください。軸の輪から出た受け骨が骨を支え、骨が布を張り、ふちの下から裏側が見えるつくりです。[[柄]]は、傘のまん中から下へのびてしきりになり、いちばん下が持ち手です。雨は傘の外だけに降らせます。番号の5か所を、ひと目で分かる大きさでこわします。票は、傘からひもで下げた荷札です。',
      mine:'傘＝いちばん見せたい物。こわれた5か所＝お客さんが選ぶ物。柄＝欄を分ける、絵の一部。',
      uses:[['motion-machines/everyday', '傘がぱんと開く骨組み', '軸の輪・受け骨・骨・布のつながりを、この項目の立体の見本から、横向きの平らな絵に写しました。', '.e']] },
    { id:'move', now:'押した所だけが、直る。骨は、はね戻って細かくふるえる。', facts:UGOKI, at:'.saki circle:first-child, .kasa .n1', show:(S) => S.fix(0),
      ask:'[[こわれた所]]を選ぶと、その部品だけが、目の前で直る画面にします。部品ごとに、ばねの速さと減衰比（ゆれの止まりやすさ）を変えて、硬さのちがいを出してください。選ぶのをやめたら、同じ動きで戻します。[[傘]]全体と雨は動かしません。傘が画面の外にある時は、下に帯を出し、いま押した部品が直る所と、合計を見せてください。',
      mine:'直り方＝その物が、本当に動く時の動き。硬い物は細かくふるえ、やわらかい物はゆっくり閉じる。',
      tries:[['もう一度動かす', (S) => S.fix(0)], ['布を縫う', (S) => S.fix(2), '.ito'], ['持ち手をしめる', (S) => S.fix(4), '.te']],
      uses:[['motion-math/spring', '減衰比', '骨は0.15でよくふるえ、縫い目は1で行き過ぎません。部品の硬さの差が出ます。', '.e']] },
    { id:'done', now:'足りない時の知らせ、休みの日と選んだ行の見分け、受け付けた後の画面を足した。', facts:SIAGE, open:(S) => S.check(),
      ask:'まちがえても迷わず、最後の番号まで進める画面にします。[[直す所]]か名前が空のまま押したら、受け付けずに、足りない欄のすぐそばへ、何をすればよいかを文と印で出し、最初の足りない欄へ移します。入力したら消します。休みの[[水曜]]と選んだ行は、模様や線でも見分けられるようにします。受け付けたら、[[あずかり票]]の中だけを、番号の画面に替えてください。',
      mine:'番号の票＝申しこんだ後に、お客さんが持って帰る物。',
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
  prompt:`${NERAI}[[傘の修理屋「傘なおし 八本骨」（架空）]]の予約の画面です。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：下の欄は全部、[[傘の幅]]の内側に入れる。[[柄]]は傘のまん中からそのまま下へのびて、左右のしきりになり、いちばん下が持ち手。左で「こわれた所」と「日」を選ぶと、右の「あずかり票」に、値段とできあがりの日が出る。
・地の色：[[傘の幅]]の下だけを、乾いた明るい地にして、いちばん下まで続ける。その外は、上から下まで雨の灰色。
・見出し：縦書きで、傘の布の中だけに入れ、ふちから出さない。
・動き：選んだ部品だけが、こわれた形から直った形へ動く。やめたら、同じ動きで戻る。傘全体と雨は動かさない。
・終わり方：足りない欄があれば受け付けずに、その欄のすぐそばに知らせを出し、最初の足りない欄へ移す。受け付けたら、票の中だけを番号の画面に替える。
・入れない物：写真、紫のグラデーション、角丸のカード。
【中身】
${XS.list(NAKA)}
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

/* ---- ここから：宿・花屋・貸し自転車 ---- */
/* 見出しに使う書体。ほかの辞典と同じく、使う物だけを Google Fonts から読む */
{ const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@400;600&family=Zen+Maru+Gothic:wght@500;700;900&family=Chakra+Petch:wght@600;700&family=Zen+Kaku+Gothic+New:wght@500;700;900&display=swap'; document.head.append(l); }
// 見本の中の id を、件ごと・作り直しごとに別の名前にする
let uidN = 0;
const uids = (S) => { const u = 'x' + (++uidN); S.$$('[id^="ID-"],[for^="ID-"],[name^="ID-"],[aria-describedby],[aria-labelledby]').forEach((n) => ['id', 'for', 'name', 'aria-describedby', 'aria-labelledby'].forEach((a) => { const v = n.getAttribute(a); if (v) n.setAttribute(a, v.replace(/ID-/g, u + '-')); })); return u; };
const esc = (s) => s.replace(/[&<>]/g, '');

/* ---------- 山の宿 六つ窓 ---------- 宿の正面図。窓1つが部屋1つ。空いている部屋は雨戸が閉まり、選ぶと戸袋へすべって開く */
const YADO = [   // 名前, 広さ, 何人まで, 中にある物, 1人ぶん
  ['ぶな', 6, 2, '沢が見える', 11000], ['とち', 8, 3, '本棚がある', 12000], ['ほお', 8, 3, '木の風呂つき', 14500],
  ['かつら', 10, 4, 'いろりがある', 13500], ['なら', 6, 2, '窓ぎわに机', 10500], ['くり', 12, 4, '屋根裏がある', 13000],
];
const YDAY = [14, 15, 16, 17, 18, 19, 20, 21], YBOOK = {   // その日に、もう泊まる人がいる部屋：人数
  14:{ 1:2, 4:1 }, 15:{ 0:2, 1:3, 2:2, 3:4, 5:3 }, 16:{ 3:4 }, 17:{}, 18:{ 2:2 }, 19:{ 0:2, 1:3, 2:3, 3:4, 4:2, 5:4 }, 20:{ 0:1, 5:4 }, 21:{ 2:2, 3:3, 4:2 } };
const ydow = (d) => '日月火水木金土'[new Date(2027, 4, d).getDay()], yset = (d, n) => YADO.map((r, i) => i).filter((i) => !(i in YBOOK[d]) && YADO[i][2] >= n);
const yprice = (i, d, n) => (YADO[i][4] + (ydow(d) === '土' ? 2000 : 0)) * n;

/* 部屋の中の絵（240×150）。畳と奥の壁は同じで、置いてある物だけがちがう */
const yroom = (i) => {
  const base = `<path class="ka" d="M0 0H240V96H0Z"/><path class="ta" d="M0 96H240V150H0Z"/><path class="tl" d="M0 96H240M80 96L56 150M160 96L184 150M66 122H174"/>`;
  return base + [
    `<circle cx="120" cy="50" r="37" class="so"/><path class="mi" d="M84 58q18 -14 36 -6t36 -8a37 37 0 0 1 -72 14Z"/><path class="wa" d="M92 63q10 -6 20 -2t20 -4 18 -2M98 72q9 -4 18 -1t24 -4"/><circle cx="120" cy="50" r="37" class="wk"/><path class="wk" d="M120 13V87"/>`,
    `<path class="ko" d="M58 14H182V96H58Z"/><path class="ka" d="M63 19H177V51H63ZM63 56H177V92H63Z"/>${[[68, 24, 27, 'mi'], [77, 28, 23, 'sh'], [85, 22, 29, 'ko'], [96, 26, 25, 'aa'], [105, 23, 28, 'mi'], [128, 27, 24, 'ko'], [138, 24, 27, 'mi'], [150, 29, 22, 'sh'], [70, 62, 30, 'ko'], [81, 65, 27, 'mi'], [90, 60, 32, 'mi'], [116, 66, 26, 'aa'], [126, 61, 31, 'ko'], [138, 63, 29, 'sh'], [149, 60, 32, 'mi'], [160, 66, 26, 'ko']].map(([x, y, h, c]) => `<path class="${c}" d="M${x} ${y}h7.5v${h}h-7.5z"/>`).join('')}`,
    `<path class="yu" d="M96 44q-9 -9 0 -18t0 -18M120 40q-9 -10 0 -19t0 -19M144 44q-9 -9 0 -18t0 -18"/><path class="ko" d="M62 60H178L170 112H70Z"/><path class="kl" d="M85 60L88 112M108 60L109 112M132 60L131 112M155 60L152 112M64 74H176M68 102H172"/><ellipse cx="120" cy="60" rx="58" ry="9" class="sh"/><ellipse cx="120" cy="60" rx="52" ry="6.4" class="so"/>`,
    `<path class="wk" d="M120 0V52"/><path class="sm" d="M98 60q0 -14 22 -14t22 14l-3 20h-38Z"/><path class="sl" d="M100 58q0 -30 20 -30t20 30M142 62l12 -8"/><path class="ko" d="M66 98H174L190 124H50Z"/><path class="sm" d="M80 103H160L170 118H70Z"/><path class="aa" d="M108 114q-4 -12 6 -20q0 8 6 10q2 -8 8 -12q8 12 4 22Z"/>`,
    `<path class="so" d="M58 12H140V62H58Z"/><path class="mi" d="M58 62V44l14 -14 12 12 16 -20 18 22 10 -8 12 10V62Z"/><path class="wk" d="M58 12H140V62H58ZM99 12V62"/><path class="ko" d="M50 76H190V84H50ZM58 84h7v26h-7ZM175 84h7v26h-7Z"/><path class="sl" d="M168 75V52l-14 -10"/><path class="mi" d="M146 36l18 4 -6 14 -18 -8Z"/><path class="sh" d="M92 71h34v5h-34ZM96 66h30v5h-30Z"/>`,
    `<path class="so" d="M0 0H240V30H0Z"/><path class="ko" d="M0 30H240V38H0Z"/><path class="ka" d="M128 0H200V38H128Z"/><path class="wl" d="M140 -4L118 112M186 -4L164 112M137 14H183M133.500 34H180M129.500 54H176M126 74H172M122 94H168"/><path class="mi" d="M20 30v-12h52v12Z"/><path class="sh" d="M20 18h18v12h-18z"/>`,
  ][i];
};
const yzabu = (n) => Array.from({ length:n }, (_, k) => { const x = 120 + (k - (n - 1) / 2) * 44; return `<ellipse cx="${x}" cy="137" rx="19" ry="7.500" class="za"/><path class="zb" d="M${x - 5} 135.500h10"/>`; }).join('');
const yshoji = (n, i) => `<path class="ak" d="M0 0H240V150H0Z"/>${Array.from({ length:n }, (_, k) => { const x = 128 + (k - (n - 1) / 2) * 46, a = (k + i) % 2; return `<g class="hi" transform="translate(${x} ${a ? 5 : 0}) scale(${k < n / 2 ? 1 : -1} 1)"><path d="M-25 150q-1 -42 17 -50l2 -9h12l3 9q17 7 18 50Z"/><path d="M-13 78q0 -15 14 -15q13 0 13 13l3 6l-3.500 1.500q0 9 -9 9.500h-7q-10 -2 -10.500 -15Z"/>${a ? '<circle cx="-12" cy="64" r="7"/><path d="M-15 80q-4 -20 15 -20q13 0 15 11q-12 -4 -18 0q-2 8 -5 12Z"/>' : '<path d="M-14 82q-3 -23 15 -23q12 0 14 11q-14 0 -19 1Z"/>'}</g>`; }).join('')}<path class="hi tb" d="M56 134H200V140H190V150H183V140H73V150H66V140H56ZM118 134v-9q0 -6 10 -6t10 6l7 -4 -4 13ZM86 134v-8h9v8ZM160 134v-8h9v8Z"/><path class="kk" d="M20 0V150M40 0V150M80 0V150M100 0V150M140 0V150M160 0V150M200 0V150M220 0V150M0 30H240M0 60H240M0 90H240M0 120H240"/><path class="kf" d="M0 2H240M60 0V150M120 0V150M180 0V150M0 148H240"/>`;

const yadoHTML = `
  <div class="yama" data-pic="山と杉"></div>
  <header class="na" data-box><p>山の宿</p><b>六つ窓</b></header>
  <p class="kyo">1泊2食つき　全部で6部屋</p>
  <h3>泊まる部屋の、<span>雨戸をあける。</span></h3>
  <form class="ie" novalidate>
    <div class="yane" data-pic="屋根"></div>
    <div class="noki" data-box>
      <fieldset class="hi"><legend>泊まる日</legend><p class="tuki">5月</p><div>${YDAY.map((d) => `<label><input type="radio" name="ID-d" value="${d}"><span><small>${ydow(d)}</small><b>${d}</b><output></output></span></label>`).join('')}</div></fieldset>
      <div class="nin" role="group" aria-labelledby="ID-n"><p id="ID-n">人数</p><button type="button" class="he" aria-label="1人へらす">−</button><output class="ni"></output><button type="button" class="fu" aria-label="1人ふやす">＋</button></div>
      <p class="sir"><output></output></p>
    </div>
    <fieldset class="heya" data-box aria-describedby="ID-e1"><legend>部屋</legend>
      <p class="err" id="ID-e1" hidden>部屋が、まだです。値段の出ている窓を1つ、えらんでください。</p>
      <div class="mado">${YADO.map((r, i) => `<label class="ma"><input type="radio" name="ID-r" value="${i}"><span class="wi" data-pic="窓"><svg viewBox="0 0 240 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg><i class="am"></i><i class="am"></i><i class="am"></i><i class="am"></i><i class="to"></i></span><span class="fu2"><b>${r[0]}</b><small class="se">${r[1]}畳・${r[2]}人まで</small><small class="mo">${r[3]}</small><output class="ne"></output></span></label>`).join('')}</div>
    </fieldset>
    <div class="ge">
      <div class="hisa" data-pic="ひさし"></div>
      <div class="kabe"><i class="cho" aria-hidden="true"></i><p>着く時間<b>3時から6時</b></p><p>夕食<b>6時半</b></p><p>帰る日の朝<b>10時まで</b></p></div>
      <div class="gen" data-box>
        <p class="nore" aria-hidden="true"><span>六</span><span>つ</span><span>窓</span></p>
        <div class="mae">
          <dl><div><dt>日</dt><dd><output class="o1"></output></dd></div><div><dt>人数</dt><dd><output class="o2"></output></dd></div><div><dt>部屋</dt><dd><output class="o3"></output></dd></div><div class="dai"><dt>合計</dt><dd><output class="o4"></output></dd></div></dl>
          <div class="kaku"><p class="nam"><label for="ID-nm">お名前</label><input type="text" id="ID-nm" autocomplete="name" aria-describedby="ID-e2"></p>
          <p class="err" id="ID-e2" hidden>お名前が、まだです。宿帳に書きます。</p>
          <button type="submit" class="go"><output aria-live="off"></output></button></div>
        </div>
        <div class="ato" hidden tabindex="-1"><p class="fd" aria-hidden="true"></p><div><p class="ok"></p><p class="uti"></p><button type="button" class="back">内容を変える</button></div></div>
      </div>
      <div class="kabe r"><i class="cho" aria-hidden="true"></i><p>山道のバス終点から<b>歩いて4分</b></p><p><span>宿も山も、</span><span>架空です</span></p></div>
    </div>
  </form>
  <div class="ji" aria-hidden="true"><i></i><i></i><i></i></div>`;

function yado(S){
  const { $, $$, w, nar, data } = S, D = (data.day = data.day || 14, data.n = data.n || 2, data.name = data.name || '', data.r = data.r ?? null, data);
  uids(S);
  const MA = $$('.ma'), go = $('.go output'), nm = $('.nam input'), mae = $('.mae'), ato = $('.ato'), e1 = $('.heya .err'), e2 = $('.gen .err'), yen2 = (n) => n.toLocaleString('ja-JP') + '円', free = (i) => yset(D.day, D.n).includes(i);

  /* 山と杉。家の両わきの杉は、地面から立つので、画面の高さが決まってから描く */
  const yama = $('.yama');
  function cedar(x, base, h, wd, seed, c){   // 枝が段になって垂れる、細い三角
    const r = rng(seed), n = Math.round(h / (wd * (h > 300 ? .52 : .9))); let L = '', R = ''; for (let i = 0; i <= n; i++){ const u = i / n, y = base - h + h * .95 * u, a = wd * Math.pow(u, .6) * (.74 + r() * .4), b = wd * Math.pow(u, .6) * (.74 + r() * .4), d1 = h / n * (.7 + r() * .5), d2 = h / n * (.7 + r() * .5), f = (z) => z.toFixed(1); L += `L${f(x - a * .42)} ${f(y)}Q${f(x - a * .62)} ${f(y + d1 * .8)} ${f(x - a)} ${f(y + d1)}`; R = `L${f(x + b)} ${f(y + d2)}Q${f(x + b * .62)} ${f(y + d2 * .8)} ${f(x + b * .42)} ${f(y)}` + R; }
    return `<path class="${c}" d="M${x} ${base - h - 4}${L}L${x - wd * .1} ${base - h * .03}V${base}H${x + wd * .1}V${base - h * .03}${R}Z"/>`;
  }
  function scene(){
    if (!S.has('art')){ yama.innerHTML = ''; return; }
    const H = S.root.clientHeight, y0 = $('.ie').offsetTop, g = $('.ie').offsetLeft, base = H - $('.ji').offsetHeight + 8, r = rng(5), ridge = (y, a, k, s) => { let d = `M0 ${H}V${y}`; for (let x = 0; x <= w; x += nar ? 8 : 12) d += `L${x} ${(y - a * (.5 + .5 * sin(x / w * k + s)) - a * .35 * sin(x / w * k * 2.7 + s * 2)).toFixed(1)}`; return d + `L${w} ${H}Z`; };
    const far = []; for (let x = -10; x < w + 20; x += (nar ? 9 : 17) * (.8 + r() * .5)) far.push(cedar(x, y0 + (nar ? 66 : 118), (nar ? 52 : 104) * (.62 + r() * .5), nar ? 7 : 13, Math.floor(r() * 999), 'c1'));
    const side = nar ? [[2, .92, 15, 'c2'], [w - 2, .97, 15, 'c2']] : [[g * .92, .84, 44, 'c3'], [w - g * .9, .8, 44, 'c3'], [g * .3, .98, 56, 'c2'], [w - g * .22, .93, 58, 'c2']];
    yama.innerHTML = `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" aria-hidden="true"><path class="m1" d="${ridge(y0 - (nar ? 34 : 40), nar ? 44 : 92, 5.2, .4)}"/><path class="m2" d="${ridge(y0 + (nar ? 4 : 14), nar ? 30 : 62, 7.4, 2.6)}"/>${far.join('')}${side.map(([x, k, wd, c], i) => cedar(x, base, (base) * k - (nar ? 60 : 30), wd, 11 + i * 7, c)).join('')}</svg>`;
  }
  let hh = 0; const ro = new ResizeObserver(() => { if (S.root.clientHeight !== hh){ hh = S.root.clientHeight; scene(); } }); ro.observe(S.root); S.offs.push(() => ro.disconnect());

  /* 屋根：寄せ棟。たての線が瓦の列 */
  { const W = $('.ie').clientWidth + (nar ? 12 : 60), H = nar ? 54 : 104, a = nar ? 34 : 120; let d = ''; for (let x = 0; x <= W; x += nar ? 9 : 15) d += `M${x} ${H - 10}L${(a + (x / W) * (W - 2 * a)).toFixed(1)} 10`; $('.yane').innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><path class="ya" d="M0 ${H - 10}L${a} 8H${W - a}L${W} ${H - 10}Z"/><path class="yl" d="${d}M${a * .5} ${H / 2}H${W - a * .5}"/><path class="yr" d="M${a - 8} 0H${W - a + 8}V11H${a - 8}ZM0 ${H - 13}H${W}V${H}H0Z"/></svg>`; }

  /* 雨戸：4枚が、連結の遊びの分だけ遅れて動きだし、同じ速さで戸袋へ入る。q = 0（閉）〜1（開） */
  const T = 1.05, LAG = .075, V = (T - LAG * 3 - .16) / 4, q = MA.map(() => 0), turn = MA.map(() => 0), AM = MA.map((m) => [...m.querySelectorAll('.am')]), SV = MA.map((m) => m.querySelector('svg'));
  function put(i, k){
    q[i] = k; const t = k * T;
    AM[i].forEach((e, j) => { const s = max(0, t - j * LAG), full = (j + 1) * V, d = min(s, full) / V, late = s - full, hop = late > 0 && k < 1 ? .07 * Math.exp(-late * 26) * Math.abs(sin(late * 34)) : 0; e.style.transform = `translateX(${(-(d - hop) * 100).toFixed(2)}%)`; });
    SV[i].style.opacity = k ? (.35 + .65 * clamp(k * 1.5 - .3)).toFixed(3) : 0;
  }
  function slide(i, to, anim = true){
    const my = ++turn[i], from = q[i]; if (!anim || from === to){ put(i, to); return; }
    S.tween(T * Math.abs(to - from), (k) => { if (my === turn[i]) put(i, lerp(from, to, k)); }, (k) => k);
  }

  const err = (p, inp, on) => { p.hidden = !on; if (inp) inp.setAttribute('aria-invalid', String(on)); };
  function paint(first){
    const ok = yset(D.day, D.n), B = YBOOK[D.day]; let note = '';
    if (D.r !== null && !ok.includes(D.r)){ note = D.r in B ? `「${YADO[D.r][0]}」は、${D.day}日は先客があります。` : `「${YADO[D.r][0]}」は${YADO[D.r][2]}人までです。`; const o = D.r; D.r = null; D.sent = false; if (!(o in B)) slide(o, 0); }
    $$('.hi input').forEach((x) => { const d = +x.value, n = yset(d, D.n).length; x.checked = d === D.day; x.disabled = yset(d, 1).length === 0; x.parentNode.querySelector('output').textContent = x.disabled ? '満室' : '空き' + n; x.parentNode.classList.toggle('off', x.disabled); });
    $('.ni').textContent = D.n + '人'; $('.he').disabled = D.n <= 1; $('.fu').disabled = D.n >= 4;
    $('.sir output').textContent = note + (ok.length ? `${D.day}日に${D.n}人で泊まれる部屋は、${ok.length}つ。雨戸を押すと、開きます。` : `${D.day}日は、${D.n}人で泊まれる部屋がありません。ほかの日をえらんでください。`);
    MA.forEach((m, i) => {
      const inp = m.querySelector('input'), taken = i in B, st = taken ? 'taken' : ok.includes(i) ? 'free' : 'small'; m.className = 'ma ' + st + (D.r === i ? ' on' : ''); inp.checked = D.r === i; inp.disabled = !ok.includes(i);
      m.querySelector('.ne').innerHTML = taken ? '先客あり' : st === 'small' ? `${D.n}人は入れません` : `${D.n}人で<b>${yen2(yprice(i, D.day, D.n))}</b>`;
      const key = taken ? 's' + B[i] : 'r' + D.n; if (m.dataset.k !== key){ m.dataset.k = key; SV[i].innerHTML = taken ? yshoji(B[i], i) : yroom(i) + yzabu(min(D.n, YADO[i][2])); }
      if (taken) slide(i, 1, false); else if (first || (D.r !== i && m.dataset.was === 's')) slide(i, D.r === i ? 1 : 0, false); m.dataset.was = taken ? 's' : 'r';
    });
    const dt = `5月${D.day}日（${ydow(D.day)}）`, R = D.r === null ? null : YADO[D.r]; $('.o1').textContent = dt + 'から1泊'; $('.o2').textContent = D.n + '人'; $('.o3').textContent = R ? R[0] : '－'; $('.o4').textContent = R ? yen2(yprice(D.r, D.day, D.n)) : '0円';
    go.textContent = R ? `「${R[0]}」を1泊とる` : '部屋をとる';
    if (R) err(e1, null, false);
    mae.hidden = !!D.sent; ato.hidden = !D.sent; $$('fieldset').forEach((x) => { x.disabled = !!D.sent; }); if (D.sent) $$('.nin button').forEach((x) => { x.disabled = true; });
    $('.fd').textContent = R ? R[0] : ''; $('.ok').textContent = `${dt}、お待ちしています。`;
    $('.uti').innerHTML = `<span>${esc(D.name.trim()) || '（お名前なし）'} 様　${D.n}人</span><span>${R ? `${R[0]}（${R[1]}畳）　${yen2(yprice(D.r, D.day, D.n))}` : ''}</span><span>3時から6時の間に着いてください。</span>`;
  }
  const choose = (i) => { const o = D.r; if (o !== null && o !== i) slide(o, 0); D.r = i; D.sent = false; slide(i, 1); paint(); const r = YADO[i]; S.say(`「${r[0]}」の雨戸が開きました。${r[3]}。${D.n}人で${yen2(yprice(i, D.day, D.n))}`); };
  S.on('.heya input', 'change', (ev) => choose(+ev.target.value));
  S.on('.hi input', 'change', (ev) => { D.day = +ev.target.value; paint(); S.say($('.sir output').textContent); });
  const step = (k) => { D.n = clamp(D.n + k, 1, 4); paint(); S.say(D.n + '人。' + $('.sir output').textContent); };
  S.on('.he', 'click', () => step(-1)); S.on('.fu', 'click', () => step(1));
  nm.value = D.name; S.on(nm, 'input', () => { D.name = nm.value; if (nm.value.trim()) err(e2, nm, false); });
  const check = (focus) => { const a = D.r === null, b = !D.name.trim(); err(e1, null, a); err(e2, nm, b); if (focus && (a || b)) ((a && $('.ma input:not(:disabled)')) || nm).focus(); return !a && !b; };
  S.on('form', 'submit', (ev) => { ev.preventDefault(); if (!S.has('done')){ VD.toast('部屋をとった後の画面は、段階6で足します'); return; } if (!check(true)) return; D.sent = true; paint(); ato.focus({ preventScroll:true }); ato.scrollIntoView({ block:'center', behavior:MX.still() ? 'auto' : 'smooth' }); });
  S.on('.back', 'click', () => { D.sent = false; paint(); nm.focus({ preventScroll:true }); });
  S.onStep(() => { err(e1, null, false); err(e2, nm, false); if (D.sent && !S.has('done')) D.sent = false; paint(); scene(); });
  S.check = () => { D.sent = false; if (D.r !== null) slide(D.r, 0); D.r = null; D.name = nm.value = ''; paint(); check(false); };
  S.open = (i, d, n) => { D.sent = false; if (d) D.day = d; if (n) D.n = n; if (D.r !== null && D.r !== i) slide(D.r, 0); D.r = null; paint(); slide(i, 0, false); D.r = i; slide(i, 1); paint(); };
  S.four = () => { if (D.r === null || YADO[D.r][2] >= 4) S.open(2, 14, 2); D.n = 4; paint(); };   // 入れない人数にすると、雨戸が閉まる
  paint(true);
}

/* 段階ごとの中身の表 */
const YN = [
  ['いちばん上', '左「[[山の宿 六つ窓]]」、右「1泊2食つき　全部で6部屋」、見出し「[[泊まる部屋の、雨戸をあける。]]」'],
  ['軒の下', '「泊まる日 5月」：14日（金）〜21日（金）の8枚の札（ラジオボタン）。曜日・日・「空き4」（その人数で泊まれる部屋の数）。その下に文「14日に2人で泊まれる部屋は、4つ。雨戸を押すと、開きます。」。右に「人数」：− 2人 ＋、1〜4人'],
  ['窓（部屋）', YADO.map((r) => `[[${r[0]}／${r[1]}畳・${r[2]}人まで／${r[3]}／1人${r[4].toLocaleString('ja-JP')}円]]`)],
  ['値段', '1人ぶん×人数。[[土曜は1人2,000円増し]]。窓の下に「2人で22,000円」'],
  ['先客のいる部屋', '14日 とち2人・なら1人／15日 なら以外／16日 かつら4人／17日 なし／18日 ほお2人／19日 全部（札は「満室」で選べない）／20日 ぶな1人・くり4人／21日 ほお2人・かつら3人・なら2人。窓の下は「先客あり」。人数が多すぎる部屋は「4人は入れません」。どちらも選べない'],
  ['玄関', 'のれんに「[[六つ窓]]」。日・人数・部屋・合計、「お名前」、ボタン「「ほお」を1泊とる」（選ぶ前は「部屋をとる」）'],
  ['玄関の左右の壁', '左「着く時間 3時から6時」「夕食 6時半」「帰る日の朝 10時まで」、右「山道のバス終点から歩いて4分」「宿も山も、架空です」'],
  ['スマホ', '札は4枚ずつ2段、窓は2列3段。壁の文は玄関の下'],
];
const YM = [
  ['見出し', '52px、太さ400、字間0.06em（スマホ35pxで2行）'],
  ['部屋の名前', '32px、太さ400（スマホ26px）。日と人数の数字は30px'],
  ['合計', '36px、太さ400。のれんの字は46px（スマホ32px）'],
  ['小さい説明', 'Noto Sans JP の12.5px'],
];
const YI = [
  ['壁', '漆喰の白 #faf8f1。玄関の中と札は #fff'],
  ['雨戸・のれん・選んだ札・ボタン', '杉の緑 #1f4c3b'],
  ['柱・屋根・線', 'こげ茶 #453931。文字は #29261f'],
  ['開いた部屋の明かり', '#f0b44a'],
  ['空・山・地面', 'うすい緑 #dfe8df、山 #c6d5c8・#a4bba7、地面 #8fa58d'],
];
const YE = [
  ['窓1つ', '左5分の1が戸袋（こげ茶の板）、残りに雨戸4枚。空いている部屋は、雨戸が閉まっている'],
  ['先客の部屋', '雨戸は開き、明かりのついた障子 #f7e6bd に、泊まる人数の影と、お茶の卓'],
  ['雨戸の中', '黄色い壁 #f8dc9c と畳 #d9c386。[[沢の見える丸窓・本棚・湯気の立つ木の風呂・鉄びんといろり・机と朝の山・はしご]]。手前に、人数と同じ数の座布団'],
  ['家', '寄せ棟の屋根は高さ104px（スマホ54px）で、軒が左右へはみ出す。札は軒からひもで下げる。階のさかいと左右に柱と梁。玄関に5枚に割れたのれん、右にちょうちん、左に格子窓、下に石段'],
  ['まわり', '家の左右に、地面から屋根より高く立つ杉。うしろに山2つと、小さな杉林'],
];
const YU = [
  ['動きだし', '戸袋に近い順に、1枚0.075秒ずつ遅れる（連結の遊び）'],
  ['速さ', '4枚とも同じ。自分の幅だけ進むのに約0.17秒。4枚とも入るまで約0.9秒'],
  ['止まる時', '戸袋の奥で、幅の7%だけ小さくはね返る'],
  ['明かり', '戸が開くにつれて、0.35の濃さから全部の濃さへ'],
];
const YS = [
  ['部屋が空', '「部屋が、まだです。値段の出ている窓を1つ、えらんでください。」窓の上'],
  ['名前が空', '「お名前が、まだです。宿帳に書きます。」欄の下'],
  ['知らせの形', '白い地に赤 #a3271a の枠と字、「！」の四角い印'],
  ['選べない物', '満室の日はななめのしま（#ebe7dc と #d9d3c5）。人数が合わない部屋は、雨戸の色をうすく'],
  ['選んだ窓', '明かりの色の、太さ4pxの枠'],
  ['取った後の玄関', '左に、部屋の名を縦書きにした緑の札。右に「5月14日（金）、お待ちしています。」、名前・人数・部屋・値段、「3時から6時の間に着いてください。」、ボタン「内容を変える」'],
];
const YNE = '[[宿の正面]]を画面いっぱいの1枚の図に見立て、[[窓1つ]]を[[部屋1つ]]にして、図の中だけで部屋を取れる画面にします。';

IT.yado = XS.item({
  cls:'mx-x-shop-yado', name:'山の宿：窓の雨戸をあけて、泊まる部屋を取る', en:'Six-Window Mountain Inn',
  head:['山の宿の予約', '日と人数を決めて、空いている窓から部屋を1つ取る'],
  tags:['予約', '宿', '緑', '明朝'],
  desc:'山の小さな宿で、泊まる部屋を取る画面です。宿の正面図がそのまま空き部屋の一覧で、窓1つが部屋1つです。軒に下がった札で日を選ぶと、先客のいる窓には明かりと人影が見えます。空いている窓を押すと、4枚の雨戸が戸袋へすべって入り、部屋の中と人数分の座布団が現れます。いちばん下の玄関で名前を書いて、部屋を取ります。',
  kata:['[[選ぶ物が入っている、本物の入れ物]]を正面から1枚の図にして、画面いっぱいに置く。図がそのまま一覧になる。', '図の中の[[区切られた1つ]]を、[[選ぶ物1つ]]にする。空いているかどうかは、[[ふたの開け閉め]]で見せる。', '条件（[[日・人数]]）は図の上の方、申しこみは図の[[入り口]]に置く。', '選ぶと、その1つの[[ふた]]だけが本物と同じ順番で開き、中身が見える。'],
  html:yadoHTML, build:yado,
  steps:[
    { id:'frame', now:'上から順に、軒で日と人数、窓で部屋、玄関で申しこみ。', facts:YN,
      ask:YNE + '上から、[[空・屋根・軒の下・窓・玄関]]の順に積み、家の幅の中に用事を全部入れます。[[軒の下]]で日と人数、[[窓]]で部屋を選び、答えと申しこみは、いちばん下の[[玄関]]の中に出ます。まず骨組みだけを作ってください。窓は CSS の grid で、同じ幅の3列をくり返します。絵は名前を書いた四角、ほかは灰色の線と14pxの文字だけです。人数と値段の計算は、もう動かします。',
      mine:'宿＝選ぶ物が入っている建物や棚。窓＝お客さんが選ぶ1つ。玄関＝申しこむ場所。',
      uses:[['html-css/grid', 'repeat()', '6つの窓を、同じ幅の3列に。スマホでは、2列のくり返しに変えるだけです。', '.mado'],
        ['ui-components/input', '数量ステッパー', '1〜4人の人数は、打ちこまずに、− と ＋ で。変えると、泊まれる窓も値段も変わります。', '.nin']] },
    { id:'type', now:'細い明朝に。大きくても、静かに見える。', facts:YM,
      ask:'[[山の宿]]の静けさが、字の細さで伝わるようにします。見出し・部屋の名前・数字は、明朝体の Shippori Mincho。大きい字ほど太くせず、いちばん細い太さのまま、字間（文字の間隔）を少し広げてください。次に大きいのは、[[部屋の名前]]と合計です。説明の小さい字だけは、読みやすいゴシック体にします。',
      mine:'細い明朝＝静かな店。にぎやかな店なら、太い字に替える。',
      uses:[['color-typography/jpfont', 'Shippori Mincho', '見出し・部屋の名前・日にちに。太さ400のまま、大きさだけで差を付けました。', 'h3'],
        ['color-typography/typo', '字間（文字の間隔）', '見出しだけ0.06em広げ、すき間で静かに見せます。', 'h3']] },
    { id:'color', now:'白い壁に、緑の雨戸。明かりの黄は、開いた窓だけ。', facts:YI,
      ask:'[[漆喰の白い壁]]に、[[緑の雨戸]]がくっきり並ぶ画面にします。緑は、千歳緑を少し暗くした杉の色で、「ここを押せる」という意味にだけ使います。雨戸・のれん・選んだ日・ボタンがそれです。[[明かりの黄色]]は、開いた部屋の印に取っておきます。柱と線はこげ茶、まわりの空と山はうすい緑で、家より弱くしてください。',
      mine:'緑＝押せる所。黄＝選んだ所。白＝ほかの全部を引き立てる、広い地。',
      uses:[['color-typography/wairo', '千歳緑', 'この和色を暗くして、雨戸とのれんに。白い壁の上で、押せる所がはっきりします。', '.go']] },
    { id:'art', now:'四角い窓が、雨戸・障子・部屋の中に。先客のいる窓には、人影。', facts:YE,
      ask:'[[宿]]を真正面から見た絵にして、どの部屋が空いているかが、文字を読まなくても分かるようにします。空いている部屋は雨戸が閉まり、[[先客の部屋]]は障子に明かりと人影が映ります。雨戸の後ろには、部屋ごとにちがう物を1つずつ、大きく描いてください。座布団の数は、選んだ人数と同じです。影や光でふくらませず、平らな色の面で描き、のれんと玄関のひさしは clip-path で切り抜きます。',
      mine:'雨戸＝空きの印。人影＝ほかの人が使っている印。部屋の物＝選ぶ決め手になる、ちがい。表の「雨戸の中」は、選ぶ物6つの中身を1つずつ、に書きかえる。',
      uses:[['web-design/css', 'clip-path（切り抜き）', 'のれんの4本の割れ目と、すその小さな傾き、ひさしの形を切り抜きました。', '.nore']] },
    { id:'move', now:'選んだ窓だけ、雨戸が1枚ずつ動きだし、戸袋へ入る。', facts:YU, at:'.ma:nth-child(4) .wi', show:(S) => S.open(3, 14, 2),
      ask:'窓を選ぶと、[[4枚の雨戸]]が左の戸袋へすべって入り、部屋が見える画面にします。4枚を1枚の板のように動かさず、貨物列車が動きだす時のように、つなぎ目の遊びの分だけ、次の1枚が遅れて動きだすようにしてください。速さは4枚とも同じなので、奥に入る順に「かたん、かたん」と止まります。別の窓を選んだら、前の窓は同じ動きを逆にたどって閉まります。ほかの物は動かしません。',
      mine:'雨戸＝中身をかくしているふた。ふたの本物の動き方（すべる・めくれる・はね上がる）を写す。表は「何枚が、何秒ずつ遅れ、どこで止まるか」に書きかえる。',
      tries:[['もう一度動かす', (S) => S.open(3, 14, 2)], ['木の風呂の部屋', (S) => S.open(2, 14, 2), '.ma:nth-child(3) .wi'], ['4人で屋根裏の部屋', (S) => S.open(5, 14, 4), '.ma:nth-child(6) .wi']],
      uses:[['motion-machines/vehicle', '貨物列車の連結の遊び', '前から順に動きだす遅れを、4枚の雨戸に写しました。1枚の板でなく、つながった4枚に見えます。', '.wi']] },
    { id:'done', now:'満室の日と入れない部屋の見分け、足りない時の知らせ、取った後の玄関を足した。', facts:YS, open:(S) => S.check(),
      ask:'選べない物は押す前に分かり、最後は[[玄関]]で迎えられて終わる画面にします。満室の日と、[[入れない部屋]]は、色だけでなく、模様と文字でも見分けられるようにします。部屋か名前が空のまま押したら、足りない所のすぐそばに、何をすればよいかを文と印で出し、最初の足りない所へ移します。日や人数を変えて、選んだ部屋に泊まれなくなったら、雨戸を閉め、理由を札の下に出してください。取れたら、玄関の中だけを替えます。',
      mine:'部屋の札＝申しこんだ後に、手もとに残る物。',
      changes:[['満室の日', '.hi .off', 'しま模様と「満室」の字で、選べない'], ['選んだ窓', '.ma.on', '明かりの色の枠', (S) => S.open(2, 14, 2)], ['名前の知らせ', '.gen .err', '欄のすぐ下に、文と印', (S) => S.check()]],
      tries:[['空のまま押してみる', (S) => S.check(), '.heya .err'], ['4人にしてみる', (S) => S.four(), '.sir']],
      uses:[['ui-components/complex', '日付ピッカーと範囲選択', '満室の日は、選べない形で見せます。空きの数も、日ごとに出しました。', '.hi'],
        ['accessibility/color', '色だけで伝えない', '選べない窓は、色をうすくし、「先客あり」「4人は入れません」と理由も書きます。', '.taken .ne']] },
  ],
  fixes:[
    ['上に宿の絵、下に部屋のカードが並ぶ、という、よくある予約ページになった。', '絵と一覧を分けないでください。[[宿の正面図]]そのものを一覧にします。[[窓1つ]]を[[部屋1つ]]にして、名前と値段は、その窓のすぐ下の壁に書きます。角丸と影の付いたカードは使わず、区切りは柱と梁だけにしてください。'],
    ['雨戸が、1枚の板になって一度に消える。または、ふわっと透けて消える。', '[[雨戸]]は透けさせないでください。4枚に分け、左の戸袋の裏へ、重なって入れます。動きだしは1枚0.075秒ずつ遅らせ、速さは4枚とも同じにして、着いた順に止めてください。'],
  ],
  recipe:[['窓', '左5分の1が戸袋、残りに雨戸4枚（1枚も5分の1）'], ['動きだしの遅れ', '1枚0.075秒'], ['1枚の幅を進む時間', '約0.17秒。全部で1.05秒'], ['はね返り', '幅の7%'], ['見出し', '52px・太さ400・字間0.06em（スマホ35px）'], ['色', '白 #faf8f1、緑 #1f4c3b、こげ茶 #453931、明かり #f0b44a'], ['値段', '1人ぶん×人数。土曜は1人2,000円増し']],
  reduce:'雨戸はすべらず、押すとすぐ開いた窓に替わります。空きの数・値段・知らせは、同じように出ます。',
  prompt:`${YNE}[[山の宿「六つ窓」（架空）]]の予約の画面です。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：上から、空・屋根・軒の下・窓・玄関を積み、家の幅の中に用事を全部入れる。[[軒の下]]の札で日と人数、[[窓]]で部屋を選び、いちばん下の[[玄関]]で、合計を見て申しこむ。
・見分け方：空いている部屋は雨戸が閉まり、先客の部屋は、障子に明かりと人影が映る。緑は「押せる所」、明かりの黄色は「開いた部屋」だけに使う。
・動き：選んだ窓の雨戸4枚だけが、つなぎ目の遊びの分だけ順に遅れて動きだし、左の戸袋へ入る。別の窓を選んだら、前の窓は逆の動きで閉まる。
・終わり方：足りない所があれば、そのすぐそばに知らせを出し、最初の足りない所へ移す。部屋を取ったら、玄関の中だけを替える。日や人数を変えて泊まれなくなった部屋は、雨戸を閉めて理由を書く。
・入れない物：写真、紫のグラデーション、角丸のカード。
【中身】
${XS.list(YN)}
【文字】明朝体（Shippori Mincho）、説明だけゴシック体（Noto Sans JP）
${XS.list(YM)}
【色】
${XS.list(YI)}
【絵】SVG と CSS で描く
${XS.list(YE)}
【動き】
${XS.list(YU)}
【状態】
${XS.list(YS)}`,
  code:`<!-- このまま .html として保存すると動く。窓1つ：左が戸袋、右に雨戸4枚 -->
<style>
  #mado{ position:relative; width:300px; height:190px; overflow:hidden; background:#f8dc9c; border:6px solid #453931; }
  #mado i{ position:absolute; top:0; bottom:0; width:20%; background:#1f4c3b; box-shadow:inset 1px 0 #17392c; }
  #mado b{ position:absolute; inset:0 80% 0 0; z-index:1; background:#6b5a4c; }   /* 戸袋。雨戸より手前 */
</style>
<div id="mado"><b></b><i style="left:20%"></i><i style="left:40%"></i><i style="left:60%"></i><i style="left:80%"></i></div>
<button id="osu">雨戸をあける／しめる</button>
<script>
const ZEN = 1.05, OKURE = .075, HABA = (ZEN - OKURE * 3 - .16) / 4;   // 全部の秒・1枚ごとの遅れ・自分の幅だけ進む秒
const to = [...document.querySelectorAll('#mado i')];
function oku(k){   // k = 0（しまっている）〜 1（あいている）
  to.forEach((e, j) => {
    const s = Math.max(0, k * ZEN - j * OKURE), owari = (j + 1) * HABA, sugi = s - owari;   // j 番めは、j + 1 枚ぶん進んで止まる
    const hane = sugi > 0 && k < 1 ? .07 * Math.exp(-sugi * 26) * Math.abs(Math.sin(sugi * 34)) : 0;   // 奥に当たって、小さくはね返る
    e.style.transform = 'translateX(' + -(Math.min(s, owari) / HABA - hane) * 100 + '%)';
  });
}
let k = 0, saki = 0, mae = 0;
const ugokasanai = matchMedia('(prefers-reduced-motion: reduce)').matches;
osu.onclick = () => { saki = 1 - saki; mae = 0; ugokasanai ? oku(k = saki) : requestAnimationFrame(koma); };
function koma(t){
  const dt = mae ? Math.min(.03, (t - mae) / 1000) : 0; mae = t;
  k = saki ? Math.min(1, k + dt / ZEN) : Math.max(0, k - dt / ZEN);
  oku(k); if (k !== saki) requestAnimationFrame(koma);
}
</script>`,
});
/* ---- ここまで：宿・花屋・貸し自転車 ---- */

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'shop', label:'お店と場所', icon:'⌂',
  intro:'来た人が、用事を1つすませる画面です（すべて架空）。',
  sections:[{ title:'来る前に、決まる', items:pick('kasa', 'yado', 'hana', 'saka') }] }));
VD.annotate(TABS, { [IT.kasa.name]:{ verify:'店・値段・日数は架空です。計算と操作は、画面の幅1000・320・271pxで確かめました。実際の修理の値段や日数の目安ではありません。' } });
})();

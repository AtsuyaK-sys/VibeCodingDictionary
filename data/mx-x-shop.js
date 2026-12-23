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
    <div class="e2" aria-hidden="true"><i></i><svg viewBox="0 0 90 150"><path d="M28 -8V22" class="r"/><path d="M46 62q-8 12 -4 27M36 68q-6 9 -3 20M120 70q7 11 4 24M129 67q9 14 5 30" class="yu"/><g class="te"><path d="M28 6V104a24 24 0 0 0 48 0v-10" class="h"/><path d="M20.5 22h15" class="w"/></g></svg><label for="ID-p5" class="n n5">5</label></div>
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
        <dl class="uti"></dl>
        <button type="button" class="back">内容を変える</button>
      </div>
    </div>
  </form>
  <div class="obi" aria-hidden="true"><div><span class="mado"><svg viewBox="0 0 64 64"></svg><output class="n no"></output></span><output class="o1"></output><output class="o2"></output></div></div>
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
  const tipOf = (k, L) => { const p = L[L.length - 1]; return k === -.707 ? [p[0] + st.tip * R * .13, p[1] - st.tip * R * .2] : p; };   // 露先がはずれると、布の角が上へめくれて、骨の先と裏側がのぞく
  const e = $('.e');
  // 雨。絵の段階から見える。止まったままの線（動きの主役は、直る部品だけ）
  { const r = rng(21); let d = ''; for (let i = 0; i < 46; i++){ const x = r() * 280, y = r() * 330, n = 12 + r() * 30; d += `M${x.toFixed(1)} ${y.toFixed(1)}l${(-n * .13).toFixed(1)} ${n.toFixed(1)}`; } $('.sky').style.setProperty('--ame', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='280' height='360'><path d='${d}' stroke='#fff' stroke-width='1.5' stroke-linecap='round' opacity='.8'/></svg>`)}")`); }
  e.innerHTML = `<svg viewBox="0 0 ${w} ${ht}" width="${w}" height="${ht}" role="img"><g><g class="ura"></g><path class="jiku" d="M${cx} ${ay - 4}V${nar ? by + 32 : ht}"/><g class="uke-b"></g><g class="nuno">${[0, 1, 2, 3].map((i) => `<path class="p p${i}"/>`).join('')}</g><g class="fuchi">${[0, 1, 2, 3].map((i) => `<path/>`).join('')}</g><g class="hone">${KS.map(() => '<path/>').join('')}</g><g class="saki">${KS.map(() => '<circle r="' + (nar ? 2.6 : 4) + '"/>').join('')}</g><circle class="kado" r="${nar ? 4 : 7}"/><path class="ana0"/><path class="kire"/><g class="ito"></g><path class="top0"/><g class="top1"><path/></g><g class="hane"></g></g></svg>`;
  const q = (c) => e.querySelector(c), P = [...e.querySelectorAll('.nuno path')], FU = [...e.querySelectorAll('.fuchi path')], HO = [...e.querySelectorAll('.hone path')], SA = [...e.querySelectorAll('.saki circle')];
  // 裏側（うしろの布）と、軸から骨へ伸びる受け骨
  const bk = nar ? 9 : 17; { let d = `M${f(pt(-1, 1))}`; [-.707, 0, .707, 1].reduce((a, k) => { const x0 = cx + a * R, x1 = cx + k * R, y1 = k === 1 ? by : by + bk; d += `Q${(x0 + x1) / 2} ${by - sc * .4} ${x1} ${y1}`; return k; }, -1); q('.ura').innerHTML = `<path d="${d}L${Array.from({ length:17 }, (_, i) => f(pt(1, 1 - i / 40))).join('L')}L${Array.from({ length:17 }, (_, i) => f(pt(-1, .6 + i / 40))).join('L')}Z"/>`; }
  const ry = by + (nar ? 26 : 44); q('.uke-b').innerHTML = [-.86, -.34, .34, .86].map((k) => `<path d="M${cx} ${ry}L${cx + k * R * .62} ${by - H * .2}"/>`).join('') + `<rect x="${cx - (nar ? 4.5 : 7)}" y="${ry - 5}" width="${nar ? 9 : 14}" height="${nar ? 11 : 17}" rx="2"/>`;
  // 石突き
  const th = nar ? 25 : 38, tw = nar ? 3.4 : 5; { const d = `M${cx - tw} ${ay + 1}L${cx - tw * .7} ${ay - th}Q${cx} ${ay - th - tw} ${cx + tw * .7} ${ay - th}L${cx + tw} ${ay + 1}Z`; q('.top0').setAttribute('d', d); q('.top1 path').setAttribute('d', d); }
  // 雨つぶが、布の上ではねる
  { const r = rng(8); let d = ''; for (let i = 0; i < (nar ? 9 : 16); i++){ const k = r() < .5 ? -1 : 1, u = .1 + r() * .56, [x, y] = pt(k, u), a = u * F1, g = (nar ? 4 : 7) + r() * (nar ? 5 : 11); d += `<circle cx="${(x + k * sin(a) * g).toFixed(1)}" cy="${(y - cos(a) * g).toFixed(1)}" r="${(1.3 + r() * (nar ? .8 : 1.5)).toFixed(1)}"/>`; } q('.hane').innerHTML = d; }
  /* やぶれ目：右はしの布の、ふちから上へ。直すと閉じて、朱の糸が上から順に渡る */
  const tk = .86, TN = 7, tp = (i) => { const u = .56 + .44 * i / TN, p = pt(tk, u); return [p[0] + (Math.round(i) % 2 ? 1 : -1) * R * .012, i === TN ? p[1] - sc * .35 : p[1]]; };
  q('.ito').innerHTML = Array.from({ length:TN }, (_, i) => { const [x, y] = tp(i + .5), g = nar ? 4.5 : 9; return `<path d="M${x - g} ${y - g * .45}L${x + g} ${y + g * .45}"/>`; }).join('');
  const IT0 = [...q('.ito').children];
  function draw(){
    const L = KS.map((k) => rib(k)), T = KS.map((k, i) => tipOf(k, L[i]));
    // 布のへり。骨の先からはずれた角は、骨の下の3割から、だんだん離れる
    const C = L.map((l, j) => { const e = l[l.length - 1], dx = T[j][0] - e[0], dy = T[j][1] - e[1]; return l.map(([x, y], n) => { const t = max(0, (n / (l.length - 1) - .7) / .3) ** 1.4; return [x + dx * t, y + dy * t]; }); });
    for (let i = 0; i < 4; i++){
      const a = C[i], b = [...C[i + 1]].reverse(), m = [(T[i][0] + T[i + 1][0]) / 2, (T[i][1] + T[i + 1][1]) / 2 - sc * 2 * (i === 0 || i === 3 ? .55 : 1)];
      P[i].setAttribute('d', `${line(a)}Q${f(m)} ${f(T[i + 1])}L${b.map(f).join('L')}Z`);
      const o = nar ? 4 : 8; FU[i].setAttribute('d', `M${f([T[i][0], T[i][1] - o])}Q${f([m[0], m[1] - o])} ${f([T[i + 1][0], T[i + 1][1] - o])}`);
    }
    KS.forEach((k, i) => { HO[i].setAttribute('d', line(L[i])); const p = L[i][L[i].length - 1]; SA[i].setAttribute('cx', p[0]); SA[i].setAttribute('cy', p[1] + 1); });
    { const c = q('.kado'); c.setAttribute('cx', T[1][0]); c.setAttribute('cy', T[1][1]); }
    let l = '', r = ''; for (let i = 0; i <= TN; i++){ const [x, y] = tp(i), g = i / TN * R * .085 * max(0, st.tear) + .5; l += (i ? 'L' : 'M') + f([x - g, y]); r = 'L' + f([x + g, y]) + r; } q('.ana0').setAttribute('d', l + r + 'Z');
    { const o = max(0, st.tear), [x1, y1] = tp(3.4), [x2, y2] = tp(TN), g1 = .5 * R * .085 * o, g2 = R * .085 * o; q('.kire').setAttribute('d', `M${f([x1 - g1, y1])}L${f([x2 - g2, y2])}L${f([x2 - g2 - R * .13 * o, y2 - R * .1 * o])}Z`); q('.kire').style.opacity = clamp(o * 4); }
    IT0.forEach((p, i) => { p.style.opacity = clamp((1 - st.tear) * (TN + 1) - i); });
    q('.top1').setAttribute('transform', `translate(0 ${(-st.top * R * .16).toFixed(2)})`); q('.top1').style.opacity = clamp((1 - st.top) * 2.4); q('.top0').style.opacity = clamp(st.top * 2);
    $('.te').setAttribute('transform', `translate(0 ${(st.te * 18).toFixed(2)}) rotate(${(st.te * -30).toFixed(2)} 28 0)`); $('.yu').style.opacity = clamp(st.te);
  }
  /* 文字：骨と骨の間に、縦書きで入れる。布の幅が足りる高さから始める */
  const yAt = (x) => { for (let u = 0; u <= 1; u += .005){ const p = pt(.707, u); if (p[0] - cx >= x) return p[1]; } return by; };
  { let F = nar ? 30 : 90; const g = nar ? 5 : 15; for (; F > 8; F -= .5) if (yAt(F * 1.7 + F + g * 2.6) + F * 4.8 < by - sc * 2.7) break; const B = F * 1.7, y1 = yAt(B + F + g * 2.6), y2 = yAt(F + g * 1.6) + F * .15;
    [['k1', g + F + g * .8, yAt(F + B + g * 2.4), B], ['k2', g, y2, F], ['k3', -g - B, yAt(B + g * 1.6), B], ['k4', -g * 1.7 - B - F, y1, F]].forEach(([c, x, y, s]) => { const n = $('.' + c).style; n.setProperty('--x', cx + x + 'px'); n.setProperty('--y', y + 'px'); n.setProperty('--s', s + 'px'); }); }
  /* 番号の札 */
  { const a = pt(-1, .8), b = tp(3), z = nar ? 24 : 34; [[a[0] + (nar ? 17 : 32), a[1] + 4], [cx + z, ay - (nar ? 16 : 22)], [b[0] - (nar ? 19 : 34), b[1] - (nar ? 4 : 2)], [cx - .707 * R + (nar ? 21 : 40), by - (nar ? 6 : 14)]].forEach(([x, y], i) => { const n = $('.kasa .n' + (i + 1)).style; n.left = x + 'px'; n.top = y + 'px'; }); }

  let ready1 = false;   // 帯の絵は、下で用意ができてから
  /* 直る動き：部品ごとに、ばねの硬さを変える。骨は細かくふるえ、石突きは落ちてはまる */
  const sp = [['bend', 3.4, .15], ['top', 3.2, .42], ['tear', 1.1, 1], ['tip', 3.8, .2], ['te', 2.6, .22]].map(([k, hz, z], i) => S.spring({ x:D.on[i] ? 0 : 1, hz, z }, (v) => { st[k] = v; draw(); if (D.last === i && ready1) lens(); }));

  /* 計算と、画面の書きかえ */
  const uid = 'k' + (++id), form = $('form'), nm = $('.nam input'), mae = $('.mae'), ato = $('.ato'), cks = $$('.kowa input'), e1 = $('.kowa .err'), e2 = $('.fuda .err');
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
    $('.uti').innerHTML = [['お名前', (D.name.trim().replace(/[&<]/g, '') || '－') + ' 様'], ['直す所', c.L.map((i) => NAME[i]).join('・') || '－'], ['直し代', yen(c.sum)], ['できあがり', c.L.length ? c.dt : '－']].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    $('.o1').innerHTML = `<small>直し代</small><b>${yen(c.sum)}</b>`; $('.o2').innerHTML = `<small>できあがり</small><b>${c.L.length ? c.dt : '－'}</b>`; lens(); show();
    return c;
  }
  /* 動きの段階から：何か選んだ後、票の合計が見えていない間だけ、下に付いてくる小さな帯。左の窓は、いま押した部品1つだけの絵で、本物と同じばねの値で動く */
  const obi = $('.obi'), win = obi.querySelector('svg'), no = obi.querySelector('.no'); let seeSum = false;
  const ICON = [
    () => { const a = (st.bend > 0 ? st.bend : st.bend * .35) * 1.7, x = 22 - 3 * cos(a) - 18 * sin(a), y = 36 - 3 * sin(a) + 18 * cos(a); return `<path class="y" d="M57 9Q28 13 22 36L${x} ${y}Q42 43 57 50Z"/><path class="l" d="M57 9Q28 13 22 36L${x} ${y}"/><circle class="s" cx="${x}" cy="${y}" r="4"/>`; },
    () => `<path class="y" d="M6 56Q32 30 58 56Z"/><path class="d" d="M28 42L30 15Q32 10 34 15L36 42Z" opacity="${clamp(st.top * 2)}"/><path class="s" d="M27 43L30 15Q32 10 34 15L37 43Z" transform="translate(0 ${-st.top * 12})" opacity="${clamp((1 - st.top) * 2.4)}"/>`,
    () => { const g = 9 * max(0, st.tear), L = [[32, 12, 0], [35, 24, .35], [29, 36, .65], [34, 47, .85], [31, 58, 1]]; return `<path class="y" d="M9 8H55V56H9Z"/><path class="k" d="M${L.map(([x, y, k]) => `${x - g * k - .6} ${y}`).join('L')}L${[...L].reverse().map(([x, y, k]) => `${x + g * k + .6} ${y}`).join('L')}Z"/>` + [18, 27, 36, 45].map((y, i) => `<path class="i" d="M26 ${y - 2}L38 ${y + 1}" opacity="${clamp((1 - st.tear) * 5 - i)}"/>`).join(''); },
    () => { const x = 28 + st.tip * 15, y = 52 - st.tip * 24; return `<path class="y" d="M14 6Q22 22 ${x} ${y}Q46 ${28 - st.tip * 8} 60 36L58 6Z"/><path class="l" d="M14 6Q24 28 28 52"/><circle class="s" cx="28" cy="54" r="4.5"/>`; },
    () => `<g transform="translate(0 ${st.te * 5}) rotate(${st.te * -30} 26 6)"><path class="h" d="M24 8V40a11 11 0 0 0 22 0v-5"/><path class="w" d="M19 17h10"/></g>`,
  ];
  function lens(){ const i = D.last; if (i == null) return; win.innerHTML = ICON[i](); no.textContent = i + 1; no.classList.toggle('fx', !!D.on[i]); }
  const mieru = [1, 1, 1, 1, 1];   // 部品ごとに、絵の中の番号が見えているか
  function show(){ const a = S.has('move') && D.last != null && !D.sent, yoko = !nar && seeSum && !mieru[D.last]; obi.classList.toggle('on', a && (!seeSum || yoko)); obi.classList.toggle('yoko', a && yoko); }   // yoko：合計は見えているのに、直る所が上へかくれている時。窓だけを、傘の左の外に
  S.seen('.sum', (v) => { seeSum = v; show(); }); $$('.ban .n, .e2 .n').forEach((n, i) => S.seen(n, (v) => { mieru[i] = v; show(); }));
  const err = (p, inp, on) => { p.hidden = !on; if (inp) inp.setAttribute('aria-invalid', String(on)); };
  S.on('.kowa input', 'change', (ev) => { const i = D.last = +ev.target.value; D.on[i] = ev.target.checked; sp[i].to(D.on[i] ? 0 : 1); const c = paint(); S.say(`${PLAIN[i]}、${D.on[i] ? '直します' : 'やめました'}。合計${yen(c.sum)}。${c.L.length ? 'できあがりは' + c.dt : ''}`); });
  S.on('.ban .n, .e2 .n', 'click', (ev) => { ev.preventDefault(); const c = cks[+ev.currentTarget.textContent - 1]; if (c.disabled) return; c.checked = !c.checked; c.dispatchEvent(new Event('change', { bubbles:true })); });   // 絵の番号。欄の□へ画面が飛ばず、直る所を見ていられる
  S.on('.hi input', 'change', (ev) => { D.day = +ev.target.value; const c = paint(); if (c.L.length) S.say(`${D.day}日に持っていくと、できあがりは${c.dt}`); });
  S.on(nm, 'input', () => { D.name = nm.value; if (nm.value.trim()) err(e2, nm, false); });
  nm.value = D.name;
  // 仕上げの段階で足す：足りない所を、その場所に出す
  const check = (focus) => { const a = !picked().length, b = !D.name.trim(); err(e1, null, a); err(e2, nm, b); if (focus && (a || b)) (a ? cks[0] : nm).focus(); return !a && !b; };
  S.on(form, 'submit', (ev) => { ev.preventDefault(); if (!S.has('done')){ VD.toast('受け付けた後の画面は、段階6で足します'); return; } if (!check(true)) return; D.sent = true; paint(); ato.focus({ preventScroll:true }); top1(); });
  const top1 = () => { const y = $('.fuda').getBoundingClientRect().top - (parseFloat(getComputedStyle(S.root).getPropertyValue('--xs-top')) || 0) - 12; if (y < 0) window.scrollBy({ top:y, behavior:S.still ? 'auto' : 'smooth' }); };   // 番号が、上の帯にかくれない所まで
  S.on('.back', 'click', () => { D.sent = false; paint(); nm.focus({ preventScroll:true }); });
  S.onStep(() => { err(e1, null, false); err(e2, nm, false); if (D.sent && !S.has('done')){ D.sent = false; paint(); } else show(); });
  S.check = () => { D.sent = false; D.on = {}; D.last = null; D.name = nm.value = ''; sp.forEach((p) => p.to(1)); paint(); check(false); };   // 空のまま押した時
  S.pick = () => { if (D.sent || !picked().length) S.fix(0); };
  S.fix = (i) => { D.sent = false; D.last = i; sp[i].set(1); D.on[i] = true; sp[i].to(0); paint(); };
  ready1 = true; paint();
}

/* 段階ごとの中身の表。段階の文といっしょにコピーされ、まとめて頼む文（prompt）にも、そのまま入る。値は CSS・JS と同じにする */
const NAKA = [
  ['上', '左「[[傘なおし 八本骨]]」、右「きょう 6月14日（月）　雨」'],
  ['見出し', '傘の四角の中に「[[骨が折れたら、骨を折ります。]]」'],
  ['左「こわれた所を、えらぶ」', ['チェックボックス。石突き（いしづき）と露先（つゆさき）は、ふりがな付き', ...PARTS.map((q, i) => `${i + 1} [[${PLAIN[i]}／${q[1]}／${yen(q[2])}／${q[3] ? q[3] + '日' : '当日'}]]`)]],
  ['左「店へ、持っていく日」', 'ラジオボタン。6月14日（月）〜20日（日）。はじめは14日。[[水曜]]は「休み」で選べない'],
  ['右「あずかり票」', '直し代「0円」、できあがり「－」、「お名前」の欄と「様」、ボタン「6月14日に持っていく」（日は選んだ日）。見出しは左、金額と日は右'],
  ['番号', '1〜5の丸い札を、行の頭と絵の中に（5は持ち手）。絵の番号でも選べる'],
  ['説明の文', '選ぶ前「傘の番号か、表の行を押すと、ここに値段と日が出ます。」。選んだ後「骨1,800円＋布2,400円。いちばん長い仕事で5日。」。当日だけなら「その日のうちに直ります。」'],
  ['計算', 'できあがりは、持っていく日から、いちばん長い日数だけ先（水曜は数えない）。14日に骨なら「6月18日（金）」'],
  ['いちばん下', '「[[しぐれ坂3丁目、石段の下]]」「[[10時から18時　水曜休み]]」「店も町も、架空です」'],
  ['スマホ（幅600px未満）', '傘・こわれた所・日・票・持ち手・住所の縦1列。日は2段。柄は、票の下から出る'],
];
const MOJI = [
  ['見出し', '右から「骨が」「折れたら、」「骨を」「折ります。」。太さ900。「骨が」「骨を」は、ほかの1.7倍で、本文の約6倍（スマホ約3倍）'],
  ['直し代の合計', '太字の44px（スマホ36px）。できあがりと、ますの日付は20px'],
  ['店の名前', '「八本骨」27px、「傘なおし」13pxの縦書き（スマホは横書き）'],
  ['欄の見出し・ボタン', '18px、太さ900'],
  ['品の名前と値段', '16px（スマホ14px）、太さ700。説明と日数は12.5px'],
];
const IRO = [
  ['傘の外', '雨の灰色 #a9b4b9'],
  ['傘の下', '白い灰色 #f1f3f2。日のますと名前の欄は白'],
  ['傘と票', '黄色 #f8c800'],
  ['文字・線・番号・ボタン・選んだ日', '黒 #17191c。選んだ日には黄色の点'],
  ['選んだ所の番号', '朱 #c22a12'],
];
const E = [
  ['傘の形', '幅は画面の88%、高さは幅の約半分。スマホは幅89%、高さは幅の4分の3'],
  ['骨と布', '見える骨5本に布4枚。布は左から #dcab00・#ffd62e・#f8c800・#cf9e00、裏側は #8a6a00。ふちに点線の縫い目'],
  ['柄', '太さ6pxの黒。受け骨は、ふちのすぐ下の輪に集まる。持ち手はJの形で太く、黄色の輪が1本。ぬけた所は灰色 #6d777c'],
  ['こわれ方', ['1 左はしの骨の先が外へ折れ、布ごとめくれる', '2 てっぺんの石突きが無く、点線だけ', '3 右はしの布が、ふちからV字に破れ、切れ端が外へ折れる（奥は #2c2200）', '4 左から2本目の骨の先から、布の角がはずれて上へめくれる', '5 持ち手が18pxぬけて30度かたむく。横に、ぐらつきの線']],
  ['雨', '長さ12〜42pxの白い線を少しななめに、280×360pxごとに46本。布の上に丸い粒を少し'],
  ['票', '上の角を34pxずつ落とし、穴のふちは朱'],
];
const UGOKI = [
  ['骨', '1秒に3.4回ゆれ、減衰比0.15（下も同じ順）。内側への行き過ぎだけ0.35倍'],
  ['石突き', '3.2回、0.42。傘の半径の16%上から落ちて、はまる'],
  ['布', '1.1回、1。閉じながら、朱の糸7本が上から順に渡る'],
  ['露先', '3.8回、0.2'],
  ['持ち手', '2.6回、0.22'],
  ['下の帯', '黒い地に白い文字、高さ56px（スマホ72px）。白い枠の窓に部品の絵と番号、右に直し代とできあがり。直る所だけが見えない時は、窓だけを傘の左の外に'],
];
const SIAGE = [
  ['直す所が空', '「直す所が、まだです。1つ以上、えらんでください。」'],
  ['名前が空', '「お名前が、まだです。傘に付ける札に書きます。」'],
  ['知らせの形', '白い地に、赤 #a01a06 の枠と文字、「！」の丸い印'],
  ['休みの日', '灰色のななめのしま'],
  ['選んだ行', '白い地と、左はしに太さ5pxの朱の線'],
  ['受け付けた後の票', '「番号 73」（104px、スマホ84px）、「6月14日（月）に、傘を持ってきてください。」、項目名付きで名前・直す所・直し代・できあがり、ボタン「内容を変える」。左の欄は止める'],
];
const NERAI = '[[横から見た、開いた傘]]を画面いっぱいの屋根に見立て、用事は全部その下の乾いた所ですませる画面にします。';

IT.kasa = XS.item({
  cls:'mx-x-shop-kasa', name:'傘の修理屋：こわれた所を押すと、絵の傘が直り、値段と日が決まる', en:'Umbrella Repair Desk',
  head:['傘の修理屋の予約', 'こわれた所を選んで、持っていく日を決める'],
  kata:['[[いちばん見せたい物]]を、画面いっぱいに大きく描く。用事は全部、その内側に入れる。', '[[絵の一部]]を、そのままのばして、欄を分けるしきりにする。', '[[選ぶ物]]を選ぶと、絵の中のその部品だけが[[変わる]]。', '答えの[[値段と日]]は1枚の[[票]]にまとめ、はなれて見えない時は、下に小さく出す。'],
  tags:['予約', '見積もり', '黄色', '縦書き'],
  desc:'雨の日に、こわれた傘を持っていく予約をする画面です。大きな傘の下だけが乾いていて、用事は全部そこに入れました。傘の番号か表の行を押すと、曲がった骨がはね戻り、布が縫われ、直し代とできあがりの日が足し算されます。日を選び、名前を書いて押すと、あずかり番号が出ます。',
  html:kasaHTML, build:kasa,
  steps:[
    { id:'frame', now:'用事の順に、場所を決めた。上に絵、左でえらぶ、右で決まる。', facts:NAKA,
      ask:NERAI + '下の欄は全部、[[傘の幅]]の内側に入れます。[[傘の柄]]は、そのまま下へのびて、左右のしきりになります。左で選ぶと、右の「あずかり票」に答えが出ます。まず骨組みだけを、CSS の grid で区割りして作ってください。傘と持ち手は名前を書いた四角、ほかは灰色の線と14pxの文字だけです。計算は、もう動かします。',
      mine:'屋根＝その題材でいちばん大きい物の形。用事は、その形の中か下に全部入れる。表の「こわれた所」は、お客さんが選ぶ物・ようす・値段・日数の5行に書きかえる。',
      uses:[['html-css/grid', '名前で区割り', '左・柄・右の3つに名前を付けて、置き場所を決めました。スマホでは、名前を縦に並べかえるだけです。', 'form'],
        ['ui-components/input', 'チェックボックス／ラジオボタン', 'こわれた所は、いくつでも選べる□。日は、1つだけの○。', '.uke']] },
    { id:'type', now:'見出しを縦書きで大きく。「骨」の字は、パソコンで本文の約6倍。', facts:MOJI,
      ask:'店の仕事が、見出しの[[「骨」]]の1字で伝わるようにします。縦書き4行で、[[傘の布]]の中だけに入れ、ふちから出しません。本文14pxとの差（ジャンプ率）を、はっきり付けてください。次に目立たせるのは、直し代の合計です。書体は Noto Sans JP だけ。ボタンは「送信」にせず、日と動詞のままにします。',
      mine:'「骨」＝題材を、1字か1語で表す言葉。直し代＝使う人が、いちばん知りたい答え。',
      uses:[['color-typography/typo', 'ジャンプ率', '「骨」の字と本文の差を、パソコンで約6倍に。店の仕事が、1字で伝わります。', 'h3'],
        ['ux-writing/buttons', '動詞のボタン', '押すと何が起きるかを、日にちまで書きました。', '.go']] },
    { id:'color', now:'灰色の雨に、黄色を1つ。朱は、直した所の合図。', facts:IRO,
      ask:'[[雨の灰色]]の中で、[[傘の黄色]]が真っ先に目に入る画面にします。傘の幅の下は、乾いた所なので、いちばん下まで明るい地にします。その外は雨の灰色です。黄色の大きな面は[[傘とあずかり票]]だけ。広さは、灰色が約6割、黄色が約3割、残りが黒と朱です。',
      mine:'灰色＝まわりの景色の色。黄色＝いちばん見せたい物の色。朱＝選んだ印。',
      uses:[['color-typography/theory', '60:30:10の法則', 'この割合に近づけました。測ると、灰色が61%、黄色とその濃い色が33%、黒と朱が5%です。', '.fuda']] },
    { id:'art', now:'黄色い箱が、本物のつくりの傘に。雨は、傘の外だけに降る。', facts:E,
      ask:'[[傘]]が、本当に雨をよけている屋根に見えるようにします。四角を、SVG の丸く高いドーム形の傘に替えてください。軸の輪から出た受け骨が骨を支え、骨が布を張り、ふちの下から裏側が見えるつくりです。[[柄]]は、傘のまん中から下へのびてしきりになり、いちばん下が持ち手です。雨は傘の外だけに降らせます。番号の5か所を、ひと目で分かるようにこわします。票は傘からひもで下げた荷札です。',
      mine:'傘＝いちばん見せたい物。こわれた5か所＝お客さんが選ぶ物。柄＝欄を分ける、絵の一部。表の「こわれ方」は、選ぶ前の形を5つ書き出す（自転車なら「1 タイヤがつぶれている」）。',
      uses:[['motion-machines/everyday', '傘がぱんと開く骨組み', '軸の輪・受け骨・骨・布のつながりを、この項目の立体の見本から、横向きの平らな絵に写しました。', '.e']] },
    { id:'move', now:'押した所だけが、直る。骨は、はね戻って細かくふるえる。', facts:UGOKI, at:'.saki circle:first-child, .kasa .n1', show:(S) => S.fix(0),
      ask:'[[こわれた所]]を選ぶと、その部品だけが直る画面にします。部品ごとに、ばねの速さと減衰比（ゆれの止まりやすさ）を変えて、硬さのちがいを出してください。選ぶのをやめたら、同じ動きで戻します。[[傘]]全体と雨は動かしません。直る所か合計が見えていない間だけ、小さな帯で見せてください。',
      mine:'直り方＝その物が、本当に動く時の動き。硬い物は細かくふるえ、やわらかい物はゆっくり閉じる。表は、部品を硬い順に並べ、硬いほど減衰比を小さく書きかえる。',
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
  <div class="obi"><div><p aria-hidden="true"><output class="b1" aria-live="off"></output><output class="b2" aria-live="off"></output></p><button type="button">玄関へ</button></div></div>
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
    const side = nar ? [] : [[g * .92, .84, 44, 'c3'], [w - g * .9, .8, 44, 'c3'], [g * .3, .98, 56, 'c2'], [w - g * .22, .93, 58, 'c2']];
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

  /* 下の帯：窓を選んだ後、玄関の合計がまだ下にある間だけ。押すと、お名前の欄へ */
  let miru = true; const obi = $('.obi'), show = () => obi.classList.toggle('on', !!D.used && D.r !== null && !miru && !D.sent);
  S.seen('.o4', (v) => { miru = v || $('.o4').getBoundingClientRect().top < innerHeight / 2; show(); });
  S.on('.obi button', 'click', () => { nm.focus({ preventScroll:true }); $('.gen').scrollIntoView({ block:'center', behavior:MX.still() ? 'auto' : 'smooth' }); });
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
    go.textContent = R ? `「${R[0]}」を1泊とる` : '部屋をとる'; $('.b1').innerHTML = R ? `<b>${R[0]}</b> ${yen2(yprice(D.r, D.day, D.n))}` : ''; $('.b2').textContent = `5月${D.day}日・${D.n}人`; show();
    if (R) err(e1, null, false);
    mae.hidden = !!D.sent; ato.hidden = !D.sent; $$('fieldset').forEach((x) => { x.disabled = !!D.sent; }); if (D.sent) $$('.nin button').forEach((x) => { x.disabled = true; });
    $('.fd').textContent = R ? R[0] : ''; $('.ok').textContent = `${dt}、お待ちしています。`;
    $('.uti').innerHTML = `<span>${esc(D.name.trim()) || '（お名前なし）'} 様　${D.n}人</span><span>${R ? `${R[0]}（${R[1]}畳）　${yen2(yprice(D.r, D.day, D.n))}` : ''}</span><span>3時から6時の間に着いてください。</span>`;
  }
  const choose = (i) => { const o = D.r; if (o !== null && o !== i) slide(o, 0); D.r = i; D.sent = false; slide(i, 1); paint(); const r = YADO[i]; S.say(`「${r[0]}」の雨戸が開きました。${r[3]}。${D.n}人で${yen2(yprice(i, D.day, D.n))}`); };
  S.on('.heya input', 'change', (ev) => { D.used = true; choose(+ev.target.value); });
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
  ['下の帯', '窓を選び、合計が見えない間だけ、下に「ほお 29,000円」「5月14日・2人」、ボタン「玄関へ」'],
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
  ['まわり', '家の左右に、地面から屋根より高く立つ杉（スマホは無し）。うしろに山2つと、小さな杉林'],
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
      ask:'[[漆喰の白い壁]]に、[[緑の雨戸]]がくっきり並ぶ画面にします。緑は、千歳緑を少し暗くした杉の色で、「ここを押せる」という意味にだけ使います。[[明かりの黄色]]は、開いた部屋の印に取っておきます。柱と線はこげ茶、まわりの空と山はうすい緑で、家より弱くしてください。',
      mine:'緑＝押せる所。黄＝選んだ所。白＝ほかの全部を引き立てる、広い地。',
      uses:[['color-typography/wairo', '千歳緑', 'この和色を暗くして、雨戸とのれんに。白い壁の上で、押せる所がはっきりします。', '.go']] },
    { id:'art', now:'四角い窓が、雨戸・障子・部屋の中に。先客のいる窓には、人影。', facts:YE,
      ask:'[[宿]]を真正面から見た絵にして、どの部屋が空いているかが、文字を読まなくても分かるようにします。空いている部屋は雨戸が閉まり、[[先客の部屋]]は障子に明かりと人影が映ります。雨戸の後ろには、部屋ごとにちがう物を1つずつ、大きく描いてください。座布団の数は、選んだ人数と同じです。影や光でふくらませず、平らな色の面で描き、のれんと玄関のひさしは clip-path で切り抜きます。',
      mine:'雨戸＝空きの印。人影＝ほかの人が使っている印。部屋の物＝選ぶ決め手になる、ちがい。表の「雨戸の中」は、選ぶ物6つの中身を1つずつ、に書きかえる。',
      uses:[['web-design/css', 'clip-path（切り抜き）', 'のれんの4本の割れ目と、すその小さな傾き、ひさしの形を切り抜きました。', '.nore']] },
    { id:'move', now:'選んだ窓だけ、雨戸が1枚ずつ動きだし、戸袋へ入る。', facts:YU, at:'.ma:nth-child(4) .wi', show:(S) => S.open(3, 14, 2),
      ask:'窓を選ぶと、[[4枚の雨戸]]が左の戸袋へすべって入り、部屋が見える画面にします。4枚を1枚の板のように動かさず、貨物列車が動きだす時のように、つなぎ目の遊びの分だけ、次の1枚が遅れて動きだすようにしてください。速さは4枚とも同じにします。別の窓を選んだら、前の窓は同じ動きを逆にたどって閉まります。ほかの物は動かしません。',
      mine:'雨戸＝中身をかくしているふた。ふたの本物の動き方（すべる・めくれる・はね上がる）を写す。表は「何枚が、何秒ずつ遅れ、どこで止まるか」に書きかえる。',
      tries:[['もう一度動かす', (S) => S.open(3, 14, 2)], ['木の風呂の部屋', (S) => S.open(2, 14, 2), '.ma:nth-child(3) .wi'], ['4人で屋根裏の部屋', (S) => S.open(5, 14, 4), '.ma:nth-child(6) .wi']],
      uses:[['motion-machines/vehicle', '貨物列車の連結の遊び', '前から順に動きだす遅れを、4枚の雨戸に写しました。1枚の板でなく、つながった4枚に見えます。', '.wi']] },
    { id:'done', now:'選べない日と部屋の見分け、知らせ、取った後を足した。', facts:YS, open:(S) => S.check(),
      ask:'選べない物は押す前に分かり、最後は[[玄関]]で迎えられて終わる画面にします。満室の日と、[[入れない部屋]]は、色だけでなく、模様と文字でも見分けられるようにします。部屋か名前が空のまま押したら、足りない所のすぐそばに、何をすればよいかを文と印で出し、最初の足りない所へ移します。日や人数を変えて、選んだ部屋に泊まれなくなったら、雨戸を閉め、理由を札の下に出してください。取れたら、玄関の中だけを替えます。',
      mine:'部屋の札＝申しこんだ後に、手もとに残る物。',
      changes:[['満室の日', '.hi .off', 'しま模様と「満室」の字で、選べない'], ['選んだ窓', '.ma.on', '明かりの色の枠', (S) => S.open(2, 14, 2)]],
      tries:[['空のまま押してみる', (S) => S.check(), '.heya .err'], ['4人にする', (S) => S.four(), '.sir']],
      uses:[['ui-components/complex', '日付ピッカーと範囲選択', '満室の日は、選べない形で見せます。空きの数も、日ごとに出しました。', '.hi'],
        ['accessibility/color', '色だけで伝えない', '選べない窓は、色をうすくし、「先客あり」「4人は入れません」と理由も書きます。', '.taken .ne']] },
  ],
  fixes:[
    ['上に宿の絵、下に部屋のカードが並ぶ、という、よくある予約ページになった。', '絵と一覧を分けないでください。[[宿の正面図]]そのものを一覧にします。[[窓1つ]]を[[部屋1つ]]にして、名前と値段は、その窓のすぐ下の壁に書きます。角丸と影の付いたカードは使わず、区切りは柱と梁だけにしてください。'],
    ['雨戸が、1枚の板になって一度に消える。または、ふわっと透けて消える。', '[[雨戸]]は透けさせないでください。4枚に分け、左の戸袋の裏へ、重なって入れます。動きだしは1枚0.075秒ずつ遅らせ、速さは4枚とも同じにして、着いた順に止めてください。'],
  ],
  recipe:[['窓', '左5分の1が戸袋、残りに雨戸4枚（1枚も5分の1）'], ['動きだしの遅れ', '1枚0.075秒'], ['1枚の幅を進む時間', '約0.17秒。全部で1.05秒'], ['はね返り', '幅の7%'], ['見出し', '52px・太さ400・字間0.06em（スマホ35px）'], ['色', '白 #faf8f1、緑 #1f4c3b、こげ茶 #453931、明かり #f0b44a'], ['値段', '1人ぶん×人数。土曜は1人2,000円増し']],
  verify:'宿・部屋・値段・空きは架空です。曜日は2027年5月の暦で確かめました。計算と操作は、画面の幅1000・320・271pxで確かめました。',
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

/* ---------- 花の店 ひと巻き ---------- 花束を真上から見る。まん中が束、まわりが花、束をとりまく輪が予算。四すみに、理由・予算・受け取り・申しこみ */
const FL = [   // 名前, 値段, 色の段階で箱をぬる色。上から時計回り
  ['ラナンキュラス', 350, '#f2937c'], ['ガーベラ', 300, '#f0647a'], ['バラ', 450, '#a01650'], ['カーネーション', 250, '#f3a3b8'],
  ['トルコキキョウ', 400, '#f4e6c8'], ['アジサイ', 700, '#ab8fc6'], ['かすみ草', 200, '#cdb9ae'], ['ユーカリ', 200, '#7fa08a'],
];
const WHY = [   // 理由, おすすめの花, はじめの束
  ['ありがとう', [2, 3, 6], [2, 3, 6, 3, 2, 6]], ['おめでとう', [1, 0, 7], [1, 0, 1, 7, 0, 1]],
  ['おつかれさま', [4, 5, 7], [5, 4, 7, 4, 7]], ['ごめんなさい', [4, 6, 3], [4, 6, 3, 6, 4, 6]],
];
const HYEN = [2000, 3000, 5000], HDAY = [7, 8, 9, 10], hyen = (n) => n.toLocaleString('ja-JP') + '円', hdow = (d) => '日月火水木金土'[new Date(2027, 4, d).getDay()];

/* 真上から見た花。半径30くらいの大きさで描く */
const flower = (i) => {
  const r = rng(40 + i * 9), f = (n) => n.toFixed(1), out = [];
  const petal = (a, d, rx, ry, c, o = '') => out.push(`<ellipse cx="${f(d)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c}" transform="rotate(${f(a)})"${o}/>`);
  const ring = (n, d, rx, ry, C, a0 = 0) => { for (let k = 0; k < n; k++) petal(a0 + k * 360 / n + (r() - .5) * 8, d, rx, ry, C[k % C.length]); };
  const dot = (x, y, s, c) => out.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(s)}" fill="${c}"/>`);
  const frill = (R, n, dep, c, a0) => { let d = ''; for (let k = 0; k <= n * 2; k++){ const a = a0 + k * PI / n, q = k % 2 ? R * (1 - dep) : R * (.93 + r() * .12); d += (k ? 'L' : 'M') + f(cos(a) * q) + ' ' + f(sin(a) * q); } out.push(`<path d="${d}Z" fill="${c}" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`); };
  if (i === 0){ dot(0, 0, 28, '#d9705c'); ring(9, 19, 11, 11.5, ['#f7a78f', '#f29079'], 0); ring(8, 14.5, 9.5, 10.5, ['#e97d68', '#f39a84'], 20); ring(7, 10, 8, 8.5, ['#f7a78f', '#e97d68'], 8); ring(6, 6, 6, 6.5, ['#dc6d5a', '#ee8a74'], 30); dot(0, 0, 5, '#8fa05a'); dot(0, 0, 2.4, '#5f7440'); }
  if (i === 1){ ring(17, 20, 11, 4.4, ['#e4506b', '#ea5b74'], 10); ring(17, 18, 11, 3.8, ['#f7798c', '#f0647a'], 0); ring(12, 9.5, 4.5, 2.2, ['#ffc1b8'], 6); dot(0, 0, 7.5, '#5a1232'); for (let k = 0; k < 9; k++) dot(cos(k * .698) * 5.2, sin(k * .698) * 5.2, 1.1, '#f4bb55'); }
  if (i === 2){ ring(5, 15, 14.5, 16, ['#8a1145', '#a01650', '#93134a'], 12); ring(5, 10.5, 11.5, 13, ['#b5245f', '#a01650'], 48); ring(4, 6.5, 8.5, 10, ['#8a1145', '#c23a72'], 20); ring(3, 3.5, 5.5, 6.5, ['#a01650', '#77103c'], 70); out.push('<path d="M-1 3q-5 -1 -4 -5q2 -5 7 -3q5 3 2 8q-4 5 -10 2" fill="none" stroke="#5f0a30" stroke-width="1.7" stroke-linecap="round"/>'); }
  if (i === 3){ frill(29, 21, .13, '#ee8ba5', 0); frill(24, 17, .17, '#f7b3c5', .3); frill(19, 15, .2, '#ea7f9c', .1); frill(13.5, 11, .24, '#f7b3c5', .5); frill(8, 8, .3, '#e2708f', .2); }
  if (i === 4){ ring(5, 15.5, 15.5, 16, ['#dcc0e0', '#e7d2ea'], 0); ring(5, 10.5, 11, 12, ['#fffaf0', '#f6ead0'], 36); ring(4, 6, 7.5, 8, ['#f3e2bd', '#fbf1dc'], 10); dot(0, 0, 5.5, '#a9b765'); dot(0, 0, 3, '#f1cf57'); }
  if (i === 5){ dot(0, 0, 33, '#8d72ad'); for (let k = 0; k < 24; k++){ const a = k * 2.39996, d = 6.9 * Math.sqrt(k), x = cos(a) * d, y = sin(a) * d, c = ['#b79fd0', '#a487c2', '#c9b5dc', '#9b84c4'][k % 4], t = r() * 90; out.push(`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(t)})">${[0, 90, 180, 270].map((q) => `<ellipse cx="4.2" rx="4.1" ry="3.5" fill="${c}" transform="rotate(${q})"/>`).join('')}<circle r="1.3" fill="#fff"/></g>`); } }
  if (i === 6){ for (let k = 0; k < 15; k++){ const a = k * 2.39996, d = 7.2 * Math.sqrt(k + .3), x = cos(a) * d, y = sin(a) * d; out.unshift(`<path d="M0 0L${f(x)} ${f(y)}" stroke="#7fa08a" stroke-width="1.2"/>`); for (let q = 0; q < 5; q++) dot(x + cos(q * 1.257 + k) * 2.6, y + sin(q * 1.257 + k) * 2.6, 2.3, q % 2 ? '#fff' : '#fdf1f0'); dot(x, y, 1.3, '#e7c9c4'); } }
  if (i === 7){ for (const [n, d, s, C] of [[7, 21, 9.5, ['#7fa08a', '#8fb09a']], [6, 12, 8.5, ['#a3c0ab', '#7fa08a']], [4, 5, 6, ['#c0d6c3', '#a3c0ab']]]) for (let k = 0; k < n; k++){ const a = k * 360 / n + d * 7; petal(a, d, s, s * .86, C[k % 2]); out.push(`<path d="M${f(cos(a * PI / 180) * (d - s * .7))} ${f(sin(a * PI / 180) * (d - s * .7))}L${f(cos(a * PI / 180) * (d + s * .6))} ${f(sin(a * PI / 180) * (d + s * .6))}" stroke="#5f8270" stroke-width="1"/>`); } }
  return out.join('');
};

const hanaHTML = `
  <form novalidate>
    <section class="q why" data-box>
      <header><p>花の店</p><b>ひと巻き</b></header>
      <h3>花で、<span>なんて言う？</span></h3>
      <fieldset><legend>贈る理由</legend><div>${WHY.map((x, i) => `<label><input type="radio" name="ID-w" value="${i}"><span>${x[0]}</span></label>`).join('')}</div></fieldset>
      <p class="re"><output aria-live="off"></output></p>
    </section>
    <section class="q yo" data-box>
      <fieldset><legend>予算</legend><div>${HYEN.map((y) => `<label><input type="radio" name="ID-y" value="${y}"><span>${hyen(y)}</span></label>`).join('')}</div></fieldset>
      <p><output aria-live="off"></output></p>
    </section>
    <div class="wa">
      <i class="dai" aria-hidden="true"></i>
      <svg class="me" aria-hidden="true"></svg>
      <div class="ta" data-pic="花束"><svg role="img"></svg></div>
      <p class="aki"><output></output></p>
      <div class="ka" role="group" aria-label="花をたす">${FL.map(([n, y], i) => `<button type="button" class="ca c${i}" value="${i}"><output class="os" aria-live="off"></output><span class="fl" data-pic="花"><svg viewBox="-34 -34 68 68" aria-hidden="true">${flower(i)}</svg></span><b>${n}</b><small>${hyen(y)}</small><output class="ko" aria-live="off"></output></button>`).join('')}</div>
      <p class="no"><output aria-live="off"></output></p>
      <div class="so"><button type="button" class="nu">1本ぬく</button><button type="button" class="om">残りは、おまかせ</button></div>
    </div>
    <section class="q uk" data-box>
      <p><label for="ID-d">受け取る日</label><select id="ID-d">${HDAY.map((d) => `<option value="${d}">5月${d}日（${hdow(d)}）${d === 9 ? '母の日' : ''}</option>`).join('')}</select></p>
      <div class="cd"><output class="kt"></output><p class="yori"><label for="ID-n">カードの名前</label><input type="text" id="ID-n" autocomplete="name" aria-describedby="ID-e2"><i>より</i></p></div>
      <p class="err" id="ID-e2" hidden>カードの名前が、まだです。</p>
    </section>
    <section class="q ta2" data-box>
      <div class="mae"><p class="uc"><output></output></p><p class="su"><small>合計</small><output></output></p>
        <p class="err e1" id="ID-e1" hidden></p>
        <button type="submit" class="go">この花束をたのむ</button></div>
      <div class="ato" hidden tabindex="-1"><p class="ok"></p><p class="uti"></p><button type="button" class="back">内容を変える</button></div>
      <p class="ka2">店は、架空です</p>
    </section>
  </form>`;

function hana(S){
  const { $, $$, w, nar, data } = S, D = (data.why = data.why ?? 0, data.yo = data.yo || 3000, data.st = data.st || [...WHY[0][2]], data.day = data.day || 8, data.name = data.name || '', data);
  const uid = uids(S), WA = $('.wa'), TA = $('.ta'), sv = TA.firstChild, me = $('.me');
  /* 寸法：C = 輪の中心、RB = 包み紙、RG = 予算の輪、花の置き場所 */
  const RB = nar ? min(73, w * .25 - (w < 260 ? 9 : 0)) : 152, RG = nar ? RB + 9 : 170, WW = nar ? w : 640, HH = nar ? 456 : 640, cx = WW / 2, cy = nar ? 224 : 320, U = RB / 154;
  const pos = FL.map((_, i) => { const a = (-90 + i * 45) * PI / 180; if (!nar) return [cx + cos(a) * 250, cy + sin(a) * 250]; const X = w * .33, x = [0, X, w / 2 - 33, X, 0, -X, 33 - w / 2, -X][i], y = [-160, -160, 0, 168, 168, 168, 0, -160][i]; return [cx + x, cy + y]; });
  if (nar) WA.after($('.e1'));   // スマホでは、知らせを「1本ぬく」のすぐ下に出す。頼むと、そこへ送るので、直し方とボタンがいっしょに見える
  WA.style.height = HH + (nar ? 66 : 0) + 'px'; S.root.style.setProperty('--cy', cy + 'px');
  $$('.ca').forEach((b, i) => { b.style.left = pos[i][0] + 'px'; b.style.top = pos[i][1] + 'px'; });
  Object.assign(TA.style, { left:cx - RB + 'px', top:cy - RB + 'px', width:RB * 2 + 'px', height:RB * 2 + 'px' });
  for (const s of [sv, me]){ s.setAttribute('viewBox', `${-cx} ${-cy} ${WW} ${HH}`); s.setAttribute('width', WW); s.setAttribute('height', HH); }
  Object.assign(sv.style, { position:'absolute', left:RB - cx + 'px', top:RB - cy + 'px', overflow:'visible' });
  $('.no').style.top = cy + RG + 'px';

  /* 包み紙：ひだのある丸い紙。うすい2色を、たがいちがいに */
  { const n = 30, r = rng(3), P = Array.from({ length:n * 2 }, (_, k) => { const a = k * PI / n, q = RB * (k % 2 ? .93 : 1.02 + r() * .035); return [cos(a) * q, sin(a) * q]; }); let a1 = '', a2 = ''; P.forEach((p, k) => { const z = P[(k + 1) % P.length], s = `M0 0L${p.map((v) => v.toFixed(1)).join(' ')}L${z.map((v) => v.toFixed(1)).join(' ')}Z`; if (k % 2) a2 += s; else a1 += s; });
    sv.innerHTML = `<defs>${FL.map((_, i) => `<g id="${uid}f${i}">${i < 6 ? '<circle r="31" cy="1.5" fill="#4a0a2a" opacity=".2"/>' : ''}${flower(i)}</g>`).join('')}</defs><g class="kami"><path d="${a1}" fill="#fff"/><path d="${a2}" fill="#f1ccd3"/></g><g class="ha"></g><g class="hon"></g><g class="tobu"></g>`; }
  { let d = ''; for (let k = 0; k < 18; k++){ const a = k * 100 + (k % 2) * 6, l = RB * (.82 + (k % 3) * .06); d += `<path d="M0 0Q${(l * .55).toFixed(1)} ${(-l * .2).toFixed(1)} ${l.toFixed(1)} 0Q${(l * .55).toFixed(1)} ${(l * .2).toFixed(1)} 0 0Z" fill="${k % 2 ? '#7fa08a' : '#5f8270'}" transform="rotate(${a.toFixed(1)})"/>`; } sv.querySelector('.ha').innerHTML = d; }
  const kami = sv.querySelector('.kami'), HA = sv.querySelector('.ha'), HON = sv.querySelector('.hon'), TOBU = sv.querySelector('.tobu');

  /* 束。n 本めの場所 = 137.5度ずつ回り、中心からの長さは √n。k = 0（置き場所）〜1（束の中） */
  const GA = 137.508 * PI / 180, L = [], fit = (N) => min(150, 104 + N * 4) / (27 * Math.sqrt(max(1.6, N)) + 27); let g = fit(D.st.length), rot = 0;
  const spot = (n) => [n * GA + rot - 1.1, 27 * Math.sqrt(n) * g * U];
  function place(o){
    const [a1, r1] = spot(o.n), k = o.k, s = 1.0 * g * U;
    if (k >= 1){ o.el.setAttribute('transform', `translate(${(cos(a1) * r1).toFixed(2)} ${(sin(a1) * r1).toFixed(2)}) rotate(${((o.n * 47 + rot * 57.3) % 360).toFixed(1)}) scale(${s.toFixed(3)})`); o.kuki.setAttribute('d', ''); return; }
    const [x0, y0] = pos[o.i], a0 = Math.atan2(y0 - cy, x0 - cx), r0 = Math.hypot(x0 - cx, y0 - cy), turn = ((a1 - a0) % (2 * PI) + 2 * PI) % (2 * PI) + (o.far ? 2 * PI : 0);   // 時計回りに、少なくとも半周まわって入る
    const at = (q) => { const u = clamp(q), a = a0 + turn * u, r = lerp(r0, r1, 1 - (1 - u) ** 2.4); return [cos(a) * r, sin(a) * r]; }, [x, y] = at(k), z = lerp(nar ? .9 : 1.25, s, k);
    o.el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${((o.n * 47 + rot * 57.3) * k + k * turn * 57.3 * (1 - k)).toFixed(1)}) scale(${z.toFixed(3)})`);
    const len = .24 * Math.sin(PI * clamp(k * 1.050)); let d = ''; for (let j = 0; j <= 24; j++) d += (j ? 'L' : 'M') + at(k - len * j / 24).map((v) => v.toFixed(1)).join(' '); o.kuki.setAttribute('d', len > .01 ? d : '');   // 茎は、通ってきた道にそって後ろへ
  }
  const draw = () => { kami.setAttribute('transform', `rotate(${(rot * 57.3).toFixed(2)})`); HA.setAttribute('transform', `rotate(${(rot * 57.3).toFixed(2)}) scale(${lerp(.72, 1, clamp(D.st.length / 7)).toFixed(3)})`); L.forEach(place); };
  const gs = S.spring({ x:g, hz:1.6, z:.8 }, (v) => { g = v; draw(); }), rs = S.spring({ x:0, hz:1.3, z:.75 }, (v) => { rot = v; draw(); });
  const NS = 'http://www.w3.org/2000/svg', mk = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  function push(i, delay = 0, still){
    const o = { i, n:D.st.length, k:still ? 1 : 0, el:mk('use', { href:`#${uid}f${i}` }), kuki:mk('path', { fill:'none', stroke:'#5f8270', 'stroke-width':nar ? 2.5 : 4, 'stroke-linecap':'round' }) }; { const [x0, y0] = pos[i], a = ((o.n * GA - 1.1 - Math.atan2(y0 - cy, x0 - cx)) % (2 * PI) + 2 * PI) % (2 * PI); o.far = a < PI; }
    D.st.push(i); L.push(o); if (still){ HON.prepend(o.el); return; }
    TOBU.append(o.kuki, o.el); const T = 1.05; if (delay) o.el.style.visibility = 'hidden';
    S.tween(T + delay, (q) => { const k = clamp((q * (T + delay) - delay) / T); if (o.gone) return; if (k > 0) o.el.style.visibility = ''; o.k = k >= 1 ? 1 : MX.ease.inOutSine(k); if (o.k >= 1 && o.el.parentNode === TOBU){ HON.prepend(o.el); o.kuki.remove(); } place(o); }, (k) => k);
  }
  function pull(anim = true){
    const o = L.pop(); if (!o) return; D.st.pop(); o.gone = true; const end = () => { o.el.remove(); o.kuki.remove(); }; if (!anim) return end();
    TOBU.append(o.kuki, o.el); S.tween(.7, (q) => { o.k = min(.999, 1 - q); place(o); o.el.style.opacity = clamp((1 - q) * 5); if (q >= 1) end(); }, (k) => k);
  }
  const settle = () => { gs.to(fit(D.st.length)); rs.to(D.st.length * .35); };
  function reset(list, anim){ while (L.length) pull(false); list.forEach((i, k) => push(i, anim ? k * .09 : 0, !anim)); settle(); paint(); }

  /* 予算の輪：1周（下の切れ目をのぞく）＝予算。花1本が、値段の分の長さの帯になる */
  const A0 = PI / 2 + (nar ? .62 : .46), A1 = 2 * PI + PI / 2 - (nar ? .62 : .46), arc = (a, b, R) => `M${(cos(a) * R).toFixed(2)} ${(sin(a) * R).toFixed(2)}A${R} ${R} 0 ${b - a > PI ? 1 : 0} 1 ${(cos(b) * R).toFixed(2)} ${(sin(b) * R).toFixed(2)}`;
  function gauge(){ let s = 0, h = `<path class="mz" d="${arc(A0, A1, RG)}"/>`; for (const i of D.st){ const p = FL[i][1], a = lerp(A0, A1, min(1, s / D.yo)), b = lerp(A0, A1, min(1, (s + p) / D.yo)); s += p; if (b - a > .001) h += `<path class="ob" d="${arc(a, max(a + .001, b - (nar ? .03 : .018)), RG)}" stroke="${FL[i][2]}"/>`; } me.innerHTML = h; }

  const e1 = $('.e1'), e2 = $('.uk .err'), nm = $('.yori input'), mae = $('.mae'), ato = $('.ato'), sum = () => D.st.reduce((a, i) => a + FL[i][1], 0), rest = () => D.yo - sum();
  const count = () => WHY[D.why][1].concat(FL.map((_, i) => i)).filter((i, k, A) => A.indexOf(i) === k).map((i) => [i, D.st.filter((x) => x === i).length]).filter((x) => x[1]), text = () => count().map(([i, n]) => FL[i][0] + n).join('・');
  const err = (p, inp, on) => { p.hidden = !on; if (inp) inp.setAttribute('aria-invalid', String(on)); };
  const naoshi = () => { e1.innerHTML = (D.st.length ? [`${hyen(-rest())}こえています。`, '1本ぬくか、予算を', '上げてください。'] : ['花が、まだです。', 'まわりの花を', '押してください。']).map((x) => `<span>${x}</span>`).join(''); };
  let short = null;
  function paint(){
    const s = sum(), left = rest(), N = D.st.length;
    $$('.why input').forEach((x) => { x.checked = +x.value === D.why; }); $('.kt').textContent = WHY[D.why][0]; $$('.yo input').forEach((x) => { x.checked = +x.value === D.yo; }); $('.uk select').value = D.day;
    const nk = left < 0 ? '予算を' : 'のこり'; $('.no output').innerHTML = `<small>${nk}</small>` + (short !== null ? `<b>${hyen(left)}</b><i>${FL[short][0]}には${hyen(FL[short][1] - left)}たりません</i>` : left < 0 ? `<b>${hyen(-left)}</b><i>こえています</i>` : `<b>${hyen(left)}</b>`); $('.yo output').innerHTML = left < 0 ? `<b>いまの束は、<span>${hyen(-left)}こえます。</span></b>` : '包み紙とカードは、<span>値段のうちです。</span>'; $('.re output').textContent = 'おすすめ：' + WHY[D.why][1].map((i) => FL[i][0]).join('・'); $('form').classList.toggle('zumi', !!D.sent); $('.no').classList.toggle('over', left < 0);
    $$('.ca').forEach((b, i) => { const n = D.st.filter((x) => x === i).length, no = FL[i][1] > left; b.querySelector('.os').textContent = WHY[D.why][1].includes(i) ? 'おすすめ' : ''; b.querySelector('.ko').textContent = n ? n + '本' : ''; b.classList.toggle('na', no); if (S.has('done')) b.setAttribute('aria-disabled', String(no)); else b.removeAttribute('aria-disabled'); });
    $('.nu').disabled = !N; $('.om').disabled = left < 200;
    $('.uc output').innerHTML = `<span>${N}本</span>` + count().map(([i, n]) => `<span>${FL[i][0]}${n}</span>`).join(''); $('.aki output').textContent = N ? '' : 'まわりの花を押すと、ここに1本ずつ入ります。'; $('.su output').textContent = hyen(s);
    sv.setAttribute('aria-label', N ? `真上から見た花束。${text()}` : 'まだ何も入っていない包み紙');
    if (N && left >= 0) err(e1, null, false); else if (!e1.hidden) naoshi();   // 1本ぬいた後も、こえている額を今の数に
    mae.hidden = !!D.sent; ato.hidden = !D.sent; $$('fieldset').forEach((x) => { x.disabled = !!D.sent; }); [...$$('.ca'), $('.uk select'), nm].forEach((x) => { x.disabled = !!D.sent; }); if (D.sent) $$('.so button').forEach((x) => { x.disabled = true; });
    $('.ok').innerHTML = `<span>5月${D.day}日（${hdow(D.day)}）の</span><span>午後3時から、</span><span>お渡しします。</span>`; $('.uti').innerHTML = `<span>${N}本の花束　${hyen(s)}</span><span>カード「${WHY[D.why][0]}　${esc(D.name.trim()) || '（お名前なし）'}より」</span>`;
    gauge();
  }
  const add = (i) => { if (FL[i][1] > rest()){ short = i; paint(); S.say(`${FL[i][0]}には${hyen(FL[i][1] - rest())}たりません`); return; } short = null; push(i); settle(); paint(); S.say(`${FL[i][0]}を1本。合計${hyen(sum())}、のこり${hyen(rest())}`); };
  S.on('.ca', 'click', (ev) => add(+ev.currentTarget.value));
  S.on('.nu', 'click', () => { short = null; const i = D.st[D.st.length - 1]; pull(); settle(); paint(); S.say(`${FL[i][0]}を1本ぬきました。のこり${hyen(rest())}`); });
  const fill = () => { short = null; const O = WHY[D.why][1]; let k = 0, n = 0, miss = 0; while (miss < 9 && n < 25){ const i = O[[0, 1, 2, 1, 0, 2, 2, 1, 0][k++ % 9]]; if (FL[i][1] <= rest()){ push(i, n++ * .09); miss = 0; } else miss++; } settle(); paint(); };
  S.on('.om', 'click', () => { fill(); S.say(`おすすめの花でうめました。${D.st.length}本、合計${hyen(sum())}`); });
  S.on('.why input', 'change', (ev) => { const same = WHY[D.why][2].join() === D.st.join(); D.why = +ev.target.value; short = null; if (same || !D.st.length) reset(WHY[D.why][2], true); else paint(); S.say(`おすすめは、${WHY[D.why][1].map((i) => FL[i][0]).join('、')}`); });
  S.on('.yo input', 'change', (ev) => { D.yo = +ev.target.value; short = null; paint(); S.say(rest() < 0 ? `予算を${hyen(-rest())}こえています` : `のこり${hyen(rest())}`); });
  S.on('.uk select', 'change', (ev) => { D.day = +ev.target.value; paint(); });
  nm.value = D.name; S.on(nm, 'input', () => { D.name = nm.value; if (nm.value.trim()) err(e2, nm, false); });
  const check = (focus) => { const a = !D.st.length, b = rest() < 0, c = !D.name.trim(); err(e1, null, a || b); naoshi(); err(e2, nm, c); if (focus){ const far = nar && (a || b); (a ? $('.ca') : b ? $('.nu') : c ? nm : document.activeElement).focus({ preventScroll:far }); if (far) e1.scrollIntoView({ block:'end', behavior:MX.still() ? 'auto' : 'smooth' }); } return !a && !b && !c; };
  S.on('form', 'submit', (ev) => { ev.preventDefault(); if (!S.has('done')){ VD.toast('たのんだ後の画面は、段階6で足します'); return; } if (!check(true)) return; D.sent = true; short = null; paint(); ato.focus({ preventScroll:true }); ato.scrollIntoView({ block:'center', behavior:MX.still() ? 'auto' : 'smooth' }); });
  S.on('.back', 'click', () => { D.sent = false; paint(); $('.go').focus({ preventScroll:true }); });
  S.onStep(() => { err(e1, null, false); err(e2, nm, false); if (D.sent && !S.has('done')) D.sent = false; paint(); });
  S.check = () => { D.sent = false; D.name = nm.value = ''; reset([], false); check(false); };
  S.tasu = (i) => { D.sent = false; if (FL[i][1] > rest()) reset(WHY[D.why][2], false); add(i); };
  S.uzume = () => { D.sent = false; if (rest() < 700) reset(WHY[D.why][2], false); fill(); };
  S.over = () => { D.sent = false; D.yo = 3000; reset(WHY[D.why][2], false); fill(); D.yo = 2000; paint(); check(false); err(e2, nm, false); };   // 予算いっぱいまで足してから、予算を下げた時
  S.nuku = () => { if (D.st.length){ pull(); settle(); paint(); } };
  S.tari = () => { D.sent = false; if (rest() < 0) D.yo = 3000; fill(); add(2); };
  { const st = D.st; D.st = []; st.forEach((i) => push(i, 0, true)); rot = st.length * .35; rs.set(rot); draw(); } paint();
}

/* 段階ごとの中身の表 */
const hname = (L) => L.map((i) => FL[i][0]).join('・'), hcount = (L) => L.filter((i, k) => L.indexOf(i) === k).map((i) => FL[i][0] + L.filter((x) => x === i).length).join('・');
const HN = [
  ['左上の面', '「[[花の店 ひと巻き]]」、見出し「[[花で、なんて言う？]]」、「贈る理由」：ラジオボタン4つ'],
  ['右上の面', '「予算」：[[2,000円・3,000円・5,000円]]（はじめは3,000円）。「包み紙とカードは、値段のうちです。」'],
  ['左下の面', '「受け取る日」：選ぶ欄（[[5月7日（金）〜10日（月）]]。9日には「母の日」）。その下にカード：選んだ理由の言葉、「カードの名前」の欄、「より」'],
  ['右下の面', '「6本　バラ2　カーネーション2　かすみ草2」、「合計」、ボタン「この花束をたのむ」、「店は、架空です」'],
  ['まわりの花', '上から時計回りに [[' + FL.map((f) => f[0] + hyen(f[1])).join('・') + ']]。入れた数を「2本」と付ける'],
  ['理由ごとの、はじめの束', WHY.map((x) => `[[${x[0]}：${hcount(x[2])}]]`)],
  ['おすすめ', 'はじめの束の3種に札を付ける。理由を替えると、札とカードの言葉も、手を付けていない束も替わる'],
  ['束の下', '「のこり 1,200円」（予算−合計）'],
  ['右下の面の上の方', '両はしの丸いボタン「1本ぬく」（最後の1本）と「残りは、おまかせ」（おすすめの3種を、入るだけ足す）。スマホでは、花のすぐ下'],
  ['大きさ', '丸い台は直径640px。面は高さ480pxが2段'],
  ['足りない時', 'のこりをこえる花は入れず、のこりの下に「バラには250円たりません」'],
  ['スマホ', '左上・右上・台・左下・右下の縦1列。花は、束の上に3つ、左右に1つ、下に3つ。理由の下に「おすすめ：バラ・カーネーション・かすみ草」'],
];
const HM = [
  ['見出し', '46px、太さ900（スマホ29px）'],
  ['合計', '42px、太さ900。のこりは25px（スマホ19px）'],
  ['予算の3つ', '28px、太さ900（スマホ16px）'],
  ['カードの言葉', '26px、太さ900'],
  ['花の名前', '14px（スマホ12px）、太さ700。値段は13px'],
];
const HI = [
  ['左上', 'うすい桃 #f9dcdd'],
  ['右上と左下', '桃 #f2bcc7'],
  ['右下・札・枠の線', '深い赤紫 #7d1145。その上の字とボタンは白'],
  ['まん中の丸い台', 'ほとんど白の桃 #fdf0ee。文字は #4a0a2a'],
  ['予算の輪', '地は #f2d3d6。帯は花の色：' + FL.map((f) => f[0] + ' ' + f[2]).join('、')],
];
const HE = [
  ['花の形', '[[ラナンキュラス＝うすい花びらの重なり／ガーベラ＝細い花びら17枚と濃い芯／バラ＝うずを巻く／カーネーション＝ふちがぎざぎざ／トルコキキョウ＝広い花びら5枚／アジサイ＝4枚の小花が24こ／かすみ草＝白い小花が15こ／ユーカリ＝丸い葉]]'],
  ['束の並び', 'n本めは、137.5度ずつ回した向き、中心からの長さは√nに比例。中心の花ほど手前に重なる。本数が増えても、包み紙から出ない大きさに縮める'],
  ['包み紙', '白と #f1ccd3 のひだが、たがいちがいに30組。直径304px。花との間に、緑の葉を放射状に18枚'],
];
const HU = [
  ['道すじ', '花の置き場所から、時計回りに半周から1周半。先に包み紙の上まで寄り、回りながら中心へ。1.05秒'],
  ['茎', '花の後ろに、通ってきた道にそって曲がった緑の線。入ると消える'],
  ['束', '1本ごとに約20度回る。ばねは1秒に1.3回、減衰比0.75'],
  ['まとめて足す時', '1本0.09秒ずつ、ずらす'],
  ['ぬく時', '同じ道を0.7秒で戻る'],
];
const HS = [
  ['花が空', '「花が、まだです。まわりの花を押してください。」ボタンの横（スマホは「1本ぬく」の下）'],
  ['予算をこえた', '予算を下げた時など。「のこり」が「予算を／300円／こえています」に。頼まれたら「300円こえています。1本ぬくか、予算を上げてください。」'],
  ['名前が空', '「カードの名前が、まだです。」カードの横（スマホは下）'],
  ['知らせの形', '白い地に #a01b1b の枠と字、「！」の丸い印'],
  ['足せない花', '絵を半分の濃さにして、値段に線を引く'],
  ['たのんだ後の右下', '「5月8日（土）の午後3時から、お渡しします。」、本数と値段、カードの言葉と名前、ボタン「内容を変える」。ほかの面は止める'],
];
const HNE = '[[花束]]を真上から見た丸を画面のまん中に置き、まわりの[[花]]を1本ずつ足して、目の前で組み上がっていく画面にします。';

IT.hana = XS.item({
  cls:'mx-x-shop-hana', name:'町の花屋：花を1本ずつ足して、予算の中で花束を組む', en:'Spiral Bouquet Counter',
  head:['花屋の注文', '贈る理由と予算から、花束を組んで頼む'],
  tags:['注文', '花束', '桃色', '丸ゴシック'],
  desc:'花屋で、贈る花束を頼む画面です。まん中に、真上から見た花束があります。理由を選ぶと、おすすめの花ではじめの束ができます。まわりの花を押すと、1本ずつらせんに回って束に入り、束をとりまく輪が、使った値段の分だけのびます。輪が1周すると、予算いっぱいです。残りは店におまかせでうめることも、最後の1本をぬくこともできます。',
  kata:['[[できあがっていく物]]を真上から見た形で、画面のまん中に大きく置く。[[選ぶ部品]]は、そのまわりを囲むように並べる。', '四すみの面に、[[理由・予算・日・申しこみ]]を1つずつ置く。まん中の丸が、4つの面すべてに重なる。', '部品を押すと、置き場所からまん中へ[[回りながら]]入り、できあがりが1つ分だけ変わる。', '[[使える上限]]は、まん中を囲む輪で見せる。1つ足すごとに、その値段の分だけ輪がのびる。'],
  html:hanaHTML, build:hana,
  steps:[
    { id:'frame', now:'まん中に束、まわりに花、四すみに4つの用事。', facts:HN,
      ask:HNE + '画面を縦横に4つの面に分けます。左上が[[理由]]、右上が[[予算]]、左下が受け取り、右下が合計と申しこみ。その4つのまん中に、大きな丸い台を重ねます。台の上は、中心に束、束を囲む輪が予算、いちばん外に[[8種の花]]を円周の上に等しく並べます。まず骨組みだけを、灰色の線と14pxの文字で作ってください。足し算と輪は、もう動かします。',
      mine:'花束＝できあがっていく物。花＝足していく部品。輪＝使える上限。四すみ＝用事4つ。',
      uses:[['motion-math/ui', '円周上の点', '8種の花の置き場所を、45度ずつの角度から計算しました。', '.c1'],
        ['ui-components/input', 'チェックボックス／ラジオボタン', '理由も予算も、選べるのは1つだけなので○に。', '.why fieldset']] },
    { id:'type', now:'丸みのある太い字に。問いかけと、値段が大きい。', facts:HM,
      ask:'[[花屋]]の人に話しかけられたように感じる文字にします。書体は、角の丸い Zen Maru Gothic だけ。[[問いかけの見出し]]をいちばん大きく、太さ900で1行に置きます。花の名前と値段は、花の絵のすぐ下に置いてください。',
      mine:'丸い太字＝やさしく話す店。問いかけ＝選ぶ前に、お客さんに思い出してほしい事。',
      uses:[['color-typography/jpfont', 'Zen Maru Gothic', '見出しから値段まで、この1書体。太さ500・700・900だけで差を付けました。', 'h3']] },
    { id:'color', now:'桃から赤紫まで、同じ仲間の色。濃い面は、たのむ所だけ。', facts:HI,
      ask:'[[花]]の色がいちばんきれいに見える画面にします。4つの面は、[[桃色から赤紫]]までの類似色だけでそろえ、左上から右下へ濃くしていきます。いちばん濃い[[赤紫]]の広い面は、申しこむ右下だけ。まん中の台は、ほとんど白にしてください。予算の輪は、入れた花の色の帯をつないで見せます。',
      mine:'面の色＝主役の物に近い色。いちばん濃い面＝最後に押してほしい所。',
      uses:[['color-typography/theory', '類似色', '面も札も枠も、桃から赤紫まで。ほかの色は、花だけが持っています。', '.ta2']] },
    { id:'art', now:'花が、1つずつちがう形に。束は、137.5度ずつ回して並べた。', facts:HE,
      ask:'[[花]]は、真上から見た形で、名前を読まなくても見分けられるようにします。SVG の平らな色の面で、花びらの数・形・重なりを1種ずつ変えてください。束の中は、ひまわりの種と同じ並べ方にします。1本ごとに137.5度ずつ回して外へ広げると、何本でも、すき間なく丸くまとまります。束の下には緑の葉と、ひだのある丸い[[包み紙]]を敷き、紙から花がはみ出さないようにします。',
      mine:'花＝部品を、上から見た形。並べ方137.5度は、丸くまとめたい物なら何にでも使える。表の「花の形」は、部品8つの見分け方、に書きかえる。',
      uses:[['motion-creatures/plant', 'ひまわりの輪と137.5度', '種の並び方を、束の花の置き場所に使いました。何本足しても、丸いままです。', '.ta']] },
    { id:'move', now:'押した花だけが、茎を引いて、らせんに束へ入る。', facts:HU, at:'.c1 .fl', show:(S) => S.tasu(1),
      ask:'[[花]]を押すと、その1本が、置き場所かららせんを描いて束に入る画面にします。花屋が束ねる手つきです。まっすぐ飛ばさず、弧（アーク）を描かせ、後ろに曲がった茎を引かせてください。入るのに合わせて、束も少しだけ同じ向きに回り、予算の輪が1本分のびます。押し続けても、次の1本をすぐ動かします。ほかの花と面は動かしません。',
      mine:'らせん＝その仕事の、本物の手つき。混ぜる・積む・巻くなど、作り方の動きに替える。表の「道すじ」も、その手つきに書きかえる。',
      tries:[['もう一度動かす', (S) => S.tasu(1)], ['1本ぬく', (S) => S.nuku(), '.ta'], ['残りは、おまかせ', (S) => S.uzume(), '.ta']],
      uses:[['motion/tune', 'アーク（弧を描く動き）', 'まっすぐでなく、束のまわりを回って入ります。手で束ねているように見えます。', '.ta']] },
    { id:'done', now:'足せない花の見分け、こえた時と空の時の知らせ、たのんだ後の画面を足した。', facts:HS, open:(S) => S.check(),
      ask:'予算の中で迷わず組めて、いつ受け取れるかが分かる画面にします。[[足せない花]]は、押す前に見た目で分かるようにし、押された時は、いくら足りないかを答えます。束が空の時は、紙の上に何をすればよいかを書きます。花か名前が空、または予算をこえたまま頼まれたら、足りない所のそばに、直し方を文と印で出し、そこへ移します。花が増えたことと残りは、読み上げでも伝えてください。頼めたら、[[右下の面]]の中だけを替えます。',
      mine:'足せない花＝上限をこえる部品。受け取る日＝申しこんだ後に、いちばん知りたい事。',
      changes:[['足せない花', '.ca.na .fl', 'うすい絵と、値段の線', (S) => S.tari()], ['こえた時', '.e1', '直し方を2つ書く', (S) => S.over()]],
      tries:[['空のまま押してみる', (S) => S.check(), '.e1']],
      uses:[['ux-writing/states', '空の状態（エンプティステート）', '束が空の時、白い紙の上に、次にする事を1文で書きました。', '.aki'],
        ['accessibility/aria', '画面の変化を知らせる（ライブリージョン）', '1本足すごとに、花の名前・合計・のこりを読み上げに伝えます。', '.no']] },
  ],
  fixes:[
    ['花の写真のカードが3列に並び、「カートに入れる」ボタンが付いた、通販のページになった。', 'カードと一覧をやめてください。[[真上から見た花束]]をまん中に1つだけ大きく置き、[[花]]はそのまわりを輪になって囲みます。花そのものがボタンです。押すと、その花がまん中の束に入ります。'],
    ['花を足すと、束の上にぽんと重なるだけで、かたよったり、紙からはみ出したりする。', '[[花]]の置き場所を、計算で決めてください。n本めの向きは n × 137.5度、中心からの長さは √n に比例させます。本数に合わせて全体を縮め、いちばん外の花も[[包み紙]]の内側におさめます。'],
  ],
  recipe:[['n本めの向き', 'n × 137.5度'], ['中心からの長さ', '√n に比例'], ['1本が入る時間', '1.05秒。半周から1周半'], ['束が回る角度', '1本ごとに約20度。ばねは1秒に1.3回・減衰比0.75'], ['予算の輪', '1周＝予算。帯の長さ＝花の値段'], ['色', '桃 #f9dcdd・#f2bcc7、赤紫 #7d1145、台 #fdf0ee'], ['書体', 'Zen Maru Gothic の500・700・900']],
  verify:'店と値段は架空です。曜日と母の日は、2027年5月の暦で確かめました。計算と操作は、画面の幅1000・320・271pxで確かめました。花のもちや、実際の値段の目安ではありません。',
  reduce:'花は飛ばずに、押すとすぐ束の中に現れます。輪・合計・のこり・知らせは、同じように変わります。',
  prompt:`${HNE}[[町の花屋「花の店 ひと巻き」（架空）]]の注文の画面です。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：画面を縦横に4つの面に分け、左上に[[理由]]、右上に[[予算]]、左下に受け取り、右下に合計と申しこみ。そのまん中に、4つの面すべてに重なる大きな丸い台を置く。台の上は、中心に束、束を囲む輪が予算、いちばん外に[[8種の花]]。
・束の並び：1本ごとに137.5度ずつ回して、外へ広げる。紙からはみ出させない。
・動き：押した花だけが、曲がった茎を引いて、らせんに束へ入る。束も少し同じ向きに回り、輪が1本分のびる。
・色：面は桃から赤紫までの類似色だけ。いちばん濃い広い面は、申しこむ右下だけ。
・終わり方：花か名前が空、または予算をこえていたら、そのそばに直し方を出し、そこへ移す。頼めたら、右下の面の中だけを替える。
・入れない物：写真、商品カードの列、紫のグラデーション。
【中身】
${XS.list(HN)}
【文字】丸ゴシック体（Zen Maru Gothic）だけ
${XS.list(HM)}
【色】
${XS.list(HI)}
【絵】SVG で描く
${XS.list(HE)}
【動き】
${XS.list(HU)}
【状態】
${XS.list(HS)}`,
  code:`<!-- このまま .html として保存すると動く。押すたびに、1本がらせんに回って束に入る -->
<svg id="e" viewBox="-200 -200 400 400" width="400" style="background:#fdf0ee"><circle r="120" fill="#f1ccd3"/><g id="taba"></g></svg>
<button id="tasu">1本たす</button>
<script>
const NS = 'http://www.w3.org/2000/svg', KAKUDO = 137.5 * Math.PI / 180, IRO = ['#a01650', '#f3a3b8', '#ffffff'];
const L = [];   // 花の並び。k = 0（置き場所）〜 1（束の中）
function hana(iro){   // 真上から見た花。花びら5枚
  const g = document.createElementNS(NS, 'g');
  g.innerHTML = [0, 72, 144, 216, 288].map((a) => '<ellipse cx="11" rx="12" ry="10" fill="' + iro + '" stroke="#7d1145" transform="rotate(' + a + ')"/>').join('') + '<circle r="5" fill="#7d1145"/>';
  return g;
}
function oku(){
  const s = Math.min(1, 88 / (20 * Math.sqrt(L.length) + 8));   // 本数が増えたら縮めて、紙の内側におさめる
  L.forEach((o, n) => {
    const a1 = n * KAKUDO, r1 = 20 * Math.sqrt(n) * s, u = o.k * o.k * (3 - 2 * o.k);
    const mawaru = ((a1 + Math.PI / 2) % (2 * Math.PI)) + Math.PI;   // 真上（-90度）から、半周〜1周半まわる
    const a = a1 - mawaru * (1 - u), r = 170 + (r1 - 170) * u;
    o.el.setAttribute('transform', 'translate(' + Math.cos(a) * r + ' ' + Math.sin(a) * r + ') scale(' + (1.2 + (s - 1.2) * u) + ')');
  });
}
let ugoku = false, mae = 0;
tasu.onclick = () => {
  const o = { k:matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0, el:hana(IRO[L.length % 3]) };
  L.push(o); taba.prepend(o.el);   // 後から入れた花ほど、下に重なる
  if (!ugoku){ ugoku = true; mae = performance.now(); requestAnimationFrame(koma); }
};
function koma(t){
  const dt = Math.min(.03, Math.max(0, t - mae) / 1000); mae = t;
  L.forEach((o) => { o.k = Math.min(1, o.k + dt / 1.05); });
  oku(); ugoku = L.some((o) => o.k < 1); if (ugoku) requestAnimationFrame(koma);
}
</script>`,
});

/* ---------- 貸し自転車 のぼり屋 ---------- 町を横から切った断面図。道の線が左下から右上へのぼり、上の空に答え（着く時刻）、下の地面に選ぶ欄 */
const SAKI = [['駅前の店', 0, 5], ['朝市', .7, 9], ['貝の図書館', 1.5, 37], ['石橋の茶店', 2.2, 37], ['風の展望台', 2.8, 79]];   // 名前, 駅からの道のり km, 高さ m
const MICHI = [['平ら', 0], ['ゆるい坂', 1], ['平ら', 0], ['きつい坂', 2]];   // となりの場所までの道。0＝平ら 1＝ゆるい 2＝きつい
const CHARI = [   // 名前, 1時間の値段, 坂ごとの時速 km, 坂ごとの歯車（ペダル1回転で車輪が何回まわるか。0＝おりて押す）, 一言
  ['ふつう', 200, [14, 8, 4], [2, 2, 0], '歯車は1枚'],
  ['7段', 300, [15, 10, 6], [2.3, 1.5, .95], '坂で軽くなる'],
  ['電動', 450, [16, 14, 11], [2.2, 2, 1.7], '坂でも楽'],
];
const KASU = [2, 3, 4], SHIME = 17 * 60, sji = (m) => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'), syen = (n) => n.toLocaleString('ja-JP') + '円';
const sfun = (b, d) => MICHI.slice(0, d).map((s, i) => (SAKI[i + 1][1] - SAKI[i][1]) / CHARI[b][2][s[1]] * 60), swa = (A) => A.reduce((a, x) => a + x, 0), smin = (b, d) => Math.ceil(swa(sfun(b, d)) - 1e-6);   // かかる分
const skai = (b, k) => Math.round(CHARI[b][2][k] * 1000 / 60 / 2.07 / CHARI[b][3][k]);   // 1分に何回こぐか。車輪1周は2.07m

/* 建物。下のまん中が (0,0)、幅64・高さ56におさめる */
const TATE = [
  '<path class="w" d="M-28 0V-26H28V0Z"/><path class="g" d="M-32 -26L-25 -38H25L32 -26Z"/><path class="k" d="M-9 0V-19H9V0Z"/><circle class="s" cx="19" cy="-12" r="6"/><circle class="s" cx="-19" cy="-12" r="6"/>',
  '<path class="k" d="M-26 0V-22M26 0V-22M0 0V-22" /><path class="w" d="M-30 -22L-24 -36H24L30 -22Z"/><path class="g" d="M-18 -22L-15 -36H-6L-7 -22ZM6 -22L5 -36H14L18 -22Z"/><path class="w" d="M-28 0V-9H28V0Z"/><circle class="a" cx="-18" cy="-12" r="4"/><circle class="a" cx="-9" cy="-12" r="4"/><circle class="g" cx="9" cy="-12" r="4"/><circle class="g" cx="18" cy="-12" r="4"/>',
  '<path class="w" d="M-28 0C-34 -34 -10 -54 12 -46C30 -39 32 -16 28 0Z"/><path class="s" d="M-20 -3C-24 -28 -6 -42 9 -36C22 -30 22 -14 12 -11C3 -9 -3 -17 3 -22"/><path class="k" d="M10 0V-10H20V0Z"/>',
  '<path class="w" d="M-22 0V-20H22V0Z"/><path class="g" d="M-31 -18Q-12 -24 0 -38Q12 -24 31 -18Z"/><path class="k" d="M-7 0V-15H7V0Z"/><path class="a" d="M12 -15H20V-5H12Z"/>',
  '<path class="w" d="M-10 0L-6 -34H6L10 0Z"/><path class="g" d="M-8 -34Q0 -46 8 -34Z"/><path class="s" d="M0 -36L-22 -50M0 -36L14 -58M0 -36L22 -22M0 -36L-14 -14"/><path class="ha" d="M-22 -50l3 -6 12 8ZM14 -58l6 3 -8 12ZM22 -22l-3 6 -12 -8ZM-14 -14l-6 -3 8 -12Z"/><path class="k" d="M-4 0V-11H4V0Z"/>',
];

const sakaHTML = `
  <p class="obi" aria-hidden="true"><span><output class="b1"></output><output class="b2"></output>着</span></p>
  <form novalidate>
    <div class="sora" data-box>
      <header><p>貸し自転車</p><b>のぼり屋</b></header>
      <h3>どこまで、<span>のぼる？</span></h3>
    </div>
    <div class="mati">
      <svg class="tuti" aria-hidden="true"></svg>
      <div class="ans"><p><output class="to"></output></p><p class="ji"><output class="tk" aria-live="off"></output><span>着</span></p><p><output class="su"></output></p><p class="bai"><output></output></p></div>
      <fieldset class="iki"><legend>行き先</legend>${SAKI.map(([n], i) => i ? `<label class="pt p${i}"><input type="radio" name="ID-p" value="${i}"><b>${n.replace(/^(..)(.{2,})$/, '<span>$1</span><span>$2</span>')}</b></label>` : `<p class="pt p0"><b><span>駅前</span><span>の店</span></b></p>`).join('')}</fieldset>
      ${SAKI.map((_, i) => `<div class="ta t${i}" data-pic="${['店', '市', '本', '茶', '風車'][i]}"><svg viewBox="-34 -60 68 60" aria-hidden="true">${TATE[i]}</svg></div>`).join('')}
      <div class="no" data-pic="自転車"><svg viewBox="-40 -62 80 66" aria-hidden="true"></svg></div>
      ${MICHI.map((m, i) => `<p class="mi m${i}"><b>${m[0]}</b><output></output></p>`).join('')}
      <div class="hg" data-pic="歯車"><svg viewBox="-104 -104 208 208" aria-hidden="true"></svg></div>
      <p class="yo"><output class="y1"></output><output class="y2"></output></p>
    </div>
    <div class="jimen">
      <fieldset class="ch" data-box><legend>自転車</legend>${CHARI.map((c, i) => `<label><input type="radio" name="ID-b" value="${i}"><b>${c[0]}</b><small>${c[4]}</small><em>1時間${syen(c[1])}</em></label>`).join('')}</fieldset>
      <div class="to2" data-box>
        <p class="de"><label for="ID-t">借りる時刻</label><output class="tt"></output></p>
        <input type="range" id="ID-t" min="540" max="900" step="30">
        <p class="me" aria-hidden="true"><span>9:00</span><span>12:00</span><span>15:00</span></p>
        <fieldset class="ka"><legend>借りる時間</legend><div>${KASU.map((h) => `<label><input type="radio" name="ID-h" value="${h}"><span>${h}時間</span></label>`).join('')}</div></fieldset>
        <p class="ke"><output></output></p>
      </div>
      <div class="kai" data-box>
        <div class="mae"><p class="go2"><small>合計</small><output></output></p>
          <p class="err" id="ID-e" hidden></p>
          <button type="submit" class="go">この自転車を予約</button>
          <p class="ko">駅前の店は、9:00から17:00まで。<span>町も店も、架空です</span></p></div>
        <div class="ato" hidden tabindex="-1"><p class="ok"><small>予約番号</small><b>037</b></p><p class="uti"></p><button type="button" class="back">内容を変える</button></div>
      </div>
    </div>
  </form>`;

function saka(S){
  const { $, $$, w, nar, data } = S, D = (data.p = data.p || 4, data.b = data.b ?? 1, data.t = data.t || 600, data.h = data.h || 3, data);
  uids(S);
  /* 道の座標：道のりを横、高さを縦に写す */
  const X0 = nar ? 24 : 76, X1 = nar ? w - 42 : w - 118, Y0 = nar ? 262 : 440, YS = nar ? 1.95 : 3.6, HM = nar ? 356 : 566, x = (km) => X0 + (X1 - X0) * km / 2.8, y = (m) => Y0 - (m - 5) * YS, P = SAKI.map((s) => [x(s[1]), y(s[2])]), BS = nar ? .68 : 1.05;
  const MA = $('.mati'); MA.style.height = HM + 'px';
  const at = (km) => { let i = 0; while (i < 3 && km > SAKI[i + 1][1]) i++; const a = SAKI[i], b = SAKI[i + 1], k = clamp((km - a[1]) / (b[1] - a[1])); return { i, x:lerp(P[i][0], P[i + 1][0], k), y:lerp(P[i][1], P[i + 1][1], k), a:Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]) }; };
  const kata1 = (v) => (v <= 0 || v >= 2.8 ? 0 : at(v).a);   // その場所の道のかたむき。前と後ろの車輪の間でならす
  const put = (e, X, Y) => { e.style.left = X.toFixed(1) + 'px'; e.style.top = Y.toFixed(1) + 'px'; };
  P.forEach(([X, Y], i) => { const o = i === 4 ? (nar ? 17 : 44) : 0; put($('.t' + i), X + o, Y); put($('.p' + i), X + o - (nar && o ? 1 : 0), Y - (nar ? 42 : 66)); });   // 展望台だけ、着いた自転車とかさならないよう、少し先に建てる
  $$('.mi').forEach((e, i) => put(e, min(nar ? w - 25 : w, (P[i][0] + P[i + 1][0]) / 2 + (w < 260 ? [0, 0, 4, 26][i] : nar ? [0, 15, 0, 26][i] : [0, 14, 0, 18][i])), (P[i][1] + P[i + 1][1]) / 2 + (nar ? [9, w < 260 ? 33 : 18, 19, 30][i] : [14, 28, 54, 36][i])));
  const tu = $('.tuti'), line = (L) => L.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
  tu.setAttribute('viewBox', `0 0 ${w} ${HM}`); tu.setAttribute('width', w); tu.setAttribute('height', HM);
  { const r = rng(12), T = [[0, y(4)], ...P, [w, y(80)]], ki = []; for (let k = 0; k < (nar ? 16 : 34); k++){ const km = r() * 2.8, q = at(km), h = (nar ? 9 : 17) + r() * (nar ? 8 : 15); if (SAKI.every((s) => Math.abs(q.x - x(s[1])) > (nar ? 17 : 40)) && q.i !== 2) ki.push(k % 3 ? `<path d="M${q.x.toFixed(1)} ${q.y.toFixed(1)}v${(-h * .5).toFixed(1)}" class="mk"/><circle cx="${q.x.toFixed(1)}" cy="${(q.y - h * .8).toFixed(1)}" r="${(h * .42).toFixed(1)}" class="ki"/>` : `<path d="M${(q.x - h * .6).toFixed(1)} ${(q.y + h * .4).toFixed(1)}v${(-h * 1.1).toFixed(1)}l${(h * .6).toFixed(1)} ${(-h * .5).toFixed(1)}l${(h * .6).toFixed(1)} ${(h * .5).toFixed(1)}v${(h * 1.1).toFixed(1)}Z" class="ie"/>`); }
    const bx = (P[2][0] + P[3][0]) / 2, bw = (P[3][0] - P[2][0]) * .36, by = P[2][1], bh = min(bw * .72, nar ? 11 : 44);
    tu.innerHTML = `<g class="kz">${ki.join('')}</g><path class="ji0" d="${line([[0, HM], ...T, [w, HM]])}Z"/><path class="hasi" d="M${(bx - bw).toFixed(1)} ${(by + bh + 5).toFixed(1)}a${bw.toFixed(1)} ${bh.toFixed(1)} 0 0 1 ${(bw * 2).toFixed(1)} 0Z"/><path class="ro" d="${line(T)}"/><path class="ro2"/>`; }
  const ro2 = tu.querySelector('.ro2'), nori = $('.no'), nsv = nori.firstChild, gsv = $('.hg svg');

  /* 自転車と乗る人。a = ペダルの角度、wa = 車輪の角度。walk = おりて押す */
  const f = (n) => n.toFixed(1), knee = (h, p, l) => { const dx = p[0] - h[0], dy = p[1] - h[1], d = min(l * 2 - .1, Math.hypot(dx, dy)), a = Math.atan2(dy, dx) - Math.acos(d / 2 / l); return [h[0] + cos(a) * l, h[1] + sin(a) * l]; };
  function man(a, wa, walk){
    const wh = (cx) => `<g transform="translate(${cx} -11) rotate(${f(wa * 57.3)})"><circle r="10" class="ta1"/><path class="sp" d="M-10 0H10M0 -10V10M-7 -7L7 7M7 -7L-7 7"/></g>`, b = D.b, bb = [-2, -12], ped = (s) => [bb[0] + cos(a) * 5.5 * s, bb[1] + sin(a) * 5.5 * s];
    const bike = `${wh(-15)}${wh(16)}<path class="fr" d="M-15 -11L-7 -26L-2 -12ZM-7 -26L11 -28L-2 -12M16 -11L10 -32H15M-10 -28H-3"/>${b === 0 ? '<path class="kg" d="M15 -34H25L23 -24H17Z"/>' : ''}${b === 2 ? '<path class="dn" d="M-10 -25L-5 -13L-1 -14L-6 -26Z"/>' : ''}`;
    if (walk){ const s = Math.sin(a) * 7, hip = [-22, -24]; return `${bike}<path class="as" d="M${hip}L${f(-22 + s)} 0"/><path class="as" d="M${hip}L${f(-22 - s)} 0"/><path class="do1" d="M-22 -24L-18 -42"/><path class="ud" d="M-18 -39L-6 -33L11 -32"/><circle class="at" cx="-16" cy="-49" r="5.5"/><path class="bo" d="M-22 -50a6 6 0 0 1 12 -1h4Z"/>`; }
    const hip = [-7, -29], leg = (s) => { const p = ped(s), k = knee(hip, p, 10.8); return `<path class="as" d="M${hip}L${f(k[0])} ${f(k[1])}L${f(p[0])} ${f(p[1])}"/>`; };
    return `${leg(-1)}${bike}<path class="cr" d="M${ped(1).map(f)}L${ped(-1).map(f)}"/>${leg(1)}<path class="do1" d="M-7 -29L3 -44"/><path class="ud" d="M3 -42L8 -34L13 -32"/><circle class="at" cx="6" cy="-51" r="5.5"/><path class="bo" d="M0 -52a6 6 0 0 1 12 -1h4Z"/>`;
  }
  /* 歯車の窓。前の歯車は36枚で同じ。後ろは、36 ÷ 倍率 枚。大きいほど軽い */
  const CG = [36, 0], CK = [-50, 0], TR = 1.13, FR = 36 * TR, hag = (n, r, a) => { let d = ''; for (let k = 0; k < n * 4; k++){ const q = a + (k - .5) * PI * 2 / (n * 4), R = k % 4 === 0 || k % 4 === 3 ? r - 2.6 : r + 2.4; d += (k ? 'L' : 'M') + f(cos(q) * R) + ' ' + f(sin(q) * R); } return d + 'Z'; };
  function gears(cr, a, slip){
    const n = max(11, Math.round(cr / TR)), ab = a * FR / cr, d = CG[0] - CK[0], g = Math.asin((FR - cr) / d), up = (c, r, s) => [c[0] - sin(g) * r, c[1] - s * cos(g) * r], p1 = up(CK, cr, 1), p2 = up(CG, FR, 1), p3 = up(CG, FR, -1), p4 = up(CK, cr, -1), L = 50;
    const cx = [cos(a) * L, sin(a) * L];
    gsv.innerHTML = `<circle r="104" class="md"/><g transform="translate(${CK})"><path class="gb" d="${hag(n, cr, ab)}"/><circle r="5" class="hu"/>${[0, 1, 2, 3, 4].map((k) => `<circle cx="${f(cos(ab + k * 1.2566) * (cr * .58))}" cy="${f(sin(ab + k * 1.2566) * (cr * .58))}" r="${f(cr * .13)}" class="hu"/>`).join('')}</g><g transform="translate(${CG})"><path class="ga" d="${hag(36, FR, a)}"/>${[0, 1, 2, 3, 4].map((k) => `<circle cx="${f(cos(a + k * 1.2566 + .6) * 24)}" cy="${f(sin(a + k * 1.2566 + .6) * 24)}" r="8" class="hu"/>`).join('')}</g><path class="cn" stroke-dashoffset="${f(-(a * FR) % 9)}" d="M${p1.map(f)}L${p2.map(f)}A${FR} ${FR} 0 ${g > 0 ? 1 : 0} 1 ${p3.map(f)}L${p4.map(f)}A${f(cr)} ${f(cr)} 0 ${g > 0 ? 0 : 1} 1 ${p1.map(f)}Z"/><g transform="translate(${CG})"><path class="cr" d="M${f(-cx[0])} ${f(-cx[1])}L${cx.map(f)}"/><path class="pd" d="M${f(cx[0] - 12)} ${f(cx[1])}h24M${f(-cx[0] - 12)} ${f(-cx[1])}h24"/><circle r="6" class="cr0"/></g>`;
  }
  let ang = .6, wang = 0, km = SAKI[D.p][1], cog = 24 * TR, lastX = 0;
  const kn = () => { const q = at(max(.001, km - .0005)); return MICHI[q.i][1]; };
  const rat = (k) => CHARI[D.b][3][k], need = (k) => (rat(k) ? 36 / rat(k) : 18) * TR;
  const csp = S.spring({ x:cog, hz:2.6, z:.62 }, (v) => { cog = v; gears(cog, ang); });
  function draw(){
    const q = at(km), k = kn(), walk = !rat(k); put(nori, q.x, q.y); nori.style.transform = `translate(-50%, -100%) rotate(${f((kata1(km - .05) + kata1(km + .05)) * 28.65)}deg)`; nsv.innerHTML = man(ang, wang, walk); gears(cog, ang);
    const i = at(max(.001, km - .0005)).i; ro2.setAttribute('d', line([...P.slice(0, i + 1), [q.x, q.y]]));
    $$('.mi').forEach((e, j) => e.classList.toggle('on', j === i));
    $('.y1').textContent = walk ? 'おりて、押して歩く' : `1分に${skai(D.b, k)}回こぐ`; $('.y2').textContent = walk ? '軽い歯車がない' : `ペダル1回で、車輪${rat(k)}回`;
  }
  const clock = (m) => { $('.tk').textContent = $('.b2').textContent = sji(D.t + m); };
  /* 上の帯：何か選んだ後、着く時刻が上へかくれている間だけ */
  let miru = true; const obi = $('.obi'), show = () => obi.classList.toggle('on', !!D.used && !miru && !D.sent);
  S.seen('.tk', (v) => { miru = v || $('.tk').getBoundingClientRect().top > innerHeight / 2; show(); });
  $('.bai output').innerHTML = `<span>高さは約${Math.round(YS * 2800 / (X1 - X0))}倍に</span><span>強調</span>`;
  let run = 0;
  function play(){
    const my = ++run, T = sfun(D.b, D.p), all = swa(T), sec = max(1.4, all * .24), pos = (m) => { let s = 0; for (let i = 0; i < T.length; i++){ if (m <= s + T[i]) return lerp(SAKI[i][1], SAKI[i + 1][1], clamp((m - s) / T[i])); s += T[i]; } return SAKI[D.p][1]; };
    let was = 0, pk = -1; km = 0; const x0 = P[0][0]; lastX = x0;
    S.tween(sec, (q) => {
      if (my !== run) return; const m = q * all; km = q >= 1 ? SAKI[D.p][1] : [-.5, -.25, 0, .25, .5].reduce((a, e) => a + pos(clamp(m + e, 0, all)), 0) / 5;
      const k = kn(), dt = (q - was) * sec; was = q; if (k !== pk){ pk = k; csp.to(need(k)); }
      ang += dt * PI * 2 * (rat(k) ? skai(D.b, k) : 45) / 60; const X = at(km).x; wang += (X - lastX) / Math.cos(at(max(.001, km)).a) / (10 * BS); lastX = X;
      clock(q >= 1 ? smin(D.b, D.p) : Math.floor(m)); draw();
    }, (k) => k);
  }
  const er = $('.err'), over = () => D.t + D.h * 60 > SHIME, total = () => CHARI[D.b][1] * D.h;
  function paint(){
    $$('.pt input').forEach((e) => { e.checked = +e.value === D.p; }); $$('.ch input').forEach((e) => { e.checked = +e.value === D.b; }); $$('.ka input').forEach((e) => { e.checked = +e.value === D.h; });
    const r = $('[type=range]'); r.value = D.t; r.setAttribute('aria-valuetext', sji(D.t)); r.style.setProperty('--k', (D.t - 540) / 360);
    const mi = smin(D.b, D.p); $('.to').textContent = $('.b1').textContent = SAKI[D.p][0] + 'に'; $('.su').textContent = `駅前から${SAKI[D.p][1]}km・${mi}分`; clock(mi); $('.tt').textContent = sji(D.t);
    $$('.mi').forEach((e, i) => { e.classList.toggle('off', i >= D.p); const v = CHARI[D.b][2][MICHI[i][1]]; e.querySelector('output').textContent = rat(MICHI[i][1]) ? `時速${v}km` : '押して歩く'; });
    $('.ke output').innerHTML = over() ? `<b>返すのが${sji(D.t + D.h * 60)}。</b>店は17:00まで` : `<b>${sji(D.t + D.h * 60)}</b>までに、駅前へ返す`; $('.ke').classList.toggle('ov', over()); $('.go2 output').textContent = syen(total());
    if (!over()) er.hidden = true;
    $('.mae').hidden = !!D.sent; $('.ato').hidden = !D.sent; $$('input').forEach((e) => { e.disabled = !!D.sent; });
    $('.uti').innerHTML = `<span>${sji(D.t)}に、駅前の店へ。</span><span>${CHARI[D.b][0]}・${D.h}時間・${syen(total())}</span>`;
    draw(); show();
  }
  const tell = () => S.say(`${SAKI[D.p][0]}に${sji(D.t + smin(D.b, D.p))}着。${smin(D.b, D.p)}分`);
  S.on('.pt input', 'change', (e) => { D.used = true; D.p = +e.target.value; paint(); play(); tell(); });
  S.on('.ch input', 'change', (e) => { D.used = true; D.b = +e.target.value; paint(); play(); tell(); });
  S.on('[type=range]', 'input', (e) => { D.used = true; D.t = +e.target.value; run++; km = SAKI[D.p][1]; csp.to(need(kn())); paint(); });
  S.on('.ka input', 'change', (e) => { D.h = +e.target.value; paint(); S.say(`合計${syen(total())}。返すのは${sji(D.t + D.h * 60)}`); });
  const check = (go) => { const o = over(); if (o){ er.innerHTML = [`返すのが、17:00を過ぎます。`, `${sji(SHIME - D.h * 60)}までに借りるか、`, '借りる時間を短くしてください。'].map((t) => `<span>${t}</span>`).join(''); if (go) $('[type=range]').focus(); } er.hidden = !o; return !o; };
  S.on('form', 'submit', (e) => { e.preventDefault(); if (!S.has('done')){ VD.toast('予約した後の画面は、段階6で足します'); return; } if (!check(true)) return; D.sent = true; paint(); $('.ato').focus({ preventScroll:true }); $('.ato').scrollIntoView({ block:'center', behavior:MX.still() ? 'auto' : 'smooth' }); });
  S.on('.back', 'click', () => { D.sent = false; paint(); $('.go').focus({ preventScroll:true }); });
  S.onStep(() => { run++; km = SAKI[D.p][1]; csp.to(need(kn())); er.hidden = true; if (D.sent && !S.has('done')) D.sent = false; paint(); });
  S.play = (b) => { D.sent = false; D.p = 4; if (b !== undefined) D.b = b; paint(); play(); };
  S.check = () => { D.sent = false; D.t = 900; D.h = 4; paint(); check(false); };
  csp.set(need(kn())); cog = need(kn()); paint();
}

/* 段階ごとの中身の表 */
const ST0 = [
  ['空の左上', '「[[貸し自転車 のぼり屋]]」、見出し「[[どこまで、のぼる？]]」。その下に答え：「風の展望台に」「10:17 着」「駅前から2.8km・17分」、「高さは約10倍に強調」（倍率は計算）'],
  ['道と場所', SAKI.map((s, i) => `[[${s[0]}：${s[1]}km、高さ${s[2]}m${i ? '、手前の道は「' + MICHI[i - 1][0] + '」' : '（出発）'}]]`)],
  ['縮尺', '横は、左に76px、右に118px（スマホ24pxと42px）あけた残りが2.8km。縦は高さ1mが3.6px（スマホ1.95px）。展望台の先は、右はしまで平らな地面'],
  ['行き先', '駅前の店をのぞく4か所の真上に、ラジオボタンと名前。はじめは風の展望台'],
  ['自転車', CHARI.map((c, i) => `[[${c[0]}（${c[4]}）：1時間${c[1]}円。時速は平ら${c[2][0]}・ゆるい坂${c[2][1]}・きつい坂${c[2][2]}km${i ? '' : '（きつい坂は、おりて押す）'}]]`)],
  ['着く時刻', '借りる時刻＋（道のり÷時速）の合計。1分未満は切り上げ'],
  ['坂の字', '道のまん中のすぐ下、地面の中に2行で「きつい坂／時速6km」。ふつうの自転車のきつい坂は「押して歩く」'],
  ['下の地面', '左「自転車」、中「借りる時刻」（9:00〜15:00、30分きざみ。はじめは10:00。つまみの下に目盛り 9:00・12:00・15:00）と「借りる時間」（2・3・4時間。はじめは3）、「13:00までに、駅前へ返す」。右「合計」（1時間の値段×時間）、ボタン「この自転車を予約」、「駅前の店は、9:00から17:00まで。町も店も、架空です」'],
  ['丸い窓の左', 'いま走っている道の「1分に51回こぐ」「ペダル1回で、車輪0.95回」。押す時は「おりて、押して歩く」「軽い歯車がない」'],
  ['上の帯', '着く時刻が見えない間だけ、画面の上のはしに「風の展望台に 10:17 着」'],
  ['スマホ', '題、断面図、自転車、時刻、合計の縦1列。答えは、断面図の空に重ねる。時速は、いま走っている道だけ'],
];
const ST1 = [['着く時刻', '132px（スマホ62px）、太さ700'], ['合計', '52px。借りる時刻は44px'], ['見出し', '30px、太さ900（スマホ24px）'], ['自転車の名前', '22px、太さ900（スマホ18px）'], ['場所の名前', '15px（スマホ12px）、太さ900']];
const ST2 = [['空', '#d5ecf2。字と、上の帯の地は #0a3a40'], ['地面', '#0b6666。字と選ぶ印は白。時刻のつまみは、白い線の上の、縦長の白い四角'], ['通る道', '朱色 #e2452a、太さ6px。通らない道は #0a3a40 の3px'], ['まだ箱の絵', '建物は白、自転車は朱色、丸い窓は #e9f6f7']];
const ST3 = [
  ['建物', '[[店＝車輪が2つ見える／朝市＝しまの屋根の屋台／図書館＝巻き貝の形／茶店＝そった屋根／展望台＝4枚羽根の風車]]。壁は白、屋根は浅葱色 #00a3af、線は #0a3a40'],
  ['橋', '図書館と茶店の間の地面を、半円に切り抜く'],
  ['自転車', '赤い車体と、赤い帽子の人。前かごはふつう、電池は電動だけ。道のかたむきに合わせる。ふつうの自転車は、きつい坂では、おりて押す姿に'],
  ['丸い窓', '直径208px（スマホ104px）。右が前の歯車（36枚）で、朱色のクランクとペダル付き。左が後ろの歯車（36÷倍率）'],
];
const ST4 = [
  ['走る時間', '本当の1分を0.24秒に縮める。17分なら約3.9秒'],
  ['車輪', '進んだ長さ÷半径の分だけ回す'],
  ['ペダル', '1分にこぐ回数＝時速÷（車輪1周2.07m×倍率）。本当の速さで回す。人の足は、ひざを曲げてペダルを追う'],
  ['倍率（平ら・ゆるい・きつい）', CHARI.map((c) => `[[${c[0]}：${c[3].map((r) => r || 'おりて押す').join('・')}]]`)],
  ['歯車の替わり', '後ろの歯車の大きさが、ばねで変わる。1秒に2.6回、減衰比0.62'],
];
const ST5 = [
  ['返すのが17:00を過ぎる時', '時間のすぐ下に「返すのが19:00。店は17:00まで」。予約を押したら、ボタンの上に「返すのが、17:00を過ぎます。13:00までに借りるか、借りる時間を短くしてください。」'],
  ['知らせの形', '白い地に #a01b1b の字、「！」の丸い印'],
  ['予約した後の右下', '「予約番号 037」（64px）、「10:00に、駅前の店へ。」、「7段・3時間・900円」、ボタン「内容を変える」。ほかの欄は止める'],
];
const SNE = '[[坂の町]]を横から切った断面図を、画面いっぱいに描きます。道の線より上の空に答え、下の地面に選ぶ欄を置く画面です。';

IT.saka = XS.item({
  cls:'mx-x-shop-saka', name:'坂の町の貸し自転車：行き先と自転車を選び、着く時刻を見て借りる', en:'Hill Town Bike Rental',
  head:['貸し自転車の予約', '行き先と自転車を選び、借りる時刻を決める'],
  tags:['予約', '断面図', '青緑', '大きな数字'],
  desc:'坂の町で、自転車を借りる画面です。町を横から切った断面図が、そのまま画面の形になっています。行き先を選ぶと、自転車が駅前から走り出します。坂に来ると後ろの歯車が大きい物に替わり、空の時計が、着く時刻まで進みます。自転車を替えると、同じ坂でも、速さとこぐ回数が変わります。',
  kata:['[[進む道のり]]を横から見た1本の線にして、画面のはしからはしまで引く。[[大変さ]]は、線の高さで見せる。', '線の上のあいた所に[[答えの数字]]を特大で置き、線の下の面に[[選ぶ欄]]を置く。', '選ぶと、[[主役の物]]が線の上を走り、場所ごとに[[速さ]]が変わる。答えの数字も、いっしょに進む。', '主役の[[しくみ]]は、丸い窓で大きくして見せる。[[合計と申しこみ]]は、右下の1か所にまとめる。'],
  html:sakaHTML, build:saka,
  steps:[
    { id:'frame', now:'道の線1本で、画面を空と地面に分けた。', facts:ST0,
      ask:SNE + '線は、左下の[[駅前]]から右上の[[展望台]]へのぼります。横は道のり、縦は高さで、実際の数字から場所を計算してください。高さは、坂のきつさが分かるよう誇張し、その倍率も書きます。右の高い地面の中には、[[歯車]]を大きく見せる丸い窓を置きます。まず骨組みだけを、灰色の線と14pxの文字で作ってください。計算は、もう動かします。',
      mine:'坂の町＝進むほど大変さが変わる物（工事の日程、読書の章、貯金など）。線の高さ＝その大変さ。',
      uses:[['motion-math/ui', '範囲を変換する（map）', '道のりを横の位置に、高さを縦の位置に変えました。', '.tuti'],
        ['motion/tune', '誇張（少しだけ大げさに）', '高さだけを横より大きくして、坂のきつさを見せました。何倍かも、時刻の下に書いています。', '.bai'],
        ['ui-components/input', 'スライダー', '借りる時刻は、30分きざみのつまみで選びます。', '[type=range]']] },
    { id:'type', now:'着く時刻だけが、とび抜けて大きい。', facts:ST1,
      ask:'[[着く時刻]]が、遠くからでも最初に読める画面にします。ジャンプ率（いちばん大きい字と、ふつうの字の差）を大きくしてください。時刻と合計の数字は、角を切り落とした形の Chakra Petch。日本語は Zen Kaku Gothic New の太さ500・700・900です。空の左上は、[[着く時刻]]のために広くあけておきます。',
      mine:'着く時刻＝使う人が、いちばん知りたい1つの数字。',
      uses:[['color-typography/typo', 'ジャンプ率', '時刻は132px、本文は14px。9倍以上の差を付けました。', '.tk']] },
    { id:'color', now:'空はうすい水色、地面は青緑。朱色は、選んだ所と通る道だけ。', facts:ST2,
      ask:'線の上が空、下が地面だと、ひと目で分かる画面にします。空は[[うすい水色]]、地面は[[深い青緑]]で広くぬり、地面の色は、いちばん下の欄まで続けます。目立つ[[朱色]]は、選んだ行き先と、そこまで通る道と、[[自転車]]にだけ使ってください。',
      mine:'空と地面＝答えと選ぶ欄。朱色＝選んだ物が通る所。',
      uses:[['color-typography/wairo', '浅葱色', '建物の屋根と、後ろの歯車の色です。空と地面の間をつなぎます。', '.hg']] },
    { id:'art', now:'場所ごとの建物、自転車に乗る人、歯車の窓。', facts:ST3,
      ask:'名前を読まなくても、どの[[場所]]か分かる町にします。SVG の平らな面と、同じ太さの線で描いてください。[[建物]]は道の上に立ち、[[自転車と人]]は横から見た形で、建物より手前に重ねます。丸い窓には、ペダルの付いた前の歯車と後ろの歯車を、チェーンでつないで描きます。屋根と後ろの歯車は浅葱色でそろえます。道のわきの木と家は、空に近いうすい色にします。',
      mine:'建物＝道の途中の節目。丸い窓＝主役のしくみ。表の「建物」は、節目を見分ける形、に書きかえる。',
      uses:[['web-design/css', 'z-index（重なり順）', '木・地面・道は、SVG の中に書いた順で重なります。自転車だけは z-index で、建物の手前に出しました。', '.no']] },
    { id:'move', now:'坂に来ると歯車が替わり、こぐ回数と進む速さが変わる。', facts:ST4, at:'.hg', show:(S) => S.play(1),
      ask:'坂のきつさが、[[自転車]]の走り方で分かる画面にします。行き先か自転車を選ぶと、駅前から道の上を走ります。1つの坂の中では一定の速さ、坂が変わると速さも変わります。丸い窓では、チェーンでつながった2つの歯車がいっしょに回り、坂に来ると、後ろが大きい歯車に替わります。空の時計も、着く時刻まで進めてください。',
      mine:'自転車＝線の上を進む物。歯車＝大変な所で切り替える物。表の「倍率」は、場所ごとの切り替え、に書きかえる。',
      tries:[['もう一度動かす', (S) => S.play(1)], ['ふつうの自転車', (S) => S.play(0)], ['電動', (S) => S.play(2)]],
      uses:[['motion-design/data', 'ほんとうの1秒：歩く人・走る人・新幹線・音が、同時に走り出す', '本当の時速から時間を出し、どの自転車も同じ割合（1分を0.24秒）に縮めました。速さのちがいが、そのまま見えます。', '.no'],
        ['motion-math/spring', '減衰比', '後ろの歯車の大きさが、0.62のばねで替わります。少し行き過ぎてから、かちっと決まります。', '.hg']] },
    { id:'done', now:'閉店を過ぎる時の知らせと、予約した後の画面を足した。', facts:ST5, open:(S) => S.check(),
      ask:'[[店]]が閉まる前に返せる時刻だけを、予約できる画面にします。返す時刻が閉店を過ぎたら、時間を選んだその場で、すぐ下の文を替えて伝えます。そのまま予約を押したら、何時までに借りればよいかを計算して、直し方を文と印で出し、時刻のつまみへ移してください。予約できたら、[[右下]]の中だけを[[予約番号]]に替えます。',
      mine:'閉店＝こえてはいけない終わり。予約番号＝次の場所で見せる物。',
      changes:[['閉店を過ぎた時', '.ke', '選んだその場で伝える', (S) => S.check()], ['直し方', '.err', '借りられる時刻を計算する', (S) => S.check()]],
      tries:[['おそい時刻で予約', (S) => S.check(), '.err']],
      uses:[['ux-writing/errors', 'エラーメッセージを組み立てる', '何が起きたか、どうすればよいかを、時刻を入れて書きました。', '.err']] },
  ],
  fixes:[
    ['上に町の写真、下に自転車のカードが3枚並ぶ、よくあるページになった。', '写真とカードをやめて、[[町の断面図]]を画面いっぱいに描いてください。道の線を左下から右上へ1本引き、線より上を空、下を地面にします。答えの時刻は空の左上、選ぶ欄は地面の中に、直に置きます。'],
    ['自転車が、坂でも平らでも同じ速さで、すべるように動く。', '坂ごとに速さを変えてください。平ら・ゆるい坂・きつい坂の時速の表から、かかる時間を出します。車輪は「進んだ長さ÷半径」だけ回し、ペダルは「時速÷（車輪1周×歯車の倍率）」の速さで回します。'],
  ],
  recipe:[['道の線', '横＝道のり、縦＝高さ'], ['走る時間', '本当の1分を0.24秒に'], ['車輪', '進んだ長さ÷半径'], ['ペダル', '時速÷（2.07m×倍率）。7段は、どの坂でも1分に51〜54回'], ['歯車の替わり', 'ばね。1秒に2.6回・減衰比0.62'], ['色', '空 #d5ecf2、地面 #0b6666、朱色 #e2452a、浅葱色 #00a3af'], ['書体', 'Chakra Petch の700、Zen Kaku Gothic New の500・700・900']],
  verify:'町・店・道のり・速さ・値段は架空です。かかる時間とこぐ回数は、画面の中の数字から計算しています。実際の自転車の速さの目安ではありません。画面の幅1000・320・271pxで確かめました。',
  reduce:'自転車は走らず、すぐ行き先に着いた絵になります。時刻・歯車・こぐ回数は、同じように変わります。',
  prompt:`${SNE}[[坂の町の貸し自転車「のぼり屋」（架空）]]の予約の画面です。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：道の線は左下の[[駅前]]から右上の[[展望台]]へのぼる。横は道のり、縦は高さで計算する。空の左上に、着く時刻を特大で。右の高い地面の中に、[[歯車]]を見せる丸い窓。いちばん下に、自転車・時刻・合計の3列。
・動き：行き先か自転車を選ぶと、自転車が駅前から走る。坂ごとに速さが変わり、後ろの歯車が替わる。空の時計も、着く時刻まで進む。
・色：空はうすい水色、地面は青緑。朱色は、選んだ行き先と、通る道と、自転車だけ。
・終わり方：返す時刻が閉店を過ぎたら、その場で伝え、借りられる時刻を計算して直し方を出す。予約できたら、右下だけを予約番号に替える。
・入れない物：写真、角の丸いカードの列、紫のグラデーション。
【中身】
${XS.list(ST0)}
【文字】数字は Chakra Petch、日本語は Zen Kaku Gothic New
${XS.list(ST1)}
【色】
${XS.list(ST2)}
【絵】SVG で描く
${XS.list(ST3)}
【動き】
${XS.list(ST4)}
【状態】
${XS.list(ST5)}`,
  code:`<!-- このまま .html として保存すると動く。坂ごとに速さが変わり、車輪は進んだ長さの分だけ回る -->
<svg viewBox="0 0 600 300" width="600" style="max-width:100%;background:#d5ecf2">
  <path id="tuti" fill="#0b6666"/><path id="miti" fill="none" stroke="#e2452a" stroke-width="6"/>
  <g id="kuruma" stroke="#0a3a40" stroke-width="3" fill="#fff"><path d="M-16 -12L16 -12L6 -32H-8Z" fill="none" stroke="#e2452a"/>
    <g class="wa" transform="translate(-16 -12)"><g><circle r="11"/><path d="M-11 0H11M0 -11V11"/></g></g>
    <g class="wa" transform="translate(16 -12)"><g><circle r="11"/><path d="M-11 0H11M0 -11V11"/></g></g></g>
</svg>
<p><output id="ji"></output> <button id="hashiru">走る</button></p>
<script>
// 道のり km, 高さ m。その次の行は、となりの場所までの時速 km
const BASHO = [[0, 5], [.7, 9], [1.5, 37], [2.2, 37], [2.8, 79]], SOKU = [15, 10, 15, 6];
const x = (km) => 40 + km * 180, y = (m) => 260 - (m - 5) * 2.6;
const P = BASHO.map(([km, m]) => [x(km), y(m)]), sen = 'M' + P.map((p) => p.join(' ')).join('L');
miti.setAttribute('d', sen); tuti.setAttribute('d', sen + 'L600 ' + P[4][1] + 'V300H0V260Z');
const FUN = SOKU.map((v, i) => (BASHO[i + 1][0] - BASHO[i][0]) / v * 60), ZENBU = FUN.reduce((a, b) => a + b);
function oku(fun){   // 出てから fun 分たった時の場所
  let i = 0, nokori = fun, susunda = 0;
  const naga = (n) => Math.hypot(P[n + 1][0] - P[n][0], P[n + 1][1] - P[n][1]);
  while (i < 3 && nokori > FUN[i]){ nokori -= FUN[i]; susunda += naga(i); i++; }
  const k = Math.min(1, nokori / FUN[i]), a = P[i], b = P[i + 1]; susunda += naga(i) * k;
  const muki = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  kuruma.setAttribute('transform', 'translate(' + (a[0] + (b[0] - a[0]) * k) + ' ' + (a[1] + (b[1] - a[1]) * k) + ') rotate(' + muki + ')');
  document.querySelectorAll('.wa > g').forEach((w) => w.setAttribute('transform', 'rotate(' + susunda / 11 * 180 / Math.PI + ')'));   // 進んだ長さ ÷ 半径
  ji.value = Math.ceil(fun - 1e-6) + '分　時速' + SOKU[i] + 'km';
}
let ban = 0;
hashiru.onclick = () => {
  const watashi = ++ban, hajime = performance.now();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return oku(ZENBU);
  requestAnimationFrame(function koma(t){
    if (watashi !== ban) return;
    const fun = Math.min(ZENBU, Math.max(0, t - hajime) / 1000 / .24); oku(fun);   // 本当の1分を0.24秒に縮める
    if (fun < ZENBU) requestAnimationFrame(koma);
  });
};
oku(ZENBU);
</script>`,
});
/* ---- ここまで：宿・花屋・貸し自転車 ---- */

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'shop', label:'お店と場所', icon:'⌂',
  intro:'来た人が、用事を1つすませる画面です（すべて架空）。',
  sections:[{ title:'来る前に、決まる', items:pick('kasa', 'yado', 'hana', 'saka') }] }));
VD.annotate(TABS, { [IT.kasa.name]:{ verify:'店・値段・日数は架空です。計算と操作は、画面の幅1000・320・271pxで確かめました。実際の修理の値段や日数の目安ではありません。' } });
})();

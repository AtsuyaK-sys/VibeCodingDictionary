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
  function show(){ obi.classList.toggle('on', S.has('move') && D.last != null && !seeSum && !D.sent); }
  S.seen('.sum', (v) => { seeSum = v; show(); });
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
  ['傘の下', '白っぽい灰色 #f1f3f2。日のますと名前の欄は白'],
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
  ['下の帯', '黒い地に白い文字、高さ56px（スマホ72px）。白い枠の窓に部品1つの絵と番号、右に直し代とできあがり'],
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
  kata:['[[いちばん見せたい物]]を、画面いっぱいの[[屋根]]に見立てる。用事は全部、その内側に入れる。', '[[絵の一部]]を、そのままのばして、欄を分けるしきりにする。', '[[選ぶ物]]を選ぶと、絵の中のその部品だけが[[変わる]]。', '答えの[[値段と日]]は1枚の[[票]]にまとめ、はなれて見えない時は、下に小さく出す。'],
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
      ask:'[[雨の灰色]]の中で、[[傘の黄色]]が真っ先に目に入る画面にします。傘の幅の下は、乾いた所なので、いちばん下まで明るい地にします。その外は雨の灰色です。黄色の大きな面は[[傘とあずかり票]]だけ。広さは、灰色6・黄色3・黒と朱1（60:30:10）ほどにしてください。',
      mine:'灰色＝まわりの景色の色。黄色＝いちばん見せたい物の色。朱＝選んだ印。',
      uses:[['color-typography/theory', '60:30:10の法則', '測ると、灰色が61%、黄色とその濃い色が33%、黒と朱が5%でした。', '.fuda']] },
    { id:'art', now:'黄色い箱が、本物のつくりの傘に。雨は、傘の外だけに降る。', facts:E,
      ask:'[[傘]]が、本当に雨をよけている屋根に見えるようにします。四角を、SVG の丸く高いドーム形の傘に替えてください。軸の輪から出た受け骨が骨を支え、骨が布を張り、ふちの下から裏側が見えるつくりです。[[柄]]は、傘のまん中から下へのびてしきりになり、いちばん下が持ち手です。雨は傘の外だけに降らせます。番号の5か所を、ひと目で分かるようにこわします。票は傘からひもで下げた荷札です。',
      mine:'傘＝いちばん見せたい物。こわれた5か所＝お客さんが選ぶ物。柄＝欄を分ける、絵の一部。表の「こわれ方」は、選ぶ前の形を5つ書き出す（自転車なら「1 タイヤがつぶれている」）。',
      uses:[['motion-machines/everyday', '傘がぱんと開く骨組み', '軸の輪・受け骨・骨・布のつながりを、この項目の立体の見本から、横向きの平らな絵に写しました。', '.e']] },
    { id:'move', now:'押した所だけが、直る。骨は、はね戻って細かくふるえる。', facts:UGOKI, at:'.saki circle:first-child, .kasa .n1', show:(S) => S.fix(0),
      ask:'[[こわれた所]]を選ぶと、その部品だけが直る画面にします。部品ごとに、ばねの速さと減衰比（ゆれの止まりやすさ）を変えて、硬さのちがいを出してください。選ぶのをやめたら、同じ動きで戻します。[[傘]]全体と雨は動かしません。票の合計が見えていない間だけ、下に小さな帯を出し、直る部品と合計を見せてください。',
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

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'shop', label:'お店と場所', icon:'⌂',
  intro:'来た人が、用事を1つすませる画面です（すべて架空）。',
  sections:[{ title:'来る前に、決まる', items:pick('kasa') }] }));
VD.annotate(TABS, { [IT.kasa.name]:{ verify:'店・値段・日数は架空です。計算と操作は、画面の幅1000・320・271pxで確かめました。実際の修理の値段や日数の目安ではありません。' } });
})();

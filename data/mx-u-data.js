/* 画面の演出 表現集 — 数字を見せる
   数や時間を、画面1枚で伝える。長さ・面積・個数は、必ず元の数から計算して描く（目分量の絵を置かない）。
   data() … 画面の土台。下に絵（Canvas）、上に本物の文字とボタン（HTML）。画面の半分が見えてから始まり、end 秒で決めの1枚になる。
            図の要点は、読み上げ用の文（.mx-u-data-sr）にも書く。S.chk には、描いた長さと元の数を入れておき、点検で割合を確かめる */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, Spring } = MX, PI = Math.PI, { sin, cos, tan, acos, abs, sqrt, min, max, pow, floor, ceil, round, hypot, atan2, exp } = Math;
const P = 'mx-u-data', IT = {}, NOTE = {}, CK = '2026年12月23日'; let photoId = 0;
const MIN = '"Yu Mincho", YuMincho, "Hiragino Mincho ProN", "Noto Serif JP", "BIZ UDPMincho", serif', GO = '"Noto Sans JP", system-ui, sans-serif';
const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const pr = (t, a, d, e = ease.outCubic) => e(clamp((t - a) / d));                       // a 秒から d 秒かけて 0→1
const sum = (a) => a.reduce((x, y) => x + y, 0), com = (n) => String(round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
const sheet = (w, h, d, f) => { const c = document.createElement('canvas'); c.width = ceil(w * d); c.height = ceil(h * d); const g = c.getContext('2d'); g.scale(d, d); f(g, w, h); return c; };   // 先に描いておく絵
const put = (e, x, y, a = 1, more = '') => { e.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) ${more}`; e.style.opacity = a; };
const show = (e, a) => { e.style.opacity = a; e.style.visibility = a > .01 ? 'visible' : 'hidden'; };
const say = (e, s) => { if (e.textContent !== s) e.textContent = s; };
/* build(S) で S.draw = (T, dt) => {}（描く）と、いるなら S.tick = (dt, T) => {}（計算）を書く。T は始まってからの秒数 */
function data(el, name, end, html, build, o = {}){
  const rm = MX.still();
  return MX.view2(el, (S) => {
    const ui = document.createElement('div'); ui.className = P + '-ui'; ui.innerHTML = html; S.box.append(ui);
    Object.assign(S, { ui, T:0, end, rm, nar:S.w < 600, $:(q) => ui.querySelector(q), $$:(q) => [...ui.querySelectorAll(q)], redraw(){ for (const m of MX._live) if (m.box === S.box) m.adv(0); }, skip(){ if (S.T < end){ S.T = end; S.redraw(); } } });
    let go = rm; S.cv.setAttribute('aria-hidden', 'true');
    build(S);
    S.sim = (dt) => { if (!go){ const b = S.box.getBoundingClientRect(); if (min(b.bottom, innerHeight) - max(b.top, 0) < min(b.height, innerHeight) * .5) return; go = true; } S.T += dt; if (S.tick) S.tick(dt, S.T); };
    S.frame = (dt) => S.draw(S.T, dt);
    S.box.addEventListener('click', (e) => { const b = e.target.closest('.mx-play'); if (b && /止/.test(b.textContent) && S.T >= end){ S.T = 0; if (S.reset) S.reset(); } });   // 動きを減らす設定で「動かす」を押した時は、はじめから
  }, { cls:`${P} ${P}-${name}`, still:o.still ?? end });
}

/* ---------- 雨 ---------- 365本の雨が上から下がる。雨の多い12本をつなぐと、残りの106本をつないだ物と同じ長さになる */
IT.rain = { name:'雨の365本：雨の多い12日をつなぐと、残り全部と同じ長さになる', en:'Half a Year of Rain', h:540, wide:true, tags:['長さ', '1年', '半分', '架空の数字'],
  init:(el) => data(el, 'rain', 8, `
    <h3 aria-label="一年の雨の半分は、十二日で降った。"><span>一年の雨の半分は、</span><span>十二日で降った。</span></h3>
    <p class="${P}-sr">ある町の1年の雨は912ミリ。雨の日は118日。そのうち雨の多い12日だけで456ミリ、残りの106日を足しても、同じ456ミリです。架空の数字です。</p>
    <p class="cnt" aria-hidden="true"><b>0</b><small>ミリ</small></p>
    <div class="mo" aria-hidden="true"></div>
    <p class="a" aria-hidden="true"><b>雨の多い12日</b>　456ミリ</p><p class="b" aria-hidden="true"><b>残りの106日</b>　456ミリ</p>
    <p class="ft"><span class="nb">架空の町の、1年の雨。</span><span class="nb">線1本が1日で、長さが降った量。</span><span class="nb">雨の日118日、</span><span class="nb">降らない日247日。</span></p>`, (S) => {
    const { g, w, h, nar, $, $$ } = S, C = { rain:'#cfdcda', big:'#ffd21f', bg:'#38434a' };
    /* 1年分の雨（ミリ）。多い12日の合計456と、ほかの106日の合計456を、乱数の種を決めて作る */
    const BIG = [[162, 34], [176, 58], [181, 22], [188, 121], [194, 39], [203, 18], [239, 27], [252, 46], [259, 30], [272, 25], [284, 20], [98, 16]], D = new Array(365).fill(0); BIG.forEach(([d, v]) => D[d] = v);
    { const r = rng(12), wet = [5, 6, 8, 9, 9, 15, 13, 9, 12, 9, 6, 5], len = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], small = []; let st = 0; wet.forEach((n, m) => { for (let k = 0; k < n;){ const d = st + floor(r() * len[m]); if (!D[d]){ D[d] = min(14, 1 + floor(-3.4 * Math.log(1 - r() * .985))); small.push(d); k++; } } st += len[m]; }); for (let i = 0, s = sum(small.map(d => D[d])); s !== 456; i++){ const d = small[(i * 37) % small.length]; if (s < 456 && D[d] < 14){ D[d]++; s++; } else if (s > 456 && D[d] > 1){ D[d]--; s--; } } }
    const mx = nar ? 14 : round(w * .045), W = w - mx * 2, k = W / 456, rows = nar ? 4 : 1, per = [[0, 90], [90, 181], [181, 273], [273, 365]], top = nar ? 30 : 40, RH = 121 * k + (nar ? 12 : 0);   // k：1ミリの長さ（画素）。上の線も、下の帯も、同じ
    const pos = (d) => { if (!nar) return [mx + (d + .5) * W / 365, top]; const r = per.findIndex(p => d < p[1]); return [mx + (d - per[r][0] + .5) * W / 92, top + r * (RH + 18)]; };
    const th = nar ? 14 : 22, yA = nar ? h - 150 : h - 132, yB = yA + th + 6, mk = (list) => { let x = mx; return list.map(d => { const L = D[d] * k, q = { d, x0:pos(d)[0], y0:pos(d)[1], L, x }; x += L; return q; }); };
    const big = mk(BIG.map(b => b[0]).sort((a, b) => a - b)), rest = mk(D.map((v, d) => d).filter(d => D[d] && !BIG.some(b => b[0] === d)));
    S.chk = { '1ミリの画素':k, 多い12日の帯:sum(big.map(q => q.L)), 残りの帯:sum(rest.map(q => q.L)), 日数:[big.length, rest.length, 365 - big.length - rest.length], 合計:[sum(big.map(q => D[q.d])), sum(rest.map(q => D[q.d]))], いちばん長い線:121 * k };
    const mo = $('.mo'); [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334].forEach((d, i) => { const e = document.createElement('span'), p = pos(d); e.textContent = i + 1 + '月'; e.style.left = p[0] + 'px'; e.style.top = p[1] - (nar ? 19 : 23) + 'px'; mo.append(e); });
    const at = (d) => -.45 + d / 365 * 3.7, cnt = $('.cnt'), num = $('.cnt b'), h3 = $$('h3 span'), a = $('.a'), b = $('.b'), t1 = (i) => 4 + i * .1, t2 = (i) => 5.75 + i * .0095; a.style.top = yA - (nar ? 25 : 28) + 'px'; b.style.top = yB + th + 3 + 'px';
    /* 字の色だけをだんだん濃くする。地の色の敷き物は、線が飛び始める前から100%なので、飛ぶ線が字の場所で透けない */
    const ink = (e, rgb, v, on) => { show(e, on ? 1 : 0); const c = `rgba(${rgb},${v.toFixed(2)})`; if (e._c !== c) e.style.color = e._c = c; }, PALE = '245,244,234', GOLD = '255,210,31';
    const cum = []; let acc = 0; D.forEach((v, i) => cum[i] = acc += v);
    /* 上から下がった線が、横にたおれながら帯の自分の場所へ入る */
    const fly = (q, u, y, lw) => { const e = ease.inOutCubic(u), an = lerp(PI / 2, 0, ease.inOutCubic(clamp(u * 1.25 - .1))), x = lerp(q.x0, q.x, e), yy = lerp(q.y0, y + th / 2, e) + sin(u * PI) * -14; g.lineWidth = lerp(lw, th, ease.inQuad(u)); g.beginPath(); g.moveTo(x, yy); g.lineTo(x + cos(an) * q.L, yy + sin(an) * q.L); g.stroke(); };
    S.draw = (t) => {
      const lw = nar ? 1.8 : 2.2, up = 1 - .2 * sm(5.6, 6.6, t); g.lineCap = 'butt';
      for (let r = 0; r < rows; r++){ g.fillStyle = 'rgba(207,220,218,.35)'; g.fillRect(mx, top + r * (RH + 18) - 1, W * (nar ? (per[r][1] - per[r][0]) / 92 : 1), 1); }
      for (let i = 0; i < rest.length; i++){ const q = rest[i], u = pr(t, at(q.d), .3, ease.inQuad); if (!u) continue; g.globalAlpha = up; g.strokeStyle = C.rain; g.lineWidth = lw; g.beginPath(); g.moveTo(q.x0, q.y0); g.lineTo(q.x0, q.y0 + q.L * u); g.stroke(); }
      g.globalAlpha = 1;
      for (let i = 0; i < 12; i++){ const q = big[i], u = pr(t, at(q.d), .45, ease.inQuad); if (!u) continue; const y = sm(3.5, 3.85, t), gone = pr(t, t1(i), .2); g.strokeStyle = y > 0 ? C.big : C.rain; g.lineWidth = lerp(lerp(lw, nar ? 3 : 4, y), 1.5, gone); g.beginPath(); g.moveTo(q.x0, q.y0); g.lineTo(q.x0, q.y0 + q.L * u); g.stroke(); }
      if (t > 3.9){ g.fillStyle = 'rgba(0,0,0,.22)'; g.globalAlpha = sm(3.9, 4.3, t); g.fillRect(mx, yA, W, th); g.fillRect(mx, yB, W, th); g.globalAlpha = 1; }
      g.strokeStyle = C.big; for (let i = 0; i < 12; i++){ const u = clamp((t - t1(i)) / .75); if (u > 0) fly(big[i], u, yA, 4); }
      g.strokeStyle = C.rain; for (let i = 0; i < rest.length; i++){ const u = clamp((t - t2(i)) / .7); if (u > 0) fly(rest[i], u, yB, 1.5); }
      g.fillStyle = C.bg; for (let i = 1; i < 12; i++) if (t > t1(i) + .7) g.fillRect(big[i].x - .5, yA, 1, th); g.globalAlpha = .55; for (let i = 1; i < rest.length; i++) if (t > t2(i) + .7) g.fillRect(rest[i].x - .4, yB, .8, th); g.globalAlpha = 1;
      const e = pr(t, 7.45, .35); if (e){ g.fillStyle = '#fff'; g.fillRect(w - mx - 1, lerp((yA + yB + th) / 2, yA - 9, e), 2, (yB + th - yA + 18) * e); }   // 2本の右はしが、同じ所で止まる
      const day = clamp((t + .3) / 3.7) * 365; say(num, com(cum[min(364, floor(day))] || 0)); show(cnt, 1 - sm(3.75, 4.1, t));
      const on = t >= 4; h3.forEach((n, i) => ink(n, i ? GOLD : PALE, pr(t, i ? 5 : 4.15, .5), on)); ink(a, GOLD, sm(4.9, 5.2, t), on); ink(b, PALE, sm(7, 7.3, t), on);
    };
  }) };

Object.assign(IT.rain, {
  desc:'画面の上のはしから、1日1本、365本の雨が下がります。線の長さが、その日に降った量です。1月から12月まで降り終わると、雨の多い12日だけが黄色に変わって外れ、横にたおれて1本の帯につながります。続いて残りの106日もつながり、2本の帯の右はしが、ぴたりとそろいます。「平均すると毎日2.5ミリ」では見えない、数日に集まる雨のくせを、足し算の結果を見せて伝えます。防災・天気・家計・アクセス数など、「少しの日が、全体の半分を決めている」話に向きます。',
  recipe:[['そろえる決まり', '上の線も下の帯も、1ミリ＝幅950pxの画面で約1.9px。帯の全長が456ミリ'], ['数（架空）', '1年912ミリ、雨の日118日。雨の多い12日で456ミリ、残り106日で456ミリ。いちばん多い日は121ミリ'], ['降る時間', '365日分を約3.7秒。1本は0.3秒、多い12日は0.45秒で、だんだん速くのびる'], ['つなぐ順', '4.0秒から黄色を0.1秒おきに0.75秒ずつ。5.75秒から残りを約0.01秒おきに0.7秒ずつ'], ['字と線の重なり', '題と帯の見出しは、地の色を敷いて線より手前に置く。敷き物は4.0秒から透かさず、字の色だけをだんだん濃くするので、飛ぶ線はいつも字のうしろを通る'], ['しめくくり', '7.45秒に、2本の帯の右はしへ白い線が1本立つ'], ['文字の比', '降っている間の合計は150px、題は55px、説明は12〜15px（明朝）'], ['色', '濡れた道 #38434a、雨 #cfdcda、傘の黄 #ffd21f、文字 #f5f4ea']],
  reduce:'2本の帯がそろい、題が出た1枚で止めます。上の雨の線も全部見えます。',
  prompt:`1年分の雨の記録を見せる、画面1枚の演出を作ってください。いちばん伝えたい事は「1年の雨の半分は、たった12日で降った」です。

・使う数：365日分の雨の量（架空の町。合計912mm、雨の日118日）。多い順に12日の合計が456mm、残りの106日の合計も456mm。画面のすみに「架空の町」と書く。
・画面：濡れた道の灰色 #38434a を全面に。上のはしに月の名前を並べ、その下へ、1日1本の細い線（幅約2px）を下げる。線の長さ＝その日の雨の量。
・縮尺は1つだけ：下の帯の長さ（画面の幅の91%）を456mmとし、同じ「1mmの長さ」で上の線も描く。途中で変えない。
・文字は明朝。降っている間は、画面の左に合計を150pxで大きく数え上げる。
・動きの順番：
 1) 1月から12月へ、約3.7秒で降る。線は下へ、だんだん速くのびる。
 2) 3.5秒で、多い12日だけを傘の黄色 #ffd21f に変えて太くする。
 3) 4秒から、12本が0.1秒おきに外れて落ち、横にたおれて、下の1本目の帯に左からつながる。元の場所には細い線を残す。
 4) 5.75秒から、残りの106本も同じように、すぐ下の2本目の帯につながる。
 5) 右はしがそろった所に、白い縦線を1本立てる。
・題は「一年の雨の半分は、十二日で降った。」。4秒で前半、5秒で後半（黄色）を出す。飛んでいく線が字の上を通らないよう、題と帯の見出しには地の色を敷いて手前に置く（全体を透かして出すと線が見えてしまうので、敷き物ははじめから100%にして、字の色だけをだんだん濃くする）。帯には「雨の多い12日 456ミリ」「残りの106日 456ミリ」と言葉も付ける。
・スマホ：線は3か月ずつ4段に分け、題は2行、帯は下に置く。「線1本が1日で、長さが降った量。」の説明も省かない。
・動きを減らす設定では、最後の1枚を最初から出す。
・入れない物：目もりの格子、円グラフ、水玉や波のかざり、青いグラデーション。`,
  code:`const k = barWidth / 456;               // 1ミリの長さ。上の線も下の帯も、これ1つで描く
let x = left;
for (const day of heavy12){             // 帯の中の場所は、前の日までの合計で決まる
  day.barX = x;  x += day.mm * k;
}
// u：0→1。縦の線が、横にたおれながら帯へ入る。長さ（mm × k）は変えない
const a = lerp(Math.PI / 2, 0, easeInOut(u));
line(px, py, px + Math.cos(a) * day.mm * k, py + Math.sin(a) * day.mm * k);` });
NOTE.rain = { verify:'町・雨の量・日付は、この見本のために作った架空の数字です。12日の合計と残りの106日の合計が、どちらも456ミリになることは、本番のコードの値で足し算して確かめました。' };

/* ---------- 1秒 ---------- 4つの帯が、本当の1秒で、本当の距離の割合だけのびる */
IT.sec = { name:'ほんとうの1秒：歩く人・走る人・新幹線・音が、同時に走り出す', en:'One Real Second', h:540, wide:true, tags:['長さ', '速さ', '実際の時間', '本当の数字'],
  init:(el) => data(el, 'sec', 3.4, `
    <h3><b>1</b>秒<span class="${P}-sr">で進む距離くらべ</span></h3>
    <p class="tt" aria-hidden="true">1秒で進む距離</p>
    <p class="${P}-sr">同じ縮尺でくらべると、1秒で、歩く人は1.3メートル、100メートル走の世界記録は平均で10.4メートル、新幹線は89メートル、音は340メートル進みます。</p>
    <ul>${[['歩く人<small>1分80m</small>', '1.3'], ['走る人<small><i>100m</i><i>世界記録</i><i>の平均</i></small>', '10.4'], ['新幹線<small><i>時速</i><i>320キロ</i></small>', '89'], ['音<small>気温15℃</small>', '340']].map(([n, v]) => `<li><b>${v}<em>m</em></b><span>${n}</span></li>`).join('')}</ul>
    <p class="lt">光は、もう画面の外。<span class="nb">音の帯を約88万本</span><span class="nb">つないだ先にいます。</span></p>
    <div class="bt"><button type="button">もう1秒</button><button type="button">10倍ゆっくり</button><output aria-hidden="true">0.00秒</output></div>`, (S) => {
    const { g, w, h, nar, $, $$ } = S, C = { bg:'#ff6d1f', ink:'#17120f', w:'#fffaf0' };
    /* 1秒で進むメートル。歩く：1分80m、走る：100m÷9.58秒、新幹線：時速320km、音：気温15℃の空気の中 */
    const M = [80 / 60, 100 / 9.58, 320 / 3.6, 340], x0 = nar ? 0 : 84, k = (nar ? h * .675 : w - x0 - 16) / 340, gap = nar ? 9 : 14, LH = nar ? (w - 26 - gap * 3) / 4 : 88, base = nar ? h - 186 : 0, back = nar ? 36 : x0, px = nar ? (w - LH * 4 - gap * 3) / 2 : 0, py = 34;
    const li = $$('li'), lt = $('.lt'), out = $('output'), one = $('h3'), btn = $$('button');
    li.forEach((e, i) => { if (nar){ e.style.left = px + i * (LH + gap) - 4 + 'px'; e.style.width = LH + 8 + 'px'; e.style.top = base + 41 + 'px'; } else { e.style.top = py + i * (LH + gap) + 'px'; e.style.height = LH + 'px'; e.style.left = x0 + 10 + 'px'; } }); const num = li.map(e => e.querySelector('b').firstChild);
    S.chk = { '1mの画素':k, 長さ:M.map(m => m * k), 比:M.map(m => m / M[0]), 光は音の:299792458 / M[3] };
    let t0 = .7, rate = 1; const start = (r) => { if (S.rm) return; t0 = S.T + .35; rate = r; S.redraw(); }; btn[0].onclick = () => start(1); btn[1].onclick = () => start(.1); S.reset = () => { t0 = .7; rate = 1; }; if (S.rm) btn.forEach(b => b.style.display = 'none');
    /* くつの底（上から見た足あと）。つま先が x。歩く人は幅が広くて横のみぞ、走る人は細くてスパイクの点 */
    const sole = (x, y, l, b, spike) => { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x, y - b * .62, x - l * .34, y - b * .62, x - l * .5, y - b * .36); g.bezierCurveTo(x - l * .62, y - b * .22, x - l * .74, y - b * .46, x - l * .88, y - b * .42); g.bezierCurveTo(x - l * 1.04, y - b * .36, x - l * 1.04, y + b * .36, x - l * .88, y + b * .42); g.bezierCurveTo(x - l * .74, y + b * .46, x - l * .62, y + b * .3, x - l * .5, y + b * .4); g.bezierCurveTo(x - l * .34, y + b * .6, x, y + b * .56, x, y); g.strokeStyle = C.bg; g.lineWidth = nar ? 2.4 : 4; g.stroke(); g.fillStyle = C.ink; g.fill(); g.fillStyle = C.bg; g.strokeStyle = C.bg;
      if (spike) for (const [a, c] of [[.12, 0], [.24, -.26], [.24, .26], [.4, -.2], [.4, .2]]){ g.beginPath(); g.arc(x - l * a, y + b * c, nar ? 1.1 : 1.9, 0, TAU); g.fill(); } else for (const a of [.14, .25, .36, .78, .88]) g.fillRect(x - l * a, y - b * .27, nar ? 1.1 : 2, b * .54); };
    /* 長さ L の帯。走り出しの線から出て、先のはしが、進んだ距離。人のくつと新幹線の車体は、線の後ろへも続く */
    const lane = (i, L) => {
      g.save(); if (nar){ g.translate(px + i * (LH + gap), base); g.rotate(-PI / 2); } else g.translate(x0, py + i * (LH + gap)); g.beginPath(); g.rect(-back, 0, L + back, LH); g.clip();
      if (i === 2){   // 新幹線：鼻の先が、進んだ所。車両の継ぎ目は25mごと
        const n = 19 * k, car = 25 * k; g.fillStyle = C.ink; g.beginPath(); g.moveTo(-back, LH * .06); g.lineTo(L - n * 1.7, LH * .06); g.bezierCurveTo(L - n * .9, LH * .1, L - n * .5, LH * .52, L, LH * .8); g.quadraticCurveTo(L + 1, LH * .94, L - n * .3, LH * .94); g.lineTo(-back, LH * .94); g.fill(); g.fillStyle = C.bg; g.fillRect(-back, LH * .72, L - n * .62 + back, 2);
        for (let c = 0; c < 7; c++){ const x1 = L - n * 1.75 - c * car; g.fillStyle = C.w; for (let q = 0; q < 7; q++) g.fillRect(x1 - (q + .8) * car / 8.4, LH * .3, car / 14, LH * .17); g.fillStyle = C.bg; g.fillRect(x1 - car * .985, 0, 1.5, LH * .94); } }
      else { g.fillStyle = i === 3 ? C.w : C.ink; g.fillRect(0, 0, L, LH); if (i === 3){ g.fillStyle = C.bg; for (let x = L - 7, n = 0; x > 0 && x > L - (nar ? 100 : 190); x -= 8 + n * .9, n++) g.fillRect(x, 0, max(.4, 5 - n * .32), LH); } else { const l = nar ? 25 : 48, b = nar ? LH * (i ? .27 : .33) : i ? 21 : 26, st = i ? (nar ? 10 : 35) : (nar ? 8 : 24); sole(L - st, LH * .75, l, b, i); sole(L, LH * .27, l, b, i); } }   // 音の先には、空気のしま
      g.restore(); };
    S.draw = (t) => {
      const u = S.rm && t >= S.end ? 1 : clamp((t - t0) * rate), te = t0 + 1 / rate;
      g.fillStyle = C.bg; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) lane(i, M[i] * k * u);
      const ln = (c, a, b) => { g.fillStyle = c; nar ? g.fillRect(a, base, b - a, 2) : g.fillRect(x0 - 2, a, 2, b - a); }, y2 = (i) => (nar ? px : py) + i * (LH + gap); ln(C.ink, (nar ? px : py) - 8, y2(4) - gap + 8); ln(C.w, y2(2) + LH * .06, y2(2) + LH * .94);   // 4本に通した、走り出しの線
      say(out, u.toFixed(2) + '秒'); one.style.setProperty('--u', (100 - u * 100).toFixed(1) + '%');
      li.forEach((e, i) => { const s = (M[i] * u).toFixed(i < 2 ? 1 : 0); if (num[i].data !== s) num[i].data = s; if (!nar) e.style.transform = `translateX(${i === 3 ? 0 : M[i] * k * u}px)`; }); show(lt, u >= 1 ? pr(t, te + 1, .3) : 0);
    };
  }) };

Object.assign(IT.sec, {
  desc:'橙の画面で、4本の帯が、同じ走り出しの線から同時に出て、1秒たった所で止まります。動く時間は、本当の1秒です。歩く人と走る人は、上から見たくつの底で見せ、前のつま先が進んだ所です。止まると、歩く人の帯は細い線のまま、走る人は指1本ほど、新幹線は音の4分の1あたり、音だけが右のはしの近くまで届いています。その間に、大きな「1秒」の字も下から黒く満ちていきます。「秒速何メートル」と言われてもぴんと来ない速さを、時間も長さもごまかさずに体で比べてもらう見せ方です。乗り物・通信・スポーツ・理科の展示など、速さや待ち時間のちがいを伝えたい画面に向きます。',
  recipe:[['縮尺', '走り出しの線は左から84px。そこから右へ、1m＝2.5px（幅950pxのとき）。4本とも同じ'], ['帯の長さ', '歩く人 1.33m＝3.3px／走る人 10.4m＝26px／新幹線 88.9m＝222px／音 340m＝850px。どの幅でも、条件（1分80m・100m世界記録の平均・時速320キロ・気温15℃）を名前に添える'], ['時間', '0.7秒待ってから、ちょうど1.0秒。速さは変えない（等速）。「10倍ゆっくり」は10秒'], ['文字の比', '「1秒」は256px、数字は38px、「1秒で進む距離」は30px、名前は15px（すべてゴシックの太字）'], ['くつの底', '前のつま先が、進んだ所。歩く人は幅が広くて横のみぞ、走る人は細くてスパイクの点。くつの大きさは、見て分かる大きさにしてあり、縮尺とは関係ない'], ['新幹線の絵', '鼻の先が、進んだ所。車両の継ぎ目は25mごとで、これも同じ縮尺'], ['スマホ', '帯を縦の柱に変え、340m＝画面の高さの67.5%。くつと車体は、線の下へ36pxだけ見せる。書く文と数は、広い画面と同じ'], ['色', '橙 #ff6d1f、黒 #17120f、白 #fffaf0。黒が人と乗り物、白が音']],
  reduce:'1秒たって、4本の帯が止まった1枚で見せます。',
  prompt:`「1秒で、どこまで進む？」を見せる、画面1枚の演出を作ってください。いちばん大事な決まりは、本当に1秒で動くことと、4つを同じ縮尺で描くことです。

・くらべる物と、1秒で進む距離：歩く人 1.33m（1分80m）、走る人 10.4m（100mを9.58秒）、新幹線 88.9m（時速320km）、音 340m（気温15℃）。
・画面：橙 #ff6d1f を全面に。左から84pxの所に、縦の「走り出しの線」を1本引く。その線から右へ、高さ88pxの帯を4本、上から短い順に置く。いちばん下の音の帯が、右のはしの近くまで届く。ほかの3本の長さは、必ず「音の帯の長さ × 距離 ÷ 340」で計算する。短すぎて見えにくくても、のばさない。
・上の3本が短いので、右上に大きな空きができる。そこへ極太のゴシックで「1秒」を、画面の高さの半分近い大きさで置き（音の帯にふれないように、すき間をあける）、その左に「1秒で進む距離」と書く。
・数字のそばに、名前と条件を必ず書く：歩く人 1分80m／走る人 100m世界記録の平均／新幹線 時速320キロ／音 気温15℃。スマホでも省かない。
・帯の絵：歩く人と走る人は、黒 #17120f の帯に、上から見たくつの底を左右2つずつ重ねる（前のつま先が、進んだ所。もう片方は線の後ろ）。歩く人は幅が広くて横のみぞ、走る人は細くてスパイクの点。新幹線は、鼻のとがった横向きの黒い車体（先のはしが進んだ所。後ろの車両は、線の左へも続く）。音は白 #fffaf0 で、先の方に空気のしまを入れる。
・動きの順番：0.7秒は止まって待つ → 4本が同時に、同じ速さのまま、ちょうど1.0秒でのびて、ぴたりと止まる（はじめをゆっくりにしたり、行き過ぎてもどしたりしない）。その間に「1秒」の字が、下から黒く満ちる。距離の数字も、同じ割合で増える。
・止まってから1秒後に「光は、もう画面の外。音の帯を約88万本つないだ先にいます。」と小さく出す。本数は 299,792,458m ÷ 340m で計算する（画面の幅で変わらない言い方にする）。
・ボタンの横に、たった時間を「1.00秒」と単位を付けて出す。ボタンは「もう1秒」と「10倍ゆっくり」。
・スマホ：帯を下から上へのびる柱に変え、名前・条件・数字は柱の下、「1秒」と「1秒で進む距離」は左上に置く。
・動きを減らす設定では、止まった後の1枚を出す。
・入れない物：スピード感を出すための残像や効果線、途中で省いた軸、点滅。`,
  code:`const meters = [80 / 60, 100 / 9.58, 320 / 3.6, 340];   // 1秒で進む距離
const startX = 84, scale = (width - startX - 16) / 340; // 走り出しの線と、1mの長さ。4本とも同じ
function draw(seconds){                                // seconds：走り出してからの本当の時間
  const u = Math.min(1, seconds);                      // 等速。なめらかにする式は通さない
  meters.forEach((m, i) => bar(i, m * scale * u));     // 短くても、のばさない
  title.style.setProperty('--u', (100 - u * 100) + '%');
}` });
NOTE.sec = { source:[['東北新幹線の最高速度 320km/h（JR東日本）', 'https://event.jreast.co.jp/pages/tohoku_shinkansen_703'], ['100m 9.58秒の記録（World Athletics）', 'https://worldathletics.org/news/news/bolt-again-958-world-record-in-berlin-updat'], ['徒歩1分＝80mの決まり（用語集・三井住友トラスト不動産）', 'https://smtrc.jp/useful/glossary/detail/n/2217']], checked:CK, verify:'走る人は100mの平均の速さ、音は気温15℃の空気での約340m/s（331.5＋0.6×気温）で計算しています。光は定義の値、毎秒299,792,458mで、340mの約88万倍です。' };

/* ---------- 食パン ---------- 360円の食パンを1本のパンに見立て、1円を同じ厚みにして、行き先ごとに切る */
IT.bread = { name:'360円の食パンを、お金の行き先で切り分ける', en:'Slicing the Price', h:540, wide:true, tags:['厚み', '内訳', 'お金', '架空の数字'],
  init:(el) => data(el, 'bread', 5.6, `
    <h3><span>360円の食パン。</span><span>店に残るのは、</span></h3>
    <p class="big"><b>43</b>円</p>
    <p class="${P}-sr">内訳は、材料104円、つくる人126円、家賃47円、光熱費31円、袋9円、店に残るお金43円。合わせて360円。架空の数字です。</p>
    <ul aria-hidden="true">${[['材料', 104], ['つくる人', 126], ['家賃', 47], ['光熱費', 31], ['袋', 9], ['店に残る', 43]].map(([n, v]) => `<li><b>${v}<em>円</em></b><span>${n}</span></li>`).join('')}</ul>
    <p class="ft">厚さは、金額と同じ割合。<span class="nb">パン屋も内訳も、架空です。</span></p>`, (S) => {
    const { g, w, h, nar, dpr, $, $$ } = S, V = [104, 126, 47, 31, 9, 43], N = V.length, r = rng(4);
    /* L：1円の厚み（画素）。A：切っていく向き、B：手前の面のもう1つの向き、D：奥の向き。スマホは、パンを立てて上から切る */
    const G = nar ? 15 : 36, G2 = nar ? 26 : 62, D = nar ? [w * .09, -14] : [34, -30], H = nar ? w * .3 : 172, L = nar ? (h - 268 - G * 4 - G2) / 360 : (w * .925 - D[0] - G * 4 - G2) / 360;
    const O = nar ? [w * .075, 186 - D[1]] : [w * .037, h - 128], T = 360 * L;
    S.chk = { '1円の画素':L, 厚み:V.map(v => v * L), 合計:[sum(V), T] };
    /* 皮（横）・皮（上）・切り口。長い1本ぶんを先に描いておき、切った所だけを写す */
    const crust = (W2, H2, side) => sheet(W2, H2, dpr, (c) => {
      const q = c.createLinearGradient(0, 0, 0, H2); (side ? [[0, '#b26a2b'], [.1, '#c98644'], [.45, '#e0a862'], [.82, '#cf8f4b'], [1, '#8f4f1e']] : [[0, '#6d3511'], [.25, '#8d4a1b'], [.7, '#a55c25'], [1, '#c27a36']]).forEach(([a, b]) => q.addColorStop(a, b)); c.fillStyle = q; c.fillRect(0, 0, W2, H2);
      for (let i = 0; i < W2 * H2 / 60; i++){ const x = r() * W2, y = H2 * (.07 + r() * .86), a = r(); c.fillStyle = a < .55 ? `rgba(110,52,14,${.05 + r() * .1})` : `rgba(255,224,160,${.04 + r() * .1})`; c.beginPath(); c.ellipse(x, y, .6 + r() * 2.6, .5 + r() * 1.1, 0, 0, TAU); c.fill(); } });
    const front = crust(T, H, true), top = crust(T, 100, false), crumb = sheet(H, H, dpr, (c) => { c.fillStyle = '#b06a2c'; c.fillRect(0, 0, H, H); c.fillStyle = '#e9bd7c'; c.fillRect(4, 4, H - 8, H - 8); c.fillStyle = '#fff3d6'; c.beginPath(); c.roundRect(6.5, 6.5, H - 13, H - 13, 9); c.fill(); for (let i = 0; i < 190; i++){ const x = 12 + r() * (H - 24), y = 12 + r() * (H - 24), s = .7 + r() * r() * 3.4; c.fillStyle = r() < .72 ? '#efd9ab' : '#fffbed'; c.beginPath(); c.ellipse(x, y, s * 1.3, s, r() * 3, 0, TAU); c.fill(); } });
    const face = (img, sx, sw, x, y, u, v) => { g.save(); g.transform(u[0], u[1], v[0], v[1], x, y); g.drawImage(img, sx * img.width, 0, max(1, sw * img.width), img.height, 0, 0, 1, 1); g.restore(); };
    const quad = (x, y, u, v, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y); g.lineTo(x + u[0], y + u[1]); g.lineTo(x + u[0] + v[0], y + u[1] + v[1]); g.lineTo(x + v[0], y + v[1]); g.fill(); };
    const cum = V.map((_, i) => sum(V.slice(0, i))), cut = (i) => .7 + i * .62, open = (i, t) => pr(t, cut(i) + .3, .5, ease.outCubic) * (i === 4 ? G2 : G);
    const li = $$('li'), hs = $$('h3 span'), bg = $('.big');
    const piece = (i, j, off) => { const b = (cum[j] + V[j] - cum[i]) / 360, v = b * T, a = cum[i] / 360;   // i〜j は、まだ切れていない続き
      if (!nar){ const x = O[0] + cum[i] * L + off, y = O[1]; face(front, a, b, x, y - H, [v, 0], [0, H]); face(top, a, b, x + D[0], y - H + D[1], [v, 0], [-D[0], -D[1]]); face(crumb, 0, 1, x + v, y - H, D, [0, H]); quad(x + v, y - H, D, [0, H], 'rgba(120,70,20,.10)'); }
      else { const x = O[0], y = O[1] + cum[i] * L + off; g.save(); g.transform(0, 1, 1, 0, x, y); g.drawImage(front, a * front.width, 0, b * front.width, front.height, 0, 0, v, H); g.restore(); g.save(); g.transform(0, 1, D[0] / 100, D[1] / 100, x + H - .8, y); g.drawImage(top, a * top.width, 0, b * top.width, top.height, 0, 0, v, 100); g.restore(); face(crumb, 0, 1, x, y, [H, 0], D); } };
    /* 包丁：切る面にそって入り、そのまま抜ける */
    const knife = (i, off, t) => { const u = (t - cut(i)) / .52; if (u <= 0 || u >= 1) return; const d = u < .55 ? ease.inOutQuad(u / .55) : 1 - ease.inQuad((u - .55) / .45), saw = sin(u * 22) * 5 * (u < .55 ? 1 : 0), n = hypot(D[0], D[1]), e = [D[0] / n, D[1] / n], len = nar ? 58 : 150, bl = nar ? 22 : 40;
      g.save(); if (!nar){ const x = O[0] + cum[i + 1] * L + off, y = lerp(O[1] - H - 120, O[1] - 8, d); g.translate(x - e[0] * (26 + saw), y - e[1] * (26 + saw)); g.transform(e[0], e[1], 0, 1, 0, 0); }
      else { const y = O[1] + cum[i + 1] * L + off, x = lerp(w + 30, O[0] + 6, d); g.translate(x - e[0] * (18 + saw), y - e[1] * (18 + saw)); g.transform(e[0], e[1], 1, 0, 0, 0); }
      const q = g.createLinearGradient(0, -bl, 0, 0); q.addColorStop(0, '#8fa39b'); q.addColorStop(.5, '#dfe9e3'); q.addColorStop(1, '#f7fbf6'); if (nar) g.scale(1, -1); g.fillStyle = q; g.beginPath(); g.moveTo(0, -bl); g.lineTo(len, -bl); g.quadraticCurveTo(len + 12, -bl * .4, len - 4, 0); for (let x = len - 4, k = 0; x > 0; x -= 5, k++) g.lineTo(x, k % 2 ? 0 : -3); g.lineTo(0, 0); g.fill(); g.fillStyle = '#0f241b'; g.beginPath(); g.roundRect(-92, -bl - 1, 94, bl * .55, 6); g.fill(); g.restore(); };
    S.draw = (t) => {
      const off = []; let o = 0; for (let i = 0; i < N; i++){ off[i] = o; if (i < 5) o += open(i, t); }
      /* 切る前は画面のまん中。切れて広がった分だけ、左へ寄る */
      const mid = nar ? 0 : (G * 4 + G2 - o) / 2; for (let i = 0; i < N; i++) off[i] += mid;
      for (let i = 0; i < N; i++){ const v = V[i] * L; g.globalAlpha = .34; if (!nar) quad(O[0] + cum[i] * L + off[i] + 6, O[1], [v + 16, 0], [D[0] + 20, D[1] * .9], '#06180f'); else if (i === 5) quad(O[0] + 4, O[1] + T + off[i], [H, 0], [D[0] + 10, D[1]], '#06180f'); g.globalAlpha = 1; }
      const kn = [0, 1, 2, 3, 4].find(i => t > cut(i) && t < cut(i) + .52);
      const run = []; for (let i = 0; i < N; i++){ if (i && off[i] - off[i - 1] < .01) run[run.length - 1][1] = i; else run.push([i, i]); }
      if (!nar) for (const [a, b] of run){ piece(a, b, off[a]); if (kn >= a && kn <= b){ knife(kn, off[kn], t); if (kn < b) piece(kn + 1, b, off[a]); } }
      else for (const [a, b] of run.reverse()){ if (kn >= a && kn < b){ piece(kn + 1, b, off[a]); knife(kn, off[kn], t); piece(a, kn, off[a]); } else { if (kn !== undefined && kn === b) knife(kn, off[kn], t); piece(a, b, off[a]); } }
      li.forEach((e, i) => { const a = pr(t, i < 5 ? cut(i) + .45 : cut(4) + .75, .25), v = V[i] * L; show(e, a); if (nar){ e.style.top = O[1] + cum[i] * L + off[i] + v / 2 + 'px'; e.style.left = O[0] + H + D[0] + 10 + 'px'; } else e.style.left = O[0] + cum[i] * L + off[i] + v / 2 + 'px';
        if (a){ g.globalAlpha = a; g.fillStyle = i === 5 ? '#ffc93d' : '#fbf0d8'; const s = O[0] + cum[i] * L + off[i], y = O[1] + 13; if (!nar){ g.fillRect(s, y, v, 2); g.fillRect(s, y - 5, 1.5, 7); g.fillRect(s + v - 1.5, y - 5, 1.5, 7); } else { const y2 = O[1] + cum[i] * L + off[i], x2 = O[0] + H + D[0] + 3; g.fillRect(x2, y2, 2, v); } g.globalAlpha = 1; } });
      show(hs[0], 1); show(hs[1], pr(t, 4, .3)); show(bg, pr(t, 4.5, .3));
      if (!nar) bg.style.left = O[0] + cum[5] * L + off[5] - 92 + 'px';
    };
  }) };

Object.assign(IT.bread, {
  desc:'長い食パン1本を、360円に見立てます。包丁が5回入り、材料・つくる人・家賃・光熱費・袋と、お金の行き先ごとに切り分けられていきます。切れるたびにすきまが開いて白い切り口が見え、下に金額と名前が出ます。最後に、いちばん右の1切れだけが少し離れて残り、その真上（スマホでは題の下）に「43円」と大きく出ます。パンの厚さは金額と同じ割合なので、9円の袋は本当に薄い1枚です。値段の理由・予算の使い道・1日の時間の使い方など、「1つの物を分ける」話に向きます。',
  recipe:[['縮尺', '幅950pxの画面で、1円＝厚さ約1.8px。6切れの合計が360円の長さになる'], ['内訳（架空）', '材料104・つくる人126・家賃47・光熱費31・袋9・店に残る43（円）'], ['切る間かく', '0.7秒から0.62秒おきに5回。1回は、下ろす0.29秒＋上げる0.23秒'], ['すきま', '1〜4回目は36px、最後だけ62px。切り口の奥行き（横34px）より広いので、どの切れも切り口が同じ大きさで見える。開く時間は0.5秒で、だんだんゆっくり'], ['文字の比', '「43円」の数字112px、題50px、切れの金額25px、名前14px'], ['スマホ', 'パンを縦に立て、上から順に切る。1切れごとの金額は右に並べる'], ['色', '濃い緑 #1c4a38、パンの皮 #e0a862〜#8d4a1b、切り口 #fff3d6、強調の黄 #ffc93d']],
  reduce:'6切れに分かれ、「43円」が出た1枚で止めます。',
  prompt:`商品の値段の内訳を、食パンを切り分けて見せる、画面1枚の演出を作ってください。伝えたい事は「360円の食パンのうち、店に残るのは43円だけ」です。

・数（架空）：材料104円、つくる人126円、家賃47円、光熱費31円、袋9円、店に残る43円。合計360円。画面に「架空」と書く。
・画面：濃い緑 #1c4a38 の無地。左上に題を2行（丸みのある太いゴシック、50px）。画面の下半分に、横長の角食パン1本を、ななめ上から見た向きで大きく置く（画面の幅の約9割）。
・パンの絵：手前の面はこんがりした茶色、上の面は濃い茶、切り口は生成り #fff3d6 に小さな気泡。平行の線がそろう描き方（遠くが小さくならない）にして、厚さをそのまま比べられるようにする。奥行きは浅く（横34px）して、どの切れも切り口を同じ形で全部見せる。1つだけ切り口が大きく見えると、厚さを見まちがえる。
・厚さは「パン全体の長さ × 金額 ÷ 360」で計算する。9円の袋が薄くなっても、のばさない。
・動きの順番：
 1) はじめは切れていない1本。
 2) 0.7秒から0.62秒おきに、パン切り包丁が真上から入り、金額の境目で切る。
 3) 切れたら、右側全体が右へずれて36pxのすきまが開き、切り口が見える。すぐ下に、厚さと同じ幅の線・金額・名前を出す。広がった分だけ全体を左へ寄せ、画面からはみ出さない。
 4) 最後の1切れは62px離し、線と文字を黄色 #ffc93d にする。
 5) その真上に「43円」を、ほかの金額の4倍以上の大きさで出す。スマホでは、パンを縦に立てるので、題のすぐ下に出す。
・色だけに頼らず、位置（離れている）と言葉（店に残る）でも、主役が分かるようにする。
・スマホ：パンを縦に立てて、包丁は横から入れる。金額と名前は、切れの右に1行ずつ。
・動きを減らす設定では、切り終わった1枚を出す。
・入れない物：円グラフ、硬貨の絵、パンが落ちたりはねたりする動き。`,
  code:`const scale = loafLength / 360;              // 1円の厚さ
let x = left;
costs.forEach((yen, i) => {
  drawSlice(x, yen * scale);                 // 厚さは金額だけで決まる
  x += yen * scale + gap(i);                 // すきまは、厚さとは別に足す
});
const gap = (i) => easeOut((t - cutAt(i)) / .5) * (i === 4 ? 62 : 36);` });
NOTE.bread = { verify:'店・値段・内訳は、この見本のために作った架空の数字です。本当の食パンの原価ではありません。6つの厚さの合計が360円分の長さと同じになることを、計算で確かめました。' };

/* ---------- 輪ゴム ---------- 予定の杭から、本当の時刻の杭まで、輪ゴムがのびる。輪の長さ＝おくれの合計、中の白い所＝その場で増えた分 */
IT.band = { name:'二度寝の輪ゴム：4分のおくれが、教室で31分にのびる', en:'Stretched Morning', h:540, wide:true, tags:['時間', '予定と実際', 'おくれ', '架空の数字'],
  init:(el) => data(el, 'band', 6.6, `
    <h3><span>四分の二度寝が、</span><span>教室で三十一分。</span></h3>
    <p class="${P}-sr">予定とのずれは、起きた時に4分。家を出る時に2分増えて、合計6分。バスで12分増えて、合計18分。電車で9分増えて、合計27分。教室で4分増えて、合計31分。始業は8時25分なので、予定なら間に合い、本当は20分おくれました。架空の朝です。</p>
    <div class="ev" aria-hidden="true">${[['起きる', '二度寝した'], ['家を出る', 'くつ下がない'], ['バス', '目の前で出た'], ['電車', '次の電車を待つ'], ['教室', '遅刻の届け']].map(([a, b], i) => `<p class="n">${a}</p><p class="r"><b>＋${[4, 2, 12, 9, 4][i]}分</b><span>${b}</span></p><p class="s"><small>合計</small><b></b></p>`).join('')}</div>
    <p class="big" aria-hidden="true"><small>合計</small><b>31</b>分<small>おくれ</small></p>
    <p class="ky" aria-hidden="true"><i class="p"></i>予定<i class="q"></i>本当</p>
    <p class="ft"><span class="nb">輪ゴムの長さが、</span><span class="nb">おくれの合計。</span><span class="nb">中の白い所が、</span><span class="nb">その場で増えた分。</span><span class="nb">架空の朝です。</span></p>`, (S) => {
    const { g, w, h, nar, dpr, $, $$ } = S, hm = (a, b) => a * 60 + b, C = { bg:'#f4c5c6', ink:'#2c1518', gum:'#a80f2c' };
    const PL = [hm(6, 50), hm(7, 25), hm(7, 34), hm(7, 53), hm(8, 14)], RE = [hm(6, 54), hm(7, 31), hm(7, 52), hm(8, 20), hm(8, 45)], DL = RE.map((v, i) => v - PL[i]), T0 = hm(6, 45);
    const m0 = nar ? 44 : 44, k = nar ? min(3.15, (h - 262) / 124) : (w - 118) / 124, HH = nar ? 11 : 19, PT = nar ? 2.6 : 5, TH = nar ? 2 : 4, GX = nar ? 40 : 0, at = (m) => m0 + (m - T0) * k, row = (i) => nar ? GX + (w - GX - 4) * (i + .5) / 5 : 100 + i * 78;
    const XY = (m, i) => nar ? [row(i), at(m)] : [at(m), row(i)];
    S.chk = { '1分の画素':k, おくれ:DL, 輪の外から外まで:DL.map(d => d * k), 増えた分:DL.map((d, i) => d - (i ? DL[i - 1] : 0)), 輪のまん中:DL.map((_, i) => row(i)) };
    const nm = $$('.n'), re = $$('.r'), tt = $$('.s'), h3 = $$('h3 span'), big = $('.big'), num = $$('.s b');
    /* 板・時刻の目もり・始業の線は、動かないので先に描く */
    const bg = sheet(w, h, dpr, (c) => { c.fillStyle = C.bg; c.fillRect(0, 0, w, h); c.fillStyle = '#e99aa1'; { const p = at(hm(8, 25)); nar ? c.fillRect(0, p, w, h) : c.fillRect(p, 0, w, h); } c.font = `700 12px "JetBrains Mono", monospace`; c.textBaseline = 'middle';
      for (let m = hm(6, 45); m <= hm(8, 50); m += 5){ const big = m % 30 === 0, p = at(m); if (p > (nar ? h : w) - 6) break; c.fillStyle = big ? 'rgba(44,21,24,.28)' : 'rgba(44,21,24,.5)'; if (nar){ c.fillRect(0, p - .5, big ? w : 5, 1); } else c.fillRect(p - .5, 0, 1, big ? h : 7); if (big){ c.fillStyle = C.ink; const s = floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); if (nar){ c.textAlign = 'left'; c.fillText(s, 6, p + (m > hm(8, 25) ? 9 : -9)); } else { c.textAlign = 'left'; c.fillText(s, p + 6, 14); } } }
      const p = at(hm(8, 25)); c.fillStyle = C.ink; c.font = `900 ${nar ? 12 : 13}px "Noto Sans JP", sans-serif`; if (nar){ c.fillRect(0, p - 1.5, w, 3); c.textAlign = 'left'; c.fillText('8:25 始業', 8, p - 10); c.fillText('ここから遅刻', 48, p + 23); } else { c.fillRect(p - 1.5, 0, 3, h); c.textAlign = 'right'; c.fillText('8:25 始業', p - 10, 48); c.textAlign = 'left'; c.fillText('ここから遅刻', p + 11, 48); } });
    /* 板の杭：予定は中の空いた枠、本当は木。輪ゴムの内がわに立つので、輪の外のはし＝時刻になる。p は時刻の向きの位置（杭のまん中） */
    const box = (p, y, a, b) => nar ? [y - b, p - a, b * 2, a * 2] : [p - a, y - b, a * 2, b * 2], rr = (r, q) => { g.beginPath(); g.roundRect(...r, q); };
    const pegP = (p, y, s) => { const b = (HH - TH) * s, a = PT / 2 * s; rr(box(p, y, a, b), a); g.fillStyle = C.ink; g.fill(); const q = nar ? 1 : 2.2; rr(box(p, y, max(.1, a - q), max(.1, b - q)), a); g.fillStyle = '#fff6f2'; g.fill(); };
    const pegR = (p, y) => { const b = HH - TH, a = PT / 2; g.save(); g.translate(nar ? 1 : 2, nar ? 1 : 3); rr(box(p, y, a, b), a); g.fillStyle = 'rgba(90,20,30,.35)'; g.fill(); g.restore(); rr(box(p, y, a, b), a); g.fillStyle = '#8a5429'; g.fill(); rr(nar ? [y - b, p - a, b * 2, a * 1.5] : [p - a, y - b, a * 1.5, b * 2], a); g.fillStyle = '#e8b57a'; g.fill(); };
    /* 輪ゴム：外のはしから外のはしまでが、ちょうど L（＝分×1分の長さ）。のびるほど、ゴムは細くなる。Lb は前から受けつぐ分で、そこから先の中を白くぬる。vib は、はじかれたゆれ */
    const gum = (x0, y0, L, Lb, vib) => { const th = TH * lerp(1.15, .8, clamp(L / (31 * k))), e = th / 2, a = e, b = max(e + .1, L - e), H = HH - e, q = min(nar ? 4 : 9, (b - a) / 2), pin = min(nar ? 1.2 : 2.4, L * .02); g.save(); g.translate(x0, y0); if (nar) g.transform(0, 1, 1, 0, 0, 0);
      const path = () => { const m = (a + b) / 2; g.beginPath(); g.moveTo(a + q, -H); g.quadraticCurveTo(m, -H + pin * 2 + vib, b - q, -H); g.quadraticCurveTo(b, -H, b, -H + q); g.lineTo(b, H - q); g.quadraticCurveTo(b, H, b - q, H); g.quadraticCurveTo(m, H - pin * 2 + vib, a + q, H); g.quadraticCurveTo(a, H, a, H - q); g.lineTo(a, -H + q); g.quadraticCurveTo(a, -H, a + q, -H); g.closePath(); };
      g.save(); g.translate(nar ? 1 : 2, nar ? 2 : 5); path(); g.strokeStyle = 'rgba(90,20,30,.22)'; g.lineWidth = th; g.stroke(); g.restore();
      if (L > Lb + .5){ g.save(); path(); g.clip(); g.fillStyle = '#fff'; g.fillRect(Lb, -HH, L - Lb, HH * 2); g.restore(); }
      path(); g.strokeStyle = C.gum; g.lineWidth = th; g.stroke(); if (!nar){ path(); g.strokeStyle = 'rgba(255,190,190,.5)'; g.lineWidth = .8; g.stroke(); }
      if (Lb && L > Lb + .5){ g.fillStyle = C.gum; g.fillRect(Lb - (nar ? .6 : 1), HH, nar ? 1.2 : 2, nar ? 4 : 7); } g.restore(); };   // 境目の印
    const s0 = (i) => 1 + i * .95, late = (i, t) => { const a = i ? DL[i - 1] : 0; return a * pr(t, s0(i), .3, ease.inOutQuad) + (DL[i] - a) * pr(t, s0(i) + .36, .32, ease.inOutQuad); };   // まず前のおくれを受けつぎ、次に、その場のおくれを足す
    /* 名前は予定の杭の所。「＋◯分 理由」は輪の上、「合計◯分」は輪の中（短い2本は、すぐ右）。スマホは、「＋◯分」を右上の足し算にまとめ、合計は輪の左（はじめの2本は、すぐ下） */
    for (let i = 0; i < 5; i++){ const [x, y] = XY(PL[i], i), [x2, y2] = XY(RE[i], i), n = nm[i].style, r = re[i].style, s = tt[i].style;
      if (nar){ n.left = x + 'px'; n.top = y - 18 + 'px'; r.top = 12 + i * 20 + 'px'; if (i < 2){ s.left = x + 'px'; s.top = y2 + 4 + 'px'; s.transform = 'translateX(-50%)'; s.textAlign = 'center'; if (i) tt[i].firstElementChild.style.display = 'inline'; } else { s.right = w - x + HH + 3 + 'px'; s.top = y2 - 33 + 'px'; } }
      else { n.left = x - 12 + 'px'; n.top = y - 48 + 'px'; r.left = x - 12 + [58, 76, 42, 42, 96][i] + 'px'; r.top = y - 48 + 'px'; s.top = y - 17 + 'px'; if (i < 2) s.left = x2 + 10 + 'px'; else { s.left = (x + x2) / 2 + 'px'; s.transform = 'translateX(-50%)'; } } }
    S.draw = (t) => {
      g.drawImage(bg, 0, 0, w, h);
      for (let i = 0; i < 5; i++){ const [x, y] = XY(PL[i], i), a = pr(t, -.1 + i * .12, .25, ease.outBack), n = late(i, t), L = n * k, bf = i ? DL[i - 1] : 0, Lb = min(L, bf * k), te = t - s0(i) - .68, vib = te > 0 && t < S.end ? sin(te * 34) * exp(-te * 5.5) * min(9, L * .07) : 0; if (a <= 0) continue;
        const on = t > s0(i); const p = nar ? y : x, c = nar ? x : y, ins = TH + PT / 2; pegP(p + ins, c, a); if (on){ gum(x, y, L, Lb, vib); pegP(p + ins, c, a); pegR(max(p + ins, p + L - ins), c); }
        show(nm[i], clamp(a)); show(re[i], pr(t, s0(i) + .36, .2)); show(tt[i], i < 4 ? pr(t, s0(i) + .5, .2) : 0); say(num[i], `${DL[i]}分`); }
      show(h3[0], pr(t, 1.5, .4)); show(h3[1], pr(t, 5.6, .4)); show(big, pr(t, 5.6, .25)); };
  }) };

Object.assign(IT.band, {
  desc:'朝の支度の予定が、中の空いた杭として、ななめに並んでいます。本当の時刻の木の杭が1つずつ現れ、予定の杭から右へ離れていくと、間にかかった赤い輪ゴムがのびます。輪の外のはしから外のはしまでの長さが、そのまま「おくれの合計」です。どの輪ゴムも、まず前の段までのおくれを受けつぎ、一息おいてから、その場で増えた分だけもう一度のびます。増えた所は輪の中が白くなり、「＋9分 次の電車を待つ」のように白い札が付きます。合計は「合計27分」と輪のそばに書くので、増えた分と合計を取りちがえません。＋4・＋2・＋12・＋9・＋4を足すと、31分です。最後の1本だけが、始業の線をこえます。工事の遅れ・配達・開発の予定など、小さなずれが後ろで大きくなる話に向きます。',
  recipe:[['縮尺', '幅950pxの画面で、1分＝約6.7px。輪の左のはし＝予定、右のはし＝本当の時刻。杭は輪の内がわに収める（合計4分＝26.8px、合計31分＝208px）'], ['予定（架空）', '6:50 起きる／7:25 家を出る／7:34 バス／7:53 電車／8:14 教室'], ['本当（架空）', '6:54／7:31／7:52／8:20／8:45。始業は8:25'], ['2つの数の分け方', 'その場で増えた分＝白い札（＋4・＋2・＋12・＋9・＋4）と、輪の中の白い所。合計＝「合計◯分」と必ず書き（4・6・18・27・31）、輪全体の長さで見せる'], ['のび方', '1段0.95秒おき。前のおくれの分を0.3秒、0.06秒止まって、新しい分を0.32秒'], ['輪ゴム', '高さ38px。太さは、のびるほど細くなる（4.6→3.2px）。くびれは、ごく弱く。止まった後、約0.5秒ふるえる'], ['文字の比', '「31」は80px、題50px、合計23px、増えた分17px、理由14px'], ['色', '桃 #f4c5c6、遅刻の側 #e99aa1、輪ゴム #a80f2c、杭の木 #e2ad71、増えた分 #ffffff、文字 #2c1518']],
  reduce:'5本ともおくれの分までのび、題と「合計31分 おくれ」が出た1枚で止めます。',
  prompt:`「小さな遅れが、後ろで大きくなる」ことを見せる、画面1枚の演出を作ってください。題は「四分の二度寝が、教室で三十一分。」です。

・数（架空の朝）：予定は 6:50 起きる／7:25 家を出る／7:34 バス／7:53 電車／8:14 教室。本当は 6:54／7:31／7:52／8:20／8:45。始業は 8:25。画面に「架空の朝です」と書く。
・画面：左右が時刻（6:45〜8:50）。上のはしに5分ごとの短い目もりと、30分ごとの細い縦線。8:25 に太い縦線を引き、右側をひとつ濃い桃色 #e99aa1 にして「ここから遅刻」と書く。地の色は桃 #f4c5c6。
・5つの出来事を、上から78pxずつ下げて並べる。左上から右下へ、ななめの列になる。空いた左下に、題を太いゴシック50pxで2行。
・予定の杭は、中の空いた細長い枠。本当の杭は、同じ形の木の板。見た目を変えて、色が見分けにくい人にも分かるようにする。
・2つの杭に、赤い輪ゴム #a80f2c を輪のまま回してかける。輪の「外のはしから外のはしまで」を「おくれた分 × 1分の長さ」にする。杭の太さが長さに足されないよう、杭は輪の内がわに立てる。のびるほどゴムを細くする。くびれは弱くする（強いと、骨の形に見える）。
・数は2種類ある。読みちがえないように、言葉も見た目も分ける。
  - その場で増えた分：＋4分 二度寝した／＋2分 くつ下がない／＋12分 目の前で出た／＋9分 次の電車を待つ／＋4分 遅刻の届け。白い札に「＋」を付けて書き、輪の中も、増えた分だけ白くぬる。
  - ここまでの合計：4・6・18・27・31分。必ず「合計27分」と書き、輪の中か、すぐそばに、増えた分より大きく置く。「27分 次の電車を待つ」とは書かない（電車を27分待ったように読める）。
・動きの順番：
 1) 0.6秒で、予定の杭が5つ出る。
 2) 1秒から、0.95秒おきに1段ずつ。本当の杭が予定の所に現れ、まず前の段までの合計と同じ分だけ右へ動き（0.3秒）、ほんの少し止まり、その場で増えた分だけもう一度動く（0.32秒）。その間に、輪の中が白くなる。止まったら、輪ゴムが小さくふるえておさまる。
 3) 輪の上に「＋12分 目の前で出た」、輪のそばに「合計18分」を出す。
 4) 最後の段で「合計31分 おくれ」を、画面でいちばん大きく（80px）出す。
・スマホ：時刻を上から下へ取り、輪ゴムは縦にのばす。右上の一覧は「＋12分 目の前で出た」と増えた分だけにし、足すとちょうど31分になるようにする。合計は、それぞれの輪のそばに書く。
・動きを減らす設定では、全部のびた1枚を出す。
・入れない物：棒グラフの箱、時計の絵、赤い警告の点滅。`,
  code:`const x = (min) => left + (min - start) * perMin;     // 時刻 → 横の位置
const late = real.map((r, i) => r - plan[i]);         // 合計：4, 6, 18, 27, 31
const added = late.map((m, i) => m - (late[i - 1] || 0));   // その場で増えた分：4, 2, 12, 9, 4
function lateNow(i, t){                               // いま何分のびているか
  const before = i ? late[i - 1] : 0;                 // 前の段から受けつぐ分
  return before * ease(t / .3) + (late[i] - before) * ease((t - .36) / .32);
}
rubberBand({ outerLeft:x(plan[i]), outerWidth:lateNow(i, t) * perMin, whiteFrom:(late[i - 1] || 0) * perMin, y:rowY(i) });   // 外のはしで測り、増えた分だけ白くする` });
NOTE.band = { verify:'時刻と理由は、この見本のために作った架空の朝です。増えた分を足すと合計と同じになること、輪ゴムの外のはしから外のはしまでの長さが合計の分と同じ割合になることを、計算と画素で確かめました。輪ゴムの太さ・くびれ・ふるえは、それらしく見える値です。' };

/* ---------- 灯台の投票 ---------- 1票＝紙1枚。積もった紙が、そのまま灯台の高さになる。多い方に灯りがつく */
IT.vote = { name:'灯台を何色にぬる？　票の紙が積もって、灯台になる', en:'A Lighthouse of Votes', h:540, wide:true, tags:['高さ', '投票', '参加できる', '架空の数字'],
  init:(el) => data(el, 'vote', 5.6, `
    <h3><span>灯台を、</span><span>何色にぬる？</span></h3>
    <p class="st" aria-live="polite"><span></span><b></b><span></span></p>
    <p class="nt"><span class="nb">紙1枚が、1票。</span><span class="nb">濃い線は10票ごと。</span><br><span class="nb">高さの差が、票の差です。</span><br><span class="nb">架空の町の投票です。</span></p>
    <p class="c c0" aria-hidden="true"></p><p class="c c1" aria-hidden="true"></p>
    <div class="b b0"><button type="button">赤に1票</button></div><div class="b b1"><button type="button">白に1票</button></div>
    <p class="me" aria-hidden="true">あなた</p>`, (S) => {
    const { g, w, h, nar, dpr, $, $$ } = S, C = { sky:'#8db4b8', ink:'#12283b', sea:'#17324a', red:'#cf3523', wh:'#fbf6ea', lamp:'#ffe27a' };
    const U = nar ? 2.6 : 3.2, TW = nar ? w * .23 : 104, base = h - (nar ? 160 : 122), X = nar ? [w * .27, w * .73] : [w * .585, w * .845], sea = h - (nar ? 132 : 92), LH = nar ? 48 : 66;   // U：紙1枚の厚み（画素）
    const N0 = [96, 91], n = [0, 0], my = [], fall = [], r = rng(8), jit = [...Array(400)].map(() => (r() - .5) * (nar ? 2 : 3)), lift = [new Spring(0, 5, .5), new Spring(0, 5, .5)], lit = [0, 0]; let lead = -1, swap = -9, last = null, meAt = -9;
    /* 開票の順：はじめは白が先に進み、あとから赤が追いぬく。間かくは、だんだん短く */
    const seq = []; { const q = rng(3); let a = N0[0], b = N0[1]; while (a + b){ const p = seq.length < 60 ? .4 : a / (a + b); if ((q() < p && a) || !b){ seq.push(0); a--; } else { seq.push(1); b--; } } } const tm = seq.map((_, i) => .3 + 4.3 * pow(i / (seq.length - 1), .62));
    const btn = $$('button'), st = $('.st'), sb = $('.st b'), ss = $$('.st span'), ct = [$('.c0'), $('.c1')], me = $('.me'); let k = 0;
    btn.forEach((b, i) => { b.parentNode.style.left = X[i] + 'px'; });
    S.chk = { '紙1枚の画素':U, 票:N0, 高さ:N0.map(v => v * U), 開票の列:[seq.filter(v => !v).length, seq.filter(v => v).length] };
    const setup = () => { n[0] = n[1] = 0; k = 0; my.length = fall.length = 0; last = null; lead = -1; swap = -9; meAt = -9; }, all = () => { while (k < seq.length) n[seq[k++]]++; }; S.reset = setup;
    btn.forEach((b, i) => b.onclick = () => { S.skip(); all(); fall.length = 0; n[i]++; my.push([i, n[i]]); last = [i, n[i]]; meAt = S.T; lift[i].v = S.rm ? 0 : (nar ? 260 : 360); judge(true); if (S.rm){ lift[i].x = 0; lit[0] = +(lead !== 1); lit[1] = +(lead !== 0); } S.redraw(); });
    const judge = (now) => { const v = n[0] === n[1] ? 2 : n[0] > n[1] ? 0 : 1; if (v !== lead && (now || S.T - swap > .8)){ lead = v; swap = S.T; } };
    S.tick = (dt, t) => { while (k < seq.length && t >= tm[k]){ const s = seq[k++]; fall.push({ s, i:n[s]++, t }); lift[s].v = max(lift[s].v, 40); } while (fall.length && t - fall[0].t > .3) fall.shift(); if (t < S.end - .6) judge(false); else if (lead !== (n[0] === n[1] ? 2 : n[0] > n[1] ? 0 : 1)) judge(true); for (const l of lift) l.step(dt); for (let i = 0; i < 2; i++) lit[i] = damp(lit[i], lead === 2 || lead === i ? 1 : 0, 9, dt); };
    const bg = sheet(w, h, dpr, (c) => { c.fillStyle = C.sky; c.fillRect(0, 0, w, h); c.fillStyle = '#a5c5c5'; for (const [x, y, a] of nar ? [[.1, .30, 70], [.62, .24, 90]] : [[.36, .075, 150], [.68, .3, 130], [.36, .60, 170]]){ c.beginPath(); c.roundRect(w * x, h * y, a, nar ? 9 : 14, 9); c.roundRect(w * x + a * .24, h * y - (nar ? 8 : 12), a * .5, nar ? 9 : 14, 9); c.fill(); }
      c.fillStyle = C.sea; c.fillRect(0, sea, w, h); c.strokeStyle = '#2c5270'; c.lineWidth = 2; c.lineCap = 'round'; const q = rng(5); for (let i = 0; i < (nar ? 7 : 40); i++){ const x = q() * w, y = nar ? h - 58 + q() * 52 : sea + 9 + q() * (h - sea - 16), l = 14 + q() * 40; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y); c.stroke(); }
      for (const x of X){ c.fillStyle = '#22333b'; c.beginPath(); c.moveTo(x - TW * 1.02, sea + 7); c.lineTo(x - TW * .86, base + 16); c.lineTo(x - TW * .6, base + 9); c.lineTo(x - TW * .56, base); c.lineTo(x + TW * .56, base); c.lineTo(x + TW * .66, base + 12); c.lineTo(x + TW * .9, base + 14); c.lineTo(x + TW * 1.05, sea + 7); c.fill(); c.fillStyle = '#3f555c'; c.beginPath(); c.moveTo(x - TW * .56, base); c.lineTo(x + TW * .56, base); c.lineTo(x + TW * .5, base + 7); c.lineTo(x - TW * .5, base + 7); c.fill(); } });
    /* k：10票ごとに濃い線。gap：差の紙（上から数枚）は、1枚ずつ横へずらし、紙と紙の間に空を見せる。高さ（厚み U）は変えない */
    const slip = (i, x, y, j, mine, gap = 0, k = 0) => { const c = i ? C.wh : C.red; if (gap){ const o = (i ? -1 : 1) * gap; g.fillStyle = C.ink; g.fillRect(x - TW / 2 + o, y - U, TW, U); g.fillStyle = mine ? '#4b96ea' : i ? '#ffffff' : '#ff7a5c'; g.fillRect(x - TW / 2 + o, y - U, TW, U * .68); return; } g.fillStyle = mine ? '#1f6fd0' : c; g.fillRect(x - TW / 2 + jit[j % 400], y - U, TW, U); g.fillStyle = i ? 'rgba(70,90,96,.42)' : 'rgba(70,6,0,.38)'; g.fillRect(x - TW / 2 + jit[j % 400], y - U * .28, TW, U * .28); if (k){ g.fillStyle = i ? 'rgba(18,40,59,.72)' : 'rgba(48,4,0,.8)'; g.fillRect(x - TW / 2 + jit[j % 400], y - U * .5, TW, U * .5); } };
    /* 灯りの部屋（票には数えない） */
    const lamp = (x, y, on, s) => { g.save(); g.translate(x, y); const a = TW * .5, z = LH / 66; g.fillStyle = C.ink; g.fillRect(-a * 1.16, -7 * z, a * 2.32, 7 * z); g.strokeStyle = C.ink; g.lineWidth = 1.6; g.beginPath(); for (let i = -4; i <= 4; i++){ g.moveTo(i * a * .28, -7 * z); g.lineTo(i * a * .28, -19 * z); } g.moveTo(-a * 1.12, -19 * z); g.lineTo(a * 1.12, -19 * z); g.stroke();
      g.fillStyle = '#5b7f88'; g.fillRect(-a * .58, -42 * z, a * 1.16, 35 * z); g.globalAlpha = on; g.fillStyle = C.lamp; g.fillRect(-a * .58, -42 * z, a * 1.16, 35 * z); g.globalAlpha = 1; g.fillStyle = on > .5 ? '#fffdf0' : '#3e5c66'; g.beginPath(); g.arc(0, -25 * z, a * .2, 0, TAU); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); for (const i of [-.58, -.2, .2, .58]){ g.moveTo(i * a, -42 * z); g.lineTo(i * a, -7 * z); } g.stroke(); g.fillStyle = s ? C.wh : C.red; g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(-a * .74, -42 * z); g.quadraticCurveTo(-a * .5, -58 * z, 0, -61 * z); g.quadraticCurveTo(a * .5, -58 * z, a * .74, -42 * z); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -61 * z); g.lineTo(0, -68 * z); g.stroke(); g.restore(); };
    S.draw = (t) => {
      if (t >= S.end) all();
      g.drawImage(bg, 0, 0, w, h); const top = [0, 1].map(i => base - n[i] * U), up = lift.map(l => max(0, l.x));
      /* 光の帯：横へゆっくり回る（1周9秒） */
      for (let i = 0; i < 2; i++) if (lit[i] > .02){ const x = X[i], y = top[i] - up[i] - LH * .38, a = t * TAU / 9 + .5; for (const s of [0, PI]){ const c = cos(a + s), len = w * 1.1 * abs(c), wd = lerp(90, 34, abs(c)) * (nar ? .6 : 1) * min(1, abs(c) * 2.6), d = c < 0 ? -1 : 1; const q = g.createLinearGradient(x, 0, x + d * max(40, len), 0); q.addColorStop(0, `rgba(255,240,170,${.85 * lit[i] * sm(.03, .3, abs(c))})`); q.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x + d * len, y - wd); g.lineTo(x + d * len, y + wd); g.lineTo(x, y + 4); g.fill(); }
        g.fillStyle = `rgba(255,226,122,${.55 * lit[i]})`; for (let q = 0; q < (nar ? 0 : 7); q++){ const l = TW * (.8 - q * .06) * (.8 + .2 * sin(t * 2 + q * 2)); g.fillRect(x - l / 2, sea + 12 + q * (h - sea) / 9, l, 2.5); } }
      const dn = sm(S.end - .8, S.end - .4, t), df = abs(n[0] - n[1]), hi = n[0] > n[1] ? 0 : 1, step = min(nar ? 4.5 : 11, (nar ? 24 : 60) / max(1, df)) * dn;
      for (let i = 0; i < 2; i++){ const fl = new Set(fall.filter(f => f.s === i).map(f => f.i)); for (let j = 0; j < n[i]; j++) if (!fl.has(j)) slip(i, X[i], base - j * U, j + i * 180, my.some(m => m[0] === i && m[1] === j + 1), i === hi && dn && j >= n[1 - i] ? (j - n[1 - i] + 1) * step + .01 : 0, j && j % 10 === 0); }
      for (const f of fall){ const u = clamp((t - f.t) / .3), e = 1 - u * u, y = base - f.i * U; g.save(); g.translate(X[f.s] + e * (f.i % 2 ? 1 : -1) * TW * 1.05, y - e * 16); g.rotate(e * (f.i % 2 ? .22 : -.22)); g.fillStyle = f.s ? C.wh : C.red; g.fillRect(-TW / 2, -U, TW, U + 1); g.restore(); }
      if (last && !S.rm){ const u = clamp((t - meAt) / .28); if (u < 1){ const [i, j] = last, y = base - (j - 1) * U; g.fillStyle = C.sky; g.fillRect(X[i] - TW * .6, y - U - .5, TW * 1.2, U + 1); g.fillStyle = '#1f6fd0'; g.fillRect(X[i] - TW / 2 + (1 - ease.outCubic(u)) * TW * (i ? -1.6 : 1.6), y - U, TW, U); } }
      /* 差の線。スマホは、低い方の上のはしの高さに点線を1本だけ引く（そこから上に出た紙が、差） */
      if (dn && nar && df){ const lo = 1 - hi, s = lo ? 1 : -1; g.globalAlpha = dn; g.strokeStyle = C.ink; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(X[lo] - s * TW * .6, top[lo]); g.lineTo(X[hi] + s * TW * .54, top[lo]); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
      /* 広い画面は、低い方の上のはしから、高い方の上のはしまで */
      if (dn && !nar && df){ const lo = n[0] < n[1] ? 0 : 1, m = (X[0] + X[1]) / 2 + (lo ? 1 : -1) * 20, s = lo ? 1 : -1; g.globalAlpha = dn; g.strokeStyle = C.ink; g.lineWidth = 1.5; g.setLineDash([4, 4]); for (let i = 0; i < 2; i++){ g.beginPath(); g.moveTo(X[i] + (i ? -1 : 1) * (TW * .52 + (i === hi ? df * step : 0)), top[i]); g.lineTo(m + (i ? -8 : 8), top[i]); g.stroke(); } g.setLineDash([]); g.lineWidth = 3; g.beginPath(); g.moveTo(m, top[0]); g.lineTo(m, top[1]); g.stroke(); g.globalAlpha = 1; }
      for (let i = 0; i < 2; i++){ lamp(X[i], top[i] - up[i], lit[i], i); say(ct[i], n[i] + '票'); ct[i].style.transform = `translate(${X[i]}px, ${base + (nar ? 8 : 4)}px) translate(-50%, 0)`; }
      const d = abs(n[0] - n[1]); show(st, sm(S.end - .5, S.end - .2, t)); if (t >= S.end - .5){ say(ss[0], d ? `${n[0] > n[1] ? '赤' : '白'}が、` : ''); say(sb, d ? `${d}票` : '同じ数。'); say(ss[1], d ? '多い。' : '両方に灯りがつく。'); }
      if (last){ const [i, j] = last; me.style.transform = `translate(${X[i] + (i ? -1 : 1) * TW * .56}px, ${base - j * U}px) translate(${i ? '-100%' : '0'}, -50%)`; show(me, S.rm ? 1 : pr(t, meAt + .25, .2)); } else show(me, 0);
    };
  }) };

Object.assign(IT.vote, {
  desc:'「灯台を何色にぬる？」という町の投票です。赤と白の票の紙が、灯りの部屋の下へ左右からすべりこみ、1枚ずつ積もって2本の灯台になります。はじめは白が高く、あとから赤が追いぬき、灯りも白から赤へ移ります。開票が終わると、多い5枚だけが明るい色になって1枚ずつ横へずれ、差の「5票」を数えられます。下のボタンを押すと、青い紙が1枚入って灯りの部屋がぴょんと持ち上がり、その分だけ灯台が高くなります。白に6票入れると、逆転して灯りがまた移ります。「自分の1票で何が変わるか」が目に見えるので、アンケート・人気投票・寄付の集まり具合の画面に向きます。',
  recipe:[['縮尺', '紙1枚＝厚さ3.2px（スマホは2.6px）。赤96枚＝307px、白91枚＝291px'], ['数（架空）', '赤96票、白91票。差は5票'], ['数えるしるし', '10票ごとに濃い線を1本。差の5枚は明るい色にし、1枚ごとに11pxずつ横へずらす（高さは変えない）'], ['開票', '0.3〜4.6秒で187枚。はじめの1枚1枚は間をあけ、だんだん速く。1枚は0.3秒ですべりこむ'], ['灯り', '多い方だけにつく。入れかわりは、開票中は0.8秒以上あける。光の帯は9秒で1周'], ['1票を押した時', '青い紙が0.28秒で横から入り、灯りの部屋は1秒に5回のばねで上へはねて、のる'], ['文字の比', '題62px、差の「5票」58px、票数21px、説明14px'], ['色', '空 #8db4b8、海 #17324a、赤 #cf3523、白 #fbf6ea、灯り #ffe27a']],
  reduce:'開票が終わった1枚で止めます。ボタンを押すと、紙はすべらずに、その場で1枚ふえます。',
  prompt:`投票の結果が、灯台の高さになる画面を作ってください。題は「灯台を、何色にぬる？」。赤と白のどちらかに投票できます。

・数（架空）：はじめは赤96票、白91票。1票＝紙1枚で、厚さはどの紙も3.2px。票数と、紙の枚数を必ず同じにする。絵をのび縮みさせて高さを合わせない。
・画面：くすんだ水色の空 #8db4b8 と、下から約17%が紺の海 #17324a。右側に、岩の土台を2つ。左上に題を太いゴシック62pxで2行、その下に「赤が、5票 多い。」と差を大きく書く。
・灯台：土台の上に、横長の紙（幅104px）を下から積む。紙の左右を1〜2pxずつずらし、10票ごとに濃い線を1本入れて、まとまりで数えられるようにする。いちばん上に、手すりとガラスのある灯りの部屋を1つのせる。部屋と土台は、票に数えない。
・動き：開いた時に0.3〜4.6秒で開票する。紙が左右から灯りの部屋の下へすべりこみ、部屋が押し上げられる。はじめはゆっくり、だんだん速く。途中で順位を1回入れかえる。
・多い方の灯りだけがつき、うす黄色の光の帯がゆっくり回る（9秒で1周）。同じ数なら、両方つける。灯りが何度もちらつかないよう、入れかえは0.8秒以上あける。
・開票後、多い方の上から差の枚数だけ（5枚）を明るい赤に変え、1枚ずつ11px横へずらして階段のように見せる。紙の厚さと灯台の高さは変えない。2本の高さの差は、点線と短い縦線でも示す。スマホでは、低い方の上のはしの高さに点線を1本だけ引き、そこから上に5枚が出ているように見せる。
・ボタンは「赤に1票」「白に1票」。本物の button で、それぞれの灯台の真下に置く。押したら、青い紙が1枚入り、灯りの部屋が小さくはねて、「あなた」の札が付く。差の文も書きかえ、読み上げにも伝える（aria-live）。
・色だけで分けない：左右の位置、票数、ボタンの言葉でも、どちらかが分かるようにする。
・スマホ：題は上、2本の灯台は左右に、ボタンは下に2つ並べる。
・動きを減らす設定では、開票が終わった1枚を出し、押した時もすぐに積む。
・入れない物：横棒のグラフ、パーセントだけの表示、紙ふぶき。`,
  code:`const paper = 3.2;                                  // 紙1枚の厚さ
const top = (side) => ground - votes[side] * paper; // 高さは、票数だけで決まる
function vote(side){
  votes[side]++;
  lamp[side].v = 360;                                // 灯りの部屋が、はねる（ばね）
  const d = votes.red - votes.white;
  leader = d === 0 ? 'both' : d > 0 ? 'red' : 'white';
  status.textContent = d ? \`\${d > 0 ? '赤' : '白'}が、\${Math.abs(d)}票多い。\` : '同じ数。';
}` });
NOTE.vote = { verify:'町と票数は架空です。見本では何回でも押せますが、本当の投票では、1人1回にする仕組みと、票を数える場所（サーバー）が別にいります。' };

/* ---------- 積ん読 ---------- 背のはば＝ページ数、色の高さ＝読んだ割合。だから、色の面積＝読んだページ数 */
IT.books = { name:'積ん読の棚：読んだ所まで、本の背に色がしみる', en:'How Much I Really Read', h:540, wide:true, tags:['面積', '割合', '本棚', '架空の数字'],
  init:(el) => data(el, 'books', 8.8, `
    <h3><span>買ったのは、十二冊。</span><span>読んだのは、三割七分。</span></h3>
    <p class="${P}-sr">去年買った本は12冊で4000ページ。読んだのは1480ページで、全体の37パーセントです。最後まで読んだのは、いちばん薄い1冊だけでした。架空の本棚です。</p>
    <div class="ti" aria-hidden="true"></div>
    <p class="lv" aria-hidden="true"><b>37</b>%</p>
    <p class="ft"><span class="nb x">背の厚さがページ数、</span><span class="nb y">色が読んだ所。</span><span class="nb">架空の本棚です。</span></p>
    <button type="button" aria-pressed="false">ならす</button>`, (S) => {
    const { g, w, h, nar, dpr, $, $$ } = S, C = { bg:'#e6e4ea', wood:'#b98a5e', paper:'#fffefb', ink:'#231f2b' };
    /* 題・ページ数・読んだページ・色 */
    const B = [['朝の市場を歩く', 300, 210, 0], ['石と水の庭', 420, 84, 1], ['はじめての統計', 380, 95, 2], ['猫は廊下で', 180, 180, 3], ['長い航海', 560, 112, 0], ['豆を煮る', 240, 192, 2], ['夜の気象台', 360, 90, 1], ['言葉の骨', 320, 64, 3], ['山小屋の帳面', 280, 238, 0], ['編み物の数学', 340, 51, 2], ['眠る都市', 390, 78, 1], ['手紙の書き方', 230, 86, 3]], INK = ['#23508f', '#1f6f5c', '#bb4630', '#7a3a5e'], TOT = sum(B.map(b => b[1])), RD = sum(B.map(b => b[2]));
    const gx = nar ? 14 : round(w * .045), L = nar ? h - 214 : w - gx * 2 - 78, k = L / TOT, Y = nar ? 122 : 176, H = nar ? w - gx * 2 : 294;   // k：1ページの厚さ。H：全部の本で同じ背の長さ
    S.chk = { '1ページの画素':k, 冊:B.length, 合計:[TOT, RD, RD / TOT], 棚の面積:L * H, 色の面積:sum(B.map(b => b[1] * k * H * b[2] / b[1])), ならした面積:L * H * RD / TOT };
    const X0 = nar ? H * RD / TOT + 9 : 0, fx = $('.ft .x'), fy = $('.ft .y');   // 題は、37%の高さに重ならない所へ
    const box = $('.ti'), T = B.map(([n]) => { const e = document.createElement('span'); e.textContent = n; box.append(e); return e; }), h3 = $$('h3 span'), lv = $('.lv'), btn = $('button'), pos = B.map((_, i) => sum(B.slice(0, i).map(b => b[1])) * k);
    B.forEach((b, i) => { const s = T[i].style, v = b[1] * k; if (nar){ s.left = gx + X0 + 'px'; s.top = Y + pos[i] + v / 2 + 'px'; } else { s.left = gx + pos[i] + v / 2 + 'px'; s.top = Y + 22 + 'px'; s.fontSize = clamp(v * .46, 15, min(24, (H * (1 - RD / TOT) - 34) / (b[0].length * 1.06))) + 'px'; } });
    let flat = 0, want = 0, hand = false; const lev = B.map(() => new Spring(0, .8, .42));
    btn.onclick = () => { S.skip(); hand = true; want = want ? 0 : 1; press(); if (S.rm){ flat = want; } S.redraw(); }; const press = () => { btn.setAttribute('aria-pressed', !!want); say(btn, want ? '1冊ずつに もどす' : 'ならす'); }; S.reset = () => { hand = false; want = flat = 0; press(); lev.forEach(l => l.x = l.v = 0); };
    const at = (i) => .6 + i * .22;
    S.tick = (dt, t) => { if (!hand && t > 6.3){ if (!want){ want = 1; press(); } } flat = damp(flat, want, 3.2, dt); if (abs(flat - want) < .002) flat = want; };
    /* 木の棚と、本の影 */
    const bg = sheet(w, h, dpr, (c) => { c.fillStyle = C.bg; c.fillRect(0, 0, w, h); if (!nar){ c.fillStyle = 'rgba(35,31,43,.10)'; c.fillRect(gx + 10, Y + 14, L + 6, H - 14); c.fillStyle = C.wood; c.fillRect(0, Y + H, w, 17); c.fillStyle = '#8f6540'; c.fillRect(0, Y + H + 17, w, 5); c.fillStyle = 'rgba(35,31,43,.10)'; c.fillRect(0, Y + H + 22, w, 9); c.fillStyle = 'rgba(80,45,15,.18)'; const q = rng(2); for (let i = 0; i < 34; i++) c.fillRect(q() * w, Y + H + 2 + q() * 13, 40 + q() * 150, 1); } else { c.fillStyle = 'rgba(35,31,43,.12)'; c.fillRect(gx + 5, Y + 8, H, L); c.fillStyle = C.wood; c.fillRect(0, Y + L, w, 9); c.fillStyle = '#8f6540'; c.fillRect(0, Y + L + 9, w, 3); } });
    const edge = (x, y, W2, H2, u, col, wob, t, i) => {   // 色の面。上のはしだけ、紙にしみるように、ほんの少しでこぼこ
      g.fillStyle = col; g.beginPath(); if (!nar){ const yy = y + H2 * (1 - u); g.moveTo(x, y + H2); for (let q = 0; q <= 10; q++) g.lineTo(x + W2 * q / 10, yy + sin(q * 2.1 + i * 3 + t * 3) * wob); g.lineTo(x + W2, y + H2); } else { const xx = x + H2 * u; g.moveTo(x, y); for (let q = 0; q <= 8; q++) g.lineTo(xx + sin(q * 2.1 + i * 3 + t * 3) * wob, y + W2 * q / 8); g.lineTo(x, y + W2); } g.fill(); };
    S.draw = (t) => {
      g.drawImage(bg, 0, 0, w, h); const e = ease.inOutCubic(clamp(flat)), mean = RD / TOT;
      B.forEach((b, i) => { const v = b[1] * k, u = pr(t, at(i), 1.1, ease.inOutQuad) * b[2] / b[1], uu = lerp(u, mean, e), x = nar ? gx : gx + pos[i], y = nar ? Y + pos[i] : Y, W2 = v, busy = (t > at(i) && t < at(i) + 1.1) || (flat > .01 && flat < .98 && !S.rm);
        g.fillStyle = C.paper; nar ? g.fillRect(x, y, H, W2) : g.fillRect(x, y, W2, H);
        edge(x, y, W2, H, uu, INK[b[3]], busy ? 2.2 : 0, t, i);
        /* 背の丸みと、本と本の境目 */
        const s = nar ? g.createLinearGradient(0, y, 0, y + W2) : g.createLinearGradient(x, 0, x + W2, 0); s.addColorStop(0, 'rgba(20,16,34,.34)'); s.addColorStop(.1, 'rgba(20,16,34,.05)'); s.addColorStop(.3, 'rgba(255,255,255,.20)'); s.addColorStop(.7, 'rgba(20,16,34,.02)'); s.addColorStop(1, 'rgba(20,16,34,.30)'); g.fillStyle = s; nar ? g.fillRect(x, y, H, W2) : g.fillRect(x, y, W2, H);
        g.fillStyle = 'rgba(35,31,43,.5)'; nar ? g.fillRect(x, y + W2 - .5, H, 1) : g.fillRect(x + W2 - .5, y, 1, H);
        /* 題は、色の上では白、紙の上では黒。1字の中で切りかわる */
        T[i].style.setProperty('--c', nar ? `${(uu * H - X0).toFixed(1)}px` : `${(H * (1 - uu) - 22).toFixed(1)}px`); });
      const a = e * sm(.9, 1, e); show(lv, a); if (a){ g.globalAlpha = a; g.fillStyle = C.ink; if (nar){ const x = gx + H * mean; g.fillRect(x - 1, Y - 13, 2, 13); } else { const y = Y + H * (1 - mean); g.fillRect(gx - 24, y - 1, 24, 2); g.fillRect(gx + L, y - 1, 13, 2); } g.globalAlpha = 1; }
      show(h3[0], 1); show(h3[1], hand ? 1 : pr(t, 7.4, .4)); say(fx, flat > .5 ? '色の広さはそのままで、' : '背の厚さがページ数、'); say(fy, flat > .5 ? '高さをそろえた。' : '色が読んだ所。'); show(btn, pr(t, 3.6, .3));
    };
    if (nar){ lv.style.left = gx + H * RD / TOT + 'px'; } else { lv.style.left = gx + L + 16 + 'px'; lv.style.top = Y + H * (1 - RD / TOT) + 'px'; btn.style.top = '52px'; }
  }) };

Object.assign(IT.books, {
  desc:'白い背の本が12冊、棚に並んでいます。左から順に、読んだ所まで色がしみ上がり、いちばん上まで染まるのは、いちばん薄い1冊だけです。背の厚さがページ数、色の高さが読んだ割合なので、色の広さが、そのまま読んだページ数になります。少しおいて、でこぼこの色が水のようにならされ、棚全体で同じ高さにそろい、棚の右（スマホでは上）に「37%」の印が付きます。下の説明も「色の広さはそのままで、高さをそろえた。」に変わります。ボタンで、1冊ずつの姿ともう一度くらべられます。学習の進み具合・工事の進み・貯金の目標など、「大きさのちがう物を合わせて、全部でどのくらいか」を伝えたい画面に向きます。',
  recipe:[['面積の決まり', '背の厚さ＝ページ数×約0.2px、色の高さ＝294px×読んだ割合。色の面積の合計が、読んだ1480ページ分'], ['数（架空）', '12冊・4000ページ。読んだのは1480ページ＝37%'], ['しみる時間', '0.6秒から0.22秒おきに1冊ずつ。1冊1.1秒。動いている間だけ、上のはしを2pxゆらす'], ['ならす', '1冊ずつの姿を2秒ほど止めて見せ、6.3秒から約1.2秒で、どの本も37%の高さへ。色の面積の合計は変わらない'], ['題の字', '紙の上では黒、色の上では白。1字の途中でも、境目で切りかわる'], ['文字の比', '題47px、「37」52px、背の字15〜24px（背の厚さと題の長さに合わせ、37%の高さより上に収める）、説明13px'], ['色', '地 #e6e4ea、棚 #b98a5e、インク 藍 #23508f・緑 #1f6f5c・れんが #bb4630・赤紫 #7a3a5e']],
  reduce:'ならし終わって「37%」の印が出た1枚で止めます。ボタンでは、動かずに切りかわります。',
  prompt:`買った本と、本当に読んだ量をくらべる、本棚の画面を作ってください。題は「買ったのは、十二冊。読んだのは、三割七分。」です。

・数（架空）：12冊のページ数と、読んだページ数。合計4000ページのうち、読んだのは1480ページ（37%）。画面に「架空の本棚です」と書く。
・画面：うすい藤色がかった灰色 #e6e4ea の地。左上に題を明朝47pxで2行。下に木の棚を横いっぱいに通し、白い背の本を12冊、すきまなく並べる。
・本の背：高さは全部同じ（294px）。厚さはページ数に比例させる。題を縦書きの明朝で入れ、字の大きさは厚さに合わせる。37%の高さより上に収め、そろえた後の色の境目が題を切らないようにする。
・読んだ所までの色は「背の高さ × 読んだページ ÷ その本のページ」。こうすると、色の広さが読んだページ数と同じ割合になる。インクは、藍・緑・れんが・赤紫の4色。
・題の字は、色のしみた所だけ白、紙の所は黒にする。
・動きの順番：
 1) 0.6秒から0.22秒おきに、左の本から順に、下から色がしみ上がる（1冊1.1秒）。動いている間は、上のはしを少しだけ波うたせる。
 2) 全部しみたら2秒ほど止めて、1冊ずつのちがいを見せる。
 3) 6.3秒から、色の高さが水のようにならされ、全部の本で37%にそろう。色の広さの合計は変えない。
 4) そろった高さの印を、本の外だけに引き、棚の右（スマホでは上）に「37%」と大きく書く。本の題には線を重ねない。題の2行目を出し、下の説明を「色の広さはそのままで、高さをそろえた。」に変える。
・右上に「ならす」のボタン。もう一度押すと、1冊ずつの高さにもどる。
・スマホ：本を横にたおして、上から下へ積む。色は左から右へのび、題は37%の位置より右に書く。ボタンは下に横いっぱい。
・動きを減らす設定では、ならし終わった1枚を出す。
・入れない物：本ごとのパーセントの数字の列、星の評価、本が落ちてくる動き。`,
  code:`const w = book.pages * scale;                 // 背の厚さ＝ページ数
const own = book.read / book.pages;           // その本の、読んだ割合
const all = totalRead / totalPages;           // 棚全体の割合（0.37）
const u = lerp(own, all, level);              // level：0＝1冊ずつ、1＝ならした高さ
g.fillRect(x, shelfY - H * u, w, H * u);      // 面積 w × H × u の合計は、いつも同じ
title.style.setProperty('--c', H * (1 - u) + 'px');   // 字の色が変わる高さ` });
NOTE.books = { verify:'本の題・ページ数・読んだ量は、すべて架空です。ならす前と後で、色の面積の合計が同じになることを計算で確かめました。' };

/* ---------- 卒業写真 ---------- 人の数を、グラフにせず、集合写真の人数のまま見せる */
IT.photo = { name:'島の小学校の卒業写真：48人が、ひとりになるまで', en:'Class of One', h:540, wide:true, tags:['人数', '年の移り', '写真', '架空の数字'],
  init:(el) => data(el, 'photo', 9, `
    <h3>島の小学校、<span class="nb">卒業写真。</span></h3>
    <p class="ls" aria-hidden="true"><span class="nb">1964年は、48人。</span><span class="nb">2024年は、ひとり。</span></p>
    <div class="tr" aria-hidden="true">${[48, 31, 19, 11, 6, 3, 1].map((n, i) => `<p><small>${1964 + i * 10}年</small> <b>${n}</b>人</p>`).join('')}</div>
    <p class="${P}-sr">架空の島の小学校の卒業生は、1964年の48人から、31人、19人、11人、6人、3人とへり、2024年はひとりになりました。</p>
    <p class="n" aria-hidden="true"><b>48</b>人</p>
    <div class="sl"><label for="ID">写した年</label><input type="range" id="ID" min="0" max="6" step="1" value="0"><output for="ID">1964年</output></div>
    <p class="ft"><span class="nb">写真の中の子どもの数が、</span><span class="nb">その年の人数。</span><span class="nb">架空の島です。</span></p>`.replaceAll('ID', 'mx-u-data-ph' + (photoId++)), (S) => {
    const { g, w, h, nar, dpr, $, $$ } = S, Y = [[1964, 48], [1974, 31], [1984, 19], [1994, 11], [2004, 6], [2014, 3], [2024, 1]];
    const ROW = nar ? [[8, 8, 8, 8, 8, 8], [7, 8, 8, 8], [6, 6, 7], [5, 6], [6], [3], [1]] : [[12, 12, 12, 12], [10, 11, 10], [9, 10], [5, 6], [6], [3], [1]];   // 前の列から
    const B = nar ? 7 : 11, PW = nar ? w - 28 : w - 118, PH = nar ? 372 : 398, px = nar ? 14 : 42, py = nar ? 14 : 24, FS = .33, W = PW - B * 2, H = PH - B * 2, z = nar ? .56 : 1, dx = W / (nar ? 8.6 : 13), dy = nar ? 29 : 44, gy = H - (nar ? 26 : 34), PWb = PW, PHb = PH, Bb = B, zb = z, dxb = dx, dyb = dy, gyb = gy, ROWb = ROW, Db = min(dpr, 1.6);
    /* 終わりの並べ方。広い画面は3列の格子（写真の空と下のはしを切って、縮める）。スマホは、写真を「子どもが立っている所」だけに切って縦に積む。どちらも、7枚の子どもの大きさは同じ */
    const CUT = [[12, 12, 12, 12], [10, 11, 10], [9, 10], [11], [6], [3], [1]], cz = .222, cw = w - 28 - 44, cdy = 14, ch = (k) => 42 + (CUT[k].length - 1) * cdy, cy = (k) => 12 + sum(CUT.slice(0, k).map((_, i) => ch(i) + 2));
    const cell = (k) => nar ? [14, cy(k), cw, ch(k)] : [px + (k % 3) * (PW - W * FS - 6) / 2, 14 + floor(k / 3) * 137, W * FS + 6, (H - 52) * FS + 6], face = {}; let FQ;
    S.chk = { 人数:Y.map(y => y[1]), 描いた数:ROW.map(sum) };
    const SAT = [0, .06, .42, .6, .78, .92, 1], SEP = [1, .8, .34, .18, .06, 0, 0];
    /* 1枚の写真。古いほど、色がなくて茶色い */
    const make = (k, cut) => { const PW = cut ? cw : PWb, PH = cut ? ch(k) : PHb, B = cut ? 2 : Bb, W = PW - B * 2, H = PH - B * 2, z = cut ? cz : zb, dx = cut ? W / 12.3 : dxb, dy = cut ? cdy : dyb, gy = cut ? H - 5 : gyb, ROW = cut ? CUT : ROWb, D = cut ? min(dpr, 3) : Db; FQ = face[k + (cut ? 'c' : '')] = []; return sheet(PW, PH, D, (c) => {
      const T = (x) => { const v = [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), l = v[0] * .3 + v[1] * .59 + v[2] * .11, se = [l * 1.02 + 16, l * .93 + 11, l * .78 + 5], s = SAT[k], p = SEP[k]; return `rgb(${v.map((q, i) => round(clamp(lerp(lerp(l, q, s), lerp(se[i], q, s * .5), p), 0, 255))).join(',')})`; }, F = (x) => { c.fillStyle = T(x); }, r = rng(40 + k);
      c.fillStyle = k < 3 ? '#f3ead6' : '#fbfaf6'; c.fillRect(0, 0, PW, PH); c.save(); c.beginPath(); c.rect(B, B, W, H); c.clip(); c.translate(B, B);
      if (!cut){
      /* 空・海・山 */
      const q = c.createLinearGradient(0, 0, 0, H * .5); q.addColorStop(0, T('#9cc7dc')); q.addColorStop(1, T('#dcebea')); c.fillStyle = q; c.fillRect(0, 0, W, H); F('#5f93a6'); c.fillRect(0, H * .43, W, H * .57); F('#7d9b78'); c.beginPath(); c.moveTo(W * .74, H * .5); c.quadraticCurveTo(W * .84, H * .2, W * .93, H * .27); c.quadraticCurveTo(W * 1.02, H * .3, W * 1.1, H * .5); c.fill();
      /* 木の校舎 */
      const bx = nar ? -W * .1 : W * .07, bw = nar ? W * 1.02 : W * .66, by = H * (nar ? .14 : .17), bh = gy - by - 6; F('#54473f'); c.beginPath(); c.moveTo(bx - 16, by + 6); c.lineTo(bx + 14, by - H * .1); c.lineTo(bx + bw - 14, by - H * .1); c.lineTo(bx + bw + 16, by + 6); c.fill(); F('#b99a78'); c.fillRect(bx, by, bw, bh); c.strokeStyle = 'rgba(60,40,25,.20)'; c.lineWidth = 1; for (let y = by + 9; y < by + bh; y += 9){ c.beginPath(); c.moveTo(bx, y); c.lineTo(bx + bw, y); c.stroke(); }
      const nw = nar ? 5 : 8, ww = bw / nw; for (let i = 0; i < nw; i++) for (let j = 0; j < 2; j++){ const x = bx + ww * (i + .17), y = by + H * .055 + j * H * .25, a = ww * .66, b = H * .15; F('#f2ead8'); c.fillRect(x - 3, y - 3, a + 6, b + 6); F('#4d6a74'); c.fillRect(x, y, a, b); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(x, y + b); c.lineTo(x + a * .5, y); c.lineTo(x + a * .8, y); c.lineTo(x + a * .3, y + b); c.fill(); c.strokeStyle = T('#f2ead8'); c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + a / 2, y); c.lineTo(x + a / 2, y + b); c.moveTo(x, y + b / 2); c.lineTo(x + a, y + b / 2); c.stroke(); }
      const ck = bx + bw / 2; F('#f7f2e4'); c.beginPath(); c.arc(ck, by - H * .035, H * .042, 0, TAU); c.fill(); c.strokeStyle = T('#2e2825'); c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(ck, by - H * .035); c.lineTo(ck, by - H * .063); c.moveTo(ck, by - H * .035); c.lineTo(ck + H * .018, by - H * .025); c.stroke();
      /* 桜 */
      if (nar){ c.strokeStyle = T('#5b463c'); c.lineWidth = 3; c.beginPath(); c.moveTo(W * 1.02, H * .05); c.quadraticCurveTo(W * .86, H * .05, W * .72, H * .11); c.stroke(); for (let i = 0; i < 34; i++){ F(['#f0b9c3', '#f6d0d6', '#e8a5b3'][i % 3]); const a = r() * TAU, d = sqrt(r()); c.beginPath(); c.arc(W * .9 + cos(a) * d * W * .2, H * .075 + sin(a) * d * H * .06, 5 + r() * 7, 0, TAU); c.fill(); } }
      if (!nar){ F('#5b463c'); c.beginPath(); c.moveTo(W * .885, gy); c.quadraticCurveTo(W * .895, H * .5, W * .87, H * .32); c.lineTo(W * .892, H * .32); c.quadraticCurveTo(W * .915, H * .5, W * .912, gy); c.fill(); for (let i = 0; i < 60; i++){ F(['#f0b9c3', '#f6d0d6', '#e8a5b3'][i % 3]); const a = r() * TAU, d = sqrt(r()); c.beginPath(); c.arc(W * .885 + cos(a) * d * W * .105, H * .25 + sin(a) * d * H * .19, 9 + r() * 15, 0, TAU); c.fill(); } }
      }
      if (!cut){ F('#cdb992'); c.fillRect(0, gy - 8, W, H); } c.fillStyle = 'rgba(80,55,30,.10)'; for (let i = 0; i < 70; i++) c.fillRect(r() * W, gy + r() * (H - gy), 20 + r() * 50, 1.5);
      /* ひな段。上の面は明るく、前の面は暗い板。上の段ほど、はばがせまい。人が減っても、段はそのまま */
      if (cut){ F('#b99a78'); c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(60,40,25,.2)'; c.lineWidth = 1; for (let y = 4; y < H; y += 6){ c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } F('#cdb992'); c.fillRect(0, gy - 7, W, 20); }
      const tiers = (cut ? ROW[k] : ROW[0]).length - 1; for (let i = tiers; i >= 1; i--){ const y = gy - 12 * z - i * dy, tw = min(W, dx * (ROW[0][0] + .15) + (tiers - i) * 18 * z), x = W / 2 - tw / 2, tp = dy * .36, e = y + tp * .62; F('#e3cba0'); c.fillRect(x, y - tp * .38, tw, tp); F('#7d5c3b'); c.fillRect(x, e, tw, dy - tp * .6); c.fillStyle = 'rgba(25,12,4,.34)'; c.fillRect(x, e, tw, dy * .12); c.fillStyle = 'rgba(25,12,4,.3)'; for (let q = 1; q < 12; q++) c.fillRect(x + tw * q / 12, e, max(.5, 1.6 * z), dy - tp * .6); F('#f3e2bf'); c.fillRect(x, e - 2.2 * z, tw, 2.2 * z); }
      let kn = 0; const kid = (x, y) => { const r = rng(900 + k * 60 + kn++), s = z * (cut ? .94 + r() * .12 : .9 + r() * .2), lean = (r() - .5) * .07, nap = k < 5 && r() < .09, girl = r() < .5, old = k < 3; FQ.push([x + sin(lean) * 113 * s + B, y - cos(lean) * 113 * s + B, 16 * s]); c.save(); c.translate(x, y); c.rotate(lean); c.scale(s, s); const skin = T(['#f0c8a4', '#e8b890', '#f4d2b2'][floor(r() * 3)]), hair = T(k > 4 && r() < .4 ? '#4a332a' : '#26201f'), top = T(k === 6 ? '#e2452c' : old ? (girl ? '#2c3a5a' : '#2a2b33') : ['#c8502f', '#2f6f9f', '#dfa436', '#5b8a5c', '#8b5573', '#e6dfd0', '#3c4a66'][floor(r() * 7)]), bot = T(old ? '#2a2b33' : ['#3a4256', '#6a5a4c', '#2f2f38'][floor(r() * 3)]);
        c.fillStyle = 'rgba(40,20,10,.22)'; c.beginPath(); c.ellipse(5, 1, 25, 5, 0, 0, TAU); c.fill();
        c.fillStyle = girl ? skin : bot; c.fillRect(-12, -42, 10, 40); c.fillRect(2, -42, 10, 40); c.fillStyle = T('#f4f0e6'); c.fillRect(-12, -14, 10, 10); c.fillRect(2, -14, 10, 10); c.fillStyle = T('#2e2623'); c.beginPath(); c.roundRect(-15, -6, 13, 7, 3); c.roundRect(2, -6, 13, 7, 3); c.fill();
        if (girl){ c.fillStyle = bot; c.beginPath(); c.moveTo(-15, -62); c.lineTo(15, -62); c.lineTo(21, -30); c.lineTo(-21, -30); c.fill(); } else { c.fillStyle = bot; c.fillRect(-14, -60, 28, 22); }
        c.fillStyle = top; c.beginPath(); c.moveTo(-9, -99); c.quadraticCurveTo(-20, -98, -23, -84); c.lineTo(-26, -52); c.lineTo(-17, -50); c.lineTo(-15, -74); c.lineTo(-15, -54); c.lineTo(15, -54); c.lineTo(15, -74); c.lineTo(17, -50); c.lineTo(26, -52); c.lineTo(23, -84); c.quadraticCurveTo(20, -98, 9, -99); c.fill(); c.fillStyle = skin; c.beginPath(); c.arc(-21.5, -49, 4.6, 0, TAU); c.arc(21.5, -49, 4.6, 0, TAU); c.fill();
        if (old){ c.fillStyle = T('#f4f0e6'); if (girl){ c.beginPath(); c.moveTo(-13, -98); c.lineTo(13, -98); c.lineTo(3, -84); c.lineTo(-3, -84); c.fill(); c.fillStyle = T('#b3402f'); c.beginPath(); c.moveTo(-3, -86); c.lineTo(3, -86); c.lineTo(5, -72); c.lineTo(-5, -72); c.fill(); } else { c.fillRect(-7, -100, 14, 3); c.fillStyle = T('#d9b45a'); for (let i = 0; i < 4; i++) c.fillRect(-1.5, -92 + i * 10, 3, 3); } }
        c.fillStyle = skin; c.fillRect(-5, -106, 10, 10);
        if (girl){ c.fillStyle = hair; c.beginPath(); c.arc(0, -119, 19.5, 0, TAU); c.fill(); c.fillRect(-19.5, -119, 39, r() < .5 ? 15 : 22); }
        c.fillStyle = skin; c.beginPath(); c.ellipse(0, -117, 15.5, 16.5, 0, 0, TAU); c.fill(); c.fillStyle = hair; c.beginPath(); c.arc(0, -119, 18, PI, 0); if (girl) c.quadraticCurveTo(0, -121, -18, -117); else if (r() < .5) c.quadraticCurveTo(6, -131, -18, -123); else c.quadraticCurveTo(0, -127, -18, -119); c.fill();
        c.fillStyle = c.strokeStyle = T('#2b201d'); if (nap){ c.lineWidth = 1.4; for (const e of [-5.6, 5.6]){ c.beginPath(); c.arc(e, -116, 2.4, .3, PI - .3); c.stroke(); } } else { c.beginPath(); c.arc(-5.6, -115, 1.7, 0, TAU); c.arc(5.6, -115, 1.7, 0, TAU); c.fill(); } c.strokeStyle = T('#8a4a38'); c.lineWidth = 1.5; c.beginPath(); c.arc(0, -111.5, 4, .25, PI - .25); c.stroke();
        if (k === 6){ c.fillStyle = '#4f8a55'; c.fillRect(9.4, -80, 2, 10); c.fillStyle = '#f6c62f'; for (let i = 0; i < 6; i++){ c.beginPath(); c.arc(10.4 + cos(i * TAU / 6) * 3.6, -82 + sin(i * TAU / 6) * 3.6, 2.7, 0, TAU); c.fill(); } c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(10.4, -82, 2.2, 0, TAU); c.fill(); c.fillStyle = '#2e2825'; c.save(); c.translate(-22, -50); c.rotate(-.12); c.fillRect(-4, -32, 8, 42); c.fillStyle = '#d9b45a'; c.fillRect(-4, -20, 8, 3); c.restore(); }   // 胸の花と、卒業証書の筒
        c.restore(); };
      const R = ROW[k]; for (let j = R.length - 1; j >= 0; j--) for (let i = 0; i < R[j]; i++) kid(W / 2 + (i - (R[j] - 1) / 2) * dx + (R.length > 1 ? (j % 2 ? 1 : -1) * dx * (nar ? .1 : .15) : 0) + (r() - .5) * 4 * z, gy - (j ? 12 * z + j * dy - 4 * z : -9 * z));
      /* 古い写真ほど、四すみが暗い */
      const v = c.createRadialGradient(W / 2, H * .5, H * .5, W / 2, H * .5, W * .62); v.addColorStop(0, 'rgba(50,25,8,0)'); v.addColorStop(1, `rgba(50,25,8,${[.42, .34, .24, .16, .1, .06, .03][k]})`); c.fillStyle = v; if (!cut) c.fillRect(0, 0, W, H); c.restore(); }); };
    const pic = [], get = (k) => pic[k] || (pic[k] = make(k)), cuts = [], getC = (k) => cuts[k] || (cuts[k] = make(k, true)), rot = [-.012, .010, -.007, .013, -.010, .007, 0], AT = [-9, 1.4, 2.4, 3.4, 4.4, 5.4, 6.5];
    const num = $('.n b'), sl = $('input'), out = $('output'), h3 = $('h3'), ls = $('.ls'), tr = $$('.tr p'); let cur = 0, at = -9, hand = false, down = -1;
    const go = (k) => { if (k === cur) return; at = k > cur ? S.T : -9; cur = k; sl.value = k; label(); }, label = () => { say(out, Y[cur][0] + '年'); sl.setAttribute('aria-valuetext', `${Y[cur][0]}年、${Y[cur][1]}人`); say(num, String(Y[cur][1])); }; label();
    sl.oninput = () => { if (S.T < S.end) S.T = S.end; hand = true; go(+sl.value); S.redraw(); }; S.reset = () => { hand = false; cur = 0; at = -9; sl.value = 0; label(); };
    S.tick = (dt, t) => { if (hand) return; let k = 0; for (let i = 1; i < 7; i++) if (t >= AT[i]) k = i; if (k > cur) go(k); };
    const cloth = sheet(w, h, dpr, (c) => { c.fillStyle = '#5e352b'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,220,190,.045)'; for (let x = 0; x < w; x += 4) c.fillRect(x, 0, 1.4, h); c.fillStyle = 'rgba(20,5,0,.07)'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1.4); });
    /* f：0＝重ねた山、1＝全部を並べた形。7枚とも、全員が見える */
    tr.forEach((e, i) => { const [x, y, a, b] = cell(i); e.style.left = nar ? x + a + 5 + 'px' : x + 'px'; e.style.top = nar ? y + b / 2 - 16 + 'px' : y + b + 1 + 'px'; });
    const shade = (x, y, a, b, o) => { g.fillStyle = 'rgba(25,6,0,.34)'; g.fillRect(x, y + o, a + o * .6, b); };
    const lay = (k, u, f) => { const p = get(k), e = ease.outCubic(u), q = nar ? 0 : ease.inOutCubic(clamp(f * 1.3 - k * .05)), [x, y, a, b] = cell(k), z2 = lerp(1, FS, q), bd = lerp(B, 3 / FS, q), hh = H - 52 * q, A = W + bd * 2, C = hh + bd * 2, dp = p.width / PW; g.save(); g.globalAlpha = nar ? clamp(1 - f * 2.6) : min(1, u * 20); g.translate(lerp(px + PW / 2, x + a / 2, q) + (1 - e) * w * -.05, lerp(py + PH / 2, y + b / 2, q) - (1 - e) * h * .5); g.rotate(rot[k] * (1 - q) + (1 - e) * .16); g.scale(z2 * (1 + (1 - e) * .1), z2 * (1 + (1 - e) * .1)); shade(-A / 2, -C / 2, A, C, (4 + (1 - e) * 26) / z2); g.fillStyle = k < 3 ? '#f3ead6' : '#fbfaf6'; g.fillRect(-A / 2, -C / 2, A, C); g.drawImage(p, B * dp, (B + 44 * q) * dp, W * dp, hh * dp, -W / 2, -hh / 2, W, hh); g.restore(); };
    const strip = (k, f) => { const u = ease.outCubic(clamp(f * 2 - .6 - k * .06)); if (u <= 0) return; const [x, y, a, b] = cell(k); g.save(); g.globalAlpha = u; g.translate(0, (1 - u) * 40); shade(x, y, a, b, 2); g.drawImage(getC(k), x, y, a, b); g.restore(); };
    S.faces = (k) => { const [x, y] = cell(k); nar ? getC(k) : get(k); return face[k + (nar ? 'c' : '')].map(([u, v, r]) => nar ? [x + u, y + v, r] : [x + 3 + (u - B) * FS, y + 3 + (v - B - 44) * FS, r * FS]); };   // 点検用：終わりの1枚での、顔の場所
    S.draw = (t) => {
      const u = S.rm && !(at > .1 && S.T < S.end) ? 1 : clamp((t - at) / .5), f = hand || (S.rm && t >= S.end) ? 1 : clamp(t - 7.4); g.drawImage(cloth, 0, 0, w, h);
      if (!nar || f < .6){ for (let k = f > 0 && !nar ? 0 : max(0, cur - 2); k < cur; k++) lay(k, 1, f); lay(cur, f ? 1 : u, f); } if (nar && f) for (let k = 0; k <= cur; k++) strip(k, f);
      if (cur < 6 && t < 7 && u >= 1 && t > .2) get(cur + 1); if (nar && t < 7.4 && u >= 1 && t > .4) getC(cur);   // 次の写真は、止まっている間に焼いておく
      tr.forEach((e, i) => show(e, i <= cur ? sm(.75, 1, f) : 0)); show(ls, cur !== 6 ? 0 : S.rm && t >= S.end ? 1 : hand ? pr(t, at + .4, .3) : pr(t, 8.3, .4)); };
  }) };

Object.assign(IT.photo, {
  desc:'ある島の小学校の卒業写真が、10年おきに1枚ずつ重なっていきます。1964年は48人がぎっしり並び、31人、19人、11人と減って、2024年はひとりだけです。最後に、重なった7枚が小さくなってならび、7枚の子どもが全員見える1枚で終わります。それぞれに「1964年 48人」のように年と人数が付きます。人数をグラフにせず、写真の中の子どもの数でそのまま見せます。ひな段の大きさと、子どもの大きさは変えないので、だれも立っていない段の広さが目に残ります。スマホの終わりでは、写真を子どもの立っている所だけに細長く切って、縦に7枚積みます。人が多い年ほど、帯が太くなります。写真の色も、茶色い白黒から今の色へ少しずつ変わります。つまみを動かすと、好きな年にもどれます。地域の記録・ドキュメンタリー・寄付や移住の案内など、「へった」ことを静かに伝えたいサイトや映像に向きます。',
  recipe:[['数（架空）', '1964年から10年おきに 48・31・19・11・6・3・1人。絵の子どもの数も同じ'], ['変えない物', 'ひな段、校舎、子どもの大きさ（1人ずつの差は前後10%まで。体のかたむきと、目をつぶった子を少しまぜる）'], ['写真が落ちる動き', '上から0.5秒。少し大きく、ななめから、かたむき1度以内に落ち着く'], ['間', '1.4秒から1秒おき。最後の1枚だけ1.1秒あける'], ['ならぶ終わり', '7.4秒から1秒。写真を33%に縮め、3列×3段にならべる（1000pxの画面）。どの写真も同じ縮め方なので、子どもの大きさは7枚で同じ。8.3秒に、空いた2ます分へ「1964年は、48人。2024年は、ひとり。」'], ['ひな段', '上の面は明るい木 #e3cba0、前の面は暗い板 #7d5c3b。上の段ほど、はばをせまくする'], ['写真の色', '茶色の白黒 → 色のうすい写真 → 今の色。四すみの暗さも年ごとに弱く'], ['文字の比', '人数102px、最後の文38px、題23px（縦書き）、ならべた写真の人数20px、説明13px'], ['色', '布の地 #5e352b、文字 #fbf3e4、つまみと胸の花 #f6c62f、最後の服 #e2452c']],
  reduce:'7枚がならび、全員と7つの人数が見える1枚で止めます。つまみを動かすと、写真が落ちる動きなしで、すぐにかわります。',
  prompt:`島の小学校の卒業生が減っていくことを、グラフを使わず、卒業写真で伝える画面を作ってください。題は「島の小学校、卒業写真。」です。

・数（架空）：1964年48人、1974年31人、1984年19人、1994年11人、2004年6人、2014年3人、2024年1人。写真の中の子どもの絵を、必ずこの数だけ描く。画面に「架空の島です」と書く。
・画面：こげ茶の布 #5e352b の上に、白いふちの横長の写真を大きく1枚。右に題を縦書きの明朝23px。左下に「48人」を102pxで、右下に年を選ぶつまみを置く。
・写真の中：木の校舎、丸い時計、桜、海。手前に木のひな段。上の面を明るく、前の面を暗くぬり、上の段ほどはばをせまくして、へいではなく段だと分かるようにする。前の列から順に子どもを並べ、後ろの列の顔が前の子にかくれないよう、列ごとに少し横へずらす。
・人が減っても、ひな段・校舎・子どもの大きさは変えない。空いた段をそのまま見せる。
・写真の古さ：1964年は茶色い白黒で、四すみが暗い。年が進むほど色がつき、2024年は今の色。古い年は制服、新しい年は色のちがう服。
・動きの順番：
 1) 1964年の写真から始める。
 2) 1.4秒から1秒おきに、次の年の写真が上から落ちて重なる（0.5秒で、すっと止まる）。人数と年も同時にかえる。
 3) 最後の2024年だけ少し長く待ってから落とす。胸に黄色い花を付けた子がひとり。
 4) 7.4秒から、重なった7枚を全部同じ割合で縮めながら、3列×3段の格子にならべる。1枚も重ねず、全員の顔が見えるようにする。写真の下に「1964年 48人」「1974年 31人」と年と人数を書く。空いた2ます分に「1964年は、48人。2024年は、ひとり。」と大きく出して止まる。最後の1枚だけを見ても、減ったことが分かるようにする。
・つまみは本物の input type="range"。7つの年で止まり、「1984年、19人」と読み上げる。選んだ年までの写真と人数を、ならべたまま見せる。
・スマホ：写真は縦長にして、ひな段を5段にする。題・人数・つまみは写真の下に、上から順に置く。終わりは、写真を「子どもが立っている所」だけに切り、1列12人までで並べ直して、縦に7枚積む。子どもの大きさは7枚で同じにし、右に年と人数を書く。
・動きを減らす設定では、7枚をならべた形を出し、つまみでは落ちる動きなしで切りかえる。
・入れない物：折れ線グラフ、減った割合の％、泣いている顔、暗い音楽。`,
  code:`const years = [[1964, 48], [1974, 31], [1984, 19], [1994, 11], [2004, 6], [2014, 3], [2024, 1]];
const rows  = [[12,12,12,12], [10,11,10], [9,10], [5,6], [6], [3], [1]];   // 前の列から。合計＝人数
rows[k].forEach((n, row) => {
  for (let i = 0; i < n; i++) drawKid(center + (i - (n - 1) / 2) * gap, floor - row * step);
});
range.oninput = () => {
  show(+range.value);                                        // その年の写真を、上に重ねる
  range.setAttribute('aria-valuetext', \`\${year}年、\${count}人\`);
};` });
NOTE.photo = { verify:'島・学校・人数は架空です。写真はすべてコードで描いた絵で、本物の写真や人物は使っていません。絵の子どもの数が書いた人数と同じになること、終わりの1枚で全員の顔が見えることを、広い画面とスマホで数えて確かめました。' };

/* ---------- 地球の水 ---------- 画面の広さ＝地球の水ぜんぶ。淡水も、川や湖も、その画素数の割合で描く */
IT.water = { name:'地球の水：画面いっぱいの海と、川や湖のひと粒', en:'All the Water on Earth', h:540, wide:true, tags:['面積', '割合', '拡大', '本当の数字'],
  init:(el) => data(el, 'water', 7.4, `
    <h3><span>この画面が、</span><span>地球の水 ぜんぶ。</span></h3>
    <p class="${P}-sr">地球の水のうち、97.47パーセントは塩水で、ほとんどが海です。淡水は2.53パーセント。その多くは氷で、川や湖などの水は、全体の約0.01パーセントしかありません。国土交通省の資料の数です。</p>
    <p class="l sea"><b>97.47</b>%<span>塩水（ほとんどが海）</span></p>
    <p class="l fr"><span>淡水</span> <b>2.53</b>%</p>
    <p class="l ice"><b>1.76</b>%<span>氷河など</span></p>
    <p class="l gr"><b>0.76</b>%<span>地下水</span></p>
    <p class="l rv"><b><small>約</small>0.01</b>%<span>川や湖など</span></p>
    <p class="mg" aria-hidden="true"></p>
    <p class="ls"><span class="nb">川や湖などは、</span><span class="nb">この点。</span></p>
    <p class="ft"><span class="nb">虫めがねの外は、</span><span class="nb">形の広さが水の量の割合。</span><span class="nb">数：国土交通省の資料</span></p>`, (S) => {
    const { g, w, h, nar, dpr, $ } = S, C = { sea:'#00737a', line:'#3fa6a8', ice:'#f2fbfa', gr:'#a9dcd6', dot:'#ff5a36' }, Z = 7;
    const PC = { fr:2.53, ice:1.76, gr:.76, rv:.01 }, A = (p) => w * h * p / 100;   // 画面の画素数 × 割合 ＝ 描く広さ
    const area = (p) => abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0)) / 2;
    const unit = (p) => { const k = 1 / sqrt(area(p)), cx = sum(p.map(q => q[0])) / p.length, cy = sum(p.map(q => q[1])) / p.length; return p.map(([x, y]) => [(x - cx) * k, (y - cy) * k]); };   // 広さ1の形にそろえる
    const drop = unit(Array.from({ length:72 }, (_, i) => { const a = i / 72 * TAU; return [sin(a) * pow(sin(a / 2), 1.5), -cos(a)]; }));
    const berg = unit([[-52, 12], [-38, -20], [-22, -28], [-10, -58], [6, -66], [18, -40], [30, -34], [44, -6], [56, 10], [40, 40], [18, 58], [-8, 70], [-30, 44]]);
    const rock = unit([[-50, -40], [50, -40], [50, 40], [-50, 40]]);
    const path = (c, p, x, y, k) => { c.beginPath(); p.forEach(([a, b], i) => i ? c.lineTo(x + a * k, y + b * k) : c.moveTo(x + a * k, y + b * k)); c.closePath(); };
    const pos = nar ? { fr:[w * .5, 316], ice:[w * .21, 322], gr:[w * .54, 328], rv:[w * .83, 332], lens:[w * .84, 440] } : { fr:[520, 300], ice:[452, 306], gr:[612, 312], rv:[722, 318], lens:[862, 326] }; pos.R = sqrt(A(PC.ice) / PI) * .93;   // 虫めがねの丸は、氷の広さより小さくする
    S.chk = { 画面の画素:w * h, 割合:PC, 広さ:{ 淡水:area(drop) * A(PC.fr), 氷:area(berg) * A(PC.ice), 地下水:area(rock) * A(PC.gr), 川や湖:area(drop) * A(PC.rv) } };
    const L = (q) => $('.' + q), lab = (e, x, y) => { e.style.left = x + 'px'; e.style.top = y + 'px'; }, side = sqrt(A(PC.gr));
    const by = nar ? 232 : pos.ice[1] + 76; lab(L('ice'), pos.ice[0], by); lab(L('gr'), pos.gr[0], by); lab(L('rv'), pos.rv[0], by); const fx = nar ? 14 : 392, fy = nar ? 199 : 452, br = nar ? [14, w * .83 + 32, 227, 5] : [392, 776, 447, -6];   // 3つをくくる線と「淡水 2.53%」
    say(L('mg'), `ここだけ、長さ${Z}倍`); lab(L('mg'), min(pos.lens[0], w - 8 - L('mg').offsetWidth / 2), pos.lens[1] + pos.R + (nar ? 20 : 26)); if (nar){ L('ls').style.right = w - pos.rv[0] + 30 + 'px'; L('ls').style.top = '360px'; } else lab(L('ls'), pos.rv[0], 232); const h3 = $('h3'), fe = L('fr'), fw = fe.offsetWidth;
    /* 海：上から見た波の線 */
    const N = nar ? 26 : 24, wave = (c, t, ox, oy, z) => { c.strokeStyle = C.line; c.lineWidth = z > 1 ? 1.6 : 1; for (let i = -1; i <= N; i++){ const y0 = (i + .5) * h / N; c.globalAlpha = .22 + .2 * sin(i * 1.7 + 1); c.beginPath(); for (let x = -10; x <= w + 14; x += 14){ const y = y0 + sin(x * .013 + i * .8 + t * .5) * 5 + sin(x * .031 - i * 1.3 - t * .7) * 2.4; x < 0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); } c.globalAlpha = 1; };
    const ice = (x, y, k) => { path(g, berg, x, y, k); g.fillStyle = C.ice; g.fill(); const q = (...n) => { g.beginPath(); n.forEach((m, i) => { const [a, b] = m < 0 ? [0, .06] : berg[m]; i ? g.lineTo(x + a * k, y + b * k) : g.moveTo(x + a * k, y + b * k); }); g.closePath(); g.fill(); }; g.fillStyle = '#cfeaea'; q(4, 5, 6, 7, 8, -1); g.fillStyle = '#9fd0d3'; q(8, 9, 10, 11, -1); g.fillStyle = '#b9dfe0'; q(11, 12, 0, -1); };
    const soil = (x, y, k) => { path(g, rock, x, y, k); g.fillStyle = C.gr; g.fill(); g.save(); g.clip(); g.fillStyle = '#5fb0ac'; const r = rng(5); for (let i = 0; i < 26; i++){ g.beginPath(); g.ellipse(x + (r() - .5) * k * 1.1, y + (r() - .5) * k * .9, k * (.03 + r() * .05), k * (.02 + r() * .03), 0, 0, TAU); g.fill(); } g.restore(); };
    S.draw = (t) => {
      const up = pr(t, 0, 1.5, ease.inOutQuad), T = S.rm ? 0 : t; g.fillStyle = '#e9f3f1'; g.fillRect(0, 0, w, h);
      const top = lerp(h * .42, -14, up); g.save(); g.beginPath(); const wy = (x) => top + sin(x * .018 + T * 3) * 7 * (1 - up * .6); g.moveTo(0, h); for (let x = 0; x <= w + 12; x += 12) g.lineTo(x, wy(x)); g.lineTo(w, h); g.closePath(); g.fillStyle = C.sea; g.fill(); g.clip(); wave(g, T, 0, 0, 1); g.restore();
      /* 淡水の1しずくが、3つに分かれる。広さの合計は、いつも2.53% */
      const born = pr(t, 1.9, .7, ease.outBack), u = pr(t, 3.5, 1, ease.inOutCubic), left = A(PC.fr) * (1 - u);
      if (born > 0 && left > 1){ path(g, drop, pos.fr[0], pos.fr[1], sqrt(left) * max(0, born)); g.fillStyle = C.ice; g.fill(); }
      const at = (q) => [lerp(pos.fr[0], pos[q][0], u), lerp(pos.fr[1], pos[q][1], u)];
      if (u > 0){ soil(...at('gr'), sqrt(A(PC.gr) * u)); ice(...at('ice'), sqrt(A(PC.ice) * u)); }
      /* 拡大の丸窓 */
      const o = pr(t, 5, .7, ease.outCubic), [rx, ry] = at('rv'), R = pos.R * o, lx = lerp(rx, pos.lens[0], o), ly = lerp(ry, pos.lens[1], o);
      if (o > 0){ const a = atan2(ly - ry, lx - rx), d = hypot(ly - ry, lx - rx); if (d > R){ const b = acos(R / d); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.2; g.beginPath(); for (const s of [-1, 1]){ g.moveTo(rx, ry); g.lineTo(lx - cos(a + s * b) * R, ly - sin(a + s * b) * R); } g.stroke(); }
        g.save(); g.beginPath(); g.arc(lx, ly, R, 0, TAU); g.fillStyle = '#00626a'; g.fill(); g.clip(); const k = sqrt(A(PC.rv)) * Z * o; /* 中は線の絵にする。ぬりつぶすと、氷より広く見えてしまう */ g.save(); path(g, drop, lx, ly, k); g.clip(); g.strokeStyle = C.dot; g.globalAlpha = .55; g.lineWidth = 1; g.beginPath(); for (let i = -12; i <= 12; i++){ g.moveTo(lx + i * k * .12 - k, ly + k); g.lineTo(lx + i * k * .12 + k, ly - k); } g.stroke(); g.restore(); path(g, drop, lx, ly, k); g.strokeStyle = C.dot; g.lineWidth = nar ? 2 : 3; g.stroke(); g.restore();
        g.strokeStyle = '#fff'; g.lineWidth = nar ? 2.5 : 4; g.beginPath(); g.arc(lx, ly, R, 0, TAU); g.stroke(); g.lineCap = 'round'; g.lineWidth = nar ? 5 : 8; const q = R * .707; g.beginPath(); g.moveTo(lx + q + (nar ? 3 : 5), ly + q + (nar ? 3 : 5)); g.lineTo(lx + q + R * .4, ly + q + R * .4); g.stroke(); g.lineCap = 'butt'; }
      if (u > 0){ path(g, drop, rx, ry, sqrt(A(PC.rv) * u)); g.fillStyle = C.dot; g.fill(); }
      show(fe, pr(t, 2.3, .3)); lab(fe, lerp(pos.fr[0], fx + fw / 2, u), lerp(pos.fr[1] + (nar ? 52 : 82), fy, u)); const bo = pr(t, 4.3, .3); if (bo){ const [x1, x2, y, d] = br; g.globalAlpha = bo; g.fillStyle = '#fff'; g.fillRect(x1, y, x2 - x1, 1.5); for (const x of [x1, x2 - 1.5]) g.fillRect(x, min(y, y + d), 1.5, abs(d) + 1); g.globalAlpha = 1; } ['ice', 'gr', 'rv'].forEach((q, i) => show(L(q), pr(t, 4.2 + i * .15, .3))); show(L('mg'), pr(t, 5.6, .3)); const po = pr(t, 6, .4); show(L('ls'), po); if (po){ g.globalAlpha = po; g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); if (nar){ g.moveTo(rx - 31, ry + 28); g.lineTo(rx - 7, ry + 5); } else { g.moveTo(rx, ry - 48); g.lineTo(rx, ry - 11); } g.stroke(); g.globalAlpha = 1; }   // 「この点。」から点への短い線
      show(L('sea'), pr(t, 1.1, .4)); const hx = h3.offsetLeft, hy = h3.offsetTop, hw = h3.offsetWidth, dn = top < hy - 10; h3.style.color = dn ? '#fff' : '#00494e'; if (!dn){ let q = ''; for (let x = -6; x <= hw + 12; x += 12) q += `${x}px ${(wy(x + hx) - hy).toFixed(1)}px,`; h3.style.setProperty('--c', `polygon(${q}${hw + 12}px 400px,-6px 400px)`); } else h3.style.setProperty('--c', 'none');
    };
  }) };

Object.assign(IT.water, {
  desc:'画面の広さを「地球の水ぜんぶ」と決めて、中身を同じ割合で塗り分けます。まず海が画面いっぱいに満ち、そこに淡水のしずくが1つ（2.53%）。しずくは、氷山（1.76%）、地下水の土（0.76%）、赤い点（約0.01%）に分かれ、3つをくくる線と「淡水 2.53%」が最後まで残ります。終わりに小さな虫めがねが出て、点の形を7倍で見せます。丸は氷より小さくし、中は線の絵にして、「ここだけ、長さ7倍」と札を付けるので、外の広さとまざりません。「川や湖などは、この点。」の文は点のすぐ近くに置き、短い線で点とつなぎます。本当に点の大きさでしか描かないので、「少ない」ことが説明なしで伝わります。環境や資源の話・科学館の展示・授業のはじめの1枚のように、割合の小ささにおどろいてほしい場面に向きます。',
  recipe:[['面積の決まり', '画面の画素数×割合。950×540なら、淡水12,979px²、氷9,029px²、地下水3,899px²、川や湖など51px²（約7px角）'], ['数（本当）', '塩水など97.47%、淡水2.53%。淡水の内わけは、氷河など1.76%、地下水0.76%、川や湖など約0.01%'], ['海が満ちる', '0〜1.5秒。波の線は24本、1本ずつゆっくりゆれる'], ['分かれる', '3.5〜4.5秒。しずくがへった分だけ3つの形が大きくなり、広さの合計は変わらない'], ['拡大の窓', '5〜5.7秒。虫めがねの形。長さで7倍（広さでは49倍）。丸の広さは氷より小さくする（半径は、氷と同じ広さの円の93%）。中のしずくはぬらずに線で描き、「ここだけ、長さ7倍」の札を付ける'], ['題の色', '水面より上は濃い緑 #00494e、下は白。水面が上がるのに合わせて、1字の途中でも、波の形どおりに切りかわる'], ['文字の比', '「97.47」96px、題50px、「この点。」27px、「淡水 2.53%」28px、内わけの数31px、名前14px'], ['色', '海 #00737a、氷 #f2fbfa、地下水 #a9dcd6、川や湖 #ff5a36']],
  reduce:'虫めがねが出た、最後の1枚で止めます。波もゆらしません。',
  prompt:`地球の水の内わけを、画面の広さで見せる画面を作ってください。題は「この画面が、地球の水 ぜんぶ。」です。

・数（国土交通省の資料）：塩水など97.47%、淡水2.53%。淡水の内わけは、氷河など1.76%、地下水0.76%、川や湖など約0.01%。
・いちばん大切な決まり：画面の「横×縦」の画素数を100%とし、どの形も「画素数×割合」の面積で描く。形は多角形の面積を計算して、ぴったりに拡大・縮小する。直径や高さを割合にしない。小さくて見えにくくても、大きくごまかさない。
・画面：全体を青緑 #00737a の海にし、細い波の線を横に24本。左上に題を50pxで2行、左下に「97.47%」を96pxで置く。
・形：氷は白い氷山 #f2fbfa、地下水は小石の入った四角い土 #a9dcd6、川や湖は赤いしずくの点 #ff5a36。名前と％をすぐ近くに書く。
・動きの順番：
 1) 0〜1.5秒：海が下から満ちて、画面いっぱいになる。題の字は、水面より上を濃い緑、下を白にして、いつでも読めるようにする。
 2) 1.9秒：白いしずくが1つ出て「2.53% 淡水」。
 3) 3.5〜4.5秒：しずくが氷・地下水・点の3つに分かれる。広さの合計は変えない。3つを1本の線でくくり、「淡水 2.53%」を終わりまで残す。
 4) 5秒：点から2本の線がのびて、すぐ右に小さな虫めがねが出る。丸の広さは、必ず氷より小さくする。「ここだけ、長さ7倍」と札を付け、中の点はぬりつぶさず線で描く。右下に「虫めがねの外は、形の広さが水の量の割合。」と書く。
 5) 6秒：点のすぐ上に「川や湖などは、この点。」と出し、短い線で点につないで止まる。すみに「数：国土交通省の資料」と書く。
・スマホ：題と97.47%を上、3つの形をまん中に横ならび、「川や湖などは、この点。」を点の左下、虫めがねを点の真下に置く。文と数は省かない。面積はスマホの画素数で計算し直す。
・動きを減らす設定では、最後の1枚を出す。
・入れない物：円グラフ、棒グラフ、地球の丸い絵、出典のない数字。`,
  code:`const all = stage.width * stage.height;             // 画面の広さ＝地球の水ぜんぶ
function drawShare(points, percent, x, y){
  const want = all * percent / 100;                  // 描くべき広さ
  const k = Math.sqrt(want / polygonArea(points));   // 長さは、広さの平方根でそろえる
  fillPolygon(points.map(([a, b]) => [x + a * k, y + b * k]));
}
drawShare(iceberg, 1.76, 452, 306);
drawShare(soil,    0.76, 612, 312);
drawShare(drop,    0.01, 722, 318);                  // 950×540なら、約7px角` });
NOTE.water = { source:[['国土交通省「世界の水資源」', 'https://www.mlit.go.jp/mizukokudo/mizsei/mizukokudo_mizsei_tk2_000020.html'], ['国土交通省の資料（地球上の水の量、PDF）', 'https://www.mlit.go.jp/mizukokudo/mizsei/content/001521357.pdf']], checked:CK, verify:'川や湖などの0.01%は、資料でも「約」と書かれた、丸めた数です。塩水などの97.47%には、海のほかに塩気のある地下水や湖も入ります。氷の形の右半分や、土の中の小石は絵のかざりで、広さは外側の形で合わせています。' };

/* ---------- 昼の長さ ---------- 横はば＝その日の昼の長さ。5日ずつ積むと、緯度で形のちがう、つぼになる */
IT.day = { name:'昼の長さのつぼ：北へ行くほど、胴がふくらむ', en:'A Vase Made of Daylight', h:540, wide:true, tags:['時間', '1年', '形くらべ', '本当の数字'],
  init:(el) => data(el, 'day', 8.6, `
    <h3><span class="nb">昼の長さを、</span><span class="nb">一年ぶん積む。</span></h3>
    <p class="${P}-sr">1年の昼の長さを、1月を上、12月を下にして積み重ねた形です。東京の夏至は14時間35分、冬至は9時間45分。赤道に近いシンガポールは1年じゅう約12時間なので、まっすぐな柱に、北のレイキャビクは夏に21時間をこえるので、大きくふくらんだつぼになります。</p>
    <p class="k su"><span>夏至</span><b></b></p><p class="k wi"><span>冬至</span><b></b></p>
    <div class="mo" aria-hidden="true">${[1, 3, 6, 9, 12].map(m => `<span>${m}月</span>`).join('')}</div>
    <p class="ci" aria-hidden="true"></p><p class="no"><span class="nb">北へ行くほど、</span><span class="nb">胴がふくらむ。</span></p>
    <p class="o o0" aria-hidden="true">シンガポール</p><p class="o o1" aria-hidden="true">東京</p>
    <p class="al" aria-hidden="true">この線が、24時間</p>
    <div class="sl"><label for="ID">緯度</label><input type="range" id="ID" min="0" max="66" step="0.1" value="1.3"><output for="ID"></output>
      ${[['シンガポール', 1.3], ['東京', 35.7], ['レイキャビク', 64.1]].map(([n, v]) => `<button type="button" data-v="${v}" style="--x:${v / 66}">${n}</button>`).join('')}</div>`.replaceAll('ID', 'mx-u-data-dy' + (photoId++)), (S) => {
    const { g, w, h, nar, dpr, $, $$ } = S, C = { bg:'#2b1a33', y:'#ffe9a0' }, RAD = PI / 180;
    /* 昼の長さ（時間）。日の出・日の入りは、太陽の上のはしが地平線にかかる時（空気の曲がりを入れて、中心が −0.833度） */
    const dec = (d) => { const n = 9496 + d, m = (357.528 + .9856003 * n) * RAD, l = (280.46 + .9856474 * n + 1.915 * sin(m) + .02 * sin(2 * m)) * RAD; return Math.asin(sin(23.438 * RAD) * sin(l)); };   // d：2026年1月1日を0とした日数
    const D = Array.from({ length:365 }, (_, d) => dec(d)), hrs = (lat, d) => acos(clamp((sin(-.833 * RAD) - sin(lat * RAD) * sin(D[d])) / (cos(lat * RAD) * cos(D[d])), -1, 1)) / PI * 24;
    const N = 73, W = nar ? w - 28 : 600, k = W / 24, y0 = nar ? 113 : 84, rh = nar ? 4.35 : 4.87, y1 = y0 + rh * N, cx = w / 2, row = (d) => y0 + (d / 5) * rh, SU = 171, WI = 355;   // k：1時間の画素。SU：6月21日、WI：12月22日
    S.chk = { '1時間の画素':k, 東京:[hrs(35.66, SU), hrs(35.66, WI)], 東京の幅:[hrs(35.66, SU) * k, hrs(35.66, WI) * k], シンガポール:[hrs(1.3, SU), hrs(1.3, WI)], レイキャビク:[hrs(64.1, SU), hrs(64.1, WI)] };
    const glow = sheet(256, 1, 1, (c) => { const q = c.createLinearGradient(0, 0, 256, 0); [[0, '#a86a35'], [.12, '#e2ac58'], [.34, '#ffe9a0'], [.46, '#fff8dc'], [.62, '#ffe08a'], [.88, '#d3944a'], [1, '#8f5530']].forEach(([a, b]) => q.addColorStop(a, b)); c.fillStyle = q; c.fillRect(0, 0, 256, 1); });
    const back = sheet(w, h, dpr, (c) => { c.fillStyle = C.bg; c.fillRect(0, 0, w, h); const q = c.createRadialGradient(cx, y0 + rh * 34, 20, cx, y0 + rh * 34, W * .62); q.addColorStop(0, 'rgba(255,190,110,.26)'); q.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); });
    const ci = $('.ci'), no = $('.no'), oo = $$('.o'), OL = [1.3, 35.7].map(l => Array.from({ length:N }, (_, i) => hrs(l, i * 5 + 2) * k / 2)); if (!nar){ oo[0].style.left = cx + OL[0][0] + 8 + 'px'; } oo[0].style.top = (nar ? y0 - 18 : y0 - 3) + 'px'; oo[1].style.top = y0 + (nar ? 5 : 1) + 'px'; if (nar) oo[1].style.left = cx + OL[0][2] + 15 + 'px';   // スマホの「東京」は、輪郭の外の空きに置き、細い線で実線とつなぐ
    const sl = $('input'), out = $('output'), su = $('.su'), wi = $('.wi'), mo = $$('.mo span'), bt = $$('button'), city = [['シンガポール', 1.3], ['東京', 35.7], ['レイキャビク', 64.1]];
    const hm = (v) => { const m = round(v * 60); return `${floor(m / 60)}時間${String(m % 60).padStart(2, '0')}分`; };
    const isT = (l) => abs(l - 35.7) < .06, sol = (l) => isT(l) ? [875 / 60, 585 / 60] : [hrs(l, SU), hrs(l, WI)];   // 東京の2日だけは、国立天文台の表の値を出す
    let lat = S.rm ? 64.1 : 1.3, goal = null;
    const label = () => { const c = city.find(q => abs(q[1] - lat) < .06), s = `北緯${lat.toFixed(1)}度`; if (sl.value !== String(+lat.toFixed(1))) sl.value = lat; if (out.textContent === s) return; say(out, s); sl.setAttribute('aria-valuetext', `${c ? c[0] + '、' : ''}${s}。夏至の昼は${hm(sol(lat)[0])}、冬至の昼は${hm(sol(lat)[1])}`); say(ci, c ? c[0] : ''); bt.forEach((b, i) => b.setAttribute('aria-pressed', c === city[i])); };
    sl.oninput = () => { if (S.T < S.end) S.T = S.end; goal = lat = +sl.value; label(); S.redraw(); };
    bt.forEach(b => b.onclick = () => { if (S.T < S.end) S.T = S.end; goal = +b.dataset.v; if (S.rm) lat = goal; label(); S.redraw(); });
    S.reset = () => { lat = 1.3; goal = null; };
    const auto = (t) => t < 4.5 ? lerp(1.3, 35.7, pr(t, 2.6, 1.4, ease.inOutCubic)) : lerp(35.7, 64.1, pr(t, 5.4, 1.6, ease.inOutCubic));
    S.tick = (dt, t) => { if (goal == null) lat = auto(t); else { lat = damp(lat, goal, 5, dt); if (abs(lat - goal) < .05) lat = goal; } label(); };
    [15, 74, 166, 258, 349].forEach((d, i) => { mo[i].style.top = row(d) + 'px'; });
    $('.al').style.top = y1 + 5 + 'px'; if (!nar){ su.style.top = row(SU) + 'px'; wi.style.top = row(WI) + 'px'; }
    S.draw = (t) => {
      g.drawImage(back, 0, 0, w, h); const f = pr(t, -.5, 2.4, ease.inOutQuad) * (N + 8);
      for (let i = 0; i < N; i++){ const j = N - 1 - i, a = clamp((f - j) / 8); if (a <= 0) continue; const L = hrs(lat, i * 5 + 2) * k * ease.outBack(a); g.globalAlpha = min(1, a * 2); g.drawImage(glow, cx - L / 2, y0 + i * rh, L, rh - 1); }   // 下（12月）から積む
      g.globalAlpha = 1; g.fillStyle = '#fff6d6'; g.fillRect(cx - W / 2, y1 + 1, W, 2); g.fillRect(cx - W / 2, y1 - 5, 1.5, 12); g.fillRect(cx + W / 2 - 1.5, y1 - 5, 1.5, 12);
      const o = pr(t, 1.9, .4), a = hrs(lat, SU), b = hrs(lat, WI), [sa, sb] = sol(lat); show(su, o); show(wi, o); mo.forEach(e => show(e, o)); say(su.lastChild, hm(sa)); say(wi.lastChild, hm(sb));
      /* 通ってきた都市の輪郭。つぼの上では濃い線、外では明るい線。シンガポールは破線、東京は実線 */
      const neck = hrs(lat, 2) * k / 2; for (let q = 0; q < 2; q++){ const v = sm([2.5, 37.5][q], [8, 44][q], lat), O = OL[q]; if (v > 0){ g.lineWidth = nar ? 1.2 : 1.6; g.setLineDash(q ? [] : [6, 4]); for (const inn of [1, 0]){ g.globalAlpha = v * (inn ? .8 : .9); g.strokeStyle = inn ? '#5a2c14' : '#ffe9a0'; g.beginPath(); for (const s of [-1, 1]){ let on = false; for (let i = 0; i < N; i++){ const x = cx + s * O[i], y = y0 + (i + .5) * rh; if ((hrs(lat, i * 5 + 2) * k / 2 > O[i]) === !!inn){ on ? g.lineTo(x, y) : g.moveTo(x, y); on = true; } else on = false; } } g.stroke(); } g.setLineDash([]); g.globalAlpha = 1; } show(oo[q], q ? v * +(O[0] - neck > (nar ? 20 : 34)) : v); if (q && !nar) oo[1].style.left = cx + (neck + O[0]) / 2 + 'px'; if (q && nar && v){ const y = y0 + 13; g.globalAlpha = v * +(O[0] - neck > 20); g.fillStyle = '#ffe9a0'; g.fillRect(cx + O[2] + 1, y, OL[0][2] + 11 - O[2], 1); g.globalAlpha = 1; } }
      show(ci, o); show(no, goal != null || S.rm ? 1 : pr(t, 5.6, .4));
      if (o && !nar){ g.globalAlpha = o; g.strokeStyle = C.y; g.lineWidth = 1; g.beginPath(); g.moveTo(36, row(SU)); g.lineTo(cx - a * k / 2 - 4, row(SU)); g.moveTo(w - 36, row(WI)); g.lineTo(cx + b * k / 2 + 4, row(WI)); g.stroke(); g.globalAlpha = 1; }
    }; label();
  }) };

Object.assign(IT.day, {
  desc:'1日の昼の長さを横はばにして、1年ぶんを上から1月、下が12月になるように積み重ねます。赤道に近いシンガポールでは、1年じゅうほぼ12時間なので、まっすぐな柱。そこから緯度が上がると、夏の胴がふくらみ、冬の口と底がすぼまって、東京でなだらかなつぼに、レイキャビクで大きく張ったつぼになります。通ってきた都市の輪郭は、シンガポールが破線、東京が実線で残るので、止めた1枚でも「北へ行くほど、胴がふくらむ。」が分かります。つまみや都市の名前のボタンで、好きな緯度の形にできます。数の表では気づきにくい「場所による季節の大きさのちがい」が、形で分かります。旅行や天気のサイト・科学館の展示・季節の商品の紹介などに向きます。',
  recipe:[['はばの決まり', '1時間＝25px（スマホは画面のはば÷24）。いちばん下の線が、ちょうど24時間'], ['積み方', '5日を1段にして73段。1段の高さ4.87px。正午をまん中にそろえる'], ['数（計算）', '東京（北緯35.7度）夏至14時間35分・冬至9時間45分（国立天文台の値）、レイキャビク（64.1度）21時間06分・4時間09分'], ['積み上がる', '0〜1.9秒、下の12月から。1段ずつ、少し行きすぎてから止まる'], ['形がかわる', '2.6〜4秒で東京へ、5.4〜7秒でレイキャビクへ。ゆっくり動き出し、ゆっくり止まる'], ['残る輪郭', '前の都市の形を1.6pxの線で残す。つぼの上では濃い茶 #5a2c14、外では淡い黄 #ffe9a0'], ['文字の比', '題38px、時間27px、今の都市の名前30px、輪郭の名前13px、月の名前13px'], ['色', '地 #2b1a33、つぼの光 #ffe9a0、つぼのかげ #a86a35、文字 #fff3cf']],
  reduce:'レイキャビクの形で止めます。つまみやボタンでは、とちゅうの動きなしで形がかわります。',
  prompt:`1年の昼の長さを積み重ねると、緯度によって形のちがう「つぼ」になる画面を作ってください。題は「昼の長さを、一年ぶん積む。」です。

・数：日付と緯度から計算する。太陽の傾きから、日の出と日の入り（太陽の上のはしが地平線にかかる時。中心は−0.833度）の間の時間を出す。東京の2026年の夏至が14時間35分、冬至が9時間45分になることを、国立天文台のこよみと照らし合わせる。計算と1分ちがう時は、画面にはこよみの値を出す。
・図の決まり：横はば＝昼の長さ。24時間を600pxとして、1時間＝25px。5日を1段にし、1月を上、12月を下にして73段積む。どの段も、正午をまん中にそろえる。いちばん下に、ちょうど24時間の長さの線を引き「この線が、24時間」と書く。
・画面：なす紺 #2b1a33 の地。題は細めの明朝38pxで上のまん中。つぼもまん中に置き、左右対称にする。
・つぼの色：左右のはしは茶色 #a86a35、まん中は淡い黄 #ffe9a0。段と段の間を1pxあけて、ろくろで作った焼き物のように見せる。
・いちばん太い所から左へ細い線を引き「夏至」、いちばん細い所から右へ「冬至」と、それぞれの昼の長さを27pxで書く。つぼの中に、月の名前を小さく入れる。
・動きの順番：
 1) 0〜1.9秒：シンガポール（北緯1.3度）の形を、下から積み上げる。まっすぐな柱になる。
 2) 2.6〜4秒：東京（35.7度）へ。胴がゆっくりふくらむ。
 3) 5.4〜7秒：レイキャビク（64.1度）へ。大きく張ったつぼになって止まる。シンガポールの輪郭を破線、東京の輪郭を実線で重ねて残し、名前を付ける。左上に今の都市名を30pxで、右上に「北へ行くほど、胴がふくらむ。」と書く。
・下に緯度のつまみ（input type="range"、0〜66度）と、3つの都市のボタン。ボタンは、つまみのその緯度の場所の真下に置く。
・スマホ：つまみは左右を22pxずつ内側へ寄せ、都市のボタンの真ん中が、つまみの真下に来るようにする。輪郭の「東京」は、つぼの右の空きに書き、細い線で輪郭とつなぐ。題は2行、夏至と冬至の時間はつぼの下に左右で置く。
・動きを減らす設定では、レイキャビクの形を出し、つまみではすぐに形をかえる。
・入れない物：折れ線グラフ、太陽の絵、地球儀。`,
  code:`function daylight(lat, dec){                         // 緯度と、その日の太陽の傾き（ラジアン）
  const x = (Math.sin(-0.833 * RAD) - Math.sin(lat) * Math.sin(dec))
          / (Math.cos(lat) * Math.cos(dec));
  return Math.acos(clamp(x, -1, 1)) / Math.PI * 24;  // 昼の長さ（時間）
}
for (let i = 0; i < 73; i++){                        // 5日で1段
  const w = daylight(lat, dec[i * 5 + 2]) * 25;      // 1時間＝25px
  g.drawImage(glaze, center - w / 2, top + i * 4.87, w, 3.87);
}` });
NOTE.day = { source:[['国立天文台：東京の日の出入り（2026年6月）', 'https://eco.mtk.nao.ac.jp/koyomi/dni/2026/s1306.html'], ['国立天文台：東京の日の出入り（2026年12月）', 'https://eco.mtk.nao.ac.jp/koyomi/dni/2026/s1312.html']], checked:CK, verify:'国立天文台の2026年の表では、東京の6月21日は4:25〜19:00で14時間35分、12月22日は6:47〜16:32で9時間45分です。見本の計算では冬至が9時間44分になります。天文台の表は、日の出と日の入りの時刻を先に分の単位へ丸めてから引いた差なので、1分ちがうことがあります。画面の東京の2つの時間は、天文台の表の値にそろえました。ほかの2都市は同じ式で計算した値で、山や建物、町の時計のずれは入れていません。' };

const pick = (...k) => k.filter(x => IT[x]).map(x => IT[x]);
TABS.push({ id:'data', label:'数字を見せる', icon:'▥',
  intro:'数や時間を、画面1枚で伝える見本です。どれも<b>図の長さ・面積・個数が、元の数とぴったり合う</b>ように計算して描いています。頼むときは「何の数の話か」「いちばん言いたい1つの事」「何を1としてかぞえるか（1ミリ＝1円、1枚＝1票）」を言葉にします。画面に「架空の数字」とある物は、この見本のために作った数です。',
  sections:[
    { title:'長さで見せる', layout:'cards lg', items:pick('rain', 'sec', 'band') },
    { title:'切って、積んで、内訳を見せる', layout:'cards lg', items:pick('bread', 'vote', 'books') },
    { title:'数を、その物の姿にする', layout:'cards lg', items:pick('photo', 'water', 'day') },
  ].filter(s => s.items.length) });
VD.annotate(TABS, Object.fromEntries(Object.entries(NOTE).filter(([k]) => IT[k]).map(([k, v]) => [IT[k].name, v])));
})();

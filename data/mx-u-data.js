/* 画面の演出 表現集 — 数字を見せる
   数や時間を、画面1枚で伝える。長さ・面積・個数は、必ず元の数から計算して描く（目分量の絵を置かない）。
   data() … 画面の土台。下に絵（Canvas）、上に本物の文字とボタン（HTML）。画面の半分が見えてから始まり、end 秒で決めの1枚になる。
            図の要点は、読み上げ用の文（.mx-u-data-sr）にも書く。S.chk には、描いた長さと元の数を入れておき、点検で割合を確かめる */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, Spring } = MX, PI = Math.PI, { sin, cos, tan, acos, abs, sqrt, min, max, pow, floor, ceil, round, hypot, atan2, exp } = Math;
const P = 'mx-u-data', IT = {}, NOTE = {}, CK = '2026年12月23日';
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

/* ---------- 雨 ---------- 365本の雨が上から下がる。大雨の12本をつなぐと、残りの106本をつないだ物と同じ長さになる */
IT.rain = { name:'雨の365本：大雨の12日をつなぐと、残り全部と同じ長さになる', en:'Half a Year of Rain', h:540, wide:true, tags:['長さ', '1年', '半分', '架空の数字'],
  init:(el) => data(el, 'rain', 8, `
    <h3 aria-label="一年の雨の半分は、十二日で降った。"><span>一年の雨の半分は、</span><span>十二日で降った。</span></h3>
    <p class="${P}-sr">ある町の1年の雨は912ミリ。雨の日は118日。そのうち雨の多い12日だけで456ミリ、残りの106日を足しても、同じ456ミリです。架空の数字です。</p>
    <p class="cnt" aria-hidden="true"><b>0</b><small>ミリ</small></p>
    <div class="mo" aria-hidden="true"></div>
    <p class="a" aria-hidden="true"><b>大雨の12日</b>　456ミリ</p><p class="b" aria-hidden="true"><b>残りの106日</b>　456ミリ</p>
    <p class="ft"><span class="nb">架空の町の、1年の雨。</span><span class="nb lg">線1本が1日で、長さが降った量。</span><span class="nb">雨の日118日、</span><span class="nb">降らない日247日。</span></p>`, (S) => {
    const { g, w, h, nar, $, $$ } = S, C = { rain:'#cfdcda', big:'#ffd21f', bg:'#38434a' };
    /* 1年分の雨（ミリ）。大雨12日の合計456と、ほかの106日の合計456を、乱数の種を決めて作る */
    const BIG = [[162, 34], [176, 58], [181, 22], [188, 121], [194, 39], [203, 18], [239, 27], [252, 46], [259, 30], [272, 25], [284, 20], [98, 16]], D = new Array(365).fill(0); BIG.forEach(([d, v]) => D[d] = v);
    { const r = rng(12), wet = [5, 6, 8, 9, 9, 15, 13, 9, 12, 9, 6, 5], len = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], small = []; let st = 0; wet.forEach((n, m) => { for (let k = 0; k < n;){ const d = st + floor(r() * len[m]); if (!D[d]){ D[d] = min(14, 1 + floor(-3.4 * Math.log(1 - r() * .985))); small.push(d); k++; } } st += len[m]; }); for (let i = 0, s = sum(small.map(d => D[d])); s !== 456; i++){ const d = small[(i * 37) % small.length]; if (s < 456 && D[d] < 14){ D[d]++; s++; } else if (s > 456 && D[d] > 1){ D[d]--; s--; } } }
    const mx = nar ? 14 : round(w * .045), W = w - mx * 2, k = W / 456, rows = nar ? 4 : 1, per = [[0, 90], [90, 181], [181, 273], [273, 365]], top = nar ? 30 : 40, RH = 121 * k + (nar ? 12 : 0);   // k：1ミリの長さ（画素）。上の線も、下の帯も、同じ
    const pos = (d) => { if (!nar) return [mx + (d + .5) * W / 365, top]; const r = per.findIndex(p => d < p[1]); return [mx + (d - per[r][0] + .5) * W / 92, top + r * (RH + 18)]; };
    const th = nar ? 14 : 22, yA = nar ? h - 128 : h - 132, yB = yA + th + 6, mk = (list) => { let x = mx; return list.map(d => { const L = D[d] * k, q = { d, x0:pos(d)[0], y0:pos(d)[1], L, x }; x += L; return q; }); };
    const big = mk(BIG.map(b => b[0]).sort((a, b) => a - b)), rest = mk(D.map((v, d) => d).filter(d => D[d] && !BIG.some(b => b[0] === d)));
    S.chk = { '1ミリの画素':k, 大雨の帯:sum(big.map(q => q.L)), 残りの帯:sum(rest.map(q => q.L)), 日数:[big.length, rest.length, 365 - big.length - rest.length], 合計:[sum(big.map(q => D[q.d])), sum(rest.map(q => D[q.d]))], いちばん長い線:121 * k };
    const mo = $('.mo'); [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334].forEach((d, i) => { const e = document.createElement('span'), p = pos(d); e.textContent = i + 1 + '月'; e.style.left = p[0] + 'px'; e.style.top = p[1] - (nar ? 19 : 23) + 'px'; mo.append(e); });
    const at = (d) => -.45 + d / 365 * 3.7, cnt = $('.cnt'), num = $('.cnt b'), h3 = $$('h3 span'), a = $('.a'), b = $('.b'), t1 = (i) => 4 + i * .1, t2 = (i) => 5.75 + i * .0095; a.style.top = yA - (nar ? 25 : 28) + 'px'; b.style.top = yB + th + 3 + 'px';
    const cum = []; let acc = 0; D.forEach((v, i) => cum[i] = acc += v);
    /* 上から下がった線が、横にたおれながら帯の自分の場所へ入る */
    const fly = (q, u, y, lw) => { const e = ease.inOutCubic(u), an = lerp(PI / 2, 0, ease.inOutCubic(clamp(u * 1.25 - .1))), x = lerp(q.x0, q.x, e), yy = lerp(q.y0, y + th / 2, e) + sin(u * PI) * -14; g.lineWidth = lerp(lw, th, ease.inQuad(u)); g.beginPath(); g.moveTo(x, yy); g.lineTo(x + cos(an) * q.L, yy + sin(an) * q.L); g.stroke(); };
    S.draw = (t) => {
      const lw = nar ? 1.6 : 1.9, up = 1 - .35 * sm(5.6, 6.6, t); g.lineCap = 'butt';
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
      h3.forEach((n, i) => { const v = pr(t, i ? 5 : 4.15, .5); show(n, v); }); show(a, sm(4.9, 5.2, t)); show(b, sm(7, 7.3, t));
    };
  }) };

Object.assign(IT.rain, {
  desc:'画面の上のはしから、1日1本、365本の雨が下がります。線の長さが、その日に降った量です。1月から12月まで降り終わると、大雨の12日だけが黄色に変わって外れ、横にたおれて1本の帯につながります。続いて残りの106日もつながり、2本の帯の右はしが、ぴたりとそろいます。「平均すると毎日2.5ミリ」では見えない、数日に集まる雨のくせを、足し算の結果を見せて伝えます。防災・天気・家計・アクセス数など、「少しの日が、全体の半分を決めている」話に向きます。',
  recipe:[['そろえる決まり', '上の線も下の帯も、1ミリ＝幅950pxの画面で約1.9px。帯の全長が456ミリ'], ['数（架空）', '1年912ミリ、雨の日118日。大雨の12日で456ミリ、残り106日で456ミリ。いちばん多い日は121ミリ'], ['降る時間', '365日分を約3.7秒。1本は0.3秒、大雨は0.45秒で、だんだん速くのびる'], ['つなぐ順', '4.0秒から黄色を0.1秒おきに0.75秒ずつ。5.75秒から残りを約0.01秒おきに0.7秒ずつ'], ['しめくくり', '7.45秒に、2本の帯の右はしへ白い線が1本立つ'], ['文字の比', '降っている間の合計は150px、題は55px、説明は12〜15px（明朝）'], ['色', '濡れた道 #38434a、雨 #cfdcda、傘の黄 #ffd21f、文字 #f5f4ea']],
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
・題は「一年の雨の半分は、十二日で降った。」。4秒で前半、5秒で後半（黄色）を出す。帯には「大雨の12日 456ミリ」「残りの106日 456ミリ」と言葉も付ける。
・スマホ：線は3か月ずつ4段に分け、題は2行、帯は下に置く。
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
    <p class="${P}-sr">同じ縮尺でくらべると、1秒で、歩く人は1.3メートル、100メートル走の世界記録は10.4メートル、新幹線は89メートル、音は340メートル進みます。</p>
    <ul>${[['歩く人', '1.3'], ['走る人<small>（世界記録）</small>', '10.4'], ['新幹線<small>（時速320キロ）</small>', '89'], ['音', '340']].map(([n, v]) => `<li><b>${v}<em>m</em></b><span>${n}</span></li>`).join('')}</ul>
    <p class="lt">光は、もう画面の外。<span class="nb">この画面を<b></b>枚</span><span class="nb">ならべた先にいます。</span></p>
    <div class="bt"><button type="button">もう1秒</button><button type="button">10倍ゆっくり</button><output aria-hidden="true">0.00</output></div>`, (S) => {
    const { g, w, h, nar, $, $$ } = S, C = { bg:'#ff6d1f', ink:'#17120f', w:'#fffaf0' };
    /* 1秒で進むメートル。歩く：1分80m、走る：100m÷9.58秒、新幹線：時速320km、音：気温15℃の空気の中 */
    const M = [80 / 60, 100 / 9.58, 320 / 3.6, 340], k = (nar ? h * .735 : w * .905) / 340, gap = nar ? 9 : 14, LH = nar ? (w - 26 - gap * 3) / 4 : 88, base = nar ? h - 116 : 0, px = nar ? (w - LH * 4 - gap * 3) / 2 : 0, py = 34;
    const li = $$('li'), lt = $('.lt'), out = $('output'), one = $('h3'), btn = $$('button'); $('.lt b').textContent = `約${round(299792458 / ((nar ? h : w) / k) / 1e4)}万`;
    li.forEach((e, i) => { if (nar){ e.style.left = px + i * (LH + gap) - 4 + 'px'; e.style.width = LH + 8 + 'px'; e.style.top = base + 7 + 'px'; } else { e.style.top = py + i * (LH + gap) + 'px'; e.style.height = LH + 'px'; e.style.left = '14px'; } }); const num = li.map(e => e.querySelector('b').firstChild);
    S.chk = { '1mの画素':k, 長さ:M.map(m => m * k), 比:M.map(m => m / M[0]) };
    let t0 = .7, rate = 1; const start = (r) => { if (S.rm) return; t0 = S.T + .35; rate = r; S.redraw(); }; btn[0].onclick = () => start(1); btn[1].onclick = () => start(.1); S.reset = () => { t0 = .7; rate = 1; }; if (S.rm) btn.forEach(b => b.style.display = 'none');
    /* 長さ L の帯。左（スマホは下）から出て、先のはしが、進んだ距離 */
    const lane = (i, L) => { if (L <= 0) return;
      g.save(); if (nar){ g.translate(px + i * (LH + gap), base); g.rotate(-PI / 2); } else g.translate(0, py + i * (LH + gap)); g.beginPath(); g.rect(0, 0, L, LH); g.clip();
      if (i === 2){   // 新幹線：鼻の先が、進んだ所。車両の継ぎ目は25mごと
        const n = min(19 * k, L), car = 25 * k; g.fillStyle = C.ink; g.beginPath(); g.moveTo(0, LH * .06); g.lineTo(L - n * 1.7, LH * .06); g.bezierCurveTo(L - n * .9, LH * .1, L - n * .5, LH * .52, L, LH * .8); g.quadraticCurveTo(L + 1, LH * .94, L - n * .3, LH * .94); g.lineTo(0, LH * .94); g.fill(); g.fillStyle = C.bg; g.fillRect(0, LH * .72, L - n * .62, 2);
        for (let c = 0; c < 5; c++){ const x1 = L - n * 1.75 - c * car; g.fillStyle = C.w; for (let q = 0; q < 7; q++) g.fillRect(x1 - (q + .8) * car / 8.4, LH * .3, car / 14, LH * .17); g.fillStyle = C.bg; g.fillRect(x1 - car * .985, 0, 1.5, LH * .94); } }
      else { g.fillStyle = i === 3 ? C.w : C.ink; g.fillRect(0, 0, L, LH); if (i === 3){ g.fillStyle = C.bg; for (let x = L - 7, n = 0; x > L - (nar ? 100 : 190); x -= 8 + n * .9, n++) g.fillRect(x, 0, max(.4, 5 - n * .32), LH); } }   // 音の先には、空気のしま
      g.restore(); };
    S.draw = (t) => {
      const u = S.rm && t >= S.end ? 1 : clamp((t - t0) * rate), te = t0 + 1 / rate;
      g.fillStyle = C.bg; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(23,18,15,.35)'; for (let i = 0; i < 4; i++) nar ? g.fillRect(px + i * (LH + gap), base, LH, 2) : g.fillRect(0, py + i * (LH + gap), 2, LH);
      for (let i = 0; i < 4; i++) lane(i, M[i] * k * u);
      say(out, u.toFixed(2)); one.style.setProperty('--u', (100 - u * 100).toFixed(1) + '%');
      li.forEach((e, i) => { const s = (M[i] * u).toFixed(i < 2 ? 1 : 0); if (num[i].data !== s) num[i].data = s; if (!nar) e.style.transform = `translateX(${i === 3 ? 6 : M[i] * k * u}px)`; }); show(lt, u >= 1 ? pr(t, te + 1, .3) : 0);
    };
  }) };

Object.assign(IT.sec, {
  desc:'橙の画面で、4本の帯が左のはしから同時に走り出し、1秒たった所で止まります。動く時間は、本当の1秒です。止まると、歩く人の帯は細い線のまま、走る人は指1本ほど、新幹線は4分の1あたり、音だけが右のはしの近くまで届いています。その間に、大きな「1秒」の字も下から黒く満ちていきます。「秒速何メートル」と言われてもぴんと来ない速さを、時間も長さもごまかさずに体で比べてもらう見せ方です。乗り物・通信・スポーツ・理科の展示など、速さや待ち時間のちがいを伝えたい画面に向きます。',
  recipe:[['縮尺', '340m＝画面の幅の90.5%。幅950pxなら1m＝約2.5px。4本とも同じ'], ['帯の長さ', '歩く人 1.33m＝3.4px／走る人 10.4m＝26px／新幹線 88.9m＝225px／音 340m＝860px'], ['時間', '0.7秒待ってから、ちょうど1.0秒。速さは変えない（等速）。「10倍ゆっくり」は10秒'], ['文字の比', '「1秒」は276px、数字は38px、名前は15px（すべてゴシックの太字）'], ['新幹線の絵', '鼻の先が、進んだ所。車両の継ぎ目は25mごとで、これも同じ縮尺'], ['スマホ', '帯を縦の柱に変え、340m＝画面の高さの73.5%'], ['色', '橙 #ff6d1f、黒 #17120f、白 #fffaf0。黒が人と乗り物、白が音']],
  reduce:'1秒たって、4本の帯が止まった1枚で見せます。',
  prompt:`「1秒で、どこまで進む？」を見せる、画面1枚の演出を作ってください。いちばん大事な決まりは、本当に1秒で動くことと、4つを同じ縮尺で描くことです。

・くらべる物と、1秒で進む距離：歩く人 1.33m（1分80m）、走る人 10.4m（100mを9.58秒）、新幹線 88.9m（時速320km）、音 340m（気温15℃）。
・画面：橙 #ff6d1f を全面に。左のはしから、高さ88pxの帯を4本、上から短い順に置く。いちばん下の音の帯が、画面の幅の90%まで届く。ほかの3本の長さは、必ず「音の帯の長さ × 距離 ÷ 340」で計算する。短すぎて見えにくくても、のばさない。
・上の3本が短いので、右上に大きな空きができる。そこへ極太のゴシックで「1秒」を、画面の高さの約半分の大きさで置く。
・帯の絵：歩く人と走る人は黒 #17120f の四角。新幹線は、鼻のとがった横向きの黒い車体（先のはしが進んだ所）。音は白 #fffaf0 で、先の方に空気のしまを入れる。
・動きの順番：0.7秒は止まって待つ → 4本が同時に、同じ速さのまま、ちょうど1.0秒でのびて、ぴたりと止まる（はじめをゆっくりにしたり、行き過ぎてもどしたりしない）。その間に「1秒」の字が、下から黒く満ちる。距離の数字も、同じ割合で増える。
・止まってから1秒後に「光は、もう画面の外。この画面を約80万枚ならべた先にいます。」と小さく出す。枚数は 299,792,458m ÷ 画面の幅が表す距離 で計算する。
・ボタンは「もう1秒」と「10倍ゆっくり」。
・スマホ：帯を下から上へのびる柱に変え、名前と数字は柱の下、「1秒」は左上に置く。
・動きを減らす設定では、止まった後の1枚を出す。
・入れない物：スピード感を出すための残像や効果線、途中で省いた軸、点滅。`,
  code:`const meters = [80 / 60, 100 / 9.58, 320 / 3.6, 340];   // 1秒で進む距離
const scale = width * .905 / 340;                      // 1mの長さ。4本とも同じ
function draw(seconds){                                // seconds：走り出してからの本当の時間
  const u = Math.min(1, seconds);                      // 等速。なめらかにする式は通さない
  meters.forEach((m, i) => bar(i, m * scale * u));     // 短くても、のばさない
  title.style.setProperty('--u', (100 - u * 100) + '%');
}` });
NOTE.sec = { source:[['東北新幹線の最高速度 320km/h（JR東日本）', 'https://event.jreast.co.jp/pages/tohoku_shinkansen_703'], ['100m 9.58秒の記録（World Athletics）', 'https://worldathletics.org/news/news/bolt-again-958-world-record-in-berlin-updat'], ['徒歩1分＝80mの決まり（用語集・三井住友トラスト不動産）', 'https://smtrc.jp/useful/glossary/detail/n/2217']], checked:CK, verify:'走る人は100mの平均の速さ、音は気温15℃の空気での約340m/s（331.5＋0.6×気温）で計算しています。光は定義の値、毎秒299,792,458mです。' };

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
    const G = nar ? 13 : 27, G2 = nar ? 24 : 62, D = nar ? [w * .12, -25] : [86, -44], H = nar ? w * .3 : 172, L = nar ? (h - 268 - G * 4 - G2) / 360 : (w * .925 - D[0] - G * 4 - G2) / 360;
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
    const knife = (i, off, t) => { const u = (t - cut(i)) / .52; if (u <= 0 || u >= 1) return; const d = u < .55 ? ease.inOutQuad(u / .55) : 1 - ease.inQuad((u - .55) / .45), saw = sin(u * 22) * 5 * (u < .55 ? 1 : 0), n = hypot(D[0], D[1]), e = [D[0] / n, D[1] / n], len = n * (nar ? 1.7 : 1.75), bl = nar ? 22 : 40;
      g.save(); if (!nar){ const x = O[0] + cum[i + 1] * L + off, y = lerp(O[1] - H - 120, O[1] - 8, d); g.translate(x - e[0] * (26 + saw), y - e[1] * (26 + saw)); g.transform(e[0], e[1], 0, 1, 0, 0); }
      else { const y = O[1] + cum[i + 1] * L + off, x = lerp(w + 30, O[0] + 6, d); g.translate(x - e[0] * (18 + saw), y - e[1] * (18 + saw)); g.transform(e[0], e[1], 1, 0, 0, 0); }
      const q = g.createLinearGradient(0, -bl, 0, 0); q.addColorStop(0, '#8fa39b'); q.addColorStop(.5, '#dfe9e3'); q.addColorStop(1, '#f7fbf6'); if (nar) g.scale(1, -1); g.fillStyle = q; g.beginPath(); g.moveTo(0, -bl); g.lineTo(len, -bl); g.quadraticCurveTo(len + 12, -bl * .4, len - 4, 0); for (let x = len - 4, k = 0; x > 0; x -= 5, k++) g.lineTo(x, k % 2 ? 0 : -3); g.lineTo(0, 0); g.fill(); g.fillStyle = '#0f241b'; g.beginPath(); g.roundRect(-92, -bl - 1, 94, bl * .55, 6); g.fill(); g.restore(); };
    S.draw = (t) => {
      const off = []; let o = 0; for (let i = 0; i < N; i++){ off[i] = o; if (i < 5) o += open(i, t); }
      /* 切る前は画面のまん中。切れて広がった分だけ、左へ寄る */
      const mid = nar ? 0 : (G * 4 + G2 - o) / 2; for (let i = 0; i < N; i++) off[i] += mid;
      for (let i = 0; i < N; i++){ const v = V[i] * L; g.globalAlpha = .34; if (!nar) quad(O[0] + cum[i] * L + off[i] + 6, O[1], [v + 16, 0], [D[0] + 12, D[1] * .9], '#06180f'); else if (i === 5) quad(O[0] + 4, O[1] + T + off[i], [H, 0], [D[0] + 10, D[1]], '#06180f'); g.globalAlpha = 1; }
      const kn = [0, 1, 2, 3, 4].find(i => t > cut(i) && t < cut(i) + .52);
      const run = []; for (let i = 0; i < N; i++){ if (i && off[i] - off[i - 1] < .01) run[run.length - 1][1] = i; else run.push([i, i]); }
      if (!nar) for (const [a, b] of run){ piece(a, b, off[a]); if (kn >= a && kn <= b){ knife(kn, off[kn], t); if (kn < b) piece(kn + 1, b, off[a]); } }
      else for (const [a, b] of run.reverse()){ if (kn >= a && kn < b){ piece(kn + 1, b, off[a]); knife(kn, off[kn], t); piece(a, kn, off[a]); } else { if (kn !== undefined && kn === b) knife(kn, off[kn], t); piece(a, b, off[a]); } }
      li.forEach((e, i) => { const a = pr(t, i < 5 ? cut(i) + .45 : cut(4) + .75, .25), v = V[i] * L; show(e, a); if (nar){ e.style.top = O[1] + cum[i] * L + off[i] + v / 2 + 'px'; e.style.left = O[0] + H + D[0] + 10 + 'px'; } else e.style.left = O[0] + cum[i] * L + off[i] + v / 2 + 'px';
        if (a){ g.globalAlpha = a; g.fillStyle = i === 5 ? '#ffc93d' : '#fbf0d8'; const s = O[0] + cum[i] * L + off[i], y = O[1] + 13; if (!nar){ g.fillRect(s, y, v, 2); g.fillRect(s, y - 5, 1.5, 7); g.fillRect(s + v - 1.5, y - 5, 1.5, 7); } else { const y2 = O[1] + cum[i] * L + off[i], x2 = O[0] + H + D[0] + 3; g.fillRect(x2, y2, 2, v); } g.globalAlpha = 1; } });
      show(hs[0], 1); show(hs[1], pr(t, 4, .3)); show(bg, pr(t, 4.5, .3));
      if (!nar) bg.style.left = O[0] + cum[5] * L + off[5] - 60 + 'px';
    };
  }) };

Object.assign(IT.bread, {
  desc:'長い食パン1本を、360円に見立てます。包丁が5回入り、材料・つくる人・家賃・光熱費・袋と、お金の行き先ごとに切り分けられていきます。切れるたびにすきまが開いて白い切り口が見え、下に金額と名前が出ます。最後に、いちばん右の1切れだけが少し離れて残り、その上に「43円」と大きく出ます。パンの厚さは金額と同じ割合なので、9円の袋は本当に薄い1枚です。値段の理由・予算の使い道・1日の時間の使い方など、「1つの物を分ける」話に向きます。',
  recipe:[['縮尺', '幅950pxの画面で、1円＝厚さ約1.7px。6切れの合計が360円の長さになる'], ['内訳（架空）', '材料104・つくる人126・家賃47・光熱費31・袋9・店に残る43（円）'], ['切る間かく', '0.7秒から0.62秒おきに5回。1回は、下ろす0.29秒＋上げる0.23秒'], ['すきま', '1〜4回目は27px、最後だけ62px。開く時間は0.5秒で、だんだんゆっくり'], ['文字の比', '「43円」の数字112px、題50px、切れの金額25px、名前14px'], ['スマホ', 'パンを縦に立て、上から順に切る。1切れごとの金額は右に並べる'], ['色', '濃い緑 #1c4a38、パンの皮 #e0a862〜#8d4a1b、切り口 #fff3d6、強調の黄 #ffc93d']],
  reduce:'6切れに分かれ、「43円」が出た1枚で止めます。',
  prompt:`商品の値段の内訳を、食パンを切り分けて見せる、画面1枚の演出を作ってください。伝えたい事は「360円の食パンのうち、店に残るのは43円だけ」です。

・数（架空）：材料104円、つくる人126円、家賃47円、光熱費31円、袋9円、店に残る43円。合計360円。画面に「架空」と書く。
・画面：濃い緑 #1c4a38 の無地。左上に題を2行（丸みのある太いゴシック、50px）。画面の下半分に、横長の角食パン1本を、ななめ上から見た向きで大きく置く（画面の幅の約9割）。
・パンの絵：手前の面はこんがりした茶色、上の面は濃い茶、切り口は生成り #fff3d6 に小さな気泡。平行の線がそろう描き方（遠くが小さくならない）にして、厚さをそのまま比べられるようにする。
・厚さは「パン全体の長さ × 金額 ÷ 360」で計算する。9円の袋が薄くなっても、のばさない。
・動きの順番：
 1) はじめは切れていない1本。
 2) 0.7秒から0.62秒おきに、パン切り包丁が真上から入り、金額の境目で切る。
 3) 切れたら、右側全体が右へずれて27pxのすきまが開き、切り口が見える。すぐ下に、厚さと同じ幅の線・金額・名前を出す。広がった分だけ全体を左へ寄せ、画面からはみ出さない。
 4) 最後の1切れは62px離し、線と文字を黄色 #ffc93d にする。
 5) その真上に「43円」を、ほかの金額の4倍以上の大きさで出す。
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
const gap = (i) => easeOut((t - cutAt(i)) / .5) * (i === 4 ? 62 : 27);` });
NOTE.bread = { verify:'店・値段・内訳は、この見本のために作った架空の数字です。本当の食パンの原価ではありません。6つの厚さの合計が360円分の長さと同じになることを、計算で確かめました。' };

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

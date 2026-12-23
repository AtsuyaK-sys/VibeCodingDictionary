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

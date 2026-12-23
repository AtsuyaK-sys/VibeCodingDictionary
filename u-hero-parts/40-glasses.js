/* ---------- 眼鏡店 ---------- ぼけた画面に、レンズの中だけ、はっきり読める所ができる */
IT.glasses = { name:'眼鏡店のぼけた画面：レンズが通った所だけ、読める', en:'Read Through the Lens', h:540, wide:true, tags:['ぼけ', '眼鏡', '視力表', '読む順番'],
  desc:'開いた画面は、度の合わない眼鏡のようにぼけています。右からべっ甲の眼鏡がすべって来て、まず見出しと本文、次に視力表の上で、「速く動いて、止まる」をくり返します。読めるのは、レンズの中だけ。止まる所では、文がまるごと1枚のレンズに入ります。さいごに眼鏡が真ん中へ来て、両方のレンズで全部が読め、少しずり落ちて、くいっと上がります。レンズの通り道が、そのまま読んでほしい順番です。眼鏡店・検査・「見えるようになる」ことを売るサイトに向きます。',
  recipe:[['画面の割合', '最後は眼鏡が画面いっぱい（1枚のレンズが幅の約46%・高さの約89%）。左のレンズに見出し、右に視力表とボタン。スマホは眼鏡を縦に向け、上のレンズに見出し、下に視力表'], ['文字の比', '見出しは幅の8.3%（幅950pxで約79px、太さ900）、本文15px。視力表の輪は 120・62・30px'], ['輪の割合', '直径5：線の太さ1：切れ目1'], ['ぼけ', '画面の幅の1.35%（約13px）。スマホは7px'], ['時間', '0.25〜1.2秒 見出しと本文へ（1秒止まる）／2.2〜2.7秒 視力表へ（0.6秒止まる）／3.3〜4.35秒 真ん中へ来る（0.97倍→1倍）'], ['しぐさ', '4.35〜4.75秒 15pxずり落ちる／4.9〜5.12秒 5px行き過ぎるまで上げる'], ['色', '地 #dcebe0、うすい輪 #c5dccd、墨 #14201b、べっ甲 #b8712a と #2e1408']],
  reduce:'眼鏡をかけて、全部が読める1枚で止めます。',
  prompt:`眼鏡店のサイトの、最初の画面を作ってください。はじめは画面がぼけていて、眼鏡のレンズが通った所だけ、はっきり読める演出です。

・しくみ：同じ画面を2枚重ねる。下はぼかした物（filter:blur、画面の幅の1.35%）、上はぼかさない物。上を、眼鏡のレンズ2枚の形の clip-path: path(…) で切り取り、眼鏡と一緒に動かす。読み上げに出すのは1枚だけ。
・画面の組み方：うすい緑の地。左半分に見出し「読める、うれしい。」を2行、右半分に視力表の輪（直径5・線1・切れ目1の割合）を、大1つ・中2つ・小3つと下ほど小さく並べる。うしろに、地より少し濃い大きな輪を1つ。
・色：地 #dcebe0、うすい輪 #c5dccd、墨 #14201b、べっ甲（#b8712a に焦げ茶 #2e1408 のにじんだまだら）。
・文字：見出しは太さ900のゴシックで、画面の幅の8.3%。本文は15px。約5対1の差を付ける。
・動きの順番：0.25〜1.2秒 眼鏡が右から来て、右のレンズに見出しと本文がまるごと入る所で止まる → 1秒読ませる → 0.5秒で、左のレンズに視力表が入る所へ → 0.6秒止まる → 1.05秒かけて真ん中へ来る（0.97倍→1倍）。止まる所で、文や輪がふちで欠けないようにする。目の動きのように、移る時は速く、読む所ではしっかり止める。
・さいごのしぐさ：0.4秒で15pxずり落ち、少し止まってから、0.2秒でくいっと上がる。
・眼鏡は、ふちの上に細い光、下に細い影を付け、画面から離れている間は影を大きくぼかす。
・ボタン「眼鏡をはずす」を右のレンズの下に置く。押すと画面がぼけ、小さい眼鏡がマウスや指に付いてくる。もう一度押すと、かけ直す。
・スマホ：眼鏡を90度回して縦に向ける。上のレンズに見出しと本文（中央ぞろえ）、下のレンズに視力表とボタンを入れ、真ん中に、つなぎの弧と鼻あてを見せて、眼鏡だと分かるようにする。
・動きを減らす設定では、かけ終わった1枚を最初から出す。
・入れない物：画面全体がじわっと晴れるだけの動き、丸い虫めがね、光の玉。`,
  code:`<div class="page blur" aria-hidden="true">…同じ中身…</div>
<div class="page clear">…中身…</div>
<style>.blur > * { filter: blur(1.35vw); }</style>
<script>
// 眼鏡の位置 x, y と大きさ s から、左右のレンズの輪かくを作り、上の1枚を切り取る
function put(x, y, s) {
  const d = [-1, 1].map(side => lensPath(x + side * gap * s, y, s)).join('');
  clear.style.clipPath = \`path('\${d}')\`;
  drawFrame(x, y, s);                 // 同じ輪かくを、べっ甲の線でなぞる
}
<\/script>`,
  init:(el) => { const rg = (...a) => a.map(r => `<i style="--r:${r}deg"></i>`).join(''), pg = `<b class="bg"></b><div class="L"><p class="nm">めがね工房　ひとみ坂</p><p class="h">読める、<br>うれしい。</p><p class="ld">検査は予約なしで、三十分。<br>合わない眼鏡も、お持ちください。</p></div><div class="R"><p class="c1">${rg(0)}</p><p class="c2">${rg(90, 180)}</p><p class="c3">${rg(-90, 0, 135)}</p></div>`;
    return hero(el, 'glasses', 5.6, `<h3 class="sr-only">読める、うれしい。</h3><div class="pg blur" aria-hidden="true">${pg}</div><div class="pg clear">${pg}</div><button type="button" aria-pressed="false">眼鏡をはずす</button>`, (S) => {
      const { w, h, dpr:D, nar, $, ptr } = S, clear = $('.clear'), btn = $('button'); clear.querySelector('.h').setAttribute('aria-hidden', 'true');
      const Q = nar ? PI / 2 : 0, A = (nar ? h : w) * .232, B = nar ? w * .462 : h * .447, G = (nar ? h : w) * .262, RIM = nar ? 15 : 21, small = nar ? .6 : .66, NEAR = .97, cx1 = w / 2, cy1 = h * .5;   // s＝1 が、かけた時の大きさ。Q：スマホは眼鏡を縦に向け、上のレンズに見出し、下のレンズに視力表を入れる
      // レンズの形。まるみのある四角（点は、中心からの割合）
      const LP = [[-1, -.28], [-1, -.86], [-.62, -1], [-.05, -1], [.62, -1], [1, -.8], [1, -.22], [1, .58], [.55, 1], [-.02, 1], [-.6, 1], [-1, .5], [-1, -.28]];
      const lens = (x, y, s, th, m, grow = 0) => { const c = cos(th), n = sin(th); return LP.map(([a, b]) => { const u = (m * G + -m * a * (A + grow / s)) * s, v = b * (B + grow / s) * s; return [x + u * c - v * n, y + u * n + v * c]; }); };
      const pathC = (g, p) => { g.moveTo(...p[0]); for (let i = 1; i < 13; i += 3) g.bezierCurveTo(...p[i], ...p[i + 1], ...p[i + 2]); g.closePath(); }, pathS = (p) => { const f = (q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1); let s = 'M' + f(p[0]); for (let i = 1; i < 13; i += 3) s += 'C' + f(p[i]) + ',' + f(p[i + 1]) + ',' + f(p[i + 2]); return s + 'Z'; };
      // べっ甲のもよう
      const tor = sheet(420, 300, 1, (g, W, H) => { const r = rng(31); g.fillStyle = '#b8712a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++){ const x = r() * W, y = r() * H, a = 14 + r() * 46; for (const [ox, oy] of [[0, 0], [W, 0], [-W, 0], [0, H], [0, -H]]){ const R = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, a); const c = i % 4 === 0 ? '226,160,74' : '46,20,8'; R.addColorStop(0, `rgba(${c},.95)`); R.addColorStop(.6, `rgba(${c},.75)`); R.addColorStop(1, `rgba(${c},0)`); g.fillStyle = R; g.fillRect(x + ox - a, y + oy - a, a * 2, a * 2); } } });
      const frame = (g, x, y, s, th, lift) => { const Ls = [-1, 1].map(m => lens(x, y, s, th, m)), pat = g.createPattern(tor, 'repeat'), rs = RIM * (.35 + .65 * s); pat.setTransform(new DOMMatrix().translateSelf(x, y).rotateSelf(th * 180 / PI).scaleSelf(.45 + .55 * s));
        g.lineJoin = 'round'; g.lineCap = 'round';
        // レンズの色と、ななめの照り返し
        g.save(); g.beginPath(); Ls.forEach(p => pathC(g, p)); g.clip(); g.translate(x, y); g.rotate(th); g.fillStyle = 'rgba(255,255,255,.34)'; for (const m of [-1, 1]){ const X = m * G * s; g.beginPath(); g.moveTo(X + A * s * .50, -B * s); g.lineTo(X + A * s * .74, -B * s); g.lineTo(X + A * s * 1.0, -B * s * .30); g.lineTo(X + A * s * 1.0, B * s * .08); g.closePath(); g.fill(); } g.restore();
        const all = () => { g.beginPath(); Ls.forEach(p => pathC(g, p)); }, arm = () => { g.save(); g.translate(x, y); g.rotate(th); g.scale(s, s); g.beginPath(); const e = G - A; g.moveTo(-e - RIM * .1, -B * .26); g.bezierCurveTo(-e * .6, -B * .50, e * .6, -B * .50, e + RIM * .1, -B * .26); g.restore(); }, pads = () => { g.save(); g.translate(x, y); g.rotate(th); g.scale(s, s); g.fillStyle = 'rgba(250,244,226,.92)'; g.strokeStyle = 'rgba(90,60,30,.55)'; g.lineWidth = 1.2; for (const m of [-1, 1]){ g.save(); g.translate(m * (G - A - RIM * .1), B * .10); g.rotate(-m * .22); g.beginPath(); g.ellipse(0, 0, RIM * .36, RIM * 1.02, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); } g.restore(); }, ends = () => { g.save(); g.translate(x, y); g.rotate(th); g.scale(s, s); g.beginPath(); for (const m of [-1, 1]){ g.moveTo(m * (G + A * .97), -B * .52); g.lineTo(m * (G + A + RIM * 1.4), -B * .56); } g.restore(); };
        g.save(); g.shadowColor = `rgba(20,50,38,${.5 - .2 * lift})`; g.shadowBlur = (8 + 26 * lift) * D; g.shadowOffsetY = (5 + 22 * lift) * D; g.strokeStyle = '#4a240f'; g.lineWidth = rs * 1.12; all(); g.stroke(); g.lineWidth = rs * 1.25; arm(); g.stroke(); ends(); g.stroke(); g.restore();
        g.strokeStyle = pat; g.lineWidth = rs * 1.2; arm(); g.stroke(); ends(); g.stroke(); g.lineWidth = rs; all(); g.stroke();
        g.save(); g.translate(-rs * .12, -rs * .24); g.strokeStyle = 'rgba(255,236,200,.5)'; g.lineWidth = rs * .14; all(); g.stroke(); arm(); g.stroke(); g.restore(); g.save(); g.translate(rs * .06, rs * .3); g.strokeStyle = 'rgba(20,6,0,.35)'; g.lineWidth = rs * .2; all(); g.stroke(); g.restore(); pads(); };
      // 止まる所は2つ。1つめは2枚めのレンズに見出しと文が、2つめは1枚めのレンズに視力表が、まるごと入る
      const on = (X, Y, m, a) => [X - m * G * NEAR * cos(Q + a), Y - m * G * NEAR * sin(Q + a)], T1 = .02, T2 = -.02, HD = nar ? [w * .49, h * .238] : [w * .244, h * .5], CH = nar ? [w * .5, h * .762] : [w * .762, h * .5], HOLD = nar ? [w * .5, h * .34] : [w * .5, h * .5];
      const px = [[.25, nar ? [w * 1.9, h * .1] : [w * 1.75, h * .3]], [1.2, on(...HD, 1, T1), ease.outCubic], [2.2, on(...HD, 1, T1)], [2.7, on(...CH, -1, T2), ease.inOutCubic], [3.3, on(...CH, -1, T2)], [4.35, [cx1, cy1], ease.inOutCubic]];
      let off = 0, m = 0, mx = HOLD[0], my = HOLD[1];                                   // m：1＝手に持っている
      btn.onclick = () => { S.skip(); off = off ? 0 : 1; mx = HOLD[0]; my = HOLD[1]; if (S.rm) m = off; btn.setAttribute('aria-pressed', !!off); btn.textContent = off ? '眼鏡をかける' : '眼鏡をはずす'; S.redraw(); };
      S.reset = () => { off = m = 0; btn.textContent = '眼鏡をはずす'; };
      S.tick = (dt) => { m = damp(m, off, 7, dt); if (off && ptr.over){ mx = damp(mx, ptr.px, 10, dt); my = damp(my, ptr.py, 10, dt); } };
      S.draw = (t) => { let [x, y] = track(px, t), s = track([[3.3, NEAR], [4.35, 1, ease.inOutCubic]], t), th = Q + track([[.25, .28], [1.2, T1, ease.outCubic], [2.2, T1], [2.7, T2], [3.3, T2], [4.2, 0]], t), lift = 1 - sm(3.3, 4.35, t);
        const slip = track([[4.35, 0], [4.75, nar ? 9 : 15, ease.inQuad], [4.9, nar ? 9 : 15], [5.12, nar ? -3 : -5, ease.outCubic], [5.4, 0]], t); if (nar) x -= slip; else y += slip;        // ずり落ちて、くいっと上げる
        x = lerp(x, mx, m); y = lerp(y, my, m); s = lerp(s, small, m);
        clear.style.clipPath = `path('${[-1, 1].map(q => pathS(lens(x, y, s, th, q))).join('')}')`; frame(S.g, x, y, s, th, max(lift * .7, m));
        const k = pr(t, 4.7, .5); btn.style.opacity = k; btn.style.visibility = k > 0 ? 'visible' : 'hidden'; };
    }); } };
NOTE.glasses = { source:[['雑学ネタ帳：視力検査とランドルト環', 'https://zatsuneta.com/archives/005397.html']], checked:CK, verify:'視力表の輪の割合（直径5・線の太さ1・切れ目1）は、出典で確かめました。店の名前・検査の時間は架空です。輪の大きさは見た目で決めた物で、本物の視力検査には使えません。' };

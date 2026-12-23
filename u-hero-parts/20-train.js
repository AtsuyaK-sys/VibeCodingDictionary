/* ---------- 夜行列車 ---------- トンネルの出口のふちが、夜の画面を朝に張りかえる */
IT.train = { name:'夜行列車のトンネル出口で、題字の色が夜から朝に変わる', en:'Out of the Tunnel', h:540, wide:true, tags:['車窓', '旅', '色の反転', '奥行き'],
  init:(el) => { const words = `<p class="nm">夜行特急　かわたれ</p><p class="h">${'朝は、<br>左の窓から。'}</p>`; return hero(el, 'train', 6.6, `
    <div class="win"><h3 class="sr-only">朝は、左の窓から。</h3><div class="lay ni" aria-hidden="true">${words}</div><div class="lay mo" aria-hidden="true">${words}</div></div>
    <div class="ft"><p class="clk"><b>5:48</b><span>灘ノ浦の手前</span></p>
      <div class="ln" role="img" aria-label="東都 22時40分発、灘ノ浦 5時52分、鳴崎 7時15分着。灘ノ浦の手前にトンネルがあります。"><i class="tun"></i><i class="on"></i><i class="st" style="left:0"><b>22:40</b>東都</i><i class="st" style="left:62%"><b>5:52</b>灘ノ浦</i><i class="st r" style="left:100%"><b>7:15</b>鳴崎</i><i class="me"></i></div>
      <button type="button">左の窓の席をとる</button></div>`, (S) => {
    const { w, h, dpr:D, nar, $, $$ } = S, m = nar ? 8 : 14, fh = nar ? 168 : 122, W = w - m * 2, H = h - fh - m, ho = H * (nar ? .76 : .72), V = W * 1.2, OUT = 2.5, r = rng(12), sx = W * (nar ? .33 : .7), sr = nar ? 58 : 92;
    Object.assign($('.win').style, { left:m + 'px', top:m + 'px', width:W + 'px', height:H + 'px' }); $('.ft').style.height = fh + 'px';
    const wob = (g, y, a, s, x0 = 0, x1 = W) => { for (let x = x0; x <= x1 + 14; x += 14) g.lineTo(x, y + a * noise(x * .011 + s, s * 3)); };
    const sky = (cs) => sheet(W, H, D, (g) => { cs.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.moveTo(-10, H); g.lineTo(-10, 0); const y = i ? ho * (.34 + .66 * pow(i / cs.length, .8)) - 12 : -20; g.lineTo(0, y); wob(g, y, i ? 9 : 0, i * 2.1); g.lineTo(W + 20, H); g.fill(); }); });
    const sky0 = sky(['#c9d2cf', '#cfcfc6', '#d8ccba', '#e2c6a8']), sky1 = sky(['#f7e4ca', '#f8d5b0', '#f6bd90', '#f0a071']);
    // 横にくり返す景色。幅 pw の絵を2枚つなげて流す
    const strip = (pw, ph, f) => sheet(pw, ph, D, (g) => { for (const o of [-pw, 0, pw]){ g.save(); g.translate(o, 0); f(g, rng(f.length + pw)); g.restore(); } });
    const capeW = W * 1.6, cape = strip(capeW, 80, (g) => { g.fillStyle = '#9aa5a3'; g.beginPath(); g.moveTo(capeW * .02, 80); g.bezierCurveTo(capeW * .1, 62, capeW * .12, 26, capeW * .2, 24); g.bezierCurveTo(capeW * .27, 22, capeW * .3, 52, capeW * .4, 58); g.bezierCurveTo(capeW * .46, 62, capeW * .5, 74, capeW * .56, 80); g.fill(); g.fillRect(capeW * .205, 10, 5, 18); g.fillRect(capeW * .205 - 2, 8, 9, 3); });
    const isW = W * 1.9, isl = strip(isW, 70, (g) => { g.fillStyle = '#24424f'; for (const [x, a, b] of [[.12, 60, 34], [.17, 40, 22], [.71, 90, 26]]){ g.beginPath(); g.moveTo(isW * x - a, 70); g.bezierCurveTo(isW * x - a * .7, 70 - b * 1.5, isW * x + a * .5, 70 - b * 1.3, isW * x + a, 70); g.fill(); } });
    const pine = (g, x, y, s, q) => { g.strokeStyle = g.fillStyle = '#16232b'; g.lineWidth = s * .07; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * .12 * q, y - s * .5, x - s * .05 * q, y - s); g.stroke(); for (let i = 0; i < 5; i++){ const k = i / 4, cy = y - s * (.5 + .52 * k), a = s * (.42 - .26 * k), cx = x + (i % 2 ? 1 : -1) * s * .13 * (1 - k); g.beginPath(); g.ellipse(cx, cy, a, s * .085, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(cx + a * .2, cy - s * .05, a * .6, s * .075, 0, 0, TAU); g.fill(); } };
    const nW = W * 2.3, nh = nar ? 130 : 170, near = strip(nW, nh, (g, q) => { g.fillStyle = '#16232b'; g.beginPath(); g.moveTo(0, nh); g.lineTo(0, nh - 20); for (let x = 0; x <= nW; x += 12) g.lineTo(x, nh - 20 - 9 * sin(x / nW * TAU * 3) - 4 * sin(x / nW * TAU * 8)); g.lineTo(nW, nh); g.fill(); for (const [x, s] of nar ? [[.2, 84], [.29, 60], [.76, 92]] : [[.1, 100], [.145, 76], [.62, 128], [.665, 88], [.9, 70]]) pine(g, nW * x, nh - 16, s, q() < .5 ? 1 : -1); });
    /* トンネルの壁：出口からの距離で描く（明かり 620px おき、ケーブルの留め具 310px おき） */
    const wl = W * 1.35, wall = (g, E) => { g.save(); g.beginPath(); g.rect(0, 0, max(0, E), H); g.clip(); g.fillStyle = '#0c1017'; g.fillRect(0, 0, W, H); const k0 = E;
      for (let i = 0; i < 40; i++){ const x = k0 - 30 - i * 155; if (x < -60 || x > W) continue; g.fillStyle = i % 4 ? 'rgba(120,135,150,.09)' : 'rgba(150,165,180,.17)'; g.fillRect(x, 0, 34, H); }
      for (let i = 0; i < 9; i++){ const x = k0 - 190 - i * 620, y = H * (nar ? .74 : .80); if (x < -60 || x > W) continue; g.fillStyle = '#cfc6b4'; g.fillRect(x, y, 86, 25); g.fillStyle = '#18202e'; g.font = '700 14px "Noto Sans JP",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`出口 ${i * 20 + 10}m`, x + 43, y + 13.5); }   // 出口までの距離の札。数字がへっていく
      g.lineWidth = 3; for (const [y, sag, c] of [[.60, 20, '#2b323b'], [.65, 25, '#232a33'], [.71, 17, '#303842']]){ g.strokeStyle = c; g.beginPath(); for (let i = 0; i < 26; i++){ const a = k0 - 40 - i * 310, b = a - 310; if (a < -20 || b > W + 20) continue; g.moveTo(a, H * y); g.quadraticCurveTo((a + b) / 2, H * y + sag * 2, b, H * y); } g.stroke(); }
      for (let i = 1; i < 12; i++){ const x = k0 + 130 - i * 620; if (x < -260 || x > W + 260) continue; const G = g.createLinearGradient(x - 150, 0, x + 150, 0); G.addColorStop(0, 'rgba(255,196,120,0)'); G.addColorStop(.5, 'rgba(255,206,140,1)'); G.addColorStop(1, 'rgba(255,196,120,0)'); g.fillStyle = G; g.fillRect(x - 150, H * .5 - 3, 300, 6); const R = g.createRadialGradient(x, H * .5, 0, x, H * .5, 170); R.addColorStop(0, 'rgba(255,180,100,.2)'); R.addColorStop(1, 'rgba(255,180,100,0)'); g.fillStyle = R; g.fillRect(x - 170, H * .5 - 170, 340, 340); }
      g.restore(); };
    // 出口に近い壁ほど、外の光を受ける
    const spill = (g, E) => { if (E > W + 520) return; const G = g.createLinearGradient(E, 0, E - 420, 0); G.addColorStop(0, 'rgba(170,164,152,.7)'); G.addColorStop(.12, 'rgba(140,136,130,.42)'); G.addColorStop(1, 'rgba(150,150,150,0)'); g.fillStyle = G; g.fillRect(max(0, E - 420), 0, min(E, W) - max(0, E - 420), H); if (E < W + 60 && E > -60){ g.fillStyle = '#4c4a48'; g.fillRect(E - 34, 0, 34, H); g.fillStyle = '#716c66'; for (let i = 0; i < 9; i++) g.fillRect(E - 32, i * H / 8 - 20, 30, H / 8 - 4); } };
    /* 窓に映る自分：暗い間だけ見える */
    const me = sheet(nar ? 200 : 300, nar ? 260 : 330, D, (g, a, b) => { const s = b / 330; g.scale(s, s); g.fillStyle = '#6b4a35'; g.beginPath(); g.moveTo(10, 330); g.bezierCurveTo(16, 236, 60, 222, 112, 210); g.lineTo(186, 210); g.bezierCurveTo(240, 222, 284, 240, 290, 330); g.fill();
      g.fillStyle = '#a97650'; g.beginPath(); g.moveTo(122, 160); g.lineTo(120, 214); g.quadraticCurveTo(150, 244, 178, 214); g.lineTo(176, 160); g.fill(); g.beginPath(); g.ellipse(149, 120, 44, 56, 0, 0, TAU); g.fill();
      g.fillStyle = '#3a271f'; g.beginPath(); g.moveTo(94, 178); g.bezierCurveTo(78, 60, 112, 40, 150, 40); g.bezierCurveTo(192, 40, 220, 64, 204, 178); g.quadraticCurveTo(190, 188, 182, 176); g.quadraticCurveTo(196, 120, 176, 92); g.quadraticCurveTo(140, 104, 116, 90); g.quadraticCurveTo(100, 126, 116, 176); g.quadraticCurveTo(106, 188, 94, 178); g.fill();
      g.strokeStyle = '#5b3a28'; g.lineWidth = 3.4; g.lineCap = 'round'; for (const x of [131, 168]){ g.beginPath(); g.moveTo(x - 9, 122); g.quadraticCurveTo(x, 128, x + 9, 122); g.stroke(); } g.beginPath(); g.moveTo(150, 128); g.lineTo(147, 142); g.moveTo(142, 156); g.quadraticCurveTo(150, 160, 158, 155); g.stroke();
      g.fillStyle = '#d9b98f'; g.beginPath(); g.roundRect(120, 258, 60, 52, 6); g.fill(); g.strokeStyle = '#d9b98f'; g.lineWidth = 7; g.beginPath(); g.arc(186, 282, 14, -PI / 2, PI / 2); g.stroke(); g.fillStyle = '#a97650'; for (let i = 0; i < 4; i++){ g.beginPath(); g.roundRect(102, 262 + i * 11, 34, 10, 5); g.fill(); } });
    /* 窓に映る車内：天井の明かり・荷物だな・となりの座席。うすく重ねる */
    const cab = sheet(W, H, D, (g) => { const a = nar ? W * .02 + 100 : W * .6 + 150, s = nar ? .8 : 1; for (const [y, k] of [[H * .055, .5], [H * .10, .2]]){ const G = g.createLinearGradient(0, 0, W, 0); G.addColorStop(0, 'rgba(255,220,160,0)'); G.addColorStop(.5, `rgba(255,220,160,${k})`); G.addColorStop(1, `rgba(255,220,160,${k * .5})`); g.fillStyle = G; g.fillRect(0, y, W, 5); }
      g.fillStyle = 'rgba(150,72,48,.85)'; for (const x of [a - 96 * s, a + 116 * s + 60]){ g.beginPath(); g.roundRect(x - 78 * s, H - 232 * s, 156 * s, 260 * s, 30 * s); g.fill(); } g.fillStyle = 'rgba(214,196,160,.8)'; for (const x of [a - 96 * s, a + 116 * s + 60]){ g.beginPath(); g.roundRect(x - 52 * s, H - 222 * s, 104 * s, 54 * s, 10 * s); g.fill(); } });
    const E = (t) => W + V * (OUT - t);
    const ni = $('.ni'), mo = $('.mo'), clk = $('.clk b'), mk = $('.me'), on = $('.on'), pl = $('.clk span'), btn = $('button'); let ck = '', was = '';
    btn.onclick = () => { S.skip(); const p = btn.classList.toggle('ok'); btn.textContent = p ? '7号車 左の窓・4番' : '左の窓の席をとる'; };
    const roll = (g, img, pw, ph, x, y) => { x = -mod(x, pw); while (x < W){ g.drawImage(img, x, y, pw, ph); x += pw; } };
    S.draw = (t) => { const g = S.g, e = E(t), q = max(0, t - OUT), up = pr(t, OUT + .2, 3.6, ease.outQuad); g.fillStyle = '#18202e'; g.fillRect(0, 0, w, h);
      g.save(); g.beginPath(); g.roundRect(m, m, W, H, nar ? 16 : 24); g.clip(); g.translate(m, m);
      if (e < W){ g.save(); g.beginPath(); g.rect(max(0, e), 0, W, H); g.clip();
        g.drawImage(sky0, 0, 0, W, H); g.globalAlpha = up; g.drawImage(sky1, 0, 0, W, H); g.globalAlpha = 1;
        const sy = ho + sr * (1.02 - 1.55 * up); g.fillStyle = '#e0452a'; g.beginPath(); g.arc(sx, sy, sr, 0, TAU); g.fill();
        roll(g, cape, capeW, 80, 120 + q * 7, ho - 78);
        g.fillStyle = '#3f6a7a'; g.fillRect(0, ho, W, H - ho); g.fillStyle = '#35596a'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, ho + 30); wob(g, ho + 30, 5, 5); g.lineTo(W, H); g.fill();
        const n = 9; for (let i = 0; i < n; i++){ const y = ho + 3 + i * i * .9 + i * 5, a = sr * (1.02 - .06 * i) * up * (.75 + .25 * sin(t * (1.6 + i * .13) + i * 2)), dx = 7 * sin(t * 1.1 + i * 1.7); g.fillStyle = i % 3 === 1 ? '#f6bd90' : '#e0452a'; g.beginPath(); g.roundRect(sx - a + dx, y, a * 2, 2.6 + i * .5, 3); g.fill(); }
        roll(g, isl, isW, 70, 60 + q * 26, ho + 12 - 58); roll(g, near, nW, nh, nW * .3 + q * 170, H - nh + 6);
        g.fillStyle = 'rgba(14,20,26,.9)'; for (let i = 0; i < 40; i++){ const x = mod(i * 260 - q * V, 40 * 260) - 260; if (x < W) g.fillRect(x, H - 30, 26, 30); } g.fillRect(0, H - 34, W, 7);   // 線路のわきの、低い柵
        g.restore(); }
      if (e > 0){ wall(g, e); g.save(); g.beginPath(); g.rect(0, 0, e, H); g.clip(); const a = nar ? 200 : 300, b = nar ? 260 : 330, X = (nar ? W * .02 : W * .6) + 2.5 * sin(t * 2.1), Y = H - b + 2 + sin(t * 9) * .8, lx = mod(X + a / 2 - e - 130 + 310, 620) - 310, lamp = exp(-lx * lx / 26000);   // lamp：壁の明かりが、顔のうしろを通る強さ。外が明るいほど、映りはうすくなる
        g.globalAlpha = .34 - .12 * lamp; g.drawImage(cab, 3 * sin(t * 2.1), 0, W, H); g.globalAlpha = .15; g.drawImage(me, X + 10, Y - 5, a, b); g.globalAlpha = .56 - .24 * lamp; g.drawImage(me, X, Y, a, b);
        const sc = b / 330; g.lineCap = 'round'; for (let i = 0; i < 3; i++){ const q = mod(t * .45 + i / 3, 1); g.globalAlpha = .34 * sin(PI * q); g.strokeStyle = '#f3e6cf'; g.lineWidth = 3; g.beginPath(); const x0 = X + (138 + i * 13) * sc, y0 = Y + (250 - q * 46) * sc; g.moveTo(x0, y0); g.quadraticCurveTo(x0 + 7 * sin(t * 2 + i * 2), y0 - 11 * sc, x0, y0 - 22 * sc); g.stroke(); }
        g.restore(); spill(g, e); }
      g.restore();
      const cut = clamp(e / W); ni.style.clipPath = `inset(0 ${((1 - cut) * 100).toFixed(2)}% 0 0)`; mo.style.clipPath = `inset(0 0 0 ${(cut * 100).toFixed(2)}%)`;
      const mi = 48 + floor(clamp((t - OUT) / 3.6, 0, 1) * 4), s = `5:${mi}`; if (s !== ck){ ck = s; clk.textContent = s; }
      const st = t < OUT + .5 ? 'トンネルの中' : mi < 52 ? 'まもなく灘ノ浦' : '灘ノ浦'; if (st !== was) pl.textContent = was = st;
      const pos = t < OUT ? lerp(.5, .55, t / OUT) : lerp(.55, .62, clamp((t - OUT) / 3.6)); mk.style.left = pos * 100 + '%'; on.style.width = pos * 100 + '%'; };
  }); },
  desc:'画面そのものを、列車の窓に見立てます。はじめはトンネルの中で、壁の明かりと「出口まで」の札が後ろへ流れ、窓には、湯気の立つカップを持った自分と座席がうすく二重に映っています。右から出口の石のふちが横切ると、通った所から朝の海に変わり、白い題字は同じ線を境に紺へ変わります。外が明るくなるので、映っていた自分も消えます。下の路線図では、赤い丸がトンネルの印を抜けて次の駅へ進みます。旅行・宿・夜から朝へ移る企画の、最初の画面に向きます。',
  recipe:[['画面の割合', '窓が約75%、下の帯が約23%（122px）。スマホは窓が約70%で、題字を縦書きにする'], ['文字の比', '題字は幅の8.4%（幅950pxで約80px、太さ400、字間0.06）、時刻50px、小さい字13〜14px'], ['ふちの速さ', '1秒に窓の幅の1.2倍。2.5秒に右端から入り、約0.83秒で左端へ抜ける'], ['景色の速さ', '近い物ほど速い。壁と柵＝窓の幅の1.2倍／秒、松170px／秒、島26px／秒、岬7px／秒、太陽は動かない'], ['日の出', '2.7秒から3.6秒かけて、太陽の半径の1.55倍だけ上がる。最後はゆっくり'], ['色', '夜 #0c1017、紺 #1a2740、朝の空 #f7e4ca → #f0a071（4段の平らな帯）、太陽 #e0452a、海 #35596a']],
  reduce:'太陽がのぼりきった、朝の1枚で止めます。',
  prompt:`夜行列車の予約サイトの、最初の画面を作ってください。画面を列車の窓に見立て、トンネルの出口のふちが横切ると、夜から朝へ変わる演出です。

・画面の組み方：外側は紺 #18202e の車内。上の約75%を、角の丸い窓（まわりに14pxの余白）にする。下の約23%は、左に大きな時刻、中央に路線図の線、右にボタン。
・文字：ゴシックの細め（太さ400）で、題字「朝は、左の窓から。」を2行、画面の幅の8.4%の大きさ、字間を少し広く。時刻は50px、小さい字は13px。
・はじめの2.5秒：トンネルの中。ほぼ黒の壁に、橙色の明かりが1秒に2個ほど流れ、たるんだ3本のケーブルが上下にゆれて見える。「出口 50m」「出口 30m」と数がへる札も流す。窓には、湯気の立つカップを持った人と座席・天井の明かりがうすく映る。人は10pxずらした、もっとうすい像を重ねて、二重ガラスの映りにする。壁の明かりが後ろを通る時は、映りを少しうすくする。題字は白。
・2.5秒：トンネルの出口（石を積んだ縦のふち）が右端から入り、0.8秒で左へ通り抜ける。ふちの右側だけを朝の景色にし、題字も同じ線を境に白から紺 #1a2740 へ変える（同じ題字を2枚重ね、clip-path で切り分ける）。映っていた人は、ふちより左の暗い所にだけ残す。
・朝の景色：空はなめらかなぼかしにせず、クリーム色 #f7e4ca から橙 #f0a071 まで4段の平らな帯。海は青緑 #35596a。朱色 #e0452a の太陽が3.6秒かけて水平線から上がり、だんだんゆっくりになる。海には横線の照り返し。
・奥行き：近い物ほど速く左へ流す（柵が最速、松、島、岬の順におそく）。太陽と空は動かさない。
・路線図：赤い丸がトンネルの印を抜け、「5:52」の駅まで進む。時刻も 5:48 から 5:52 へ。
・スマホ：題字は縦書きで右上、太陽は左下。帯は時刻とボタンを1段目、路線図を2段目にする。
・動きを減らす設定では、朝の1枚を最初から出す。
・入れない物：全体が一度に切りかわるフェード、紫のグラデーション、窓の外の光の粒。`,
  code:`<!-- 同じ題字を2枚重ね、出口のふち（edge）で切り分ける。読み上げ用は別に1つ -->
<h1 class="sr-only">朝は、左の窓から。</h1>
<p class="title night" aria-hidden="true">朝は、左の窓から。</p>
<p class="title dawn"  aria-hidden="true">朝は、左の窓から。</p>
<script>
const edge = clamp(1 - (t - 2.5) * 1.2);          // 1＝右端、0＝左端
night.style.clipPath = \`inset(0 \${(1 - edge) * 100}% 0 0)\`;
dawn.style.clipPath  = \`inset(0 0 0 \${edge * 100}%)\`;
drawDawn(edge); drawTunnel(edge);                 // 絵も同じ edge で切る
<\/script>` };
NOTE.train = { verify:'列車・駅・時刻は架空です。進む向きと窓の関係（右へ走る列車の、左の窓から見た景色は、右から左へ流れる）に合わせています。速さは見やすさで決めた値です。' };

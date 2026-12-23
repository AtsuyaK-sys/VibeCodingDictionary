/* ---------- ボタンの箱 ---------- 36個のボタンは増えも減りもしない。たずねることを変えると、同じ物が「色の列」「穴の島」「大きさのうず」に並ぶ */
IT.button = { name:'36個のボタンに質問すると、並びかわって答えになる', en:'Same Buttons, Three Answers', h:570, wide:true, tags:['分類', '写実の絵', '質問で選ぶ', '一覧の並べ方'],
  desc:'麻の布に出した36個の古いボタンが、質問を選ぶたびに並びかわります。「何色が多い？」では色ごとの列に、「どの穴が多い？」では3つの島に、「どれが大きい？」では小さい順のうずになります。同じ物でも、並べ方が変わると別のことが分かります。道具や素材の店、博物館の収蔵品、たくさんの商品をちがう見方で見せたい画面に。',
  init:(el) => lay(el, 'button', `
    <div class="head"><b>まるあな商店</b><span>問屋箱 12番　36個</span></div>
    <div class="ans" aria-hidden="true"><p></p><p></p></div>
    ${seg('ボタンの並べ方', ['箱から出したまま', '何色が多い？', 'どの穴が多い？', 'どれが大きい？'], 'q')}
    <p class="mx-u-layout-sr" aria-live="polite"></p>
    <div class="labs" aria-hidden="true"></div>`, (S) => {
    const { g, w, h, nar, dpr } = S, D = max(1.5, dpr), R = rng(5), AX = nar ? 0 : 306, AY = nar ? 252 : 0, AW = w - AX - (nar ? 0 : 14), AH = h - AY, F = min(1, w / 290), K = nar ? 1.36 * F : 2.12;   // K：1mm が何 px か
    const ans = S.$$('.ans p'), labs = S.$('.labs'), sr = S.$('.mx-u-layout-sr');
    /* 素材ごとの色。u,v は中心から ±1。返り値は 0〜255 の3色 */
    const hex = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mixc = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
    const MAT = {
      plain:(c) => (u, v, s) => c, 
      marble:(c, c2) => (u, v, s) => mixc(c, c2, clamp(.5 + 1.5 * fbm(u * 1.6 + s, v * 1.6 + 1.4 * fbm(u * 2 + s, v * 2), 0, 3))),
      shell:(c, c2) => (u, v, s) => { const q = fbm(u * 1.1 + s, v * 2.2, 0, 3), k = sin(q * 14 + v * 5) * .5 + .5; return mixc(mixc(c, [255, 226, 226], k * .5), c2, sm(.55, 1, sin(q * 9 + u * 3) * .5 + .5) * .7); },
      wood:(c, c2) => (u, v, s) => mixc(c, c2, clamp(.5 + .5 * sin((v + .22 * fbm(u * 1.2 + s, v, 0, 2)) * 26 + fbm(u * 2, v * 9 + s, 0, 2) * 3)) * .75),
      check:(c, c2) => (u, v, s) => { const a = floor((u + 2) * 3.4) % 2, b = floor((v + 2) * 3.4) % 2; return mixc(c, c2, (a + b) / 2 + .08 * noise(u * 40, v * 40)); },
      dots:(c, c2) => (u, v, s) => { const p = .46, i = round(v / p), x = u + (i & 1) * p / 2, a = hypot(x - round(x / p) * p, v - i * p); return mixc(c2, c, sm(.115, .15, a)); } };
    // [色の組, 素材, 主の色, 副の色, 穴の数, 直径mm]
    const RAW = [
      ['青', 'plain', '#2f5fa8', '', 4, 25], ['青', 'marble', '#1e3f7c', '#6f9cd0', 4, 26], ['青', 'plain', '#7fb0dc', '', 2, 13], ['青', 'shell', '#8fb8d6', '#5d8fc0', 2, 18], ['青', 'dots', '#24468c', '#f3efe2', 0, 23], ['青', 'plain', '#1d2f5c', '', 4, 20], ['青', 'marble', '#4d86bf', '#c4dcee', 4, 15], ['青', 'check', '#eef1ee', '#3d6fb4', 0, 27], ['青', 'plain', '#4677c2', '', 2, 11], ['青', 'plain', '#5a8fae', '', 4, 22],
      ['茶', 'wood', '#a8713f', '#6d4222', 4, 26], ['茶', 'wood', '#c79358', '#93602f', 2, 28], ['茶', 'marble', '#5a2f18', '#b8793c', 4, 23], ['茶', 'wood', '#8a5530', '#573015', 2, 19], ['茶', 'marble', '#7a4524', '#d0a060', 4, 16], ['茶', 'plain', '#6b3f27', '', 4, 14], ['茶', 'wood', '#b57e49', '#7a4d28', 4, 21], ['茶', 'marble', '#3d2114', '#95602f', 2, 24],
      ['白', 'shell', '#f4eee4', '#cfe0dc', 4, 22], ['白', 'shell', '#f7f1ea', '#d9e4ee', 2, 14], ['白', 'plain', '#f3ecdc', '', 4, 18], ['白', 'shell', '#efe8dd', '#e6d3dc', 4, 27], ['白', 'plain', '#fbf7ee', '', 2, 10], ['白', 'shell', '#f5efe6', '#cddfe0', 2, 25], ['白', 'plain', '#ece2cc', '', 4, 12],
      ['赤', 'plain', '#c22f2b', '', 4, 24], ['赤', 'marble', '#8e1a22', '#d95a4e', 2, 20], ['赤', 'check', '#f4ece2', '#c93a35', 0, 26], ['赤', 'plain', '#dd5a48', '', 2, 12], ['赤', 'plain', '#a3202c', '', 4, 17],
      ['緑', 'plain', '#3f7d55', '', 4, 21], ['緑', 'marble', '#24523c', '#86b28a', 4, 26], ['緑', 'dots', '#4e8a63', '#f6f0dc', 0, 19], ['緑', 'plain', '#8cb58c', '', 2, 15],
      ['黄', 'plain', '#e5b02e', '', 4, 23], ['黄', 'marble', '#d8921f', '#f3d27a', 2, 16]];
    const make = ([, m, c1, c2, holes, mm], n) => { const r = mm * K / 2, pad = 1.5, N = ceil((r + pad) * 2 * D), c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N), d = im.data, col = MAT[m](hex(c1), c2 ? hex(c2) : null), rot = R() * PI, seed = R() * 50, cloth = !holes, H = [];
      for (let i = 0; i < holes; i++){ const a = rot + i / holes * TAU, q = holes === 4 ? .235 : .19; H.push([cos(a) * q, sin(a) * q]); }
      const hr = holes === 4 ? .088 : .105, L = [-.48, -.62, .62], gl = m === 'wood' ? .12 : cloth ? .05 : m === 'shell' ? .6 : .5, rim = n % 3;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){ const u = ((i + .5) / N * 2 - 1) * (r + pad) / r, v = ((j + .5) / N * 2 - 1) * (r + pad) / r, q = hypot(u, v), al = clamp((1 - q) * r * D + .5); if (al <= 0) continue;
        // 断面の形の傾き：外の丸み、ふちの山、まん中のくぼみ
        let s = 0; if (cloth) s = pow(q, 2.4) * 1.5; else { s = sm(.86, 1, q) * 2.1; if (rim === 0) s += .75 * (sm(.62, .7, q) - sm(.7, .78, q)) * -1; else if (rim === 1) s += -.95 * sm(.42, .56, q) * (1 - sm(.56, .68, q)); else s += -.32 * q * (1 - sm(.7, .8, q)); }
        let nx = s * u / (q || 1), ny = s * v / (q || 1), ao = 1, dark = 0;
        for (const [a, b] of H){ const e = hypot(u - a, v - b); if (e < hr * 1.45){ const k = sm(hr * 1.45, hr * .95, e); nx -= k * 1.3 * (u - a) / hr; ny -= k * 1.3 * (v - b) / hr; dark = max(dark, sm(hr * 1.02, hr * .8, e)); } }
        if (cloth){ nx += .13 * noise(u * r * 1.1, v * r * 1.1); ny += .13 * noise(v * r * 1.1, u * r * 1.1 + 9); }
        const l = hypot(nx, ny, 1); nx /= l; ny /= l; const nz = 1 / l, dif = max(0, nx * L[0] + ny * L[1] + nz * L[2]) / .995, hz = nx * -.27 + ny * -.35 + nz * .9, sp = pow(max(0, hz), 60) * gl + pow(max(0, hz), 12) * gl * .16;
        let b = col(u, v, seed); const sh = .36 + .92 * dif, o = (j * N + i) * 4; for (let k = 0; k < 3; k++){ let z = b[k] * sh + 255 * sp; z = lerp(z, 34 - k * 6, dark * .88); d[o + k] = z; } d[o + 3] = al * 255; }
      x.putImageData(im, 0, 0); return c; };
    const B = RAW.map((a, i) => ({ i, col:a[0], holes:a[4], mm:a[5], r:a[5] * K / 2, c:make(a, i), m:new Mv([0, 0]), spin:R() < .5 ? -1 : 1, bow:(R() - .5) * 50 }));
    /* 4つの並べ方。どれも、36個の行き先と札を返す */
    const relax = (list, x0, y0, x1, y1, gap, pull) => { for (let n = 0; n < 400; n++){ for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++){ const A = list[a], C = list[b], dx = C.x - A.x, dy = C.y - A.y, d = hypot(dx, dy) || .01, o = A.r + C.r + gap - d; if (o > 0){ A.x -= dx / d * o / 2; A.y -= dy / d * o / 2; C.x += dx / d * o / 2; C.y += dy / d * o / 2; } } for (const q of list){ if (pull){ q.x += (pull[0] - q.x) * .02; q.y += (pull[1] - q.y) * .02; } q.x = clamp(q.x, x0 + q.r, x1 - q.r); q.y = clamp(q.y, y0 + q.r, y1 - q.r); } } return list; };
    const COL = ['青', '茶', '白', '赤', '緑', '黄'].map(c => [c, B.filter(b => b.col === c).sort((a, b) => b.mm - a.mm)]).sort((a, b) => b[1].length - a[1].length), HOLE = [4, 2, 0].map(k => B.filter(b => b.holes === k)), SIZE = [...B].sort((a, b) => a.mm - b.mm), big = SIZE[SIZE.length - 1].mm, small = SIZE[0].mm;
    const pose = [], lab = [[], [], [], []];
    { const L = [], X1 = w - (nar ? 8 : 26); [...B].sort((a, b) => b.r - a.r).forEach(b => { let best = -1e9, q; for (let k = 0; k < 60; k++){ const x = AX + b.r + R() * (X1 - AX - 2 * b.r), y = AY + b.r + 10 + R() * (AH - 2 * b.r - 22); let d = min(60, x > w - 60 && y < 60 ? -99 : 60); for (const c of L) if (c) d = min(d, hypot(c.x - x, c.y - y) - c.r - b.r); if (d > best){ best = d; q = { x, y, r:b.r }; } } L[b.i] = q; }); relax(L, AX, AY + 6, X1, h - 12, nar ? 5 : 11); pose[0] = L.map((q, i) => [q.x, q.y, R() * .3]); }
    { const p = [], n = COL.length; COL.forEach(([c, l], j) => { const pit = nar ? 35 : 53; l.forEach((b, i) => { p[b.i] = nar ? [AW * (j + .5) / n, h - 40 - pit * (i + .5), j * .16 + i * .04] : [AX + 58 + pit * i, (h - 24) * (j + .5) / n + 12, j * .16 + i * .04]; }); lab[1].push(nar ? [c, l.length, AW * (j + .5) / n, h - 22, 'c'] : [c, l.length, AX + 34 + pit * l.length, (h - 24) * (j + .5) / n + 12, 'l']); }); pose[1] = p; }
    { const p = [], C = nar ? [[.27, .36], [.76, .27], [.7, .76]] : [[.3, .46], [.8, .28], [.74, .77]], nm = ['4つ穴', '2つ穴', '足つき']; HOLE.forEach((l, j) => { const cx = AX + AW * C[j][0], cy = AY + AH * C[j][1], q = relax(l.map((b, i) => ({ x:cx + cos(i * 2.4) * sqrt(i) * 24, y:cy + sin(i * 2.4) * sqrt(i) * 24, r:b.r })), AX, AY, w, h, nar ? 4 : 14, [cx, cy]); let bot = 0; l.forEach((b, i) => { p[b.i] = [q[i].x, q[i].y, j * .5 + i * .035]; bot = max(bot, q[i].y + b.r); }); lab[2].push([nm[j], l.length, cx, bot + (nar ? 13 : 20), 'c']); }); pose[2] = p; }
    { const p = [], cx = AX + AW * (nar ? .5 : .5), cy = AY + AH * (nar ? .49 : .5), pit = nar ? 45 * F : 82; let a = 1.1, rr = nar ? 26 * F : 15; SIZE.forEach((b, i) => { if (i){ const need = SIZE[i - 1].r + b.r + (nar ? 2 : 4); a += need / rr; } rr = (nar ? 19 * F : 13) + pit * a / TAU; const x = cx + cos(a) * rr * (nar ? .97 : 1), y = cy + sin(a) * rr * (nar ? 1.12 : .98); p[b.i] = [x, y, i * .045]; if (!i) lab[3].push(['', small + 'mm', nar ? cx : x - 10, nar ? cy : y - 30, 'c']); if (i === SIZE.length - 1) { const d = hypot(x - cx, y - cy); lab[3].push(['', big + 'mm', nar ? max(27, x + (x - cx) / d * (b.r + 20)) : x - 8, nar ? y + (y - cy) / d * (b.r + 14) : y - b.r - 17, 'c']); } }); pose[3] = p; }
    const li = lab.map((l) => l.map(([t, n, x, y, al]) => { const e = document.createElement('span'); e.className = al; e.innerHTML = `${t}<b>${n}</b>`; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.opacity = 0; labs.append(e); return e; }));
    const TXT = [['36個', 'まだ、何も分からない。'], [COL[0][0], `いちばん多いのは、${COL[0][0]}。\n${COL[0][1].length}個ありました。`], ['4つ穴', `4つ穴が${HOLE[0].length}個で、いちばん多い。\n足つきは、${HOLE[2].length}個だけ。`], [`${big}mm`, `いちばん大きいのは、うずの外の端。\nまん中へ行くほど、小さくなります。`]], TC = ['#2a241c', '#214a8c', '#2a241c', '#2a241c'];
    B.forEach((b, i) => { b.m = new Mv(pose[0][i].slice(0, 2)); });

    const LAST = pose.map(l => max(...l.map(q => q[2])) + .6);   // ほぼ並び終わる時刻。答えは、その時に出す
    let p = 9;
    S.go = (i) => { p = 0; B.forEach((b, k) => { const q = pose[i][k]; b.m.go([q[0], q[1]], .1 + q[2], .85, ease.inOutCubic); }); };
    S.say = (i) => { sr.textContent = TXT[i][1]; };
    S.tick = (dt) => { p += dt; for (const b of B) b.m.step(dt); };
    /* 麻の布：たて糸とよこ糸の太さのむら */
    const bg = sheet(w, h, dpr, (c) => { c.fillStyle = '#d6c8a8'; c.fillRect(0, 0, w, h); const r = rng(9); const th = (a) => { c.fillStyle = `rgba(${r() < .5 ? '110,88,52' : '255,248,228'},${.03 + r() * r() * .16})`; return a; }; for (let y = 0; y < h; y += 1.5) for (let x = -r() * 200; x < w;){ const l = 90 + r() * 300; th(); c.fillRect(x, y, l, 1.2); x += l; } for (let x = 0; x < w; x += 1.5) for (let y = -r() * 200; y < h;){ const l = 90 + r() * 300; th(); c.fillRect(x, y, 1.2, l); y += l; } for (let i = 0; i < w * h / 900; i++){ c.fillStyle = `rgba(90,70,40,${r() * .2})`; const a = r() < .5, l = 8 + r() * 26; c.fillRect(r() * w, r() * h, a ? l : 1.4, a ? 1.4 : l); } const q = c.createLinearGradient(0, 0, w, h); q.addColorStop(0, 'rgba(255,248,228,.34)'); q.addColorStop(1, 'rgba(70,48,18,.16)'); c.fillStyle = q; c.fillRect(0, 0, w, h); });
    const shd = sheet(64, 64, 1, (c) => { const q = c.createRadialGradient(32, 32, 14, 32, 32, 32); q.addColorStop(0, 'rgba(48,30,8,.62)'); q.addColorStop(.55, 'rgba(48,30,8,.34)'); q.addColorStop(1, 'rgba(48,30,8,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); });
    S.draw = () => {
      g.drawImage(bg, 0, 0, w, h);
      const L = B.map(b => { const k = b.m.k, up = k > 0 && k < 1 ? sin(PI * k) : 0, dx = b.m.b[0] - b.m.a[0], dy = b.m.b[1] - b.m.a[1], l = hypot(dx, dy) || 1, o = up * b.bow * min(1, l / 200); return [b, up, b.m.v[0] - dy / l * o, b.m.v[1] + dx / l * o]; });
      for (const [b, up, x, y] of L){ const r = b.r * (1.42 + up * .3), o = 3 + up * 13; g.globalAlpha = 1 - up * .4; g.drawImage(shd, x + o * .8 - r, y + o - r, r * 2, r * 2); }
      g.globalAlpha = 1; L.sort((a, b) => a[1] - b[1]);
      for (const [b, up, x, y] of L){ const q = b.c.width / D / 2 * (1 + up * .14); g.save(); g.translate(x, y - up * 5); if (up) g.rotate(up * .5 * b.spin); g.drawImage(b.c, -q, -q, q * 2, q * 2); g.restore(); }
      li.forEach((l, i) => l.forEach((e, j) => { e.style.opacity = i === S.cur ? pr(p, LAST[i] + .05 + j * .12, .35) : 0; }));
      const f = S.cur ? pr(p, LAST[S.cur], .4) : pr(p, .5, .4), sw = p < .25 ? 1 - p / .25 : f; ans.forEach((e, k) => { if (p >= .25 || !S.user && !S.n) { e.textContent = TXT[S.cur][k]; if (!k) e.style.color = TC[S.cur]; } e.style.opacity = p > 8.5 ? 1 : sw; });
    };
  }, { seq:[[1.5, 1], [6, 2], [10.5, 3]], still:5 }),
};
Object.assign(IT.button, {
  recipe:[['画面', '左の3分の1に問いと答え、右の3分の2にボタン。スマホは上に答えと問い、下にボタン（文は同じ）'], ['ボタン', '36個。直径は10〜28mmを、1mm＝2.12px（スマホは1.36px）で描く。4つの並べ方のどれでも、数も大きさも変えない'], ['文字', 'ゴシックの太字だけ。答え104px、問い23px、札14px。答えは札の約7倍'], ['色', '麻の布 #d6c8a8、墨 #2a241c。色はボタンに任せ、「青」の答えだけ青 #214a8c にする'], ['色の列', '1.5秒から。多い色の列から順に、1個0.85秒ですべる。列の間は0.16秒、列の中は0.04秒ずつ遅らせる'], ['穴の島', '6秒から。4つ穴・2つ穴・足つきの順に、0.5秒ずつ遅らせて集まり、ボタンどうしが重ならないよう押し合う'], ['大きさのうず', '10.5秒から。小さい順に0.045秒ずつ、中から外へ並ぶ'], ['動く時の見た目', '1.14倍に大きくなり、影が下へ離れ、最大で約30度回る。着くと元の大きさと影にもどる'], ['答えの出し方', '最後のボタンが着くころに、大きな答えと数の札が出る']],
  reduce:'色ごとの列の1枚で止めます。質問を押すと、動きなしで並びが入れかわります。',
  prompt:`古いボタンの店の画面を作ってください。36個のボタンが、質問を選ぶたびに並びかわり、並びそのものが答えになります。HTML・CSS・Canvas だけで作ります。
・主役：真上から見た、本物らしいボタン36個（青10・茶8・白7・赤5・緑4・黄2）。直径は10〜28mmで、1mm＝約2pxで大きさの差をそのまま見せる。素材は、貝・木・まだら・無地・布でくるんだ物。左上からの光で、ふちの丸み、中のくぼみ、穴の中の暗さ、右下の影を付ける。
・画面の組み方：左の3分の1に文字、右の3分の2にボタン。左は上から、店の名前（19px）、答え（104px）、短い説明（15px）、4つの質問のボタン（23px）。
・色：地は麻の布 #d6c8a8、文字は墨 #2a241c。ほかの色はボタンだけにする。書体はゴシックの太字だけ。
・並べ方1「箱から出したまま」：重ならないように、ばらばらに散らす。
・並べ方2「何色が多い？」：色ごとの横の列。多い色から上に置き、列の右の端に色の名前と数を書く。答えは「青」。
・並べ方3「どの穴が多い？」：4つ穴・2つ穴・足つきの3つの島に集める。答えは「4つ穴」。
・並べ方4「どれが大きい？」：小さい順に、中から外へ1本のうずにする。いちばん内と外に「10mm」「28mm」と書く。答えは「28mm」。
・動き：ボタンは消さず、増やさず、1個ずつ0.85秒ですべらせる（始めと終わりをゆっくり）。0.04秒ずつ遅らせて、どれがどこへ行ったか目で追えるようにする。動く間だけ1.14倍に大きくし、影を離して、持ち上がったように見せる。並び終わってから、答えと数の札を出す。
・順番：1.5秒、6秒、10.5秒に自動で次の質問へ進む。だれかが質問を押したら、自動の順番は止める。
・数の札は、手で書かずに、並べたボタンを数えて出す。
・スマホ：上から、答え、短い説明、質問（2列）、ボタン。色の列は縦に積む。答えと説明の文は、広い画面と同じ物を短くせずに出す。
・質問は本物の button にし、選んだ物に aria-pressed を付け、答えの文を読み上げで伝える。動きを減らす設定では、並びだけを入れかえる。
・入れない物：カードの枠、グラフの軸、ボタンが消えて別の場所に現れる動き。`,
  code:`// 質問ごとに、同じ36個の「行き先」を先に計算しておく
const 行き先 = { 色:[[x, y, 遅れ], …], 穴:[…], 大きさ:[…] };
function 質問(名前){ ボタン.forEach((b, i) => { const [x, y, 遅れ] = 行き先[名前][i]; b.出発(x, y, 遅れ, 0.85); }); }
// 毎コマ：動いている間だけ、持ち上げる
const 上がり = 0 < k && k < 1 ? Math.sin(Math.PI * k) : 0;
影を描く(x + 上がり * 13, y + 3 + 上がり * 13);
ボタンを描く(x, y - 上がり * 5, 1 + 上がり * 0.14);
// 数は、並べた物から数える
札.textContent = 青いボタン.length;`,
});

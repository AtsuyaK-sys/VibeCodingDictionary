/* ---------- 鯨 ---------- 縦書きの1行＝1本の絵。鯨がいる所で、行を字の切れ目から上下に割って、すき間を作る */
const SEA = '船は朝の四時に港を出た。灯台の光が三度まわるあいだに、町の家なみは低い線になり、やがて水と見分けがつかなくなった。乗っているのは船長と、録音の機械をかかえた私の二人だけである。話すことはすぐになくなり、あとは波の音を聞いていた。きょうは会えますか、とたずねると、船長は、会うというより、すれちがうんだ、と言った。向こうは向こうの用事で泳いでいる。こちらが少しだけ、その道を借りるのさ。太陽が高くなるころ、水の色が変わった。機械を海に下ろし、耳当てをつける。はじめは何も聞こえない。遠くの船の音が、戸棚の奥で米をとぐように、ざらざらと続いている。それを一つずつ、頭の中でよけていく。よけて、よけて、いちばん下に残った所に、声があった。低い、長い声だった。耳で聞くというより、胸の骨で受けとる声だ。私は書くのをやめた。言葉にしようとすると、声の前に自分の字が立ってしまう。船長が指をさした。波のあいだから鯨の背が上がり、息の柱が立った。水はゆっくりと左右へ分かれ、それから何もなかったように、また一つに閉じた。あとには、なめらかな丸い跡だけが、しばらく残っていた。帰りの船で、私は書いた物を読み返した。どの行にも、海のことばかりが書いてある。けれども、行と行のあいだの白い所のほうが、あの声に、ずっとよく似ていた。';
IT.whale = { name:'文字の海を、1頭の「鯨」が押し分けて泳ぐ', en:'A Whale in a Sea of Text', h:560, wide:true, tags:['縦書き', '明朝', '余白', '紀行文'],
  desc:'画面いっぱいの縦書きの文章から、本文と同じ大きさだった「鯨」の1字がふくらみ、行を上下に押し分けて泳ぎます。字は、消したりうすくしたりせず、入りきらない分だけ画面の外へ出します。鯨の前で割れて、後ろで波のようにゆれながら閉じます。はじめに「鯨」があった1字ぶんの空きは、最後まで文の中に残ります。通ったあとに開いた所へ、題名が入ります。雑誌の特集の扉、本の紹介、長い文章の主役を1字で見せたい画面に。',
  init:(el) => type(el, 'whale', 10, `
    <p class="mx-u-type-sr">${SEA}</p>
    <p class="ttl"><b>声だけで、会う。</b><span>沖の雑誌『なぎ』第<i>12</i>号<br>特集　鯨の聞きかた　定価九百円</span></p>`, (S) => {
    const { g, w, h, nar, dpr } = S, BG = '#0f3f9e', TX = '#c3d8f7', fs = nar ? 13 : 14.5, PX = nar ? 22 : 25, PY = fs * 1.14, N = ceil(w / PX) + 1, M = ceil(h / PY) + 1, ttl = S.$('.ttl');
    const X = (i) => w - PX * (i + .5), F = `400 ${fs}px ${MIN}`, big = nar ? w * .76 : min(h * .56, w * .42), D = min(2, dpr);
    // 本文を行へ分ける。行の頭に、句読点・閉じかっこ・小さいかなを置かない
    const NG = '、。」）ーぁぃぅぇぉっゃゅょ', at = (n) => SEA[n % SEA.length], flow = (k) => { const r = []; for (let i = 0; i < N; i++){ let s = ''; for (let j = 0; j < M; j++) s += at(k + j); k += M; while (NG.includes(at(k))) s += at(k++); r.push(s); } return r; };
    // はじまりの1字：本文の中にある「鯨」の字。画面の右寄り・まん中に来るまで、文の始まりをずらして探す
    let cols, hi = 0, hj = 0; { let best = 1e9; for (let k = 0; k < SEA.length && best > h * .16; k++){ const c = flow(k); c.forEach((s, i) => { for (let j = s.indexOf('鯨'); j >= 0; j = s.indexOf('鯨', j + 1)){ const d = hypot(X(i) - w * (nar ? .6 : .74), (j + .5) * PY - h * .5); if (d < best){ best = d; hi = i; hj = j; cols = c; } } }); } }
    const PAD = 6, strip = cols.map((s, i) => sheet(PX + 4, (s.length + 1) * PY + PAD, D, (c) => { c.font = F; c.fillStyle = TX; c.textAlign = 'center'; c.textBaseline = 'middle'; [...s].forEach((ch, j) => { if (i !== hi || j !== hj) vch(c, ch, PX / 2 + 2, (j + .5) * PY + PAD, fs); }); }));
    // 鯨の字：大きく描いておき、縦に細く切って、尾のほうほど大きく上下にゆらす（鯨は体を上下に波打たせて泳ぐ）
    const GW = big * 1.04, SL = 4, glyph = sheet(GW, GW, D, (c) => { c.font = `800 ${big}px ${MIN}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = big * .012; c.strokeText('鯨', GW / 2, GW * .52); c.fillText('鯨', GW / 2, GW * .52); });
    // 字のふちどり：左右の位置ごとに、墨がある所の上の端と下の端（0〜1）
    const EN = 64, edge = (() => { const k = document.createElement('canvas'); k.width = EN; k.height = 128; const c = k.getContext('2d', { willReadFrequently:true }); c.drawImage(glyph, 0, 0, EN, 128); const d = c.getImageData(0, 0, EN, 128).data, r = []; for (let x = 0; x < EN; x++){ let a = -1, b = -1; for (let y = 0; y < 128; y++) if (d[(y * EN + x) * 4 + 3] > 90){ if (a < 0) a = y; b = y; } r.push(a < 0 ? null : [a / 128, (b + 1) / 128]); } return r; })();
    /* へこみを埋めて、外がわへふくらんだ1つの形にする。字の入り組んだ所へ、本文の短い切れ端が入らないように */
    { const on = edge.map((e, i) => e ? i : -1).filter(i => i >= 0), raw = edge.map(e => e && [...e]); for (const i of on) for (const a of on) for (const b of on) if (a < i && b > i){ const t = (i - a) / (b - a); edge[i][0] = min(edge[i][0], lerp(raw[a][0], raw[b][0], t)); edge[i][1] = max(edge[i][1], lerp(raw[a][1], raw[b][1], t)); } }
    const KEEP = 3.2 * PY, A = cols.map(() => 0), B = cols.map(() => 0);                       // KEEP：これより短い切れ端は、画面の外まで押し出す
    const up = cols.map(() => new Spring(0, 1.15, .34)), dn = cols.map(() => new Spring(0, 1.15, .34)), cut = cols.map(() => -1), open = cols.map(() => 0);
    const x0 = X(hi), y0 = (hj + .5) * PY, x1 = nar ? w * .5 : w * .335, y1 = nar ? h * .63 : h * .5;
    // 鯨の今：大きさ（1＝決めの大きさ）、場所、ゆれ
    const pose = (T) => { const k = max(fs / big, pr(T, 1.1, 2.6, (t) => ease.inOutCubic(t))), go = pr(T, 2.2, 6, ease.inOutSine), a = k * k; const r = GW * k * .48; return { k, x:clamp(lerp(x0, x1, go), min(r, w / 2), max(w - r, w / 2)), y:lerp(y0, y1, sm(.02, .8, k)) + sin(T * .9) * h * .018 * a, a:big * .042 * a * (.55 + .45 * sin(PI * clamp((T - 2) / 6.4))) }; };
    const wave = (u, T, a) => a * (.25 + u * 1.1) * sin(T * 2.3 - u * 2.6);                  // u：頭（左）0 〜 尾（右）1
    const TITLE = nar ? { x:w * .5, half:h * .195, y:h * .21 } : { x:w * .79, half:h * .325, y:h * .5 }, TW = nar ? 62 : 82;
    const targets = (T) => { const p = pose(T), sz = GW * p.k, L = p.x - sz / 2, gap = lerp(0, nar ? 13 : 20, sm(.05, .5, p.k)), ti = pr(T, 7.2, 1.5, ease.inOutCubic);
      // 鯨の体が、行ごとに要るすき間（上 A・下 B）
      for (let i = 0; i < N; i++){ const x = X(i), u0 = floor((x - PX * .7 - L) / sz * EN), u1 = ceil((x + PX * .7 - L) / sz * EN); let t0 = 1e9, t1 = -1e9; for (let u = max(0, u0); u <= min(EN - 1, u1); u++) if (edge[u]){ const dy = wave(u / EN, T, p.a); t0 = min(t0, edge[u][0] * sz + dy); t1 = max(t1, edge[u][1] * sz + dy); }
        const ok = t1 > 0 && p.k > .06; A[i] = ok ? max(0, sz / 2 - t0 + gap) : 0; B[i] = ok ? max(0, t1 - sz / 2 + gap) : 0; }
      // となりの行となめらかにつなぐ（要るすき間より、せまくはしない）
      if (p.k > .2) for (const Q of [A, B]) for (let n = 0; n < 2; n++){ const q = [...Q]; for (let i = 0; i < N; i++) Q[i] = max(q[i], ((q[i - 1] || 0) + (q[i + 1] || 0)) * .5 * .86); }
      for (let i = 0; i < N; i++){ const x = X(i); let a = A[i], b = B[i], c = a + b > 1 ? p.y : -1;
        const d = abs(x - TITLE.x); if (ti > 0 && d < TW){ const e = TITLE.half * ti; c = c < 0 ? TITLE.y : c; if (TITLE.y - e < c - a) a = c - (TITLE.y - e); if (TITLE.y + e > c + b) b = TITLE.y + e - c; }
        if (c >= 0 && cut[i] < 0) { cut[i] = round(c / PY); while (NG.includes(cols[i][cut[i]])) cut[i]++; }   // 割る所は、字と字の間に決める
        if (cut[i] >= 0){ const y = cut[i] * PY, o = c < 0 ? 0 : y - c; let u = c < 0 ? 0 : max(0, a + o), v = c < 0 ? 0 : max(0, b - o); if (u > PY && y - u < KEEP) u = y + PY; if (v > PY && h - y - v < KEEP) v = h - y + PY; up[i].to = u; dn[i].to = v; if (c < 0 && abs(up[i].x) + abs(dn[i].x) + abs(up[i].v) + abs(dn[i].v) < .4){ cut[i] = -1; up[i].x = dn[i].x = 0; } } } };
    const spr = (s, dt) => { const k = s.hz * TAU, n = 4, q = dt / n; for (let i = 0; i < n; i++){ s.v += ((s.to - s.x) * k * k - 2 * s.z * k * s.v) * q; s.x += s.v * q; } };
    S.reset = () => { for (const s of [...up, ...dn]) s.x = s.v = s.to = 0; cut.fill(-1); };
    S.tick = (dt, T) => { targets(T); for (let i = 0; i < N; i++){ const inn = up[i].to + dn[i].to > up[i].x + dn[i].x; for (const s of [up[i], dn[i]]){ s.hz = inn ? 5 : .95; s.z = inn ? .9 : .3; spr(s, dt); } } };
    S.draw = (T) => {
      g.fillStyle = BG; g.fillRect(0, 0, w, h);
      for (let i = 0; i < N; i++){ const c = strip[i], x = X(i) - PX / 2 - 2, W = PX + 4, H = c.height / D; if (cut[i] < 0){ g.drawImage(c, x, -PAD, W, H); continue; }
        const y = cut[i] * PY + PAD - 1, a = up[i].x, b = dn[i].x; if (y > 0) g.drawImage(c, 0, 0, c.width, y * D, x, -PAD - a, W, y); if (H - y > 0) g.drawImage(c, 0, y * D, c.width, c.height - y * D, x, y - PAD + b, W, H - y); }
      const p = pose(T), sz = GW * p.k, L = p.x - sz / 2, t0 = p.y - sz / 2, q = clamp((p.k - .03) * 9);
      if (p.k < .06){ g.font = `${T > .5 ? 700 : 400} ${big * p.k}px ${MIN}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = T > .5 ? '#fff' : TX; g.fillText('鯨', p.x, p.y); }
      else { const n = ceil(sz / SL), sw = glyph.width / n; for (let i = 0; i < n; i++) g.drawImage(glyph, i * sw, 0, sw, glyph.height, L + i * sz / n, t0 + wave((i + .5) / n, T, p.a), sz / n + .6, sz); }
      const o = pr(T, 8.1, .9); ttl.style.opacity = o; ttl.style.left = TITLE.x + 'px'; ttl.style.top = TITLE.y + 'px'; ttl.style.transform = 'translate(-50%, -50%)';
    };
  }),
  recipe:[['画面', '縦書きの本文を画面いっぱいに敷く。字14.5px・行の間かく25px（スマホは13px・22px）。主役の「鯨」は画面の高さの56%で、本文の約22倍'], ['書体', '全部を明朝にそろえる（游明朝・ヒラギノ明朝）。本文は細く、鯨だけいちばん太くする。大きさの差だけで見せる'], ['色', '青 #0f3f9e の1面に、うすい水色の本文 #c3d8f7、白い鯨 #ffffff。だいだい #ffc9b5 は雑誌の名前だけ'], ['ふくらむ', '1.1〜3.7秒で、本文の1字が決めの大きさになる。始めと終わりをゆっくり'], ['泳ぐ', '2.2〜8.2秒で、右から左へ（縦書きを読む向き）。字を4px幅に縦に切り、左の頭より右の尾を大きく、上下にゆらす。ゆれの波は1周2.7秒'], ['割れる・閉じる', '行を、鯨の中心の高さの字の切れ目で上下に分ける。すき間は字のふちから20pxで、字のへこみは埋めた、なめらかな1つの形。3字より短くなる切れ端は、画面の外まで押し出す。割れる時は速く（1秒に5回のばね・減衰0.9）、閉じる時はゆっくりゆれる（0.95回・減衰0.3）'], ['題名', '7.2〜8.7秒で、右に縦長のすき間が開き、34pxの題名と14pxの説明が入る']],
  reduce:'鯨が左に、題名が右に入った、10秒の1枚で止めます。',
  prompt:`雑誌の特集の扉として、画面いっぱいの縦書きの文章の中を、巨大な「鯨」の1字が泳ぐ場面を作ってください。2D の Canvas と、題名用の HTML だけで作ります。
・主役：「鯨」の1字。絵や写真は使わず、本文を海に見立てる。
・組み方：縦書きの本文を、画面の端から端まで、余白なしで敷く。字14.5px、行の間かく25px。鯨は画面の高さの56%（本文の約22倍）で、決めの1枚では左から3分の1の所。題名は右から5分の1の所に、縦書き34pxで入れ、その左に14pxの説明を2行。
・書体：全部を明朝にする。本文は細字、鯨だけいちばん太い字。
・色は4色：青 #0f3f9e の1面、本文 #c3d8f7、鯨と題名は白、説明だけ #ffc9b5。
・はじめ：本文だけ。文の中にある「鯨」の1字が太く白くなり、1.1〜3.7秒でふくらむ。もとの場所は1字ぶん空けたままにする。
・泳ぐ：2.2〜8.2秒で、縦書きを読む向き（右から左）へ進む。鯨は体を上下に波打たせるので、字を4px幅の縦の帯に切り、左の頭は小さく、右の尾は大きく、上下にゆらす（1周2.7秒）。進み終わっても、ゆっくりゆれ続ける。
・本文のよけ方（いちばん大事）：字を消したり、うすくしたり、重ねたりしない。鯨にかかる行だけを、鯨の中心の高さの字の切れ目で上下に割り、上は上へ、下は下へずらす。すき間は、鯨の字のふちから20px。字のへこみには本文を入れず、となりの行となめらかにつながる1つの形にする。上と下には、いつも5字ぶんくらいの本文が残る大きさにする。3字より短い切れ端になる時は、画面の外まで押し出す。割れる時は速く、閉じる時はばねで少し行き過ぎて、波のようにゆれて止まる。割った所の先頭に「、。」を置かない。
・題名：7.2秒から1.5秒で、右の行が同じしくみで上下に開き、そのすき間に題名が出る。
・縦書きの約束：「、。」と小さいかなはます目の右上へ、「ー」「「」」は縦向きの形にする。
・スマホ：字13px、行22px。鯨は幅の76%で下寄り、題名は上に置く。
・読み上げ：本文は、Canvas とは別に本物の文として置く。動きを減らす設定では、決めの1枚で止める。
・入れない物：水のグラデーション、泡、光の粒、影。`,
  code:`// 行は、先に1本ずつの絵にしておく。鯨がいる行だけ、2つに分けて描く\nconst 割る字 = Math.round(鯨.y / 字の間かく);          // 字の途中では切らない\n上.to = 鯨.y - (鯨の上のふち - 20);                    // この行の幅で、いちばん出ている所\n下.to = (鯨の下のふち + 20) - 鯨.y;\n// 割れる時は速く、閉じる時はゆっくりゆれる「ばね」\nconst [回数, 減衰] = 広がっている ? [5, 0.9] : [0.95, 0.3];\nconst k = 回数 * 2 * Math.PI;\nv += ((to - x) * k * k - 2 * 減衰 * k * v) * dt;  x += v * dt;\nctx.drawImage(行の絵, 0, 0, W, cutY, X, -上.x, W, cutY);\nctx.drawImage(行の絵, 0, cutY, W, H - cutY, X, cutY + 下.x, W, H - cutY);`,
};

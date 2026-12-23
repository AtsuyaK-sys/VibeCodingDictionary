/* 画面の演出 表現集 — 文字が主役
   文字だけ・文字中心で、画面1枚をまるごと演出する。止まった1枚がポスターになるように組んでから動かす。
   type() … 画面の土台。下に絵（Canvas）、上に本物の文字とボタン（HTML）。絵で描いた文字にも、読み上げ用の本物の文（.mx-u-type-sr）を必ず置く。
            画面の半分が見えてから始まり、end 秒で決めの1枚になって止まる */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm, Spring } = MX, PI = Math.PI, { sin, cos, abs, sqrt, min, max, pow, floor, ceil, round, hypot, atan2, exp } = Math;
const P = 'mx-u-type', IT = {}, NOTE = {}, CK = '2026年12月23日';
const MIN = '"Yu Mincho", YuMincho, "Hiragino Mincho ProN", "Noto Serif JP", "BIZ UDPMincho", serif', GO = '"Noto Sans JP", system-ui, sans-serif';
const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const pr = (t, a, d, e = ease.outCubic) => e(clamp((t - a) / d));                       // a 秒から d 秒かけて 0→1
const sheet = (w, h, d, f) => { const c = document.createElement('canvas'); c.width = ceil(w * d); c.height = ceil(h * d); const g = c.getContext('2d'); g.scale(d, d); f(g, w, h); return c; };   // 先に描いておく絵
const put = (e, x, y, a = 1, more = '') => { e.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) ${more}`; e.style.opacity = a; };
/* 縦書きで1字を描く。約物は縦書きの置き方に直す（、。は右上、ー〜は立てる、かぎとかっこは右へ回す、小さいかなは右上へ） */
const vch = (g, c, x, y, fs) => { if ('、。'.includes(c)) g.fillText(c, x + fs * .6, y - fs * .6); else if ('ー〜…「」（）『』―'.includes(c)){ g.save(); g.translate(x, y); g.rotate(PI / 2); if ('ー〜'.includes(c)) g.scale(1, -1); g.fillText(c, 0, 0); g.restore(); } else if ('ぁぃぅぇぉっゃゅょァィゥェォッャュョ'.includes(c)) g.fillText(c, x + fs * .1, y - fs * .1); else g.fillText(c, x, y); };
/* build(S) で S.draw = (T, dt) => {}（描く）と、いるなら S.tick = (dt, T) => {}（計算）を書く。T は始まってからの秒数 */
function type(el, name, end, html, build, o = {}){
  const rm = MX.still();
  return MX.view2(el, (S) => {
    const ui = document.createElement('div'); ui.className = P + '-ui'; ui.innerHTML = html; S.box.append(ui);
    Object.assign(S, { ui, T:0, end, rm, nar:S.w < 600, $:(q) => ui.querySelector(q), $$:(q) => [...ui.querySelectorAll(q)], redraw(){ for (const m of MX._live) if (m.box === S.box) m.adv(0); } });
    let go = rm;
    // 絵の中で読みこみ済みの書体を使う。まだなら、届いた時に作り直す
    S.fonts = (font, text, again) => { if (document.fonts.check(font, text)) return; document.fonts.load(font, text).then(() => { if (S.box.isConnected){ again(); S.redraw(); } }); };
    build(S);
    S.sim = (dt) => { if (!go){ const b = S.box.getBoundingClientRect(); if (min(b.bottom, innerHeight) - max(b.top, 0) < min(b.height, innerHeight) * .5) return; go = true; } S.T += dt; if (S.tick) S.tick(dt, S.T); };
    S.frame = (dt) => S.draw(S.T, dt);
    S.box.addEventListener('click', (e) => { const b = e.target.closest('.mx-play'); if (b && /止/.test(b.textContent) && S.T >= end){ S.T = 0; if (S.reset) S.reset(); } });   // 動きを減らす設定で「動かす」を押した時は、はじめから
  }, { cls:`${P} ${P}-${name}`, still:o.still ?? end });
}

/* ---------- 読点 ---------- 0：は が上の行（知りたい）、1：は が下の行（走りたい）。点の色が、次の画面の色になる */
IT.comma = { name:'読点を1字ぶん動かすと、「知りたい」が「走りたい」になる', en:'One Comma, Two Meanings', h:540, wide:true, tags:['かな', '太いゴシック', '色面', '句読点'],
  desc:'8つのかなは、1字も書きかえません。朱の読点が「は」を飛びこえるだけで、押し出された「は」が次の行の頭へ回り、文の意味が変わります。点の色が画面いっぱいに広がり、教室の案内が、朝の走る会の案内に入れかわります。1つの場所で2つの催しを知らせる画面、言葉の教材、題名が主役のポスターに。',
  init:(el) => type(el, 'comma', 9, `
    <p class="mx-u-type-sr">わたしはしりたい。読点の場所で、「わたしは、しりたい（知りたい）」とも「わたし、はしりたい（走りたい）」とも読めます。</p>
    <div aria-hidden="true">${[...'わたししりたい'].map(c => `<i class="k">${c}</i>`).join('')}<i class="k ha">は<s></s></i><i class="k ha">は<s></s></i></div>
    <div class="bar"><p class="say two" aria-live="polite"><span>私は、知りたい。</span><span>私、走りたい。</span></p>
      <div class="info two"><p>夜の教室｜星・古文書・発酵　全8回<br>4月14日（水）から　19:00　<span>青葉台市民センター</span></p><p>朝の走る会｜川ぞい 3km・5km<br>4月11日（日）から　6:30　<span>青葉台市民センター</span></p></div>
      <button type="button" class="go">読点を動かす</button></div>
    <button type="button" class="ten" aria-label="読点を動かす"><svg aria-hidden="true"><path/></svg></button>`, (S) => {
    const { g, w, h, nar } = S, INK = '#12302e', RED = '#ff5a2c', IV = '#f3f4e4', BG = [INK, RED];
    const fs = nar ? min(w * .33, (h - 216) / 5.02) : min(w * .181, (h - 128) * .45), K = S.$$('.k:not(.ha)'), HA = S.$$('.ha'), ten = S.$('.ten'), tp = S.$('.ten path'), say = S.$$('.say span'), info = S.$$('.info p'), foot = S.$('.bar');
    // 行と桁から、画面の位置へ。広い画面は横書き2行、狭い画面は縦書き2行（右の行が先）
    const L = nar ? (l, c) => [l ? w * .3 : w * .72, 30 + fs * (c + .5)] : (l, c) => [w * .046 + fs * (c + .5) - fs * .04, (h - 100) * (l ? .7 : .25) + 8];
    const END = nar ? (h - 60) / fs : (w - w * .046) / fs + 1;
    [...K, ...HA].forEach(e => { e.style.fontSize = fs + 'px'; });
    // 読点の形：細い書き始めから、太く丸い終わりへ（k＝1字の大きさ）
    const cm = (k) => { const a = -.13 * k, b = .05 * k, r1 = .048 * k, r2 = .102 * k, q = Math.acos((r1 - r2) / hypot(b - a, b - a)), at = (o, r, t) => `${(o + r * cos(t)).toFixed(2)},${(o + r * sin(t)).toFixed(2)}`, u = PI / 4; return `M${at(a, r1, u - q)} L${at(b, r2, u - q)} A${r2},${r2} 0 1 1 ${at(b, r2, u + q)} L${at(a, r1, u + q)} A${r1},${r1} 0 0 1 ${at(a, r1, u - q)} Z`; };
    tp.setAttribute('d', cm(fs * 1.5)); const big = new Path2D(cm(fs * 1.5));
    // 読点の置き場所：前の字のすぐ後ろ
    const at = (m) => { const [x, y] = L(0, m ? 3 : 4); return nar ? [x + fs * .3, y - fs * .28] : [x - fs * .26, y + fs * .3]; };
    let mode = 0, ph = -1, auto = true, first = true;                                      // ph：いまの切りかえが始まってからの秒数
    const set = (m) => { mode = m; ph = 0; first = false; };
    const turn = () => { auto = false; if (ph < 0) first = false; set(1 - mode); if (S.rm){ ph = 9; S.redraw(); } };
    S.$('.go').onclick = ten.onclick = turn; S.reset = () => { mode = 0; ph = -1; auto = first = true; };
    S.tick = (dt, T) => { if (auto && ph < 0 && T >= .5) ph = 0; else if (auto && first && T >= 4.4) set(1); else if (ph >= 0) ph += dt; };
    S.draw = () => {
      const p = ph, from = first ? at(0) : at(1 - mode), to = at(mode), j = first ? clamp(p / .5) : pr(p, 0, .5, ease.linear), land = .5;
      // 点：放物線で飛びこえ、落ちた所でつぶれて、もどる
      const x = lerp(from[0], to[0], j), y = lerp(from[1], to[1], j) - (first ? (1 - j) * h * .8 : 4 * j * (1 - j) * fs * 1.02), sq = p > land ? exp(-(p - land) * 9) * cos((p - land) * 26) : 0;
      put(ten, x, y, p < 0 ? 0 : 1, `scale(${1 + sq * .35}, ${1 - sq * .4})`);
      const f = first ? 0 : pr(p, land, .75, ease.inOutCubic), now = first || p >= land + .02;
      tp.style.fill = BG[first ? 1 : p < land + .16 ? mode : 1 - mode];
      // 色の面：点の形のまま、画面いっぱいへ
      g.fillStyle = BG[first ? 0 : 1 - mode]; g.fillRect(0, 0, w, h);
      if (f > 0){ g.save(); g.translate(to[0], to[1]); const k = 1 + pow(f, 1.6) * hypot(w, h) / (fs * .1); g.scale(k, k); g.fillStyle = BG[mode]; g.fill(big); g.restore(); if (f >= 1){ g.fillStyle = BG[mode]; g.fillRect(0, 0, w, h); } }
      // 「は」：押し出されて行の外へ出て、次の行の頭から入る（もどる時は逆）
      const q = first ? 0 : mode ? pr(p, land - .06, .62, ease.inOutCubic) : 1 - pr(p, land - .3, .62, ease.inOutCubic), run = mode ? pr(p, 1.1, .35) * (1 - pr(p, 3.3, .9, ease.inOutSine)) : 0, lean = mode ? pr(p, .95, .45, ease.outBack) : first ? 0 : 1 - pr(p, 0, .35);
      // 走る：1歩ずつ、となりの字と足をたがえて跳ねる
      const step = (i) => [-fs * .035 * sin((p - 1.1) * PI * 5 - i * PI) * run, -abs(sin((p - 1.1) * PI * 2.5 - i * PI * .5)) * fs * .13 * run], sk = `skewX(${-13 * lean}deg)`;
      const wa = L(0, 3 + q * (END - 2.4)), wb = L(1, -1.6 + q * 1.6), s0 = step(0); put(HA[0], ...wa); put(HA[1], wb[0] + s0[0], wb[1] + s0[1], 1, sk);
      const lab = first ? pr(p, .6, .3) : pr(p, 1, .3); HA[0].lastChild.textContent = 'わ'; HA[1].lastChild.textContent = 'は'; HA[0].lastChild.style.opacity = mode ? 0 : lab; HA[1].lastChild.style.opacity = mode ? lab : 0;
      const hit = p > land && p < land + 1 ? exp(-(p - land) * 7) * sin((p - land) * 24) * fs * .05 : 0;    // 点が落ちた衝撃が、前の字へ伝わる
      for (let i = 0; i < 7; i++){ const l = i < 3 ? 0 : 1, c = i < 3 ? i : i - 2, [px, py] = L(l, c); let dx = 0, dy = 0, sc = 1, m = '';
        if (!l){ const k = hit * (i + 1) / 3; if (nar) dy = -k; else dx = -k; } else if (lean > .01){ [dx, dy] = step(c); m = sk; }
        if (l && !mode) sc = 1 + .1 * sin(PI * clamp((p - (first ? 1 : 1.2)) / .24 - (c - 1)));               // 知る：1字ずつ、目でたどる
        put(K[i], px + dx, py + dy, 1, `${m} scale(${sc})`); }
      // 知る：読んだ所まで、線が引かれる
      if (!mode){ const r = pr(p, first ? 1 : 1.2, 1, ease.inOutSine), a = L(1, .56), b = L(1, 4.44); g.fillStyle = RED; if (nar) g.fillRect(a[0] + fs * .56, a[1], 5, (b[1] - a[1]) * r); else g.fillRect(a[0], a[1] + fs * .56, (b[0] - a[0]) * r, 7); }
      const cur = now ? mode : 1 - mode; for (const u of [say, info]) u.forEach((e, i) => { e.style.visibility = i === cur ? 'visible' : 'hidden'; e.style.opacity = first ? pr(p, .7, .3) : 1; });
      foot.style.color = !first && (f > .5 ? mode : 1 - mode) ? INK : IV;
    };
  }),
  recipe:[['画面', '横長は2行の横書き、スマホは2行の縦書き。1字の大きさは画面の幅の18%（スマホは高さの約13%）、下の案内は25pxと14pxで、見出しと本文は約7倍と12倍の差'], ['書体', 'ゴシックのいちばん太い字（Noto Sans JP 900）。読点だけは、細い頭から丸い終わりへ太る形を自分で描き、ふつうの読点の約1.5倍に大きくする'], ['色', '深い緑 #12302e、朱 #ff5a2c、生成り #f3f4e4 の3色。点はいつも「次の画面の色」をしている'], ['知りたい', '0.5〜1秒で点が上から落ち、1.5〜2.5秒で朱の線が「しりたい」の下を進む。通った字だけ1.1倍になる'], ['点がこえる', '4.4秒から0.5秒の放物線。高さは1字ぶん。着いた瞬間につぶれて、0.4秒でもどる'], ['行がかわる', '着く直前から0.62秒で「は」が右の外へ出て、同じ速さで次の行の左から入る。同時に、点の形のまま朱が0.75秒で広がる'], ['走りたい', '字を13度かたむけ、1秒に2.5歩、1字の13%の高さで、となりと足をたがえて跳ねる。約3秒で止まる'], ['操作', '「読点を動かす」か、点そのものを押すと、もう一方の意味へ移る']],
  reduce:'朱の「わたし、はしりたい」の1枚で止めます。ボタンを押すと、動きなしで入れかわります。',
  prompt:`「わたしはしりたい」という8つのかなだけで、2つの催しを知らせる画面を作ってください。読点「、」の場所が変わると、「私は、知りたい」（夜の教室）と「私、走りたい」（朝の走る会）が入れかわります。HTML・CSS・SVG・Canvas だけで作ります。
・主役：かな8字と読点1つ。写真・絵・飾りは使わない。
・組み方：横書き2行。上の行が「わたしは」、下の行は1字ぶん下げて「しりたい」。1字の大きさは画面の幅の18%。下の端に太さ3pxの線を引き、その下に、読み（25pxの太字）、日時と場所（14px）、「読点を動かす」のボタンを1列に置く。
・書体：ゴシックのいちばん太い字（900）。読点は、細い頭から丸い終わりへ太る形を描き、ふつうの約1.5倍にする。
・色は3色：深い緑 #12302e、朱 #ff5a2c、生成り #f3f4e4。はじめは緑の地に生成りの字、朱の読点。
・動き1（0.5〜2.5秒）：読点が上から落ちて「は」の後ろに着く。朱の線が「しりたい」の下を左から右へ1秒で進み、通った字だけ1.1倍になる（読んで知る様子）。
・動き2（4.4秒〜）：読点が0.5秒の放物線で「は」を飛びこえ、「し」との間に着いてつぶれる。押し出された「は」は右の外へ出て、次の行の左の端から入る（0.62秒、始めと終わりをゆっくり）。
・動き3：着いた所から、読点の形のまま朱が画面いっぱいに広がる（0.75秒）。読点は緑に変わる。文字は書きかえず、下の案内だけを入れかえる。
・動き4：下の行「はしりたい」が13度前にかたむき、となりの字と足をたがえて、1秒に2.5歩で跳ねる。約3秒で静かに止まる。
・「は」の上に小さく、いまの読み（わ／は）を出す。
・ボタンか読点を押すと、いつでももう一方へもどる。
・スマホ：縦書き2行にし、右の行「わたしは」から読ませる。「は」は下へ出て、左の行の上から入る。案内は下に縦に積む。
・読み上げ：2つの読み方を1つの文で伝え、ばらばらのかなは読ませない。動きを減らす設定では、朱の画面で止め、ボタンで動きなしに入れかえる。
・入れない物：影、グラデーション、字が下からふわっと出る動き。`,
  code:`// 「は」は2つ用意する。1つが行の外へ出る分だけ、もう1つが次の行の頭から入る
const q = easeInOutCubic(clamp((t - 0.44) / 0.62));
ha1.x = 列(3) + q * (行の右の外 - 列(3));   // 上の行
ha2.x = 列(-1.6) + q * 1.6 * 字の大きさ;     // 下の行
// 読点の形のまま、次の色を広げる（k は、画面のななめの長さから決める）
const k = 1 + Math.pow(f, 1.6) * Math.hypot(w, h) / (字の大きさ * 0.1);
ctx.translate(点.x, 点.y); ctx.scale(k, k); ctx.fillStyle = 次の色; ctx.fill(読点の形);`,
};

/* ---------- 鯨 ---------- 縦書きの1行＝1本の絵。鯨がいる所で、行を字の切れ目から上下に割って、すき間を作る */
const SEA = '船は朝の四時に港を出た。灯台の光が三度まわるあいだに、町の家なみは低い線になり、やがて水と見分けがつかなくなった。乗っているのは船長と、録音の機械をかかえた私の二人だけである。話すことはすぐになくなり、あとは波の音を聞いていた。きょうは会えますか、とたずねると、船長は、会うというより、すれちがうんだ、と言った。向こうは向こうの用事で泳いでいる。こちらが少しだけ、その道を借りるのさ。太陽が高くなるころ、水の色が変わった。機械を海に下ろし、耳当てをつける。はじめは何も聞こえない。遠くの船の音が、戸棚の奥で米をとぐように、ざらざらと続いている。それを一つずつ、頭の中でよけていく。よけて、よけて、いちばん下に残った所に、声があった。低い、長い声だった。耳で聞くというより、胸の骨で受けとる声だ。私は書くのをやめた。言葉にしようとすると、声の前に自分の字が立ってしまう。船長が指をさした。波のあいだから鯨の背が上がり、息の柱が立った。水はゆっくりと左右へ分かれ、それから何もなかったように、また一つに閉じた。あとには、なめらかな丸い跡だけが、しばらく残っていた。帰りの船で、私は書いた物を読み返した。どの行にも、海のことばかりが書いてある。けれども、行と行のあいだの白い所のほうが、あの声に、ずっとよく似ていた。';
IT.whale = { name:'文字の海を、1頭の「鯨」が押し分けて泳ぐ', en:'A Whale in a Sea of Text', h:540, wide:true, tags:['縦書き', '明朝', '余白', '紀行文'],
  desc:'画面いっぱいの縦書きの文章から、本文と同じ大きさだった「鯨」の1字がふくらみ、行を上下に押し分けて泳ぎます。字は1つも消えず、鯨の前で割れて、後ろで波のようにゆれながら閉じます。はじめに「鯨」があった1字ぶんの空きは、最後まで文の中に残ります。通ったあとに開いた所へ、題名が入ります。雑誌の特集の扉、本の紹介、長い文章の主役を1字で見せたい画面に。',
  init:(el) => type(el, 'whale', 10, `
    <p class="mx-u-type-sr">${SEA}</p>
    <p class="ttl"><b>声だけで、会う。</b><span>沖の雑誌『なぎ』第<i>12</i>号<br>特集　鯨の聞きかた　定価九百円</span></p>`, (S) => {
    const { g, w, h, nar, dpr } = S, BG = '#0f3f9e', TX = '#c3d8f7', fs = nar ? 13 : 14.5, PX = nar ? 22 : 25, PY = fs * 1.14, N = ceil(w / PX) + 1, M = ceil(h / PY) + 1, ttl = S.$('.ttl');
    const X = (i) => w - PX * (i + .5), F = `400 ${fs}px ${MIN}`, big = nar ? w * .86 : min(h * .78, w * .46), D = min(2, dpr);
    // 本文を行へ分ける。行の頭に、句読点・閉じかっこ・小さいかなを置かない
    const NG = '、。」）ーぁぃぅぇぉっゃゅょ', at = (n) => SEA[n % SEA.length], flow = (k) => { const r = []; for (let i = 0; i < N; i++){ let s = ''; for (let j = 0; j < M; j++) s += at(k + j); k += M; while (NG.includes(at(k))) s += at(k++); r.push(s); } return r; };
    // はじまりの1字：本文の中にある「鯨」の字。画面の右寄り・まん中に来るまで、文の始まりをずらして探す
    let cols, hi = 0, hj = 0; { let best = 1e9; for (let k = 0; k < SEA.length && best > h * .16; k++){ const c = flow(k); c.forEach((s, i) => { for (let j = s.indexOf('鯨'); j >= 0; j = s.indexOf('鯨', j + 1)){ const d = hypot(X(i) - w * (nar ? .6 : .74), (j + .5) * PY - h * .5); if (d < best){ best = d; hi = i; hj = j; cols = c; } } }); } }
    const PAD = 6, strip = cols.map((s, i) => sheet(PX + 4, (s.length + 1) * PY + PAD, D, (c) => { c.font = F; c.fillStyle = TX; c.textAlign = 'center'; c.textBaseline = 'middle'; [...s].forEach((ch, j) => { if (i !== hi || j !== hj) vch(c, ch, PX / 2 + 2, (j + .5) * PY + PAD, fs); }); }));
    // 鯨の字：大きく描いておき、縦に細く切って、尾のほうほど大きく上下にゆらす（鯨は体を上下に波打たせて泳ぐ）
    const GW = big * 1.04, SL = 4, glyph = sheet(GW, GW, D, (c) => { c.font = `800 ${big}px ${MIN}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = big * .012; c.strokeText('鯨', GW / 2, GW * .52); c.fillText('鯨', GW / 2, GW * .52); });
    // 字のふちどり：左右の位置ごとに、墨がある所の上の端と下の端（0〜1）
    const EN = 64, edge = (() => { const k = document.createElement('canvas'); k.width = EN; k.height = 128; const c = k.getContext('2d', { willReadFrequently:true }); c.drawImage(glyph, 0, 0, EN, 128); const d = c.getImageData(0, 0, EN, 128).data, r = []; for (let x = 0; x < EN; x++){ let a = -1, b = -1; for (let y = 0; y < 128; y++) if (d[(y * EN + x) * 4 + 3] > 90){ if (a < 0) a = y; b = y; } r.push(a < 0 ? null : [a / 128, (b + 1) / 128]); } return r; })();
    const up = cols.map(() => new Spring(0, 1.15, .34)), dn = cols.map(() => new Spring(0, 1.15, .34)), cut = cols.map(() => -1), open = cols.map(() => 0);
    const x0 = X(hi), y0 = (hj + .5) * PY, x1 = nar ? w * .5 : w * .335, y1 = nar ? h * .69 : h * .5;
    // 鯨の今：大きさ（1＝決めの大きさ）、場所、ゆれ
    const pose = (T) => { const k = max(fs / big, pr(T, 1.1, 2.6, (t) => ease.inOutCubic(t))), go = pr(T, 2.2, 6, ease.inOutSine), a = k * k; const r = GW * k * .48; return { k, x:clamp(lerp(x0, x1, go), min(r, w / 2), max(w - r, w / 2)), y:lerp(y0, y1, sm(.02, .8, k)) + sin(T * .9) * h * .018 * a, a:big * .035 * a * (.35 + .65 * sin(PI * clamp((T - 2) / 6.4))) }; };
    const wave = (u, T, a) => a * (.25 + u * 1.1) * sin(T * 2.3 - u * 2.6);                  // u：頭（左）0 〜 尾（右）1
    const TITLE = nar ? { x:w * .5, half:h * .195, y:h * .21 } : { x:w * .8, half:h * .36, y:h * .5 }, TW = nar ? 62 : 82;
    const targets = (T) => { const p = pose(T), sz = GW * p.k, L = p.x - sz / 2, gap = lerp(0, nar ? 13 : 20, sm(.05, .5, p.k)), ti = pr(T, 7.2, 1.5, ease.inOutCubic);
      for (let i = 0; i < N; i++){ const x = X(i); let a = 0, b = 0, c = -1;
        // 鯨の体。左右 PX 半分の幅で、いちばん出ている所を取る
        const u0 = floor((x - PX * .62 - L) / sz * EN), u1 = ceil((x + PX * .62 - L) / sz * EN); let t0 = 1e9, t1 = -1e9; for (let u = max(0, u0); u <= min(EN - 1, u1); u++) if (edge[u]){ const dy = wave(u / EN, T, p.a); t0 = min(t0, edge[u][0] * sz + dy); t1 = max(t1, edge[u][1] * sz + dy); }
        if (t1 > 0 && p.k > .06){ const top = p.y - sz / 2 + t0 - gap, bot = p.y - sz / 2 + t1 + gap; c = p.y; a = max(0, c - top); b = max(0, bot - c); }
        const d = abs(x - TITLE.x); if (ti > 0 && d < TW){ const e = TITLE.half * ti; c = c < 0 ? TITLE.y : c; if (TITLE.y - e < c - a) a = c - (TITLE.y - e); if (TITLE.y + e > c + b) b = TITLE.y + e - c; }
        if (c >= 0 && cut[i] < 0) { cut[i] = round(c / PY); while (NG.includes(cols[i][cut[i]])) cut[i]++; }   // 割る所は、字と字の間に決める
        if (cut[i] >= 0){ const o = c < 0 ? 0 : cut[i] * PY - c; up[i].to = c < 0 ? 0 : max(0, a + o); dn[i].to = c < 0 ? 0 : max(0, b - o); if (c < 0 && abs(up[i].x) + abs(dn[i].x) + abs(up[i].v) + abs(dn[i].v) < .4){ cut[i] = -1; up[i].x = dn[i].x = 0; } } } };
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
  recipe:[['画面', '縦書きの本文を画面いっぱいに敷く。字14.5px・行の間かく25px（スマホは13px・22px）。主役の「鯨」は画面の高さの78%で、本文の約29倍'], ['書体', '全部を明朝にそろえる（游明朝・ヒラギノ明朝）。本文は細く、鯨だけいちばん太くする。大きさの差だけで見せる'], ['色', '青 #0f3f9e の1面に、うすい水色の本文 #c3d8f7、白い鯨 #ffffff。だいだい #ffc9b5 は雑誌の名前だけ'], ['ふくらむ', '1.1〜3.7秒で、本文の1字が決めの大きさになる。始めと終わりをゆっくり'], ['泳ぐ', '2.2〜8.2秒で、右から左へ（縦書きを読む向き）。字を4px幅に縦に切り、左の頭より右の尾を大きく、上下にゆらす。ゆれの波は1周2.7秒'], ['割れる・閉じる', '行を、鯨の中心の高さの字の切れ目で上下に分ける。すき間は字のふちから20px。割れる時は速く（1秒に5回のばね・減衰0.9）、閉じる時はゆっくりゆれる（0.95回・減衰0.3）'], ['題名', '7.2〜8.7秒で、右に縦長のすき間が開き、34pxの題名と14pxの説明が入る']],
  reduce:'鯨が左に、題名が右に入った、10秒の1枚で止めます。',
  prompt:`雑誌の特集の扉として、画面いっぱいの縦書きの文章の中を、巨大な「鯨」の1字が泳ぐ場面を作ってください。2D の Canvas と、題名用の HTML だけで作ります。
・主役：「鯨」の1字。絵や写真は使わず、本文を海に見立てる。
・組み方：縦書きの本文を、画面の端から端まで、余白なしで敷く。字14.5px、行の間かく25px。鯨は画面の高さの78%（本文の約29倍）で、決めの1枚では左から3分の1の所。題名は右から5分の1の所に、縦書き34pxで入れ、その左に14pxの説明を2行。
・書体：全部を明朝にする。本文は細字、鯨だけいちばん太い字。
・色は4色：青 #0f3f9e の1面、本文 #c3d8f7、鯨と題名は白、説明だけ #ffc9b5。
・はじめ：本文だけ。文の中にある「鯨」の1字が太く白くなり、1.1〜3.7秒でふくらむ。もとの場所は1字ぶん空けたままにする。
・泳ぐ：2.2〜8.2秒で、縦書きを読む向き（右から左）へ進む。鯨は体を上下に波打たせるので、字を4px幅の縦の帯に切り、左の頭は小さく、右の尾は大きく、上下にゆらす（1周2.7秒）。進み終わったら、ゆれを小さくする。
・本文のよけ方（いちばん大事）：字を消したり、うすくしたり、重ねたりしない。鯨にかかる行だけを、鯨の中心の高さの字の切れ目で上下に割り、上は上へ、下は下へずらす。すき間は、行ごとに鯨の字のふちから20px。割れる時は速く、閉じる時はばねで少し行き過ぎて、波のようにゆれて止まる。割った所の先頭に「、。」を置かない。
・題名：7.2秒から1.5秒で、右の行が同じしくみで上下に開き、そのすき間に題名が出る。
・縦書きの約束：「、。」と小さいかなはます目の右上へ、「ー」「「」」は縦向きの形にする。
・スマホ：字13px、行22px。鯨は幅の86%で下寄り、題名は上に置く。
・読み上げ：本文は、Canvas とは別に本物の文として置く。動きを減らす設定では、決めの1枚で止める。
・入れない物：水のグラデーション、泡、光の粒、影。`,
  code:`// 行は、先に1本ずつの絵にしておく。鯨がいる行だけ、2つに分けて描く\nconst 割る字 = Math.round(鯨.y / 字の間かく);          // 字の途中では切らない\n上.to = 鯨.y - (鯨の上のふち - 20);                    // この行の幅で、いちばん出ている所\n下.to = (鯨の下のふち + 20) - 鯨.y;\n// 割れる時は速く、閉じる時はゆっくりゆれる「ばね」\nconst [回数, 減衰] = 広がっている ? [5, 0.9] : [0.95, 0.3];\nconst k = 回数 * 2 * Math.PI;\nv += ((to - x) * k * k - 2 * 減衰 * k * v) * dt;  x += v * dt;\nctx.drawImage(行の絵, 0, 0, W, cutY, X, -上.x, W, cutY);\nctx.drawImage(行の絵, 0, cutY, W, H - cutY, X, cutY + 下.x, W, H - cutY);`,
};

const pick = (...k) => k.filter(x => IT[x]).map(x => IT[x]);
TABS.push({ id:'type', label:'文字が主役', icon:'文',
  intro:'写真も絵も使わず、<b>文字だけで画面1枚を持たせる</b>見本です。書体・太さ・大きさ・空き・並ぶ向きが、そのまま絵になります。頼むときは「どの字を主役にするか」「ほかの字の何倍にするか」「その字が動く理由は何か」を言葉にします。店や催しの名前・日付・数字は、すべて架空です。',
  sections:[
    { title:'1つの字が、意味を変える', layout:'cards lg', items:pick('comma', 'hito', 'whale') },
    { title:'引いて見ると、別の物になる', layout:'cards lg', items:pick('machi', 'miso', 'road') },
    { title:'声・指・手の仕事を、文字にする', layout:'cards lg', items:pick('echo', 'tenji', 'lead') },
  ].filter(s => s.items.length) });
VD.annotate(TABS, Object.fromEntries(Object.entries(NOTE).filter(([k]) => IT[k]).map(([k, v]) => [IT[k].name, v])));
})();

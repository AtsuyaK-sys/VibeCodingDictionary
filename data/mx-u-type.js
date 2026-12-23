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
IT.comma = { name:'読点を1字ぶん動かすと、「知りたい」が「走りたい」になる', en:'One Comma, Two Meanings', h:590, wide:true, tags:['かな', '太いゴシック', '色面', '句読点'],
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
    const L = nar ? (l, c) => [l ? w * .3 : w * .72, 30 + fs * (c + .5)] : (l, c) => [w * .046 + fs * (c + .5) - fs * .04, (h - 100 - fs * 2.15) * .64 + fs * (l ? 1.65 : .5)];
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
      // 点：上が平らな弧で飛びこえ（「は」に触れない。縦書きでは右がわを回る）、落ちた所でつぶれて、もどる
      const arc = first ? 0 : 1 - pow(abs(2 * j - 1), 3), x = lerp(from[0], to[0], j) + (nar ? arc * min(fs * .42, w * .28 - fs * .53 - 2) : 0), y = lerp(from[1], to[1], j) - (first ? (1 - j) * h * .8 : nar ? 0 : arc * fs * .93), sq = p > land ? exp(-(p - land) * 9) * cos((p - land) * 26) : 0;
      put(ten, x, y, p < 0 ? 0 : 1, `scale(${1 + sq * .35}, ${1 - sq * .4})`);
      const f = first ? 0 : pr(p, land, .75, ease.inOutCubic), now = first || p >= land + .02;
      tp.style.fill = BG[first ? 1 : p < land + .16 ? mode : 1 - mode];
      // 色の面：点の形のまま、画面いっぱいへ
      g.fillStyle = BG[first ? 0 : 1 - mode]; g.fillRect(0, 0, w, h);
      if (f > 0){ g.save(); g.translate(to[0], to[1]); const k = 1 + pow(f, 1.6) * hypot(w, h) / (fs * .1); g.scale(k, k); g.fillStyle = BG[mode]; g.fill(big); g.restore(); if (f >= 1){ g.fillStyle = BG[mode]; g.fillRect(0, 0, w, h); } }
      // 「は」：押し出されて行の外へ出て、次の行の頭から入る（もどる時は逆）
      const q = first ? 0 : mode ? pr(p, .1, .62, ease.inOutCubic) : 1 - pr(p, 0, .42, ease.inOutCubic), run = mode ? pr(p, 1.1, .35) * (1 - pr(p, 3.3, .9, ease.inOutSine)) : 0, lean = mode ? pr(p, .95, .45, ease.outBack) : first ? 0 : 1 - pr(p, 0, .35);
      // 走る：1歩ずつ、となりの字と足をたがえて跳ねる
      const step = (i) => [-fs * .035 * sin((p - 1.1) * PI * 5 - i * PI) * run, -abs(sin((p - 1.1) * PI * 2.5 - i * PI * .5)) * fs * .13 * run], sk = `skewX(${-13 * lean}deg)`;
      const wa = L(0, 3 + q * (END - 2.4)), wb = L(1, -1.6 + q * 1.6), s0 = step(0); put(HA[0], ...wa, nar ? clamp((foot.offsetTop - fs * .1 - wa[1]) / (fs * .45)) : q < 1 ? 1 : 0); put(HA[1], wb[0] + s0[0], wb[1] + s0[1], 1, sk);
      const lab = first ? pr(p, .6, .3) : pr(p, 1, .3); HA[0].lastChild.textContent = 'わ'; HA[1].lastChild.textContent = 'は'; HA[0].lastChild.style.opacity = mode ? 0 : lab; HA[1].lastChild.style.opacity = mode ? lab : 0;
      const hit = p > land && p < land + 1 ? exp(-(p - land) * 7) * sin((p - land) * 24) * fs * .05 : 0;    // 点が落ちた衝撃が、前の字へ伝わる
      for (let i = 0; i < 7; i++){ const l = i < 3 ? 0 : 1, c = i < 3 ? i : i - 2, [px, py] = L(l, c); let dx = 0, dy = 0, sc = 1, m = '';
        if (!l){ const k = hit * (i + 1) / 3; if (nar) dy = -k; else dx = -k; } else if (lean > .01){ [dx, dy] = step(c); m = sk; }
        if (l && !mode) sc = 1 + .1 * sin(PI * clamp((p - (first ? 1 : 1.2)) / .24 - (c - 1)));               // 知る：1字ずつ、目でたどる
        put(K[i], px + dx, py + dy, 1, `${m} scale(${sc})`); }
      // 知る：読んだ所まで、線が引かれる
      if (!mode){ const r = pr(p, first ? 1 : 1.2, 1, ease.inOutSine), a = L(1, .56), b = L(1, 4.44); g.fillStyle = RED; if (nar) g.fillRect(a[0] + fs * .56, a[1], 5, (b[1] - a[1]) * r); else g.fillRect(a[0], a[1] + fs * .56, (b[0] - a[0]) * r, 7); }
      const cur = now ? mode : 1 - mode; for (const u of [say, info]) u.forEach((e, i) => { e.style.visibility = i === cur ? 'visible' : 'hidden'; e.style.opacity = 1; });
      foot.style.color = !first && (f > .5 ? mode : 1 - mode) ? INK : IV;
    };
  }),
  recipe:[['画面', '横長は2行の横書き、スマホは2行の縦書き。1字の大きさは画面の幅の18%（スマホは高さの約13%）、下の案内は25pxと14pxで、見出しと本文は約7倍と12倍の差'], ['書体', 'ゴシックのいちばん太い字（Noto Sans JP 900）。読点だけは、細い頭から丸い終わりへ太る形を自分で描き、ふつうの読点の約1.5倍に大きくする'], ['色', '深い緑 #12302e、朱 #ff5a2c、生成り #f3f4e4 の3色。点はいつも「次の画面の色」をしている'], ['知りたい', '0.5〜1秒で点が上から落ち、1.5〜2.5秒で朱の線が「しりたい」の下を進む。通った字だけ1.1倍になる'], ['点がこえる', '4.4秒から0.5秒で、上が平らな弧をえがく。高さは1字の93%で、「は」に触れない。いちばん高い所でも、読点が画面の上に切れないだけの空きを取る。着いた瞬間につぶれて、0.4秒でもどる'], ['行がかわる', '点が「は」の上をこえ始めたら（4.5秒）、0.62秒で「は」が右の外へ出て、同じ速さで次の行の左から入る。点が着いたら、点の形のまま朱が0.75秒で広がる'], ['走りたい', '字を13度かたむけ、1秒に2.5歩、1字の13%の高さで、となりと足をたがえて跳ねる。約3秒で止まる'], ['操作', '「読点を動かす」か、点そのものを押すと、もう一方の意味へ移る']],
  reduce:'朱の「わたし、はしりたい」の1枚で止めます。ボタンを押すと、動きなしで入れかわります。',
  prompt:`「わたしはしりたい」という8つのかなだけで、2つの催しを知らせる画面を作ってください。読点「、」の場所が変わると、「私は、知りたい」（夜の教室）と「私、走りたい」（朝の走る会）が入れかわります。HTML・CSS・SVG・Canvas だけで作ります。
・主役：かな8字と読点1つ。写真・絵・飾りは使わない。
・組み方：横書き2行。上の行が「わたしは」、下の行は1字ぶん下げて「しりたい」。1字の大きさは画面の幅の18%、2行目は1行目の1.15字ぶん下。下の端に太さ3pxの線を引き、その下に、読み（25pxの太字）、日時と場所（14px）、「読点を動かす」のボタンを1列に置く。
・書体：ゴシックのいちばん太い字（900）。読点は、細い頭から丸い終わりへ太る形を描き、ふつうの約1.5倍にする。
・色は3色：深い緑 #12302e、朱 #ff5a2c、生成り #f3f4e4。はじめは緑の地に生成りの字、朱の読点。
・動き1（0.5〜2.5秒）：読点が上から落ちて「は」の後ろに着く。朱の線が「しりたい」の下を左から右へ1秒で進み、通った字だけ1.1倍になる（読んで知る様子）。
・動き2（4.4秒〜）：読点が0.5秒の、上が平らな弧で「は」を飛びこえ、「し」との間に着いてつぶれる。読点と「は」は重ねない。「は」は、読点がこえ始めてから0.1秒で動き出して右の外へ出て、次の行の左の端から入る（0.62秒、始めと終わりをゆっくり）。
・動き3：着いた所から、読点の形のまま朱が画面いっぱいに広がる（0.75秒）。読点は緑に変わる。文字は書きかえず、下の案内だけを入れかえる。
・動き4：下の行「はしりたい」が13度前にかたむき、となりの字と足をたがえて、1秒に2.5歩で跳ねる。約3秒で静かに止まる。
・「は」のそばに小さく、いまの読み（わ／は）を出す。上の行では「は」の上、下の行では「は」の下に置き、となりの行の字に触れさせない（スマホの縦書きでは右わき）。
・ボタンか読点を押すと、いつでももう一方へもどる。
・スマホ：縦書き2行にし、右の行「わたしは」から読ませる。読点は「は」の右がわを回って上へ動き、「は」は下へ出て（案内の線の手前で消す）、左の行の上から入る。案内は下に縦に積む。
・読み上げ：2つの読み方を1つの文で伝え、ばらばらのかなは読ませない。動きを減らす設定では、朱の画面で止め、ボタンで動きなしに入れかえる。
・入れない物：影、グラデーション、字が下からふわっと出る動き。`,
  code:`// 「は」は2つ用意する。1つが行の外へ出る分だけ、もう1つが次の行の頭から入る
const q = easeInOutCubic(clamp((t - 0.1) / 0.62));
ha1.x = 列(3) + q * (行の右の外 - 列(3));   // 上の行
ha2.x = 列(-1.6) + q * 1.6 * 字の大きさ;     // 下の行
// 読点の形のまま、次の色を広げる（k は、画面のななめの長さから決める）
const k = 1 + Math.pow(f, 1.6) * Math.hypot(w, h) / (字の大きさ * 0.1);
ctx.translate(点.x, 点.y); ctx.scale(k, k); ctx.fillStyle = 次の色; ctx.fill(読点の形);`,
};

/* ---------- 人が来ると字が変わる ---------- 「人」の2画を、「にんべん」の2画へ動かす。となりの字は、細くなって場所をゆずる */
IT.hito = { name:'「人」がとなりに立つと、木は「休」、言は「信」、動は「働」になる', en:'When Someone Stands Beside', h:560, wide:true, tags:['漢字', '切り紙', '部首', '募集の画面'],
  desc:'紙を切りぬいたような「木・言・動」が3つ並んでいます。白い「人」が2本の足で歩いて来て、となりで背すじをのばすと「にんべん」に変わり、字が場所をゆずって「休む・信じる・働く」になります。1人目が通りすぎると字は元へもどり、おしまいに3人が来て、3つともそろいます。ボランティアの募集、福祉や地域の活動、人を迎える会社の画面に。',
  init:(el) => type(el, 'hito', 12.4, `
    <p class="mx-u-type-sr">木に人がよりそうと「休」、言に人がよりそうと「信」、動に人がよりそうと「働」になります。</p>
    ${[['木', '一本で、立っている', '休む', '腰をおろして、話を聞く'], ['言う', 'ことばだけが、残る', '信じる', '約束の時間に、かならず行く'], ['動く', 'ひとりで、いそがしい', '働く', '買い物の荷物を、半分持つ']].map(a => a.map((v, i) => i % 2 ? v.replace(/(.+、)(.+)/, '<i>$1</i><i>$2</i>') : v)).map(a => `<div class="lab"><b>${a[0]}</b><span>${a[1]}</span></div><div class="lab"><b>${a[2]}</b><span>${a[3]}</span></div>`).join('')}
    <div class="bar"><b>となりに、ひとり。</b><span>ひばり町「となりの手」　<i>見守りの仲間を募集</i><br>月2回から　<i>説明会　5月15日（土）10時</i></span></div>`, (S) => {
    const { g, w, h, nar, dpr } = S, NAVY = '#1f2c5a', PINK = '#f3b3a6', WHITE = '#fffaf0', D = max(1, dpr);
    const G = nar ? min(w * .5, h * .215) : min(w * .3, h * .53), CELL = nar ? [0, 1, 2].map(i => [w * .3, h * (.125 + i * .245)]) : [.185, .5, .815].map(x => [w * x, h * .345]), lab = S.$$('.lab');
    lab.forEach((e, i) => { const [x, y] = CELL[i >> 1]; e.style.left = (nar ? w * .575 : x - w * .15) + 'px'; e.style.width = (nar ? w * .425 : w * .3) + 'px'; e.style.top = (nar ? y - 36 : y + G * .5 + 14) + 'px'; });
    const grain = (c, W, H, k, seed) => { const r = rng(seed); c.save(); c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < W * H / 22; i++){ c.fillStyle = r() < .5 ? `rgba(255,255,255,${k * r()})` : `rgba(10,0,20,${k * r()})`; c.fillRect(r() * W, r() * H, 1 + r() * 2.4, .8); } c.restore(); };
    const bg = sheet(w, h, D, (c) => { c.fillStyle = PINK; c.fillRect(0, 0, w, h); grain(c, w, h, .1, 3); });
    const M = 22, FONT = `900 ${G}px ${GO}`, SH = (c) => { c.shadowColor = 'rgba(90,20,20,.42)'; c.shadowBlur = 7 * D; c.shadowOffsetX = 3 * D; c.shadowOffsetY = 5 * D; };
    /* 字を紙から切り出し、墨のある左右の端を測る */
    let part = [];
    const cutOut = (ch) => { const c0 = sheet(G + M * 2, G + M * 2, D, (c) => { c.font = FONT; c.fillStyle = NAVY; c.fillText(ch, M, M + G * .88); grain(c, G + M * 2, G + M * 2, .1, 7); }), n = c0.width, e = c0.getContext('2d').getImageData(0, 0, n, n).data; let a = n, b = 0; for (let i = 3; i < e.length; i += 4) if (e[i] > 60){ const x = (i >> 2) % n; if (x < a) a = x; if (x > b) b = x; } return { c:c0, l:a / D - M, r:b / D - M }; };
    const make = () => { part = [...'木言動'].map(cutOut); }; make(); S.fonts(FONT, '木言動', make);
    /* 人 ⇄ にんべん。画＝[始点, まがりの点, 終点, 太さ, 太さ]（1＝1字の大きさ） */
    const HITO = [[[.525, .04], [.52, .60], [.06, .90], .15, .125], [[.512, .29], [.60, .68], [.945, .895], .10, .15]], NIN = [[[.275, .035], [.20, .34], [.035, .54], .125, .10], [[.215, .36], [.215, .66], [.215, .965], .13, .13]];
    const stroke = (s, ox, oy) => { const L = [], R = [], n = 16, [a, c, b, w0, w1] = s; for (let i = 0; i <= n; i++){ const t = i / n, u = 1 - t, x = u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], y = u * u * a[1] + 2 * u * t * c[1] + t * t * b[1], dx = 2 * u * (c[0] - a[0]) + 2 * t * (b[0] - c[0]), dy = 2 * u * (c[1] - a[1]) + 2 * t * (b[1] - c[1]), l = hypot(dx, dy) || 1, q = lerp(w0, w1, t) / 2; L.push([x - dy / l * q, y + dx / l * q]); R.unshift([x + dy / l * q, y - dx / l * q]); } const P2 = [...L, ...R]; P2.forEach((p, i) => { const X = ox + p[0] * G, Y = oy + p[1] * G; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
    const mix = (a, b, k) => a.map((v, i) => Array.isArray(v) ? v.map((q, j) => lerp(q, b[i][j], k)) : lerp(v, b[i], k));
    /* k：0＝人、1＝にんべん。ph：歩く足の進み */
    const person = (x, y, k, ph) => { const go = 1 - k, open = 1 - go * .68 * (.5 - .5 * cos(ph)), body = mix2(open), up = go * .03 * (.5 - .5 * cos(ph)); g.save(); SH(g); g.fillStyle = WHITE; const st = body.map((s, i) => mix(s, NIN[i], k)), oy = y - G * .5 - up * G; g.beginPath(); stroke(st[0], x, oy); stroke(st[1], x, oy); g.fill('nonzero'); g.restore(); };
    const mix2 = (o) => HITO.map((s, i) => { const f = s[2], m = .53; return [s[0], [lerp(m, s[1][0], .4 + .6 * o), s[1][1]], [lerp(m, f[0], o), f[1] + (1 - o) * .045], s[3], s[4]]; });
    /* だれが・いつ・どこへ。[着く秒, 去る秒] を字ごとに */
    const WK = 1.35, PLAN = [{ from:[-G * 1.1, null], stops:[[0, 2.0, 3.7], [1, 5.05, 6.75], [2, 8.1, 99]] }, { stops:[[1, 10.55, 99]] }, { stops:[[0, 10.95, 99]] }];
    const ok = (c, t) => { let k = 0; for (const p of PLAN) for (const [i, a, b] of p.stops) if (i === c) k = max(k, pr(t, a, .5, (q) => ease.outBack(q, .7)) * (1 - pr(t, b, .3, ease.inOutCubic))); return k; };
    S.draw = (T) => {
      g.drawImage(bg, 0, 0, w, h);
      // 人は、字の紙の下をくぐって歩く。だから、通っている間も、字の形はくずれない
      PLAN.forEach((p, n) => { let i = p.stops.findIndex(([, a]) => T < a); if (i < 0) i = p.stops.length; const cur = p.stops[i - 1], nx = p.stops[i]; let x, y, k = 0, ph = 0; const org = (c) => [CELL[c][0] - G / 2, CELL[c][1]];
        if (cur && T < cur[2]){ [x, y] = org(cur[0]); k = pr(T, cur[1], .5, (q) => ease.outBack(q, .7)); }
        else { const t1 = nx[1], to = org(nx[0]), A = cur ? org(cur[0]) : [-G * 1.15, to[1]], t0 = cur ? cur[2] : t1 - WK - (nar ? 0 : nx[0] * .75), q = pr(T, t0 + (cur ? .12 : 0), t1 - t0 - (cur ? .12 : 0), (v) => lerp(v, ease.inOutQuad(v), .5)); if (T < t0) return; x = lerp(A[0], to[0], q); y = lerp(A[1], to[1], q); k = cur ? 1 - pr(T, cur[2], .25) : 0; ph = q * TAU * max(2, round((t1 - t0) * 2.1)); }
        person(x, y, k, ph); });
      CELL.forEach(([cx, cy], i) => { const p = part[i], k = ok(i, T), sc = lerp(1, G * .645 / (p.r - p.l), k), x = cx + G * .175 * k, W = p.c.width / D;
        g.save(); SH(g); g.translate(x, cy); g.scale(sc, 1); g.drawImage(p.c, -(p.l + p.r) / 2 - M, -G * .5 - M, W, W); g.restore();
        const v = clamp(k * 1.4 - .3); lab[i * 2].style.opacity = 1 - clamp(k * 2.5); lab[i * 2 + 1].style.opacity = v; });
    };
  }),
  recipe:[['画面', '同じ大きさの漢字3つを、左右のまん中が18.5%・50%・81.5%になるように並べる。1字は画面の幅の30%（高さの53%まで）。下に言葉23px・説明14.5px、いちばん下に見出し30pxと案内14px'], ['書体', '漢字はゴシックのいちばん太い字（Noto Sans JP 900）。「人」と「にんべん」は、画2本を自分で描く。1本＝始点・まがりの点・終点・太さ2つ'], ['色', '桃 #f3b3a6 の紙、紺 #1f2c5a の字、人だけ白 #fffaf0。影は右へ3px・下へ5px・ぼかし7pxで、紙を1枚のせた厚み'], ['歩く', '「人」の2画の先を開いたり閉じたりして、1.35秒でとなりへ。閉じた時に体が1字の3%だけ上がる。字を通りすぎる時は、紺の紙の下をくぐる'], ['よりそう', '着いてから0.5秒（少し行き過ぎてもどる）。右の画が立って「にんべん」になり、同時に、となりの字が横幅を縮めて（できあがりの字の64.5%）右へ寄る'], ['順番', '2.0秒 休む → 5.05秒 信じる → 8.1秒 働く。人が去ると0.3秒で元の字へもどる。10.55秒と10.95秒に2人目・3人目が着き、3つともそろう'], ['スマホ', '3字を縦に並べ、言葉は右に置く。人は上から下へ進む']],
  reduce:'「休・信・働」の3つがそろった、12.4秒の1枚で止めます。',
  prompt:`見守りボランティアの募集画面を、漢字だけで作ってください。「木・言・動」の3字のとなりに「人」が歩いて来て、「休・信・働」に変わります。Canvas と HTML の文字だけで作ります。
・主役：画面いっぱいの漢字3つ。1字は画面の幅の30%。左右の中心は18.5%・50%・81.5%。
・書体：ゴシックのいちばん太い字（900）。
・見た目：紙を切りぬいて置いた感じ。桃色 #f3b3a6 の紙、紺 #1f2c5a の字、人だけ白 #fffaf0。どの字にも、右へ3px・下へ5px・ぼかし7pxの影を付け、紙のざらつきをごく弱くのせる。使う色はこの3色だけ。
・字の下：23pxの太字で「木」「言う」「動く」、その下に14.5pxの短い説明。人が来たら「休む：腰をおろして、話を聞く」「信じる：約束の時間に、かならず行く」「働く：買い物の荷物を、半分持つ」に替える。
・いちばん下：左に30pxの「となりに、ひとり。」、右に募集の案内を14pxで2行。
・「人」の作り方：2本の画を、始点・まがりの点・終点・太さで描く。歩く時は、2つの足先を開いたり閉じたりする。別の字を通りすぎる時は、紺の字の紙の下をくぐらせ、字の形をかくさない。
・よりそう動き（いちばん大事）：となりに着いたら、0.5秒で2本の画の数値を「にんべん」の形へ動かす。左の画は短く、右の画はまっすぐ立つ。同じ0.5秒で、となりの字が横幅を約64%に縮めながら右へ寄り、場所をゆずる。正しい1つの漢字に見える所で止める。
・順番：1人目が左から来て、2秒で「休」。1.7秒とどまって次へ歩き、5.05秒で「信」、8.1秒で「働」。人が去った字は0.3秒で元の形へもどる。そのあと左から2人が来て、10.55秒と10.95秒に着き、3つの字が全部そろって終わる。
・スマホ：3字を縦に並べ、言葉は字の右に置く。人は上から下へ歩く。
・読み上げ：「木に人がよりそうと休」のように、3つの変化を文で伝える。動きを減らす設定では、3つそろった画面で止める。
・入れない物：人の絵、顔、ハートや握手の絵。`,
  code:`// 画1本＝[始点, まがりの点, 終点, 太さ, 太さ]（1＝1字の大きさ）
const 人       = [[[.525,.04],[.52,.60],[.06,.90],.15,.125], [[.512,.29],[.60,.68],[.945,.895],.10,.15]];
const にんべん = [[[.275,.035],[.20,.34],[.035,.54],.125,.10], [[.215,.36],[.215,.66],[.215,.965],.13,.13]];
const k = easeOutBack(clamp((t - 着いた時刻) / 0.5));
画 = 人.map((s, i) => まぜる(s, にんべん[i], k));     // 全部の数を同じ割合で動かす
// となりの字は、横だけ縮めて右へ寄る
ctx.translate(中心x + 字 * 0.175 * k, 中心y);
ctx.scale(lerp(1, 字 * 0.645 / 元の幅, k), 1);`,
};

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

/* ---------- みそ汁のエンドロール ---------- 名簿の1行の長さを、お椀の横幅に合わせて組む。[役, 名前, 人数] */
const ROLL = [['かつおぶし', '第三みさき丸', 9], ['わかめ', '磯の谷の海女', 6], ['ねぎ', '土屋の畑', 2], ['豆腐', '藤代屋', 2], ['みそ', '朝日蔵', 3], ['切る音', 'かあさん', 1], ['味見', 'とうさん', 1], ['お玉', '祖母のお下がり', 1], ['なべ', '金物のおおた', 2], ['水', '浄水場の当番', 3], ['うるし', '堀内たけ', 1], ['はかりを見にくる人', '三田計量の木下', 1], ['市場で声を出した人', '丸福の若い衆', 7], ['夜どおし運んだ人', '高速便の二人', 2], ['橋を直した人', '県の土木の八人', 8], ['草を取った人', '北村の三兄弟', 3], ['石を拾った人', '北村こう', 1], ['木を植えた人', '名は残らず', 1]];
const MEN = ROLL.reduce((a, e) => a + e[2], 0);
/* お椀の段：[幅（ふち＝1）, 入れる名前の番号…]。上の3段が汁、次が胴。18組が1つも余らないように、先に決めてある。wide：横長の画面、slim：スマホ */
const BOWLS = { wide:{ C:24.75, soup:[[.68, 0], [.95, 1, 2], [.68, 3, 4]], body:[[.991, 5, 13], [.977, 6, 12], [.951, 9, 14], [.909, 8, 16], [.844, 7, 10], [.74, 11], [.549, 15]], p:3, end:.3, foot:.36 }, slim:{ C:18.4, soup:[[.68, 0], [.95, 1, 2], [.68, 3, 4]], body:[[.989, 5, 8], [.978, 6, 7], [.961, 11], [.939, 9, 10], [.91, 12], [.872, 13], [.823, 14], [.754, 15], [.64, 16]], p:2.2, end:.5, foot:.4 } };
const STEAM = ['湯気　朝のつめたい空気', '音　ふたを取る前の静けさ', '香り　二階の子を起こす係'];
IT.miso = { name:'みそ汁のエンドロール：流れた名前が集まって、1杯のお椀になる', en:'End Credits of a Miso Soup', h:580, wide:true, tags:['明朝', '名簿', '文字で描く絵', '集まる'],
  desc:'映画の終わりのように、みそ汁1杯にかかわった人の名前が、静かに流れていきます。魚をとった船から、畑、とうふ店、みそ蔵、道を直した人、最後の木を植えた人まで、18組・54人です。流れ終わると、名前が下の段から順に集まって黒いお椀の中に組まれ、湯気が立ち、右（スマホではお椀の下）に「いただきます」が現れます。食べ物や手仕事の作り手を紹介する画面、年表や謝辞、寄付のお礼のページに。',
  init:(el) => type(el, 'miso', 13.2, `
    <p class="mx-u-type-sr">みそ汁1杯のエンドロール。出演は${ROLL.length}組、${MEN}人。${[...STEAM, ...ROLL.map(e => e[0] + '、' + e[1])].join('。')}。</p>
    <p class="film"><b>短編『みそ汁、一杯。』</b>出演　<i>${ROLL.length}</i>組　<i>${MEN}</i>人<br>上映　毎朝七時、台所のとなり</p><p class="ita">いただきます</p>`, (S) => {
    const { g, w, h, nar } = S, IV = '#fbe9cf', RO = '#f0bd9b', AM = '#ffcf80', B = nar ? BOWLS.slim : BOWLS.wide, RIM = nar ? min(300, w - 12) : min(520, w * .6), fs = RIM / B.C, PY = fs * (nar ? 1.38 : 1.34), SF = nar ? 12 : 14;
    const NB = B.body.length, EY = PY * 1.85, STH = SF * 12.6, BH = EY * 2 + PY * (NB + .35 + 2.1), cx = nar ? w / 2 : w * .475, FY = nar ? 24 : (h - STH - BH) / 2, RY = FY + STH + EY, FT = RY + EY + PY * (NB + .35);   // RY：ふちのだ円のまん中、FT：高台の上
    /* 1字ずつ、流れる名簿の中の場所（r）と、お椀の中の場所（b）の両方をおぼえる */
    const chars = [], AX = nar ? w * .56 : w * .5, ZO = nar ? min(1.17, (w * .56 - 10 - fs * .3) / (9 * fs)) : 1.12, LP = fs * ZO * (nar ? 1.9 : 2), order = [];
    const set = (row, y, x0, W, ids, soup, k) => { const n = ids.reduce((a, i) => a + ROLL[i][0].length + ROLL[i][1].length, 0), pad = ids.length * .5 + (ids.length - 1) * 1.2, gap = min(.16, (W - (n + pad)) / (n + ids.length * 2 - 2)) * fs, all = (n + pad) * fs + (n + ids.length * 2 - 2) * gap; let x = x0 - all / 2;
      ids.forEach(i => { const li = order.push(i) - 1; ROLL[i].slice(0, 2).forEach((s, m) => { [...s].forEach((c, j) => { const rx = m ? AX + fs * ZO * (.3 + j + .5) : AX - fs * ZO * (.3 + s.length - j - .5); chars.push({ c, m, soup, row, li, x:x + fs / 2, y, rx }); x += fs + gap; }); x += m ? fs * 1.2 + gap : fs * .5 + gap; }); }); };
    B.soup.forEach(([f, ...ids], i) => set(i, RY + (i - 1) * PY, cx, B.C * f, ids, 1)); B.body.forEach(([f, ...ids], i) => set(3 + i, RY + EY + (i + .52) * PY, cx, B.C * f - .8, ids, 0));
    { const li = order.push(17) - 1; ROLL[17].slice(0, 2).forEach((s, m) => { const gap = fs * (B.foot * B.C - 1.2 - s.length) / (s.length - 1); [...s].forEach((c, j) => chars.push({ c, m, soup:0, row:3 + NB + m, li, x:cx + (j - (s.length - 1) / 2) * (fs + min(gap, fs * .4)), y:FT + (m + .52) * PY, rx:m ? AX + fs * ZO * (.8 + j) : AX - fs * ZO * (s.length - j - .2) })); }); }
    const n = order.length, NR = NB + 5; S.box.dataset.names = order.length; S.box.dataset.chars = chars.length;
    /* 字の絵を、使う大きさで先に作っておく（1字1枚。役・名・汁で色が3通り） */
    const D = max(1, S.dpr), atlas = {}, key = (q) => q.c + (q.soup ? 's' : q.m); chars.forEach(q => { q.k = key(q); atlas[q.k] ||= sheet(fs * 1.4, fs * 1.4, D * ZO, (c) => { c.font = `${q.m ? 700 : 500} ${fs}px ${MIN}`; c.fillStyle = q.soup ? AM : q.m ? IV : RO; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(q.c, fs * .7, fs * .7); }); });
    /* お椀の地：外がわの黒い漆、ふち、汁の面。段の幅と同じ式で、なめらかな丸い胴にする */
    const HB = EY + PY * (NB + .35), prof = (u) => RIM / 2 * (B.end + (1 - B.end) * sqrt(max(0, 1 - pow(u, B.p)))), body = new Path2D(); body.moveTo(cx - RIM / 2, RY); for (let i = 1; i <= 40; i++) body.lineTo(cx - prof(i / 40), RY + HB * i / 40); { const f = RIM * B.foot / 2; body.lineTo(cx - f, FT + PY * .02); body.lineTo(cx - f * 1.08, FT + PY * 2.1); body.quadraticCurveTo(cx, FT + PY * 2.3, cx + f * 1.08, FT + PY * 2.1); body.lineTo(cx + f, FT + PY * .02); } for (let i = 40; i >= 1; i--) body.lineTo(cx + prof(i / 40), RY + HB * i / 40); body.lineTo(cx + RIM / 2, RY); body.ellipse(cx, RY, RIM / 2, EY, 0, 0, -PI, true);
    /* 湯気：縦書きの3本。上の字ほど、大きくゆれる */
    const steam = (T, rise) => { g.font = `500 ${SF}px ${MIN}`; g.fillStyle = IV; g.textAlign = 'center'; g.textBaseline = 'middle'; const st = SF * 1.02; STEAM.forEach((s, i) => { const t = [...s], y1 = RY - EY - 7 + [EY * .12, 0, EY * .12][i], x = (k) => cx + (i - 1) * RIM * (.14 + .07 * k); t.forEach((ch, j) => { const q = t.length - 1 - j, k = q / 12, a = clamp(rise * 2 - k * .9); if (!a || ch === '　') return; g.globalAlpha = a; vch(g, ch, x(k) + sin(k * 4.4 - T * 1.1 + i * 1.7) * RIM * .042 * (.15 + k), y1 - q * st - st / 2 + (1 - a) * 14, SF); }); }); g.globalAlpha = 1; };
    const film = S.$('.film'), ita = S.$('.ita'), glow = g.createRadialGradient(cx, h * .4, 20, cx, h * .5, w * .75); glow.addColorStop(0, '#96200f'); glow.addColorStop(1, '#6d100c');
    const T1 = 8.6, TOP = h * .62 + LP * .7, Y0 = nar ? 26 : 24, PT = (FT + PY * .52 - Y0) / (n - 1), RUN = TOP + (n - 1) * (LP - PT) - Y0 + 30, SOFT = 9;      // Y0・PT：上のはしから、この間かくで名前が積もる。最後の名前は高台の高さで止まるので、集まる時は、どの名前も下へ動くだけになり、重ならない
    const rest = (li, s) => { const y = Y0 + li * PT, d = (TOP + li * LP - s - y) / SOFT; return y + SOFT * (d > 30 ? d : Math.log(1 + exp(d))); };      // 流れて来た名前が、自分の行でやわらかく止まる。画面の上へは出さない
    S.draw = (T) => {
      g.fillStyle = glow; g.fillRect(0, 0, w, h);
      // 名簿は一定の速さで流れ、上から順に積もる。終わりには、18組が全部、画面に残っている。1行に1組、軸の左に役、右に名
      const u = clamp((T - .7) / (T1 - .7)), V = RUN / (1 - .06), s = u < .88 ? u * V : (.88 + .12 * (1 - pow(1 - (u - .88) / .12, 2)) * .5) * V;
      const ty = h * .42 - s; if (ty > -80){ g.font = `600 ${nar ? 30 : 60}px ${MIN}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = IV; g.fillText('みそ汁、一杯。', w / 2 + (nar ? 8 : 16), ty); }
      // お椀の地は、胴の名前が入り終わるころに濃くなる
      const v = pr(T, 9.9, 1, ease.inOutQuad); if (v > 0){ g.globalAlpha = v; g.fillStyle = '#270605'; g.fill(body); g.fillStyle = '#7a3312'; g.beginPath(); g.ellipse(cx, RY, RIM / 2 - 3, EY - 3, 0, 0, TAU); g.fill(); g.strokeStyle = '#d98a4e'; g.lineWidth = nar ? 2.5 : 3.5; g.beginPath(); g.ellipse(cx, RY, RIM / 2 - 1, EY - 1, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
      // 下の段の名前から順に、自分の場所へ（横を先に合わせて、並ぶ2組が重ならないようにする）。並び順は流れる時と同じなので、名前どうしが追いこさない
      for (const q of chars){ const y0 = rest(q.li, s), t0 = T1 + .1 + (NR - 1 - q.row) * .1, ft = q.row >= NR - 2, k = pr(T, t0, ft ? .5 : .95, ease.inOutCubic), kx = pr(T, t0, ft ? .95 : .5, ease.inOutCubic); if (!k && y0 > h + 40) continue; const z = lerp(ZO, 1, k), W = fs * 1.4 * z; g.drawImage(atlas[q.k], lerp(q.rx, q.x, kx) - W / 2, lerp(y0, q.y, k) - W / 2, W, W); }
      const r = pr(T, 10.9, 1.5, ease.outQuad); if (r > 0) steam(T, r);
      const a = pr(T, 11.8, 1); ita.style.opacity = a; ita.style.clipPath = nar ? `inset(-20% ${100 - a * 100}% -20% 0)` : `inset(0 -20% ${100 - a * 100}% -20%)`; film.style.opacity = pr(T, 12.4, .7);
    };
  }),
  recipe:[['画面', 'お椀を中心より少し左、「いただきます」（58px・縦書き）を右端、題名と上映の案内（21pxと14px・縦書き）を左上に置く。お椀の字は21px、行の高さ28px。湯気の字は14px'], ['名簿', '18組・54人。どの画面の幅でも、同じ18組を全部出す。人数は、名簿の数字を足して出す'], ['お椀の形', '幅520px。上から、汁の面（だ円の中に3段）、丸い胴（7段）、高台（2段）。胴の幅は「520 ×（0.3 + 0.7 × √(1 − 深さの割合の3乗)）」。黒い漆 #270605 の面と、ふちの線 #d98a4e を1本だけ使う'], ['段への分け方', '18組の字数を数え、どの段にも余りなく入る組み合わせを先に決めておく。1段の中で、字の間は字の大きさの16%より広げない'], ['書体と色', '全部を明朝にする。役は #f0bd9b、名前は太めの生成り #fbe9cf、汁の中だけ黄 #ffcf80。背景は漆の赤 #96200f〜#6d100c、汁は茶 #7a3312'], ['流れる', '0.7〜8.6秒。名前は約24px、1行47px。軸の左に役、右に名前。速さは一定。名前は画面の上へ出さず、上のはしから約29pxの間かくで積もり、8.6秒には18組が全部そろって見える。最後の名前は、お椀の高台の高さで止める'], ['集まる', '8.7秒から、いちばん下の段が先。1段ごとに0.1秒ずらす。横は0.5秒、縦は0.95秒で合わせ、名前どうしを重ねない'], ['仕上げ', '9.9〜10.9秒で、胴の名前が入り終わるころに、お椀の面が見えてくる。10.9秒から湯気の縦書き3本、11.8秒から「いただきます」。湯気だけは、ゆれ続ける'], ['スマホ', '同じ18組を、胴9段に組みかえる。字の大きさはお椀の幅から決め、12pxより小さくしない']],
  reduce:'お椀・湯気・「いただきます」がそろった、13.2秒の1枚で止めます。',
  prompt:`食べ物の作り手を紹介するページのために、「みそ汁1杯のエンドロール」を作ってください。映画の終わりの名簿のように名前が流れ、最後に、その名前が1杯のお椀の中に組み上がります。Canvas と HTML の文字で作ります。
・主役：かかわった人の名前18組（役と名前の組。例：「夜どおし運んだ人　高速便の二人」「石を拾った人　北村こう」）。全部、架空の名前。最後は「木を植えた人　名は残らず」。
・いちばん大事：画面の幅が変わっても、名前を1つも省かない。18組を全部出し、「出演　18組　54人」の数は、名簿から計算する。
・書体：全部を明朝。役は細め、名前は太め。
・色：背景は漆の赤（中心 #96200f、端 #6d100c の弱い差）。名前 #fbe9cf、役 #f0bd9b、汁の中の名前だけ #ffcf80。お椀は黒い漆 #270605、汁は茶 #7a3312、ふちの線は #d98a4e。
・はじめ：画面の中央に60pxの題「みそ汁、一杯。」。
・0.7〜8.6秒：名簿が下から上へ、一定の速さで流れる。字は約24px、1行47px。1行に1組、軸の左に役を右そろえ、右に名前を左そろえ。字の間は広げない。名前は画面の上へ流し出さず、上のはしから順に約29pxの間かくで積もらせ、終わりに18組が全部見えているようにする。最後の名前は、高台ができる高さで止める（集まる時に、名前が下へ動くだけになり、重ならない）。
・8.7秒〜：名前が21pxに縮みながら、下の段から順に自分の場所へ入る。1段0.1秒ずつずらす。横の位置を先に合わせ、名前どうしが重ならないようにする。お椀の面は、胴の名前が入り終わるころ（9.9秒）から1秒で見えてくる。
・お椀の形：幅520px。上に、汁の面をだ円で描き、中に3段。その下は、底で丸くすぼまる胴に7段。いちばん下に、胴より細い高台を2段。1段ごとに、長さの合計が幅に合う組を入れ、字の間は字の大きさの16%より広げない。余った幅は左右の余白にする。
・10.9秒〜：お椀の上に、縦書きの短い文3本を湯気として立てる。下ほど寄せ、上ほど広げて、上の字ほど大きく、ゆっくり左右にゆらす。
・11.8秒〜：右端に、縦書き58pxの「いただきます」を上から1秒で見せる。左上に、小さく題名と、出演の数。
・スマホ：同じ18組を、胴9段に組みかえる。字は12px以上。「いただきます」と題名は、横書きで下に置く。
・読み上げ：名簿の全部を、本物の文でも置く。動きを減らす設定では、完成した1枚で止める。
・入れない物：お椀の写真、つやの光、湯気のぼかし、点滅。`,
  code:`// 段ごとに、入れる名前を先に決めておく。幅が変わっても、名前は減らない
const 段 = { 広い画面:[[0], [1, 2], [3, 4], [5, 13], /* … */ [17]], スマホ:[[0], [1, 2], [3, 4], [5, 8], /* … */ [17]] };
const 人数 = 名簿.reduce((a, e) => a + e.人数, 0);        // 画面の数字も、読み上げも、ここから
// 字の間は、少しだけ広げる。残りは左右の余白にする
const gap = Math.min(0.16, (段の幅 - 字数) / (字数 - 1)) * 字の大きさ;
// 胴の幅（u は 0＝ふち、1＝底）
const 幅 = ふち * (0.3 + 0.7 * Math.sqrt(1 - Math.pow(u, 3)));
// 流れて来た名前は、上のはしから順に積もる。画面の外へは出さない
const 流れる時のy = Math.max(下から上へ流れるy, 24 + 行 * 29);
// 下の段から順に集まる。横を先に、縦をあとに合わせる
const t0 = 8.7 + (段の数 - 1 - 段) * 0.1;
x = lerp(流れる時のx, 椀の中のx, easeInOutCubic(clamp((t - t0) / 0.5)));
y = lerp(流れる時のy, 椀の中のy, easeInOutCubic(clamp((t - t0) / 0.95)));`,
};

/* ---------- 歩いて書く「町」 ---------- 1000の長さ＝1km。「町」の7画を、町じゅうの道の一部にまぎれさせておき、筆順どおりに歩く */
IT.machi = { name:'筆順どおりに歩くと、地図に「町」の字が残る', en:'Writing a Kanji on Foot', h:580, wide:true, tags:['漢字', '地図', '筆順', '引きのカメラ'],
  desc:'赤い点が、町の道を歩いていきます。近くで見ると、ただの散歩です。地図が引いていくと、歩いた跡が、筆順どおりに書いた大きな「町」の1字だったと分かります。どの道も本物の道の続きなので、赤い線がなければ字は見つかりません。街歩きや地域の催しの案内、道順そのものを題名にしたい画面に。',
  init:(el) => type(el, 'machi', 11.8, `
    <p class="mx-u-type-sr">地図の上に、赤い線で「町」の字が書かれています。</p>
    <div class="pan"><h3>町を、<br>書く。</h3><p class="d">第12回 まちあるき<br>5月9日（日）9時　駅前に集合</p>
      <ol>${['とうふ屋の角から', '柿の木坂へ', '床屋のうらを抜け', '銭湯の前を東へ', '川ぞいの土手', '朝顔商店街', '公園で、はねる'].map((t, i) => `<li><b>${i + 1}</b>${t}</li>`).join('')}</ol>
      <p class="km">歩いた長さ（点線はバス）<br><b>0.0</b> km</p></div>`, (S) => {
    const { g, w, h, nar } = S, INK = '#22302b', RED = '#e0342a', LAND = '#d7dcc8', HOUSE = '#bfc7ae', ROAD = '#fcfbf5', li = S.$$('li'), km = S.$('.km b');
    const MX0 = nar ? 0 : w * .31, MW = w - MX0, MH = nar ? h - 250 : h, r = rng(77);
    const wp = (x, y) => [x + 24 * noise(x / 330, y / 330, 3) + 5 * noise(x / 90, y / 90, 9), y + 24 * noise(x / 330, y / 330, 14) + 5 * noise(x / 90, y / 90, 21)];     // 道をわずかに曲げる
    const line = (P0, st = 24) => { const o = []; for (let i = 0; i < P0.length - 1; i++){ const [a, b] = [P0[i], P0[i + 1]], n = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / st)); for (let k = i ? 1 : 0; k <= n; k++) o.push(wp(lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n))); } return o; };
    /* 「町」の7画（筆順どおり）。横折れとはねは、折れ線にする */
    const ST = [[[112, 252], [122, 752]], [[112, 252], [420, 240], [416, 744]], [[266, 246], [268, 746]], [[118, 498], [418, 488]], [[122, 750], [416, 742]], [[505, 214], [965, 204]], [[742, 210], [744, 800], [727, 838], [648, 806]]].map(s => line(s, 12));
    const XS = [-820, -690, -560, -410, -250, -70, 117, 267, 418, 580, 743, 890, 1040, 1210, 1390, 1560, 1700], YS = [-760, -620, -480, -330, -180, -40, 90, 252, 360, 493, 615, 747, 880, 1010, 1160, 1320, 1470, 1620];
    const yAt = (j, x) => j === 7 ? lerp(252, 200, inv(100, 1000, x)) : YS[j];                 // 上の横の道は、右上がり
    /* 道と家。字の画がのる道も、ほかの道と同じ太さ・色で町のはしまで続ける */
    const roads = [[], [], []], houses = new Path2D(), parks = new Path2D(); const poly = (P2, q) => { q.forEach((p, i) => i ? P2.lineTo(...p) : P2.moveTo(...p)); P2.closePath(); };
    XS.forEach((x, i) => { for (let j = 0; j < YS.length - 1; j++){ const maj = [6, 7, 8, 10].includes(i); if (!maj && r() < .2)continue; roads[maj ? 1 : r() < .3 ? 0 : 2].push(line([[x, yAt(j, x)], [x, yAt(j + 1, x)]])); } });
    YS.forEach((_, j) => { for (let i = 0; i < XS.length - 1; i++){ const maj = [7, 9, 11].includes(j); if (!maj && r() < .2) continue; roads[maj ? 1 : r() < .3 ? 0 : 2].push(line([[XS[i], yAt(j, XS[i])], [XS[i + 1], yAt(j, XS[i + 1])]])); } });
    const PARK = ['10,12', '9,12', '3,8', '12,4', '1,12', '13,14'], river = line([[-900, 1010], [-560, 930], [-250, 950], [60, 850], [420, 838], [600, 950], [900, 990], [1210, 900], [1500, 960], [1800, 880]], 30);
    for (let i = 0; i < XS.length - 1; i++) for (let j = 0; j < YS.length - 1; j++){ const x0 = XS[i], x1 = XS[i + 1], y0 = max(yAt(j, x0), yAt(j, x1)), y1 = min(yAt(j + 1, x0), yAt(j + 1, x1)), m = 17; if (PARK.includes(i + ',' + j)){ poly(parks, [[x0 + m, y0 + m], [x1 - m, y0 + m], [x1 - m, y1 - m], [x0 + m, y1 - m]].map(p => wp(...p))); continue; }
      const nx = max(2, round((x1 - x0) / 36)), ny = max(2, round((y1 - y0) / 40)); for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++){ if (r() < .13 || (nx > 2 && ny > 2 && a && b && a < nx - 1 && b < ny - 1 && r() < .7)) continue; const cw = (x1 - x0 - m * 2) / nx, ch = (y1 - y0 - m * 2) / ny, X = x0 + m + a * cw + 2 + r() * 5, Y = y0 + m + b * ch + 2 + r() * 5, W = cw - 7 - r() * cw * .3, H = ch - 7 - r() * ch * .3, c = wp(X + W / 2, Y + H / 2), dx = c[0] - X - W / 2, dy = c[1] - Y - H / 2; if (river.some(p => hypot(p[0] - c[0], p[1] - c[1]) < 46)) continue; const L = r() < .3 ? .55 : 1; poly(houses, L < 1 ? [[X, Y], [X + W, Y], [X + W, Y + H * L], [X + W * .55, Y + H * L], [X + W * .55, Y + H], [X, Y + H]].map(p => [p[0] + dx, p[1] + dy]) : [[X, Y], [X + W, Y], [X + W, Y + H], [X, Y + H]].map(p => [p[0] + dx, p[1] + dy])); } }
    const pth = (L) => { const q = new Path2D(); L.forEach(o => o.forEach((p, i) => i ? q.lineTo(...p) : q.moveTo(...p))); return q; }, RP = roads.map(pth), RV = pth([river]), RAIL = pth([line([[-900, 60], [-300, 20], [200, -120], [800, -130], [1200, -30], [1800, 40]], 30)]);
    /* 近くで見えている時だけ出す、店と道の名前 */
    const TAG = [[150, 300, 'とうふ さいとう'], [150, 420, 'ポストの角'], [150, 610, 'うどん 丸や'], [300, 205, '柿の木坂'], [448, 330, 'かなもの店'], [448, 560, '井戸'], [300, 380, 'とこや'], [155, 535, 'たばこ'], [300, 455, '銭湯 つるの湯'], [230, 795, '土手の道'], [600, 170, '朝顔商店街'], [800, 245, 'パン'], [775, 420, '古本 二階堂'], [775, 610, '第二小学校'], [610, 880, 'けやき公園'], [0, 420, '畑'], [-30, 640, '車庫']].map(([x, y, s]) => [...wp(x, y), s]);
    /* 歩く時間割：1画は長さに比例、画と画の間（バス）は短く */
    const LEN = ST.map(s => { let d = 0; const a = [0]; for (let i = 1; i < s.length; i++){ d += hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); a.push(d); } return a; }), SUM = LEN.reduce((a, b) => a + b[b.length - 1], 0), T0 = .5, HOP = .42, WALK = 7.2, TM = []; { let t = T0; ST.forEach((s, i) => { const d = LEN[i][s.length - 1] / SUM * WALK; TM.push([t, t + d]); t += d + HOP; }); } const TE = TM[6][1];
    const upto = (i, k) => { const s = ST[i], a = LEN[i], d = a[a.length - 1] * k, o = [s[0]]; for (let n = 1; n < s.length; n++){ if (a[n] <= d) o.push(s[n]); else { const q = (d - a[n - 1]) / (a[n] - a[n - 1]); o.push([lerp(s[n - 1][0], s[n][0], q), lerp(s[n - 1][1], s[n][1], q)]); break; } } return o; };
    const where = (T) => { for (let i = 0; i < 7; i++){ if (T < TM[i][1]) { if (T >= TM[i][0] || !i) return [i, clamp((T - TM[i][0]) / (TM[i][1] - TM[i][0])), 0]; return [i - 1, 1, clamp((T - TM[i - 1][1]) / HOP)]; } } return [6, 1, 0]; };
    const K1 = nar ? min(MW / 1010, MH / 850) : min(MW / 1060, MH / 760), K0 = nar ? 1.9 : 2.7, CC = wp(538, 526);
    S.draw = (T) => {
      const [i, k, hop] = where(T), pts = upto(i, k), tip = pts[pts.length - 1], pos = hop && i < 6 ? [lerp(tip[0], ST[i + 1][0][0], ease.inOutSine(hop)), lerp(tip[1], ST[i + 1][0][1], ease.inOutSine(hop))] : tip;
      // カメラ：はじめは歩く人を追い、だんだん引く。引くほど、「町」のまん中へ寄せる
      const z = pr(T, 1.6, TE - 1.6 + .5, ease.inOutSine), sc = K0 * pow(K1 / K0, z), f = pow(z, 2.2), c = [lerp(pos[0], CC[0], f), lerp(pos[1], CC[1], f)]; S.cam = S.cam && T > .05 && S.camT < T ? [damp(S.cam[0], c[0], 9, min(.1, T - S.camT)), damp(S.cam[1], c[1], 9, min(.1, T - S.camT))] : c; S.camT = T;
      { const mx = (MW / 2 - 34) / sc, my = (MH / 2 - 40) / sc; S.cam[0] = clamp(S.cam[0], pos[0] - mx, pos[0] + mx); S.cam[1] = clamp(S.cam[1], pos[1] - (MH / 2 - 84) / sc, pos[1] + my); }   // 歩く人（バスの間も）を、いつも画面の中に。下は、ものさしの箱に重ならない高さまで
      const [cx, cy] = z >= 1 ? [lerp(S.cam[0], CC[0], pr(T, TE, 1)), lerp(S.cam[1], CC[1], pr(T, TE, 1))] : S.cam;
      const ox = MX0 + MW / 2, oy = MH / 2, X = (p) => ox + (p[0] - cx) * sc, Y = (p) => oy + (p[1] - cy) * sc;
      g.save(); g.beginPath(); g.rect(MX0, 0, MW, MH); g.clip(); g.fillStyle = LAND; g.fillRect(MX0, 0, MW, MH); g.save(); g.translate(ox, oy); g.scale(sc, sc); g.translate(-cx, -cy); g.lineJoin = g.lineCap = 'round';
      g.fillStyle = '#a5c391'; g.fill(parks); g.fillStyle = HOUSE; g.fill(houses);
      g.strokeStyle = '#8dbacb'; g.lineWidth = 58; g.stroke(RV); g.strokeStyle = ROAD; g.lineWidth = 11; g.stroke(RP[2]); g.lineWidth = 16; g.stroke(RP[0]); g.lineWidth = 21; g.stroke(RP[1]);
      g.strokeStyle = '#5d6a62'; g.lineWidth = 7; g.stroke(RAIL); g.strokeStyle = ROAD; g.lineWidth = 4; g.setLineDash([16, 16]); g.lineCap = 'butt'; g.stroke(RAIL); g.setLineDash([]); g.lineCap = 'round'; g.restore();
      // 店と道の名前
      const la = sm(1.0, 1.45, sc); if (la > .01){ g.globalAlpha = la; g.font = `700 13px ${GO}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = LAND; g.fillStyle = INK; for (const [x, y, s] of TAG){ const a = X([x, y]), b = Y([x, y]); const e = clamp(min(a - MX0 - 4, w - 6 - a - g.measureText(s).width, b - 8, MH - 46 - b) / 18); if (e <= 0) continue; g.globalAlpha = la * e; g.strokeText(s, a, b); g.fillText(s, a, b); } g.globalAlpha = 1; }
      // 歩いた道。書き終わると太くなり、字として読める
      const ink = pr(T, TE + .1, .9, ease.inOutCubic), lw = lerp(nar ? 7 : 9, nar ? 15 : 28, ink), draw = (P2) => { g.beginPath(); P2.forEach((p, n) => n ? g.lineTo(X(p), Y(p)) : g.moveTo(X(p), Y(p))); g.stroke(); }; g.lineJoin = 'round'; g.lineCap = 'round';
      for (let n = 0; n < i + (hop > 0 && i < 6 ? 1 : 0); n++){ g.strokeStyle = RED; g.lineWidth = 1.6; g.setLineDash([2, 6]); g.globalAlpha = .75 * (1 - ink); const a = ST[n][ST[n].length - 1], b = n === i ? pos : ST[n + 1][0]; g.beginPath(); g.moveTo(X(a), Y(a)); g.lineTo(X(b), Y(b)); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
      for (const [c1, d] of [[ROAD, 5 * (1 - ink)], [RED, 0]]){ if (c1 === ROAD && ink >= 1) continue; g.strokeStyle = c1; g.lineWidth = lw + d; for (let n = 0; n < i; n++) draw(ST[n]); if (T > T0) draw(pts); }
      if (ink < 1){ g.globalAlpha = 1 - ink; g.fillStyle = ROAD; g.beginPath(); g.arc(X(pos), Y(pos), 13, 0, TAU); g.fill(); g.fillStyle = RED; g.beginPath(); g.arc(X(pos), Y(pos), 9, 0, TAU); g.fill(); g.globalAlpha = 1; }
      // 画の番号と、ものさし
      const nu = pr(T, TE + .9, .5); if (nu > 0){ g.globalAlpha = nu; g.font = `700 ${nar ? 12 : 14}px "JetBrains Mono", monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; [[0, .3], [1, .28], [2, .42], [3, .72], [4, .5], [5, .28], [6, .45]].forEach(([n, q]) => { const P2 = upto(n, q), p = P2[P2.length - 1]; g.fillStyle = ROAD; g.fillText(n + 1, X(p), Y(p) + 1); }); g.globalAlpha = 1; }
      const u = [2000, 1000, 500, 200, 100, 50, 20].find(v => v * sc < (nar ? 70 : 110)) || 20, bx = w - 18 - u * sc, by = MH - 18; g.fillStyle = LAND; g.globalAlpha = .9; g.fillRect(bx - 8, by - 24, u * sc + 26, 42); g.globalAlpha = 1; g.strokeStyle = g.fillStyle = INK; g.lineWidth = 2; g.lineCap = 'butt'; g.beginPath(); g.moveTo(bx, by - 5); g.lineTo(bx, by); g.lineTo(bx + u * sc, by); g.lineTo(bx + u * sc, by - 5); g.stroke(); g.font = `700 12px ${GO}`; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.fillText(u + 'm', bx + u * sc, by - 9); g.restore();
      let d = LEN[i][LEN[i].length - 1] * k; for (let n = 0; n < i; n++) d += LEN[n][LEN[n].length - 1]; km.textContent = (T < T0 ? 0 : d / 1000).toFixed(1); li.forEach((e, n) => e.classList.toggle('on', T >= TM[n][0]));
    };
    S.reset = () => { S.cam = null; };
  }),
  recipe:[['画面', '左の31%が案内（題42px、集合、7つの道順、歩いた長さ）。右の69%が地図。スマホは上が地図、下250pxが案内'], ['町', '道は縦17本・横18本を、ゆるく曲げて引く。「町」の画になる道は、画の先も町のはしまで続ける。家はすき間を残してびっしり、川と線路が1本ずつ、公園が6つ'], ['色', '土地 #d7dcc8、家 #bfc7ae、道 #fcfbf5、字と線路 #22302b。歩いた線だけ赤 #e0342a。川と公園は、くすんだ青と緑'], ['歩く', '0.5〜10.2秒で7画。1画の時間は、長さに比例させる。画から次の画への移動は0.42秒で、細い点線（バス）'], ['引き', 'はじめは道1本が大きく見える近さ。1.6〜10.7秒で、約4分の1まで引く。はじめは歩く人をまん中に置き、引くほど「町」のまん中へ寄せる。歩く人は、バスの間も画面の外へ出さない'], ['仕上げ', '10.3〜11.2秒で、赤い線を9pxから28pxへ太くして、筆順の数字1〜7を出す'], ['長さ', '線の長さを足した値を、そのまま出す（全部で3.6km）']],
  reduce:'7画を歩き終わり、「町」の字が読める、11.8秒の1枚で止めます。',
  prompt:`街歩きの会の案内画面を作ってください。地図の上を歩いた赤い線が、筆順どおりに進んで、最後に大きな「町」の1字になります。地図は Canvas で、自分で作った架空の町を描きます。
・主役：赤い線で書く「町」。はじめは近くだけを見せて、字を書いているとは分からないようにする。
・組み方：左の31%が案内のわく、右の69%が地図。わくには、42pxの題「町を、書く。」、集合の日時、番号つきの道順を7行、「歩いた長さ」。歩き始めた画の行から順に、濃く太い字に変える（歩き終わった行も、濃いまま残す）。
・町：道は縦横に17本ほどずつ。まっすぐにせず、ゆるく曲げる。家は小さな四角と L 字。川、線路、公園も入れる。
・いちばん大事：「町」の画が通る道を、画の先でも町のはしまで続ける。道の太さも色も、ほかの大通りと同じにする。赤い線がない時に、字の形が見えてはいけない。
・筆順：「田」は、左の縦 → 上の横から右の縦へ折れる → 中の縦 → 中の横 → 下の横。「丁」は、横 → 縦から左上へはねる。全部で7画。
・歩く：0.5〜10.2秒。先頭に赤い丸。1画の時間は長さに比例。画と画の間は0.42秒で、細い点線（バスに乗った所）。
・カメラ：1.6〜10.7秒で、約4分の1まで休まずゆっくり引く。はじめは歩く人を追い、引くにつれて字のまん中へ寄せる。歩く点は、いつも画面のはしから30px以上内側に置く。下のはしからは80px以上はなし、右下のものさしに重ねない。店の名前は、近い時だけ見せ、はしで切れそうな名前は消す。右下のものさし（20m〜）も、引きに合わせて変える。
・仕上げ：歩き終わったら0.9秒で線を28pxまで太くし、1〜7の筆順の数字を白で置く。
・長さ：線の長さから計算した km を出す。見た目だけの数字にしない。
・色：土地 #d7dcc8、家 #bfc7ae、道 #fcfbf5、文字 #22302b。赤 #e0342a は、歩いた線と、進んだ番号だけ。
・スマホ：上に地図、下に案内。はじめの近さは弱めにする。
・読み上げ：地図に「町」と書かれることを文で伝える。動きを減らす設定では、書き終わった地図で止める。
・入れない物：本物の地図の写し、赤いピン、地図の3D表示。`,
  code:`// 道も字も、同じ「ゆがみ」を通す。だから、赤い線は必ず道の上にのる
const wp = (x, y) => [x + 24 * noise(x / 330, y / 330, 3), y + 24 * noise(x / 330, y / 330, 14)];
const 画 = [
  [[112,252],[122,752]], [[112,252],[420,240],[416,744]], [[266,246],[268,746]],
  [[118,498],[418,488]], [[122,750],[416,742]],                       // 田
  [[505,214],[965,204]], [[742,210],[744,800],[727,838],[648,806]],   // 丁
];
// 引き：倍率は「かけ算」で変えると、速さが一定に見える
const 倍率 = 近い * Math.pow(遠い / 近い, z);
const 寄せ = Math.pow(z, 2.2);                    // 引くほど、字のまん中へ
const 中心 = lerp(歩く人, 字のまん中, 寄せ);`,
};
NOTE.machi = { source:[['KanjiVG：「町」の筆順のデータ', 'https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/0753a.svg']], checked:CK, verify:'「町」が7画で、「田」「丁」の順に書くことと、各画の種類は、出典の筆順データで確かめました。線の形は、この見本のために引き直した物です。町・店・距離は架空で、道の1000の長さを1kmとして計算しています。' };

/* ---------- 道路の「おかえり」 ---------- 運転席から見える字の形を先に決め、その1点1点を路面へ写す（写した先が、縦に長くのびた字になる） */
IT.road = { name:'路面の白い線は、運転席の高さまで下りると「おかえり」と読める', en:'Text Painted for the Driver', h:570, wide:true, tags:['かな', '立体', '見る場所で読める', 'カメラ'],
  desc:'夕方の道に、白い線がのびています。真上から見ると、道いっぱいに長くのびた、読みにくい形です。カメラが運転席の高さまで下りると、長い線がちぢんで見え、ヘッドライトの中で「おかえり」と読めます。字は変えず、見る場所だけを変えています。帰省や観光の案内、車や道の仕事、「その場所に来た人だけに届く」と言いたい画面に。',
  init:(el) => { const rm = MX.still(), END = 7.6; return MX.view3(el, (S) => {
    const { T, scene, cam, w, h } = S, nar = w < 600, H = 1.2; S.tone = T.NoToneMapping;
    const ui = document.createElement('div'); ui.className = 'mx-u-type-ui'; ui.innerHTML = `<div class="top"><b><i>この字は、</i><i>帰る人にだけ読める。</i></b><span><i>しおみ町　里帰りバス　</i><i>12月28日（火）から</i></span></div><p class="mx-u-type-sr">夕方の道路に、大きく「おかえり」と書いてあります。運転席の高さから見た時だけ、正しい形に見えます。</p><button type="button" class="go">真上から見る</button>`; S.box.append(ui); const btn = ui.querySelector('.go'), top = ui.querySelector('.top');
    const basic = (c, x) => new T.MeshBasicMaterial({ color:c, ...x }), tex = (W, Hh, f) => { const c = document.createElement('canvas'); c.width = W; c.height = Hh; f(c.getContext('2d'), W, Hh); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    const flat = (W, L, x, z, mat, y = 0) => { const m = new T.Mesh(new T.PlaneGeometry(W, L), mat); m.rotation.x = -PI / 2; m.position.set(x, y, z); scene.add(m); return m; };
    // 決めの1枚のカメラ：地平線の高さ hy と、画角から、下を向く角度を出す
    const fov = nar ? 63 : 34, hy = nar ? .33 : .31, ext = 2 * Math.tan(fov * PI / 360); cam.fov = fov; cam.updateProjectionMatrix();
    const P1 = new T.Vector3(0, H, 0), Q1 = new T.Quaternion().setFromEuler(new T.Euler(-Math.atan((.5 - hy) * ext), 0, 0)); cam.position.copy(P1); cam.quaternion.copy(Q1); cam.updateMatrixWorld(true);
    const ground = (sx, sy) => { const v = new T.Vector3(sx * 2 - 1, 1 - sy * 2, .5).unproject(cam).sub(P1); return P1.clone().addScaledVector(v, -H / v.y); };   // 画面の点 → 路面の点
    /* 路面 */
    const RW = 7.6, road = tex(512, 1024, (g, W, L) => { const r = rng(4); g.fillStyle = '#383a40'; g.fillRect(0, 0, W, L); for (let i = 0; i < 26000; i++){ const v = r(); g.fillStyle = v < .5 ? `rgba(12,13,18,${.35 * r()})` : `rgba(190,190,195,${.2 * r()})`; const s = .8 + r() * 1.6; g.fillRect(r() * W, r() * L, s, s); } }); road.wrapS = road.wrapT = T.RepeatWrapping; road.repeat.set(3, 26);
    flat(RW, 66, 0, -27, basic('#ffffff', { map:road })); flat(120, 140, 0, -50, basic('#39483f'), -.04);
    for (const s of [-1, 1]){ flat(.13, 66, s * (RW / 2 - .28), -27, basic('#cfcabb'), .006); S.box3(.2, .16, 60, basic('#8f8c86'), 0).position.set(s * (RW / 2 + .1), .06, -24); flat(1.3, 60, s * (RW / 2 + .85), -24, basic('#6a6a69'), .12); }
    flat(.14, 40, 0, -32, basic('#f2b035'), .006);
    /* 字：画面の四角（左上から右下）を細かく分け、1点ずつ路面へ写す */
    const X0 = nar ? .07 : .1, wf = 1 - X0 * 2, rows = nar ? ['おか', 'えり'] : ['おかえり'], cell = wf * w / rows[0].length, Y1 = nar ? .885 : .9, Y0 = Y1 - cell * rows.length * .98 / h, NX = 60, NY = 40, pos = [], uv = [], idx = [];
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++){ const p = ground(X0 + wf * i / NX, lerp(Y0, Y1, j / NY)); pos.push(p.x, .012, p.z); uv.push(i / NX, 1 - j / NY); if (i < NX && j < NY){ const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
    const zf = ground(.5, Y0).z, zn = ground(.5, Y1).z, zc = (zf + zn) / 2, geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    const FS = 300, paint = (g) => { const W = g.canvas.width, L = g.canvas.height, r = rng(9); g.clearRect(0, 0, W, L); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#ece7d8'; g.font = `900 ${FS * .98}px "Noto Sans JP", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; rows.forEach((s, j) => [...s].forEach((c, i) => g.fillText(c, (i + .5) * FS, (j + .5) * FS + FS * .02)));
      g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 5200; i++){ g.fillStyle = `rgba(0,0,0,${.5 * r()})`; g.fillRect(r() * W, r() * L, 1 + r() * 3, .8 + r() * 1.4); } };   // ペンキのかすれ
    const cv = document.createElement('canvas'); cv.width = FS * rows[0].length; cv.height = FS * rows.length; const cg = cv.getContext('2d'); paint(cg); const lt = new T.CanvasTexture(cv); lt.colorSpace = T.SRGBColorSpace; lt.anisotropy = 8;
    const letters = new T.Mesh(geo, basic('#ffffff', { map:lt, transparent:true, depthWrite:false })); scene.add(letters);
    document.fonts.load('900 100px "Noto Sans JP"', 'おかえり').then(() => { if (S.box.isConnected){ paint(cg); lt.needsUpdate = true; for (const m of MX._live) if (m.box === S.box) m.adv(0); } });
    /* 空・山・家・電柱 */
    const sky = tex(1024, 512, (g, W, L) => { const k = g.createLinearGradient(0, 0, 0, L); k.addColorStop(0, '#2f4a57'); k.addColorStop(.62, '#2f4a57'); k.addColorStop(.77, '#4b6063'); k.addColorStop(.87, '#c48f62'); k.addColorStop(.95, '#f2ab62'); g.fillStyle = k; g.fillRect(0, 0, W, L); const r = rng(12); g.fillStyle = 'rgba(247,178,110,.28)'; for (let i = 0; i < 16; i++){ const y = L * (.83 + r() * .1), x = r() * W, a = 60 + r() * 190; g.beginPath(); g.ellipse(x, y, a, 1.5 + r() * 4, 0, 0, TAU); g.fill(); }
      g.fillStyle = '#4b5f5c'; g.beginPath(); g.moveTo(0, L); for (let x = 0; x <= W; x += 6) g.lineTo(x, L - 26 - 24 * noise(x / 150, 3) - 7 * noise(x / 40, 8) - 20 * exp(-(((x - 760) / 120) ** 2))); g.lineTo(W, L); g.fill(); });
    const sk = new T.Mesh(new T.PlaneGeometry(150, 46), basic('#ffffff', { map:sky })); sk.position.set(0, 22.6, -92); scene.add(sk);
    const LIT = [], win = (x, y, z, a, b, ry, on) => { const m = new T.Mesh(new T.PlaneGeometry(a, b), basic('#26363c')); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); LIT.push({ m:m.material, on }); };
    const roofG = (W, D, R) => { const s = new T.Shape(); s.moveTo(-W / 2 - .35, 0); s.lineTo(W / 2 + .35, 0); s.lineTo(0, R); s.closePath(); return new T.ExtrudeGeometry(s, { depth:D + .5, bevelEnabled:false }); };
    const house = (x, z, W, D, Hh, R, c, t) => { const f = basic(c), e = basic(new T.Color(c).multiplyScalar(1.35)), m = new T.Mesh(new T.BoxGeometry(W, Hh, D), [e, e, f, f, f, f]); m.position.set(x, Hh / 2, z); scene.add(m); const q = new T.Mesh(roofG(W, D, R), basic('#1f2a30')); q.position.set(x, Hh, z - D / 2 - .25); scene.add(q);
      const s = x < 0 ? 1 : -1, zf2 = z + D / 2 + .03; if (abs(x) > 1){ win(x + s * (W / 2 + .03), 1.55, z + D * .18, D * .24, 1.1, s * PI / 2, t); win(x + s * (W / 2 + .03), 1.55, z - D * .24, D * .16, .9, s * PI / 2, t + .5); } win(x - s * W * .16, 1.6, zf2, W * .26, 1.15, 0, t + .2); if (Hh > 4.4) win(x + s * W * .2, 4, zf2, W * .2, .95, 0, t + .8); };
    house(9.6, -16, 6.6, 7.5, 5.2, 2, '#35464b', 5.9); house(9.4, -28, 6.4, 8, 3.2, 1.7, '#3d4c4d', 6.6); house(9.3, -40, 6.2, 8, 5.2, 1.9, '#465251', 6.2);
    house(-10, -26, 7, 8, 3.1, 1.7, '#38484c', 6.4); house(-9.4, -38, 6.4, 8, 3.2, 1.8, '#42504f', 5.8); house(-1.4, -58, 9, 6, 5.2, 2.4, '#394648', 5.3);
    win(1.7, 1.1, -54.95, 1.2, 2.1, 0, 5.3);
    const pole = basic('#273238'), lamp = [], wire = (x, za, zb, y) => { const q = []; for (let i = 0; i <= 10; i++){ const k = i / 10; q.push(new T.Vector3(x, y - .55 * sin(PI * k), lerp(za, zb, k))); } scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(q), 14, .018, 4), pole)); };
    const PZ = [6, -11, -37, -50]; PZ.forEach((z, i) => { const p = new T.Mesh(new T.CylinderGeometry(.11, .15, 8.4, 10), pole); p.position.set(-5.1, 4.2, z); scene.add(p); const a = new T.Mesh(new T.BoxGeometry(1.7, .1, .1), pole); a.position.set(-5.1, 7.6, z); scene.add(a); const b = new T.Mesh(new T.BoxGeometry(1.5, .07, .07), pole); b.position.set(-4.45, 4.47, z); scene.add(b); const l = new T.Mesh(new T.BoxGeometry(.6, .1, .2), basic('#ffe2a0')); l.position.set(-3.9, 4.4, z); scene.add(l); if (PZ[i + 1] != null) for (const x of [-5.85, -5.1, -4.35]) wire(x, z, PZ[i + 1], 7.7); });
    const glow = (W, L, x, z, f) => flat(W, L, x, z, basic('#ffffff', { map:tex(256, 256, f), transparent:true, blending:T.AdditiveBlending, depthWrite:false, opacity:0 }), .02);
    const pool = (g) => { const k = g.createRadialGradient(128, 128, 0, 128, 128, 128); k.addColorStop(0, 'rgba(255,196,110,.42)'); k.addColorStop(.5, 'rgba(255,180,90,.14)'); k.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = k; g.fillRect(0, 0, 256, 256); };
    for (const z of [-11, -37, -50]){ const m = glow(9, 9, -2.6, z, pool); m.material.opacity = 1; }
    const beam = glow(9.4, 22, 0, -11.6, (g) => { const I = g.createImageData(256, 256), r = rng(3); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++){ const k = 1 - y / 255, wd = 26 + k * 74, v = (exp(-(((x - 96) / wd) ** 2)) + exp(-(((x - 160) / wd) ** 2))) * sm(0, .12, k) * (1 - sm(.3, 1, k)) * sm(0, 40, min(x, 255 - x)) * .15, o = (y * 256 + x) * 4, n = r() - .5; I.data[o] = 255 * v + n; I.data[o + 1] = 236 * v + n; I.data[o + 2] = 196 * v + n; I.data[o + 3] = 255; } g.putImageData(I, 0, 0); });
    /* カメラ：真上（A）→ 運転席（B）。k=0〜1。真上では、字の上をゆっくり横へなぞる */
    const QA = new T.Quaternion().setFromEuler(new T.Euler(-PI / 2, 0, 0)), HA = nar ? 6.4 : 5.2, HM = nar ? 6.4 : 8.6, pA = new T.Vector3(); let k = rm ? 1 : 0, man = null, Tm = 0, go = rm;
    btn.onclick = () => { man = (man ?? 1) > .5 ? 0 : 1; btn.textContent = man ? '真上から見る' : '運転席から見る'; if (rm || Tm < END) Tm = max(Tm, END); if (rm){ k = man; S.frame(0); for (const m of MX._live) if (m.box === S.box) m.adv(0); } };
    S.sim = (dt) => { if (!go){ const b = S.box.getBoundingClientRect(); if (min(b.bottom, innerHeight) - max(b.top, 0) < min(b.height, innerHeight) * .5) return; go = true; } Tm += dt; if (man != null) k = clamp(k + (man ? 1 : -1) * dt / 2.6); else k = clamp((Tm - 1.8) / 3.3); };
    S.frame = () => { const e = ease.inOutCubic(k), drift = pr(Tm, 0, 3, ease.inOutSine);      // 押して真上へもどった時は、字の全体が入る高さまで上がる
      if (man == null) pA.set(lerp(nar ? -2.25 : -2.2, .1, drift), HA, zc + lerp(.6, -.3, drift)); else pA.set(0, HM, zc);
      const say = man == null ? pr(Tm, 4.4, .5) : 1; top.style.opacity = man == null ? say : e; btn.style.opacity = say; btn.style.visibility = say > 0 ? 'visible' : 'hidden';
      cam.position.lerpVectors(pA, P1, e); cam.position.y = lerp(pA.y, H, ease.inOutCubic(clamp(k * 1.02))); cam.quaternion.slerpQuaternions(QA, Q1, ease.inOutSine(clamp(k * 1.08 - .04)));
      const lit = man == null ? Tm : END; beam.material.opacity = .95 * pr(lit, 4.5, .5) * e; LIT.forEach(q => q.m.color.set('#26363c').lerp(aim2, pr(lit, q.on - .7, .25))); };
    const aim2 = new T.Color('#ffcf7a');
    S.box.addEventListener('click', (e) => { const b = e.target.closest('.mx-play'); if (b && /止/.test(b.textContent) && man == null && Tm >= END){ Tm = 0; } });
  }, { cls:'mx-u-type mx-u-type-road', still:END, orbit:false, sun:false, fit:.01, fov:34 }); },
  recipe:[['画面（決めの1枚）', '地平線は上から31%。字は横幅の80%、下の約3分の1をうめる。題は左上に25px、日付は14px'], ['路面の字', '運転席（高さ1.2m）から見て正しい形になるように、画面の上の点を1つずつ路面へ写す。写した字は、長さ4.2m、幅は手前2.7m・奥6.1m。1字の幅の、およそ4倍の長さになる'], ['色', 'アスファルト #383a40、字 #ece7d8、暗い青緑の空 #2f4a57 と家。地平線だけ夕焼け #f2ab62、まん中の線と窓は黄 #f2b035・#ffcf7a'], ['はじめ', '0〜1.8秒は、高さ5.2m（スマホは6.4m）から真下を見て、道のはしから字の上へなぞる。歩道と道のはしの線も入れて、道だと分かるようにする'], ['下りる', '1.8〜5.1秒で、向きを真下から前へ起こしながら、運転席へ下りる'], ['明かり', '4.5秒にヘッドライト。4.6秒につき当たりの家、つづいて6.7秒までに、ほかの窓が1つずつつく。題とボタンは4.4秒から出す'], ['ペンキ', '字に細かい欠けを5200か所。ふちは、はっきり残す'], ['スマホ', '「おか／えり」の2行に分け、横幅の86%にする']],
  reduce:'運転席から「おかえり」と読め、窓に明かりがついた、7.6秒の1枚で止めます。ボタンを押すと、真上からの絵に切りかわります。',
  prompt:`里帰りの案内画面を、3D（three.js）で作ってください。夕方の道路に白いペンキで「おかえり」と書いてあり、運転席の高さから見た時だけ、正しい形に読めます。
・主役：路面の「おかえり」。決めの1枚では、画面の横幅の80%をうめる。書体は太さ900のゴシック。
・字の作り方（いちばん大事）：字をただ縦に引きのばさない。先に、運転席のカメラ（高さ1.2m、縦の画角34度）から見た画面の上に、字を入れる四角を決める。その四角を縦40・横60に分け、カメラから各点へのばした線が路面に当たる所を計算して、そこに字の絵をはる。路面では、手前がせまく奥が広い、長さ約4mの字になる。
・はじめ（0〜1.8秒）：高さ5.2m（スマホは6.4m）から真下を見て、道のはしから字の上へゆっくり動く。歩道と道のはしの線を入れて、「道に引いた白い線」だと分かるようにする。寄りすぎない。題もボタンも、まだ出さない。
・下りる（1.8〜5.1秒）：向きを真下から前へ起こしながら、運転席の位置へなめらかに下りる。最後の位置と向きは、字を計算したカメラと必ず同じにする。
・明かり：下りきるころにヘッドライトで路面を照らし、つき当たりの家の戸口、ほかの家の窓の順に、1つずつ明かりをつける。
・背景：道の幅は7.6m。両側に影絵のような家、左に電柱と電線、奥のつき当たりに1軒の家。影の計算は使わず、色の面だけで見せる。
・色：アスファルト #383a40、字 #ece7d8、空 #2f4a57、地平線の夕焼け #f2ab62、窓 #ffcf7a。空のほとんどは暗いままにして、夕焼けは地平線のすぐ上だけ。
・文字：左上に25pxの題と14pxの日付。右下に「真上から見る／運転席から見る」の切りかえボタン。押すと2.6秒で行き来する。
・スマホ：「おか／えり」の2行にして、横幅の86%まで大きくする。
・読み上げ：道路に何と書いてあるかを文で伝える。動きを減らす設定では、読める場所で止める。
・入れない物：車の絵、ハンドル、本物の交通標識、レンズの光。`,
  code:`// 画面の点(sx, sy) → 路面の点。カメラは「決めの1枚」の位置と向きにしておく
const ground = (sx, sy) => {
  const v = new THREE.Vector3(sx * 2 - 1, 1 - sy * 2, 0.5).unproject(camera).sub(eye);
  return eye.clone().addScaledVector(v, -eye.y / v.y);   // 高さ0になるまでのばす
};
for (let j = 0; j <= 40; j++) for (let i = 0; i <= 60; i++){
  const p = ground(左 + 幅 * i / 60, lerp(上, 下, j / 40));
  position.push(p.x, 0.012, p.z);
  uv.push(i / 60, 1 - j / 40);
}
// カメラ：位置は直線で、向きは回転どうしをまぜる
camera.position.lerpVectors(真上, 運転席, easeInOutCubic(k));
camera.quaternion.slerpQuaternions(真下を向く, 前を向く, easeInOutSine(k));`,
};
NOTE.road = { checked:CK, verify:'字ののび方は、カメラの高さと画角から計算した、この見本だけの値です。本物の道路の文字の寸法や、道路に書いてよい言葉の決まりを示すものではありません。' };

/* ---------- 山びこ ---------- 声の大きさ＝字の太さ。遠い山ほど、遅れて（往復の距離 ÷ 340m）、細く、小さく返る */
IT.echo = { name:'「おーい」の山びこ：遠い山ほど、遅れて細い字で返る', en:'Echo in Font Weights', h:570, wide:true, tags:['かな', '太さの変化', '山の重なり', '音の速さ'],
  desc:'手前の山で「おーい」と呼ぶと、声が山を1つずつふるわせながら奥へ進み、170mの山からは1秒後、680mの山からは4秒後に返ってきます。声の大きさは字の太さと大きさ、声の長さは「ー」の長さです。色の面だけの山でも、字の太さの順に見ると、谷の深さが分かります。宿や山歩きの案内、音の展示、声を使う催しの画面に。',
  init:(el) => type(el, 'echo', 7.2, `
    <div class="top"><b>声が、返ってくる宿。</b><span>こだま山荘　歩いて3時間、電波なし</span></div>
    <p class="mx-u-type-sr">手前の山から「おーい」と呼ぶと、170mの山から1秒後、340mから2秒後、510mから3秒後、680mから4秒後に、「おーい」が返ってきます。</p>
    <div aria-hidden="true">${[0, 1, 2, 3, 4].map(() => '<div class="v"><i>お</i><i class="m"></i><i>い</i></div>').join('')}${[170, 340, 510, 680].map((d, i) => `<span class="d">${d}m<i>　</i><b>${i + 1}秒後</b></span>`).join('')}</div>
    <button type="button" class="go">もう一度、呼ぶ</button>`, (S) => {
    const { g, w, h, nar, dpr } = S, V = S.$$('.v'), DL = S.$$('.d'), SOUND = 340, T0 = .5;
    const COL = ['#103c3a', '#2b6a57', '#68a07a', '#a4c78e', '#cfddab'], SKY = '#f3f1cf', TX = ['#f8f6da', '#f8f6da', '#0a2b29', '#0a2b29', '#0a2b29'];
    /* 奥行きの順。d：山までの距離(m)、x・y：字の左はしとまん中、f：字の大きさ、wt：いちばん太い時と、残る太さ、L：「ー」の長さ(字) */
    const A = nar ? [{ x:.05, y:.79, f:.28, L:1.05 }, { x:.42, y:.6, f:.165, L:.95 }, { x:.09, y:.455, f:.125, L:.85 }, { x:.55, y:.345, f:.09, L:.8 }, { x:.22, y:.258, f:.078, L:.75 }] : [{ x:.038, y:.828, f:.19, L:1.3 }, { x:.6, y:.605, f:.098, L:1 }, { x:.16, y:.502, f:.07, L:.9 }, { x:.67, y:.385, f:.047, L:.85 }, { x:.43, y:.285, f:.036, L:.8 }];
    const PK = [900, 800, 700, 640, 600], RS = [900, 680, 540, 480, 460], DIST = [0, 170, 340, 510, 680];
    /* 山の線：とがった山をいくつか重ね、こまかい岩のでこぼこを足す。[まん中, 高さ, すその広さ] */
    const RID = nar ? [[.7, [[.18, .045, .5], [.85, -.01, .3]]], [.545, [[.78, .055, .5], [.2, .0, .3]]], [.41, [[.28, .055, .45], [.9, .01, .3]]], [.31, [[.8, .05, .4], [.1, .0, .3]]], [.232, [[.4, .045, .35], [.95, .0, .25]]]]
      : [[.715, [[.1, .075, .45], [.5, .01, .25]]], [.575, [[.74, .14, .34], [.35, .0, .2]]], [.455, [[.25, .1, .3], [.62, .015, .2], [.95, .05, .2]]], [.35, [[.74, .1, .22], [.45, .02, .2], [.06, .04, .2]]], [.262, [[.47, .085, .2], [.2, .02, .2], [.9, .02, .2]]]];
    const NX = nar ? 70 : 150, ridge = RID.map(([b, P1], k) => Array.from({ length:NX + 1 }, (_, i) => { const x = i / NX; let y = b; for (const [c, a, s] of P1) y -= a * pow(max(0, 1 - abs(x - c) / s), 1.25); return (y + noise(x * (nar ? 5 : 11) + k * 7.3, k) * .012 + noise(x * (nar ? 15 : 34) + k * 3.1, k + 5) * .005) * h; }));
    let t0 = T0; S.$('.go').onclick = () => { t0 = S.T + .15; if (S.rm){ S.T = t0 + 7; S.redraw(); } }; S.reset = () => { t0 = T0; };
    const grain = sheet(w, h, max(1, dpr), (c) => { const r = rng(5); for (let i = 0; i < w * h / 30; i++){ c.fillStyle = r() < .5 ? `rgba(255,255,240,${.1 * r()})` : `rgba(0,30,30,${.09 * r()})`; c.fillRect(r() * w, r() * h, 1.6, 1); } });
    S.draw = (T) => {
      const t = T - t0, again = t0 > T0 + .01;
      g.fillStyle = SKY; g.fillRect(0, 0, w, h);
      for (let k = 4; k >= 0; k--){ // 声が届くと（片道の時間）、山の線がふるえる
        const hit = t - DIST[k] / SOUND, a = hit > 0 ? exp(-hit * 2.6) * h * (k ? .034 : .014) * (1 - k * .1) : 0, cx = (A[k].x + .12) * NX;
        g.fillStyle = COL[k]; g.beginPath(); g.moveTo(-2, h + 2); ridge[k].forEach((y, i) => { const far = abs(i - cx) / NX, dl = hit - far * .5; g.lineTo(i / NX * w, y + (dl > 0 ? a * sin(dl * 34) * exp(-far * 1.2) : 0)); }); g.lineTo(w + 2, h + 2); g.fill(); }
      g.drawImage(grain, 0, 0, w, h);
      A.forEach((q, k) => { const u = t - 2 * DIST[k] / SOUND, e = V[k], fs = q.f * w, idle = again || k === 0 ? RS[k] : 0;
        // 声の強さ：お（0.15秒で立ち上がる）→ ー（のびる）→ い → しずまる
        const amp = (d) => sm(d, d + .16, u) * (1 - sm(1.15, 2.2, u)), len = lerp(.35, q.L, pr(u, .12, .8, ease.outCubic)), on = (d) => idle ? 1 : sm(d, d + .1, u);
        const wtOf = (d) => lerp(RS[k], PK[k], amp(d));
        const P3 = [wtOf(0), wtOf(.14), wtOf(.72)], hush = k === 0 && u < 0;
        const ch = e.children, L = u < 0 && idle ? (again ? q.L : .35) : again ? max(len, lerp(q.L, .35, pr(u, 0, .12))) : len;
        e.style.fontSize = fs + 'px'; e.style.color = TX[k]; put(e, q.x * w, q.y * h - fs / 2, 1);
        [0, 2].forEach(i => { const wt = P3[i], v = amp(i ? .72 : 0); ch[i].style.fontVariationSettings = `"wght" ${wt.toFixed(0)}`; ch[i].style.transform = `translateY(${(-v * .05).toFixed(3)}em) scale(${(1 + .1 * v).toFixed(3)})`; ch[i].style.opacity = hush ? 0 : on(i ? .72 : 0); ch[i].style.width = '.98em'; });
        ch[1].style.width = L + 'em'; ch[1].style.setProperty('--t', (.045 + (P3[1] - 100) / 800 * .115).toFixed(4) + 'em'); ch[1].style.opacity = hush ? 0 : on(.14);
        if (k){ const d = DL[k - 1]; d.style.opacity = again ? 1 : sm(.3, .7, u); d.style.color = TX[k]; nar ? put2(d, q.x * w + fs * .04, q.y * h + fs * .56 + 2) : put2(d, q.x * w + fs * (2.02 + q.L) + 4, q.y * h + fs * .42 - 36); } });
    };
    const put2 = (e, x, y) => { e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; };
  }),
  recipe:[['画面', '山を5枚、手前ほど濃い緑で重ねる。上の5分の1は空。手前の「おーい」は字の大きさが画面の幅の19%、奥へ9.8%・7%・4.7%・3.6%と小さくし、右・左・右・まん中と、互いちがいに置く'], ['書体と太さ', 'ゴシックの太さを数字で動かす（Noto Sans JP）。声が出ている時は手前から 900・800・700・640・600、しずまると 900・680・540・480・460'], ['色', '空 #f3f1cf、山は奥から #cfddab・#a4c78e・#68a07a・#2b6a57・#103c3a。押す所だけ #ff7b3a'], ['声の形', '「お」が0.16秒で太くなり、「ー」が0.12〜0.92秒でのび、「い」が0.72秒から出る。1.15〜2.2秒で、ゆっくり細くなる'], ['返る時間', '往復の距離 ÷ 340m。170m＝1秒、340m＝2秒、510m＝3秒、680m＝4秒。片道の時間に、その山の線がふるえる（画面の高さの3.4%から、約1秒でおさまる）'], ['「ー」', '字を引きのばさず、四角い線で描く。太さは、となりの字の太さに合わせて0.045〜0.16字ぶんで変える']],
  reduce:'4つの山びこが全部返ってきた、7.2秒の1枚で止めます。',
  prompt:`山の宿のトップページを、文字と色の面だけで作ってください。手前の山で「おーい」と呼ぶと、遠い山ほど遅れて、細く小さい字の「おーい」が返ってきます。Canvas（山）と HTML（字）で作ります。
・主役：左下の、とても大きな「おーい」。1字は画面の幅の19%。その奥に、同じ言葉を4つ、9.8%・7%・4.7%・3.6%の大きさで、右・左・右・まん中と互いちがいに置く。大きさの差は約5倍。
・山：色の面だけで5枚。奥から #cfddab、#a4c78e、#68a07a、#2b6a57、#103c3a。空は #f3f1cf。1枚ごとに、頂上の場所をずらす。どの「おーい」も、自分の山の面の中に入れ、山のふちにかけない。
・書体：太さを数字で変えられるゴシック（バリアブルフォント。font-variation-settings の "wght"）。声の大きさ＝太さ、声の長さ＝「ー」の長さにする。
・声の形：「お」が0.16秒で太くなり、「ー」が0.8秒かけてのび、「い」が出て、約1秒でゆっくり細くなる。いちばん太い時は、手前から900・800・700・640・600。しずまった後は900・680・540・480・460（400より細くすると、遠い字が山の色に沈む）。奥の3つの字は、いちばん濃い緑 #0a2b29。
・返る時間（いちばん大事）：往復の距離 ÷ 340m の式で決める。170mの山は1秒後、340mは2秒後、510mは3秒後、680mは4秒後。字の右に「340m　2秒後」と小さく書く。
・声が山に着いた時（片道の時間）に、その山の線を波のように1秒ほどふるわせる。
・左上に、27pxの「声が、返ってくる宿。」と、14pxの説明。右下に、だいだい #ff7b3a の四角いボタン「もう一度、呼ぶ」。押すと、いつでもはじめから声が進む。
・スマホ：同じ重なりのまま縦に広げ、手前の字は幅の28%。ボタンは下に、横いっぱい。
・読み上げ：何mの山から何秒後に返るかを、1つの文で伝える。音は鳴らさない。動きを減らす設定では、全部返ってきた画面で止める。
・入れない物：人や鳥の絵、もや、ぼかし、山のグラデーション。`,
  code:`const 返る時刻 = 2 * 距離 / 340;               // 山まで行って、もどるまで
const u = t - 返る時刻;
const 声 = smooth(0, 0.16, u) * (1 - smooth(1.15, 2.2, u));   // 立ち上がって、しずまる
字.style.fontVariationSettings = '"wght" ' + Math.round(残る太さ + (最大の太さ - 残る太さ) * 声);
のばす線.style.width = lerp(0.35, 長さ, easeOutCubic(clamp((u - 0.12) / 0.8))) + 'em';
// 山の線は、片道の時間でふるえる
const hit = t - 距離 / 340;
const 揺れ = hit > 0 ? Math.exp(-hit * 2.6) * 画面の高さ * 0.034 : 0;`,
};
NOTE.echo = { source:[['ニューサウスウェールズ大学：音の速さの測り方（英語）', 'https://animations.physics.unsw.edu.au/jw/sound-speed.htm']], checked:CK, verify:'音の速さが毎秒340mほどで、壁から返る音は往復の道のりを進むことは、出典で確かめました。返る秒数は、その式で計算した値です。山の名前・距離は架空です。太さと大きさの減り方は、見やすさで決めた値で、音の大きさを測った物ではありません。' };

/* ---------- 点字 ---------- 白い紙の浮き出しは、点1つぶんの高さから、光と影を1画素ずつ計算した絵 */
IT.tenji = { name:'まっ白な紙の点字を、指が読んでいく', en:'Braille, Read by a Fingertip', h:570, wide:true, tags:['点字', '白', '浮き出し', '光と影'],
  desc:'何も書いていないように見える白い紙に、横から低い光が当たると、大きな点が浮かび上がります。指先の丸が左から右へなぞると、ふれた点だけが温かい色になり、下に、かなが1つずつ出ます。「が」は、にごりの点が「か」より先に来るので、あとから来た「か」の上に点が飛び乗ります。つまみを動かすと、自分の指の速さで読めます。美術館・図書館の案内、さわって分かる展示の画面に。',
  init:(el) => type(el, 'tenji', 9.4, `
    <div class="top"><b>さわる手紙展</b><span>点字図書室ほたる　6月6日（日）まで</span></div>
    <p class="mx-u-type-sr">大きな点字で「てがみ」と書いてあります。て、にごりの点、か、み、の4ますです。</p>
    <div aria-hidden="true">${['て', '゛', 'か', 'み', 'が'].map(c => `<span class="kana">${c}</span>`).join('')}${['1・2・3・4・5の点', '5の点（にごる）', '1・6の点', '1・2・3・5・6の点'].map(c => `<span class="num">${c}</span>`).join('')}</div>
    <div class="sl"><label for="mx-u-type-finger">指の位置</label><input id="mx-u-type-finger" type="range" min="0" max="100" step="1" value="0"></div>`, (S) => {
    const { g, w, h, nar, dpr } = S, D = max(1, dpr), CELLS = [[1, 2, 3, 4, 5], [5], [1, 6], [1, 2, 3, 5, 6]], RED = [214, 74, 44];
    const p = nar ? w / 10.2 : min(w / 10.4, h * .168), CW = 2.45 * p, LW = CW * 3 + p, X0 = (w - LW) / 2, Y0 = nar ? h * .33 : h * .235, R = p * .29, KF = nar ? p * 1.8 : p * .95, KY = Y0 + 2 * p + (nar ? 74 : p * 1.12);
    const kana = S.$$('.kana'), num = S.$$('.num'), sl = S.$('input'), cx = (i) => X0 + CW * i + p / 2, dots = CELLS.flatMap((c, i) => c.map(n => ({ i, x:X0 + CW * i + (n > 3 ? p : 0), y:Y0 + (n - 1) % 3 * p })));
    /* 点1つの光と影。光は左上から。高さ e（度）が低いほど、影が長く、明るい側と暗い側の差が大きい */
    const Z = nar ? 1.75 : 1, SR = ceil(R * 4.6 * Z * D), HT = .2, hgt = (x, y) => { const d = hypot(x, y); return d >= 1.1 ? 0 : d > .94 ? HT * .30 * pow((1.1 - d) / .16, 2) : HT * (.30 + .70 * pow(1 - pow(d / .94, 2.4), .62)); };
    const shot = (e) => { const c = document.createElement('canvas'); c.width = c.height = SR; const k = c.getContext('2d'), im = k.createImageData(SR, SR), el = e * PI / 180, L = [-cos(el) * .82, -cos(el) * .57, sin(el)], tn = Math.tan(el);
      for (let j = 0; j < SR; j++) for (let i = 0; i < SR; i++){ const x = (i / SR - .5) * 4.6, y = (j / SR - .5) * 4.6, z = hgt(x, y), q = .03, nx = (hgt(x - q, y) - hgt(x + q, y)) / (2 * q), ny = (hgt(x, y - q) - hgt(x, y + q)) / (2 * q), nl = hypot(nx, ny, 1); let lit = max(0, (nx * L[0] + ny * L[1] + L[2]) / nl) / L[2], sh = 1;
        for (let s = .05; s < 2.6; s += .06){ const d = hgt(x + L[0] / cos(el) * s, y + L[1] / cos(el) * s) - z - s * tn; if (d > 0) sh = min(sh, clamp(1 - d / (.03 + s * .04))); }
        const v = lerp(1, min(lit, 2.2) * (.12 + .88 * sh), .7), o = (j * SR + i) * 4; if (v < 1){ im.data[o] = 84; im.data[o + 1] = 74; im.data[o + 2] = 64; im.data[o + 3] = 255 * (1 - v) * .74; } else { im.data[o] = 255; im.data[o + 1] = 253; im.data[o + 2] = 246; im.data[o + 3] = 255 * min(1, (v - 1) * 1.5); } }
      k.putImageData(im, 0, 0); return c; };
    const EL = [86, 72, 60, 50, 42, 36, 31, 27], sp = EL.map(shot);
    const fiber = sheet(w, h, D, (c) => { const r = rng(12); for (let i = 0; i < w * h / 60; i++){ const x = r() * w, y = r() * h, a = r() * TAU, l = 2 + r() * 7; c.strokeStyle = r() < .5 ? `rgba(120,110,95,${.09 * r()})` : `rgba(255,255,255,${.5 * r()})`; c.lineWidth = .7; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + cos(a) * l * .5 + 1, y + sin(a) * l * .5, x + cos(a) * l, y + sin(a) * l); c.stroke(); } });
    kana.forEach(e => { e.style.fontSize = KF + 'px'; });
    let auto = true, fx = 0, reach = -1; sl.oninput = () => { auto = false; fx = sl.value / 100; reach = max(reach, fx); if (S.rm){ S.T = max(S.T, S.end); S.redraw(); } }; S.reset = () => { auto = true; fx = 0; reach = -1; };
    let zk = 0; const seenK = (x) => lerp(1, clamp((min(x, w - x) - KF * .5) / 16), zk);                      // はしで切れるかなは、消しておく
    const FX = (k) => lerp(X0 - p * .2, X0 + LW + p * .2, k);
    S.tick = (dt, T) => { if (auto){ fx = pr(T, 2.5, 5.2, (v) => lerp(v, ease.inOutSine(v), .5)); reach = max(reach, T < 2.5 ? -1 : fx); if (round(fx * 100) !== +sl.value) sl.value = round(fx * 100); } };
    S.draw = (T) => {
      const li = pr(T, .3, 1.9, ease.inOutSine) * (EL.length - 1.001), a = floor(li), f = li - a, low = li / (EL.length - 1);
      g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(w * .12, -h * .2, 10, w * .2, 0, w * 1.05); gr.addColorStop(0, `rgba(255,255,252,${.95 * low})`); gr.addColorStop(1, `rgba(150,138,120,${.07 * low})`); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.drawImage(fiber, 0, 0, w, h);
      const F = FX(fx), FY = Y0 + p, seen = FX(reach), on = auto ? pr(T, 2.3, .3) * (1 - pr(T, 7.7, .5)) : 1;
      // せまい画面：読んでいる間は寄って、指について紙が動く。読み終わると引く
      const z = nar && auto ? 1 + (Z - 1) * pr(T, .3, 1.4, ease.inOutCubic) * (1 - pr(T, 7.4, 1.1, ease.inOutCubic)) : 1, zx = zk = (z - 1) / (Z - 1 || 1), fc = lerp(w / 2, clamp(F, X0 + p * .6, X0 + LW - p * .6), zx);
      g.save(); g.translate(w / 2, FY); g.scale(z, z); g.translate(-fc, -FY);
      const vis = lerp(.1, 1, sm(0, .4, low)), S0 = R * 4.6; for (const d of dots){ const near = on * clamp(1.25 - abs(d.x - F) / (p * .8)), was = d.x < seen ? .22 : 0, hot = max(near, was);
        g.globalAlpha = vis; g.drawImage(sp[a], d.x - S0 / 2, d.y - S0 / 2, S0, S0); if (f > .01){ g.globalAlpha = f * vis; g.drawImage(sp[a + 1], d.x - S0 / 2, d.y - S0 / 2, S0, S0); }
        if (hot > .01){ g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; const q = g.createRadialGradient(d.x, d.y, R * .2, d.x, d.y, R * 1.1); q.addColorStop(0, `rgba(${RED},${hot * .9})`); q.addColorStop(.84, `rgba(${RED},${hot * .78})`); q.addColorStop(1, `rgba(${RED},0)`); g.fillStyle = q; g.beginPath(); g.arc(d.x, d.y, R * 1.2, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; } }
      g.globalAlpha = on; g.strokeStyle = `rgb(${RED})`; g.lineWidth = 2.5 / z; g.beginPath(); g.ellipse(F, FY, p * .82, p * 1.5, 0, 0, TAU); g.fillStyle = `rgba(${RED},.13)`; g.fill(); g.stroke(); g.restore(); g.globalAlpha = 1;
      // かな：指がますのまん中を過ぎると出る。にごりは、「か」が出た時に、上へ飛び乗る
      const show = CELLS.map((_, i) => sm(cx(i) - p * .15, cx(i) + p * .75, seen)), j = sm(.25, 1, show[2]), kx = (i) => lerp(cx(i), w / 2 + (cx(i) - fc) * z, zx), ky = lerp(KY, FY + p * z * 1 + 74, zx);
      [0, 1, 2, 3].forEach(i => { const v = show[i]; if (i === 1){ put(kana[1], lerp(kx(1), kx(2) + KF * .02, j), ky + (KF * .12) * (1 - j) - 4 * j * (1 - j) * KF * .8, j >= 1 ? 0 : v * seenK(lerp(kx(1), kx(2) + KF * .02, j))); } else put(kana[i], kx(i), ky + (1 - v) * 12, i === 2 && j >= 1 ? 0 : v * seenK(kx(i))); });
      put(kana[4], kx(2), ky, j >= 1 ? seenK(kx(2)) : 0); num.forEach((e, i) => { const y = ky + KF * .72; const near = sm(.7, 1, zx) * sm(w * .32, w * .2, abs(kx(i) - w / 2)); if (!nar) put(e, clamp(kx(i), 56, w - 56), y, show[i]); else { const o = 1 - zx; put(e, clamp(kx(i) - (i === 1 ? w * .058 * o : 0), 58, w - 58), y + (i % 2) * 20 * o, show[i] * (zx > .5 ? near : sm(.3, 0, zx))); } });      // せまい画面：引いた後は、番号を互いちがいの2段にして、4つとも出す
    };
  }),
  recipe:[['画面', '点字4ますを、画面の幅いっぱいに1行。点と点の間は91px（画面の幅の約10分の1）、ますの間はその2.45倍。下に87pxのかなと、13pxの点の番号。題名は26px、案内は14px'], ['書体', '主役は点字。かなはゴシックの細い方（400）にして、点のかげより目立たせない'], ['色', '白い紙 #fbfaf6、こげ茶の影 #544a40、字 #33322f。色が付くのは、指の朱 #d64a2c だけ。読み終わった点には22%だけ残す'], ['光', '0.3〜2.2秒で、光の高さを86度から27度へ下げる。左上から当てる。点の高さは、点の間の約6%。点は、上が平らに近く、ふちで急に落ちる形。光の当たる側・裏側・落ちる影を1画素ずつ計算し、8段階の絵を先に作って重ね替える'], ['指', '2.5〜7.7秒で、左から右へほぼ同じ速さ。指先の丸い面（朱を13%の薄さでぬる）にふれた点だけが朱になる'], ['かな', '指がますのまん中を過ぎると出る。「゛」はいったん1字ぶんの場所に出て、「か」が出た時に、弧をえがいて上へ乗る'], ['操作', '「指の位置」のつまみは、矢印キーでも動く。動かすと自動の動きをやめる'], ['スマホ', '読んでいる間は1.75倍に寄り、指を中心に紙の方が動く。読み終わると引いて、全体を見せる。点の番号は、読んでいるますの物だけを出し、引いた後は互いちがいの2段で4つとも出す']],
  reduce:'光が当たり、「てがみ」まで読み終わった、9.4秒の1枚で止めます。つまみは使えます。',
  prompt:`点字の展覧会の案内画面を作ってください。白い紙に浮き出た大きな点字「てがみ」を、指が左から右へ読んでいきます。Canvas と HTML で作り、点の光と影は計算して描きます。
・主役：点字4ますを、画面の幅いっぱいに1行。順番は「て」＝1・2・3・4・5の点、「にごり」＝5の点、「か」＝1・6の点、「み」＝1・2・3・5・6の点（点の番号は、左の上から下へ1・2・3、右の上から下へ4・5・6）。にごりは「か」の前のますに置く。左右を逆にしたり、点を足したりしない。
・大きさ：点と点の間は画面の幅の約10分の1。となりのますまでは、その2.45倍。点の直径は、点の間の約6割で、上は平らに近く、ふちで急に落ちる形にする。ぼけた玉に見せない。
・組み方：左上に26pxの題「さわる手紙展」、右上に14pxの案内。点字の下に、87pxの細いゴシックでかな、その下に13pxで点の番号。ほかは白い余白のまま。
・色：紙 #fbfaf6、影 #544a40、字 #33322f。色は指の朱 #d64a2c だけ。
・はじめ（0〜0.3秒）：正面からの光で、点はほとんど見えない。白い紙だけに見える。
・光（0.3〜2.2秒）：左上からの光を、高さ86度から27度へ下げる。点の左上が明るく、右下が暗くなり、ふちのはっきりした短い影が落ちて、紙が裏から打ち出されたように見える。
・指（2.5〜7.7秒）：指先を表す、うすい朱（13%）の丸い面と細いふちが、一定に近い速さで左から右へ動く。中に入った点だけが朱になり、過ぎた点には、うすく色が残る。
・かな：指がますのまん中を過ぎたら、そのますのかなを出す。にごりは「゛」だけ先に出し、「か」が出たら、弧をえがいて上に乗せ、「が」にする。
・操作：下に「指の位置」のつまみ（input の range）を置く。動かすと自動の動きをやめ、つまみの位置に指を置く。
・スマホ：点が小さくなりすぎないよう、読んでいる間は1.75倍に寄って紙を動かし、読み終わったら引いて全体を見せる。点の番号は、終わりに4つとも出す（横に並ばないので、互いちがいの2段にする）。
・読み上げ：何という言葉が点字で書いてあるかを、文で伝える。動きを減らす設定では、読み終わった画面で止める。
・入れない物：手や指の絵、点字の下の実線、色のグラデーション。`,
  code:`// 点の高さ（d は中心からの割合）
const 高さ = d => d >= 1.1 ? 0
  : d > 0.94 ? 0.06 * ((1.1 - d) / 0.16) ** 2                      // すそ：紙へつながる細い坂
  : 0.06 + 0.14 * (1 - (d / 0.94) ** 2.4) ** 0.62;               // 上は平ら、ふちで急に落ちる
// 明るさ＝面の向きと光の向きの近さ。平らな紙を1として比べる
const 明るさ = Math.max(0, (nx * Lx + ny * Ly + Lz) / Math.hypot(nx, ny, 1)) / Lz;
// 影：光の方へ少しずつたどり、点の方が高ければ暗くする
for (let s = 0.05; s < 2.6; s += 0.06){
  const 差 = 高さ(光の方へsだけ進んだ所) - z - s * Math.tan(光の高さ);
  if (差 > 0) 影 = Math.min(影, clamp(1 - 差 / (0.03 + s * 0.04)));   // 遠いほど、ぼける
}`,
};
NOTE.tenji = { source:[['日本の点字の一覧（点の番号つき）', 'https://www.asahi-net.or.jp/~AX2S-KMTN/ref/braille_jsyll.html'], ['Wikipedia：日本の点字のしくみ（英語）', 'https://en.wikipedia.org/wiki/Japanese_Braille']], checked:CK, verify:'「て・か・み・にごり」の点の番号と、にごりの点を前のますに置くことは、2つの出典で確かめました。点の大きさ・高さ・間かくの割合は、画面で見やすいように決めた値で、本物の点字の寸法ではありません。本物を作る時は、点字の決まりと、点字を使う人の確認が必要です。' };

/* ---------- 活字と込め物 ---------- 字は上下さかさの活字。何も刷らない低い駒（込め物）を1本はさむと、紙に空きが生まれる */
IT.lead = { name:'字のない駒を1本はさんで刷ると、「この　も活字です」の空きが生まれる', en:'Setting Type with a Blank', h:570, wide:true, tags:['明朝', '立体', '活版印刷', '余白'],
  desc:'さかさの活字が1本ずつ並び、最後に、字のない低い駒が「この」のあとへ割りこみます。インクをぬって紙をかぶせ、めくると、正しい向きの1行が現れます。割りこんだ駒の所だけは、何も刷られず、空きになります。印刷・文具・本の仕事、ものづくりの教室、手順そのものを見せたい画面に。',
  init:(el) => { const rm = MX.still(), END = 8.9; return MX.view3(el, (S) => {
    const { T, scene, cam, w, h } = S, nar = w < 600, BLANK = 2, CH = [...'この', '', ...'も活字です'], N = 8, COL = nar ? 4 : 8, HB = 1.5; S.tone = T.NoToneMapping;
    const ui = document.createElement('div'); ui.className = 'mx-u-type-ui'; ui.innerHTML = `<div class="top"><span>さんかく堂　活版教室</span><span>6月12日（土）13時から</span></div><p class="mx-u-type-sr" aria-live="polite">紙に「この（空き）も活字です」と刷られています。</p><button type="button" class="go">空きをぬいて、刷る</button>`; S.box.append(ui); const btn = ui.querySelector('.go'), top = ui.querySelector('.top'), sr = ui.querySelector('.mx-u-type-sr');
    const FX = 256, glyph = (c, flip) => { const v = document.createElement('canvas'); v.width = v.height = FX; const g = v.getContext('2d'); if (flip){ g.translate(0, FX); g.scale(1, -1); } g.fillStyle = '#fff'; g.font = `700 ${FX * .93}px ${MIN}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c, FX / 2, FX * .53); return v; };
    const ctex = (v) => { const t = new T.CanvasTexture(v); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    /* 活字：四角い金属の棒の上に、字の形を7枚重ねて、浮き彫りに見せる */
    const lead = S.mat('#858b92', .4, .8), low = S.mat('#6c7278', .5, .75), side = '#474c52', PL = new T.PlaneGeometry(1, 1), piece = CH.map((c, i) => { const p = S.group(), hb = c ? HB : HB - .42; S.box3(.985, hb, .985, c ? lead : low, .02, p).position.y = hb / 2; S.box3(.99, .07, .03, S.mat('#4b5056', .6, .5), 0, p).position.set(0, .42, .49);
      if (c){ const map = ctex(glyph(c, true)); for (let k = 0; k < 7; k++){ const m = new T.Mesh(PL, new T.MeshBasicMaterial({ map, color:k < 6 ? side : '#eef0f1', alphaTest:.45 })); m.rotation.x = -PI / 2; m.position.y = hb + .012 + k * .014; p.add(m); if (k === 6) p.face = m.material; } } return p; });
    /* 台：木の枠 */
    const RZ = nar ? 2 : 1, wood = S.mat('#7a4a24', .75), wd2 = S.mat('#5f371a', .8); S.box3(COL + 1.1, .3, RZ + 1.1, wd2, .03).position.y = -.16; for (const s of [-1, 1]) S.box3(.42, .95, RZ + 1.1, wood, .04).position.set(s * (COL / 2 + .33), .4, 0); S.box3(COL + 1.08, .62, .4, wood, .04).position.set(0, .22, RZ / 2 + .34); S.box3(COL + 1.08, .95, .4, wood, .04).position.set(0, .4, -RZ / 2 - .34);
    const desk = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity:.26 })); desk.rotation.x = -PI / 2; desk.position.y = -.32; desk.receiveShadow = true; scene.add(desk); scene.background = new T.Color('#dfa424');
    /* 紙：奥の辺がちょうつがい。a=0で立ち、a=90度で活字の上にかぶさる。めくる時は、しなる */
    const PW = COL + (nar ? .8 : 1), PLN = nar ? 5.1 : 3.9, HZ = -RZ / 2 - .5, HY = HB + .13, SG = 24, mk = (mat) => { const g = new T.PlaneGeometry(PW, PLN, 1, SG), m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
    const TW = 1400, TH = round(TW * PLN / PW), U = TW / PW, pc = document.createElement('canvas'); pc.width = TW; pc.height = TH; const pg = pc.getContext('2d'), ptx = ctex(pc), PM = { roughness:.95, side:T.FrontSide }, front = mk(new T.MeshStandardMaterial({ map:ptx, color:'#c9c9c9', ...PM })), bc = document.createElement('canvas'), bg = (bc.width = TW / 2, bc.height = TH / 2, bc.getContext('2d')), btx = ctex(bc), back = mk(new T.MeshStandardMaterial({ map:btx, color:'#cfc6b2', roughness:.95, side:T.BackSide }));
    const at = (i, gap) => { if (!gap && i > BLANK) i--; return [i % COL - (COL - 1) / 2, nar ? (i < 4 ? .5 : -.5) : 0]; }, SH = nar ? 0 : .5;     // i 番目の駒の場所。空きなしの時は、まん中へ寄せる
    const spot = (i, gap) => { const p = at(i, gap); return [p[0] + (gap ? 0 : SH), p[1]]; };
    let printed = null; const paper = (gap) => { if (printed === gap) return; printed = gap; pg.fillStyle = '#f8f0dc'; pg.fillRect(0, 0, TW, TH); const r = rng(8); for (let i = 0; i < 9000; i++){ pg.fillStyle = r() < .5 ? `rgba(150,120,70,${.10 * r()})` : `rgba(255,255,255,${.35 * r()})`; pg.fillRect(r() * TW, r() * TH, 1 + r() * 5, 1); }
      if (gap !== 'none') CH.forEach((c, i) => { if (!c) return; const [x, z] = spot(i, gap), v = glyph(c), q = v.getContext('2d'); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#080706'; q.fillRect(0, 0, FX, FX); q.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 500; k++){ q.fillStyle = `rgba(0,0,0,${.35 * r()})`; q.fillRect(r() * FX, r() * FX, 1.5, 1.5); } pg.drawImage(v, (x + PW / 2 - .5) * U, TH - (z - HZ + .5) * U, U, U); }); ptx.needsUpdate = true; bg.globalAlpha = 1; bg.fillStyle = '#fff'; bg.fillRect(0, 0, bc.width, bc.height); if (gap !== 'none'){ bg.globalAlpha = .3; bg.globalCompositeOperation = 'multiply'; bg.drawImage(pc, 0, 0, bc.width, bc.height); bg.globalCompositeOperation = 'source-over'; } btx.needsUpdate = true; };
    const bend = (a, curl) => { for (const m of [front, back]){ const p = m.geometry.attributes.position, ds = PLN / SG, P0 = [[HY, HZ]]; let y = HY, z = HZ; for (let j = 1; j <= SG; j++){ const q = clamp(a + curl * (j / SG - .5), -1.1, PI / 2); y += cos(q) * ds; z += sin(q) * ds; P0.push([y, z]); } for (let j = 0; j <= SG; j++) for (let i = 0; i < 2; i++){ const [yy, zz] = P0[SG - j]; p.setXYZ(j * 2 + i, (i - .5) * PW, yy, zz); } p.needsUpdate = true; m.geometry.computeVertexNormals(); } };
    /* ローラー */
    const rol = S.group(), rb = new T.Mesh(new T.CylinderGeometry(.42, .42, RZ + .5, 36), S.mat('#1a1816', .28)); rb.rotation.x = PI / 2; rb.castShadow = true; rol.add(rb); for (const s of [-1, 1]){ const m = new T.Mesh(new T.CylinderGeometry(.09, .09, .7, 12), S.mat('#b9bdc1', .3, .9)); m.rotation.x = PI / 2; m.position.z = s * (RZ / 2 + .4); rol.add(m); }
    /* カメラ */
    cam.position.set(0, nar ? 13.2 : 10.6, nar ? 11.2 : 9.4); cam.lookAt(0, nar ? 1.7 : 1.24, nar ? -1.05 : -.8); cam.updateMatrixWorld(true);
    const A0 = -.72, BARE = new T.Color('#eef0f1'), INKC = new T.Color('#141210'); let Tm = 0, go = rm, gap = true, from = 0;                                          // from：ボタンで始めた時は、並べ終わった所（2.4秒）から
    const run = () => { gap = !gap; btn.textContent = gap ? '空きをぬいて、刷る' : '空きを入れて、刷る'; from = 1; if (rm){ Tm = END; S.frame(); for (const m of MX._live) if (m.box === S.box) m.adv(0); } else Tm = 2.4; }; btn.onclick = run;
    S.sim = (dt) => { if (!go){ const b = S.box.getBoundingClientRect(); if (min(b.bottom, innerHeight) - max(b.top, 0) < min(b.height, innerHeight) * .5) return; go = true; } Tm += dt; };
    S.frame = () => { const t = Tm, X0 = -COL / 2 - 1.6, X1 = COL / 2 + 1.6, rk = pr(t, 4.3, 1.3, ease.inOutSine), rx = lerp(X0, X1, rk), down = pr(t, 5.7, .6, ease.inOutCubic), up = pr(t, 6.6, 1.15, ease.inOutCubic), press = sm(6.25, 6.38, t) * (1 - sm(6.5, 6.62, t));
      const mv = pr(t, 2.65, .5, ease.inOutCubic), mix = gap ? mv : from ? 1 - mv : 0;                    // 空きを作る（または、つめる）
      piece.forEach((p, i) => { const a = spot(i, false), b = spot(i, true); let y = 0, x = lerp(a[0], b[0], mix), z = lerp(a[1], b[1], mix); if (a[1] !== b[1]) y = 1.5 * sin(PI * mix);
        if (i === BLANK){ [x, z] = b; const k = gap ? 1 - pr(t, 3.15, .42, ease.inCubic) : pr(t, 2.45, .35, ease.inCubic); y = k * 5; p.visible = y < 4.9; }
        else if (!from){ const n = i > BLANK ? i - 1 : i, t1 = .25 + n * .27, k = clamp((t - t1) / .3); y += 4.6 * (1 - k * k); p.visible = k > 0; } else p.visible = true;
        // 落ちた時に、ほんの少しはねる
        const hit = i === BLANK ? 3.57 : from ? -1 : .55 + (i > BLANK ? i - 1 : i) * .27, u = t - hit; if (hit > 0 && u > 0 && u < .16) y += .07 * sin(PI * u / .16);
        p.position.set(x, y, z); if (p.face) p.face.color.copy(BARE).lerp(INKC, t > 4.3 ? sm(x - .5, x + .5, rx) : 0); });
      rol.visible = rk > 0 && rk < 1; rol.position.set(rx, HB + .09 + .42, 0); rol.rotation.z = -(rx - X0) / .42;
      paper(t > 6.36 ? gap : 'none'); const a = lerp(lerp(A0, PI / 2, down), A0, up); bend(a, down < 1 ? -.7 * sin(PI * down) : .95 * sin(PI * up)); front.position.y = back.position.y = .05 * sm(.6, 1, down) * (1 - press) * (1 - up);
      const say = 1 - pr(t, 5.5, .2) + pr(t, 7.75, .4), late = pr(t, 7.75, .4); top.style.opacity = say; btn.style.opacity = from ? 1 : late; btn.style.visibility = from || late > 0 ? 'visible' : 'hidden'; const s = gap ? '紙に「この（空き）も活字です」と刷られています。' : '紙に「このも活字です」と、空きなしで刷られています。'; if (t > 7.7 && sr.textContent !== s) sr.textContent = s; };
    { const a = -.72, q = new T.Vector3(-PW / 2, HY + cos(a) * (PLN - 1.1), HZ + sin(a) * (PLN - 1.1)).project(cam), x = (q.x + 1) / 2 * w + (nar ? 20 : 26); top.style.left = top.style.right = max(14, x) + 'px'; const e = new T.Vector3(0, HY + cos(a) * PLN, HZ + sin(a) * PLN).project(cam), y = (1 - e.y) / 2 * h + 12; if (nar && y > top.offsetTop) top.style.top = y + 'px'; }      // 案内の文を、紙のはしにそろえる
    S.box.addEventListener('click', (e) => { const b = e.target.closest('.mx-play'); if (b && /止/.test(b.textContent) && Tm >= END && !from) Tm = 0; });
  }, { cls:'mx-u-type mx-u-type-lead', still:END, orbit:false, fit:nar0() ? .477 : .01, fov:nar0() ? 34 : 25, env:.55, sun:1.7, sunAt:[-5, 9, 5], shadow:8 }); },
  recipe:[['画面', '手前に活字の1行（8本）、奥に同じ幅の紙。下半分が道具、上半分が刷り上がり。紙の字は、活字の真上に出す'], ['言葉', '「この　も活字です」。空きがないと「このも活字です」になり、意味が通らない文にする'], ['書体と色', '明朝の太字。台の色はからし色 #dfa424、活字は鉛の灰、枠は茶の木、紙は生成り、字は黒'], ['活字の向き', '手前から見て上下さかさ。左から右への順番は変えない。紙を奥へめくると、正しい向きになる'], ['並べる', '0.25秒から0.27秒おきに、高さ4.6から7本を落とす。着いた時に0.07だけはねる'], ['空き', '2.65〜3.15秒で右の5本をずらし、3.6秒に低い駒を落とす。高さは活字より0.42低い'], ['刷る', 'ローラー 4.3〜5.6秒（通った字から黒くなる）→ 紙をかぶせる 5.7〜6.3秒 → 押して、紙の裏に字がうすく透ける → 6.6〜7.75秒でめくる。紙だけの画面は、0.5秒より長くしない。めくる間は、紙がしなる'], ['スマホ', '4本ずつ2行。「この　も／活字です」']],
  reduce:'「この　も活字です」と刷り上がった、8.9秒の1枚で止めます。ボタンを押すと、空きのない刷り上がりに切りかわります。',
  prompt:`活版印刷の教室の案内画面を、3D（three.js）で作ってください。金属の活字を1本ずつ並べ、インクをぬって紙に刷ると「この　も活字です」と読めます。空きの所にも、字のない駒が1本入っています。
・主役：活字の1行と、刷り上がった明朝の1行。手前に木の枠に入った活字8本、奥に同じ幅の紙を立てる。紙の字は、活字の真上に同じ大きさで出す。
・向き（いちばん大事）：活字の字は、手前から見て上下をさかさにする。左から右への順番は変えない。紙は奥の辺を軸にして手前へかぶせ、奥へめくりもどす。そうすると、紙の字は正しい向きになる。左右だけを裏返すのはまちがい。
・並べる（0.2〜2.2秒）：「この も活字です」の7本を、左から0.27秒おきに落とす。はじめは空きがない。
・空きを入れる（2.6〜3.6秒）：「も」から右をいっせいに1本ぶんずらし、そこへ字のない駒を落とす。この駒は、ほかの活字より低くして、インクも紙もふれないようにする。
・刷る：黒いローラーを左から右へ1.3秒で転がし、通った字だけを黒くする → 紙を0.6秒でかぶせる → 少し押しこみ、紙の裏に字をうすく透けさせる（紙だけの画面を0.5秒より長くしない）→ 1.15秒でめくる。めくる途中は、紙を曲げてしならせる。
・色：台は平らなからし色 #dfa424、活字は鉛の灰色、枠は茶色の木、紙は生成り、字は黒。金属は光らせすぎない。
・カメラ：ななめ上から見下ろして動かさない。活字の上の面と、紙の両方が見える角度にする。
・文字：紙の上のはしに14pxで教室の名前と日時。右下に「空きをぬいて、刷る」のボタン。押すと駒をぬいて刷り直し、「このも活字です」という、意味の通らない文を見せる。
・スマホ：4本ずつ2行に組み、「この　も／活字です」にする。
・読み上げ：紙に何と刷られたかを文で伝える。動きを減らす設定では、刷り上がりで止める。
・入れない物：職人の手、古い紙のしみ、飛びちるインク、セピア色。`,
  code:`// 活字の字の絵は、上下だけをさかさにして描く
g.translate(0, 256); g.scale(1, -1); g.fillText('活', 128, 136);
// 浮き彫り：同じ字の板を、少しずつ高くして7枚重ねる
for (let k = 0; k < 7; k++) 板(k).position.y = 駒の高さ + 0.012 + k * 0.014;
// 紙：奥の辺から順に角度をたして、しなった形を作る（a＝0で立ち、90度でかぶさる）
let y = 軸の高さ, z = 軸の奥行き;
for (let j = 1; j <= 24; j++){
  const q = a + しなり * (j / 24 - 0.5);
  y += Math.cos(q) * 紙の長さ / 24;
  z += Math.sin(q) * 紙の長さ / 24;
  点[j] = [y, z];
}`,
};
function nar0(){ return innerWidth < 680; }
NOTE.lead = { source:[['Wikipedia：空きを作る駒（クワタ）の説明（英語）', 'https://en.wikipedia.org/wiki/Quad_(typography)'], ['Wikipedia：活字を並べる道具と、並べる向き（英語）', 'https://en.wikipedia.org/wiki/Composing_stick']], checked:CK, verify:'空きを作る駒が活字より低く、紙に何も残さないことと、活字を左から右へ、上下さかさに並べることは、出典で確かめました。駒の大きさ・高さの差・印刷の手順は、見やすいように簡単にしています。教室の名前と日時は架空です。' };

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

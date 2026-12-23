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

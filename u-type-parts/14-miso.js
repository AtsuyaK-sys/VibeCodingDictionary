/* ---------- みそ汁のエンドロール ---------- 名簿の1行の長さを、お椀の横幅に合わせて組む。[役, 名前, 人数] */
const SOUP = [['豆腐', '藤代とうふ店', 2], ['朝四時に水をかえた人', '藤代あき', 1], ['わかめ', '磯の谷の海女', 6], ['ねぎ', '土屋の畑', 2], ['ねぎを切る音', 'かあさん', 1], ['かつおぶし', '第三みさき丸', 9], ['いぶす火の番', '浜田しげ', 1], ['昆布を干した人', '北の浜のみんな', 12], ['みそ', 'あさひ蔵', 3], ['麹', '数えきれない菌', 0], ['夏を二度こした場所', '蔵の屋根うら', 0], ['味見', 'とうさん', 1]];
const BOWL = [['皿を洗う人', 'これから決める', 0], ['届けた人', 'いつもの配達員', 1], ['帳面をつけた人', '農協の夜の当番', 2], ['荷札を書いた人', 'まつばら便', 1], ['箱につめた人', '夕方の四人', 4], ['袋をぬった人', '内職の三人', 3], ['お玉', '祖母のお下がり', 1], ['なべ', '金物のおおた', 2], ['火', 'ガスの検針の人', 1], ['はかりを毎年見にくる人', '三田計量の木下', 1], ['市場で声を出した人', '丸福の若い衆', 7], ['夜どおし運んだ人', '高速便の二人', 2], ['橋を直した人', '県の土木の八人', 8], ['みがいた人', '宮下の弟子', 2], ['塗った人', '宮下きよ', 1], ['うるしをかいた人', '堀内たけ', 1], ['椀の木をひいた人', '堀内ろく', 1], ['刃物を研いだ人', '研ぎ屋のまつ', 1], ['まきを割った人', '須田ゆき', 1], ['塩をたいた人', '須田の塩屋', 4], ['豆をより分けた人', '坂の下の五人', 5], ['草を取った人', '北村の三兄弟', 3], ['石を拾った人', '北村こう', 1], ['大豆をまいた人', '北村みつ', 1], ['田の水を分けた人', '用水の番の二人', 2], ['井戸のふたを直した人', '石工の源さん', 1], ['水', '町の浄水場の当番', 3], ['雨', '六月と九月の空', 0], ['道をつけた人', '昔の村の人', 0], ['苗を育てた人', '小林の苗畑', 2], ['種をくれた鳥', 'かけす', 0], ['山を守った人', '森の組合', 6]];
const BOTTOM = [['木を植えた人', '名は残らず', 1]];
const STEAM = ['湯気　朝のつめたい空気', '音　ふたを取る前の静けさ', '香り　二階の子を起こす係'];
IT.miso = { name:'みそ汁のエンドロール：流れた名前が集まって、1杯のお椀になる', en:'End Credits of a Miso Soup', h:560, wide:true, tags:['明朝', '名簿', '文字で描く絵', '集まる'],
  desc:'映画の終わりのように、みそ汁1杯にかかわった人の名前が、静かに流れていきます。とうふ店、みそ蔵、運んだ人、畑、最後に木を植えた人。流れ終わると、名前が下の段から集まってお椀の形に組まれ、湯気が立ち、右に「いただきます」が現れます。食べ物や手仕事の作り手を紹介する画面、年表や謝辞、寄付のお礼のページに。',
  init:(el) => type(el, 'miso', 13.2, `
    <p class="mx-u-type-sr">みそ汁1杯のエンドロール。${[...STEAM, ...[...SOUP, ...BOWL, ...BOTTOM].map(e => e[0] + '、' + e[1])].join('。')}。</p>
    <p class="film"></p><p class="ita">いただきます</p>`, (S) => {
    const { g, w, h, nar, dpr } = S, IV = '#fbe9cf', RO = '#eeb793', AM = '#ffc56b', fs = nar ? 12 : 14, PY = nar ? 17 : 19.5, D = max(1, dpr);
    const RIM = nar ? min(262, w - 22) : 560, NS = 3, NB = nar ? 14 : 9, STH = nar ? 150 : 176, ZO = nar ? 1.17 : 1.75, LP = nar ? 27 : 43;
    /* お椀の横幅：ふち → 汁の3行 → 胴（下で急に丸く細る）→ 高台の1行 */
    const rows = [1, .985, .975].map(k => ({ w:RIM * k, l:0 })); for (let i = 0; i < NB; i++) rows.push({ w:RIM * (.43 + .535 * sqrt(1 - pow((i + .75) / NB, 2.9))), l:1 }); rows.push({ w:RIM * (nar ? .56 : .36), l:2 });
    /* 1行ごとに、残りの名前から「幅にいちばんぴったり合う組」を選ぶ。字の間を広げすぎないため */
    const rest = [SOUP, [...BOWL].reverse(), BOTTOM].map(a => [...a]), len = (e) => e[0].length + e[1].length + .5; let men = 0;
    for (const r of [...rows.slice(0, NS), ...rows.slice(NS).reverse()]){ const n = r.w / fs, L = rest[r.l]; let best = null, bs = 1e9; const go = (k, set, c) => { if (set.length && n - c >= -.15){ const sc = (n - c) * 1 + set.reduce((a, q, i) => a + (q - i) * .02, 0); if (sc < bs){ bs = sc; best = [...set]; } } if (set.length < 4) for (let i = k; i < min(L.length, k + 14); i++){ const q = len(L[i]) + (set.length ? 1.2 : 0); if (c + q <= n + .15) go(i + 1, [...set, i], c + q); } }; go(0, [], 0);
      r.e = (best || []).map(i => L[i]); if (r.l === 1) r.e.reverse(); rest[r.l] = L.filter(e => !r.e.includes(e)); r.e.forEach(e => men += e[2]); }
    /* 名前1つ＝役の絵と名の絵。お椀の中の場所と、流れる名簿の中の場所の、両方をおぼえる */
    const HT = STH + 12 + rows.length * PY, cx = nar ? w / 2 : w * .475, FY = nar ? 14 : (h - HT) / 2 + 2, ents = [];
    const word = (s, gap, wt, col) => { const W = s.length * (fs + gap) - gap; const c = sheet(W + 4, fs * 1.5, D * ZO, (c) => { c.font = `${wt} ${fs}px ${MIN}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; [...s].forEach((ch, i) => c.fillText(ch, 2 + i * (fs + gap) + fs / 2, fs * .75)); }); c.w = W; return c; };
    rows.forEach((r, ri) => { const n = r.e.reduce((a, e) => a + e[0].length + e[1].length, 0), sp = r.e.length * .5 + (r.e.length - 1) * 1.2, gap = (r.w - (n + sp) * fs) / (n - 1 + r.e.length * 2 - 1); let x = cx - r.w / 2; const y = FY + STH + 12 + (ri + .5) * PY;
      r.e.forEach((e, k) => { const a = word(e[0], gap, 500, r.l ? RO : AM), b = word(e[1], gap, 700, r.l ? IV : AM); ents.push({ a, b, ax:x + a.w / 2, bx:x + a.w + gap * 2 + fs * .5 + b.w / 2, y, ri, k }); x += a.w + b.w + gap * 4 + fs * 1.7; }); });
    const n = ents.length, LAST = ents[n - 1];
    /* 湯気：縦書きの3本。上の字ほど、大きくゆれる */
    const steam = (T, rise) => { g.font = `500 ${fs}px ${MIN}`; g.fillStyle = IV; g.textAlign = 'center'; g.textBaseline = 'middle'; const st = fs * (nar ? 1 : 1.04); STEAM.forEach((s, i) => { const t = [...s], y1 = FY + STH - 4 - [6, 0, 10][i], x = cx + (i - 1) * RIM * .2; t.forEach((ch, j) => { const q = t.length - 1 - j, k = q / 12, a = clamp(rise * 1.6 - k * .9); if (!a || ch === '　') return; g.globalAlpha = a; vch(g, ch, x + sin(k * 4.4 - T * 1.1 + i * 1.7) * RIM * .034 * (.2 + k), y1 - q * st - st / 2 + (1 - a) * 14, fs); }); }); g.globalAlpha = 1; };
    S.$('.film').innerHTML = `<b>短編『みそ汁、一杯。』</b>出演　<i>${men}</i>人と、数えきれない菌<br>上映　毎朝七時、台所のとなり`;
    const film = S.$('.film'), ita = S.$('.ita'), glow = g.createRadialGradient(cx, h * .4, 20, cx, h * .5, w * .75); glow.addColorStop(0, '#84190f'); glow.addColorStop(1, '#5c0d0b');
    const spr = (c, x, y, k) => { if (y < -40 || y > h + 40) return; const W = (c.w + 4) * k, H = fs * 1.5 * k; g.drawImage(c, x - W / 2, y - H / 2, W, H); };
    const T1 = 8.8, END = h * .62, RUN = (n - 1) * LP + h * .62 + LP * 1.2 - END;                 // 最後の名前が、画面の下寄りで止まる
    S.draw = (T) => {
      g.fillStyle = glow; g.fillRect(0, 0, w, h);
      // 名簿は一定の速さで流れ、止まりぎわだけゆるめる。1行に1人、まん中の軸で役と名を分ける
      const u = clamp((T - .7) / (T1 - .7)), V = RUN / (1 - .06), s = u < .88 ? u * V : (.88 + .12 * (1 - pow(1 - (u - .88) / .12, 2)) * .5) * V, ax = nar ? w * .53 : w * .5;
      const ty = h * .44 - s; if (ty > -80){ g.font = `600 ${nar ? 30 : 60}px ${MIN}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = IV; g.fillText('みそ汁、一杯。', w / 2 + (nar ? 8 : 16), ty); }
      ents.forEach((e, i) => { const y0 = h * .62 + LP * 1.2 + i * LP - s, q = pr(T, T1 + .15 + (rows.length - 1 - e.ri) * .085 + e.k * .04, 1.1, ease.inOutCubic), k = lerp(ZO, 1, q);
        const ys = max(y0, -h * .35 - e.k * 30), xa = ax - fs * .55 * ZO - e.a.w * ZO / 2, xb = ax + fs * .55 * ZO + e.b.w * ZO / 2; const m = w / 2 - 14, ka = min(k, m / e.a.w), kb = min(k, m / e.b.w); if (q <= 0){ spr(e.a, ax - fs * .55 * ZO - e.a.w * ka / 2, y0, ka); spr(e.b, ax + fs * .55 * ZO + e.b.w * kb / 2, y0, kb); return; } const y = lerp(ys, e.y, q); spr(e.a, lerp(xa, e.ax, q), y, min(k, lerp(ka, 1, q))); spr(e.b, lerp(xb, e.bx, q), y, min(k, lerp(kb, 1, q))); });
      const r = pr(T, 10.9, 1.5, ease.outQuad); if (r > 0) steam(T, r);
      const a = pr(T, 11.8, 1); ita.style.opacity = a; ita.style.clipPath = nar ? `inset(-20% ${100 - a * 100}% -20% 0)` : `inset(0 -20% ${100 - a * 100}% -20%)`; film.style.opacity = pr(T, 12.4, .7);
    };
  }),
  recipe:[['画面', 'お椀を中心より少し左、「いただきます」（58px・縦書き）を右端、題名と上映の案内（21pxと14px・縦書き）を左上に置く。お椀の字は14px（スマホは12px）で、行の高さ19.5px'], ['お椀の形', '1行の長さで作る。ふちの幅560px（スマホ262px）、汁が3行、胴が9行、高台が1行。胴の幅は「560 ×（0.43 + 0.535 × √(1 − 段の割合の2.9乗)）」で、下で急に丸くなる'], ['名前の選び方', '行ごとに、残りの名前から長さの合計が幅に合う組（4件まで）を選び、余りを字の間に均等に配る。字の間が目立って開かない'], ['書体と色', '全部を明朝にする。役はうすいだいだい #eeb793、名前は太めの生成り #fbe9cf、汁の行だけ黄 #ffc56b。背景は漆の赤 #84190f〜#5c0d0b'], ['流れる', '0.7〜8.8秒。名前は約25px、1行43px。中心の軸で、役を右そろえ、名前を左そろえ。速さは一定で、終わりだけゆるめる'], ['集まる', '8.95秒から、いちばん下の段が先。1段ごとに0.085秒ずらし、1.1秒で自分の場所へ入る'], ['仕上げ', '10.9秒から湯気の縦書き3行が下から立ち、11.8秒から「いただきます」を上から順に見せる。湯気だけは、ゆれ続ける']],
  reduce:'お椀・湯気・「いただきます」がそろった、13.2秒の1枚で止めます。',
  prompt:`食べ物の作り手を紹介するページのために、「みそ汁1杯のエンドロール」を作ってください。映画の終わりの名簿のように名前が流れ、最後に、その名前の行がお椀の形に組み上がります。Canvas と HTML の文字だけで作ります。
・主役：かかわった人の名前40件ほど（役と名前の組。例：「朝四時に水をかえた人　藤代あき」「石を拾った人　北村こう」）。全部、架空の名前にする。並びは、具とみそ → 運んだ人・器を作った人 → 畑・水・山 → 最後に「木を植えた人　名は残らず」。
・書体：全部を明朝。役は細め、名前は太め。
・色：背景は漆の赤（中心 #84190f、端 #5c0d0b の、ごく弱い差）。名前 #fbe9cf、役 #eeb793、みそ汁の具の行だけ #ffc56b。
・はじめ：画面の中央に60pxの題「みそ汁、一杯。」、その下に名簿の頭が見えている。
・0.7〜8.8秒：名簿が下から上へ、一定の速さで流れる。字は約25px、1行43px。中心の軸で、役は右そろえ、名前は左そろえ。最後の1行が画面の下寄りで、ゆっくり止まる。
・8.95秒〜：名前が14pxに縮みながら集まり、お椀になる。下の段（高台）から上の段（汁）へ、1段0.085秒ずつずらし、1件1.1秒（始めと終わりをゆっくり）。
・お椀の形は、線や塗りを使わず、行の長さだけで作る。ふちの幅560px、汁3行・胴9行・高台1行、行の高さ19.5px。胴は、下で急に丸くすぼめる。行ごとに、長さの合計が幅に合う名前の組を選び、余りは字の間に均等に配って、両端をぴったりそろえる。
・10.9秒〜：お椀の上に、縦書きの短い文3本を湯気として立てる。上の字ほど大きく、ゆっくり左右にゆらす。
・11.8秒〜：右端に、縦書き58pxの「いただきます」を上から1秒で見せる。左上に、小さく題名と、出演の人数。人数は、画面に出した名前から数える。
・スマホ：お椀の幅262px・字12pxにし、段を増やす（胴14行）。「いただきます」と題名は、横書きで下に置く。
・読み上げ：名簿の全部を、本物の文でも置く。動きを減らす設定では、完成した1枚で止める。
・入れない物：お椀の写真、輪郭線、湯気のぼかし、点滅。`,
  code:`// 1行ぶん：残りの名前から、幅にいちばん合う組を選ぶ（はみ出す組は捨てる）
const 余り = 行の幅 / 字の大きさ - 組の字数;
if (余り >= -0.15 && 余り < 最小の余り) 選んだ組 = 組;
// 余りを、字と字の間に均等に配る
const gap = (行の幅 - 字数 * 字の大きさ) / (字数 - 1);
// お椀の胴の幅（u は 0＝上、1＝底）
const 幅 = ふち * (0.43 + 0.535 * Math.sqrt(1 - Math.pow(u, 2.9)));
// 下の段から順に集まる
const q = easeInOutCubic(clamp((t - 8.95 - (段の数 - 1 - 段) * 0.085) / 1.1));`,
};

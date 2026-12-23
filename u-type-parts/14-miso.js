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

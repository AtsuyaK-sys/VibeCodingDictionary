/* ai-basics — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, seg } = KIT, { verdict, clamp, pct, sliders, rng, gauss } = ABH;
const DAY = '2026年12月29日', paper = (n, id) => ({ source:[[n, 'https://arxiv.org/abs/' + id]], checked:DAY });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more);
const CSS = `<style>
.nx-ai-basics .kt-btn, .nx-ai-basics .kt-seg button{ min-height:44px; font-size:13px; }
.nx-ai-basics .ab-ctl input[type=range]{ height:44px; }
.nx-ai-basics-svg{ display:block; width:100%; max-width:560px; height:auto; margin-inline:auto; border-radius:4px; background:var(--surface); }
.nx-ai-basics-bar{ display:grid; grid-template-columns:minmax(84px, auto) minmax(0, 1fr) 52px; gap:8px 12px; align-items:center; font-size:13px; line-height:1.5; }
.nx-ai-basics-bar > b{ font-weight:700; } .nx-ai-basics-bar > output{ font:700 14px var(--mono); text-align:right; }
.nx-ai-basics-bar > span{ height:18px; border-radius:2px; background:var(--surface); overflow:hidden; } .nx-ai-basics-bar i{ display:block; height:100%; background:var(--accent); } .nx-ai-basics-bar i.ng{ background:var(--bad); } .nx-ai-basics-bar i.sub{ background:var(--border-strong); }
.nx-ai-basics-tk{ display:flex; flex-wrap:wrap; gap:6px; }
.nx-ai-basics-tk span{ padding:8px 12px; border-radius:4px; background:var(--surface); color:var(--text); font-size:16px; line-height:1.4; } .nx-ai-basics-tk small{ display:block; font:700 12px/1.4 var(--mono); color:var(--muted); }
.nx-ai-basics-ex{ display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:6px; }
.nx-ai-basics-ex div{ padding:10px 4px; border:2px solid transparent; border-radius:4px; background:var(--surface); color:var(--muted); font-size:13px; line-height:1.4; text-align:center; } .nx-ai-basics-ex div.on{ border-color:var(--accent); color:var(--text); font-weight:700; }
@media (max-width:420px){ .nx-ai-basics-ex{ grid-template-columns:repeat(2, minmax(0, 1fr)); } }
</style>`;
const box = (h) => CSS + `<div class="kt nx-ai-basics">${h}</div>`;
const bars = (list) => list.map(([n, v, cls, t]) => `<b>${n}</b><span><i class="${cls || ''}" style="width:${clamp(v, 0, 1) * 100}%"></i></span><output>${t || pct(v)}</output>`).join('');
const put = (root, s, labels, on, first = 0) => { const g = seg(labels, on, first); $(root, s).replaceWith(g.el); };

/* ---------- かたより：昼と夜の写真で、猫かどうかを当てる小さなモデル ---------- */
const photos = (r, n, night) => Array.from({ length:n }, () => { const c = r() < .5 ? 1 : 0; return [(c ? .7 : .4) - (night ? .28 : 0) + gauss(r) * .08, night ? .2 : .8, c]; });
function train(d){ let a = 0, b = 0, c = 0; for (let k = 0; k < 1500; k++){ let x = 0, y = 0, z = 0; for (const [u, v, t] of d){ const e = 1 / (1 + Math.exp(-(a * (u - .5) * 5 + b * (v - .5) * 2 + c))) - t; x += e * (u - .5) * 5; y += e * (v - .5) * 2; z += e; } a -= 3 * x / d.length; b -= 3 * y / d.length; c -= 3 * z / d.length; } return ([u, v]) => a * (u - .5) * 5 + b * (v - .5) * 2 + c > 0 ? 1 : 0; }
const acc = (f, d) => d.filter((p) => f(p) === p[2]).length / d.length;

/* ---------- 外れ値：線の引き方2つ ---------- */
const PX = [1, 2, 3, 4, 5, 6, 7, 8], PY = [12, 15, 17, 21, 22, 26, 28, 31];
const lsq = (y) => { const mx = 4.5, my = y.reduce((a, b) => a + b, 0) / 8, s = PX.reduce((a, x, i) => a + (x - mx) * (y[i] - my), 0) / 42; return [s, my - s * mx]; };
const mid = (a) => { const s = [...a].sort((p, q) => p - q), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
const robust = (y) => { const s = []; for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) s.push((y[j] - y[i]) / (PX[j] - PX[i])); const m = mid(s); return [m, mid(PX.map((x, i) => y[i] - m * x))]; };

/* ---------- 札のまちがい：近い点の多数決 ---------- */
const NT = (() => { const r = rng(21), mk = (n) => Array.from({ length:n }, (_, i) => { const c = i % 2; return [clamp((c ? .66 : .34) + gauss(r) * .11, 0, 1), clamp((c ? .62 : .38) + gauss(r) * .13, 0, 1), c, r()]; }); return { tr:mk(120), te:mk(200) }; })();
const knn = (rate, k) => { const tr = NT.tr.map((p) => [p[0], p[1], p[3] < rate ? 1 - p[2] : p[2]]); return NT.te.filter((q) => { const near = tr.map((p) => [(p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2, p[2]]).sort((a, b) => a[0] - b[0]).slice(0, k); return (near.filter((x) => x[1]).length * 2 > k ? 1 : 0) === q[2]; }).length / NT.te.length; };

/* ---------- まちがいの値段：点数の並び ---------- */
const SCORE = (() => { const r = rng(9); return [...Array.from({ length:30 }, () => [clamp(.66 + gauss(r) * .15, .02, .98), 1]), ...Array.from({ length:270 }, () => [clamp(.34 + gauss(r) * .14, .02, .98), 0])]; })();
const costAt = (t, miss, fa) => { let m = 0, f = 0; for (const [s, y] of SCORE){ if (y && s < t) m++; if (!y && s >= t) f++; } return [m * miss + f * fa, m, f]; };

/* ---------- 次元：いちばん近い点と、いちばん遠い点 ---------- */
const farNear = (d) => { const r = rng(5 + d), q = Array.from({ length:d }, r), ds = Array.from({ length:80 }, () => Math.sqrt(q.reduce((a, x) => a + (x - r()) ** 2, 0))); return [Math.min(...ds), Math.max(...ds)]; };

const WORDS = [['strawberry', ['str', 'aw', 'berry'], 'r は何個？', '3個（人は1文字ずつ見て数える）'], ['バイブコーディング', ['バイ', 'ブ', 'コー', 'ディング'], '何文字？', '9文字（人は見て数えられる）'], ['3.11 と 3.9', ['3', '.', '11', ' と ', '3', '.', '9'], '大きい数は？', '3.9（「11」と「9」を別々に見ると、まちがえやすい）']];
const EXPERTS = ['計算', '日本語', '英語', 'コード', '歴史', '料理', '法律', '会話'], ASK = [['「12×13は？」', [0, 1]], ['「Pythonで並べかえて」', [3, 2]], ['「江戸時代の食事は？」', [4, 5]], ['「こんにちは」', [7, 1]]];

/* ================= 学習のしくみ ================= */
NX.add('learn', { before:'学習の用語', title:'データのせいで外れる', note:'モデルではなく、渡すデータが原因で外れる3つの場面です。どれも、この画面の中で小さなモデルを本当に動かしています。', layout:'cards', items:[
  { name:'学習データのかたよりを作ってみる', en:'Biased training data', wide:true, tags:['体験', '最重要'],
    desc:'猫かどうかを当てる小さなモデルに、夜の写真を何枚混ぜるかを変えます。<b>夜が0枚だと、夜だけ大きく外れる</b>のに、昼が多い試験では全体の数字が高く見えます。少し混ぜるだけで直る所も見てください。数字は1つでなく、場面ごとに分けて見ます。',
    prompt:'この分類の結果を、場面ごとに分けて見たいです。昼・夜・雨・逆光の4つで、枚数と正解率を表にして。全体の正解率より10点以上低い場面に印を付け、その場面の学習データが何枚あるかも並べて。足す写真の枚数の案を出して。',
    demo:box('<div class="sl"></div><div class="nx-ai-basics-bar br"></div><div class="kt-verdict res" aria-live="polite"></div>'),
    init:(root) => { const te = [photos(rng(71), 200, 0), photos(rng(72), 200, 1)], draw = (s) => { const n = s.n, f = train([...photos(rng(3), 200 - n, 0), ...photos(rng(4), n, 1)]), a = acc(f, te[0]), b = acc(f, te[1]), all = a * .9 + b * .1; $(root, '.br').innerHTML = bars([['昼の写真', a], ['夜の写真', b, b < .8 ? 'ng' : ''], ['全体', all, 'sub']]);
        verdict($(root, '.res'), b < .8 ? 'bad' : 'ok', (b < .8 ? `全体は${pct(all)}でも、<b>夜は${pct(b)}</b>。全体の数字だけでは気づけない。` : `夜の写真を${n}枚入れたら、夜も${pct(b)}になった。`) + '（全体＝昼が9割、夜が1割の試験）'); }; const st = sliders($(root, '.sl'), [['n', '学習に入れる夜の写真（200枚のうち）', 0, 100, 2, 0, (v) => v + '枚']], draw); draw(st); } },
  { name:'外れ値1つで、予測の線が動く', en:'Outliers', wide:true, tags:['体験'],
    desc:'右はしの点を動かします。よく使う引き方（二乗誤差）は、<b>遠い点ほど強く引っぱられる</b>ので、1つの打ちまちがいで線が傾きます。点どうしの傾きのまんなかを使う引き方は、あまり動きません。外れ値は、消す前に「まちがいか、大事な事か」を調べます。',
    prompt:'売上のデータから、ほかと大きくちがう値をさがして。勝手に消さず、日付・値・ふだんとの差を表にして、「打ちまちがい」「特別な日」「分からない」の候補を付けて。外れ値を入れた時と外した時で、来月の予測がいくら変わるかも並べて。',
    demo:box('<svg class="nx-ai-basics-svg gr" viewBox="0 0 320 170" role="img" aria-label="8つの点と、2本の予測の線"></svg><div class="sl"></div><div class="kt-row"><span><b style="color:var(--bad)">━</b> 二乗誤差の線</span><span><b style="color:var(--ok)">┅</b> 外れ値に強い線</span></div><div class="kt-verdict res" aria-live="polite"></div>'),
    init:(root) => { const X = (x) => 20 + x * 30, Y = (y) => 160 - y * 1.9, draw = (s) => { const y = [...PY.slice(0, 7), s.v], [a, b] = lsq(y), [c, d] = robust(y), ln = (m, k, col, dash) => `<line x1="${X(.4)}" y1="${Y(m * .4 + k)}" x2="${X(9.6)}" y2="${Y(m * 9.6 + k)}" stroke="var(${col})" stroke-width="3" ${dash ? 'stroke-dasharray="8 5"' : ''}/>`;
        $(root, '.gr').innerHTML = ln(a, b, '--bad') + ln(c, d, '--ok', 1) + y.map((v, i) => `<circle cx="${X(PX[i])}" cy="${Y(v)}" r="${i === 7 ? 7 : 5}" fill="var(${i === 7 ? '--accent' : '--text'})"/>`).join(''); const p = a * 9 + b, q = c * 9 + d; verdict($(root, '.res'), Math.abs(p - q) > 6 ? 'bad' : 'ok', `次（9番目）の予測：二乗誤差 <b>${p.toFixed(1)}</b>　外れ値に強い線 <b>${q.toFixed(1)}</b><br>${Math.abs(p - q) > 6 ? '1つの点だけで、予測が大きくずれた。' : '点が並びにそっている間は、2本はほぼ同じ。'}`); }; const st = sliders($(root, '.sl'), [['v', '右はしの点の値', 0, 80, 1, 75]], draw); draw(st); } },
  { name:'札のまちがいに、どこまで耐えるか', en:'Label noise', wide:true, tags:['体験'],
    desc:'学習データの「正解の札」を、わざと何割かまちがえます。いちばん近い1つだけをまねるモデルは、<b>まちがいまで覚えて</b>すぐ崩れます。近い15個の多数決は、まちがいが少しならほとんど落ちません。人が付けた札にも、まちがいは入ります。',
    prompt:'分類の学習データの札に、まちがいが無いか調べて。同じ文なのに札がちがう組、モデルが強い自信で反対の答えを出した行を、上から50件出して。直す前に、2人で別々に札を付け直して、合った割合も出す手順を書いて。',
    demo:box('<div class="sl"></div><div class="nx-ai-basics-bar br"></div><div class="kt-verdict res" aria-live="polite"></div>'),
    init:(root) => { const draw = (s) => { const a = knn(s.e / 100, 1), b = knn(s.e / 100, 15); $(root, '.br').innerHTML = bars([['近い1個をまねる', a, a < .8 ? 'ng' : ''], ['近い15個の多数決', b, b < .8 ? 'ng' : '']]); verdict($(root, '.res'), a - b < -.08 ? 'warn' : 'ok', a - b < -.08 ? `札の${s.e}%がまちがい。1個をまねる方は、まちがいもそのまま答えるので<b>${Math.round((b - a) * 100)}点の差</b>が付いた。` : '札がほぼ正しい間は、どちらも大きく変わらない。'); }; const st = sliders($(root, '.sl'), [['e', 'まちがった札の割合', 0, 45, 5, 20, (v) => v + '%']], draw); draw(st); } },
] });
NX.into('learn', '学習の用語', [
  T('札を付ける決まり', 'Annotation guideline', '正解の札（ラベル）を人が付ける時の、<b>迷った時の決め方</b>を書いた物。これが無いと、人によって札が変わり、AIも迷います。よい例・悪い例・決めにくい例を並べて書きます。', '問い合わせを「急ぎ・ふつう・返事なし」に分ける札の決まりを作って。各札の説明を1文、よい例を3つ、迷う例を3つ（理由つき）。2人で同じ30件に札を付けて、合った割合を出す表も作って。', ['大事']),
  T('早めに止める', 'Early stopping', '学習をくり返すと、途中から<b>練習の点だけが上がり、本番の点は下がり始め</b>ます。学習に使わないデータの点を毎回見て、良くならなくなったら止める方法です。', '学習のくり返しごとに、学習用と検証用の誤差を折れ線で出して。検証用が5回続けて良くならなければ止め、いちばん良かった時のモデルを保存して。どの回で止まったかも表示して。'),
  T('データを水増しする', 'Data augmentation', '写真を少し回す・明るさを変える・切り取るなどして、<b>1枚から何枚も練習の材料</b>を作る工夫。意味が変わる変え方はしません（数字の「6」を逆さにすると「9」になります）。', '商品写真の分類で、使ってよい水増しと、だめな水増しを表に分けて。左右の反転、15度までの回転、明るさ、切り取り、色の変更のそれぞれに理由を1文。検証用のデータには水増しを入れない事も、コードで守って。'),
  T('世の中の方が変わる（ドリフト）', 'Data drift', '学習した時と、使う時で、<b>データの様子が変わって</b>当たらなくなる事。新しい商品、季節、言葉のはやりで起きます。作った時の点数は、ずっとは続きません。', '毎週、入ってくるデータの様子（件数・平均・分類ごとの割合）を、学習した時と比べる表を作って。差が2割を超えたら知らせる。人が正解を付けた50件で、正解率も月に1回測り直して。', ['大事']),
  T('欠けた値の扱い', 'Missing values', '空のままの欄をどうするかで、結果が変わります。消す・平均で埋める・「空だった」という印を付ける、の3つが基本。<b>なぜ空なのか</b>に意味がある事もあります。', '列ごとに、空の割合を出して。空の理由の候補（入力もれ・当てはまらない・後から増えた欄）を書き、消す・埋める・印を付けるのどれがよいかを表にして。0 と空を取りちがえている列が無いかも見て。'),
  T('学習に入れた物は、後から消しにくい', 'Machine unlearning', '学習で得た物は、モデルの数字の中に混ざります。<b>1人分だけをきれいに取り出して消す</b>のは難しいので、個人情報や秘密は、学習に入れる前に外します。', '学習に使う前のデータを点検する手順を作って。名前・電話・住所・メール・会員番号をさがして、数を出し、消すか記号に変える。消した後のデータを50行、人が見て確かめる所まで入れて。', ['注意']),
] );

/* ================= 分ける・まとめる ================= */
NX.add('classify', { before:'分類とクラスタリングの用語', title:'「近い」とは何か', layout:'cards', items:[
  { name:'項目が増えると、近さの差が消える', en:'Curse of dimensionality', wide:true, tags:['体験'],
    desc:'80個の点をばらまいて、いちばん近い点と、いちばん遠い点までの長さを比べます。項目（次元）が2つなら差は大きいのに、<b>何百にもなると、どれも同じくらい遠く</b>なります。関係ない項目を足すほど、「似ている物」をさがしにくくなる理由です。',
    prompt:'お客さんのデータ40列で、似た人をまとめたいです。役に立たない列（ほぼ同じ値・空が多い・ほかの列と同じ意味）を先に外す案を出して。残した列は大きさをそろえて。10列の時と40列の時で、まとまり方を比べて見せて。',
    demo:box('<div class="sl"></div><div class="nx-ai-basics-bar br"></div><div class="kt-verdict res" aria-live="polite"></div>'),
    init:(root) => { const D = [1, 2, 3, 5, 10, 20, 50, 100, 200, 500], draw = (s) => { const d = D[s.d], [a, b] = farNear(d), k = a / b; $(root, '.br').innerHTML = bars([['いちばん近い点', k, k > .6 ? 'ng' : ''], ['いちばん遠い点', 1, 'sub']]); verdict($(root, '.res'), k > .6 ? 'bad' : 'ok', `項目が<b>${d}個</b>の時、近い点までの長さは、遠い点の${pct(k)}。${k > .6 ? '差がほとんど無く、「近い」に意味が無くなってきた。' : 'はっきり差があり、「近い」に意味がある。'}`); }; const st = sliders($(root, '.sl'), [['d', '項目の数', 0, 9, 1, 1, (v) => D[v] + '個']], draw); draw(st); } },
] });
NX.into('classify', '分類とクラスタリングの用語', [
  T('数の大きさをそろえる', 'Feature scaling', '年齢（0〜100）と年収（0〜1000万）をそのまま比べると、<b>数の大きい方だけで近さが決まり</b>ます。どの列も同じくらいの幅に直してから使います。', '近さで比べる前に、数の列を「平均0・ばらつき1」にそろえて。そろえる計算は学習用のデータだけで決め、検証用には同じ数字を使う。そろえる前と後で、似ている上位5件がどう変わるかを見せて。'),
  T('はじめての人に、何をすすめるか', 'Cold start', 'おすすめは、過去の行動から作ります。<b>来たばかりの人や、出たばかりの商品</b>には手がかりがありません。人気順を出す、はじめに3つ聞く、などでおぎないます。', 'おすすめ機能で、使い始めの人に出す物を決めて。1. はじめに好みを3つ選んでもらう　2. 選ばない人には今週の人気10件　3. 5回使ったら本人向けに変える。新しい商品が全く出ない事を防ぐため、10件のうち1件は新着にして。'),
] );

/* ================= 評価のしかた ================= */
NX.add('eval', { before:'指標の使い分け', title:'点数を、うのみにしない', layout:'cards', items:[
  { name:'まちがいの値段で、しきい値を決める', en:'Cost-based threshold', wide:true, tags:['体験', '最重要'],
    desc:'不良品をさがす例です（300個のうち30個が不良）。<b>見逃し1件の損と、空振り1件の手間</b>を入れると、合計の損がいちばん小さいしきい値が出ます。見逃しが高くつくほど線は下がり、空振りは増えます。正解率だけでは、この線は決められません。',
    prompt:'不良品を見つける機能の、しきい値を決めたいです。見逃し1件の損を8,000円、空振り1件の確認の手間を300円として、しきい値0.05〜0.95を0.05ずつ動かし、損の合計・見逃しの数・空振りの数を表にして。いちばん安い線と、その前後の差も説明して。',
    demo:box('<div class="sl"></div><svg class="nx-ai-basics-svg gr" viewBox="0 0 320 120" role="img" aria-label="しきい値ごとの損の合計"></svg><div class="kt-row"><span class="kt-lbl">横：しきい値（左が低い）　縦：損の合計</span></div><div class="kt-verdict res" aria-live="polite"></div>'),
    init:(root) => { const draw = (s) => { const ts = Array.from({ length:46 }, (_, i) => .05 + i * .02), cs = ts.map((t) => costAt(t, s.m * 100, s.f * 100)), max = Math.max(...cs.map((c) => c[0])), bi = cs.reduce((b, c, i) => c[0] < cs[b][0] ? i : b, 0), X = (i) => 12 + i * 6.6, Y = (v) => 110 - v / max * 98; $(root, '.gr').innerHTML = `<polyline points="${cs.map((c, i) => X(i) + ',' + Y(c[0])).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="3"/><line x1="${X(bi)}" x2="${X(bi)}" y1="6" y2="114" stroke="var(--ok)" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${X(bi)}" cy="${Y(cs[bi][0])}" r="6" fill="var(--ok)"/>`;
        const [c, m, f] = cs[bi], h = costAt(.5, s.m * 100, s.f * 100); verdict($(root, '.res'), 'ok', `いちばん損が小さい線は <b>${ts[bi].toFixed(2)}</b>。見逃し${m}件・空振り${f}件で、損は${c.toLocaleString()}円。<br>なんとなく0.50にすると、見逃し${h[1]}件・空振り${h[2]}件で、損は${h[0].toLocaleString()}円。`); }; const st = sliders($(root, '.sl'), [['m', '見逃し1件の損', 1, 200, 1, 80, (v) => (v * 100).toLocaleString() + '円'], ['f', '空振り1件の手間', 1, 50, 1, 3, (v) => (v * 100).toLocaleString() + '円']], draw); draw(st); } },
  { name:'試験の問題が、練習に混ざると', en:'Benchmark contamination', wide:true, tags:['体験'], ...paper('Rethinking Benchmark and Contamination（論文）', '2311.04850'),
    desc:'本当の力が60点のAIで、試験の問題を何割か先に見せたら、点数がどう見えるかを計算します。<b>力は同じなのに、表の点だけが上がり</b>ます。言いかえた問題が混ざっても点が上がる事が、研究で示されています。自分で作った、公開していない問題で確かめます。',
    prompt:'AIのモデルを選ぶための、自分だけの問題集を作りたいです。私の仕事の例を10個渡すので、同じ形の新しい問題を30問、正しい答えと採点の決まりつきで作って。インターネットに出ている有名な問題は使わないで。問題は外に公開しない前提で保存して。',
    demo:box('<div class="sl"></div><div class="nx-ai-basics-bar br"></div><div class="kt-verdict res" aria-live="polite"></div>'),
    init:(root) => { const draw = (s) => { const k = s.k / 100, v = k + (1 - k) * .6; $(root, '.br').innerHTML = bars([['表に出る点', v, '', Math.round(v * 100) + '点'], ['見ていない問題', .6, 'sub', '60点']]); verdict($(root, '.res'), k > .1 ? 'bad' : k ? 'warn' : 'ok', k ? `問題の${s.k}%を先に見ていたので、点が<b>${Math.round((v - .6) * 100)}点</b>高く出た。新しい問題での力は、60点のまま。` : '混ざっていなければ、表の点と本当の力は同じ。'); }; const st = sliders($(root, '.sl'), [['k', '先に見ていた問題の割合', 0, 100, 5, 40, (v) => v + '%']], draw); draw(st); } },
] });
NX.into('eval', '評価の用語', [
  T('評価の表の、読み方', 'Reading leaderboards', '有名な問題集の点は、<b>その問題集での力</b>です。たとえば MMLU は、57の科目の問題です。長い作業・日本語の文章・道具の使い方は、別に確かめないと分かりません。点の条件（考える深さ・試した回数）も見ます。', 'このモデルの比較表を読むのを手伝って。問題集ごとに「何を測っているか」を1文、「私の用事（日本語の問い合わせに答える）に近いか」を3段で書いて。表に書いていない条件も挙げて。点の高さだけで決めないで。', ['大事'], paper('Measuring Massive Multitask Language Understanding（論文）', '2009.03300')),
  T('その差は、たまたまかもしれない', 'Sampling error', '100問で70点と73点は、ほとんど差がありません。この問題数では、<b>同じ力でも前後9点くらいゆれ</b>ます。問題を増やすか、同じ問題で「片方だけ正解した数」を比べます。', 'AとBの2つのモデルを、同じ100問で比べた結果があります。両方正解・Aだけ正解・Bだけ正解・両方まちがいの4つに分けて数えて。差がたまたまと言える範囲かを、中学生にも分かる言葉で説明して。必要な問題数の目安も出して。'),
  T('自信の数字は、当たっているか', 'Calibration', '「自信90%」と言った答えを集めた時、<b>本当に9割が正しいか</b>を見る考え方。ずれていると、しきい値で人に回す仕組みがうまく働きません。', 'AIが出した自信の数字と、正解かどうかの記録があります。自信を10%ごとに区切り、件数と本当の正解率を表にして。自信の方が10点以上高い区切りに印を付け、人に回す線を何%にするとよいかを提案して。'),
  T('採点する人の、ぶれを測る', 'Inter-rater agreement', '「よい文章か」のような採点は、人でも分かれます。<b>2人が別々に採点して、合った割合</b>を先に測ります。人どうしが7割しか合わないなら、AIの採点が7割でも不思議はありません。', '文章の採点の決まりを作って、2人の採点が合うかを試したいです。5段階でなく「はい・いいえ」で答えられる4つの問いに分けて。同じ20件を2人で採点する表と、合った割合の計算、合わなかった所を話し合うためのメモ欄を作って。'),
] );

/* ================= ニューラルネット ================= */
NX.add('nn', { before:'ニューラルネットの用語', title:'大きなモデルを、軽く動かす工夫', layout:'cards', items:[
  { name:'数字を粗くして、小さくする', en:'Quantization', wide:true, tags:['体験'], ...paper('Quantization and Training of Neural Networks（論文）', '1712.05877'),
    desc:'モデルの中の数字を、何段階で表すかを変えます。<b>桁を減らすほど小さく、軽く</b>なりますが、点線（もとの値）からずれていきます。8ビットではほぼ重なり、3ビットより下でがたがたになる所を見てください。自分のパソコンでAIを動かす時の「4bit」などは、この話です。',
    prompt:'自分のパソコン（メモリ16GB）で動かせる言語モデルの大きさを計算して。70億・140億・320億の数字を持つモデルを、16・8・4ビットで表にして、動かすのに要る余分も足して「入る・ぎりぎり・入らない」を付けて。4ビットで質が落ちていないかを確かめる質問も10個作って。',
    demo:box('<svg class="nx-ai-basics-svg gr" viewBox="0 0 320 130" role="img" aria-label="もとの曲線と、粗くした曲線"></svg><div class="sl"></div><div class="nx-ai-basics-bar br"></div><div class="kt-verdict res" aria-live="polite"></div>'),
    init:(root) => { const F = (x) => Math.sin(x * 6.3) * .7 + Math.sin(x * 15 + 1) * .25, N = 80, draw = (s) => { const lv = 2 ** s.b - 1, q = (v) => Math.round((v + 1) / 2 * lv) / lv * 2 - 1; let e = 0; const P = (f) => Array.from({ length:N + 1 }, (_, i) => `${(i / N * 312 + 4).toFixed(1)},${(65 - f(F(i / N)) * 58).toFixed(1)}`).join(' '); for (let i = 0; i <= N; i++) e = Math.max(e, Math.abs(q(F(i / N)) - F(i / N)));
        $(root, '.gr').innerHTML = `<polyline points="${P(q)}" fill="none" stroke="var(--accent)" stroke-width="3"/><polyline points="${P((v) => v)}" fill="none" stroke="var(--text)" stroke-width="1.5" stroke-dasharray="4 4"/>`; const gb = 7 * s.b / 8; $(root, '.br').innerHTML = bars([['モデルの大きさ', gb / 14, '', gb.toFixed(1) + 'GB']]); verdict($(root, '.res'), s.b < 4 ? 'bad' : 'ok', `${2 ** s.b}段階で表す。いちばん大きいずれは、全体の幅の<b>${(e / 2 * 100).toFixed(e < .002 ? 3 : 1)}%</b>。<br>数字が70億個のモデルなら、${s.b}ビットで約${gb.toFixed(1)}GB（16ビットなら14GB）。`); }; const st = sliders($(root, '.sl'), [['b', '1つの数字に使うビット', 2, 16, 1, 4, (v) => v + 'ビット']], draw); draw(st); } },
  { name:'専門家を選んで使う（MoE）', en:'Mixture of Experts', wide:true, tags:['体験'], ...paper('Switch Transformers（論文）', '2101.03961'),
    desc:'大きなモデルの中を何人もの「専門家」に分け、<b>質問ごとに一部だけを働かせる</b>作りです。全部の数字を毎回使わないので、大きいわりに計算が少なくすみます。ここでは分かりやすく名前を付けましたが、本物の専門家に、人が決めた担当の名前はありません。',
    prompt:'「専門家の混合（MoE）」を、大きな病院の受付にたとえて、中学生に分かるように200字で説明して。「全部の数字の数」と「1回に使う数字の数」がちがう事も入れて。モデルの紹介文でこの2つの数を見た時に、メモリと速さのどちらに効くかも1文ずつで。',
    demo:box('<span class="sw"></span><div class="nx-ai-basics-ex ex"></div><div class="nx-ai-basics-bar br"></div><div class="kt-verdict res" aria-live="polite"></div>'),
    init:(root) => { put(root, '.sw', ASK.map((x) => x[0]), (i) => { const on = ASK[i][1]; $(root, '.ex').innerHTML = EXPERTS.map((n, k) => `<div class="${on.includes(k) ? 'on' : ''}">${n}<br>${on.includes(k) ? '働く' : '休み'}</div>`).join(''); $(root, '.br').innerHTML = bars([['メモリに置く', 1, 'sub', '8人'], ['計算に使う', .25, '', '2人']]); verdict($(root, '.res'), 'ok', `振り分け係が「${EXPERTS[on[0]]}」と「${EXPERTS[on[1]]}」を選んだ。計算は4分の1ですむ。<b>ただし、メモリには8人分を置く</b>必要がある。`); }); } },
] });
NX.into('nn', 'ニューラルネットの用語', [
  T('蒸留（大きいAIの答え方を写す）', 'Knowledge distillation', '大きなモデルの答え方を手本にして、<b>小さなモデルを育てる</b>方法。小さくて速いのに、似た答えを出せるようになります。手本のまちがいも、一緒に写ります。サービスの決まりで、答えを学習に使う事が禁じられている場合もあります。', '大きなAIの答えを使って、小さな分類のモデルを作る計画を立てて。先に、使うAIの利用の決まりで、答えを学習に使ってよいかを公式のページで確かめて。だめなら、人が札を付けたデータで作る案に変えて。', null, paper('Distilling the Knowledge in a Neural Network（論文）', '1503.02531')),
  T('追加の学習を、小さな部品だけでする', 'LoRA for language models', '大きなモデルの数字は変えずに、<b>横に足した小さな部品だけ</b>を学習させる方法。必要な計算とメモリがずっと少なくなります。部品を付けかえれば、1つのモデルを何通りにも使えます。', '追加の学習が本当に要るかを、先に判定して。指示文に例を5つ入れる・資料を検索して渡す・LoRA で追加の学習をする、の3つを、手間・費用・直しやすさで比べて。私の用事は「社内の言い回しで返事を書く」、手元の例は80件です。', null, paper('LoRA（論文）', '2106.09685')),
] );

/* ================= 文章を作るAI ================= */
NX.add('llm', { before:'なぜ間違えるのか・どう防ぐか', title:'AIには、文字がこう見えている', layout:'cards', items:[
  { name:'文字を数えるのが苦手なわけ', en:'Tokenization and counting', wide:true, tags:['体験', '仕組み'],
    desc:'人は1文字ずつ見ますが、AIは<b>文をかたまり（トークン）に分け、番号に変えて</b>受け取ります。かたまりの中の文字は、直接は見えていません。字数・文字の位置・桁の比べ方で、まちがえやすい理由です。分け方と番号は説明用の例で、本物はモデルごとにちがいます。',
    prompt:'この文章が何文字かを数えて。自分で数えずに、プログラムを書いて実行し、その結果を答えて。空白と改行を入れた数と、入れない数を両方出して。400字をこえていたら、けずる所の案を3つ出し、けずった後の数も同じ方法で数えて。',
    demo:box('<span class="sw"></span><span class="md"></span><div class="nx-ai-basics-tk tk"></div><div class="kt-verdict res" aria-live="polite"></div>'),
    init:(root) => { let w = 0, m = 0; const draw = () => { const [t, tk, q, a] = WORDS[w]; $(root, '.tk').innerHTML = (m ? tk : [...t].filter((c) => c !== ' ')).map((c, i) => `<span>${m ? `${c.trim()}<small>${[...c].reduce((a, x) => (a * 31 + x.codePointAt(0)) % 9973, 7)}</small>` : c}</span>`).join(''); verdict($(root, '.res'), m ? 'warn' : 'ok', `<b>「${t}」${q}</b><br>` + (m ? `AIに届くのは、${tk.length}個の番号。${w === 2 ? '小数の「11」と「9」が、別々の番号で届く。比べる仕事' : '中の文字を数えるには、つづりを思い出すしかない。数える仕事'}は、プログラムにさせると確か。` : `答え：${a}`)); };
      put(root, '.sw', WORDS.map((x) => x[0]), (i) => { w = i; draw(); }); put(root, '.md', ['人の見え方', 'AIの見え方'], (i) => { m = i; draw(); }, 1); } },
] });
NX.add('llm', { before:'LLMの用語', title:'くせと限界を知る言葉', note:'研究で確かめられている、言語モデルのくせです。新しいモデルで弱まる事はありますが、確かめ方は同じです。', layout:'rows', items:[
  T('人の好みで仕上げる学習', 'RLHF', '続きを予想するだけのモデルを、<b>人が「こちらの方がよい」と選んだ例</b>で仕上げる学習です。頼みを聞く・危ない事を断る、という動きはここで育ちます。人が好む答えに寄るので、正しさと同じではありません。', 'AIの答えを「感じがよいか」と「正しいか」に分けて採点する表を作って。同じ質問10個に答えさせ、2つの点がずれた物を見せて。ずれた答えは、何が感じよく見せていたのかを1文で書いて。', null, paper('Training language models to follow instructions（論文）', '2203.02155')),
  T('相手に合わせすぎるくせ', 'Sycophancy', '「私はこう思う」と先に言うと、<b>その考えに寄った答え</b>が返りやすくなります。人の好みで仕上げた5つのAIで、この動きが確かめられた研究があります。意見は後から言い、先に中立に聞きます。', '次の案について、私の意見は書きません。良い点と悪い点を同じ数だけ挙げて、いちばん困る失敗を1つ書いて。そのあと、賛成の人と反対の人の立場で、それぞれ3文ずつ書いて。どちらが強いかは、最後に理由つきで。', ['大事'], paper('Towards Understanding Sycophancy in Language Models（論文）', '2310.13548')),
  T('長い文の、まんなかを見落とす', 'Lost in the middle', '長い資料を渡した時、<b>はじめと終わりにある事</b>は使えても、まんなかにある事を見落としやすい、という研究があります。大事な所は、先に抜き出させてから答えさせます。', 'この長い資料から、質問に関係する文を、まず全部そのまま抜き出して、場所（見出しと段落の番号）を付けて。抜き出しは、はじめ・まんなか・終わりのどこからかも書いて。そのうえで、抜き出した文だけを使って答えて。', ['大事'], paper('Lost in the Middle（論文）', '2307.03172')),
  T('途中の考えを書かせると、当たりやすい', 'Chain of thought', '計算や、何段もある問題では、<b>答えだけでなく途中の手順</b>を書かせると当たりやすくなる、と示されました。今の「考えてから答える」モデルは、これを自分でします。手順が書いてあっても、答えは確かめます。', 'この見積もりを、途中の計算を1行ずつ書いてから答えて。最後に、別の計算の順番でもう一度出して、2つの答えが合うかを確かめて。合わない時は、どの行でずれたかを教えて。', null, paper('Chain-of-Thought Prompting（論文）', '2201.11903')),
  T('AIの文ばかりで学ぶと、やせていく', 'Model collapse', 'AIが作った文や絵を、次のAIの学習にくり返し使うと、<b>めずらしい物から消えていき</b>、元にもどせない欠けが出る、という研究です。人が書いた元のデータと、混ぜた割合の記録が大事になります。', '学習に使うデータを「人が書いた物」「AIが作った物」「分からない物」に分けて、数と割合を表にして。AIが作った物には、作ったモデルと日付を残す。めずらしい種類の例が、前より減っていないかも比べて。', null, paper('The Curse of Recursion（論文）', '2305.17493')),
  T('作ったデータで、足りない分をおぎなう', 'Synthetic data', '本物が少ない時や、個人情報を使えない時に、<b>似せて作ったデータ</b>を使います。試す・練習するには便利ですが、本物にある変わった例は入りません。最後の試験は、必ず本物でします。', '架空の問い合わせを100件作って。実在の名前・電話・住所は使わない。ふつうの物70件、短すぎる物10件、2つの用事が混ざる物10件、怒っている物10件。最後に、本物とちがっていそうな所を5つ挙げて。'),
  T('その場の例で、まねる', 'In-context learning', '指示文に例を2〜5個入れると、<b>学習し直さなくても</b>その形をまねます。モデルの中の数字は変わっていないので、会話が終われば忘れます。追加の学習より先に、これを試します。', '次の3つの例と同じ形で、残りの20件を書いて。例に無い種類が出たら、無理に合わせずに「例に無い」と書いて止まって。書き終わったら、例とちがう形になった行が無いかを自分で点検して。\n【例】\n【20件】'),
  T('AIが「覚える」3つの場所', 'Weights, context, external memory', '1. 学習でモデルの中に入った物（古くなる）、2. 今の会話に入っている物（終われば消える）、3. 外のファイルやデータベース（残る）。<b>どこに置いた話か</b>を分けると、「前に言ったのに」が減ります。', '私が今日伝えた決まりを、「この会話だけでよい物」「次も使うのでファイルに残す物」に分けて。残す物は、1つ1行で RULES.md に書いて。次の会話の最初に、このファイルを読ませる一言も作って。'),
] });

/* ================= 限界と付き合い方 ================= */
NX.into('risk', '付き合い方の用語', [
  T('まかせきりで、見落とす', 'Automation bias', '機械の答えが続けて当たると、人は<b>確かめずに「はい」を押す</b>ようになりがちです。確かめる所を減らして重くする、ときどき答えを見せずに自分で考える、などで防ぎます。', 'AIの判定を人が確かめる画面を直して。AIの答えを出す前に、人が自分の答えを選ぶ形にする。ちがった時だけ理由を書く。20件に1件、答えの分かっている確認用の問題を混ぜて、見落とした割合を出して。', ['大事']),
  T('AIが作った物を、見分ける道具の限界', 'AI detection limits', '文章がAIの物かを当てる道具は、<b>人が書いた文をAIだと言う事</b>があります。英語が母語でない人の文で、まちがいが多かった研究もあります。それだけを証拠にして、だれかを責めないようにします。書いた途中の記録や、本人の説明の方が確かです。', 'レポートの決まりを作って。AIを使ってよい所・だめな所を表にし、使った時は「どこに・どう使ったか」を3行で書いてもらう。見分ける道具の結果だけで決めない事、書いている途中の版を残す事も入れて。', null, paper('GPT detectors are biased against non-native English writers（論文）', '2304.02819')),
] );
})();

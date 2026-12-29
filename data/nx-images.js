/* images — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭
   写真のように見せる絵は、全部この場で SVG と canvas に描く（画像ファイルは使わない。名前・住所・番号は架空） */
(function(){
const { $, $$, esc, seg } = KIT;
const { verdict } = IMX;
const DAY = '2026年12月29日';
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const val = (el, d) => { const v = parseFloat(String(el.value).normalize('NFKC').replace(/,/g, '')); return Number.isFinite(v) ? v : d; };
const lim = (n, a, b) => Math.min(b, Math.max(a, n));

const CSS = `<style>
.nx-images button{ min-height:44px; } .nx-images .kt-seg button{ padding:4px 14px; font-size:13px; } .nx-images .kt-btn{ padding:4px 16px; font-size:13px; }
.nx-images .kt-in{ min-height:44px; font-size:14px; }
.nx-images .kt-verdict{ padding:10px 14px; font-size:14px; line-height:1.7; }
.nx-images label{ min-width:0; font-size:13px; font-weight:700; } .nx-images label > .kt-in{ display:block; margin-top:4px; }
.nx-images input[type=range]{ display:block; width:100%; height:44px; margin:0; accent-color:var(--accent); }
.nx-images-2{ display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:14px 24px; align-items:start; } .nx-images-2 > *{ min-width:0; }
.nx-images-3{ display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:10px 16px; } .nx-images-3 > *{ min-width:0; }
.nx-images-pic{ display:block; width:100%; height:auto; border-radius:4px; }
.nx-images-pic text{ font-family:var(--font); font-weight:700; }
.nx-images-cap{ margin:4px 0 0; font-size:13px; font-weight:700; }
.nx-images-btns{ display:grid; grid-template-columns:repeat(auto-fill, minmax(min(150px, 100%), 1fr)); gap:6px; }
.nx-images-btns button{ padding:6px 12px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font:700 13px/1.5 var(--font); text-align:start; cursor:pointer; }
.nx-images-btns button[aria-pressed="true"]{ border-color:var(--accent); background:var(--accent); color:var(--accent-ink); }
.nx-images-p{ border-radius:4px; background:var(--surface); color:var(--text); font-size:14px; line-height:1.65; } .nx-images-p > *{ padding:8px 14px; } .nx-images-p > * + *{ border-top:1px solid var(--border); }
.nx-images-p small{ display:block; font-size:13px; } .nx-images-p .ng{ color:var(--bad); font-weight:700; } .nx-images-p .ok{ color:var(--ok); font-weight:700; }
.nx-images-rc{ max-width:300px; margin:0 auto; padding:18px 20px; background:#fbfaf6; color:#26272b; font:500 15px/1.9 var(--mono); } .nx-images-rc p{ display:flex; justify-content:space-between; gap:10px; margin:0; } .nx-images-rc .t{ margin-top:6px; padding-top:6px; border-top:2px dashed #8a8a88; font-weight:700; font-size:17px; } .nx-images-rc .c{ justify-content:center; }
.nx-images-rd{ display:grid; grid-template-columns:minmax(0, 1fr) 7em; gap:0 10px; align-items:center; } .nx-images-rd small{ grid-column:1 / -1; color:var(--warn); font-weight:700; } .nx-images-rd input{ text-align:right; }
.nx-images-hs{ display:flex; align-items:flex-end; gap:1px; height:64px; padding:6px 6px 0; border-radius:4px; background:var(--surface); } .nx-images-hs i{ flex:1; min-width:0; background:var(--border-strong); } .nx-images-hs i.e{ background:var(--bad); }
@media (max-width:760px){ .nx-images-2{ grid-template-columns:minmax(0, 1fr); } }
@media (max-width:480px){ .nx-images-3{ grid-template-columns:repeat(2, minmax(0, 1fr)); } }
</style>`;
const box = (html) => CSS + `<div class="kt nx-images">${html}<div class="kt-verdict res" aria-live="polite"></div></div>`;
const off = (el) => () => { $$(el, 'button, input, textarea, select').forEach((x) => { x.onclick = x.oninput = x.onchange = null; }); };
const demo = (name, en, html, init, desc, prompt, more) => Object.assign({ name, en, wide:true, tags:['体験'], demo:box(html), init:(el) => { init(el); return off(el); }, desc, prompt }, more || {});

/* ================= はじめる ================= */
NX.add('start', { title:'画像を渡す前に決める事', note:'同じ写真でも、何のために渡すかで、返ってくる物が変わります。', layout:'rows', items:[
  T('何に使うかを、先に言う', 'Say the purpose', '「この写真を見て」だけだと、AI は目立つ物の説明から始めます。<b>「棚の在庫を数えたい」「直す所を工務店に伝えたい」</b>のように目的を先に書くと、見る所がしぼられます。要らない説明（背景・雰囲気）は「書かないで」と伝えます。',
    'この写真（貼る）は、棚の在庫を数えるために撮りました。段ごとに「品名・見えている数・かくれていて数えられない所」を表にして。背景や雰囲気の説明は要りません。数に自信が無い行には「要確認」と書いて。', ['最重要']),
  T('見てほしい所に、丸か番号を付ける', 'Mark the spot', '「右上のボタン」と言っても、似た物がいくつもあると伝わりません。スマホの写真の編集で、<b>赤い丸か ①② の番号</b>を書いてから渡します。言葉でも「①は、色を変えたい所」と添えます。印のせいで大事な所がかくれないようにします。',
    '写真に①〜③の印を付けました（貼る）。①は今の色、②はまねしたい色、③は変えたくない所です。①を②に近づける案を3つ。③に影響が出る案には印を付けて。まず、印の場所を言葉で言い直して、合っているか確かめさせて。'),
  T('何枚もある時は、番号と順番を書く', 'Several images at once', '何枚もまとめて渡すと、<b>どの写真の話かが入れかわる</b>ことがあります。「1枚目は表、2枚目は裏」と順番の意味を書き、答えにも「〇枚目」と書いてもらいます。多い時は数枚ずつに分け、最後に一覧を合わせます。',
    '写真を4枚渡します。1枚目＝全体、2枚目＝左側、3枚目＝右側、4枚目＝傷の近く。答えは「〇枚目：」で始めて。4枚で食いちがう所があれば、どの写真とどの写真かを書いて。写っていない所は想像しないで。'),
] });

/* ================= 読み取る ================= */
const RCP = [['食パン', 178], ['牛乳', 236], ['たまご', 248], ['バナナ', 158], ['電池', 698]], READ = ['178', '236', '243', 'l58', '698'], SUM = 1518;
NX.add('read', { title:'読み取った数字を確かめる', note:'まちがいには、形がおかしい物と、見た目では分からない物があります。', layout:'cards lg', items:[
  demo('レシートの読み取りを、合計で確かめる', 'Check a receipt by its total',
    `<div class="nx-images-2"><div class="nx-images-rc" role="img" aria-label="レシートの写真の代わりの絵。食パン178円、牛乳236円、たまご248円、バナナ158円、電池698円、合計1518円"><p class="c">まちかど商店</p>${RCP.map(([n, p]) => `<p><span>${n}</span><span>${p}</span></p>`).join('')}<p class="t"><span>合計</span><span>¥1,518</span></p></div><div><p class="nx-images-cap" style="margin:0 0 6px">AI が読み取った結果（直せます）</p><div class="nx-images-p">${RCP.map(([n], i) => `<div class="nx-images-rd"><span>${n}</span><input class="kt-in v" inputmode="numeric" data-i="${i}" value="${READ[i]}" aria-label="${n}の金額"><small></small></div>`).join('')}<div class="sum"></div></div></div></div>`,
    (el) => { const run = () => { let s = 0, odd = 0; $$(el, '.v').forEach((x) => { const t = x.value.normalize('NFKC').trim(), f = IMC.confuse(t), num = /^\d+$/.test(t); if (num) s += +t; else odd++; x.nextElementSibling.textContent = num ? '' : f.length ? `「${f[0].ch}」は「${f[0].sug}」かも` : '数字だけにします'; });
        const d = s - SUM; $(el, '.sum').innerHTML = `足した金額 <b>${s.toLocaleString('ja-JP')}</b>　レシートの合計 <b>1,518</b><small class="${d ? 'ng' : 'ok'}">${d ? `${Math.abs(d).toLocaleString('ja-JP')} 円 ${d > 0 ? '多い' : '足りない'}` : 'ぴったり合いました'}</small>`;
        verdict($(el, '.res'), odd ? 'bad' : d ? 'warn' : 'ok', odd ? `数字でない字が <b>${odd} か所</b>あります。これは形で見つかるまちがいです。左のレシートを見て直します。` : d ? `字の形は全部数字ですが、合計が <b>${Math.abs(d)} 円</b>ずれています。3 と 8、1 と 7 のような、<b>数字どうしの読みちがい</b>は、足し算をしないと気づけません。` : '合計と合いました。品名と、値引きの行も、元の写真と見くらべます。'); };
      $$(el, '.v').forEach((x) => { x.oninput = run; }); run(); },
    '「l58」のような<b>おかしな形</b>は、目でも機械でも見つかります。一方「248」が「243」になったまちがいは、どちらも正しい数字なので、<b>合計を計算し直す</b>まで分かりません。まず l58 を直し、次に残ったずれを探してください。レシートと金額は架空です。',
    'このレシート（貼る）を「品名・金額」の表にして。金額は写真の字のまま。次に、金額を足した答えと、写真の合計をくらべて、ずれていたら「合わない」と書いて。数字を合わせるために直すのは、しないで。', { tags:['体験', '最重要'] }),
] });
NX.add('read', { title:'読み取りやすい写真にする', note:'頼み方を工夫するより、写真を直すほうが早いことが多いです。', layout:'rows', items:[
  T('ななめを直してから読ませる', 'Deskew first', '文字の行が大きくかたむくと、文字を読む道具は<b>行の区切りをまちがえ</b>ます。Tesseract の案内も、行が水平になるように回すことと、300 dpi 以上の画像をすすめています。スマホの書類スキャンの機能なら、四角の角を合わせるだけで直せます。',
    'この写真（貼る）の文字を読む前に、読み取りのじゃまになっている所（かたむき・影・ぼけ・切れ）を挙げて。撮り直したほうがよいか、このまま読めるかを先に答えて。撮り直すなら、直す点を2つまで。', ['最重要'], { source:[['Tesseract：Improving the quality of the output', 'https://tesseract-ocr.github.io/tessdoc/ImproveQuality.html']], checked:DAY }),
  T('長い紙は、少し重ねて分けて撮る', 'Overlap the shots', '長いレシートや大きな表を1枚に収めると、字が小さくなります。<b>前の写真の最後の2行が、次の写真にも入る</b>ように分けて撮ります。重なりがあると、つなぎ目で行が抜けたり、二重になったりした時に気づけます。',
    '長い表を3枚に分けて撮りました。前の写真の最後の2行が、次の写真の始めにも写っています。重なりを1回にまとめ、1つの表にして。つなぎ目に使った行と、全部の行数を最後に書いて。'),
  T('画面は、写真でなくスクリーンショットで', 'Screenshot, not a photo', 'パソコンの画面をスマホで撮ると、<b>しま模様や反射</b>で細かい字がくずれます。Windows は <kbd>Windows</kbd>＋<kbd>Shift</kbd>＋<kbd>S</kbd>、Mac は <kbd>Shift</kbd>＋<kbd>Command</kbd>＋<kbd>4</kbd> で、必要な所だけを切り取れます。文字を選べる画面なら、写真にせず、コピーして貼ります。',
    'このスクリーンショット（貼る）のエラーの文を、1字も変えずに書き出して。次に、文の中の「ファイルの名前・行の番号・数字」だけを表にして。原因の推測は、書き出しの後に分けて書いて。', null, { source:[['Microsoft サポート：Snipping Tool でスクリーンショットをキャプチャする', 'https://support.microsoft.com/ja-jp/windows/apps/use-snipping-tool-to-capture-screenshots'], ['Apple サポート：Mac でスクリーンショットを撮る', 'https://support.apple.com/ja-jp/102646']], checked:DAY }),
  T('グラフの画像から数字を起こす時', 'Reading values from a chart', '画像のグラフから読んだ数字は、<b>目もりから見た「だいたい」</b>です。AI は「42.7」のように細かく書くことがありますが、画像からそこまでは分かりません。目もりの間隔を先に言わせ、「約」を付けてもらいます。元の表があるなら、そちらを探します。',
    'このグラフ（貼る）を読んで。最初に、縦の目もりの始まり・終わり・間隔・単位を書いて。次に、棒ごとの値を「約」を付けて表に。目もりの半分より細かい数字は書かないで。縦の始まりが0でなければ、最初に知らせて。'),
  T('ホワイトボードは、書いた人の並びを残す', 'Whiteboard photo', '話し合いの板書は、<b>場所と矢印</b>に意味があります。上から順の文字にすると、つながりが消えます。「左・中央・右」と「矢印のつながり」を分けて書き出してもらい、読めない字は、その場にいた人に聞きます。',
    'ホワイトボードの写真（貼る）を、まず「左・中央・右」の区切りごとに文字にして。次に、矢印と囲みを「AからBへ」の形で一覧に。消しかけの字と読めない字は［読めない］として、だれに聞けばよいか分かるように場所も書いて。'),
] });

/* ================= 説明する ================= */
NX.add('alt', { title:'中身に合わせた説明の書き方', note:'「何が写っているか」より「見ない人に、何が要るか」から考えます。', layout:'rows', items:[
  T('グラフは、結論から数字へ', 'Describe a chart', '「棒グラフです」では役に立ちません。<b>1文目に言いたい事、2文目に根拠の数字</b>を書きます。「冬の売上が春の約3倍。春10万円、冬32万円」のような形です。全部の数字が要る時は、すぐ下に表を置きます。',
    'このグラフ（貼る）の説明を2文で。1文目は、この資料で言いたい事「（　）」。2文目は、それを支える数字を2つまで。「グラフ」「図」という言葉は使わず、見えている数字だけを使って。', ['最重要']),
  T('地図は、道順の言葉にする', 'Describe a map', '地図の画像を「地図」と書いても、着けません。<b>出口・まがる所・目印・歩く時間</b>を、順番に文で書きます。画像を見られる人にも、スマホの小さい画面ではこちらが便利です。目印は、色だけでなく形や名前で書きます。',
    'この案内図（貼る）を、駅の出口から会場までの道順の文にして。まがる所ごとに1文。目印は、名前と、右か左かを書いて。図から読めない距離や時間は作らず、（　）で空けて。'),
  T('人の見た目は、要る時だけ書く', 'Describing people', '人の<b>年れい・性別・国・障害の有無</b>を、写真だけで決めつけて書かないようにします。集合写真なら「開店の日に、店の前で笑う6人」で足ります。服の色が大事なのは、服を売るページの時だけです。名前は、本人が知らせてよいと言った時に書きます。',
    'この写真（貼る）の説明を60字以内で。写っている人の年れい・性別・国は推測しないで、「人数・していること・場所」で書いて。このページは「（　）の報告」です。写真から分からない事は書かないで。'),
  T('手順の写真は、変わった所だけ書く', 'Step-by-step photos', '料理や組み立ての写真が並ぶ時、毎回全体を説明すると長くなります。<b>前の写真から変わった所</b>と、<b>うまくいったしるし</b>を書きます。「ふちが茶色になり、中央がふくらんでいる」のように、見て確かめる点を言葉にします。',
    '手順の写真5枚（貼る）に、1枚ずつ説明を付けて。前の写真から変わった所と、「こうなっていれば次へ」のしるしを、合わせて50字以内で。火加減や分数など、写真で分からない事は私に聞いて。'),
] });

/* ================= 直す ================= */
const IW = 300, IH = 180;
const paint = (c, kind) => { c.setTransform(1, 0, 0, 1, 0, 0); if (kind === 'text'){ c.fillStyle = '#ffffff'; c.fillRect(0, 0, IW, IH); c.fillStyle = '#1c2a4a'; c.fillRect(0, 0, IW, 34); c.fillStyle = '#ffffff'; c.font = 'bold 17px sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText('春の営業時間', 12, 18); c.fillStyle = '#20242b'; c.font = '15px sans-serif'; [['月〜金', '9:00 - 18:00'], ['土', '10:00 - 16:00'], ['日・祝', 'お休み']].forEach((r, i) => { const y = 62 + i * 40; c.fillText(r[0], 14, y); c.fillStyle = '#b3261e'; c.fillText(r[1], 120, y); c.fillStyle = '#20242b'; c.fillRect(12, y + 18, 276, 1); }); return; }
  let g = c.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, '#5f86a6'); g.addColorStop(.6, '#c9b99c'); g.addColorStop(1, '#e8c58d'); c.fillStyle = g; c.fillRect(0, 0, IW, 124); g = c.createRadialGradient(226, 70, 4, 226, 70, 60); g.addColorStop(0, 'rgba(255,244,214,1)'); g.addColorStop(1, 'rgba(255,226,160,0)'); c.fillStyle = g; c.fillRect(150, 0, 150, 130);
  c.fillStyle = '#4f5d63'; c.beginPath(); c.moveTo(0, 104); c.lineTo(52, 66); c.lineTo(108, 100); c.lineTo(168, 74); c.lineTo(236, 108); c.lineTo(300, 88); c.lineTo(300, 130); c.lineTo(0, 130); c.fill();
  g = c.createLinearGradient(0, 120, 0, 180); g.addColorStop(0, '#5a5a3c'); g.addColorStop(1, '#2c3024'); c.fillStyle = g; c.fillRect(0, 122, IW, 58);
  for (let i = 0; i < 260; i++){ const x = (i * 67) % 300, y = 126 + (i * 29) % 52; c.fillStyle = i % 3 ? 'rgba(120,122,70,.55)' : 'rgba(24,28,20,.5)'; c.fillRect(x, y, 1.4, 5); }
  c.fillStyle = '#23272c'; c.beginPath(); c.arc(92, 92, 13, 0, 7); c.fill(); c.fillRect(77, 106, 30, 46); c.fillStyle = '#6d5348'; c.beginPath(); c.arc(95, 94, 9, 0, 7); c.fill(); c.fillStyle = '#7a3b34'; c.fillRect(78, 108, 28, 26); };
const TWO = `<g><rect width="300" height="200" fill="#bcd6dd"/><path d="M0 118 60 82 120 112 190 76 300 116V200H0Z" fill="#7f9f84"/><rect y="150" width="300" height="50" fill="#cdb88e"/><rect x="242" y="44" width="50" height="30" rx="2" fill="#fff"/><rect x="265" y="74" width="4" height="80" fill="#6a5a46"/><text x="267" y="65" text-anchor="middle" font-size="16" fill="#23323a">展望台</text><circle cx="86" cy="98" r="14" fill="#c98f6d"/><path d="M66 170v-38q0-16 20-16t20 16v38z" fill="#b5432f"/><circle cx="206" cy="104" r="13" fill="#a8765a"/><path d="M188 170v-36q0-15 18-15t18 15v36z" fill="#2f4f7a"/></g>`;
const RATIO = [['1：1', 1], ['4：5', 4 / 5], ['16：9', 16 / 9], ['9：16', 9 / 16]], KEEP = [['左の人', 66, 106], ['右の人', 188, 224], ['看板', 242, 292]];
NX.add('edit', { title:'直しすぎと、切りすぎに気づく', note:'動かして、どこから失われるかを見ます。', layout:'cards lg', items:[
  demo('明るくしすぎると、消える所', 'Clipped highlights and shadows',
    `<div class="nx-images-2"><div><label>明るさ <span class="lb"></span><input type="range" class="br" min="-100" max="140" value="0" aria-label="明るさ"></label><label>くっきり（コントラスト） <span class="lc"></span><input type="range" class="co" min="50" max="260" value="100" aria-label="コントラスト"></label><p class="nx-images-cap">左が暗い所、右が明るい所の量</p><div class="nx-images-hs hs" aria-hidden="true"></div></div><canvas class="nx-images-pic cv" width="${IW}" height="${IH}" role="img" aria-label="夕方の丘に人が立つ、写真のような絵"></canvas></div>`,
    (el) => { const cv = $(el, '.cv'), c = cv.getContext('2d', { willReadFrequently:true }); const run = () => { const b = val($(el, '.br'), 0), k = val($(el, '.co'), 100) / 100; paint(c, 'photo'); const im = c.getImageData(0, 0, IW, IH), d = im.data, bins = Array(32).fill(0); let hi = 0, lo = 0;
        for (let i = 0; i < d.length; i += 4){ const r = (d[i] - 128) * k + 128 + b, g = (d[i + 1] - 128) * k + 128 + b, u = (d[i + 2] - 128) * k + 128 + b, y = r * .3 + g * .59 + u * .11; if (y >= 254) hi++; else if (y <= 1) lo++; bins[lim(Math.floor(y / 8), 0, 31)]++; d[i] = r; d[i + 1] = g; d[i + 2] = u; }
        c.putImageData(im, 0, 0); const n = d.length / 4, m = Math.max(...bins), H = Math.round(hi / n * 100), L = Math.round(lo / n * 100);
        $(el, '.lb').textContent = b > 0 ? `+${b}` : b; $(el, '.lc').textContent = `${Math.round(k * 100)}%`; $(el, '.hs').innerHTML = bins.map((x, i) => `<i class="${(i === 0 && L) || (i === 31 && H) ? 'e' : ''}" style="height:${Math.max(2, x / m * 100).toFixed(1)}%"></i>`).join('');
        verdict($(el, '.res'), H + L > 8 ? 'bad' : H + L > 1 ? 'warn' : 'ok', H + L > 1 ? `${H > 1 ? `真っ白になった所が <b>${H}%</b>。` : ''}${L > 1 ? `真っ黒になった所が <b>${L}%</b>。` : ''}空の色や服のしわは、保存した後では取り戻せません。${H + L > 8 ? '少し戻します。' : '大事な所が入っていないかを見ます。'}` : b || k !== 1 ? '白や黒につぶれた所は、ほとんどありません。顔が見える明るさになったかを、少しはなれて見ます。' : 'まだ直していません。人の顔が暗いので、明るさを上げてみます。'); };
      $(el, '.br').oninput = $(el, '.co').oninput = run; run(); },
    '明るくしていくと、暗い人が見えてくる代わりに、<b>空が真っ白</b>になっていきます。白や黒に張りついた所には、もう模様が残っていません。グラフの両はしが赤くなったら、直しすぎの合図です。AI の「自動で明るく」も、同じ見方で確かめます。',
    'この写真（貼る）を、人の顔が見えるくらいに明るく直して。空の色と雲の形は残して、真っ白な所を作らないで。人の形・持ち物・背景の物は変えないで。直した所を3つ、直す前と並べて説明して。', { tags:['体験', '最重要'] }),
  demo('形を変えて切り抜くと、だれが消える？', 'Crop to a new ratio',
    `<div class="kt-row s1"></div><label>切り抜く場所（左右）<input type="range" class="ps" min="0" max="100" value="50"></label><svg class="nx-images-pic" viewBox="0 0 300 200" role="img" aria-label="2人と看板の写真のような絵に、切り抜く枠を重ねた所" style="max-width:640px;margin:0 auto">${TWO}<path class="dim" fill="#111418" fill-opacity=".62" fill-rule="evenodd"/><rect class="fr" fill="none" stroke="#fff" stroke-width="2.5"/></svg>`,
    (el) => { let r = 1; const run = () => { const w = r >= 1.5 ? 300 : 200 * r, h = r >= 1.5 ? 300 / r : 200, p = val($(el, '.ps'), 50) / 100, x = (300 - w) * p, y = (200 - h) * .5;
        $(el, '.dim').setAttribute('d', `M0 0H300V200H0Z M${x} ${y}h${w}v${h}h${-w}Z`); const f = $(el, '.fr'); Object.entries({ x, y, width:w, height:h }).forEach(([k, v]) => f.setAttribute(k, v.toFixed(1)));
        const st = KEEP.map(([n, a, b]) => [n, a >= x && b <= x + w ? 2 : b <= x || a >= x + w ? 0 : 1]), cut = st.filter((s) => s[1] === 1).map((s) => s[0]), gone = st.filter((s) => !s[1]).map((s) => s[0]), area = Math.round(w * h / 600);
        verdict($(el, '.res'), cut.length ? 'bad' : gone.length ? 'warn' : 'ok', `残るのは元の <b>${area}%</b>。${cut.length ? `<b>${cut.join('・')}</b>が、枠のはしで半分に切れています。` : ''}${gone.length ? `${gone.join('・')}は写りません。` : ''}${cut.length ? '全部入れるか、全部外します。' : gone.length ? 'なくてよいかを決めてから使います。' : '人も看板も、全部入っています。'}`); };
      $(el, '.ps').oninput = run; $(el, '.s1').append(seg(RATIO.map((x) => x[0]), (i) => { r = RATIO[i][1]; run(); }).el); },
    '横長の写真を、正方形や縦長の投稿に使うと、<b>左右が大きく消えます</b>。同じ1枚から何通りも作るなら、撮る時に人をまん中へ寄せ、まわりを広めに撮っておきます。入らない時に「AI で背景を広げる」と、実際には無かった景色が足される点に気をつけます。',
    'この写真（貼る）を、1：1・4：5・16：9 の3つに切り抜きたい。それぞれ、人と看板が切れない範囲があるかを答えて。入らない形では、切り抜き以外の方法（余白を足す・2枚に分ける）を挙げて。景色を描き足すのはしないで。'),
] });
const PAPERS = [['はがき', 100, 148], ['A4', 210, 297], ['A3', 297, 420]];
NX.add('edit', { title:'大きさ・軽さ・形式', note:'印刷する時は画素の数、送る時は重さ、重ねる時は透明が使えるかを見ます。', layout:'cards lg', items:[
  demo('この写真、どの大きさまで印刷できる？', 'Pixels to print size',
    `<div class="nx-images-3"><label>横の画素（px）<input class="kt-in w" type="number" min="50" max="20000" value="1600"></label><label>縦の画素（px）<input class="kt-in h" type="number" min="50" max="20000" value="1200"></label><label>印刷の細かさ（dpi）<input class="kt-in d" type="number" min="50" max="600" value="300"></label></div><div class="nx-images-p out"></div>`,
    (el) => { const run = () => { const w = lim(val($(el, '.w'), 0), 1, 20000), h = lim(val($(el, '.h'), 0), 1, 20000), d = lim(val($(el, '.d'), 300), 50, 600), cm = (p) => (p / d * 2.54).toFixed(1), L = Math.max(w, h), S = Math.min(w, h);
        const r = PAPERS.map(([n, s, l]) => { const nl = Math.round(l / 25.4 * d), ns = Math.round(s / 25.4 * d); return { n, nl, ns, ok:L >= nl && S >= ns, real:Math.floor(Math.min(L / l, S / s) * 25.4) }; });
        $(el, '.out').innerHTML = r.map((x) => `<div><b>${x.n}</b>：${x.nl.toLocaleString('ja-JP')} × ${x.ns.toLocaleString('ja-JP')} px が要る<small class="${x.ok ? 'ok' : 'ng'}">${x.ok ? '足りる' : `足りない。いっぱいに刷ると、約 ${x.real} dpi`}</small></div>`).join('');
        const ok = r.filter((x) => x.ok).map((x) => x.n); verdict($(el, '.res'), ok.length ? 'ok' : 'warn', `${d} dpi なら、横 <b>${cm(w)} cm</b> × 縦 <b>${cm(h)} cm</b> まで。${ok.length ? `${ok.join('・')}いっぱいに刷れます。` : 'はがきにも足りません。元の大きい写真が残っていないかを探します。'}`); };
      $$(el, 'input').forEach((x) => { x.oninput = run; }); run(); },
    '計算は <b>画素の数 ÷ dpi × 2.54 ＝ cm</b> です。dpi は、1インチ（2.54cm）に点をいくつ並べるかの数で、大きいほど細かく刷れます。いくつ要るかは、印刷を頼む所の案内に書いてあります。AI で画素を増やしても、写っていなかった細かさは戻りません。',
    '（横〇px・縦〇px）の写真を、A4のチラシの上半分に使います。印刷所の指定は（　）dpi です。足りるかを計算の式つきで答えて。足りない時は、使える大きさをcmで出して。画素を増やす加工は、すすめないで。', { tags:['体験', '最重要'] }),
  demo('画質を下げると、どれだけ軽くなる？', 'JPEG quality vs. size',
    `<div class="nx-images-2"><div><div class="s1"></div><label>JPEG の画質 <span class="lq"></span><input type="range" class="q" min="2" max="95" value="80" aria-label="JPEG の画質"></label><div class="nx-images-p out"></div></div><img class="nx-images-pic im" alt="選んだ画質で保存した結果" style="image-rendering:pixelated"></div><canvas class="cv" width="${IW}" height="${IH}" hidden></canvas>`,
    (el) => { const cv = $(el, '.cv'), c = cv.getContext('2d'), kb = (u) => (u.length - u.indexOf(',') - 1) * .75 / 1024; let k = 'photo';
      const run = () => { const q = lim(val($(el, '.q'), 80), 1, 100); paint(c, k); const png = kb(cv.toDataURL('image/png')), u = cv.toDataURL('image/jpeg', q / 100), j = kb(u); $(el, '.im').src = u; $(el, '.lq').textContent = q;
        $(el, '.out').innerHTML = `<div>JPEG（画質 ${q}）：<b>${j.toFixed(1)} KB</b></div><div>PNG（くずれない保存）：<b>${png.toFixed(1)} KB</b></div>`;
        verdict($(el, '.res'), q < 25 ? 'bad' : q < 50 || (k === 'text' && j > png) ? 'warn' : 'ok', (j < png ? `PNG の <b>約 ${Math.max(1, Math.round(j / png * 100))}%</b> の重さです。` : `JPEG のほうが <b>重く</b>なっています。`) + (q < 25 ? '四角いむらが目立ちます。やりすぎです。' : k === 'text' ? '字と線の絵は、JPEG だと字のまわりがにごります。PNG を選びます。' : q < 50 ? '空のなめらかな所から、むらが出てきます。' : '写真なら、このくらいで見分けはつきにくいです。')); };
      $(el, '.q').oninput = run; $(el, '.s1').append(seg(['写真のような絵', '字の多い画像'], (i) => { k = i ? 'text' : 'photo'; run(); }).el); },
    'お使いのブラウザで、その場で本当に保存して重さを量っています。<b>写真は JPEG、字や線の画像は PNG</b> が向くわけが、右の絵と数字で分かります。JPEG は保存するたびに少しずつくずれるので、直すのは元の写真から始めます。小さな絵なので、本物の写真とは重さがちがいます。',
    '添付の画像を、メールで送れるように1枚500KB以下にして。写真はJPEG、字の多い画像はPNGのまま縮小だけ。元のファイルは残し、別の名前で保存して。変える前と後の、画素の数と重さを表にして。', { source:[['MDN：Image file type and format guide', 'https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types']], checked:DAY }),
  demo('証明写真の、顔の大きさを合わせる', 'Passport photo face size',
    `<div class="nx-images-2"><div><label>頭のてっぺんからあごまで <span class="lf"></span><input type="range" class="f" min="20" max="44" value="27" aria-label="頭のてっぺんからあごまでの長さ"></label><label>頭の上のすき間 <span class="lt"></span><input type="range" class="t" min="0" max="16" value="9" aria-label="頭の上のすき間"></label><div class="nx-images-p out"></div></div><svg class="nx-images-pic" viewBox="0 0 35 45" role="img" aria-label="横35ミリ・縦45ミリの証明写真の形" style="max-width:230px;margin:0 auto;border-radius:0"><rect width="35" height="45" fill="#f4f5f5"/><g class="who"></g></svg></div>`,
    (el) => { const run = () => { const f = val($(el, '.f'), 34), t = val($(el, '.t'), 4), w = f * .36; $(el, '.lf').textContent = `${f} mm`; $(el, '.lt').textContent = `${t} mm`;
        $(el, '.who').innerHTML = `<path d="M${17.5 - w * 1.75} 46 q${w * .2} ${-Math.min(9, 45 - t - f + 6)} ${w * 1.2} ${-Math.min(9, 45 - t - f + 6)} h${w * 1.1} q${w} 0 ${w * 1.2} ${Math.min(9, 45 - t - f + 6)}z" fill="#34465e"/><rect x="${17.5 - w * .42}" y="${t + f * .8}" width="${w * .84}" height="${f * .34}" fill="#c4926f"/><ellipse cx="17.5" cy="${t + f * .42}" rx="${w * 1.06}" ry="${f * .42}" fill="#2b2724"/><ellipse cx="17.5" cy="${t + f * .57}" rx="${w * .9}" ry="${f * .43}" fill="#d6a784"/><path d="M${17.5 - w * .5} ${t + f * .55}h${w * .3}M${17.5 + w * .2} ${t + f * .55}h${w * .3}M${17.5 - w * .22} ${t + f * .8}q${w * .22} ${f * .03} ${w * .44} 0" stroke="#4a342a" stroke-width="${f * .018}" fill="none" stroke-linecap="round"/>`;
        const a = f >= 32 && f <= 36, b = t > 0 && t + f < 45; $(el, '.out').innerHTML = `<div>顔の長さ 32〜36 mm<small class="${a ? 'ok' : 'ng'}">${a ? '入っている' : f < 32 ? `${32 - f} mm 小さい` : `${f - 36} mm 大きい`}</small></div><div>頭もあごも枠の中<small class="${b ? 'ok' : 'ng'}">${b ? '入っている' : '切れているか、枠に付いている'}</small></div>`;
        verdict($(el, '.res'), a && b ? 'ok' : 'bad', a && b ? '顔の長さは合っています。頭の上や左右の余白・背景・影は、公式の図で最後に確かめます。' : '写真を大きくするか小さくして、もう一度切り抜きます。顔だけを引きのばす直し方はできません。'); };
      $(el, '.f').oninput = $(el, '.t').oninput = run; run(); },
    'パスポートの写真は<b>縦45ミリ×横35ミリ</b>、頭のてっぺんからあごまでが<b>34ミリ（前後2ミリ）</b>です。切り抜きと大きさ合わせは自分でもできますが、肌や目を直す加工、左右が逆の写真は受け付けられません。履歴書・免許・マイナンバーカードは、それぞれの案内で大きさを確かめます。',
    'パスポート用の写真を自分で撮ります。撮る前（服・背景・光）、撮る時（カメラとの距離・高さ）、切り抜く時に確かめる事を、公式の案内（貼る）の文を引いて一覧にして。顔や肌を直す加工の方法は書かないで。',
    { source:[['大阪府パスポートセンター：写真の規格・見本', 'https://www.pref.osaka.lg.jp/o070140/passport/top/shashin.html'], ['神奈川県：パスポート用の写真', 'https://www.pref.kanagawa.jp/docs/h6d/passport/shashin.html']], checked:DAY }),
] });
NX.add('edit', { title:'ファイルのあつかいで困る時', note:'「開けない」「背景が黒くなった」は、形式を知ると直せます。', layout:'rows', items:[
  T('iPhone の写真が開けない（HEIC）', 'HEIC / HEIF', 'iPhone の写真は、場所を取らない <b>HEIF</b>（.heic）という形式で保存されることがあります。古いソフトや応募のページで開けない時は、JPEG に変えて渡します。これから撮る分は、「設定」→「カメラ」→「フォーマット」→「互換性優先」で JPEG になります。',
    'フォルダの中の .heic の写真を、JPEG にして別のフォルダに入れたい。使っているのは（Windows／Mac）です。元の写真は消さない方法で、手順を1つだけ教えて。先に1枚で試す所から始めて。撮った日時が残るかも教えて。', ['最重要'], { source:[['Apple サポート：Apple製のデバイスでHEIF／HEVCメディアを扱う', 'https://support.apple.com/ja-jp/116944']], checked:DAY }),
  T('背景を消したのに、白や黒になる', 'Transparency and formats', '<b>JPEG は透明を持てません</b>。背景を消した画像を JPEG で保存すると、すいた所が白や黒でうまります。透明のまま使いたい時は、PNG か WebP で保存します。貼った先で白いふちが見えたら、切り抜きのふちに元の背景が残っています。',
    'この切り抜いた画像（貼る）を、暗い色のページに重ねます。透明が残っている形式かを確かめて。白いふちが残っている所があれば、場所を言葉で教えて。直した物は、透明のまま PNG で、別の名前で出して。', null, { source:[['MDN：Image file type and format guide', 'https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types']], checked:DAY }),
  T('直す順番：切り抜き → 明るさ → 縮小', 'Order of edits', '先に小さくすると、あとで切り抜いた時に<b>画素が足りなく</b>なります。まず切り抜きと向き、次に明るさと色、最後に使う場所の大きさへ縮めます。字や印を重ねるのは、縮めた後です。元の写真には上書きしません。',
    'この写真（貼る）を、ブログの見出し用に直して。順番は、かたむき→切り抜き（16：9）→明るさ→横1,600pxに縮小。1つ終わるごとに、したことを1行で書いて。最後の画素の数と、元の写真を変えていない事を確かめて。'),
  T('たくさんの写真は、3枚で試してから', 'Test on three, then batch', '100枚をいっぺんに直す前に、<b>明るい・暗い・縦向きの3枚</b>で試します。うまくいった決まりだけを、残りに使います。元のフォルダは変えず、新しいフォルダに出し、最後に枚数が合うかを数えます。',
    'フォルダの写真を全部、長い辺1,600pxにします。まず、明るい物・暗い物・縦向きの物を1枚ずつ選んで試し、結果を見せて止まって。私がよいと言ったら残りを。元のフォルダは変えず、出した枚数と、失敗した名前を最後に書いて。'),
] });

/* ================= 写真の注意 ================= */
const SPOT = [['窓の外の停留所', 'みどり公園前', 1, 18, 38, 98, 28, 'place'], ['胸の名札', '名前と組', 1, 150, 118, 60, 26, 'name'], ['机の封筒', 'あて名', 1, 12, 178, 108, 34, 'place'], ['壁のカレンダー', '旅行の日', 1, 236, 12, 76, 62, 'away'], ['画面のメール', '相手の名前', 1, 222, 114, 92, 50, 'other'], ['マグカップ', '無地', 0, 130, 172, 30, 34, ''], ['植木ばち', '花', 0, 124, 106, 24, 46, '']];
NX.add('privacy', { title:'隠したつもりを、確かめる', note:'前からある「写真に入っている情報」は、ファイルの中の話です。ここは、写っている物の話です。', layout:'cards lg', items:[
  demo('載せる前に、本人や場所が分かる物を隠す', 'Hide identifying details',
    `<div class="nx-images-2"><svg class="nx-images-pic" viewBox="0 0 320 220" role="img" aria-label="窓ぎわの机に人がすわる、写真のような絵"><rect width="320" height="220" fill="#e6dfd1"/><rect x="10" y="10" width="112" height="92" fill="#a9ccd8"/><path d="M10 82q30-22 56-8t56-10v38H10z" fill="#7da07f"/><rect x="62" y="62" width="4" height="40" fill="#5d6468"/><rect x="18" y="38" width="98" height="28" rx="3" fill="#fff"/><text x="67" y="57" font-size="15" text-anchor="middle" fill="#1f4d3a">みどり公園前</text><rect x="10" y="10" width="112" height="92" fill="none" stroke="#b49f80" stroke-width="5"/><rect x="236" y="12" width="76" height="62" fill="#fff"/><rect x="236" y="12" width="76" height="14" fill="#b5432f"/><text x="274" y="45" font-size="16" text-anchor="middle" fill="#26272b">15〜18日</text><text x="274" y="66" font-size="16" text-anchor="middle" fill="#b5432f">旅行</text><path d="M126 130h20l-3 22h-14z" fill="#a9603f"/><path d="M136 130q-14-6-10-20 10 4 10 14 0-12 10-16 4 14-10 22z" fill="#4c7a54"/><circle cx="180" cy="74" r="25" fill="#2b2724"/><circle cx="180" cy="80" r="19" fill="#cf9f7d"/><path d="M142 176v-44q0-26 38-26t38 26v44z" fill="#2f4468"/><rect x="150" y="118" width="60" height="26" rx="2" fill="#fff"/><text x="180" y="137" font-size="16" text-anchor="middle" fill="#26272b">3-2 森</text><rect y="168" width="320" height="52" fill="#b48a5e"/><rect x="222" y="114" width="92" height="56" rx="4" fill="#23272c"/><rect x="227" y="119" width="82" height="42" fill="#eef2f4"/><text x="268" y="146" font-size="16" text-anchor="middle" fill="#26272b">森へ：母</text><path d="M132 176h22v28h-22z M154 182q10 8 0 16" fill="#e9eef0" stroke="#8b9598" stroke-width="2"/><rect x="12" y="178" width="108" height="34" fill="#fff"/><text x="66" y="201" font-size="15" text-anchor="middle" fill="#26272b">みどり町1-2-3</text><g class="hd"></g></svg><div><p class="nx-images-cap" style="margin:0 0 6px">押すと、黒く塗りつぶします</p><div class="nx-images-btns bs">${SPOT.map((s, i) => `<button type="button" aria-pressed="false" data-i="${i}">${s[0]}</button>`).join('')}</div></div></div>`,
    (el) => { const on = SPOT.map(() => false); const run = () => { $(el, '.hd').innerHTML = SPOT.map((s, i) => on[i] ? `<rect x="${s[3]}" y="${s[4]}" width="${s[5]}" height="${s[6]}" fill="#111418"/>` : '').join(''); const left = SPOT.filter((s, i) => s[2] && !on[i]), k = new Set(left.map((s) => s[7])), over = SPOT.filter((s, i) => !s[2] && on[i]);
        $$(el, '.bs button').forEach((b, i) => b.setAttribute('aria-pressed', String(on[i])));
        verdict($(el, '.res'), left.length > 2 ? 'bad' : left.length ? 'warn' : 'ok', left.length ? `まだ残っています：<b>${left.map((s) => `${s[0]}（${s[1]}）`).join('、')}</b>。${k.has('place') && k.has('name') ? 'だれが、どのあたりに住んでいるかが、2つ合わせると分かります。' : ''}${k.has('place') && k.has('away') ? '家をるすにする日まで伝わります。' : ''}` : `本人や場所につながる物は、全部隠れました。${over.length ? `${over.map((s) => s[0]).join('・')}は、隠さなくても困りません。` : ''}隠した後の画像を、別の名前で保存してから送ります。`); };
      $$(el, '.bs button').forEach((b) => { b.onclick = () => { const i = +b.dataset.i; on[i] = !on[i]; run(); }; }); run(); },
    '1つずつは小さな手がかりでも、<b>合わせると、人と場所と予定</b>がつながります。左の絵を見て、隠す物を選んでください。撮る前に物をどかすのが、いちばん確かです。友だちや家族が写っている時は、隠すかどうかを本人に聞きます。絵の名前と地名は架空です。',
    'この写真（貼る前に、分かる所は自分で隠した物）を、知らない人が見たら何が分かるかを、「人・場所・予定・仕事や学校」に分けて挙げて。2つ合わせると分かる事も書いて。人の名前を当てたり、場所を調べたりはしないで。', { tags:['体験', '最重要'] }),
  demo('半透明のペンで隠した字は、もどせる', 'See-through marker',
    `<label>ペンの濃さ <span class="la"></span><input type="range" class="a" min="50" max="100" value="92" aria-label="ペンの濃さ"></label><div class="nx-images-2"><div><canvas class="nx-images-pic c1" width="300" height="96" role="img" aria-label="ペンで隠した画像"></canvas><p class="nx-images-cap">送った画像</p></div><div><canvas class="nx-images-pic c2" width="300" height="96" role="img" aria-label="受け取った人が、明るさを変えた画像"></canvas><p class="nx-images-cap">受け取った人が、明るさを変えると</p></div></div>`,
    (el) => { const A = $(el, '.c1').getContext('2d', { willReadFrequently:true }), B = $(el, '.c2').getContext('2d'); const run = () => { const a = lim(val($(el, '.a'), 90), 0, 100) / 100, c = A; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = '#ffffff'; c.fillRect(0, 0, 300, 96); c.fillStyle = '#26272b'; c.font = 'bold 20px sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText('お届け先', 16, 26); c.fillText('みどり町 1-2-3', 16, 66); c.fillStyle = `rgba(14,16,20,${a})`; c.fillRect(8, 46, 200, 40);
        const im = c.getImageData(0, 0, 300, 96), d = im.data; let lo = 255, hi = 0; const each = (f) => { for (let y = 48; y < 84; y++) for (let x = 10; x < 206; x++) f((y * 300 + x) * 4); }; each((i) => { if (d[i] < lo) lo = d[i]; if (d[i] > hi) hi = d[i]; }); const gap = hi - lo; if (gap) each((i) => { d[i] = d[i + 1] = d[i + 2] = (d[i] - lo) / gap * 255; }); B.putImageData(im, 0, 0);
        $(el, '.la').textContent = `${Math.round(a * 100)}%`; verdict($(el, '.res'), gap ? 'bad' : 'ok', gap ? `目では黒く見えても、字の所と紙の所に <b>${gap} 段</b>の色の差が残っています。明るさを変えるだけで、右のように読めます。` : '色の差は 0 です。塗りつぶした所から、字はもどせません。写真として書き出した物を送ります。'); };
      $(el, '.a').oninput = run; run(); },
    'スマホの「マーカー」や「蛍光ペン」は、<b>黒を選んでも、うすく透けて</b>いることがあります。濃さを99%にしても、差が残れば読めてしまいます。隠す時は、四角の図形を<b>100%の濃さ</b>で重ねるか、その部分を切り抜いて捨てます。重ねた図形を動かせる形式のままでは送りません。',
    '人に送る画像の、住所と電話の所を隠したい。使っているのは（スマホ・PCの機種）です。元からあるアプリだけで、透けずに塗りつぶす手順を教えて。送る前に、本当に消えたかを自分で確かめる方法も2つ書いて。'),
] });
NX.add('privacy', { title:'渡す・載せる前の確認', note:'迷った時は、載せない・渡さないを選べます。仕事や学校の写真は、先に決まりを確かめます。', layout:'rows', items:[
  T('AI に渡した写真が、何に使われるか', 'How uploads are used', '個人情報保護委員会は、入力した個人の情報が<b>AI の学習に使われる</b>ことがあると注意を出しています。使うサービスの規約で、「学習に使うか・いつ消えるか・外せるか」を見ます。名簿・診断書・身分証・子どもの写真は、使う前に、代わりの方法が無いかを考えます。',
    'この AI サービスの規約（公式のページの文を貼る）から、「送った画像を学習に使うか・残す期間・使わせない設定・消し方」を抜き出して、文を引いて表にして。書かれていない事は「書かれていない」として。', ['最重要'], { source:[['個人情報保護委員会：生成AIサービスの利用に関する注意喚起等', 'https://www.ppc.go.jp/files/pdf/230602_alert_generative_AI_service.pdf']], checked:DAY }),
  T('位置情報を外してから渡す', 'Remove location before sharing', 'iPhone では、写真を開いて情報のボタンを押し、<b>「情報を調整」→「位置情報を調整」→「位置情報なし」</b>で外せます。カメラが場所を記録しないようにする設定もあります。1枚ずつ外すより、外で見せる写真だけを別のアルバムに分けておくと、忘れにくくなります。',
    'スマホ（機種）で、写真の位置情報を外す手順と、これから撮る写真に場所を残さない設定を、別々に書いて。外したかどうかを、送る前に自分で見て確かめる方法も。公式のヘルプのページの名前も添えて。', null, { source:[['Apple サポート：「写真」で位置情報メタデータを管理する', 'https://support.apple.com/ja-jp/guide/personal-safety/ips0d7a5df82/web']], checked:DAY }),
  T('QRコードとチケットを写さない', 'Codes and tickets', '入場券・搭乗券・荷物の伝票にある <b>QRコードやバーコード</b>には、予約の番号などが入っていることがあります。人の目に読めなくても、機械なら写真から読めます。「うれしい報告」の写真ほど写りこみやすいので、手で持った面を裏にして撮ります。',
    '載せたい写真（コードは自分で塗りつぶした物を貼る）に、ほかに番号や期限が読める所が残っていないかを見て。残っている所を、写真の中の場所で教えて。読み取った番号は、答えに書かないで。'),
  T('集合写真は、載せる場所まで伝えて聞く', 'Consent for group photos', '「写真を撮ってよい」と「ネットに載せてよい」は別の話です。<b>どこに・いつまで・だれが見られるか</b>まで伝えて聞きます。子どもは、保護者にも聞きます。後から「消して」と言われた時に、だれに言えばよいかも書いておくと安心です。',
    '地域の集まりの写真を、会の公開のページに載せます。参加した人に聞くための文を200字で。載せる場所・期間・顔を隠す選び方・後から消したい時の連絡先（　）を入れて。断りやすい言い方にして。'),
  T('人の顔から、名前を調べさせない', "Don't identify strangers", '街で撮った人や、画面に写った知らない人の<b>名前・仕事・住まいを当てさせる</b>頼み方はしません。当たれば、その人の生活をおびやかし、外れれば、無関係な人を巻きこみます。知りたいのが服や道具なら、顔を切り抜いてから、その物だけを聞きます。',
    'この写真（顔は切り抜いた物を貼る）の、かばんの形と作りについて教えて。形の呼び名、素材の見立て、似た形を探すための言葉を5つ。持っている人については、何も書かないで。'),
] });

/* ================= 作る ================= */
const ODD = [['時計', 1, 268, 46, 34, '針が3本あり、「12」が2つある'], ['花びんの影', 1, 128, 150, 26, '光は左の窓から来るのに、影も左へのびている'], ['机の脚', 1, 232, 186, 24, '右の手前の脚が、床まで届いていない'], ['看板の字', 1, 178, 34, 34, '「営業中」のはずが「営業申」になっている'], ['手の指', 1, 48, 166, 28, '指が6本ある'], ['窓の形', 0, 48, 56, 0, 'おかしな所はありません'], ['花の色', 0, 152, 108, 0, 'おかしな所はありません'], ['机の木目', 0, 180, 150, 0, 'おかしな所はありません']];
NX.add('create', { title:'できた画像を点検する', note:'作る時の言葉は<a href="image-prompts.html">画像・イラスト表現辞典</a>へ。ここは、作った後の話です。', layout:'cards lg', items:[
  demo('AI の絵の、おかしい所を探す', 'Spot generation mistakes',
    `<div class="nx-images-2"><svg class="nx-images-pic" viewBox="0 0 320 220" role="img" aria-label="店の中の絵。時計・影・机の脚・看板の字・指に、まちがいがある"><rect width="320" height="220" fill="#efe6d6"/><rect y="176" width="320" height="44" fill="#c7a67f"/><rect x="12" y="16" width="72" height="80" fill="#fbf3cf" stroke="#a88a63" stroke-width="5"/><path d="M48 16v80M12 56h72" stroke="#a88a63" stroke-width="3"/><rect x="138" y="16" width="80" height="34" rx="3" fill="#7a3328"/><text x="178" y="40" font-size="20" text-anchor="middle" fill="#fff">営業申</text><circle cx="268" cy="46" r="29" fill="#fff" stroke="#3c4450" stroke-width="4"/><g font-size="13" text-anchor="middle" fill="#26272b"><text x="268" y="33">12</text><text x="288" y="51">3</text><text x="268" y="70">6</text><text x="250" y="51">12</text></g><path d="M268 46V34M268 46l13 7M268 46l-8 14" stroke="#26272b" stroke-width="2.5" stroke-linecap="round"/><path d="M80 140h172l10 14H70z" fill="#9a6b43"/><path d="M92 146h60M170 149h68" stroke="#7c5333" stroke-width="1.5"/><path d="M78 154h9v54h-9zM112 154h7v34h-7zM205 154h7v34h-7z" fill="#7c5333"/><path d="M236 154h9v30h-9z" fill="#7c5333"/><ellipse cx="128" cy="147" rx="24" ry="4" fill="#5d3e26" opacity=".7"/><path d="M144 146q-6-20 4-26h8q10 6 4 26z" fill="#3f6f8a"/><path d="M152 120v-10" stroke="#4c7a54" stroke-width="2.5"/><g fill="#d06a5a"><circle cx="152" cy="98" r="5"/><circle cx="145" cy="104" r="5"/><circle cx="159" cy="104" r="5"/><circle cx="152" cy="109" r="4"/></g><path d="M0 184q22-14 36-12v28q-18 6-36 4z" fill="#d3a27f"/><g stroke="#d3a27f" stroke-width="5" stroke-linecap="round"><path d="M34 173l22-14M36 178l28-9M37 183l31-4M37 188l31 1M36 193l28 6M34 197l20 10"/></g><g class="mk" fill="none" stroke="#c22a1c" stroke-width="4"></g></svg><div><p class="nx-images-cap" style="margin:0 0 6px">おかしいと思う物を押す</p><div class="nx-images-btns bs">${ODD.map((s, i) => `<button type="button" aria-pressed="false" data-i="${i}">${s[0]}</button>`).join('')}</div></div></div>`,
    (el) => { const on = ODD.map(() => false); let last = -1; const run = () => { $(el, '.mk').innerHTML = ODD.map((s, i) => on[i] && s[1] ? `<circle cx="${s[2]}" cy="${s[3]}" r="${s[4]}"/>` : '').join(''); $$(el, '.bs button').forEach((b, i) => b.setAttribute('aria-pressed', String(on[i])));
        const got = ODD.filter((s, i) => s[1] && on[i]).length, all = ODD.filter((s) => s[1]).length, L = last >= 0 ? ODD[last] : null; verdict($(el, '.res'), !L ? '' : got === all ? 'ok' : on[last] && !L[1] ? 'warn' : '', `${L && on[last] ? `<b>${L[0]}</b>：${L[5]}。` : ''}${got === all ? `${all} つとも見つけました。字・数・光・つながりの順に見ると、早く気づけます。` : `見つけた数は <b>${got} / ${all}</b>。`}`); };
      $$(el, '.bs button').forEach((b) => { b.onclick = () => { last = +b.dataset.i; on[last] = !on[last]; run(); }; }); run(); },
    '作る AI は、全体の雰囲気が上手なので、<b>細かいまちがいを見のがし</b>がちです。見る順番を決めておきます。<b>字</b>（読めるか）→<b>数</b>（指・脚・針）→<b>光と影</b>の向き→<b>つながり</b>（物が宙に浮いていないか）。大きく広げて、すみから見ます。絵は、まちがいをわざと入れて描いた物です。',
    'この画像（貼る）を、使う前に点検して。「字・数（指や脚）・光と影の向き・物のつながり」の順に、おかしい所を場所つきで挙げて。見た目の感想は書かないで。直すか作り直すかは私が決めます。', { tags:['体験', '最重要'] }),
] });
NX.add('create', { title:'使ってよい場面を考える', note:'本物とまちがわれて困る人がいるか、で考えます。', layout:'rows', items:[
  T('本物の写真の代わりにしない', 'Not a substitute for evidence', '売る品物・泊まる部屋・食べ物の量・使った人の声の写真を、<b>AI の画像で置きかえる</b>と、見た人は本物だと思います。雰囲気の挿絵には使えても、「届く物」を見せる所には、実物を撮った写真を使います。迷ったら、画像のすぐ下に「イメージです。AI で作りました」と書きます。',
    'このページ（文と画像の一覧を貼る）で、AI で作った画像を使うと、見る人が実物とまちがえそうな所を挙げて。「実物の写真が要る・説明を付ければよい・そのままでよい」に分けて、理由を1行ずつ書いて。', ['最重要']),
  T('説明の図は、正しいかを元の資料とくらべる', 'Check diagrams against facts', '体のしくみ・機械・地図のような図を画像の AI に作らせると、<b>部品の数やつながりが、それらしいまちがい</b>になります。形が大事な図は、SVG や表で頼むと、1つずつ直せます。使う前に、元の資料と、部品を1つずつ指で追ってくらべます。',
    '「（しくみ）」の説明図を、画像でなく SVG で作って。部品は次の6つだけ（貼る）。つながりは「A→B」の一覧（貼る）のとおりに。字は16px以上。作った後に、部品とつながりが一覧と合っているかを表で見せて。'),
  T('作り直しの回数と、直す所を先に決める', 'Limit the retries', '「もう1枚」を続けると、時間も利用の枠も減り、どれがよかったかも分からなくなります。<b>3回まで</b>と決め、1回に直すのは1つだけにします。3回で近づかなければ、頼み方でなく、作り方（写真を撮る・図にする・素材を探す）を変えます。',
    'この画像（貼る）を、あと3回以内で仕上げたい。使う場所は（　）。直したい所は（　）。1回目に直す1つを選び、理由を書いて。3回で難しそうなら、画像を作る以外の方法を2つ、かかる手間と一緒に挙げて。'),
] });

/* ================= AI に頼む ================= */
NX.add('ai', { before:'よくあるつまずき', title:'画像の頼み方の型', note:'読む・直す・くらべる時に、毎回書いておくと、まちがいに気づきやすくなります。', layout:'rows', items:[
  T('読み取りに付ける、5つの決まり', 'Five rules for reading', '①写真の字のまま ②読めない字は［読めない］ ③自信が無い字に（？） ④合計や行の数を最後に書く ⑤推測は分けて書く。この5つを短い文にして、毎回付けます。とくに②が無いと、AI は<b>前後から考えて、それらしい字でうめて</b>しまいます。',
    'この写真を文字にして。決まり：①写真の字のまま。漢字を直さない ②読めない字は［読めない］ ③自信が無い字のすぐ後に（？） ④最後に、行の数と、金額があれば合計 ⑤言葉の意味や推測は、線を引いた下に分けて書く。', ['最重要']),
  T('2回読ませて、ちがう所だけ見る', 'Read twice and diff', '同じ写真を、<b>別の会話</b>でもう1回読ませ、2つの結果をくらべます。ちがった所が、読みにくい所です。全部を目で見直すより早く終わります。2回とも同じまちがいをすることもあるので、金額・日付・番号は、合っていても元の写真を見ます。',
    '同じ写真を2回読み取った結果AとB（貼る）をくらべて。ちがう所だけを「行・A・B」の表にして。どちらが正しいかは決めないで。私が写真を見て選びます。最後に、同じでも確かめたほうがよい数字の行を挙げて。'),
  T('直す前に、変える所と変えない所を言わせる', 'Confirm the edit plan', '画像を直してもらうと、頼んでいない所（顔・字・背景の物）まで変わることがあります。先に<b>「変える所・変えない所」の一覧</b>を出させ、よければ直してもらいます。できた物は、前の画像と交互に見て、変えない所から確かめます。',
    'この写真（貼る）の、右の電柱だけを消したい。直す前に「変える所・変えない所」を一覧にして、私の返事を待って。直した後は、人の顔・看板の字・空の色が元と同じかを、1つずつ答えて。'),
] });
})();

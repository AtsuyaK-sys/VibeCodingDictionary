/* 画像の読み取り・編集辞典 — B: 直す / 写真の注意 / 作る / AI に頼む */
(function(){
const { $, $$, esc, seg } = KIT;
const { S, C, T, verdict, sorter } = IMX;

/* ================= 4. 直す ================= */
const W = 360, H = 200, K = 2, TAG = { x:58, y:104, w:84, h:26 }, PLATE = { x:238, y:150, w:90, h:24 };
function scene(ctx, css){
  const v = (n, f) => (css.getPropertyValue(n) || '').trim() || f;
  ctx.fillStyle = v('--surface', '#fff'); ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = v('--border-strong', '#b4bbc4'); ctx.fillRect(0, 176, W, 24);
  ctx.fillStyle = '#137687'; ctx.beginPath(); ctx.arc(100, 50, 24, 0, 7); ctx.fill(); ctx.fillRect(66, 78, 68, 98);
  ctx.fillStyle = '#fff'; ctx.fillRect(TAG.x, TAG.y, TAG.w, TAG.h); ctx.strokeStyle = '#333'; ctx.strokeRect(TAG.x, TAG.y, TAG.w, TAG.h);
  ctx.fillStyle = '#111'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('山田 太郎', TAG.x + TAG.w / 2, TAG.y + TAG.h / 2 + 1);
  ctx.fillStyle = '#d63d22'; ctx.beginPath(); ctx.moveTo(224, 86); ctx.lineTo(328, 86); ctx.lineTo(352, 128); ctx.lineTo(352, 172); ctx.lineTo(200, 172); ctx.lineTo(200, 128); ctx.fill(); ctx.fillStyle = '#93c9e8'; ctx.beginPath(); ctx.moveTo(232, 96); ctx.lineTo(320, 96); ctx.lineTo(336, 126); ctx.lineTo(216, 126); ctx.fill();
  ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(232, 172, 13, 0, 7); ctx.arc(330, 172, 13, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(PLATE.x, PLATE.y, PLATE.w, PLATE.h); ctx.strokeStyle = '#2b8a3e'; ctx.lineWidth = 2; ctx.strokeRect(PLATE.x, PLATE.y, PLATE.w, PLATE.h); ctx.lineWidth = 1;
  ctx.fillStyle = '#2b8a3e'; ctx.font = 'bold 13px sans-serif'; ctx.fillText('品川 12-34', PLATE.x + PLATE.w / 2, PLATE.y + PLATE.h / 2 + 1);
}
TABS.push({ id:'edit', label:'直す', icon:'🎨',
  intro:'切り抜き・明るさ・背景を消す・モザイクなど、画像を<b>直す</b>仕事は、AI でとても手軽になりました。人に見せる前に、<b>写っている人や情報を隠す</b>のも大事な直し方です。',
  sections:[
    C('触って理解する', [
      { name:'モザイクで隠す', en:'Pixelate to hide', wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row"><b class="im-k">隠す所</b><span class="s1"></span></div><div class="im-ctl"><b>モザイクの粗さ</b><input type="range" class="bk" min="1" max="30" value="4" aria-label="モザイクの粗さ"><em></em></div><div class="im-cv"><canvas width="720" height="400" aria-label="名札と車の絵に、モザイクをかけた結果"></canvas></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const cv = $(el, 'canvas'), ctx = cv.getContext('2d'); let which = 2;
          const run = () => { const b = +$(el, '.bk').value; ctx.setTransform(K, 0, 0, K, 0, 0); scene(ctx, getComputedStyle(el));
            const rs = which === 0 ? [TAG] : which === 1 ? [PLATE] : [TAG, PLATE];
            if (b >= 30){ ctx.fillStyle = '#222'; rs.forEach(r => ctx.fillRect(r.x, r.y, r.w, r.h)); }
            else if (b > 1){ const img = ctx.getImageData(0, 0, W * K, H * K); rs.forEach(r => IMC.pixelate(img.data, W * K, H * K, { x:r.x * K, y:r.y * K, w:r.w * K, h:r.h * K }, b * K)); ctx.putImageData(img, 0, 0); }
            $(el, '.bk').nextElementSibling.textContent = b >= 30 ? '塗りつぶし' : b === 1 ? 'なし' : b + ' px';
            verdict($(el, '.res'), b === 1 ? 'bad' : b < 8 ? 'warn' : 'ok', b === 1 ? '何も隠れていません。' : b < 8 ? `粗さ ${b} px では、字の形が少し残ります。細かいモザイクは、読めてしまうことがあります。` : b >= 30 ? '✓ 塗りつぶしは、いちばん確実な隠し方です。' : '✓ 字は読めなくなりました。ぼかしより、粗いモザイクか塗りつぶしが確実です。'); };
          $(el, '.bk').oninput = run;
          $(el, '.s1').replaceWith(seg(['名札', 'ナンバー', '両方'], i => { which = i; run(); }).el); },
        desc:'モザイクは、四角ごとに色を平均して、細かい形を消す方法です。<b>四角が小さいと、字の形が残る</b>ので読めてしまうことがあります。大事な情報は、<b>粗いモザイクか塗りつぶし</b>にします。直した画像は、<b>別の名前で保存</b>して、元の画像を送らないように気をつけます。',
        prompt:null },
    ], null, true),
    S('直し方', [
      T('切り抜きと向き', 'Crop & rotate', '見せたい所だけを切り抜くと、余計な物が写らず、読み取りもよくなります。スマホの写真の編集でもできます。', null, ['最重要']),
      T('背景を消す', 'Remove background', '人や物だけを切り抜く機能。商品の写真や、資料の挿絵に使えます。髪の毛などのふちが不自然でないかを見ます。'),
      T('AI で消す・足す', 'Generative edit', '写りこんだ物を消したり、背景を広げたりする機能。報道・記録・証拠になる写真では、<b>事実を変える加工</b>になるので使いません。'),
      T('大きくする', 'Upscale', '小さい画像を AI で大きくすると、元になかった細かい形が作られます。字や顔は、本物とちがう形になることがあります。'),
      T('サイズを小さくする', 'Resize for sharing', 'メールや Web に載せるときは、長い辺を 1,200〜2,000 px くらいに小さくすると、送りやすく表示も速くなります。'),
    ]),
  ]});

/* ================= 5. 写真の注意 ================= */
TABS.push({ id:'privacy', label:'写真の注意', icon:'🛡',
  intro:'写真には、写っている物のほかに、<b>撮った場所や日時</b>などの情報が入っていることがあります。人に送る・SNS に載せる・AI に渡す前に、<b>写っている物</b>と<b>入っている情報</b>の両方を見ます。',
  sections:[
    C('触って理解する', [
      { name:'写真に入っている情報', en:'Photo metadata', wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="im-meta mt"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const keep = { gps:true, time:true, device:true, owner:true };
          $(el, '.mt').innerHTML = `<table><thead><tr><th>入っている情報</th><th>中身（例）</th><th>残す</th></tr></thead><tbody>${IMC.META.map(([k, l, v]) => `<tr><td>${l}</td><td><code>${esc(v)}</code></td><td><input type="checkbox" data-k="${k}" checked aria-label="${l}を残す"></td></tr>`).join('')}</tbody></table>`;
          const run = () => { $$(el, '.mt input').forEach(x => keep[x.dataset.k] = x.checked); const r = IMC.meta(keep);
            verdict($(el, '.res'), r.worst, r.risks.length ? r.risks.map(x => `<b>${x[1]}</b>：${x[4]}`).join('<br>') : '✓ 気をつける情報は外れています。写っている物（名札・窓の景色・制服など）も見直します。'); };
          $$(el, '.mt input').forEach(x => x.onchange = run); run(); },
        desc:'スマホのカメラは、位置情報の設定が入っていると、写真に<b>撮った場所</b>を記録します。共有のときに位置情報を外せるアプリや、SNS が自動で消すこともありますが、<b>送る方法によって残る</b>ことがあります。表の中身は説明のための例です。',
        prompt:null },
    ], null, true),
    S('写っている物に気をつける', [
      T('人の顔と名前', 'People', '人が写った写真を載せたり AI に渡したりするときは、その人の了解を取ります。とくに子どもの写真は気をつけます。', null, ['最重要']),
      T('写りこみ', 'Background details', '名札・制服・住所の分かる看板・窓の外の景色・画面に映ったメールなどから、住んでいる所や個人の情報が分かることがあります。'),
      T('AI に渡す画像', 'Images you upload', '仕事の書類・人の写真・身分証は、会社や学校がその AI に渡してよいと決めているかを確かめます（<a href="ai-daily.html">AIの使い方辞典</a>）。'),
      T('人の作品', 'Others’ works', 'ネットで見つけた画像は、作った人に権利があります。資料に使うときは、使ってよい条件（ライセンス）を確かめます（<a href="licenses.html">著作権・ライセンス・AIのルール辞典</a>）。'),
    ]),
  ]});

/* ================= 6. 作る ================= */
TABS.push({ id:'create', label:'作る', icon:'✨',
  intro:'画像を作る AI には、<b>何を・どんな絵柄で・どんな構図で</b>を具体的に伝えるほど、思った画像に近づきます。作った画像を使うときは、<b>権利</b>と<b>AI で作ったことの表示</b>に気をつけます。',
  sections:[
    C('触って理解する', [
      { name:'画像を作る頼み方', en:'Image prompt', wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="im-two"><div class="im-form fm"></div><pre class="im-out out"></pre></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const ex = { subject:'春の公園で、桜の下でお弁当を食べる家族', style:'やわらかい水彩画', comp:'', light:'', ratio:'', avoid:'' };
          const ph = { subject:'例：春の公園で…', style:'例：水彩画・写真のよう', comp:'例：遠くから全体を', light:'例：朝のやわらかい光', ratio:'例：16:9・正方形', avoid:'例：文字・ロゴ' };
          $(el, '.fm').innerHTML = IMC.PARTS.map(([k, l, need]) => `<label><b>${l}${need ? '<i>必須</i>' : ''}</b><input class="kt-in" data-k="${k}" value="${esc(ex[k])}" placeholder="${esc(ph[k])}"></label>`).join('');
          const run = () => { const p = {}; $$(el, '.fm input').forEach(x => p[x.dataset.k] = x.value); const r = IMC.prompt(p);
            $(el, '.out').textContent = r.prompt || '（「何を」を書くと、ここに頼み方ができます）';
            const need = r.missing.filter(m => m.need), opt = r.missing.filter(m => !m.need);
            verdict($(el, '.res'), need.length ? 'bad' : opt.length > 2 ? 'warn' : 'ok', need.length ? `<b>${need.map(m => m.label).join('・')}</b> を書きます。` : opt.length ? `足すと、思った画像に近づきます：${opt.map(m => m.label).join('・')}` : '✓ 具体的な頼み方です。'); };
          $$(el, '.fm input').forEach(x => x.oninput = run); run(); },
        desc:'<b>何を</b>は必ず、<b>絵柄・構図・光・比</b>を足すほど具体的になります。最後の1文（文字は入れない・実在の人物やほかの作品に似せない）は、どの頼み方にも付けておくと安心です。絵柄・構図・光の言葉は、<a href="image-prompts.html">画像・イラスト表現辞典</a>にたくさん載っています。AI は、画像の中の字をよくまちがえるので、字は後から自分で入れます。',
        prompt:null },
    ], null, true),
    S('作った画像を使うとき', [
      T('権利と使える範囲', 'Rights & terms', '作った画像を商用（チラシ・販売物）に使えるかは、使った AI の利用規約で決まります。AI と著作権の考え方は、文化庁がまとめています。', null, ['最重要']),
      T('実在の人や作品に似せない', 'No look-alikes', '実在の人物の偽の写真や、ほかの作品のキャラクターに似た画像は、人を傷つけたり、権利を侵したりします。'),
      T('AI で作ったことの表示', 'Disclose AI images', '本物の写真とまちがわれる画像には、「AI で作った画像です」と書きます。作り方の記録を画像に付ける <b>C2PA</b>（Content Credentials）という標準や、Google の <b>SynthID</b> のような見えない透かしもあります。'),
      T('作り直しで近づける', 'Iterate', '1回で思った画像になることはまれです。「もっと明るく」「人を2人に」のように、1つずつ直してもらいます。'),
    ]),
  ]});

/* ================= 7. AI に頼む ================= */
const AIQ = [
  ['AI が読み取ったレシートの合計を、写真と見比べずに経費の表に入れた', 1, '数字は読みまちがいがあります。元の写真と見比べ、足し算でも確かめます。'],
  ['友だちの写真を載せる前に、本人に聞いた', 0, '写っている人の了解が先です。'],
  ['AI で作った人物の写真を、「本物の写真」としてチラシに使った', 1, '見る人をまどわせます。AI で作ったことを書きます。'],
  ['名札にモザイクをかけ、別の名前で保存してから送った', 0, '元の画像を送ってしまう事故を防げます。'],
  ['ネットで見つけたイラストを、そのまま会社の資料に使った', 1, '作った人に権利があります。使ってよい条件を確かめます。'],
];
const ERRS = [
  ['字の読み取りがまちがう', '写真がななめ・暗い・小さい。まっすぐ明るく撮り直し、必要な所だけ切り抜いて渡します。'],
  ['表の行や列がずれる', '「表の形で」と頼み、行の数を数えて確かめます。'],
  ['作った画像の字がおかしい', 'AI は画像の中の字が苦手です。字は入れずに作ってもらい、あとで入れます。'],
  ['手や指の形がおかしい', '作る AI がまちがえやすい所です。作り直すか、写らない構図にします。'],
  ['「作れません」と言われる', '実在の人物・暴力・権利のある作品など、作れない内容があります。頼み方の中身を見直します。'],
];
TABS.push({ id:'ai', label:'AI に頼む', icon:'🤖',
  intro:'画像の AI は、<b>読みまちがい</b>・<b>写っている物</b>・<b>作った画像の権利と表示</b>の3つを確かめれば、安心して使えます。',
  sections:[
    C('触って理解する', [
      { name:'その使い方、だいじょうぶ？', en:'Check your use', wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="im-qs qz"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, AIQ, ['だいじょうぶ', '直したほうがよい']),
        desc:'読み取りは<b>元と見比べる</b>、写真は<b>写っている人と情報を確かめる</b>、作った画像は<b>権利と表示を確かめる</b>。この3つを習慣にします。',
        prompt:'この写真（貼る）を SNS に載せたい。写っている物の中で、個人の情報や場所が分かりそうな物があれば、一覧にして。' },
    ], null, true),
    { title:'よくあるつまずき', note:'うまくいかないときは、写真の撮り方と頼み方を見直します。', table:{ head:['出たこと', 'よくある原因と直し方'], rows:ERRS }},
  ]});

VD.annotate(TABS, {
  '権利と使える範囲': { source:[['文化庁：AIと著作権について', 'https://www.bunka.go.jp/seisaku/chosakuken/aiandcopyright.html']], checked:'2026年12月15日' },
  'AI で作ったことの表示': { source:[['C2PA', 'https://c2pa.org/'], ['Google DeepMind：SynthID', 'https://deepmind.google/technologies/synthid/']], checked:'2026年12月15日' },
  '写真に入っている情報': { source:[['Apple：iPhone で写真を表示・共有・プリントする', 'https://support.apple.com/guide/iphone/view-share-and-print-photos-iph3d314a6f/ios']], checked:'2026年12月15日' },
});
})();

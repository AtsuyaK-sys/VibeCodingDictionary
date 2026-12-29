/* image-prompts — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc } = KIT, DAY = '2026年12月29日', copy = (t) => VD.copyText(t);
const T = (name, en, desc, prompt, tags, source, more) => Object.assign({ name, en, desc, prompt, tags }, source ? { source, checked:DAY } : {}, more || {});
/* 出典（全部、公式の説明） */
const SG = ['Google：Gemini API の画像生成', 'https://aistudio.google.com/docs/image-generation'], SO = ['OpenAI：画像生成の説明', 'https://developers.openai.com/api/docs/guides/image-generation'],
  SB = ['Black Forest Labs：FLUX.2 の指示の書き方', 'https://docs.bfl.ai/guides/prompting_guide_flux2'], SQ = ['Qwen-Image-2.1 の配布ページ', 'https://huggingface.co/Qwen/Qwen-Image-2.1'],
  SM = ['Google Merchant Center：商品画像の決まり', 'https://support.google.com/merchants/answer/6324350?hl=ja'], SC = ['消費者庁：優良誤認とは', 'https://www.caa.go.jp/policies/policy/representation/fair_labeling/representation_regulation/misleading_representation/'],
  SK = ['文化庁：AIと著作権について', 'https://www.bunka.go.jp/seisaku/chosakuken/aiandcopyright.html'], SL = ['LINE Creators Market：スタンプの制作ガイドライン', 'https://creator.line.me/ja/guideline/sticker/'],
  SP = ['Google Play：プレビュー アセットの追加', 'https://support.google.com/googleplay/android-developer/answer/9866151?hl=ja'];

/* ---- 見本の部品 ---- */
const CSS = `<style>
.nx-image-prompts-bs{ display:flex; flex-wrap:wrap; gap:6px; }
.nx-image-prompts-bs button, .nx-image-prompts-cp{ min-height:44px; min-width:44px; padding:6px 14px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font:700 13px/1.4 var(--font); cursor:pointer; }
.nx-image-prompts-bs button[aria-pressed=true]{ background:var(--text); border-color:var(--text); color:var(--surface); }
.nx-image-prompts-bs button:focus-visible, .nx-image-prompts-cp:focus-visible, .nx-image-prompts-hit:focus-visible{ outline:3px solid var(--accent); outline-offset:2px; }
.nx-image-prompts-cp{ justify-self:start; align-self:flex-start; }
.nx-image-prompts-pic{ display:block; width:100%; height:auto; border-radius:4px; background:#e9eef1; }
.nx-image-prompts-lab{ font:700 13px/1.5 var(--font); }
.nx-image-prompts-sel{ min-height:44px; width:100%; min-width:0; padding:6px 10px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font:500 14px var(--font); }
.nx-image-prompts-rg{ width:100%; height:44px; margin:0; }
.nx-image-prompts-ck{ display:grid; gap:4px; } .nx-image-prompts-ck label{ display:flex; gap:10px; align-items:center; min-height:44px; padding:4px 10px; background:var(--surface); border-radius:4px; font-size:13.5px; line-height:1.5; cursor:pointer; }
.nx-image-prompts-ck input{ width:20px; height:20px; flex:none; }
.nx-image-prompts-box{ position:relative; }
.nx-image-prompts-hit{ position:absolute; min-width:44px; min-height:44px; transform:translate(-50%, -50%); border:0; border-radius:50%; background:transparent; cursor:pointer; padding:0; }
.nx-image-prompts-hit.on{ box-shadow:0 0 0 3px #b02626, 0 0 0 5px #fff; }
.nx-image-prompts-four{ display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:8px; }
@media (max-width:640px){ .nx-image-prompts-four{ grid-template-columns:repeat(2, minmax(0, 1fr)); } }
</style>`;
// 押すと1つだけ選ばれるボタンの列。片づけの関数を返す
const pick = (box, labels, fn, start = 0) => { box.classList.add('nx-image-prompts-bs'); box.setAttribute('role', 'group'); box.innerHTML = labels.map((l, i) => `<button type="button" aria-pressed="${i === start}">${l}</button>`).join('');
  const on = (e) => { const b = e.target.closest('button'); if (!b) return; const bs = $$(box, 'button'); bs.forEach((x) => x.setAttribute('aria-pressed', x === b)); fn(bs.indexOf(b)); };
  box.addEventListener('click', on); return () => box.removeEventListener('click', on); };
const svg = (w, h, inner, label) => `<svg class="nx-image-prompts-pic" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${inner}</svg>`;
// 人の絵。x は足もとの中心、y は足もと、s は大きさ、d は顔の向き（-1 左・0 正面・1 右）
const man = (x, y, s, o = {}) => { const { coat = '#d6532f', hair = '#2a2f3a', d = 0, leg = '#2e4a86' } = o;
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-13-44h11V0h-13zM2-44h11L15 0H2z" fill="${leg}"/><path d="M-20-92q0-14 14-14H6q14 0 14 14l3 50h-46z" fill="${coat}"/><path d="M-21-90l-7 40M21-90l7 40" stroke="${coat}" stroke-width="9" stroke-linecap="round"/><circle cx="-28.5" cy="-47" r="5" fill="#eebf9f"/><circle cx="28.5" cy="-47" r="5" fill="#eebf9f"/><path d="M-5-112h10v10H-5z" fill="#dda785"/><circle cy="-124" r="17" fill="#f3cbae"/><path d="M-18-122q-2-22 18-22t18 22q-4-10-18-11t-18 11" fill="${hair}"/><circle cx="${-6 + d * 7}" cy="-122" r="2" fill="#2a2f3a"/><circle cx="${6 + d * 7}" cy="-122" r="2" fill="#2a2f3a"/><path d="M${-4 + d * 7}-114q4 3 8 0" fill="none" stroke="#a8553c" stroke-width="1.6" stroke-linecap="round"/></g>`; };
const room = (wall = '#f0e4d2', floor = '#c99a6b') => `<path d="M0 0h320v200H0z" fill="${wall}"/><path d="M0 152h320v48H0z" fill="${floor}"/>`;
const mug = (x, y, s, c = '#2f7d6b') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M26-34h8a12 12 0 0 1 0 24h-8" fill="none" stroke="${c}" stroke-width="6"/><path d="M-26-46h52v34q0 12-12 12h-28q-12 0-12-12z" fill="${c}"/><ellipse cy="-46" rx="26" ry="5" fill="#fff" opacity=".55"/></g>`;

/* ---- 見本1：症状から、直す言葉を引く ---- */
const hand = (n) => `<path d="M0 0h320v200H0z" fill="#dfe8ea"/><g transform="translate(160 182)" fill="#f0c3a3" stroke="#a9694a" stroke-width="2">${Array.from({ length:n }, (_, i) => { const a = (i - (n - 1) / 2) * 13; return `<rect x="-8" y="-138" width="16" height="78" rx="8" transform="rotate(${a} 0 -30)"/>`; }).join('')}<rect x="-9" y="-104" width="18" height="60" rx="9" transform="rotate(62 0 -34)"/><rect x="-34" y="-84" width="68" height="84" rx="24"/></g>`;
const SYM = [
  ['手の指が多い・少ない', hand(5), hand(4), '指が5本多く描かれた手', '親指と4本の指が描かれた手', '右手はマグカップを自然に包むように持つ。指は5本。手元まではっきり見える。', '手をポケットに入れる・物で隠す・腕から上だけの構図にする。直らない所は、手だけを編集で描き直す。'],
  ['言った人数とちがう', room() + man(62, 186, .9, { coat:'#3f7f8c' }) + man(126, 186, .9) + man(192, 186, .9, { coat:'#d9a441' }) + man(258, 186, .9, { coat:'#5b6c9e' }), room() + man(105, 188, 1) + man(215, 188, 1, { coat:'#3f7f8c' }), '4人が並ぶ絵', '2人が並ぶ絵', '画面にいるのは2人だけ。左に赤い上着の男性、右に青緑の上着の女性。ほかに人のいない部屋。', '背景を「誰もいない部屋」と言い切る。人混みや教室など、人が集まる場所の言葉を外す。'],
  ['文字を入れる余白がない', room() + man(160, 250, 1.6), room() + man(250, 192, 1.08, { d:-1 }) + '<path d="M22 40h140v88H22z" fill="none" stroke="#6b5a44" stroke-width="2" stroke-dasharray="7 5"/><text x="92" y="90" text-anchor="middle" font-size="17" font-weight="700" fill="#4a3d2d">ここに文字</text>', '人物が画面いっぱいの絵', '人物が右に寄り、左があいた絵', '人物は画面の右から3分の1の所に立つ。左側の半分は、何も置かない無地の壁。', '横長の比率に変える。先に無地で広い背景だけを作り、あとから人物を足す。'],
  ['頭や足が画面の外に切れる', room() + man(160, 262, 1.35), room() + man(160, 186, .98), '足が画面の外に出た絵', '全身が画面に入った絵', '頭の先からくつの裏まで全身が入る。上と下に、少しずつ余白がある。', '縦長の比率にする。「くつ」「床」の説明を1つずつ足すと、足もとまで描かれやすい。'],
  ['視線の向きがちがう', room() + mug(66, 152, .8) + man(206, 190, 1.05, { d:1 }), room() + mug(66, 152, .8) + man(206, 190, 1.05, { d:-1 }), '机のカップと反対を見る人', '左のカップを見る人', '人物は、画面の左にあるカップを見ている。顔も体も、少し左を向く。', '「見ている物」をはっきり描く。左右は「画面の左」と書き、本人から見た左右と分ける。'],
  ['看板の文字がくずれる', '<path d="M0 0h320v200H0z" fill="#8fb7c4"/><path d="M50 50h220v96H50z" fill="#6b4a2e"/><path d="M62 62h196v72H62z" fill="#f4ead7"/><g stroke="#2a2f3a" stroke-width="5" stroke-linecap="round" fill="none"><path d="M82 82h30M97 76v44M84 104h28M86 118l22-10M128 80l26 4M130 98h24M140 78l-6 40M150 96l4 24M174 80h26v36h-24M178 98h20M186 76v46M218 84l22-6M220 98h24M232 80v40l-14-6"/></g>', '<path d="M0 0h320v200H0z" fill="#8fb7c4"/><path d="M50 50h220v96H50z" fill="#6b4a2e"/><path d="M62 62h196v72H62z" fill="#f4ead7"/><text x="160" y="113" text-anchor="middle" font-size="42" font-weight="900" fill="#2a2f3a">本日開店</text>', '読めない文字の看板', '「本日開店」と読める看板', '木の看板に、太いゴシック体で「本日開店」と4文字だけを書く。ほかの場所に文字は無い。', '文字の無い看板で作り、文字はあとから画像編集やHTMLで載せる。長い文は、はじめからこの方法にする。'],
  ['影の向きがばらばら', room('#d9e6ea', '#b8b09c') + '<ellipse cx="146" cy="176" rx="46" ry="7" fill="#000" opacity=".28"/><ellipse cx="258" cy="176" rx="38" ry="6" fill="#000" opacity=".28"/>' + man(104, 178, .95) + mug(226, 178, 1) , room('#d9e6ea', '#b8b09c') + '<circle cx="24" cy="26" r="13" fill="#f3c64a"/><ellipse cx="146" cy="176" rx="46" ry="7" fill="#000" opacity=".28"/><ellipse cx="266" cy="176" rx="40" ry="6" fill="#000" opacity=".28"/>' + man(104, 178, .95) + mug(226, 178, 1), '光の場所が分からない絵', '左上の光で、影が右にそろった絵', '光は画面の左上から1つだけ。影は、全部の物の右側に短く落ちる。', '「曇りの日のやわらかい光」にして、影そのものを薄くする。合成した物は、最後に光だけを直す指示を出す。'],
  ['頼んでいない物が写る', room() + man(160, 188, 1) + mug(40, 184, .7, '#a2543a') + mug(284, 186, .6, '#7a6aa0') + '<path d="M22 30h52v36H22zM246 24h52v40h-52z" fill="#8d6a48"/><path d="M28 36h40v24H28z" fill="#8fb7c4"/><path d="M252 30h40v28h-40z" fill="#e0b25a"/><path d="M224 200v-26q-14-12 0-26 14 14 0 26" fill="#4f7f4a"/>', room() + man(160, 188, 1), '小物がたくさん写った絵', '人物だけのすっきりした絵', '背景は、無地のベージュの壁と木の床だけ。画面にあるのは人物1人だけ。', '「〜は無し」と書くのをやめ、ある物だけを数えて書く。残った物は、編集で1つずつ消す。'],
];
SYM[0][1] = hand(7);
const DX = { name:'症状から、直す言葉を引く', en:'Symptom → fix finder', h:0, wide:true, tags:['体験','失敗の直し方'],
  desc:'うまくいかない絵には、よくある<b>8つの症状</b>があります。症状を選ぶと、直す前と直したあとの絵、指示に足す文、それでもだめな時の手が出ます。直す文は「〜しないで」ではなく、<b>どう見えてほしいか</b>で書くのがこつです。',
  prompt:'この画像を直して。症状は「文字を入れる余白がない」。人物を画面の右から3分の1の所へ動かし、左側の半分は何も置かない無地の壁にして。人物の顔・服・光の向きは、今のまま変えないで。',
  demo:CSS + '<div class="kt"><label class="nx-image-prompts-lab">どんな症状ですか<select class="nx-image-prompts-sel sy"></select></label><div class="ig-two"><div><div class="pic"></div><div class="tg"></div></div><div><span class="nx-image-prompts-lab">指示に足す文</span><div class="ig-out o1"></div><button type="button" class="nx-image-prompts-cp">この文をコピー</button><div class="kt-verdict o2"></div></div></div></div>',
  init:(root) => { let k = 0, a = 0; const sel = $(root, '.sy'), cp = $(root, '.nx-image-prompts-cp'); sel.innerHTML = SYM.map((s, i) => `<option value="${i}">${s[0]}</option>`).join('');
    const draw = () => { const s = SYM[k]; $(root, '.pic').innerHTML = svg(320, 200, s[1 + a], s[3 + a]); $(root, '.o1').textContent = s[5]; $(root, '.o2').innerHTML = `<b>それでもだめな時</b><br>${s[6]}`; };
    const off = pick($(root, '.tg'), ['直す前', '直したあと'], (i) => { a = i; draw(); }); sel.onchange = () => { k = +sel.value; draw(); }; cp.onclick = () => copy(SYM[k][5]); draw();
    return () => { off(); sel.onchange = cp.onclick = null; }; } };

/* ---- 見本2：文字を置く余白を決める ---- */
const PLACE = [['左', '画面の右から3分の1の所', '左側の半分', [14, 30, 136, 140], [236, 190]], ['右', '画面の左から3分の1の所', '右側の半分', [170, 30, 136, 140], [84, 190]], ['上', '画面の下半分の中央', '上の3分の1', [30, 10, 260, 56], [160, 194]], ['下', '画面の中央より少し上', '下の4分の1', [30, 144, 260, 46], [160, 136]]];
const BACK = [['無地の壁', '#f0e4d2', '何も置かない無地のベージュの壁'], ['青い空', '#bfdcea', '雲の無い、なめらかな青い空'], ['暗い背景', '#2b3440', '濃い紺色の、模様の無い背景']];
const DM = { name:'文字を置く余白から、指示を組み立てる', en:'Copy space builder', h:0, wide:true, tags:['体験','告知','見出し'],
  desc:'見出しや値段を載せる画像は、<b>文字の場所を先に決めてから</b>絵を頼みます。あける側と背景を選ぶと、主役の置き場所まで入った指示文ができます。余白は「あけて」だけでなく、<b>そこに何が見えるか</b>（無地の壁、空など）を書くと伝わります。',
  prompt:'右側の半分をあけた、横長16:9の写真。右側は何も置かない無地のベージュの壁。主役の人物は画面の左から3分の1の所に立ち、少し右を向く。あとで右側に、濃い色の見出しを2行載せる予定。',
  demo:CSS + '<div class="kt"><div class="ig-two"><div><div class="pic"></div></div><div><span class="nx-image-prompts-lab">文字を置く側</span><div class="p1"></div><span class="nx-image-prompts-lab">あけた所の背景</span><div class="p2"></div></div></div><div class="ig-out o"></div><button type="button" class="nx-image-prompts-cp">指示文をコピー</button></div>',
  init:(root) => { let p = 0, b = 0, text = ''; const cp = $(root, '.nx-image-prompts-cp');
    const draw = () => { const P = PLACE[p], B = BACK[b], dark = b === 2, [x, y, w, h] = P[3], s = p < 2 ? 1 : .78, ink = dark ? '#ffffff' : '#1f2328';
      $(root, '.pic').innerHTML = svg(320, 200, `<path d="M0 0h320v200H0z" fill="${B[1]}"/>${man(P[4][0], P[4][1], s, { d:p === 0 ? -1 : p === 1 ? 1 : 0 })}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${ink}" stroke-width="2" stroke-dasharray="7 5"/><text x="${x + w / 2}" y="${y + h / 2 - 2}" text-anchor="middle" font-size="${p < 2 ? 21 : 19}" font-weight="900" fill="${ink}">秋の見学会</text><text x="${x + w / 2}" y="${y + h / 2 + 17}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${ink}">10月の土曜日</text>`, `${P[0]}側に文字の場所をあけた絵`);
      text = `横長16:9の写真。主役の人物は${P[1]}に立つ。${P[2]}は、${B[2]}だけが見える。この場所には、あとで${dark ? '白い' : '濃い色の'}見出しを載せるので、模様・小物・強い影を置かない。画像の中に文字は書かない。`; $(root, '.o').textContent = text; };
    const a = pick($(root, '.p1'), PLACE.map((x) => x[0]), (i) => { p = i; draw(); }), c = pick($(root, '.p2'), BACK.map((x) => x[0]), (i) => { b = i; draw(); }); cp.onclick = () => copy(text); draw(); return () => { a(); c(); cp.onclick = null; }; } };

/* ---- 見本3：作った比率と、使う比率 ---- */
const RT = [['1:1', 1, '正方形の投稿', 2048, 2048], ['4:3', 4 / 3, '資料・スライドの挿絵', 2400, 1792], ['3:4', 3 / 4, '縦長の投稿・チラシ', 1792, 2400], ['16:9', 16 / 9, 'サイトの見出し・動画の表紙', 2752, 1536], ['9:16', 9 / 16, 'スマホの縦画面いっぱい', 1536, 2752]];
const DR = { name:'縦横比を切り直すと、どれだけ残るか', en:'Aspect ratio crop checker', h:0, wide:true, tags:['体験','縦横比'],
  desc:'正方形で作った絵を横長の枠に入れると、<b>上と下が切れます</b>。作った比率と使う比率を選ぶと、残る広さが出ます。使う場所が決まっていれば、<b>はじめからその比率で作る</b>のが近道です。下の大きさは Qwen-Image-2.1 の公式の例で、ほかのAIでは数が変わります。',
  prompt:'同じ場面で、縦横比だけを変えた画像を3枚作って。16:9（サイトの見出し）、1:1（正方形の投稿）、9:16（スマホの縦画面）。切り抜きではなく、それぞれの比率に合わせて、人物の位置と余白を決め直して。',
  source:[SQ], checked:DAY,
  demo:CSS + '<div class="kt"><div class="ig-two"><div><div class="pic"></div></div><div><label class="nx-image-prompts-lab">作った比率<select class="nx-image-prompts-sel a"></select></label><label class="nx-image-prompts-lab">使う場所の比率<select class="nx-image-prompts-sel b"></select></label><div class="kt-verdict v"></div></div></div></div>',
  init:(root) => { const A = $(root, '.a'), B = $(root, '.b'); A.innerHTML = RT.map((r, i) => `<option value="${i}"${i ? '' : ' selected'}>${r[0]}</option>`).join(''); B.innerHTML = RT.map((r, i) => `<option value="${i}"${i === 3 ? ' selected' : ''}>${r[0]}（${r[2]}）</option>`).join('');
    const draw = () => { const a = RT[+A.value], b = RT[+B.value], H = 200, W0 = 300, w = Math.min(W0, H * a[1]), h = w / a[1], x = (320 - w) / 2, y = (210 - h) / 2, cw = b[1] > a[1] ? w : h * b[1], ch = b[1] > a[1] ? w / b[1] : h, cx = 160 - cw / 2, cy = 105 - ch / 2, keep = Math.round(cw * ch / (w * h) * 100), s = Math.min(h / 175, w / 130);
      const art = `<path d="M${x} ${y}h${w}v${h}H${x}z" fill="#bfdcea"/><path d="M${x} ${y + h * .72}h${w}v${h * .28}H${x}z" fill="#8bae62"/><circle cx="${x + w * .82}" cy="${y + h * .16}" r="${Math.min(w, h) * .07}" fill="#f3c64a"/>${man(160, y + h * .95, s)}`;
      $(root, '.pic').innerHTML = svg(320, 210, `<path d="M0 0h320v210H0z" fill="#e9eef1"/>${art}<path fill-rule="evenodd" d="M${x} ${y}h${w}v${h}H${x}zM${cx} ${cy}v${ch}h${cw}v${-ch}z" fill="#1f2328" opacity=".72"/><rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" fill="none" stroke="#c2272d" stroke-width="3"/>`, `${a[0]}の絵を${b[0]}に切ると${keep}%が残る`);
      const v = $(root, '.v'); v.className = 'kt-verdict v ' + (keep > 95 ? 'ok' : keep > 70 ? 'warn' : 'bad'); v.innerHTML = keep > 95 ? `<b>そのまま使えます。</b><br>${b[0]} の大きさの例：${b[3]}×${b[4]}` : `<b>残るのは ${keep}%。</b>赤い枠の外が切れます。<br>${b[0]} で作り直すなら、大きさの例は ${b[3]}×${b[4]}。`; };
    A.onchange = B.onchange = draw; draw(); return () => { A.onchange = B.onchange = null; }; } };

/* ---- 見本4：編集のあと、頼んでいない変化をさがす ---- */
const deskPic = (n) => { const wall = n ? '#cfe0d6' : '#f0e4d2', cur = n ? '#5b6c9e' : '#d98f5c', t = n ? [8, -9] : [0, -13], leaf = n ? 3 : 5;
  return `<path d="M0 0h320v200H0z" fill="${wall}"/><path d="M0 150h320v50H0z" fill="#a9764a"/><path d="M26 24h92v84H26z" fill="#fff"/><path d="M32 30h80v72H32z" fill="#a9d3e6"/><path d="M70 30h4v72h-4z" fill="#fff"/><path d="M20 18h26q4 48-10 96H20zM124 18H98q-4 48 10 96h16z" fill="${cur}"/>
  <circle cx="186" cy="52" r="26" fill="#fff" stroke="#2a2f3a" stroke-width="5"/><path d="M186 52l${t[0]} ${t[1]}M186 52v-18" stroke="#2a2f3a" stroke-width="4" stroke-linecap="round"/>
  <g transform="translate(150 158)${n ? ' scale(-1 1)' : ''}">${mug(0, 0, .85, '#b5422c')}</g>
  <g transform="translate(262 160)"><g fill="#4f7f4a">${Array.from({ length:leaf }, (_, i) => `<ellipse cy="-58" rx="8" ry="26" transform="rotate(${(i - (leaf - 1) / 2) * 30} 0 -34)"/>`).join('')}</g><path d="M-18-36h36l-5 36h-26z" fill="#d6a15a"/></g>`; };
const DIFF = [['カーテンの色', 30, 34], ['時計の針の時刻', 58, 26], ['カップの取っ手の向き', 47, 71], ['植物の葉の数', 82, 52]];
const DD = { name:'頼んでいない変化をさがす', en:'Spot the unwanted edits', h:0, wide:true, tags:['体験','編集','確かめ方'],
  desc:'「壁の色だけ変えて」と頼んでも、ほかの所まで変わる事があります。右の絵には、<b>頼んでいない変化が4つ</b>。見つけて押すと、次に渡す「元のままにする物」の指示文になります。編集のたびに、元の絵とならべて見るのが確かめ方の基本です。',
  prompt:'元の画像から、壁の色だけを薄い緑に変えて。カーテンの色、時計の針の時刻、カップの取っ手の向き、植物の葉の数、光と影、構図は、元の画像とまったく同じにして。',
  source:[SO, SG], checked:DAY,
  demo:CSS + `<div class="kt"><p class="nx-image-prompts-lab" style="margin:0">頼んだ事：「壁の色だけを、薄い緑に変えて」</p><div class="ig-two"><div><span class="nx-image-prompts-lab">元の絵</span>${svg(320, 200, deskPic(0), '元の絵：だいだいのカーテン、時計、取っ手が右のカップ、葉が5枚の植物')}</div><div><span class="nx-image-prompts-lab">編集のあと（ちがう所を押す）</span><div class="nx-image-prompts-box">${svg(320, 200, deskPic(1), '編集のあとの絵')}${DIFF.map((d, i) => `<button type="button" class="nx-image-prompts-hit" data-i="${i}" style="left:${d[1]}%;top:${d[2]}%" aria-label="あやしい所 ${i + 1}" aria-pressed="false"></button>`).join('')}</div></div></div><div class="kt-verdict v" aria-live="polite"></div><button type="button" class="nx-image-prompts-cp">答えを全部見る</button></div>`,
  init:(root) => { const hit = $$(root, '.nx-image-prompts-hit'), v = $(root, '.v'), cp = $(root, '.nx-image-prompts-cp'), got = new Set();
    const draw = () => { hit.forEach((b, i) => { b.classList.toggle('on', got.has(i)); b.setAttribute('aria-pressed', got.has(i)); }); const l = [...got].sort().map((i) => DIFF[i][0]); v.className = 'kt-verdict v ' + (l.length === 4 ? 'ok' : ''); v.innerHTML = l.length ? `<b>${l.length} / 4 見つけました。</b><br>次に渡す文：「${l.join('、')}は、元の画像と同じに戻して。壁の色は今のまま。」` : '左の絵とくらべて、ちがう所を押してください。壁の色は頼んだ変化なので、数えません。'; };
    const on = (e) => { got.add(+e.currentTarget.dataset.i); draw(); }; hit.forEach((b) => b.addEventListener('click', on)); cp.onclick = () => { DIFF.forEach((_, i) => got.add(i)); draw(); }; draw(); return () => { hit.forEach((b) => b.removeEventListener('click', on)); cp.onclick = null; }; } };

/* ---- 見本5：商品の大きさ ---- */
const DP = { name:'商品写真の大きさを合わせる', en:'Product size in frame', h:0, wide:true, tags:['体験','商品','EC'],
  desc:'商品の一覧に出す写真は、<b>商品が小さすぎても、枠いっぱいでも</b>見づらくなります。Google の商品の一覧（Merchant Center）では、商品が画像全体の<b>75〜90%</b>を占めるように、と案内しています。つまみを動かして、ちょうどよい大きさを目で覚えます。見本は、横幅の割合で数えています。',
  prompt:'白いマグカップの商品写真を作り直して。正方形1:1、2048×2048。カップは中央に1つ、取っ手まで入れて画像の80%くらいの大きさ。まわりに均等な余白。背景は明るい灰色の無地。文字・ロゴ・枠・透かしは入れない。',
  source:[SM], checked:DAY,
  demo:CSS + '<div class="kt"><div class="ig-two"><div><div class="pic"></div></div><div><label class="nx-image-prompts-lab">商品の大きさ <b class="n"></b><input type="range" class="nx-image-prompts-rg r" min="30" max="110" value="45"></label><div class="kt-verdict v" aria-live="polite"></div></div></div></div>',
  init:(root) => { const r = $(root, '.r'); const draw = () => { const n = +r.value, s = n * 2 / 72, v = $(root, '.v'), ok = n >= 75 && n <= 90; $(root, '.n').textContent = n + '%';
      $(root, '.pic').innerHTML = `<svg class="nx-image-prompts-pic" style="max-width:280px;margin:auto" viewBox="0 0 200 200" role="img" aria-label="商品が画像の幅の${n}%を占める写真"><path d="M0 0h200v200H0z" fill="#e3e7ea"/><ellipse cx="${100 - 8 * s}" cy="${100 + 24 * s}" rx="${30 * s}" ry="${4 * s}" fill="#000" opacity=".16"/>${mug(100 - 9.5 * s, 100 + 24 * s, s, '#fafafa')}<rect x="10" y="10" width="180" height="180" fill="none" stroke="#c2272d" stroke-width="1.6" stroke-dasharray="6 4"/><rect x="25" y="25" width="150" height="150" fill="none" stroke="#1f5f8a" stroke-width="1.6" stroke-dasharray="6 4"/></svg>`;
      v.className = 'kt-verdict v ' + (ok ? 'ok' : n > 100 ? 'bad' : 'warn'); v.innerHTML = ok ? '<b>ちょうどよい大きさ。</b>一覧で小さく出ても、何の商品か分かります。' : n > 100 ? '<b>商品が切れています。</b>「取っ手まで全部入れる」と書き足します。' : n > 90 ? '<b>少し窮屈です。</b>「まわりに均等な余白」と書き足します。' : '<b>小さすぎます。</b>「画像の80%くらいの大きさ」と書き足します。'; v.innerHTML += '<br>青い線が75%、赤い線が90%。'; };
    r.oninput = draw; draw(); return () => { r.oninput = null; }; } };

/* ---- 見本6：シリーズの共通ルール ---- */
const LOOK = [['細い線と、うすい色', { sw:1.6, f:.35 }, '細い均一な線、うすい色の塗り'], ['太い線と、はっきりした色', { sw:5, f:1 }, '太い均一な線、はっきりした平らな塗り'], ['線なしの平らな塗り', { sw:0, f:1 }, '輪郭線なし、平らな塗りだけ']], PAL = [['青と黄', ['#2f6690', '#e9b949', '#e8f0f4']], ['緑と桃', ['#3f7f5f', '#e08e8e', '#eef3ea']], ['紺と朱', ['#2b3a67', '#d1603d', '#f3ece2']]];
const OBJ = [['相談する', (a, b) => `<path d="M18 26h42q6 0 6 6v20q0 6-6 6H38L26 70V58h-8q-6 0-6-6V32q0-6 6-6z" fill="${a}"/><path d="M52 46h30q6 0 6 6v18q0 6-6 6h-4v11L67 76H52q-6 0-6-6V52q0-6 6-6z" fill="${b}"/>`], ['書類を出す', (a, b) => `<path d="M26 16h34l16 16v52H26z" fill="${a}"/><path d="M60 16v16h16z" fill="${b}"/><path d="M36 46h30v7H36zM36 60h30v7H36z" fill="${b}"/>`], ['日を決める', (a, b) => `<path d="M16 24h68v58H16z" fill="${a}"/><path d="M16 24h68v15H16z" fill="${b}"/><path d="M42 50h18v18H42z" fill="${b}"/>`], ['始める', (a, b) => `<path d="M24 84V16h8v68z" fill="${a}"/><path d="M32 20h48L68 38l12 18H32z" fill="${b}"/>`]];
const DS = { name:'挿絵をそろえる「共通ルール文」', en:'Shared style block', h:0, wide:true, tags:['体験','資料','シリーズ'],
  desc:'資料やサイトの挿絵は、1枚ずつ頼むと絵柄がばらばらになります。<b>画風・線・色・背景を書いた文を1つ作り</b>、毎回そのまま貼って、変わる所（何の絵か）だけを差し替えます。選ぶと、4枚の見た目と、そのまま使える文が変わります。',
  prompt:'次の共通ルールで、挿絵を4枚作って。共通：正方形、輪郭線なしの平らな塗り、色は #2b3a67 と #d1603d の2色、背景は #f3ece2 の無地、主役は中央に1つ、影なし、文字なし。変わる所：①相談する ②書類を出す ③日を決める ④始める。1枚目ができたら見せて。合格したら、それを参考画像にして残りを作って。',
  demo:CSS + '<div class="kt"><div class="nx-image-prompts-four g"></div><span class="nx-image-prompts-lab">線と塗り</span><div class="p1"></div><span class="nx-image-prompts-lab">色</span><div class="p2"></div><div class="ig-out o"></div><button type="button" class="nx-image-prompts-cp">共通ルール文をコピー</button></div>',
  init:(root) => { let l = 1, c = 0, text = ''; const cp = $(root, '.nx-image-prompts-cp');
    const draw = () => { const L = LOOK[l], P = PAL[c][1]; $(root, '.g').innerHTML = OBJ.map((o) => `<svg class="nx-image-prompts-pic" viewBox="0 0 100 100" role="img" aria-label="${o[0]}の挿絵"><path d="M0 0h100v100H0z" fill="${P[2]}"/><g fill-opacity="${L[1].f}" stroke="#22303c" stroke-width="${L[1].sw}" stroke-linejoin="round" stroke-opacity="${L[1].sw ? 1 : 0}">${o[1](P[0], P[1])}</g></svg>`).join('');
      text = `【共通ルール】正方形1:1の挿絵。${L[2]}。使う色は ${P[0]} と ${P[1]}、背景は ${P[2]} の無地。主役は中央に1つ、まわりに同じ広さの余白。影・文字・細かい模様は無し。\n【この絵で変わる所】「${OBJ[0][0]}」を表す絵：（ここだけ差し替える）`; $(root, '.o').textContent = text; };
    const a = pick($(root, '.p1'), LOOK.map((x) => x[0]), (i) => { l = i; draw(); }, 1), b = pick($(root, '.p2'), PAL.map((x) => x[0]), (i) => { c = i; draw(); }); cp.onclick = () => copy(text); draw(); return () => { a(); b(); cp.onclick = null; }; } };

/* ---- 見本7：公開の前の確かめ ---- */
const USE = [['人物の写真', ['手の指の数と、物の持ち方が自然', '左右の目・耳・メガネがそろっている', '背景の人の顔や体がくずれていない', '実在の人に似すぎていない']], ['文字入りの画像', ['1文字ずつ声に出して読んだ', '日付・値段・店の名前が正しい', '小さく表示しても見出しが読める', '頼んでいない文字がほかに無い']], ['商品の写真', ['色・形・部品の数が、実物と同じ', '付いていない物を写していない', '商品の全体が枠に入っている', '値段や宣伝の文字を重ねていない']], ['資料の図', ['矢印の向きと順番が正しい', '数・目もり・地図の形が正しい', '1枚で言いたい事が1つ', '白黒で印刷しても区別できる']]];
const DQ = { name:'公開の前の、目で見る確かめ', en:'Image review checklist', h:0, wide:true, tags:['体験','確かめ方','公開前'],
  desc:'生成した絵は、ぱっと見がきれいでも、<b>細かい所がまちがっている</b>事があります。種類を選んで1つずつ見ると、まだ終わっていない所が「直しの頼み文」になります。画像を<b>2倍に大きくして、すみから順に</b>見るのがこつです。',
  prompt:'この画像を、公開する前の目で調べて。①手・目・耳の数 ②文字のまちがい ③影の向き ④背景の人や物のくずれ ⑤頼んでいない物、の順に見て、見つけた場所を「右上」「中央の左」のように書いて。問題が無い所も「無し」と書いて。直すのは、表にして見せたあとにして。',
  demo:CSS + '<div class="kt"><div class="p"></div><div class="nx-image-prompts-ck c"></div><div class="kt-verdict v" aria-live="polite"></div></div>',
  init:(root) => { let k = 0; const c = $(root, '.c'), v = $(root, '.v'); const run = () => { const bs = $$(c, 'input'), left = USE[k][1].filter((_, i) => !bs[i].checked); v.className = 'kt-verdict v ' + (left.length ? '' : 'ok'); v.innerHTML = left.length ? `<b>あと ${left.length} つ。</b><br>頼み文：「次の点を調べて、だめな所だけ直して。${left.join('／')}。ほかは変えないで。」` : '<b>全部見ました。</b>元の指示文と、作った日を残してから公開します。'; };
    const draw = () => { c.innerHTML = USE[k][1].map((t) => `<label><input type="checkbox">${t}</label>`).join(''); run(); }; const off = pick($(root, '.p'), USE.map((u) => u[0]), (i) => { k = i; draw(); }); c.addEventListener('change', run); draw(); return () => { off(); c.removeEventListener('change', run); }; } };

NX.into('quality', '触って理解する', [DX, DQ]);
NX.into('camera', '触って理解する', [DM, DR]);
NX.into('edit', '触って理解する', [DD]);
NX.into('templates', '触って理解する', [DP, DS]);

/* ================= 仕事で使う画像 ================= */
NX.add('templates', { before:'Web・アプリで使う作例（12種）', title:'仕事で使う画像の頼み方', note:'使う場所の決まりと、見る人に誤解させないための注意まで入れた指示例です。<b>（ ）の中を自分の内容に差し替えて</b>使います。', items:[
  T('商品一覧の1枚目の写真', 'Main product image', '一覧で商品を見分けるための写真。<b>商品だけを大きく、文字やロゴを重ねずに</b>写す。Google の商品の一覧では、値段・宣伝の言葉・透かしを重ねた画像は使えない。2027年1月31日からは、500×500ピクセル以上の決まりも始まる。AIで作った画像には、AIで作った事を示す情報を残す決まりもある。', '（白い陶器のマグカップ）の商品写真。正方形1:1。商品は中央に1つ、画像の80%くらいの大きさで、全体が切れずに入る。背景は明るい灰色の無地。左上からのやわらかい光で、下に薄い影。文字・値段・ロゴ・枠・小物は入れない。', ['EC','商品'], [SM]),
  T('商品を使っている場面の写真', 'Lifestyle product shot', '大きさや使い方を伝える2枚目以降の写真。人の手・机・部屋を入れて、<b>実物の大きさが分かる物</b>をそばに置く。渡した実物の写真を元にして、背景だけを作らせると、色や形が変わりにくい。', '添付した（木の弁当箱）の写真を使って。弁当箱の色・木目・ふたの形・大きさの比率は、写真のまま変えない。まわりだけを、朝の台所の木のテーブルに変える。横に、ふつうの大きさのはしと湯のみを1つずつ置く。光は左の窓から。', ['EC','商品','編集']),
  T('お品書きの料理写真', 'Menu photo', '料理の写真は、見た人が「この量・この具が出てくる」と受け取る。実物より著しく良く見せる表示は、景品表示法の<b>優良誤認</b>になるおそれがある。AIに料理を1から描かせず、<b>実際に出す料理の写真</b>の明るさと背景だけを直す。', '添付した（日替わり定食）の写真を直して。変えるのは、明るさ、色かぶり、机の上のごみだけ。料理の量・具の数と大きさ・器・盛り付けは、写真とまったく同じにする。直した所を最後に箇条書きで教えて。', ['飲食店','注意'], [SC]),
  T('求人・採用ページの挿絵', 'Recruitment illustration', '写真のように作ると、<b>実在の職場や社員に見えて</b>誤解される。人を出すなら、絵だと分かる画風にし、「イメージ」と近くに書く。実際の職場は、本物の写真で見せる。', '採用ページの挿絵。3人が大きな机で図面を見て話し合う場面。写真風にはせず、平らな塗りのイラストにする。年代・髪型・服装を1人ずつ変える。制服・社名・ロゴ・文字は描かない。右側3分の1は無地の明るい青にして、見出しの場所をあける。横長16:9。', ['採用','注意']),
  T('スライドの挿絵', 'Slide illustration', '1枚のスライドに、絵で伝える事は1つ。<b>主役を1つ、背景は無地、文字は無し</b>で作り、言葉はスライドの側で書く。あとで直せるし、読み上げにも使える。背景色をスライドの色に合わせると、切り抜かなくて済む。', 'スライドに置く挿絵。「（問い合わせが1つの窓口に集まる）」を表す。3方向から来た封筒が、中央の1つの箱に入る絵。平らな塗り、色は紺と朱の2色だけ、背景は #ffffff の無地。文字・人物・影は無し。正方形1:1。', ['資料','図解']),
  T('手順を説明する絵（文字なし）', 'Step-by-step pictures', '作業の順番を、絵を並べて伝える。画像の中に番号や説明を書かせると直せなくなるので、<b>絵だけを1枚ずつ作り</b>、番号と説明はページや資料の側で付ける。全部の絵で、見る角度と手の大きさをそろえる。', '（植木ばちの植えかえ）の手順の絵を4枚作って。①古いはちから出す ②根の土を落とす ③新しいはちに置く ④土と水を入れる。4枚とも、斜め上から見た同じ角度、同じ机、同じ手の大きさ、同じ緑のはち。番号・矢印・文字は入れない。', ['説明書','シリーズ']),
  T('アプリのアイコンの下書き', 'App icon draft', '画像生成は<b>形の案を出す所まで</b>に使い、本番の絵は図形（SVG）で描き直すと、小さくしてもぼやけない。Google Play のアイコンは 512×512 ピクセルの PNG。生成した絵は、48ピクセルくらいに小さくして、形が分かるかを見る。', '（読書の記録アプリ）のアイコンの案を4つ。どれも正方形、モチーフは1つだけ、色は2色、文字なし、影なし。4つは「しおり」「開いた本」「ページの角」「本と時計」で、形をはっきり変える。それぞれ、48ピクセルに縮めた姿も横に並べて。', ['アイコン','案出し'], [SP]),
  T('メッセージ用スタンプの原画', 'Messaging sticker art', '小さく表示されるので、<b>表情と動きは1つ、線は太く、背景は透明</b>にする。LINE のスタンプは、1枚が最大で横370×縦320ピクセルの PNG、背景は透過、絵のまわりに10ピクセルくらいの余白、という決まり。出す先の決まりを先に読む。', '丸いペンギンのスタンプの原画。「ありがとう」の気持ちで、両手を合わせておじぎをしている。太い輪郭線、体は紺と白、ほおは桃色。全身が入り、まわりに余白。背景は透明。文字は入れない。横37：縦32に近い横長で。', ['スタンプ','透明'], [SL]),
  T('告知ポスターの背景', 'Poster background', '日時や場所は、まちがえると困る情報。<b>AIには背景だけを頼み</b>、文字は編集ソフトやHTMLで載せる。同じ背景で、来月の日付に差し替えられるのも利点。', '（地域の清掃活動）のポスターの背景。縦長2:3。下の3分の1に、河原の草と、ほうき・軍手・ごみ袋を並べる。上の3分の2は、雲の無い明るい空だけ。朝の光。人物・文字・数字は入れない。上には、あとで濃い紺色の文字を載せる。', ['告知','印刷','余白']),
  T('空っぽの画面・エラー画面の挿絵', 'Empty state illustration', 'データが1件も無い時や、つながらない時に出す小さな絵。<b>次にする事が主役</b>なので、絵は小さく、色は少なくする。泣き顔や壊れた物は、使う人の失敗のように見えるので避ける。', 'メモアプリで、メモが1件も無い時に出す挿絵。白い紙が1枚と、上に置いた鉛筆だけ。細い均一な線、色は灰色と青の2色。背景は透明。文字・人物・泣き顔は無し。240×160ピクセルで表示しても分かる単純さで。', ['アプリ','透明']),
  T('くり返しても継ぎ目の見えない模様', 'Seamless pattern tile', 'ページの背景や包み紙に使う、<b>並べてもつながる</b>四角い絵。「継ぎ目なし」と書いても、はしがずれる事が多い。できた絵を縦横2枚ずつ並べた画像を作らせて、線がつながっているかを見る。', '継ぎ目なく並べられる模様の1枚。正方形。クリーム色の地に、小さな木の葉と木の実を、同じ大きさでまばらに散らす。色は緑・茶・クリームの3色。上のはしと下のはし、左のはしと右のはしがつながるように。できたら、縦2枚×横2枚に並べた確認用の画像も見せて。', ['背景','素材']),
  T('画像生成に頼まない方がよい図', 'When not to use image AI', '<b>グラフ・地図・路線図・配線図・人体の図・組み立て図</b>は、もっともらしいまちがいが入りやすい。数や位置が決まっている図は、データからコード（SVG やグラフの部品）で描かせると、直せて、確かめられる。画像生成は、雰囲気を伝える絵に使う。', 'この表（貼り付け）を棒グラフにして。画像生成は使わず、SVGのコードで描いて。たての目もりは0から始め、棒の上に数を書く。最後に、表の数と棒の数を1つずつ照らし合わせた結果を見せて。', ['図解','注意'], null, { links:[['グラフ・データの見せ方', 'dataviz.html']] }),
] });

/* ================= 場面の組み立て ================= */
NX.add('start', { title:'場面を組み立てる頼み方', note:'言葉を増やす前に、<b>書く順番と分け方</b>を整えると、同じ言葉でも伝わり方が変わります。', items:[
  T('使い道を、はじめに書く', 'State the purpose first', '「何に使う絵か」を最初の1文に書く。Google の説明でも、<b>目的と場面を伝える</b>と結果に反映される、としている。「ロゴ」より「小さな石けん店のロゴ」の方が、色や形の方向が決まる。', '（小さな石けん店の、開店のお知らせ）に使う絵。見る人は近所の30〜50代。手に取って読む、はがきの大きさ。やさしく清潔な印象にしたい。この目的に合う絵の案を、言葉で3つ出して。選んでから画像を作って。', ['基本'], [SG]),
  T('大事な物から順に書く', 'Most important first', '文の<b>前の方にある物ほど、重く見る</b>モデルがある。FLUX.2 の説明では、主役→動き→画風→場面→細かい事、の順をすすめている。主役が埋もれる時は、言葉を足す前に、順番を入れかえる。', 'この指示文（貼り付け）を、「主役→していること→画風→場所と光→細かい物」の順に並べかえて。言葉は足さない。同じ意味の言葉が2回出ていたら1つにして、消した物を教えて。', ['基本','文の順番'], [SB]),
  T('手前・まん中・奥の3つに分ける', 'Foreground / midground / background', '奥行きのある絵は、<b>手前・まん中・奥に何があるか</b>を1文ずつ書く。主役はまん中に置き、手前にぼけた物を1つ入れると、のぞきこむような深さが出る。平らな絵になる時に効く。', '山小屋の朝の写真。手前：ぼけたコーヒーポットのふち。まん中：窓辺のいすに座り、毛布をかけて本を読む女性。奥：窓の外に、霧がかかった針葉樹の森。ピントはまん中の女性だけに合わせる。', ['構図','奥行き']),
  T('込み入った場面は、順番に描かせる', 'Step-by-step scene', '物が多い場面は、<b>「はじめに背景、次に手前、最後に主役」</b>と手順で書く。Google も、要素が多い時の書き方としてすすめている。1回で描けない時は、背景だけの絵を作り、それを渡して1つずつ足す。', 'はじめに、夕方の古い図書館を描く。高い本だなと、左の大きな窓。次に、手前に丸い木の机と、開いた地図を置く。最後に、机の横に、ランプを持って立つ探検家を1人描く。光はランプと窓の2つだけ。', ['手順','複雑な場面'], [SG]),
  T('色は「どの物が何色か」で書く', 'Bind colors to objects', '使う色を並べるだけだと、色が別の物に付く。<b>「カップは #2f6690」のように、物と色の番号を1組にする</b>。FLUX.2 の説明でも、色の番号は物と結び付けて書くと案内している。番号は近い色になるだけの事もあるので、できた絵の色を測る。', '朝食の写真。カップは #2f6690 の青、皿は白、ナプキンは #e9b949 の黄色、机は明るい木。この4つのほかに、強い色の物は置かない。できたら、カップとナプキンの色を画像から読み取り、指定した番号との差を教えて。', ['色','ブランド'], [SB]),
  T('決まった形（JSON）で渡す', 'Structured JSON prompt', '同じ形の絵を何枚も作る時は、項目ごとに分けた<b>JSON</b>で渡すと、差し替える所がはっきりする。FLUX.2 は、JSONの指示も文章の指示も読める、と説明している。1枚だけなら、ふつうの文章で足りる。', 'この指示文を、scene・subjects・style・colors・lighting・camera の6項目のJSONに直して。文章に無い事は足さず、空の項目は null にして。次に、subjects だけを差し替えて、同じ雰囲気の指示を5つ作って。', ['シリーズ','自動化'], [SB], { code:'{\n  "scene": "朝の台所",\n  "subjects": ["青いマグカップ", "丸いパン"],\n  "style": "自然な写真",\n  "colors": ["#2f6690", "#e9b949"],\n  "lighting": "左の窓からのやわらかい光",\n  "camera": "斜め上から"\n}', codeLabel:'JSON' }),
  T('参考の画像に、役目を1つずつ付ける', 'Give each reference a role', '参考の画像を渡す時は、<b>「1枚目は人物、2枚目は服、3枚目は背景」</b>と役目を書く。書かないと、背景や光まで混ざる。渡せる枚数はモデルで違い、Gemini は最大14枚、Qwen-Image-2.1 は最大10枚と説明している。少ない枚数から始める。', '画像を3枚渡す。1枚目からは人物の顔と髪型だけ、2枚目からは上着の形と色だけ、3枚目からは部屋の様子だけを使って。1枚目の服、2枚目のモデルの顔、3枚目に写っている人は使わない。3枚目の部屋に立つ、全身の写真を作って。', ['参考画像','編集'], [SG, SQ, SB]),
  T('絵に入れる文は、先に文だけ決める', 'Write the copy first', '文字入りの画像は、<b>言葉を先に決めてから</b>絵を頼む。Google も、先に文を作り、そのあとで文の入った画像を頼むとよい、と説明している。見出しは短い1行、文字の場所・書体・大きさも書く。', 'まず、（春の読書会）の見出しを、10文字以内で5案出して。画像はまだ作らない。私が1つ選んだら、その文を一字も変えずに、縦長ポスターの上の中央へ、太い明朝体で大きく入れて。ほかの文字は書かないで。', ['文字入れ','手順'], [SG]),
  T('1回で決めず、ちがう3案を出させる', 'Ask for distinct options', '「3枚作って」だけだと、よく似た3枚になる。<b>何を変えて、何をそろえるか</b>を書く。くらべる所が1つだと、好みの理由を言葉にでき、次の指示が短くなる。', '同じ主役（赤い自転車）で、3案作って。そろえる所：縦横比16:9、午前の光、写真風。変える所は構図だけ。A：真横から全体。B：低い位置から前輪を大きく。C：遠くから、広い坂道と小さな自転車。それぞれの長所と短所を1行で書いて。', ['案出し','くらべる']),
  T('うまくいった指示を、型にして残す', 'Save prompts as templates', 'よい絵ができたら、<b>指示文・モデルの名前・設定・日付</b>を1つにまとめて残す。モデルが新しくなると、同じ文でも絵が変わる。変わる所を（ ）にしておくと、次は穴埋めで作れる。', 'この会話で一番うまくいった指示文を、使い回せる型にして。毎回変わる言葉は（主役）（場所）（季節）のように（ ）へ直す。モデルの名前、縦横比、設定、作った日も表にして。最後に、型の使い方の例を1つ付けて。', ['記録','使い回し']),
] });

/* ================= 失敗の直し方 ================= */
NX.add('quality', { title:'失敗別の直し方（くわしく）', note:'早見表の続きです。どれも<b>「なぜ起きるか → 足す言葉 → それでもだめな時」</b>の順に考えます。', items:[
  T('手と物の持ち方が不自然', 'Hands and grip', '手は、指が重なったり物で隠れたりするので、くずれやすい。「きれいな手」ではなく、<b>何を、どちらの手で、どう持つか</b>を書く。大きく写すほど目立つので、手が主役でなければ小さく、または隠す。', 'この画像の右手だけを直して。右手は、マグカップの取っ手に人さし指と中指を通し、親指を上にそえる。指は5本、つめの向きは自然に。カップの形・そで・顔・背景は変えないで。直した手を2倍に拡大した画像も見せて。', ['手','編集']),
  T('同じ人の顔が、毎回変わる', 'Face changes between images', 'AIは、前の絵の人を覚えているわけではない。OpenAI も、同じ人物を何枚もそろえるのは苦手な事がある、と書いている。<b>正面・横・全身の3枚を先に作り</b>、毎回その絵を参考に渡す。顔・髪・服の説明文も、一字も変えずに貼る。', 'これから使う主人公の、基準の絵を作って。同じ人物の、正面の顔・横顔・全身の3つを、無地の背景に並べる。短い黒髪、丸いメガネ、左のほおに小さなほくろ、緑の上着。次からは、この絵と同じ人物として描いて。ちがってよいのは、ポーズと場所だけ。', ['人物','シリーズ'], [SO]),
  T('言った場所に、物が置かれない', 'Layout control', '「左に3つ、右に2つ」のような配置は、今のモデルでも苦手な事がある、と OpenAI の説明にある。言葉で足りない時は、<b>丸と四角で描いた簡単な下書き</b>を渡して「この配置で」と頼むと早い。', '添付した下書きの配置どおりに描いて。丸は人、四角は机、三角は木。位置と大きさの比率を守り、下書きの線や記号は絵に残さない。場所は秋の公園、写真風。できたら、下書きと重ねて、ずれが大きい所を教えて。', ['構図','下書き'], [SO]),
  T('左と右が反対になる', 'Left / right confusion', '「左手」は本人から見た左、「左側」は見る人から見た左。この2つが混ざると反対になる。場所は<b>「画面の左」「画面の右」</b>、手は「画面の右に見える手」と書く。左右を入れかえるだけなら、作り直さず画像を反転する。ただし、文字や名札まで裏返る。', '場所の言い方をそろえて書き直して。位置は全部「画面の左・右」で書き、「彼の左手」のような本人から見た言い方は使わない。画面の左に犬、画面の右にベンチ。人物は画面の右に見える手で、ひもを持つ。', ['位置','言葉']),
  T('鏡・水面・ガラスの映りこみがおかしい', 'Reflections', '映った姿は、元の物と形や向きが合わない事が多い。<b>映っている物が何かを言葉で書く</b>か、映りこみを弱くする。「くもった鏡」「波のある水面」にすると、ずれが目立たない。', '池のほとりの一本の木。水面には、同じ木が上下さかさまに映る。幹の位置は、水ぎわの線でぴったり合わせる。水面には細かい波があり、映った姿は少しぼやける。映っているのは、木と空だけ。', ['反射','写真']),
  T('食べ物・布・髪が、プラスチックに見える', 'Plastic look', '光が強すぎる、つやが多すぎる、きれいすぎる時に起きる。<b>小さな不ぞろい</b>（パンの焼きむら、布のしわ、ほつれ毛）と、光の向きを書く。「高品質」「超精細」を重ねると、かえって作り物らしくなる事がある。', '焼きたての丸いパンの写真。皮には、こげた所と白い粉のむらがあり、1か所だけ小さく割れている。つやは控えめ。左の窓からの、くもりの日の光。カメラは少し近く、手前のパンだけにピント。色は見たままで、あざやかにしすぎない。', ['質感','写真']),
  T('直すたびに、絵がぼやけて変わっていく', 'Drift after many edits', '編集をくり返すと、頼んでいない所も少しずつ変わる。<b>3回直したら、一番よかった1枚に戻って</b>、直したい事をまとめて頼む。うまくいった絵には、番号を付けて残す。', 'ここまでの編集はいったん忘れて。添付した2番の画像を元にして、次の3つだけを1回で直して。①空を夕方の色に ②看板を消す ③人物を少し右へ。ほかの所は、2番の画像と同じにして。', ['編集','やり直し'], [SO]),
  T('全体が黄色い・青い（色かぶり）', 'Color cast', '電球や夕日の言葉があると、白い物まで色が付く。<b>「白い皿は白く見える」</b>と、基準になる物の色を書く。できた絵なら、作り直さずに、色の補正だけを頼む方が、形が変わらない。', 'この画像の色かぶりだけを直して。白い皿とナプキンが、灰色がかっていない白に見えるようにする。料理の赤と緑は、あざやかにしすぎない。形・構図・影の濃さは、まったく変えないで。', ['色','補正']),
  T('背景の人や看板がくずれる', 'Background artifacts', '主役に気を取られて、見落としやすい所。奥の人の顔、看板の文字、窓の数を<b>大きくして見る</b>。直すより、背景をぼかす・人のいない時間にする・看板の無い場所にする方が早い。', '背景を直して。奥の通行人は、顔が分からないくらい大きくぼかす。看板と標識の文字は、全部無地の板にする。窓の並びは、縦と横がまっすぐにそろうように。手前の人物と、その足もとの影は変えない。', ['背景','確かめ方']),
  T('指示が長くて、半分しか守られない', 'Overloaded prompt', 'たくさん書くほど良くなるわけではない。FLUX.2 の説明では、<b>30〜80語くらい</b>がふつうの仕事に向く、としている（英語で数えた時）。まず5つに減らし、できた絵を見て、1つずつ足す。', 'この長い指示文（貼り付け）を、「絶対に守る5つ」と「できれば」に分けて。同じ意味の言葉と、効き目のはっきりしない言葉（最高品質、傑作など）は外す。まず「絶対に守る5つ」だけで画像を作り、守れたかを1つずつ○×で書いて。', ['文の長さ'], [SB]),
] });

/* ================= 編集の進め方 ================= */
NX.add('edit', { title:'編集を頼む時の進め方', note:'写真や、できた絵を直す時の手順です。', items:[
  T('変える所と、変えない所を両方書く', 'Change this, keep that', '編集の指示は2文で1組。1文目に<b>変える所を1つ</b>、2文目に<b>そのまま残す所</b>を書く。「ほかは全部そのまま」に加えて、顔・文字・構図など、変わると困る物を名前で挙げる。', '変える所：上着の色を、紺から明るい緑へ。変えない所：顔、髪、表情、ポーズ、上着の形としわ、ボタン、背景、光の向き、画像の縦横比。色を変えた所のほかに変わった所があれば、自分で見つけて教えて。', ['基本','保持'], [SG]),
  T('丸や矢印を描いて、場所を伝える', 'Markup-guided edit', '「右の奥の小さい方のびん」のように言いにくい場所は、<b>画像に丸や矢印を描いて渡す</b>。Qwen-Image-2.1 や OpenAI の画像生成は、書きこみで場所を示す編集に対応している。できた絵に、描いた印が残っていないかも見る。', '添付の画像で、赤い丸で囲んだびんだけを消して。消したあとは、後ろの木の壁の木目が自然につながるように埋める。赤い丸そのものも消す。丸の外は、1か所も変えないで。', ['場所の指定'], [SQ, SO]),
  T('範囲を塗って指定する（マスク）の限界', 'Mask limitations', '直す範囲を塗って渡す方法。便利だが、OpenAI の説明では、塗った形に<b>ぴったり従うとは限らない</b>。細かいふちが大事な時は、できた絵の必要な所だけを、元の絵に重ねる（編集ソフトのレイヤー）と、外側は確実に変わらない。', '直した画像と、元の画像を重ねて。塗った範囲の中だけ直した画像を使い、外は元の画像の画素をそのまま使う。境目は6ピクセルだけぼかす。Python（Pillow）で書いて、範囲の外の画素が1つも変わっていない事を、数で確かめて。', ['範囲','合成'], [SO], { code:'from PIL import Image, ImageFilter\nmoto = Image.open("moto.png").convert("RGB")\nnaoshi = Image.open("naoshi.png").convert("RGB").resize(moto.size)\nmask = Image.open("mask.png").convert("L").resize(moto.size)\nmask = mask.filter(ImageFilter.GaussianBlur(3))   # 白い所だけ直した絵になる\nImage.composite(naoshi, moto, mask).save("dekita.png")', codeLabel:'Python' }),
  T('絵の外側を描き足して、横長にする', 'Outpainting', '縦長の写真を、横長の見出しに使いたい時の方法。切り抜かずに、<b>足りない左右を描き足す</b>。元の部分が変わりやすいので、「元の範囲は1画素も変えない」と書き、足す所に何があるかも決める。', 'この縦長の写真を、16:9の横長に広げて。元の写真は中央に置き、変えない。左には同じ海岸の砂浜、右には同じ海を、光の向きと水平線の高さを合わせて描き足す。人・船・文字は足さない。つなぎ目が見えないように。', ['縦横比','背景']),
  T('古い写真を直す時は、顔を作らせない', 'Photo restoration', '傷やしみは直せるが、ぼけた顔をはっきりさせると、<b>AIが想像した別の顔</b>になる事がある。家族の写真では、傷・色あせ・折れ目だけを直し、顔は元のまま残す。元の写真のデータは必ず取っておく。', 'この古い写真を直して。直す所：折れ目、しみ、ほこり、色あせ。直さない所：顔の形、目、口、しわ、髪。ぼけている顔は、ぼけたままでよい。直す前と後を左右に並べて、顔の部分が変わっていないかを見せて。', ['写真','注意']),
  T('別々の写真を、1枚になじませる', 'Harmonize a composite', '切り抜いた人や商品を別の背景に置くと、浮いて見える。原因は<b>光の向き・色・影・ぼけ・粒の粗さ</b>の5つ。順番に合わせるように頼む。影は、足や底が床に触れる所を一番濃くする。', '背景の写真に、切り抜いた自転車を置いてなじませて。①光を右上からにそろえる ②背景と同じ、少し青い色にする ③タイヤが地面に触れる所に、濃くて小さい影 ④背景と同じくらいのぼけと粒子。自転車の形・色の名前・部品の数は変えない。', ['合成','光']),
] });

/* ================= 使う前の確かめ ================= */
NX.add('web', { before:'画像・イラスト表現の用語', title:'作ったあと、使う前に', note:'公開したり、仕事で渡したりする前に見る事です。くわしい権利の話は <a href="licenses.html">権利・ライセンス辞典</a> へ。', items:[
  T('モデルごとの、大きさの決まり', 'Size limits by model', '出せる大きさはモデルで違う。OpenAI の新しい画像モデルは、<b>縦も横も16の倍数、縦横比は1:3〜3:1、長い辺は3840まで</b>。FLUX.2 も16の倍数で、最大4メガピクセル。Gemini は比率と「1K・2K・4K」で選ぶ。ぴったりの大きさが要る時は、大きめに作って縮める。', '1200×630 の画像が要る。このモデルで出せる一番近い大きさを、公式の説明を調べて教えて。大きめに作ってから、縦横比をくずさずに縮めて切る手順にして。切っても主役と文字の場所が残るように、上下にどれだけ余裕が要るかも計算して。', ['大きさ','仕様'], [SO, SB, SG]),
  T('目に見えない印を、消さずに残す', 'Keep provenance data', 'Gemini で作った画像には、<b>SynthID</b> という目に見えない印が必ず入る。画像ファイルに「AIで作った」という情報が付く事もある。Google の商品の一覧では、この情報を消さない決まり。形式の変換や縮小で消える事があるので、変換のあとに確かめる。', 'この画像を縮小して WebP に変える手順を作って。作った道具や撮影の情報（IPTC・XMP・C2PA）が、変換のあとも残っているかを確かめるコマンドも付けて。残せない情報があれば、消える前に教えて。', ['来歴','公開前'], [SG, SM]),
  T('ほかの作品に似すぎていないか見る', 'Similarity check', '名前を書いていなくても、有名な絵やキャラクターに似る事がある。<b>画像検索で似た物をさがし</b>、似ていたら使わない。文化庁は、AIを使う人向けの「チェックリスト＆ガイダンス」を公開している。迷う時は、公開を止めて専門の人に聞く。', 'この画像を公開する前の確かめ表を作って。項目は、①画像検索で似た作品が無いか ②実在のロゴ・キャラクター・人の顔に見える所が無いか ③指示文に作家や作品の名前を書いていないか ④参考に渡した画像を使ってよいか。法律の判断はせず、人に確かめる所を印で示して。', ['権利','公開前'], [SK]),
  T('「イメージです」と書く場所を決める', 'Label generated images', '読む人が<b>本物の写真だと思って決める場面</b>（商品・住まい・料理・人の声）では、絵のすぐ近くに、AIで作った画像だと書く。ページの一番下や別のページだけに書くと、気づかれない。作り物だと一目で分かる挿絵でも、社内の決まりを先に見る。', 'このページの画像を全部見て、読む人が本物の写真だと思いそうな物を選んで。選んだ画像のすぐ下に「AIで作成したイメージ画像です」と小さく入れて。文字は12px以上、背景との明るさの差は4.5:1以上。画像の中に焼きこまず、HTMLの文字で書いて。', ['表示','公開前']),
  T('指示文と設定を、画像と一緒にしまう', 'Keep a generation log', 'あとで「色だけ変えて」と言われた時、元の指示が無いと同じ絵は作れない。<b>ファイル名・指示文・モデル・設定・元の画像・使った場所</b>を1行で残す。権利を聞かれた時の説明にも使える。', 'images フォルダの画像について、generation-log.csv を作って。列は、ファイル名、作った日、モデル、指示文、参考に渡した画像、手で直した所、使っているページ。分からない所は空らんにして、推測で埋めないで。次から、画像を足すたびに1行足す決まりも README に書いて。', ['記録','仕事']),
] });
})();

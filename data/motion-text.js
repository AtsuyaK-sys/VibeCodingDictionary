/* モーション・インタラクション辞典 — 「出現・退場」タブの最後の節「文字を動かすとき」
   motion-b.js が作る 'enter' タブに、節を1つ足す（motion-b.js のあとに読み込む）。
   見た目の種類（タイプライター・ぼかし・マスクなど）は web-design.html#text にある。ここは「作り方と注意」。 */
(function(){
const { $, $$ } = MO;
const EZ = 'cubic-bezier(.2,.8,.2,1)';
const RM = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// 見た目の1文字ずつに分ける（絵文字や濁点の結合文字も1文字のまま）
const graphemes = (s) => (window.Intl && Intl.Segmenter) ? [...new Intl.Segmenter('ja', { granularity:'grapheme' }).segment(s)].map(x => x.segment) : [...s];
// 単語に分け、句読点（isWordLike が false）は前の単語にくっつける
function words(s){
  if (!(window.Intl && Intl.Segmenter)) return null;
  const out = [];
  for (const x of new Intl.Segmenter('ja', { granularity:'word' }).segment(s)){
    if (!x.isWordLike && out.length) out[out.length - 1] += x.segment; else out.push(x.segment);
  }
  return out;
}
// 分けた部分を、ずらしながら下から出す（WAAPI なので見本の速さの切り替えが効く）
function rise(pieces, step, dur = 400){
  const rm = RM();
  pieces.forEach((p, i) => p.animate(rm ? [{ opacity:0 }, { opacity:1 }] : [{ opacity:0, transform:'translateY(.45em)' }, { opacity:1, transform:'none' }],
    { duration:rm ? 200 : dur, delay:rm ? 0 : i * step, easing:EZ, fill:'backwards' }));
  return rm ? 200 : (pieces.length - 1) * step + dur;
}
const sec = (ms) => (ms / 1000).toFixed(2).replace(/0$/, '') + '秒';

/* ---- 1. 分ける単位を比べる ---- */
const LINES = ['名前を知れば、', '指示はもっと正確になる。'];
const PHRASES = [['名前を', '知れば、'], ['指示は', 'もっと', '正確に', 'なる。']];
const UNITS = [
  { k:'1文字ずつ', step:45, lines:LINES.map(graphemes) },
  { k:'文節ごと', step:110, lines:PHRASES },
  { k:'行ごと', step:240, lines:LINES.map(l => [l]) },
];
function unitDemo(el){
  const box = $(el, '.mo-tx-cmp');
  box.innerHTML = UNITS.map(u => `<div class="r"><div class="k"><b>${u.k}</b><small class="t"></small></div>`
    + `<p class="tx"><span class="sr-only">${LINES.join('')}</span><span aria-hidden="true">${u.lines.map(l => `<span class="ln">${l.map(p => `<span class="pc">${esc(p)}</span>`).join('')}</span>`).join('')}</span></p></div>`).join('');
  $$(box, '.r').forEach((r, i) => { const ms = rise($$(r, '.pc'), UNITS[i].step); $(r, '.t').textContent = '出そろうまで ' + sec(ms); });
}

/* ---- 2. 日本語は文節で分ける ---- */
const SAMPLE = '今日は天気です。';
function phraseDemo(el){
  const box = $(el, '.mo-tx-seg'), w = words(SAMPLE);
  const rows = [
    ['1文字ずつ', graphemes(SAMPLE)],
    ['Intl.Segmenter（単語）', w || ['このブラウザは Intl.Segmenter に未対応です']],
    ['BudouX（文節）', ['今日は', '天気です。']],
  ];
  box.innerHTML = rows.map(([k, ps]) => `<div class="r"><b>${k}</b><span class="cs">${ps.map(p => `<span class="pc">${esc(p)}</span>`).join('')}</span><small>${w || k !== 'Intl.Segmenter（単語）' ? ps.length + '個' : ''}</small></div>`).join('');
  $$(box, '.cs').forEach(c => rise($$(c, '.pc'), 90, 360));
}

/* ---- 3. 読み終わるまでの時間を残す ---- */
const READ = [
  { c:['アイデアを', 'すぐ', '形にする'] },
  { c:['名前を', '知って', '正確に', '頼む'] },
  { c:['動きで', '気持ちを', '伝える'] },
];
const MODES = [
  { k:'× 動きが長い', unit:'char', step:110, dur:400, hold:600, out:300 },
  { k:'○ すぐ読める', unit:'phrase', step:80, dur:360, hold:2600, out:300 },
];
function readDemo(el){
  const rm = RM();
  const panes = MODES.map((m, i) => {
    const pn = $$(el, '.pn')[i];
    $(pn, '.k').textContent = m.k;
    return { m, pn, stage:$(pn, '.ph'), bar:$(pn, '.bar'), mark:$(pn, '.bar i'), idx:-1, pcs:[], t0:0 };
  });
  const plan = (p) => {   // いまの文の時間割り：動く → 読める → 消える
    const n = p.pcs.length, step = rm ? 0 : p.m.step, inT = (n - 1) * step + p.m.dur;
    return { n, step, inT, hold:p.m.hold, out:p.m.out, all:inT + p.m.hold + p.m.out };
  };
  const next = (p, t) => {
    p.idx = (p.idx + 1) % READ.length; p.t0 = t;
    const parts = p.m.unit === 'char' ? graphemes(READ[p.idx].c.join('')) : READ[p.idx].c;
    p.stage.innerHTML = `<span class="sr-only">${READ[p.idx].c.join('')}</span><span aria-hidden="true">${parts.map(x => `<span class="pc">${esc(x)}</span>`).join('')}</span>`;
    p.pcs = $$(p.stage, '.pc');
    const q = plan(p), mv = q.inT / q.all * 100, rd = q.hold / q.all * 100;
    p.bar.style.setProperty('--mv', mv + '%'); p.bar.style.setProperty('--rd', (mv + rd) + '%');
    $(p.pn, '.lg').innerHTML = `<span class="a">動いている ${sec(q.inT)}</span><span class="b">読める ${sec(q.hold)}</span>`;
  };
  let start = null;
  return VD.loop(el, (dt, t) => {
    const ms = t * 1000;
    if (start === null){ start = ms; panes.forEach(p => next(p, ms)); }
    panes.forEach(p => {
      let q = plan(p), e = ms - p.t0;
      if (e >= q.all){ next(p, ms); q = plan(p); e = 0; }
      const fadeOut = e > q.inT + q.hold ? Math.min(1, (e - q.inT - q.hold) / q.out) : 0;
      p.pcs.forEach((c, i) => {
        const k = Math.max(0, Math.min(1, (e - i * q.step) / (rm ? 200 : p.m.dur))), ease = 1 - Math.pow(1 - k, 3);
        c.style.opacity = (ease * (1 - fadeOut)).toFixed(3);
        c.style.transform = rm ? '' : `translateY(${((1 - ease) * .45).toFixed(3)}em)`;
      });
      p.mark.style.left = (e / q.all * 100).toFixed(2) + '%';
    });
  });
}

/* ---- 4. 読み上げを1つの文のままにする ---- */
const HEAD = '名前を知れば、指示は正確になる。';
const HEAD_P = ['名前を', '知れば、', '指示は', '正確に', 'なる。'];
function srDemo(el){
  const out = $(el, '.h'), list = $(el, '.chunks'), cnt = $(el, '.cnt'), btns = $$(el, '.mo-seg2 button');
  // 読み上げソフトに届く文字のかたまり（aria-hidden の中は数えない）を、実際の部品から数える
  const chunks = (node) => { const a = []; (function walk(n){ n.childNodes.forEach(c => { if (c.nodeType === 3){ if (c.nodeValue.trim()) a.push(c.nodeValue); } else if (c.nodeType === 1 && c.getAttribute('aria-hidden') !== 'true') walk(c); }); })(node); return a; };
  const show = (good) => {
    btns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === (good ? 1 : 0))));
    out.innerHTML = good
      ? `<span class="sr-only">${HEAD}</span><span aria-hidden="true">${HEAD_P.map(p => `<span class="pc">${p}</span>`).join('')}</span>`
      : graphemes(HEAD).map(c => `<span class="pc">${c}</span>`).join('');
    rise($$(out, '.pc'), good ? 80 : 40);
    const a = chunks(out);
    cnt.textContent = `読み上げに届くかたまり：${a.length}個`;
    list.innerHTML = a.map(x => `<span>${esc(x)}</span>`).join('');
    list.classList.toggle('one', a.length === 1);
  };
  btns.forEach((b, i) => b.onclick = () => show(i === 1));
  show(false);
}

/* ---- 5. カウントアップは桁の幅をそろえる ---- */
function countDemo(el){
  const nums = $$(el, '.num'), TO = 98765, RUN = 1600, HOLD = 1200;
  const fmt = (v) => Math.round(v).toLocaleString('ja-JP');
  // このブラウザのフォントで、数字の幅が最初からそろっているときは、そう書いておく
  const wd = (el, s) => { const c = el.cloneNode(); c.textContent = s; c.style.cssText = 'position:absolute;visibility:hidden'; el.parentNode.append(c); const v = c.getBoundingClientRect().width; c.remove(); return v; };
  if (Math.abs(wd(nums[0], '11111') - wd(nums[0], '00000')) < .5) $(el, '.mo-tx-num').insertAdjacentHTML('beforeend', '<span class="same">※ この環境のフォントは、数字の幅が最初からそろっています</span>');
  if (RM()){ nums.forEach(n => n.textContent = fmt(TO)); return; }
  let t0 = null;
  return VD.loop(el, (dt, t) => {
    const ms = t * 1000; if (t0 === null) t0 = ms;
    const e = (ms - t0) % (RUN + HOLD), k = Math.min(1, e / RUN), v = TO * (1 - Math.pow(1 - k, 3));
    nums.forEach(n => n.textContent = fmt(v));
  });
}

const enter = TABS.find(t => t.id === 'enter');
if (!enter) return;
enter.sections.push({
  title:'文字を動かすとき',
  note:'AI は見出しを<b>1文字ずつ分けて動かす</b>演出をよく作りますが、日本語では読みにくくなったり、読み上げソフトがばらばらに読んだりしがちです。ここでは<b>分け方と注意</b>を扱います。タイプライター・ぼかし・マスクなどの<b>見た目の種類</b>は <a href="web-design.html#text">Webデザイン辞典のテキストエフェクト</a> へ。',
  items:[
    { name:'分ける単位を比べる（文字・文節・行）', en:'Split by character / phrase / line', h:290, stage:'free', tags:['比較','最初に選ぶ'],
      demo:'<div class="mo-tx-cmp"></div>',
      init:(el) => unitDemo(el),
      desc:'同じ文を<b>1文字ずつ・文節ごと・行ごと</b>に分けて、少しずつずらして出した見本。1文字ずつは、語の途中が先に見えるので<b>出ている間は読めず</b>、出そろうまでがいちばん長い。見出しなら<b>文節か行</b>、短いロゴや英字の飾りなら1文字ずつ、と使い分けると読みやすい。',
      prompt:'見出しの出現アニメーションを、1文字ずつではなく文節ごとに分けて、110ms ずつずらして下から出すように直して。全部が出そろうまで1秒以内に収めて。',
      code:'/* 分けた部分（.pc）を順番に出す */\npieces.forEach((p, i) => p.animate(\n  [{ opacity: 0, transform: "translateY(.45em)" }, { opacity: 1, transform: "none" }],\n  { duration: 400, delay: i * 110, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }));',
      recipe:[['時間','1つ分 400ms'], ['遅れ・ずらし','1文字 45ms・文節 110ms・行 240ms'], ['イージング','cubic-bezier(.2,.8,.2,1)'], ['動く量','translateY .45em → 0・opacity 0 → 1']],
      reduce:'ずらしと位置の動きをやめ、文全体を 200ms のフェードで一度に出す。' },
    { name:'日本語は文節で分ける', en:'Phrase splitting (Intl.Segmenter / BudouX)', h:240, stage:'free', tags:['日本語','Intl.Segmenter','BudouX'],
      demo:'<div class="mo-tx-seg"></div>',
      init:(el) => phraseDemo(el),
      desc:'英語は空白で単語に分けられるが、日本語には空白がない。ブラウザの <code>Intl.Segmenter</code> に <code>granularity: \'word\'</code> を渡すと<b>単語</b>に分けられる（真ん中の行は、このブラウザで実際に分けた結果）。「今日は」のような<b>文節</b>のまとまりにしたいときは、Google が公開している <b>BudouX</b>（学習した中身を含めて約15KB の道具）を使う。見出しの<b>改行位置</b>を文節に合わせるだけなら CSS でもできる（<a href="web-design.html#text">Webデザイン辞典の「見出しの改行をきれいに」</a>）。',
      prompt:'見出しを1文字ずつではなく文節ごとに span で分けて。分け方は BudouX（npm の budoux）の loadDefaultJapaneseParser().parse() を使い、分けた span を80msずつずらしてフェードインさせて。',
      code:'// ① ブラウザだけで単語に分ける（句読点は前にくっつける）\nconst parts = [];\nfor (const s of new Intl.Segmenter("ja", { granularity: "word" }).segment(text)) {\n  if (!s.isWordLike && parts.length) parts[parts.length - 1] += s.segment;\n  else parts.push(s.segment);\n}\n\n// ② 文節に分ける（npm install budoux）\nimport { loadDefaultJapaneseParser } from "budoux";\nloadDefaultJapaneseParser().parse("今日は天気です。"); // ["今日は", "天気です。"]',
      recipe:[['時間','1つ分 360ms'], ['遅れ・ずらし','90ms ずつ'], ['イージング','cubic-bezier(.2,.8,.2,1)'], ['動く量','translateY .45em → 0・opacity 0 → 1']],
      reduce:'分けたまとまりはそのままにして、ずらさず一度にフェードで出す。' },
    { name:'読み終わるまでの時間を残す', en:'Time to read', h:250, stage:'free', tags:['比較','入れ替わる文'],
      demo:'<div class="mo-tx-read">' + [0, 1].map(() => '<div class="pn"><b class="k"></b><p class="ph"></p><div class="bar" aria-hidden="true"><i></i></div><div class="lg"></div></div>').join('') + '</div>',
      init:(el) => readDemo(el),
      desc:'キャッチコピーが入れ替わる演出では、<b>動いている間は読めない</b>。1つ目は1文字ずつゆっくり出て、すぐ次に替わるので、読める時間がほとんどない。2つ目は文節で速く出し終え、<b>止まって読める時間</b>を長く取っている。下の帯の濃い部分が「読める」時間。W3C の WCAG では、自動で替わる表示も<b>時間の制限</b>の1つとして扱い、ほかの内容と並べて自動で替わり続けるなら<b>止める手段</b>も必要としている。',
      prompt:'キャッチコピーが3つ入れ替わる演出を、文節ごとに80msずつずらして0.5秒ほどで出し終え、止まった状態で2.6秒以上見せてから0.3秒で消すようにして。一時停止のボタンも付けて。',
      recipe:[['1つ目（長い）','1文字 110ms ずらし・400ms・表示 600ms'], ['2つ目（すぐ読める）','文節 80ms ずらし・360ms・表示 2600ms'], ['消える','300ms'], ['動く量','translateY .45em → 0・opacity 0 → 1']],
      reduce:'ずらしと位置の動きをやめてフェードだけで入れ替え、表示する時間はそのまま残す。' },
    { name:'読み上げを1つの文のままにする', en:'Accessible split text', h:230, stage:'free', tags:['アクセシビリティ','aria-hidden'],
      demo:'<div class="mo-tx-sr"><div class="mo-seg2" role="group" aria-label="作り方"><button type="button">対策なし</button><button type="button">対策あり</button></div><p class="h"></p><div class="cnt"></div><div class="chunks"></div></div>',
      init:(el) => srDemo(el),
      desc:'文字を <code>&lt;span&gt;</code> に分けると、読み上げソフトとブラウザの組み合わせによっては、<b>1文字ずつ区切って読んだり、文字ごとに止まったり</b>することがある。分けた部分には <code>aria-hidden="true"</code> を付けて読み上げから隠し、<b>元の文を見えない形で1つ置く</b>（見た目だけ隠す CSS）。<code>aria-label</code> で元の文を渡す方法もあるが、<code>div</code>・<code>span</code> のような意味のない要素には効かない。下の数は、この見本の部品から実際に数えている。GSAP の SplitText は、最初から分けた部分を読み上げから隠し、元の文を <code>aria-label</code> に入れる（aria の設定）。<code>div</code> に使うときは、見えない元の文を足しておくと確か。読み上げの基本は <a href="accessibility.html#sr">アクセシビリティ辞典</a> へ。',
      prompt:'見出しを文節ごとの span に分けて動かすとき、分けた span は親ごと aria-hidden="true" にして、元の文は見た目だけ隠すクラス（.sr-only）の span に入れて同じ見出しの中に置いて。読み上げソフトで1つの文として読まれるようにしたい。',
      code:'<h2>\n  <span class="sr-only">名前を知れば、指示は正確になる。</span>\n  <span aria-hidden="true">\n    <span class="pc">名前を</span><span class="pc">知れば、</span>…\n  </span>\n</h2>\n\n/* 見た目だけ隠す（読み上げには残る） */\n.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden;\n  clip-path: inset(100%); white-space: nowrap; }',
      recipe:[['時間','1つ分 400ms'], ['遅れ・ずらし','対策なし 1文字 40ms・対策あり 文節 80ms'], ['イージング','cubic-bezier(.2,.8,.2,1)'], ['動く量','translateY .45em → 0・opacity 0 → 1']],
      reduce:'分けた部分をずらさず一度にフェードで出す（読み上げ用の元の文はそのまま残す）。' },
    { name:'カウントアップは桁の幅をそろえる', en:'Count-up with tabular-nums', h:190, stage:'free', tags:['比較','数字'],
      demo:'<div class="mo-tx-num"><div class="pn"><b>× そのまま</b><span class="box"><span class="num p" aria-hidden="true"></span><small>人</small></span><code>proportional-nums</code></div><div class="pn"><b>○ 幅をそろえる</b><span class="box"><span class="num t" aria-hidden="true"></span><small>人</small></span><code>tabular-nums</code></div><span class="sr-only">登録者 98,765人</span></div>',
      init:(el) => countDemo(el),
      desc:'数字が増えていく演出では、フォントによっては数字ごとに幅がちがう（「1」が細いなど。この辞典の Noto Sans JP のように、最初からそろっているフォントもある）ため、<b>数えている間に数字が左右にぶれる</b>。CSS の <code>font-variant-numeric: tabular-nums</code> で<b>どの数字も同じ幅</b>にすると、桁の位置が止まって見やすい。数えている途中の値は読み上げさせず、最後の値だけを伝える（上の「読み上げを1つの文のままにする」と同じ考え）。',
      prompt:'実績の数字を0から98,765までカウントアップさせて（1.6秒・ease-out）。数字がぶれないように font-variant-numeric: tabular-nums を付け、数えている数字は aria-hidden にして、最後の数字を読み上げ用に別に置いて。',
      code:'.count { font-variant-numeric: tabular-nums; } /* 数字の幅をそろえる */',
      recipe:[['時間','1600ms・止まって 1200ms'], ['イージング','ease-out（1 − (1 − t)³）'], ['数字','0 → 98,765'], ['幅','font-variant-numeric: tabular-nums']],
      reduce:'数え上げをやめ、最後の数字を最初から出しておく。' },
  ],
});

VD.annotate(TABS, {
  '日本語は文節で分ける': { source:[['MDN Intl.Segmenter', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter/Segmenter'], ['BudouX（GitHub）', 'https://github.com/google/budoux'], ['BudouX の JavaScript 版', 'https://github.com/google/budoux/blob/main/javascript/README.md']], checked:'2026年12月21日' },
  '読み終わるまでの時間を残す': { source:[['W3C（WCAG 2.2 の 2.2.1 時間の調整）', 'https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html'], ['W3C（WCAG 2.2 の 2.2.2 一時停止・停止・非表示）', 'https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html']], checked:'2026年12月21日' },
  '読み上げを1つの文のままにする': { source:[['MDN aria-label', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-label'], ['W3C（見た目だけ隠す技法 C7）', 'https://www.w3.org/WAI/WCAG22/Techniques/css/C7'], ['GSAP SplitText の aria の設定', 'https://gsap.com/docs/v3/Plugins/SplitText/']], checked:'2026年12月21日' },
  'カウントアップは桁の幅をそろえる': { source:[['MDN font-variant-numeric', 'https://developer.mozilla.org/en-US/docs/Web/CSS/font-variant-numeric']], checked:'2026年12月21日' },
});
})();

/* accessibility — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc, seg } = KIT, { verdict, MK, speak, hush } = AXH, DAY = '2026年12月29日';
const T = (name, en, desc, prompt, source, more) => Object.assign({ name, en, desc, prompt, source, checked:DAY }, more || {});
const U = (s) => 'https://www.w3.org/WAI/WCAG22/Understanding/' + s + '.html';
/* どの見本にも使う土台：押す所は44px、紙の面は細い線で区切る */
const BASE = `<style>
.nx-accessibility-w .kt-btn, .nx-accessibility-w .kt-seg button{ min-height:44px; min-width:44px; }
.nx-accessibility-w .kt-row{ gap:10px 14px; }
.nx-accessibility-paper{ position:relative; min-width:0; border-radius:4px; background:var(--surface); color:var(--text); font-size:14px; line-height:1.6; overflow:hidden; }
.nx-accessibility-num{ font:700 44px/1 var(--mono); letter-spacing:-.04em; font-variant-numeric:tabular-nums; }
.nx-accessibility-num small{ margin-inline-start:4px; font:700 13px/1 var(--font); letter-spacing:0; }
.nx-accessibility-cap{ font-size:12.5px; line-height:1.6; color:var(--muted); }
.nx-accessibility-side{ display:grid; grid-template-columns:minmax(0, 1fr) minmax(130px, auto); gap:16px 24px; align-items:end; }
@media (max-width:480px){ .nx-accessibility-side{ grid-template-columns:minmax(0, 1fr); } }
</style>`;
const W = (html) => `${BASE}<div class="kt nx-accessibility-w">${html}</div>`;

/* ================= キーボードとフォーカス ================= */
const NEWS = ['図書館の開館時間が変わります', '春の講座の申し込みが始まります', '駐車場の工事のお知らせ', '読書会の参加者を募集します', '返却ポストの場所が変わります', '新しく入った本の一覧', '自習室の予約のしかた', '夏のおはなし会の日程', '電子書籍の貸し出しについて', 'よくある質問'];
const TODO = ['朝の点検', '花の水やり', '本棚の整理', '郵便の仕分け', '受付の準備'];
const TOOLS = ['太字', '斜体', '下線', '左よせ', '中央', '右よせ', 'リンク', '引用'];
NX.add('keyboard', { before:'フォーカスの言葉と基準', title:'WCAG 2.2 の基準を、さわって確かめる', layout:'cards lg', note:'2023年に増えた基準と、キーボードの細かい決まりです。悪い作りと良い作りを切りかえて、差を見ます。', items:[
  { name:'固定の帯の下に、フォーカスがもぐる', en:'Focus not obscured (2.4.11)', wide:true, h:430, replay:false, tags:['体験', 'WCAG 2.2'],
    demo:W(`<style>
.nx-accessibility-fo{ height:250px; }
.nx-accessibility-fo .hd, .nx-accessibility-fo .ck{ position:absolute; left:0; right:0; z-index:2; display:flex; align-items:center; padding:0 16px; font-weight:700; }
.nx-accessibility-fo .hd{ top:0; height:60px; background:var(--accent); color:var(--accent-ink); }
.nx-accessibility-fo .ck{ bottom:0; height:52px; background:var(--text); color:var(--surface); font-size:13px; }
.nx-accessibility-fo .bx{ position:relative; height:100%; padding:60px 0 52px; box-sizing:border-box; overflow:auto; }
.nx-accessibility-fo a{ display:flex; align-items:center; min-height:44px; margin:0 10px; padding:0 8px; color:var(--text); text-decoration:none; border-bottom:1px solid var(--border); }
.nx-accessibility-fo a.on{ outline:3px solid var(--warn); outline-offset:-2px; font-weight:700; }
</style><div class="kt-row"><span class="sg"></span></div><div class="nx-accessibility-paper nx-accessibility-fo"><div class="hd">みどり図書館</div><div class="bx">${NEWS.map((n) => `<a href="#">${n}</a>`).join('')}</div><div class="ck">このサイトはクッキーを使います</div></div><div class="nx-accessibility-side"><div class="kt-row"><button type="button" class="kt-btn up">前のリンクへ</button><button type="button" class="kt-btn pri dn">次のリンクへ</button></div><div><span class="nx-accessibility-cap">選んだリンクの、見えている割合</span><br><span class="nx-accessibility-num pc" role="status"></span></div></div><div class="kt-verdict note"></div>`),
    init:(root) => { const bx = $(root, '.bx'), hd = $(root, '.hd'), ck = $(root, '.ck'), as = $$(root, '.bx a'); let pad = 0, cur = 5;
      const show = () => { as.forEach((a, i) => a.classList.toggle('on', i === cur)); const r = as[cur].getBoundingClientRect(), v = Math.max(0, Math.min(r.bottom, ck.getBoundingClientRect().top) - Math.max(r.top, hd.getBoundingClientRect().bottom)), p = r.height ? Math.round(Math.min(1, v / r.height) * 100) : 0;
        $(root, '.pc').innerHTML = `${p}<small>%</small>`; $(root, '.pc').style.color = p > 0 ? 'var(--ok)' : 'var(--bad)';
        verdict($(root, '.note'), p > 0 ? 'ok' : 'bad', p > 0 ? (pad ? '帯の高さの分だけ手前で止まるので、選んだリンクがいつも見えます。' : 'いまは見えています。続けて押すと、帯の下にもぐります。') : `「${esc(NEWS[cur])}」を選んでいますが、<b>帯の下に全部かくれています</b>。どこにいるのか分かりません。`); };
      const go = (d) => { cur = Math.max(0, Math.min(as.length - 1, cur + d)); const a = as[cur], t = a.offsetTop, b = t + a.offsetHeight, p = pad ? hd.offsetHeight + 8 : 0, q = pad ? ck.offsetHeight + 8 : 0; if (t - p < bx.scrollTop) bx.scrollTop = t - p; else if (b + q > bx.scrollTop + bx.clientHeight) bx.scrollTop = b + q - bx.clientHeight; show(); };
      $(root, '.up').onclick = () => go(-1); $(root, '.dn').onclick = () => go(1); bx.onscroll = show;
      bx.addEventListener('click', (e) => e.preventDefault()); bx.addEventListener('focusin', (e) => { cur = Math.max(0, as.indexOf(e.target)); setTimeout(show, 60); });
      $(root, '.sg').append(seg(['そのまま', 'scroll-padding を付ける'], (i) => { pad = i; bx.style.scrollPadding = i ? '68px 0 60px' : ''; if (!i) bx.scrollTop = as[cur].offsetTop; go(0); }, 0).el); const t = setTimeout(() => go(0), 80); return () => clearTimeout(t); },
    desc:'上に固定したメニューや、下に固定したお知らせの帯の裏に、Tab で選んだ部品が<b>全部かくれてしまう</b>まちがいです。WCAG 2.2 の AA では、一部でも見えることを求めます。CSS の <code>scroll-padding</code> に帯の高さを書くと、手前で止まります。',
    prompt:'このサイトには上に固定のヘッダー、下にクッキーの帯がある。Tab と Shift＋Tab で全部のリンクを回った時に、選んだ部品が帯の下に完全にかくれないように、html に scroll-padding-top と scroll-padding-bottom を付けて。値は帯の高さ＋8px。帯の高さが変わる幅（スマホ）でも確かめて。',
    code:'html {\n  scroll-padding-top: 68px;    /* ヘッダー60px＋8px */\n  scroll-padding-bottom: 60px; /* 下の帯52px＋8px */\n}', codeLabel:'CSS',
    source:[['WCAG 2.2 解説 2.4.11', U('focus-not-obscured-minimum')], ['MDN scroll-padding-top', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scroll-padding-top']], checked:DAY },
  { name:'並べかえに、上下のボタンも付ける', en:'Dragging alternative (2.5.7)', h:470, replay:false, tags:['体験', 'WCAG 2.2'],
    demo:W(`<style>
.nx-accessibility-dr{ margin:0; padding:0; list-style:none; counter-reset:n; touch-action:pan-y; }
.nx-accessibility-dr li{ counter-increment:n; display:grid; grid-template-columns:26px 44px minmax(0, 1fr) auto; gap:4px; align-items:center; min-height:50px; padding:0 8px 0 14px; background:var(--surface); }
.nx-accessibility-dr li + li{ border-top:1px solid var(--border); }
.nx-accessibility-dr li::before{ content:counter(n); font:700 18px/1 var(--mono); color:var(--accent); }
.nx-accessibility-dr li.dg{ background:var(--accent-soft); font-weight:700; }
.nx-accessibility-dr .hn{ display:grid; place-items:center; width:44px; height:44px; color:var(--muted); cursor:grab; touch-action:none; }
.nx-accessibility-dr .hn svg{ width:16px; height:20px; }
.nx-accessibility-dr .bt{ display:flex; gap:4px; }
.nx-accessibility-dr .bt .kt-btn{ padding:0; }
</style><div class="kt-row"><span class="sg"></span></div><ul class="nx-accessibility-paper nx-accessibility-dr"></ul><div class="kt-verdict note" role="status"></div>`),
    init:(root) => { const ul = $(root, 'ul'); let btn = 0, id = null, li = null;
      ul.innerHTML = TODO.map((t) => `<li><span class="hn" aria-hidden="true"><svg viewBox="0 0 16 20" fill="none" stroke="currentColor"><path d="M1 5.5h14M1 10h14M1 14.5h14"/></svg></span><span>${t}</span><span class="bt"><button type="button" class="kt-btn" data-d="-1" aria-label="${t}を上へ">↑</button><button type="button" class="kt-btn" data-d="1" aria-label="${t}を下へ">↓</button></span></li>`).join('');
      const pos = (x) => $$(ul, 'li').indexOf(x) + 1, name = (x) => x.children[1].textContent;
      const say = (x, how) => verdict($(root, '.note'), 'ok', `「${name(x)}」を${pos(x)}番目に動かしました（${how}）。`);
      ul.onclick = (e) => { const b = e.target.closest('[data-d]'); if (!b) return; const x = b.closest('li'), d = +b.dataset.d, o = d < 0 ? x.previousElementSibling : x.nextElementSibling; if (!o){ verdict($(root, '.note'), 'warn', `「${name(x)}」は、もう${d < 0 ? '一番上' : '一番下'}です。`); return; } ul.insertBefore(o, d < 0 ? x.nextElementSibling : x); say(x, 'ボタン'); };
      ul.onpointerdown = (e) => { const h = e.target.closest('.hn'); if (!h) return; e.preventDefault(); li = h.closest('li'); id = e.pointerId; try{ ul.setPointerCapture(id); }catch(x){} li.classList.add('dg'); };
      ul.onpointermove = (e) => { if (!li || e.pointerId !== id) return; const o = $$(ul, 'li').filter((x) => x !== li), af = o.find((x) => { const r = x.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; }) || null; if (li.nextElementSibling !== af) ul.insertBefore(li, af); };
      ul.onpointerup = ul.onpointercancel = () => { if (!li) return; li.classList.remove('dg'); say(li, 'ドラッグ'); li = null; };
      $(root, '.sg').append(seg(['ドラッグだけ', 'ボタンも付ける'], (i) => { btn = i; $$(ul, '.bt').forEach((b) => { b.hidden = !btn; }); verdict($(root, '.note'), btn ? 'ok' : 'bad', btn ? '↑↓を1回ずつ押すだけで、同じ事ができます。押した後も、選んだ場所は動きません。' : '左の3本線をつかんで動かします。手がふるえる人、頭や目で操作する人、声で操作する人は、<b>押したまま動かす</b>のが難しく、ここで止まります。'); }, 0).el); },
    desc:'押したまま動かす操作には、<b>ドラッグしない方法</b>も要ります。並べかえなら上下のボタン、地図なら矢印のボタン、つまみなら数字の欄です。キーボードで使えるだけでは足りません。指1本で、押すだけで済む道を作ります。',
    prompt:'このカンバンの並べかえを、ドラッグしなくてもできるようにして。各カードに「上へ」「下へ」「別の列へ」のボタン（44px以上、aria-label にカード名を入れる）を付ける。動かした後もフォーカスは同じボタンに残し、「〇〇を2番目に動かしました」を role="status" で知らせて。',
    source:[['WCAG 2.2 解説 2.5.7', U('dragging-movements')]], checked:DAY },
  { name:'Tab は1回で通りぬけ、中は矢印で動く', en:'Roving tabindex', h:430, replay:false, tags:['体験'],
    demo:W(`<style>
.nx-accessibility-rv{ padding:14px; }
.nx-accessibility-rv .tb{ display:flex; flex-wrap:wrap; border:1px solid var(--border); border-radius:2px; }
.nx-accessibility-rv button{ min-height:44px; padding:0 12px; border:0; border-inline-end:1px solid var(--border); background:none; color:var(--text); font:500 13.5px var(--font); cursor:pointer; }
.nx-accessibility-rv .sd{ margin-top:12px; border:1px solid var(--text); border-radius:2px; padding:0 22px; font-weight:700; }
.nx-accessibility-rv button.on{ outline:3px solid var(--warn); outline-offset:-3px; font-weight:700; }
</style><div class="kt-row"><span class="sg"></span></div><div class="nx-accessibility-paper nx-accessibility-rv"><div class="tb" role="toolbar" aria-label="文字のかざり">${TOOLS.map((t) => `<button type="button">${t}</button>`).join('')}</div><button type="button" class="sd">投稿する</button></div><div class="nx-accessibility-side"><div class="kt-row"><button type="button" class="kt-btn pri k-t">Tab を押す</button><button type="button" class="kt-btn k-l" aria-label="左の矢印キー">←</button><button type="button" class="kt-btn k-r" aria-label="右の矢印キー">→</button></div><div><span class="nx-accessibility-cap">押した Tab の回数</span><br><span class="nx-accessibility-num ct">0<small>回</small></span></div></div><div class="kt-verdict note" role="status"></div>`),
    init:(root) => { const bs = $$(root, '.tb button'), sd = $(root, '.sd'), all = bs.concat(sd); let rove = 0, pos = -1, cur = 0, n = 0;
      const draw = () => { all.forEach((b, i) => { b.classList.toggle('on', i === pos); b.tabIndex = !rove || b === sd || i === cur ? 0 : -1; }); $(root, '.ct').innerHTML = `${n}<small>回</small>`;
        verdict($(root, '.note'), pos === 8 ? (rove ? 'ok' : 'warn') : '', pos === 8 ? `「投稿する」に着きました。Tab を<b>${n}回</b>押しました。` : pos < 0 ? '「投稿する」に着くまで、Tab を何回押すか数えます。' : `いま「${all[pos].textContent}」。${rove ? '矢印で、となりのボタンへ動けます。' : ''}`); };
      const tab = () => { if (pos === 8){ pos = -1; n = 0; cur = 0; draw(); return; } n++; pos = rove ? (pos < 0 ? cur : 8) : pos + 1; draw(); };
      const arrow = (d) => { if (!rove){ verdict($(root, '.note'), 'warn', 'この作りでは、矢印キーを押しても動きません。'); return; } if (pos < 0 || pos === 8) return; cur = (cur + d + 8) % 8; pos = cur; draw(); };
      $(root, '.k-t').onclick = tab; $(root, '.k-l').onclick = () => arrow(-1); $(root, '.k-r').onclick = () => arrow(1);
      $(root, '.tb').onkeydown = (e) => { const d = { ArrowRight:1, ArrowLeft:-1 }[e.key]; if (!d || !rove) return; e.preventDefault(); arrow(d); bs[cur].focus(); };
      $(root, '.nx-accessibility-rv').addEventListener('focusin', (e) => { const i = all.indexOf(e.target); if (i < 0) return; pos = i; if (i < 8) cur = i; draw(); });
      $(root, '.sg').append(seg(['ぜんぶで止まる', '入口は1つ、中は矢印'], (i) => { rove = i; pos = -1; n = 0; cur = 0; draw(); }, 0).el); },
    desc:'ツールバー・タブ・ラジオボタンのような<b>ひとまとまりの部品</b>は、Tab で入るのは1回だけ。中は矢印キーで動きます。今いる1つだけ <code>tabindex="0"</code>、残りを <code>-1</code> にする作り方で、「ローヴィング tabindex」と呼びます。',
    prompt:'このツールバー（ボタン8個）を role="toolbar" にして、Tab で止まるのは1か所だけにして。中は左右の矢印キーで動き、Home と End で両はしへ飛ぶ。最後にいたボタンを覚えておき、戻った時はそこから始める。W3C の APG の toolbar の型に合わせて。',
    source:[['W3C APG：キーボードの作り方', 'https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/']], checked:DAY },
] });
NX.add('keyboard', { title:'重なる画面と、フォーカスの細かい決まり', layout:'rows', note:'AIが作った画面でぬけやすい所です。頼む時は、名前をそのまま書きます。', items:[
  T('inert（後ろを、まとめてさわれなくする）', 'inert attribute', '付けた要素の中を<b>押せない・Tab で止まらない・読み上げない</b>状態にする HTML の属性です。開いたメニューの後ろや、まだ見えていないスライドに付けます。<code>showModal()</code> で開いた dialog なら、後ろは自動でこの状態になります。', '横から出るメニューを開いている間は、main と footer に inert を付けて、閉じたら外して。見えていないカルーセルのスライドにも inert を付け、Tab で見えない所へ飛ばないことを確かめて。', [['MDN inert', 'https://developer.mozilla.org/ja/docs/Web/HTML/Reference/Global_attributes/inert']], { code:'<main inert>…</main>\n<nav class="drawer">…</nav>' }),
  T('popover 属性（軽い重なり）', 'popover attribute', '説明の吹き出しや小さなメニューを、JavaScript なしで出せる属性です。外を押すか Esc で閉じ、フォーカスも戻ります。後ろは操作できるままなので、<b>返事が要る画面は dialog</b>、軽い案内は popover と使い分けます。', '「？」ボタンの説明を popover 属性と popovertarget で作り直して。Esc と外側のクリックで閉じること、閉じた後にフォーカスが「？」に戻ることを確かめて。返事が必要な確認の窓は dialog のまま残して。', [['MDN Popover API', 'https://developer.mozilla.org/en-US/docs/Web/API/Popover_API']], { code:'<button popovertarget="tip">送料とは？</button>\n<div id="tip" popover>全国一律600円です。</div>' }),
  T('closedby（dialog を外側のクリックで閉じる）', 'dialog closedby', 'dialog を何で閉じられるかを決める属性です。<code>any</code> は外側のクリックと Esc、<code>closerequest</code> は Esc だけ、<code>none</code> はボタンだけ。主なブラウザで出そろったのは<b>2026年12月</b>なので、閉じるボタンも必ず置きます。', 'この dialog に closedby="any" を付けて、外側を押しても閉じるようにして。まだ対応していない古いブラウザのために「閉じる」ボタンも残す。書きかけの入力がある dialog は closedby="closerequest" にして、うっかり消えないようにして。', [['MDN dialog 要素', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog'], ['Web Platform Status', 'https://webstatus.dev/features/dialog-closedby']]),
  T('フォーカスの枠の太さと差', 'Focus appearance (2.4.13)', '枠は<b>太さ2px以上</b>、付く前と後の色の差は<b>3:1以上</b>が目安です。WCAG 2.2 では AAA の基準ですが、数がはっきりしているので指示に使いやすい決まりです。色の付いた面の上では、白と黒の二重の線にすると、どこでも見えます。', 'フォーカスの枠を全体でそろえて。:focus-visible に outline 3px と outline-offset 2px、外側に背景と反対の色の box-shadow を重ねて二重の線にする。白い面・濃い面・写真の上の3か所で、色の差が 3:1 以上あるかを計算して表にして。', [['WCAG 2.2 解説 2.4.13', U('focus-appearance')]], { code:':focus-visible {\n  outline: 3px solid #fff;\n  outline-offset: 2px;\n  box-shadow: 0 0 0 7px #1b3a5c;\n}' }),
  T('指をはなした時に動かす', 'Pointer cancellation (2.5.2)', '押した瞬間でなく、<b>はなした時</b>に実行します。まちがえて押しても、指を外へずらせば取り消せます。<code>click</code> を使えば自然にそうなりますが、速さのために <code>pointerdown</code> や <code>touchstart</code> で送信や削除をさせると、やり直せません。', 'pointerdown・mousedown・touchstart で実行している処理を全部さがして、click に直して。ドラッグの始まりや、押している間だけ動く楽器のボタンは残してよい。残した理由もコメントに書いて。', [['WCAG 2.2 解説 2.5.2', U('pointer-cancellation')]]),
  T('選んだだけで、画面を変えない', 'On input (3.2.2)', '選ぶ欄を変えたとたんに別のページへ飛ぶと、矢印キーで選んでいる人は<b>2つ目より先に進めません</b>。「表示する」ボタンを付けるか、画面が変わる事を先に書いておきます。数字の欄がいっぱいになると次へ飛ぶ作りも、直しにくくなります。', '国や言語を選ぶ select が、変えた瞬間にページを移動している。「表示する」ボタンを付けて、押した時だけ移動するように直して。キーボードの上下キーで全部の選択肢を見られるか確かめて。', [['WCAG 2.2 解説 3.2.2', U('on-input')]]),
] });

/* ================= 読み上げ ================= */
const BUS = { c:['始発', '終発', '本数'], r:[['平日', '6:12', '22:40', '48本'], ['土曜', '6:45', '22:10', '36本'], ['日曜', '7:05', '21:30', '30本']] };
const VOICE = [['送信', 'フォームを送る', '送信'], ['検索', 'サイトの中をさがす', '検索（サイトの中）'], ['カートに入れる', '木のスプーンを購入リストへ追加', 'カートに入れる 木のスプーン']];
const ALTK = [['記事の写真', '雨あがりの駅前で、かさを閉じる人たちの写真。記事は「今年の梅雨明け」。'], ['ボタンの中の絵', '虫めがねの絵だけのボタン。押すと、検索の欄が開く。'], ['かざりの絵', '見出しの横に置いた、葉の模様。意味は無い。']];
NX.add('sr', { before:'読み上げのしくみと言葉', title:'聞こえ方を、1つずつ確かめる', layout:'cards lg', note:'表・ボタンの名前・画像の説明の3つは、見た目では気づけません。聞こえる言葉に直して確かめます。', items:[
  { name:'表を、1マスずつ聞く', en:'Table headers read aloud', wide:true, h:460, replay:false, tags:['体験'],
    demo:W(`<style>
.nx-accessibility-tb table{ width:100%; border-collapse:collapse; font-variant-numeric:tabular-nums; }
.nx-accessibility-tb :is(th, td){ height:46px; padding:0 10px; border-bottom:1px solid var(--border); text-align:start; font-weight:500; }
.nx-accessibility-tb tr:last-child > *{ border-bottom:0; }
.nx-accessibility-tb .h{ font-size:13px; font-weight:700; }
.nx-accessibility-tb td.on{ outline:3px solid var(--warn); outline-offset:-3px; font-weight:700; }
.nx-accessibility-say{ min-height:76px; padding:4px 0 0; font-size:clamp(22px, 6vw, 34px); font-weight:900; line-height:1.3; letter-spacing:-.02em; color:var(--stage-ink); }
</style><div class="kt-row"><span class="sg"></span></div><div class="nx-accessibility-paper nx-accessibility-tb tw"></div><div class="kt-row"><button type="button" class="kt-btn" data-m="0,-1" aria-label="左のマスへ">←</button><button type="button" class="kt-btn" data-m="0,1" aria-label="右のマスへ">→</button><button type="button" class="kt-btn" data-m="-1,0" aria-label="上のマスへ">↑</button><button type="button" class="kt-btn" data-m="1,0" aria-label="下のマスへ">↓</button><button type="button" class="kt-btn sp">声で聞く</button></div><div><span class="nx-accessibility-cap">聞こえる言葉（例）</span><div class="nx-accessibility-say sy" role="status"></div></div><div class="kt-verdict note"></div>`),
    init:(root) => { let good = 0, r = 1, c = 1, text = ''; const tw = $(root, '.tw');
      const build = () => { const H = good ? 'th' : 'td'; tw.innerHTML = `<table><tr>${['', ...BUS.c].map((x, i) => i ? `<${H} class="h"${good ? ' scope="col"' : ''}>${x}</${H}>` : '<td></td>').join('')}</tr>${BUS.r.map((x) => `<tr><${H} class="h"${good ? ' scope="row"' : ''}>${x[0]}</${H}>${x.slice(1).map((v) => `<td class="v">${v}</td>`).join('')}</tr>`).join('')}</table>`; };
      const at = () => tw.querySelectorAll('tr')[r + 1].children[c + 1];
      const show = (dr, dc) => { $$(tw, 'td.on').forEach((x) => x.classList.remove('on')); at().classList.add('on'); const v = BUS.r[r][c + 1]; text = good ? (dr && !dc ? `${BUS.r[r][0]}　${v}` : dc && !dr ? `${BUS.c[c]}　${v}` : `${BUS.r[r][0]}　${BUS.c[c]}　${v}`) : v; $(root, '.sy').textContent = text; };
      const mv = (dr, dc) => { const a = r + dr, b = c + dc; if (a < 0 || a > 2 || b < 0 || b > 2) return; r = a; c = b; show(dr, dc); };
      $$(root, '[data-m]').forEach((b) => { b.onclick = () => mv(...b.dataset.m.split(',').map(Number)); }); $(root, '.sp').onclick = () => speak(text.replace(/　/g, '、'));
      $(root, '.sg').append(seg(['見出しが、ただのマス', '見出しを th で作る'], (i) => { good = i; build(); show(1, 1); verdict($(root, '.note'), good ? 'ok' : 'bad', good ? '右へ動くと「終発　22:10」、下へ動くと「日曜　21:30」のように、<b>変わった方の見出し</b>が付いて聞こえます。' : '見た目は同じ表でも、聞こえるのは<b>数字だけ</b>です。何曜日の、何の時刻なのか分かりません。'); }, 0).el); return hush; },
    desc:'表は、1マスずつ動きながら聞きます。見出しを <code>&lt;th scope="col"&gt;</code>（列）・<code>&lt;th scope="row"&gt;</code>（行）で作ると、中身と<b>見出しが組</b>になって聞こえます。太字の <code>td</code> では伝わりません。読み方はソフトで少し違います。',
    prompt:'この料金表の HTML を直して。1行目の見出しは th scope="col"、左の列は th scope="row"、表の題は caption に入れる。見出しを2つにまとめた列（colspan）は、できれば表を2つに分けて。直した後、右と下へ1マス動いた時に何と読まれるかも書いて。',
    code:'<table>\n  <caption>バスの時刻（駅前行き）</caption>\n  <tr><td></td><th scope="col">始発</th></tr>\n  <tr><th scope="row">平日</th><td>6:12</td></tr>\n</table>', codeLabel:'HTML',
    source:[['W3C 表の作り方', 'https://www.w3.org/WAI/tutorials/tables/two-headers/'], ['MDN th 要素', 'https://developer.mozilla.org/ja/docs/Web/HTML/Reference/Elements/th']], checked:DAY },
  { name:'声で「送信」と言って、押せるか', en:'Label in name (2.5.3)', h:460, replay:false, tags:['体験'],
    demo:W(`<style>
.nx-accessibility-vo{ display:grid; }
.nx-accessibility-vo div{ display:grid; grid-template-columns:minmax(0, 11em) minmax(0, 1fr); gap:4px 16px; align-items:center; padding:9px 14px; }
.nx-accessibility-vo div + div{ border-top:1px solid var(--border); }
.nx-accessibility-vo b{ display:grid; place-items:center; min-height:44px; border:1px solid var(--text); border-radius:2px; }
.nx-accessibility-vo div.on b{ background:var(--accent); border-color:var(--accent); color:var(--accent-ink); }
.nx-accessibility-vo code{ padding:0; background:none; font-size:12.5px; line-height:1.5; }
@media (max-width:420px){ .nx-accessibility-vo div{ grid-template-columns:minmax(0, 1fr); } }
</style><div class="kt-row"><span class="sg"></span></div><div class="nx-accessibility-paper nx-accessibility-vo pg"></div><div><span class="nx-accessibility-cap">声で言う言葉を選ぶ</span><div class="kt-row" style="margin-top:6px">${VOICE.map((v, i) => `<button type="button" class="kt-btn" data-i="${i}">「${v[0]}」</button>`).join('')}</div></div><div class="kt-verdict note" role="status"></div>`),
    init:(root) => { let good = 0; const draw = (on) => { $(root, '.pg').innerHTML = VOICE.map((v, i) => `<div class="${i === on ? 'on' : ''}"><b>${v[0]}</b><code>aria-label="${esc(v[1 + good])}"</code></div>`).join(''); };
      $$(root, '[data-i]').forEach((b) => { b.onclick = () => { const v = VOICE[+b.dataset.i], hit = v[1 + good].includes(v[0]); draw(hit ? +b.dataset.i : -1); verdict($(root, '.note'), hit ? 'ok' : 'bad', hit ? `「${v[0]}」という名前の部品が見つかり、押せました。` : `「${v[0]}」という名前の部品は<b>ありません</b>。画面には見えているのに、声では押せません。`); }; });
      $(root, '.sg').append(seg(['名前が、見える言葉とちがう', '見える言葉から始める'], (i) => { good = i; draw(-1); verdict($(root, '.note'), '', '左が画面に見える言葉、右が読み上げや声の操作に伝わる名前です。下のボタンで、声を出したつもりで試します。'); }, 0).el); },
    desc:'声で操作する人は、<b>画面に見える言葉</b>をそのまま言います。<code>aria-label</code> に別の言い方を書くと、名前が合わず押せません。足したい説明があれば、見える言葉を先頭に置き、その後ろに続けます。見える言葉で足りるなら aria-label は要りません。',
    prompt:'見える文字があるボタンとリンクのうち、aria-label の中に見える文字がそのまま入っていない物を全部さがして表にして。直し方は、①aria-label を消す、②見える文字を先頭にして説明を後ろに足す、のどちらか。①を先に考えて。',
    source:[['WCAG 2.2 解説 2.5.3', U('label-in-name')]], checked:DAY },
  { name:'画像の説明（alt）の下書きを確かめる', en:'Alt text checker', h:480, replay:false, tags:['体験', '判定'],
    demo:W(`<div class="kt-row"><span class="sg"></span></div><div class="nx-accessibility-cap ct" style="font-size:14px;color:var(--stage-ink)"></div><label class="kt-lbl">alt に入れる言葉<textarea class="kt-in tx" rows="2" style="margin-top:6px;min-height:64px;font-size:16px"></textarea></label><div class="kt-row"><button type="button" class="kt-btn ex">良い例を入れる</button><span class="nx-accessibility-cap ln"></span></div><ul class="ax-res rs" role="status"></ul>`),
    init:(root) => { let k = 0; const tx = $(root, '.tx'), bad = ['IMG_2041.jpg', '虫めがねのアイコン', '葉のイラスト'], good = ['雨あがりの駅前で、かさを閉じて歩く人たち', '検索を開く', ''];
      const run = () => { const v = tx.value.trim(), n = [...v].length, R = []; $(root, '.ln').textContent = `${n}文字`;
        if (k === 2){ R.push(v ? ['warn', '意味の無い絵なので、<b>空（alt=""）</b>にします。書くと、聞く時間が長くなるだけです。'] : ['ok', '空の alt。読み飛ばされるので、これで正解です。']); }
        else if (!v) R.push(['bad', k ? 'ボタンの名前が無くなり、「ボタン」としか聞こえません。' : '記事の一部が、まるごとぬけてしまいます。']);
        else { if (/\.(jpe?g|png|webp|gif|avif)$|^(IMG|DSC|image|photo)[_\-\d]/i.test(v)) R.push(['bad', 'ファイルの名前のままです。']);
          if (/(写真|画像|イラスト|アイコン|の絵)(です)?。?$|^(画像|写真)[：:はの]/.test(v)) R.push(['warn', '「画像」「写真」「アイコン」は、読み上げソフトが先に言うので、ふつうは書きません。']);
          if (n > 100) R.push(['warn', '長めです。要点だけを alt に書き、くわしい説明は本文に回します。']); if (k === 1 && !/(開く|閉じる|する|検索|さがす|探す|戻る|消す|送る|見る)$/.test(v)) R.push(['warn', 'ボタンの中の絵には、見た目でなく<b>押すと起きる事</b>を書きます。']);
          if (k === 0 && n < 6 && !R.length) R.push(['warn', '短すぎて、場面が思い浮かびません。誰が・どこで・何を、の2つは入れます。']);
          if (!R.length) R.push(['ok', '決まりで分かるまちがいはありません。最後に、<b>絵を見ずに本文と続けて読んで</b>意味が通るかを確かめます。']); }
        $(root, '.rs').innerHTML = R.map(([c, t]) => `<li>${MK(c)}<span>${t}</span></li>`).join(''); };
      tx.oninput = run; $(root, '.ex').onclick = () => { tx.value = good[k]; run(); };
      $(root, '.sg').append(seg(ALTK.map((a) => a[0]), (i) => { k = i; $(root, '.ct').textContent = ALTK[i][1]; tx.value = bad[i]; run(); }, 0).el); },
    desc:'下書きを入れると、<b>機械で分かるまちがい</b>（ファイル名のまま、「画像」という言葉、長すぎ、かざりへの説明）を見つけます。文脈に合うかは機械には分かりません。W3C は、画像の役割から書き方を選ぶ早見表を公開しています。',
    prompt:'このページの画像を1枚ずつ、「内容を伝える・ボタンやリンクの中・かざり・図やグラフ」の4つに分けて。それぞれに合う alt を書き、かざりは alt="" にする。「画像」「写真」という言葉と、本文と同じ文のくり返しは入れない。迷った物は、理由を書いて私に聞いて。',
    source:[['W3C 画像の説明の早見表', 'https://www.w3.org/WAI/tutorials/images/decision-tree/']], checked:DAY },
] });
NX.add('sr', { title:'読み上げの、もう1歩先', layout:'rows', items:[
  T('ariaNotify（読み上げに直接知らせる）', 'ariaNotify()', '画面の文字を変えずに、読み上げソフトへ<b>一言だけ伝える</b> JavaScript の命令です。「行を消しました」のような短い知らせに向きます。主なブラウザで出そろったのは2026年9月なので、まだ <code>role="status"</code> の場所も残しておきます。', '表の行を消した時、ariaNotify が使えるブラウザでは「3行目を消しました」と知らせ、使えなければ role="status" の要素に同じ文を入れる関数を作って。1秒に何度も呼ばれた時は、最後の1つだけを伝えて。', [['MDN ariaNotify', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/ariaNotify'], ['Web Platform Status', 'https://webstatus.dev/features/arianotify']], { code:"if ('ariaNotify' in document) document.ariaNotify('3行目を消しました');\nelse statusEl.textContent = '3行目を消しました';" }),
  T('表の題（caption）', 'Table caption', '表のすぐ上に付ける題です。<code>&lt;table&gt;</code> の中の最初に書くと、表に入った時に<b>何の表かが先に聞こえます</b>。見出しの文字を上に置くだけでは、表とは結び付きません。題には、範囲や時点も入れると役に立ちます。', 'ページの中の表すべてに caption を付けて。「料金表」だけでなく「月ごとの料金（税込・2026年12月）」のように、何を・いつの時点かを入れる。見た目は今の見出しと同じになるように CSS を調整して。', [['W3C 表の題と説明', 'https://www.w3.org/WAI/tutorials/tables/caption-summary/']]),
  T('図の説明を、2段に分ける', 'Long description', 'グラフや地図は、短い alt だけでは足りません。<b>alt に「何の図で、何が言えるか」</b>を1文、数字や道順の全部は、すぐ下の表か文に書きます。その文は、目で見る人にも役に立つので、かくさずに見せるのがおすすめです。', 'この折れ線グラフに、2段の説明を付けて。alt は「何のグラフか＋一番言いたい事」を60字以内で。その下に、details で開ける「数字の表」を置いて、全部の値を table で書いて。', [['W3C 複雑な画像', 'https://www.w3.org/WAI/tutorials/images/complex/']]),
  T('確かめた版を、書いておく', 'Test environment record', '読み上げソフトは年に何度も新しくなり、読み方も変わります。確かめたら<b>ソフトの版・ブラウザの版・日付</b>を残します。NVDA は、2026年12月21日に 2026.3.3 が出ました。「NVDA で確認ずみ」だけでは、後で同じ事を試せません。', '読み上げの確認の記録表を作って。列は、日付・ソフトと版・ブラウザと版・OS・試したページ・した操作・聞こえた言葉・直す所。NVDA と Chrome、VoiceOver と Safari の2組で、申し込みの流れを試す前提で、空の表と手順を出して。', [['NV Access のお知らせ', 'https://www.nvaccess.org/post/category/news/']]),
] });

/* ================= 色と文字 ================= */
NX.add('color', { before:'色と文字の基準', title:'端末の「見やすくする設定」に合わせる', layout:'cards lg', note:'使う人が OS で色や濃さを変えていることがあります。こちらの色が消えても、形と意味が残る作りにします。', items:[
  { name:'強制カラーで、消える物と残る物', en:'forced-colors', wide:true, h:470, replay:false, tags:['体験'],
    demo:W(`<style>
.nx-accessibility-fc{ display:grid; grid-template-columns:minmax(74px, 7em) minmax(0, 1fr) minmax(0, 1fr); }
.nx-accessibility-fc > *{ display:flex; align-items:center; min-height:72px; padding:8px 12px; border-top:1px solid #d5dae0; }
.nx-accessibility-fc > :nth-child(-n+3){ min-height:40px; border-top:0; font-size:12.5px; font-weight:700; }
.nx-accessibility-fc{ background:#fff; color:#1f2328; }
.nx-accessibility-fc .b{ display:inline-grid; place-items:center; min-height:44px; padding:0 14px; border-radius:3px; background:#0b5566; color:#fff; font-weight:700; font-size:13.5px; }
.nx-accessibility-fc .b.k{ border:2px solid transparent; }
.nx-accessibility-fc .i{ display:inline-grid; place-items:center; min-height:44px; padding:0 12px; background:#eef2f4; border:1px solid #767d86; font-size:13.5px; }
.nx-accessibility-fc .i.s{ border-color:#767d86; box-shadow:0 0 0 3px #d4700c; } .nx-accessibility-fc .i.o{ outline:3px solid #d4700c; outline-offset:2px; }
.nx-accessibility-fc .w{ position:relative; width:60px; height:32px; border-radius:16px; background:#0b5566; } .nx-accessibility-fc .w::after{ content:""; position:absolute; right:4px; top:4px; width:24px; height:24px; border-radius:50%; background:#fff; }
.nx-accessibility-fc .w.k{ border:2px solid transparent; box-sizing:border-box; } .nx-accessibility-fc .w.k::after{ content:"✓"; right:2px; top:2px; display:grid; place-items:center; color:#0b5566; font:900 14px/1 var(--font); }
@media (max-width:480px){ .nx-accessibility-fc{ grid-template-columns:4.4em minmax(0, 1fr) minmax(0, 1fr); } .nx-accessibility-fc > *{ padding:8px 6px; } .nx-accessibility-fc .b{ padding:0 8px; } }
.nx-accessibility-fc.fc{ background:#000; color:#fff; } .nx-accessibility-fc.fc > *{ border-color:#fff; }
.nx-accessibility-fc.fc :is(.b, .i, .w){ background:#000; color:#fff; box-shadow:none; }
.nx-accessibility-fc.fc :is(.b.k, .w.k, .i){ border-color:#fff; } .nx-accessibility-fc.fc .i.o{ outline-color:#1aebff; }
.nx-accessibility-fc.fc .w::after{ background:#000; } .nx-accessibility-fc.fc .w.k::after{ color:#fff; }
</style><div class="kt-row"><span class="sg"></span></div><div class="nx-accessibility-paper nx-accessibility-fc bx"><span></span><span>色の面だけ</span><span>枠線と印も付ける</span><span>ボタン</span><span><i class="b" style="font-style:normal">予約する</i></span><span><i class="b k" style="font-style:normal">予約する</i></span><span>選んだ所</span><span><i class="i s" style="font-style:normal">2名</i></span><span><i class="i o" style="font-style:normal">2名</i></span><span>オンの印</span><span><i class="w" role="img" aria-label="オン（色だけ）"></i></span><span><i class="w k" role="img" aria-label="オン（枠線と印つき）"></i></span></div><div class="kt-verdict note"></div>`),
    init:(root) => { $(root, '.sg').append(seg(['いつもの色', '強制カラー（再現）'], (i) => { $(root, '.bx').classList.toggle('fc', !!i); verdict($(root, '.note'), i ? 'warn' : '', i ? '左の列は、ボタンの形も、選んだ所の印も、オンの印も<b>消えました</b>。影と背景の色が使われなくなるからです。右の列は枠線と印が残ります。' : 'どちらの列も、ちがいはほとんど分かりません。「強制カラー」に切りかえてください。'); }, 0).el); },
    desc:'Windows の「コントラスト テーマ」などを使う人の画面では、色が<b>決まった数色に置きかわり</b>、影は消えます。面の色だけで形を作ったボタンは、ただの文字に見えます。ふだんは見えない透明の枠線を付けておくと、その時だけ枠が現れます。見本の色は一例です。',
    prompt:'forced-colors: active の時に、形や状態が消える部品を直して。背景色だけのボタンには border:1px solid transparent、box-shadow のフォーカスは outline に、オンとオフは色のほかに印を付ける。アイコンは currentColor で描く。Chrome の開発者ツールの Rendering で forced-colors を再現して確かめる手順も書いて。',
    code:'.button { border: 1px solid transparent; }\n@media (forced-colors: active) {\n  .switch[aria-checked="true"] { background: Highlight; }\n}', codeLabel:'CSS',
    source:[['MDN forced-colors', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors']], checked:DAY },
  { name:'1行の長さと、行の間を動かす', en:'Line length & spacing (1.4.8)', h:470, replay:false, tags:['体験', '計算'],
    demo:W(`<style>
.nx-accessibility-ln{ padding:18px 16px; height:200px; box-sizing:border-box; overflow:auto; }
.nx-accessibility-ln p{ margin:0; font-size:15px; }
.nx-accessibility-rg{ display:grid; grid-template-columns:6.5em minmax(0, 1fr) 4.2em; gap:0 12px; align-items:center; font-size:13.5px; }
.nx-accessibility-rg input{ width:100%; height:44px; margin:0; accent-color:var(--accent); } .nx-accessibility-rg output{ font:700 17px/1 var(--mono); text-align:end; }
</style><div class="nx-accessibility-paper nx-accessibility-ln" tabindex="0" aria-label="読みくらべる文章"><p>港の朝は早い。まだ暗いうちから船が戻り、市場の明かりが水面に長くのびる。氷を運ぶ音、名前を呼ぶ声、長ぐつの足音。日がのぼるころには、もう一日の半分が終わっている。店の人は湯気の立つ茶わんを両手で包み、空の色を見て、明日の天気を言い当てる。</p></div><div class="nx-accessibility-rg"><label for="nxln1">1行の字数</label><input id="nxln1" class="a" type="range" min="12" max="60" value="60"><output class="ao"></output><label for="nxln2">行の間</label><input id="nxln2" class="b" type="range" min="10" max="24" value="12"><output class="bo"></output></div><div class="kt-verdict note" role="status"></div>`),
    init:(root) => { const p = $(root, 'p'), a = $(root, '.a'), b = $(root, '.b'), run = () => { const n = +a.value, h = b.value / 10; p.style.maxWidth = n + 'em'; p.style.lineHeight = h; $(root, '.ao').textContent = n + '字'; $(root, '.bo').textContent = h.toFixed(1); const real = Math.min(n, Math.floor(p.clientWidth / 15)), bad = []; if (real > 40) bad.push('1行が40字をこえ、次の行の頭を見失いやすい'); if (h < 1.5) bad.push('行の間がせまく、となりの行が目に入る'); if (real < 15) bad.push('1行が短く、目が何度も往復する');
        verdict($(root, '.note'), bad.length ? 'warn' : 'ok', `いまの画面では1行およそ<b>${real}字</b>。` + (bad.length ? bad.join('。') + '。' : '読みやすい範囲です。')); }; a.oninput = b.oninput = run; run(); },
    desc:'WCAG の AAA には、日本語なら<b>1行40字まで</b>、行の間は1.5以上、両はしをそろえない、という決まりがあります。必ず守る AA ではありませんが、読むのに時間がかかる人にも、ふつうの人にも効きます。パソコンの広い画面で、文が横に長くなりすぎるのを防ぎます。',
    prompt:'記事ページの本文を読みやすく直して。max-width は 38em（1行40字まで）、line-height は 1.8、段落の間は 1.5em、text-align は justify を使わず左ぞろえ。文字を200%に拡大しても、横に動かさずに読めるか確かめて。',
    source:[['WCAG 2.2 解説 1.4.8', U('visual-presentation')]], checked:DAY },
] });
NX.into('color', '色と文字の基準', [
  T('prefers-contrast（差を強くしてほしい設定）', 'prefers-contrast', '「コントラストを上げる」を選んだ人に合わせる CSS の条件です。<code>more</code> の時は、うすい灰色の文字と線を濃くし、半透明の面を不透明にします。全部を黒と白にする必要はなく、<b>ふだん弱くしている所だけ</b>を戻します。', '@media (prefers-contrast: more) の時だけ、補足の文字色と罫線の色を濃くし、半透明の面を不透明にする CSS を書いて。色は CSS 変数の値を差しかえる形にして、部品ごとの上書きはしないで。', [['MDN prefers-contrast', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-contrast']]),
]);

/* ================= フォーム ================= */
const LOGIN = [['パスワードを打つ', (p, a) => p || a ? ['ok', p ? '貼り付けや自動入力が助けになる' : '別の方法を選べる'] : ['bad', '覚えて打つしかない']], ['届いた6けたの番号を打つ', (p, a) => p || a ? ['ok', p ? '写さずに貼り付けられる' : '別の方法を選べる'] : ['bad', '見て、覚えて、打ち直すしかない']], ['ゆがんだ文字を読んで打つ', (p, a) => a ? ['ok', '別の方法を選べる'] : ['bad', '読み取って写すテストになっている']], ['「自転車の写真」を選ぶ', (p, a) => a ? ['ok', '別の方法を選べる'] : ['warn', 'AA は通る。AAA（3.3.9）は通らない']]];
NX.add('forms', { before:'フォームの基本', title:'時間とログインで、止まらせない', layout:'cards lg', items:[
  { name:'時間切れの前に知らせて、延ばせる', en:'Timing adjustable (2.2.1)', h:440, replay:false, tags:['体験'],
    demo:W(`<style>
.nx-accessibility-tm{ display:grid; grid-template-columns:auto minmax(0, 1fr); gap:4px 22px; align-items:end; padding:16px; }
.nx-accessibility-tm .nx-accessibility-num{ font-size:72px; }
.nx-accessibility-tm label{ grid-column:1 / -1; margin-top:10px; font-size:13px; font-weight:700; }
.nx-accessibility-tm input{ min-height:44px; margin-top:4px; font-size:16px; }
.nx-accessibility-tm .bar{ height:1px; background:var(--border-strong); } .nx-accessibility-tm .bar i{ display:block; height:3px; margin-top:-1px; background:var(--accent); }
</style><div class="kt-row"><span class="sg"></span><button type="button" class="kt-btn pri st">始める</button></div><div class="nx-accessibility-paper nx-accessibility-tm"><span class="nx-accessibility-num n"></span><div><span class="nx-accessibility-cap">席の取り置き</span><div class="bar"><i></i></div></div><label>お店へのメモ<input class="kt-in tx" type="text" autocomplete="off"></label></div><div class="kt-row wr" hidden><b style="font-size:15px">まもなく時間切れです</b><button type="button" class="kt-btn pri ex">10秒延ばす</button></div><div class="kt-verdict note" role="status"></div>`),
    init:(root) => { let good = 0, t = 10, tm = null, n = 0; const tx = $(root, '.tx'), wr = $(root, '.wr');
      const draw = () => { $(root, '.n').innerHTML = `${t}<small>秒</small>`; $(root, '.n').style.color = t <= 5 && tm ? 'var(--bad)' : ''; $(root, '.bar i').style.width = Math.min(100, t * 10) + '%'; };
      const stop = () => { clearInterval(tm); tm = null; }, reset = () => { stop(); t = 10; n = 0; wr.hidden = true; tx.value = '窓ぎわの席を希望します'; $(root, '.st').textContent = '始める'; draw(); };
      const tick = () => { t--; if (good && t === 5){ wr.hidden = false; verdict($(root, '.note'), 'warn', '残り5秒で知らせました。ボタン1つで延ばせます。'); } if (t <= 0){ stop(); wr.hidden = true; $(root, '.st').textContent = 'もう一度'; if (good) verdict($(root, '.note'), 'ok', '時間は切れましたが、<b>メモは残っています</b>。続きから始められます。'); else { tx.value = ''; verdict($(root, '.note'), 'bad', '何も言わずに終わり、<b>書いたメモが消えました</b>。読むのや打つのに時間がかかる人は、何度やっても終わりません。'); } } draw(); };
      $(root, '.st').onclick = () => { reset(); $(root, '.st').textContent = 'やり直す'; verdict($(root, '.note'), '', '数え始めました。'); tm = setInterval(tick, 1000); draw(); };
      $(root, '.ex').onclick = () => { t += 10; n++; wr.hidden = true; verdict($(root, '.note'), 'ok', `${n}回延ばしました。本物では、少なくとも10回は延ばせるようにします。`); draw(); };
      $(root, '.sg').append(seg(['だまって終わる', '知らせて延ばす'], (i) => { good = i; reset(); verdict($(root, '.note'), '', '「始める」を押すと、10秒を数えます（見本なので短くしています）。'); }, 0).el); return stop; },
    desc:'制限時間があるなら、<b>切れる前に知らせ、簡単な操作で延ばせる</b>ようにします。WCAG では、知らせてから20秒以上の余裕を取り、10回以上延ばせることを求めます。競売のように時間が本質の物は例外です。切れても、書いた物は残します。',
    prompt:'申し込みフォームの時間切れ（15分）を直して。残り2分で role="alertdialog" の窓を出し、「続ける」を押すだけで15分延ばす。延ばす回数に上限は付けない。切れた時も入力は端末に残し、ログインし直したら続きから始められるようにして。カード番号は残さないで。',
    source:[['WCAG 2.2 解説 2.2.1', U('timing-adjustable')]], checked:DAY },
  { name:'このログイン、覚える力がいる？', en:'Accessible authentication (3.3.8)', h:440, replay:false, tags:['体験', '判定', 'WCAG 2.2'],
    demo:W(`<div class="kt-row"><span class="kt-lbl">貼り付けと自動入力</span><span class="s1"></span></div><div class="kt-row"><span class="kt-lbl">パスキーなど別の方法</span><span class="s2"></span></div><ul class="ax-res rs"></ul><div class="nx-accessibility-side"><div class="nx-accessibility-cap">WCAG 2.2 の AA で通る段</div><div><span class="nx-accessibility-num n" role="status"></span></div></div>`),
    init:(root) => { let p = 0, a = 0, ready = 0; const run = () => { if (!ready) return; const R = LOGIN.map(([t, f]) => [t, ...f(p, a)]); $(root, '.rs').innerHTML = R.map(([t, c, w]) => `<li>${MK(c)}<span><b>${t}</b><br><span class="nx-accessibility-cap">${w}</span></span></li>`).join(''); const n = R.filter((x) => x[1] !== 'bad').length; $(root, '.n').innerHTML = `${n}<small>/ ${R.length}</small>`; };
      $(root, '.s1').append(seg(['止める', '許す'], (i) => { p = i; run(); }, 0).el); $(root, '.s2').append(seg(['無い', 'ある'], (i) => { a = i; run(); }, 0).el); ready = 1; run(); },
    desc:'ログインの途中で、<b>覚える・書き写す・なぞを解く</b>ことだけを求めない、という WCAG 2.2 の基準です。貼り付けと自動入力を許すだけで、パスワードも6けたの番号も通ります。写真を選ぶ形は AA では例外ですが、見えない人には難しいので、別の方法も用意します。',
    prompt:'ログイン画面を WCAG 2.2 の 3.3.8 に合わせて直して。パスワード欄と確認番号の欄で貼り付けを止めているコードを消し、autocomplete は current-password と one-time-code にする。番号の欄は1けたずつに分けず1つにする。パスキーでも入れるようにする場合の手順も書いて。',
    source:[['WCAG 2.2 解説 3.3.8', U('accessible-authentication-minimum')]], checked:DAY },
] });
NX.into('forms', 'フォームの基本', [
  T('助けの場所を、どのページでも同じにする', 'Consistent help (3.2.6)', '問い合わせ先・チャット・よくある質問へのリンクを、<b>どのページでも同じ順番の所</b>に置きます。困っている時に探し回らせないための、WCAG 2.2 で増えた基準（A）です。助けを新しく作れという決まりではなく、「あるなら場所をそろえる」という決まりです。', '問い合わせ・チャット・よくある質問のリンクが、ページによって上・下・メニューの中とばらばらになっている。全部のページで、フッターの同じ順番にそろえて。申し込みフォームの途中でも消えないようにして。', [['WCAG 2.2 解説 3.2.6', U('consistent-help')]]),
  T('問い合わせを、電話だけにしない', 'Multiple contact methods', '電話だけだと、<b>耳の聞こえない人・声を出しにくい人</b>は問い合わせられません。メール・フォーム・チャットなど、文字で送れる道を1つは並べます。予約の取り消しや本人確認のような急ぎの用事ほど、抜けていないかを見ます。', '問い合わせページを見直して。電話しか書いていない用事（予約の取り消し・紛失の届け）に、文字で送れる方法を足す。電話番号の横には、受付時間と、文字での問い合わせ先を同じ大きさで並べて。', [['W3C WAI：聞こえ方のちがいと、Webのかべ（英語）', 'https://www.w3.org/WAI/people-use-web/abilities-barriers/auditory/']]),
]);

/* ================= 動画 ================= */
const CUE = [[0, '', '', 'とびらをたたく音', 0], [3, 'ハル', '……だれ？', '', 1], [6, '', '', '雨の音が強くなる', 0], [9, 'ミナ（外から）', 'わたし。かさ、忘れたでしょう。', '', 1], [13, 'ハル', 'ありがとう。入って。', '', 1], [16, '', '', '遠くで汽笛', 0]];
NX.add('media', { before:'画像・動画・音声', title:'音を消して、伝わるかを見る', layout:'cards lg', items:[
  { name:'音の無い画面で、字幕をくらべる', en:'Captions vs dialogue only', wide:true, h:460, replay:false, tags:['体験'],
    demo:W(`<style>
.nx-accessibility-cu{ display:grid; align-content:end; min-height:190px; padding:20px; background:linear-gradient(180deg, #16202a, #0d1319 70%); color:#f3f5f7; }
.nx-accessibility-cu .t{ position:absolute; left:20px; top:16px; font:500 12.5px/1 var(--mono); color:#a9b6c2; }
.nx-accessibility-cu .c{ min-height:2.9em; font-size:clamp(18px, 5vw, 26px); font-weight:700; line-height:1.45; text-wrap:balance; }
.nx-accessibility-cu .c small{ display:block; font-size:13px; font-weight:500; color:#a9b6c2; }
</style><div class="kt-row"><span class="sg"></span></div><div class="nx-accessibility-paper nx-accessibility-cu"><span class="t"></span><div class="c"></div></div><div class="nx-accessibility-side"><label class="kt-lbl">場面を送る<input class="tm" type="range" min="0" max="5" value="0" style="width:100%;height:44px;margin:0;accent-color:var(--accent)"></label><div><span class="nx-accessibility-cap">伝わる出来事</span><br><span class="nx-accessibility-num n"></span></div></div><div class="kt-verdict note" role="status"></div>`),
    init:(root) => { let k = 0; const tm = $(root, '.tm'), run = () => { const [t, who, line, snd, talk] = CUE[+tm.value], c = $(root, '.c'); $(root, '.t').textContent = `0:${String(t).padStart(2, '0')}　無音`;
        c.innerHTML = k === 0 ? '' : talk ? (k === 2 ? `<small>${who}</small>` : '') + line : k === 2 ? `［${snd}］` : '';
        const n = k === 0 ? 0 : k === 1 ? 3 : 6; $(root, '.n').innerHTML = `${n}<small>/ 6</small>`;
        const lost = k === 0 || (k === 1 && !talk); verdict($(root, '.note'), k === 2 ? 'ok' : lost ? 'bad' : 'warn', k === 2 ? '話す人の名前と、せりふでない音も分かります。' : lost ? `ここで起きた事「<b>${snd || line}</b>」は、伝わっていません。` : `せりふは読めますが、<b>${who}</b>が言ったことは分かりません。`); };
      tm.oninput = run; $(root, '.sg').append(seg(['字幕なし', 'せりふだけ', '話す人と音も書く'], (i) => { k = i; run(); }, 0).el); },
    desc:'聞こえない人のための字幕は、<b>せりふ・話す人・大事な音</b>の3つを書きます。外国語の訳の字幕とは役割がちがいます。W3C は、自動で作った字幕は、直さないままでは要件を満たすのに足りないと説明しています。電車の中で音を消して見る人にも役に立ちます。',
    prompt:'この動画の自動字幕（WebVTT）を直して。話す人が画面に見えない時は名前を付け、話の理解に要る音は［とびらをたたく音］のように書く。1つの字幕は2行まで、せりふの切れ目で分ける。固有名詞と数字は、私が確かめられるように一覧にして。',
    code:'WEBVTT\n\n00:00.000 --> 00:02.500\n［とびらをたたく音］\n\n00:03.000 --> 00:05.000\nハル：……だれ？', codeLabel:'WebVTT',
    source:[['W3C 字幕の作り方', 'https://www.w3.org/WAI/media/av/captions/']], checked:DAY },
] });

/* ================= 確認とルール ================= */
const FIX = [['送信ボタンが、キーボードで押せない', 3, 3, 1], ['本文の灰色の文字がうすい', 2, 3, 1], ['問い合わせの動画に字幕が無い', 3, 1, 2], ['かざりの絵に説明が付いている', 1, 3, 1], ['古いPDFに見出しが無い', 2, 1, 3], ['日付を選ぶ部品が、ドラッグだけ', 3, 2, 2]], FW = { b:['', '不便', '使いにくい', '止まる'], u:['', '少ない', 'ふつう', '多い'], e:['', '1時間', '1日', '1週間'] };
NX.add('check', { before:'道具と、AIへの頼み方', title:'どれから直すかを決める', layout:'cards lg', items:[
  { name:'直す順番を決める', en:'Prioritizing fixes', h:520, replay:false, tags:['体験', '並べかえ'],
    demo:W(`<style>
.nx-accessibility-fx{ margin:0; padding:0; list-style:none; }
.nx-accessibility-fx li{ display:grid; grid-template-columns:44px minmax(0, 1fr); align-items:center; padding:8px 14px 8px 8px; }
.nx-accessibility-fx li + li{ border-top:1px solid var(--border); }
.nx-accessibility-fx i{ font:700 28px/1 var(--mono); font-style:normal; letter-spacing:-.04em; color:var(--muted); text-align:center; } .nx-accessibility-fx li:nth-child(-n+2) i{ color:var(--accent); }
.nx-accessibility-fx li:nth-child(-n+2) b{ font-size:15.5px; } .nx-accessibility-fx b{ font-weight:700; line-height:1.45; }
</style><div class="kt-row"><span class="sg"></span></div><ol class="nx-accessibility-paper nx-accessibility-fx"></ol><div class="kt-verdict note" role="status"></div>`),
    init:(root) => { const K = [[(x) => x[1] * 100 + x[2] * 10 - x[3], '<b>使えなくなる人がいる物</b>から並べました。迷ったら、この順です。'], [(x) => -x[3] * 100 + x[1] * 10 + x[2], 'すぐ直せる物から並べました。今日のうちに3つ片づきますが、重い問題が後ろに残ります。'], [(x) => x[2] * 100 + x[1] * 10 - x[3], '出てくる回数の多い物から並べました。共通の部品を直すと、全部のページに効きます。']];
      $(root, '.sg').append(seg(['困る重さ', '直す手間', '出てくる回数'], (i) => { $(root, 'ol').innerHTML = FIX.slice().sort((a, b) => K[i][0](b) - K[i][0](a)).map((x, j) => `<li><i>${j + 1}</i><span><b>${x[0]}</b><br><span class="nx-accessibility-cap">${FW.b[x[1]]}・回数は${FW.u[x[2]]}・手間は${FW.e[x[3]]}</span></span></li>`).join(''); verdict($(root, '.note'), '', K[i][1]); }, 0).el); },
    desc:'検査で100件見つかっても、同じ重さではありません。<b>その人が先へ進めなくなるか</b>、よく通る所か、直すのにどれだけかかるか、の3つで並べます。先に「申し込みが終えられる」状態を作り、細かい所は後から直します。',
    prompt:'アクセシビリティの検査で出た問題の一覧を渡します。「困る重さ（止まる・使いにくい・不便）」「出てくる回数」「直す手間」の3つを付けて、直す順に並べて。共通の部品を1つ直せば何ページに効くかも書いて。上から5件は、直すコードも出して。' },
] });
const CAO = [['内閣府：合理的配慮の提供が義務化', 'https://www8.cao.go.jp/shougai/suishin/sabekai_leaflet-r05.html'], ['内閣府：障害者差別解消法', 'https://www8.cao.go.jp/shougai/suishin/sabekai.html']];
NX.add('check', { before:'道具と、AIへの頼み方', title:'法律と規格の、いまの状態（2026年12月29日に確認）', layout:'rows', note:'決まりは国や事業の内容で変わります。大事な判断の前には、出典のページと専門家に確かめてください。', items:[
  T('JIS の改正は、いまどこまで来たか', 'JIS X 8341-3 revision', 'いまの日本の規格は 2016年版（中身は WCAG 2.0）のままです。WCAG 2.2 に合わせる改正は、2026年9月の総務省の研究会で、原案の提出が12月ごろ、<b>公示は2027年9月か10月の見こみ</b>と報告されました。待たずに、WCAG 2.2 の AA を目標にして作っておくと、後の直しが減ります。', '新しく作るサイトの目標を「WCAG 2.2 の AA」にしたい。いまの JIS X 8341-3:2016（WCAG 2.0 の AA）に入っていない、2.1 と 2.2 で増えた A と AA の基準だけを一覧にして。それぞれ、確かめ方を1行ずつ付けて。', [['総務省 研究会 第2回 議事要旨（2026年9月29日）', 'https://www.soumu.go.jp/main_content/001096069.pdf'], ['WAIC お知らせ', 'https://waic.jp/news/']]),
  T('「準拠」「一部準拠」「配慮」のちがい', 'Conformance wording', 'JIS への対応の書き方は3つに決まっています。<b>準拠</b>は、試験をして基準を全部満たした時。<b>一部準拠</b>は、試験をして一部を満たした時で、今後の方針も書きます。<b>配慮</b>は、試験の有無や結果を問わない書き方です。試験をせずに「準拠」とは書けません。', 'アクセシビリティ方針のページの文を確かめて。試験をしていないのに「準拠」と書いていないか、目標のレベル・対象の範囲・試験をした日・分かっている課題・問い合わせ先がそろっているかを見て、足りない所を直した文を出して。', [['WAIC 対応度表記ガイドライン', 'https://waic.jp/docs/jis2016/compliance-guidelines/202104/']]),
  T('先に整える事と、求められて応える事', 'Environment vs accommodation', '障害者差別解消法の2つの考え方です。ふだんからサイトを使いやすくしておくのは<b>環境の整備（努力義務）</b>。困っている人から求められて、負担が重すぎない範囲で応えるのが<b>合理的配慮（2024年4月から民間も義務）</b>。むずかしい時は断って終わりにせず、別の方法を一緒に探します。', '「サイトが読み上げソフトで使えない」と連絡が来た時の、受け答えの手順を作って。①困っている場面を聞く、②その場でできる代わりの方法（電話・メールでの代行）を出す、③直す予定を伝える、④記録する。断る時に使ってはいけない言い方も挙げて。', CAO),
  T('EU 向けに売るなら、欧州の法律も見る', 'European Accessibility Act', 'EU の人に向けた<b>ネット通販・銀行・電子書籍・切符の販売</b>などが対象で、2025年6月28日から適用されています。会社が日本にあっても、EU で売るなら関係します。サービスを出す小さな事業者には例外があります。国ごとに法律が作られているので、売る国の決まりを確かめます。', 'EU の3か国に向けて、手作り品を売るネットショップを開く。European Accessibility Act の対象になるかを確かめるための質問を10個作って。会社の人数・売上・売る物・売る国を聞く形で。最後に、専門家に相談する時に渡すメモの形にまとめて。', [['欧州委員会 European Accessibility Act', 'https://commission.europa.eu/strategy-and-policy/policies/justice-and-fundamental-rights/disability/european-accessibility-act-eaa_en'], ['AccessibleEU：2025年6月から適用', 'https://accessible-eu-centre.ec.europa.eu/content-corner/news/eaa-comes-effect-june-2025-are-you-ready-2025-01-31_en']]),
  T('WCAG 3.0 は、まだ下書き', 'WCAG 3.0 working draft', '次の大きな版として作られている物で、2026年9月10日の版も<b>作業中の下書き</b>です。中身も点の付け方も変わる途中なので、いま目標にするのは WCAG 2.2。AIが「最新は 3.0 です」と答えたら、W3C のページの一番上にある状態を見て確かめます。', 'アクセシビリティの資料を渡すので、WCAG の版についての記述を確かめて。「3.0 に準拠」と書いている所は 2.2 に直し、基準の番号（1.4.3 など）が 2.2 に本当にあるかを1つずつ照らして。2.2 で無くなった 4.1.1 が残っていないかも見て。', [['W3C WCAG 3.0', 'https://www.w3.org/TR/wcag-3.0/'], ['W3C WCAG 2.2 で変わった事', 'https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/']]),
] });
})();

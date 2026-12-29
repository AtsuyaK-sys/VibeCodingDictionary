/* あとから足した項目で共通に使う型（WD）。Webデザイン辞典（data/web-design-plus-*.js）のほか、UIコンポーネント・グラフ・配色・3Dの辞典（data/*-plus.js）でも使う
   HTML・CSS・JavaScript を1回だけ書くと、画面の見本も「そのまま動くコード」（1つのHTMLファイル）も、同じ元から作る。見本とコードが食いちがわない。

   WD.add('hover', { title:'節の題名', note:'節の説明', items:[
     WD.item({
       cls:'wd-dim',                         // いちばん外側のクラス。CSS は全部この名前で始める。@keyframes・view-transition-name・anchor-name なども、この名前で始める
       name, en, tags, desc, prompt, hint,   // ほかの項目と同じ欄。recipe・reduce・source・checked・level も使える
       html:`…`,                             // .wd-dim の中身。id は使わないか、cls で始める
       css:`.wd-dim{ --main:#1f6f5c; … }`,   // 先頭に、色・秒の変数を置く（写した人が、ここだけ替えればよいように）
       head:`<link …>`,                      // 書体が要る時だけ。Google Fonts の <link rel="stylesheet">（使う字だけを &text= で読む）
       js:(root) => { … return () => {…}; }, // 標準の書き方だけ（VD・WD は使わない）。返す関数は片づけ（timer を止めるなど。無ければ返さない）
     }),
   ] });
   - .wd-dim は、見本の枠いっぱい（高さ 100%）に広がる。写したコードでは、高さ H px・幅 520px までの箱になる
   - 幅で組みかえる時は @media でなく @container（いちばん外側に container-type:inline-size が付いている） */
window.WD = (function(){
const H = 230;   // 見本の高さ。同じ節の見本は、そろえる
const BASE = `*, *::before, *::after{ box-sizing:border-box; }
body{ margin:24px 16px; font:400 16px/1.7 system-ui, -apple-system, "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif; }
button, input, select, textarea{ font:inherit; color:inherit; }`;
// 本ページの共通の決まり（assets/dict.css の :focus-visible）は !important なので、見本で決めた枠の色が負ける。本ページに置く時だけ、見本の側にも付ける
const ringOf = (css) => css.replace(/([^{}]*focus-visible[^{}]*\{)([^}]*)/g, (m, sel, body) => sel + body.replace(/\b(outline(?:-color)?:[^;}]+?)(\s*(?:;|$))/g, '$1 !important$2'));
const plain = (s) => String(s || '').replace(/<[^>]+>/g, '');
// 字下げをそろえる（1行目は字下げが無いことがあるので、2行目から数える）
function dedent(s){
  const L = String(s).replace(/^\s*\n/, '').trimEnd().split('\n');
  const n = Math.min(...L.slice(/^\S/.test(L[0]) ? 1 : 0).filter((x) => x.trim()).map((x) => x.match(/^ */)[0].length));
  return Number.isFinite(n) ? L.map((x) => x.startsWith(' '.repeat(n)) ? x.slice(n) : x).join('\n') : L.join('\n');
}
const boxOf = (x) => `.${x.cls}{ container-type:inline-size; position:relative; width:100%; height:100%; overflow:hidden; }`;
// そのまま保存すれば動く、1つのHTMLファイル
function file(x){
  const js = x.js ? `\n<script>\n(${dedent(x.js.toString())})(document.querySelector('.${x.cls}'));\n</` + 'script>' : '';
  return `<!DOCTYPE html>\n<html lang="ja">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${plain(x.name)}</title>\n${x.head ? dedent(x.head) + '\n' : ''}<style>\n${BASE}\n\n/* 見本の大きさ。自分のページに合わせて変える */\n.${x.cls}{ container-type:inline-size; position:relative; max-width:${x.w || 520}px; height:${x.h || H}px; margin:0 auto; overflow:hidden; }\n\n${dedent(x.css)}\n</style>\n</head>\n<body>\n<div class="${x.cls}">\n${dedent(x.html)}\n</div>${js}\n</body>\n</html>`;
}
function mount(el, x){
  if (!document.querySelector(`style[data-wd="${x.cls}"]`)){ const s = document.createElement('style'); s.dataset.wd = x.cls; s.textContent = boxOf(x) + '\n' + ringOf(dedent(x.css)); document.head.append(s); }
  if (x.head && !document.querySelector(`[data-wd-head="${x.cls}"]`)){ const t = document.createElement('template'); t.innerHTML = x.head; [...t.content.children].forEach((n) => { n.dataset.wdHead = x.cls; document.head.append(n); }); }
  const root = document.createElement('div'); root.className = x.cls; root.innerHTML = x.html; el.replaceChildren(root);
  el.wdItem = x;   // 点検の道具から使う
  return x.js ? x.js(root) : null;
}
// 横に送る見本で、終わりの先まで指で送ると、ブラウザが前のページへもどってしまう。
// ページ全体で止めると、ふだんの「もどる」まで効かなくなるので、その見本の上にいる間だけ止める
const wide = (t) => {
  if (!t.closest || !t.closest('.stage-inner')) return false;
  for (let e = t; !e.classList.contains('stage-inner'); e = e.parentElement) if (e.scrollWidth > e.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return true;
  return false;
};
const stay = (on) => { document.documentElement.style.overscrollBehaviorX = on ? 'none' : ''; };
document.addEventListener('touchstart', (e) => stay(wide(e.target)), { passive:true });
['touchend', 'touchcancel'].forEach((type) => document.addEventListener(type, () => stay(false), { passive:true }));
document.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') stay(wide(e.target)); });
const item = (x) => ({ ...x, h:x.h || H, stage:'free', html:undefined, css:undefined, js:undefined, head:undefined, w:undefined, cls:undefined,
  code:file(x), codeLabel:'そのまま動くコード（1つのHTMLファイル）', init:(el) => mount(el, x) });
// タブに節を足す。before に節の題名を書くと、その前に入る
function add(tab, sec){
  const t = TABS.find((x) => x.id === tab); if (!t) return console.error('タブが無い：' + tab);
  const i = sec.before ? t.sections.findIndex((s) => s.title === sec.before) : -1;
  i < 0 ? t.sections.push(sec) : t.sections.splice(i, 0, sec);
}
return { item, add, file, H };
})();

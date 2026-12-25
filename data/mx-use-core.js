/* 「実務のUI」のタブで共通に使う型（US）
   1件＝どのサイトやアプリにもある部品1つ。HTML・CSS・JavaScript を1回だけ書くと、
   画面の見本も、「そのまま動くコード」（1つのHTMLファイル）も、同じ元から作る。見本とコードが食いちがわない。

   US.item({
     cls:'um-hold',                       // いちばん外側のクラス。CSS は全部この名前で始める。@keyframes と view-transition-name も、この名前で始める
     name, en, tags, desc, recipe, reduce, prompt,   // ほかの辞典と同じ欄
     html:`…`,                            // .um-hold の中身。id は使わないか、cls で始める
     css:`.um-hold{ --main:#1f6f5c; … }`, // 先頭に、色・角・秒の変数を置く（写した人が、ここだけ替えればよいように）
     js:(root) => { … return () => {…}; },// 標準の書き方だけ（VD・MX・US は使わない）。返す関数は片づけ（timer を止めるなど。無ければ返さない）
     states:[                             // 見本の上のボタン。押すと、はじめから作り直して、その状態にする
       { t:'ふつう' },
       { t:'押している途中', note:'0.6秒で離すと、もどる', do:async (u) => { u.down('.go'); await u.wait(600); } },
     ],
     from:[['motion-machines/linkage', '項目の名前', '借りた考え方を1文で']],   // もとにした動き
   })
   states の u で使える物：$(q) $$(q) click(q) type(q, 文字) set(q, 値) check(q, 真偽) key(q, 'Enter') down(q) up(q) drag(q, dx, dy, ミリ秒) focus(q) scroll(q, 位置) wait(ミリ秒)
   キーボードの枠は、色を --focus に入れて outline:3px solid var(--focus) と書く（辞典の中でも、同じ色の枠になる）
   幅で組みかえる時は @media でなく @container（いちばん外側に container-type:inline-size が付いている）。「スマホの幅」でも、写した先でも同じに動く。 */
window.US = (function(){
const h = (...a) => VD.h(...a);
const BASE = `*, *::before, *::after{ box-sizing:border-box; }
body{ margin:0; font:400 16px/1.7 system-ui, -apple-system, "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif; }
button, input, select, textarea{ font:inherit; color:inherit; }`;
const plain = (s) => String(s || '').replace(/<[^>]+>/g, '');
// 字下げをそろえる（1行目は字下げが無いことがあるので、2行目から数える）
function dedent(s){
  const L = String(s).replace(/^\s*\n/, '').trimEnd().split('\n');
  const n = Math.min(...L.slice(/^\S/.test(L[0]) ? 1 : 0).filter((x) => x.trim()).map((x) => x.match(/^ */)[0].length));
  return Number.isFinite(n) ? L.map((x) => x.startsWith(' '.repeat(n)) ? x.slice(n) : x).join('\n') : L.join('\n');
}
const cssOf = (x) => `.${x.cls}{ container-type:inline-size; }\n${dedent(x.css)}`;
// そのまま保存すれば動く、1つのHTMLファイル
function file(x){
  const js = x.js ? `\n<script>\n(${dedent(x.js.toString())})(document.querySelector('.${x.cls}'));\n</` + 'script>' : '';
  return `<!DOCTYPE html>\n<html lang="ja">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${plain(x.name)}</title>\n<style>\n${BASE}\n\n${cssOf(x)}\n</style>\n</head>\n<body>\n<div class="${x.cls}">\n${dedent(x.html)}\n</div>${js}\n</body>\n</html>`;
}

function item(x){
  return { wide:true, replay:false, resize:false, foldPrompt:true, ...x, html:undefined, css:undefined, js:undefined, states:undefined, from:undefined, us:x,
    code:file(x), codeLabel:'そのまま動くコード（1つのHTMLファイル）', search:[(x.states || []).map((s) => s.t).join(' '), (x.from || []).map((f) => f[1]).join(' ')].join(' '),
    init:(el) => mount(el, x) };
}

/* 見本が画面の右下にある間は、ページの「↑」をかくす（見本の中のボタンに重なるため） */
const CORNER = new Set();
function corner(view){
  const mark = () => document.body.classList.toggle('us-onapp', CORNER.size > 0);
  const eye = new IntersectionObserver((L) => { CORNER[L[L.length - 1].isIntersecting ? 'add' : 'delete'](view); mark(); }, { rootMargin:'-88% 0px 0px 0px' }); eye.observe(view);
  return () => { eye.disconnect(); CORNER.delete(view); mark(); };
}

function mount(el, x){
  if (!document.querySelector(`style[data-us="${x.cls}"]`)) document.head.append(h('style', { 'data-us':x.cls }, cssOf(x)));
  const states = x.states && x.states.length ? x.states : [{ t:'ふつう' }];
  const view = h('div', { class:'us-view' }), note = h('p', { class:'us-note', role:'status' });
  const btns = states.map((s, i) => h('button', { type:'button', 'aria-pressed':'false', onclick:() => go(i) }, s.t));
  const phone = h('button', { type:'button', class:'us-phone', 'aria-pressed':'false', onclick:() => { phone.setAttribute('aria-pressed', String(view.classList.toggle('phone'))); go(now); } }, 'スマホの幅');
  const other = h('button', { type:'button', onclick:() => { const u = URL.createObjectURL(new Blob([file(x)], { type:'text/html;charset=utf-8' })); window.open(u, '_blank', 'noopener'); setTimeout(() => URL.revokeObjectURL(u), 60000); } }, '別の画面で開く');
  const from = (x.from || []).map(([p, name, how]) => { const [f, t] = p.split('/'); return h('p', { class:'us-from' }, h('span', null, 'もとにした動き'), h('a', { href:`${f}.html?q=${encodeURIComponent(name)}#${t}` }, name), h('span', null, how)); });
  el.append(h('div', { class:'us' },
    h('div', { class:'us-bar' }, h('div', { class:'us-states', role:'group', 'aria-label':'見る状態を選ぶ' }, btns), h('div', { class:'us-tools' }, phone, other)),
    view, h('div', { class:'us-foot' }, note, from)));
  let off = null, turn = 0, now = 0;
  const uncorner = corner(view);
  const stop = () => { if (typeof off === 'function') try{ off(); }catch(e){ console.error(e); } off = null; };
  function build(){ stop(); const root = h('div', { class:x.cls + ' us-root', html:x.html }); view.replaceChildren(root); off = x.js ? x.js(root) : null; return root; }
  async function go(i){
    const me = ++turn, root = build(), s = states[i]; now = i;
    btns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    note.textContent = s.note || ''; view.removeAttribute('data-ready');
    if (s.do) try{ await s.do(helper(root, () => me === turn && root.isConnected)); }catch(e){ if (e !== STOP) console.error(plain(x.name), s.t, e); }
    if (me === turn) view.dataset.ready = String(i);
  }
  go(0);
  el.usGo = go; el.usItem = x;   // 点検の道具から使う
  return () => { turn++; uncorner(); stop(); };
}

/* ---- 状態を作るための、代わりの手 ---- */
const STOP = {};
function helper(root, live){
  const find = (q) => { if (!live()) throw STOP; if (typeof q !== 'string') return q; const e = root.querySelector(q); if (!e) throw new Error('見つからない：' + q); return e; };
  const at = (e) => { const r = e.getBoundingClientRect(); return { clientX:r.left + r.width / 2, clientY:r.top + r.height / 2 }; };
  const ptr = (e, type, p) => e.dispatchEvent(new PointerEvent(type, { bubbles:true, cancelable:true, composed:true, pointerId:1, isPrimary:true, pointerType:'mouse', button:0, buttons:type === 'pointerup' ? 0 : 1, ...p }));
  const wait = (ms) => new Promise((a, b) => setTimeout(() => live() ? a() : b(STOP), ms));
  const fire = (e, ...t) => t.forEach((n) => e.dispatchEvent(new Event(n, { bubbles:true })));
  return { root, wait, $:find, $$:(q) => [...root.querySelectorAll(q)],
    click:(q) => find(q).click(), focus:(q) => find(q).focus({ preventScroll:true }), scroll:(q, y) => { find(q).scrollTop = y; },
    set:(q, v) => { const e = find(q); e.value = v; fire(e, 'input', 'change'); },
    check:(q, v = true) => { const e = find(q); if (e.checked !== v) e.click(); },
    async type(q, s, ms = 40){ const e = find(q); for (const c of s){ find(e); e.value += c; fire(e, 'input'); await wait(ms); } fire(e, 'change'); },
    key(q, key, o = {}){ const e = find(q); e.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles:true, cancelable:true, ...o })); e.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles:true, ...o })); },
    down:(q) => { const e = find(q); ptr(e, 'pointerdown', at(e)); }, up:(q) => { const e = find(q); ptr(e, 'pointerup', at(e)); },
    async drag(q, dx, dy, ms = 500, end = true){
      const e = find(q), p = at(e), n = Math.max(2, Math.round(ms / 16)); ptr(e, 'pointerdown', p);
      for (let i = 1; i <= n; i++){ await wait(16); const k = i / n, z = k * k * (3 - 2 * k); ptr(e, 'pointermove', { clientX:p.clientX + dx * z, clientY:p.clientY + dy * z }); }
      if (end) ptr(e, 'pointerup', { clientX:p.clientX + dx, clientY:p.clientY + dy });
    },
  };
}

const tab = (t) => ({ id:'use', label:'実務のUI', icon:'▤', ...t });
return { item, tab, file };
})();

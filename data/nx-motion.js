/* motion — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const $ = (el, s) => el.querySelector(s), $$ = (el, s) => [...el.querySelectorAll(s)];
const EZ = 'cubic-bezier(.2,.8,.2,1)', IO = 'cubic-bezier(.65,0,.35,1)', DAY = '2026年12月29日';
const RM = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// 動きを減らす設定の時は、動かさずに終わりの形へ
const anim = (el, kf, o) => el.animate(kf, RM() ? Object.assign({}, o, { duration:1, delay:0 }) : o);
// 見本の中のタイマー。片づける時に、まとめて止める
function timers(){ const L = new Set(); return { after(ms, fn){ const id = setTimeout(() => { L.delete(id); fn(); }, ms); L.add(id); return id; }, stop(id){ clearTimeout(id); L.delete(id); }, off(){ L.forEach(clearTimeout); L.clear(); } }; }
// 見本用のCSSを、1回だけ足す（この辞典の css ファイルは変えない）
const CSS = `
.nx-motion-w{ width:min(340px, calc(100% - 28px)); margin:0 auto; font-size:13.5px; line-height:1.6; color:var(--stage-ink); text-align:left; position:relative; }
.nx-motion-b{ min-height:44px; padding:0 18px; border:0; border-radius:3px; background:var(--accent); color:var(--accent-ink); font:700 14px/1.3 var(--font); cursor:pointer; }
.nx-motion-b.t{ background:transparent; color:var(--stage-ink); box-shadow:inset 0 0 0 1px var(--border-strong); }
.nx-motion-b.p{ padding:0 10px; background:transparent; color:var(--accent); text-decoration:underline; text-underline-offset:.25em; }
.nx-motion-b:focus-visible, .nx-motion-w :focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
.nx-motion-row{ display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
.nx-motion-n{ font-size:12.5px; color:var(--muted); }
.nx-motion-seg{ display:inline-flex; gap:0; border-bottom:1px solid var(--border-strong); }
.nx-motion-seg button{ min-height:44px; padding:0 13px; border:0; background:none; font:500 13.5px var(--font); color:var(--muted); cursor:pointer; box-shadow:inset 0 0 0 transparent; transition:color .2s, box-shadow .2s; }
.nx-motion-seg button[aria-pressed="true"], .nx-motion-seg button[aria-selected="true"]{ color:var(--stage-ink); font-weight:700; box-shadow:inset 0 -3px 0 var(--accent); }
.nx-motion-list{ list-style:none; margin:0; padding:0; }
.nx-motion-sf{ background:var(--surface); color:var(--text); }

/* 取り消せる残り時間 */
.nx-motion-undo{ padding-top:14px; }
.nx-motion-undo li{ overflow:hidden; }
.nx-motion-undo li > div{ display:flex; align-items:center; gap:10px; min-height:45px; border-bottom:1px solid var(--border-strong); }
.nx-motion-undo li b{ flex:1; font-weight:500; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.nx-motion-undo .bar{ position:absolute; left:0; right:0; top:172px; display:flex; align-items:center; min-height:50px; padding:0 4px 0 16px; background:var(--text); color:var(--bg); border-radius:3px; overflow:hidden; visibility:hidden; }
.nx-motion-undo .bar span{ flex:1; }
.nx-motion-undo .bar button{ min-height:44px; padding:0 14px; border:0; background:none; color:inherit; font:700 14px var(--font); text-decoration:underline; text-underline-offset:.25em; cursor:pointer; }
.nx-motion-undo .bar i{ position:absolute; left:0; bottom:0; width:100%; height:3px; background:currentColor; transform-origin:0 50%; }

/* 押せない理由 */
.nx-motion-why{ padding-top:14px; display:grid; gap:10px; }
.nx-motion-why label{ display:grid; gap:4px; font-size:13px; font-weight:700; position:relative; }
.nx-motion-why input[type=text]{ height:44px; padding:0 12px; border:1px solid var(--border-strong); border-radius:3px; background:var(--surface); color:var(--text); font:500 15px var(--font); width:100%; }
.nx-motion-why label.ck{ display:flex; align-items:center; gap:10px; min-height:44px; padding:0 8px; margin:0 -8px; border-radius:3px; }
.nx-motion-why label.ck input{ width:22px; height:22px; accent-color:var(--accent); }
.nx-motion-why .lack{ box-shadow:0 0 0 2px var(--bad); }
.nx-motion-why .msg{ min-height:22px; font-size:13px; font-weight:700; color:var(--bad); }
.nx-motion-why .go{ position:relative; overflow:hidden; height:50px; border:1px solid var(--border-strong); border-radius:3px; background:var(--surface-2); color:var(--text); font:700 15px var(--font); cursor:pointer; }
.nx-motion-why .go i{ position:absolute; inset:0; background:color-mix(in srgb, var(--accent) 24%, var(--surface)); transform:scaleX(0); transform-origin:0 50%; transition:transform .45s ${EZ}, background .2s .3s; }
.nx-motion-why .go.full i{ background:var(--accent); }
.nx-motion-why .go span{ position:relative; }
.nx-motion-why .go.full{ color:var(--accent-ink); border-color:transparent; transition:color .1s .25s; }

/* 長押しメニュー */
.nx-motion-hold{ position:absolute; inset:0; user-select:none; -webkit-user-select:none; }
.nx-motion-hold .it{ position:absolute; left:50%; top:18px; width:min(300px, calc(100% - 28px)); translate:-50% 0; padding:16px 58px 16px 18px; background:var(--surface); color:var(--text); touch-action:pan-y; -webkit-touch-callout:none; transition:transform .5s cubic-bezier(.3,0,.6,1); }
.nx-motion-hold .it b{ display:block; font:800 19px/1.5 "Shippori Mincho", serif; }
.nx-motion-hold .it.dn{ transform:scale(.95); }
.nx-motion-hold .it .dots{ position:absolute; right:4px; top:10px; width:44px; height:44px; border:0; background:none; font:700 20px/1 var(--font); color:var(--muted); cursor:pointer; }
.nx-motion-hold .menu{ position:absolute; z-index:3; width:176px; background:var(--text); color:var(--bg); border-radius:4px; overflow:hidden; box-shadow:0 14px 34px rgb(0 0 0 / .28); }
.nx-motion-hold .menu button{ display:block; width:100%; min-height:44px; padding:0 16px; border:0; border-top:1px solid color-mix(in srgb, currentColor 22%, transparent); background:none; color:inherit; font:500 14px var(--font); text-align:left; cursor:pointer; }
.nx-motion-hold .menu button:first-child{ border-top:0; }
.nx-motion-hold .menu button:hover, .nx-motion-hold .menu button:focus-visible{ background:color-mix(in srgb, currentColor 18%, transparent); outline-offset:-3px; }
.nx-motion-hold .say{ position:absolute; left:14px; right:14px; bottom:10px; text-align:center; }

/* 先に変えて、失敗したら戻す */
.nx-motion-opt{ padding-top:12px; }
.nx-motion-opt .sw{ display:flex; align-items:center; justify-content:space-between; width:100%; min-height:62px; padding:0; border:0; border-block:1px solid var(--border-strong); background:none; color:inherit; font:700 15px var(--font); cursor:pointer; text-align:left; margin-top:12px; }
.nx-motion-opt .sw .tr{ flex:none; width:56px; height:30px; border-radius:15px; background:var(--border-strong); position:relative; transition:background .2s; }
.nx-motion-opt .sw .tr::after{ content:""; position:absolute; left:3px; top:3px; width:24px; height:24px; border-radius:50%; background:var(--surface); transition:transform .22s ${EZ}; }
.nx-motion-opt .sw[aria-checked="true"] .tr{ background:var(--accent); }
.nx-motion-opt .sw[aria-checked="true"] .tr::after{ transform:translateX(26px); }
.nx-motion-opt .sw.back .tr, .nx-motion-opt .sw.back .tr::after{ transition-duration:.55s; }
.nx-motion-opt .st{ min-height:46px; margin-top:10px; font-size:13px; }
.nx-motion-opt .st.ng{ color:var(--bad); font-weight:700; }

/* 割りこみ・重ねて始める など、線の図 */
.nx-motion-cv{ position:relative; width:100%; height:150px; }
.nx-motion-cv canvas{ position:absolute; inset:0; }

/* 絞り込み */
.nx-motion-flt{ padding-top:6px; }
.nx-motion-flt .g{ display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:6px; margin-top:12px; height:168px; align-content:start; position:relative; }
.nx-motion-flt .g div{ height:52px; background:var(--surface); color:var(--text); display:grid; place-items:center; font:800 17px/1 "Shippori Mincho", serif; }
.nx-motion-flt .g div[data-k="1"]{ box-shadow:inset 0 -3px 0 var(--accent); }
.nx-motion-flt .g div[data-k="2"]{ background:var(--text); color:var(--bg); }
.nx-motion-flt output{ margin-left:auto; font:700 22px/1 var(--mono); }

/* タブの高さ */
.nx-motion-tab{ padding-top:4px; }
.nx-motion-tab .body{ overflow:hidden; background:var(--surface); color:var(--text); }
.nx-motion-tab .body > div{ padding:14px 16px; line-height:1.8; }
.nx-motion-tab .next{ margin-top:12px; padding-top:10px; border-top:1px solid var(--border-strong); font-weight:700; }

/* 枠がすべる */
.nx-motion-foc{ padding-top:16px; display:grid; grid-template-columns:1fr 1fr; gap:12px; }
.nx-motion-foc input, .nx-motion-foc button{ height:46px; min-width:0; border:0; border-bottom:1px solid var(--border-strong); border-radius:0; background:var(--surface); color:var(--text); font:500 14px var(--font); padding:0 12px; width:100%; }
.nx-motion-foc button{ background:var(--text); color:var(--bg); font-weight:700; border:0; cursor:pointer; }
.nx-motion-foc .wide{ grid-column:1 / -1; }
.nx-motion-foc input:focus, .nx-motion-foc button:focus{ outline:3px solid transparent; }
.nx-motion-foc .ring{ position:absolute; left:0; top:0; border:3px solid var(--focus); border-radius:4px; pointer-events:none; opacity:0; transition:transform .19s ${EZ}, width .19s ${EZ}, height .19s ${EZ}, opacity .12s; }

/* 入力の続き */
.nx-motion-gho{ padding-top:22px; }
.nx-motion-gho .f{ position:relative; background:var(--surface); color:var(--text); border-bottom:2px solid var(--text); }
.nx-motion-gho input, .nx-motion-gho .g{ width:100%; height:52px; padding:0 12px; border:0; background:none; font:500 15px/52px var(--font); letter-spacing:0; }
.nx-motion-gho input{ position:relative; color:inherit; display:block; }
.nx-motion-gho .g{ position:absolute; inset:0; color:var(--muted); white-space:pre; overflow:hidden; pointer-events:none; }
.nx-motion-gho .g u{ visibility:hidden; text-decoration:none; }
.nx-motion-gho .g s{ text-decoration:none; }

/* 変わった所に色が残る */
.nx-motion-new{ padding-top:10px; }
.nx-motion-new table{ width:100%; border-collapse:collapse; margin-top:8px; font-variant-numeric:tabular-nums; }
.nx-motion-new td{ height:33px; border-bottom:1px solid var(--border-strong); padding:0 6px; white-space:nowrap; }
.nx-motion-new td:nth-child(2){ width:100%; overflow:hidden; text-overflow:ellipsis; max-width:0; }
.nx-motion-new td:last-child{ text-align:right; font-weight:700; }

/* 左右に払う */
.nx-motion-swp{ padding-top:12px; }
.nx-motion-swp li{ position:relative; overflow:hidden; border-bottom:1px solid var(--border-strong); }
.nx-motion-swp .un{ position:absolute; inset:0; display:flex; align-items:center; justify-content:space-between; padding:0 18px; font-weight:700; color:#fff; background:#0f6a40; }
.nx-motion-swp .un.l{ background:#a02222; }
.nx-motion-swp .un span{ opacity:0; }
.nx-motion-swp .un.r span:first-child, .nx-motion-swp .un.l span:last-child{ opacity:1; }
.nx-motion-swp .top{ position:relative; display:flex; align-items:center; min-height:52px; padding-left:14px; background:var(--surface); color:var(--text); touch-action:pan-y; cursor:grab; user-select:none; -webkit-user-select:none; }
.nx-motion-swp .top b{ flex:1; font-weight:500; }
.nx-motion-swp .top button{ width:44px; height:44px; border:0; background:none; font:500 13px var(--font); color:var(--muted); cursor:pointer; }

/* 並べかえ */
.nx-motion-ord{ padding-top:12px; }
.nx-motion-ord ol{ list-style:none; margin:0; padding:0; position:relative; background:color-mix(in srgb, var(--stage-ink) 9%, transparent); }
.nx-motion-ord li{ position:relative; display:flex; align-items:center; height:44px; background:var(--surface); color:var(--text); border-bottom:1px solid var(--border); will-change:transform; }
.nx-motion-ord li.mv{ transition:transform .2s ${EZ}; }
.nx-motion-ord li.up{ z-index:2; box-shadow:0 14px 28px rgb(0 0 0 / .26); }
.nx-motion-ord li button{ width:48px; height:44px; border:0; background:none; color:var(--muted); font:700 16px/1 var(--mono); cursor:grab; touch-action:none; }

/* 引っぱって更新 */
.nx-motion-ptr{ position:absolute; inset:14px 0 0; width:min(300px, calc(100% - 28px)); left:50%; translate:-50% 0; overflow:hidden; background:var(--surface-2); color:var(--text); }
.nx-motion-ptr .hd{ position:absolute; left:0; right:0; top:0; height:58px; display:flex; align-items:center; justify-content:center; gap:10px; font-size:13px; font-weight:700; }
.nx-motion-ptr .hd svg{ width:26px; height:26px; fill:none; stroke:var(--accent); stroke-width:2.5; stroke-linecap:round; }
.nx-motion-ptr .pg{ position:relative; min-height:100%; background:var(--surface); touch-action:none; cursor:grab; user-select:none; -webkit-user-select:none; }
.nx-motion-ptr .pg .tt{ display:flex; align-items:center; justify-content:space-between; padding:4px 4px 4px 16px; border-bottom:1px solid var(--border); font-weight:700; }
.nx-motion-ptr .pg p{ margin:0; padding:9px 16px; border-bottom:1px solid var(--border); font-size:13.5px; }

/* 写真を払って閉じる */
.nx-motion-pho{ position:absolute; inset:0; overflow:hidden; }
.nx-motion-pho .im{ background:radial-gradient(60% 30% at 62% 56%, #ffe9c4 0, rgb(255 214 160 / .55) 30%, transparent 70%), linear-gradient(#31475c 0, #7d8f98 30%, #d9b48c 50%, #f0cf9f 57%, #28475a 57.5%, #3c6070 70%, #122a3a 100%); }
.nx-motion-pho .th{ position:absolute; left:24px; top:24px; width:112px; height:78px; border:0; padding:0; cursor:zoom-in; }
.nx-motion-pho .cap{ position:absolute; left:150px; right:16px; top:26px; line-height:1.7; }
.nx-motion-pho .bg{ position:absolute; inset:0; background:#0d1114; opacity:0; pointer-events:none; }
.nx-motion-pho .big{ position:absolute; left:24px; top:24px; width:112px; height:78px; transform-origin:0 0; touch-action:none; cursor:grab; visibility:hidden; }
.nx-motion-pho .x{ position:absolute; right:6px; top:6px; min-width:64px; height:44px; border:0; background:none; color:#fff; font:700 14px var(--font); cursor:pointer; visibility:hidden; }

/* details */
.nx-motion-det{ padding-top:14px; interpolate-size:allow-keywords; }
.nx-motion-det details{ border-bottom:1px solid var(--border-strong); }
.nx-motion-det summary{ min-height:46px; display:flex; align-items:center; justify-content:space-between; font-weight:700; cursor:pointer; list-style:none; }
.nx-motion-det summary::-webkit-details-marker{ display:none; }
.nx-motion-det summary::after{ content:"＋"; font:400 20px/1 var(--mono); transition:rotate .3s ${EZ}; }
.nx-motion-det details[open] summary::after{ rotate:45deg; }
.nx-motion-det details p{ margin:0; padding:0 0 14px; }
.nx-motion-det details::details-content{ block-size:0; opacity:0; overflow:clip; transition:block-size .34s ${EZ}, opacity .24s, content-visibility .34s allow-discrete; }
.nx-motion-det details[open]::details-content{ block-size:auto; opacity:1; }
@media (prefers-reduced-motion:reduce){ .nx-motion-det details::details-content, .nx-motion-det summary::after{ transition:none; } }

/* 横に送る */
.nx-motion-car{ position:absolute; inset:0; }
.nx-motion-car .tr{ display:flex; gap:12px; height:184px; overflow-x:auto; scroll-snap-type:x mandatory; scrollbar-width:none; padding:14px 26px 0; scroll-padding:0 26px; }
.nx-motion-car .tr::-webkit-scrollbar{ display:none; }
.nx-motion-car .tr article{ flex:0 0 100%; scroll-snap-align:center; background:var(--surface); color:var(--text); padding:16px 18px; display:flex; flex-direction:column; justify-content:space-between; }
.nx-motion-car .tr article b{ font:800 clamp(52px, 18vw, 74px)/.95 "Shippori Mincho", serif; letter-spacing:-.04em; }
.nx-motion-car .ft{ display:flex; align-items:center; gap:4px; padding:4px 26px; }
.nx-motion-car .ft button{ width:44px; height:44px; border:0; background:none; color:inherit; font:500 20px/1 var(--font); cursor:pointer; }
.nx-motion-car .rail{ position:relative; flex:1; height:3px; background:var(--border-strong); }
.nx-motion-car .rail i{ position:absolute; top:0; height:3px; background:var(--accent); }

/* 枠の中のスクロール */
.nx-motion-scr{ position:absolute; inset:0; overflow-y:auto; background:var(--surface); color:var(--text); }
.nx-motion-scr .bar{ position:sticky; top:0; z-index:2; height:48px; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:15px; }
.nx-motion-scr .bar::before{ content:""; position:absolute; inset:0; background:var(--surface); border-bottom:1px solid var(--border-strong); opacity:var(--p, 0); }
.nx-motion-scr .bar span{ position:relative; opacity:var(--q, 0); transform:translateY(calc((1 - var(--q, 0)) * 14px)); }
.nx-motion-scr h5{ margin:0; padding:2px 20px 14px; font:800 36px/1.2 "Shippori Mincho", serif; letter-spacing:-.02em; transform-origin:0 100%; }
.nx-motion-scr p{ margin:0; padding:0 20px 16px; line-height:1.9; font-size:14px; }
.nx-motion-scr .dock{ position:sticky; bottom:0; padding:10px 20px; }
.nx-motion-scr .dock::before{ content:""; position:absolute; inset:0; background:var(--surface); border-top:1px solid var(--border-strong); opacity:calc(1 - var(--p, 0)); }
.nx-motion-scr .dock button{ position:relative; display:flex; align-items:center; justify-content:center; width:calc(100% - var(--p, 0) * 44%); min-height:48px; border:0; background:var(--text); color:var(--bg); font:700 15px var(--font); cursor:pointer; border-radius:2px; }

/* 重ねて始める */
.nx-motion-ov{ padding-top:12px; }
.nx-motion-ov .st{ height:92px; background:var(--surface); color:var(--text); padding:14px 18px; overflow:hidden; }
.nx-motion-ov .st b{ display:block; font:800 24px/1.35 "Shippori Mincho", serif; }
.nx-motion-ov .tl{ position:relative; height:44px; margin:12px 0 4px; border-left:1px solid var(--border-strong); }
.nx-motion-ov .tl i{ position:absolute; height:8px; background:var(--accent); }
.nx-motion-ov .tl i:nth-child(2){ background:var(--stage-ink); }
.nx-motion-ov .tl i:nth-child(3){ background:var(--muted); }
.nx-motion-ov input[type=range]{ flex:1; min-width:90px; height:44px; accent-color:var(--accent); }

/* どれが変わった？ */
.nx-motion-one{ padding-top:4px; }
.nx-motion-one .g{ display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:1px; margin:10px 0 8px; }
.nx-motion-one .g button{ height:44px; border:0; background:var(--surface); color:var(--text); font:700 17px/1 var(--mono); cursor:pointer; }
.nx-motion-one .g button.hit{ background:var(--text); color:var(--bg); }

/* 減らす設定の置きかえ */
.nx-motion-red{ display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:10px; }
.nx-motion-red > div{ position:relative; height:118px; background:var(--surface); color:var(--text); overflow:hidden; }
.nx-motion-red small{ position:absolute; left:10px; top:6px; font-size:12px; color:var(--muted); z-index:1; }
.nx-motion-red .o{ position:absolute; left:50%; top:56%; width:84px; margin-left:-42px; margin-top:-22px; height:44px; background:var(--text); color:var(--bg); display:grid; place-items:center; font-weight:700; font-size:13px; }
.nx-motion-sel{ height:44px; width:100%; border:1px solid var(--border-strong); border-radius:3px; background:var(--surface); color:var(--text); font:500 14px var(--font); padding:0 10px; }

/* 重さの点検・指示文 */
.nx-motion-chk{ padding-top:14px; }
.nx-motion-chk textarea{ display:block; width:100%; height:112px; resize:none; border:0; border-left:3px solid var(--accent); background:var(--surface); color:var(--text); font:500 13px/1.7 var(--mono); padding:10px 12px; }
.nx-motion-chk ul{ list-style:none; margin:10px 0 0; padding:0; height:150px; overflow-y:auto; }
.nx-motion-chk li{ display:grid; grid-template-columns:104px 1fr; gap:10px; padding:6px 0; border-bottom:1px solid var(--border-strong); font-size:13px; }
.nx-motion-chk li b{ font-family:var(--mono); font-size:13px; overflow-wrap:anywhere; }
.nx-motion-chk li.h span{ color:var(--bad); } .nx-motion-chk li.m span{ color:var(--warn); } .nx-motion-chk li.l span{ color:var(--ok); }
.nx-motion-mk{ padding-top:12px; display:grid; grid-template-columns:1fr 1fr; gap:6px 10px; }
.nx-motion-mk label{ display:grid; gap:2px; font-size:12.5px; font-weight:700; min-width:0; }
.nx-motion-mk .pv{ grid-column:1 / -1; height:74px; background:var(--surface); position:relative; overflow:hidden; }
.nx-motion-mk .pv i{ position:absolute; left:50%; top:50%; width:92px; height:40px; margin:-20px 0 0 -46px; background:var(--text); color:var(--bg); display:grid; place-items:center; font:700 13px var(--font); }
.nx-motion-mk .out{ grid-column:1 / -1; margin:0; padding:10px 12px; background:var(--surface); color:var(--text); font-size:13px; line-height:1.75; height:112px; overflow-y:auto; }
.nx-motion-mk .nx-motion-row{ grid-column:1 / -1; }
@media (prefers-reduced-motion:reduce){ .nx-motion-why .go i, .nx-motion-hold .it, .nx-motion-opt .sw .tr, .nx-motion-opt .sw .tr::after, .nx-motion-ord li.mv, .nx-motion-foc .ring{ transition-duration:.001s !important; } }
`;
const css = () => { if (!document.getElementById('nx-motion-css')) document.head.append(Object.assign(document.createElement('style'), { id:'nx-motion-css', textContent:CSS })); };
// 見本を作る関数の前に、CSSを足す
const demo = (fn) => (el) => { css(); return fn(el); };
const segOn = (box, fn) => { const bs = $$(box, 'button'); bs.forEach((b, i) => { b.onclick = () => { bs.forEach((x, j) => x.setAttribute('aria-pressed', i === j)); fn(i, b); }; }); };

/* ================= ボタンを押す：やり直す・理由を伝える ================= */
function undoDemo(el){
  const T = timers(), ul = $(el, 'ul'), bar = $(el, '.bar'), line = $(bar, 'i'), txt = $(bar, 'span');
  const ALL = ['見積書のお願い', '会議の場所が変わりました', '春の展示のご案内']; let rows = ALL.slice(), last = null, run = null, hold = false;
  const li = (t) => { const e = document.createElement('li'); e.innerHTML = `<div><b>${t}</b><button type="button" class="nx-motion-b p">消す</button></div>`; $(e, 'button').setAttribute('aria-label', t + 'を消す'); $(e, 'button').onclick = () => del(e, t); return e; };
  const hide = () => { run = null; last = null; anim(bar, [{ opacity:1, transform:'none' }, { opacity:0, transform:'translateY(10px)' }], { duration:180, easing:'ease-in', fill:'forwards' }).onfinish = () => { if (!run) bar.style.visibility = 'hidden'; if (!rows.length){ rows = ALL.slice(); ul.replaceChildren(...rows.map(li)); } }; };
  function del(e, t){
    const i = rows.indexOf(t); rows.splice(i, 1); last = { t, i };
    $(e, 'button').disabled = true;
    anim(e, [{ height:e.offsetHeight + 'px', opacity:1 }, { height:'0px', opacity:0 }], { duration:240, easing:IO, fill:'forwards' }).onfinish = () => e.remove();
    txt.textContent = '1件を消しました'; bar.style.visibility = 'visible';
    bar.getAnimations().forEach((a) => a.cancel()); anim(bar, [{ opacity:0, transform:'translateY(14px)' }, { opacity:1, transform:'none' }], { duration:220, easing:EZ });
    if (run) run.cancel();
    run = line.animate([{ transform:'scaleX(1)' }, { transform:'scaleX(0)' }], { duration:6000, easing:'linear', fill:'forwards' }); run.onfinish = hide; if (hold) run.pause();
  }
  $(bar, 'button').onclick = () => { if (!last) return; const { t, i } = last; run && run.cancel(); rows.splice(i, 0, t); const e = li(t); ul.insertBefore(e, ul.children[i] || null); const h = e.offsetHeight; anim(e, [{ height:'0px', opacity:0 }, { height:h + 'px', opacity:1 }], { duration:260, easing:EZ }); hide(); const b = $(e, 'button'); b.focus({ preventScroll:true }); };
  // 読んでいる間（マウスが乗る・キーボードで入る）は、時計を止める
  const stop = (on) => { hold = on; if (run) on ? run.pause() : run.play(); };
  bar.onmouseenter = () => stop(true); bar.onmouseleave = () => stop(false); bar.addEventListener('focusin', () => stop(true)); bar.addEventListener('focusout', () => stop(false));
  ul.replaceChildren(...rows.map(li));
  return () => T.off();
}
function whyDemo(el){
  const name = $(el, 'input[type=text]'), ck = $(el, 'input[type=checkbox]'), go = $(el, '.go'), fill = $(go, 'i'), msg = $(el, '.msg'), lb = $(go, 'span');
  const lack = () => [[name, 'お名前を入れると、送れます', name.value.trim()], [ck, '決まりを読んで、印を付けてください', ck.checked]].filter((x) => !x[2]);
  const up = () => { const n = 2 - lack().length; fill.style.transform = `scaleX(${n / 2})`; go.classList.toggle('full', n === 2); go.setAttribute('aria-disabled', n < 2); lb.textContent = n < 2 ? `申しこむ（あと${2 - n}つ）` : '申しこむ'; $$(el, '.lack').forEach((e) => { if (!lack().some((x) => x[0] === e || x[0].closest('label.ck') === e)) e.classList.remove('lack'); }); if (!$(el, '.lack')) msg.textContent = ''; };
  name.oninput = up; ck.onchange = up;
  go.onclick = () => { const L = lack(); if (!L.length){ msg.style.color = 'var(--ok)'; msg.textContent = '受けつけました'; return; }
    const [t, m] = L[0], box = t === ck ? ck.closest('label') : t; msg.style.color = ''; msg.textContent = m; box.classList.add('lack');
    anim(box, [{ transform:'translateX(0)' }, { transform:'translateX(-5px)' }, { transform:'translateX(4px)' }, { transform:'translateX(0)' }], { duration:260, easing:'ease-out' }); t.focus({ preventScroll:true }); };
  up();
}
function holdDemo(el){
  const T = timers(), it = $(el, '.it'), say = $(el, '.say'), host = $(el, '.nx-motion-hold'); let id = 0, p0 = null, menu = null;
  const close = (word) => { if (!menu) return; const m = menu; menu = null; if (word) say.textContent = word; anim(m, [{ opacity:1, transform:'none' }, { opacity:0, transform:'scale(.92)' }], { duration:120, easing:'ease-in', fill:'forwards' }).onfinish = () => m.remove(); };
  const open = (x, y, key) => { close(); it.classList.remove('dn'); const w = 176, hh = 132, W = host.clientWidth, H = host.clientHeight, l = clamp(x, 8, W - w - 8), t = clamp(y, 8, H - hh - 8);
    menu = document.createElement('div'); menu.className = 'menu'; menu.setAttribute('role', 'menu'); menu.innerHTML = ['写しをとる', '名前を変える', '棚から外す'].map((s) => `<button type="button" role="menuitem">${s}</button>`).join(''); menu.style.cssText = `left:${l}px;top:${t}px;transform-origin:${x - l}px ${y - t}px`; host.append(menu);
    anim(menu, [{ opacity:0, transform:'scale(.5)' }, { opacity:1, transform:'none' }], { duration:220, easing:EZ });
    const bs = $$(menu, 'button'); bs.forEach((b, i) => { b.onclick = () => { close(`「${b.textContent}」を選びました`); $(it, '.dots').focus({ preventScroll:true }); }; b.onkeydown = (e) => { const d = { ArrowDown:1, ArrowUp:-1 }[e.key]; if (d){ e.preventDefault(); bs[(i + d + bs.length) % bs.length].focus(); } if (e.key === 'Escape'){ close('やめました'); $(it, '.dots').focus({ preventScroll:true }); } }; }); if (key) bs[0].focus({ preventScroll:true }); say.textContent = '押した所から開きました'; };
  const at = (e) => { const r = host.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  it.onpointerdown = (e) => { if (e.target.closest('.dots') || e.button) return; close(); p0 = at(e); it.classList.add('dn'); say.textContent = 'そのまま、0.5秒'; id = T.after(500, () => { const p = p0; p0 = null; open(p[0], p[1]); }); };
  it.onpointermove = (e) => { if (!p0) return; const p = at(e); if (Math.hypot(p[0] - p0[0], p[1] - p0[1]) > 10) cancel('動いたので、やめました'); };
  const cancel = (w) => { if (!p0) return; p0 = null; T.stop(id); it.classList.remove('dn'); say.textContent = w; };
  it.onpointerup = () => cancel('早く離すと、開きません'); it.onpointercancel = () => cancel('カードを、押し続ける');
  it.oncontextmenu = (e) => { e.preventDefault(); if (menu) return; T.stop(id); p0 = null; const p = at(e); open(p[0], p[1]); };
  $(it, '.dots').onclick = (e) => { const r = e.currentTarget.getBoundingClientRect(), h = host.getBoundingClientRect(); open(r.left + 22 - h.left, r.bottom - h.top - 8, true); };
  host.addEventListener('pointerdown', (e) => { if (menu && !menu.contains(e.target)) close('外を押したので、閉じました'); }, true);
  return () => T.off();
}
function optDemo(el){
  const T = timers(), sw = $(el, '.sw'), st = $(el, '.st'); let fail = false, id = 0, real = false;
  segOn($(el, '.nx-motion-seg'), (i) => { fail = !!i; });
  sw.onclick = () => { T.stop(id); sw.classList.remove('back'); const want = sw.getAttribute('aria-checked') !== 'true'; sw.setAttribute('aria-checked', want); st.className = 'st'; st.textContent = '見た目は、押した瞬間に変わる。うしろで送っている…';
    id = T.after(1300, () => { if (fail && want !== real){ sw.classList.add('back'); sw.setAttribute('aria-checked', real); st.className = 'st ng'; st.textContent = '保存できなかったので、元に戻しました。もう一度押すと、送り直します。'; } else { real = want; st.textContent = '保存しました。画面は、もう変わっているので動かさない。'; } }); };
  return () => T.off();
}

NX.add('press', { before:'お祝い', title:'やり直す・理由を伝える', note:'押したあとに「しまった」「なぜ押せない？」となった人を、動きで助けます。消す・送る・保存するボタンを頼む時に、いっしょに書いておくと、つまずきがへります。', items:[
  { name:'消したあと、残り時間の線が縮む（取り消し）', en:'Undo with a timer line', tags:['WAAPI','定番'], h:276, stage:'free', hint:'「消す」を押す',
    demo:'<div class="nx-motion-w nx-motion-undo"><ul class="nx-motion-list"></ul><div class="bar" role="status"><span></span><button type="button">元に戻す</button><i></i></div></div>', init:demo(undoDemo),
    desc:'行はすぐに縮んで消え、下に<b>「元に戻す」</b>の帯が出る。帯の線が6秒かけて縮み、<b>あとどれだけ戻せるか</b>が目で分かる。帯にマウスを乗せるか、キーボードで入ると線が止まる。「本当に消しますか？」と毎回聞くより、手が止まらない。',
    prompt:'一覧の行を消したら、確認の窓を出さずに、行の高さを240msで0に縮めて消して。画面の下に「1件を消しました」「元に戻す」の帯を出し、帯の下の端の線を6秒かけて scaleX 1 → 0（linear）で縮めて。帯にマウスが乗っている間と、フォーカスがある間は時計を止めて。「元に戻す」で元の場所に戻し、線が無くなってから本当に消して。',
    recipe:[['行が消える','240ms・cubic-bezier(.65,0,.35,1)・高さと透明度'], ['残り時間の線','6s・linear・scaleX 1 → 0'], ['止まる時','マウスが乗る・フォーカスが入る'], ['戻る','260ms・元の順番の場所へ']],
    reduce:'行と帯の出入りはすぐ切りかえる。残り時間の線は、時間を伝える物なので残す。',
    source:[['WCAG 2.2.1 タイミング調整可能（W3C）', 'https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html']], checked:DAY },
  { name:'押せない理由を教えるボタン', en:'Disabled button that explains why', tags:['フォーム','アクセシビリティ'], h:296, stage:'free', hint:'空のまま押す',
    demo:'<div class="nx-motion-w nx-motion-why"><label>お名前<input type="text" autocomplete="off" placeholder="例：山田"></label><label class="ck"><input type="checkbox">決まりを読みました</label><div class="msg" role="status"></div><button type="button" class="go"><i></i><span></span></button></div>', init:demo(whyDemo),
    desc:'灰色のまま何も起きないボタンは、「こわれている」と思われる。この見本は、押すと<b>足りない欄へ目とカーソルを運び</b>、理由を1文で出す。欄がうまるたびに、ボタンの色が半分ずつ満ちていくので、<b>あといくつか</b>も分かる。',
    prompt:'申しこみのボタンを、必要な欄がうまるまで disabled にせず aria-disabled="true" にして、押せるままにして。足りない時に押したら、最初の足りない欄へフォーカスを移し、欄を260msで左右に5pxゆらし、理由を1文で出して。うまった欄の割合だけ、ボタンの背景色を左から scaleX で満たして（450ms）。文字は「申しこむ（あと1つ）」のように残りの数を入れて。',
    recipe:[['色が満ちる','450ms・cubic-bezier(.2,.8,.2,1)・scaleX 0 → .5 → 1'], ['欄がゆれる','260ms・左右 5px・1回だけ'], ['目の移動','足りない欄へフォーカス']],
    reduce:'ゆらさずに、枠の色と文だけで知らせる。',
    source:[['Focusability of disabled controls（W3C ARIA APG）', 'https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/']], checked:DAY },
  { name:'長押しで、押した所からメニューが開く', en:'Long-press context menu', tags:['スマホ','WAAPI'], h:270, stage:'free', hint:'カードを押し続ける',
    demo:'<div class="nx-motion-hold"><div class="it"><b>海辺の町の写真帳</b><span class="nx-motion-n">24ページ・きのう見ました</span><button type="button" class="dots" aria-label="メニューを開く">⋯</button></div><div class="say nx-motion-n" role="status">カードを、押し続ける</div></div>', init:demo(holdDemo),
    desc:'押している間、カードが<b>ゆっくり沈んで「待っている」</b>と伝え、0.5秒でメニューが<b>指の位置から</b>広がる。10px動いたら、スクロールと見て取りやめる。長押しは気づかれにくいので、同じメニューが開く「⋯」ボタンを必ず付ける。',
    prompt:'カードを500ms長押ししたら、押した座標を transform-origin にしてメニューを scale .5 → 1（220ms）で開いて。押している間は、カードを500msかけて .95 倍に沈めて。10px以上動いたら取り消し。右クリックでも同じメニューを開き、同じ物が開く「⋯」ボタンも置いて。Esc と外側のタップで閉じ、上下の矢印キーで選べるようにして。',
    recipe:[['沈む','500ms・cubic-bezier(.3,0,.6,1)・scale 1 → .95'], ['開く','220ms・cubic-bezier(.2,.8,.2,1)・押した所から'], ['閉じる','120ms'], ['取りやめ','10px 動いた・早く離した']],
    reduce:'沈めずに、枠の色だけ変える。メニューは、大きさを変えずに出す。' },
  { name:'先に変えて、失敗したらゆっくり戻す', en:'Optimistic toggle with rollback', tags:['通信','WAAPI'], h:250, stage:'free', hint:'「失敗する」でも押す',
    demo:'<div class="nx-motion-w nx-motion-opt"><div class="nx-motion-seg" role="group" aria-label="通信の結果"><button type="button" aria-pressed="true">うまくいく</button><button type="button" aria-pressed="false">失敗する</button></div><button type="button" class="sw" role="switch" aria-checked="false"><span>朝のお知らせを受けとる</span><span class="tr"></span></button><div class="st" role="status">押すと、返事を待たずに変わります。</div></div>', init:demo(optDemo),
    desc:'通信の返事を待たずに、<b>見た目を先に変える</b>（楽観的な更新）。だめだった時は、行きの0.22秒より<b>長い0.55秒で戻し</b>、文でも知らせる。すばやく戻すと、自分の押しまちがいに見えてしまう。お金や予約のように、まちがうと困る物には使わない。',
    prompt:'設定のスイッチを、押した瞬間に見た目を変えて（220ms）、うしろで保存して。保存に失敗したら、つまみを550msかけて元に戻し、「保存できなかったので、元に戻しました」と文で出して。成功した時は、画面を動かさない。続けて押された時は、最後の状態だけを送って。',
    recipe:[['変わる','220ms・cubic-bezier(.2,.8,.2,1)'], ['戻る','550ms（行きの2.5倍）'], ['知らせ','戻る動きと同時に、赤い文を出す']],
    reduce:'つまみをすべらせず、色と位置をすぐ切りかえる。文は同じように出す。' },
] });

/* ================= 状態が変わる：途中で変わる・入れかわる ================= */
function intrDemo(el){
  const box = $(el, '.nx-motion-cv'), c = VD.canvas(box), g = c.ctx, cs = getComputedStyle(el), v = (n) => cs.getPropertyValue(n).trim(), ink = v('--stage-ink'), acc = v('--accent'), bad = v('--bad'), line = v('--border-strong');
  const D = .9, ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; let dir = 0, ta = D, xa = 0, xb = 0, vb = 0, quiet = 0; const H = [];
  const flip = () => { dir = 1 - dir; ta = 0; quiet = 0; };
  const step = (dt) => { ta = Math.min(D, ta + dt); const k = ease(ta / D); xa = dir ? k : 1 - k;            // 上：決めた始点から、やり直す
    const a = (dir - xb) * 60 - vb * 15.5; vb += a * dt; xb += vb * dt;                                    // 下：いまの位置と速さから、続ける
    H.push([xa, xb]); if (H.length > 420) H.shift(); };
  const draw = () => { g.clearRect(0, 0, c.w, c.h); const R = c.w - 14, rh = 46, W = R - 4;
    [['× 始点から、やり直す', 0, 22, bad], ['○ いまの所から、続ける', 1, 100, acc]].forEach(([t, k, y0, col]) => {
      g.font = '700 13px "Zen Kaku Gothic New", sans-serif'; g.fillStyle = ink; g.fillText(t, 2, y0 - 8); g.strokeStyle = line; g.lineWidth = 1; g.beginPath(); g.moveTo(0, y0 + rh + .5); g.lineTo(R, y0 + rh + .5); g.stroke();
      const X = (i) => R - (H.length - 1 - i) / 420 * W, Y = (x) => y0 + rh - 5 - x * (rh - 10); g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); H.forEach((h, i) => { const jump = i && Math.abs(h[k] - H[i - 1][k]) > .12; i && !jump ? g.lineTo(X(i), Y(h[k])) : g.moveTo(X(i), Y(h[k])); }); g.stroke();
      g.strokeStyle = bad; g.setLineDash([3, 3]); g.beginPath(); H.forEach((h, i) => { if (i && Math.abs(h[k] - H[i - 1][k]) > .12){ g.moveTo(X(i), Y(H[i - 1][k])); g.lineTo(X(i), Y(h[k])); } }); g.stroke(); g.setLineDash([]);
      g.fillStyle = col; g.beginPath(); g.arc(R, Y(H[H.length - 1][k]), 7, 0, 7); g.fill(); }); };
  const plan = [20, 60, 95, 190, 225]; for (let i = 0; i < 400; i++){ if (plan.includes(i)) flip(); step(1 / 120); } draw();
  $(el, '.nx-motion-b').onclick = flip; let acc2 = 0;
  // 両方が止まったら、図をそのまま残す（流れて消えないように）
  return VD.loop(box, (dt) => { if (ta >= D && Math.abs(vb) < .01) quiet += dt; if (quiet > .25) return; acc2 += dt; while (acc2 > 1 / 120){ step(1 / 120); acc2 -= 1 / 120; } draw(); });
}
const POTS = [['飯わん', 0], ['豆皿', 1], ['一輪', 2], ['小皿', 1], ['茶わん', 0], ['水盤', 2], ['平皿', 1], ['汁わん', 0], ['大皿', 1], ['花入', 2], ['長皿', 1], ['丼', 0]];
function fltDemo(el){
  const T = timers(), g = $(el, '.g'), out = $(el, 'output'); let run = 0;
  g.innerHTML = POTS.map(([t, k]) => `<div data-k="${k}">${t}</div>`).join(''); const all = $$(g, 'div');
  segOn($(el, '.nx-motion-seg'), (i) => { const my = ++run, want = (e) => i === 0 || +e.dataset.k === i - 1; all.forEach((e) => e.getAnimations().forEach((a) => a.cancel()));
    const shown = all.filter((e) => e.style.display !== 'none'), leave = shown.filter((e) => !want(e)), stay = shown.filter(want), come = all.filter((e) => want(e) && !shown.includes(e));
    out.textContent = stay.length + come.length;
    leave.forEach((e) => anim(e, [{ opacity:1, transform:'none' }, { opacity:0, transform:'scale(.92)' }], { duration:130, easing:'ease-in', fill:'forwards' }));
    T.after(leave.length && !RM() ? 120 : 0, () => { if (my !== run) return; const go = () => { leave.forEach((e) => { e.style.display = 'none'; e.getAnimations().forEach((a) => a.cancel()); }); come.forEach((e) => { e.style.display = ''; }); };
      if (RM()) go(); else MO.flip(stay, go, { duration:340 }); come.forEach((e, n) => anim(e, [{ opacity:0 }, { opacity:1 }], { duration:220, delay:140 + Math.min(n, 5) * 25, fill:'backwards' })); }); });
  return () => T.off();
}
const TABT = [['送り方', '平日の昼12時までのご注文は、その日のうちに送ります。'], ['返し方', '届いてから8日の間は、返せます。箱を開けた物も、使っていなければ受けつけます。まず、メールで番号を聞いてください。送り返す時の箱は、届いた箱で大丈夫です。'], ['包み方', '紙で包み、ひもをかけます。色は、白と灰の2つ。のしは、注文の時に選べます。']];
function tabDemo(el){
  const body = $(el, '.body'), tabs = $$(el, '[role=tab]'), soft = $(el, 'input'); let cur = 0;
  const set = (i) => { const h0 = body.offsetHeight; cur = i; tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; }); body.getAnimations().forEach((a) => a.cancel()); body.innerHTML = `<div role="tabpanel" aria-label="${TABT[i][0]}">${TABT[i][1]}</div>`; const h1 = body.offsetHeight;
    if (!h0 || !soft.checked || RM()) return; body.animate([{ height:h0 + 'px' }, { height:h1 + 'px' }], { duration:clamp(Math.abs(h1 - h0) * 3, 180, 340), easing:EZ }); body.firstChild.animate([{ opacity:0 }, { opacity:1 }], { duration:200, easing:'ease-out' }); };
  tabs.forEach((t, i) => { t.onclick = () => set(i); t.onkeydown = (e) => { const d = { ArrowRight:1, ArrowLeft:-1 }[e.key]; if (d){ const n = (i + d + 3) % 3; set(n); tabs[n].focus({ preventScroll:true }); } }; }); set(0);
}
function focDemo(el){
  const w = $(el, '.nx-motion-foc'), ring = $(el, '.ring'); let on = false;
  const put = (t) => { const r = t.getBoundingClientRect(), o = w.getBoundingClientRect(), p = 5; if (!on){ ring.style.transitionProperty = 'opacity'; } ring.style.width = r.width + p * 2 + 'px'; ring.style.height = r.height + p * 2 + 'px'; ring.style.transform = `translate(${r.left - o.left - p}px, ${r.top - o.top - p}px)`; void ring.offsetWidth; ring.style.transitionProperty = ''; ring.style.opacity = 1; on = true; };
  w.addEventListener('focusin', (e) => put(e.target)); w.addEventListener('focusout', (e) => { if (!w.contains(e.relatedTarget)){ ring.style.opacity = 0; on = false; } });
  put($(el, 'input')); on = true;   // はじめは、1つ目の欄を囲んで見せておく
}
const TALK = ['明日の10時に、駅の北口で。', 'ありがとうございます。助かります。', '資料を送りました。ご確認ください。', 'お世話になっております。'];
function ghoDemo(el){
  const inp = $(el, 'input'), pre = $(el, '.g u'), post = $(el, '.g s'), b = $(el, '.nx-motion-b'), say = $(el, '.nx-motion-n'); let rest = '', busy = false;
  const up = () => { const t = inp.value, hit = t && TALK.find((x) => x.startsWith(t) && x !== t); rest = hit ? hit.slice(t.length) : ''; pre.textContent = t; post.textContent = rest; b.disabled = !rest; b.style.opacity = rest ? 1 : .55; say.textContent = rest ? '→ キーか、ボタンで受けとる' : t ? '続きが思いつかない時は、何も出さない' : '「あ」「資」「お」「明」で始めると、続きが出ます'; };
  const take = () => { if (!rest || busy) return; busy = true; post.style.color = 'var(--text)';
    anim(post, [{ clipPath:'inset(0 100% 0 0)' }, { clipPath:'inset(0 0% 0 0)' }], { duration:260, easing:'ease-out' }).onfinish = () => { inp.value += rest; post.style.color = ''; busy = false; up(); inp.focus({ preventScroll:true }); inp.setSelectionRange(inp.value.length, inp.value.length); }; post.style.display = 'inline-block'; };
  inp.oninput = (e) => { if (!e.isComposing) up(); else { post.textContent = ''; rest = ''; } }; inp.addEventListener('compositionend', up);
  inp.onkeydown = (e) => { if (e.key === 'ArrowRight' && !e.isComposing && inp.selectionStart === inp.value.length && rest){ e.preventDefault(); take(); } if (e.key === 'Escape'){ rest = ''; post.textContent = ''; } };
  b.onclick = take; inp.value = '明日の'; up();
}
function newDemo(el){
  const tb = $(el, 'tbody'), [b1, b2] = $$(el, '.nx-motion-b'); const C = [['10:00', '朝の陶芸', 6], ['11:30', 'はじめての製本', 3], ['14:00', '染め物の昼', 8], ['16:00', '木のさじを作る', 5]], MORE = [['18:00', '夜の活版', 9], ['13:00', '紙をすく', 7], ['17:30', '竹でかごを編む', 4]]; let k = 0, n = 0;
  const glow = (e) => anim(e, [{ backgroundColor:'color-mix(in srgb, var(--accent) 34%, transparent)' }, { backgroundColor:'color-mix(in srgb, var(--accent) 34%, transparent)', offset:.25 }, { backgroundColor:'color-mix(in srgb, var(--accent) 0%, transparent)' }], { duration:2000, easing:'ease-out' });
  const row = (r) => { const t = document.createElement('tr'); t.innerHTML = `<td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}席</td>`; return t; };
  tb.replaceChildren(...C.map(row));
  b1.onclick = () => { const rs = $$(tb, 'tr'), t = rs[(k++ * 2 + 1) % rs.length], c = t.lastElementChild, v = Math.max(0, parseInt(c.textContent, 10) - 1); c.textContent = v ? v + '席' : '満席'; glow(c); };
  b2.onclick = () => { const t = row(MORE[n++ % MORE.length]); tb.prepend(t); if (tb.children.length > 5) tb.lastElementChild.remove(); glow(t); };
  glow(tb.children[1].lastElementChild);
}

NX.add('state', { title:'途中で変わる・入れかわる', note:'動いている最中にもう一度押された、しぼり込んだ、入力した。<b>前の続きから動く</b>か、<b>最初からやり直す</b>かで、手ざわりが大きく変わります。', items:[
  { name:'動いている途中で、向きを変える（割りこみ）', en:'Interruptible animation', tags:['比較','くわしく'], h:276, stage:'free', hint:'続けて何回か押す',
    demo:'<div class="nx-motion-w" style="padding-top:12px"><button type="button" class="nx-motion-b">向きを変える</button><div class="nx-motion-cv" style="margin-top:12px;height:158px" role="img" aria-label="位置の記録。上は押すたびに線が切れて飛び、下は切れずに曲がる"></div></div>', init:demo(intrDemo),
    desc:'横が時間、縦が位置。上は、押すたびに<b>決めた始点へ飛んで</b>やり直すので、線が切れる（赤い点線）。下は、<b>いまの位置と速さから</b>続けるので、なめらかに曲がる。開きかけのメニューをすぐ閉じる時などに、差が出る。CSSなら <code>@keyframes</code> より <code>transition</code> が向く。',
    prompt:'メニューの開け閉めを、動いている途中でもう一度押しても飛ばないようにして。@keyframes ではなく transition（transform と opacity）で書き、押された時の見た目の位置から逆向きに動かして。ドラッグとつなぐ所は、離した瞬間の速さも引きつぐバネ（硬さ 60・減衰 15 くらい）にして。',
    recipe:[['上（× やり直す）','900ms・始点 0% か 100% から'], ['下（○ 続ける）','バネ・硬さ 60・減衰 15.5・速さを引きつぐ']],
    reduce:'動かさずに、開いた形と閉じた形をすぐ切りかえる。',
    source:[['CSS Transitions Level 1：Faster reversing of interrupted transitions（W3C）', 'https://www.w3.org/TR/css-transitions-1/#reversing']], checked:DAY },
  { name:'しぼり込むと、残る物がすべって詰まる', en:'Filter with layout animation', tags:['FLIP','一覧'], h:290, stage:'free', hint:'上の言葉を押す',
    demo:'<div class="nx-motion-w nx-motion-flt"><div class="nx-motion-row"><div class="nx-motion-seg" role="group" aria-label="器の種類"><button type="button" aria-pressed="true">全部</button><button type="button" aria-pressed="false">わん</button><button type="button" aria-pressed="false">皿</button><button type="button" aria-pressed="false">花器</button></div><output aria-live="polite">12</output></div><div class="g"></div></div>', init:demo(fltDemo),
    desc:'①外れる物が0.13秒で薄くなり、②残る物が<b>自分の新しい場所へすべり</b>、③入る物があとから現れる。3つを同時に始めると、何が残ったのか目で追えない。<b>消える → 詰まる → 現れる</b>の順に、少しずつ重ねる。',
    prompt:'一覧をしぼり込んだ時に、外れるカードを130msで scale .92・透明にして消し、残るカードは FLIP（前後の位置の差を transform でつなぐ）で340msかけて新しい場所へすべらせ、入るカードは140msおくれてフェードで出して。続けて押された時は、前の動きを止めてから始めて。件数の数字も、aria-live="polite" で伝えて。',
    recipe:[['外れる','130ms・ease-in・scale 1 → .92'], ['残る','340ms・cubic-bezier(.2,.8,.2,1)・FLIP'], ['入る','140ms おくれて 220ms・25ms ずつずらす（5つまで）']],
    reduce:'すべらせずに、すぐ並べ直す。件数の数字は同じように変える。' },
  { name:'タブの中身に合わせて、高さがすべる', en:'Animated tab height', tags:['WAAPI','比較'], h:320, stage:'free', hint:'印を外して、くらべる',
    demo:'<div class="nx-motion-w nx-motion-tab"><div class="nx-motion-seg" role="tablist" aria-label="買う前に"><button type="button" role="tab">送り方</button><button type="button" role="tab">返し方</button><button type="button" role="tab">包み方</button></div><div class="body"></div><div class="next">この器を作った人</div><label class="nx-motion-row" style="min-height:44px;cursor:pointer"><input type="checkbox" checked style="width:20px;height:20px;accent-color:var(--accent)">高さをすべらせる</label></div>', init:demo(tabDemo),
    desc:'タブを切りかえると、文の長さが変わり、<b>下にある物がガクッと動く</b>。前と後の高さを測り、差だけをすべらせると、下の見出しを見失わない。長さは差に合わせて0.18〜0.34秒。印を外すと、すべらせない時とくらべられる。',
    prompt:'タブを切りかえた時に、中身の入れ物の高さを、前の高さから後の高さへアニメーションさせて（差1pxにつき3ms、最短180ms・最長340ms、cubic-bezier(.2,.8,.2,1)）。中身の文は200msでフェードして。終わったら height を auto に戻し、文字の大きさを変えても切れないようにして。左右の矢印キーでもタブを移れるようにして。',
    recipe:[['高さ','差1px × 3ms（180〜340ms）・cubic-bezier(.2,.8,.2,1)'], ['中身','200ms・フェード'], ['終わったら','height を auto に戻す']],
    reduce:'高さも文も、すぐ切りかえる。' },
  { name:'選んでいる枠が、次の欄へすべる', en:'Moving focus ring', tags:['アクセシビリティ','CSS'], h:250, stage:'free', hint:'Tab キーか、欄を押す',
    demo:'<div class="nx-motion-w"><div class="nx-motion-foc" style="position:relative"><input type="text" aria-label="姓" placeholder="姓" autocomplete="off"><input type="text" aria-label="名" placeholder="名" autocomplete="off"><input class="wide" type="text" aria-label="町と番地" placeholder="町と番地" autocomplete="off"><input type="text" aria-label="電話" placeholder="電話" autocomplete="off"><button type="button">次へ</button><span class="ring" aria-hidden="true"></span></div></div>', init:demo(focDemo),
    desc:'Tab キーで進むと、枠が<b>前の欄から次の欄へすべって</b>、大きさも合わせて変わる。目が枠を追えるので、いまの場所を見失わない。0.19秒より長くすると、速く打つ人の<b>入力に枠が追いつかない</b>。枠を消すのではなく、動く枠に置きかえるのが条件。',
    prompt:'フォームのフォーカスの枠を、1つの要素で作って、フォーカスした欄の位置と大きさへ190ms（cubic-bezier(.2,.8,.2,1)）ですべらせて。最初に入った時は、すべらせずにその場で出して。元の outline は none にせず transparent にして、強制カラーの設定でも枠が出るようにして。文字の入力は、枠の動きを待たせないで。',
    recipe:[['移る','190ms・cubic-bezier(.2,.8,.2,1)・位置と大きさ'], ['はじめて入る','すべらせず 120ms でフェード'], ['枠','太さ 3px・欄の外へ 5px']],
    reduce:'すべらせずに、次の欄へすぐ移す。枠そのものは消さない。',
    source:[['WCAG 2.4.7 フォーカスの可視化（W3C）', 'https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html']], checked:DAY },
  { name:'入力の続きを、うすい字で先に見せる', en:'Inline ghost text', tags:['入力','AI'], h:220, stage:'free', hint:'→ キーを押す',
    demo:'<div class="nx-motion-w nx-motion-gho"><div class="f"><div class="g" aria-hidden="true"><u></u><s></s></div><input type="text" aria-label="返事の文" autocomplete="off" spellcheck="false"></div><div class="nx-motion-row" style="margin-top:12px"><button type="button" class="nx-motion-b">受けとる →</button><span class="nx-motion-n" role="status" style="flex:1;min-width:150px"></span></div></div>', init:demo(ghoDemo),
    desc:'打った字の続きを<b>うすい字で先に置き</b>、受けとると左から濃くなって、自分の文になる。候補が窓で開かないので、目が動かない。日本語は、<b>変換している間は出さない</b>のが大事。続きが思いつかない時は、無理に出さない。',
    prompt:'1行の入力欄に、続きの候補をうすい字（背景との差 4.5:1 以上）で同じ行に出して。右矢印キーか「受けとる」ボタンで、うすい字を左から260msで濃くして文に入れて。Esc で消す。日本語の変換中（isComposing）は候補を出さず、右矢印も横取りしないで。Tab キーは次の欄へ移る役目のまま残して。',
    recipe:[['受けとる','260ms・ease-out・clip-path で左から濃く'], ['出る','動かさず、すぐ出す'], ['出さない時','変換中・候補が無い時']],
    reduce:'左から濃くせずに、すぐ文に入れる。' },
  { name:'変わった所に、色がしばらく残る', en:'Highlight what changed', tags:['WAAPI','一覧'], h:290, stage:'free', hint:'ボタンを押す',
    demo:'<div class="nx-motion-w nx-motion-new"><div class="nx-motion-row"><button type="button" class="nx-motion-b">1席うまる</button><button type="button" class="nx-motion-b t">教室がふえる</button></div><table aria-label="きょうの教室と、残りの席"><tbody></tbody></table></div>', init:demo(newDemo),
    desc:'表の数字が勝手に変わると、<b>どこが変わったのか</b>分からない。変わったマスだけに色を付け、0.5秒とどめてから1.5秒で消す。新しい行なら、行ごと。色はすぐ消えるので、あとから見る人のために「さっき変わった」の文や時刻も残すと親切。',
    prompt:'表の値が変わったら、そのマスの背景をアクセント色34%にして500msとどめ、1500msかけて透明に戻して。行が増えた時は、行ぜんぶに同じことをして。位置や大きさは動かさないで。色だけにたよらず、変わった時刻も小さく出して。同じマスが続けて変わったら、色を付け直して。',
    recipe:[['とどめる','500ms・アクセント色 34%'], ['消える','1500ms・ease-out'], ['広さ','変わったマスだけ。行がふえたら、行ぜんぶ']],
    reduce:'色をゆっくり消さず、2秒たったらすぐ消す。' },
] });

/* ================= 出現・退場：指で動かす ================= */
const CSS_OK = () => !!(window.CSS && CSS.supports && CSS.supports("interpolate-size", "allow-keywords"));
function swpDemo(el){
  const T = timers(), ul = $(el, 'ul'), say = $(el, '.say'), ub = $(el, '.ub'); const ALL = ['倉庫の鍵を返す', '花の水をかえる', '写真を選ぶ']; let last = null;
  const make = (t) => { const li = document.createElement('li'); li.innerHTML = `<div class="un r" aria-hidden="true"><span>✓ 済み</span><span>消す ×</span></div><div class="top"><b>${t}</b><button type="button" aria-label="${t}を済みにする">済み</button><button type="button" aria-label="${t}を消す">消す</button></div>`;
    const top = $(li, '.top'), un = $(li, '.un'), [ok, ng] = $$(top, 'button'); let d = null;
    const go = (s, v = 0) => { un.className = 'un ' + (s > 0 ? 'r' : 'l'); const x = new DOMMatrix(getComputedStyle(top).transform).m41, W = li.offsetWidth; last = { t, i:[...ul.children].indexOf(li) };
      anim(top, [{ transform:`translateX(${x}px)` }, { transform:`translateX(${s * W}px)` }], { duration:clamp((W - Math.abs(x)) / Math.max(1.1, Math.abs(v)), 90, 240), easing:'cubic-bezier(.3,.6,.6,1)', fill:'forwards' }).onfinish = () => { anim(li, [{ height:li.offsetHeight + 'px' }, { height:'0px' }], { duration:200, delay:80, easing:IO, fill:'both' }).onfinish = () => { li.remove(); say.textContent = `「${t}」を${s > 0 ? '済みにしました' : '消しました'}`; ub.style.visibility = 'visible'; }; }; };
    ok.onclick = () => go(1); ng.onclick = () => go(-1);
    top.addEventListener('pointerdown', (e) => { if (e.target.closest('button') || e.button) return; d = { x:e.clientX, t:performance.now(), px:e.clientX, v:0, arm:false }; top.setPointerCapture(e.pointerId); top.getAnimations().forEach((a) => a.cancel()); });
    top.addEventListener('pointermove', (e) => { if (!d) return; const dx = e.clientX - d.x, now = performance.now(); d.v = d.v * .6 + (e.clientX - d.px) / Math.max(1, now - d.t) * .4; d.px = e.clientX; d.t = now; d.dx = dx; un.className = 'un ' + (dx > 0 ? 'r' : 'l'); top.style.transform = `translateX(${dx}px)`;
      const arm = Math.abs(dx) > li.offsetWidth * .36; if (arm !== d.arm){ d.arm = arm; const s = dx > 0 ? un.firstElementChild : un.lastElementChild; anim(s, [{ transform:`scale(${arm ? 1 : 1.22})` }, { transform:`scale(${arm ? 1.22 : 1})` }], { duration:140, easing:EZ, fill:'forwards' }); } });
    const up = () => { if (!d) return; const { dx = 0, v, arm } = d; d = null; if (arm || (Math.abs(v) > .6 && Math.abs(dx) > 24 && v * dx > 0)) return go(Math.sign(dx), v); top.style.transform = ''; if (dx) anim(top, [{ transform:`translateX(${dx}px)` }, { transform:'none' }], { duration:280, easing:EZ }); };
    top.addEventListener('pointerup', up); top.addEventListener('pointercancel', up); return li; };
  ub.onclick = () => { if (!last) return; const li = make(last.t); ul.insertBefore(li, ul.children[last.i] || null); anim(li, [{ height:'0px' }, { height:li.offsetHeight + 'px' }], { duration:240, easing:EZ }); last = null; ub.style.visibility = 'hidden'; say.textContent = '元に戻しました'; };
  ul.replaceChildren(...ALL.map(make)); return () => T.off();
}
function ordDemo(el){
  const ol = $(el, 'ol'), say = $(el, '.nx-motion-n'), RH = 44; const N = ['雨戸をあける', '湯をわかす', '新聞をとる', '花に水をやる', '味噌汁をつくる'];
  ol.innerHTML = N.map((t) => `<li><button type="button" class="h" aria-label="${t}。上下の矢印キーで動かす">≡</button><b style="flex:1;font-weight:500">${t}</b><button type="button" class="u" aria-label="${t}を1つ上へ" style="cursor:pointer">↑</button></li>`).join('');
  const lis = () => $$(ol, 'li'), tell = (li) => { say.textContent = `「${$(li, 'b').textContent}」は、${lis().indexOf(li) + 1}番目`; };
  const move = (li, d) => { const L = lis(), i = L.indexOf(li), j = clamp(i + d, 0, L.length - 1); if (i === j) return; const go = () => (d < 0 ? L[j].before(li) : L[j].after(li)); RM() ? go() : MO.flip(L, go, { duration:220 }); tell(li); };
  lis().forEach((li) => { const h = $(li, '.h'); let d = null; $(li, '.u').onclick = (e) => { move(li, -1); e.currentTarget.focus({ preventScroll:true }); };
    h.onkeydown = (e) => { const k = { ArrowUp:-1, ArrowDown:1 }[e.key]; if (k){ e.preventDefault(); move(li, k); h.focus({ preventScroll:true }); } };
    h.onpointerdown = (e) => { if (e.button) return; e.preventDefault(); h.focus({ preventScroll:true }); const L = lis(); d = { y:e.clientY, i:L.indexOf(li), j:L.indexOf(li), L }; h.setPointerCapture(e.pointerId); L.forEach((x) => x !== li && x.classList.add('mv')); li.classList.add('up'); };
    h.onpointermove = (e) => { if (!d) return; const n = d.L.length, y = clamp(e.clientY - d.y, -d.i * RH - 8, (n - 1 - d.i) * RH + 8); d.now = y; li.style.transform = `translateY(${y}px) scale(1.02)`; const j = clamp(Math.round((d.i * RH + y) / RH), 0, n - 1);
      if (j !== d.j){ d.j = j; d.L.forEach((x, k) => { if (x === li) return; const s = k > d.i && k <= j ? -RH : k < d.i && k >= j ? RH : 0; x.style.transform = s ? `translateY(${s}px)` : ''; }); say.textContent = `${j + 1}番目に、すき間が空きました`; } };
    const up = () => { if (!d) return; const { i, j, L, now = 0 } = d; d = null; anim(li, [{ transform:`translateY(${now}px) scale(1.02)` }, { transform:`translateY(${(j - i) * RH}px)` }], { duration:170, easing:EZ }).onfinish = () => { L.forEach((x) => { x.classList.remove('mv', 'up'); x.style.transform = ''; }); if (j > i) L[j].after(li); else if (j < i) L[j].before(li); tell(li); }; };
    h.onpointerup = up; h.onpointercancel = up; });
}
function ptrDemo(el){
  const T = timers(), pg = $(el, '.pg'), hd = $(el, '.hd span'), c = $(el, 'circle'), sv = $(el, 'svg'), list = $(el, '.ls'), LEN = 63; const NEWS = ['北口のパン屋、2回目の焼き上がり', '図書館の返す箱が、いっぱいです', '3番のりばに、傘の忘れ物', '広場の時計が、直りました']; let y = 0, d = null, busy = false, k = 0;
  const put = (v) => { y = v; pg.style.transform = `translateY(${v}px)`; const p = clamp(v / 56, 0, 1); c.style.strokeDashoffset = LEN * (1 - p); sv.style.transform = `rotate(${p * 200 - 90}deg)`; if (!busy) hd.textContent = p >= 1 ? '離すと、更新' : '下に引く'; };
  const slide = (to, ms, then) => { const from = y; put(to); anim(pg, [{ transform:`translateY(${from}px)` }, { transform:`translateY(${to}px)` }], { duration:ms, easing:EZ }).onfinish = () => then && then(); };
  const load = () => { if (busy) return; busy = true; hd.textContent = '見に行っています'; slide(56, 200); c.style.strokeDashoffset = LEN * .3; const spin = RM() ? null : sv.animate([{ rotate:'0deg' }, { rotate:'360deg' }], { duration:800, iterations:Infinity });
    T.after(1100, () => { spin && spin.cancel(); const p = document.createElement('p'); p.textContent = NEWS[k++ % NEWS.length]; list.prepend(p); if (list.children.length > 4) list.lastElementChild.remove(); anim(p, [{ backgroundColor:'color-mix(in srgb, var(--accent) 34%, transparent)' }, { backgroundColor:'transparent' }], { duration:1600, easing:'ease-out' }); hd.textContent = '1件、新しくなりました'; T.after(350, () => { slide(0, 300, () => { busy = false; put(0); }); }); }); };
  pg.onpointerdown = (e) => { if (busy || e.target.closest('button')) return; d = e.clientY; pg.setPointerCapture(e.pointerId); }; pg.onpointermove = (e) => { if (d === null) return; const q = Math.max(0, e.clientY - d); put(104 * (1 - Math.exp(-q / 150))); };   // 引くほど重くなる
  const up = () => { if (d === null) return; d = null; if (y >= 56) load(); else slide(0, 260); }; pg.onpointerup = up; pg.onpointercancel = up; $(el, '.pg button').onclick = load; put(0); return () => T.off();
}
function phoDemo(el){
  const h = $(el, '.nx-motion-pho'), big = $(el, '.big'), th = $(el, '.th'), bg = $(el, '.bg'), x = $(el, '.x'); let S = 1, home = [0, 0], open = false, d = null, cur = { x:0, y:0, s:1, o:0 };
  const css2 = (c) => `translate(${c.x}px, ${c.y}px) scale(${c.s})`, put = (c) => { cur = c; big.style.transform = css2(c); bg.style.opacity = c.o; };
  const to = (c, ms, then) => { const a = cur; put(c); anim(bg, [{ opacity:a.o }, { opacity:c.o }], { duration:ms, easing:'linear' }); anim(big, [{ transform:css2(a) }, { transform:css2(c) }], { duration:ms, easing:EZ }).onfinish = () => then && then(); };
  const show = () => { const W = h.clientWidth, H = h.clientHeight, w = Math.min(W - 36, (H - 76) * 112 / 78); S = w / 112; home = [(W - w) / 2 - 24, 52 - 24]; open = true; big.style.visibility = x.style.visibility = 'visible'; th.style.visibility = 'hidden'; bg.style.pointerEvents = 'auto'; to({ x:home[0], y:home[1], s:S, o:.94 }, 340); x.focus({ preventScroll:true }); };
  const hide = () => { if (!open) return; open = false; x.style.visibility = 'hidden'; bg.style.pointerEvents = 'none'; to({ x:0, y:0, s:1, o:0 }, 300, () => { big.style.visibility = 'hidden'; th.style.visibility = 'visible'; th.focus({ preventScroll:true }); }); };
  th.onclick = show; x.onclick = hide; bg.onclick = hide; h.onkeydown = (e) => { if (e.key === 'Escape') hide(); };
  big.onpointerdown = (e) => { if (!open) return; d = { x:e.clientX, y:e.clientY, py:e.clientY, t:performance.now(), v:0 }; big.setPointerCapture(e.pointerId); };
  big.onpointermove = (e) => { if (!d) return; const dx = e.clientX - d.x, dy = Math.max(-30, e.clientY - d.y), n = performance.now(); d.v = d.v * .6 + (e.clientY - d.py) / Math.max(1, n - d.t) * .4; d.py = e.clientY; d.t = n; d.dy = dy; const k = clamp(dy / 260, 0, 1), s = S * (1 - k * .4); put({ x:home[0] + dx + (S - s) * 56, y:home[1] + dy + (S - s) * 39, s, o:.94 * (1 - k) }); };
  const up = () => { if (!d) return; const { dy = 0, v } = d; d = null; if (dy > 80 || v > .5) hide(); else to({ x:home[0], y:home[1], s:S, o:.94 }, 300); }; big.onpointerup = up; big.onpointercancel = up;
}
NX.add('enter', { before:'文字を動かすとき', title:'指で動かして、片づける・並べる', note:'指に付いてくる動きは、<b>触っている間は時間をかけずにぴったり付き</b>、離したあとだけ、なめらかに動かします。引っぱる操作には、同じことができるボタンも付けます（WCAG 2.5.7）。', items:[
  { name:'左右に払って、済み・消す', en:'Swipe to act', tags:['スマホ','ドラッグ'], h:290, stage:'free', hint:'行を左右に引っぱる',
    demo:'<div class="nx-motion-w nx-motion-swp"><ul class="nx-motion-list"></ul><div class="nx-motion-row" style="min-height:48px"><span class="say nx-motion-n" role="status" style="flex:1">右へ払うと済み、左へ払うと消す</span><button type="button" class="nx-motion-b p ub" style="visibility:hidden">元に戻す</button></div></div>', init:demo(swpDemo),
    desc:'払う向きで、下から緑（済み）か赤（消す）が見える。幅の36%をこえると、<b>言葉がひと回り大きくなって「離すと決まる」</b>と知らせる。手前で離せば、元へ戻る。速くはじいた時は、短い距離でも決まる。行の右のボタンでも、同じことができる。',
    prompt:'一覧の行を、右へ払うと「済み」、左へ払うと「消す」にして。指には遅れず付け、幅の36%をこえたら下の言葉を140msで1.22倍にして決まる合図を出して。離した時に36%をこえているか、速さが0.6px/ms以上なら、その速さで外へ出してから行の高さを200msで縮めて。それ以外は280msで戻して。縦のスクロールは touch-action: pan-y で残し、同じ操作のボタンと「元に戻す」も付けて。',
    recipe:[['決まる所','幅の 36%、または 0.6px/ms 以上'], ['合図','140ms・言葉が 1.22 倍'], ['外へ出る','90〜240ms（離した速さに合わせる）'], ['詰まる','80ms おくれて 200ms'], ['戻る','280ms・cubic-bezier(.2,.8,.2,1)']],
    reduce:'指に付いてくる動きは残し、離したあとの動きは、すぐ終わらせる。',
    source:[['WCAG 2.5.7 ドラッグ動作（W3C）', 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html']], checked:DAY },
  { name:'持ち上げると、行き先にすき間が空く', en:'Reorder with an opening gap', tags:['ドラッグ','一覧'], h:320, stage:'free', hint:'左の ≡ を引っぱる',
    demo:'<div class="nx-motion-w nx-motion-ord"><ol></ol><div class="nx-motion-n" role="status" style="min-height:34px;padding-top:8px">≡ を引っぱる。矢印キーと ↑ でも動きます</div></div>', init:demo(ordDemo),
    desc:'つかんだ行だけが影を持って浮き、ほかの行が0.2秒でよけて、<b>落とす前に「ここに入る」すき間</b>が見える。落とした行は、すき間へ0.17秒で収まる。離すまで順番が分からない作りより、まちがいがへる。キーボードと ↑ ボタンでも動かせる。',
    prompt:'一覧を、左の取っ手を引っぱって並べかえられるようにして。つかんだ行は scale 1.02 と影で浮かせて指にぴったり付け、ほかの行は行の高さ1つ分だけ200msでよけて、入る場所を空けて。離したら170msですき間に収めてから、本当の順番を入れかえて。取っ手で上下の矢印キーでも動かし、「3番目に移りました」を role="status" で伝えて。↑ のボタンも付けて。',
    recipe:[['浮く','scale 1.02・影（0 14px 28px）'], ['よける','200ms・cubic-bezier(.2,.8,.2,1)・44px ずつ'], ['収まる','170ms']],
    reduce:'よける動きと収まる動きをすぐ終わらせる。すき間と影は残す。',
    source:[['WCAG 2.5.7 ドラッグ動作（W3C）', 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html']], checked:DAY },
  { name:'引くほど重くなる、引っぱって更新', en:'Pull to refresh with resistance', tags:['スマホ','ドラッグ'], h:300, stage:'free', hint:'一覧を下へ引く',
    demo:'<div class="nx-motion-ptr"><div class="hd"><svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="10" stroke-dasharray="63" stroke-dashoffset="63"/></svg><span role="status">下に引く</span></div><div class="pg"><div class="tt"><span>町のしらせ</span><button type="button" class="nx-motion-b p">更新</button></div><div class="ls"><p>川ぞいの桜、あと3日ほど</p><p>朝市は、7時から10時</p><p>橋の工事、今週まで</p></div></div></div>', init:demo(ptrDemo),
    desc:'引いた長さより画面の動きを小さくしていくと、<b>ゴムのような重さ</b>が出る。輪が閉じきった所が「離すと更新」。読んでいる間は56pxの所で待ち、新しい行に色を残して戻る。ブラウザがもとから持つ「引っぱって更新」とぶつかるので、<code>overscroll-behavior-y: contain</code> で止めてから付ける。',
    prompt:'一覧を下へ引っぱって更新できるようにして。画面の動きは 104 × (1 − exp(−引いた長さ ÷ 150)) px にして、引くほど重くして。56pxで輪が閉じて「離すと、更新」に変わり、離したら56pxの所で待たせて輪を回し、読み終わったら300msで戻して新しい行に色を1.6秒残して。手前で離したら260msで戻す。ブラウザの引っぱって更新は overscroll-behavior-y: contain で止め、「更新」ボタンも置いて。',
    recipe:[['重さ','104 × (1 − exp(−引いた長さ ÷ 150)) px'], ['決まる所','56px（輪が閉じる）'], ['待つ','56px の所で止まる'], ['戻る','300ms・cubic-bezier(.2,.8,.2,1)']],
    reduce:'輪を回さずに「見に行っています」の文だけを出し、戻る動きはすぐ終わらせる。',
    source:[['overscroll-behavior（MDN）', 'https://developer.mozilla.org/en-US/docs/Web/CSS/overscroll-behavior']], checked:DAY },
  { name:'開いた写真を、下へ払って閉じる', en:'Drag to dismiss a photo', tags:['ドラッグ','写真'], h:310, stage:'free', hint:'写真を開いて、下へ引く',
    demo:'<div class="nx-motion-pho"><button type="button" class="th im" aria-label="夕暮れの海の写真を大きく見る"></button><div class="cap"><b>西の浜、18時12分</b><br><span class="nx-motion-n">押すと、大きくなります</span></div><div class="bg"></div><div class="big im" role="img" aria-label="夕暮れの海。水平線の上に、日の名残がある"></div><button type="button" class="x">閉じる</button></div>', init:demo(phoDemo),
    desc:'引いた分だけ写真が小さくなり、<b>うしろの黒も同じ割合で薄くなって</b>、元の画面が見えてくる。「このまま離せば戻れる」と分かるので、×を探さなくてよい。80pxか、速くはじいたら閉じて、<b>元の小さい写真の場所へ</b>帰る。',
    prompt:'一覧の写真を押すと、その場所から340msで大きく開くようにして。開いた写真は指に付いて動き、下へ引いた長さ260pxで、大きさを60%・背景の黒を0%まで続けて変えて。80px以上か0.5px/ms以上ではじいたら、元の小さい写真の場所へ300msで戻して閉じる。それ以外は300msで真ん中に戻して。「閉じる」ボタンと Esc キーでも閉じ、フォーカスを元の写真へ戻して。',
    recipe:[['開く','340ms・cubic-bezier(.2,.8,.2,1)・小さい写真の場所から'], ['引いている間','260px で scale 60%・背景 0%'], ['閉じる条件','80px 以上、または 0.5px/ms 以上'], ['閉じる','300ms・元の場所へ']],
    reduce:'開く・閉じるは、すぐ切りかえる。引いている間の動きは残す。',
    source:[['WCAG 2.5.7 ドラッグ動作（W3C）', 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html']], checked:DAY },
] });
NX.into('enter', 'リスト・切り替え', [
  { name:'details を、CSSだけでなめらかに開く', en:'::details-content + interpolate-size', tags:['新しいCSS','JS不要'], h:320, stage:'free', hint:'見出しを押す',
    demo:'<div class="nx-motion-w nx-motion-det"><details name="nx-motion-faq" open><summary>持ち物はありますか</summary><p>手ぶらで来てください。前かけと道具は、教室にあります。</p></details><details name="nx-motion-faq"><summary>作った物は、いつ届きますか</summary><p>焼き上がりまで、ひと月ほどかかります。箱に入れて送ります。</p></details><details name="nx-motion-faq"><summary>子どもと一緒でもよいですか</summary><p>小学生から参加できます。大人の人と、2人1組で作ります。</p></details><p class="nx-motion-n sup" style="margin:10px 0 0"></p></div>',
    init:demo((el) => { $(el, '.sup').textContent = CSS_OK() ? 'このブラウザでは、高さもすべります' : 'このブラウザでは、高さはすぐ変わり、文だけがフェードします'; }),
    desc:'HTML の <code>details</code> は、JavaScript なしで開け閉めできる。<code>::details-content</code> で中身を指定し、<code>interpolate-size</code> を足すと<b>高さ auto までなめらかに</b>動く。高さの方は、まだ Chrome と Edge だけ。ほかのブラウザでも<b>開け閉めは同じようにでき</b>、フェードだけになる。',
    prompt:'よくある質問を details と summary で作り、JavaScript を使わずに、開け閉めをアニメーションさせて。親に interpolate-size: allow-keywords、::details-content に block-size 0 → auto（340ms）と opacity（240ms）の transition、content-visibility の allow-discrete を付けて。対応していないブラウザでは、ふつうに開けばよい。prefers-reduced-motion では transition を消して。',
    code:'.faq { interpolate-size: allow-keywords; }\n.faq details::details-content {\n  block-size: 0; opacity: 0; overflow: clip;\n  transition: block-size .34s, opacity .24s,\n    content-visibility .34s allow-discrete;\n}\n.faq details[open]::details-content { block-size: auto; opacity: 1; }',
    recipe:[['高さ','340ms・cubic-bezier(.2,.8,.2,1)・0 → auto'], ['文','240ms・フェード'], ['印','＋ が 45度回って × になる']],
    reduce:'transition を消して、すぐ開け閉めする。',
    source:[['::details-content（MDN）', 'https://developer.mozilla.org/en-US/docs/Web/CSS/::details-content'], ['interpolate-size の対応状況（Web Platform Status）', 'https://webstatus.dev/features/interpolate-size']], checked:DAY },
]);
/* ================= スクロール ================= */
function carDemo(el){
  const tr = $(el, '.tr'), i = $(el, '.rail i'), [pv, nx] = $$(el, '.ft button'), n = tr.children.length, sm = (t) => t * t * (3 - 2 * t);
  const up = () => { const max = tr.scrollWidth - tr.clientWidth || 1, p = clamp(tr.scrollLeft / max, 0, 1) * (n - 1), k = Math.min(n - 2, Math.floor(p)), f = p - k, a = k + sm(clamp((f - .4) / .6, 0, 1)), b = k + 1 + sm(clamp(f / .6, 0, 1)); i.style.left = a / n * 100 + '%'; i.style.width = (b - a) / n * 100 + '%'; pv.disabled = p < .05; nx.disabled = p > n - 1.05; pv.style.opacity = pv.disabled ? .35 : 1; nx.style.opacity = nx.disabled ? .35 : 1; };
  const go = (d) => { const w = tr.children[1].offsetLeft - tr.children[0].offsetLeft; tr.scrollBy({ left:d * w, behavior:RM() ? 'auto' : 'smooth' }); };
  pv.onclick = () => go(-1); nx.onclick = () => go(1); tr.addEventListener('scroll', up, { passive:true }); up();
}
function ttlDemo(el){
  const s = $(el, '.nx-motion-scr'), up = () => { const h = $(s, 'h5').offsetHeight, y = s.scrollTop; s.style.setProperty('--p', clamp((y - h * .5) / 16, 0, 1)); s.style.setProperty('--q', RM() ? (y > h * .8 ? 1 : 0) : clamp((y - h * .6) / (h * .4), 0, 1)); }; s.addEventListener('scroll', up, { passive:true }); up();
}
function dckDemo(el){
  const s = $(el, '.nx-motion-scr'), a = $(el, '.anc'), dk = $(el, '.dock'); const up = () => { const rest = a.offsetTop + dk.offsetHeight - (s.scrollTop + s.clientHeight); dk.style.setProperty('--p', RM() ? (rest <= 0 ? 1 : 0) : clamp(1 - rest / 90, 0, 1).toFixed(3)); }; s.addEventListener('scroll', up, { passive:true }); up();
}
const PG = (w, m, t) => `<article><span class="nx-motion-n">${m}</span><b>${w}</b><span>${t}</span></article>`;
NX.into('scroll', 'スクロール連動の見本', [
  { name:'横に送ると、下の印がのびて次へ移る', en:'Carousel with stretching indicator', tags:['CSS scroll-snap','スマホ'], h:290, stage:'free', hint:'横に送るか、← →',
    demo:`<div class="nx-motion-car"><div class="tr" tabindex="0" role="region" aria-label="月ごとの庭しごと">${PG('二月', '庭しごと 1 / 4', '梅の枝を切る')}${PG('五月', '庭しごと 2 / 4', '苗を外にならべる')}${PG('八月', '庭しごと 3 / 4', '朝と夕に、水をやる')}${PG('十一月', '庭しごと 4 / 4', '落ち葉をためる')}</div><div class="ft"><button type="button" aria-label="前の月へ">←</button><div class="rail"><i></i></div><button type="button" aria-label="次の月へ">→</button></div></div>`, init:demo(carDemo),
    desc:'1枚ずつぴたりと止まる横送り。下の印は、<b>前の端が先に出て、後ろの端があとから追いつく</b>ので、指の動きに合わせて一度のびる。丸い点が切りかわるだけの印より、「いま、どちらへ動いているか」が分かる。止まる仕組みは CSS だけで、となりの端を少し見せて続きがあると伝える。',
    prompt:'横に送る一覧を、scroll-snap-type: x mandatory と scroll-snap-align: center で、1枚ずつ止まるようにして。下に細い線を置き、いまの印の左右の端をスクロールの位置から計算して。前の端は進み具合0〜60%で、後ろの端は40〜100%で動かし、途中で印がのびるようにして。左右のボタン（44px以上）とキーボードでも送れるようにして。自動では送らないで。',
    recipe:[['止まる','scroll-snap-type: x mandatory・align: center'], ['印の前の端','進み具合 0 → 60% で動く'], ['印の後ろの端','進み具合 40 → 100% で動く'], ['となりの端','左右に 14px 見せる']],
    reduce:'ボタンで送る時は、すべらせずにすぐ移す。指で送る動きは残す。',
    source:[['scroll-snap-type（MDN）', 'https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-snap-type']], checked:DAY },
  { name:'大きな題が、上の帯の小さな題へ受けわたされる', en:'Large title hand-off', tags:['スマホ','見出し'], h:300, stage:'free', hint:'枠内をスクロール',
    demo:'<div class="nx-motion-scr" tabindex="0" role="region" aria-label="旅の記録"><div class="bar"><span aria-hidden="true">北の岬まで</span></div><h5>北の岬まで</h5><p>朝の五時、まだ暗い駅を出た。窓の外は、雪と海だけになっていく。</p><p>終点で降りたのは三人。灯台までは、歩いて四十分だという。</p><p>風が強く、帽子を手で押さえて歩いた。道の左は、ずっと海だった。</p><p>灯台の下に、小さな売店があった。湯気の立つ、熱いお茶をもらう。</p><p>帰りの列車は、二時間後。もう少し、ここにいることにした。</p></div>', init:demo(ttlDemo),
    desc:'大きな題が上へ消えていくのと<b>入れかわりに</b>、帯の中へ小さな題が14px下からせり上がる。読み進んでも、いまどのページにいるかを忘れない。時間で動かさず、<b>スクロールの位置</b>で決めるので、途中で止めればその途中の形で止まり、戻せば逆に動く。',
    prompt:'ページの上に大きな題（36px）を置き、スクロールで題の高さの60〜100%が隠れる間に、固定の帯の中の小さな題（15px）を translateY 14px → 0・透明 → 不透明 にして。帯の下線と背景も、同じ時に出して。時間の指定は使わず、スクロールの位置から計算して。小さな題は、読み上げで2回読まれないように aria-hidden にして。',
    recipe:[['帯の題','題の高さの 60〜100% で、14px 下から'], ['帯の背景と線','題の高さの 50% から 16px の間で出る'], ['時間','使わない（スクロールの位置で決まる）']],
    reduce:'すべらせずに、題が隠れた所で小さな題をすぐ出す。' },
  { name:'下に付いてくるボタンが、最後に文の中へ収まる', en:'Docking sticky button', tags:['スマホ','CSS sticky'], h:300, stage:'free', hint:'いちばん下まで送る',
    demo:'<div class="nx-motion-scr" tabindex="0" role="region" aria-label="教室の案内"><p style="padding-top:18px;font:800 24px/1.45 \'Shippori Mincho\', serif">和紙をすく一日</p><p>川の水と、こうぞの皮だけで紙をつくります。道具は、教室の物を使えます。</p><p>午前は、皮をたたいてほぐします。午後は、一人三枚ずつ、好きな厚さにすきます。</p><p>一晩かわかして、あとから送ります。葉書の大きさなら、六枚とれます。</p><p>服は、ぬれてもよい物で。前かけと長ぐつは、お貸しします。</p><div class="anc"></div><div class="dock"><button type="button">この教室に申しこむ</button></div><p style="padding-top:12px;font-size:13px;color:var(--muted)">一人 3時間・昼ごはん付き。雨の日も、あります。</p></div>', init:demo(dckDemo),
    desc:'読んでいる間は、横いっぱいのボタンが下に付いてくる。終わりに近づくと、幅がちぢんで<b>文の中の決まった場所に、すっと収まる</b>。いつでも押せて、最後の文も隠さない。CSS の <code>position: sticky</code> だけで付いてきて、ちぢむ所だけを位置から計算する。',
    prompt:'申しこみのボタンを position: sticky; bottom: 0 で画面の下に付いてくるようにして、置き場所は文の終わりの直前にして。元の場所まで残り90pxになったら、ボタンの幅を100%から56%へ、うしろの白い帯を透明へ、スクロールの位置に合わせて変えて。スマホの下の余白（safe-area-inset-bottom）も足して。ボタンの高さは48px以上のまま変えないで。',
    recipe:[['付いてくる','position: sticky・bottom: 0'], ['収まり始め','元の場所まで残り 90px'], ['変わる物','幅 100% → 56%・うしろの帯 → 透明']],
    reduce:'元の場所に着いた時に、幅をすぐ切りかえる。',
    source:[['position: sticky（MDN）', 'https://developer.mozilla.org/en-US/docs/Web/CSS/position']], checked:DAY },
]);

/* ================= タイミング ================= */
function ovDemo(el){
  const st = $(el, '.st'), P = [$(st, 'b'), $(st, 'span'), $(st, 'u')], bars = $$(el, '.tl i'), r = $(el, 'input'), out = $(el, 'output'), D = 360;
  const at = (i) => i * D * (1 - r.value / 100), all = () => at(2) + D;
  const draw = () => { bars.forEach((b, i) => { b.style.left = at(i) / (D * 3) * 100 + '%'; b.style.width = D / (D * 3) * 100 + '%'; b.style.top = i * 14 + 4 + 'px'; }); out.textContent = `重なり ${r.value}%　全体 ${(all() / 1000).toFixed(2)}秒`; };
  const play = () => { P.forEach((p, i) => { p.getAnimations().forEach((a) => a.cancel()); anim(p, i < 2 ? [{ opacity:0, transform:'translateY(18px)' }, { opacity:1, transform:'none' }] : [{ transform:'scaleX(0)' }, { transform:'scaleX(1)' }], { duration:D, delay:at(i), easing:EZ, fill:'backwards' }); }); };
  r.oninput = draw; r.onchange = play; $(el, '.nx-motion-b').onclick = play; draw(); play();
}
function oneDemo(el){
  const T = timers(), g = $(el, '.g'), say = $(el, '.say'), go = $(el, '.go'); let all = false, ans = -1, t0 = 0; const rec = [[], []];
  g.innerHTML = Array.from({ length:12 }, (_, i) => `<button type="button">${(i * 37 + 12) % 90 + 10}</button>`).join(''); const bs = $$(g, 'button');
  segOn($(el, '.nx-motion-seg'), (i) => { all = !!i; ans = -1; say.textContent = i ? '12こ全部が動きます。変わるのは1つ' : '変わる所だけが動きます'; });
  go.onclick = () => { bs.forEach((b) => b.classList.remove('hit')); ans = Math.floor(Math.random() * 12); t0 = performance.now(); say.textContent = '変わった数字は、どれ？';
    bs.forEach((b, i) => { if (i === ans){ const o = b.textContent; let n = o; while (n === o) n = String(10 + Math.floor(Math.random() * 90)); b.textContent = n; } if (all || i === ans) anim(b, [{ transform:'translateY(9px)', opacity:.2 }, { transform:'none', opacity:1 }], { duration:300, easing:EZ }); }); };
  bs.forEach((b, i) => { b.onclick = () => { if (ans < 0){ say.textContent = '先に「変える」を押す'; return; } const ok = i === ans, s = (performance.now() - t0) / 1000; bs[ans].classList.add('hit'); rec[+all].push(ok ? 1 : 0); const f = (a) => a.length ? `${a.reduce((x, y) => x + y, 0)}/${a.length}` : '—'; say.textContent = `${ok ? `当たり（${s.toFixed(1)}秒）` : 'ちがう。黒いマスが答え'}　1つだけ ${f(rec[0])}・全部 ${f(rec[1])}`; ans = -1; }; });
  return () => T.off();
}
NX.into('timing', 'ずらし（stagger）', [
  { name:'前が終わる前に、次を始める（重ねる）', en:'Overlapping sequence', tags:['比較','WAAPI'], h:300, stage:'free', hint:'つまみで重なりを変える',
    demo:'<div class="nx-motion-w nx-motion-ov"><div class="st"><b>雨の日の植物園</b><span style="display:block">傘を貸します。温室は18時まで。</span><u style="display:block;height:2px;margin-top:9px;background:currentColor;transform-origin:0 50%;text-decoration:none"></u></div><div class="tl" aria-hidden="true"><i></i><i></i><i></i></div><div class="nx-motion-row"><input type="range" min="0" max="90" step="10" value="60" aria-label="重なり"><button type="button" class="nx-motion-b">動かす</button></div><output class="nx-motion-n" style="display:block"></output></div>', init:demo(ovDemo),
    desc:'題・説明・線の3つを、1つずつ終わらせてから次へ進めると1.08秒。<b>60%重ねると0.65秒</b>で、順番はそのまま伝わる。重なりが無いと、かくかくと待たされる。90%では、ほぼ同時に見えて順番が消える。まずは<b>50〜70%</b>から試す。',
    prompt:'題・説明・下線を、この順で出して。それぞれ360ms（cubic-bezier(.2,.8,.2,1)）で、前の動きが40%進んだところで次を始めて（始まりは 0ms・144ms・288ms、全体は648ms）。題と説明は18px下から、下線は左から scaleX 0 → 1 で。全体が700msをこえないようにして。',
    recipe:[['1つの長さ','360ms・cubic-bezier(.2,.8,.2,1)'], ['始まり','0ms・144ms・288ms（重なり 60%）'], ['全体','648ms（重ねないと 1080ms）']],
    reduce:'3つを、同時にすぐ出す。' },
  { name:'同時に動かすのは、いくつまで？（当てる見本）', en:'One change at a time', tags:['体験','比較'], h:322, stage:'free', hint:'「変える」を押して当てる',
    demo:'<div class="nx-motion-w nx-motion-one"><div class="nx-motion-seg" role="group" aria-label="動かす数"><button type="button" aria-pressed="true">1つだけ動く</button><button type="button" aria-pressed="false">12こ全部が動く</button></div><div class="g"></div><div class="nx-motion-row"><button type="button" class="nx-motion-b go">変える</button><span class="say nx-motion-n" role="status" style="flex:1;min-width:130px">変わる所だけが動きます</span></div></div>', init:demo(oneDemo),
    desc:'12こ のうち、数字が変わるのは毎回1つ。変わった所だけが動けば、見なくても<b>目のはしで気づく</b>。全部を動かすと、どれが変わったのか分からなくなる。動きは「ここを見て」の合図なので、<b>1回の操作で主役は1つ</b>にして、ほかは動かさないか、薄く変えるだけにする。',
    prompt:'管理画面の数字が新しくなった時に、値が変わったマスだけを動かして（9px下から、300ms、cubic-bezier(.2,.8,.2,1)）。値が同じマスは、動かさないで。一度に4つ以上変わる時は、1つずつ動かすのをやめ、変わったマスの背景に色を1秒だけ付けて。画面を開いた最初の1回は、何も動かさないで。',
    recipe:[['動く数','1回の操作で、主役は 1つ'], ['動き','300ms・translateY 9px → 0・透明度 .2 → 1']],
    reduce:'位置を動かさず、変わったマスに枠を付けて知らせる。' },
]);

/* ================= 動きの調整・コツ：見比べる ================= */
const SWAP = [
  ['横から、画面いっぱいにすべる', (o) => o.animate([{ transform:'translateX(-150px)' }, { transform:'none' }], { duration:520, easing:EZ }), '動かさずに、フェード（0.2秒）', (o) => o.animate([{ opacity:0 }, { opacity:1 }], { duration:200 })],
  ['奥から、大きくなって出る', (o) => o.animate([{ transform:'scale(.2)', opacity:0 }, { transform:'none', opacity:1 }], { duration:420, easing:EZ }), '大きさを変えず、フェード', (o) => o.animate([{ opacity:0 }, { opacity:1 }], { duration:200 })],
  ['ぐるぐる回る「読みこみ中」', (o) => { o.textContent = '◌'; o.animate([{ transform:'none' }, { transform:'rotate(360deg)' }], { duration:900, iterations:4 }); }, '文だけにする', (o) => { o.textContent = '読みこみ中'; }],
  ['はずんで、よろこぶ', (o) => { o.textContent = '合格'; o.animate([{ transform:'none' }, { transform:'translateY(-34px)' }, { transform:'none' }, { transform:'translateY(-14px)' }, { transform:'none' }], { duration:800, easing:'ease-in-out' }); }, '動かさず、色を変える', (o) => { o.textContent = '合格'; o.animate([{ background:'var(--muted)' }, { background:'var(--ok)' }], { duration:300, fill:'forwards' }); }],
  ['ゆれて、まちがいを知らせる', (o) => { o.textContent = '番号が違う'; o.animate([0, -9, 8, -5, 0].map((x) => ({ transform:`translateX(${x}px)` })), { duration:320 }); }, '枠の色と、文で知らせる', (o) => { o.textContent = '番号が違う'; o.style.boxShadow = '0 0 0 3px var(--bad)'; }],
];
function redDemo(el){
  const sel = $(el, 'select'), [A, B] = $$(el, '.nx-motion-red > div'), lab = $(el, '.why'); sel.innerHTML = SWAP.map((s, i) => `<option value="${i}">${s[0]}</option>`).join('');
  const fresh = (p) => { const o = document.createElement('div'); o.className = 'o'; o.textContent = 'お知らせ'; $(p, '.o').replaceWith(o); return o; };
  const play = () => { const s = SWAP[sel.value], a = fresh(A), b = fresh(B); if (RM()) a.textContent = '動かしません'; else s[1](a); s[3](b); lab.textContent = '置きかえ：' + s[2]; }; sel.onchange = play; $(el, '.nx-motion-b').onclick = play; play();
}
const KIND = [
  ['l', /^(transform|opacity|translate|scale|rotate)$/, '軽い。描き直さずに動かせる'],
  ['h', /^(width|height|(min|max)-(width|height)|inline-size|block-size|top|left|right|bottom|inset.*|margin.*|padding.*|gap|font-size|line-height|letter-spacing|border(-\w+)?-width|flex.*|grid.*)$/, '重い。並べ直しと描き直しが、毎回起きる'],
  ['h', /^all$/, 'あぶない。何が動くか分からない。名前を書く'],
  ['m', /^(filter|backdrop-filter|clip-path|mask.*)$/, '広さで重くなる。小さい所だけに使う'],
  ['m', /^(color|background.*|box-shadow|text-shadow|border.*|outline.*|fill|stroke.*)$/, '並べ直さないが、描き直す。小さい所なら大丈夫'],
];
const FIXES = { width:'scaleX に', height:'grid-template-rows か scaleY に', left:'translateX に', right:'translateX に', top:'translateY に', bottom:'translateY に', 'margin-top':'translateY に', 'margin-left':'translateX に', 'box-shadow':'影を別の要素に描き、opacity を変える', 'font-size':'scale に' };
function weigh(src){
  const s = src.replace(/\/\*[\s\S]*?\*\//g, ''), names = new Set(), TIME = /^[\d.]+m?s$/, EASE = /^(ease|ease-in|ease-out|ease-in-out|linear|step-start|step-end|allow-discrete|normal|none|inherit|initial)$/;
  for (const m of s.matchAll(/(?:^|[;{\s])transition(-property)?\s*:\s*([^;}]+)/g)) for (const part of m[2].replace(/\([^()]*\)/g, '').split(',')){ const w = part.trim().split(/\s+/).filter(Boolean), n = w.find((x) => !TIME.test(x) && !EASE.test(x) && !/^(cubic-bezier|steps|linear|var|!important)/.test(x)); if (n) names.add(n); else if (w.some((x) => TIME.test(x))) names.add('all'); }
  for (const m of s.matchAll(/@keyframes\s+[\w-]+\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g)) for (const b of m[1].matchAll(/\{([^{}]*)\}/g)) for (const d of b[1].split(';')){ const n = d.split(':')[0].trim(); if (n && !/^animation-/.test(n)) names.add(n); }
  return [...names].map((n) => { const k = KIND.find((x) => x[1].test(n)); return [n, k ? k[0] : 'm', (k ? k[2] : 'この表に無い。実際に動かして確かめる') + (FIXES[n] ? `。→ ${FIXES[n]}` : '')]; }).sort((a, b) => 'hml'.indexOf(a[1]) - 'hml'.indexOf(b[1]));
}
function chkDemo(el){
  const t = $(el, 'textarea'), ul = $(el, 'ul'); const up = () => { const R = weigh(t.value); ul.innerHTML = R.length ? R.map((r) => `<li class="${r[1]}"><b>${KIT_ESC(r[0])}</b><span>${r[2]}</span></li>`).join('') : '<li style="display:block">transition か @keyframes が、見つかりません</li>'; };
  t.oninput = up; t.value = '.card { transition: width .3s ease,\n  transform .3s, box-shadow .2s; }\n@keyframes in {\n  from { top: 40px; opacity: 0; } }'; up();
}
const KIT_ESC = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const MK = {
  when:[['押した時', 'を押した時'], ['画面に入った時', 'が画面に入った時（1回だけ）'], ['開いた時', 'を開いた時']],
  what:[['ボタン', 'ボタン'], ['カード', 'カード'], ['お知らせの帯', 'お知らせの帯']],
  how:[['下から上がる', '16px下から上がり、透明から不透明に', [{ transform:'translateY(16px)', opacity:0 }, { transform:'none', opacity:1 }]], ['少し広がる', '.94倍から1倍に広がり、透明から不透明に', [{ transform:'scale(.94)', opacity:0 }, { transform:'none', opacity:1 }]], ['沈んで戻る', '.95倍に沈んで、1倍に戻す（透明度は変えない）', [{ transform:'none' }, { transform:'scale(.95)', offset:.4 }, { transform:'none' }]]],
  ms:[['短い 160ms', 160], ['ふつう 260ms', 260], ['長め 420ms', 420]],
  ez:[['すっと止まる', 'cubic-bezier(.2,.8,.2,1)'], ['少し行きすぎる', 'cubic-bezier(.34,1.56,.64,1)'], ['同じ速さ', 'linear']],
  end:[['出る時の7割で消す', '消える時は、出る時の7割の長さで逆に動かして'], ['消える動きは無し', '消える時は、動かさずにすぐ消して']],
};
function mkDemo(el){
  const S = $$(el, 'select'), pv = $(el, '.pv i'), out = $(el, '.out'); S.forEach((s) => { s.innerHTML = MK[s.dataset.k].map((x, i) => `<option value="${i}">${x[0]}</option>`).join(''); }); S[3].value = 1;
  const get = () => Object.fromEntries(S.map((s) => [s.dataset.k, MK[s.dataset.k][s.value]]));
  const play = () => { const v = get(); pv.textContent = v.what[0]; pv.getAnimations().forEach((a) => a.cancel()); anim(pv, v.how[2], { duration:v.ms[1], easing:v.ez[1] }); };
  const up = () => { const v = get(); out.textContent = `${v.what[1]}${v.when[1]}、${v.how[1]}して。長さは${v.ms[1]}ms、イージングは ${v.ez[1]}。${v.end[1]}。動かすのは transform と opacity だけにして。動いている途中でもう一度操作されたら、いまの位置から続けて。prefers-reduced-motion: reduce の時は、位置と大きさを変えずに切りかえて。`; play(); };
  S.forEach((s) => { s.onchange = up; }); const [a, b] = $$(el, '.nx-motion-b'); a.onclick = play; b.onclick = () => VD.copyText(out.textContent); up();
}
NX.into('tune', '見比べる', [
  { name:'動きを減らす設定で、何に置きかえるか', en:'Reduced-motion swaps', tags:['アクセシビリティ','比較'], h:300, stage:'free', hint:'動きを選ぶ',
    demo:'<div class="nx-motion-w" style="padding-top:14px"><select class="nx-motion-sel" aria-label="動きを選ぶ"></select><div class="nx-motion-red"><div><small>ふつうの設定</small><div class="o"></div></div><div><small>減らす設定</small><div class="o"></div></div></div><div class="nx-motion-row" style="margin-top:8px"><button type="button" class="nx-motion-b">もう一度</button><span class="why nx-motion-n" style="flex:1;min-width:140px"></span></div></div>', init:demo(redDemo),
    desc:'「動きを減らす設定」は、動きを全部消す合図ではない。<b>すべる・広がる・回る・はずむ</b>を、<b>薄くなる・色が変わる・文で伝える</b>に置きかえる。「終わった」「まちがい」などの知らせまで消えると、使えなくなる。5つの動きを、左右でくらべられる。',
    prompt:'このアプリの動きを全部書き出して、prefers-reduced-motion: reduce の時の置きかえを表にして。大きくすべる・拡大する・回る・はずむ動きは、200ms以下のフェードか色の変化に置きかえて。読みこみ中の輪は「読みこみ中」の文に。成功やまちがいの知らせは、消さずに文と色で残して。表のとおりにCSSを直して、設定を入れた状態で1つずつ確かめて。',
    recipe:[['すべる・広がる','フェード 200ms'], ['回り続ける','文に置きかえる'], ['はずむ','色の変化 300ms'], ['ゆれる','枠の色と文']],
    reduce:'この見本では、左の「ふつうの設定」も動かさない。',
    source:[['WCAG 2.3.3 インタラクションによるアニメーション（W3C）', 'https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html'], ['prefers-reduced-motion（MDN）', 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion']], checked:DAY },
  { name:'その動き、重くない？（CSSを点検）', en:'Animation cost checker', tags:['重さ','道具'], h:330, stage:'free', hint:'自分のCSSを貼る',
    demo:'<div class="nx-motion-w nx-motion-chk"><textarea aria-label="点検するCSS" spellcheck="false"></textarea><ul aria-live="polite"></ul></div>', init:demo(chkDemo),
    desc:'<code>transition</code> と <code>@keyframes</code> の中から、動かしている物を拾って、<b>重い・ふつう・軽い</b>に分ける。<code>width</code> や <code>top</code> を動かすと、まわりの並べ直しが毎回起きて、スマホでカクつく。<b>transform と opacity</b> に置きかえるのが基本。拾うのは書き方だけなので、最後は本物の端末で確かめる。',
    prompt:'このプロジェクトのCSSから、transition と @keyframes で動かしているプロパティを全部書き出して、表にして。width・height・top・left・margin を動かしている所は、見た目を変えずに transform と opacity に直して。transition: all は、使うプロパティの名前を書く形に直して。直した所を、前と後で並べて見せて。',
    recipe:[['軽い','transform・opacity（translate・scale・rotate も）'], ['ふつう','色・影・ぼかし・clip-path'], ['重い','幅・高さ・位置・余白・字の大きさ・all']],
    reduce:'この見本には、動く物が無い。',
    source:[['Stick to compositor-only properties（web.dev）', 'https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count']], checked:DAY },
  { name:'動きの頼み方を、選んで組み立てる', en:'Motion prompt builder', tags:['頼み方','道具'], h:520, stage:'free', hint:'選ぶと、文が変わる',
    demo:`<div class="nx-motion-w nx-motion-mk">${[['when', 'いつ'], ['what', '何が'], ['how', 'どう動く'], ['ms', '長さ'], ['ez', '止まり方'], ['end', '消える時']].map(([k, l]) => `<label>${l}<select class="nx-motion-sel" data-k="${k}"></select></label>`).join('')}<div class="pv"><i></i></div><p class="out" aria-live="polite" tabindex="0"></p><div class="nx-motion-row"><button type="button" class="nx-motion-b t">もう一度</button><button type="button" class="nx-motion-b">文を写す</button></div></div>`, init:demo(mkDemo),
    desc:'「いい感じに動かして」では、毎回ちがう物が返ってくる。<b>いつ・何が・どう・何秒・どう止まる・消える時</b>の6つを決めると、同じ動きをもう一度作れる。選ぶと見本が動き、下の文がそのままAIに渡せる指示になる。割りこみと、動きを減らす設定の1文も入る。',
    prompt:'これから頼む動きは、いつ・何が・どう変わる・長さ（ms）・イージング・消える時、の6つを必ず決めてから作って。私の言葉に足りない物があったら、作る前に、おすすめの値を付けて質問して。作った後は、使った値を表にして、ほかの画面でも同じ値を使えるようにCSS変数にまとめて。',
    recipe:[['決める物','いつ・何が・どう・長さ・止まり方・消える時'], ['長さのめやす','160・260・420ms から選ぶ'], ['必ず足す1文','途中の操作・動きを減らす設定']],
    reduce:'見本は動かさず、文だけが変わる。' },
]);


})();

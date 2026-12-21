/* モーション・インタラクション辞典 — G: タイミングとリズム（長さ・間・ずらし・コマ） */
(function(){
const { $, $$ } = MO;
const EZ = 'cubic-bezier(.2,.8,.2,1)', EIN = 'cubic-bezier(.4,0,1,1)';
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// 1周 cyc ミリ秒の中に [時刻ms, スタイル, そこから次までのイージング] を並べて、WAAPI のキーフレームにする。
// 遅れも「止まっている区間」として1周の中に入れるので、見本の速さの切り替え（0.5倍・0.25倍）がそのまま効く。
const KF = (cyc, pts) => pts.map(([t, st, ez]) => Object.assign({ offset: Math.min(1, Math.max(0, t / cyc)) }, st, ez ? { easing: ez } : {}));
const anim = (node, cyc, pts, n = 1) => node.animate(KF(cyc, pts), { duration: cyc, iterations: n, fill: 'both' });
const stopAll = (root) => root.getAnimations({ subtree: true }).forEach(a => a.cancel());
// 見えたら2周だけ見せて止まる（動きを減らす設定のときは、ボタンを押したときだけ動く）
function auto(root, play){
  if (RM() || !('IntersectionObserver' in window)) return () => {};
  const io = new IntersectionObserver((es) => { if (es.some(e => e.isIntersecting)){ io.disconnect(); play(2); } }, { threshold: .5 });
  io.observe(root);
  return () => io.disconnect();
}
// 時間の帯：区間（[始まり, 終わり, 種類]）を並べ、再生の位置を示す線を1周ぶん動かす
const tlHTML = (cyc, segs) => `<div class="tl" aria-hidden="true">${segs.map(([a, b, k]) => `<i class="${k}" style="left:${a / cyc * 100}%;width:${(b - a) / cyc * 100}%"></i>`).join('')}<i class="ph"></i></div>`;
const playHead = (root, cyc, n) => $$(root, '.tl .ph').forEach(p => p.animate([{ left: '0%' }, { left: '100%' }], { duration: cyc, iterations: n, easing: 'linear' }));
const pressed = (btns, on) => btns.forEach(b => b.setAttribute('aria-pressed', String(on(b))));

/* ---------- 長さを決める ---------- */
const DIST_MS = { same: [250, 250, 250], fit: [120, 240, 400] };
function distDemo(el){
  const root = $(el, '.mo-tm'), lanes = $$(root, '.ln'), btns = $$(root, '.seg button');
  let mode = 'fit';
  const play = (n = 1) => {
    stopAll(root); pressed(btns, b => b.dataset.m === mode);
    lanes.forEach((ln, i) => {
      const k = $(ln, '.k'), tr = $(ln, '.tr'), ms = DIST_MS[mode][i];
      const room = tr.clientWidth - k.offsetWidth;
      const d = i === 0 ? 20 : i === 1 ? Math.round(room * .4) : room;
      $(ln, '.ms').textContent = ms + 'ms';
      const at = (x) => ({ transform: `translateX(${x}px)` });
      anim(k, 1800, [[0, at(0), EZ], [ms, at(d)], [900, at(d), EZ], [900 + ms, at(0)], [1800, at(0)]], n);
    });
  };
  btns.forEach(b => b.onclick = () => { mode = b.dataset.m; play(1); });
  pressed(btns, b => b.dataset.m === mode);
  lanes.forEach((ln, i) => $(ln, '.ms').textContent = DIST_MS[mode][i] + 'ms');
  return auto(root, play);
}
const DIST_DEMO = '<div class="mo-tm mo-tm-dist"><div class="seg" role="group" aria-label="長さの決め方"><button type="button" data-m="same">全部 250ms</button><button type="button" data-m="fit">距離に合わせる</button></div>'
  + [['小さく', 'sw', 'スイッチ 20px'], ['中くらい', 'md', 'カード 4割'], ['大きく', 'lg', '端から端']].map(([n, c, s]) => `<div class="ln"><span class="nm">${n}<small>${s}</small></span><div class="tr ${c}"><i class="k"></i></div><b class="ms"></b></div>`).join('') + '</div>';

// 出るより消える方を短く：同じ出方で、消える長さだけを変える
const EXIT = [300, 200], EX_CYC = 2400, EX_OUT = 800, EX_IN = 1600;
function exitDemo(el){
  const root = $(el, '.mo-tm'), pops = $$(root, '.pop');
  const play = (n = 1) => {
    stopAll(root);
    const hide = { opacity: 0, transform: 'translateY(8px) scale(.96)' }, show = { opacity: 1, transform: 'none' };
    pops.forEach((p, i) => anim(p, EX_CYC, [[0, show], [EX_OUT, show, EIN], [EX_OUT + EXIT[i], hide], [EX_IN, hide, EZ], [EX_IN + 300, show], [EX_CYC, show]], n));
    playHead(root, EX_CYC, n);
  };
  $(root, '.play').onclick = () => play(1);
  return auto(root, play);
}
const EXIT_DEMO = '<div class="mo-tm mo-tm-exit"><div class="pv">' + EXIT.map((ms, i) => `<div class="pn"><span class="lb">${i ? '○' : '×'} 出る 300ms・<b>消える ${ms}ms</b></span><div class="box"><div class="pop"><b>メニュー</b><span>コピー</span><span>名前を変える</span></div></div>${tlHTML(EX_CYC, [[EX_OUT, EX_OUT + ms, 'out'], [EX_IN, EX_IN + 300, 'in']])}</div>`).join('')
  + '</div><div class="ft"><span class="key" aria-hidden="true"><i class="out"></i>消える<i class="in"></i>出る</span><button type="button" class="mo-btn sm ghost play">▶ 再生</button></div></div>';

/* ---------- ずらし（stagger） ---------- */
const ORD_R = 4, ORD_C = 6, ORD_SPAN = 360, ORD_ONE = 300;
const ORDERS = [
  ['row', '上から1行ずつ', (r) => r],
  ['center', '中心から外へ', (r, c) => Math.hypot(r - (ORD_R - 1) / 2, c - (ORD_C - 1) / 2)],
  ['diag', '斜めに', (r, c) => r + c],
  ['rand', 'ばらばら', null],
];
function orderDemo(el){
  const root = $(el, '.mo-tm'), tiles = $$(root, '.grid i'), btns = $$(root, '.seg button');
  let mode = 'center';
  const play = (n = 1) => {
    stopAll(root); pressed(btns, b => b.dataset.m === mode);
    const f = ORDERS.find(o => o[0] === mode)[2];
    let keys;
    if (f) keys = tiles.map((_, i) => f(Math.floor(i / ORD_C), i % ORD_C));
    else { const idx = tiles.map((_, i) => i).sort(() => Math.random() - .5); keys = []; idx.forEach((t, rank) => keys[t] = rank); }
    const max = Math.max(...keys) || 1, cyc = ORD_SPAN + ORD_ONE + 700;
    const hide = { opacity: 0, transform: 'scale(.5)' }, show = { opacity: 1, transform: 'none' };
    tiles.forEach((t, i) => { const d = Math.round(keys[i] / max * ORD_SPAN); anim(t, cyc, [[0, hide], [d, hide, EZ], [d + ORD_ONE, show], [cyc, show]], n); });
  };
  btns.forEach(b => b.onclick = () => { mode = b.dataset.m; play(1); });
  pressed(btns, b => b.dataset.m === mode);
  return auto(root, play);
}
const ORDER_DEMO = '<div class="mo-tm mo-tm-ord"><div class="seg" role="group" aria-label="ずらす順番">' + ORDERS.map(o => `<button type="button" data-m="${o[0]}">${o[1]}</button>`).join('') + '</div>'
  + `<div class="grid">${'<i></i>'.repeat(ORD_R * ORD_C)}</div><span class="cap">どの順でも、最後の1枚が動き出すのは ${ORD_SPAN}ms 後</span></div>`;

// ずらしの合計に上限を付ける：左は間隔のまま、右は合計が 300ms を超えないように間隔を縮める
const CAP_GAP = 60, CAP_MAX = 300, CAP_ONE = 300;
function capDemo(el){
  const root = $(el, '.mo-tm'), cols = $$(root, '.col'), btns = $$(root, '.seg button');
  let count = 15;
  const gaps = () => [CAP_GAP, Math.min(CAP_GAP, CAP_MAX / Math.max(1, count - 1))];
  const build = () => {
    pressed(btns, b => +b.dataset.n === count);
    const g = gaps();
    cols.forEach((c, k) => {
      $(c, '.lst').innerHTML = '<i></i>'.repeat(count);
      const last = Math.round((count - 1) * g[k]);
      $(c, '.gp').textContent = `間隔 ${Math.round(g[k])}ms`;
      $(c, '.end').textContent = `最後まで ${last + CAP_ONE}ms`;
    });
  };
  const play = (n = 1) => {
    stopAll(root);
    const g = gaps(), cyc = (count - 1) * CAP_GAP + CAP_ONE + 700;
    const hide = { opacity: 0, transform: 'translateX(-10px)' }, show = { opacity: 1, transform: 'none' };
    cols.forEach((c, k) => $$(c, '.lst i').forEach((b, i) => { const d = Math.round(i * g[k]); anim(b, cyc, [[0, hide], [d, hide, EZ], [d + CAP_ONE, show], [cyc, show]], n); }));
  };
  btns.forEach(b => b.onclick = () => { count = +b.dataset.n; build(); play(1); });
  build();
  return auto(root, play);
}
const CAP_DEMO = '<div class="mo-tm mo-tm-cap"><div class="seg" role="group" aria-label="項目の数"><button type="button" data-n="5">5件</button><button type="button" data-n="15">15件</button></div><div class="pv">'
  + [['×', '間隔はそのまま'], ['○', `合計 ${CAP_MAX}ms まで`]].map(([m, t]) => `<div class="col"><span class="lb">${m} ${t}<small class="gp"></small></span><div class="lst"></div><b class="end"></b></div>`).join('') + '</div></div>';

/* ---------- 間とコマ ---------- */
// 止まって見せる間：「✓ 保存しました」を読ませてから閉じるか、すぐ閉じるか
const HOLD = [0, 700], HD_SWAP = 950, HD_X = 200, HD_CYC = 2900;
function holdDemo(el){
  const root = $(el, '.mo-tm'), cards = $$(root, '.sv');
  const play = (n = 1) => {
    stopAll(root);
    const hide = { opacity: 0, transform: 'translateY(10px)' }, show = { opacity: 1, transform: 'none' }, on = { opacity: 1 }, off = { opacity: 0 };
    let last;
    cards.forEach((c, i) => {
      const x = HD_SWAP + 150 + HOLD[i];
      last = anim(c, HD_CYC, [[0, hide, EZ], [250, show], [x, show, EIN], [x + HD_X, hide], [HD_CYC, hide]], n);
      anim($(c, '.s1'), HD_CYC, [[0, on], [HD_SWAP, on], [HD_SWAP + 150, off], [HD_CYC, off]], n);
      anim($(c, '.s2'), HD_CYC, [[0, off], [HD_SWAP, off], [HD_SWAP + 150, on], [HD_CYC, on]], n);
    });
    playHead(root, HD_CYC, n);
    // 終わったら、止まった姿（✓ の札）に戻す
    last.onfinish = () => { stopAll(root); cards.forEach(c => c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 })); };
  };
  $(root, '.play').onclick = () => play(1);
  return auto(root, play);
}
const HOLD_DEMO = '<div class="mo-tm mo-tm-hold"><div class="pv">' + HOLD.map((ms, i) => { const x = HD_SWAP + 150 + ms; return `<div class="pn"><span class="lb">${i ? '○' : '×'} 止める間 <b>${ms}ms</b></span><div class="box"><div class="sv"><span class="s1">保存中…</span><span class="s2"><i aria-hidden="true">✓</i>保存しました</span></div></div>${tlHTML(HD_CYC, [[250, HD_SWAP, 'busy'], [HD_SWAP, x, 'in'], [x, x + HD_X, 'out']])}</div>`; }).join('')
  + '</div><div class="ft"><span class="key" aria-hidden="true"><i class="busy"></i>保存中<i class="in"></i>✓<i class="out"></i>閉じる</span><button type="button" class="mo-btn sm ghost play">▶ 再生</button></div></div>';

// コマを落とす動き：なめらか（linear）と steps() を並べる
function stepsDemo(el){
  const root = $(el, '.mo-tm');
  const play = (n = 1) => {
    stopAll(root);
    $$(root, '.ln').forEach(ln => {
      const k = $(ln, '.k'), d = $(ln, '.tr').clientWidth - k.offsetWidth;
      k.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${d}px)` }], { duration: 1500, iterations: n * 2, direction: 'alternate', easing: ln.dataset.e });
    });
    $$(root, '.spn').forEach(s => s.animate([{ transform: 'rotate(0turn)' }, { transform: 'rotate(1turn)' }], { duration: 1000, iterations: n * 3, easing: s.dataset.e }));
  };
  $(root, '.play').onclick = () => play(1);
  return auto(root, play);
}
const STEPS_DEMO = '<div class="mo-tm mo-tm-steps">'
  + [['なめらか', 'linear'], ['6コマ', 'steps(6, jump-none)']].map(([n, e]) => `<div class="ln" data-e="${e}"><span class="nm">${n}<small>${e.replace(', jump-none', '')}</small></span><div class="tr"><i class="k"></i></div></div>`).join('')
  + '<div class="sps">' + [['なめらか', 'linear'], ['8コマ', 'steps(8)']].map(([n, e]) => `<span class="sp"><span class="spn" data-e="${e}">${Array.from({ length: 8 }, (_, k) => `<i style="--k:${k}"></i>`).join('')}</span><span class="nm">${n}<small>${e}</small></span></span>`).join('')
  + '<button type="button" class="mo-btn sm ghost play">▶ 再生</button></div></div>';

TABS.push({
  id:'timing', label:'タイミングとリズム', icon:'⏱',
  intro:'動きの気持ちよさは、カーブ（イージング）よりも<b>長さ（尺）と間</b>で決まることがよくあります。このタブでは「何ミリ秒にするか」「いつ止めて見せるか」「どの順でずらすか」を、左右を見比べて決めます。カーブの選び方や細かな直し方は <a href="#tune">「動きの調整・コツ」タブ</a>、カーブの中身の計算は <a href="motion-math.html#interp">動きの計算辞典の「補間とイージング」</a> へ。',
  sections:[
    { title:'長さを決める', note:'長さは「動く物の大きさと、動く距離」で決めます。同じ 250ms でも、小さな物には長すぎ、画面をまたぐ物には短すぎます。', items:[
      { name:'動く距離と大きさで長さを変える', en:'Duration by distance', h:210, stage:'free', replay:false, tags:['長さ','比較'],
        demo:DIST_DEMO, init:(el) => distDemo(el),
        desc:'小さなスイッチも、画面の端から端へ動く板も<b>全部同じ長さ</b>にすると、小さい物はもたつき、大きい物はビュンと飛んで目で追えない。<b>小さく短い動きは短く、大きく遠い動きは長く</b>するのが基本。「全部 250ms」と「距離に合わせる」を切り替えて比べる。',
        prompt:'このページのアニメーションの長さを、動く距離と大きさに合わせて3段階にして。スイッチやチェックのような小さな動きは 120ms、カードやメニューのような中くらいの動きは 240ms、画面をまたぐ大きな動きは 400ms。イージングは cubic-bezier(.2,.8,.2,1) にそろえて。',
        code:'/* 動く物の大きさで、長さを3段階に分けておく */\n:root { --dur-s: 120ms; --dur-m: 240ms; --dur-l: 400ms; }\n.switch-knob { transition: transform var(--dur-s) cubic-bezier(.2,.8,.2,1); }\n.card        { transition: transform var(--dur-m) cubic-bezier(.2,.8,.2,1); }\n.side-panel  { transition: transform var(--dur-l) cubic-bezier(.2,.8,.2,1); }',
        recipe:[['時間','× 全部 250ms ／ ○ 小 120ms・中 240ms・大 400ms'], ['イージング','cubic-bezier(.2,.8,.2,1)'], ['動く量','小 20px・中 枠の4割・大 端から端'], ['間','行ってから 900ms 後に戻る']],
        reduce:'動かさずに、すぐ新しい位置へ置く（大きく動く物は、短いフェードに替える）。' },
      { name:'出るより消える方を短くする', en:'Exit faster than enter', h:230, stage:'free', replay:false, tags:['長さ','比較'],
        demo:EXIT_DEMO, init:(el) => exitDemo(el),
        desc:'出てくる物は「何が来たか」を見せたいので少し長めに、消える物は<b>用が済んでいるので短く</b>する。消える動きが長いと、次の操作を待たされる。左右とも出る長さは同じで、<b>消える長さだけ</b>が違う。下の帯は時間の流れで、色の付いた所が動いている間。',
        prompt:'メニューやポップアップの動きを、出るときは 300ms・cubic-bezier(.2,.8,.2,1)、消えるときは 200ms・cubic-bezier(.4,0,1,1) にして。消える方を出る方より短くしたい。',
        code:'/* 消えるとき（ふだんの状態に戻るとき）の値 */\n.menu { opacity:0; transform:translateY(8px) scale(.96);\n  transition: opacity .2s cubic-bezier(.4,0,1,1), transform .2s cubic-bezier(.4,0,1,1); }\n/* 出るときの値（開いた状態に付ける） */\n.menu.open { opacity:1; transform:none;\n  transition-duration: .3s; transition-timing-function: cubic-bezier(.2,.8,.2,1); }',
        recipe:[['時間','出る 300ms・消える × 300ms ／ ○ 200ms'], ['イージング','出る cubic-bezier(.2,.8,.2,1)・消える cubic-bezier(.4,0,1,1)'], ['動く量','translateY 8px → 0・scale .96 → 1・opacity 0 → 1'], ['見せる間','800ms']],
        reduce:'動かさずフェードだけにし、消える方を短くする決まりはそのまま守る。' },
    ]},
    { title:'ずらし（stagger）', note:'たくさんの物を少しずつずらして出すと、まとまりと流れが見えます。ずらす間隔そのものの見比べは <a href="#tune">「動きの調整・コツ」の「スタッガーの間隔」</a> へ。ここでは<b>順番</b>と<b>合計の長さ</b>を決めます。', items:[
      { name:'ずらす順番を選ぶ', en:'Stagger order', h:250, stage:'free', replay:false, tags:['ずらし','比較'],
        demo:ORDER_DEMO, init:(el) => orderDemo(el),
        desc:'同じ一覧でも、ずらす順番で伝わることが変わる。<b>上から1行ずつ</b>は読む順で落ち着き、<b>中心から外へ</b>は押した所から広がる感じ、<b>斜め</b>は流れと勢い、<b>ばらばら</b>は散らかって見えやすいので飾りだけに使う。どの順でも、最後の1枚が動き出すまでの長さは同じにしてある。',
        prompt:'このカードの一覧が出るときのずらしを、グリッドの中心から外へ広がる順にして。中心からの距離に合わせて遅れを決め、最後のカードが動き出すまでを 360ms にそろえて。1枚は 300ms で、scale .5 から 1 へ、opacity 0 から 1 へ。',
        code:'// 中心からの距離でずらす。最後の1枚が 360ms 後に動き出すようにそろえる\nconst keys = tiles.map(t => Math.hypot(t.row - cy, t.col - cx));\nconst max = Math.max(...keys);\ntiles.forEach((t, i) => t.el.animate(\n  [{ opacity:0, transform:"scale(.5)" }, { opacity:1, transform:"none" }],\n  { duration:300, delay: keys[i] / max * 360, easing:"cubic-bezier(.2,.8,.2,1)", fill:"backwards" }));',
        recipe:[['時間','1枚 300ms'], ['遅れ・ずらし','最後の1枚まで 360ms（どの順でも同じ）'], ['イージング','cubic-bezier(.2,.8,.2,1)'], ['動く量','scale .5 → 1・opacity 0 → 1']],
        reduce:'ずらすのをやめ、全部をまとめてフェードで出す。' },
      { name:'ずらしの合計に上限を付ける', en:'Cap the total stagger', h:290, stage:'free', replay:false, tags:['ずらし','比較'],
        demo:CAP_DEMO, init:(el) => capDemo(el),
        desc:'間隔を決めたままにすると、<b>件数が増えるほど最後の物が遅れる</b>。15件で 60ms ずつなら、最後が出終わるまで1秒を超える。<b>合計の長さに上限</b>を決め、件数が多いときは間隔のほうを縮める。5件のときは左右とも同じで、15件にすると差が出る。',
        prompt:'一覧のずらしは、間隔 60ms を基本にして、最後の項目が動き出すまでが 300ms を超えないようにして。件数が多いときは「300 ÷ (件数 − 1)」ms に間隔を縮めて。',
        code:'const gap = Math.min(60, 300 / Math.max(1, items.length - 1));   // 合計 300ms まで\nitems.forEach((el, i) => el.animate(\n  [{ opacity:0, transform:"translateX(-10px)" }, { opacity:1, transform:"none" }],\n  { duration:300, delay:i * gap, easing:"cubic-bezier(.2,.8,.2,1)", fill:"backwards" }));',
        recipe:[['時間','1本 300ms'], ['遅れ・ずらし','× 60ms ずつ ／ ○ 60ms ずつ、ただし最後まで 300ms（15件なら約21ms ずつ）'], ['イージング','cubic-bezier(.2,.8,.2,1)'], ['動く量','translateX -10px → 0・opacity 0 → 1']],
        reduce:'ずらさずに、全部をまとめてフェードで出す。' },
    ]},
    { title:'間とコマ', items:[
      { name:'止まって見せる間（ホールド）', en:'Hold', h:230, stage:'free', replay:false, tags:['間','比較'],
        demo:HOLD_DEMO, init:(el) => holdDemo(el),
        desc:'「✓ 保存しました」のような<b>結果を知らせる表示は、読める間だけ止めてから</b>次へ進む。止める間が 0 だと、すぐ閉じてしまい、うまくいったのかが分からない。動きの速さと同じくらい、<b>動かない時間</b>も長さの一部として決める。',
        prompt:'保存が終わったら、ボタンの文字を「✓ 保存しました」に 150ms で入れ替えて、そのまま 700ms 止めて見せてから、ダイアログを 200ms で閉じて。',
        code:'await save();\nshowDone();                                   // 「✓ 保存しました」に替える（150ms）\nawait new Promise(r => setTimeout(r, 700));   // 読める間だけ止める\nclose();                                      // 200ms で閉じる',
        recipe:[['時間','出る 250ms・入れ替え 150ms・閉じる 200ms'], ['止める間','× 0ms ／ ○ 700ms'], ['保存中','700ms'], ['イージング','出る cubic-bezier(.2,.8,.2,1)・閉じる cubic-bezier(.4,0,1,1)']],
        reduce:'動きはフェードだけにし、✓ を見せて止める間はそのまま残す（読む時間は、動きを減らしても要る）。' },
      { name:'コマを落とす動き（steps）', en:'steps() easing', h:210, stage:'free', replay:false, tags:['間','CSS'],
        demo:STEPS_DEMO, init:(el) => stepsDemo(el),
        desc:'<code>steps(6)</code> のようなイージングは、動きを<b>決まった数のコマに分けて、とびとびに進める</b>。パラパラ漫画やドット絵のような手作り感が出せる。よく見るスピナーも、棒の数と同じ8コマで回すと、棒がいつも同じ場所に並んで見える。コマの位置は <code>jump-start</code>・<code>jump-end</code>（ふつう）・<code>jump-none</code>・<code>jump-both</code> で選べる。',
        prompt:'読み込み中のスピナーを、8本の棒を円に並べた形にして、animation: spin 1s steps(8) infinite で8コマずつ回して。「視差効果を減らす」設定では回さずに「読み込み中…」の文字を出して。',
        code:'.spinner { animation: spin 1s steps(8) infinite; }        /* 8コマで1周 */\n@keyframes spin { to { transform: rotate(1turn); } }\n.walker  { animation: walk 1.5s steps(6, jump-none) infinite alternate; }  /* 両端を含む6か所に止まる */',
        recipe:[['時間','横 1.5s で片道・回転 1s で1周'], ['イージング','linear ／ steps(6, jump-none)・steps(8)'], ['動く量','横 端から端・回転 1turn']],
        reduce:'ずっと動かすのをやめ、止まった印か「読み込み中…」の文字にする。' },
    ]},
    { title:'速さの目安の表', note:'公式のガイドラインや研究機関がすすめている長さです。資料によって少しずつ違うので、<b>範囲の真ん中から始めて、見比べて決める</b>のが確かです。NN/g は使いやすさの研究で知られる Nielsen Norman Group、「Material Design（初代）」は Google の以前のガイドラインです。',
      table:{ head:['動き', '長さの目安', 'もとにした資料'], rows:[
        ['小さな反応（チェック・切り替え）', '約 100ms', 'NN/g'],
        ['大きめの出入り（モーダルなど）', '200〜300ms', 'NN/g'],
        ['スマホの画面の移り変わり', '約 300ms。全画面なら約 375ms。400ms を超えると遅く感じやすい', 'Material Design（初代）'],
        ['出る・消える（スマホ）', '出る 約 225ms・消える 約 195ms（消える方が短い）', 'Material Design（初代）'],
        ['大きな画面をまたぐ大きな移動', '約 400ms（これでも遅い部類）', 'NN/g'],
        ['上限', '500ms を超えると、待たされている感じが強くなる', 'NN/g'],
        ['画面の大きさによる違い', 'タブレットはスマホより約30%長く。パソコンは短く簡単に（150〜200ms）', 'Material Design（初代）'],
        ['長さの段階（決まった値の一覧）', 'short 50〜200ms・medium 250〜400ms・long 450〜600ms・extra-long 700〜1000ms。動く広さや距離が大きいほど長い段階を使う', 'Material Design 3（Android の資料）'],
        ['何度も使う操作', 'なるべく動きを付けない。動きが終わるまで待たせない', 'Apple のガイドライン'],
      ]} },
  ]
});

VD.annotate(TABS, {
  '動く距離と大きさで長さを変える': { source:[['Material Design（初代）Duration & easing', 'https://m1.material.io/motion/duration-easing.html'], ['Material Components for Android（Motion）', 'https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md']], checked:'2026年12月21日', verify:'120・240・400ms という3段階は、資料の考え方をもとにこの辞典で決めた例です。' },
  '出るより消える方を短くする': { source:[['NN/g「Executing UX Animations: Duration and Motion Characteristics」', 'https://www.nngroup.com/articles/animation-duration/'], ['Material Design（初代）Duration & easing', 'https://m1.material.io/motion/duration-easing.html']], checked:'2026年12月21日' },
  'ずらす順番を選ぶ': { verify:'順番ごとの印象と 360ms という長さは、この辞典の目安です（決まった数値の出典はありません）。' },
  'ずらしの合計に上限を付ける': { verify:'60ms・合計 300ms という値は、この辞典の目安です（決まった数値の出典はありません）。' },
  '止まって見せる間（ホールド）': { source:[['Apple Human Interface Guidelines（Motion）', 'https://developer.apple.com/design/human-interface-guidelines/motion']], checked:'2026年12月21日', verify:'700ms という止める間は、この辞典の目安です。' },
  'コマを落とす動き（steps）': { source:[['MDN（steps()）', 'https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function/steps']], checked:'2026年12月21日' },
  '速さの目安の表': { source:[['NN/g「Executing UX Animations: Duration and Motion Characteristics」', 'https://www.nngroup.com/articles/animation-duration/'], ['Material Design（初代）Duration & easing', 'https://m1.material.io/motion/duration-easing.html'], ['Material Components for Android（Motion の長さの値）', 'https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md'], ['Apple Human Interface Guidelines（Motion）', 'https://developer.apple.com/design/human-interface-guidelines/motion']], checked:'2026年12月21日', verify:'Apple のガイドラインは長さの数値を示していないので、考え方だけを載せています。' },
});
})();

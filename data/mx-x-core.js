/* 実践例集（showcase.html）で共通に使う型（XS）
   1件＝「完成した画面」＋「組み立ての段階」＋「段階ごとの頼み方」＋「使った辞典の項目」＋「言い直し」。
   XS.item({ … }) に中身だけを書くと、段階のボタン・コピー・リンク・スマホの幅で見るボタンは、ここで付く。

   IT.kasa = XS.item({
     cls:'mx-x-shop-kasa',                     // 画面のいちばん外側に付くクラス。CSS はこの名前で始める
     name, en, tags, desc, recipe, reduce, code,   // ほかの辞典と同じ欄（showcase でも同じ場所に出る）
     prompt:'…',                               // 1回でまとめて頼む文
     html:'…',                                 // 完成した画面の HTML。段階で書きかえない
     build(S){ … },                            // 動き・計算・状態。段階ごとに呼び直さない（1回だけ）
     steps:[ { id:'frame', label:'骨組み', now:'この段階で変わった所を1文で', ask:'AIへ送る文（2〜4文）',
               uses:[['color-typography/typo', 'ジャンプ率', '画面のどこで、どう使ったか', '.css-selector']],
               show(S){}, tries:[['ボタンの文字', (S) => {}]] }, … ],
     fixes:[['こうなったら', 'こう言い直す'], [ … ]],
   });

   段階の id：frame 骨組み → type 文字 → color 色 → art 絵 → move 動き → done 仕上げ（5〜6段階。題材に合わせて、間の物は替えてよい）
   ある段階を見ている時、画面には、そこまでの段階のクラスが全部付く（色を見ている時は has-frame has-type has-color）。
   だから CSS は「.mx-x-shop-kasa.has-color .fuda{ … }」のように、足した段階の名前で書く。上に積むだけで、前の段階は消さない。

   build(S) で使える物
     S.root 画面の外側 / S.$(q) S.$$(q) 中をさがす / S.w 幅 / S.nar 幅600px未満か / S.still 動きを減らす設定か
     S.has('move') その段階まで来ているか / S.data 選んだ物の置き場所（スマホの幅へ切りかえても残る） / S.onStep(fn) 段階が変わった時
     S.on(要素か名前, 'click', fn) / S.say('…') 読み上げに伝える / S.offs.push(fn) 片づけ
     S.spring({ x:1, hz:3, z:.2 }, (v) => {…}) ばね。.to(0) で動く。動きの段階より前と、動きを減らす設定では、すぐ終わりの値になる
     S.tween(秒, (k) => {…}, MX.ease.outCubic) 0→1 を1回。同じく、動かさない時はすぐ 1
     S.loop((dt, t) => {…}) 毎フレーム（画面の外と、動きを減らす設定では止まる） */
window.XS = (function(){
const ID = { frame:'骨組み', type:'文字', color:'色', art:'絵', move:'動き', done:'仕上げ' };
let frozen = false; { const f0 = MX._freeze; MX._freeze = (v) => { frozen = v; f0(v); document.documentElement.classList.toggle('xs-frozen', v); }; }   // 点検の道具（sheet.js）が時計を止めた時。段階のボタンも、写真の上に重ならない所へ戻す
const bare = (s) => String(s || '').replace(/<[^>]+>/g, '');
const split = (u) => { const [f, tab] = u[0].split('/'); return { file:f + '.html', tab, name:u[1], how:u[2], at:u[3] }; };

function item(x){
  const steps = x.steps.map((s) => ({ label:ID[s.id], uses:[], ...s })), mem = { step:steps.length, data:{}, phone:false };
  const search = [steps.map((s) => [s.label, s.now, s.ask, s.uses.map((u) => u[1] + ' ' + u[2]).join(' ')].join(' ')).join(' '), (x.fixes || []).flat().join(' ')].join(' ');
  return { wide:true, replay:false, ...x, html:undefined, build:undefined, steps:undefined, fixes:undefined, xs:{ ...x, steps }, search, init:(el) => mount(el, x, steps, mem) };
}

function mount(el, x, steps, mem){
  const { h, copyBtn } = VD, wide = el.clientWidth >= 600, last = steps.length;
  const view = h('div', { class:'xs-view' }), box = h('div', { class:'xs' }, view), say = h('p', { class:'sr-only', role:'status' });
  let S = null, spot = null, spotT = 0;

  /* ---- 完成した画面 ---- */
  function build(){
    if (S) S.free();
    const root = h('div', { class:'xs-app ' + x.cls, html:x.html });
    view.classList.toggle('phone', mem.phone); view.replaceChildren(root); if (spot) spot = null;
    const fns = [], stepFns = [], offs = []; let t = 0, stop = null;
    const add = (f) => { fns.push(f); if (!stop && !S.still) stop = VD.loop(root, (dt) => { if (!frozen && seen()) run(dt); }); };   // 動く物が1つも無い画面では、時計を回さない
    const run = (dt) => { t += dt; [...fns].forEach((f) => f(dt, t)); };
    const seen = () => { const b = root.getBoundingClientRect(); return b.bottom > -60 && b.top < innerHeight + 60; };
    S = { root, w:root.clientWidth, still:MX.still(), data:mem.data, offs, step:mem.step,
      $:(q) => root.querySelector(q), $$:(q) => [...root.querySelectorAll(q)],
      has:(id) => root.classList.contains('has-' + id),
      on:(q, ev, fn) => (typeof q === 'string' ? [...root.querySelectorAll(q)] : [q]).forEach((e) => e.addEventListener(ev, fn)),
      onStep:(fn) => stepFns.push(fn), say:(m) => { say.textContent = ''; setTimeout(() => { say.textContent = m; }, 60); },
      loop:add,
      spring(o, draw){
        const p = new MX.Spring(o.x || 0, o.hz || 3, o.z ?? .3); let live = false;
        add((dt) => { if (!live) return; p.step(dt); if (Math.abs(p.x - p.to) < .0008 && Math.abs(p.v) < .01){ p.x = p.to; p.v = 0; live = false; } draw(p.x, p); });
        draw(p.x, p);
        return { get x(){ return p.x; }, to(v){ p.to = v; if (!S.has('move') || S.still){ p.x = v; p.v = 0; live = false; draw(v, p); } else live = true; }, set(v){ p.x = p.to = v; p.v = 0; live = false; draw(v, p); } };
      },
      tween(sec, draw, e = MX.ease.outCubic){
        if (!S.has('move') || S.still){ draw(1); return () => {}; }
        let k = 0; draw(0); const f = (dt) => { k = Math.min(1, k + dt / sec); draw(e(k)); if (k >= 1) off(); }, off = () => { const i = fns.indexOf(f); if (i >= 0) fns.splice(i, 1); }; add(f);
        return () => { if (k < 1){ off(); draw(1); } };
      } };
    S.nar = S.w < 600;
    layers();
    const end = x.build ? x.build(S) : null;
    const me = { box:root, start(){}, ready:() => true, S:() => S, adv(sec){ if (S.still) return; let n = Math.max(0, Math.round(sec * 60)); while (n-- > 0) run(1 / 60); } }; MX._live.add(me);
    S.free = () => { if (stop) stop(); MX._live.delete(me); offs.forEach((f) => f()); if (typeof end === 'function') end(); };
    S._step = () => stepFns.forEach((f) => f(mem.step));
    S._step();
  }
  // いまの段階までのクラスを、全部付ける
  function layers(){ S.step = mem.step; steps.forEach((s, i) => S.root.classList.toggle('has-' + s.id, i < mem.step)); S.root.dataset.step = mem.step; }

  /* ---- 段階のボタン（画面を見ている間は、下に付いてくる） ---- */
  const now = h('p', { class:'xs-now' }), bs = steps.map((s, i) => h('button', { type:'button', 'aria-label':`段階${i + 1} ${s.label}`, onclick:() => go(i + 1, true) }, h('b', null, String(i + 1)), h('span', null, s.label)));
  const phone = wide ? h('button', { type:'button', class:'xs-phone', 'aria-pressed':String(mem.phone), onclick:() => { mem.phone = !mem.phone; phone.setAttribute('aria-pressed', String(mem.phone)); build(); view.scrollIntoView({ block:'nearest' }); } }, 'スマホの幅で見る') : null;
  const bar = h('div', { class:'xs-bar' },
    h('div', { class:'xs-steps', role:'group', 'aria-label':'組み立ての段階', style:'--n:' + last }, bs),
    h('div', { class:'xs-say' }, now, h('div', { class:'xs-tools' }, phone,
      h('button', { type:'button', onclick:() => panel.scrollIntoView({ block:'start', behavior:MX.still() ? 'auto' : 'smooth' }) }, '頼み方を見る'),
      h('button', { type:'button', class:'replay', onclick:() => { mem.data = {}; mem.step = last; build(); paint(); } }, 'はじめから'))));

  /* ---- 段階ごとの頼み方・使った項目・試すボタン ---- */
  const panel = h('div', { class:'xs-panel' }), body = h('div', { class:'xs-body' });
  const ask = (label, text) => h('div', { class:'prompt' }, h('div', { class:'prompt-head' }, h('span', null, label), copyBtn(text)), h('p', { text }));
  function paint(){
    const s = steps[mem.step - 1];
    bs.forEach((b, i) => { b.setAttribute('aria-pressed', String(i + 1 === mem.step)); b.classList.toggle('past', i + 1 < mem.step); });
    now.replaceChildren(h('b', null, `${mem.step} ${s.label}`), s.now);
    body.replaceChildren(
      h('h5', null, `段階${mem.step}　${s.label}`),
      h('div', { class:'xs-cols' },
        h('div', null, ask('この段階で、AIに送る文', s.ask),
          s.tries ? h('div', { class:'xs-tries' }, h('span', null, '画面で試す'), s.tries.map(([t, f]) => h('button', { type:'button', onclick:() => { see(S.root); f(S); } }, t))) : null),
        s.uses.length ? h('div', null, h('p', { class:'xs-lbl' }, 'ここで使った、辞典の項目'), h('ul', { class:'xs-uses' }, s.uses.map(split).map((u) => { const d = VD.dictOf(u.file);
          return h('li', null, h('a', { href:`${u.file}?q=${encodeURIComponent(u.name)}#${encodeURIComponent(u.tab)}` }, h('small', null, d ? d.short || d.title : u.file), h('b', null, u.name)), h('span', { html:u.how }),
            u.at ? h('button', { type:'button', 'aria-label':u.name + 'を使った場所を見る', onclick:() => point(u.at, u.name) }, '場所を見る') : null); }))) : null));
  }
  // 画面の中の場所を、わくで示す
  const see = (e) => { const b = e.getBoundingClientRect(); if (b.top < 60 || b.bottom > innerHeight - 110) e.scrollIntoView({ block:b.height > innerHeight * .6 ? 'start' : 'center', behavior:MX.still() ? 'auto' : 'smooth' }); };
  function point(q, name){
    const find = () => S.$$(q).filter((e) => e.getBoundingClientRect().width > 0); let L = find(); clearTimeout(spotT);
    if (!L.length && steps[mem.step - 1].show){ steps[mem.step - 1].show(S); L = find(); }   // まちがいの知らせのように、ふだんは出ていない物 if (spot) spot.remove();
    if (!L.length){ VD.toast('いまの画面には出ていません'); return; }
    const v = view.getBoundingClientRect(), r = L.map((e) => e.getBoundingClientRect()), a = Math.min(...r.map((b) => b.left)), b = Math.min(...r.map((c) => c.top)), c = Math.max(...r.map((d) => d.right)), d = Math.max(...r.map((e) => e.bottom));
    spot = h('div', { class:'xs-spot', 'aria-hidden':'true', style:`left:${Math.max(2, a - v.left - 6)}px;top:${Math.max(2, b - v.top - 6)}px;width:${Math.min(v.width - 4, c - a + 12)}px;height:${d - b + 12}px` }, h('span', null, name));
    view.append(spot); see(spot); spotT = setTimeout(() => { if (spot) spot.remove(); spot = null; }, 4000);
  }
  function go(n, byUser){
    mem.step = n; layers(); if (spot){ spot.remove(); spot = null; }
    paint(); S._step();
    if (byUser){ const s = steps[n - 1]; S.say(`段階${n} ${s.label}。${bare(s.now)}`); if (s.show) s.show(S); }
  }

  panel.append(body, x.fixes ? h('div', { class:'xs-fixes' }, h('h5', null, '思ったようにならない時の、言い直し'),
    h('ul', null, x.fixes.map(([bad, good]) => h('li', null, h('p', null, h('b', null, 'こうなったら'), bad), ask('こう言い直す', good))))) : null,
    h('p', { class:'xs-last' }, '段階に分けず、1回でまとめて頼む時は、この下の「AIへの指示例」を写します。'));
  box.append(bar, panel, say); el.append(box);
  build(); paint();
  return () => { clearTimeout(spotT); if (S) S.free(); };
}
return { item, split, ID };
})();

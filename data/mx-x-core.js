/* 実践例集（showcase.html）で共通に使う型（XS）
   1件＝「完成した画面」＋「組み立ての段階」＋「段階ごとの頼み方」＋「使った辞典の項目」＋「言い直し」。
   XS.item({ … }) に中身だけを書くと、段階のボタン・コピー・リンク・スマホの幅で見るボタンは、ここで付く。

   IT.kasa = XS.item({
     cls:'mx-x-shop-kasa',                     // 画面のいちばん外側に付くクラス。CSS はこの名前で始める
     name, en, tags, desc, recipe, reduce, code,   // ほかの辞典と同じ欄（showcase でも同じ場所に出る）
     head:['傘の修理屋の予約', 'こわれた所を選んで、持っていく日を決める'],   // 画面の上に出す、題と1行の案内（無ければ name を「：」で分けて使う）
     kata:['[[いちばん見せたい物]]を…に見立て、用事は全部その内側に入れる。', '…'],   // この組み方の型（穴うめ）。3〜4行。[[…]] は ［…］ と出て、そのままコピーされる
     prompt:'…',                               // 1回でまとめて頼む文。最後に「どの画面にも付ける文」が自動で付く
     html:'…',                                 // 完成した画面の HTML。段階で書きかえない
     build(S){ … },                            // 動き・計算・状態。段階ごとに呼び直さない（1回だけ）
     steps:[ { id:'frame', label:'骨組み', now:'この段階で変わった所を1文で', ask:'AIへ送る文（250字まで。1文目は「何を、どう見せたいか」、2文目から組み方。細かい値は facts へ）',
               mine:'絵＝いちばん見せたい物／部品＝お客さんが選ぶ物',   // 自分の題材なら、どう読みかえるか。1行。表が題材専用の時は、書きかえの例も1つ
               facts:[['見出し', '中身'], ['見出し', ['行', '行']]],   // 中身の表。文の下に折りたたみで出て、文といっしょにコピーされる。段階1には必ず書く
               uses:[['color-typography/typo', 'ジャンプ率', '画面のどこで、どう使ったか', '.css-selector']],
               at:'.e', show(S){},             // 段階を押した時に動かす物と、動く場所。見える位置まで移ってから動く
               tries:[['もう一度動かす', (S) => {}, '.e']],          // 段階のボタンの下に出る、試すボタン。3つめは見せる場所（無ければ at）
               changes:[['休みの日', '.off', 'しま模様で、押せない']],   // 変わった所の一覧（2〜4個）。押すと、その場所をわくで示す
               open(S){} }, … ],               // ふだん出ていない物（まちがいの知らせ）を出す。「場所を見る」で使う
     fixes:[['こうなったら', 'こう言い直す'], [ … ]],
   });
   TABS.push(XS.tab({ id, label, icon, intro, sections:[{ title, items }] }));   // 2件以上あると、タブの先頭に題だけの一覧が付く

   XS.list(facts) = 中身の表を箇条書きの文にした物。まとめて頼む文（prompt）に、段階の表をそのまま入れる時に使う
   ask・facts・prompt・fixes の中の [[…]] は「自分の題材に替える所」。画面では下線、コピーでは普通の文になる。

   段階の id：frame 骨組み → type 文字 → color 色 → art 絵 → move 動き → done 仕上げ（5〜6段階。題材に合わせて、間の物は替えてよい）
   ある段階を見ている時、画面には、そこまでの段階のクラスが全部付く（色を見ている時は has-frame has-type has-color）。
   だから CSS は「.mx-x-shop-kasa.has-color .fuda{ … }」のように、足した段階の名前で書く。上に積むだけで、前の段階は消さない。

   build(S) で使える物
     S.root 画面の外側 / S.$(q) S.$$(q) 中をさがす / S.w 幅 / S.nar 幅600px未満か / S.still 動きを減らす設定か
     S.has('move') その段階まで来ているか / S.data 選んだ物の置き場所（スマホの幅へ切りかえても残る） / S.onStep(fn) 段階が変わった時
     S.on(要素か名前, 'click', fn) / S.say('…') 読み上げに伝える / S.offs.push(fn) 片づけ
     S.seen(要素, (見えているか) => {…}) 上の帯と段階のボタンにかくれていない所に、その要素があるか。画面の下に付いてくる物は bottom:var(--xs-bar)、上に付いてくる物は top:var(--xs-top)
     S.spring({ x:1, hz:3, z:.2 }, (v) => {…}) ばね。.to(0) で動く。動きの段階より前と、動きを減らす設定では、すぐ終わりの値になる
     S.tween(秒, (k) => {…}, MX.ease.outCubic) 0→1 を1回。同じく、動かさない時はすぐ 1
     S.loop((dt, t) => {…}) 毎フレーム（画面の外と、動きを減らす設定では止まる） */
window.XS = (function(){
const ONAPP = new Set();   // いま画面の右下に見えている見本
const ID = { frame:'骨組み', type:'文字', color:'色', art:'絵', move:'動き', done:'仕上げ' };
let frozen = false; { const f0 = MX._freeze; MX._freeze = (v) => { frozen = v; f0(v); document.documentElement.classList.toggle('xs-frozen', v); }; }   // 点検の道具（sheet.js）が時計を止めた時。段階のボタンも、写真の上に重ならない所へ戻す
const quiet = () => frozen || document.documentElement.classList.contains('xs-frozen');
// どの画面にも付ける文。仕上げの段階の文と、まとめて頼む文の最後に、型が付ける
const COMMON = '幅600px未満のスマホでも横にはみ出さず、920pxまではその組み方を幅480pxで中央に出し、押す所は高さ44px以上にしてください。キーボードだけで最後まで進め、いまいる所に太さ3pxの枠を出します。動きを減らす設定では、動かさずに終わりの形へ替えます。';
// [[…]] = 自分の題材に替える所。plain はコピー用（印を外す）、mark は画面用（下線）
const plain = (s) => String(s || '').replace(/\[\[|\]\]/g, '');
const mark = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\[\[/g, '<u class="own">').replace(/\]\]/g, '</u>');
const factText = (L) => L.map(([k, v]) => '・' + k + '：' + (Array.isArray(v) ? '\n' + v.map((x) => '　- ' + x).join('\n') : v)).join('\n');
const askText = (s) => [plain(s.ask), s.facts ? '【中身】\n' + plain(factText(s.facts)) : '', s.id === 'done' ? COMMON : ''].filter(Boolean).join('\n\n');   // コピーされる文
const blank = (s) => String(s || '').replace(/\[\[/g, '［').replace(/\]\]/g, '］'), kataText = (x) => [].concat(x.kata || []).join('\n');   // 穴うめの型。［ ］ は残す
const bare = (s) => String(s || '').replace(/<[^>]+>/g, '');
const split = (u) => { const [f, tab] = u[0].split('/'); return { file:f + '.html', tab, name:u[1], how:u[2], at:u[3] }; };

function item(x){
  const steps = x.steps.map((s) => ({ label:ID[s.id], uses:[], ...s })), mem = { step:steps.length, data:{}, phone:false, seen:{} };
  const search = [steps.map((s) => [s.label, s.now, askText(s), s.mine, s.uses.map((u) => u[1] + ' ' + u[2]).join(' ')].join(' ')).join(' '), plain((x.fixes || []).flat().join(' ')), blank(kataText(x))].join(' ');
  // コピーするコードの頭に、文字化けと、スマホで縮んで出るのを防ぐ行を付ける
  const code = x.code && (/<!doctype/i.test(x.code) ? x.code : `<!DOCTYPE html>\n<html lang="ja">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n${x.code}`);
  return { wide:true, replay:false, ...x, code, prompt:plain(x.prompt) + '\n・どの画面にも付ける文：' + COMMON, html:undefined, build:undefined, steps:undefined, fixes:undefined, xs:{ ...x, steps, asks:steps.map(askText), kataText:blank(kataText(x)) }, search, init:(el) => mount(el, x, steps, mem) };
}

function mount(el, x, steps, mem){
  const { h, copyBtn } = VD, last = steps.length;
  const view = h('div', { class:'xs-view' }), box = h('div', { class:'xs' }, view), say = h('p', { class:'sr-only', role:'status' });
  let S = null, spot = null, spotT = 0, turn = 0, size3 = '';
  // 中間の幅（スマホより広く、PCの組み方には足りない600〜919px。タブレットなど）：スマホの組み方を、読みやすい幅で中央に出す
  const sizeOf = () => { const w = box.clientWidth || el.clientWidth; return !w && size3 ? size3 : w < 600 ? 'small' : w < 920 ? 'mid' : 'wide'; };

  /* ---- 完成した画面 ---- */
  function build(){
    if (S) S.free();
    const root = h('div', { class:'xs-app ' + x.cls, html:x.html });
    size3 = sizeOf(); view.classList.toggle('mid', size3 === 'mid'); phone.hidden = size3 !== 'wide';
    view.classList.toggle('phone', mem.phone && size3 === 'wide'); view.replaceChildren(root); spot = null;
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
      seen(q, fn){ const io = new IntersectionObserver((L) => fn(L[L.length - 1].isIntersecting), { rootMargin:`-${Math.round(cover())}px 0px 0px 0px`, threshold:.35 }); io.observe(typeof q === 'string' ? root.querySelector(q) : q); offs.push(() => io.disconnect()); },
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

  /* ---- 段階のボタン（見本の上。進むと、上の帯のすぐ下に付いてくる） ---- */
  const btn = (t, f, c) => h('button', { type:'button', class:c || null, onclick:f }, t);
  const now = h('p', { class:'xs-now' }), acts = h('div', { class:'xs-acts' }), bs = steps.map((s, i) => h('button', { type:'button', 'aria-label':`段階${i + 1} ${s.label}`, onclick:() => go(i + 1, true) }, h('b', null, String(i + 1)), h('span', null, s.label)));
  const phone = h('button', { type:'button', class:'xs-phone', 'aria-pressed':String(mem.phone), onclick:() => { mem.phone = !mem.phone; phone.setAttribute('aria-pressed', String(mem.phone)); build(); if (view.getBoundingClientRect().top < cover()) roll(view.getBoundingClientRect().top - cover()); } }, 'スマホの幅で見る');
  const rowS = h('div', { class:'xs-steps', role:'group', 'aria-label':'組み立ての段階', style:'--n:' + last }, bs), rowA = h('div', { class:'xs-say' }, now, acts), bar = h('div', { class:'xs-bar' }, rowS, rowA);
  const tools = h('div', { class:'xs-tools' }, phone,
    btn('頼み方を見る', () => toPanel()),
    btn('はじめから', () => { mem.data = {}; mem.step = last; paint(); build(); }, 'replay'));
  /* cover() ＝ 付いてくる物（検索・タブ・段階のボタン）が、窓の上をふさぐ高さ。説明と試すボタンは、広い窓ではボタンと同じ帯、せまい窓では画面のすぐ下 */
  const mq = matchMedia('(max-width:700px)'), cover = () => head() + bar.offsetHeight;
  const place = () => { if (mq.matches) view.after(rowA); else bar.append(rowA); size(); };
  const fit = () => { if (S && sizeOf() !== size3) build(); }, eye = new ResizeObserver(fit);   // かくれている間（幅0）は作り直さず、見えた時に合わせる
  const size = () => { box.style.setProperty('--xs-head', head() - 1 + 'px'); box.style.setProperty('--xs-top', cover() + 'px'); };
  const toPanel = () => roll(panel.getBoundingClientRect().top - cover());
  const [t1, t2] = (x.head || bare(x.name).split('：')), intro = h('p', { class:'xs-head' }, h('b', null, t1), t2 ? h('span', null, t2) : null, h('small', null, `1〜${last}を押すと、骨組みからできるまでを見られます`));

  /* ---- 画面を送る：上の帯（検索・タブ・段階のボタン）に、かくれない所まで ---- */
  // 付いてきている時の、上の帯の下の端。広い窓では目次が左の列に入るので、検索の帯だけを数える
  const head = () => { const t = document.querySelector('.tabs'), b = document.querySelector('.topbar'); return !t ? 0 : t.offsetWidth < innerWidth / 2 && b ? b.offsetHeight : (parseFloat(getComputedStyle(t).top) || 0) + t.offsetHeight; };
  const roll = (d) => window.scrollBy({ top:d, behavior:MX.still() ? 'auto' : 'smooth' });
  const area = (L) => { const r = L.map((e) => e.getBoundingClientRect()); return { left:Math.min(...r.map((b) => b.left)), top:Math.min(...r.map((b) => b.top)), right:Math.max(...r.map((b) => b.right)), bottom:Math.max(...r.map((b) => b.bottom)) }; };
  const see = (L) => { const b = area(L), H = b.bottom - b.top, t = cover() + 30, u = innerHeight - 14; if (b.top >= t && b.bottom <= u) return false; roll(H > u - t ? b.top - t : (b.top + b.bottom) / 2 - (t + u) / 2); return true; };
  // L（要素の並び）が見える所まで送り、止まってから fn。first の時は、先にわくで「ここが動きます」と示す
  function bring(L, fn, first){
    const my = ++turn; if (quiet() || !L.length) return fn();
    if (!L[0].getBoundingClientRect().width){ fn(); see(L); return; }   // 押してから出てくる物は、出してから送る
    const go2 = () => { if (my !== turn) return; if (first) { ring(L, 'ここが動きます', 2200); setTimeout(() => { if (my === turn) fn(); }, 450); } else fn(); };
    if (!see(L) || MX.still()) return go2();
    let y = scrollY, n = 0, t0 = performance.now(); requestAnimationFrame(function f(t){ n = scrollY === y && t - t0 > 80 ? n + 1 : 0; y = scrollY; if (n > 3 || t - t0 > 1000) go2(); else requestAnimationFrame(f); });
  }

  /* ---- 段階ごとの頼み方・使った項目 ---- */
  const panel = h('div', { class:'xs-panel' }), body = h('div', { class:'xs-body' });
  const facts = (L) => h('details', { class:'xs-facts' }, h('summary', null, '中身の表（文といっしょにコピーされます）'), h('dl', null, L.map(([k, v]) => [h('dt', { html:mark(k) }), Array.isArray(v) ? h('dd', null, h('ul', null, v.map((x) => h('li', { html:mark(x) })))) : h('dd', { html:mark(v) })])));
  const ask = (label, s) => h('div', { class:'prompt' }, h('div', { class:'prompt-head' }, h('span', null, label), copyBtn(askText(s))), h('p', { html:mark(s.ask) }), s.facts ? facts(s.facts) : null, s.id === 'done' ? h('p', { class:'xs-common' }, h('b', null, 'どの画面にも付ける文'), COMMON) : null);
  const mine = (s) => s.mine ? h('p', { class:'xs-mine' }, h('b', null, '自分の題材なら'), s.mine) : null;
  function paint(){
    const s = steps[mem.step - 1];
    bs.forEach((b, i) => { b.setAttribute('aria-pressed', String(i + 1 === mem.step)); b.classList.toggle('past', i + 1 < mem.step); });
    now.replaceChildren(h('b', null, `${mem.step} ${s.label}`), s.now);
    acts.replaceChildren(...[s.changes ? h('span', null, '変わった所') : null, ...(s.changes || []).map(([t, q, how, f]) => btn(t, () => { if (f) f(S); point(q, how || t); }, 'chg')),
      ...(s.tries || []).map(([t, f, q]) => btn(t, () => { clear(); bring(q || s.at ? S.$$(q || s.at) : [], () => f(S)); }, 'do'))].filter(Boolean));
    box.classList.toggle('acting', !!acts.children.length); size();
    body.replaceChildren(
      h('h5', null, `段階${mem.step}　${s.label}`), h('p', { class:'xs-own' }, h('u', { class:'own' }, '下線の所'), 'を、自分の題材に替えて使います。'),
      h('div', { class:'xs-cols' },
        h('div', null, ask('この段階で、AIへ送る文', s), mine(s)),
        s.uses.length ? h('div', null, h('p', { class:'xs-lbl' }, 'ここで使った、辞典の項目'), h('ul', { class:'xs-uses' }, s.uses.map(split).map((u) => { const d = VD.dictOf(u.file);
          return h('li', null, h('a', { href:`${u.file}?q=${encodeURIComponent(u.name)}#${encodeURIComponent(u.tab)}` }, h('small', null, d ? d.short || d.title : u.file), h('b', null, u.name)), h('span', { html:u.how }),
            u.at ? h('button', { type:'button', 'aria-label':u.name + 'を使った場所を見る', onclick:() => point(u.at, u.name) }, '場所を見る') : null); }))) : null));
  }
  // 画面の中の場所を、わくで示す
  const clear = () => { clearTimeout(spotT); if (spot) spot.remove(); spot = null; };
  function ring(L, name, ms){
    clear();
    const v = view.getBoundingClientRect(), { left:a, top:b, right:c, bottom:d } = area(L);
    spot = h('div', { class:'xs-spot' + (b - v.top < 34 ? ' in' : '') + ((a + c) / 2 > (v.left + v.right) / 2 ? ' r' : ''), 'aria-hidden':'true', style:`left:${Math.max(2, a - v.left - 6)}px;top:${Math.max(2, b - v.top - 6)}px;width:${Math.min(v.width - 4, c - a + 12)}px;height:${d - b + 12}px` }, h('span', null, name));
    view.append(spot); spotT = setTimeout(clear, ms);
  }
  function point(q, name){
    const s = steps[mem.step - 1], find = () => S.$$(q).filter((e) => e.getBoundingClientRect().width > 0); let L = find(); turn++;
    if (!L.length && s.open){ s.open(S); L = find(); }   // まちがいの知らせのように、ふだんは出ていない物
    if (!L.length){ clear(); VD.toast('いまの画面には出ていません'); return; }
    ring(L, name, 4500); see([spot]); S.say(name);
  }
  function go(n, byUser){
    mem.step = n; layers(); clear(); turn++; paint(); S._step();
    if (!byUser) return;
    const s = steps[n - 1]; S.say(`段階${n} ${s.label}。${bare(s.now)}`);
    if (!quiet() && view.getBoundingClientRect().bottom < cover() + 60){ if (s.show) s.show(S); toPanel(); return; }   // 頼み方を読んでいる時は、画面へ戻さず、その段階の文を見せる
    if (s.show || s.at){ const first = !mem.seen[n]; mem.seen[n] = true; bring(s.at ? S.$$(s.at) : [], () => { if (s.show) s.show(S); }, first && !!s.at); }
  }

  panel.append(body, x.fixes ? h('details', { class:'xs-fixes' }, h('summary', null, `思ったようにならない時の、言い直し（${x.fixes.length}つ）`),
    h('ul', null, x.fixes.map(([bad, good]) => h('li', null, h('p', null, h('b', null, 'こうなったら'), bad), ask('こう言い直す', { ask:good }))))) : null,
    h('p', { class:'xs-last' }, '段階に分けず、1回でまとめて頼む時は、この下の「AIへの指示例」を写します。'));
  // 下の「AIへの指示例」にも、同じ下線を付け、【中身】から後の長い表は折りたたむ（コピーされる文は変えない）
  { const art = el.closest('.item'), p = art && [...art.querySelectorAll('.prompt > p')].filter((q) => !el.contains(q)); if (p && p.length === 1){ const all = x.prompt + '\n・どの画面にも付ける文：' + COMMON, k = all.indexOf('\n【'); p[0].innerHTML = mark(k < 0 ? all : all.slice(0, k)); if (k >= 0) p[0].after(h('details', { class:'xs-more' }, h('summary', null, '続き：中身・文字・色などの表（全部いっしょにコピーされます）'), h('p', { html:mark(all.slice(k + 1)) }))); } }
  const kata = x.kata ? h('div', { class:'prompt xs-kata' }, h('div', { class:'prompt-head' }, h('span', null, 'この組み方の型（［ ］を、自分の題材でうめる）'), copyBtn(blank(kataText(x)))), h('ul', null, [].concat(x.kata).map((t) => h('li', { html:mark(t).replace(/<u class="own">/g, '<u class="own">［').replace(/<\/u>/g, '］</u>') })))) : null;
  box.prepend(intro, bar); box.append(...[tools, kata, panel, say].filter(Boolean)); el.append(box);
  place(); mq.addEventListener('change', place); addEventListener('resize', size);
  const barSize = new ResizeObserver(size); barSize.observe(bar);   // 段階のボタンの帯が後から2段に折り返した時も、かくれる高さを計り直す（もどる時に、焦点が帯の下へ入らないように）
  // 見本が画面の右下に来ている間は、ページの「↑」をかくす（見本の数字やボタンに重なるため）
  const corner = new IntersectionObserver((L) => { ONAPP[L[L.length - 1].isIntersecting ? 'add' : 'delete'](box); document.body.classList.toggle('xs-onapp', ONAPP.size > 0); }, { rootMargin:'-88% 0px 0px 0px' }); corner.observe(view);
  paint(); build(); eye.observe(box);   // 先に説明と試すボタンを入れて、帯の高さを決める（S.seen が使う）
  return () => { turn++; corner.disconnect(); eye.disconnect(); barSize.disconnect(); ONAPP.delete(box); document.body.classList.toggle('xs-onapp', ONAPP.size > 0); mq.removeEventListener('change', place); removeEventListener('resize', size); clearTimeout(spotT); if (S) S.free(); };
}
// タブ1つ。2件以上ある時は、先頭に題だけの一覧を付ける（押すと、その件へ移る。1件ずつ開く形にはしない）
function tab(t){
  const secs = t.sections.filter((s) => s.items.length).map((s) => ({ layout:'cards lg', ...s })), all = secs.flatMap((s) => s.items);
  if (all.length < 2) return { ...t, sections:secs };
  const list = (el) => { const { h } = VD; el.append(h('div', { class:'xs-index', role:'group', 'aria-label':'この中の実践例' }, all.map((it) => h('button', { type:'button', onclick:() => {
    const a = [...el.closest('.panel').querySelectorAll('.item')].find((x) => x.querySelector('h4').textContent.includes(bare(it.name))); if (a) a.scrollIntoView({ block:'start', behavior:MX.still() ? 'auto' : 'smooth' }); } }, bare(it.name).split('：')[0])))); };
  return { ...t, sections:[{ custom:list }, ...secs] };
}
return { item, tab, split, ID, COMMON, plain, askText, list:factText };
})();

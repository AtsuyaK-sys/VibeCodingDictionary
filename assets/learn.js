/* =========================================================
   Vibe Coding 辞典 — 学習コース（共通のしくみ）
   使い方: dict.js の後、VD.render の前に、このファイルと data/learn/<辞典名>.js を読み込む。
     LEARN.course({ id, title, intro, stages:[ ... ], finish })
   段階（stage）の形:
     { title, learn, read:[[文字, タブのid], ...], task:{...}, fx:['eyebrow', ...], change, issues:['A-01'] }
   課題（task）の種類:
     choice … { type:'choice', q, options:[...], answer:番号, explain }
     multi  … { type:'multi', q, options:[...], answer:[番号...], explain }
     order  … { type:'order', q, items:[正しい順], explain }
     text   … { type:'text', q, placeholder, check:(文字)=> true か ヒントの文字, example:正解の例, explain }
   見た目は html の属性で切り替える（CSS は assets/learn.css と data/learn/<辞典名>.css）:
     data-learn-stage="2"      今見ている段階（0＝直す前 … N＝完成）
     data-learn-upto="1 2"     その段階までの番号（[data-learn-upto~="2"] で「段階2以上」）
     data-learn-fx="eyebrow …" その段階までに入った改善の名前（共通の改善は learn.css）
   記録はこのブラウザの中だけ：localStorage（vd-learn-v1）と、http(s) のときはクッキー（vd_learn）にも控え。
   ========================================================= */
(function(){
'use strict';
const KEY = 'vd-learn-v1', CK = 'vd_learn';
const root = document.documentElement;
const isHttp = /^https?:$/.test(location.protocol);
const nowISO = () => new Date().toISOString();
const day0 = Date.UTC(2026, 0, 1);
// 「#learn」で開かれたときは、コースを開いた状態にする（タブの切り替えが URL の # を書きかえる前に覚えておく）
const START_HASH = location.hash;

/* ---------- 記録の読み書き ---------- */
// opt.grow … 学習の進み具合に合わせて見た目を育てるか（はじめは false＝いつも今のデザイン）。opt.full は、前の版で書き出した記録の印を確かめるためだけに残す
function blank(){ return { v:1, opt:{ full:false, grow:false }, c:{} }; }
function readLS(){ try{ const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 1 && s.c) return s; }catch(e){} return null; }
function readCookie(){
  if (!isHttp) return null;
  const m = document.cookie.split('; ').find(x => x.startsWith(CK + '='));
  if (!m) return null;
  try{ return JSON.parse(decodeURIComponent(m.slice(CK.length + 1))); }catch(e){ return null; }
}
// クッキーは小さく：{ 辞典id:[終えた段階の数, 最後の日（2026-01-01 からの日数）], _g:見た目を育てるか }
function writeCookie(st){
  if (!isHttp) return;
  const o = {};
  Object.keys(st.c).forEach(id => { const n = doneCount(st, id); if (n) o[id] = [n, Math.round((Date.parse(st.c[id].last || nowISO()) - day0) / 864e5)]; });
  if (st.opt.grow) o._g = 1;
  const v = encodeURIComponent(JSON.stringify(o));
  if (v.length > 3800) return;   // クッキーの大きさの上限を超えないように
  document.cookie = CK + '=' + v + '; path=/; max-age=31536000; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
}
function load(){
  const ls = readLS(), st = ls || blank();
  const ck = readCookie();
  let restored = false;
  // どちらかに残っていれば復元する（多く進んでいる方を使う）
  if (ck) Object.keys(ck).forEach(id => {
    if (id[0] === '_'){ if (id === '_g') st.opt.grow = st.opt.grow || !!ck._g; return; }
    const [n, d] = ck[id] || [];
    const c = st.c[id] || (st.c[id] = { done:{} });
    const when = new Date(day0 + (d || 0) * 864e5).toISOString();
    for (let i = 1; i <= n; i++) if (!c.done[i]){ c.done[i] = when; restored = true; }
    if (!c.last) c.last = when;
  });
  // クッキーから戻した分は、localStorage にも書き戻す
  if (restored){ try{ localStorage.setItem(KEY, JSON.stringify(st)); }catch(e){} }
  return st;
}
function save(st){
  try{ localStorage.setItem(KEY, JSON.stringify(st)); }catch(e){}
  writeCookie(st);
}
function doneCount(st, id){ const c = st.c[id]; if (!c) return 0; let n = 0; while (c.done[n + 1]) n++; return n; }

let ST = load();
const COURSES = {};

/* ---------- 段階で重なる「大きな変化」（全辞典に共通） ----------
   コースの段階 k を終えると、各コースの小さな変化（fx）に加えて、LAYERS の k 番目が加わる。
   見た目は assets/learn.css の「3. 段階で重なる大きな変化」。 */
const LAYERS = [
  { fx:'paper',    name:'紙面',       change:'背景が青みのある紙の白になり、題名まわりに方眼が入り、上の帯が無地になる。' },
  { fx:'masthead', name:'扉',         change:'題名が大きく組み直され、辞典を表す大きな1文字（章の印）が右に入り、使い方が手順の列になる。' },
  { fx:'toc',      name:'目次',       change:'広い画面では、タブが左の縦の目次になり、右の端に色の「つめ見出し」が付く。' },
  { fx:'entries',  name:'項目の組版', change:'箱の羅列をやめ、辞書の項目のように組まれる（見出し語・読み・語釈・用例。節は線で区切る）。' },
  { fx:'cover',    name:'仕上げ',     change:'この辞典の表紙の色と絵が入り、書体・余白・見本の並べ方まで、今の公開版のデザインになる。' },
];
// 段階 k（1〜N）に重なる大きな変化。段階の数が5でなくても、最後の段階で「表紙の色」になるように割り当てる
const layerOf = (k, N) => LAYERS[Math.min(LAYERS.length, Math.max(1, Math.round(k * LAYERS.length / N))) - 1];
const layersUpTo = (L, N) => { const s = new Set(); for (let k = 1; k <= L; k++){ const l = layerOf(k, N); if (l) s.add(l.fx); } return s; };
// 章の印：辞典を表す1文字
const MARKS = { 'html-css':'組', 'mobile-ui':'掌', 'web-design':'意', 'motion':'動', 'ui-components':'部', 'color-typography':'色', 'ux-writing':'言', 'motion-math':'式', 'dataviz':'図',
  'video':'映', 'sound':'音', 'game-dev':'遊', 'image-prompts':'絵', '3d':'立', 'web-basics':'網', 'spreadsheet':'表', 'data-analysis':'数', 'free-api':'繋', 'tech-stack':'技', 'ai-tools':'具',
  'security':'守', 'database':'蔵', 'git-terminal':'歴', 'start':'始', 'ai-basics':'知', 'ai-daily':'使', 'ai-workflow':'進', 'teamwork':'協', 'automation':'自', 'payments':'金',
  'ai-integration':'込', 'prompts':'頼', 'code-reading':'読', 'errors':'誤', 'glossary':'語', 'deploy':'公', 'release':'検', 'accessibility':'誰', 'licenses':'権', 'testing':'試',
  'app-distribution':'配', 'resources':'素',
  'motion-machines':'機', 'motion-creatures':'生', 'motion-signals':'波', 'motion-3d':'塊', 'motion-design':'演', 'showcase':'例' };
// 段階の「変わる所」：コースの小さな変化 ＋ 大きな変化
function changeText(k){ const s = cur.stages[k - 1], l = layerOf(k, cur.stages.length); return (s.change || '') + (l ? ' あわせて、' + l.name + '：' + l.change : ''); }
let cur = null;         // この画面のコース
let preview = null;     // 段階を見比べているとき、その段階（null なら自分の段階）

/* ---------- 見た目の段階を html に付ける ---------- */
function level(){ if (!cur) return 0; const N = cur.stages.length; if (preview != null) return preview; return ST.opt.grow ? Math.min(N, doneCount(ST, cur.id)) : N; }
function applyStage(anim){
  if (!cur) return;
  const N = cur.stages.length, L = level(), before = L < N, fx = before ? layersUpTo(L, N) : new Set();
  if (before) cur.stages.slice(0, L).forEach(s => (s.fx || []).forEach(x => fx.add(x)));
  if (anim && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    root.classList.add('learn-anim'); clearTimeout(applyStage.t); applyStage.t = setTimeout(() => root.classList.remove('learn-anim'), 900);
  }
  root.setAttribute('data-learn', cur.id);
  root.setAttribute('data-learn-stage', String(L));
  root.setAttribute('data-learn-upto', before ? Array.from({ length:L }, (_, i) => i + 1).join(' ') : '');
  root.setAttribute('data-learn-fx', [...fx].join(' '));
  look(before);
  if (cur.onStage){ try{ cur.onStage(L); }catch(e){ console.error(e); } }
  document.dispatchEvent(new CustomEvent('vd-learn-stage', { detail:{ level:L } }));
  if (ui) ui.refresh();
}

// 「直す前〜完成の1つ前」は、前の共通CSS（before.css）に学習の段階を重ねて見せる。完成は、今のデザイン（dict.css）そのもの
function look(before){
  root.dataset.look = before ? 'before' : 'now';
  const now = document.querySelector('link[href$="assets/dict.css"]'); let old = document.getElementById('vd-before');
  if (now && before && !old){
    old = document.createElement('link'); old.id = 'vd-before'; old.rel = 'stylesheet'; old.href = 'assets/before.css';
    old.onload = () => { now.disabled = root.dataset.look === 'before'; };
    now.after(old);
  } else if (now && old){ old.disabled = !before; now.disabled = before && !!old.sheet; }
  if (window.VD && window.VD.paint) window.VD.paint();
}

/* ---------- コースの登録 ---------- */
function course(def){
  COURSES[def.id] = def;
  const here = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '');
  if (def.id === here){ cur = def; applyStage(false); }
}

/* ---------- 課題 ---------- */
const H = (tag, attrs, ...kids) => window.VD.h(tag, attrs, ...kids);
function shuffled(n, seed){ const a = Array.from({ length:n }, (_, i) => i); let s = seed; for (let i = n - 1; i > 0; i--){ s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } if (a.every((v, i) => v === i) && n > 1) a.reverse(); return a; }
// 答えを判定する（node でも試せるように、画面と切り離した関数にしておく）
function judge(task, value){
  if (task.type === 'choice') return value === task.answer;
  if (task.type === 'multi'){ const a = [...task.answer].sort().join(), b = [...(value || [])].sort().join(); return a === b; }
  if (task.type === 'order') return Array.isArray(value) && value.length === task.items.length && value.every((v, i) => v === i);
  if (task.type === 'text'){ const r = task.check(String(value || '').trim()); return r === true ? true : (r || false); }
  return false;
}
function taskUI(stage, idx, onPass){
  const t = stage.task, box = H('div', { class:'lt-task' });
  const fb = H('p', { class:'lt-fb', role:'status', 'aria-live':'polite' });
  const name = 'lt-' + cur.id + '-' + idx;
  box.append(H('p', { class:'lt-q', html:t.q }));
  let get = () => null;
  if (t.type === 'choice' || t.type === 'multi'){
    const list = H('div', { class:'lt-opts', role: t.type === 'choice' ? 'radiogroup' : 'group', 'aria-label':'答えを選ぶ' });
    t.options.forEach((o, i) => list.append(H('label', { class:'lt-opt' }, H('input', { type: t.type === 'choice' ? 'radio' : 'checkbox', name, value:String(i) }), H('span', { html:o }))));
    box.append(list);
    get = () => { const v = [...list.querySelectorAll('input:checked')].map(x => +x.value); return t.type === 'choice' ? (v.length ? v[0] : -1) : v; };
  } else if (t.type === 'order'){
    let ord = shuffled(t.items.length, idx + 7);
    const list = H('ol', { class:'lt-order' });
    const draw = (focusPos, dir) => {
      list.textContent = '';
      ord.forEach((k, pos) => list.append(H('li', null, H('span', { html:t.items[k] }),
        H('span', { class:'lt-mv' },
          H('button', { type:'button', 'aria-label':'上へ', disabled: pos === 0, onclick:() => { [ord[pos - 1], ord[pos]] = [ord[pos], ord[pos - 1]]; draw(pos - 1, 'up'); } }, '↑'),
          H('button', { type:'button', 'aria-label':'下へ', disabled: pos === ord.length - 1, onclick:() => { [ord[pos + 1], ord[pos]] = [ord[pos], ord[pos + 1]]; draw(pos + 1, 'down'); } }, '↓')))));
      if (focusPos != null){ const b = list.children[focusPos].querySelectorAll('button')[dir === 'up' ? 0 : 1]; (b && !b.disabled ? b : list.children[focusPos].querySelector('button:not([disabled])')).focus(); }
    };
    draw();
    box.append(list);
    get = () => ord.slice();
  } else if (t.type === 'text'){
    const inp = H(t.multiline ? 'textarea' : 'input', { class:'lt-in', type:'text', placeholder:t.placeholder || '', 'aria-label':'答えを入力', rows: t.multiline ? 3 : null });
    if (t.start) inp.value = t.start;
    box.append(inp);
    get = () => inp.value;
  }
  const btn = H('button', { type:'button', class:'lt-check', onclick:() => {
    const r = judge(t, get());
    if (r === true){
      fb.className = 'lt-fb ok'; fb.innerHTML = '<b>正解です。</b>' + (t.explain || '');
      onPass();
    } else {
      fb.className = 'lt-fb ng'; fb.innerHTML = '<b>もう一度。</b>' + (typeof r === 'string' ? r : (t.hint || '読む所をもう一度見てから、選び直してみてください。'));
    }
  } }, '答え合わせ');
  box.append(H('div', { class:'lt-row' }, btn), fb);
  return box;
}

/* ---------- 画面（辞典ページの題名の下） ---------- */
let ui = null;
function fmt(iso){ try{ const d = new Date(iso); return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; }catch(e){ return ''; } }
function stageName(i){ const N = cur.stages.length; return i === 0 ? '直す前' : i === N ? '完成' : '段階' + i; }
function mount(ctx){
  if (!cur || !ctx || !ctx.hero) return;
  const N = cur.stages.length;
  const bar = H('section', { class:'learn', id:'learn', 'aria-labelledby':'learn-h' });
  const head = H('div', { class:'learn-head' });
  const prog = H('span', { class:'learn-prog' });
  const dots = H('span', { class:'learn-dots', 'aria-hidden':'true' });
  const openBtn = H('button', { type:'button', class:'learn-open', 'aria-expanded':'false', 'aria-controls':'learn-body' });
  const vmini = H('button', { type:'button', class:'learn-vmini', onclick:() => { bar.classList.toggle('vopen'); refresh(); } });
  head.append(H('h2', { id:'learn-h' }, '学習コース'), prog, dots, vmini, openBtn);
  const view = H('div', { class:'learn-view' });
  const seg = H('div', { class:'learn-seg', role:'group', 'aria-label':'見た目の段階を選んで見比べる' });
  for (let i = 0; i <= N; i++) seg.append(H('button', { type:'button', 'data-i':String(i), onclick:() => { preview = i === base() ? null : i; applyStage(true); } }, stageName(i)));
  const back = H('button', { type:'button', class:'learn-back', onclick:() => { preview = null; applyStage(true); } }, '見比べるのをやめる');
  const base = () => ST.opt.grow ? mine() : N;
  const grow = H('input', { type:'checkbox', onchange:() => { ST.opt.grow = grow.checked; preview = null; save(ST); applyStage(true); } });
  const info = H('p', { class:'learn-info', 'aria-live':'polite' });
  view.append(H('div', { class:'learn-row' }, H('span', { class:'learn-lbl' }, '見た目を見比べる'), seg, back),
    info, H('label', { class:'learn-full' }, grow, '学習に合わせて見た目を育てる（「直す前」の見た目から始めて、段階を終えるたびに1つずつ良くなります）'));
  const body = H('div', { class:'learn-body', id:'learn-body', hidden:true });
  bar.append(head, view, body);
  // 題名の面の下（使い方の次）に置く
  const hw = ctx.hero.querySelector('.wrap') || ctx.hero, gw = ctx.guide && ctx.guide.querySelector('.wrap');
  (gw || hw).append(bar);
  // 章の印（段階2「扉」から見える。読み上げには出さない）
  if (MARKS[cur.id]) hw.prepend(H('span', { class:'hero-mark', 'aria-hidden':'true' }, MARKS[cur.id]));
  openBtn.addEventListener('click', () => toggle(body.hidden));
  function toggle(on){ body.hidden = !on; bar.classList.toggle('open', on); openBtn.setAttribute('aria-expanded', String(on)); refresh(); if (on) drawBody(); }
  const mine = () => Math.min(N, doneCount(ST, cur.id));

  function drawBody(){
    body.textContent = '';
    if (cur.intro) body.append(H('p', { class:'learn-intro', html:cur.intro }), ST.opt.grow ? '' : H('p', { class:'learn-intro learn-now' }, '今は、完成した見た目で表示しています。段階ごとの変わり方は、上の「見た目を見比べる」で見られます。'));
    const ol = H('ol', { class:'learn-steps' });
    const n = mine();
    cur.stages.forEach((s, i) => {
      const k = i + 1, done = ST.c[cur.id] && ST.c[cur.id].done[k], next = k === n + 1;
      const li = H('li', { class:'learn-step' + (done ? ' done' : '') + (next ? ' next' : ''), id:'learn-s' + k });
      li.append(H('h3', null, H('span', { class:'no' }, '段階' + k), s.title, done ? H('span', { class:'when' }, '終えた日：' + fmt(done)) : null));
      if (s.learn) li.append(H('p', { class:'learn-learn', html:s.learn }));
      if (s.read && s.read.length) li.append(H('p', { class:'learn-read' }, H('b', null, '読む所：'), s.read.map(r => H('a', { href:'#' + r[1], onclick:(e) => { e.preventDefault(); goRead(r[1]); } }, r[0]))));
      li.append(H('p', { class:'learn-change' }, H('b', null, done ? '変わった所：' : '終えると変わる所：'), changeText(k)));
      if (done){
        li.append(H('p', { class:'learn-done' }, 'この段階は終えています。'));
      } else if (next){
        li.append(taskUI(s, k, () => pass(k)));
      } else {
        li.append(H('p', { class:'learn-lock' }, '前の段階を終えると、課題に答えられます（読むのはいつでもできます）。'));
      }
      ol.append(li);
    });
    body.append(ol);
    if (n >= N) body.append(finishBox());
    body.append(H('p', { class:'learn-note' }, '記録はこのブラウザの中だけに保存します（外には送りません）。', H('a', { href:'progress.html' }, '学習の記録を見る・書き出す・消す')));
  }
  function goRead(tabId){
    if (location.hash !== '#' + tabId) location.hash = tabId;
    const p = document.getElementById('panel-' + tabId);
    if (p) setTimeout(() => { p.scrollIntoView({ block:'start' }); p.focus({ preventScroll:true }); }, 60);
  }
  function finishBox(){
    const here = window.VD.dictOf(location.pathname.split('/').pop());
    const nx = nextBooks(here);
    return H('div', { class:'learn-finish' }, H('h3', null, 'コースを終えました'), H('p', { html:cur.finish || 'この辞典の見た目は完成の段階になりました。「直す前」を押すと、最初の見た目と見比べられます。' }),
      nx.length ? H('p', null, H('b', null, '次の1冊：'), nx.map(d => H('a', { href:d.file + '#learn' }, d.short + (COURSES[d.file.replace('.html', '')] || d.learn ? '（コースあり）' : '')))) : null);
  }
  function pass(k){
    const c = ST.c[cur.id] || (ST.c[cur.id] = { done:{} });
    if (!c.done[k]){ c.done[k] = nowISO(); c.last = c.done[k]; save(ST); }
    preview = null;
    applyStage(true);
    const s = cur.stages[k - 1];
    window.VD.toast(stageName(k) + 'になりました：' + (s.short || s.title));
    setTimeout(() => { drawBody(); const nx = document.getElementById('learn-s' + (k + 1)) || body.querySelector('.learn-finish'); if (nx) nx.scrollIntoView({ block:'nearest' }); }, 400);
  }
  function refresh(){
    const n = mine(), L = level();
    prog.textContent = `${n} / ${N} 段階`;
    dots.textContent = ''; for (let i = 1; i <= N; i++) dots.append(H('i', { class: i <= n ? 'on' : '' }));
    openBtn.textContent = body.hidden ? (n === 0 ? 'はじめる' : n >= N ? '見直す' : '続きから') : '閉じる';
    [...seg.children].forEach((b, i) => { b.setAttribute('aria-pressed', String(i === L)); b.classList.toggle('mine', i === n); });
    back.hidden = preview == null;
    vmini.textContent = '見た目：' + stageName(L) + (bar.classList.contains('vopen') ? ' ▴' : ' ▾');
    vmini.setAttribute('aria-expanded', String(bar.classList.contains('vopen')));
    grow.checked = !!ST.opt.grow;
    const s = L > 0 ? cur.stages[L - 1] : null, nx = cur.stages[L];
    info.textContent = '';
    info.append(H('b', null, '今：' + stageName(L) + (s ? '「' + (s.short || s.title) + '」' : '')),
      s ? H('span', null, '変わった所：' + changeText(L)) : H('span', null, '学習で直していく前の見た目です。どこが読みにくいか、探してみてください。'),
      nx ? H('span', null, '次で変わる所：' + changeText(L + 1)) : H('span', null, 'これが完成の見た目です。'));
  }
  ui = { refresh };
  refresh();
  if (START_HASH === '#learn'){ toggle(true); setTimeout(() => bar.scrollIntoView({ block:'start' }), 50); }
}

/* ---------- 次の1冊（同じ区分の中で、DICTS の順に次の辞典） ---------- */
function nextBooks(d){
  const VD = window.VD; if (!d) return [];
  const p = VD.partOf(d), list = VD.DICTS.filter(x => VD.partOf(x) === p), i = list.indexOf(d);
  const out = [];
  if (i >= 0 && list[i + 1]) out.push(list[i + 1]);
  if (p && p.id === 'main' && i === list.length - 1) out.push(VD.DICTS.find(x => VD.partOf(x) && VD.partOf(x).id === 'base'));
  return out.filter(Boolean);
}

/* ---------- 記録の書き出し・読み込み・削除（学習の記録の画面で使う） ---------- */
// 書き出したファイルを手で書きかえていないかを確かめる印（チェックサム）。
// 記録はこのブラウザの中だけのもので、だれかと比べたり送ったりはしないので、暗号化ではなく「書きかえたら読み込めない」ことを目的にしている。
const SIG_SALT = 'vd-learn-sig-1', SIG_SINCE = Date.parse('2026-12-14T00:00:00+09:00');
function canon(st){
  const c = {}; Object.keys(st.c || {}).sort().forEach(id => { const d = (st.c[id] && st.c[id].done) || {}, o = {}; Object.keys(d).sort((x, y) => x - y).forEach(k => { o[k] = new Date(d[k]).toISOString(); }); if (Object.keys(o).length) c[id] = o; });
  return JSON.stringify({ v:1, full:!!(st.opt && st.opt.full), c });
}
function hash(s){ let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++){ const ch = s.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0'); }
const sign = (st) => hash(SIG_SALT + canon(st));
function exportJSON(){ return JSON.stringify(Object.assign({ app:'vibe-coding-dictionary', exported:nowISO() }, ST, { sig:sign(ST) }), null, 2); }
function importJSON(text){
  const o = JSON.parse(text);
  if (!o || o.v !== 1 || typeof o.c !== 'object') throw new Error('この辞典の学習の記録ではありません');
  const st = blank(); st.opt.full = !!(o.opt && o.opt.full);
  Object.keys(o.c).forEach(id => {
    if (!/^[a-z0-9-]{1,40}$/.test(id)) return;
    const d = o.c[id] && o.c[id].done || {}, c = st.c[id] = { done:{} };
    Object.keys(d).forEach(k => { if (/^\d{1,2}$/.test(k) && !isNaN(Date.parse(d[k]))) c.done[k] = new Date(d[k]).toISOString(); });
    c.last = Object.values(c.done).sort().pop() || null;
  });
  if (o.sig){ if (o.sig !== sign(st)) throw new Error('ファイルの中身が書きかえられているため、読み込めません。書き出したままのファイルを選んでください'); }
  // 確かめる印を付ける前（2026年12月14日より前）に書き出したファイルだけは、印がなくても読み込む
  else if (!(Date.parse(o.exported) < SIG_SINCE)) throw new Error('書きかえを確かめる印がありません。この辞典で書き出したままのファイルを選んでください');
  ST = st; save(ST); return ST;
}
function clearAll(){ ST = blank(); try{ localStorage.removeItem(KEY); }catch(e){} if (isHttp) document.cookie = CK + '=; path=/; max-age=0; SameSite=Lax'; }

window.LEARN = { course, mount, judge, doneCount:(id) => doneCount(ST, id), state:() => ST, COURSES, exportJSON, importJSON, clearAll, nextBooks, reload:() => { ST = load(); applyStage(false); } };
})();

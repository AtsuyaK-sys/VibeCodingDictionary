import re,io
def load(p): return open(p,encoding='utf-8').read()
def save(p,s): open(p,'w',encoding='utf-8',newline='\n').write(s)
def rep(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:90]); return s.replace(a,b)
p='assets/dict.js'; s=load(p)
s=rep(s,"const BG_LIGHT = ['#ffffff', '#f6f5f1', '#f7f8fa', '#fbfaf7'], BG_DARK = ['#16171b', '#0e0f12', '#121417', '#1b1c21'];",
"const BG_LIGHT = ['#ffffff', '#f6f5f1', '#f7f8fa', '#fbfaf7', '#f3f5f7'], BG_DARK = ['#16171b', '#0e0f12', '#121417', '#1b1c21', '#15181c', '#1b1f24', '#20252b'];")
s=rep(s,"""/* ---- 辞典の一覧（ポータル・メニュー共通） ---- */""","""/* ---- 表紙（assets/covers.js） ----
   coverOf(ファイル名) … その辞典の表紙 { g, i, a, t, art }。無ければ null
   cover(ファイル名)   … 表紙の要素。一覧・関連する辞典・次の1冊で使う（題名は飾りなので読み上げない。リンクの側に名前を付ける）
   paint()             … このページの色を決める。ふだんは表紙の色、学習コースの「直す前」を見ている間だけ前の色 */
const coverOf = (file) => (window.VD_COVERS || {})[String(file || '').split(/[?#]/)[0].replace(/\\.html$/, '')] || null;
const artOf = (c) => `<svg viewBox="0 0 400 400" aria-hidden="true" focusable="false">${c.art}</svg>`;
function cover(file, noTitle){
  const c = coverOf(file); if (!c) return null;
  const len = Math.max(...c.t.map(x => [...x].reduce((n, ch) => n + (ch.charCodeAt(0) < 256 ? .6 : 1), 0)));
  return h('span', { class:'cv' + (noTitle ? ' no-t' : ''), 'aria-hidden':'true', style:`--g:${c.g};--i:${c.i};--s:${Math.min(16, 87 / len).toFixed(2)}cqw`, html:(noTitle ? '' : `<span class="cv-t">${c.t.map(x => `<span>${x}</span>`).join('')}</span>`) + artOf(c) });
}
let pageAccent = null;
function paint(){
  const root = document.documentElement, c = root.dataset.look === 'before' ? null : coverOf(location.pathname.split('/').pop());
  root.toggleAttribute('data-cover', !!c);
  ['g', 'i'].forEach(k => c ? root.style.setProperty('--' + k, c[k]) : root.style.removeProperty('--' + k));
  const a = c ? c.a : pageAccent; if (a) setAccent(a);
  const m = document.querySelector('meta[name="theme-color"]'); if (m && c) m.content = c.g;
}

/* ---- 辞典の一覧（ポータル・メニュー共通） ---- */""")
s=rep(s,"  if (cfg.accent) setAccent(cfg.accent);\n","  pageAccent = cfg.accent || null; paint();\n")
# 区分の印：番号は別の要素にして、今のデザインでは出さない
s=rep(s,"style:'--c:' + p.color }, p.mark + ' ' + p.label); }","style:'--c:' + p.color }, h('span', { class:'pm' }, p.mark + ' '), p.label); }")
# メニュー：段組みにするための内側の箱
s=rep(s,"  const pop = h('nav', { class:'dict-pop', id:'dict-pop', 'aria-label':'辞典の一覧' });\n","  const pop = h('div', { class:'dp-in' }), popBox = h('nav', { class:'dict-pop', id:'dict-pop', 'aria-label':'辞典の一覧' }, pop);\n")
s=rep(s,"}, '辞典一覧 ▾');\n  const menu = h('div', { class:'dict-menu' }, mbtn, pop);","}, '辞典を選ぶ');\n  const menu = h('div', { class:'dict-menu' }, mbtn, popBox);")
s=rep(s,"'辞典トップ（ポータル）'","'65冊の一覧'") if False else s
# 項目：見本のある幅いっぱいの項目を、説明と指示例の2列に組めるように分ける
a=s.index("  if (it.desc) body.append(h('p', { class:'desc', html: it.desc }));"); b=s.index("  art.append(body);\n  return { el: art, mount };")
blk=s[a:b]
blk=blk.replace("body.append(","A.append(")
for key in ["  if (it.prompt){","  if (it.code) A.append(","  if (it.code2) A.append(","  if (it.try){"]:
    assert key in blk,key
i0=blk.index("  if (it.prompt){"); i1=blk.index("  // 出典と確認日")
blk=blk[:i0]+blk[i0:i1].replace("A.append(","B.append(")+blk[i1:]
s=s[:a]+"  // A＝説明の側（説明・札・数値・出典・リンク）、B＝持ち帰る側（指示例・コード）。幅の広い見本では左右に並べる\n  const A = h('div', { class:'ib-a' }), B = h('div', { class:'ib-b' });\n"+blk+"  body.append(A); if (B.childNodes.length) body.append(B);\n"+s[b:]
# 題名の面
s=rep(s,"""    part ? h('p', { class:'where' }, h('a', { href:'index.html#' + part.id, title:part.label + 'の一覧を見る' }, partBadge(part)), h('span', null, part.name + ' › ' + here.group)) : null,""",
"""    here && coverOf(here.file) ? h('div', { class:'hero-art', 'aria-hidden':'true', html:artOf(coverOf(here.file)) }) : null,
    part ? h('p', { class:'where' }, h('a', { href:'index.html#' + part.id, title:part.label + 'の一覧を見る' }, partBadge(part)), h('span', null, h('span', { class:'pn' }, part.name + ' › '), here.group)) : null,""")
s=rep(s,"""      (cfg.stats || []).map(s => h('span', { class:'stat', html:s }))),
    cfg.howto ? h('details', { class:'howto-d', open: matchMedia('(min-width: 641px)').matches }, h('summary', null, 'この辞典の使い方'),
      h('div', { class:'howto' }, cfg.howto.map(x => h('div', null, h('b', null, x[0]), h('span', { html:x[1] }))))) : null));
""","""      (cfg.stats || []).map(s => h('span', { class:'stat', html:s })))));
  const guide = h('section', { class:'guide', 'aria-label':'使い方と学習コース' }, h('div', { class:'wrap' },
    cfg.howto ? h('details', { class:'howto-d' }, h('summary', null, 'この辞典の使い方'),
      h('div', { class:'howto' }, cfg.howto.map(x => h('div', null, h('b', null, x[0]), h('span', { html:x[1] }))))) : null));
""")
s=rep(s,"document.body.append(hero, nav, main,","document.body.append(hero, guide, nav, main,")
s=rep(s,"if (window.LEARN) window.LEARN.mount({ hero });","if (window.LEARN) window.LEARN.mount({ hero, guide });")
# 関連・次の1冊
s=rep(s,"h('a', { href:x.file, style:toneStyle(x.accent || '#6d4cff') }, h('span', { class:'ic', 'aria-hidden':'true' }, x.icon), h('span', { class:'rt' }","h('a', { href:x.file, 'aria-label':x.title + '：' + x.use, style:toneStyle(x.accent || '#6d4cff') }, cover(x.file), h('span', { class:'ic', 'aria-hidden':'true' }, x.icon), h('span', { class:'rt' }")
s=rep(s,"h('a', { href:nx.file }, h('b', null, nx.title), h('span', null, nx.use))","h('a', { href:nx.file }, cover(nx.file, true), h('b', null, nx.title), h('span', null, nx.use))")
m=re.search(r"window\.VD = \{ ([^}]*)\}",s); s=s.replace(m.group(0),m.group(0).replace("tone, ","tone, cover, coverOf, paint, ",1))
save(p,s)

p='assets/learn.js'; s=load(p)
s=rep(s,"function blank(){ return { v:1, opt:{ full:false }, c:{} }; }","// opt.grow … 学習の進み具合に合わせて見た目を育てるか（はじめは false＝いつも今のデザイン）。opt.full は、前の版で書き出した記録の印を確かめるためだけに残す\nfunction blank(){ return { v:1, opt:{ full:false, grow:false }, c:{} }; }")
s=rep(s,"// クッキーは小さく：{ 辞典id:[終えた段階の数, 最後の日（2026-01-01 からの日数）], _f:完成版を見るか }","// クッキーは小さく：{ 辞典id:[終えた段階の数, 最後の日（2026-01-01 からの日数）], _g:見た目を育てるか }")
s=rep(s,"if (st.opt.full) o._f = 1;","if (st.opt.grow) o._g = 1;")
s=rep(s,"if (id === '_f'){ st.opt.full = st.opt.full || !!ck._f; return; }","if (id[0] === '_'){ if (id === '_g') st.opt.grow = st.opt.grow || !!ck._g; return; }")
s=rep(s,"  { fx:'cover',    name:'表紙の色',   change:'地の色が辞典の色に変わり、題名・上・下の帯が辞典の色の濃い面になる。' },","  { fx:'cover',    name:'仕上げ',     change:'この辞典の表紙の色と絵が入り、書体・余白・見本の並べ方まで、今の公開版のデザインになる。' },")
s=rep(s,"return ST.opt.full ? N : Math.min(N, doneCount(ST, cur.id)); }","return ST.opt.grow ? Math.min(N, doneCount(ST, cur.id)) : N; }")
s=rep(s,"  const L = level(), fx = layersUpTo(L, cur.stages.length);\n","  const N = cur.stages.length, L = level(), before = L < N, fx = before ? layersUpTo(L, N) : new Set();\n")
s=rep(s,"  cur.stages.slice(0, L).forEach(s => (s.fx || []).forEach(x => fx.add(x)));","  if (before) cur.stages.slice(0, L).forEach(s => (s.fx || []).forEach(x => fx.add(x)));")
s=rep(s,"  root.setAttribute('data-learn-upto', Array.from({ length:L }, (_, i) => i + 1).join(' '));\n  root.setAttribute('data-learn-fx', [...fx].join(' '));\n","  root.setAttribute('data-learn-upto', before ? Array.from({ length:L }, (_, i) => i + 1).join(' ') : '');\n  root.setAttribute('data-learn-fx', [...fx].join(' '));\n  look(before);\n")
s=rep(s,"/* ---------- コースの登録 ---------- */","""// 「直す前〜完成の1つ前」は、前の共通CSS（before.css）に学習の段階を重ねて見せる。完成は、今のデザイン（dict.css）そのもの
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

/* ---------- コースの登録 ---------- */""")
s=rep(s,"preview = i === mine() && !ST.opt.full ? null : i; applyStage(true);","preview = i === base() ? null : i; applyStage(true);")
s=rep(s,"'自分の段階に戻す');\n  const full = H('input', { type:'checkbox', onchange:() => { ST.opt.full = full.checked; preview = null; save(ST); applyStage(true); } });","'見比べるのをやめる');\n  const base = () => ST.opt.grow ? mine() : N;\n  const grow = H('input', { type:'checkbox', onchange:() => { ST.opt.grow = grow.checked; preview = null; save(ST); applyStage(true); } });")
s=rep(s,"H('label', { class:'learn-full' }, full, 'いつも完成版で見る（学習を進めなくても、完成した見た目で読めます）')","H('label', { class:'learn-full' }, grow, '学習に合わせて見た目を育てる（「直す前」の見た目から始めて、段階を終えるたびに1つずつ良くなります）')")
s=rep(s,"H('span', { class:'learn-lbl' }, 'この辞典の見た目')","H('span', { class:'learn-lbl' }, '見た目を見比べる')")
s=rep(s,"  // 題名まわり（hero）の最後に置く\n  const hw = ctx.hero.querySelector('.wrap') || ctx.hero;\n  hw.append(bar);\n","  // 題名の面の下（使い方の次）に置く\n  const hw = ctx.hero.querySelector('.wrap') || ctx.hero, gw = ctx.guide && ctx.guide.querySelector('.wrap');\n  (gw || hw).append(bar);\n")
s=rep(s,"    full.checked = !!ST.opt.full;","    grow.checked = !!ST.opt.grow;")
s=rep(s,"H('span', null, '学習を始める前の見た目です。')","H('span', null, '学習で直していく前の見た目です。どこが読みにくいか、探してみてください。')")
save(p,s)

p='assets/learn.css'; s=load(p)
i=s.index("/* ---------- 段階5：表紙の色（ベースカラー） ---------- */"); s=s[:i]+"/* 最後の段階（完成）は、今の公開版のデザイン（dict.css と covers.js）そのもの。ここには何も書かない。 */\n"
s=rep(s,"      cover    … 段階5：表紙の色（地の色を辞典の色に変え、題名・上・下の帯を濃い色の面に）\n","      （段階5＝完成は、learn.js が before.css をやめて dict.css に戻す）\n")
save(p,s)
p='assets/before.css'; s=load(p)
s=rep(s,".hero-art, .foot .f-name{ display:none; }",".hero-art, .cv{ display:none; }"); save(p,s)
p='assets/dict.css'; s=load(p)
s=rep(s,"/* ---------- 読み終えたら：関連・次の1冊 ---------- */","/* 前の見た目（before.css）でだけ使う部品 */\n.part-badge .pm, .hero .where .pn, .hero-mark, .related .ic{ display:none; }\n.hero .part-badge{ background:none; color:inherit; padding:0; font-size:14px; }\n.hero .where a::after{ content:\"、\"; display:inline-block; }\n\n/* ---------- 読み終えたら：関連・次の1冊 ---------- */"); save(p,s)

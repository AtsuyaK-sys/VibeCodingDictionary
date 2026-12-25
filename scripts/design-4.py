def load(p): return open(p,encoding='utf-8').read()
def save(p,s): open(p,'w',encoding='utf-8',newline='\n').write(s)
def rep(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:80]); return s.replace(a,b)
s=load('assets/dict.js')
s=rep(s,"    h('h1', null, cfg.title),\n","    h('h1', null, ...titleParts(cfg.title)),\n")
s=rep(s,"let pageAccent = null;\n","""// 題名のかっこ書き（例：動きの計算辞典（数学・物理））は、小さく次の行へ
const titleParts = (t) => { const m = /^(.+?)（(.+)）$/.exec(t); return m ? [m[1], h('span', { class:'h-sub' }, m[2])] : [t]; };
let pageAccent = null;
""")
s=rep(s,"        s.append(grid);\n","        s.append(grid);\n        if (layout !== 'rows') watchResize(grid, () => soloMark(grid));\n")
s=rep(s,"function renderItem(it, layout){\n","""// 並びの最後などに1つだけ残った見本は、横長（左に見本、右に説明）にして、右の空きを残さない
function soloMark(grid){
  const cs = getComputedStyle(grid), cols = grid.clientWidth ? cs.gridTemplateColumns.split(' ') : [];
  let row = [];
  const end = () => { if (row.length === 1 && cols.length > 1 && row[0].querySelector(':scope > .stage')){ row[0].classList.add('solo'); row[0].style.setProperty('--sw', cols[0]); } row = []; };
  const items = [...grid.children].filter(e => { e.classList.remove('solo'); return e.offsetWidth; });
  items.forEach(e => { if (e.classList.contains('wide')) return end(); row.push(e); if (row.length === cols.length) row = []; });
  end();
}
function renderItem(it, layout){
""")
save('assets/dict.js',s)
s=load('assets/dict.css')
s=rep(s,"/* 言葉の項目：左に見出し語、右に説明 */","""/* 1つだけ残った見本：左に見本、右に説明 */
.item.solo{ grid-column:1 / -1; display:grid; grid-template-columns:var(--sw) minmax(0, 1fr); gap:0 28px; align-items:start; }
.item.solo > .item-body{ padding-top:0; }
/* 印を付ける項目：四角と名前をそろえる */
.item-head:has(> .chk){ display:grid; grid-template-columns:24px minmax(0, 1fr); gap:0 12px; justify-items:start; }
.item-head:has(> .chk) > :not(.chk){ grid-column:2; } .item-head > .chk{ grid-row:1; margin-top:1px; align-self:start; }
.item-head:has(> .chk) + .tags{ padding-left:36px; }
/* 言葉の項目：左に見出し語、右に説明 */""")
s=rep(s,".hero .doing{ margin:0 0 14px;",".hero h1 .h-sub{ display:block; margin-top:8px; font-size:.42em; line-height:1.5; letter-spacing:0; }\n.hero .doing{ margin:0 0 14px;")
s=rep(s,"padding-top:22px; padding-bottom:150px; }","padding-top:22px; padding-bottom:172px; }")
s=rep(s,"  .hero-art{ right:0; width:200px; height:200px; }","  .hero-art{ right:0; width:188px; height:188px; }")
save('assets/dict.css',s)
p='B:/Myapp/_review/mx/scripts/dz.js'; s=load(p)
s=rep(s,"document.querySelector('.panel:not([hidden])') || document.querySelector('main')","document.querySelector('.panel.on') || document.querySelector('main')")
s=rep(s,'document.querySelector(".panel:not([hidden])")','document.querySelector(".panel.on")')
save(p,s)

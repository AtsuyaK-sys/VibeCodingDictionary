import re,subprocess
def load(p): return open(p,encoding='utf-8').read()
def save(p,s): open(p,'w',encoding='utf-8',newline='\n').write(s)
def rep(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:80]); return s.replace(a,b)
def style(s,css): return re.sub(r"<style>.*?</style>",lambda m:"<style>\n"+css+"</style>",s,count=1,flags=re.S)
# 共通：読み物のページ
s=load('assets/dict.css')
s+='''
/* ---------- 読み物・記録のページ（about・favorites・progress） ---------- */
.pg{ padding-top:56px; padding-bottom:40px; }
.pg > *{ max-width:46em; }
.pg h1{ margin:0 0 14px; font-size:clamp(32px, 4.6vw, 54px); line-height:1.2; }
.pg h2{ margin:56px 0 10px; font-size:24px; }
.pg .lead{ margin:0 0 22px; font-size:16px; }
.pg ul.how, .pg ul{ padding-left:1.3em; } .pg ul.how li{ margin:6px 0; }
.pg-tools{ display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
.pg-tools button, .pg-tools label{ display:inline-flex; align-items:center; min-height:44px; padding:4px 18px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font-size:14px; font-weight:700; cursor:pointer; }
.pg-tools button:not([disabled]):hover, .pg-tools label:hover{ background:var(--surface-2); border-color:var(--text); }
.pg-tools button[disabled]{ opacity:.55; cursor:not-allowed; }
.pg-tools .danger{ border-color:var(--bad); color:var(--bad); }
.pg-tools input[type=file]{ position:absolute; width:1px; height:1px; opacity:0; }
.pg-tools label:focus-within{ outline:2px solid var(--focus); outline-offset:2px; }
.pg-msg{ font-size:14px; margin:8px 0 0; min-height:1.8em; }
.pg-sum{ display:flex; flex-wrap:wrap; gap:4px 26px; margin:0 0 30px; }
.pg-sum b{ font-size:20px; font-weight:900; font-variant-numeric:tabular-nums; }
@media (max-width:640px){ .pg{ padding-top:32px; } .pg h2{ margin-top:44px; font-size:21px; } }
'''
save('assets/dict.css',s)
# about
s=load('about.html')
s=style(s,'''  .ab table{ width:100%; border-collapse:collapse; margin:8px 0; }
  .ab th, .ab td{ text-align:left; padding:16px 0; border-bottom:1px solid var(--border); vertical-align:top; }
  .ab th{ width:11em; padding-right:20px; font-weight:700; }
  .ab .yes{ color:var(--ok); font-weight:700; } .ab .no{ color:var(--warn); font-weight:700; }
  @media (max-width:640px){ .ab th, .ab td{ display:block; width:auto; } .ab th{ padding-bottom:0; border:0; } .ab td{ padding-top:4px; } }
''')
s=rep(s,'class="wrap ab"','class="wrap pg ab"')
if 'Zen+Kaku' not in s: s=rep(s,'<link rel="stylesheet" href="assets/dict.css">','<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Zen+Kaku+Gothic+New:wght@500;700;900&display=swap">\n<link rel="stylesheet" href="assets/dict.css">')
save('about.html',s)
# favorites
s=load('favorites.html')
s=style(s,'''  .fv-list{ display:flex; flex-direction:column; gap:44px; }
  .fv-group{ display:grid; grid-template-columns:96px minmax(0, 1fr); gap:0 24px; align-items:start; }
  .fv-group > .cv{ grid-row:1 / span 2; }
  .fv-group h2{ margin:0 0 4px; font-size:20px; display:flex; flex-wrap:wrap; align-items:baseline; gap:2px 14px; }
  .fv-group h2 a{ color:inherit; }
  .fv-group h2 .ic, .fv-group h2 .part-badge{ display:none; }
  .fv-group h2 .n{ font-size:14px; font-weight:500; color:var(--muted); }
  .fv-items{ list-style:none; margin:0; padding:0; }
  .fv-item{ display:grid; grid-template-columns:minmax(0, 1fr) auto; gap:0 14px; align-items:center; padding:10px 0; border-top:1px solid var(--border); }
  .fv-item .go{ font-weight:700; color:var(--text); overflow-wrap:anywhere; min-height:28px; }
  .fv-item .sub{ grid-column:1; display:flex; flex-wrap:wrap; align-items:center; gap:0 14px; font-size:13px; color:var(--muted); overflow-wrap:anywhere; }
  .fv-item .rm{ grid-column:2; grid-row:1 / span 2; min-height:40px; padding:4px 14px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font-size:13.5px; font-weight:700; cursor:pointer; white-space:nowrap; }
  .fv-item .rm:hover{ border-color:var(--bad); color:var(--bad); }
  .fv-item.miss .nm{ font-weight:700; color:var(--muted); overflow-wrap:anywhere; }
  .fv-item.miss .why{ color:var(--warn); font-weight:700; }
  .fv-item.miss .sub a{ color:var(--muted); }
  .fv-empty{ padding:24px 26px; border-radius:4px; background:var(--surface-2); }
  .fv-empty p{ margin:0 0 6px; }
  .fv-empty ol{ margin:0; padding-left:1.4em; }
  .fv-empty li{ margin:4px 0; }
  .fv-star{ font-weight:700; }
  @media (max-width:640px){ .fv-group{ grid-template-columns:56px minmax(0, 1fr); gap:0 14px; } .fv-group > .fv-items{ grid-column:1 / -1; margin-top:10px; } .fv-group > .cv{ grid-row:1; } }
''')
s=s.replace('class="fv-tools"','class="pg-tools"').replace('class="fv-msg"','class="pg-msg"').replace('class="fv-sum"','class="pg-sum"')
save('favorites.html',s)
i=s.index('fv-group',s.index('</style>')); print(s[i-700:i+900])
# progress
s=load('progress.html')
s=style(s,'''  .pg > .pg-list{ max-width:none; display:grid; grid-template-columns:repeat(auto-fill, minmax(min(380px, 100%), 1fr)); gap:28px 40px; }
  .pg-row{ display:grid; grid-template-columns:84px minmax(0, 1fr); gap:0 18px; align-items:start; }
  .pg-row > .cv{ width:84px; }
  .pg-row h3{ margin:0; font-size:16px; line-height:1.5; }
  .pg-row .bar{ display:flex; gap:3px; margin:8px 0 6px; }
  .pg-row .bar i{ flex:1; max-width:44px; height:8px; background:var(--border); }
  .pg-row .bar i.on{ background:var(--text); }
  .pg-row .st{ display:block; font-size:13.5px; line-height:1.6; color:var(--muted); }
  .pg-row .go{ display:inline-flex; align-items:center; min-height:36px; font-weight:700; }
  .pg-row details{ font-size:13.5px; color:var(--muted); }
  .pg-row summary{ cursor:pointer; min-height:32px; }
  .pg-row ul{ margin:4px 0 0; padding-left:1.3em; }
''')
i=s.index("      list.append(h('div', { class:'pg-row'"); j=s.index("    });\n    sum.append",i)
s=s[:i]+"""      list.append(h('div', { class:'pg-row' }, VD.cover(d.file), h('div', null,
        h('h3', null, d.title),
        h('div', { class:'bar', role:'img', 'aria-label':`${N} 段階中 ${n} 段階` }, Array.from({ length:N }, (_, k) => h('i', { class:k < n ? 'on' : null }))),
        h('span', { class:'st' }, `${n} / ${N} 段階` + (c && c.last && n ? `（最後に進めた日 ${fmt(c.last)}）` : '')),
        h('a', { class:'go', href:d.file + '#learn', 'aria-label':d.title + 'のコースを' + (n === 0 ? 'はじめる' : n >= N ? '見直す' : '続きから進める') }, n === 0 ? 'はじめる' : n >= N ? '見直す' : '続きから'),
        done.length ? h('details', null, h('summary', null, '終えた段階と日時'), h('ul', null, done.map(k => h('li', null, `段階${k}：${fmt(c.done[k])}`)))) : null)));
"""+s[j:]
s=rep(s,"      const p = VD.partOf(d);\n","")
s=rep(s,"課題を1つ終えるごとに、その辞典の見た目が1段階ずつ整っていきます。","各辞典で「学習に合わせて見た目を育てる」を選ぶと、課題を1つ終えるごとに、その辞典の見た目が1段階ずつ整っていきます。")
save('progress.html',s)
# 404：エラー・トラブル辞典の表紙（1マスだけ外れて落ちる）を、JavaScript なしで大きく見せる
import json
art=subprocess.run(['node','-e',"global.window={};require('./assets/covers.js');process.stdout.write(window.VD_COVERS.errors.art)"],capture_output=True,text=True,encoding='utf-8').stdout
s=load('404.html')
s=style(s,'''  :root{ --g:#d63d22; --i:#ffffff; }
  body{ min-height:100vh; background:var(--g); color:var(--i); --focus:var(--i); }
  .nf{ display:grid; grid-template-columns:minmax(0, 1fr) minmax(0, 520px); gap:32px 64px; align-items:center; min-height:calc(100vh - var(--topbar-h)); }
  .nf h1{ margin:0 0 16px; font-size:clamp(32px, 5vw, 60px); line-height:1.2; word-break:auto-phrase; }
  .nf p{ margin:0; max-width:32em; font-size:16px; }
  .nf ul{ margin:24px 0 0; padding:0; list-style:none; }
  .nf li a{ display:inline-flex; align-items:center; min-height:44px; color:inherit; font-size:16px; font-weight:700; }
  .nf svg{ display:block; width:100%; height:auto; overflow:visible; }
  @media (max-width:800px){ .nf{ grid-template-columns:minmax(0, 1fr); align-content:center; padding-top:32px; padding-bottom:0; } .nf svg{ max-width:300px; margin-left:auto; } }
''')
s=rep(s,'<div class="wrap nf">\n','<div class="wrap nf">\n<div>\n'); s=rep(s,'  </ul>\n</div></main>','  </ul>\n</div>\n<svg viewBox="0 0 400 400" aria-hidden="true" focusable="false">'+art+'</svg>\n</div></main>')
s=re.sub(r'<html ([^>]*)>',r'<html \1 data-cover>',s,count=1)
if 'Zen+Kaku' not in s: s=rep(s,'<link rel="stylesheet" href="assets/dict.css">','<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700;900&display=swap">\n<link rel="stylesheet" href="assets/dict.css">')
save('404.html',s)

import re,glob
def load(p): return open(p,encoding='utf-8').read()
def save(p,s): open(p,'w',encoding='utf-8',newline='\n').write(s)
# 表紙：題名の行と色の直し
p='assets/covers.js'; s=load(p)
T={'errors':"['エラー・','トラブル']",'git-terminal':"['Git・','ターミナル']",'security':"['セキュリティ','・認証']",'database':"['データベース']",'motion':"['モーション']",'ui-components':"['UI','コンポーネント']",'color-typography':"['配色と','書体']",'video':"['動画制作']",'motion-machines':"['機械の動き']",'deploy':"['公開の','しかた']"}
for k,t in T.items():
    s,n=re.subn(r"(\n  '?"+re.escape(k)+r"'?:\{ )g:",lambda m:m.group(1)+"t:"+t+", g:",s); assert n==1,k
s=s.replace("shu = '#e0452b'","shu = '#d63d22'").replace("asagi = '#1f8a9c'","asagi = '#137687'")
s=s.replace("   g＝地の色、","   t＝表紙に入れる題名の行（短く。1行6文字までが大きく見える）、g＝地の色、")
save(p,s)
p='assets/dict.css'; s=load(p)
s=s.replace(".hero .where a::after{ content:\"、\"; display:inline-block; }",".hero .where a{ margin-right:14px; }"); save(p,s)
# 学習コースの画面
p='assets/learn.css'; s=load(p)
a=s.index("/* ---------- 1. コースの画面 ---------- */"); b=s.index("/* 段階が変わった瞬間だけ")
s=s[:a]+'''/* ---------- 1. コースの画面 ---------- */
.learn{ font-size:14.5px; }
.learn-head{ display:flex; flex-wrap:wrap; align-items:center; gap:6px 14px; }
.learn-head h2{ margin:0; font-size:14px; font-weight:700; font-feature-settings:normal; }
.learn-prog{ font-variant-numeric:tabular-nums; color:var(--muted); }
.learn-dots{ display:inline-flex; gap:3px; }
.learn-dots i{ width:16px; height:8px; background:var(--border-strong); }
.learn-dots i.on{ background:var(--accent); }
.learn-open, .learn-vmini, .lt-check, .learn-seg button, .lt-mv button{ min-height:36px; padding:2px 16px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font-size:14px; font-weight:700; cursor:pointer; }
.learn-open:hover, .learn-vmini:hover, .lt-check:hover, .learn-seg button:hover, .lt-mv button:not([disabled]):hover{ background:var(--surface-2); border-color:var(--text); }
.learn-view{ display:none; margin-top:16px; }
.learn.open .learn-view, .learn.vopen .learn-view{ display:block; }
.learn-vmini{ display:none; }
.learn-row{ display:flex; flex-wrap:wrap; align-items:center; gap:8px 14px; }
.learn-lbl{ font-weight:700; }
.learn-seg{ display:flex; flex-wrap:wrap; gap:4px; }
.learn-seg button{ font-weight:500; padding:2px 12px; }
.learn-seg button.mine{ text-decoration:underline; text-underline-offset:.3em; }
.learn-seg button[aria-pressed="true"]{ background:var(--text); color:var(--bg); border-color:var(--text); font-weight:700; }
.learn-back{ border:0; background:none; color:var(--accent); font-weight:700; text-decoration:underline; text-underline-offset:.25em; cursor:pointer; min-height:36px; }
.learn-back[hidden]{ display:none; }
.learn-info{ margin:10px 0 0; display:flex; flex-direction:column; gap:2px; max-width:52em; color:var(--muted); }
.learn-info b{ color:var(--text); }
.learn-full{ display:flex; gap:10px; align-items:flex-start; margin-top:12px; cursor:pointer; max-width:52em; }
.learn-full input{ flex:none; width:20px; height:20px; margin:3px 0 0; accent-color:var(--accent); }
.learn-body{ margin-top:20px; max-width:900px; }
.learn-intro{ margin:0 0 16px; }
.learn-steps{ list-style:none; margin:0; padding:0; }
.learn-step{ padding:20px 0 22px; border-top:1px solid var(--border); }
.learn-step h3{ margin:0 0 6px; font-size:18px; display:flex; flex-wrap:wrap; gap:2px 14px; align-items:baseline; }
.learn-step .no{ font-size:14px; font-weight:700; color:var(--muted); }
.learn-step.next .no{ color:var(--accent); }
.learn-step .when{ font-size:13px; font-weight:500; color:var(--ok); }
.learn-step p{ margin:6px 0; }
.learn-read{ display:flex; flex-wrap:wrap; gap:2px 16px; }
.learn-read a{ min-height:32px; display:inline-flex; align-items:center; }
.learn-change, .learn-lock{ color:var(--muted); }
.learn-done{ color:var(--ok); }
.lt-task{ margin-top:14px; padding:18px 20px 20px; border-radius:4px; background:var(--surface-2); }
.lt-task .lt-q{ margin-top:0; font-weight:700; font-size:16px; }
.lt-opts{ display:flex; flex-direction:column; gap:6px; margin:10px 0; }
.lt-opt{ display:flex; gap:10px; align-items:flex-start; padding:9px 12px; border-radius:4px; background:var(--surface); cursor:pointer; min-height:44px; }
.lt-opt:hover{ box-shadow:inset 0 0 0 1px var(--border-strong); }
.lt-opt:has(input:checked){ box-shadow:inset 0 0 0 2px var(--accent); }
.lt-opt input{ margin-top:4px; flex:none; width:18px; height:18px; accent-color:var(--accent); }
.lt-order{ margin:10px 0; padding-left:1.8em; display:flex; flex-direction:column; gap:6px; }
.lt-order li{ padding:8px 10px 8px 12px; border-radius:4px; background:var(--surface); }
.lt-mv{ float:right; display:inline-flex; gap:4px; margin-left:8px; }
.lt-mv button{ width:36px; min-height:32px; padding:0; }
.lt-mv button[disabled]{ opacity:.35; cursor:default; }
.lt-in{ width:100%; font:500 15px/1.7 var(--font); padding:10px 12px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); margin:10px 0; }
.lt-row{ display:flex; gap:8px; margin-top:6px; }
.lt-check{ background:var(--accent); border-color:var(--accent); color:var(--accent-ink); min-height:44px; padding:4px 22px; }
.lt-check:hover{ background:var(--text); border-color:var(--text); color:var(--bg); }
.lt-fb{ margin:12px 0 0; }
.lt-fb:empty{ display:none; }
.lt-fb.ok{ color:var(--ok); } .lt-fb.ng{ color:var(--bad); }
.lt-fb b{ margin-right:6px; }
.learn-finish{ margin-top:8px; padding:20px 0; border-top:1px solid var(--border); }
.learn-finish h3{ margin:0 0 6px; font-size:20px; }
.learn-finish a{ margin-right:14px; }
.learn-note{ margin:14px 0 0; font-size:13.5px; color:var(--muted); display:flex; flex-wrap:wrap; gap:2px 14px; }
@media (max-width:640px){ .learn-dots{ display:none; } .lt-task{ padding:14px 14px 16px; } }

'''+s[b:]
# 前の「スマホではたたむ」は、上で全部の幅に広げた
s=re.sub(r"/\* スマホでは、コースを開くまで.*?\n\}\n","",s,flags=re.S)
save(p,s)
p='assets/facet.css'; s=load(p); print(s[1800:3400])
# 書体と表紙の読み込み
n=0
for f in glob.glob('*.html'):
    s=load(f); o=s
    s=s.replace("family=JetBrains+Mono:wght@400;700&family=Noto+Sans+JP:wght@400;700;900&display=swap","family=JetBrains+Mono:wght@400;700&family=Zen+Kaku+Gothic+New:wght@500;700;900&display=swap")
    if 'Zen+Kaku' not in s: s=re.sub(r"(fonts\.googleapis\.com/css2\?[^\"]*?)&display=swap",r"\1&family=Zen+Kaku+Gothic+New:wght@500;700;900&display=swap",s)
    if 'covers.js' not in s: s=s.replace('<script src="assets/dict.js"></script>','<script src="assets/covers.js"></script>\n<script src="assets/dict.js"></script>')
    if s!=o: save(f,s); n+=1
    if 'covers.js' not in s or 'Zen+Kaku' not in s: print('要確認',f)
print(n)

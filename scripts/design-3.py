import re
def load(p): return open(p,encoding='utf-8').read()
def save(p,s): open(p,'w',encoding='utf-8',newline='\n').write(s)
def rep(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:90]); return s.replace(a,b)
p='assets/dict.css'; s=load(p)
s=rep(s,".hero{ background:var(--g); color:var(--i); --focus:var(--i); }",".hero{ background:var(--g); color:var(--i); --focus:var(--i); overflow:hidden; }")
s=rep(s,"max-height:calc(100vh - var(--topbar-h) - 40px); overflow:auto; scrollbar-width:thin; z-index:5; background:none; }","margin-left:-12px; max-height:calc(100vh - var(--topbar-h) - 40px); overflow:auto; scrollbar-width:thin; z-index:5; background:none; }")
s=rep(s,"padding:0; margin:0 0 0 -12px; max-width:none; }","padding:0; margin:0; max-width:none; }")
s=rep(s,"body > nav.tabs ~ .next-book .wrap{ max-width:none; padding:0; }","body > nav.tabs ~ .next-book .wrap{ max-width:none; padding-left:0; padding-right:0; }")
s=rep(s,".guide > .wrap{ padding-top:18px; display:flex; flex-direction:column; gap:10px; }",".guide > .wrap{ padding-top:16px; display:flex; flex-wrap:wrap; align-items:flex-start; gap:8px 40px; }\n.guide .howto-d[open], .guide .learn.open, .guide .learn.vopen{ flex:1 1 100%; }")
s=rep(s,".howto-d > summary{ width:max-content; max-width:100%; min-height:32px;",".howto-d > summary{ width:max-content; max-width:100%; min-height:36px;")
s=rep(s,".sec:first-of-type{ margin-top:28px; }",".sec:not(.sec ~ .sec){ margin-top:28px; }")
s=rep(s,".dict-menu > button:hover, .fav-top:hover",".dict-menu > button::after{ content:\"\"; width:7px; height:7px; margin:-4px 0 0 9px; border:solid currentColor; border-width:0 2px 2px 0; transform:rotate(45deg); }\n.dict-menu > button:hover, .fav-top:hover")
# 再生の道具：↻ も下の帯へ。見本の上に何も重ねない
a=s.index(".stage .replay{ position:absolute;"); b=s.index(".stage .hint{ position:absolute;")
s=s[:a]+'''/* 見本の道具（もう一度・速さ・一時停止）。枠の下の端に帯を足して置き、見本の上には重ねない。見本の場所（.stage-inner）の大きさは変えない */
.stage:has(> .replay), .stage.has-spd{ box-sizing:content-box; padding-bottom:36px; }
.stage:has(> .replay) > .stage-inner, .stage.has-spd > .stage-inner{ bottom:36px; overflow:clip; }
.stage .replay{ position:absolute; z-index:6; left:4px; bottom:4px; height:28px; padding:0 10px 0 6px; display:inline-flex; align-items:center; gap:4px; border:0; border-radius:4px; background:transparent; color:var(--muted); font:700 12.5px/1 var(--font); cursor:pointer; }
.stage .replay:hover{ background:var(--surface); color:var(--text); }
.stage .replay svg{ width:18px; height:18px; }
'''+s[b:]
a=s.index("/* 見本の再生の道具（速さ・一時停止）。枠の下の端に細い帯を"); b=s.index(".stage .spd{ position:absolute;")
s=s[:a]+".stage:has(> .replay) > .hint, .stage.has-spd > .hint{ bottom:44px; }\n"+s[b:]
s=rep(s,"left:0; right:0; bottom:0; height:32px; padding:0 6px;","left:0; right:0; bottom:0; height:36px; padding:0 4px;")
s=rep(s,"background:var(--stage); }\n.stage .spd button{ height:26px;","}\n.stage .spd button{ height:28px;")
save(p,s)
p='assets/dict.js'; s=load(p)
s=rep(s,"title:'もう一度再生', 'aria-label':'もう一度再生', onclick: mount }, '↻')","title:'もう一度再生', 'aria-label':'もう一度再生', onclick: mount, html:'<span class=\"rp-0\">↻</span><svg viewBox=\"0 0 18 18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" aria-hidden=\"true\"><path d=\"M14 6.2A6 6 0 1 0 15 9.6\"/><path d=\"M14.6 2.4v4.2h-4.2\"/></svg><span class=\"rp-1\">もう一度</span>' })")
save(p,s)
s=load('assets/dict.css'); s=rep(s,"/* 前の見た目（before.css）でだけ使う部品 */\n","/* 前の見た目（before.css）でだけ使う部品 */\n.rp-0, "); save('assets/dict.css',s)
s=load('assets/before.css'); s=rep(s,".hero-art, .cv{ display:none; }",".hero-art, .cv, .stage .replay svg, .rp-1{ display:none; }"); save('assets/before.css',s)
# しぼり込み
save('assets/facet.css','''/* 札でしぼり込む（手ざわり・用途など）。assets/dict.js の facetFilter の見た目。
   対応表（window.VD_FACETS）のある辞典のページだけが読み込む。 */
.fc-bar{ padding-top:6px; font-size:14px; }
.fc-box > summary{ display:flex; flex-wrap:wrap; align-items:center; gap:2px 8px; min-height:44px; cursor:pointer; font-weight:700; list-style:none; }
.fc-box > summary::-webkit-details-marker{ display:none; }
.fc-now{ color:var(--accent); font-weight:700; }
.fc-body{ display:grid; gap:14px; padding:14px 18px 16px; border-radius:4px; background:var(--surface-2); }
.fc-group{ margin:0; padding:0; border:0; min-width:0; }
.fc-group legend{ padding:0; margin:0 0 4px; font-weight:700; }
.fc-opts{ display:flex; flex-wrap:wrap; gap:4px; margin-left:-10px; }
.fc-opts span{ display:inline-flex; align-items:baseline; gap:6px; min-height:34px; padding:3px 10px; border-radius:3px; white-space:nowrap; cursor:pointer; }
.fc-opts span small{ font-size:12.5px; font-variant-numeric:tabular-nums; color:var(--muted); }
.fc-opts input:hover + span{ background:var(--stage); }
.fc-opts input:checked + span{ background:var(--text); color:var(--bg); font-weight:700; }
.fc-opts input:checked + span small{ color:inherit; }
.fc-desc{ margin:6px 0 0; font-size:13.5px; color:var(--muted); }
.fc-desc[hidden]{ display:none; }
.fc-foot{ display:flex; flex-wrap:wrap; align-items:center; gap:6px 14px; }
.fc-status{ margin:0; font-size:13.5px; color:var(--muted); }
.fc-clear, .fc-all, .fc-jump button{ min-height:36px; padding:3px 14px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); font-weight:700; cursor:pointer; }
.fc-clear:hover, .fc-all:hover, .fc-jump button:hover{ background:var(--text); color:var(--bg); }
.fc-clear[hidden], .fc-note[hidden], .fc-empty[hidden]{ display:none; }
.fc-note{ display:flex; flex-wrap:wrap; align-items:center; gap:6px 12px; margin:0; }
.fc-empty{ margin:16px 0 0; padding:16px 18px; border-radius:4px; background:var(--surface-2); }
.fc-empty p{ margin:0; }
.fc-jump{ display:flex; flex-wrap:wrap; gap:6px; margin:10px 0 0; padding:0; list-style:none; }
/* しぼり込んだときに隠す（検索中は、検索の .nohit も同じ物を隠す） */
main[data-fcf] .item.fc-out, main[data-fcf] tr.fc-out, main[data-fcf] .sec.fc-out{ display:none; }
@media (max-width:640px){ .fc-opts span{ min-height:40px; } }
''')
s=load('assets/dict.js'); s=rep(s,"class:'fc-box', open: matchMedia('(min-width: 641px)').matches }","class:'fc-box' }"); save('assets/dict.js',s)
# 図解キットの角をそろえる
p='assets/kit.css'; s=load(p)
s=re.sub(r"border-radius:(?:6|7|8|9|10|12|14)px",'border-radius:4px',s); s=re.sub(r"border-radius:999px",'border-radius:3px',s)
s=s.replace("font:800 12px","font:700 12px")
save(p,s)

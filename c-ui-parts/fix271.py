def ed(f,L):
    s=open(f,encoding='utf8').read()
    for a,b in L:
        if s.count(a)!=1: print('NG',f,s.count(a),a[:70]); continue
        s=s.replace(a,b)
    open(f,'w',encoding='utf8',newline='\n').write(s)
def ap(f,t): open(f,'a',encoding='utf8',newline='\n').write(t+'\n')
T='@media (max-width:310px){ '
ed('50-dune.js',[(" && n < 4 && !(!flow && fly.some(f => f.m === 'fall' && f.t < 0 && mins(0) >= CAP * MIN)); n++)"," && n < 4; n++)")])
# 足の波
ed('40-legs.css',[("font-size:20px; padding-right:34px; grid-column:1 / -1; }","font-size:20px; white-space:nowrap; grid-column:1 / -1; }"),
 ("font-size:14px; min-height:63px; margin-top:2px; align-self:start; } .mx-c-ui-legs .pc{ align-self:center; } .mx-c-ui-legs .pc{ grid-row:2; } .mx-c-ui-legs .pc b{ font-size:46px; }","grid-column:1 / -1; font-size:14px; line-height:20px; height:40px; margin-top:2px; } .mx-c-ui-legs .pc{ grid-column:1 / -1; grid-row:3; justify-self:center; height:42px; line-height:42px; white-space:nowrap; } .mx-c-ui-legs .pc b{ font-size:42px; } .mx-c-ui-legs .pc span{ font-size:20px; margin-left:2px; }"),
 ("width:auto; bottom:auto; flex-direction:row; gap:6px; align-items:baseline; color:#1f3a4d; font-size:13px; }","width:auto; top:-46px; bottom:auto; height:42px; align-items:flex-start; color:#1f3a4d; font-size:13px; line-height:19px; }"),
 (".road .gb{ right:16px; }",".road .gb{ right:16px; align-items:flex-end; }")])
ed('40-legs.js',[("clamp(H - 146, 56, 92)","clamp(H - 122, 56, 92)"),
 (" q.fillStyle = INK;\n    if (small){ q.font = '900 26px \"Noto Sans JP\",sans-serif'; q.fillText(i + 1, 10, 34); q.font = '700 13px \"JetBrains Mono\",monospace'; if (w > 74) q.fillText(f[1] + 'MB', 32, 32); } else { q.font = '900 17px \"Noto Sans JP\",sans-serif'; q.fillText(f[0], 12, 29, w - 22); q.font = '700 15px \"JetBrains Mono\",monospace'; q.fillText(f[1] + 'MB', 12, 52); } }));",
  " }));\n  // 名前は、箱の見えている所の左はしに書く（門に半分かくれても読める）\n  const label = (i, x) => { const f = FILES[i], a = Math.max(x, X0), w = Math.min(x + len[i], X1) - a, y = YT - BH + st.sit * LG * .5; g.fillStyle = INK; if (small){ if (w < 34) return; g.font = '900 26px \"Noto Sans JP\",sans-serif'; g.fillText(i + 1, a + 10, y + 34); if (w < 80) return; g.font = '700 13px \"JetBrains Mono\",monospace'; g.fillText(f[1] + 'MB', a + 32, y + 32); } else { g.font = '900 17px \"Noto Sans JP\",sans-serif'; const m = g.measureText(f[0]).width; if (w < Math.min(m, len[i] - 24) + 20) return; g.fillText(f[0], a + 12, y + 29, len[i] - 24); g.font = '700 15px \"JetBrains Mono\",monospace'; g.fillText(f[1] + 'MB', a + 12, y + 52); } };"),
 ("g.drawImage(box[i], x, YT - BH + sink, len[i], BH); });","{ g.drawImage(box[i], x, YT - BH + sink, len[i], BH); label(i, x); } });")])
ap('40-legs.css','@media (max-width:360px){ .mx-c-ui-legs .st{ font-size:13px; } } '+T+'.mx-c-ui-legs .road .wv{ left:10px; right:10px; letter-spacing:-.03em; } .mx-c-ui-legs .list li{ flex-wrap:wrap; align-content:center; gap:0 4px; height:36px; line-height:16px; } .mx-c-ui-legs .list li b{ flex:1; } .mx-c-ui-legs .list li span{ width:100%; margin:0; padding-left:12px; } }')
# 連絡帳
ap('65-mimosa.css',T+'.mx-c-ui-mimosa .side{ gap:6px 8px; padding:10px 14px 2px; align-items:center; } .mx-c-ui-mimosa .ttl{ grid-column:1; font-size:17px; line-height:1.3; width:5em; white-space:normal; } .mx-c-ui-mimosa .cnt{ display:flex; align-items:baseline; } .mx-c-ui-mimosa .cnt span{ width:5em; margin-right:6px; white-space:normal; line-height:1.4; align-self:center; } .mx-c-ui-mimosa .cnt b{ min-width:1.15em; text-align:right; font-size:34px; } .mx-c-ui-mimosa .act{ grid-column:1 / -1; grid-template-columns:1fr 1fr; } .mx-c-ui-mimosa .leaf{ bottom:44px; } .mx-c-ui-mimosa .card, .mx-c-ui-mimosa li[data-u="1"] .card{ padding:4px 6px 2px 9px; } .mx-c-ui-mimosa .card b{ line-height:17px; } .mx-c-ui-mimosa .card span{ margin-top:4px; font-size:12px; line-height:15px; } }')
# ひげ
ed('20-vine.js',[("const R0 = small ? 44 : 150;","const R0 = small ? clamp((pos[0][0] - X0 - 24) * .72, 24, 44) : 150;"),("X0 = small ? 26 :","X0 = small ? (W < 262 ? 20 : 26) :"),("PULL = small ? 14 :","PULL = small ? (W < 262 ? 8 : 14) :")])
ap('20-vine.css',T+'.mx-c-ui-vine .say{ right:12px; } .mx-c-ui-vine .ttl{ font-size:21px; white-space:nowrap; } .mx-c-ui-vine .txt{ font-size:13px; } .mx-c-ui-vine .gear{ right:10px; width:150px; } .mx-c-ui-vine li button{ padding:0 11px; } .mx-c-ui-vine .off{ padding:7px 11px; } }')
# うず
ed('80-fern.js',[("t1:89, a:.4, b:.68,","t1:89, a:W < 262 ? .42 : .4, b:W < 262 ? .625 : .68,")])
ap('80-fern.css',T+'.mx-c-ui-fern .page .hd{ font-size:24px; } .mx-c-ui-fern .page .tx{ font-size:14px; } .mx-c-ui-fern li b{ font-size:21px; } .mx-c-ui-fern li span{ font-size:13px; } }')
# 雪
ap('30-flake.css','@media (max-width:360px){ .mx-c-ui-flake .msg{ min-height:63px; line-height:21px; margin-bottom:4px; } } '+T+'.mx-c-ui-flake .mx-c-ui-app{ padding:8px 10px 10px; } .mx-c-ui-flake .go{ min-width:104px; padding:0; font-size:14px; } .mx-c-ui-flake .new{ font-size:13px; letter-spacing:-.02em; } }')
# 糸
ap('70-seeds.css',T+'.mx-c-ui-seeds .sel{ grid-template-columns:18px minmax(0,1fr) 34px 34px; } .mx-c-ui-seeds .sel p{ padding:0 5px 0 7px; } }')
# 積みすぎ
ap('50-dune.css','@media (max-width:360px){ .mx-c-ui-dune .msg{ font-size:13px; line-height:20px; height:40px; } } '+T+'.mx-c-ui-dune .ctl{ padding:8px 12px 10px; gap:8px; } .mx-c-ui-dune .job button{ gap:6px; font-size:14px; white-space:nowrap; } .mx-c-ui-dune .add{ font-size:14px; white-space:nowrap; } .mx-c-ui-dune .undo{ font-size:13px; white-space:nowrap; } .mx-c-ui-dune .days li:nth-child(n){ padding:1px 3px 3px; gap:2px; } .mx-c-ui-dune .days b{ font-size:16px; } .mx-c-ui-dune .days em, .mx-c-ui-dune .days li[data-up="1"] em{ font-size:12.5px; letter-spacing:-.05em; } .mx-c-ui-dune .days li[data-up="1"] em{ padding:0 3px; } }')
# 取り消し
ap('10-trap.css','@media (max-width:360px){ .mx-c-ui-trap .msg{ min-height:63px; line-height:21px; } } '+T+'.mx-c-ui-trap .side{ padding:4px 14px 8px; } .mx-c-ui-trap .go{ padding:6px 4px; font-size:15px; white-space:nowrap; } }')
# 連絡板
ed('60-hover.js',[
("読んでいる行のずれ<br><i></i>まわりの行のゆれ</span>","読んでいる行<u>のずれ</u><br><i></i>まわりの行<u>のゆれ</u></span>"),
("const tall = (r) => (H1 + (HA * (small ? 1 + Math.max(0, size - 1.2) * 1.2 : 1) - H1) * r.big) * size,",
 """// 行の高さは、文が全部入るように、見えない写しで測る（幅や文字の大きさで行数が変わるため）
  const ghost = document.createElement('li'); ghost.className = 'ghost'; ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;
  function fit(list = rows){ ol.append(ghost); const m = (r, on) => { if (on) ghost.dataset.cur = 1; else delete ghost.dataset.cur; ghost.innerHTML = r.b.outerHTML; return ghost.firstChild.offsetHeight + (on ? 14 : 12); }; list.forEach(r => { r.h0 = Math.max(H1 * (small ? 1 : size), m(r, false)); r.h1 = small ? m(r, true) : Math.max(HA * size, m(r, true)); }); ghost.remove(); }
  const tall = (r) => lerp(r.h0, r.h1, r.big),"""),
("ci = 0; cur = null; offS.x","fit(); ci = 0; cur = null; offS.x"),
("const grow = H1 * size;","fit([r]); const grow = r.h0;"),
("out.textContent = rg.value + '%'; size = s1; if (!lock) offS.x = offS.to = offS.to + i * H1 * (s1 - s0) + HA * (s1 - s0) / 2;",
 "if (s0 === s1) return; const top = () => rows.slice(0, i).reduce((n, r) => n + hOf(r), 0) + hOf(cur) / 2, t0 = top(); out.textContent = rg.value + '%'; size = s1; S.box.style.setProperty('--sz', s1); fit(); if (!lock) offS.x = offS.to = offS.to + top() - t0;"),
("sway += (s1 - s0) * 6; S.box.style.setProperty('--sz', s1); if","sway += (s1 - s0) * 6; if"),
("上に入った1件ごとに46px（せまい画面は58px）下がる","上に入った1件ごとに、その行の高さ（46px。せまい画面は約58px）だけ下がる"),
("高さ58pxにして、","高さを約58pxにして、本文は切らずに折り返し、行の高さを文に合わせて増やします。"),
])
ap('60-hover.css','.mx-c-ui-hover li.ghost{ visibility:hidden; } .mx-c-ui-hover li.ghost button{ height:auto; } .mx-c-ui-hover .plot b, .mx-c-ui-hover .sw span{ white-space:nowrap; } .mx-c-ui-hover .plot u{ text-decoration:none; }\n@media (max-width:640px){ .mx-c-ui-hover li span{ white-space:normal; line-height:1.4; } .mx-c-ui-hover li[data-cur] span{ font-size:min(1.26em, 19.5px); } .mx-c-ui-hover .side{ gap:4px; padding:7px 16px 9px; } .mx-c-ui-hover .sw{ min-height:40px; } .mx-c-ui-hover .plot{ display:grid; grid-template-columns:minmax(0,1fr) auto; gap:0 10px; } .mx-c-ui-hover .plot canvas{ height:34px; } .mx-c-ui-hover .plot p{ display:contents; } .mx-c-ui-hover .plot b{ align-self:center; min-width:104px; text-align:right; font-size:17px; } .mx-c-ui-hover .plot b::before{ content:"ずれ "; font:500 12px var(--font); } .mx-c-ui-hover .plot span{ grid-column:1 / -1; font-size:12px; line-height:18px; } .mx-c-ui-hover .plot br, .mx-c-ui-hover .plot u{ display:none; } .mx-c-ui-hover .plot i:not(.y){ margin-left:14px; } }\n'+T+'.mx-c-ui-hover .side{ padding:7px 12px 9px; } .mx-c-ui-hover .ttl{ font-size:14px; } .mx-c-ui-hover .sw{ gap:8px; font-size:14px; } .mx-c-ui-hover .plot b{ min-width:92px; font-size:16px; letter-spacing:-.04em; } }')

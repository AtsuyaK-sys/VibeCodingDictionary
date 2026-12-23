from ed2 import ed
ed('40-hill.js', [("'しまの所は、上限より急な坂' : '上限より急な坂は、ありません'", "'しまは、上限より急な坂' : '上限より急な坂はありません'"), ("つまみの下に「しまの所は、上限より急な坂」", "つまみの下に「しまは、上限より急な坂」")])
ed('40-hill.css', [("height:726px;", "height:724px;")])
ed('20-seat.css', [("@media (max-width:300px){ .mx-d-ui-seat .row span{ width:18px; } }", "@media (max-width:300px){ .mx-d-ui-seat .row span{ width:20px; } .mx-d-ui-seat .map{ margin:4px -9px 0; } .mx-d-ui-seat .row{ grid-template-columns:14px repeat(4, minmax(24px, 1fr)) 4px repeat(4, minmax(24px, 1fr)); } .mx-d-ui-seat .stg{ margin-left:14px; } }")])
ed('85-scale.js', [
("</i>本体</th>", "</i>本体（銀）</th>"), ("</i>1枚のインク</th>", "</i>インク1枚（金）</th>"),
("text(tags[i], `${m.k} ${yen(c[i])}円`); st.tw[i] = 0; tags[i].classList.toggle('on', i === w);", "html(tags[i], `${m.k} ${yen(c[i])}円${i === w ? '' : '<i>高い</i>'}`); st.tw[i] = 0;"),
("Bのほうが安くなりました。", "Bのほうが安くなります。"),
("画面に「おもり1枚＝2,000円」と書きます。", "画面に「おもり1枚＝2,000円」と書き、皿の下の金額の札は2つとも同じ色にして、高いほうにだけ「高い」と付けます。"),
])
ed('85-scale.css', [(" .mx-d-ui-scale .tag.on{ background:#f3dfae; color:#10281f; }", " .mx-d-ui-scale .tag i{ margin-left:6px; padding:0 5px; border-radius:3px; background:#f3dfae; color:#10281f; font-style:normal; font-size:12px; }")])
ed('80-guard.js', [
('<b class="lb l2">取り消し</b>`', '<b class="lb l2">取り消しは<br>下のボタン</b><b class="lb io">入</b><b class="lb io">切</b>`'),
("pt(lb[2], NX, 1.3); };", "pt(lb[2], NX, 1.3); const on = spL.x > .5; pt(lb[3], TX + 1.68, -1.75); pt(lb[4], TX + 1.68, .55); lb[3].classList.toggle('on', on); lb[4].classList.toggle('on', !on); };"),
("['レバー', 'ふたが開いている時だけ奥へたおれ、閉じると手前へもどる']", "['レバー', 'ふたが開いている時だけ奥（入）へたおれ、閉じると手前（切）へもどる。横に「入」「切」の札']"),
])
ed('80-guard.css', [("color:#a9adb2; cursor:default; }", "color:#d2d5d8; cursor:default; }"),
("white-space:nowrap; pointer-events:none; }", "line-height:1.35; text-align:center; white-space:nowrap; pointer-events:none; } .mx-d-ui-guard .io{ width:22px; border-radius:4px; line-height:22px; } .mx-d-ui-guard .io.on{ background:#141416; color:#fff; }")])
ed('70-water.js', [
("+ .35 * sin(PI * min(1, o * 1.2)), st.z[i] + o * 5.2)", "+ .35 * sin(PI * min(1, o * 1.2)) + 1.5 * sm(.55, 1, o), st.z[i] + o * 5.2)"),
("html(msg, lines(a, how));", "html(msg, u ? lines(a, how) : lines(a, how, '棚の耐荷重も、確かめてください。'));"),
("手前から棚へ1本0.42秒、", "手前の少し上から棚へ1本0.42秒、"),
])
ed('50-parcel.js', [
("mk.forEach(e => put(e, +e.dataset.c, RZ + .8, .1, nar && [80, 120, 160].includes(+e.dataset.c) ? 19 : 0));", "const on = pclass(S.n); mk.forEach(e => { put(e, +e.dataset.c, RZ + .8); if (nar) e.style.opacity = +e.dataset.c === (on === 160 ? 170 : 160) ? 0 : 1; });   /* スマホでは160と170が重なるので、選ばれていないほうを隠す */"),
])
ed('50-parcel.css', [(".mx-d-ui-parcel .mk{ font-size:12px; }", ".mx-d-ui-parcel .mk{ font-size:12px; padding:0 1px; }")])

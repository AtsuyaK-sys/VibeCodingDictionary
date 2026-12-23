class F:
    def __init__(s,f): s.f=f; s.t=open(f,encoding='utf-8').read()
    def r(s,a,b,n=1):
        assert s.t.count(a)==n,(s.f,s.t.count(a),a[:90]); s.t=s.t.replace(a,b); return s
    def cut(s,a,b,new):
        i=s.t.index(a); j=s.t.index(b,i); s.t=s.t[:i]+new+s.t[j:]; return s
    def w(s): open(s.f,'w',encoding='utf-8').write(s.t)
# ---- 姿勢の球
x=F('50.js')
x.r("球は部屋に対して動かない。見る場所を機体に移すと、球のほうが回って見える","左右：球は部屋に対して傾かない。前後：帯が逆向きに伝えるので、機首を上げると水平線は下がる")
x.cut("  desc:'","  init:","""  desc:'胴を輪切りにした白い機体の中に、空と地面をぬり分けた球が入っています。球は、高速で回るこまにつながっているので、機体が<b>左右に傾いても、いっしょに傾きません</b>。前後の傾きは、しくみで<b>わざと逆向きに伝えます</b>。機首を上げると水平の線が下がり、空が広く見えるので、窓の外の景色と同じ向きに読めます。途中で見る場所を操縦席へ移すと、同じ動きなのに、今度は球と部屋のほうが傾いて見えます。「何を止めて、何を動かして見せるか」は、地図の回転を考える時の手がかりになります。',
""")
x.cut("    const RS = 1.115;","    // 外の枠","""    // 機体の印：球の前にかぶせたガラスに描いてある。短い2本の翼と、中央の点
    const RS = 1.13, mk = new T.MeshStandardMaterial({ color:'#f0601a', roughness:.5, emissive:'#f0601a', emissiveIntensity:.25 }); for (const s of [-1, 1]){ const a0 = 15 * RAD, a1 = 47 * RAD, arc = S.add(new T.TorusGeometry(RS, .036, 12, 28, a1 - a0), mk, K); arc.rotation.x = PI / 2; arc.rotation.z = s > 0 ? PI / 2 - a1 : PI / 2 + a0; const c = S.add(new T.CapsuleGeometry(.036, .09, 6, 12), mk, K); c.position.set(s * Math.sin(a0) * RS, -.05, Math.cos(a0) * RS); } const dot = S.add(new T.SphereGeometry(.05, 20, 14), mk, K); dot.position.z = RS;
    const dome = new T.Mesh(new T.SphereGeometry(1.165, 48, 24, 0, TAU, 0, PI / 2), new T.MeshStandardMaterial({ color:'#ffffff', roughness:.12, transparent:true, opacity:.07, depthWrite:false })); dome.rotation.x = PI / 2; K.add(dome);
""")
x.r("bake(T, K); bake","bake(T, K, [dome]); bake")
x.r("[2.7, 1.45, 8.65]","[2.1, 1.0, 8.9]"); x.r("[2.0, 1.2, 8.9]","[1.7, .95, 9]")
x.r("Gm.rotation.set(pit * RAD, 0, 0);","Gm.rotation.set(pit * RAD, 0, 0); ball.rotation.x = 2 * pit * RAD;      // 機体に対して、機体と同じ角度だけ逆向きに（部屋に対しては2倍）\n     ")
x.r("(nar ? '操縦席から：球が傾く' : '操縦席から：球が傾いて見える')","(nar ? '操縦席から：球が傾く' : '操縦席から：球が傾いて見える')")
x.cut("g.fillText(`${a < 1 ?","g.restore(); };","g.fillText(a < 1 ? '左右は水平' : (roll > 0 ? '右' : '左') + `に ${a}°`, x, nar ? 56 : 66); g.fillText(c < 3 ? '前後はほぼ水平' : pit > 0 ? `機首上げ ${c}°：線が下がり、空が増える` : `機首下げ ${c}°：線が上がり、地面が増える`, x, nar ? 77 : 88); ")
x.r("機体が傾いても球は水平のまま。操縦席","機体が左右に傾いても球は傾かず、機首を上げると水平の線が下がって空が増える。操縦席")
x.r("['球', '部屋に対して一度も回さない。水平線・10度ごとの線']","['球の左右', '部屋に対して回さない（機体から見ると、傾きと逆に回る）'], ['球の前後', '機体に対して、機体と同じ角度だけ逆向き。部屋に対しては、機体の2倍（上に13°なら26°）']")
x.r("伝えたいこと：「球は動いていない。動いているのは機体と、見る人」。","伝えたいこと：「左右に傾いているのは球ではなく機体。どこから見るかで、傾いて見える物が変わる」。")
x.r("球の手前に、球に沿って曲がったオレンジ #f0601a の印（左右の翼と中央の点。機体に固定）","球の前にかぶせた透明なガラスに、オレンジ #f0601a の短い印（左右の翼は、正面から15〜47度の範囲だけ。中央に点。機体に固定）")
x.cut("球には回転を一切かけない。","\n・見せ場","球は左右には一切回さない。前後は、機体の角度の2倍を、機首が上がる向きに球へかける（＝機体から見ると同じ角度だけ逆向き）。こうすると、機首を上げた時に水平線が印より下がり、空が広く見える。本物も、こまの動きを帯や歯車で逆向きに伝えている。球を後ろから支えるしんちゅうの枠は、前後の傾きだけ機体に合わせる。")
x.r("と、いまの角度。言葉は","と、いまの角度、「機首上げ 13°：線が下がり、空が増える」。言葉は")
x.r("ball.rotation.set(0, 0, 0);                 // 球は、部屋に対して回さない","ball.rotation.set(2 * pitch, 0, 0);         // 左右は回さない。前後は逆向きに伝える（機首上げで空が増える）")
x.w()
# ---- 周波数計
x=F('90.js')
x.cut("赤い線は、","針を使わず","赤い線は、目に見えないほど速いゆれをゆっくり直した形です。山より右の片は先に、左の片はあとから動き、<b>山から離れるほど、左と右が逆向き</b>に近づきます。")
x.r("山の左と右で向きが逆になる。","山より右の片は先に、左の片はあとから動き、離れるほど逆向きに近づく。")
x.r("    S.frame = (dt, t) => { g.drawImage(bg, 0, 0, w, h);","    let sl = null, shown = ''; const sync = () => { if (!st || st.m === 1) return; const v = f.toFixed(1); if (v === shown) return; shown = v; sl = sl || el.querySelector('.mx-sl'); if (sl){ st.f = +v; sl.children[1].value = v; sl.children[2].textContent = v + ' Hz'; } };      // 自動の間は、つまみも今の値に合わせる\n    S.frame = (dt, t) => { sync(); g.drawImage(bg, 0, 0, w, h);")
x.r("周波数を自分で決めるつまみを付ける。","周波数を自分で決めるつまみを付け、自動の間も今の値に合わせて動かす。")
x.w()
# ---- 気圧計
x=F('60.js')
x.r("const LOOP = 22, pr = (t) => track([[0, 1008], [4.6, 990], [9.4, 973], [11.4, 973], [15.4, 990], [19.6, 1007], [22, 1008]], mod(t, LOOP),","const LOOP = 26, pr = (t) => track([[0, 1014], [6, 992], [12, 968], [13.6, 968], [19, 992], [24.6, 1014], [26, 1014]], mod(t + 1.6, LOOP),")
x.r("w0 = TAU * 2.1, HOLD = 5.2;","w0 = TAU * 1.9, HOLD = 11;"); x.r("let x = 1012.4,","let x = 1018,"); x.r("old = 1015,","old = 1018,")
x.r("Math.abs(p - x) > 3.9","Math.abs(p - x) > 9"); x.r("wait > .25 && last > 2","wait > .15 && last > 2"); x.r("last < .75 ? .02","last < 1.7 ? .01"); x.r("2 * .13 * w0 * v","2 * .1 * w0 * v",1)
x.r("last < 1.5 ? 'たたくと","last < 1.9 ? 'たたくと")
x.r("lerp(Q.h * .26, Q.h * .45,","lerp(Q.h * .2, Q.h * .335,"); x.r("fy = by - Q.h * .41","fy = by - Q.h * .315")
x.cut(" g.strokeStyle = 'rgba(211,48,28,.8)'; g.lineWidth = 2; g.beginPath(); const ya","\n      g.fillStyle = '#2b1c10'","")
x.r("still:1.05","still:.62")
x.r("1秒に2.1回ゆれるばね、減衰 0.13。たたいてから3〜4回ゆれて止まる","1秒に1.9回ゆれるばね、減衰 0.1。たたいてから3回ほどゆれて止まる")
x.r("差が 5.2hPa になるまで動かない。たたくと0.75秒だけ","差が 11hPa になるまで動かない（飛ぶ所を見せるための誇張）。自動では 9hPa ずれたらたたく。たたくと1.7秒だけ")
x.r("1008 → 973 → 1008hPa を22秒で","1014 → 968 → 1014hPa を26秒で")
x.r("気圧は22秒で 1008→973→1008。","気圧は26秒で 1014→968→1014。始まりは、下がり始めた所から。"); x.r("（1秒に2.1回・減衰0.13）","（1秒に1.9回・減衰0.1）"); x.r("差が5.2hPaより","差が11hPaより"); x.r("たたく：0.75秒だけ","たたく：1.7秒だけ"); x.r("行き過ぎ、3〜4回ゆれて","20度以上行き過ぎ、3回ほどゆれて"); x.r("差がたまると自動でたたく。","差が9hPaたまると自動でたたく（針が約30度飛ぶ）。")
x.r("w0 * w0 * 5.2 * friction","w0 * w0 * 11 * friction"); x.r("2 * .13 * w0 * speed","2 * .1 * w0 * speed"); x.r("sinceTap < .75 ? .02","sinceTap < 1.7 ? .01")
x.w()
# ---- 潮
x=F('40.js')
i=x.t.index("      g.font = `700 12px ${FONT}`; C.forEach((c, i) => { const up = i % 2, x = xs[i] + rp * 2"); j=x.t.index(" };\n",i)
lab=x.t[i:j]; x.t=x.t[:i].rstrip('\n')+x.t[j:]
lab=lab.replace("x = xs[i] + rp * 2,","x = xs[i] + rp * 2 - (nar && i === 3 ? 6 : 0),").replace("W = nar ? 38 : 50","W = nar ? Math.min(38, rp * 2 - 6) : 50")
x.r("      // 輪・ヨーク・滑車","      // 名札（糸より先に描く）\n"+lab+"\n      // 輪・ヨーク・滑車"); x.w()
# ---- 地震計
x=F('20.js')
x.r("      c.fillStyle = 'rgba(210,190,150,.4)'; c.fillRect(0, PY * .5, PX, 2); };","    };")
x.r("target:[0, 1.8, 0], fov:26,","target:[0, el.clientWidth < 600 ? 1.8 : 2, 0], fov:el.clientWidth < 600 ? 26 : 30.5,")
x.t=x.t.replace("「P波が着いた」「S波が着いた」","「P波：小さく、速い」「S波：大きくゆれる」"); x.w()
# ---- ブラウン管
x=F('30.js')
x.r("Math.exp(-dt / .09)","Math.exp(-dt / .2)"); x.r("'#7fb4ff', Math.min(1, pow * 1.6), [[13, .1], [6, .3], [2.6, 1]]","'#4f8dff', Math.min(1, pow * 2.2), [[17, .12], [8, .34], [3.6, 1]]"); x.r("pow, [[9, .05], [4.6, .16], [2.2, .75]]","pow * (f > 3 ? .7 : 1), [[9, .05], [4.6, .16], [2.2, .75]]")
x.r("青は0.09秒、","青は0.2秒、"); x.w()
# ---- レーダー
x=F('80.js')
x.r("-.97, 21, .2, 1]","-.97, 14, .145, 1]")
for a,b in [(".98, 27, .3,",".98, 17, .3,"),("-.92, 33, .42,","-.92, 20, .42,"),("-.15, 30, .3,","-.15, 19, .3,"),("-.1, 25, .45,","-.1, 16, .45,"),(".2, 31, .55,",".2, 19, .55,")]: x.r(a,b)
x.r("rr() < .3 *","rr() < .13 *"); x.r("s.k * 1.5 *","s.k * 1.9 *")
x.r("for (const s of now){ if (s.k < .05) continue; const da","for (let j = 0; j < now.length; j++){ const s = now[j]; if (s.k < .05) continue; const da")
x.r("      const lo = mod(a0, TAU), sp = sw - a0;","      const lo = mod(a0, TAU), sp = sw - a0; now.forEach((s, i) => { if (mod(s.a - lo, TAU) <= sp) ships[i].e = s.k > .3 ? pos(ships[i], tm) : null; });      // 線が通った時の場所")
x.r("hid = lit(x, y) < .3; g.strokeStyle = paper; boat","hid = lit(x, y) < .3; g.strokeStyle = paper; if (s.e && Math.hypot(s.e[0] - x, s.e[1] - y) < .7){ g.setLineDash([2, 4]); g.beginPath(); g.moveTo(cx + s.e[0] * R, cy + s.e[1] * R); g.lineTo(cx + x * R, cy + y * R); g.stroke(); g.setLineDash([]); } boat")
x.r("nar ? '小さい点ほど、古い姿' : '画面に写った姿（小さいほど古い）'","nar ? '写った姿（少し前の場所）' : '写った姿。少し前の場所'")
x.r("橙の点は前に線が通った時の場所なので、輪郭から少しおくれる。","橙の点は前に線が通った時の場所なので、輪郭からおくれる。その間を細い点線で結び、進んだ分を見せる。"); x.w()

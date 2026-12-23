from ed2 import ed
ed('20-seat.js', [
("html(msg, lines(a, why, tn));", "html(msg, st.fly ? lines('席へ移っています。') : lines(a, why, tn));"),
("S.go('fly', ms ?? clamp(700 + d * 190, 700, 2000), (k) => { cam.lerpVectors(from, to, k); cam.y += up * sin(PI * k); R.tgt.y = lerp(y0, y1, k); }, { ease:ease.inOutSine }); S.set(); };",
 "S.go('fly', ms ?? clamp(700 + d * 190, 700, 2000), (k) => { cam.lerpVectors(from, to, k); cam.y += up * sin(PI * k); R.tgt.y = lerp(y0, y1, k); }, { ease:ease.inOutSine, done:() => { st.fly = false; read(); } }); S.set(); };"),
("const choose = (i, ms) => { st.i = i; rs[i].checked = true; S.say(read()); move(ms); };", "const choose = (i, ms) => { st.i = i; st.fly = true; rs[i].checked = true; S.say(read()); move(ms); };   // 「何%見える」は、絵がその席に着いてから出す"),
("st.k = +ey.find(x => x.checked).value; S.say(read()); move(500); }));", "st.k = +ey.find(x => x.checked).value; st.fly = true; S.say(read()); move(500); }));"),
("S.stop('fly'); st.i = 35; st.k = 0;", "S.stop('fly'); st.fly = false; st.i = 35; st.k = 0;"),
("ey[1].checked = true; st.k = 1; read(); move(500);", "ey[1].checked = true; st.k = 1; st.fly = true; read(); move(500);"),
("前のほうのB〜D列より、段の高いG・H列のほうが全体によく見える、という事が選ぶ前に分かります。いちばん前のA列は", "おとなの時は、前のほうのB〜D列より、段の高いG・H列のほうが全体によく見えます。「子ども」に切り替えると、A列のほかは、どの列も前の人の頭や手すりにかくれやすくなります。どの席がその人に合うかが、選ぶ前に分かります。いちばん前のA列は"),
("遠いほど、弧をえがいて高く上がる'", "遠いほど、弧をえがいて高く上がる。「何%見える」の文は、着いてから出す'"),
("遠い席ほど長く、高く。", "遠い席ほど長く、高く。移っている間は「席へ移っています。」とだけ出し、見える割合の文は着いてから出します（絵と数字をずらさない）。"),
])

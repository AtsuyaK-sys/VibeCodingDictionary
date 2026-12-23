from ed2 import ed
ed('10-sofa.js',[
("(XR - 1.62) / 2, -.075, (ZR - 1.62) / 2);","(XR - 1.62) / 2, -.075, (ZR - 1.62) / 2);\n  const land = R.add(rbox(S, 2.9, .15, 2.1, .02), fl); land.visible = false;   // 廊下の入口の外の床。入らない大きさの時だけ、ここに止める"),
("if (!o.enter) return { x:XR + .18 - o.a / 2 - u * .5, z:-st.w / 2, t:0 };","if (!o.enter) return { x:XR + .02 + max(o.a / 2, st.L / 2 * cos(st.phi) + HT / 2 * sin(st.phi)) + u * .45, z:-st.w / 2, t:0 };"),
("st.u = 0; if (!o.enter){ S.go('run', 900, (k) => { st.u = .22 * sin(PI * k) * (1 - k); }, { ease:ease.linear }); S.set(); return; }","st.u = 0; if (!o.enter){ S.go('run', 1500, (k) => { st.u = k < .6 ? 1.4 * (1 - k / .6) ** 2 : .16 * sin(PI * (k - .6) / .4) * (1 - k); }, { ease:ease.linear }); S.set(); return; }"),
("const st = { L:1.8,","const st = { pan:0, L:1.8,"),
("return a !== st.phi || b !== st.yaw; };","const g = st.pan, h = st.o.enter ? 0 : 1; st.pan = abs(g - h) < .003 ? h : damp(g, h, 6, dt); return a !== st.phi || b !== st.yaw || g !== st.pan; };"),
("const f0 = R.fov, y0 = R.tgt.y;","const f0 = R.fov, y0 = R.tgt.y, x0 = R.tgt.x, p0 = R.pos.x;"),
("R.tgt.y = y0 + .5 * rk + .45 * e; }","R.tgt.y = y0 + .5 * rk + .45 * e; const g = st.pan; R.tgt.x = x0 + 1.75 * g; R.pos.x = p0 + 1.75 * g; R.fov *= 1 + (R.nar ? .22 : .12) * g; land.visible = !o.enter; land.position.set(XR + 1.45, -.0752, -w / 2); }"),
("hot = !o.ok && on && abs(st.u - probe()) < .02;","stop = !o.enter && !(st.up && !st.rise) && st.u < .02, here = abs(st.u - probe()) < .02, hot = !o.ok && on && here;"),
("    const C = R.at(0, H, 0),","    if (stop) for (const c of [0, -w]){ const p = P2(XR, .4, c); v += `<circle cx=\"${p[0]}\" cy=\"${p[1]}\" r=\"9\"/>`; }\n    const C = R.at(0, H, 0),"),
(": gap < .01 ? '1cm未満' : `すき間 ${cm(gap)}cm`)",": here ? (gap < .01 ? '1cm未満' : `すき間 ${cm(gap)}cm`) : `この場所は ${cm(gap)}cm`)"),
("足りない時は、内がわの角に当たる角度を計算してそこで止め、小さくはね返し、当たった3か所に赤い丸を付けます。","足りない時は、内がわの角に当たる角度を計算してそこで止め、小さくはね返し、当たった3か所に赤い丸を付けます。短い辺が廊下の幅より大きい時は、中に入れず、入口の外の床で止めて、入口の両がわの壁の端に赤い丸を付けます（壁を突き抜けさせない）。"),
("つかえる時は、角で小さくはね返る'","つかえる時は、角で小さくはね返る。廊下の幅より大きい時は、入口の手前で止まる'"),
])

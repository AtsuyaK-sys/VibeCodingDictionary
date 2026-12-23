from ed2 import ed
p = '30-train.js'
p = '40-hill.js'
ed(p, [
("${slider('lim', '通れる坂の上限', 3, 20, 1, 12)}", "${slider('lim', '通れる坂の上限', 3, 20, 1, 12)}<p class=\"lg\"><i></i><span></span></p>"),
("tags = $$(S.box, '.tag');", "tags = $$(S.box, '.tag'), lg = $(S.box, '.lg');"),
("LH = .17,", "LH = .24,"),
("高さは縦に約4倍へ強調", "高さは縦に6倍へ強調"),
("fov:21, pos:[3.0, 12.6, 20.2], tgt:[0, .1, .12], shift:[.165, .01], nar:{ fov:20.6 * max(1, 1.24 / S.v.asp), pos:[2.0, 17, 18.6], tgt:[.05, .5, .2], shift:[0, .015], vig:.05 }", "fov:21, pos:[2.2, 16.4, 17.6], tgt:[0, .55, .1], shift:[.165, 0], nar:{ fov:20.6 * max(1, 1.24 / S.v.asp), pos:[1.8, 17.6, 17.2], tgt:[.05, .6, .1], shift:[0, 0], vig:.05 }"),
("at:[-9.6, 4.3, 2.6]", "at:[-9.4, 4.9, 3.2]"),
("通れない急な所は、赤い横線にする", "通れない急な所は、黄と黒のしまの太い帯にする"),
("c.lineWidth = 36; c.stroke(); }", "c.lineWidth = 48; c.stroke(); }"),
("c.lineWidth = 24; c.stroke(); }", "c.lineWidth = 34; c.stroke(); }"),
("""for (let i = 2; i < n - 1; i += 4) if (bad[i]){ const [x0, z0] = e.p[i - 1], [x1, z1] = e.p[i + 1], l = hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l * .1, nz = (x1 - x0) / l * .1, [x, z] = e.p[i]; c.strokeStyle = 'rgba(150,22,18,1)'; c.lineWidth = 8; line([[x - nx, z - nz], [x + nx, z + nz]]); c.stroke(); } }""",
 """const sd = (i, w) => { i = clamp(i, 0, n); const a = e.p[max(0, i - 1)], b = e.p[min(n, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]); return [e.p[i][0] - (b[1] - a[1]) / l * w, e.p[i][1] + (b[0] - a[0]) / l * w]; };
      for (let i = 0; i <= n; i++) if (bad[i]){ let j = i; while (j < n && bad[j + 1]) j++; line(e.p.slice(i, j + 1)); c.strokeStyle = 'rgba(22,20,16,1)'; c.lineWidth = 76; c.stroke(); c.fillStyle = 'rgba(255,205,20,1)'; for (let k = i + 1; k + 9 <= j; k += 10){ line([sd(k + 4, .155), sd(k + 9, .155), sd(k + 5, -.155), sd(k, -.155)]); c.closePath(); c.fill(); } i = j; } }"""),
("hs.length < 34;", "hs.length < 22;"), ("if (ok(x, z, .24) && far(x, z) < .55", "if (ok(x, z, .34) && far(x, z) < .6"),
("ts.length < 120;", "ts.length < 44;"), ("if (ok(x, z, .27) && k > .0", "if (ok(x, z, .42) && k > .0"),
("細い紺の糸で、いつも残しておく", "紺の糸で、いつも残しておく"),
("over(hillH(x, z)) + .03, z]), .03, 220, 8)", "over(hillH(x, z)) + .05, z]), .048, 220, 8)"),
("over(hillH(x, z)) + .035, z]); cur.geometry = tube(T, v, .037, N, M);", "over(hillH(x, z)) + .055, z]); cur.geometry = tube(T, v, .064, N, M);"),
("SphereGeometry(.085, 20, 14)", "SphereGeometry(.12, 20, 14)"),
("const read = () => {", """// 道の区間をつなぎ、1mおきの点と高さ、いちばん急な所をまとめる
  const join = (r) => { const P = [], H = []; for (const [i, fw] of r){ const e = E[i], p = fw ? e.p : [...e.p].reverse(), h = fw ? e.h : [...e.h].reverse(); if (P.length){ P.pop(); H.pop(); } P.push(...p); H.push(...h); } let hi = 0, at = 0; for (let i = 0; i + 20 < H.length; i++){ const g = abs(H[i + 20] - H[i]) / 20 * 100; if (g > hi){ hi = g; at = i + 10; } } return { P, H, at, hot:max(...r.map(([i]) => E[i].max)), len:r.reduce((a, [i]) => a + E[i].len, 0) }; };
  const read = () => {"""),
("if (key !== st.key){ st.key = key; const P = [], H = []; if (r) for (const [i, fw] of r){ const e = E[i], p = fw ? e.p : [...e.p].reverse(), h = fw ? e.h : [...e.h].reverse(); if (P.length){ P.pop(); H.pop(); } P.push(...p); H.push(...h); } let up = 0; for (let i = 1; i < H.length; i++) up += max(0, H[i] - H[i - 1]); let hot = 0, hi = 0; if (r){ hot = max(...r.map(([i]) => E[i].max)); for (let i = 0; i + 20 < H.length; i++){ const g = abs(H[i + 20] - H[i]) / 20 * 100; if (g > hi){ hi = g; st.at = i + 10; } } }\n      Object.assign(st, { r, P, H, up, hot, len:r ? r.reduce((a, [i]) => a + E[i].len, 0) : 0 });",
 "if (key !== st.key){ st.key = key; const J = join(r || route(E, need(f, t), f, t)), { P, H } = J; let up = 0; for (let i = 1; i < H.length; i++) up += max(0, H[i] - H[i - 1]);   // 行ける道が無い時は、上限を最小限だけ広げた時の道を、断面図と札で見せる\n      Object.assign(st, J, { r, up });"),
("x = (i) => (i / L * 292).toFixed(1), y = (v) => (84 - v * 2.75).toFixed(1); if (r){ const d", "x = (i) => (i / L * 292).toFixed(1), y = (v) => (84 - v * 2.75).toFixed(1); { const d"),
("pf.style.visibility = r ? '' : 'hidden';", "text($(pf, '.pt'), r ? '高さの変わり方' : `${need(f, t)}%まで広げた時の道`);"),
("text(tags[2], s ? `${S.small ? '' : 'いちばん'}急 ${st.hot.toFixed(1)}%` : '');", "text(tags[2], s ? `${S.small ? '' : 'いちばん'}急 ${st.hot.toFixed(1)}%` : `${st.hot.toFixed(1)}%で通れない`); { const b = E.some(e => e.max > lim); lg.classList.toggle('no', !b); text(lg.lastChild, b ? 'しまの所は、上限より急な坂' : '上限より急な坂は、ありません'); }"),
("if (st.r){ const p = st.P[st.at]; pos(tags[2], p[0], pin(...p) + .16, p[1], sm(.85, 1, st.show)); } else tags[2].style.opacity = 0; };", "{ const p = st.P[st.at]; pos(tags[2], p[0], pin(...p) + .18, p[1], sm(.85, 1, st.show)); } };"),
("通れなくなった道に赤い横線が入り、糸が", "上限より急な所が黄と黒のしまの帯になり、糸が"),
("['縦の強調', '見やすいように、高さだけ約4倍']", "['縦の強調', '急な所が見て分かるように、高さだけ6倍'], ['通れない所', '上限より急な区間を、道より太い黄と黒のしまの帯にする。幅は19m分']"),
("'半径1.9m分の管。", "'半径3.2m分の管。"),
("を、細い紺の糸で残す'", "を、紺の糸で残す'"),
("（高さの角度は約23度）", "（高さの角度は約26度）"),
("そのまま線にする。10mと20mの線、終わりに長さを書く'", "そのまま線にする。10mと20mの線、終わりに長さを書く。行ける道が無い時は、上限を最小限だけ広げた時の道を出す'"),
("高さは見やすいように約4倍にします。", "高さは、急な所が見て分かるように6倍にします。"),
("白い小さな家と深緑の丸い木、糸だけを赤にしてください。", "白い小さな家と深緑の丸い木は、道を隠さないように少なめにし、糸だけを赤にしてください。"),
("手前の少し低い所（見下ろす角度は約32度）から見ます。", "手前の上（見下ろす角度は約42度）から、丘を画面いっぱいに見ます。"),
("使えない急な所には、道の上に赤い横線を入れます。", "使えない急な所は、道より太い黄と黒のしまの帯にし、つまみの下に「しまの所は、上限より急な坂」と書きます。"),
("線を消して「何%まで広げると行けるか」を文で伝えます。", "線を消して「何%まで広げると行けるか」を文で伝え、その道の断面図と、通れない坂の場所の札（「6.4%で通れない」）を出します。"),
("いちばん近い道を、細い紺の糸と", "いちばん近い道を、紺の糸と"),
])
ed('40-hill.css', [
(".mx-d-ui-hill .prof{ display:block; width:100%; margin-top:14px;", ".mx-d-ui-hill .lg{ display:flex; align-items:center; gap:8px; margin:0 0 8px; font-size:13px; line-height:18px; } .mx-d-ui-hill .lg i{ flex:none; width:34px; height:12px; border-radius:2px; background:repeating-linear-gradient(115deg, #ffcd14 0 5px, #16140f 5px 10px); } .mx-d-ui-hill .lg.no i{ background:#fff6e2; box-shadow:inset 0 0 0 2px #56301a; }\n.mx-d-ui-hill .prof{ display:block; width:100%; margin-top:14px;"),
("height:704px;", "height:730px;"), ("height:700px;", "height:726px;"),
])

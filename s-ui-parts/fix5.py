def ed(p, L):
    s = open(p, encoding='utf8').read()
    for a, b in L:
        assert a in s, (p, a[:80])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf8').write(s)

# 無線：2つの繰り返しを1つに（結果は同じ式）、色のもとは3コマに分けて作り直す、壁は先に描いておく
ed('30-wifi.js', [
 ("const { W, H } = ROOM, N = W * H, u = new Float32Array(N), p = new Float32Array(N), rms", "const { W, H } = ROOM, N = W * H, rms"),
 ("keep = new Float32Array(N); let t = 0;", "keep = new Float32Array(N); let t = 0, u = new Float32Array(N), p = new Float32Array(N);"),
 ("return { u, rms, clear()", "return { get u(){ return u; }, rms, clear()"),
 ("p[i] = 2 * u[i] - p[i] + .25 * (u[i - 1] + u[i + 1] + u[i - W] + u[i + W] - 4 * u[i]); }\n      for (let i = 0; i < N; i++){ const a = u[i]; u[i] = p[i] * keep[i]; p[i] = a * keep[i]; rms[i] += (u[i] * u[i] - rms[i]) * .012; }",
  "{ const k = keep[i], v = k * (u[i] - k * p[i] + .25 * (u[i - 1] + u[i + 1] + u[i - W] + u[i + W])); p[i] = v; rms[i] += (v * v - rms[i]) * .012; } }\n      const q = u; u = p; p = q;"),
 ("  function paint(){ const d = im.data, N = ROOM.W * ROOM.H; for (let i = 0; i < N; i++){ const r = F.rms[i], L = clamp((10 * Math.log10(r + 1e-9) + 48) / 34), w = F.u[i] / (Math.sqrt(2 * r) + .003), c = w * (.22 + .5 * L); for (let k = 0; k < 3; k++){ const b = L < .5 ? lerp(P0[k], P1[k], L * 2) : lerp(P1[k], P2[k], L * 2 - 1); d[i * 4 + k] = c > 0 ? b + (255 - b) * Math.min(.85, c) : b * (1 + Math.max(-.55, c * .8)); } d[i * 4 + 3] = 255; } oc.putImageData(im, 0, 0); }",
  """  // 届いた強さの色はゆっくり変わるので、3コマに分けて作り直す。波の山と谷は毎コマ重ねる
  const N = ROOM.W * ROOM.H, base = new Float32Array(N * 3), gain = new Float32Array(N); let turn = 0; im.data.fill(255);
  function tint(from, by){ const r2 = F.rms; for (let i = from; i < N; i += by){ const r = r2[i], L = clamp((10 * Math.log10(r + 1e-9) + 48) / 34), hi = L >= .5, q = hi ? L * 2 - 1 : L * 2, A = hi ? P1 : P0, B = hi ? P2 : P1, o = i * 3; gain[i] = (.22 + .5 * L) / (Math.sqrt(2 * r) + .003); base[o] = A[0] + (B[0] - A[0]) * q; base[o + 1] = A[1] + (B[1] - A[1]) * q; base[o + 2] = A[2] + (B[2] - A[2]) * q; } }
  function paint(){ const d = im.data, u = F.u; for (let i = 0, o = 0, e = 0; i < N; i++, o += 3, e += 4){ const c = u[i] * gain[i]; if (c > 0){ const m = c > .85 ? .85 : c, n = 1 - m, w = 255 * m; d[e] = base[o] * n + w; d[e + 1] = base[o + 1] * n + w; d[e + 2] = base[o + 2] * n + w; } else { const m = c < -.6875 ? .45 : 1 + c * .8; d[e] = base[o] * m; d[e + 1] = base[o + 1] * m; d[e + 2] = base[o + 2] * m; } } oc.putImageData(im, 0, 0); }"""),
 ("F.step(st.s, st.wait > 2.9 ? 1 : 2);", "F.step(st.s, st.wait > 2.9 ? 1 : 2); tint(turn = (turn + 1) % 3, 3);"),
 ("F.clear(); st.lag = .42; go(); }", "F.clear(); tint(0, 1); st.lag = .42; go(); }"),
 ("if (st.s === 0){ F.clear(); go(); }", "if (st.s === 0){ F.clear(); tint(0, 1); go(); }"),
 ("st.wait = 4.8; F.step(0, 34); result();", "st.wait = 4.8; F.step(0, 34); tint(0, 1); result();"),
 ("g.drawImage(off, 0, 0);\n    for (const [x, y, w, h, k] of ROOM.walls){", "g.drawImage(off, 0, 0); g.restore(); g.drawImage(wall, 0, 0, W, H); g.save(); g.translate(ox, oy); g.scale(sc, sc);\n"),
])
s = open('30-wifi.js', encoding='utf8').read()
i = s.index("g.scale(sc, sc);\n") + len("g.scale(sc, sc);\n"); j = s.index("\n", i)
walls = s[i:j]; s = s[:i] + s[j + 1:]
s = s.replace("  S.draw = () => { paint(); g.clearRect", "  const wall = layer(W, H, (g) => { g.translate(ox, oy); g.scale(sc, sc); for (const [x, y, w, h, k] of ROOM.walls){" + walls + " });\n  S.draw = () => { paint(); g.clearRect")
open('30-wifi.js', 'w', encoding='utf8').write(s)

ed('90-chores.js', [("run.textContent = st.run ? '日を止める' : '日を進める';", "run.textContent = S.rm ? '次の日へ' : st.run ? '日を止める' : '日を進める';"), (" if (S.rm) run.textContent = '次の日へ';", "")])

# 記録紙：数え直しは決まりが変わった時だけ。線の点は先に計算
ed('70-chart.js', [
 ("  const ringing = () => { const m = Math.floor(st.now) % 1440; return alarms(st.hs, st.gs)", "  let key = '', kept = []; const cur = () => { const k = st.hs + '|' + st.gs; if (k !== key){ key = k; kept = alarms(st.hs, st.gs); } return kept; }, XY = COOL.map((t, m) => [rad(t) * Math.cos(ang(m)), rad(t) * Math.sin(ang(m))]);\n  const ringing = () => { const m = Math.floor(st.now) % 1440; return cur()"),
 ("for (const [a, b] of alarms(st.hs, st.gs)){", "for (const [a, b] of cur()){"),
 ("m++){ const x = rad(COOL[m]); g.lineTo(x * Math.cos(ang(m)), x * Math.sin(ang(m))); }", "m++) g.lineTo(XY[m][0], XY[m][1]);"),
])

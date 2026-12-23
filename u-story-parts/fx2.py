import io
def rd(f): return io.open(f, encoding='utf-8', newline='').read()
def wr(f, s): io.open(f, 'w', encoding='utf-8', newline='').write(s)
def ed(f, pairs):
    s = rd(f)
    for a, b in pairs:
        assert s.count(a) == 1, (f, s.count(a), a[:70])
        s = s.replace(a, b)
    wr(f, s)
def cut(f, a, b, new):
    s = rd(f); assert s.count(a) == 1, (f, a[:50], s.count(a)); i = s.index(a); j = s.index(b, i); wr(f, s[:i] + new + s[j:])
J = '80-hitotsubu.js'
ed(J, [
 ("names:[[0, '茶わんに残ったひと粒'], [2, '茶わん'], [3.4, '家族の食卓'], [5.2, '家'], [6.6, '田んぼ。夏'], [8, '秋になる'], [9.6, '稲穂'], [11.4, '同じひと粒'], [12.6, '食べおわった茶わん']]",
  "names:[[0, '茶わんに残ったひと粒'], [2, '茶わん'], [3.4, '家族の食卓'], [5.2, '家'], [6.6, '雪の田んぼ'], [8, '去年の秋の田んぼ'], [9.6, '稲穂'], [11, 'もみから出たひと粒'], [12.2, '茶わんの、ひと粒'], [13.3, 'からになった茶わん']]"),
 ('家のまわりは、ぜんぶ田んぼ。', '家のまわりは、雪の田んぼ。'), ('ひと夏、待って、', '去年の秋まで、もどすと、'), ('ここから来た、ひと粒だった。', 'ここで実った、ひと粒だった。'),
 ("g.ellipse(-40, -36, 62, 13, -.12, 0, TAU); g.fill();", "g.ellipse(-40, -40, 58, 9, -.1, 0, TAU); g.fill(); g.strokeStyle = 'rgba(176,160,120,.34)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-134, 2); g.bezierCurveTo(-70, -22, 40, -24, 112, -12); g.moveTo(-124, 34); g.bezierCurveTo(-60, 22, 40, 22, 122, 24); g.stroke();"),
 ("wan(590, -150); wan(60, -560); wan(-590, -150); shiru(232, 60); shiru(-168, -560);", "wan(562, -130); wan(60, -470); wan(-562, -130); shiru(250, 70); shiru(-168, -510);"),
 # 雪の田んぼ → 金色
 ("const michi = (g, k) => { g.fillStyle = mixC('#c9b37c', '#cdaa66', k);", "const michi = (g, k) => { const yuki = 1 - sm(.1, .8, k); g.save(); g.rotate(-.15); g.fillStyle = mixC('#c3c4bd', '#b98f45', k);"),
 ("g.fillStyle = mixC(s < .5 ? C.wak : C.wak2, s < .5 ? C.kin : C.kin2, clamp(k * 1.5 - u * .5));", "g.fillStyle = mixC(s < .5 ? '#f5f7f5' : '#e6ecee', s < .5 ? C.kin : C.kin2, clamp(k * 1.5 - u * .5));"),
 ("g.strokeStyle = mixC('#5d8a26', '#b57f1c', clamp(k * 1.5 - u * .5));", "g.strokeStyle = mixC('#b9b49c', '#b57f1c', clamp(k * 1.5 - u * .5)); g.setLineDash(k < .5 ? [16, 26] : []);"),
 ("g.globalAlpha /= .5; }", "g.setLineDash([]); g.globalAlpha /= .5; }"),
 ("g.strokeStyle = '#e9dcb4'; g.lineWidth = 40;", "g.strokeStyle = mixC('#d8d6cc', '#e9dcb4', k); g.lineWidth = 40;"),
 ("g.moveTo(-3600, -476); g.lineTo(3600, -476); g.stroke();", "g.moveTo(-3600, -476); g.lineTo(3600, -476); g.stroke(); g.restore(); if (yuki > 0){ g.save(); g.globalAlpha *= yuki; g.fillStyle = '#9aa3a6'; for (let i = 0; i < 11; i++){ g.beginPath(); g.ellipse(-30 + 20 * sin(i * .7) + (i % 2 ? 16 : -16), 420 + i * 62, 11, 18, .2, 0, TAU); g.fill(); } g.restore(); }"),
 ("rr(g, -560, -390, 1160, 780, 60, '#d8c892');", "rr(g, -560, -390, 1160, 780, 60, mixC('#f1f3f0', '#d8c892', k));"),
 ("circ(g, x - s * .25, y - s * .25, s * .55, '#57874a'); }", "circ(g, x - s * .25, y - s * .25, s * .55, '#57874a'); if (yuki > 0){ g.save(); g.globalAlpha *= yuki; circ(g, x - s * .14, y - s * .18, s * .74, '#fbfcfa'); g.restore(); } }"),
 ("const yane = (g, ro) => { if (ro < 1){", "const yane = (g, ro, yu = 0) => { if (ro < 1){"),
 ("g.clip(); yane(g, 1); g.restore(); } return; }", "g.clip(); yane(g, 1, yu); g.restore(); } return; }"),
 ("g.fillStyle = '#2e363e'; g.fillRect(-3560, -130, 7120, 260);", "if (yu > 0){ g.save(); g.globalAlpha *= yu; g.fillStyle = '#f7f9f8'; g.fillRect(-3500, -2600, 7000, 2470); g.fillStyle = '#dfe6ea'; g.fillRect(-3500, 130, 7000, 2300); g.fillStyle = '#c4ced4'; for (let i = 0; i < 9; i++) g.fillRect(-3100 + i * 760, 2100 + 160 * sin(i * 2), 420, 360); g.restore(); } g.fillStyle = '#2e363e'; g.fillRect(-3560, -130, 7120, 260);"),
 ("yane(g, ro)); if (dive", "yane(g, ro)); if (dive") if False else ("(g) => yane(g, ro));", "(g) => yane(g, ro, 1 - sm(.1, .8, k)));"),
 ("[[0, 0], [1.1, 0], [2.5, -1.75], [3.7, -2.95]", "[[0, -.3], [1.1, -.3], [2.5, -1.75], [3.7, -2.95]"),
 ("[[0, 0], [1.1, 0], [2.5, -1.75], [3.9, -3.5]", "[[0, -.3], [1.1, -.3], [2.5, -1.75], [3.9, -3.5]"),
 ("W0 = [[-1, 2], [3.7, 5.2], [6.5, 7.9], [8.2, 9.3], [10.1, 11.9], [12.9, 99]]", "W0 = [[-1, 2], [3.7, 5.2], [6, 7.4], [7.6, 9.3], [10, 11.7], [13.2, 99]]"),
 ("if (ro < 1 && T > 1.1) at(g, e * T1 * .5, (g) => { heya(g); }); if (ro < 1 && T > 1.1) at(g, e * T1, (g) => shoku(g));", "if (ro < 1){ at(g, e * T1 * .5, (g) => heya(g)); at(g, e * T1, (g) => shoku(g)); }"),
 ("k = sm(7.4, 8.9, T), dive = pr(T, 9, .9, ease.inCubic), up = T >= 9.9, mus = sm(10.9, 11.5, T), red = pr(T, 11.3, .7, ease.inOutCubic), back = pr(T, 12.1, 1.1, ease.inOutCubic),", "k = sm(7.4, 8.8, T), dive = pr(T, 9, .9, ease.inCubic), up = T >= 9.9, mus = sm(10.6, 11.25, T), inn = pr(T, 11.45, .5, ease.inCubic), back = pr(T, 11.95, .75, ease.outCubic),"),
])
cut(J, "/* 茶わん（上から）。", "const hashi =", """/* 茶わん。単位：口の半径 1000。ひと粒のある底が (0, 0)。少し手前から見下ろすので、口は上へずれ、手前に胴の十草（たてじま）と高台が見える */
    const owan = (g) => { g.fillStyle = 'rgba(60,30,10,.28)'; g.beginPath(); g.ellipse(90, 520, 900, 400, 0, 0, TAU); g.fill();
      g.fillStyle = '#d9c7a2'; g.beginPath(); g.moveTo(-430, 640); g.lineTo(-400, 800); g.quadraticCurveTo(0, 900, 400, 800); g.lineTo(430, 640); g.fill(); g.fillStyle = 'rgba(90,50,20,.35)'; g.beginPath(); g.moveTo(-430, 660); g.quadraticCurveTo(0, 790, 430, 660); g.lineTo(424, 720); g.quadraticCurveTo(0, 850, -424, 720); g.fill();
      const body = () => { g.beginPath(); g.moveTo(-1000, -420); g.bezierCurveTo(-990, 180, -760, 560, -440, 680); g.quadraticCurveTo(0, 800, 440, 680); g.bezierCurveTo(760, 560, 990, 180, 1000, -420); g.closePath(); }; body(); g.fillStyle = '#fbf2de'; g.fill(); g.save(); body(); g.clip(); g.strokeStyle = C.shu; for (let i = -9; i <= 9; i++){ const a = i / 9 * 1.45; g.lineWidth = 16 + 34 * cos(a); g.beginPath(); g.moveTo(sin(a) * 1000, -420 + cos(a) * 820); g.quadraticCurveTo(sin(a) * 860, 120 + cos(a) * 480, sin(a) * 440, 640 + cos(a) * 110); g.stroke(); } const q = g.createLinearGradient(-1000, 0, 1000, 0); q.addColorStop(0, 'rgba(90,40,10,.05)'); q.addColorStop(.6, 'rgba(90,40,10,0)'); q.addColorStop(1, 'rgba(90,40,10,.42)'); g.fillStyle = q; g.fillRect(-1000, -500, 2000, 1400); g.restore();
      const el = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); }; el(0, -420, 1000, 860, '#c9b48a'); el(0, -432, 992, 848, '#fff6e2'); el(0, -420, 930, 796, '#97200f');
      g.save(); g.beginPath(); g.ellipse(0, -420, 930, 796, 0, 0, TAU); g.clip(); const d = g.createRadialGradient(40, 10, 260, 40, -180, 1040); d.addColorStop(0, '#cf3823'); d.addColorStop(.42, C.shu); d.addColorStop(.75, '#ab2716'); d.addColorStop(1, '#7c150b'); el(150, -300, 960, 800, d); el(0, 14, 372, 268, '#a82315'); el(0, 20, 362, 256, '#d6432d'); g.strokeStyle = 'rgba(255,220,200,.5)'; g.lineWidth = 24; g.lineCap = 'round'; g.beginPath(); g.ellipse(20, -400, 800, 660, 0, .35, 1.05); g.stroke(); g.restore(); };
    """)
cut(J, "} else { const s0 = lerp(.26, 1,", "g.restore();\r\n      say(ps", """} else if (back <= 0){ /* 稲穂。まん中のもみが上下に開き、白い粒が出る。そのまま粒へ寄り、画面が粒の白だけになる */
        const s0 = lerp(.26, 1, pr(T, 9.9, .9, ease.outCubic)) * U, zi = exp(inn * 2.6); g.fillStyle = '#dce8dd'; g.fillRect(-w, -h, w * 2, h * 2); g.scale(zi, zi);
        const rot = lerp(.35, 0, sm(9.9, 10.8, T)) + .012 * sin(t * 1.2) * (1 - inn), c = ['#f3c964', '#96620f', '#c08a22']; g.save(); g.rotate(rot); at(g, s0, (g) => ho(g, 1)); if (mus > 0) at(g, U, (g) => { g.fillStyle = 'rgba(90,55,10,.28)'; g.beginPath(); g.ellipse(6, 14, 168, 92, 0, 0, TAU); g.fill(); kome(g); });
        for (const q of [-1, 1]){ g.save(); g.translate(-70 * mus * U, q * 172 * mus * U); g.rotate(-q * .3 * mus); g.beginPath(); g.rect(-400 * U, q < 0 ? -300 * U : -.5, 900 * U, 300 * U); g.clip(); momi(g, 0, 0, 0, s0 * 1.02, c); if (mus > 0){ g.scale(s0, s0); g.fillStyle = '#fdeebf'; g.beginPath(); g.ellipse(0, 0, 150, 34 * mus, 0, 0, TAU); g.fill(); g.strokeStyle = c[1]; g.lineWidth = 6; g.stroke(); } g.restore(); }
        g.restore(); g.globalAlpha = sm(.72, 1, inn); g.fillStyle = C.kome; g.fillRect(-w, -h, w * 2, h * 2); g.globalAlpha = 1;
      } else { /* 白から引くと、茶わんの底の、はじめのひと粒。はしがつまんで、からになる */
        const bz = U * exp(lerp(2.6, log(nar ? .2 : .19), back)), dy = 235 * bz * sm(.5, 1, back); g.translate(0, dy); g.fillStyle = C.ki; g.fillRect(-w, -h * 2, w * 2, h * 4); g.strokeStyle = C.ki2; g.lineWidth = 3; for (let i = -9; i < 9; i++){ g.beginPath(); g.moveTo(-w, i * 44 * U); g.bezierCurveTo(-w * .2, i * 44 * U + 12 * sin(i), w * .2, i * 44 * U - 14 * cos(i * 2), w, i * 44 * U + 4); g.stroke(); }
        const far = 3400 * (1 - pr(T, 12.4, .4) + pr(T, 12.88, .42, ease.inCubic)), A = .75, tip = [80 + cos(A) * far, 10 + sin(A) * far], rest = pr(T, 13.3, .5);
        at(g, bz, (g) => { owan(g); g.save(); if (T > 12.85) g.translate(tip[0] - 80, tip[1] - 10); if (T < 13.3) kome(g); g.restore(); if (T < 13.3) hashi(g, tip[0] + cos(A) * 1050, tip[1] + sin(A) * 1050, A, 2100); else hashi(g, lerp(2900, nar ? 0 : 1560, rest), nar ? 1180 : -200, nar ? .04 : -PI / 2 + .1, 2100); });
        g.globalAlpha = 1 - sm(.0, .3, back); g.fillStyle = C.kome; g.fillRect(-w, -h * 2, w * 2, h * 4); g.globalAlpha = 1; }
      """)
s = rd(J).replace('exp(lerp(2.6, log(', 'exp(lerp(2.6, Math.log(').replace("at(g, s, (g) => { g.rotate(0); owan(g, 0); if (f) f(g); })", "at(g, s, (g) => owan(g))").replace('(g) => owan(g, 0))', '(g) => owan(g))'); wr(J, s)

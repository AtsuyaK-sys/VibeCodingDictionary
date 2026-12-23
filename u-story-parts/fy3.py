from fy1 import *
J='80-hitotsubu.js'
ed(J,[
 ("k = sm(7.4, 8.8, T), dive = pr(T, 9, .9, ease.inCubic), up = T >= 9.9, mus = sm(10.6, 11.25, T), inn = pr(T, 11.45, .5, ease.inCubic), back = pr(T, 11.95, .75, ease.outCubic)",
  "k = sm(7.1, 8.3, T), dive = pr(T, 8.45, .8, ease.inCubic), up = T >= 9.25, mus = pr(T, 10.2, .6, ease.inOutCubic), togi = sm(11, 11.4, T), taku = sm(11.4, 11.8, T), inn = pr(T, 11.8, .4, ease.inCubic), back = pr(T, 12.2, .75, ease.inOutCubic)"),
 ("g.fillStyle = '#dce8dd'; g.fillRect(-w, -h, w * 2, h * 2); g.globalAlpha = 1; }","tanbo(g); g.globalAlpha = 1; }"),
 ("W0 = [[-1, 2], [3.7, 5.2], [6, 7.4], [7.6, 9.3], [10, 11.7], [13.2, 99]];","W0 = [[-1, 2.6], [2.8, 5], [5.2, 6.95], [7.1, 8.95], [9.2, 10.65], [10.8, 12.45], [12.75, 99]];\n    /* 稲穂の後ろ：金色の田を、平らな面とうねだけで残す */ const tanbo = (g) => { g.fillStyle = '#a8741d'; g.fillRect(-w, -h, w * 2, h * 2); g.strokeStyle = '#bd8a2c'; g.lineWidth = 20 * U; for (let i = -14; i < 15; i++){ g.beginPath(); g.moveTo(i * 58 * U - h * .3, -h); g.lineTo(i * 58 * U + h * .3, h); g.stroke(); } };"),
])
s=rd(J); a=s.index("} else if (back <= 0){"); b=s.index("g.restore();\n",a) if False else s.index("say(ps, T, W0, .3); };",a)
new='''} else if (back <= 0){ /* 稲穂。まん中のもみのからがむけて、うす茶色の玄米が出る → みがくと白くなる → 炊くと、ふっくらする。粒はずっと画面のまん中 */
        const s0 = lerp(.26, 1, pr(T, 9.25, .85, ease.outCubic)) * U, zi = exp(inn * NEAR); g.save(); g.scale(zi, zi); tanbo(g);
        const rot = lerp(.35, 0, sm(9.25, 10, T)) + .012 * sin(t * 1.2) * (1 - mus), c = ['#f3c964', '#96620f', '#c08a22']; g.save(); g.rotate(rot); at(g, s0, (g) => ho(g, 1)); if (mus > 0){ g.globalAlpha = .3 * mus; g.fillStyle = '#6b4310'; g.fillRect(-w, -h, w * 2, h * 2); g.globalAlpha = 1; }
        if (mus <= 0) momi(g, 0, 0, 0, s0 * 1.02, c); else at(g, U, (g) => { const f = lerp(.86, 1, taku); g.save(); g.scale(lerp(.93, 1, taku), f); if (togi < 1) kome(g, 1, '#c99a5b', '#9b6c33'); if (togi > 0){ g.save(); g.beginPath(); g.rect(-170, -100, 340 * togi, 200); g.clip(); kome(g); g.restore(); } g.restore();
          /* ぬか：みがいた所から、茶色の粉が落ちる */ if (togi > 0 && togi < 1){ const r = rng(5); g.fillStyle = '#c99a5b'; for (let i = 0; i < 26; i++){ const q = togi * 1.5 - r() * .9, x = -150 + 300 * r(); if (q > 0 && q < .8){ g.beginPath(); g.arc(x, 60 + q * 190, 3 + 5 * r(), 0, TAU); g.fill(); } } }
          /* 湯気 */ if (taku > 0){ g.strokeStyle = 'rgba(255,253,245,.85)'; g.lineCap = 'round'; g.lineWidth = 9; g.globalAlpha = sin(PI * min(1, taku * .9)) ; for (const x of [-80, 0, 80]){ g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(x + 15 * sin(i * .7 + T * 5), -105 - i * 8 * taku); g.stroke(); } g.globalAlpha = 1; } });
        /* から：2枚のうすい皮が、左右へむけて落ちる */
        if (mus > 0 && mus < 1) for (const q of [-1, 1]){ g.save(); g.globalAlpha = 1 - sm(.75, 1, mus); g.translate(q * (30 + 250 * mus) * U * (nar ? .55 : 1), (-10 + 300 * mus * mus) * U); g.rotate(q * 1.5 * mus); g.beginPath(); g.rect(-400 * U, q < 0 ? -300 * U : -4 * U, 900 * U, 304 * U); g.clip(); momi(g, 0, 0, 0, s0 * 1.02, c); g.restore(); }
        g.restore(); g.restore(); const aka = sm(.45, 1, inn); if (aka > 0){ g.globalAlpha = aka; g.fillStyle = '#d6432d'; g.fillRect(-w, -h, w * 2, h * 2); g.globalAlpha = 1; at(g, U * zi, (g) => kome(g)); }
      } else { /* 粒の大きさと場所を変えずに、まわりだけが茶わんの底の赤になっている。そこから引くと、はじめのひと粒。はしがつまんで、からになる */
        const bz = U * exp(lerp(NEAR, Math.log(nar ? .2 : .19), back)), dy = 235 * bz * sm(.5, 1, back); g.translate(0, dy); g.fillStyle = C.ki; g.fillRect(-w, -h * 2, w * 2, h * 4); g.strokeStyle = C.ki2; g.lineWidth = 3; for (let i = -9; i < 9; i++){ g.beginPath(); g.moveTo(-w, i * 44 * U); g.bezierCurveTo(-w * .2, i * 44 * U + 12 * sin(i), w * .2, i * 44 * U - 14 * cos(i * 2), w, i * 44 * U + 4); g.stroke(); }
        const far = 3400 * (1 - pr(T, 12.65, .4) + pr(T, 13.42, .4, ease.inCubic)), up2 = 150 * pr(T, 13.08, .22), A = .75, tip = [80 + cos(A) * far, 10 + sin(A) * far - up2], rest = pr(T, 13.75, .25);
        at(g, bz, (g) => { owan(g); if (back < .5){ g.globalAlpha = 1 - sm(0, .5, back); g.fillStyle = '#d6432d'; g.beginPath(); g.ellipse(0, -420, 930, 796, 0, 0, TAU); g.fill(); g.globalAlpha = 1; } g.save(); if (T > 13.06) g.translate(tip[0] - 80, tip[1] - 10); if (T < 13.8) kome(g); g.restore(); if (T < 13.8) hashi(g, tip[0] + cos(A) * 1050, tip[1] + sin(A) * 1050, A, 2100); else hashi(g, lerp(2900, nar ? 0 : 1560, rest), nar ? 1180 : -200, nar ? .04 : -PI / 2 + .1, 2100); }); }
      g.restore();
      '''
s=s[:a]+new+s[b:]; wr(J,s)
ed(J,[
 ("const kome = (g, a = 1) => {","const NEAR = Math.log(nar ? 2.1 : 2.6), kome = (g, a = 1, iro = C.kome, kage) => {"),
 ("g.closePath(); g.fillStyle = C.kome; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(196,184,150,.36)';","g.closePath(); g.fillStyle = iro; g.fill(); g.save(); g.clip(); if (kage){ g.fillStyle = kage; g.beginPath(); g.ellipse(128, -14, 34, 26, .5, 0, TAU); g.fill(); g.globalAlpha *= .45; } g.fillStyle = 'rgba(196,184,150,.36)';"),
 # 屋根
 ("g.fillStyle = '#f7f9f8'; g.fillRect(-3500, -2600, 7000, 2470); g.fillStyle = '#dfe6ea'; g.fillRect(-3500, 130, 7000, 2300); g.fillStyle = '#c4ced4'; for (let i = 0; i < 9; i++) g.fillRect(-3100 + i * 760, 2100 + 160 * sin(i * 2), 420, 360); g.restore(); }",
  "/* 雪：棟のそばと軒先は瓦が出ている。雪の上にも、瓦の列のうねが見える */ for (const q of [-1, 1]){ g.fillStyle = q < 0 ? '#f7f9f8' : '#e3eaee'; g.beginPath(); g.moveTo(-3380, q * 2330); for (let i = 0; i <= 21; i++) g.lineTo(-3380 + i * 322, q * (560 + 190 * sin(i * 1.9) + 90 * sin(i * 4.1))); for (let i = 21; i >= 0; i--) g.lineTo(-3380 + i * 322, q * (2230 + 100 * sin(i * 2.7))); g.closePath(); g.fill(); } g.strokeStyle = '#c3ced6'; g.lineWidth = 30; g.beginPath(); for (let x = -2970; x < 3300; x += 330) for (const q of [-1, 1]){ g.moveTo(x, q * 860); g.lineTo(x, q * 2080); } g.stroke(); g.restore(); }"),
 # 木
 ("circ(g, x + 12, y + 16, s, 'rgba(40,50,10,.3)'); circ(g, x, y, s, '#3f6b35'); circ(g, x - s * .25, y - s * .25, s * .55, '#57874a'); if (yuki > 0){ g.save(); g.globalAlpha *= yuki; circ(g, x - s * .14, y - s * .18, s * .74, '#fbfcfa'); g.restore(); }",
  "/* 真上から見た木：葉のかたまりが寄り集まった形。雪は、かたまりごとにのる */ circ(g, x + 12, y + 16, s, 'rgba(40,50,10,.3)'); const ha = [...Array(7)].map((_, i) => [x + cos(i / 7 * TAU + x) * s * .56, y + sin(i / 7 * TAU + x) * s * .56, s * (.42 + .1 * sin(i * 3))]); circ(g, x, y, s * .6, '#3f6b35'); ha.forEach((q, i) => circ(g, ...q, i % 2 ? '#3f6b35' : '#4a7a3e')); circ(g, x - s * .1, y - s * .1, s * .36, '#57874a'); if (yuki > 0){ g.save(); g.globalAlpha *= yuki; ha.forEach(([a, b, r], i) => { if (i % 3) circ(g, a - r * .12, b - r * .16, r * .66, '#fbfcfa'); }); circ(g, x - s * .1, y - s * .12, s * .3, '#fbfcfa'); g.restore(); }"),
 ("<p>ここで実った、ひと粒だった。</p>","<p>ここで実った、ひと粒だった。</p><p>むいて、みがいて、炊いて、</p>"),
])
import re
s=rd(J); m=re.search(r"names:\[\[.*?\]\]",s); print(m.group(0))
s=s.replace(m.group(0),"names:[[0, '茶わんに残ったひと粒'], [2, '茶わん'], [3.1, '家族の食卓'], [5.2, '雪のつもった家'], [6.2, '雪の田んぼ'], [7.6, '去年の秋の田んぼ'], [9.2, '稲穂'], [10.5, 'からがむけた玄米'], [11.3, '白いごはん粒'], [12.6, '茶わんの、ひと粒'], [13.7, 'からになった茶わん']]"); wr(J,s)

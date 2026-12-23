/* ---------- 劇場の幕 ---------- 幕に書いた「空席」がひだに畳まれ、その奥に、本物の空いた席が1つある */
IT.curtain = { name:'劇場の幕：題字がひだに畳まれ、灯りの下に空いた椅子が残る', en:'An Empty Seat', h:540, wide:true, tags:['幕', 'ひだ', 'スポットライト', '公演'],
  init:(el) => heroGL(el, 'curtain', 5.4, `
    <h3 class="sr-only">汐見小劇場、冬の公演「空席」</h3>
    <p class="ft"><span>汐見小劇場</span><span>冬の公演</span></p>
    <div class="in"><p class="ti" aria-hidden="true">空席</p><p>待っている人の来ない、七十分。</p><p>2月5日（金）― 10日（水）<br>19:00 開演　3,200円</p><button type="button" aria-pressed="false">この席をとる</button></div>`, `
uniform sampler2D tt, ts, th;
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
// 幕の片側。sd は左が 1、右が -1。d は外の壁からの画素。a が 0 なら幕がない
vec4 cloth(vec2 p, float sd, vec2 S){
  float yy = p.y / S.y, d = sd > 0. ? p.x : S.x - p.x, E = S.x * mix(uEb, uE, pow(yy, .6)) + uSw * 5. * sin(yy * 6. - uT * 2.2), v = d / E; if (v > 1.) return vec4(0.);
  float s = v + uK * (v * v * v - v), ph = 6.2832 * (uN * s + .2 * sin(s * 11. + sd) + .11 * sin(s * 23.)) + (.35 + uSw) * sin(yy * 2.8 + s * 5. - uT * .9 * uSw * 2.), z = cos(ph), nx = sin(ph) * uA;   // 布の上の位置 s で、ひだの山と谷が決まる
  float hem = S.y * .078 + 5. * uA * (1. - z); if (p.y < hem) return vec4(0.);
  float st = clamp(s + uA * .8 * sin(ph) / (6.2832 * uN), 0., 1.), u = sd > 0. ? st * .5 : 1. - st * .5, ink = texture2D(tt, vec2(u, yy)).r;
  vec3 c = mix(vec3(.86, .585, .115), vec3(.075, .085, .14), ink * .96);
  float sh = mix(.50, .10, uA) + mix(.50, .90, uA) * pow(.5 + .5 * z, mix(.6, 1.15, uA)); c *= sh * (1. + .26 * nx * sd); c += vec3(.95, .72, .3) * .10 * pow(max(0., z), 9.) * (1. - ink * .75);
  c *= .74 + .55 * exp(-yy * 3.2) + .05 * n2(vec2(s * 300., p.y * .35)); c *= 1. - .3 * smoothstep(.75, 1., yy);
  float fr = p.y - hem; if (fr < 15.){ c = vec3(.97, .80, .42) * (.45 + .55 * sh) * (.72 + .28 * sin(s * uN * 70.)); if (fr > 12.) c *= .55; }
  if (v > .985 && fr > 15.) c = mix(c, vec3(.97, .80, .42) * sh, .55);
  return vec4(c, 1.);
}
void mainImage(out vec4 o, in vec2 fc){
  float sc = uRes.y / uH; vec2 p = fc / sc, S = vec2(uRes.x / sc, uH); vec3 c;
  vec4 a = cloth(p, 1., S); if (a.a < .5) a = cloth(p, -1., S);
  if (a.a > .5) c = a.rgb;
  else if (p.y < S.y * .078 + 1.){ float y = p.y / (S.y * .078); c = vec3(.105, .085, .09) * (.8 + .3 * n2(vec2(p.x * .02, p.y * .5))); c += vec3(.5, .3, .08) * .5 * smoothstep(.7, 1.05, y); }
  else {
    c = texture2D(ts, p / S).rgb; vec2 q = p - uC; float R = uR, hw = mix(R * .24, R, clamp((S.y - p.y) / (S.y - uC.y), 0., 1.)), cone = smoothstep(hw, hw * .74, abs(q.x)) * step(0., q.y), pool = smoothstep(1., .80, length(q / vec2(R, R * .24))), l = max(pool, cone);
    vec4 hat = texture2D(th, (q - vec2(-60., 88. + uHy) * uCs) / (vec2(120., 70.) * uCs)); vec2 hq = (q - vec2(-60., 88. + uHy) * uCs) / (vec2(120., 70.) * uCs); if (uHa > 0. && hq.x > 0. && hq.x < 1. && hq.y > 0. && hq.y < 1.) c = mix(c, hat.rgb, hat.a * uHa);
    c *= .10 + uL * 1.02 * l; float du = n2(vec2(p.x * .012 - uT * .1, p.y * .006 + uT * .07)); c += vec3(1., .86, .6) * uL * (q.y > 0. ? cone : pool) * (.055 + .06 * du) * (.5 + .9 * p.y / S.y);
    float m = min(abs(p.x - S.x * uEb), abs(S.x - p.x - S.x * uEb)); c *= mix(.45, 1., smoothstep(0., 60., m));
  }
  o = vec4(c, 1.);
}`, { uH:540, uE:.5, uEb:.5, uK:0, uA:.3, uN:8, uSw:.2, uL:0, uC:[0, 0], uR:150, uCs:1, uHy:200, uHa:0 }, (S) => {
    const { T3, w, h, nar, $, $$, set } = S, D = 1.6, MIN = '"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif CJK JP",serif', tex = (c) => { const t = new T3.CanvasTexture(c); t.generateMipmaps = false; t.minFilter = T3.LinearFilter; return { value:t }; };
    const cx = w * (nar ? .5 : .375), cy = h * (nar ? .485 : .215), cs = nar ? .82 : 1.24, R = nar ? 94 : 172;
    S.U.tt = tex(sheet(w, h, D, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; const z = nar ? w * .455 : min(w * .43, h * .80); g.font = `900 ${z}px ${MIN}`; [...'空席'].forEach((c, i) => { g.save(); g.translate(w * (i ? .748 : .252), h * .47); g.scale(1, nar ? 2.5 : 1); g.fillText(c, 0, z * .03); g.restore(); }); }));
    /* 舞台：床の板と、椅子。明るい時の色で描いておき、光の当たり方はシェーダーで決める */
    S.U.ts = tex(sheet(w, h, D, (g) => { g.fillStyle = '#231d1c'; g.fillRect(0, 0, w, h); const hy = h - cy - R * .36, G = g.createLinearGradient(0, hy, 0, h); G.addColorStop(0, '#7d5637'); G.addColorStop(1, '#a87a50'); g.fillStyle = G; g.fillRect(0, hy, w, h); const vx = w * .5, vy = hy - h * .34; g.strokeStyle = 'rgba(40,18,8,.55)'; for (let i = -30; i <= 30; i++){ g.lineWidth = 1.4; g.beginPath(); const X = vx + i * w * .085; g.moveTo(lerp(vx, X, (hy - vy) / (h - vy)), hy); g.lineTo(X, h); g.stroke(); }
      g.translate(cx, h - cy); g.scale(cs, cs); g.lineCap = 'round'; g.lineJoin = 'round'; const sh = g.createRadialGradient(0, 0, 4, 0, 0, 66); sh.addColorStop(0, 'rgba(14,4,0,.85)'); sh.addColorStop(.6, 'rgba(14,4,0,.6)'); sh.addColorStop(1, 'rgba(14,4,0,0)'); g.save(); g.scale(1, .26); g.fillStyle = sh; g.fillRect(-70, -70, 140, 140); g.restore();
      /* 木目：形の中だけに、細い線と節を重ねる。d は線の向き */
      const wood = (path, x0, y0, W, H, d, seed) => { const r = rng(seed); g.save(); path(); g.clip(); for (let i = 0; i < 26; i++){ const u = i / 25, wv = (r() - .5) * 5, dark = r() < .7; g.strokeStyle = dark ? `rgba(74,30,8,${.16 + .26 * r()})` : `rgba(255,232,186,${.12 + .2 * r()})`; g.lineWidth = .6 + r() * 1.3; g.beginPath(); if (d){ const x = x0 + W * u; g.moveTo(x, y0); g.bezierCurveTo(x + wv, y0 + H * .3, x - wv, y0 + H * .7, x + wv * .4, y0 + H); } else { const y = y0 + H * u; g.moveTo(x0, y); g.bezierCurveTo(x0 + W * .3, y + wv, x0 + W * .7, y - wv, x0 + W, y + wv * .3); } g.stroke(); } g.restore(); };
      const bar = (pts, lw, a, b) => { const path = (dx) => { g.beginPath(); g.moveTo(pts[0][0] + dx, pts[0][1]); pts.length > 2 ? g.quadraticCurveTo(pts[1][0] + dx, pts[1][1], pts[2][0] + dx, pts[2][1]) : g.lineTo(pts[1][0] + dx, pts[1][1]); }; path(0); g.strokeStyle = a; g.lineWidth = lw; g.stroke(); path(lw * .30); g.strokeStyle = 'rgba(30,10,2,.45)'; g.lineWidth = lw * .34; g.stroke(); path(-lw * .22); g.strokeStyle = b; g.lineWidth = lw * .3; g.stroke(); path(-lw * .30); g.strokeStyle = 'rgba(255,238,200,.5)'; g.lineWidth = lw * .1; g.stroke(); if (pts.length === 2 && abs(pts[1][1] - pts[0][1]) > 60){ g.save(); const [a0, b0] = pts, G = g.createLinearGradient(0, a0[1], 0, b0[1]); G.addColorStop(0, 'rgba(24,8,0,.62)'); G.addColorStop(.3, 'rgba(24,8,0,.12)'); G.addColorStop(1, 'rgba(24,8,0,.30)'); path(0); g.strokeStyle = G; g.lineWidth = lw; g.lineCap = 'butt'; g.stroke(); g.restore(); } };
      bar([[-36, -92], [-41, -10]], 7, '#3a1d0e', '#5e351c'); bar([[36, -92], [41, -10]], 7, '#3a1d0e', '#5e351c'); bar([[-40, -40], [40, -40]], 4, '#3a1d0e', '#5e351c');
      bar([[-39, -100], [-45, -160], [-46, -214]], 8, '#7a4522', '#d79a5e'); bar([[39, -100], [45, -160], [46, -214]], 8, '#7a4522', '#d79a5e'); for (const x of [-22, 0, 22]) bar([[x * .95, -102], [x * 1.05, -160], [x * 1.1, -206]], 5.5, '#6b3a1c', '#c08349');
      g.beginPath(); g.moveTo(-53, -206); g.quadraticCurveTo(0, -222, 53, -206); g.lineTo(51, -232); g.quadraticCurveTo(0, -250, -51, -232); g.closePath(); { const Gb = g.createLinearGradient(0, -246, 0, -206); Gb.addColorStop(0, '#c07a42'); Gb.addColorStop(.45, '#935528'); Gb.addColorStop(1, '#5d2f13'); g.fillStyle = Gb; } g.fill(); wood(() => { g.beginPath(); g.moveTo(-53, -206); g.quadraticCurveTo(0, -222, 53, -206); g.lineTo(51, -232); g.quadraticCurveTo(0, -250, -51, -232); g.closePath(); }, -54, -250, 108, 46, 0, 5); g.beginPath(); g.moveTo(-50, -231); g.quadraticCurveTo(0, -249, 50, -231); g.strokeStyle = '#ffe2ae'; g.lineWidth = 4; g.stroke();
      bar([[-46, -84], [-53, 4]], 9, '#7a4522', '#d79a5e'); bar([[46, -84], [53, 4]], 9, '#7a4522', '#d79a5e'); bar([[-49, -30], [49, -30]], 5, '#6b3a1c', '#c08349');
      g.beginPath(); g.moveTo(-54, -90); g.lineTo(54, -90); g.lineTo(52, -76); g.quadraticCurveTo(0, -70, -52, -76); g.closePath(); { const Gf = g.createLinearGradient(0, -90, 0, -72); Gf.addColorStop(0, '#94562a'); Gf.addColorStop(1, '#4a240e'); g.fillStyle = Gf; } g.fill();
      g.beginPath(); g.moveTo(-43, -108); g.quadraticCurveTo(0, -112, 43, -108); g.quadraticCurveTo(53, -104, 57, -90); g.quadraticCurveTo(0, -83, -57, -90); g.quadraticCurveTo(-53, -104, -43, -108); g.closePath(); const T = g.createLinearGradient(0, -110, 0, -86); T.addColorStop(0, '#b87a42'); T.addColorStop(.5, '#eab87a'); T.addColorStop(1, '#dca765'); g.fillStyle = T; g.fill();
      const seat = () => { g.beginPath(); g.moveTo(-43, -108); g.quadraticCurveTo(0, -112, 43, -108); g.quadraticCurveTo(53, -104, 57, -90); g.quadraticCurveTo(0, -83, -57, -90); g.quadraticCurveTo(-53, -104, -43, -108); g.closePath(); }; wood(seat, -58, -112, 116, 28, 0, 12); g.save(); seat(); g.clip(); for (const x of [-22, 0, 22]){ g.strokeStyle = 'rgba(70,26,4,.34)'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, -110); g.lineTo(x * 1.12, -97); g.stroke(); } const Gs = g.createRadialGradient(0, -96, 4, 0, -96, 52); Gs.addColorStop(0, 'rgba(110,52,14,.30)'); Gs.addColorStop(1, 'rgba(110,52,14,0)'); g.fillStyle = Gs; g.fillRect(-60, -112, 120, 30); g.restore(); g.strokeStyle = 'rgba(255,240,206,.85)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-56, -89.5); g.quadraticCurveTo(0, -82.5, 56, -89.5); g.stroke(); }));
    /* 席をとると置かれる、冬のフェルト帽 */
    S.U.th = tex(sheet(120, 70, 4, (g) => { g.save(); g.translate(60, 50); g.fillStyle = 'rgba(40,14,0,.45)'; g.beginPath(); g.ellipse(2, 6, 47, 8, 0, 0, TAU); g.fill(); const f = (y, rx, ry, a, b) => { const G = g.createLinearGradient(0, y - ry, 0, y + ry); G.addColorStop(0, a); G.addColorStop(1, b); g.fillStyle = G; g.beginPath(); g.ellipse(0, y, rx, ry, 0, 0, TAU); g.fill(); }; f(1, 48, 9.5, '#5a6076', '#1a1d2b'); f(-.4, 45, 7.6, '#474d63', '#262a3b'); const G = g.createLinearGradient(-28, 0, 28, 0); G.addColorStop(0, '#2b2f42'); G.addColorStop(.36, '#6a718a'); G.addColorStop(1, '#171a27'); g.fillStyle = G; g.beginPath(); g.moveTo(-28, 0); g.bezierCurveTo(-27, -14, -25, -26, -18, -34); g.bezierCurveTo(-10, -40, -4, -33, 1, -31); g.bezierCurveTo(7, -34, 14, -39, 20, -32); g.bezierCurveTo(26, -24, 27, -12, 28, 0); g.quadraticCurveTo(0, 7, -28, 0); g.fill(); g.strokeStyle = 'rgba(10,12,20,.55)'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(1, -30); g.quadraticCurveTo(-1, -22, 2, -14); g.stroke(); g.fillStyle = '#dc951d'; g.beginPath(); g.moveTo(-28, 0); g.lineTo(-27, -9); g.quadraticCurveTo(0, -2, 27, -9); g.lineTo(28, 0); g.quadraticCurveTo(0, 7, -28, 0); g.fill(); g.restore(); }));
    set('uH', h); set('uN', nar ? 5 : 8); set('uC', cx, cy); set('uR', R); set('uCs', cs);
    const inn = $$('.in > *'), btn = $('button'), hem = new Spring(0, .5, .3); let on = false, ht = 9; hem.x = hem.to = .5;
    btn.onclick = () => { S.skip(); on = !on; btn.setAttribute('aria-pressed', on); btn.textContent = on ? 'とりました' : 'この席をとる'; ht = S.rm ? 9 : 0; S.redraw(); };
    S.reset = () => { hem.x = .5; hem.v = 0; };
    const EN = nar ? .115 : .155, M = (t) => track([[.9, 0], [1.25, .03, ease.outCubic], [3.7, 1, ease.inOutCubic]], t);
    S.draw = (t, dt) => { const m = M(t), e = lerp(.503, EN, m), v = (M(t + .05) - M(t - .05)) * 10; if (dt){ hem.to = e; hem.step(dt); ht += dt; } else if (S.rm || t >= S.end){ hem.x = hem.to = e; hem.v = 0; }
      set('uE', e); set('uEb', min(.503, hem.x)); set('uK', .62 * sm(.9, 1.6, t) * (1 - sm(2.6, 4, t))); set('uA', lerp(.30, 1, sm(0, .75, m))); set('uSw', .10 + .5 * clamp(v) + .35 * sm(3.4, 3.8, t) * (1 - sm(4, 5.4, t))); set('uL', sm(1.3, 1.5, t) * .35 + sm(2.4, 3.6, t) * .65);
      const d = min(1, ht / .5), y = on ? 150 * (1 - d * d) : 0; set('uHy', y); set('uHa', on ? min(1, ht / .12) : 0);
      inn.forEach((n, i) => { const a = pr(t, 3.3 + i * .3, .16, ease.linear); n.style.opacity = a; n.style.visibility = a > 0 ? 'visible' : 'hidden'; }); };
  }) };

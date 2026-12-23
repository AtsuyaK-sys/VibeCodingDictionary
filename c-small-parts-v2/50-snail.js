/* ---- カタツムリ：ガラスごしに見た足の裏の波 ---- */
const SN = { lam:.17, f:.34, hop:.2, T:1.25, curve:.2, hold:8, back:1.1 };   // 長さは、足の裏の全長を 1 とする
const snS = (q) => { const n = Math.floor(q), u = (q - n) / SN.f, a = .2, N = 1 / (1 - a); return n + (u >= 1 ? 1 : u < a ? .5 * u * u / a * N : u < 1 - a ? (u - a / 2) * N : 1 - .5 * (1 - u) * (1 - u) / a * N); };
// 見る場所：8秒は地面に固定（体がガラスの上を進む）、そのあと1.1秒で前へ送る。返り値は、体の画面での位置（体の長さ=1）
const snCam = (tm) => { const v = SN.hop * SN.lam / SN.T, C = SN.hold + SN.back, p = mod(tm, C), D = v * C, k = p < SN.hold ? 0 : ease.inOutCubic((p - SN.hold) / SN.back); return [v * p - D * k - v * SN.hold / 2, k > 0]; };
const SNAIL = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ return vn(p) * .5 + vn(p * 2.1 + 7.) * .3 + vn(p * 4.3 + 3.) * .2; }
float stair(float q){ float n = floor(q), u = (q - n) / FR, N = 1.25; return n + (u >= 1. ? 1. : u < .2 ? 2.5 * u * u * N : u < .8 ? (u - .1) * N : 1. - 2.5 * (1. - u) * (1. - u) * N); }
float halfW(float a){ float t = clamp(a, 0., 1.); return .128 * pow(smoothstep(-.02, .52, t), .75) * sqrt(max(0., 1. - pow(max(0., (t - .8) / .2), 2.3))); }
float cap(vec2 p, vec2 a, vec2 b, float r, float r2){ vec2 d = b - a; float k = clamp(dot(p - a, d) / dot(d, d), 0., 1.); return length(p - a - d * k) - mix(r, r2, k); }
void mainImage(out vec4 o, in vec2 p){
  vec2 q = NAR > .5 ? vec2(p.y - ORG.y, ORG.x - p.x) : p - ORG; q /= LEN; float a = q.x + .5, b = q.y, tm = uT + 3.;
  // ガラスの向こう：ぼけた葉と空
  vec3 c = texture2D(BG, vec2((a + tm * VEL) * .5, b * .9 + .5)).rgb;
  // からと体の、ぼけた影
  vec2 sq = (q - vec2(-.05, .035)) / .66 + .5; if (sq.x > 0. && sq.x < 1. && sq.y > 0. && sq.y < 1.){ vec4 sh = texture2D(SHELL, sq); c = mix(c, sh.rgb, sh.a); }
  float W = halfW(a) * (1. + .018 * sin(a * 70. + sin(tm * .7) * 2.) * smoothstep(.95, .6, a)), body = smoothstep(.055, -.012, abs(b) - W * 1.02 - .008) * smoothstep(-.03, .05, a) * smoothstep(1.06, .98, a); c = mix(c, vec3(.34, .29, .23), body * .85);
  // 頭の触角（上の2本は奥でぼける）
  float wv = sin(tm * .8) * .02; float t1 = cap(q, vec2(.46, .05), vec2(.60, .112 + wv), .017, .008), t2 = cap(q, vec2(.46, -.05), vec2(.61, -.106 + wv * .6), .017, .008), t3 = cap(q, vec2(.47, .025), vec2(.53, .05 - wv * .5), .013, .009), t4 = cap(q, vec2(.47, -.025), vec2(.535, -.047 - wv * .4), .013, .009);
  c = mix(c, vec3(.50, .41, .30), smoothstep(.009, -.007, min(t1, t2)) * .9); float ey = min(length(q - vec2(.60, .112 + wv)), length(q - vec2(.61, -.106 + wv * .6))); c = mix(c, vec3(.10, .08, .07), smoothstep(.012, .004, ey) * .85); c = mix(c, vec3(.55, .47, .37), smoothstep(.006, -.003, min(t3, t4)));
  // 通ったあとの、ねばり気のあるぬれた道
  float g = a + tm * VEL, tr = smoothstep(.10, .085, abs(b + .006 * sin(g * 14.))) * smoothstep(.30, .1, a); float st = vn(vec2(g * 26., b * 170.)); c = mix(c, mix(c, vec3(.78, .83, .74), .28) + .12 * smoothstep(.62, .95, st), tr * .75); c += tr * smoothstep(.012, .0, abs(abs(b) - .088)) * .16;
  // 足の裏
  float e = abs(b) - W, foot = smoothstep(.004, -.002, e) * step(0., a) * step(a, 1.);
  if (foot > 0.){
    float K = HOP / LAM, x = a, lo = (x - HOP * 1.2) / (1. - K), hi = (x + HOP * 1.2) / (1. - K), cb = CURVE * b * b / .0164;
    for (int i = 0; i < 13; i++){ float m = .5 * (lo + hi), Q = tm / PER - m / LAM - cb, F = m + HOP * (stair(Q) - tm / PER); if (F < x) lo = m; else hi = m; }
    float X = .5 * (lo + hi), ph = fract(tm / PER - X / LAM - cb), mv = smoothstep(0., .15, ph) * smoothstep(FR, FR - .15, ph), v = b / max(W, .01), rim = smoothstep(.74, .95, abs(v)); mv *= (1. - rim) * smoothstep(.0, .1, a) * smoothstep(1., .93, a);
    vec2 m = vec2(X, b); float cell = vn(m * vec2(95., 80.)), fine = vn(m * vec2(330., 290.)), big = fb(m * vec2(11., 14.) + 2.);
    vec3 sk = mix(vec3(.80, .70, .55), vec3(.93, .86, .73), big); sk *= .86 + .2 * cell; sk -= .10 * smoothstep(.62, .9, fine); sk = mix(sk, vec3(.62, .54, .43) * (.8 + .4 * vn(m * vec2(60., 200.))), rim * .75);
    float line = smoothstep(.0035, .0, abs(b + .004 * sin(X * 30.))); sk *= 1. - .14 * line;
    vec3 up = vec3(.33, .25, .20) * (.75 + .5 * cell); c = mix(sk, up, mv * .74);
    float hl = smoothstep(.06, .0, abs(ph - FR - .045)) * (1. - rim) * smoothstep(.02, .1, a); c += hl * .09 * (.5 + fine); c *= 1. - .22 * smoothstep(.10, .0, abs(ph - .985)) * (1. - rim);
    float wet = smoothstep(.55, .9, fb(vec2(a * 9., b * 22.) + 30.)) * (1. - mv); c += wet * .14; c *= .82 + .22 * smoothstep(-1., .6, v); c = mix(c, c * .55, smoothstep(-.012, .0, e)); }
  c += smoothstep(.0045, .0, abs(e - .002)) * step(.01, a) * step(a, .995) * .2;
  // ガラスの面の映りこみ
  float gl = smoothstep(.02, .0, abs(fract((p.x * .6 + p.y) / LEN * .55 + .2) - .5) - .035); c += gl * .035; c *= 1.02 - .22 * dot((p / uRes - .5), (p / uRes - .5));
  o = vec4(pow(clamp(c, 0., 1.), vec3(.96)), 1.);
}`;
function snail(S, w, h){
  const nar = w < 600, GH = nar ? 128 : 124, VH = h - GH, LEN = nar ? VH * .68 : w * .64, ox0 = nar ? w * .5 : w * .46, oy0 = VH * (nar ? .56 : .53), d = Math.min(2, devicePixelRatio || 1), cv = document.createElement('canvas'), g = cv.getContext('2d'), H = SN.hop * SN.lam, FS = nar ? 12 : 13, INK = '#26352a', RED = '#d8371f'; let ox = ox0, oy = oy0; cv.width = w * d; cv.height = h * d; cv.style.zIndex = 1; S.box.append(cv); const ORG0 = S.U.ORG.value.clone();
  // 足の裏の点（X, b）が、いま画面のどこにあるか。シェーダーと同じ式
  const pos = (X, b, tm) => { const q = tm / SN.T - X / SN.lam - SN.curve * b * b / .0164; return [X + H * (snS(q) - tm / SN.T), mod(q, 1) < SN.f]; }, scr = (a, b) => nar ? [ox + b * LEN, oy - (a - .5) * LEN] : [ox + (a - .5) * LEN, oy - b * LEN];
  const R = rng(6), dots = [...Array(26)].map(() => [.12 + R() * 1.02, (R() - .5) * .17]), ME = [.78, -.03], V = H / SN.T; let last = -1;
  const draw = (t) => {
    const tm = t + 3, [cam, moving] = snCam(tm); ox = ox0 + (nar ? 0 : cam * LEN); oy = oy0 - (nar ? cam * LEN : 0); S.U.ORG.value.set(ORG0.x + (nar ? 0 : cam * S.U.LEN.value), ORG0.y + (nar ? cam * S.U.LEN.value : 0)); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    // ガラスに刻んだ目盛り：動かない地面のしるし
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.fillStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.6; const sh = tm * V, st = .034; g.beginPath(); for (let i = Math.floor((sh - .3) / st); i * st < sh + 1.4; i++){ const a = i * st - sh, big = mod(i, 5) === 0, s0 = scr(a, nar ? .27 : -.205), l = big ? 13 : 7; if (nar){ if (s0[1] > VH) continue; g.moveTo(s0[0], s0[1]); g.lineTo(s0[0] + l, s0[1]); } else { g.moveTo(s0[0], s0[1]); g.lineTo(s0[0], s0[1] + l); } } g.stroke();
    // 白い粉の粒と、目で追う赤い1点
    for (const [X, b] of dots){ const [a, go] = pos(X, b, tm); if (a < .05 || a > .95 || Math.abs(b) > .108 * smooth(-.02, .52, a) ** .75) continue; const s = scr(a, b); g.fillStyle = go ? '#ff8a3c' : '#fffdf4'; g.strokeStyle = 'rgba(60,40,25,.7)'; g.lineWidth = 1.2; g.beginPath(); g.arc(s[0], s[1], (nar ? 3.2 : 4.4) * (go ? 1.25 : 1), 0, TAU); g.fill(); g.stroke(); }
    const [a, mv] = pos(ME[0], ME[1], tm), s = scr(a, ME[1]);
    // 赤い点が止まった場所。地面に付いた印なので、体が進んでも動かない
    const q0 = tm / SN.T - ME[0] / SN.lam - SN.curve * ME[1] * ME[1] / .0164; for (let i = 0; i < 9; i++){ const n = Math.floor(q0) - i + (mv ? 0 : 1), ga = ME[0] + H * n - tm * V, z = scr(ga, ME[1]); if (ga < -.25 || ga > 1) continue; g.globalAlpha = 1 - i * .085; g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 4.5; g.beginPath(); g.arc(z[0], z[1], nar ? 4.5 : 6, 0, TAU); g.stroke(); g.strokeStyle = RED; g.lineWidth = 2.2; g.stroke(); } g.globalAlpha = 1; g.strokeStyle = RED; g.lineWidth = 2; g.setLineDash([4, 4]); g.beginPath(); if (nar){ g.moveTo(s[0] + 12, s[1]); g.lineTo(scr(a, .27)[0] - 2, s[1]); } else { g.moveTo(s[0], s[1] + 12); g.lineTo(s[0], scr(a, -.205)[1] - 2); } g.stroke(); g.setLineDash([]); g.fillStyle = RED; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(s[0], s[1], nar ? 7 : 9, 0, TAU); g.fill(); g.stroke();
    if (mv){ g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = g.lineJoin = 'round'; const k = nar ? [0, -1] : [1, 0], x = s[0] + k[0] * 17, y = s[1] + k[1] * 17; g.beginPath(); if (nar){ g.moveTo(x - 7, y); g.lineTo(x, y - 8); g.lineTo(x + 7, y); } else { g.moveTo(x, y - 7); g.lineTo(x + 8, y); g.lineTo(x, y + 7); } g.stroke(); }
    // 下の図：赤い点の場所を、時間の順に。止まる・進むの階段になる
    g.fillStyle = '#f5f1e3'; g.fillRect(0, VH, w, GH); g.fillStyle = INK; g.fillRect(0, VH, w, 2); const gx0 = nar ? 14 : 176, gx1 = w - (nar ? 78 : 118), y1 = h - 20, y0 = VH + (nar ? 40 : 18), sec = nar ? 5.2 : 6.6, now = pos(ME[0], ME[1], tm)[0] + sh, py = (v) => y0 + (nar ? 4 : 4) + (now0 - v) / (V * sec) * (y1 - y0) * .92, now0 = sh + pos(ME[0], ME[1], 0)[0] + H * .6, px = (u) => gx1 - u / sec * (gx1 - gx0);
    g.strokeStyle = 'rgba(38,53,42,.5)'; g.lineWidth = 1.5; g.setLineDash([3, 5]); g.beginPath(); g.moveTo(px(sec), py(now0 - H * .6 - V * sec)); g.lineTo(px(0), py(now0 - H * .6)); g.stroke(); g.setLineDash([]);
    let was = null; for (let i = 0; i <= 240; i++){ const u = sec * (1 - i / 240), [q, m] = pos(ME[0], ME[1], tm - u), y = py(q + (tm - u) * V), x = px(u); if (m !== was){ if (was !== null){ g.lineTo(x, y); g.stroke(); } g.beginPath(); g.moveTo(x, y); g.strokeStyle = m ? RED : INK; g.lineWidth = m ? 4 : 3; g.lineCap = 'round'; was = m; } g.lineTo(x, y); } g.stroke(); g.fillStyle = RED; g.beginPath(); g.arc(px(0), py(now), 6, 0, TAU); g.fill();
    g.font = `700 ${FS}px ${FONT}`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = INK; g.fillText(nar ? '赤い点だけを追うと、階段になる' : '赤い点だけを追うと', 14, VH + 20); if (!nar){ g.fillText('階段になる', 14, VH + 40); g.fillStyle = 'rgba(38,53,42,.8)'; g.fillText('点線：体の動き', 14, VH + 72); } g.fillStyle = mv ? RED : INK; g.fillText(mv ? '進む' : '止まる', px(0) + 14, py(now));
    say(g, moving ? '見る場所を、前へ送る' : nar ? '白い点は止まり、帯の中だけ進む' : '白い点は地面に止まったまま。帯の中のオレンジの点だけが進む', '#fbf7e9', '#26352a', 12, 12, FS);
  };
  S.sim = (dt, t) => { if (t - last > .03 || t < last){ last = t; draw(t); } }; draw(0);
}
items.snail = (el) => { const w = el.clientWidth || 300, nar = w < 600; const made = [], fx = (v) => v.toFixed(5);
  // 舞台の画素に合わせた配置は、組み立てる時に決める
  const off = MX.shade(el, 'uniform vec2 ORG;uniform float LEN;uniform float NAR;uniform sampler2D BG;uniform sampler2D SHELL;\n#define LAM ' + fx(SN.lam) + '\n#define FR ' + fx(SN.f) + '\n#define HOP ' + fx(SN.hop * SN.lam) + '\n#define PER ' + fx(SN.T) + '\n#define CURVE ' + fx(SN.curve) + '\n#define VEL ' + fx(SN.hop * SN.lam / SN.T) + '\n' + SNAIL, { cls:'mx-c-small-snail', bg:'#6f8a66', still:1.93, dpr:1.25, label:'ガラスの下から見たカタツムリの足の裏。暗い帯が尾から頭へ進み、赤い点は帯が通るときだけ動く', setup(S){ const W = S.box.clientWidth, H = S.box.clientHeight, k = S.cv.width / W, GH = nar ? 128 : 124, VH = H - GH; S.U.ORG = { value:new S.T.Vector2((nar ? W * .5 : W * .46) * k, (H - VH * (nar ? .56 : .53)) * k) }; S.U.LEN = { value:(nar ? VH * .68 : W * .64) * k }; S.U.NAR = { value:nar ? 1 : 0 };
    const tex = (c, rep) => { const t = new S.T.CanvasTexture(c); if (rep) t.wrapS = S.T.RepeatWrapping; t.minFilter = S.T.LinearFilter; t.generateMipmaps = false; made.push(t); return { value:t }; }, R = rng(21);
    S.U.BG = tex(sheet(1024, 512, 1, g => { g.fillStyle = '#7d9a68'; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 90; i++){ const x = R() * 1024, y = R() * 512, r = 40 + R() * 110, k = R(), col = k < .4 ? '58,92,58' : k < .75 ? '150,178,112' : '226,232,196'; for (const o of [-1024, 0, 1024]){ const q = g.createRadialGradient(x + o, y, r * .55, x + o, y, r); q.addColorStop(0, `rgba(${col},.42)`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.beginPath(); g.arc(x + o, y, r, 0, TAU); g.fill(); } } }), 1);
    S.U.SHELL = tex(sheet(512, 512, 1, g => { g.filter = 'blur(9px)'; g.fillStyle = '#5a3a22'; g.beginPath(); g.arc(256, 256, 206, 0, TAU); g.fill(); g.lineCap = 'round'; const sp = (k, w0, c) => { for (let i = 0; i < 150; i++){ const a = i / 150 * TAU * 2.7, r = 12 + 178 * Math.pow(i / 150, 1.25), a2 = (i + 1.4) / 150 * TAU * 2.7, r2 = 12 + 178 * Math.pow((i + 1.4) / 150, 1.25); g.strokeStyle = c; g.lineWidth = w0 * (.18 + i / 150); g.beginPath(); g.moveTo(256 + Math.cos(a) * r * k, 256 + Math.sin(a) * r * k); g.lineTo(256 + Math.cos(a2) * r2 * k, 256 + Math.sin(a2) * r2 * k); g.stroke(); } }; sp(1, 62, '#a9753f'); sp(1.03, 24, '#d3a566'); sp(.9, 9, '#4a2c18'); sp(1.12, 7, '#4a2c18'); })); snail(S, W, H); } });
  return () => { off(); made.forEach(t => t.dispose()); }; };


/* 生き物と自然の動き表現集 — 天気・水・火
   形をなぞるのではなく、「何が先に起きて、何が遅れて付いてくるか」を計算で作る。
   雨粒の冠・くだける波は3D、稲妻・砂丘・雪の結晶・入道雲は2D、たき火は流れの計算、オーロラはシェーダー、竜巻はSVG。 */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm } = MX, PI = Math.PI;
const FONT = '"Noto Sans JP", system-ui, sans-serif';
const items = [];
const sprite = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * d)); c.height = Math.max(1, Math.ceil(h * d)); const g = c.getContext('2d'); g.scale(d, d); draw(g, c); return c; };
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const poly = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); };
const hex = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));

/* ---------- 1. 雨粒の冠（3D） ---------- 長さは cm、時間は 1/50 の遅さ */
items.push({ name:'雨粒の冠：へこみが水柱に変わる', en:'Drop Splash and Jet', h:400, wide:true, tags:['3D', '水', 'はね返る', 'スローモーション'],
  desc:'1滴の水が水面に落ちてからの約0.15秒を、50倍に引きのばしました。水の膜が冠の形に立ち、そのあいだに水面の下では<b>へこみが深くなり、閉じる勢いで真ん中から水柱が上がります</b>。右の図は、同じ瞬間を横から切ったものです。「押した力が、遅れて逆向きに返る」動きは、ボタンを押したあとの反応や、大きな数字が決まる瞬間の演出に使えます。',
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, SLOW = 50, LOOP = 8.2, NT = 128, NP = 88, G = 981 / SLOW / SLOW;
    S.sun.shadow.mapSize.set(1024, 1024); S.cam.setViewOffset(w, h, nar ? 0 : w * .13, nar ? h * .17 : 0, w, h);
    const bg = new T.Color('#f2d9b8'); S.scene.background = bg; S.scene.fog = new T.Fog(bg, 12, 30);
    // 1枚の皮：中心 → 水柱かへこみ → 冠の内側 → ふち → 冠の外側 → 水面、と1本の線をぐるりと回す
    const pos = new Float32Array((NT + 1) * NP * 3), nor = new Float32Array(pos.length), col = new Float32Array(pos.length), idx = [];
    for (let i = 0; i < NT; i++) for (let j = 0; j < NP - 1; j++){ const a = i * NP + j, b = a + NP; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.setIndex(idx);
    const wet = new T.MeshPhysicalMaterial({ color:0xffffff, vertexColors:true, roughness:.12, metalness:0, clearcoat:1, clearcoatRoughness:.04, side:T.DoubleSide }), skin = new T.Mesh(geo, wet); skin.frustumCulled = false; skin.castShadow = skin.receiveShadow = true; S.scene.add(skin);
    const wet1 = new T.MeshPhysicalMaterial({ color:0xffffff, roughness:.1, clearcoat:1, clearcoatRoughness:.04 });
    const NB = 64, balls = new T.InstancedMesh(new T.SphereGeometry(1, 20, 14), wet1, NB); balls.castShadow = true; balls.frustumCulled = false; S.scene.add(balls);
    // 冠の指：太さと高さが少しずつちがう
    const R = rng(21), F = 17, fing = [...Array(F)].map((_, i) => ({ a:(i + (R() - .5) * .5) / F * TAU, h:.55 + R() * .75, out:.8 + R() * .5, cut:9 + R() * 7, r:.05 + R() * .05, two:R() < .5 }));
    const th = [...Array(NT + 1)].map((_, i) => i / NT * TAU), spike = th.map(a => { let s = 0; for (const f of fing){ const d = Math.abs(mod(a - f.a + PI, TAU) - PI) * F / PI; s = Math.max(s, f.h * Math.pow(clamp(1 - d), 2.2)); } return s; }), wob = th.map(a => .5 * noise(Math.cos(a) * 2.2 + 9, Math.sin(a) * 2.2 + 4));
    const HIT = 12;                                                    // 当たる時刻（ミリ秒）
    const Rc = (m) => m <= 0 ? 0 : m < 24 ? 1.3 * Math.pow(m / 24, .42) : 1.3 * Math.pow(clamp(1 - (m - 24) / 17), .55);
    const crown = (m) => m <= 0 ? 0 : m < 12 ? 1.18 * (1 - Math.pow(1 - m / 12, 2)) : 1.18 * clamp(1 - Math.pow((m - 12) / 17, 2));
    const cav = (m) => m <= 0 ? 0 : m < 24 ? 1.45 * (1 - Math.pow(1 - m / 24, 2.4)) : 1.45 * clamp(1 - Math.pow((m - 24) / 15, 2));
    const CUT = 64, GB = G * 1.9, jet0 = (m) => { const s = (m - 37) / 1000 * SLOW; return m < 37 ? 0 : 2.35 * s - .82 * s * s; }, JC = jet0(CUT), jet = (m) => m < CUT ? jet0(m) : JC * clamp(1 - Math.pow((m - CUT) / 34, 1.5));      // 水柱の高さ
    const ring = (r, m, m0, A) => { const s = (m - m0) / 20; if (s <= 0) return 0; const c = 1.05, d = r - c * s - .35; return A * Math.cos(d * 5.2) * Math.exp(-d * d * 1.5) * Math.exp(-s * .32) * inv(0, .7, s) / (1 + r * .35); };
    const surf = (r, m) => ring(r, m, 8, .1) + ring(r, m, 34, .13) + ring(r, m, 52, .1) + ring(r, m, 98, .11) + ring(r, m, 126, .14) + ring(r, m, 139, .08);
    const P = [...Array(NP)].map(() => [0, 0, 0, 0]);                    // r, y, ふちの重み, 薄さ
    const J1 = 34, C1 = 22, tip = { on:false, y:0, r:.2 };
    const profile = (m) => {
      const rc = Rc(m), H = crown(m), D = cav(m), J = jet(m), k = sm(34, 39, m) * sm(0, .12, J + (m < 60 ? .12 : 0)), lean = .42 * sm(0, 14, m), th0 = .055 + .05 * H, base = Math.max(rc, .02), cut = m > CUT;
      for (let j = 0; j < J1; j++){                                       // 中心：へこみ／水柱
        const q = j / (J1 - 1), r = q * Math.max(base, k * .95), yc = -D * Math.pow(clamp(1 - (r / Math.max(base, .02)) ** 2), .62);
        let rj, yj; const n = 9; if (j < n){ const a = j / (n - 1) * PI * .8, br = cut ? .085 : .2; rj = Math.sin(a) * br; yj = J - (cut ? .3 : 0) - br + Math.cos(a) * br; } else { const u = (j - n + 1) / (J1 - n), top = J - (cut ? .3 : 0) - (cut ? .12 : .34); yj = top * Math.pow(1 - Math.pow(u, .8), 1.5); const neck = cut ? .085 : lerp(.13, .06, sm(50, CUT, m)); rj = lerp(neck, .16, sm(0, .5, u)) + .8 * Math.pow(u, 4.5); }
        P[j][0] = lerp(r, rj, k); P[j][1] = lerp(yc, yj + yc * (1 - k), k); P[j][2] = 0; P[j][3] = k * inv(.2, 1, P[j][1]) * .5; }
      const r0 = P[J1 - 1][0], y0 = P[J1 - 1][1], up = (u) => [base + lean * H * Math.pow(u, 1.7) + (1 - u) * 0, H * u];
      for (let j = 0; j < C1; j++){ const u = (j + 1) / C1, [a, b] = up(u); P[J1 + j][0] = Math.max(r0, a - th0 * .5 * (1 - u * .5)); P[J1 + j][1] = b + y0 * (1 - u); P[J1 + j][2] = Math.pow(u, 5); P[J1 + j][3] = clamp(H * 1.4) * sm(.1, 1, u); }
      for (let j = 0; j < C1; j++){ const u = 1 - j / (C1 - 1), [a, b] = up(u); P[J1 + C1 + j][0] = Math.max(r0, a + th0 * .5 * (1 - u * .5)) + .5 * H * Math.pow(1 - u, 4); P[J1 + C1 + j][1] = H * Math.pow(u, 1 + .7 * (1 - u)); P[J1 + C1 + j][2] = Math.pow(u, 5); P[J1 + C1 + j][3] = clamp(H * 1.4) * sm(.1, 1, u); }
      const j0 = J1 + C1 * 2, rs = P[j0 - 1][0]; for (let j = j0; j < NP; j++){ const u = (j - j0 + 1) / (NP - j0); P[j][0] = rs + (1 - Math.pow(1 - u, .72)) * 5 + Math.pow(u, 7) * 22; P[j][1] = 0; P[j][2] = P[j][3] = 0; }
      for (let j = J1; j < NP; j++) P[j][1] += surf(P[j][0], m) * (1 - P[j][3]); if (m > 34) for (let j = 0; j < J1; j++) P[j][1] += surf(P[j][0], m) * sm(34, 39, m) * lerp(sm(.2, .9, P[j][0]), 1, sm(92, 100, m));
      tip.y = J; return P;
    };
    const cA = new T.Color('#06505f'), cB = new T.Color('#a5e0d6'), cD = new T.Color('#04303b'), cR = new T.Color('#e0492a'), cW = new T.Color('#2f9aa0'), [A3, B3, D3, R3] = [cA, cB, cD, cR].map(c => [c.r, c.g, c.b]), M = new T.Matrix4(), q0 = new T.Quaternion(), v = new T.Vector3(), sc = new T.Vector3();
    const v0 = (f) => { const s = f.cut / 1000 * SLOW, tt = [Rc(f.cut) + .42 * crown(f.cut) + .05, crown(f.cut) * (1 + .5 * f.h)]; return { r:tt[0], y:tt[1], vr:.62 * f.out, vy:.3 + f.h * .3, s }; };
    const paint = (m) => {
      const ms = m - HIT; profile(ms); const H = crown(ms), red = sm(36, 40, ms) * (1 - sm(CUT - 1, CUT + 1, ms)), sp = clamp(ms / 6) * (ms < 12 ? 1 : 1 - .55 * inv(14, 28, ms));
      for (let i = 0; i <= NT; i++){ const c = Math.cos(th[i]), s = Math.sin(th[i]); for (let j = 0; j < NP; j++){ const p = P[j], o = (i * NP + j) * 3, e = p[2] * H * sp * (spike[i] * .62), r = p[0] * (1 + (j >= J1 ? wob[i] * .1 * p[3] : 0)) + e * .42; pos[o] = c * r; pos[o + 1] = p[1] + e; pos[o + 2] = s * r; } }
      for (let i = 0; i <= NT; i++){ const i1 = i === NT ? 1 : i + 1, i0 = i === 0 ? NT - 1 : i - 1; for (let j = 0; j < NP; j++){ const o = (i * NP + j) * 3, a = (i1 * NP + j) * 3, b = (i0 * NP + j) * 3, jn = Math.min(NP - 1, j + 1), jp = Math.max(0, j - 1), d = (i * NP + jn) * 3, e = (i * NP + jp) * 3;
        const ux = pos[a] - pos[b], uy = pos[a + 1] - pos[b + 1], uz = pos[a + 2] - pos[b + 2], wx = pos[d] - pos[e], wy = pos[d + 1] - pos[e + 1], wz = pos[d + 2] - pos[e + 2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz); if (l < 1e-9 || j === 0){ nx = 0; ny = 1; nz = 0; } else { nx /= l; ny /= l; nz /= l; }
        nor[o] = nx; nor[o + 1] = ny; nor[o + 2] = nz; const t = P[j][3] * .8, dk = clamp(-P[j][1] / 1.3) * .8, rd = j < J1 ? red * sm(18, 7, j) : 0; for (let q = 0; q < 3; q++){ const a1 = A3[q] + (D3[q] - A3[q]) * dk, b1 = a1 + (B3[q] - a1) * t; col[o + q] = b1 + (R3[q] - b1) * rd; } } }
      geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = geo.attributes.color.needsUpdate = true;
      // 玉：落ちてくる粒、指の先の玉（付いたまま → ちぎれて飛ぶ）、水柱の先の玉
      let n = 0; const put = (x, y, z, r, sy = 1, c = cW) => { if (n >= NB || r <= 0) return; balls.setColorAt(n, c); balls.setMatrixAt(n++, M.compose(v.set(x, y, z), q0, sc.set(r / Math.sqrt(sy), r * sy, r / Math.sqrt(sy)))); };
      if (ms < 1.2){ put(0, .2 - (ms) / 1000 * SLOW * (720 / SLOW), 0, .205, .94, cR); }
      for (const f of fing){ const g0 = v0(f), c = Math.cos(f.a), s = Math.sin(f.a); if (ms > 4 && ms < f.cut){ const e = H * sp * f.h * .62, rr = Rc(ms) + .42 * sm(0, 14, ms) * H + e * .42; put(c * rr, H + e, s * rr, f.r * inv(4, 9, ms)); }
        else if (ms >= f.cut){ const e = crown(f.cut) * f.h * .62, r1 = Rc(f.cut) + .42 * sm(0, 14, f.cut) * crown(f.cut) + e * .42, y1 = crown(f.cut) + e, u = (ms - f.cut) / 1000 * SLOW, y = y1 + g0.vy * u - GB * u * u / 2, r = r1 + g0.vr * u; if (y > -.1) put(c * r, y, s * r, f.r * (1 + .12 * Math.sin(u * 14) * Math.exp(-u * 2)), 1); if (f.two){ const u2 = u - .12, y2 = y1 - .1 + g0.vy * .72 * u2 - GB * u2 * u2 / 2, q = r1 + g0.vr * .8 * u2; if (u2 > 0 && y2 > -.1) put(c * q, y2, s * q, f.r * .55); } } }
      if (ms > CUT){ const u = (ms - CUT) / 1000 * SLOW, y = JC - .2 + .5 * u - GB * u * u / 2; if (y > -.25) put(0, y, 0, .2, 1 + .16 * Math.sin(u * 9) * Math.exp(-u * 1.4), cR); }
      balls.count = n; balls.instanceMatrix.needsUpdate = true; if (balls.instanceColor) balls.instanceColor.needsUpdate = true;
    };
    const word = [[-9, '落ちてくる'], [0, '水面をたたく'], [3, '冠が立つ'], [15, '冠がくずれる'], [22, 'へこみが最も深い'], [27, 'へこみが閉じる'], [37, '水柱が上がる'], [CUT, '先がちぎれる'], [98, '柱が沈む'], [126, '輪が広がる']];
    let ms = 0;
    S.frame = (dt, t) => { ms = mod(t, LOOP) / SLOW * 1000; paint(ms); };
    // 横の図：同じ線を、断面で見せる
    S.after = (c, pw, ph) => { const k = pw / w, m = ms - HIT; c.save(); c.scale(k, k);
      const bw = nar ? w - 24 : Math.min(300, w * .31), bh = nar ? 136 : 250, x = nar ? 12 : w - bw - 26, y = nar ? h - bh - 12 : (h - bh) / 2 + 6, u = nar ? 31 : 52, ox = x + bw / 2, oy = y + bh * (nar ? .56 : .55);
      c.fillStyle = '#fbf3e6'; c.fillRect(x, y, bw, bh); c.save(); c.beginPath(); c.rect(x, y, bw, bh); c.clip();
      c.beginPath(); for (let j = NP - 1; j >= 0; j--) c.lineTo(ox - P[j][0] * u, oy - P[j][1] * u); for (let j = 0; j < NP; j++) c.lineTo(ox + P[j][0] * u, oy - P[j][1] * u); c.lineTo(x + bw + 40, y + bh + 9); c.lineTo(x - 40, y + bh + 9); c.closePath(); c.fillStyle = '#2b8d95'; c.fill(); c.strokeStyle = '#0b3f49'; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke();
      c.fillStyle = '#d9502e'; if (m > 38 && m <= CUT){ c.beginPath(); c.arc(ox, oy - (jet(m) - .2) * u, .185 * u, 0, TAU); c.fill(); } if (m < 1.2){ c.beginPath(); c.arc(ox, oy - (.2 - m / 1000 * 720) * u, .205 * u, 0, TAU); c.fill(); } if (m > CUT){ const s = (m - CUT) / 1000 * SLOW, yy = JC - .2 + .5 * s - GB * s * s / 2; if (yy > -.2){ c.beginPath(); c.arc(ox, oy - yy * u, .2 * u, 0, TAU); c.fill(); } }
      c.setLineDash([4, 5]); c.strokeStyle = 'rgba(11,63,73,.45)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, oy); c.lineTo(x + bw, oy); c.stroke(); c.setLineDash([]); c.restore();
      c.fillStyle = '#12343b'; c.font = `700 13px ${FONT}`; c.textBaseline = 'top'; let s = ''; for (const [a, b] of word) if (m >= a) s = b; c.fillText('横から切った図', x + 12, y + 10); const num = Math.max(0, Math.round(m)); c.textAlign = 'right'; c.fillText(`${num} ミリ秒後`, x + bw - 12, y + 10); c.textAlign = 'left';
      c.font = `900 ${nar ? 16 : 20}px ${FONT}`; c.fillStyle = '#12343b'; c.fillText(s, nar ? 14 : 24, nar ? 12 : 20); c.restore(); };
  }, { cam:[0, 3.0, 7.4], target:[0, .62, 0], fov:30, env:.75, sun:2.4, sunAt:[-5, 7, -3], shadow:4, still:1.0, fit:1.1, label:'1滴の水が水面に落ち、冠の形に広がり、へこみが閉じて真ん中から水柱が上がる3Dの図' }),
  recipe:[['時間', '冠が最も高い：当たって12ミリ秒後 → へこみが最も深い：24ミリ秒後 → 水柱が出る：37ミリ秒後 → 先がちぎれる：64ミリ秒後。見本はこの50倍の遅さ（1周 8.2秒）'], ['大きさ', '粒は直径4.1mm、冠の高さ約1.2cm（指の先はもっと上）、へこみの深さ約1.5cm、水柱は約1.7cm'], ['冠の指', '17本。間隔・高さ・太さを少しずつ変え、当たって9〜16ミリ秒後に先の玉がちぎれる'], ['色', '水 #06505f・うすい膜 #a5e0d6・背景 #f2d9b8。目印にした最初の1滴だけ朱 #e0492a']],
  reduce:'冠がいちばん高い瞬間の1枚で止めます。',
  prompt:`1滴の水が水面に落ちて「冠」ができ、そのあと真ん中から水柱が上がるまでを、three.js の3Dで作ってください。高速度カメラの写真のような見た目：背景は温かい砂色 #f2d9b8、水はつやのある深い青緑 #06505f、うすい膜の所だけ明るい #a5e0d6。最初の1滴は目印に朱 #e0492a。
・形の作り方：中心から外へ「水柱かへこみ → 冠の内側 → 冠のふち → 冠の外側 → 水面」と続く1本の線を毎フレーム計算し、ぐるりと1周回して1枚の皮にする。部品を別々に置かない。
・時間は本物の50倍の遅さで、1周8.2秒。当たった瞬間を0として、12ミリ秒：冠が最も高い（約1.2cm）、24ミリ秒：へこみが最も深い（約1.5cm）、37ミリ秒：へこみが閉じて水柱が出る、64ミリ秒：水柱の先が玉になってちぎれる、約100ミリ秒：柱が沈む、約126ミリ秒：玉が落ちてもう一度小さな輪。
・動き：冠はすばやく立って、ゆっくり止まり、開きながら崩れる。へこみは冠より遅れて深くなり、閉じるときは加速する。水柱は重力で減速する。
・冠のふちは17本のとがった指にする。間隔・高さはふぞろい。指の先の玉は、9〜16ミリ秒のあいだにばらばらの時刻でちぎれ、弧をえがいて落ちる。
・輪の波は、外へ広がるほど低くなる。一度に全部を動かさず、輪→柱→輪の順に。
・右に、同じ線を使った「横から切った図」を並べ、上に「○ミリ秒後」を出す。スマホの幅では、図を下に置く。`,
  code:`const crown  = t < 12 ? H * (1 - (1 - t / 12) ** 2) : H * (1 - ((t - 12) / 17) ** 2);   // t はミリ秒
const cavity = t < 24 ? D * (1 - (1 - t / 24) ** 2.4) : D * (1 - ((t - 24) / 15) ** 2); // 冠より遅れる
const s = (t - 37) / 1000 * 50;                       // へこみが閉じてから、水柱
const jet = t < 37 ? 0 : 2.35 * s - .82 * s * s;
for (const angle of around) for (const [r, y] of profile) // 1本の線を1周回して皮にする
  skin.push(Math.cos(angle) * r, y, Math.sin(angle) * r);` });

/* ---------- 2. 稲妻（2D・墨と朱） ---------- 背景は紙のまま変えない。光は「線の太さと朱色」で見せる */
items.push({ name:'稲妻：下りる枝と、上る光', en:'Leader and Return Stroke', h:420, wide:true, tags:['2D', '墨絵', '枝分かれ', 'スローモーション'],
  desc:'稲妻は、1本の線が上から落ちてくるのではありません。まず<b>暗い枝が探りながら少しずつ下り</b>、高い塔の先から細い線が迎えに出て、つながった瞬間に、明るい光が<b>地面から雲へ上ります</b>。丸い窓は、枝の先を追いかける拡大です。画面を光らせず、線の太さと朱色だけで強さを見せているので、目に負担がかかりません。「探す → 出会う → 一気に通る」は、接続や照合が済んだ知らせに合います。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, K = { paper:'#ebe4d4', ink:'#23211f', grey:'#6d675e', red:'#d3341b', core:'#fff4de' }, gy = h * (nar ? .93 : .92), tx = w * (nar ? .6 : .4), TH = h * (nar ? .13 : .15), top = h * (nar ? .17 : .13), DOWN = 3.1, STEP = nar ? 24 : 18, SP = nar ? 1.05 : 1.7, RUN = .95, LOOP = 9.6;
    const mg = nar ? { x:w * .235, y:h * .67, r:w * .19, z:2.7 } : { x:w * .81, y:h * .5, r:Math.min(h * .35, w * .16), z:3.3 };
    // 折れ線：まっすぐな1歩を、中点をずらして細かく曲げる
    const jag = (R, a, b, amp) => { let p = [a, b]; for (let k = 0; k < 3; k++){ const q = [p[0]]; for (let i = 1; i < p.length; i++){ const [x0, y0] = p[i - 1], [x1, y1] = p[i], L = Math.hypot(x1 - x0, y1 - y0), d = (R() - .5) * L * amp; q.push([(x0 + x1) / 2 - (y1 - y0) / L * d, (y0 + y1) / 2 + (x1 - x0) / L * d], p[i]); } p = q; } return p; };
    let segs, joint, fo, strs, seed = -1;
    const grow = (n) => { const R = rng(40 + n * 17); segs = []; strs = []; const tipY = gy - TH, meet = [tx + (R() - .5) * 10, tipY - h * .11], y0 = top, L = (meet[1] - y0) / STEP;
      let tips = [{ x:tx + w * (nar ? .02 : .05) * (R() - .3), y:y0, a:PI / 2, par:-1, main:true, life:99, wd:1 }];
      for (let k = 0; k < STEP; k++){ const next = [];
        for (const t of tips){ const left = STEP - k; let a = lerp(t.a, PI / 2, t.main ? .3 : .16) + (R() - .5) * (t.main ? .95 : .8), len = L * SP * (.75 + R() * .5), x, y;
          if (t.main){ y = y0 + (meet[1] - y0) * (k + 1) / STEP; x = t.x + (R() - .5) * L * (nar ? 1.9 : 2.4) + (meet[0] - t.x) / left * (left < 6 ? 1.1 : .5); if (left === 1) [x, y] = meet; }
          else { for (const o of tips) if (o !== t){ const dx = t.x - o.x, d = Math.abs(dx) + 1; if (d < w * .06) a -= Math.sign(dx) * .16; } a = clamp(a, PI / 2 - 1.2, PI / 2 + 1.2); x = t.x + Math.cos(a) * len; y = t.y + Math.sin(a) * len; a = Math.atan2(y - t.y, x - t.x); }
          if (y > gy - h * .07 && !t.main) continue;
          const id = segs.length; segs.push({ p:jag(R, [t.x, t.y], [x, y], .55), k, par:t.par, main:t.main, len:Math.hypot(x - t.x, y - t.y), wd:t.wd, hair:[...Array(3)].map(() => [(R() - .5) * 1.5, .4 + R() * .8]) });
          const da = Math.atan2(y - t.y, x - t.x); next.push({ ...t, x, y, a:da, par:id, life:t.life - 1 });
          if (k > 1 && k < STEP - 3 && R() < (t.main ? .42 : .2) && tips.length + next.length < 26){ const s = t.main ? (tips.side = -(tips.side || (R() < .5 ? 1 : -1))) : (R() < .5 ? 1 : -1); next.push({ x, y, a:PI / 2 - s * (.55 + R() * .5), par:id, main:false, life:4 + R() * (t.main ? 13 : 5), wd:t.wd * .62 }); } }
        const side = tips.side; tips = next.filter(t => t.life > 0); tips.side = side; }
      // 迎えに行く上向きの線：塔の先（つながる）と、まわりの木（届かない）
      strs.push({ p:jag(R, [tx, tipY], meet, .5), main:true }); for (const [x, l] of nar ? [[.86, .045], [.36, .03]] : [[.235, .05], [.545, .055], [.62, .035]]) strs.push({ p:jag(R, [w * x, gy - h * .055], [w * x + (R() - .5) * 14, gy - h * (.055 + l)], .7) });
      // つながった所からの道のり。帰りの光は、この順に届く
      joint = meet; let last = segs.length - 1; while (!segs[last].main) last--; let d = 0; for (let i = last; i >= 0; i = segs[i].par){ segs[i].end = d; d += segs[i].len; segs[i].d = d; } const total = d; segs.forEach(s => { if (s.main) return; const q = segs[s.par]; s.from = q.main ? q.end : q.from + q.len; }); segs.total = total; };
    const cloud = sprite(w, h, dpr, (c) => { c.fillStyle = K.paper; c.fillRect(0, 0, w, h); const R = rng(3);
      for (let i = 0; i < 260; i++){ const x = R() * w * 1.1 - w * .05, k = R(), y = h * (-.05 + (nar ? .23 : .19) * k * k) + h * .035 * noise(x / w * 6), r = h * (.05 + R() * .1), q = c.createRadialGradient(x, y - r * .2, r * .1, x, y, r); q.addColorStop(0, 'rgba(45,42,40,.13)'); q.addColorStop(.8, 'rgba(45,42,40,.1)'); q.addColorStop(1, 'rgba(45,42,40,0)'); c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(35,33,31,.05)'; for (let i = 0; i < 90; i++){ const x = R() * w; c.fillRect(x, h * .2, .8 + R() * 2, h * (.1 + R() * .45)); }
      for (let i = 0; i < 2600; i++){ c.fillStyle = R() < .5 ? 'rgba(255,255,255,.22)' : 'rgba(60,50,40,.07)'; c.fillRect(R() * w, R() * h, 1 + R() * 2.4, 1); } });
    const land = () => { g.fillStyle = K.ink; g.beginPath(); g.moveTo(-5, h + 5); g.lineTo(-5, gy + 6); g.bezierCurveTo(w * .2, gy - 8, w * .3, gy + 2, tx, gy); g.bezierCurveTo(w * .7, gy - 2, w * .8, gy + 12, w + 5, gy - 6); g.lineTo(w + 5, h + 5); g.fill();
      // 火の見やぐら
      const b = TH * .2, t = TH * .1, y1 = gy - TH * .74; g.strokeStyle = K.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(tx - b, gy + 3); g.lineTo(tx - t, y1); g.moveTo(tx + b, gy + 3); g.lineTo(tx + t, y1); g.stroke(); g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 4; i++){ const u = i / 4, v = (i + 1) / 4, X = (q) => lerp(b, t, q), Y = (q) => lerp(gy + 3, y1, q); g.moveTo(tx - X(u), Y(u)); g.lineTo(tx + X(v), Y(v)); g.moveTo(tx + X(u), Y(u)); g.lineTo(tx - X(v), Y(v)); g.moveTo(tx - X(v), Y(v)); g.lineTo(tx + X(v), Y(v)); } g.stroke();
      g.fillRect(tx - TH * .16, y1 - 1, TH * .32, 3); g.fillRect(tx - TH * .13, y1 - TH * .1, 1.4, TH * .1); g.fillRect(tx + TH * .13 - 1, y1 - TH * .1, 1.4, TH * .1); g.beginPath(); g.moveTo(tx - TH * .19, y1 - TH * .09); g.lineTo(tx, y1 - TH * .2); g.lineTo(tx + TH * .19, y1 - TH * .09); g.fill(); g.fillRect(tx - .8, gy - TH, 1.6, TH * .1);
      for (const [x, s] of nar ? [[.36, 1], [.86, 1.1], [.92, .8]] : [[.2, .8], [.235, 1.1], [.26, .7], [.545, 1.15], [.575, .8], [.62, .9]]){ const X = w * x, H = h * .055 * s; g.beginPath(); g.moveTo(X, gy - H); g.lineTo(X + H * .32, gy + 8); g.lineTo(X - H * .32, gy + 8); g.fill(); } };
    const path = (p, u = 1, rev) => { const n = p.length - 1, m = clamp(u) * n, at = (i) => rev ? p[n - i] : p[i]; g.beginPath(); g.moveTo(...at(0)); for (let i = 1; i <= Math.floor(m); i++) g.lineTo(...at(i)); const f = m - Math.floor(m); if (f > 0 && m < n){ const a = at(Math.floor(m)), b = at(Math.floor(m) + 1); g.lineTo(lerp(a[0], b[0], f), lerp(a[1], b[1], f)); } };
    // 1回分：下りる（DOWN秒）→ 迎える → つながる → 上る → 薄れる → 2回目
    const T1 = .5 + DOWN, TU = T1 - .42, T2 = T1 + .16, T3 = T2 + RUN + 1.05, T4 = T3 + .45;
    const scene = (t, q) => { g.lineCap = g.lineJoin = 'round';
      const wave = (t0) => (t - t0) / RUN * segs.total, W1 = wave(T2), W2 = wave(T4), off = 1 - sm(LOOP - 1.3, LOOP - .4, t);
      const heat = (x, W, dk) => W < x ? 0 : Math.exp(-(W - x) / segs.total * dk);
      for (const s of segs){ const b = .5 + s.k / STEP * DOWN, u = (t - b) / .05; if (u <= 0) continue; const age = t - b, fresh = Math.exp(-age * 5);        // 一歩は素早く、次の一歩まで休む
        const x = s.main ? s.end : s.from, after = W1 > x ? Math.exp(-(W1 - x) / segs.total * .5) : 1;
        g.globalAlpha = off * (.25 + .75 * after) * lerp(s.main ? .8 : .5, 1, fresh); g.strokeStyle = fresh > .3 ? K.ink : K.grey; g.lineWidth = ((s.main ? 1.5 : 1.1 * s.wd + .3) + 2.2 * fresh) * q; path(s.p, u); g.stroke();
        if (fresh > .12 && t < T2){ const e = s.p[s.p.length - 1], a0 = Math.atan2(e[1] - s.p[4][1], e[0] - s.p[4][0]), R0 = segs.total / STEP; g.globalAlpha = fresh * .7; g.lineWidth = .8 * q; g.beginPath(); for (const [a, l] of s.hair){ g.moveTo(e[0], e[1]); g.lineTo(e[0] + Math.cos(a0 + a) * R0 * l, e[1] + Math.sin(a0 + a) * R0 * l); } g.stroke(); } }
      for (const s of strs){ const u = sm(TU, s.main ? T1 + .05 : T1 - .1, t); if (u <= 0) continue; g.globalAlpha = s.main ? off * lerp(1, .3, sm(T2 + RUN, T2 + RUN + .8, t)) : 1 - sm(T2, T2 + .5, t); g.strokeStyle = K.red; g.lineWidth = (s.main ? 2.4 : 1.6) * q; path(s.p, u * (s.main ? 1 : .9)); if (s.main || t < T2 + .5) g.stroke(); }
      // 帰りの光：地面から雲へ。通った所が太く朱くなり、枝へは分かれ目から下向きに流れこむ
      for (const pass of [0, 1]) { for (const s of [...segs, ...strs.slice(0, 1).map(q => ({ p:[...q.p].reverse(), main:true, end:-1, len:1, wd:1, str:1 }))]){ let I = 0, u = 1; const x = s.main ? s.end : s.from;
          for (const [W, A, k] of [[W1, 1, s.main ? 1.25 : 5], [W2, s.main ? .8 : 0, 2.4]]){ if (W <= x || !A) continue; const v = A * heat(x, W, k); if (v > I){ I = v; u = (W - x) / Math.max(4, s.len); } }
          I *= off; if (I < .03) continue; g.globalAlpha = clamp(I * 1.7); g.lineWidth = (s.main ? 3 + 11 * I : 1 + 6 * I * s.wd) * (pass ? .34 : 1) * lerp(1, q, .55); g.strokeStyle = pass ? K.core : K.red; if (pass && I < .3) continue; path(s.p, u, s.main && !s.str); g.stroke(); } }
      // 2回目は、同じ道を枝なしで一気に下りる
      if (t > T3 && t < T4){ const D = (1 - (t - T3) / (T4 - T3)) * segs.total; g.globalAlpha = 1; g.strokeStyle = K.ink; for (const s of segs) if (s.main && s.d > D){ g.lineWidth = (1.2 + 3.5 * Math.exp(-(s.d - D) / segs.total * 5)) * q; path(s.p, (s.d - D) / s.len); g.stroke(); } }
      g.globalAlpha = 1; land(); };
    grow(0); let cur = 0; fo = [tx, top + h * .06];
    // 拡大窓は、下りていく枝の先を追いかけ、最後は塔の先で待つ
    S.sim = (dt, time) => { const t = mod(time, LOOP), home = [tx, gy - TH - h * .055]; let a = home; if (t < TU || (t > LOOP - .5)) { const k = t > LOOP - .5 ? 0 : clamp(Math.ceil((t - .5) / DOWN * STEP), 0, STEP - 1); let q = null; for (const s of segs) if (s.main && s.k <= k) q = s; const e = q.p[q.p.length - 1]; a = [e[0], Math.min(e[1], home[1])]; } fo[0] = damp(fo[0], a[0], 7, dt); fo[1] = damp(fo[1], a[1], 7, dt); };
    S.frame = (dt, time) => { const t = mod(time, LOOP), n = Math.floor(time / LOOP) % 5; if (n !== cur) grow(cur = n);
      g.drawImage(cloud, 0, 0, w, h); scene(t, 1);
      // 丸い拡大窓：下りてきた枝と、塔から迎える線が出会う所
      const { x, y, r, z } = mg, [cx, cy] = fo, rr = r / z, a = Math.atan2(y - cy, x - cx), d = Math.hypot(x - cx, y - cy), o = Math.acos((rr - r) / d); g.strokeStyle = 'rgba(35,33,31,.55)'; g.lineWidth = 1; g.beginPath(); for (const s of [-1, 1]){ g.moveTo(cx + rr * Math.cos(a + s * o), cy + rr * Math.sin(a + s * o)); g.lineTo(x + r * Math.cos(a + s * o), y + r * Math.sin(a + s * o)); } g.moveTo(cx + rr, cy); g.arc(cx, cy, rr, 0, TAU); g.stroke();
      g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = '#f7f1e3'; g.fillRect(x - r, y - r, r * 2, r * 2); g.translate(x, y); g.scale(z, z); g.translate(-cx, -cy); scene(t, .62); g.restore(); g.strokeStyle = K.ink; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
      const s = t < .5 ? '' : t < TU ? '暗い枝が、探りながら下りる' : t < T1 + .05 ? '地面から、細い線が迎えに出る' : t < T2 ? 'つながった' : t < T2 + RUN + .35 ? '光は、地面から雲へ上る' : t < T3 ? '' : t < T4 ? '同じ道を、もう一度下りる' : t < T4 + RUN + .3 ? '2回目の光も、上へ' : '';
      if (s){ g.font = `900 ${nar ? 16 : 20}px ${FONT}`; g.textBaseline = 'middle'; const W = g.measureText(s).width, X = nar ? 12 : 22, Y = nar ? 26 : 32; g.fillStyle = K.paper; g.fillRect(X - 6, Y - 16, W + 18, 32); g.fillStyle = K.ink; g.fillText(s, X + 3, Y + 1); } };
  }, { label:'雲から枝分かれしながら下りる暗い線と、塔から迎える線がつながり、朱色の光が地面から雲へ上る墨絵ふうの図', still:4.15, cls:'mx-c-weather-tall' }),
  recipe:[['時間', '下りる枝 3.1秒（18歩。1歩ずつ進んで休む）→ 迎えの線 0.42秒 → 上る光 0.95秒 → 1.05秒おいて、同じ道を2回目'], ['本物の時間', '枝は1歩 約50m・約50マイクロ秒の休み、下りきるまで約50ミリ秒。上る光はその数百分の1'], ['枝', '分かれる角度 約32〜60度。下向きから69度より外へは曲げない。近い枝どうしは離れる'], ['線の太さ', '下りる枝 1.5px（進んだばかりは3.7px）→ 上る光 最大14px、外側が朱・内側が生成り'], ['色', '紙 #ebe4d4・墨 #23211f・朱 #d3341b。背景の明るさは変えない']],
  reduce:'光が雲へ上っている途中の1枚で止めます。',
  prompt:`稲妻が起きる順番を、Canvas 2D で「墨絵」のように見せてください。紙色 #ebe4d4、上に墨のにじみの雲、下に黒い地面と高い塔。光は朱 #d3341b。背景は光らせない（画面を明滅させない）。
・順番：①雲の下から、墨の細い線が18歩で下りる（3.1秒）。1歩は0.05秒で伸び、次の1歩まで休む。伸びたばかりの所は濃く太く、すぐ細い灰色になる。先に短い毛のような線を出す ②歩くたびに枝分かれする。枝は32〜60度に開き、下へ向かい、近い枝から離れ、途中で止まる ③先が塔に近づくと、塔の先から朱の細い線が0.42秒で迎えに出る。まわりの木からも短い線が出るが、届かない ④つながると、太い朱の線（最大14px、内側は生成り）が、つながった所から雲へ向かって0.95秒で上る ⑤上る途中、通り過ぎた分かれ目から、枝の先へ向けて細く朱が流れこみ、すぐ消える ⑥1秒ほどおいて、墨の線が同じ道を枝なしで一気に下り、もう一度、少し弱い光が上る。
・しくみ：線は「親の区切り」を持つ木の形で覚える。各区切りに、つながった所からの道のりを付け、光の先頭の位置と比べて太さと濃さを決める。
・横に丸い拡大窓を置き、下りる間は枝の先を追いかけ、最後は塔の先で待つ。スマホの幅では左の中ほどに小さく置く。
・毎回ちがう形の枝にする（乱数の種を変える）。`,
  code:`// 枝は木の形。各区切りに、つながった所からの道のり d を付けておく
for (const s of segments) s.d = s.main ? s.toGround : joint(s).d + s.along;
const front = (t - contact) / .95 * total;       // 光の先頭。地面側から雲へ進む
for (const s of segments){
  if (front < s.d) continue;                     // まだ届いていない
  const glow = Math.exp(-(front - s.d) / total * (s.main ? 1.25 : 5)); // 枝はすぐ消える
  draw(s, 3 + 11 * glow, '#d3341b');
}` });

/* ---------- 3. 砂丘（2D・切り絵の断面） ---------- 砂の量は増えも減りもしない。積もった順に色を変えて、縞が残る様子も計算する */
items.push({ name:'砂丘：ためて崩れて、前へ進む', en:'Marching Dune', h:400, wide:true, tags:['2D', '切り絵', 'なだれ', '断面'],
  desc:'風が砂丘を押しているのではありません。風上の坂から運ばれた砂粒が<b>頂の先に少しずつたまり、斜面が約34度を越えると一気に崩れます</b>。そのくり返しで、砂丘の全体がゆっくり前へ歩きます。崩れた順に色を変えてあるので、斜めの縞が中に残り、枯れ木が埋もれてはまた出てくる様子も見えます。「少しずつためて、限界で動く」は、進み具合の表示や、通知をまとめて出す場面の手本になります。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, dx = nar ? 1 : 1.5, N = Math.ceil(w / dx) + 60, HH = nar ? 62 : 158, base = h * (nar ? .9 : .86), WL = nar ? 172 : 500, V = nar ? 4 : 8.6, tc = Math.tan(34 * PI / 180), tr = Math.tan(31 * PI / 180), SLIDE = 1, CX = nar ? .66 : .62;
    const pal = ['#e9b765', '#d9944a', '#f0cc8b', '#c97a3b'].map(c => { const [r, a, b] = hex(c); return 255 << 24 | b << 16 | a << 8 | r; }), hot = '#e2472a';
    // 柱ごとに、下から積んだ層を [上の高さ, 色] で覚える
    const col = [...Array(N)].map(() => ({ h:0, L:[] })), at = (i) => col[mod(i, N)], R = rng(12);
    const add = (c, d, k) => { c.h += d; const l = c.L[c.L.length - 1]; if (l && l[1] === k) l[0] = c.h; else c.L.push([c.h, k]); }, cut = (c, d) => { c.h = Math.max(0, c.h - d); while (c.L.length > 1 && c.L[c.L.length - 2][0] >= c.h) c.L.pop(); if (c.L.length) c.L[c.L.length - 1][0] = c.h; };
    const stoss = (d) => { const u = clamp(1 + d / WL); return HH * (u * u * (3 - 2 * u)) * (.985 + .015 * u); };         // 風上側の、なだらかな坂
    let crest = w * CX / dx, cam = 0, slide = 0, band = 0, idle = 0, falls = 0, lastA = 32; const LEE = HH / tr / dx;
    const PB = Math.round((nar ? 26 : 66) / dx), i0 = -30, seen = { hi:0 }; const init = (i) => { const c = at(i), d = (i - crest) * dx; c.h = 0; c.L = []; const H = d <= 0 ? stoss(d) : Math.max(0, HH - d * tr); if (H > .3){ const n = Math.floor(H / 200); for (let y = 0; y < H; y += 1.5){ const s = Math.floor(((i * dx) + (y) / tr) / (nar ? 11 : 23) + 400 + .5 * noise(i * .02, y * .03)); add(c, Math.min(1.5, H - y), mod(s, 2) + (mod(s, 14) > 11 ? 2 : 0)); } } };
    for (let i = i0; i < i0 + N; i++) init(i); let left = i0;
    const grains = [], runs = [], flow = new Float32Array(N); let acc = 0;
    const H = (x) => { const i = Math.floor(x / dx), f = x / dx - i; return lerp(at(i).h, at(i + 1).h, f); };
     const leeAngle = () => { let best = 0; for (let k = 0; k < (nar ? 24 : 60); k += 3){ const a = crest * dx + k + 2; best = Math.max(best, (H(a) - H(a + PB * dx)) / PB / dx); } return Math.atan(best) * 180 / PI; };
    S.sim = (dt, t) => {
      const c0 = Math.round(crest); let out = 0;
      // 風：風上の坂を少しずつけずる（坂の急な所ほどよくけずれる）
      for (let i = left + 2; i <= c0; i++){ const c = at(i), s = Math.max(0, c.h - at(i - 1).h) / dx, want = c.h - stoss((i - crest) * dx), d = Math.min(c.h, Math.max(0, V * s * dt + clamp(want, -3, 4) * 1.4 * dt)); if (d > 0){ cut(c, d); out += d; } }
      // 頂を越えた砂は、風の陰で落ち、頂のすぐ先に厚くたまる
      let sum = 0; const wt = (k) => Math.pow(1 - k / LEE, 1.25); for (let k = 1; k < LEE; k++) sum += wt(k); for (let k = 1; k < LEE; k++) add(at(c0 + k), out * wt(k) / sum, band);
      let top = c0 - 20; for (let i = c0 - 20; i < c0 + 30; i++) if (at(i).h > HH * .975) top = i; crest = damp(crest, top, 8, dt);
      // 34度を越えたら崩れはじめ、30度あまりになるまで流れつづける
      for (let i = 0; i < N; i++) flow[i] *= Math.exp(-9 * dt); let steep = 0; for (let i = c0 - 4; i < c0 + LEE * 1.5; i++) steep = Math.max(steep, (at(i).h - at(i + PB).h) / PB / dx);
      if (slide <= 0 && steep > tc && idle > .3){ slide = SLIDE; falls++; band = falls % 7 === 0 ? 2 : falls % 2; idle = 0; }
      if (slide > 0){ slide -= dt; const a0 = c0 - 14, a1 = Math.round(c0 + LEE * 1.7), k = 1 - Math.exp(-dt / .16); let A = 0; for (let i = a0; i < a1; i++) A += at(i).h * dx;
        const brink = a0 + (A - HH * HH / 2 / tr) / HH / dx, front = c0 + LEE * 1.25 * Math.min(1, (SLIDE - slide) / .6); let carry = 0;       // 同じ量のまま、31度のまっすぐな坂へ。先頭は .6秒 で下まで走る
        for (let i = a0; i < a1; i++){ const c = at(i), d = c.h - clamp(HH - (i - brink) * tr * dx, 0, HH); if (i < front){ if (d > 0){ cut(c, d * k); carry += d * k; } else { const m = Math.min(carry, -d * k); add(c, m, band); carry -= m; } } else if (carry > 0){ const m = carry * .16; add(c, m, band); carry -= m; } const q = mod(i, N); flow[q] = Math.max(flow[q], clamp(carry * (nar ? .5 : .22))); }
        if (slide > .35) for (let q = 0; q < (nar ? 2 : 5); q++) runs.push({ x:crest * dx + 4 + R() * 26, v:30 + R() * 40, r:(nar ? .8 : 1.1) + R() * 1.4, y:0, vy:0 }); if (slide <= 0) idle = 0; }
      else { idle += dt; for (let i = c0 - 2; i < c0 + LEE * 1.6; i++){ const a = at(i), b = at(i + 1), e = a.h - b.h - tc * 1.1 * dx; if (e > 0){ cut(a, e * .4); add(b, e * .4, band); } } }
      for (let i = runs.length; i--;){ const p = runs[i]; p.v += (nar ? 120 : 240) * dt * (slide > 0 && H(p.x) - H(p.x + 6) > 2 ? 1 : -4); p.x += Math.max(0, p.v) * dt; p.vy -= 500 * dt; p.y += p.vy * dt; if (p.y < 0){ p.y = 0; p.vy = R() < .3 ? 30 + R() * 50 : 0; } if (p.v <= 0) runs.splice(i, 1); }
      // 跳ねる砂：低く飛んで、落ちた所でまた跳ねる
      acc += dt * (nar ? 55 : 150); while (acc > 1){ acc--; const x = crest * dx - WL * Math.pow(R(), .8) * 1.15; grains.push({ x, y:H(x) + 1, vx:(nar ? 34 : 70) + R() * 60, vy:(nar ? 18 : 34) + R() * (nar ? 26 : 55), n:0, s:.7 + R() * .9 }); }
      for (let i = grains.length; i--;){ const p = grains[i], lee = p.x > crest * dx; p.vx = damp(p.vx, lee ? 14 : nar ? 90 : 190, lee ? 2.6 : 1.4, dt); p.vy -= (nar ? 120 : 230) * dt; p.x += p.vx * dt; p.y += p.vy * dt; const s = H(p.x); if (p.y <= s){ if (lee || p.n > 5 || R() < .2) grains.splice(i, 1); else { p.y = s + .5; p.vy = (nar ? 18 : 34) + R() * (nar ? 26 : 55); p.vx *= .6; p.n++; } } }
      cam = damp(cam, crest * dx - w * CX, 1.6, dt); const L0 = Math.floor(cam / dx) - 30; while (left < L0){ const c = at(left); c.h = 0; c.L = []; left++; }
      lastA = slide > 0 ? damp(lastA, leeAngle(), 9, dt) : damp(lastA, leeAngle(), 5, dt);
    };
    // 砂の断面は、小さな絵に1点ずつ書いてから貼る
    const bw = N, bh = Math.ceil((HH + 30) * (nar ? 2 : 1.5)), sc = nar ? 2 : 1.5, buf = document.createElement('canvas'); buf.width = bw; buf.height = bh; const bg = buf.getContext('2d'), img = bg.createImageData(bw, bh), px = new Uint32Array(img.data.buffer);
    const bake = () => { px.fill(0); for (let k = 0; k < bw; k++){ const c = at(left + k); let y0 = 0; for (const [t, q] of c.L){ const y1 = Math.min(bh, Math.round(t * sc)); for (let y = y0; y < y1; y++) px[(bh - 1 - y) * bw + k] = pal[q]; y0 = y1; } } bg.putImageData(img, 0, 0); };
    const back = sprite(w, h, dpr, (c) => { c.fillStyle = '#2f5673'; c.fillRect(0, 0, w, h); const r = rng(5); c.fillStyle = '#f3e3c4'; c.beginPath(); c.arc(w * (nar ? .16 : .15), h * (nar ? .56 : .24), nar ? 15 : 30, 0, TAU); c.fill();
      const ridge = (y, a, col, s, f) => { c.save(); c.shadowColor = 'rgba(8,22,38,.45)'; c.shadowBlur = 9; c.shadowOffsetY = -2; c.fillStyle = col; c.beginPath(); c.moveTo(-20, h + 20); for (let x = -20; x <= w + 20; x += 3){ const u = mod(x / w * f + s, 1); c.lineTo(x, y - a * (u < .7 ? Math.pow(u / .7, 1.6) : 1 - sm(0, 1, (u - .7) / .3))); } c.lineTo(w + 20, h + 20); c.fill(); c.restore(); }; const b = base;
      ridge(b - h * .1, h * .15, '#456f88', .1, 1.9); ridge(b - h * .035, h * .12, '#6b8b93', .55, 1.5); for (let i = 0; i < 1500; i++){ c.fillStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,10,30,.05)'; c.fillRect(r() * w, r() * h, 2 + r() * 5, 1); } });
    const TW = w * (nar ? 1.35 : 1.02), tree = (x, a) => { const s = nar ? .5 : 1; g.save(); g.translate(x, base); g.scale(s, s); g.globalAlpha = a; g.strokeStyle = '#15202b'; g.lineCap = 'round'; for (const [ww, ...p] of [[8, 0, 14, -3, -30, 2, -62], [5, 2, -60, 6, -84, 22, -108], [4.5, -1, -46, -14, -66, -30, -78], [3, -14, -64, -18, -84, -12, -98], [3, 10, -88, 8, -104, 0, -122], [2.4, 14, -97, 28, -100, 38, -94]]){ g.lineWidth = ww; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(...p.slice(2)); g.stroke(); } g.restore(); };
    const mg = nar ? { x:w - 84, y:98, r:74, z:3 } : { x:w - 128, y:122, r:104, z:2.6 };
    const scene = () => { const o = -cam, trees = []; for (let k = Math.floor((cam - w * .2) / TW); k <= Math.ceil((cam + w * 1.2) / TW); k++) trees.push(k * TW + w * .93 - (nar ? 0 : 20)); trees.forEach(x => tree(x + o, 1));
      g.imageSmoothingEnabled = true; g.drawImage(buf, left * dx + o, base - bh / sc, bw * dx, bh / sc); trees.forEach(x => tree(x + o, .2));
      g.fillStyle = '#8d4f2b'; g.fillRect(-900, base - .5, w + 1800, h); g.fillStyle = '#74401f'; for (const y of [.35, .72]) g.fillRect(-900, base + (h - base) * y, w + 1800, 3);
      // 坂の上のふち
      g.lineJoin = 'round'; g.strokeStyle = '#fbe8bd'; g.lineWidth = 1.6; g.beginPath(); for (let i = left + 3; i < left + N - 3; i += 2) if (at(i).h > .6) g.lineTo(i * dx + o, base - at(i).h); g.stroke();
      g.strokeStyle = hot; g.lineWidth = nar ? 3 : 5; g.lineCap = 'round'; for (const [lo, hi, al] of [[.06, .3, .35], [.3, 9, 1]]){ g.globalAlpha = al; g.beginPath(); let on = false; for (let i = Math.round(crest) - 6; i < crest + LEE * 1.6; i += 2){ const f = flow[mod(i, N)]; if (f < lo || f >= hi){ on = false; continue; } if (!on) g.moveTo(i * dx + o, base - at(i).h + 1); g.lineTo((i + 2) * dx + o, base - at(i + 2).h + 1); on = true; } g.stroke(); } g.globalAlpha = 1;
      g.fillStyle = hot; g.beginPath(); for (const p of runs){ const y = base - H(p.x) - p.y - 2; g.moveTo(p.x + o + p.r, y); g.arc(p.x + o, y, p.r, 0, TAU); } g.fill();
      g.strokeStyle = '#ffe9b8'; g.lineWidth = 1.1; g.beginPath(); for (const p of grains){ g.moveTo(p.x + o, base - p.y); g.lineTo(p.x + o - p.vx * .035, base - p.y + p.vy * .035); } g.stroke(); };
    S.frame = () => { bake(); g.drawImage(back, 0, 0, w, h); scene();
      const sx = crest * dx - cam, sy = base - at(Math.round(crest)).h, fx = sx + (nar ? 15 : 24), fy = sy + (nar ? 8 : 14), { x, y, r, z } = mg, rr = r / z, a = Math.atan2(y - fy, x - fx), d = Math.hypot(x - fx, y - fy), of = Math.acos(clamp((rr - r) / d, -1, 1));
      g.strokeStyle = 'rgba(255,240,210,.8)'; g.lineWidth = 1.2; g.beginPath(); for (const s of [-1, 1]){ g.moveTo(fx + rr * Math.cos(a + s * of), fy + rr * Math.sin(a + s * of)); g.lineTo(x + r * Math.cos(a + s * of), y + r * Math.sin(a + s * of)); } g.moveTo(fx + rr, fy); g.arc(fx, fy, rr, 0, TAU); g.stroke();
      g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = '#6e93a3'; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.save(); g.translate(x, y); g.scale(z, z); g.translate(-fx, -fy); scene(); g.restore();
      // 坂の角度を分度器で見る
      const qx = x - r * .55, qy = y - r * .42, A = lastA * PI / 180, act = slide > .2; g.strokeStyle = '#132434'; g.lineWidth = 1.5; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(qx, qy); g.lineTo(qx + r * 1.5, qy); g.stroke(); g.setLineDash([]); g.lineWidth = 2.5; g.strokeStyle = act ? hot : '#132434'; g.beginPath(); g.moveTo(qx, qy); g.lineTo(qx + Math.cos(A) * r * 1.25, qy + Math.sin(A) * r * 1.25); g.moveTo(qx + r * .5, qy); g.arc(qx, qy, r * .5, 0, A); g.stroke();
      g.font = `900 ${nar ? 17 : 22}px ${FONT}`; g.textBaseline = 'middle'; const tt = lastA.toFixed(0) + '°', W = g.measureText(tt).width; g.fillStyle = act ? hot : '#132434'; g.fillText(tt, x + r * .3 - W / 2, qy - r * .2); g.restore(); g.strokeStyle = '#fbe8bd'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
      const s = slide > .2 ? '越えた砂が、どっと崩れる' : '風が、頂の先に砂をためる'; g.font = `900 ${nar ? 15 : 20}px ${FONT}`; g.fillStyle = '#fff3d8'; if (nar){ g.fillText(s.slice(0, s.indexOf('、') + 1), 14, 26); g.fillText(s.slice(s.indexOf('、') + 1), 14, 48); } else g.fillText(s, 24, 32); };
  }, { label:'風が砂丘の頂の先に砂をため、斜面が34度を越えると朱色の砂がなだれ落ち、砂丘全体が右へ進む切り絵ふうの断面図', still:9, cls:'mx-c-weather-dune' }),
  recipe:[['角度', '34度を越えると崩れはじめ、31度のまっすぐな坂に落ち着く'], ['時間', 'ためる 約1〜1.5秒 → 崩れる 1秒。先頭は0.6秒でふもとまで走る'], ['速さ', '砂丘は1秒に約9px進む。本物は1年に数m〜数十mほどで、見本はとても早回し'], ['砂の量', 'けずった分だけ、頂の先に積む。足したり消したりしない'], ['色', '砂 #e9b765・#d9944a・#f0cc8b・#c97a3b、夜の空 #2f5673。動いている砂だけ朱 #e2472a']],
  reduce:'砂が崩れたあとの1枚で止めます。',
  prompt:`砂丘が風で前へ進むしくみを、Canvas 2D の「切り絵の断面図」で作ってください。空は平らな紺 #2f5673 に月、砂は黄土の4色 #e9b765 #d9944a #f0cc8b #c97a3b、地面は赤茶 #8d4f2b。左から右へ風が吹く。
・計算：横1.5pxごとの柱に、砂の高さと「下から積んだ層（上の高さと色）」を覚える。
・風上のゆるい坂（長さ約500px、高さ約160px）を、坂の急さに比べてけずる。けずった分と同じ量を、頂の先の斜面に、頂に近いほど厚く積む。
・風下の斜面が34度を越えたら崩れはじめる。砂の量を変えずに、31度のまっすぐな坂へ約1秒で近づける。崩れの先頭は0.6秒でふもとまで走る。動いている砂の帯と粒だけを朱 #e2472a にする。
・崩れるたびに、積む色を変える。砂丘が進むほど、斜めの縞が中に残る。
・風上の坂では、小さな砂粒が低く跳ねて登り、頂を越えると風の陰で落ちる。
・画面は砂丘に付いて動く。枯れ木を地面に固定し、砂に埋もれ、あとで後ろに現れるようにする。埋もれた部分はうすく透かす。
・右上に丸い拡大窓を置き、頂の先の斜面と、分度器の線・今の角度を大きく出す。ためている間は紺、崩れている間は朱。スマホの幅では、砂丘を下、丸窓を上に置く。`,
  code:`let moved = 0;
for (const c of windward){ const d = wind * c.slope * dt; c.cut(d); moved += d; } // 風上をけずる
for (const c of lee) c.add(moved * c.share, color);      // 同じ量を、頂の近くに厚く積む
if (slope(lee) > Math.tan(34 * DEG)) slide = 1;          // 限界を越えた
if (slide > 0){                                          // 31度のまっすぐな坂へ、量を変えずに近づける
  const target = straight(volume(lee), 31 * DEG);
  let carry = 0;
  for (const c of fromTop){ const d = (c.h - target(c)) * k; c.h -= d; carry += d; }
}` });

TABS.push({ id:'weather', label:'天気・水・火', icon:'☂',
  intro:'水・風・火・氷・電気が動くときの、<b>起きる順番</b>を集めました。冠が立ってから水柱が上がる、ためてから崩れる、下から先に迎える。形をなぞった模様ではなく、流れや重さの計算から動かしています。遅くしたり早めたりした物は、その倍率を数値のメモに書きました。',
  sections:[{ title:'一瞬を引きのばす', layout:'cards lg', items:items.slice(0, 3) }, { title:'育つ・積もる・ほどける', layout:'cards lg', items:items.slice(3) }] });
const day = '2026年12月23日';
VD.annotate(TABS, {
  '雨粒の冠：へこみが水柱に変わる':{ source:[['Analysis of high-speed drop impact onto deep liquid pool（Journal of Fluid Mechanics, 2023。直径約4.1mm・毎秒7.2mの水滴。英語）', 'https://www.cambridge.org/core/product/EA1176C1DB539BBAB00F3EDA2FF151B9/core-reader']], checked:day, verify:'冠の高さが最大（約12ミリ秒）、へこみが最大（約24ミリ秒）、中央の柱が底を抜ける（約37ミリ秒）は、この論文の値に合わせました。この条件の実験では冠の上が閉じて泡になりますが、見本は順番が見えるように、閉じずに崩れる形にしています。高さと、玉が落ちる速さは見本用です。' },
  '稲妻：下りる枝と、上る光':{ source:[['How Lightning is Created（アメリカ海洋大気庁 NOAA、英語）', 'https://www.noaa.gov/node/10764'], ['Lightning Science（アメリカ国立気象局、英語）', 'https://www.weather.gov/safety/lightning-science-negative-charged-flash']], checked:day, verify:'順番と、1歩 約50m・休み 約50マイクロ秒・下りきるまで約50ミリ秒は資料のとおりです。見える速さは、枝を約60倍、上る光をそれよりずっと大きく引きのばしています。枝の形は乱数で作った物です。' },
  '砂丘：ためて崩れて、前へ進む':{ source:[['Great Sand Dunes 国立公園：斜面が崩れて34度に戻る（英語）', 'https://www.flickr.com/photos/greatsanddunesnpp/39428290505'], ['砂丘の斜面の角度の測定をまとめた論文（Pelletier ほか 2015、英語）', 'https://openaccess.city.ac.uk/id/eprint/12538/9/Pelletier_et_al-2015-Journal_of_Geophysical_Research-_Earth_Surface_(published)-2-25.pdf']], checked:day, verify:'論文では、崩れはじめる角度の平均が34度、落ち着く角度の平均が32度です。見本は、差が見えるように落ち着く角度を31度にしました。風上の坂の急さと進む速さは見本用です。' },
});
})();

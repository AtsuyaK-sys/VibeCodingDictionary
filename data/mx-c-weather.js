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
  desc:'1滴の水が水面に落ちてからの約0.13秒を、50倍に引きのばしました。水の膜が冠の形に立ち、そのあいだに水面の下では<b>へこみが深くなり、閉じる勢いで真ん中から水柱が上がります</b>。右の図は、同じ瞬間を横から切ったものです。「押した力が、遅れて逆向きに返る」動きは、ボタンを押したあとの反応や、大きな数字が決まる瞬間の演出に使えます。',
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, SLOW = 50, LOOP = 7, NT = 128, NP = 88, G = 981 / SLOW / SLOW;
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
    const HIT = 8;                                                    // 当たる時刻（ミリ秒）
    const Rc = (m) => m <= 0 ? 0 : m < 24 ? 1.3 * Math.pow(m / 24, .42) : 1.3 * Math.pow(clamp(1 - (m - 24) / 17), .55);
    const crown = (m) => m <= 0 ? 0 : m < 12 ? 1.18 * (1 - Math.pow(1 - m / 12, 2)) : 1.18 * clamp(1 - Math.pow((m - 12) / 17, 2));
    const cav = (m) => m <= 0 ? 0 : m < 24 ? 1.45 * (1 - Math.pow(1 - m / 24, 2.4)) : 1.45 * clamp(1 - Math.pow((m - 24) / 15, 2));
    const CUT = 64, GB = G * 1.9, jet0 = (m) => { const s = (m - 37) / 1000 * SLOW; return m < 37 ? 0 : 2.35 * s - .82 * s * s; }, JC = jet0(CUT), fall = (s) => JC - .2 + .25 * s - G * 1.2 * s * s, jet = (m) => m < CUT ? jet0(m) : JC * clamp(1 - Math.pow((m - CUT) / 34, 1.5));      // 水柱の高さ
    const ring = (r, m, m0, A) => { const s = (m - m0) / 20; if (s <= 0) return 0; const c = 1.05, d = r - c * s - .35; return A * Math.cos(d * 5.2) * Math.exp(-d * d * 1.5) * Math.exp(-s * .32) * inv(0, .7, s) / (1 + r * .35); };
    const surf = (r, m) => sm(132, 116, m) * (ring(r, m, 8, .1) + ring(r, m, 34, .13) + ring(r, m, 52, .1) + ring(r, m, 98, .11) + ring(r, m, 105, .16) + ring(r, m, 113, .08));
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
      if (ms > CUT){ const u = (ms - CUT) / 1000 * SLOW, y = fall(u); if (y > -.3) put(0, y, 0, .2, 1 + .45 * sm(.5, 2, u) + .16 * Math.sin(u * 9) * Math.exp(-u * 1.4), cR); }
      balls.count = n; balls.instanceMatrix.needsUpdate = true; if (balls.instanceColor) balls.instanceColor.needsUpdate = true;
    };
    const word = [[-9, '落ちてくる'], [0, '水面をたたく'], [3, '冠が立つ'], [15, '冠がくずれる'], [22, 'へこみが最も深い'], [27, 'へこみが閉じる'], [37, '水柱が上がる'], [CUT, '先がちぎれる'], [80, '玉が落ちて、柱が沈む'], [105, '輪が広がる']];
    let ms = 0;
    S.frame = (dt, t) => { ms = mod(t, LOOP) / SLOW * 1000; paint(ms); };
    // 横の図：同じ線を、断面で見せる
    S.after = (c, pw, ph) => { const k = pw / w, m = ms - HIT; c.save(); c.scale(k, k);
      const bw = nar ? w - 24 : Math.min(300, w * .31), bh = nar ? 136 : 250, x = nar ? 12 : w - bw - 26, y = nar ? h - bh - 12 : (h - bh) / 2 + 6, u = nar ? 31 : 52, ox = x + bw / 2, oy = y + bh * (nar ? .56 : .55);
      if (nar){ const v = c.createLinearGradient(0, y - 34, 0, y); v.addColorStop(0, 'rgba(74,132,146,0)'); v.addColorStop(1, '#4a8492'); c.fillStyle = v; c.fillRect(0, y - 34, w, h - y + 34); }
      c.fillStyle = '#fbf3e6'; c.fillRect(x, y, bw, bh); c.save(); c.beginPath(); c.rect(x, y, bw, bh); c.clip();
      c.beginPath(); for (let j = NP - 1; j >= 0; j--) c.lineTo(ox - P[j][0] * u, oy - P[j][1] * u); for (let j = 0; j < NP; j++) c.lineTo(ox + P[j][0] * u, oy - P[j][1] * u); c.lineTo(x + bw + 40, y + bh + 9); c.lineTo(x - 40, y + bh + 9); c.closePath(); c.fillStyle = '#2b8d95'; c.fill(); c.strokeStyle = '#0b3f49'; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke();
      c.fillStyle = '#d9502e'; if (m > 38 && m <= CUT){ c.beginPath(); c.arc(ox, oy - (jet(m) - .2) * u, .185 * u, 0, TAU); c.fill(); } if (m < 1.2){ c.beginPath(); c.arc(ox, oy - (.2 - m / 1000 * 720) * u, .205 * u, 0, TAU); c.fill(); } if (m > CUT){ const s = (m - CUT) / 1000 * SLOW, yy = fall(s), e = 1 + .45 * sm(.5, 2, s); if (yy > -.3){ c.beginPath(); c.ellipse(ox, oy - yy * u, .2 * u / Math.sqrt(e), .2 * u * e, 0, 0, TAU); c.fill(); } }
      c.setLineDash([4, 5]); c.strokeStyle = 'rgba(11,63,73,.45)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, oy); c.lineTo(x + bw, oy); c.stroke(); c.setLineDash([]); c.restore();
      c.fillStyle = '#12343b'; c.font = `700 13px ${FONT}`; c.textBaseline = 'top'; let s = ''; for (const [a, b] of word) if (m >= a) s = b; c.fillText('横から切った図', x + 12, y + 10); const num = Math.max(0, Math.round(m)); c.textAlign = 'right'; c.fillText(`${num} ミリ秒後`, x + bw - 12, y + 10); c.textAlign = 'left';
      c.font = `900 ${nar ? 16 : 20}px ${FONT}`; c.fillStyle = '#12343b'; c.fillText(s, nar ? 14 : 24, nar ? 12 : 20); c.restore(); };
  }, { cam:[0, 3.0, 7.4], target:[0, .62, 0], fov:30, env:.75, sun:2.4, sunAt:[-5, 7, -3], shadow:4, still:1.0, fit:1.1, label:'1滴の水が水面に落ち、冠の形に広がり、へこみが閉じて真ん中から水柱が上がる3Dの図' }),
  recipe:[['時間', '冠が最も高い：当たって12ミリ秒後 → へこみが最も深い：24ミリ秒後 → 水柱が出る：37ミリ秒後 → 先がちぎれる：64ミリ秒後。見本はこの50倍の遅さ（1周 7秒）'], ['大きさ', '粒は直径4.1mm、冠の高さ約1.2cm（指の先はもっと上）、へこみの深さ約1.5cm、水柱は約1.7cm'], ['冠の指', '17本。間隔・高さ・太さを少しずつ変え、当たって9〜16ミリ秒後に先の玉がちぎれる'], ['色', '水 #06505f・うすい膜 #a5e0d6・背景 #f2d9b8。目印にした最初の1滴だけ朱 #e0492a']],
  reduce:'冠がいちばん高い瞬間の1枚で止めます。',
  prompt:`1滴の水が水面に落ちて「冠」ができ、そのあと真ん中から水柱が上がるまでを、three.js の3Dで作ってください。高速度カメラの写真のような見た目：背景は温かい砂色 #f2d9b8、水はつやのある深い青緑 #06505f、うすい膜の所だけ明るい #a5e0d6。最初の1滴は目印に朱 #e0492a。
・形の作り方：中心から外へ「水柱かへこみ → 冠の内側 → 冠のふち → 冠の外側 → 水面」と続く1本の線を毎フレーム計算し、ぐるりと1周回して1枚の皮にする。部品を別々に置かない。
・時間は本物の50倍の遅さで、1周7秒。当たった瞬間を0として、12ミリ秒：冠が最も高い（約1.2cm）、24ミリ秒：へこみが最も深い（約1.5cm）、37ミリ秒：へこみが閉じて水柱が出る、64ミリ秒：水柱の先が玉になってちぎれる、約100ミリ秒：柱が沈み、たてにのびた玉が水面へ戻って、もう一度小さな輪。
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
    const { g, w, h, dpr } = S, nar = w < 600, K = { paper:'#ebe4d4', ink:'#23211f', grey:'#6d675e', red:'#d3341b', core:'#fff4de' }, gy = h * (nar ? .93 : .92), tx = w * (nar ? .66 : .4), TH = h * (nar ? .13 : .15), top = h * (nar ? .17 : .13), DOWN = 3.1, STEP = nar ? 24 : 18, SP = nar ? 1.05 : 1.7, RUN = .95, LOOP = 9.6;
    const mg = nar ? { x:w * .19, y:h * .77, r:w * .165, z:1.45 } : { x:w * .81, y:h * .5, r:Math.min(h * .35, w * .16), z:3.3 };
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
      strs.push({ p:jag(R, [tx, tipY], meet, .5), main:true }); for (const [x, l] of nar ? [[.89, .045], [.46, .03]] : [[.235, .05], [.545, .055], [.62, .035]]) strs.push({ p:jag(R, [w * x, gy - h * .055], [w * x + (R() - .5) * 14, gy - h * (.055 + l)], .7) });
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
      for (const [x, s] of nar ? [[.46, 1], [.89, 1.1], [.95, .8]] : [[.2, .8], [.235, 1.1], [.26, .7], [.545, 1.15], [.575, .8], [.62, .9]]){ const X = w * x, H = h * .055 * s; g.beginPath(); g.moveTo(X, gy - H); g.lineTo(X + H * .32, gy + 8); g.lineTo(X - H * .32, gy + 8); g.fill(); } };
    const path = (p, u = 1, rev) => { const n = p.length - 1, m = clamp(u) * n, at = (i) => rev ? p[n - i] : p[i]; g.beginPath(); g.moveTo(...at(0)); for (let i = 1; i <= Math.floor(m); i++) g.lineTo(...at(i)); const f = m - Math.floor(m); if (f > 0 && m < n){ const a = at(Math.floor(m)), b = at(Math.floor(m) + 1); g.lineTo(lerp(a[0], b[0], f), lerp(a[1], b[1], f)); } };
    // 1回分：下りる（DOWN秒）→ 迎える → つながる → 上る → 薄れる → 2回目
    const T1 = .5 + DOWN, TU = T1 - .42, T2 = T1 + .16, T3 = T2 + RUN + 1.05, T4 = T3 + .45;
    const scene = (t, q) => { g.lineCap = g.lineJoin = 'round';
      const wave = (t0) => (t - t0) / RUN * segs.total, W1 = wave(T2), W2 = wave(T4), off = 1 - sm(LOOP - 1.3, LOOP - .4, t);
      // 幹の光は、雲に届くまで太さを保ち、届いてから全体で薄れる
      const heat = (x, W, dk, trunk) => W < x ? 0 : trunk ? Math.exp(-(Math.min(W, segs.total) - x) / segs.total * .22 - Math.max(0, W - segs.total) / segs.total * dk) : Math.exp(-(W - x) / segs.total * dk);
      for (const s of segs){ const b = .5 + s.k / STEP * DOWN, u = (t - b) / .05; if (u <= 0) continue; const age = t - b, fresh = Math.exp(-age * 5);        // 一歩は素早く、次の一歩まで休む
        const x = s.main ? s.end : s.from, after = W1 > x ? Math.exp(-(W1 - x) / segs.total * .5) : 1;
        g.globalAlpha = off * (.25 + .75 * after) * lerp(s.main ? .8 : .5, 1, fresh); g.strokeStyle = fresh > .3 ? K.ink : K.grey; g.lineWidth = ((s.main ? 1.5 : 1.1 * s.wd + .3) + 2.2 * fresh) * q; path(s.p, u); g.stroke();
        if (fresh > .12 && t < T2){ const e = s.p[s.p.length - 1], a0 = Math.atan2(e[1] - s.p[4][1], e[0] - s.p[4][0]), R0 = segs.total / STEP; g.globalAlpha = fresh * .7; g.lineWidth = .8 * q; g.beginPath(); for (const [a, l] of s.hair){ g.moveTo(e[0], e[1]); g.lineTo(e[0] + Math.cos(a0 + a) * R0 * l, e[1] + Math.sin(a0 + a) * R0 * l); } g.stroke(); } }
      for (const s of strs){ const u = sm(TU, s.main ? T1 + .05 : T1 - .1, t); if (u <= 0) continue; g.globalAlpha = s.main ? off * lerp(1, .3, sm(T2 + RUN, T2 + RUN + .8, t)) : 1 - sm(T2, T2 + .5, t); g.strokeStyle = K.red; g.lineWidth = (s.main ? 2.4 : 1.6) * q; path(s.p, u * (s.main ? 1 : .9)); if (s.main || t < T2 + .5) g.stroke(); }
      // 帰りの光：地面から雲へ。通った所が太く朱くなり、枝へは分かれ目から下向きに流れこむ
      for (const pass of [0, 1]) { for (const s of [...segs, ...strs.slice(0, 1).map(q => ({ p:[...q.p].reverse(), main:true, end:-1, len:1, wd:1, str:1 }))]){ let I = 0, u = 1; const x = s.main ? s.end : s.from;
          for (const [W, A, k] of [[W1, 1, s.main ? 2.2 : 5], [W2, s.main ? .8 : 0, 2.4]]){ if (W <= x || !A) continue; const v = A * heat(x, W, k, s.main); if (v > I){ I = v; u = (W - x) / Math.max(4, s.len); } }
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
      // （枝が見えてから開き、薄れたら閉じる）
      const lens = sm(.62, .85, t) * sm(LOOP - .5, LOOP - .8, t);
      if (lens > .01){ const { x, y, z } = mg, r = mg.r * lens, [cx, cy] = fo, rr = r / z, a = Math.atan2(y - cy, x - cx), d = Math.hypot(x - cx, y - cy), o = Math.acos((rr - r) / d); g.strokeStyle = 'rgba(35,33,31,.55)'; g.lineWidth = 1; g.beginPath(); for (const s of [-1, 1]){ g.moveTo(cx + rr * Math.cos(a + s * o), cy + rr * Math.sin(a + s * o)); g.lineTo(x + r * Math.cos(a + s * o), y + r * Math.sin(a + s * o)); } g.moveTo(cx + rr, cy); g.arc(cx, cy, rr, 0, TAU); g.stroke();
      g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = '#f7f1e3'; g.fillRect(x - r, y - r, r * 2, r * 2); g.translate(x, y); g.scale(z, z); g.translate(-cx, -cy); scene(t, .62); g.restore(); g.strokeStyle = K.ink; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
      const s = t < .5 ? '' : t < TU ? '暗い枝が、探りながら下りる' : t < T1 + .05 ? '地面から、細い線が迎えに出る' : t < T2 ? 'つながった' : t < T2 + RUN + .35 ? '光は、地面から雲へ上る' : t < T3 ? '' : t < T4 ? '同じ道を、もう一度下りる' : t < T4 + RUN + .3 ? '2回目の光も、上へ' : '';
      if (s){ g.font = `900 ${w < 300 ? 14 : nar ? 16 : 20}px ${FONT}`; g.textBaseline = 'middle'; const W = g.measureText(s).width, X = nar ? 12 : 22, Y = nar ? 26 : 32; g.fillStyle = K.paper; g.fillRect(X - 6, Y - 16, W + 18, 32); g.fillStyle = K.ink; g.fillText(s, X + 3, Y + 1); } };
  }, { label:'雲から枝分かれしながら下りる暗い線と、塔から迎える線がつながり、朱色の光が地面から雲へ上る墨絵ふうの図', still:4.15, cls:'mx-c-weather-tall' }),
  recipe:[['時間', '下りる枝 3.1秒（18歩。1歩ずつ進んで休む）→ 迎えの線 0.42秒 → 上る光 0.95秒 → 1.05秒おいて、同じ道を2回目'], ['本物の時間', '枝は1歩 約50m・約50マイクロ秒の休み、下りきるまで約50ミリ秒。上る光はその数百分の1'], ['枝', '分かれる角度 約32〜60度。下向きから69度より外へは曲げない。近い枝どうしは離れる'], ['線の太さ', '下りる枝 1.5px（進んだばかりは3.7px）→ 上る光 最大14px、外側が朱・内側が生成り'], ['色', '紙 #ebe4d4・墨 #23211f・朱 #d3341b。背景の明るさは変えない']],
  reduce:'光が雲へ上っている途中の1枚で止めます。',
  prompt:`稲妻が起きる順番を、Canvas 2D で「墨絵」のように見せてください。紙色 #ebe4d4、上に墨のにじみの雲、下に黒い地面と高い塔。光は朱 #d3341b。背景は光らせない（画面を明滅させない）。
・順番：①雲の下から、墨の細い線が18歩で下りる（3.1秒）。1歩は0.05秒で伸び、次の1歩まで休む。伸びたばかりの所は濃く太く、すぐ細い灰色になる。先に短い毛のような線を出す ②歩くたびに枝分かれする。枝は32〜60度に開き、下へ向かい、近い枝から離れ、途中で止まる ③先が塔に近づくと、塔の先から朱の細い線が0.42秒で迎えに出る。まわりの木からも短い線が出るが、届かない ④つながると、太い朱の線（最大14px、内側は生成り）が、つながった所から雲へ向かって0.95秒で上る。雲に届くまで太さを保ち、届いてから全体が薄れる ⑤上る途中、通り過ぎた分かれ目から、枝の先へ向けて細く朱が流れこみ、すぐ消える ⑥1秒ほどおいて、墨の線が同じ道を枝なしで一気に下り、もう一度、少し弱い光が上る。
・しくみ：線は「親の区切り」を持つ木の形で覚える。各区切りに、つながった所からの道のりを付け、光の先頭の位置と比べて太さと濃さを決める。
・横に丸い拡大窓を置き、下りる間は枝の先を追いかけ、最後は塔の先で待つ。スマホの幅では左の下に小さく置く。
・毎回ちがう形の枝にする（乱数の種を変える）。`,
  code:`// 枝は木の形。各区切りに、つながった所からの道のり d を付けておく
for (const s of segments) s.d = s.main ? s.toGround : joint(s).d + s.along;
const front = (t - contact) / .95 * total;       // 光の先頭。地面側から雲へ進む
for (const s of segments){
  if (front < s.d) continue;                     // まだ届いていない
  const glow = s.main                            // 幹：雲に届くまで太さを保ち、届いてから薄れる
    ? Math.exp(-Math.max(0, front - total) / total * 2.2)
    : Math.exp(-(front - s.d) / total * 5);      // 枝：すぐ消える
  draw(s, 3 + 11 * glow, '#d3341b');
}` });

/* ---------- くだける波（3D・逆光の海） ---------- 波の高さを1とした長さ。カメラは岸に固定。1つの波が、起き上がって泡になるまでを見る */
items.push({ name:'くだける波：ひさしが飛び、筒になる', en:'Plunging Breaker', h:420, wide:true, tags:['3D', '海', '連続する変化', '逆光'],
  desc:'海の波が急に浅い所へ来ると、頂が前へ飛び出します。飛び出した水は、投げたボールと同じ<b>放物線をえがいて落ち、中に空気の筒ができます</b>。見る場所は動かさず、1つの波が、立ち上がる → 飛び出す → 筒になる → 泡になる、と変わるのを追います。朱色の線は、波の「同じ場所」の目印です。奥は最大で約2秒先に割れるので、筒の口が手前へ近づいてきます。1つの変化を、場所ごとに時刻をずらして並べる見せ方は、一覧の現れ方や、めくれる見出しの手本になります。',
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, CY = 8.2, P0 = -3.2, XV = .34, NZ = nar ? 68 : 80, NB = 22, NL = 18, NU = 14, NF = 24, NG = 15, NP = NB + NL + NU + NF + NG;
    // 列（岸と平行な向き）の並び。割れる所を細かくする
    const zs = [...Array(NZ + 1)].map((_, i) => { const u = i / NZ; return u < .1 ? lerp(-26, -6.4, Math.pow(u / .1, .6)) : u < .92 ? lerp(-6.4, 4.4, (u - .1) / .82) : lerp(4.4, 18, Math.pow((u - .92) / .08, 1.6)); });
    const n = (NZ + 1) * NP, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), dat = new Float32Array(n * 4), RO = new Float32Array(n), idx = []; for (let i = 0; i < NZ; i++) for (let j = 0; j < NP - 1; j++){ const a = i * NP + j, b = a + NP; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('dat', new T.BufferAttribute(dat, 4)); geo.setIndex(idx);
    const sun = new T.Vector3(-.86, .3, -.42).normalize(), U = { uT:{ value:0 }, uS:{ value:sun }, uM:{ value:9 }, uA:{ value:1 } };
    const N2 = `float h2(vec2 p){ vec3 q = fract(vec3(mod(p, 911.).xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
      // 丸いふくらみ：x が高さ、yz が中心からの向き
      vec3 dome(vec2 p){ p -= .5; vec2 i = floor(p), f = fract(p); float m = 9.; vec2 b = vec2(0.); for (int y = 0; y <= 1; y++) for (int x = 0; x <= 1; x++){ vec2 g = vec2(float(x), float(y)), o = g + .47 * (vec2(h2(i + g), h2(i + g + 57.)) * 2. - 1.) - f; float d = dot(o, o); if (d < m){ m = d; b = -o; } } float e = 1. - clamp(m * 1.5, 0., 1.); return vec3(e, b * 2.6 * e); }
      vec3 sky(vec3 d, vec3 s){ float y = clamp(d.y, 0., 1.), g = max(dot(d, s), 0.); vec3 c = mix(vec3(.98, .84, .58), vec3(.62, .74, .72), pow(y, .5)); c = mix(c, vec3(.36, .53, .58), smoothstep(.35, 1., y)); return c + vec3(1., .72, .35) * (pow(g, 9.) * .28 + pow(g, 260.) * .7); }`;
    const water = new T.ShaderMaterial({ side:T.DoubleSide, uniforms:U, vertexShader:'attribute vec4 dat; varying vec3 vP, vN; varying vec4 vD; void main(){ vP = position; vN = normal; vD = dat; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader:`precision highp float; uniform float uT, uM, uA; uniform vec3 uS; varying vec3 vP, vN; varying vec4 vD; ${N2}
      void main(){ vec3 V = normalize(cameraPosition - vP), N = normalize(vN); if (dot(N, V) < 0.) N = -N; float zz = vP.z, dist = length(cameraPosition - vP);
        // vD: 流れに沿った長さ, うすさ（光が通る）, 泡の量, 荒れ
        vec2 q = vec2(zz, vD.x); float fl = 1. / (1. + dist * .12);
        float a = ns(q * vec2(5., 1.7)) , b = ns(q * vec2(13., 3.4) + 7.), e = .05; vec3 G = vec3(ns(q * vec2(5., 1.7) + vec2(0., e * 4.)) - a, 0., ns(q * vec2(5., 1.7) + vec2(e * 5., 0.)) - a) + .6 * vec3(ns(q * vec2(13., 3.4) + 7. + vec2(0., .25)) - b, 0., ns(q * vec2(13., 3.4) + 7. + vec2(.3, 0.)) - b);
        N = normalize(N + G * .55 * fl); float nv = max(dot(N, V), 0.), F = .03 + .97 * pow(1. - nv, 5.); vec3 R = reflect(-V, N); R.y = abs(R.y);
        vec3 deep = vec3(.03, .16, .17), mid = vec3(.05, .33, .3), body = mix(deep, mid, clamp(N.y * .5 + .35, 0., 1.));
        float back = pow(max(dot(-V, uS), 0.), 1.5) * .5 + .5, thin = clamp(vD.y, 0., 1.); body = mix(body, mix(vec3(.05, .5, .4), vec3(.6, .93, .55), thin * thin), thin * back * .95);
        body *= .86 + .28 * ns(q * vec2(9., .9)); vec3 c = mix(body, sky(R, uS), F * .85); c += vec3(1., .86, .55) * pow(max(dot(reflect(-V, N), uS), 0.), 120.) * .9;
        // 泡：丸い小さなふくらみを大・中・小と重ねる。面の角は使わず、ふくらみの丸みで明るさを決める
        // 量のしきいを、流れに沿ってのびたむらで切る
        float f1 = ns(q * vec2(4., 1.6) + 3.) * .5 + ns(q * vec2(11., 5.)) * .3 + ns(q * vec2(29., 17.)) * .2, m = smoothstep(1. - vD.z - .16, 1. - vD.z + .16, f1), lt = 0.; vec3 foam = vec3(0.); if (m > .004){ vec2 w1 = q * vec2(3.4, 3.); vec2 nw = vec2(ns(q * 2.3), ns(q * 2.1 + 9.)); w1 += .35 * nw; vec3 b2 = dome(mat2(.8, .6, -.6, .8) * w1 * 4.6 + 1.1 * nw.yx), b3 = dome(mat2(.87, -.5, .5, .87) * q * 21. + 2.4 * nw + 11.); vec2 gr = b2.yz * .16 * (.4 + 1.2 * nw.x) + b3.yz * .22; vec3 Nf = normalize(mix(normalize(vN), vec3(0., 1., 0.), .5) + vec3(-gr.y * .5, 0., gr.x)); if (vD.w > .2) Nf.y *= .6;
          lt = clamp(dot(Nf, normalize(uS + vec3(0., .7, .35))) * .55 + .45, 0., 1.); float hol = f1 * .6 + b3.x * .4; foam = mix(vec3(.52, .68, .66), vec3(1., .97, .88), lt * (.55 + .7 * hol)); }
        c = mix(c, foam, m * .96);
        // 目印の線：同じ場所が、どう変わっていくか
        float ln = smoothstep(.035, .018, abs(vP.z - uM)) * step(-3.4, vP.x) * step(vP.x, 3.4) * uA; c *= 1. - .62 * vD.w; c = mix(c, vec3(.95, .29, .12), ln);
        c = mix(c, vec3(.9, .8, .6), smoothstep(7., 30., dist) * .85); gl_FragColor = vec4(c, 1.); }` });
    const mesh = new T.Mesh(geo, water); mesh.frustumCulled = false; S.scene.add(mesh);
    const dome = new T.Mesh(new T.SphereGeometry(60, 24, 16), new T.ShaderMaterial({ side:T.BackSide, depthWrite:false, uniforms:U, vertexShader:'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader:`precision highp float; uniform vec3 uS; uniform float uT; varying vec3 vP; ${N2} void main(){ vec3 d = normalize(vP); vec3 c = sky(d, uS); float k = ns(vec2(atan(d.z, d.x) * 5. + uT * .004, d.y * 26.)) * .6 + ns(vec2(atan(d.z, d.x) * 14., d.y * 60.)) * .4; c = mix(c, vec3(1., .93, .76), smoothstep(.55, .8, k) * .4 * smoothstep(.02, .12, d.y) * smoothstep(.6, .2, d.y)); gl_FragColor = vec4(c, 1.); }` })); S.scene.add(dome);
    // 割れてからの秒 p ごとの、波の横顔。頂から次々に投げ出された水は、放物線の上に並ぶ
    const ZM = .55, LA = new Float32Array(NZ + 1), UX = 1.12, GV = 1.02, P = [...Array(NP)].map(() => [0, 0, 0, 0, 0, 0]), bez = (a, b, c, d, t) => { const s = 1 - t; return s * s * s * a + 3 * s * s * t * b + 3 * s * t * t * c + t * t * t * d; };
    const profile = (p, seed) => {
      const back = sm(4.1, 4.95, p), k = sm(-2.6, 0, p) * (1 - back), fall = sm(1.35, 3.1, p), end = sm(2.9, 4.2, p), H = lerp(lerp(lerp(0, .66, sm(P0, -1.5, p)), 1, k), .44, fall) * (1 - end), tau = clamp(p, 0, 1.06) * (1 - .55 * sm(1.7, 2.9, p)) * (1 - end), lipA = sm(0, .25, tau), low = -.07 * k * (1 - end), LB = lerp(2.3, 1.75, k);
      let j = 0; const put = (x, y, thin, foam, rough, ao = 0) => { const q = P[j++]; q[5] = ao; q[0] = x; q[1] = y; q[2] = thin * (1 - end); q[3] = foam; q[4] = rough; };
      const gone = 1 - sm(3.2, 4.25, p), white = sm(1.45, 2.4, p) * gone, cap = sm(.1, .9, p) * gone, X0 = XV * lerp(p, P0, back);   // 平らになってから、形をそっと初めに戻す（次の波につながる）
     
      for (let i = 0; i < NB; i++){ const u = i / (NB - 1), x = -Math.pow(1 - u, 2.4) * 24, e = Math.exp(-((x / LB) ** 2)); put(x, H * e, .62 * sm(.72, 1, e) * k * (1 - fall), clamp(.1 * cap * sm(.6, 1, e) + white * sm(-2.6, -.2, x) * 1.05 + .4 * sm(2.6, 3.4, p) * gone * sm(-5, -1, x)), white * sm(-1.6, -.2, x)); }
      const top = (q) => [UX * q + .04, H + .1 * q - GV * q * q * lerp(1, H, .5)], th = (q) => lipA * (.17 * (1 - q / Math.max(.05, tau)) + .035) * (1 - .3 * fall);
      for (let i = 1; i <= NL; i++){ const q = tau * i / NL, [x, y] = top(q); put(x, Math.max(y, low - .02), lerp(.62 * k, lerp(.75, 1, i / NL), lipA), clamp(.12 + .5 * sm(.62, 1, i / NL) * cap + white), white); }
      for (let i = 1; i <= NU; i++){ const q = tau * (1 - i / NU), [x, y] = top(q), a = Math.atan2(2 * GV * q - .1, UX), t = th(q); put(x - Math.sin(a) * t, Math.max(y - Math.cos(a) * t, low - .02), lerp(.75 * k, lerp(1, .8, i / NU), lipA), clamp(.34 * sm(.5, 0, i / NU) * cap + white * .8), white * .6, .45 * sm(.2, .8, tau) * (1 - white)); }
      // 波の前の面：割れる前はなだらか、割れるとえぐれて筒の内側になる
      const rx = 0, ry = H - th(0), kk = k * (1 - sm(2.5, 3.7, p)), c1 = lerp(.62, -.36, kk), c2 = lerp(.95, -.42, kk), x3 = lerp(3.1, 1.02, k), sq = 1 - .5 * fall * (1 - back);
      for (let i = 1; i <= NF; i++){ const t = i / NF, x = bez(rx, c1 * sq, c2 * sq, x3, t), y = bez(ry, lerp(ry * .8, ry * .72, k), lerp(.1, -.04, k), low, t); put(x, y, k * .8 * Math.pow(1 - t, 1.5) * (1 - white), clamp(.1 * k * (1 - t) + white * .85 + .55 * sm(.8, 1.2, p) * gone * sm(.72, 1, t)), white * (1 - t), sm(.15, .9, tau) * (1 - white) * sm(.95, .3, t) * .95); }
      const xe = P[j - 1][0]; for (let i = 1; i <= NG; i++){ const u = i / NG, x = xe + Math.pow(u, 1.9) * 16; put(x, low * (1 - sm(0, .5, u)), 0, clamp(.86 * sm(.95, 1.6, p) * gone * sm(xe + lerp(.5, 1.9, sm(1, 3, p)), xe + .1, x)), sm(1, 1.8, p) * gone * sm(xe + 1.2, xe, x) * .6); }
      for (const q of P) q[0] += X0; return P;
    };
    // 奥の方が少し先に割れる。そのずれは最大でも約2秒
    const ph = (z, t) => mod(t + .75 + 2 * Math.tanh((ZM - z) / 6.4) + .13 * Math.sin(z * 1.1) + .07 * Math.sin(z * 2.7), CY) + P0;
    // しぶき：落ちた所からはね上がる粒と、頂から後ろへ飛ばされる細かい霧
    const NS = nar ? 800 : 1700, sp = new Float32Array(NS * 3), sa = new Float32Array(NS * 2), V = [...Array(NS)].map(() => ({ l:0 })), R = rng(6), pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(sp, 3)); pg.setAttribute('sa', new T.BufferAttribute(sa, 2)); let nx = 0, a1 = 0, a2 = 0, a3 = 0;
    const pts = new T.Points(pg, new T.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:{ uK:{ value:S.cv.height / (2 * Math.tan(S.cam.fov * PI / 360)) } }, vertexShader:'attribute vec2 sa; uniform float uK; varying float vA; void main(){ vA = sa.y; vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; gl_PointSize = min(sa.x * uK / -m.z, uK * .011); }', fragmentShader:'precision mediump float; varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(1., .96, .84, vA * smoothstep(1., .25, d)); }' })); pts.frustumCulled = false; S.scene.add(pts);
    // 泡のかたまり：丸い粒を、くずれた波の面に付けて並べる（奥の列から順。面の角はこの丸みで隠れる）
    const NF2 = nar ? 1000 : 2000, fp = new Float32Array(NF2 * 3), fa = new Float32Array(NF2 * 3), Rf = rng(15), i0 = zs.findIndex(z => z > -10), i1 = zs.findIndex(z => z > 5.4), puff = [...Array(NF2)].map(() => ({ i:i0 + Math.pow(Rf(), .6) * (i1 - i0 - 1.01), j:NB - 7 + Math.floor(Rf() * (NP - NB - 3)), s:.026 + Math.pow(Rf(), 2) * .08, u:Rf(), h:Rf() })).sort((a, b) => a.i - b.i), fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fp, 3)); fg.setAttribute('fa', new T.BufferAttribute(fa, 3));
    const foamPts = new T.Points(fg, new T.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:{ uK:{ value:S.cv.height / (2 * Math.tan(S.cam.fov * PI / 360)) } }, vertexShader:'attribute vec3 fa; uniform float uK; varying vec3 vA; varying float vF; void main(){ vA = fa; vec4 m = modelViewMatrix * vec4(position, 1.); vF = smoothstep(7., 30., -m.z) * .85; gl_Position = projectionMatrix * m; gl_PointSize = min(fa.x * 2. * uK / -m.z, uK * .032); }', fragmentShader:'precision mediump float; varying vec3 vA; varying float vF; void main(){ vec2 p = gl_PointCoord * 2. - 1.; float d = dot(p, p); if (d > 1.) discard; vec3 n = vec3(p.x, -p.y, sqrt(1. - d) + .25); float l = clamp(dot(n, normalize(vec3(-.55, .75, .35))) * .5 + .5, 0., 1.); vec3 c = mix(vec3(.55, .7, .68), vec3(1., .97, .88), l * (.75 + .3 * vA.z)); gl_FragColor = vec4(mix(c, vec3(.9, .8, .6), vF), vA.y * smoothstep(1., .1, d)); }' })); foamPts.frustumCulled = false; foamPts.renderOrder = 1; pts.renderOrder = 2; S.scene.add(foamPts);
    const born = (o) => { V[nx] = o; nx = (nx + 1) % NS; };
    S.sim = (dt, t) => { a1 += dt * (nar ? 900 : 1900); while (a1 > 1){ a1--; const z = lerp(-7, 4.2, R()), p = ph(z, t); if (p < .95 || p > 3) continue; const e = 1 - inv(1.9, 2.9, p) * .6; born({ x:XV * p + UX * 1.02 + (R() - .35) * .5 * p, y:.02, z, vx:.5 + R() * .9, vy:(.45 + R() * R() * 2.2) * e, vz:(R() - .5) * .8, g:2.1, s:.014 + R() * R() * R() * .08, a:.9, l:2, m:0 }); }
      // 泡のかたまりの上からも、細かい粒が散る
      a3 += dt * (nar ? 300 : 620); while (a3 > 1){ a3--; const z = lerp(-6, 5, R()), p = ph(z, t); if (p < 1.5 || p > 3.7) continue; const H = lerp(.95, .15, inv(1.5, 3.7, p)); born({ x:XV * p + (R() * 1.5 - .3), y:H * (.75 + R() * .4), z, vx:(R() - .3) * .7, vy:.25 + R() * R() * 1.3, vz:(R() - .5) * .6, g:1.7, s:.01 + R() * R() * .035, a:.85, l:1.2, m:0 }); }
      a2 += dt * (nar ? 260 : 560); while (a2 > 1){ a2--; const z = lerp(-7, 4.2, R()), p = ph(z, t); if (p < -.35 || p > 1.4) continue; born({ x:XV * p - .05 + R() * .3, y:lerp(.98, 1.04, R()) - .02, z, vx:-.45 - R() * .7, vy:.3 + R() * .5, vz:(R() - .5) * .3, g:.45, s:.05 + R() * .09, a:.2, l:.7 + R() * .8, m:1 }); }
      for (const o of V){ if (o.l <= 0) continue; o.l -= dt; o.vy -= o.g * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; if (o.y < -.02) o.l = 0; } };
    const word = [[-9, '水が立ち上がる'], [-.05, '頂が、前へ飛び出す'], [.95, '落ちて、筒になる'], [1.75, 'くずれて、泡になる']], zm = ZM; let label = '';
    S.frame = (dt, t) => { U.uT.value = t; const pm = ph(zm, t); U.uM.value = zm; U.uA.value = sm(P0 + .3, P0 + 1.2, pm) * sm(1.9, 1.5, pm);
      for (let i = 0; i <= NZ; i++){ const z = zs[i], p = ph(z, t), far = sm(-22, -7.5, z); profile(p); if (far < 1) for (const q of P){ q[1] *= far; q[2] *= far; q[3] *= far; q[4] *= far; q[5] *= far; }          // いちばん奥は、低くして海へ溶かす
        LA[i] = sm(.05, .42, clamp(p, 0, 1)) * (1 - sm(3.2, 4, p)); let L = 0; const zz = z;
        for (let j = 0; j < NP; j++){ const q = P[j], o = i * NP + j; let x = q[0], y = q[1]; if (q[4] > .01){ const a = noise(zz * 1.3, j * .12 - t * .5, 3); y += q[4] * (.15 * a + .03); x += q[4] * .06 * a; } if (Math.abs(x) > 1.6 && j < NB || j > NP - NG) y += .035 * noise(zz * .5, (x - t * .9) * .55) * sm(1.4, 4, Math.abs(x));
          if (j){ const e = P[j - 1], ex = q[0] - e[0], ey = q[1] - e[1]; L += Math.sqrt(ex * ex + ey * ey); } pos[o * 3] = x; pos[o * 3 + 1] = y; pos[o * 3 + 2] = z; dat[o * 4] = L * 1 + t * .9; dat[o * 4 + 1] = q[2]; dat[o * 4 + 2] = q[3]; dat[o * 4 + 3] = q[5]; RO[o] = q[4]; } }
      for (let i = 0; i <= NZ; i++){ const i0 = Math.max(0, i - 1), i1 = Math.min(NZ, i + 1); for (let j = 0; j < NP; j++){ const o = (i * NP + j) * 3; let a = j + 1, b = j - 1; if (b < 0) b = 0; if (a >= NP) a = NP - 1; let ux, uy, l = 0; for (let k = 0; k < 9; k++){ ux = pos[(i * NP + a) * 3] - pos[(i * NP + b) * 3]; uy = pos[(i * NP + a) * 3 + 1] - pos[(i * NP + b) * 3 + 1]; l = ux * ux + uy * uy; if (l > 3e-4) break; if (a < NP - 1) a++; if (b > 0) b--; }
          const A = (i1 * NP + j) * 3, B = (i0 * NP + j) * 3, wx = pos[A] - pos[B], wy = pos[A + 1] - pos[B + 1], wz = pos[A + 2] - pos[B + 2]; let X = -uy * wz, Y = ux * wz, Z = -(ux * wy - uy * wx); const q = Math.sqrt(X * X + Y * Y + Z * Z) || 1; nor[o] = X / q; nor[o + 1] = Y / q; nor[o + 2] = Z / q; }
        // ひさしが出はじめる所は面がつぶれているので、前後の面の向きをなめらかにつなぐ
        const w1 = 1 - LA[i]; if (w1 > .01){ const a = NB - 5, b = NB + NL + NU + 5, A = (i * NP + a) * 3, B = (i * NP + b) * 3; for (let j = a + 1; j < b; j++){ const o = (i * NP + j) * 3, u = sm(0, 1, j < NB ? (j - a) / 10 : j < NB + NL + NU ? .5 : .5 + (j - NB - NL - NU) / 10); let q = 0; for (let k = 0; k < 3; k++){ const m = nor[A + k] + (nor[B + k] - nor[A + k]) * u, x = nor[o + k] += (m - nor[o + k]) * w1; q += x * x; } q = Math.sqrt(q) || 1; for (let k = 0; k < 3; k++) nor[o + k] /= q; } } }
      for (let n = 0; n < NF2; n++){ const f = puff[n], i = f.i | 0, w = f.i - i, a = (i * NP + f.j) * 3, b = a + NP * 3, k = i * NP + f.j; if (RO[k] < .13 && RO[k + NP] < .13){ if (fa[n * 3 + 1]){ fp[n * 3 + 1] = -50; fa[n * 3 + 1] = 0; } continue; }
        const fo = (dat[k * 4 + 2] * (1 - w) + dat[(k + NP) * 4 + 2] * w), r = RO[k] * (1 - w) + RO[k + NP] * w, s = sm(.12, .6, r) * sm(.25, .7, fo); if (s < .02){ fp[n * 3 + 1] = -50; fa[n * 3 + 1] = 0; continue; }
        const e = f.s * (.45 + .55 * s); fp[n * 3] = lerp(pos[a], pos[b], w) + (f.u - .5) * .08; fp[n * 3 + 1] = lerp(pos[a + 1], pos[b + 1], w) + e * (.7 * f.u - .45) + .012 * Math.sin(t * 5 + f.h * 40); fp[n * 3 + 2] = lerp(pos[a + 2], pos[b + 2], w); fa[n * 3] = e; fa[n * 3 + 1] = .92 * s; fa[n * 3 + 2] = f.h; } fg.attributes.position.needsUpdate = fg.attributes.fa.needsUpdate = true;
      for (const k of ['position', 'normal', 'dat']) geo.attributes[k].needsUpdate = true;
      for (let i = 0; i < NS; i++){ const o = V[i]; if (o.l > 0){ sp[i * 3] = o.x; sp[i * 3 + 1] = o.y; sp[i * 3 + 2] = o.z; sa[i * 2] = o.s * (o.m ? 2.2 - o.l : 1); sa[i * 2 + 1] = o.a * Math.min(1, o.l * 2.5); } else { sp[i * 3 + 1] = -50; sa[i * 2 + 1] = 0; } } pg.attributes.position.needsUpdate = pg.attributes.sa.needsUpdate = true;
      label = ''; for (const [a, b] of word) if (pm >= a) label = b; };
    S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); c.font = `900 ${nar ? 16 : 20}px ${FONT}`; c.textBaseline = 'middle'; const X = nar ? 14 : 24, Y = nar ? 26 : 34; c.fillStyle = '#e2471f'; c.fillRect(X, Y - 11, 5, 22); c.fillStyle = '#12302f'; c.fillText(label, X + 14, Y + 1); c.restore(); };
  }, { cam:[3.35, .92, 4.7], target:[.15, .5, -.35], fov:30, fit:1.25, sun:false, env:0, still:3.75, label:'逆光の海で、波の頂が前へ飛び出してひさしになり、落ちて筒ができ、奥から順に白い泡へくずれていく3Dの図', cls:'mx-c-weather-wave' }),
  recipe:[['時間', '1周 8.2秒。朱の線の場所では、立ち上がり 約3.1秒 → 飛び出して落ちるまで 約1秒 → 筒 約0.8秒 → 泡になって平らに戻る 約2.5秒'], ['場所のずれ', '奥ほど先に割れる。差は最大で約2秒。カメラは岸に固定したまま動かさない'], ['ひさし', '前へ 1.12・下へ 1.02×秒²（波の高さを1とした長さ）。先へ行くほどうすい'], ['光', '太陽は波の後ろ。うすいひさしほど光を通して、明るい緑 #99ed8c 寄りになる'], ['しぶき', '割れている所の、落ちた線から粒がはね上がる。頂からは、細かい霧が後ろへ飛ぶ'], ['泡', '小さな丸い粒 約2000個（スマホの幅では約1000個）を、くずれた所の面に付けて並べる']],
  reduce:'ひさしが落ちて筒になっている1枚で止めます。',
  prompt:`岸に近い所でくだける「巻き波」を、three.js の3Dで作ってください。夕方の逆光：空はうすい黄 #fad694、海は深いびんの緑 #082a2b、光が通るうすい水だけ明るい緑。カメラは波の前の低い所（波の高さと同じくらい）から、筒の口をななめにのぞく。
・形：岸に直角な横顔を1本の線で計算し、岸と平行に80列並べて1枚の面にする。横顔は「後ろのなだらかな坂 → 頂 → ひさしの上 → ひさしの下 → えぐれた前の面 → 平らな海」。
・ひさしの計算：頂から次々に水が前へ飛び出すと考える。飛び出して q 秒たった水は、前へ 1.12×q、下へ 1.02×q²（波の高さを1とする）の所にある。割れてからの秒数が増えるほど、放物線が先へのびて、約1秒で前の水面に届く。先ほどうすくする。
・カメラは岸に固定し、動かさない。1周8.2秒で、同じ場所の波が、平らな海から立ち上がり、割れて、泡になり、また平らに戻る。
・場所ごとに時刻をずらす：奥ほど先に割れる。差は最大で約2秒にする。だから途中では、奥は白い泡、真ん中は筒、手前はまだ割れていない壁に見える。割れ始めは少しゆらす。
・見せる順番：立ち上がる（約3.1秒）→ 頂が飛び出す（約1秒）→ 落ちて筒になる（約0.8秒）→ くずれて泡になる（約2.5秒）。波の1か所に細い朱の線を面に沿って引き、形が変わるのを見せる。線は泡になる前に消す。筒の中は暗くする。左上に、今の段階を短い言葉で出す。
・水の見た目：流れに沿ってのびた細いむらを、波の前の面を登る向きに動かす。横から見る所ほど空を映す。泡は、のびたむらを「泡の量」で切って出す。くずれた所には、小さな丸い粒を面に沿ってびっしり並べ、角ばって見えないようにする。
・しぶき：落ちた所から粒がはね上がり、重力で落ちる。頂からは細かい霧が後ろへ流れる。
・スマホの幅では、列を減らし、筒の口が真ん中に来るようにする。`,
  code:`for (const z of columns){                       // 岸と平行に並んだ列
  const p = (t + 2 * Math.tanh((z0 - z) / 6.4)) % 8.2 - 3.2;  // 割れてからの秒。奥ほど先（最大 約2秒）
  const lip = Math.min(Math.max(p, 0), 1.06);
  for (let i = 0; i <= 20; i++){                // ひさし：飛び出した水が並ぶ放物線
    const q = lip * i / 20;
    curve.push([1.12 * q, height - 1.02 * q * q]);
  }
}` });

/* ---------- 3. 砂丘（2D・切り絵の断面） ---------- 砂の量は増えも減りもしない。積もった順に色を変えて、縞が残る様子も計算する */
items.push({ name:'砂丘：ためて崩れて、前へ進む', en:'Marching Dune', h:400, wide:true, tags:['2D', '切り絵', 'なだれ', '断面'],
  desc:'風が砂丘を押しているのではありません。風上の坂から運ばれた砂粒が<b>頂の先に少しずつたまり、斜面が約34度を越えると一気に崩れ、約30度で止まります</b>。そのくり返しで、砂丘の全体がゆっくり前へ歩きます。崩れた順に色を変えてあるので、斜めの縞が中に残り、枯れ木が埋もれてはまた出てくる様子も見えます。「少しずつためて、限界で動く」は、進み具合の表示や、通知をまとめて出す場面の手本になります。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, dx = nar ? 1 : 1.5, N = Math.ceil(w / dx) + 330, HH = nar ? 74 : 158, base = h * (nar ? .88 : .86), WL = nar ? 190 : 500, V = nar ? 1.6 : 5, tc = Math.tan(34 * PI / 180), tr = Math.tan(30 * PI / 180), SLIDE = .8, CX = nar ? .6 : .62;
    const pal = ['#e9b765', '#d9944a', '#f0cc8b', '#c97a3b'].map(c => { const [r, a, b] = hex(c); return 255 << 24 | b << 16 | a << 8 | r; }), hot = '#e2472a';
    // 柱ごとに、下から積んだ層を [上の高さ, 色] で覚える
    const col = [...Array(N)].map(() => ({ h:0, L:[] })), at = (i) => col[mod(i, N)], R = rng(12);
    const add = (c, d, k) => { c.h += d; const l = c.L[c.L.length - 1]; if (l && l[1] === k) l[0] = c.h; else c.L.push([c.h, k]); }, cut = (c, d) => { c.h = Math.max(0, c.h - d); while (c.L.length > 1 && c.L[c.L.length - 2][0] >= c.h) c.L.pop(); if (c.L.length) c.L[c.L.length - 1][0] = c.h; };
    const stoss = (d) => { const u = clamp(1 + d / WL); return HH * (u * u * (3 - 2 * u)) * (.985 + .015 * u); };         // 風上側の、なだらかな坂
    let crest = w * CX / dx, cam = 0, slide = 0, band = 0, idle = 0, falls = 0, lastA = 30; const LEE = HH / tr / dx, WT = [...Array(Math.ceil(LEE))].map((_, k) => k ? Math.pow(1 - k / LEE, 1.25) : 0), WS = WT.reduce((a, b) => a + b); WT.forEach((v, k) => { WT[k] = v / WS; });
    const PB = Math.round((nar ? 26 : 66) / dx), i0 = -30, seen = { hi:0 }; const init = (i) => { const c = at(i), d = (i - crest) * dx; c.h = 0; c.L = []; const H = d <= 0 ? stoss(d) : Math.max(0, HH - d * tr); if (H > .3){ const n = Math.floor(H / 200); for (let y = 0; y < H; y += 1.5){ const s = Math.floor(((i * dx) + (y) / tr) / (nar ? 11 : 23) + 400 + .5 * noise(i * .02, y * .03)); add(c, Math.min(1.5, H - y), mod(s, 2) + (mod(s, 14) > 11 ? 2 : 0)); } } };
    for (let i = i0; i < i0 + N; i++) init(i); let left = i0;
    const grains = [], runs = [], flow = new Float32Array(N); let acc = 0;
    const H = (x) => { const i = Math.floor(x / dx), f = x / dx - i; return lerp(at(i).h, at(i + 1).h, f); };
     const leeAngle = () => { let best = 0; for (let k = 0; k < (nar ? 24 : 60); k += 3){ const a = crest * dx + k + 2; best = Math.max(best, (H(a) - H(a + PB * dx)) / PB / dx); } return Math.atan(best) * 180 / PI; };
    S.sim = (dt, t) => {
      const c0 = Math.round(crest); let out = 0;
      // 風：風上の坂を少しずつけずる（坂の急な所ほどよくけずれる）
      for (let i = left + 2; i <= c0; i++){ const c = at(i), s = Math.max(0, c.h - at(i - 1).h) / dx, want = c.h - stoss((i - crest) * dx), d = Math.min(c.h, Math.max(0, V * s * dt + clamp(want, -3, 4) * (nar ? .4 : .7) * dt)); if (d > 0){ cut(c, d); out += d; } }
      // 頂を越えた砂は、風の陰で落ち、頂のすぐ先に厚くたまる
      for (let k = 1; k < LEE; k++) add(at(c0 + k), out * WT[k], band);
      let top = c0 - 20; for (let i = c0 - 20; i < c0 + 30; i++) if (at(i).h > HH * .975) top = i; crest = damp(crest, top, 8, dt);
      // 34度を越えたら崩れはじめ、30度の坂になるまで流れつづける
      for (let i = 0; i < N; i++) flow[i] *= Math.exp(-(slide > 0 ? 9 : 16) * dt); const steep = Math.tan(leeAngle() * PI / 180);          // 分度器と同じ測り方で、崩れはじめを決める
      if (slide <= 0 && steep > tc && idle > .3){ slide = SLIDE; falls++; band = falls % 7 === 0 ? 2 : falls % 2; idle = 0; }
      if (slide > 0){ slide -= dt; const a0 = c0 - 14, a1 = Math.round(c0 + LEE * 1.7), k = 1 - Math.exp(-dt / .16); let A = 0; for (let i = a0; i < a1; i++) A += at(i).h * dx;
        const brink = a0 + (A - HH * HH / 2 / tr) / HH / dx, front = c0 + LEE * 1.25 * Math.min(1, (SLIDE - slide) / .6); let carry = 0;       // 同じ量のまま、30度のまっすぐな坂へ。先頭は .6秒 で下まで走る
        for (let i = a0; i < a1; i++){ const c = at(i), d = c.h - clamp(HH - (i - brink) * tr * dx, 0, HH); if (i < front){ if (d > 0){ cut(c, d * k); carry += d * k; } else { const m = Math.min(carry, -d * k); add(c, m, band); carry -= m; } } else if (carry > 0){ const m = carry * .16; add(c, m, band); carry -= m; } const q = mod(i, N); flow[q] = Math.max(flow[q], clamp(carry * (nar ? .5 : .22))); }
        if (slide > .35) for (let q = 0; q < (nar ? 2 : 5); q++) runs.push({ x:crest * dx + 4 + R() * 26, v:30 + R() * 40, r:(nar ? .8 : 1.1) + R() * 1.4, y:0, vy:0 }); if (slide <= 0){ idle = 0; runs.length = 0; } }
      else { idle += dt; for (let i = c0 - 2; i < c0 + LEE * 1.6; i++){ const a = at(i), b = at(i + 1), e = a.h - b.h - tc * 1.1 * dx; if (e > 0){ cut(a, e * .4); add(b, e * .4, band); } } }
      for (let i = runs.length; i--;){ const p = runs[i]; p.v += (nar ? 120 : 240) * dt * (slide > 0 && H(p.x) - H(p.x + 6) > 2 ? 1 : -4); p.x += Math.max(0, p.v) * dt; p.vy -= 500 * dt; p.y += p.vy * dt; if (p.y < 0){ p.y = 0; p.vy = R() < .3 ? 30 + R() * 50 : 0; } if (p.v <= 0) runs.splice(i, 1); }
      // 跳ねる砂：低く飛んで、落ちた所でまた跳ねる
      acc += dt * (nar ? 55 : 150); while (acc > 1){ acc--; const x = crest * dx - WL * Math.pow(R(), .8) * 1.15; grains.push({ x, y:H(x) + 1, vx:(nar ? 34 : 70) + R() * 60, vy:(nar ? 18 : 34) + R() * (nar ? 26 : 55), n:0, s:.7 + R() * .9 }); }
      for (let i = grains.length; i--;){ const p = grains[i], lee = p.x > crest * dx; p.vx = damp(p.vx, lee ? 14 : nar ? 90 : 190, lee ? 2.6 : 1.4, dt); p.vy -= (nar ? 120 : 230) * dt; p.x += p.vx * dt; p.y += p.vy * dt; const s = H(p.x); if (p.y <= s){ if (lee || p.n > 5 || R() < .2) grains.splice(i, 1); else { p.y = s + .5; p.vy = (nar ? 18 : 34) + R() * (nar ? 26 : 55); p.vx *= .6; p.n++; } } }
      cam = damp(cam, crest * dx - w * CX, 1.6, dt); const L0 = Math.floor(cam / dx) - 30; while (left < L0){ const c = at(left); c.h = 0; c.L = []; left++; }
      lastA = slide > 0 ? damp(lastA, Math.min(lastA, leeAngle()), 7, dt) : damp(lastA, leeAngle(), 16, dt);
    };
    // 砂の断面は、小さな絵に1点ずつ書いてから貼る
    const bw = Math.min(N, Math.ceil(w / dx) + 66), bh = Math.ceil((HH + 30) * (nar ? 2 : 1.5)), sc = nar ? 2 : 1.5, buf = document.createElement('canvas'); buf.width = bw; buf.height = bh; const bg = buf.getContext('2d'), img = bg.createImageData(bw, bh), px = new Uint32Array(img.data.buffer);
    let bl = 0, bk = -1; const bake = (t) => { const key = Math.floor(t * 30); if (key === bk) return; bk = key; bl = left; px.fill(0);          // 断面の書き直しは1秒30回
      for (let k = 0; k < bw; k++){ const c = at(left + k); let y0 = 0; for (const [t, q] of c.L){ const y1 = Math.min(bh, Math.round(t * sc)); for (let y = y0; y < y1; y++) px[(bh - 1 - y) * bw + k] = pal[q]; y0 = y1; } } bg.putImageData(img, 0, 0); };
    const back = sprite(w, h, dpr, (c) => { c.fillStyle = '#2f5673'; c.fillRect(0, 0, w, h); const r = rng(5); c.fillStyle = '#f3e3c4'; c.beginPath(); c.arc(w * (nar ? .16 : .15), h * (nar ? .56 : .24), nar ? 15 : 30, 0, TAU); c.fill();
      const ridge = (y, a, col, s, f) => { c.save(); c.shadowColor = 'rgba(8,22,38,.45)'; c.shadowBlur = 9; c.shadowOffsetY = -2; c.fillStyle = col; c.beginPath(); c.moveTo(-20, h + 20); for (let x = -20; x <= w + 20; x += 3){ const u = mod(x / w * f + s, 1); c.lineTo(x, y - a * (u < .7 ? Math.pow(u / .7, 1.6) : 1 - sm(0, 1, (u - .7) / .3))); } c.lineTo(w + 20, h + 20); c.fill(); c.restore(); }; const b = base;
      ridge(b - h * .1, h * .15, '#456f88', .1, 1.9); ridge(b - h * .035, h * .12, '#6b8b93', .55, 1.5); for (let i = 0; i < 1500; i++){ c.fillStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,10,30,.05)'; c.fillRect(r() * w, r() * h, 2 + r() * 5, 1); } });
    const TW = w * (nar ? 1.35 : 1.02), tree = (x, a) => { const s = nar ? .5 : 1; g.save(); g.translate(x, base); g.scale(s, s); g.globalAlpha = a; g.strokeStyle = '#15202b'; g.lineCap = 'round'; for (const [ww, ...p] of [[8, 0, 14, -3, -30, 2, -62], [5, 2, -60, 6, -84, 22, -108], [4.5, -1, -46, -14, -66, -30, -78], [3, -14, -64, -18, -84, -12, -98], [3, 10, -88, 8, -104, 0, -122], [2.4, 14, -97, 28, -100, 38, -94]]){ g.lineWidth = ww; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(...p.slice(2)); g.stroke(); } g.restore(); };
    const mg = w < 300 ? { x:w - 74, y:130, r:64, z:2.6 } : nar ? { x:w - 82, y:120, r:72, z:2.6 } : { x:w - 128, y:122, r:104, z:2.6 };
    const scene = () => { const o = -cam, trees = []; for (let k = Math.floor((cam - w * .2) / TW); k <= Math.ceil((cam + w * 1.2) / TW); k++) trees.push(k * TW + w * .93 - (nar ? 0 : 20)); trees.forEach(x => tree(x + o, 1));
      g.imageSmoothingEnabled = true; g.drawImage(buf, bl * dx + o, base - bh / sc, bw * dx, bh / sc); trees.forEach(x => tree(x + o, .2));
      g.fillStyle = '#8d4f2b'; g.fillRect(-900, base - .5, w + 1800, h); g.fillStyle = '#74401f'; for (const y of [.35, .72]) g.fillRect(-900, base + (h - base) * y, w + 1800, 3);
      // 坂の上のふち
      g.lineJoin = 'round'; g.strokeStyle = '#fbe8bd'; g.lineWidth = 1.6; g.beginPath(); for (let i = left + 3; i < left + N - 3; i += 2) if (at(i).h > .6) g.lineTo(i * dx + o, base - at(i).h); g.stroke();
      g.strokeStyle = hot; g.lineWidth = nar ? 3 : 5; g.lineCap = 'round'; for (const [lo, hi, al] of [[.06, .3, .35], [.3, 9, 1]]){ g.globalAlpha = al; g.beginPath(); let on = false; for (let i = Math.round(crest) - 6; i < crest + LEE * 1.6; i += 2){ const f = flow[mod(i, N)]; if (f < lo || f >= hi){ on = false; continue; } if (!on) g.moveTo(i * dx + o, base - at(i).h + 1); g.lineTo((i + 2) * dx + o, base - at(i + 2).h + 1); on = true; } g.stroke(); } g.globalAlpha = 1;
      g.fillStyle = hot; g.beginPath(); for (const p of runs){ const y = base - H(p.x) - p.y - 2; g.moveTo(p.x + o + p.r, y); g.arc(p.x + o, y, p.r, 0, TAU); } g.fill();
      g.strokeStyle = '#ffe9b8'; g.lineWidth = 1.1; g.beginPath(); for (const p of grains){ g.moveTo(p.x + o, base - p.y); g.lineTo(p.x + o - p.vx * .035, base - p.y + p.vy * .035); } g.stroke(); };
    S.frame = (dt, t) => { bake(t); g.drawImage(back, 0, 0, w, h);
      // 風：左から右へ流れる3本の線
      { const X = nar ? 14 : w * .27, Y = nar ? 92 : h * .24, W = nar ? 70 : 150; g.strokeStyle = g.fillStyle = '#cfe0e2'; g.lineCap = 'round'; g.lineWidth = nar ? 1.6 : 2.2; for (let i = 0; i < 3; i++){ const u = mod(t * .55 + i * .37, 1), a = Math.sin(PI * u), x = X + W * u * .75; g.globalAlpha = a * .9; g.beginPath(); g.moveTo(x, Y + i * 11); g.lineTo(x + W * .28, Y + i * 11); g.lineTo(x + W * .28 - 6, Y + i * 11 - 4); g.moveTo(x + W * .28, Y + i * 11); g.lineTo(x + W * .28 - 6, Y + i * 11 + 4); g.stroke(); } g.globalAlpha = 1; g.font = `700 ${nar ? 13 : 15}px ${FONT}`; g.textBaseline = 'middle'; g.fillText('風', X, Y - 17); }
      scene();
      const sx = crest * dx - cam, sy = base - at(Math.round(crest)).h, fx = sx + (nar ? 15 : 24), fy = sy + (nar ? 8 : 14), { x, y, r, z } = mg, rr = r / z, a = Math.atan2(y - fy, x - fx), d = Math.hypot(x - fx, y - fy), of = Math.acos(clamp((rr - r) / d, -1, 1));
      g.strokeStyle = 'rgba(255,240,210,.8)'; g.lineWidth = 1.2; g.beginPath(); for (const s of [-1, 1]){ g.moveTo(fx + rr * Math.cos(a + s * of), fy + rr * Math.sin(a + s * of)); g.lineTo(x + r * Math.cos(a + s * of), y + r * Math.sin(a + s * of)); } g.moveTo(fx + rr, fy); g.arc(fx, fy, rr, 0, TAU); g.stroke();
      g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = '#6e93a3'; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.save(); g.translate(x, y); g.scale(z, z); g.translate(-fx, -fy); scene(); g.restore();
      // 坂の角度を分度器で見る
      const qx = x - r * .55, qy = y - r * .42, A = lastA * PI / 180, act = slide > 0; g.strokeStyle = '#132434'; g.lineWidth = 1.5; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(qx, qy); g.lineTo(qx + r * 1.5, qy); g.stroke(); g.setLineDash([]); g.lineWidth = 2.5; g.strokeStyle = act ? hot : '#132434'; g.beginPath(); g.moveTo(qx, qy); g.lineTo(qx + Math.cos(A) * r * 1.25, qy + Math.sin(A) * r * 1.25); g.moveTo(qx + r * .5, qy); g.arc(qx, qy, r * .5, 0, A); g.stroke();
      g.font = `900 ${nar ? 17 : 22}px ${FONT}`; g.textBaseline = 'middle'; const tt = lastA.toFixed(0) + '°', W = g.measureText(tt).width; g.fillStyle = act ? hot : '#132434'; g.fillText(tt, x + r * .3 - W / 2, qy - r * .2); g.restore(); g.strokeStyle = '#fbe8bd'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
      const s = slide > 0 ? '越えた砂が、どっと崩れる' : '風が、頂の先に砂をためる'; g.font = `900 ${nar ? 15 : 20}px ${FONT}`; g.fillStyle = '#fff3d8'; if (nar){ g.fillText(s.slice(0, s.indexOf('、') + 1), 14, 26); g.fillText(s.slice(s.indexOf('、') + 1), 14, 48); } else g.fillText(s, 24, 32); };
  }, { label:'風が砂丘の頂の先に砂をため、斜面が34度を越えると朱色の砂がなだれ落ち、砂丘全体が右へ進む切り絵ふうの断面図', still:el.clientWidth < 600 ? 2.4 : 2, cls:'mx-c-weather-dune' }),
  recipe:[['角度', '34度を越えると崩れはじめ、30度のまっすぐな坂に落ち着く'], ['時間', 'ためる 約1.3〜1.6秒 → 崩れる 0.8秒。先頭は0.6秒でふもとまで走る'], ['速さ', '砂丘は1秒に約12px（スマホは約5px）進む。本物は年単位のゆっくりした動きで、見本はとても早回し'], ['砂の量', 'けずった分だけ、頂の先に積む。足したり消したりしない'], ['色', '砂 #e9b765・#d9944a・#f0cc8b・#c97a3b、夜の空 #2f5673。動いている砂だけ朱 #e2472a']],
  reduce:'砂が崩れている途中の1枚で止めます。',
  prompt:`砂丘が風で前へ進むしくみを、Canvas 2D の「切り絵の断面図」で作ってください。空は平らな紺 #2f5673 に月、砂は黄土の4色 #e9b765 #d9944a #f0cc8b #c97a3b、地面は赤茶 #8d4f2b。左から右へ風が吹き、流れる矢印と「風」の字で向きを示す。
・計算：横1.5pxごとの柱に、砂の高さと「下から積んだ層（上の高さと色）」を覚える。
・風上のゆるい坂（長さ約500px、高さ約160px）を、坂の急さに比べてけずる。けずった分と同じ量を、頂の先の斜面に、頂に近いほど厚く積む。
・風下の斜面が34度を越えたら崩れはじめる。砂の量を変えずに、30度のまっすぐな坂へ0.8秒で近づける。崩れの先頭は0.6秒でふもとまで走る。動いている砂の帯と粒だけを朱 #e2472a にする。
・崩れるたびに、積む色を変える。砂丘が進むほど、斜めの縞が中に残る。
・風上の坂では、小さな砂粒が低く跳ねて登り、頂を越えると風の陰で落ちる。
・画面は砂丘に付いて動く。枯れ木を地面に固定し、砂に埋もれ、あとで後ろに現れるようにする。埋もれた部分はうすく透かす。
・右上に丸い拡大窓を置き、頂の先の斜面と、分度器の線・今の角度を大きく出す。ためている間は紺、崩れている間は朱。スマホの幅では、砂丘を下、丸窓を上に置く。`,
  code:`let moved = 0;
for (const c of windward){ const d = wind * c.slope * dt; c.cut(d); moved += d; } // 風上をけずる
for (const c of lee) c.add(moved * c.share, color);      // 同じ量を、頂の近くに厚く積む
if (slope(lee) > Math.tan(34 * DEG)) slide = 1;          // 限界を越えた
if (slide > 0){                                          // 30度のまっすぐな坂へ、量を変えずに近づける
  const target = straight(volume(lee), 30 * DEG);
  let carry = 0;
  for (const c of fromTop){ const d = (c.h - target(c)) * k; c.h -= d; carry += d; }
}` });

/* ---------- 4. 雪の結晶（2D・顕微鏡写真ふう） ---------- 1本分の枝だけを育て、60度ずつ6回描く。だから6本はいつも同じ時に同じ形になる */
items.push({ name:'雪の結晶：6本が同時に形を変える', en:'Growing Snow Crystal', h:420, wide:true, tags:['2D', '顕微鏡写真', '育つ', '対称'],
  desc:'雪の結晶は、雲の中を落ちながら育ちます。<b>乾いた所では先が六角の板に広がり、湿った所では角から枝がのびます</b>。6本の枝は同じ旅をするので、いつも同時に同じ形へ変わります。図の点が、いまいる場所の気温と湿り気です。橙色の所だけが、いま育っています。「1つの状態の変化が、同じ形の部品全部に同時に出る」動きは、テーマの切り替えや、まとめて変わる設定の見せ方に合います。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, Rm = nar ? Math.min(w * .47, 150) : h * .45, cx = nar ? w / 2 : w * .35, cy = nar ? 34 + Rm : h / 2, S3 = Math.sqrt(3) / 2, LOOP = 17, HOLD = 13.6;
    const K = { bg0:'#4a3247', bg1:'#231722', ice:'#a9c6d2', lit:'#f7fdff', dark:'#4b6b80', hot:'#ffab4a', ink:'#f3e9ee' };
    // 雲の中の旅：[秒, 気温, 湿り気]。冬の雲を落ちるあいだに、条件が変わる
    const trips = [[[0, -11, .24], [2.7, -12, .3], [3.2, -15, .86], [6.4, -14.5, .8], [6.9, -11.5, .36], [9.3, -12, .32], [9.8, -15.2, .9], [HOLD, -14.6, .84]],
      [[0, -12, .3], [1.5, -13, .34], [2, -14.8, .9], [4.6, -15, .84], [5.1, -12, .34], [6.6, -11.4, .36], [7.1, -15.4, .88], [HOLD, -14, .86]],
      [[0, -13, .2], [4.3, -12, .28], [4.8, -14.6, .84], [8.8, -15, .9], [9.3, -12.4, .3], [HOLD, -11.6, .26]]];
    let trip, A, R, cur = -1, zoom = 2.6;
    // 1本の枝 = 根元 b・向き a・長さ l・幅 w。先はいつも120度（六角の面）
    const start = (n) => { cur = n; trip = trips[n % 3]; R = rng(70 + n); A = { plate:.03, arms:[{ x:0, y:0, a:0, l:.03, w:.012, lv:0, top:true, max:1 }], hexs:[], marks:[], wet:false, next:0, v:0 }; };
    const cond = (t) => { for (let i = 1; i < trip.length; i++) if (t <= trip[i][0]){ const a = trip[i - 1], b = trip[i], k = inv(a[0], b[0], t); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; } return trip[trip.length - 1].slice(1); };
    const tipOf = (b) => [b.x + Math.sin(b.a) * b.l, b.y + Math.cos(b.a) * b.l], C60 = PI / 3;
    S.sim = (dt, time) => { const n = Math.floor(time / LOOP), t = mod(time, LOOP); if (n !== cur){ start(n); zoom = 2.6; } { const e = A.hexs.reduce((m, q) => Math.max(m, Math.hypot(q.x, q.y) + q.r), Math.max(A.plate, ...A.arms.map(b => tipOf(b)[1]))); zoom = damp(zoom, clamp(.52 / Math.max(e, .01), 1, 2.6), 2.5, dt); } if (t > HOLD) { A.v = damp(A.v, 0, 6, dt); return; }
      const [T, H0] = cond(t), H = H0 + .05 * Math.sin(t * 5.1) + .04 * Math.sin(t * 8.7 + 2), wet = H0 > .55; A.v = damp(A.v, 1, 6, dt);
      if (wet !== A.wet){ A.wet = wet; A.marks.push({ t, T, H:H0, plate:A.plate, arms:A.arms.map(b => ({ ...b })), hexs:A.hexs.map(q => ({ ...q })) });
        const tops = A.arms.filter(b => b.top); if (!wet) for (const b of A.arms) if (!b.stop && b.lv < 2 && (b.top || b.l > .13)){ const [x, y] = tipOf(b); A.hexs.push({ x, y, a:b.a, r:b.w * 1.1, v:b.top ? 1 : .4 }); b.stop = true; } else b.stop = true;      // 乾くと：先が板になって広がる
        if (wet && A.hexs.length){ const now = A.hexs.filter(q => !q.done); for (const q of now){ q.done = true; if (q.v === 1) for (const s of [0, 1, -1]) A.arms.push({ x:q.x, y:q.y, a:q.a + s * C60, l:q.r, w:.011, lv:s ? 1 : 0, top:!s, max:s ? .3 : 1, k:s ? .55 : 1, edge:!!s }); } } }   // 湿ると：板の角からまた枝が出る
      if (!wet){ if (!A.hexs.length){ A.plate += .058 * dt; A.arms[0].l = A.plate; } for (const q of A.hexs) if (!q.done) { const e = Math.hypot(q.x, q.y) + q.r; q.r += (.047 * q.v + .004) * clamp((1.02 - e) * 12) * dt; }; A.arms.forEach(b => b.w = Math.min(.045, b.w + .0016 * dt)); }
      else { const top = A.arms.filter(b => b.top && !b.stop), lead = top.length ? tipOf(top[top.length - 1])[1] : 1;
        for (const b of A.arms){ if (b.stop) continue; const [x, y] = tipOf(b); let v = b.top ? .112 : .112 * (b.k || .78) * Math.exp(-Math.max(0, lead - y) / (b.edge ? .5 : b.lv === 1 ? .17 : .08)); v *= H / .85 * [1, .8, 1][n % 3] * clamp((1.03 - lead) * 9); if (b.l < b.max && !(x > y * .577 * .95 && !b.top && x > 0) && !(x < -y * .577 * .95 && !b.top && x < 0) && Math.hypot(x, y) < 1) b.l += v * dt; b.w = Math.min(b.lv ? .02 : .028, b.w + (b.lv ? .0014 : .0022) * dt); }
        // 湿り気がゆれるたびに、先の近くから左右の小枝が出る
        A.next -= dt * (.6 + H * .6); if (A.next < 0){ A.next = .3 + R() * .34; for (const b of [...A.arms]){ if (b.stop || b.lv > 1 || b.l < .07 || (b.lv === 1 && (b.edge || R() < .45))) continue; const p = b.l - .028, k = b.lv ? .5 : .6 + R() * .5; if (p > .02) for (const s of [1, -1]) A.arms.push({ x:b.x + Math.sin(b.a) * p, y:b.y + Math.cos(b.a) * p, a:b.a + s * C60, l:.012, w:.0075, lv:b.lv + 1, max:b.lv ? .11 : .5, k }); } } } };
    // 形：枝は先のとがった長い六角、板は六角
    const bar = (c, b, k) => { const s = Math.sin(b.a), o = Math.cos(b.a), W = b.w, L = Math.max(b.l, W), q = [[-W, 0], [-W, L - W * .577], [0, L], [W, L - W * .577], [W, 0]]; q.forEach(([x, y], i) => { const X = (b.x + x * o + y * s) * k, Y = -(b.y - x * s + y * o) * k; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); };
    const hx = (c, x, y, a, r, k) => { for (let i = 0; i < 6; i++){ const q = a + i * C60, X = (x + Math.sin(q) * r) * k, Y = -(y + Math.cos(q) * r) * k; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.closePath(); };
    const shape = (o, k) => { const p = new Path2D(); for (const b of o.arms) bar(p, b, k); for (const q of o.hexs) hx(p, q.x, q.y, q.a, q.r, k); return p; };
    const lens = nar ? null : null, back = sprite(w, h, dpr, (c) => { const q = c.createRadialGradient(cx, cy, Rm * .1, cx, cy, Math.max(w, h) * .75); q.addColorStop(0, '#76506a'); q.addColorStop(.45, K.bg0); q.addColorStop(1, K.bg1); c.fillStyle = q; c.fillRect(0, 0, w, h); const r = rng(8); for (let i = 0; i < 46; i++){ const x = r() * w, y = r() * h, z = 6 + r() * 26, e = c.createRadialGradient(x, y, 0, x, y, z); e.addColorStop(0, `rgba(255,220,235,${.02 + r() * .05})`); e.addColorStop(.8, 'rgba(255,220,235,.02)'); e.addColorStop(1, 'rgba(255,220,235,0)'); c.fillStyle = e; c.fillRect(x - z, y - z, z * 2, z * 2); } });
    const vap = [...Array(nar ? 46 : 90)].map(() => ({ x:0, y:0, l:0 })), Rv = rng(5);
    const box = nar ? { x:44, y:h - 142, w:w - 62, h:98 } : { x:w * .685, y:92, w:w * .262, h:h - 178 }, X = (T) => box.x + box.w * inv(0, -20, T), Y = (H) => box.y + box.h * (1 - H);
    const chart = sprite(w, h, dpr, (c) => { const { x, y, w:W, h:H } = box; c.fillStyle = 'rgba(20,12,20,.42)'; c.fillRect(x, y, W, H); const reg = (a, b, t0, t1, col) => { c.fillStyle = col; c.fillRect(X(a), Y(t1), X(b) - X(a), Y(t0) - Y(t1)); }; reg(-4, -9.5, 0, 1, 'rgba(255,255,255,.07)'); reg(-12.5, -17.5, .58, 1, 'rgba(169,198,210,.3)');
      c.strokeStyle = 'rgba(243,233,238,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + H); c.lineTo(x + W, y + H); c.stroke(); c.fillStyle = K.ink; c.font = `700 12px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'top'; for (const T of [0, -5, -10, -15, -20]){ c.fillText(T === 0 ? '0℃' : String(T).replace('-', '−'), X(T), y + H + 6); }
      c.save(); c.translate(x - 20, y + H / 2); c.rotate(-PI / 2); c.fillText(nar ? '湿り気 →' : '湿り気が多い →', 0, 0); c.restore(); c.fillText(nar ? '← あたたかい　　気温　　寒い →' : '← あたたかい　気温　寒い →', x + W / 2, y + H + 23);
      c.fillText('板', X(-2), Y(nar ? .3 : .16)); c.fillText('柱・針', X(-6.7), Y(nar ? .3 : .16)); c.fillText('枝', X(-13.4), Y(.69)); c.fillText('板', X(-18.6), Y(nar ? .3 : .16)); c.textAlign = 'left'; });
    const LG = [-.6, -.8];                                               // 光の向き（左上）
    S.frame = (dt, time) => { if (cur < 0) start(0); const t = mod(time, LOOP), off = 1 - sm(LOOP - .9, LOOP - .15, t), k = Rm * zoom, rot = .06 * Math.sin(time * .22) + .02;
      g.drawImage(back, 0, 0, w, h);
      // 水蒸気の粒：近くの角へ寄って、消える
      const tips = []; for (const b of A.arms) if (b.top && !b.stop) tips.push(tipOf(b)); for (const q of A.hexs) if (!q.done && q.v === 1) tips.push([q.x + Math.sin(q.a) * q.r, q.y + Math.cos(q.a) * q.r]); const lead = tips.length ? tips[tips.length - 1][1] : .1;
      g.save(); g.translate(cx, cy); g.fillStyle = '#fff'; for (const p of vap){ p.l -= dt; if (p.l <= 0){ const a = Rv() * TAU, r = lead + .1 + Rv() * .45; p.x = Math.sin(a) * r; p.y = Math.cos(a) * r; p.l = 1 + Rv() * 2.4; p.L = p.l; } let a = Math.atan2(p.x, p.y) - rot, i = Math.round(a / C60) * C60 + rot, tx = Math.sin(i) * lead, ty = Math.cos(i) * lead, dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy); if (t < HOLD){ const v = .05 + .05 / (d + .15); p.x += dx / d * v * dt + (Rv() - .5) * .008; p.y += dy / d * v * dt + (Rv() - .5) * .008; if (d < .03) p.l = 0; } g.globalAlpha = .55 * off * Math.min(1, p.l, (p.L - p.l) * 2) * (t > HOLD ? 1 - sm(HOLD, HOLD + 1, t) : 1); g.beginPath(); g.arc(p.x * k, -p.y * k, 1.3, 0, TAU); g.fill(); } g.globalAlpha = off;
      const P = shape(A, k), c0 = new Path2D(); hx(c0, 0, 0, 0, A.plate, k); const six = (f) => { for (let i = 0; i < 6; i++){ g.save(); g.rotate(rot + i * C60); f(i, rot + i * C60); g.restore(); } };
      // ① 影側と光側の縁をずらして引く ② 中を塗ると、つながった1つの輪郭だけが残る
      const e = nar ? 1.1 : 1.7; g.lineJoin = 'miter'; for (const [col, sx, sy, lw] of [['rgba(12,6,14,.5)', 5, 7, 2], [K.dark, e, e * 1.3, 1.6], [K.lit, -e * .8, -e, 1.5]]){ g.save(); g.translate(sx, sy); g.strokeStyle = g.fillStyle = col; g.lineWidth = lw; six(() => { g.stroke(P); if (sx === 5) g.fill(P); }); g.save(); g.rotate(rot); g.stroke(c0); g.restore(); g.restore(); }
      six((i, a) => { const l = -(Math.sin(a) * LG[0] - Math.cos(a) * LG[1]) * .5 + .5; g.fillStyle = `rgb(${lerp(126, 196, l) | 0},${lerp(160, 219, l) | 0},${lerp(180, 230, l) | 0})`; g.fill(P); }); g.save(); g.rotate(rot); g.fillStyle = '#b3ced9'; g.fill(c0); g.restore();
      // 枝の背骨と、板の面の明暗
      six((i, a) => { g.lineWidth = nar ? .8 : 1.2; g.beginPath(); for (const b of A.arms) if (b.top){ const [x, y] = tipOf(b); g.moveTo(b.x * k, -b.y * k); g.lineTo(x * k, -y * k); } g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke(); for (const q of A.hexs){ if (q.v < 1) continue; for (let j = 0; j < 6; j++){ const u = q.a + j * C60, m = a + u + C60 / 2, l = Math.sin(m) * LG[0] - Math.cos(m) * LG[1]; g.fillStyle = l > 0 ? `rgba(255,255,255,${l * .42})` : `rgba(40,66,86,${-l * .34})`; g.beginPath(); g.moveTo(q.x * k, -q.y * k); g.lineTo((q.x + Math.sin(u) * q.r) * k, -(q.y + Math.cos(u) * q.r) * k); g.lineTo((q.x + Math.sin(u + C60) * q.r) * k, -(q.y + Math.cos(u + C60) * q.r) * k); g.fill(); } } });
      g.save(); g.rotate(rot); for (let j = 0; j < 6; j++){ const m = rot + j * C60 + C60 / 2, l = Math.sin(m) * LG[0] - Math.cos(m) * LG[1]; g.fillStyle = l > 0 ? `rgba(255,255,255,${l * .4})` : `rgba(40,66,86,${-l * .3})`; g.beginPath(); g.moveTo(0, 0); for (const u of [j, j + 1]) g.lineTo(Math.sin(u * C60) * A.plate * k, -Math.cos(u * C60) * A.plate * k); g.fill(); }
      for (const f of [.45, .72]){ const p = new Path2D(); hx(p, 0, 0, 0, A.plate * f, k); g.strokeStyle = 'rgba(50,80,100,.4)'; g.lineWidth = 1; g.stroke(p); } g.restore();
      // いま育っている所だけ、橙
      if (A.v > .03) six(() => { g.strokeStyle = K.hot; g.globalAlpha = A.v * off; g.lineWidth = nar ? 2 : 3; g.lineCap = 'round'; g.beginPath(); const cap = (x, y, a, r) => { const p = (q) => [(x + Math.sin(q) * r) * k, -(y + Math.cos(q) * r) * k]; g.moveTo(...p(a - C60)); g.lineTo(...p(a)); g.lineTo(...p(a + C60)); };
        if (A.wet) for (const b of A.arms){ if (b.stop || b.lv > 1) continue; const [x, y] = tipOf(b); if (b.lv && !b.edge && lead - y > .17) continue; const s = Math.sin(b.a), o = Math.cos(b.a), W = Math.max(b.w, .016), q = (u, v) => [(x + u * o + v * s) * k, -(y - u * s + v * o) * k]; g.moveTo(...q(-W, -W * .577)); g.lineTo(...q(0, 0)); g.lineTo(...q(W, -W * .577)); } else if (A.hexs.length){ for (const q of A.hexs) if (!q.done && q.v === 1) cap(q.x, q.y, q.a, q.r); } g.stroke(); });
      if (!A.wet && !A.hexs.length && A.v > .03){ g.save(); g.rotate(rot); g.strokeStyle = K.hot; g.lineWidth = nar ? 2 : 3; g.stroke(c0); g.restore(); } g.restore();
      // 右の図：雲の中の、いまの気温と湿り気
      g.drawImage(chart, 0, 0, w, h); g.strokeStyle = K.hot; g.lineWidth = 2; g.lineJoin = 'round'; g.globalAlpha = .75 * off; g.beginPath(); const te = Math.min(t, HOLD), wob = (u) => { const [T, H] = cond(u); return [X(T), Y(clamp(H + (.05 * Math.sin(u * 5.1) + .04 * Math.sin(u * 8.7 + 2)) * .8))]; }; for (let u = 0; u < te; u += .08) g.lineTo(...wob(u)); g.lineTo(...wob(te)); g.stroke(); g.globalAlpha = off; const q = wob(te); g.fillStyle = K.hot; g.beginPath(); g.arc(q[0], q[1], 6, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.stroke(); g.globalAlpha = 1;
      const s = t > HOLD ? '6本とも、同じ旅をした' : !A.marks.length ? '六角の板が育つ' : A.wet ? '湿った所：角から枝がのびる' : '乾いた所：先が板になる'; g.fillStyle = K.ink; g.font = `900 ${nar ? 15 : 19}px ${FONT}`; g.textBaseline = 'middle'; if (nar) g.fillText(s, 14, 22); else g.fillText(s, box.x - 22, 44); };
  }, { label:'六角の板から始まった雪の結晶が、気温と湿り気の変化に合わせて、6本の枝を同時に伸ばしたり板に広げたりする図', still:13.4, cls:'mx-c-weather-snow' }),
  recipe:[['時間', '1つの結晶が育つのに 13.6秒。板（約3秒）→ 枝（約3.5秒）→ 先が板（約3秒）→ また枝。湿り気の順番は3通り'], ['形', '枝は60度おきに6本、小枝も60度に開く。先のとがりはどこも120度'], ['育つ速さ', '先頭の枝がいちばん速く、奥の小枝ほど遅い（水蒸気が先に使われるため）'], ['小枝', '0.3〜0.64秒おきに、枝の先の近くから左右1組'], ['色', '背景 #4a3247、氷 #7ea0b4〜#c4dbe6、光る縁 #f7fdff。育っている所だけ橙 #ffab4a']],
  reduce:'育ちきる直前の1枚で止めます。',
  prompt:`雪の結晶が育つ様子を、Canvas 2D で「色を付けた光の顕微鏡写真」のように作ってください。背景は紫がかった茶 #4a3247 のぼかし、氷は灰みの水色で、左上から光が当たって縁が白く光る。
・いちばん大事なこと：形のデータは1本分の枝だけを持ち、60度ずつ回して6回描く。だから6本はいつも同じ瞬間に同じ変化をする。
・雲の中の旅を「秒・気温・湿り気」の表で決める。約3秒ごとに、乾いた所（−12℃前後）と湿った所（−15℃前後）を行き来する。
・乾いた所：最初は真ん中の六角の板がゆっくり広がる。枝があるときは、枝の先が小さな六角の板になって広がる。
・湿った所：板の角から枝がのびる。0.3〜0.64秒おきに、先の近くから左右に小枝が1組出て、60度に開く。先頭から離れた小枝ほど育ちが遅い。となりの枝の領分（30度の線）には入らない。
・枝は長い六角形で、先のとがりは120度。先をまるくしない。
・描き方：全部の部品を同じ形で3回重ねる。①少し右下へずらした暗い縁 ②少し左上へずらした白い縁 ③氷の色で中を塗る。こうすると、部品の境目が消えて、つながった1つの輪郭になる。そのあと枝の背骨の白い線と、板の6つの面の明暗を足す（内側の小さな枝には足さない。白くにごるため）。
・カメラ：はじめは2.6倍に寄り、結晶が育つにつれてゆっくり引く。
・いま育っている先だけを橙 #ffab4a の線にする。まわりから小さな白い粒が、近い枝の先へ寄って消える。
・右に、横が気温（0〜−20℃）、縦が湿り気の図を置き、橙の点と通った跡で、いまの場所を示す。スマホの幅では図を下に置く。`,
  code:`const arm = { plate: .03, branches: [], plates: [] };   // 覚えるのは1本分だけ
function grow(dt, humid){
  if (humid > .55) for (const b of arm.branches)
    b.length += .112 * b.speed * Math.exp(-(lead - b.tipY) / .17) * dt; // 奥の枝ほど遅い
  else for (const p of arm.plates) p.radius += .05 * dt;                // 乾くと板になる
}
for (let i = 0; i < 6; i++){ ctx.save(); ctx.rotate(i * Math.PI / 3); draw(arm); ctx.restore(); }` });

/* ---------- たき火（流れの計算 ＋ シェーダーで版画の色面） ---------- */
items.push({ name:'たき火：炎がくびれて、ちぎれる', en:'Puffing Campfire', h:430, wide:true, tags:['シェーダー', '流れの計算', '版画', 'くり返し'],
  desc:'炎は、ゆらゆら揺れているのではなく、<b>同じ拍でくびれて、先がちぎれています</b>。熱い空気が昇ると、まわりの空気が根元へ吸い込まれ、両側に渦ができて、炎をしぼるからです。白い線が空気の流れ、右の線が炎の高さです。高さがストンと落ちる所の丸印が、先がちぎれた瞬間です。火が大きいほど拍はゆっくりになります（ボタンでは、大きさは同じに見せて、拍だけを変えています）。待ち時間の表示や、キャンプ・料理のページの飾りに合います。',
  init:(el) => {
    // 流れの計算（たて長の格子）。熱い所ほど軽くなって昇り、まわりの空気が根元へ吸い込まれる
    const NX = 76, NY = 124, W = NX + 2, n = W * (NY + 2), I = (x, y) => y * W + x, DT = 1 / 50;
    let u = new Float32Array(n), v = new Float32Array(n), q = new Float32Array(n), u1 = new Float32Array(n), v1 = new Float32Array(n), q1 = new Float32Array(n); const p = new Float32Array(n), dv = new Float32Array(n), R = rng(4);
    const sam = (f, x, y) => { x = x < .5 ? .5 : x > NX + .5 ? NX + .5 : x; y = y < .5 ? .5 : y > NY + .5 ? NY + .5 : y; const a = x | 0, b = y | 0, s = x - a, t = y - b, o = b * W + a; return (f[o] * (1 - s) + f[o + 1] * s) * (1 - t) + (f[o + W] * (1 - s) + f[o + W + 1] * s) * t; };
    const F0 = 2.1, CX0 = (NX + 1) / 2; let st = 0;                                            // F0：この格子での、くびれの回数（1秒あたり）
    const step = () => { const dt = DT; st += dt; const beat = Math.sin(st * TAU * F0);
      for (let y = 1; y <= NY; y++) for (let x = 1; x <= NX; x++){ const o = y * W + x; let X = x - u[o] * dt, Y = y - v[o] * dt; X = X < .5 ? .5 : X > NX + .5 ? NX + .5 : X; Y = Y < .5 ? .5 : Y > NY + .5 ? NY + .5 : Y; const a = X | 0, b = Y | 0, s = X - a, t = Y - b, i = b * W + a, k0 = (1 - s) * (1 - t), k1 = s * (1 - t), k2 = (1 - s) * t, k3 = s * t; u1[o] = u[i] * k0 + u[i + 1] * k1 + u[i + W] * k2 + u[i + W + 1] * k3; v1[o] = v[i] * k0 + v[i + 1] * k1 + v[i + W] * k2 + v[i + W + 1] * k3; q1[o] = q[i] * k0 + q[i + 1] * k1 + q[i + W] * k2 + q[i + W + 1] * k3; }
      [u, u1] = [u1, u]; [v, v1] = [v1, v]; [q, q1] = [q1, q];
      const sway = noise(st * .35) * 5; for (let y = 1; y <= NY; y++) for (let x = 1; x <= NX; x++){ const o = y * W + x, T = q[o]; let c = T - dt * (.3 + .7 * T * T + .5 * (y / NY)); if (c < 0) c = 0; q[o] = c; v[o] = (v[o] + dt * 260 * c) * (1 - dt * .25); u[o] = (u[o] + dt * (sway + (c > .02 ? 300 * noise(x * .16, y * .13 - st * 5, st * 1.3) : 0)) * c) * (1 - dt * .25); if (y > NY - 14){ v[o] *= .985; } }
      for (let y = 5; y <= 9; y++) for (let x = 1; x <= NX; x++){ const d = (x - CX0) / 14, k = Math.exp(-(d ** 4)), o = y * W + x; if (k > .05){ const a = k * (1.02 + .1 * noise(x * .35, st * 3) + .16 * beat); if (q[o] < a) q[o] = lerp(q[o], a, .35); } }
      // くびれの拍で、根元から上へ動きながら、左右から軽く押す（きっかけだけ。あとは流れにまかせる）
      const ph = (st * F0) % 1, yc = 18 + 50 * ph, f = 450 * (1 - ph) * Math.min(1, ph * 6); for (let y = Math.round(yc - 6); y <= yc + 6; y++) for (const s of [-1, 1]) for (let d = 5; d < 18; d++) u[y * W + Math.round(CX0 + s * d)] -= s * dt * f;
      // 左右をほんの少しずつそろえる。渦が輪のまま昇り、炎を両側からしぼる
      for (let y = 1; y <= NY; y++) for (let x = 1; x <= NX / 2; x++){ const a = y * W + x, b = y * W + NX + 1 - x, k = .02, d = (q[b] - q[a]) * k, e = (v[b] - v[a]) * k, f = (u[b] + u[a]) * k; q[a] += d; q[b] -= d; v[a] += e; v[b] -= e; u[a] -= f; u[b] -= f; }
      for (let y = 1; y <= NY; y++) for (let x = 1; x <= NX; x++){ const o = y * W + x; dv[o] = -.5 * (u[o + 1] - u[o - 1] + v[o + W] - v[o - W]) + 3 * q[o] * (y < 70 ? 1 : 0); }
      for (let k = 0; k < 10; k++) for (let y = 1; y <= NY; y++) for (let x = 1 + ((y + k) & 1); x <= NX; x += 2){ const o = y * W + x; p[o] += 1.72 * ((dv[o] + p[o - 1] + p[o + 1] + p[o - W] + p[o + W]) * .25 - p[o]); if (y === 1) p[o - W] = p[o]; }
      for (let y = 1; y <= NY; y++) for (let x = 1; x <= NX; x++){ const o = y * W + x; u[o] -= .5 * (p[o + 1] - p[o - 1]); v[o] -= .5 * (p[o + W] - p[o - W]); if (y < 4) v[o] = 0; } };
    const sizes = [['ろうそくの束ほど', .1], ['たき火', .3], ['大きなかがり火', 1]]; let sel = 1, cap = null;
    const stop = MX.shade(el, `uniform sampler2D uQ; uniform vec4 uBox; float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }
      float Q(vec2 g){ vec2 s = vec2(${W}., ${NY + 2}.), a = g * s - .5, f = fract(a), b = floor(a); f = f * f * (3. - 2. * f); return texture2D(uQ, (b + f + .5) / s).r; }
      void mainImage(out vec4 o, in vec2 px){ vec2 uv = px / uRes, g = (px - uBox.xy) / uBox.zw; float asp = uRes.y; vec2 m = px / asp;
        // 夜の森：下から上へ暗くなる、ぼかし摺り。火の明るさが近くに回りこむ
        vec3 c = mix(vec3(.17, .25, .22), vec3(.075, .12, .115), smoothstep(.1, .95, uv.y)); float gl = exp(-length((px - uBox.xy - uBox.zw * vec2(.5, .24)) / asp) * 3.2); c += vec3(.3, .13, .04) * gl;
        float grain = ns(vec2(m.x * 5. + ns(m * 3.) * .9, m.y * 130.)); c *= .93 + .12 * grain;
        if (g.x > 0. && g.x < 1. && g.y > 0. && g.y < 1.){ float q = Q(g), e = 1.6 / uBox.w * ${NY}. * .055; float ed = smoothstep(0., .06, g.x) * smoothstep(1., .94, g.x) * smoothstep(1., .9, g.y); q *= ed;
          float w = (ns(m * 26.) - .5) * .03; q += w * step(.04, q);
          c = mix(c, vec3(.33, .1, .07), smoothstep(.1 - e, .1 + e, q) * .85); c = mix(c, vec3(.78, .2, .1), smoothstep(.2 - e, .2 + e, q)); c = mix(c, vec3(.93, .43, .13), smoothstep(.36 - e, .36 + e, q)); c = mix(c, vec3(.98, .73, .27), smoothstep(.55 - e, .55 + e, q)); c = mix(c, vec3(1., .94, .74), smoothstep(.76 - e, .76 + e, q));
          if (q > .2) c *= .95 + .08 * grain; }
        o = vec4(c, 1.); }`, { dpr:1.25, still:2.4, cls:'mx-c-weather-fire', label:'根元に空気が吸い込まれて炎がくびれ、先がちぎれて昇っていく、版画ふうのたき火',
      setup:(S) => { const { U, T, box } = S, w = box.clientWidth, h = box.clientHeight, d = Math.min(2, devicePixelRatio || 1), nar = w < 600, k = S.cv.width / w;
        const tex = new T.DataTexture(new Float32Array(n), W, NY + 2, T.RedFormat, T.FloatType); tex.minFilter = tex.magFilter = T.NearestFilter; const half = new Uint8Array(n * 4), t8 = new T.DataTexture(half, W, NY + 2, T.RGBAFormat, T.UnsignedByteType); t8.minFilter = t8.magFilter = T.LinearFilter; t8.needsUpdate = true; U.uQ = { value:t8 };
        const bh = h * .84, bw = bh * NX / NY, fx = nar ? w * .31 : w * .36, bx = fx - bw / 2, by = h * .035; U.uBox = { value:new T.Vector4(bx * k, by * k, bw * k, bh * k) };
        const cv = document.createElement('canvas'); cv.width = w * d; cv.height = h * d; box.append(cv); const g = cv.getContext('2d'); g.scale(d, d);
        const gx = (x) => bx + (x - .5) / NX * bw, gy = (y) => h - by - (y - .5) / NY * bh, cell = bh / NY;
        // まき・石・森は、最初に1回だけ描く
        const wood = sprite(w, h, d, (c) => { const base = gy(5.5), L = bw * .36; const log = (x0, y0, x1, y1, r, col) => { const a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0); c.save(); c.translate(x0, y0); c.rotate(a); c.fillStyle = col; c.beginPath(); c.roundRect(0, -r, l, r * 2, r * .5); c.fill(); c.strokeStyle = '#0c0f0d'; c.lineWidth = 2; c.stroke(); c.strokeStyle = 'rgba(12,15,13,.7)'; c.lineWidth = 1.2; for (let i = 0; i < 4; i++){ const y = -r + r * 2 * (i + .7) / 4.6; c.beginPath(); c.moveTo(l * .05 * (i + 1), y); c.quadraticCurveTo(l * .5, y + (i % 2 ? 2 : -2), l * (.95 - .06 * i), y); c.stroke(); } c.fillStyle = '#d99a5c'; c.beginPath(); c.ellipse(l - 1, 0, r * .42, r, 0, 0, TAU); c.fill(); c.strokeStyle = '#0c0f0d'; c.lineWidth = 2; c.stroke(); c.lineWidth = 1; c.beginPath(); c.ellipse(l - 1, 0, r * .2, r * .5, 0, 0, TAU); c.stroke(); c.restore(); };
          c.fillStyle = '#0f1a17'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, base + 9); c.bezierCurveTo(w * .2, base - 3, w * .5, base + 9, w, base + 2); c.lineTo(w, h); c.fill(); const r = bh * .021; log(fx + L * .95, base + r * .4, fx - L * .5, base - r * 2.6, r, '#6d4128'); log(fx - L * .95, base + r * .6, fx + L * .52, base - r * 2.4, r, '#7d4b2c'); log(fx - L * .42, base + r * 1.5, fx + L * .5, base + r * 1.1, r * 1.15, '#8a5532');
          const Q = rng(8); for (let i = 0; i < 9; i++){ const x = fx + (i / 8 - .5) * L * 3, R0 = bh * (.022 + Q() * .014), y = base + r * 2.2 + Math.abs(i - 4) * -1.2 + R0 * .5; c.fillStyle = ['#4d5a55', '#5e6b64', '#3e4a46'][i % 3]; c.beginPath(); c.moveTo(x - R0 * 1.3, y + R0 * .7); c.quadraticCurveTo(x - R0 * 1.2, y - R0, x - R0 * .1, y - R0); c.quadraticCurveTo(x + R0 * 1.2, y - R0 * .9, x + R0 * 1.3, y + R0 * .7); c.closePath(); c.fill(); c.strokeStyle = '#0c0f0d'; c.lineWidth = 2; c.stroke(); } });
        const forest = sprite(w, h, d, (c) => { const Q = rng(3), base = gy(5); for (const [x, ww] of nar ? [[.02, .05], [.62, .035], [.95, .06]] : [[.02, .03], [.1, .018], [.155, .036], [.58, .02], [.66, .034], [.8, .022], [.9, .04], [.985, .024]]){ const X = x * w, W2 = ww * w; c.fillStyle = 'rgba(9,18,16,.62)'; c.beginPath(); c.moveTo(X - W2 * .8, base + 8); c.quadraticCurveTo(X - W2 * .4, base - 20, X - W2 * .42, 0); c.lineTo(X + W2 * .42, 0); c.quadraticCurveTo(X + W2 * .4, base - 20, X + W2 * .8, base + 8); c.fill(); } });
        cv.before(forest); cv.after(wood);
        const air = [...Array(nar ? 90 : 170)].map(() => ({ l:0 })), emb = [], hist = [], cuts = []; let tip = 0, acc = 0, ea = 0, puffs = 0, hi = false, last = 0; cap = null;
        S.sim = (dt, t) => { const f = 1.5 / Math.sqrt(sizes[sel][1]); acc += dt * f / F0; let c = 0; while (acc > DT && c++ < 4){ acc -= DT; step(); }
          for (let i = 0; i < n; i++) half[i * 4] = q[i] >= 1 ? 255 : q[i] * 255; t8.needsUpdate = true;
          let y = 8, gap = 0, top = 8; for (; y <= NY; y++){ let m = 0; for (let x = 1; x <= NX; x++) if (q[y * W + x] > m) m = q[y * W + x]; if (m > .2) { top = y; gap = 0; } else if (++gap > 1) break; }
          if (tip - top > 11){ if (!cuts.length || t - cuts[cuts.length - 1][0] > .22) cuts.push([t, tip]); if (cuts.length > 12) cuts.shift(); tip = top; } else tip = damp(tip, top, 14, dt); hist.push([t, tip]); while (hist.length && hist[0][0] < t - 3.4) hist.shift();
          const r = f / F0; for (const a of air){ if (a.l <= 0){ const s = R() < .5 ? -1 : 1; a.x = CX0 + s * (13 + R() * 24); a.y = 5 + Math.pow(R(), 1.4) * 88; a.l = 1 + R() * 1.6; a.t = []; } a.l -= dt * r; const U1 = sam(u, a.x, a.y), V1 = sam(v, a.x, a.y); a.x += U1 * dt * r; a.y += V1 * dt * r; a.t.push(a.x, a.y); if (a.t.length > 26) a.t.splice(0, 2); if (a.x < 2 || a.x > NX - 1 || a.y > NY - 4 || a.y < 4 || sam(q, a.x, a.y) > .12) a.l = 0; }
          ea += dt * 7; if (ea > 1){ ea--; emb.push({ x:CX0 + (R() - .5) * 14, y:14 + R() * 8, l:1.4 + R() * 1.6, s:.8 + R() * 1.5 }); } for (let i = emb.length; i--;){ const e = emb[i]; e.l -= dt; e.x += (sam(u, e.x, e.y) * r + noise(t * 2, i) * 5) * dt; e.y += (sam(v, e.x, e.y) * r * .9 + 8) * dt; if (e.l < 0 || e.y > NY) emb.splice(i, 1); }
          if (!S.paint) S.paint = paint; paint(t); };
        const paint = (t) => { g.clearRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#d8e4d2'; g.lineWidth = nar ? 1 : 1.3;
          for (const b of [0, 1, 2]){ g.globalAlpha = [.16, .34, .6][b]; g.beginPath(); for (const a of air){ const e = Math.min(1, a.l * 2) * Math.min(1, a.t ? a.t.length / 26 : 0); if (e <= 0 || Math.min(2, Math.floor(e * 3)) !== b || a.t.length < 6) continue; g.moveTo(gx(a.t[0]), gy(a.t[1])); for (let i = 2; i < a.t.length; i += 2) g.lineTo(gx(a.t[i]), gy(a.t[i + 1])); } g.stroke(); } g.globalAlpha = 1;
          g.fillStyle = '#ffb347'; for (const e of emb){ g.globalAlpha = clamp(e.l); g.beginPath(); g.arc(gx(e.x), gy(e.y), e.s, 0, TAU); g.fill(); } g.globalAlpha = 1;
          // 右の帯：炎の高さを、同じ高さのまま横へ流す
          const x0 = nar ? w * .6 : w * .565, x1 = w - (nar ? 10 : 34), Y = gy(tip), pps = (x1 - x0) / 3; g.strokeStyle = 'rgba(255,236,200,.75)'; g.lineWidth = 1.2; g.setLineDash([4, 5]); g.beginPath(); g.moveTo(fx + 6, Y); g.lineTo(x0, Y); g.stroke(); g.setLineDash([]);
          g.beginPath(); let on = false; const lx = x0; for (let i = hist.length - 1; i >= 0; i--){ const X = x0 + (t - hist[i][0]) * pps; if (X > x1) break; on ? g.lineTo(X, gy(hist[i][1])) : g.moveTo(X, gy(hist[i][1])); on = true; } g.strokeStyle = '#f08a3c'; g.lineWidth = nar ? 2 : 3; g.stroke(); g.strokeStyle = 'rgba(255,236,200,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, gy(6)); g.lineTo(x1, gy(6)); g.stroke(); g.font = `700 12px ${FONT}`; g.textAlign = 'center'; let lx0 = -99; for (let i = cuts.length; i--;){ const X = x0 + (t - cuts[i][0]) * pps, y = gy(cuts[i][1]); if (X > x1 - 4) continue; g.strokeStyle = '#ffeccb'; g.lineWidth = 2; g.beginPath(); g.arc(X, y, nar ? 4 : 5.5, 0, TAU); g.stroke(); if (!nar && X - lx0 > 62 && X < x1 - 24 && y > 74){ g.fillStyle = '#ffeccb'; g.fillText('ちぎれた', X, y - 12); lx0 = X; } } g.textAlign = 'left'; g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(x0, Y, nar ? 4 : 5.5, 0, TAU); g.fill();
          g.fillStyle = '#ffeccb'; g.font = `700 ${nar ? 12 : 14}px ${FONT}`; g.textBaseline = 'alphabetic'; const f = 1.5 / Math.sqrt(sizes[sel][1]); g.fillText(nar ? '炎の高さ' : '炎の高さ（○は、先がちぎれた瞬間）', x0, gy(6) - 8); g.font = `900 ${nar ? 15 : 20}px ${FONT}`; g.fillText(`くびれるのは、1秒に約${f.toFixed(1)}回`, nar ? 14 : x0, nar ? 28 : 38); };
        for (let i = 0; i < 420; i++) step(); } });
    const wrap = MX.panel(el, [['size', '火の大きさ', sizes.map(s => s[0]), 1]], (s) => { sel = s.size; }); return stop; },
  recipe:[['拍', '1秒に 1.5÷√直径(m) 回。10cmで約4.7回、30cmで約2.7回、1mで約1.5回'], ['流れの計算', 'よこ76×たて124のマス。熱い所ほど上へ押す（強さ260）、根元は熱で空気がふくらむ（3）、上へ行くほど早く冷める'], ['くびれ', '拍ごとに、左右から軽く押す場所が根元から上へ動く（強さ450から0へ。あとは流れにまかせる）'], ['色の段', '熱さ 0.1／0.2／0.36／0.55／0.76 で5色に切り分ける'], ['色', '赤茶 #541a12・朱 #c7331a・橙 #ed6e21・黄 #faba45・白 #fff0bd。背景は深緑 #2b4038〜#131f1d']],
  reduce:'先がちぎれる直前の1枚で止めます。',
  prompt:`夜の森のたき火を、版画のような色の段で作ってください。炎は絵のくり返しではなく、小さな流れの計算で動かし、WebGL のシェーダーで色を付けます。
・計算：よこ76×たて124マスの格子に、速さ（よこ・たて）と熱さを持つ。1回の計算は「①流れに乗せて運ぶ ②熱い所を上へ押す（強さ260） ③冷ます（熱いほど、上ほど早く） ④まきの上の列に熱を足す ⑤熱い所は少しふくらむようにして、流れのつじつまを合わせる」の順。
・いちばん大事なこと：炎は「根元がふくらむ → 両側から空気が吸い込まれて首が細くなる → 首が切れて、先だけが昇って消える」をくり返す。拍は 1秒に 1.5÷√(火の直径m) 回。30cmなら約2.7回。
・拍ごとに1回、左右から内向きに軽く押して、くびれのきっかけを作る。押す場所は根元から炎の中ほどまで上へ動かし、だんだん弱める。左右を毎回2%だけそろえると、渦が輪のまま昇る。
・色：熱さを5段に切り分ける。外から 赤茶 #541a12、朱 #c7331a、橙 #ed6e21、黄 #faba45、白 #fff0bd。境目はぼかさず、はっきり切る。
・背景は深い緑のぼかし（下が明るい #2b4038、上が暗い #131f1d）に木の幹の影。横の細い木目を薄く重ねる。手前に、黒い輪郭線の付いたまき4本くらいと、灰緑の丸い石。
・空気の流れに乗せた白い細い線をたくさん置き、根元へ吸い込まれて上へ抜ける様子を見せる。橙の火の粉も少し。
・右側に、炎の高さを同じ高さのまま横へ流す折れ線を描く。ちぎれた瞬間にストンと落ち、そこに丸印を付ける。横はばは3秒ぶん。
・「ろうそくの束ほど・たき火・大きなかがり火」の3つのボタンで、計算の進む速さを変えて拍を変える。`,
  code:`const beatsPerSec = 1.5 / Math.sqrt(diameterInMeters);   // 30cm → 約2.7回
function step(dt){
  moveWithFlow(u, v, heat);                               // 流れに乗せて運ぶ
  each(cell => { heat[cell] -= dt * (.3 + .7 * heat[cell] ** 2 + .5 * height(cell));
                 v[cell] += dt * 260 * heat[cell]; });    // 熱いほど上へ
  addHeatAtWood();
  const k = (time * beat) % 1;
  pushFromBothSides(lerp(18, 68, k), 450 * (1 - k) * dt); // くびれのきっかけが上へ動く
  makeFlowConsistent(3 * heat);                           // 熱い所は少しふくらむ
}
// シェーダー：熱さを段に切って色にする
color = mix(color, orange, step(.36, heat));` });

/* ---------- 入道雲（水彩ふうの絵） ---------- 1粒ずつの雲のかたまりに、寿命と道を持たせて重ねる */
items.push({ name:'入道雲：天井に当たって、横へ広がる', en:'Cumulonimbus', h:430, wide:true, tags:['Canvas 2D', '空', '積み重なる', '広がる'],
  desc:'入道雲は、1つの大きな雲がふくらむのではありません。<b>あたたかい空気のかたまりが次々に昇って、前のかたまりの上へ出ていきます</b>。底は、水のつぶができはじめる高さでそろうので平らです。高さ約12kmの所には「見えない天井」があり、そこから上へは昇りにくいので、当たった雲は、上の面が平らな1枚の板になって横へ広がります（かなとこ雲）。板の端は氷の粒のすじになって、風下（右）へ長くのびます。最後は、下から先に消えて、上の平らな雲だけが残ります。「小さな物を積み重ねて大きく見せる」「限界に当たって向きが変わる」動きは、数が増える様子や、容量がいっぱいになった知らせの絵に合います。',
  init:(el) => MX.view2(el, (S) => { const { g, w, h, dpr } = S, nar = w < 600, LOOP = 24, R = rng(21);
    const gy = h * .9, top = h * (nar ? .27 : .2), H = gy - top, cx = w * (nar ? .44 : .46), base = gy - H * .1, U = nar ? w * .0021 : 1, Y = (k) => gy - H * k;   // k：0 が地面、1 が天井（約12km）
    // 空・山・田んぼは最初に1回だけ
    const sky = sprite(w, h, dpr, (c) => { const a = c.createLinearGradient(0, 0, 0, gy); a.addColorStop(0, '#2f6fa8'); a.addColorStop(.55, '#7fb2d1'); a.addColorStop(1, '#f1dfc0'); c.fillStyle = a; c.fillRect(0, 0, w, h); const Q = rng(2); for (let i = 0; i < 900; i++){ c.fillStyle = `rgba(${Q() < .5 ? '255,255,255' : '30,70,110'},${.02 * Q()})`; c.beginPath(); c.ellipse(Q() * w, Q() * h, 10 + Q() * 40, 3 + Q() * 9, 0, 0, TAU); c.fill(); } });
    const land = sprite(w, h, dpr, (c) => { for (const [k, col, y, a, f] of [[1, '#7d9db0', -.03, .024, 2.2], [2, '#567c86', -.008, .02, 3.4], [3, '#3c6a52', .012, .014, 6]]){ c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 4; x += 4) c.lineTo(x, gy + h * y - h * a * (1 + noise(x / h * f, k * 7)) ); c.lineTo(w, h); c.fill(); }
      c.fillStyle = '#5d9a4c'; c.fillRect(0, gy + h * .022, w, h); c.strokeStyle = '#8fc065'; c.lineWidth = 2; for (let i = -14; i < 15; i++){ c.beginPath(); c.moveTo(cx + i * w * .025, gy + h * .022); c.lineTo(cx + i * w * .13, h); c.stroke(); } c.strokeStyle = '#3f7a40'; c.lineWidth = 1.5; for (const q of [.034, .055]){ c.beginPath(); c.moveTo(0, gy + h * q); c.lineTo(w, gy + h * q); c.stroke(); }
      c.fillStyle = '#7b4a35'; const hx = w * (nar ? .12 : .16), hy = gy + h * .026; c.fillStyle = '#f3e9d6'; c.fillRect(hx, hy - 9, 22, 9); c.fillStyle = '#8c4a38'; c.beginPath(); c.moveTo(hx - 4, hy - 8); c.lineTo(hx + 11, hy - 18); c.lineTo(hx + 26, hy - 8); c.fill(); });
    // かたまりの絵は2枚組：①かげの色の、やわらかい体 ②左上の日が当たる面だけ。右下へ向かって消えるので、重ねると1つの山に見える
    const tint = (c, a) => `rgba(${hex(c).join()},${a})`, lobes = (seed) => { const Q = rng(seed), a = [[64, 66, 38]], n = 9; for (let i = 0; i < n; i++){ const t = i / n * TAU + Q() * .5, r = 12 + Q() * 11; a.push([64 + Math.cos(t) * (31 + Q() * 7), 66 + Math.sin(t) * (29 + Q() * 7), r]); } return a; };
    const body = ['#7089ab', '#86a0be', '#a9c0d6'].map((col, i) => [0, 1, 2, 3].map((q) => sprite(128, 128, 1, (c) => { for (const [x, y, r] of lobes(i * 9 + q + 1)){ const b = c.createRadialGradient(x, y, r * .55, x, y, r * 1.12); b.addColorStop(0, col); b.addColorStop(1, tint(col, 0)); c.fillStyle = b; c.fillRect(0, 0, 128, 128); } })));
    const light = ['#f7dfbd', '#fff3df', '#ffffff'].map((col, i) => [0, 1, 2, 3].map((q) => sprite(128, 128, 1, (c) => { for (const [x, y, r] of lobes(i * 9 + q + 1).sort((m, n) => (n[0] + n[1]) - (m[0] + m[1]))){ const b = c.createRadialGradient(x - r * .3, y - r * .38, 0, x - r * .12, y - r * .16, r * 1.05); b.addColorStop(0, tint(col, .95)); b.addColorStop(.55, tint(col, .9)); b.addColorStop(.86, tint(col, .3)); b.addColorStop(1, tint(col, 0)); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.fillStyle = b; c.fillRect(0, 0, 128, 128); c.restore(); } })));
    // かげと日なたを、日の当たり方9段階ぶん先に重ねておく（毎コマ重ねる枚数が半分になる）
    const LV = 8, both = body.map((B, i) => B.map((im, q) => [...Array(LV + 1)].map((_, v) => sprite(128, 128, 1, (c) => { c.drawImage(im, 0, 0, 128, 128); c.globalAlpha = v / LV; c.drawImage(light[i][q], 0, 0, 128, 128); }))));
    const shaft = sprite(200, 80, 1, (c) => { const Q = rng(12), m = c.createLinearGradient(0, 0, 0, 80); m.addColorStop(0, 'rgba(66,90,122,.5)'); m.addColorStop(1, 'rgba(96,126,150,.16)'); c.strokeStyle = m; for (let i = 0; i < 170; i++){ const e = (Q() + Q() + Q()) / 1.5 - 1, x = 112 + e * 78; c.lineWidth = 1 + Q() * 3; c.globalAlpha = .75 * (1 - Math.abs(e)); c.beginPath(); c.moveTo(x, 0); c.lineTo(x - 20, 80); c.stroke(); } });
    // かなとこ：上の面がまっすぐな、1枚のうすい板。端は横すじ（氷の粒）になって、ほつれる。1回だけ作り、あとは横へ引きのばす
    const HW = nar ? Math.min(H, w * .8) : H * 1.22, AL = HW * (nar ? .52 : .72), AR = HW * (nar ? .69 : 1.34), PH = H * .4, q1 = Math.min(1.5, dpr);
    const plate = (seed, wisp) => { const W = Math.round((AL + AR) * q1), Q = Math.round(PH * q1), c = document.createElement('canvas'); c.width = W; c.height = Q; const x = c.getContext('2d'), im = x.createImageData(W, Q), d = im.data;
      for (let i = 0; i < W; i++){ const X = i / q1 - AL, u = X < 0 ? -X / AL : X / AR, xs = X / H, T = .19 + .33 * Math.pow(Math.max(0, 1 - u), .85) + .4 * Math.exp(-Math.pow(Math.abs(X) / (HW * .27), 2)), cc = Math.exp(-Math.pow(X / (HW * .19), 4)), tip = noise(xs * 3 + seed, 1);
        for (let k = 0; k < Q; k++){ const v = k / Q - .05 * u * u, a = noise(xs * 2.2 + seed, v * 34 + xs * .8), b = noise(xs * 6 + seed, v * 90 + xs * 2), st = a * .65 + b * .35; let A = 1 - sm(.5, .99, u + .36 * st + .06 * tip);
          if (wisp) A = sm(.12, .6, st) * sm(.2, .55, u) * (1 - sm(.55, 1, u + .25 * a)) * .8; A *= sm(0, .022, v) * (1 - sm(T * lerp(.78, .15, cc), T * 1.05, v + .045 * st)); if (A <= .004) continue;
          const z = clamp(v / T), sh = clamp(sm(.1, .85, z) * .95 + .2 * st * (.3 + u) + .06 * Math.tanh(X / 40)), o = (k * W + i) * 4; d[o] = lerp(255, 166, sh); d[o + 1] = lerp(255, 178, sh); d[o + 2] = lerp(255, 206, sh); d[o + 3] = 255 * A; } }
      x.putImageData(im, 0, 0); return c; }, anvil = plate(3, false); { const x = anvil.getContext('2d'); x.drawImage(plate(11, true), 0, q1, anvil.width, anvil.height * .9); }
    // かたまりの一生：底で生まれ → 自分の高さまで昇ってふくらむ。天井まで来た物だけが横へ流れる。すべて時刻から直接決めるので、くり返してもずれない
    const K0 = .185, roof = (t) => track([[0, .3], [3, .52], [5, .68], [7, .86], [8.6, 1], [LOOP, 1]], t, ease.inOutSine), girth = (k) => .165 + .05 * sm(.45, .185, k) + .016 * Math.sin(k * 21);
    // まず平らな底の雲を横に広く置き、その真ん中から塔を立てる。塔の頭は、大きいこぶ→小さいこぶの順に重ねる
    const N = nar ? 440 : 540, ps = [...Array(N)].map((_, i) => { const foot = i % 9 === 0, born = foot ? -1.4 + 2.6 * (i / N) : -.8 + 13.8 * Math.pow(i / N, .95), rf = roof(born + 1.6), an = !foot && born > 6.6 && R() < .56, q = an ? 1 : 1 - Math.pow(R(), 1.5) * .8, z = R(), top1 = foot ? K0 + .015 + .05 * R() : clamp(K0 + (rf - K0) * q, K0, .92), up = clamp((top1 - K0) / (rf - K0)), dome = Math.sqrt(Math.max(0, 1 - Math.pow(up, 6))) * .8 + .2, off = (R() + R() - 1) * 1.15;
      return { born, an, foot, h1:top1, x:foot ? (R() * 2 - 1) * .34 : off * girth(top1) * (nar ? .72 : 1) * dome + (an ? 0 : .05 * Math.sin(born * 2.3) * up), out:Math.sign(off) || 1, r:foot ? .05 + .035 * z : (z < .16 ? .115 : z < .5 ? .066 : .034) * (.85 + R() * .35), k:(R() * 4) | 0, dep:R(), over:an && born < 8 && R() < .5, rise:1.9 + R() * .9 }; });
    // 1個の高さと大きさ（天井＝1）。天井より上へは行けない。勢いのある物だけ、少し突き抜けて戻る
    const rise = (p, a) => { const u = a / p.rise, r = p.r * (.55 + .45 * Math.min(1, u) + .16 * Math.min(1, a / 9)), y = lerp(K0 + .02, p.h1, 1 - Math.exp(-u * 2.1)); return p.foot ? [y, r] : [Math.min(y, .985 - r * 1.25) + (p.over ? .075 * Math.sin(Math.PI * clamp((a - p.rise * .75) / 2.8)) : 0), r]; };
    // 天井に届いた物と、届いた時刻。かなとこの広さは、時計ではなく「届いた分」の足し算で決める
    const hits = []; for (const p of ps) if (!p.foot) for (let a = .3; a < 5; a += .04){ const [y, r] = rise(p, a); if (y + r * 1.25 >= .98){ hits.push([p.born + a, r * r, p.x]); break; } } hits.sort((a, b) => a[0] - b[0]); const T0 = hits[0][0], X0 = hits[0][2], HT = hits.reduce((a, q) => a + q[1], 0), spread = (t) => 1 - Math.exp(-4.5 / HT * hits.reduce((a, q) => a + (t > q[0] ? q[1] * (1 - Math.exp((q[0] - t) * 1.2)) : 0), 0));
    const lay = document.createElement('canvas'); lay.width = w * dpr; lay.height = h * dpr; const L = lay.getContext('2d'); L.scale(dpr, dpr); const baseShade = L.createLinearGradient(0, Y(K0 + .15), 0, Y(K0)); baseShade.addColorStop(0, 'rgba(72,92,122,0)'); baseShade.addColorStop(.6, 'rgba(72,92,122,.4)'); baseShade.addColorStop(1, 'rgba(62,80,110,.92)');
    const castShade = L.createLinearGradient(0, Y(.92), 0, Y(.6)); castShade.addColorStop(0, 'rgba(120,145,182,.6)'); castShade.addColorStop(.35, 'rgba(120,145,182,.5)'); castShade.addColorStop(1, 'rgba(120,145,182,0)');
    const st = { t:0, k:-1 }; S.sim = (dt, t) => { st.t = mod(t, LOOP); }; const list = [];
    S.frame = () => { const t = st.t; g.drawImage(sky, 0, 0, w, h);
      const lim = sm(5.5, 8, t) * sm(20.5, 17, t); g.strokeStyle = `rgba(255,255,255,${.75 * lim})`; g.lineWidth = 1.5; g.setLineDash([7, 7]); g.beginPath(); g.moveTo(nar ? 12 : 24, top - 2); g.lineTo(w - 12, top - 2); g.stroke(); g.setLineDash([]);
      const low = K0 - .25 + 1.45 * sm(14.6, 20.4, t) , sun = 1 - .25 * sm(10, 14, t); list.length = 0;
      for (const p of ps){ const a = t - p.born; if (a < 0) continue; const u = a / p.rise, e = 1 - Math.exp(-u * 2.1), [y, r] = rise(p, a); let x = p.x * lerp(.75, 1, e) + p.out * .022 * Math.sin(Math.min(1.6, u) * 1.9), al = Math.min(1, a * 2.2), fl = .95, f = 0;
        if (p.foot) x *= lerp(.55, 1, sm(0, 3, t)); al *= sm(low - .16, low + .1, y); if (al <= .01) continue; list.push([p.an ? 1 + p.dep * .3 : p.foot ? .75 + p.dep * .2 : p.dep * .7 + .3 * sm(.08, .04, p.r), x, y, r, al, fl, f, p.k]); }
      list.sort((m, n) => m[0] - n[0]);
      const band = (y) => y < .45 ? 0 : y < .74 ? 1 : 2, put = (im, x, y, r, fl, a) => { const D = r * H * 2.7; L.globalAlpha = a; L.drawImage(im, cx + x * HW - D / 2, Y(y) - D * fl / 2, D, D * fl); };
      // 雨の柱（底から地面まで）
      const rain = sm(10.5, 13.5, t) * sm(17.6, 15.2, t); if (rain > 0){ g.globalAlpha = rain; const y0 = Y(K0 + .05), hh = gy - y0; g.drawImage(shaft, cx - HW * .3, y0, HW * .56, hh); }
      // 底より下は描かない。ふちは、ごくゆるい波の1本の線
      const key = Math.floor(t * 30); if (key !== st.k){ st.k = key;      // 雲はゆっくりなので、描き直しは1秒30回で足りる
      L.globalCompositeOperation = 'source-over'; L.clearRect(0, 0, w, h); L.save(); L.beginPath(); L.moveTo(0, 0); L.lineTo(w, 0); for (let x = w; x >= -12; x -= 12) L.lineTo(x, Y(K0) + 1.6 * Math.sin(x * .05 + 1) + 1.2 * Math.sin(x * .13)); L.clip();
      for (const [, x, y, r, al, fl, f, k] of list){ const b = band(y), side = clamp((x + .2) / .42), up = clamp((y - K0) / .16); put(both[b][k][Math.round(LV * sun * lerp(.35, 1, up) * lerp(1, lerp(.3, .85, Math.min(1, f * 4)), side))], x, y, r, fl, al * (1 - .1 * f)); }
      L.restore(); L.globalAlpha = 1; L.globalCompositeOperation = 'source-atop'; L.fillStyle = baseShade; L.fillRect(0, Y(K0 + .15), w, H * .16);
        // 板のかげが、柱の頭に落ちる
        const cast = sm(.1, .7, spread(t)); if (cast > 0){ L.globalAlpha = cast; L.fillStyle = castShade; L.fillRect(0, Y(.92), w, H * .32); L.globalAlpha = 1; } } g.globalAlpha = 1; g.drawImage(lay, 0, 0, w, h);
      // かなとこを、当たった所から左右へ引きのばす。風下（右）へ長く
      const got = spread(t), wd = lerp(.1, .94, got), pa = sm(0, .16, got) * (1 - sm(20, 23.7, t)); if (pa > 0){ const hs = PH * lerp(.3, 1, sm(0, .6, got)) * lerp(1, .72, sm(15.5, 20.5, t)); g.globalAlpha = pa; g.drawImage(anvil, cx + X0 * HW * (1 - sm(0, .3, got)) - AL * wd, top, (AL + AR) * wd, hs); g.globalAlpha = 1; }
      g.drawImage(land, 0, 0, w, h);
      // 高さのめもり
      g.fillStyle = '#fff'; g.font = `700 ${nar ? 12 : 13}px ${FONT}`; g.textBaseline = 'alphabetic'; g.globalAlpha = lim; g.fillText(nar ? '見えない天井（約12km）' : '見えない天井（高さ 約12km）', nar ? 12 : 24, top - 10); g.globalAlpha = 1;
      const s = t < T0 ? 'かたまりが、次々に昇る' : t < 10.6 ? '天井に当たる' : t < 15.5 ? '横へ広がる' : '下から消えていく'; g.font = `900 ${nar ? 16 : 20}px ${FONT}`; g.fillStyle = '#fff'; g.fillText(s, nar ? 14 : 24, nar ? 30 : 40); }; },
    { still:13.2, cls:'mx-c-weather-cb', label:'夏の空で雲のかたまりが次々に昇り、見えない天井に当たって横へ広がり、やがて下から消えていく入道雲' }),
  recipe:[['時間', '1周24秒。昇る 0〜約9秒、天井に当たる 約9〜10.6秒、横へ 10.6〜15.5秒、下から消える 15.5秒〜。本物は約30分〜1時間'], ['かたまり', '540個（スマホの幅では440個）。大・中・小の3つの大きさを混ぜる。1個ずつ、生まれる時刻と止まる高さが決まっている'], ['1個の動き', '約2〜3秒で自分の高さまで昇る。最初速く、だんだんゆっくり。着くまでに大きさが0.55→1倍'], ['形', '平らで横に広い底 → もこもこした柱 → 上が平らでなめらかな板（かなとこ雲）。丸いかたまりは底と柱だけ'], ['かなとこ', '1枚の板の絵を、柱の頭が天井に届いた所から、届いた分だけ左右へ引きのばす。右は左の約1.9倍（スマホの幅では約1.3倍）。上の面は一直線、端は横すじにほつれ、下の面はうすい灰紫 #a6b2ce'], ['絵', '①かげ色のぼけた体 ②左上の日なただけの絵、を重ねておき、日の当たり方で9段階に分けて使う'], ['色', '空 #2f6fa8〜#f1dfc0、日なた #f7dfbd（下）〜#ffffff（上）、かげ #7089ab（下）〜#a9c0d6（上）、底 #3e506e']],
  reduce:'横へ広がっている途中の1枚で止めます。',
  prompt:`夏の空に育つ入道雲を、Canvas 2D で水彩画のように作ってください。1周24秒。
・いちばん大事なこと：1つの絵を大きくしない。小さな雲のかたまりを約540個（スマホの幅では440個）、時刻をずらして雲の底から次々に昇らせる。あとから来た物が、前の物の上へ出て、頭がもこもこ押し上がる。
・輪郭：①底は1本の水平な線でまっすぐ切り、横に広くする。底に近いほど暗い青灰 #3e506e ②真ん中から、太さのそろった柱を立てる ③天井で左右へ広がる、上が一直線で平らな板（かなとこ雲）。丸いかたまりは底と柱だけに使う。かたまりは大・中・小をはっきり分け、大きい物の上に小さい物を重ねる。
・1個の動き：生まれてから2〜3秒で自分の高さに着く。最初は速く、だんだんゆっくり。昇りながら大きさを0.55倍から1倍にふくらませ、外側へ少しふくらんで出る。
・高さ約12kmの所に、白い点線で「見えない天井」を引く。約9秒でそこに着く。真ん中は少しだけ突き抜けて、すぐ戻る。柱のかたまりは、天井より上へ行かせない。
・かなとこ：丸いかたまりを並べない。なめらかな1枚の板の絵を最初に作り、天井に当たった所から左右へ引きのばす（右の風下へ長く、左へ短く）。広がり始める時刻は決め打ちにしない。かたまりが天井に届くたびに、その大きさのぶんだけ広げる。1つも届いていない間は、板を出さない。上の面は一直線。真ん中は厚く、端ほどうすい。端は、横に細長いむらで切って、氷の粒のすじのようにほつれさせる。上は白、下の面はうすい灰紫 #a6b2ce。板の真ん中の下側はゆっくり透明にして、柱の頭へなじませる。
・10.5秒ごろから雲の底に雨の柱を出す。15秒ごろから、下のかたまりから順に薄くして消し、上の平らな雲だけを最後まで残す。
・かたまりの絵は最初に作っておく。①かげ色で、ふちがぼけた体 ②丸を10個くらい集めた形で、左上の日が当たる面だけを塗り、右下へ向かって透明にした絵。この2枚を先に重ねておき、1個ごとに1枚だけ描く。輪郭線は描かない。
・色：下は日なた #f7dfbd とかげ #7089ab、上へ行くほど日なた #ffffff とかげ #a9c0d6。雲全体の右側は日なたの絵を薄くして、大きなかげを作る。
・空は上 #2f6fa8 から下 #f1dfc0。手前に青い山を3重、緑の田んぼ、赤い屋根の小さな家。
・左上に、いま何が起きているかを1行で出す。`,
  code:`// 1個ずつ：生まれる時刻 born と、止まる高さ goal だけを決めておく
const age = t - p.born, e = 1 - Math.exp(-age / p.rise * 2.1);
let y = lerp(base, p.goal, e), size = p.size * lerp(.55, 1, Math.min(1, age / p.rise));
y = Math.min(y, ceiling - size);             // 天井より上へは行けない
draw(puff[light], x, y, size);               // 丸いかたまりは、底と柱だけ
// かなとこ：天井に届いたかたまりの「量」だけ、1枚の板を左右へ引きのばす（0個なら出さない）
let sum = 0;
for (const q of arrived) if (t > q.time) sum += q.share * (1 - Math.exp(-(t - q.time) * 1.2));  // share：全体を1とした大きさ
const s = 1 - Math.exp(-4.5 * sum);
g.drawImage(anvil, cx - left * s, top, (left + right) * s, thick);  // right は left の約1.9倍
// 板の絵を作る時：端は、横に細長いむら streak で切る
alpha = 1 - smoothstep(.5, .99, distance + .36 * streak(x * 2, y * 34));` });

/* ---------- オーロラ（シェーダー・夜の湖） ---------- 高さごとに輪切りにした光を、下から上へ足していく。長さの1は約100km */
items.push({ name:'オーロラ：静かな弧が巻きこんで、ほどける', en:'Auroral Breakup', h:430, wide:true, tags:['シェーダー', '夜空', 'ゆらぎ', '巻きこむ'],
  desc:'オーロラは、ふわふわ漂うだけの光ではありません。<b>静かな1本の弧が明るくなり、たてのすじが走り、ひだが巻きこんで、ちぎれてほどける</b>、という順番があります。巻きこむと、光のカーテンがS字に折り返して重なります。ほどける時は切れ目が入り、切れはしが前後へ離れていきます。下のふちは鋭く、上はぼけます。高い所の赤い光は、光るまでに時間がかかるので、緑の形にあとからぼんやり付いてきます。「静か → 急に細かくなる → ほどける」の長い波は、ページの一番上の背景や、音楽の場面に合います。',
  init:(el) => { const LOOP = 27; let cap = null, txt = ''; const word = [[0, '静かな1本の弧'], [5.5, 'たてのすじが走る'], [9.5, 'ひだが巻きこむ'], [16, 'ちぎれて、ほどける'], [23, '静かな1本の弧']];
    return MX.shade(el, `
    float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }
    vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
    // 上から見た平面に、まっすぐな線を1本置き、大きな渦で巻く。wd が大きいほど、線が折り返して重なる。戻り値は（線に沿った場所, 線からの遠さ）
    const float SP = 2.5;
    float base(vec2 p, float t){ return p.y - 1.86 - .14 * sin(p.x * .5 + t * .06) - uShift; }
    vec2 field(vec2 p, float wd, float t){ p.y = base(p, t); float x = p.x + t * .05 + .55, id = floor(x / SP + .5); vec2 q = vec2(x - id * SP, p.y), sum = vec2(0.);
      for (int k = -1; k <= 1; k++){ float n = id + float(k); vec2 d = q - vec2(float(k) * SP + (h1(vec2(n, 3.)) - .5) * .3, 0.); d.y *= 1.15; float r2 = dot(d, d), a = wd * (.8 + .4 * h1(vec2(n, 9.))) * exp(-r2 * 1.9); sum += rot(d, a) - d; }
      q += sum; return vec2(q.x + id * SP, q.y); }
    void mainImage(out vec4 o, in vec2 px){
      vec2 uv = (px - .5 * uRes) / uRes.y; float hz = -.29, t = uT; float lake = step(uv.y, hz); vec2 v = uv; if (lake > .5){ v.y = hz + (hz - uv.y) * 2.7; float k = (hz - uv.y); v.x += (ns(vec2(uv.x * 9., k * 90. / (k + .1) + t * .5)) - .5) * .035 * (.2 + k * 3.); v.y += (ns(vec2(uv.x * 14. + 7., k * 160. / (k + .08) - t * .4)) - .5) * .03; }
      vec3 d = normalize(vec3(v.x * uX, (v.y - hz) * 1.62 + .02, 1.)); d.y = max(d.y, .012);
      vec3 sky = mix(vec3(.045, .085, .13), vec3(.012, .024, .055), smoothstep(0., .5, d.y)) + vec3(.09, .06, .03) * exp(-d.y * 16.);
      vec3 sum = vec3(0.); float j = h1(px + fract(t) * 17.); vec2 pf = vec2(0.);
      const int N = 52; for (int i = 0; i < N; i++){ float u = (float(i) + .35 + j * .3) / float(N), h = .98 + 2.5 * u * u + u * .25, w = (5. * u + .25) / float(N) * 2.2; vec2 p = d.xz / d.y * h; if (p.y > 9.) continue;
        // 緑：いまの形。下のふちは鋭く、上へ行くほど淡い
        vec2 f = field(p, uWind, t); float wid = .06 + .05 * u;
        // 1段で線を飛びこえる所は、そのぶん線を太く・淡くする（点々にならない）
        vec2 df = i == 0 ? vec2(0.) : abs(f - pf); pf = f; df.y += .35 * uPatch * df.x; df = min(df, vec2(.7)); float we = sqrt(wid * wid + 2.2 * df.y * df.y), soft = 1. / (1. + 160. * df.x * df.x);
        // ほどける：線を切れ目で分け、切れはしごとに前後へ離しながら縮める
        float cl = floor(f.x * 1.35), cu = abs(fract(f.x * 1.35) - .5) * 2., cut = mix(1., smoothstep(1. - uPatch * .7, 1. - uPatch * .7 - .42, cu), step(.001, uPatch)); f.y += (h1(vec2(cl, 4.)) - .5) * uPatch * uPatch * 1.9 + (fract(f.x * 1.35) - .5) * uPatch * .5 * (h1(vec2(cl, 8.)) - .5);
        float line = exp(-f.y * f.y / (we * we)) * wid / we, sheet = exp(-sqrt(f.y * f.y + df.y * df.y) * 5.) * .16;
        float ray = mix(.5, ns(vec2(f.x * 13. + t * uRun, 2. + t * .35)), 1. / (1. + 40. * df.x * df.x)) * .6 + mix(.5, ns(vec2(f.x * 34. - t * uRun * 1.6, 9.)), soft) * .4; ray = mix(.6, pow(ray, 2.6) * 3.6, uRay);
        float along = .6 + .4 * smoothstep(-1.2, .6, sin(f.x * .7 - t * .16)); 
        float g = (line * ray + sheet) * along * cut * uBright, top = mix(2.3, 1.7, clamp(uRay * 1.2, 0., 1.)) - .5 * (1. - uRay * ray) * uRay;
        float lift = .55 * (1. - cut), prof = smoothstep(.98, 1.05 + lift, h - lift * .5) * exp(-(h - 1.) * top * 1.55); sum += vec3(.26, .98, .43) * g * prof * w * 6.; sum += vec3(.62, .2, .85) * g * smoothstep(1.12, 1., h) * uEdge * w * 3.;
        // 次の弧：ほどけるあいだに、もとの場所へうすく戻ってくる
        float b0 = base(p, t); sum += vec3(.26, .98, .43) * (exp(-b0 * b0 / (wid * wid)) * .6 + exp(-abs(b0) * 5.) * .16) * uNew * smoothstep(.98, 1.05, h) * exp(-(h - 1.) * 3.4) * w * 6.;
        // 赤：高い所だけ。遅れて光るので、広くぼけて、形の変化にゆっくり付いてくる
        vec2 r = field(p, uLag, t - 1.5); float rw = .36 + .3 * u; sum += vec3(.78, .1, .19) * exp(-r.y * r.y / (rw * rw)) * smoothstep(1.5, 2.5, h) * smoothstep(3.75, 2.7, h) * w * uRed * .34 * (.4 + .6 * along); }
      sum = 1. - exp(-sum * 1.25); vec3 c = sky + sum * smoothstep(.0, .1, d.y); if (lake > .5) c = c * mix(.72, .4, clamp((hz - uv.y) * 4., 0., 1.)) + vec3(.004, .012, .016);
      o = vec4(c + (h1(px + 5.) - .5) / 200., 1.); }`,
    { dpr:.7, uniforms:{ uX:1.7, uWind:.0, uLag:0, uBright:.6, uRay:0, uPatch:0, uEdge:0, uRed:.4, uRun:.5, uShift:0, uNew:0 }, still:14.6, cls:'mx-c-weather-aurora', label:'夜の湖の上で、静かな緑の弧が明るくなり、カーテンのように巻きこんで、ちぎれて消えるオーロラ',
      setup:(S) => { const { U, box } = S, w = box.clientWidth, h = box.clientHeight, d = Math.min(2, devicePixelRatio || 1), nar = w < 600; if (nar) U.uX.value = 2.5;
        // 手前の森と星は、はっきりした別の絵を重ねる
        const fg = sprite(w, h, d, (c) => { const R = rng(9), hz = h * .79; for (let i = 0; i < (nar ? 90 : 240); i++){ const y = Math.pow(R(), .8) * hz * .92, r = .4 + Math.pow(R(), 6) * 1.1; c.fillStyle = `rgba(235,242,255,${.25 + R() * .55})`; c.beginPath(); c.arc(R() * w, y, r, 0, TAU); c.fill(); }
          c.fillStyle = '#0a151b'; c.beginPath(); c.moveTo(0, hz + 1); for (let x = 0; x <= w; x += 4) c.lineTo(x, hz - h * .035 - h * .045 * (.5 + .5 * noise(x / h * 1.6, 5)) - h * .012 * noise(x / h * 9, 2)); c.lineTo(w, hz + 1); c.fill(); c.fillStyle = 'rgba(160,215,205,.12)'; c.fillRect(0, hz, w, 1.4);
          // もみの木。1本ずつ、枝の段をずらす
          const fir = (x, y, H) => { c.fillStyle = '#04090c'; c.beginPath(); c.moveTo(x, y - H); const n = Math.round(9 + H / 14); for (const s of [1, -1]){ for (let i = 0; i < n; i++){ const a = s > 0 ? (i + 1) / n : 1 - i / n, W = H * .19 * Math.pow(a, .85) * (.75 + R() * .5); if (s > 0){ c.lineTo(x + W, y - H * (1 - a) + H * .025); c.lineTo(x + W * .45, y - H * (1 - a) - H * .004); } else { c.lineTo(x - W * .45, y - H * (1 - a) - H * .004); c.lineTo(x - W, y - H * (1 - a) + H * .025); } } } c.closePath(); c.fill(); };
          const row = nar ? [[-.02, .42], [.07, .3], [.15, .2], [.93, .36], [1.02, .5]] : [[-.005, .5], [.035, .36], [.07, .44], [.105, .27], [.135, .33], [.165, .18], [.84, .2], [.875, .33], [.91, .26], [.95, .47], [.99, .38]]; for (const [x, H] of row) fir(x * w, h * 1.03, h * H * 1.05);
          c.fillStyle = '#04090c'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * .93); c.quadraticCurveTo(w * .12, h * .945, w * .24, h); c.moveTo(w, h); c.lineTo(w, h * .93); c.quadraticCurveTo(w * .88, h * .945, w * .77, h); c.fill(); }); box.append(fg); cap = document.createElement('p'); cap.className = 'mx-c-weather-cap'; box.append(cap);
        S.sim = (dt, time) => { const t = mod(time, LOOP), Z = Math.floor(time / LOOP), on = sm(-3, 1, t) * 1, u = (n, v) => { U[n].value = v; };
          const wind = (q) => 4.6 * Math.pow(sm(7, 16, q), 1.1); u('uWind', wind(t)); u('uLag', wind(t - 2.5) * .8);
          u('uBright', track([[0, .75], [4.5, .75], [7.5, 1.15], [10, 1.3], [19.5, 1.5], [21.6, 1.25], [24, 0], [LOOP, 0]], t, ease.inOutSine)); u('uNew', track([[0, 0], [21.2, 0], [25, .75], [LOOP, .75]], t, ease.inOutSine)); u('uRay', track([[0, .22], [4.5, .34], [8, .85], [15, 1], [21, .8], [LOOP, .22]], t, ease.inOutSine)); u('uPatch', sm(15.2, 23, t)); u('uEdge', track([[0, .25], [5, .25], [10, 1], [16, 1], [19, 0], [LOOP, 0]], t, ease.inOutSine));
          u('uRed', track([[0, .28], [7, .3], [13, .9], [18, 1], [23.5, .28], [LOOP, .28]], t, ease.inOutSine)); if (t > 24) u('uLag', 0);
          let s = ''; for (const [a, b] of word) if (t >= a) s = b; if (s !== txt) cap.textContent = txt = s; }; S.sim(0, 0); } }); },
  recipe:[['時間', '1周27秒。弧 0〜5.5秒、すじ 5.5〜9.5秒、巻きこみ 9.5〜16秒、ほどける 16〜23秒、弧に戻る。本物は数分かかる'], ['形', '上から見た1本の線を、2.5おきに並べた渦で巻く。渦の強さ 0 → 約4.6（ラジアン。渦ごとに0.8〜1.2倍）'], ['ほどけ方', '15.2〜23秒に、線を約0.74おきに切り、切れはしを縮めながら前後へ離す。次の弧は21〜25秒に、もとの場所へ戻る'], ['光の足し方', '線の真上へ52段の高さで光を足す。下のふちは高さ1.0〜1.05で急に始まり、上へなだらかに消える'], ['赤の遅れ', '緑より形で2.5秒遅れ、はばは約5倍。高さ1.5〜3.7の所だけ'], ['色', '緑 #42fa6e、赤 #c71a30、下ふちの紫 #9e33d9、夜空 #03060e〜#0b1621']],
  reduce:'ひだが巻きこんでいる途中の1枚で止めます。',
  prompt:`夜の湖の上に出るオーロラを、WebGL のシェーダーで作ってください。1周27秒。
・いちばん大事なこと：順番を付ける。①静かな1本の弧（0〜5.5秒、暗め）②明るくなり、たてのすじが横へ走る（〜9.5秒）③ひだが寄って、渦のように巻きこむ（〜16秒）④切れ目が入り、切れはしが前後へ離れながら縮む（〜23秒）⑤もとの場所に、次の静かな弧が戻る。
・形の作り方：空を上から見た平面に、横へのびる細い線を1本置く。線の上に2.5おきに大きな渦を並べ、中心に近いほど大きく回して、線をS字に折り返して重ねる。回す角度を0から約4.6ラジアンまでゆっくり増やす。ほどける時は、暗くするだけにせず、線を約0.74おきに切り、切れはしごとに前後へずらしながら縮める。切り口はぼかし、下のふちも丸く持ち上げて、四角い光の柱に見せない。
・光の作り方：画面の1点から空へ向かう線を引き、高さを変えながら52回、上の平面のどこを通るかを調べて、線に近ければ光を足す。こうすると、線がそのまま上へのびたカーテンに見える。1回で線を飛びこえる所は、そのぶん線を太く・淡くして、点々のざらつきを防ぐ。
・下のふちは鋭く切り、上はなだらかに消す。明るくなった所の下ふちだけ、細く紫 #9e33d9。
・緑 #42fa6e が主役。高い所だけに赤 #c71a30 を足し、緑より2.5秒遅れた形で、5倍ぼかして付いてこさせる。
・夜空は #03060e〜#0b1621、小さな星。遠くに低い山の影、手前の左右にもみの木の黒い影。下の2割は湖で、空を上下さかさまにして、さざ波で横にゆらして映す。
・左上に、いまの段階の名前を1行で出す。急な点滅はさせず、明るさは2秒以上かけて変える。`,
  code:`// 上から見た線を、並んだ渦で巻く
vec2 curl(vec2 p, float wind){
  float id = floor(p.x / 2.5 + .5); vec2 q = vec2(p.x - id * 2.5, p.y);
  return rotate(q, wind * exp(-dot(q, q) * 1.9));       // 中心ほど大きく回る
}
// 高さを変えながら足すと、カーテンになる
for (int i = 0; i < 52; i++){
  float h = 1. + 2.75 * float(i) / 52.;
  float y = curl(ray.xz / ray.y * h, uWind).y;
  light += green * exp(-y * y / .005) * smoothstep(.98, 1.05, h) * exp(-(h - 1.) * 1.8);
}` });

/* ---------- 竜巻（SVG の図面） ---------- 高さごとの輪と、らせんの線を、毎コマ引き直す */
items.push({ name:'竜巻：地面が先に巻き、縄になって消える', en:'Tornado Life Cycle', h:430, wide:true, tags:['SVG', '図面', '回転', '細くなる'],
  desc:'竜巻は、雲から下りてきた漏斗が地面に着いてから始まる、と思われがちです。でも、目に見える漏斗は水のつぶで、風の渦はその外側にもあります。だから<b>漏斗が届く前に、地面の砂が先に巻き上がる</b>ことがよくあります。最後は細くなり、縄のように曲がって切れます。「見えている物より先に、影響が届く」という順番は、読み込みの前ぶれや、近づいてくる物の知らせ方に使えます。',
  init:(el) => MX.view2(el, (S) => { const { w, h, box } = S, nar = w < 600, LOOP = 22, NS = 'http://www.w3.org/2000/svg', INK = '#23314f', RED = '#c23b22', R = rng(5);
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('class', 'mx-c-weather-svg'); box.append(svg);
    const add = (tag, o, p = svg) => { const e = document.createElementNS(NS, tag); for (const k in o) e.setAttribute(k, o[k]); p.append(e); return e; }, F = (v) => v.toFixed(1);
    const gy = h * (nar ? .8 : .84), cy = h * (nar ? .25 : .22), H = gy - cy, cx = w * (nar ? .43 : .46);
    // 紙・方眼・地面・雲の底（動かない線）
    let grid = ''; for (let x = (cx % 24); x < w; x += 24) grid += `M${F(x)} 0V${h}`; for (let y = gy % 24; y < h; y += 24) grid += `M0 ${F(y)}H${w}`; add('path', { d:grid, stroke:'#b9c8cf', 'stroke-width':.6, opacity:.55 });
    const ell = (y, rx, ry) => `M${F(cx - rx)} ${F(y)}a${F(rx)} ${F(ry)} 0 1 0 ${F(rx * 2)} 0a${F(rx)} ${F(ry)} 0 1 0 ${F(-rx * 2)} 0`; for (const r of [.35, .7, 1.05]) add('path', { d:ell(gy, H * r, H * r * .16), fill:'none', stroke:INK, 'stroke-width':.8, opacity:.28 });
    const cloud = add('g', {}), NB = 9, bands = [...Array(NB)].map((_, i) => add('path', { fill:'none', stroke:INK, 'stroke-width':i ? 1 : 1.8, 'stroke-linecap':'round' }, cloud));
    // 奥の線・手前の線を分けて、漏斗の中を透かして見せる
    const back = add('g', { fill:'none', stroke:INK, opacity:.3 }), skin = add('path', { fill:'#dfe7e6', opacity:.72 }), front = add('g', { fill:'none', stroke:INK }), NR = 26, NSP = 5;
    const ringB = add('path', { 'stroke-width':.9 }, back), ringF = add('path', { 'stroke-width':.9, opacity:.55 }, front), spB = add('path', { 'stroke-width':1.2 }, back), spF = add('path', { 'stroke-width':1.7, 'stroke-linecap':'round' }, front), rim = add('path', { 'stroke-width':2.4, 'stroke-linejoin':'round', 'stroke-linecap':'round' }, front);
    const dustB = add('path', { fill:'none', stroke:RED, 'stroke-linecap':'round', opacity:.45 }), dustF = add('path', { fill:'none', stroke:RED, 'stroke-linecap':'round' }), swirl = add('path', { fill:'none', stroke:RED, 'stroke-width':1.4, 'stroke-linecap':'round' });
    const axis = add('path', { fill:'none', stroke:INK, 'stroke-width':1, 'stroke-dasharray':'9 4 2 4', opacity:.5 }), txt = (x, y, s, o = {}) => { const e = add('text', { x, y, fill:INK, 'font-family':FONT, 'font-weight':700, 'font-size':nar ? 12 : 13, stroke:'#f3f1e7', 'stroke-width':5, 'stroke-linejoin':'round', 'paint-order':'stroke', ...o }); e.textContent = s; return e; };
    const head = txt(nar ? 14 : 24, nar ? 30 : 40, '', { 'font-size':nar ? 16 : 20, 'font-weight':900 }), n1 = add('g', {}), n2 = add('g', {}); add('path', { fill:'none', stroke:RED, 'stroke-width':1.2, d:'' }, n1); add('path', { fill:'none', stroke:INK, 'stroke-width':1.2, d:'' }, n2); const t1 = txt(0, 0, '風の渦（砂ぼこり）', { fill:'#a83019' }), t2 = txt(0, 0, '漏斗（水のつぶ）'); n1.append(t1); n2.append(t2);
    const dust = [...Array(nar ? 90 : 150)].map(() => ({ a:R() * TAU, r:R(), z:Math.pow(R(), 1.7), v:.8 + R() * .7, s:R() })), st = { t:0, spin:0 }, word = [[0, '雲の底が回りはじめる'], [3, '地面の砂が、先に巻く'], [6.6, '漏斗が下りて、つながる'], [12.5, '細くなり、縄のように曲がる'], [18.2, '切れて、消える']];
    const reach = (t) => track([[0, 0], [2.4, .04], [4.6, .3], [6.6, .62], [8, 1], [LOOP, 1]], t, ease.inOutSine);
    // u：0 が雲の底、1 が地面。中心線と太さ
    const mid = (u, t) => { const rope = sm(11.5, 17.5, t), lean = .16 * sm(8, 17, t); return [cx + H * (lean * Math.pow(u, 1.3) * 1.6 + rope * (.13 * Math.sin(u * 5.2 + t * 1.1) + .055 * Math.sin(u * 11 - t * 1.7)) * Math.sin(Math.PI * Math.min(1, u * 1.02)) + .012 * Math.sin(t * 2 + u * 4)), cy + H * u]; };
    const rad = (u, t) => { const fat = track([[0, .5], [5, .8], [9, 1.25], [11.5, 1.2], [17.5, .27], [LOOP, .16]], t, ease.inOutSine), rope = sm(11.5, 17.5, t); return H * fat * lerp(.085 + .31 * Math.pow(1 - u, 3.1), .07 + .09 * Math.pow(1 - u, 6), rope); };
    S.sim = (dt, time) => { const t = st.t = 1.4 + mod(time, LOOP - 1.4); st.spin += dt * track([[0, 1.2], [6, 4], [9, 5.5], [13, 6], [18, 9], [LOOP, 1.2]], t, ease.linear || ((x) => x)); };
    const arc = (x, y, rx, ry, a0, a1) => { let s = ''; const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) / (rx > 90 ? .12 : .35))); for (let i = 0; i <= n; i++){ const a = lerp(a0, a1, i / n); s += (i ? 'L' : 'M') + F(x + Math.cos(a) * rx) + ' ' + F(y + Math.sin(a) * ry); } return s; };
    S.frame = () => { const t = st.t, sp = st.spin, L = reach(t), cut = sm(18, 21, t), fade = 1 - sm(18.4, 21.4, t);
      // 雲の底：回る弧
      bands.forEach((b, i) => { const rx = H * (.42 + i * .135) * (nar ? .8 : 1.12), y = cy - i * H * .026, a = -sp * .16 / (1 + i * .22) + i * 1.9; b.setAttribute('d', arc(cx, y, rx, rx * .11, a, a + 2.4) + arc(cx, y, rx, rx * .11, a + 3.3, a + 5)); b.setAttribute('opacity', (.85 - i * .075).toFixed(2)); });
      const u0 = cut * .55, u1 = L * (1 - cut * .15), RY = .2; let rb = '', rf = '', left = [], right = [];
      const gone = (u) => cut > 0 ? Math.abs(u - .55) < cut * .6 : false;
      if (L > .02){ for (let i = 0; i <= NR; i++){ const u = L * i / NR, [x, y] = mid(u, t), tip = L < 1 ? Math.sqrt(Math.max(0, 1 - Math.pow(i / NR, 4))) : 1, r = rad(u, t) * tip; left.push([x - r, y, u]); right.push([x + r, y, u]); if (i % 2 || gone(u)) continue; rb += arc(x, y, r, r * RY, Math.PI, TAU); rf += arc(x, y, r, r * RY, 0, Math.PI); }
        const line = (p) => { let s = '', on = false; for (const [x, y, u] of p){ if (gone(u)){ on = false; continue; } s += (on ? 'L' : 'M') + F(x) + ' ' + F(y); on = true; } return s; }; rim.setAttribute('d', line(left) + line(right)); skin.setAttribute('d', cut > 0 ? '' : line(left) + line(right.reverse()).replace('M', 'L') + 'Z');
        // らせん：上から見て反時計回りに、昇っていく線
        let sb = '', sf = ''; for (let q = 0; q < NSP; q++){ let was = null; for (let i = 0; i <= 64; i++){ const u = L * i / 64, a = -sp + u * 9.5 + q / NSP * TAU, tip = L < 1 ? Math.sqrt(Math.max(0, 1 - Math.pow(i / 64, 4))) : 1, [x, y] = mid(u, t), r = rad(u, t) * tip, s = Math.sin(a), P = F(x + Math.cos(a) * r) + ' ' + F(y + s * r * RY); if (gone(u)){ was = null; continue; } const f = s >= 0; if (f) sf += (was === true ? 'L' : 'M') + P; else sb += (was === false ? 'L' : 'M') + P; was = f; } } spB.setAttribute('d', sb); spF.setAttribute('d', sf); }
      else for (const e of [rim, skin, spB, spF]) e.setAttribute('d', ''); ringB.setAttribute('d', rb); ringF.setAttribute('d', rf); back.setAttribute('opacity', (.3 * fade).toFixed(2)); front.setAttribute('opacity', fade.toFixed(2));
      // 砂ぼこり：漏斗が届く前から、地面で輪になって巻き上がる
      const D = sm(2.4, 5.2, t) * (1 - sm(18, 20.8, t)), [gx] = mid(1, t), rg = H * track([[0, .3], [3, .26], [9, .24], [17.5, .1], [LOOP, .1]], t, ease.inOutSine); let db = '', df = ''; for (const p of dust){ if (p.s > D) continue; const z = mod(p.z + t * .22 * p.v, 1) * D, r = rg * (.55 + p.r * .75) * (.75 + z * .8), a = p.a - sp * p.v * .9 / (.7 + p.r * .6), y = gy - z * H * .3, len = .1 + .16 * p.s, s = arc(gx, y, r, r * RY, a, a + len); Math.sin(a) < 0 ? db += s : df += s; } dustB.setAttribute('d', db); dustF.setAttribute('d', df); dustB.setAttribute('stroke-width', nar ? 1.8 : 2.4); dustF.setAttribute('stroke-width', nar ? 2.4 : 3.2);
      let sw = ''; for (let i = 0; i < 4; i++){ const r = rg * (1.25 + i * .32), a = -sp * .55 / (1 + i * .3) + i * 1.7; sw += arc(gx, gy, r, r * RY, a, a + 1.5); } swirl.setAttribute('d', sw); swirl.setAttribute('opacity', (.7 * D).toFixed(2));
      let ax = ''; for (let i = 0; i <= 20; i++){ const [x, y] = mid(i / 20, t); ax += (i ? 'L' : 'M') + F(x) + ' ' + F(y); } axis.setAttribute('d', ax); axis.setAttribute('opacity', (.5 * sm(2.4, 4, t) * fade).toFixed(2));
      // 引き出し線
      const la = sm(3.4, 4.4, t) * (1 - sm(17.6, 18.4, t)), lb = sm(4.4, 5.4, t) * (1 - sm(17.6, 18.4, t)); n1.setAttribute('opacity', la.toFixed(2)); n2.setAttribute('opacity', lb.toFixed(2)); const ex = gx + rg * 1.1, ey = gy - H * .1, lx = nar ? w - 110 : cx + H * 1.0, ub = Math.min(.42, L * .6), [mx, my] = mid(ub, t), mr = rad(ub, t); n1.firstChild.setAttribute('d', `M${F(ex)} ${F(ey)}L${F(lx - 6)} ${F(nar ? gy + 34 : gy - H * .24)}${nar ? '' : 'h' + 116}`); t1.setAttribute('x', F(nar ? lx - 22 : lx)); t1.setAttribute('y', F(nar ? gy + 50 : gy - H * .24 - 7)); n2.firstChild.setAttribute('d', `M${F(mx + mr)} ${F(my)}L${F(lx - 6)} ${F(cy + H * (nar ? .56 : .3))}h${nar ? 104 : 116}`); t2.setAttribute('x', F(lx)); t2.setAttribute('y', F(cy + H * (nar ? .56 : .3) - 7));
      let s = ''; for (const [a, b] of word) if (t >= a) s = b; if (head.textContent !== s) head.textContent = s; }; },
    { still:4.6, cls:'mx-c-weather-tw', label:'方眼紙の図面の上で、地面の砂が先に巻き、雲から漏斗が下りてつながり、縄のように細く曲がって切れる竜巻' }),
  recipe:[['時間', '1周20.6秒。雲の底が回る 0〜1.6秒、砂が巻く 1.6〜5.2秒、つながる 5.2〜11.1秒、縄になる 11.1〜16.8秒、切れる 16.8秒〜'], ['先に出る物', '砂ぼこりは1秒から出て、3.8秒で全部そろう。漏斗が地面に着くのは6.6秒'], ['漏斗の線', '高さごとの輪14本と、らせん5本。手前の線は濃く、奥の線は30%'], ['回る向き', '上から見て反時計回り。細くなるほど速い（はじめ1.2 → 最後9 ラジアン/秒）'], ['縄', '太さを約5分の1にして、中心線を2つの波で曲げる'], ['色', '紙 #f3f1e7、線 #23314f、砂 #c23b22']],
  reduce:'漏斗が届く前に、砂が巻いている1枚で止めます。',
  prompt:`竜巻の一生を、方眼紙にペンで描いた図面のように SVG で作ってください。紙は #f3f1e7、線は紺 #23314f、砂ぼこりだけ赤茶 #c23b22。1周20.6秒。
・いちばん大事なこと：順番。①雲の底が大きな輪で回る（0〜1.6秒）②漏斗がまだ途中なのに、地面で赤茶の砂が先に輪になって巻く（1.6〜5.2秒）③漏斗が下りて、6.6秒で地面とつながる ④細くなり、縄のようにくねる（11.1〜16.8秒）⑤真ん中から切れて、上と下へ縮んで消える。
・漏斗は「高さごとの輪」と「らせんの線」で描く。高さごとに中心の位置と太さを決める関数を1つずつ作り、輪・らせん・左右のふちは全部そこから計算する。こうすると、曲がっても形がくずれない。
・輪は横長のだ円（たてが横の0.2倍）。手前半分は濃く、奥半分は30%の濃さにして、中が透けた立体に見せる。
・回る向きは上から見て反時計回り（手前の線が左から右へ動く）。細くなるほど速く回す。
・漏斗の先は、地面に着くまでは丸くとがらせる。上は広く、下は細いラッパの形。
・砂ぼこりは150本（スマホの幅では90本）の短い弧。地面から巻き上がりながら回る。地面にも大きめの赤茶の弧を4本回す。
・引き出し線で「漏斗（水のつぶ）」「風の渦（砂ぼこり）」と名前を付ける。左上に、いまの段階を1行で出す。
・線は毎コマ引き直すが、SVG の path は種類ごとに1本にまとめて、数を増やさない。`,
  code:`// 高さ u（0=雲、1=地面）から、中心と太さを決める。全部の線がこれを使う
const center = (u, t) => [cx + bend(t) * Math.sin(u * 5.2 + t * 1.1), top + H * u];
const radius = (u, t) => H * fat(t) * (.085 + .31 * (1 - u) ** 3.1);
let front = '', back = '';
for (let i = 0; i <= 64; i++){
  const u = reach * i / 64, a = -spin + u * 9.5;       // − で、上から見て反時計回り
  const [x, y] = center(u, t), r = radius(u, t);
  const p = (x + Math.cos(a) * r) + ' ' + (y + Math.sin(a) * r * .2);
  if (Math.sin(a) >= 0) front += 'L' + p; else back += 'L' + p; // 手前と奥を分ける
}` });

TABS.push({ id:'weather', label:'天気・水・火', icon:'☂',
  intro:'水・風・火・氷・電気が動くときの、<b>起きる順番</b>を集めました。冠が立ってから水柱が上がる、ためてから崩れる、下から先に迎える。形をなぞった模様ではなく、流れや重さの計算から動かしています。遅くしたり早めたりした物は、その倍率を数値のメモに書きました。',
  sections:[{ title:'一瞬の出来事を追う', layout:'cards lg', items:items.slice(0, 3) }, { title:'育つ・積もる・ほどける', layout:'cards lg', items:items.slice(3) }] });
const day = '2026年12月23日';
VD.annotate(TABS, {
  '雨粒の冠：へこみが水柱に変わる':{ source:[['Analysis of high-speed drop impact onto deep liquid pool（Journal of Fluid Mechanics, 2023。直径約4.1mm・毎秒7.2mの水滴。英語）', 'https://www.cambridge.org/core/product/EA1176C1DB539BBAB00F3EDA2FF151B9/core-reader']], checked:day, verify:'冠の高さが最大（約12ミリ秒）、へこみが最大（約24ミリ秒）、中央の柱が底を抜ける（約37ミリ秒）は、この論文の値に合わせました。この条件の実験では冠の上が閉じて泡になりますが、見本は順番が見えるように、閉じずに崩れる形にしています。高さと、玉が落ちる速さは見本用です。' },
  '稲妻：下りる枝と、上る光':{ source:[['How Lightning is Created（アメリカ海洋大気庁 NOAA、英語）', 'https://www.noaa.gov/node/10764'], ['Lightning Science（アメリカ国立気象局、英語）', 'https://www.weather.gov/safety/lightning-science-negative-charged-flash']], checked:day, verify:'順番と、1歩 約50m・休み 約50マイクロ秒・下りきるまで約50ミリ秒は資料のとおりです。見える速さは、枝を約60倍、上る光をそれよりずっと大きく引きのばしています。枝の形は乱数で作った物です。' },
  'くだける波：ひさしが飛び、筒になる':{ source:[['Breaking wave（Wikipedia。急に浅くなる所で頂が前へ巻き、空気を閉じこめて落ちる。英語）', 'https://en.wikipedia.org/wiki/Breaking_wave'], ['Iribarren number（Wikipedia。海底の傾きと波の形で、割れ方が変わる。英語）', 'https://en.wikipedia.org/wiki/Iribarren_number']], checked:day, verify:'割れる順番は資料のとおりです。速さと形は、波の高さを1として見本用に決めました。水の流れを解いた計算ではなく、放物線で近づけた形です。' },
  '雪の結晶：6本が同時に形を変える':{ source:[['雪の結晶の形と、気温・湿り気の関係（Libbrecht、英語）', 'https://arxiv.org/pdf/1211.5555'], ['Snow and ice crystals（Physics Today、英語）', 'https://physicstoday.aip.org/quick-study/snow-and-ice-crystals']], checked:day, verify:'−2℃くらいは板、−5℃くらいは柱、−15℃くらいは板や枝、湿り気が多いほどこみ入った形、という関係に合わせました。右の図の境目はおおよそです。育つ速さと、落ちる道のりは見本用です。' },
  '入道雲：天井に当たって、横へ広がる':{ source:[['積乱雲のしくみ（気象庁）', 'https://www.jma.go.jp/jma/kishou/know/tenki_chuui/tenki_chuui_p2.html'], ['Life Cycle of a Thunderstorm（NOAA JetStream、英語）', 'https://www.noaa.gov/jetstream/thunderstorms/life-cycle-of-thunderstorm']], checked:day, verify:'昇る→天井で横へ広がる→上だけが残る、という順番と、約30分〜1時間という長さは資料のとおりです。天井の高さは季節や場所で変わります（資料では雲のてっぺんが12〜18km）。見本の約12kmは目安です。雲のかたまりの動きと、かなとこ雲の広がり方は、空気の流れの計算ではなく、見た目に合わせて決めたものです。' },
  'たき火：炎がくびれて、ちぎれる':{ source:[['火の直径と、くびれる回数の関係（Cetegen と Ahmed の式を引いた論文、英語）', 'https://arxiv.org/pdf/1803.10400']], checked:day, verify:'拍は、論文にある「1秒に 1.5÷√直径(m) 回」に合わせました。炎の形は小さな格子の計算で、くびれのきっかけは決まった拍で押しています。押すたびに必ず先がちぎれるわけではありません。色は本物の明るさではなく、熱さを段に分けた物です。' },
  '竜巻：地面が先に巻き、縄になって消える':{ source:[['漏斗が見えなくても竜巻のことがある（NOAA 暴風雨予測センター、英語）', 'https://spc.noaa.gov/faq/tornado/nofunnel.htm'], ['Tornadoes（NOAA 国立シビアストーム研究所 NSSL、英語）', 'https://www.nssl.noaa.gov/education/svrwx101/tornadoes/']], checked:day, verify:'漏斗が届く前に地面で砂が巻くこと、漏斗が水のつぶであること、終わりに縄のように細くなることは資料のとおりです。反時計回りは北半球で多い向きです。時間・太さ・回る速さは、見やすいように決めました。実際の竜巻は形も長さもさまざまです。身を守る方法は、気象庁の案内を見てください。' },
  'オーロラ：静かな弧が巻きこんで、ほどける':{ source:[['オーロラの色と高さ（アメリカ国立公園局、英語）', 'https://www.nps.gov/articles/-articles-aps-v8-i1-c9.htm'], ['Auroral substorm（アラスカ大学、英語）', 'https://www.gi.alaska.edu/alaska-science-forum/auroral-substorm']], checked:day, verify:'順番と、緑の下のふちが鋭いこと、赤が高い所で遅れて光ることは資料のとおりです。本物の赤は約100秒遅れますが、見本では2.5秒に縮めました。巻きこむ形は渦を並べて作った物で、電気や磁石の計算はしていません。' },
  '砂丘：ためて崩れて、前へ進む':{ source:[['Great Sand Dunes 国立公園：斜面が崩れて34度に戻る（英語）', 'https://www.flickr.com/photos/greatsanddunesnpp/39428290505'], ['砂丘の斜面の角度の測定をまとめた論文（Pelletier ほか 2015、英語）', 'https://openaccess.city.ac.uk/id/eprint/12538/']], checked:day, verify:'論文では、崩れはじめる角度の平均が34度、落ち着く角度の平均が32度です。見本は、差が見えるように落ち着く角度を30度にしました。分度器の数字は、画面の斜面を測って出しています。風上の坂の急さと進む速さは見本用です。' },
});
})();

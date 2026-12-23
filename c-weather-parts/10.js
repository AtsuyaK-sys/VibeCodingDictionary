/* ---------- 1. 雨粒の冠（3D） ---------- 長さは cm、時間は 1/50 の遅さ */
items.push({ name:'雨粒の冠：へこみが水柱に変わる', en:'Drop Splash and Jet', h:400, wide:true, tags:['3D', '水', 'はね返る', 'スローモーション'],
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
  }, { cam:[0, 3.0, 7.4], target:[0, .62, 0], fov:30, env:.75, sun:2.4, sunAt:[-5, 7, -3], shadow:4, still:1.0, fit:1.1, label:'1滴の水が水面に落ち、冠の形に広がり、へこみが閉じて真ん中から水柱が上がる3Dの図' }) });


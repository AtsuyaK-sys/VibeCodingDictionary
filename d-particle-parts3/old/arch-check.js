// 半円アーチが自分の重さで立てる、いちばんうすい厚さ（まん中の線の半径 1）。継ぎ目は円の中心を向く。押す力の線が厚さの中に入る t を探す
const NA = 1800, ok = (t) => { const a = 1 - t / 2, b = 1 + t / 2, A = (b * b - a * a) / 2, M = (b ** 3 - a ** 3) / 3;   // 角度あたりの重さと、x の1次の量
  // てっぺんの横の力 H と高さ y0 から：角度 β の継ぎ目での位置 r = 式。よい H の範囲を y0 ごとに求める
  for (let k = 0; k <= 200; k++){ const y0 = a + (b - a) * k / 200; let lo = 0, hi = 1e9; for (let i = 1; i <= NA; i++){ const B = i / NA * Math.PI / 2, W = A * B, Mx = M * (1 - Math.cos(B)), s = Math.sin(B), c = Math.cos(B); // 継ぎ目の点 (r s, r c) まわりのつり合い：H (y0 - r c) = W r s - Mx
      // r = (H y0 + Mx) / (W s + H c)、a<=r<=b
      const f = (r) => [y0 - r * c, W * r * s - Mx]; const [p, q] = f(b), [u, v] = f(a); // r<=b: H y0 + Mx <= b (W s + H c) → H (y0 - b c) <= b W s - Mx
      if (p > 0) hi = Math.min(hi, q / p); else if (p < 0) lo = Math.max(lo, q / p); else if (q < 0) lo = 1e9;
      if (u > 0) lo = Math.max(lo, v / u); else if (u < 0) hi = Math.min(hi, v / u); if (lo > hi) break; } if (lo <= hi && hi > 0) return true; } return false; };
let x = .05, y = .2; for (let i = 0; i < 30; i++){ const m = (x + y) / 2; ok(m) ? y = m : x = m; } console.log('最小の厚さ/半径 =', y.toFixed(4), ' 見本 =', (.56 / 2.28).toFixed(4), ' 倍 =', (.56 / 2.28 / y).toFixed(2));

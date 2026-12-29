/* motion-math — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, seg, tbl } = KIT, { cv, sliders, pos, dragPts, arrow, dot, f2, verdict } = MMH, DAY = '2026年12月29日';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2, FONT = '700 13px "Zen Kaku Gothic New", sans-serif';
const txt = (g, s, x, y, col, al = 'left') => { g.font = FONT; g.fillStyle = col; g.textAlign = al; g.fillText(s, x, y); g.textAlign = 'left'; };
const rnd = (seed) => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const path = (g, P, col, w = 2, dash) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.setLineDash([]); };
const BOX = (tip, more = '') => `<div class="kt"><div class="mm-cv">${tip ? `<span class="tip">${tip}</span>` : ''}</div><div class="sl"></div>${more}<div class="mm-f out"></div></div>`;

/* ================= 補間：追いかける・ぶれを消す ================= */
NX.into('interp', '触って理解する', [
  { name:'速さのつながる追いかけ（SmoothDamp）', en:'Critically damped smoothing', h:470, tags:['体験','カメラ'],
    demo:BOX('押した所へ動く'), init:(el) => { const out = $(el, '.out'), st = sliders($(el, '.sl'), [['T', 'おくれ', .1, 1, .05, .4, (v) => f2(v) + '秒']]), c = cv(el), g = c.ctx; let to = .85, a = .12, b = .12, vb = 0, idle = 0; const H = [];
      c.box.addEventListener('pointerdown', (e) => { to = clamp(pos(c.box, e)[0] / c.w, .06, .94); idle = -2; });
      return VD.loop(c.box, (dt) => { if (!dt) return; idle += dt; if (idle > 2.6){ to = to > .5 ? .12 : .85; idle = 0; }
        const a0 = a; a += (to - a) * (1 - Math.exp(-2 / st.T * dt)); const w = 2 / st.T, d = b - to, k = (vb + w * d) * dt, e = Math.exp(-w * dt); b = to + (d + k) * e; vb = (vb - w * k) * e;
        H.push([Math.abs(a - a0) / dt, Math.abs(vb)]); if (H.length > 260) H.shift();
        g.clearRect(0, 0, c.w, c.h); const y1 = 52, y2 = 104, X = to * c.w; path(g, [[X, 43], [X, 62]], c.mut, 1, [4, 4]); path(g, [[X, 95], [X, 114]], c.mut, 1, [4, 4]); txt(g, 'ふつうの lerp', 10, y1 - 14, c.ink); txt(g, 'SmoothDamp', 10, y2 - 14, c.ink); dot(g, a * c.w, y1, 9, c.mut); dot(g, b * c.w, y2, 9, c.acc);
        const y0 = c.h - 12, hh = c.h - 150, m = Math.max(1.2, ...H.map((h) => Math.max(h[0], h[1]))), P = (i) => H.map((h, n) => [10 + n / 260 * (c.w - 20), y0 - h[i] / m * hh]); path(g, [[10, y0], [c.w - 10, y0]], c.bd, 1); path(g, P(0), c.mut, 2); path(g, P(1), c.acc, 3); txt(g, '速さ', 10, y0 - hh - 2, c.ink);
        out.innerHTML = `灰：動き出しの速さが、いきなり最大になる（いま ${f2(H[H.length - 1][0])}）\n<b>色：0 から速くなり、0 へ戻る</b>（いま ${f2(Math.abs(vb))}）`; }); },
    desc:'<code>lerp</code> の追いかけは、目標が変わった瞬間に<b>いきなり最高の速さ</b>で動き出す。SmoothDamp は、いまの<b>速さも覚えておいて</b>なめらかにつなぐので、カメラや、目標がよく変わる物に向く。行きすぎずに一番早く着く「臨界減衰」のばねと同じ式。',
    prompt:'カメラがプレイヤーを追いかける処理を、lerp ではなく臨界減衰（SmoothDamp と同じ考え方）で書いて。位置と速さを変数に持ち、smoothTime は0.4秒。フレームの速さが変わっても同じ動きになるように、dt を入れた exp の式で計算して。目標が急に変わっても、速さが飛ばないことをグラフで確かめて。',
    code:'// x:位置 v:速さ to:目標 T:だいたい着くまでの秒\nfunction smoothDamp(s, to, T, dt) {\n  const w = 2 / T, d = s.x - to;\n  const k = (s.v + w * d) * dt, e = Math.exp(-w * dt);\n  s.x = to + (d + k) * e;\n  s.v = (s.v - w * k) * e;\n}',
    source:[['Mathf.SmoothDamp（Unity スクリプトリファレンス）', 'https://docs.unity3d.com/ScriptReference/Mathf.SmoothDamp.html']], checked:DAY },
  { name:'手ぶれを消す（ローパスと 1€ フィルター）', en:'Low-pass / One Euro filter', h:460, tags:['体験','入力'],
    demo:`<div class="kt"><span class="sw"></span><div class="mm-cv"></div><div class="sl"></div><div class="mm-f out"></div></div>`, init:(el) => { const out = $(el, '.out'), c = cv(el), g = c.ctx, dt = 1 / 60, N = 300; let mode = 0, st = null; const R = rnd(7), T = [], S = [];
      for (let i = 0; i < N; i++){ const t = i / N, v = t < .38 ? .28 : t < .5 ? .28 + (t - .38) / .12 * .5 : t < .72 ? .78 : t < .78 ? .78 - (t - .72) / .06 * .45 : .33; T.push(v); S.push(v + (R() + R() - 1) * .075); }
      const run = () => { const f = [S[0]]; let dx = 0; const al = (fc) => 1 / (1 + 1 / (TAU * fc) / dt), base = 9 * Math.pow(.06, st.k); for (let i = 1; i < N; i++){ const d = (S[i] - f[i - 1]) / dt; dx += (d - dx) * al(1); const fc = mode ? base + 1.8 * Math.abs(dx) : base; f.push(f[i - 1] + (S[i] - f[i - 1]) * al(fc)); } return f; };
      const draw = () => { if (!st) return; const f = run(), X = (i) => 8 + i / (N - 1) * (c.w - 16), Y = (v) => c.h - 14 - v * (c.h - 44); g.clearRect(0, 0, c.w, c.h); path(g, S.map((v, i) => [X(i), Y(v)]), c.mut, 1); path(g, f.map((v, i) => [X(i), Y(v)]), c.acc, 3); txt(g, '細い線：手の動き　太い線：直した後', 10, 20, c.ink);
        const rms = (a, b, h) => Math.sqrt(h.slice(a, b).reduce((s, v, i) => s + (v - T[a + i]) ** 2, 0) / (b - a)), i0 = 114, half = f.findIndex((v, i) => i > i0 && v > .53), h0 = T.findIndex((v) => v > .53); out.innerHTML = `止まっている時のぶれ：元の <b>${Math.round(rms(40, 110, f) / rms(40, 110, S) * 100)}%</b>\n動いた時のおくれ：<b>${Math.max(0, Math.round((half - h0) * dt * 1000))}ms</b>`; };
      st = sliders($(el, '.sl'), [['k', '強さ', 0, 1, .05, .8, (v) => Math.round(v * 100) + '%']], draw); c.redraw = draw; $(el, '.sw').replaceWith(seg(['ふつうのローパス', '1€ フィルター'], (i) => { mode = i; draw(); }).el); },
    desc:'ペンや手の位置は、止めていても細かくふるえる。前の値と少し混ぜる<b>ローパス</b>で消せるが、強くするほど<b>動きがおくれる</b>。1€ フィルターは、<b>ゆっくりの時は強く、速い時は弱く</b>混ぜるので、ぶれをおさえたまま、おくれがへる。強さを80%にして、2つを切りかえるとちがいが分かる。',
    prompt:'カメラで読んだ手の位置のぶれを、1€ フィルターで消して。まず beta を 0、mincutoff を 1Hz にして、手を止めた時のぶれが気にならない値を探し、次に手を速く動かして、おくれが気にならなくなるまで beta を上げて。x と y に別々にかけ、時刻の差（dt）は実際の値を使って。元の線と直した線を重ねて見せて。',
    code:'const alpha = (fc, dt) => 1 / (1 + 1 / (2 * Math.PI * fc) / dt);\n// 速さ dx で、混ぜ方を変える\nconst fc = minCutoff + beta * Math.abs(dx);\ny += (x - y) * alpha(fc, dt);',
    source:[['1€ Filter（作者のページ）', 'https://gery.casiez.net/1euro/']], checked:DAY },
]);

/* ================= 速度・重力：ねらって動かす ================= */
NX.into('physics', '触って理解する', [
  { name:'ジャンプの高さと時間から、重力を決める', en:'Gravity from jump height', h:470, tags:['体験','ゲーム'],
    demo:BOX(''), init:(el) => { const out = $(el, '.out'), st = sliders($(el, '.sl'), [['h', '高さ', 40, 200, 10, 140, (v) => v + 'px'], ['T', '空中の時間', .3, 1.4, .05, .7, (v) => f2(v) + '秒']]), c = cv(el), g = c.ctx; let t = .35;
      return VD.loop(c.box, (dt) => { t += dt; if (t > st.T + .35) t = 0; const G = 8 * st.h / st.T ** 2, v0 = 4 * st.h / st.T, gy = c.h - 26, k = Math.min(1, (gy - 40) / 200), x0 = c.w * .16, W = c.w * .68, at = (q) => [x0 + W * q / st.T, gy - 10 - (v0 * q - G * q * q / 2) * k];
        g.clearRect(0, 0, c.w, c.h); path(g, [[0, gy], [c.w, gy]], c.ink, 1.5); path(g, [[x0, gy - 10 - st.h * k], [x0 + W, gy - 10 - st.h * k]], c.bd, 1, [4, 4]); txt(g, st.h + 'px', x0 + W + 6, gy - 6 - st.h * k, c.ink);
        for (let q = 0; q <= st.T + .001; q += .05){ const [x, y] = at(Math.min(q, st.T)); dot(g, x, y, 3, c.mut); } const [x, y] = at(clamp(t, 0, st.T)); dot(g, x, y, 11, c.acc); txt(g, '点は 0.05秒ごと', 10, 22, c.ink);
        out.innerHTML = `重力 g = 8 × 高さ ÷ 時間² = <b>${Math.round(G)}</b> px/秒²\nはじめの速さ v = 4 × 高さ ÷ 時間 = <b>${Math.round(v0)}</b> px/秒（上向き）`; }); },
    desc:'重力の数をいじっても、思った高さにはなかなかならない。先に<b>「何px上がって、何秒で下りるか」</b>を決めて、重力とはじめの速さを式で出す方が早い。時間をのばすと重力は小さくなり、月の上のような動きになる。下りる時だけ重力を1.5〜2倍にすると、きびきびする。',
    prompt:'ジャンプの重力と初速を、高さ140px・空中の時間0.7秒から計算して作って。重力 = 8 × 高さ ÷ 時間²、初速 = 4 × 高さ ÷ 時間（上向き）。この2つの数は、後から変えられるように定数にして。下りる時だけ重力を1.6倍にして、着地までの時間が何秒になるかも表示して。',
    code:'const H = 140, T = 0.7;          // 高さ px・空中の秒\nconst gravity = 8 * H / T ** 2;   // 2286 px/秒²\nconst jumpV   = -4 * H / T;       // -800 px/秒（上向き）' },
  { name:'目的地で、すっと止まる（arrive）', en:'Arrival steering', h:470, tags:['体験','ゲーム'],
    demo:BOX('押した所へ向かう'), init:(el) => { const out = $(el, '.out'), st = sliders($(el, '.sl'), [['r', 'ゆるめ始める距離', 20, 200, 10, 110, (v) => v + 'px']]), c = cv(el), g = c.ctx; let to = [c.w * .72, c.h * .42], idle = 0, n = 0; const M = [0, 1].map((i) => ({ x:c.w * .15, y:c.h * (.3 + i * .4), vx:0, vy:0, tr:[] }));
      c.box.addEventListener('pointerdown', (e) => { to = pos(c.box, e); idle = -3; });
      return VD.loop(c.box, (dt) => { if (!dt) return; idle += dt; if (idle > 3.2){ idle = 0; n++; to = [[.2, .7], [.8, .75], [.72, .3]][n % 3].map((v, i) => v * (i ? c.h : c.w)); } const MAX = 260, F = 520;
        M.forEach((m, i) => { const dx = to[0] - m.x, dy = to[1] - m.y, d = Math.hypot(dx, dy) || 1, sp = i ? MAX * Math.min(1, d / st.r) : MAX; let ax = dx / d * sp - m.vx, ay = dy / d * sp - m.vy; const L = Math.hypot(ax, ay), k = Math.min(F, L * 8) / (L || 1); m.vx += ax * k * dt; m.vy += ay * k * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.tr.push([m.x, m.y]); if (m.tr.length > 110) m.tr.shift(); });
        g.clearRect(0, 0, c.w, c.h); g.strokeStyle = c.bd; g.lineWidth = 1.5; g.setLineDash([4, 4]); g.beginPath(); g.arc(to[0], to[1], st.r, 0, 7); g.stroke(); g.setLineDash([]); path(g, [[to[0] - 7, to[1]], [to[0] + 7, to[1]]], c.ink, 2); path(g, [[to[0], to[1] - 7], [to[0], to[1] + 7]], c.ink, 2);
        M.forEach((m, i) => { const col = i ? c.acc : c.mut; path(g, m.tr, col, i ? 2.5 : 1.5); const s = Math.hypot(m.vx, m.vy) || 1; if (s > 8) arrow(g, m.x, m.y, m.x + m.vx / s * 22, m.y + m.vy / s * 22, col, 3); dot(g, m.x, m.y, 6, col); });
        out.innerHTML = `灰（seek）：いつも全速力。行きすぎて、行ったり来たりする\n<b>色（arrive）：残りの距離 ÷ ${st.r}px に合わせて、速さを落とす</b>（いま ${Math.round(Math.hypot(M[1].vx, M[1].vy))}px/秒）`; }); },
    desc:'「目的地へ全速力で向かう」だけだと、行きすぎて、まわりを行ったり来たりする。<b>ゆるめ始める距離</b>の円に入ったら、残りの距離に合わせて速さを下げると、ぴたりと止まる。敵・ペット・案内の矢印など、自分で動く物の基本。円を小さくすると、急ブレーキになる。',
    prompt:'キャラクターを、クリックした所へ自然に向かわせて止めて。最高の速さ260px/秒、曲がる力の上限520px/秒²。目的地まで110pxより近づいたら、出したい速さを「最高の速さ × 残りの距離 ÷ 110」に下げて（arrive）。いまの速さとの差を力として加え、急に向きが変わらないようにして。半径の円を、確かめ用に表示できるようにして。',
    code:'const d = Math.hypot(dx, dy) || 1;\nconst want = MAX * Math.min(1, d / slowRadius); // 近いほど遅く\nconst ax = dx / d * want - vx;  // 出したい速さ − いまの速さ\nconst ay = dy / d * want - vy;',
    source:[['Steering Behaviors For Autonomous Characters（Craig Reynolds）', 'https://www.red3d.com/cwr/steer/gdc99/']], checked:DAY },
  { name:'群れの3つの決まり（はなれる・そろう・集まる）', en:'Boids: separation, alignment, cohesion', h:540, tags:['体験','ゲーム'],
    demo:BOX(''), init:(el) => { const out = $(el, '.out'), st = sliders($(el, '.sl'), [['s', 'はなれる', 0, 2, .1, 1], ['a', '向きをそろえる', 0, 2, .1, 1], ['k', '集まる', 0, 2, .1, 1]]), c = cv(el), g = c.ctx, R = rnd(3), B = Array.from({ length:70 }, () => { const a = R() * TAU; return { x:R() * c.w, y:R() * c.h, vx:Math.cos(a) * 70, vy:Math.sin(a) * 70 }; });
      const step = (dt) => { B.forEach((b) => { let sx = 0, sy = 0, ax = 0, ay = 0, cx = 0, cy = 0, n = 0; B.forEach((o) => { if (o === b) return; const dx = o.x - b.x, dy = o.y - b.y, d2 = dx * dx + dy * dy; if (d2 > 3600) return; n++; ax += o.vx; ay += o.vy; cx += dx; cy += dy; if (d2 < 484){ const d = Math.sqrt(d2) || 1; sx -= dx / d * (22 - d); sy -= dy / d * (22 - d); } });
          let fx = sx * 14 * st.s, fy = sy * 14 * st.s; if (n){ fx += (ax / n - b.vx) * 2.4 * st.a + cx / n * 2.2 * st.k; fy += (ay / n - b.vy) * 2.4 * st.a + cy / n * 2.2 * st.k; } b.fx = fx; b.fy = fy; });
        B.forEach((b) => { b.vx += b.fx * dt; b.vy += b.fy * dt; const s = Math.hypot(b.vx, b.vy) || 1, v = clamp(s, 45, 105); b.vx *= v / s; b.vy *= v / s; b.x = (b.x + b.vx * dt + c.w) % c.w; b.y = (b.y + b.vy * dt + c.h) % c.h; }); };
      for (let i = 0; i < 150; i++) step(1 / 30);
      return VD.loop(c.box, (dt) => { step(dt); g.clearRect(0, 0, c.w, c.h); let mx = 0, my = 0; B.forEach((b, i) => { const s = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / s, uy = b.vy / s; mx += ux; my += uy; path(g, [[b.x - ux * 7 - uy * 3.4, b.y - uy * 7 + ux * 3.4], [b.x + ux * 6, b.y + uy * 6], [b.x - ux * 7 + uy * 3.4, b.y - uy * 7 - ux * 3.4]], i ? c.ink : c.acc, i ? 1.6 : 3); if (!i){ g.strokeStyle = c.acc; g.lineWidth = 1; g.beginPath(); g.arc(b.x, b.y, 60, 0, 7); g.stroke(); } });
        out.innerHTML = `向きのそろい方：<b>${Math.round(Math.hypot(mx, my) / B.length * 100)}%</b>（円の中の仲間だけを見ている）`; }); },
    desc:'鳥や魚の群れは、だれも命令していない。1羽ずつが、<b>近くの仲間だけ</b>を見て、①ぶつからないようにはなれ、②向きをそろえ、③真ん中へ寄る。この3つだけで群れに見える。「そろえる」を0にすると虫の群れ、「はなれる」を0にすると団子になる。',
    prompt:'Canvas に70羽の群れを作って。1羽ごとに半径60px以内の仲間を見て、①22pxより近い仲間からはなれる、②速さの平均に合わせる、③位置の平均へ寄る、の3つの力を足して。力の強さは3本のつまみで変えられるようにして。速さは45〜105px/秒に収め、画面の端は反対側へつなげて。数を500羽にふやす時は、空間グリッドで近くだけを調べて。',
    source:[['Boids（Craig Reynolds）', 'https://www.red3d.com/cwr/boids/']], checked:DAY },
  { name:'計算は一定の間隔、描く時は間をうめる', en:'Fixed timestep with interpolation', h:470, tags:['体験','くわしく'],
    demo:BOX(''), init:(el) => { const out = $(el, '.out'), st = sliders($(el, '.sl'), [['hz', '計算の回数', 4, 30, 1, 8, (v) => v + '回/秒']]), c = cv(el), g = c.ctx; let acc = 0, t = 0, p = [0, 0], q = [0, 0]; const S = (n) => { const u = n % 3 / 3 * 2, x = u < 1 ? u : 2 - u, b = n % 1; return [x, 4 * b * (1 - b)]; };
      return VD.loop(c.box, (dt) => { const h = 1 / st.hz; acc += dt; while (acc >= h){ p = q; t += h; q = S(t); acc -= h; } const al = acc / h, X = (v) => 24 + v * (c.w - 48), draw = (s, y, col) => dot(g, X(s[0]), y - s[1] * (c.h * .26), 11, col), y1 = c.h * .44, y2 = c.h * .94;
        g.clearRect(0, 0, c.w, c.h); [[y1, '計算した所だけを描く'], [y2, '前と今の間をうめて描く']].forEach(([y, s]) => { path(g, [[0, y + 12], [c.w, y + 12]], c.bd, 1); txt(g, s, 10, y - c.h * .33, c.ink); }); draw(q, y1, c.mut); g.globalAlpha = .28; draw(p, y2, c.acc); draw(q, y2, c.acc); g.globalAlpha = 1; draw([p[0] + (q[0] - p[0]) * al, p[1] + (q[1] - p[1]) * al], y2, c.acc);
        out.innerHTML = `あまりの時間 ÷ 間隔 = <b>${f2(al)}</b>\n描く位置 = 前 + (今 − 前) × ${f2(al)}`; }); },
    desc:'物の動きを画面の速さに合わせて計算すると、パソコンごとに結果がずれる。<b>計算は毎回同じ間隔</b>で行い、あまった時間は次へ回す。そのまま描くとカクつくので、<b>前と今の間</b>をあまりの割合で混ぜて描く。うすい2つの点が「前」と「今」。その分、1回だけ遅れて見える。',
    prompt:'このゲームの物理を、毎秒60回の固定の刻みに直して。実際の経過時間をため、1/60秒ごとに1回計算し、残りは次のフレームへ回して。描く時は、前の状態と今の状態を「残り ÷ (1/60)」の割合で混ぜて。タブを切りかえて戻った時に計算がたまりすぎないよう、1回の経過時間は0.25秒までにして。144Hzと60Hzの画面で、着地の位置が同じになるか確かめて。',
    code:'acc += Math.min(0.25, dt);\nwhile (acc >= STEP) { prev = now; now = step(now, STEP); acc -= STEP; }\nconst a = acc / STEP;\ndraw(prev.x + (now.x - prev.x) * a);',
    source:[['Fix Your Timestep!（Gaffer On Games）', 'https://gafferongames.com/post/fix_your_timestep/']], checked:DAY },
]);
/* ================= ばね：保つ・つぶれる ================= */
NX.into('spring', '触って理解する', [
  { name:'目標を保つ3つの力（PID）', en:'PID control', h:520, tags:['体験','くわしく'],
    demo:BOX('押した高さが目標'), init:(el) => { const out = $(el, '.out'), st = sliders($(el, '.sl'), [['p', 'P いまの差', 0, 20, .5, 8], ['i', 'I たまった差', 0, 12, .5, 0], ['d', 'D 変わる速さ', 0, 8, .5, 3]]), c = cv(el), g = c.ctx; let to = .7, y = .2, v = 0, sum = 0; const H = [];
      c.box.addEventListener('pointerdown', (e) => { to = clamp(1 - pos(c.box, e)[1] / c.h, .1, .9); });
      const step = (h) => { const e = to - y; sum = clamp(sum + e * h, -2, 2); const u = st.p * e + st.i * sum - st.d * v; v += (u - 1.6 - .3 * v) * h; y += v * h; if (y < 0){ y = 0; v = 0; } if (y > 1){ y = 1; v = 0; } };   // 1.6 は、いつも下へ引く重さ
      for (let k = 0; k < 420; k++){ step(1 / 60); H.push([y, to]); }
      return VD.loop(c.box, (dt) => { step(dt); H.push([y, to]); if (H.length > 420) H.shift(); const X = (i) => 10 + i / 420 * (c.w - 34), Y = (q) => c.h - q * c.h; g.clearRect(0, 0, c.w, c.h); path(g, H.map((h, i) => [X(i), Y(h[1])]), c.mut, 1.5, [5, 4]); path(g, H.map((h, i) => [X(i), Y(h[0])]), c.acc, 3); dot(g, X(H.length), Y(y), 9, c.acc); txt(g, '点線：目標', 10, 20, c.ink);
        const e = to - y; out.innerHTML = `目標との差 <b>${f2(e, 3)}</b>${st.i === 0 && Math.abs(v) < .02 && Math.abs(e) > .03 ? '　← 重さに負けて、少し下で止まる。I を上げる' : ''}\n力 = P×差 + I×たまった差 − D×速さ`; }); },
    desc:'風船やドローンを、同じ高さに保つような計算。<b>P</b> は差が大きいほど強く押す。P だけだと、重さに負けて<b>少し下で止まる</b>。<b>I</b> は差をためて、そのずれを消す。<b>D</b> は速さにブレーキをかけ、ゆれをおさえる。P → D → I の順に上げると合わせやすい。',
    prompt:'ドローンの高さを目標に保つ制御を、PIDで書いて。力 = P × 差 + I × 差の合計 − D × 速さ。まず I を0にして P と D を決め、最後に I を少しずつ上げて、残ったずれを消して。差の合計は上限を決めて、たまりすぎないようにして。目標と実際の高さを、グラフで並べて見せて。',
    code:'const e = target - y;\nsum = clamp(sum + e * dt, -2, 2);   // たまりすぎを防ぐ\nconst force = P * e + I * sum - D * vy;',
    source:[['The PID Controller & Theory Explained（NI）', 'https://www.ni.com/en/shop/labview/pid-theory-explained.html']], checked:DAY },
  { name:'つぶれても、のびても、かさは同じ', en:'Volume-preserving squash & stretch', h:470, tags:['体験','アニメ'],
    demo:BOX(''), init:(el) => { const out = $(el, '.out'), st = sliders($(el, '.sl'), [['k', 'やわらかさ', 0, 1, .05, .6]]), c = cv(el), g = c.ctx; let t = .3;
      return VD.loop(c.box, (dt) => { t = (t + dt) % 1.1; const T = .95, gy = c.h - 30, Hh = c.h - 110, r = Math.min(34, c.w * .09); let y = 0, sy = 1; if (t < T){ const u = t / T; y = 4 * u * (1 - u); const v = Math.abs(1 - 2 * u); sy = 1 + st.k * .55 * v * v; } else { const u = (t - T) / (1.1 - T); sy = 1 - st.k * .55 * Math.sin(Math.PI * u); }
        g.clearRect(0, 0, c.w, c.h); path(g, [[0, gy], [c.w, gy]], c.ink, 1.5); [[.28, 1, '縦だけ変える', c.mut], [.72, 1 / sy, '横も合わせる', c.acc]].forEach(([fx, sx, s, col]) => { const X = c.w * fx; g.fillStyle = col; g.beginPath(); g.ellipse(X, gy - r * sy - y * Hh, r * sx, r * sy, 0, 0, 7); g.fill(); txt(g, s, X, 22, c.ink, 'center'); txt(g, `広さ ${Math.round(sx * sy * 100)}%`, X, gy + 20, c.ink, 'center'); });
        out.innerHTML = `縦 <b>${f2(sy)}</b> 倍　横 = 1 ÷ 縦 = <b>${f2(1 / sy)}</b> 倍`; }); },
    desc:'縦にのばした分だけ横をほそくすると、<b>同じ中身の物が形だけ変えた</b>ように見える。平らな絵なら <code>横 = 1 ÷ 縦</code>。立体なら、横と奥行きの両方を <code>1 ÷ √縦</code> にする。左のように縦だけ変えると、大きくなったり小さくなったりして見え、重さが伝わらない。',
    prompt:'はずむ玉に、つぶれと伸びを付けて。落ちる速さが速いほど縦に最大1.33倍のばし、床に当たったら縦0.67倍まで0.15秒でつぶして戻して。横は必ず「1 ÷ 縦」にして、広さを変えないで。床に付いている間は、玉の下の端が床からはなれないように、位置も合わせて。3Dの場合は、横と奥行きを「1 ÷ √縦」にして。',
    code:'const sy = 1 + soft * speed;   // 縦\nconst sx = 1 / sy;             // 平らな絵：広さが同じ\n// 立体なら：sx = sz = 1 / Math.sqrt(sy)' },
]);

/* ================= 波とノイズ：流れ・並び・乱数 ================= */
NX.into('waves', '触って理解する', [
  { name:'流れの場：向きの地図に、線を流す', en:'Flow field', h:520, tags:['体験','模様'],
    demo:BOX('押すと、別の流れ'), init:(el) => { const c = cv(el), g = c.ctx; let seed = 5, st = null;
      const draw = () => { if (!st) return; const R = rnd(seed), G = Array.from({ length:1024 }, R), sm = (t) => t * t * (3 - 2 * t), N = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j), q = (a, b) => G[((b & 31) * 32 + (a & 31))]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; };
        g.clearRect(0, 0, c.w, c.h); const f = st.f / 1000; for (let k = 0; k < st.n; k++){ let x = R() * c.w, y = R() * c.h; const P = [[x, y]]; for (let s = 0; s < 34; s++){ const a = N(x * f + 9, y * f + 3) * TAU * st.w; x += Math.cos(a) * 4; y += Math.sin(a) * 4; P.push([x, y]); } g.globalAlpha = k % 9 ? .42 : .95; path(g, P, k % 9 ? c.ink : c.acc, k % 9 ? .9 : 1.6); } g.globalAlpha = 1;
        $(el, '.out').innerHTML = `角度 = ノイズ(x × ${f2(f, 3)}, y × ${f2(f, 3)}) × 360° × ${st.w}\n${st.n}本の線を、4px ずつ 34回 進めた`; };
      st = sliders($(el, '.sl'), [['f', '模様の細かさ', 3, 30, 1, 8], ['w', '曲がり', .2, 3, .1, 1.1], ['n', '線の数', 100, 900, 50, 550]], draw); c.redraw = draw; c.box.addEventListener('pointerdown', () => { seed++; draw(); }); draw(); },
    desc:'場所ごとに<b>「どちらへ進むか」</b>をノイズで決めておき、たくさんの線を少しずつ進める。となりの場所は向きが近いので、線はぶつからず、髪や木目、風のような流れになる。背景の模様、粒の動き、煙に使える。「細かさ」を上げると、渦がふえる。',
    prompt:'Canvas に、流れの場の模様を描いて。場所(x, y)のノイズの値 × 360° × 1.1 を進む向きにし、ばらばらの550か所から線を4pxずつ34回進めて。ノイズの細かさは座標 × 0.008。線は太さ0.9px・うすい墨色で、9本に1本だけ濃い色にして。同じ種（シード）なら同じ絵になるようにして、押すと次の絵に変わるようにして。',
    code:'const a = noise(x * 0.008, y * 0.008) * Math.PI * 2 * 1.1;\nx += Math.cos(a) * 4;\ny += Math.sin(a) * 4;' },
  { name:'黄金角で、すき間なく並べる', en:'Golden angle spiral', h:500, tags:['体験','模様'],
    demo:BOX(''), init:(el) => { const c = cv(el), g = c.ctx, GA = 180 * (3 - Math.sqrt(5)); let st = null; const draw = () => { if (!st) return; const n = st.n, R = Math.min(c.w, c.h) / 2 - 12, k = R / Math.sqrt(n), a = (Math.abs(st.a - 137.5) < .01 ? GA : st.a) * Math.PI / 180; g.clearRect(0, 0, c.w, c.h); for (let i = 0; i < n; i++){ const r = k * Math.sqrt(i + .5), q = i * a; dot(g, c.w / 2 + Math.cos(q) * r, c.h / 2 + Math.sin(q) * r, k * (.42 + .3 * i / n), i % 21 ? c.ink : c.acc); }
        $(el, '.out').innerHTML = `i番目：角度 = i × <b>${f2(st.a, 1)}°</b>　中心からの距離 = ${f2(k, 1)} × √i\n${Math.abs(st.a - 137.5) < .01 ? '黄金角。どこも同じくらいの混み方' : '少しずれるだけで、すじとすき間ができる'}`; };
      st = sliders($(el, '.sl'), [['a', '1つごとの角度', 130, 145, .1, 137.5, (v) => f2(v, 1) + '°'], ['n', '数', 60, 700, 20, 420]], draw); c.redraw = draw; draw(); },
    desc:'1つ置くごとに<b>約137.5°</b>（黄金角）回し、距離を<b>√番号</b>にすると、ヒマワリの種のように、どこも同じ混み方で並ぶ。角度を0.5°ずらすだけで、すじが見えてくる。人の顔写真や点を、丸い中へきれいに散らしたい時に、当たり判定なしで使える。',
    prompt:'丸い中に420個の点を、重ならずに同じ混み方で並べて。i番目の角度は i × 137.508°、中心からの距離は 半径 × √((i + 0.5) ÷ 個数) にして。点は中心から外へ、1つ4msずつずらして出して。個数を変えても丸の大きさは変えず、点の大きさを合わせて変えて。',
    code:'const a = i * Math.PI * (3 - Math.sqrt(5));      // 黄金角\nconst r = R * Math.sqrt((i + 0.5) / count);\nx = cx + Math.cos(a) * r;  y = cy + Math.sin(a) * r;',
    source:[['Golden Angle（Wolfram MathWorld）', 'https://mathworld.wolfram.com/GoldenAngle.html']], checked:DAY },
  { name:'丸の中に、むらなく散らす（√を付ける）', en:'Uniform points in a disk', h:430, tags:['体験','乱数'],
    demo:'<div class="kt"><div class="mm-cv"></div><div class="kt-row"><button type="button" class="kt-btn pri re">打ち直す</button></div><div class="mm-f out"></div></div>', init:(el) => { const c = cv(el), g = c.ctx; let s = 1; const draw = () => { const R = Math.min(c.w / 4 - 10, c.h / 2 - 26), RR = rnd(s); g.clearRect(0, 0, c.w, c.h); const n = [0, 0]; [0, 1].forEach((k) => { const cx = c.w * (.25 + k * .5), cy = c.h / 2 + 10; for (let i = 0; i < 600; i++){ const u = RR(), r = k ? Math.sqrt(u) : u, a = RR() * TAU; if (r < .5) n[k]++; dot(g, cx + Math.cos(a) * r * R, cy + Math.sin(a) * r * R, 1.7, k ? c.acc : c.ink); } g.strokeStyle = c.mut; g.lineWidth = 1; [R, R / 2].forEach((r) => { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); }); txt(g, k ? '√乱数' : '乱数のまま', cx, 18, c.ink, 'center'); });
        $(el, '.out').innerHTML = `内側の円（広さは全体の 25%）に入った点\n乱数のまま <b>${Math.round(n[0] / 6)}%</b>　√乱数 <b>${Math.round(n[1] / 6)}%</b>`; }; c.redraw = draw; $(el, '.re').onclick = () => { s++; draw(); }; draw(); },
    desc:'丸の中のばらばらの位置を「角度と距離を乱数で」決めると、<b>真ん中に集まってしまう</b>。外側ほど広いのに、同じ数しか置かれないから。距離に <code>Math.sqrt()</code> を付けるだけで、むらが消える。火花、星、敵の出る場所など、丸く散らす時はいつも付ける。',
    prompt:'中心のまわり半径120pxの中に、点を600個、むらなく散らして。角度は 0〜2π の乱数、距離は 120 × Math.sqrt(乱数) にして。真ん中に寄っていないか、半径の半分より内側に入った割合を数えて、25%の近くになることを確かめて。',
    code:'const a = Math.random() * Math.PI * 2;\nconst r = R * Math.sqrt(Math.random());  // √ が無いと中心に集まる' },
]);

/* ================= 曲線：関節・たるみ・向き ================= */
NX.into('curves', '触って理解する', [
  { name:'手先を決めると、ひじが決まる（逆運動学）', en:'Two-bone IK', h:480, tags:['体験','ゲーム'],
    demo:'<div class="kt"><span class="sw"></span><div class="mm-cv"><span class="tip">丸をドラッグ</span></div><div class="mm-f out"></div></div>', init:(el) => { const c = cv(el), g = c.ctx, P = [[c.w * .68, c.h * .42]]; let side = 1; const draw = () => { const S = [c.w * .3, c.h - 22], L1 = Math.min(c.h * .46, c.w * .32), L2 = L1 * .86, dx = P[0][0] - S[0], dy = P[0][1] - S[1], D = Math.hypot(dx, dy) || 1, d = clamp(D, L1 - L2 + 1, L1 + L2 - .5), base = Math.atan2(dy, dx), a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), b = Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1)), E = [S[0] + Math.cos(base - a * side) * L1, S[1] + Math.sin(base - a * side) * L1], H = [S[0] + Math.cos(base) * d, S[1] + Math.sin(base) * d];
        g.clearRect(0, 0, c.w, c.h); path(g, [S, H], c.mut, 1, [4, 4]); g.lineCap = 'round'; path(g, [S, E, H], c.ink, 5); g.lineCap = 'butt'; path(g, [[S[0] - 40, S[1] + 6], [S[0] + 40, S[1] + 6]], c.ink, 4); [S, E].forEach((p) => { dot(g, p[0], p[1], 7, c.ink); dot(g, p[0], p[1], 3, c.on); }); g.strokeStyle = c.acc; g.lineWidth = 3; g.beginPath(); g.arc(P[0][0], P[0][1], 14, 0, 7); g.stroke(); dot(g, H[0], H[1], 6, c.acc);
        $(el, '.out').innerHTML = `根もと → 手先の距離 <b>${Math.round(D)}px</b>${D > L1 + L2 ? '（とどかないので、のばしきる）' : ''}\nひじの角度 <b>${Math.round(b * 180 / Math.PI)}°</b>　根もとの角度の足し分 <b>${Math.round(a * 180 / Math.PI)}°</b>`; };
      dragPts(c.box, P, draw, 26); c.redraw = draw; $(el, '.sw').replaceWith(seg(['ひじを上に', 'ひじを下に'], (i) => { side = i ? -1 : 1; draw(); }).el); },
    desc:'関節の角度を1つずつ決めるのではなく、<b>手先の場所から、角度を逆に求める</b>。2本の棒と、根もとから手先までの線で三角形ができるので、<b>余弦定理</b>だけで解ける。足を地面に付ける、手でドアをつかむ、机のランプを動かす時に。とどかない時の扱いも決めておく。',
    prompt:'2本の骨（上腕120px・前腕103px）の腕を、手先がマウスの位置に来るように動かして。根もとから目標までの距離を、|L1−L2| 〜 L1+L2 に収めてから、余弦定理で根もととひじの角度を求めて。ひじを曲げる向き（上・下）は変数で選べるようにして。とどかない時は、目標の方へのばしきって。acos に渡す値は −1〜1 に収めて。',
    code:'const d = clamp(dist, Math.abs(L1 - L2), L1 + L2);\nconst a = Math.acos(clamp((L1*L1 + d*d - L2*L2) / (2*L1*d), -1, 1));\nconst shoulder = Math.atan2(dy, dx) - a * side;  // side: 1 か -1' },
  { name:'たるんだ線の形（懸垂線）', en:'Catenary', h:480, tags:['体験','線'],
    demo:BOX('両はしをドラッグ'), init:(el) => { const c = cv(el), g = c.ctx, P = [[c.w * .12, c.h * .2], [c.w * .88, c.h * .32]]; let st = null; const draw = () => { if (!st) return; let [A, B] = P[0][0] <= P[1][0] ? P : [P[1], P[0]]; const h = Math.max(8, B[0] - A[0]), v = A[1] - B[1], L = Math.hypot(h, v) * st.s, k = Math.sqrt(L * L - v * v); let lo = 1e-4, hi = 40; for (let i = 0; i < 60; i++){ const m = (lo + hi) / 2; Math.sinh(m) / m < k / h ? lo = m : hi = m; } const a = h / 2 / lo, p = (A[0] + A[0] + h - a * Math.log((L + v) / (L - v))) / 2, q = A[1] + a * Math.cosh((A[0] - p) / a), Y = (x) => q - a * Math.cosh((x - p) / a), pts = Array.from({ length:81 }, (_, i) => { const x = A[0] + h * i / 80; return [x, Y(x)]; });
        g.clearRect(0, 0, c.w, c.h); path(g, pts, c.ink, 2); let run = 0, next = L / 18; for (let i = 1; i < pts.length; i++){ run += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (run >= next && next < L - 4){ const [x, y] = pts[i]; path(g, [[x, y], [x, y + 9]], c.ink, 1); dot(g, x, y + 13, 5, c.acc); next += L / 9; } } P.forEach((z) => dot(g, z[0], z[1], 9, c.ink));
        const low = Math.max(...pts.map((z) => z[1])); $(el, '.out').innerHTML = `線の長さ <b>${Math.round(L)}px</b>（まっすぐの ${f2(st.s)} 倍）\n高い方のはしから、いちばん下まで <b>${Math.round(low - Math.min(A[1], B[1]))}px</b>`; };
      st = sliders($(el, '.sl'), [['s', '長さのゆとり', 1.01, 1.6, .01, 1.14, (v) => f2(v) + '倍']], draw); dragPts(c.box, P, draw, 26); c.redraw = draw; draw(); },
    desc:'電線・くさり・飾りの明かりなど、両はしを持って<b>たらした物</b>は、決まった曲線（懸垂線、<code>cosh</code>）になる。ベジェ曲線で似せると、はしを動かした時に線がのびちぢみして見える。<b>長さを先に決めて</b>形を求めれば、近づければ深くたるみ、はなせば張る。',
    prompt:'2つの点をつなぐ、たるんだ線を Canvas に描いて。線の長さは、2点の距離の1.14倍に固定し、懸垂線 y = a·cosh((x − p) ÷ a) + q の a を、長さが合うように二分法で求めて。点を引っぱると、たるみが変わるようにして。線にそって同じ間隔で、小さな明かりを9つぶら下げて。2点の横の差がとても小さい時に、計算がこわれないようにして。',
    code:'// h:横の差 v:縦の差 L:線の長さ。sinh(m)/m = √(L²−v²)/h を満たす m を探す\nlet lo = 1e-4, hi = 40;\nfor (let i = 0; i < 60; i++) {\n  const m = (lo + hi) / 2;\n  Math.sinh(m) / m < k / h ? lo = m : hi = m;\n}\nconst a = h / 2 / lo;',
    source:[['Catenary（Wolfram MathWorld）', 'https://mathworld.wolfram.com/Catenary.html']], checked:DAY },
]);

/* ================= UIで使う計算 ================= */
const MAP = (() => { const R = rnd(11), L = []; for (let i = 0; i < 34; i++){ let x = R() * 2 - .5, y = R() * 2 - .5, a = Math.floor(R() * 4) * Math.PI / 2 + .3; const P = [[x, y]]; for (let s = 0; s < 26; s++){ a += (R() - .5) * .35; x += Math.cos(a) * .06; y += Math.sin(a) * .06; P.push([x, y]); } L.push(P); } return L; })();
NX.into('ui', '触って理解する', [
  { name:'指の所を中心に、拡大する', en:'Zoom at pointer', h:470, tags:['体験','地図'],
    demo:'<div class="kt"><span class="sw"></span><div class="mm-cv"><span class="tip">押した所を拡大</span></div><div class="kt-row"><button type="button" class="kt-btn re">元の大きさに</button></div><div class="mm-f out"></div></div>', init:(el) => { const c = cv(el), g = c.ctx, out = $(el, '.out'); let mode = 0, V = { x:0, y:0, s:1 }, T = { x:0, y:0, s:1 }, mark = null; $(el, '.sw').replaceWith(seg(['押した所が中心', '左上が中心'], (i) => { mode = i; }).el);
      const say = (t) => { out.innerHTML = t; }; say('地図の点を押すと、1.6倍ずつ大きくなります');
      c.box.addEventListener('pointerdown', (e) => { const p = pos(c.box, e), k = T.s >= 8 ? 1 : 1.6; mark = [(p[0] - T.x) / T.s, (p[1] - T.y) / T.s]; T = mode ? { x:T.x * k, y:T.y * k, s:T.s * k } : { x:p[0] - (p[0] - T.x) * k, y:p[1] - (p[1] - T.y) * k, s:T.s * k }; const q = [mark[0] * T.s + T.x, mark[1] * T.s + T.y]; say(`${mode ? '押した所が、逃げていく' : '押した所が、指の下に残る'}（ずれ <b>${Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]))}px</b>）\nずらす量 = 指 − (指 − ずらす量) × ${k}`); });
      $(el, '.re').onclick = () => { T = { x:0, y:0, s:1 }; mark = null; say('元の大きさに戻しました'); };
      return VD.loop(c.box, (dt) => { const k = 1 - Math.exp(-11 * dt); V.x += (T.x - V.x) * k; V.y += (T.y - V.y) * k; V.s += (T.s - V.s) * k; g.clearRect(0, 0, c.w, c.h); const W = Math.max(c.w, c.h); MAP.forEach((P, i) => path(g, P.map((p) => [p[0] * W * V.s + V.x, p[1] * W * V.s + V.y]), i % 6 ? c.mut : c.ink, i % 6 ? 1.2 : 3)); if (mark){ const x = mark[0] * V.s + V.x, y = mark[1] * V.s + V.y; g.strokeStyle = c.acc; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 13, 0, 7); g.stroke(); dot(g, x, y, 4, c.acc); } }); },
    desc:'地図や画像を拡大する時、倍率だけを変えると<b>見たい所が画面の外へ逃げる</b>。指の下の点が動かないように、ずらす量もいっしょに直す。式は1行。ホイールでも、2本の指でも、同じ式が使える。2本の指の時は、指と指の真ん中を「指」にする。',
    prompt:'画像を見る画面に、ホイールとピンチの拡大を付けて。拡大しても、マウスの下（ピンチなら2本の指の真ん中）の点が動かないように、x = px − (px − x) × k、y も同じ式で直して。倍率は1〜8倍に収め、1倍に戻したら真ん中にそろえて。＋と−のボタンでは、画面の真ん中を中心に1.6倍ずつ変えて。',
    code:'const next = clamp(scale * k, 1, 8), r = next / scale;\nx = px - (px - x) * r;   // 指の下の点は動かない\ny = py - (py - y) * r;\nscale = next;' },
  { name:'出やすさを決めて、くじを引く（重み付き抽選）', en:'Weighted random', h:520, tags:['体験','ゲーム'],
    demo:'<div class="kt"><div class="mm-cv"></div><div class="sl"></div><div class="kt-row"><button type="button" class="kt-btn pri n1">1回 引く</button><button type="button" class="kt-btn n2">1000回 引く</button></div><div class="mm-f out"></div></div>', init:(el) => { const c = cv(el), g = c.ctx, out = $(el, '.out'), NM = ['ふつう', 'めずらしい', '大当たり']; let st = null, r = .42, n = [0, 0, 0]; const W = () => [st.a, st.b, st.c], pick = () => { const w = W(), S = w[0] + w[1] + w[2]; r = Math.random(); let q = r * S; for (let i = 0; i < 3; i++){ if (q < w[i]) return i; q -= w[i]; } return 2; };
      const draw = () => { if (!st) return; const w = W(), S = w[0] + w[1] + w[2], N = n[0] + n[1] + n[2], cols = [c.mut, c.ink, c.acc], bw = c.w - 24; g.clearRect(0, 0, c.w, c.h); let x = 12; w.forEach((v, i) => { const q = v / S * bw; g.fillStyle = cols[i]; g.fillRect(x, 34, Math.max(1, q - 1), 26); x += q; }); const X = 12 + r * bw; path(g, [[X, 24], [X, 68]], c.bad, 3); txt(g, '乱数の針', clamp(X, 40, c.w - 40), 18, c.ink, 'center');
        w.forEach((v, i) => { const y = 92 + i * Math.min(44, (c.h - 96) / 3), full = c.w - 24, m = Math.max(...w) / S; txt(g, `${NM[i]}　決めた ${f2(v / S * 100, 1)}%　出た ${N ? f2(n[i] / N * 100, 1) + '%' : '—'}`, 12, y, c.ink); g.strokeStyle = c.mut; g.lineWidth = 1.5; g.strokeRect(12, y + 7, v / S / m * full, 11); g.fillStyle = cols[i]; if (N) g.fillRect(12, y + 7, Math.min(1, n[i] / N / m) * full, 11); }); };
      st = sliders($(el, '.sl'), [['a', 'ふつう', 1, 100, 1, 80], ['b', 'めずらしい', 1, 100, 1, 17], ['c', '大当たり', 1, 100, 1, 3]], () => { n = [0, 0, 0]; draw(); }); const go = (k) => { let i = 0; for (let j = 0; j < k; j++){ i = pick(); n[i]++; } out.innerHTML = k === 1 ? `出た物：<b>${NM[i]}</b>（合計 ${n[0] + n[1] + n[2]}回）` : `合計 ${n[0] + n[1] + n[2]}回。回数がふえるほど、決めた割合に近づく`; draw(); };
      $(el, '.n1').onclick = () => go(1); $(el, '.n2').onclick = () => go(1000); out.textContent = '重みの分だけ、線を長くする。針が止まった所が当たり'; c.redraw = draw; draw(); },
    desc:'重みを<b>線の長さ</b>にして並べ、0〜合計の乱数の針がどこに止まるかで決める。合計は100でなくてよい。3%の物は<b>33回引いても、3人に1人くらいは出ない</b>。長く出ない人のために、「50回までに必ず出す」などの決まりを足すか考える。くじの割合は、かくさず見せる。',
    prompt:'重み付きの抽選を関数にして。[{name, weight}] を受けとり、重みの合計 × 乱数の値から、前から順に引いて、0より小さくなった物を返して。重みが0の物は出さないで。10万回引いて、決めた割合との差が0.5%以内に入ることを確かめるテストも書いて。お金がかかるくじの時は、画面に割合を出し、抽選はサーバーの側で行って。',
    code:'function pick(items) {\n  let r = Math.random() * items.reduce((s, x) => s + x.weight, 0);\n  for (const x of items) { r -= x.weight; if (r < 0) return x; }\n  return items.at(-1);\n}' },
  { name:'％の合計を、100にそろえる（最大剰余法）', en:'Largest remainder rounding', h:470, tags:['体験','数字'],
    demo:'<div class="kt"><div class="sl"></div><div class="tb kt-scroll" style="flex:1"></div><div class="mm-f out"></div></div>', init:(el) => { let st = null; const draw = () => { if (!st) return; const v = [st.a, st.b, st.c], S = v[0] + v[1] + v[2], raw = v.map((x) => x / S * 100), near = raw.map(Math.round), low = raw.map(Math.floor), left = 100 - low.reduce((a, b) => a + b, 0), ord = raw.map((x, i) => [x - low[i], i]).sort((a, b) => b[0] - a[0]).slice(0, left).map((x) => x[1]), fix = low.map((x, i) => x + (ord.includes(i) ? 1 : 0)), sum = (a) => a.reduce((x, y) => x + y, 0);
        $(el, '.tb').innerHTML = tbl(['答え', '人数', 'もとの％', '四捨五入', 'そろえた'], ['賛成', '反対', 'まだ'].map((t, i) => [t, v[i], f2(raw[i]), near[i], fix[i]]).concat([['合計', S, '100.00', sum(near), sum(fix)]])); $(el, '.out').innerHTML = sum(near) === 100 ? '四捨五入でも、たまたま 100 になった。人数を変えてみる' : `四捨五入だと <b>${sum(near)}%</b>。小数の大きい順に ${left}つへ 1% ずつ配って、100 にする`; };
      st = sliders($(el, '.sl'), [['a', '賛成', 1, 60, 1, 7, (v) => v + '人'], ['b', '反対', 1, 60, 1, 7, (v) => v + '人'], ['c', 'まだ', 1, 60, 1, 7, (v) => v + '人']], draw); draw(); },
    desc:'3人に1人ずつなら、33 + 33 + 33 で<b>99%</b>。1つずつ四捨五入すると、合計が99や101になる。まず全部を<b>切り捨て</b>、足りない分を<b>小数の大きい順</b>に1ずつ配ると、必ず100になる。票の割合、内訳の円グラフ、棒の幅を画素に合わせる時に使う。',
    prompt:'アンケートの割合を整数の%で出す時に、合計が必ず100になるようにして。全部を切り捨ててから、足りない分を、小数の部分が大きい順に1%ずつ配って（最大剰余法）。小数が同じ時は、前にある物を先にして。人数の合計が0の時は、全部0%にして。7・7・7 と 1・1・1・1・1・1 のテストを書いて。',
    code:'const low = raw.map(Math.floor);\nlet left = 100 - low.reduce((a, b) => a + b, 0);\nraw.map((x, i) => [x - low[i], i])\n  .sort((a, b) => b[0] - a[0])\n  .slice(0, left).forEach(([, i]) => low[i]++);' },
]);
})();

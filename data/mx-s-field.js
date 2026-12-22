/* 波・弦・信号の動き表現集 — 模様と場
   線・点・しまが作る絵。どれも「1つの決まり」を全部の線や点に当てはめ、模様は計算の結果として出てくるようにする。
   力線・敷きつめ・台風は2D、しまの重なり・切り紙はシェーダー、雲の渦・化学の波は「前のコマを使って次を計算する」シェーダー、砂の板・とげは3D。 */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm, Spring } = MX, PI = Math.PI;
const FONT = '"Noto Sans JP", system-ui, sans-serif';
const items = [];
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const sprite = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * d)); c.height = Math.max(1, Math.ceil(h * d)); const g = c.getContext('2d'); g.scale(d, d); draw(g, c); return c; };
// 左上の一言（「いま何が起きたか」を、計算した状態から決めて出す）
const caption = (S, color) => { const p = document.createElement('p'); p.className = 'mx-s-field-cap'; p.style.color = color; p.setAttribute('aria-hidden', 'true'); S.box.append(p); let was = null; return (s) => { if (s !== was){ was = s; p.textContent = s; } }; };

/* ---------- 1. 電気の力線（2D・白い紙に黒と朱） ---------- 長さは画素、c = 知らせが進む速さ */
items.push({ name:'電気の力線：止まった点を、遠くの線はまだ知らない', en:'Radiation Kink in Field Lines', h:420, wide:true, tags:['2D', '電気', '伝わる遅れ', '図'],
  desc:'電気を持った点から、力線が四方へのびています。点が急に動いたり止まったりしても、遠くの線は<b>すぐには気づかず、前の動きのままの場所を指し続けます</b>。知らせは光の速さでしか広がらないからです。古い線と新しい線をつなぐ所にできた朱色の折れ目が、輪になって外へ走ります。これが電波の正体です。点を指やマウスで上下にゆすると、自分で波を作れます。1か所の変化が遅れて全体へ届く様子は、通知・同期・配信を見せる図に使えます。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h } = S, nar = w < 600, C = nar ? 150 : 215, DT = 1 / 60, NH = 420, LOOP = 17;
    // 点は軸 (ux,uy) の上だけを動く。広い画面では上下、狭い画面では左右（波は軸と直角の向きに強く出る）
    const ux = nar ? 1 : 0, uy = nar ? 0 : 1, ox = nar ? w * .5 : w * .33, oy = nar ? h * .36 : h * .5, N = nar ? 36 : 48, K = nar ? .82 : 1;
    const say = caption(S, '#1d1b18');
    // 動きの台本：速さの表を足し合わせて、場所にする。急に動く → 等速 → 急に止まる → 往復する → 止まる
    const V = nar ? 88 : 128, A = .11, T0 = -.95, T1 = .35, W = TAU * (nar ? .72 : .8), AM = nar ? 24 : 30;
    const ramp = (t, a) => clamp((t - a) / A) * 1, vs = (t) => V * (ramp(t, T0) - ramp(t, T1)) * -1 + V * (ramp(t, 3.3) - ramp(t, 3.3 + T1 - T0));
    const vo = (t) => AM * W * Math.cos(W * (t - 6.6)) * sm(6.6, 7.4, t) * (1 - sm(12.6, 13.4, t));
    const tab = (() => { const n = Math.round(LOOP / DT), v = [], y = []; let s = 0; for (let i = 0; i < n; i++){ const t = i * DT, t2 = t > LOOP + T0 - .2 ? t - LOOP : t; const q = vs(t2) + vo(t2); v.push(q); s += q * DT; y.push(s); } const off = s; for (let i = 0; i < n; i++) y[i] -= off * i / n; const m = (Math.max(...y) + Math.min(...y)) / 2; return { n, v, y:y.map(q => q - m) }; })();
    // 過去の記録（新しい順ではなく輪）。0：場所 1：速さ/c 2：加速
    const P = new Float32Array(NH), B = new Float32Array(NH), Ac = new Float32Array(NH); let head = 0, y = 0, v = 0, hand = 0, free = 0;
    const push = (py, pv, pa) => { head = (head + 1) % NH; P[head] = py; B[head] = pv / C; Ac[head] = pa; };
    const at = (t) => mod(Math.round(t / DT), tab.n);
    for (let i = NH; i >= 0; i--){ const k = at(-i * DT), k0 = at((-i - 1) * DT); push(tab.y[k], tab.v[k], (tab.v[k] - tab.v[k0]) / DT); } y = P[head]; v = B[head] * C;
    const paper = sprite(w, h, S.dpr, (c) => { c.fillStyle = '#f5f2ea'; c.fillRect(0, 0, w, h); const R = rng(4); c.globalAlpha = .05; for (let i = 0; i < w * h / 260; i++){ c.fillStyle = R() < .5 ? '#7a6a4c' : '#fff'; c.fillRect(R() * w, R() * h, 1 + R() * 1.5, 1); } });
    const rx = nar ? w * .5 : w * .8, ry = nar ? h * .84 : h * .5; let rec = 0;      // 受け手（遠くの点）
    S.sim = (dt, t) => {
      const u0 = v; let ty, tv;
      if (S.ptr.down){ hand = 1; free = 0; const q = (nar ? S.ptr.px - ox : S.ptr.py - oy); tv = clamp((clamp(q, nar ? -w * .4 : -h * .4, nar ? w * .4 : h * .4) - y) * 9, -.78 * C, .78 * C); v += clamp(tv - v, -C * 9 * dt, C * 9 * dt); y += v * dt; }
      else if (hand){ free += dt; const k = at(t), e = tab.y[k] - y; tv = clamp(e * 2.4, -.5 * C, .5 * C) + tab.v[k] * sm(0, 1, free - .4); v += clamp(tv - v, -C * 6 * dt, C * 6 * dt); y += v * dt; if (free > 1.6 && Math.abs(e) < 1.2){ hand = 0; } }
      else { const k = at(t); y = tab.y[k]; v = tab.v[k]; }
      push(y, v, (v - u0) / dt);
      // 受け手に届いている横向きの力（遅れて届いた加速に比例する）
      let e = 0; for (let i = 0; i < NH - 1; i++){ const k = (head - i + NH) % NH, d = Math.hypot(rx - ox - P[k] * ux, ry - oy - P[k] * uy); if (d <= C * i * DT){ e = 0; for (let j = -2; j <= 2; j++) e += Ac[(k + j + NH) % NH] / 5; break; } } rec = damp(rec, e, 26, dt);
    };
    const X = new Float32Array(NH), Y = new Float32Array(NH), H = new Float32Array(NH), q3 = [0, 1, 2, 3].map(() => null);
    S.frame = (dt, t) => {
      g.drawImage(paper, 0, 0, w, h); g.lineJoin = 'round'; g.lineCap = 'butt';
      const far = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy)) + 60, n = Math.min(NH - 1, Math.ceil(far / C / DT));
      const red = [new Path2D(), new Path2D(), new Path2D()], ink = new Path2D(); let near = 1e9, amp = 0;
      for (let l = 0; l < N; l++){ const a0 = (l + .5) / N * TAU, c0 = Math.cos(a0), s0 = Math.sin(a0);
        // 点といっしょに動く人から見て等間隔の向きを、止まっている人の向きへ直す（光行差）。出た時刻ごとに点を置くと、力線になる
        for (let i = 0; i <= n; i++){ const k = (head - i + NH) % NH, b = B[k], q = 1 / (1 + b * c0), ca = (c0 + b) * q, sa = s0 * Math.sqrt(1 - b * b) * q, r = C * i * DT; X[i] = ox + ux * (P[k] + r * ca) + uy * r * sa; Y[i] = oy + uy * (P[k] + r * ca) + ux * r * sa; H[i] = Math.abs(Ac[k] * s0) / C; }
        ink.moveTo(X[0], Y[0]); for (let i = 1; i <= n; i++) ink.lineTo(X[i], Y[i]);
        for (let i = 1; i <= n; i++) if (H[i] > .55){ const p = red[H[i] > 3.2 ? 2 : H[i] > 1.5 ? 1 : 0]; p.moveTo(X[i - 1], Y[i - 1]); p.lineTo(X[i], Y[i]); } }
      g.strokeStyle = '#1d1b18'; g.lineWidth = nar ? .9 : 1.1; g.stroke(ink);
      g.strokeStyle = '#e2401f'; g.lineCap = 'round'; [1.8, 2.8, 4].forEach((lw, i) => { g.lineWidth = lw * K; g.stroke(red[i]); });
      // いまの状態：いちばん新しい「急な変化」が、どこまで広がったか
      let ed = 0, on = Math.abs(Ac[head]) / C > .55; for (let i = 0; i < n; i++) if (Math.abs(Ac[(head - i + NH) % NH]) / C > .55){ ed = i; break; } else ed = n + 1;
      let cnt = 0; for (let i = 0; i < 150; i++) if (Math.abs(Ac[(head - i + NH) % NH]) / C > .55) cnt++; const osc = cnt > 48;
      const R0 = C * ed * DT, px = ox + ux * P[head], py = oy + uy * P[head], still0 = Math.abs(v) < 6;
      if (!osc && ed > 6 && ed <= n){ // 前の動きのままなら居るはずの場所
        const k = (head - ed - 9 + NH) % NH, gp = P[k] + B[k] * C * (ed + 9) * DT, gx = ox + ux * gp, gy = oy + uy * gp; if (Math.abs(gp - P[head]) > 14 && Math.abs(gp) < (nar ? w : h) * .62){ g.setLineDash([4, 5]); g.lineWidth = 2; g.strokeStyle = '#1d1b18'; g.fillStyle = '#f5f2ea'; g.beginPath(); g.arc(gx, gy, 13 * K, 0, TAU); g.fill(); g.stroke(); g.setLineDash([]); if (Math.abs(gp) < (nar ? w : h) * .43){ g.font = `700 ${nar ? 12 : 13}px ${FONT}`; const s = '遠くの線が指す場所', tw = g.measureText(s).width, lx = nar ? clamp(gx - tw / 2, 8, w - tw - 8) : gx + 22, ly = nar ? gy - 24 : gy + 5; g.fillStyle = '#f5f2ea'; g.fillRect(lx - 4, ly - 13, tw + 8, 18); g.fillStyle = '#1d1b18'; g.fillText(s, lx, ly); } } }
      // 点
      g.fillStyle = '#e2401f'; g.beginPath(); g.arc(px, py, 15 * K, 0, TAU); g.fill(); g.strokeStyle = '#f5f2ea'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(px - 6 * K, py); g.lineTo(px + 6 * K, py); g.moveTo(px, py - 6 * K); g.lineTo(px, py + 6 * K); g.stroke();
      // 受け手：届いた分だけゆれる
      const e = clamp(rec / C * (nar ? 8 : 9), -44, 44), qx = rx + ux * e, qy = ry + uy * e; g.fillStyle = '#f5f2ea'; g.beginPath(); g.arc(rx, ry, nar ? 26 : 34, 0, TAU); if (nar) g.rect(rx - 60, ry - 14, 120, 28); else g.rect(rx - 14, ry - 60, 28, 120); g.fill(); g.strokeStyle = '#1d1b18'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(rx - ux * 56, ry - uy * 56); g.lineTo(rx + ux * 56, ry + uy * 56); g.stroke(); g.fillStyle = '#1d1b18'; g.beginPath(); g.arc(qx, qy, 10 * K, 0, TAU); g.fill();
      g.font = `700 ${nar ? 12 : 13}px ${FONT}`; { const s = '遠くの点', tw = g.measureText(s).width, lx = nar ? rx - tw / 2 : rx + 22, ly = nar ? ry + 32 : ry + 5; g.fillStyle = '#f5f2ea'; g.fillRect(lx - 4, ly - 13, tw + 8, 18); g.fillStyle = '#1d1b18'; g.fillText(s, lx, ly); }
      say(osc ? (Math.abs(rec) / C > .5 ? '波が届いて、遠くの点もゆれる' : 'ゆすり続けると、折れ目がつながって波になる') : on ? (Math.abs(v) < Math.abs(B[(head - 3 + NH) % NH]) * C ? '急に止まる' : '急に動き出す') : R0 < Math.hypot(rx - ox, ry - oy) - 8 ? (still0 ? '止まった。遠くの線はまだ知らない' : '動き出した。遠くの線はまだ知らない') : Math.abs(rec) / C > .5 ? '折れ目が届いて、遠くの点が動く' : '折れ目が通りすぎて、線がまっすぐに戻る');
    }; },
    { still:1.25, cls:'mx-s-field-lines', bg:'#f5f2ea', label:'プラスの点から四方へのびる黒い力線。点が急に止まると、朱色の折れ目が輪になって外へ広がる' }),
  recipe:[['知らせの速さ', '毎秒215px（スマホの幅では150px）。本物の光の速さを、目で追える遅さにした物'], ['点の速さ', '急に動く時は、知らせの速さの約60%。0.11秒で動き出し、0.11秒で止まる'], ['時間', '1周17秒。0〜3.3秒 止まった時の折れ目、3.3〜6.6秒 逆向きにもう一度、6.6〜13.4秒 ゆすり続ける、残りは静まる'], ['ゆする時', '1秒に0.8往復、振れ幅は上下に30px'], ['線', '力線48本（スマホの幅では36本）、太さ1.1px。折れ目は強さで1.8・2.8・4pxの3段'], ['色', '紙 #f5f2ea、線 #1d1b18、点と折れ目 #e2401f']],
  reduce:'点が止まった直後、折れ目が画面の中ほどまで広がった1枚で止めます。',
  prompt:`電気を持った点から四方へのびる力線が、点の動きに「遅れて」付いてくる図を、Canvas 2D で作ってください。紙は #f5f2ea、線は黒 #1d1b18、点と折れ目だけ朱色 #e2401f。1周17秒。
・いちばん大事なこと：変化は、点から一定の速さ（毎秒215px）でしか外へ伝わらない。点が止まっても、外の線は「止まらなければ居たはずの場所」を指し続け、内と外をつなぐ折れ目が輪になって広がる。
・計算：点の場所・速さ・加速を、1/60秒ごとに過去7秒ぶん覚える。力線1本は、過去の時刻 s ごとに点を1つ置いてつないだ線。点の置き場所は「時刻 s の点の場所 ＋ 215 ×（今 − s）× 向き」。
・向きは、点といっしょに動く人から見て等間隔の角度 a を、速さの比 b（点の速さ÷215）で直した物：cos = (cos a + b) ÷ (1 + b cos a)、sin = sin a × √(1−b²) ÷ (1 + b cos a)。
・線は48本。加速の強さ × |sin a| が大きい所だけ、朱色で太く（1.8〜4px）重ねる。点の動く向きには折れ目が出ず、横へいちばん強く出る。
・動き：①点が知らせの速さの60%で上へ動き、急に（0.11秒で）止まる ②3.3秒で下へ同じことをする ③6.6秒から1秒に0.8往復ゆすり、折れ目をつなげて波にする ④止めて、波が出ていくのを見送る。
・右に黒い小さな点（受け手）を置く。遅れて届いた加速に比例して上下にゆらす。止まった直後は、外の線が指す場所を点線の丸で示す。
・点は指やマウスで動かせる。速さは知らせの78%までに抑える。
・左上に、いま起きていることを1行。時刻ではなく、折れ目がどこまで広がったかで文を決める。
・スマホの幅では、点を上、受け手を下に置き、点は左右に動かす（波が下へ向かう）。`,
  code:`// 過去の時刻ごとに点を置いてつなぐと、遅れて届く力線になる
for (const a of angles){                    // 48本
  ctx.beginPath();
  for (let i = 0; i < history.length; i++){ // i=0 が今、うしろほど昔
    const { y, v } = history[i], b = v / C, r = C * i * DT;
    const q = 1 / (1 + b * Math.cos(a));
    const along  = (Math.cos(a) + b) * q;   // 動く向き
    const across = Math.sin(a) * Math.sqrt(1 - b * b) * q;
    ctx.lineTo(ox + r * across, oy + y + r * along);
  }
  ctx.stroke();
}` });

TABS.push({ id:'field', label:'模様と場', icon:'❖',
  intro:'x', sections:[{ title:'x', layout:'cards lg', items }] });
})();

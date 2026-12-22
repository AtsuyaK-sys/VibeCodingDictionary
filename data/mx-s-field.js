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

/* ---------- 2. しまの重なり（シェーダー・2色刷り） ---------- 刷った絵のしまを場所ごとに少しずつずらしておくと、まっすぐなしま板との差が大きな絵になる */
items.push({ name:'しまの重なり：1本分のずれが、大きな波になる', en:'Moiré Magnification', h:430, wide:true, tags:['シェーダー', 'モアレ', '2色刷り', '錯覚'],
  desc:'青いしまを刷った紙に、朱色のまっすぐなしまを刷った透明な板を重ねました。板が横へ動くのは、しま<b>わずか1本分</b>（5.5px）。それだけで、日の輪が広がり、光のすじが回り、波が寄せてきます。板を上へ抜くと、紙の絵は少しも動いていなかったと分かります。大きく動いて見えるのは、2枚のしまの重なり方だけです。静かな表紙の背景や、少しの操作に大きく応える画面に使えます。',
  init:(el) => { let man = -9, now = 0, val = 0;
    const off = MX.shade(el, `

      float tri(float x){ return abs(fract(x) - .5) * 2.; }                       // 0（しまの真ん中）〜1
      float line(float ph, float w){ float f = max(fwidth(ph) * 2., 1e-4); return 1. - smoothstep(w - f, w + f, 1. - tri(ph)); }
      // 刷った絵：しまを何本分ずらしておくか
      float pic(vec2 q){
        vec2 s = q - uSun.xy; float r = length(s), a = atan(s.y, s.x), hz = uSun.w;
        float sky = 18. * a / 6.2831853 + .5, sun = -r / uSun.z * 4.2;
        float d = max(q.y - hz, 0.) / uPit, wob = .42 * sin(q.x * .118 / uPit + d * .16) + .2 * sin(q.x * .27 / uPit - d * .3 + 1.);
        float sea = -3.4 * log(1. + d * .1) + wob * smoothstep(0., 9., d);       // 手前ほど波の幅が広い
        return q.y > hz ? sea : r < uSun.z ? sun : sky;
      }
      vec3 look(vec2 q, float zoom){
        vec3 paper = vec3(.957, .937, .886);
        float g = fract(sin(dot(floor(q * 1.3), vec2(12.99, 78.23))) * 43758.5); paper *= 1. - .035 * g;
        vec3 c = paper; vec2 m = min(q - uCard.xy, uCard.zw - q); float in1 = smoothstep(-.6, .6, min(m.x, m.y));
        float ph = q.x / uPit + pic(q);
        float e = 0.; { float hz = uSun.w, r = length(q - uSun.xy); e = max(smoothstep(1.6, .8, abs(q.y - hz)), smoothstep(1.6, .8, abs(r - uSun.z)) * step(q.y, hz)); }
        // 位相が急に変わる境目（日のふち・水平線）では、しまの太さを直接計算し直す
        float A = 1. - smoothstep(.5 - uAA / zoom, .5 + uAA / zoom, 1. - tri(ph)); A = mix(1. - A, 1., e * .85) ; A = clamp(A, 0., 1.);
        c *= mix(vec3(1.), vec3(.13, .24, .60), A * in1 * (.95 + .05 * g));
        // しま板
        vec2 f = q - vec2(uOff, uUp), n = min(f - uFilm.xy, uFilm.zw - f); float in2 = smoothstep(-.6, .6, min(n.x, n.y));
        float B = smoothstep(.5 - uAA / zoom, .5 + uAA / zoom, 1. - tri(f.x / uPit)), inn = smoothstep(-.6, .6, min(min(n.x - 0., n.y), uFilm.w - f.y - uFoot));
        c *= mix(vec3(1.), vec3(.98, .29, .2), B * inn);
        c *= mix(vec3(1.), vec3(.985, .985, .97), in2);
        float edge = in2 * (1. - smoothstep(.8, 1.8, min(n.x, n.y))); c = mix(c, vec3(1.), edge * .75);
        float sh = smoothstep(9., 0., max(max(-n.x, -n.y - 2.), 0.) ) * (1. - in2); c *= 1. - .16 * sh * step(-9., min(n.x, n.y));
        // 板の下の目もり：しま1本ごとの印
        float tk = in2 * step(uFilm.w - f.y, uFoot); c = mix(c, vec3(.99, .97, .93), tk * .82);
        return c;
      }
      void mainImage(out vec4 o, in vec2 p){
        float k = uRes.x / uW; vec2 q = vec2(p.x, uRes.y - p.y) / k; vec3 c = look(q, 1.);
        // 虫めがね
        vec2 l = q - uLens.xy; float r = length(l), R = uLens.z;
        c *= 1. - .3 * smoothstep(R + 14., R, length(l - vec2(3., 6.)));
        if (r < R + 5.){ vec3 z = look(uAt + l / uLens.w, uLens.w); z *= 1. - .22 * smoothstep(R * .7, R, r); vec3 rim = mix(vec3(.10, .11, .16), vec3(.42, .43, .48), smoothstep(-R, R, -l.x - l.y)); c = mix(c, mix(z, rim, smoothstep(R - .7, R + .7, r)), smoothstep(R + 5., R + 4., r)); }
        o = vec4(c, 1.);
      }`,
      { dpr:2, uniforms:{ uW:1000, uPit:7, uAA:.16, uOff:0, uUp:0, uFoot:0, uSun:[0, 0, 0, 0], uCard:[0, 0, 0, 0], uFilm:[0, 0, 0, 0], uLens:[0, 0, 0, 0], uAt:[0, 0] }, still:2.2, cls:'mx-s-field-moire', label:'青いしまを刷った紙に朱色のしまの板を重ねると、太陽の輪と光のすじと波が大きく動いて見える',
        setup:(S) => { const w = S.box.clientWidth, h = S.box.clientHeight, nar = w < 600, U = S.U, pit = nar ? 5 : 5.5, say = caption(S, '#16224a');
          U.uW.value = w; U.uPit.value = pit; U.uAA.value = 1 / pit / Math.min(2, devicePixelRatio || 1) * 1.1;
          const T = nar ? 62 : 58, m = nar ? 12 : 24; U.uCard.value.set(m, T, w - m, h - (nar ? 14 : 22)); const ch = h - T - 22;
          nar ? U.uSun.value.set(w * .5, h * .38, 86, h * .62) : U.uSun.value.set(w * .57, T + ch * .43, 114, T + ch * .66);
          U.uFilm.value.set(m + 14, T + 10, w - m - 14, h - (nar ? 26 : 34));
          const R = nar ? 52 : 74; U.uLens.value.set(nar ? w - R - 22 : 122, nar ? h - R - 24 : h - R - 40, R, nar ? 5 : 5.6); U.uAt.value.set(nar ? w * .16 : w * .3, h * .5);
          const LOOP = 18, up = (t) => track([[0, 0], [9.2, 0], [10.6, -h - 30, ease.inOutCubic], [12.6, -h - 30], [14.2, 0, ease.inOutCubic], [LOOP, 0]], t);
          // 板の動き：1.6秒で1本分。抜く前にゆっくり止まる
          const xs = (() => { const n = LOOP * 60, a = [0]; let s = 0; for (let i = 0; i < n; i++){ const t = i / 60; s += (1 - sm(7.8, 8.8, t) + sm(14.2, 15, t)) / 60 / 1.6; a.push(s); } const e = Math.round(a[n]); return a.map(v => v * e / a[n]); })();
          let shown = 0;
          S.sim = (dt, t) => { now = t; const u = mod(t, LOOP), hand = t - man < 6; const y = hand ? 0 : up(u), x = hand ? val : xs[Math.floor(u * 60)]; U.uUp.value = hand ? damp(U.uUp.value, 0, 6, dt) : S.back ? damp(U.uUp.value, y, 6, dt) : y; if (hand) S.back = true; else if (Math.abs(U.uUp.value - y) < .5) S.back = false;
            let d = x - shown; if (hand || Math.abs(d) < .1 || Math.abs(d) > 2) d = d - Math.round(d) * (hand ? 0 : 1); shown += hand ? d * (1 - Math.exp(-12 * dt)) : S.back ? d * (1 - Math.exp(-4 * dt)) : d; U.uOff.value = (mod(shown + 3, 6) - 3) * pit;
            const Y = U.uUp.value; say(Y < -h * .8 ? '板が無いと、絵は止まったまま' : Y < -4 ? (u < 12 ? '板をまっすぐ上へ抜く' : '板を戻す') : hand ? '板を動かした分だけ、絵が大きく動く' : u > 7.8 && u < 9.4 ? '板を止めると、絵も止まる' : 'しま板が1本分ずれるたび、波が1つ進む'); };
          S.sim(0, 0);
        } });
    const st = MX.panel(el, [['x', '板を横へ', -3, 3, .05, 0, v => (v > 0 ? '+' : '') + v.toFixed(1) + '本']], (s) => { val = s.x; man = now; });
    return off; },
  recipe:[['しまの間隔', '5.5px（スマホの幅では5px）。線とすき間は半分ずつ'], ['板の速さ', '1.6秒で1本分。横へ5.5px動く間に、日の輪は約27px外へ進む（約5倍）'], ['時間', '1周18秒。0〜7.8秒 横へ動く、9.2〜10.6秒 上へ抜く、12.6〜14.2秒 戻る'], ['しまのずらし方', '日の中は中心から遠いほど（4.2本分）、空は角度で（1周18本分）、海は手前ほどゆるく'], ['虫めがね', '5.6倍（スマホの幅では5倍）。本当の動きの小ささを見せる'], ['色', '紙 #f4efe2、青いインク #213d99、朱色のインク #fa4a33。重なりは掛け算']],
  reduce:'日の輪と波がはっきり見える1枚で止めます。',
  prompt:`2枚のしまを重ねて、小さなずれが大きな動きに見える「モアレ」の絵を、WebGL のシェーダー1枚で作ってください。2色刷りの版画のような見た目。紙 #f4efe2、青 #213d99、朱色 #fa4a33。
・1枚目（紙の絵・止まったまま）：間隔5.5pxのたてじま。ただし場所ごとに、しまを pic(x,y) 本分だけずらして刷る。
　- 丸い日の中：pic = −4.2 × 中心からの距離 ÷ 半径（114px）
　- 空：pic = 18 × 中心から見た角度 ÷ 1周
　- 海：pic = −3.4 × log(1 + 0.1 × 水平線からの距離 ÷ 5.5) ＋ 横に波うつ小さなゆれ
・2枚目（透明な板）：同じ5.5pxの、まっすぐなたてじま。朱色。1枚目と掛け算で重ねる。
・板を横へ、1.6秒で5.5px（しま1本分）だけ動かす。すると、しまがそろう所が、日では輪になって広がり、空では回るすじになり、海では寄せる波になる。絵のほうは動かさない。
・ずらす量の変わり方は、ゆるくする（しま1本が進む間に4本以上のしまが入るくらい）。急だと、ただの細かい模様に見える。
・8秒たったら板を止め、しまと同じ向き（上）へまっすぐ抜く。紙の絵が止まっていたと分かるようにし、2秒見せてから戻す。
・左下に虫めがね（半径74px・5.6倍）を置き、本物のしまの小さな動きを見せる。線のふちは、画面の細かさに合わせてなめらかにする。
・下に「板を横へ」のつまみ（−3〜＋3本）。左上に、いま起きていることを1行。
・スマホの幅では、日を上、海を下、虫めがねを右下に置く。`,
  code:`// 紙のしま：場所ごとに pic() 本分ずらして刷る（動かない）
float ink = step(.5, fract(p.x / pitch + pic(p)));
// 板のしま：まっすぐ。offset だけを 0 → pitch へ動かす
float film = step(.5, fract((p.x - offset) / pitch));
color = paper * mix(vec3(1.), blue, ink) * mix(vec3(1.), coral, film);
// 2つがそろう所は pic() + offset / pitch が整数の所。だから pic() の等高線が動いて見える` });

/* ---------- 3. 星の敷きつめ（2D・手で割ったタイル） ---------- 12角形・6角形・4角形の敷きつめを下じきに、辺の真ん中から決まった角度で線をのばす */
items.push({ name:'星の敷きつめ：角度1つで、星が花に変わる', en:'Polygons in Contact', h:430, wide:true, tags:['2D', '敷きつめ', 'タイル', '変形'],
  desc:'色タイルの星もようが、割れもすき間もなく、別のもようへ組み替わります。変えているのは<b>「線が交わる角度」1つだけ</b>。見えない12角形・6角形・4角形の辺の真ん中から、同じ角度で2本ずつ線をのばし、ぶつかった所で止める、という昔からの作図の決まりです。角度の変化は真ん中から外へ伝わります。数字1つで全体の表情が変わるので、背景・表紙・切り替えの場面に使えます。',
  init:(el) => { let man = -99, want = 54, now = 0, inp = null;
    const off = MX.view2(el, (S) => {
      const { g, w, h } = S, nar = w < 600, s = nar ? 46 : 66, L = s * (3 + Math.sqrt(3)), D2 = PI / 180, cx = nar ? w * .5 : w * .56, cy = nar ? h * .4 : h * .5, R = rng(12), say = caption(S, '#fff');
      const shape = (n) => ({ n, f:PI / n, a:s / 2 / Math.tan(PI / n) });
      const S12 = shape(12), S6 = shape(6), S4 = shape(4), T = [];
      for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++){ const x = cx + (i + j / 2) * L, y = cy + j * L * Math.sqrt(3) / 2;
        T.push({ ...S12, x, y, r:0 }); for (const k of [0, 1, 2]){ const a = k * PI / 3; T.push({ ...S4, x:x + Math.cos(a) * L / 2, y:y + Math.sin(a) * L / 2, r:a }); }
        for (const k of [0, 1]) T.push({ ...S6, x:x + Math.cos(PI / 6 + k * PI / 3) * L / Math.sqrt(3), y:y + Math.sin(PI / 6 + k * PI / 3) * L / Math.sqrt(3), r:PI / 6 }); }
      const V = T.filter(p => p.x > -s * 2.2 && p.x < w + s * 2.2 && p.y > -s * 2.2 && p.y < h + s * 2.2); for (const p of V){ p.k = [...Array(p.n * 3 + 2)].map(() => R() * 3 | 0); p.d = Math.hypot(p.x - cx, p.y - cy); const q = p.a / Math.cos(p.f); p.kv = [...Array(p.n)].map((_, i) => { const a = p.r + (i * 2 + 1) * p.f, vx = Math.round((p.x + Math.cos(a) * q) / 4), vy = Math.round((p.y + Math.sin(a) * q) / 4), z = Math.sin(vx * 12.9 + vy * 78.2) * 4375.5; return Math.floor((z - Math.floor(z)) * 3); }); }      // 地の色は、角ごとに1つ（となりの形と同じ色になる）
      // 色：地・4角の星・6角の星・12角の花びら・内がわ・しん。手で焼いた色むらを3段ずつ
      const COL = { ground:['#14375e', '#173f69', '#112f52'], four:['#d9972b', '#e2a43c', '#cc8820'], six:['#e9e1cf', '#f2ecdd', '#dfd5bf'], petal:['#1f8f8c', '#2a9d97', '#187e7e'], mid:['#efe8d8', '#e6dcc7', '#f5f0e3'], core:['#b23a24', '#c04630', '#a23220'] };
      const FAR = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)), KEY = [[0, 34], [1.5, 54], [3.4, 54], [5.4, 71], [7.4, 71], [9.4, 44], [11.2, 44], [13, 34], [16, 34]];
      const auto = (t) => track(KEY.map(([a, b]) => [a, b, (k) => ease.outBack(ease.inOutQuad(k), .9)]), mod(t, 16)); let hist = new Float32Array(140).fill(34), hp = 0;       // 角度の記録。外へ行くほど、少し前の値を使う
      for (let i = 139; i >= 0; i--){ hp = (hp + 1) % 140; hist[hp] = auto(16 + .55 - i / 60); }
      let th = auto(.55); const spr = new Spring(th, .9, .55);
      S.sim = (dt, t) => { now = t; const hand = t - man < 7; spr.to = hand ? want : auto(t + .55); if (hand) spr.step(dt); else { spr.x = damp(spr.x, spr.to, 30, dt); spr.v = 0; } th = spr.x; hp = (hp + 1) % 140; hist[hp] = th; };
      const DEL = 1.5 * 60, at = (d) => { const q = clamp(d / FAR) * DEL, i = Math.floor(q), f = q - i; return lerp(hist[(hp - i + 280) % 140], hist[(hp - i - 1 + 280) % 140], f) * D2; };
      const rk = (a, f, th) => a * (Math.cos(f) - Math.sin(f) * Math.tan(th - f));
      const glaze = sprite(w, h, .5, (c) => { const q = c.createLinearGradient(0, 0, w, h); q.addColorStop(0, 'rgba(255,255,255,.20)'); q.addColorStop(.32, 'rgba(255,255,255,.03)'); q.addColorStop(.5, 'rgba(255,255,255,.15)'); q.addColorStop(.62, 'rgba(255,255,255,.02)'); q.addColorStop(1, 'rgba(0,10,30,.26)'); c.fillStyle = q; c.fillRect(0, 0, w, h); if (true){ const v = c.createLinearGradient(0, 0, 0, 78); v.addColorStop(0, 'rgba(8,22,42,.72)'); v.addColorStop(1, 'rgba(8,22,42,0)'); c.fillStyle = v; c.fillRect(0, 0, w, 78); } });
      const deg = document.createElement('p'); deg.className = 'mx-s-field-deg'; deg.setAttribute('aria-hidden', 'true'); S.box.append(deg);
      S.frame = (dt, t) => {
        const P = {}; for (const k in COL) P[k] = COL[k].map(() => new Path2D()); const net = new Path2D();
        for (const p of V){ const { n, f, a, x, y, r } = p, tt = at(p.d), r1 = rk(a, f, tt), pt = (rad, ang) => [x + Math.cos(r + ang) * rad, y + Math.sin(r + ang) * rad], big = n === 12, r2 = big ? Math.min(r1 - .5, rk(a, 2 * f, tt)) : 0, r3 = big ? rk(a, 3 * f, tt) : 0, in3 = big && r3 < r2 - 1;
          const M = [], A = [], B = [], C = []; for (let i = 0; i < n; i++){ const q = i * 2 * f; M.push(pt(a, q)); A.push(pt(r1, q + f)); if (big){ B.push(pt(r2, q)); C.push(pt(in3 ? r3 : r2, q + f)); } }
          // 地：角のまわりの、たこ形
          const ci = 1 / Math.cos(f); for (let i = 0; i < n; i++){ const v = pt(a * ci + .6, (i * 2 + 1) * f), z = P.ground[p.kv[i]], m2 = M[(i + 1) % n]; z.moveTo(...M[i]); z.lineTo(...v); z.lineTo(...m2); z.lineTo(...A[i]); z.closePath(); }
          const ring = (z, U, W) => { for (let i = 0; i < n; i++){ i ? z.lineTo(...U[i]) : z.moveTo(...U[i]); z.lineTo(...W[i]); } z.closePath(); };
          if (!big){ ring(P[n === 6 ? 'six' : 'four'][p.k[n]], M, A); ring(net, M, A); if (n === 6){ const q = r1 * .34, z = P.petal[p.k[1]]; for (let i = 0; i < 12; i++){ const b = pt(i % 2 ? q : q * .52, i * f); i ? z.lineTo(...b) : z.moveTo(...b); } z.closePath(); } continue; }
          for (let i = 0; i < n; i++){ const z = P.petal[p.k[n + i]], j = (i + n - 1) % n; z.moveTo(...M[i]); z.lineTo(...A[i]); z.lineTo(...B[i]); z.lineTo(...A[j]); z.closePath(); net.moveTo(...M[i]); net.lineTo(...A[i]); net.lineTo(...B[(i + 1) % n]); net.moveTo(...M[i]); net.lineTo(...A[j]); net.lineTo(...B[j]); }
          for (let i = 0; i < n; i++){ const z = P.mid[p.k[n * 2 + i]], b2 = B[(i + 1) % n]; z.moveTo(...B[i]); z.lineTo(...A[i]); z.lineTo(...b2); z.lineTo(...C[i]); z.closePath(); }
          ring(P.core[p.k[n * 3]], B, C); if (in3) ring(net, B, C); const q = Math.min(r2, r3) * .42, z = P.four[p.k[n * 3 + 1]]; for (let i = 0; i < 24; i++){ const b = pt(i % 2 ? q * .62 : q, i * PI / 12); i ? z.lineTo(...b) : z.moveTo(...b); } z.closePath(); }
        for (const k of ['ground', 'four', 'six', 'petal', 'mid', 'core', 'four']) P[k].forEach((z, i) => { g.fillStyle = COL[k][i]; g.fill(z); });
        P.four.forEach((z, i) => { g.fillStyle = COL.four[i]; g.fill(z); });
        // 目地：右下に影、上に白い線
        g.lineJoin = 'miter'; g.miterLimit = 3; g.save(); g.translate(1.1, 1.4); g.strokeStyle = 'rgba(4,14,30,.42)'; g.lineWidth = nar ? 2.6 : 3.6; g.stroke(net); g.restore(); g.strokeStyle = '#f7f1e2'; g.lineWidth = nar ? 1.7 : 2.4; g.stroke(net);
        g.drawImage(glaze, 0, 0, w, h);
        // 交わる角度の拡大
        const r = nar ? 62 : 86, x = nar ? w - r - 16 : r + 30, y = h - r - (nar ? 16 : 26), t0 = at(0), len = r * .86; g.fillStyle = 'rgba(4,14,30,.35)'; g.beginPath(); g.arc(x + 2, y + 5, r + 5, 0, TAU); g.fill(); g.fillStyle = '#f7f1e2'; g.beginPath(); g.arc(x, y, r + 4, 0, TAU); g.fill();
        g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = '#e9e1cf'; g.fillRect(x - r, y - r, r * 2, r * 2); g.setLineDash([5, 5]); g.strokeStyle = '#14375e'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#b23a24'; for (const q of [0, PI]){ g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * .46, q - t0, q); g.fill(); } g.strokeStyle = '#14375e'; g.lineWidth = nar ? 4 : 5; g.beginPath(); for (const q of [t0, -t0]){ g.moveTo(x - Math.cos(q) * r, y - Math.sin(q) * r); g.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r); } g.stroke(); g.restore();
        const dv = Math.round(t0 / D2); deg.textContent = dv + '°'; deg.style.left = x + 'px'; deg.style.top = (y + r * .73) + 'px';
        const mv = Math.abs(hist[hp] - hist[(hp + 120) % 140]) > 1.3; say(mv ? (th > hist[(hp + 120) % 140] ? '角度を大きく：花びらが細くなる' : '角度を小さく：星が平たくなる') : dv > 62 ? dv + '°：細い花びらの花' : dv > 49 ? dv + '°：先のとがった星' : dv > 39 ? dv + '°：丸みのある花' : dv + '°：平たい星');
        if (inp && t - man >= 7 && +inp.value !== dv){ inp.value = dv; inp.nextElementSibling.textContent = dv + '°'; }
      }; },
      { still:3, cls:'mx-s-field-tile', bg:'#14375e', label:'青緑・紺・山吹・生成りのタイルの星もよう。線の交わる角度が変わると、星が細い花びらの花に組み替わる' });
    MX.panel(el, [['a', '交わる角度', 32, 74, 1, 54, v => v + '°']], (st) => { want = st.a; man = now; }); inp = el.querySelector('.mx-ctl input');
    return off; },
  recipe:[['交わる角度', '34° → 54° → 71° → 44° → 34°。1回の変化は1.5〜2秒、少しだけ行き過ぎて戻る'], ['伝わり方', '真ん中から外へ。いちばん遠い所は1.5秒遅れる'], ['下じき', '12角形・6角形・4角形の敷きつめ。1辺66px（スマホの幅では46px）'], ['時間', '1周16秒。形ができるたびに2秒ほど止めて見せる'], ['色', '地 #14375e、花びら #1f8f8c、4角の星 #d9972b、しん #b23a24、目地と星 #f7f1e2。それぞれ焼きむらを3段'], ['目地', '太さ2.4px、右下に影 1.1px・1.4px']],
  reduce:'54°の、先のとがった星の1枚で止めます。',
  prompt:`色タイルの星もようが、1つの角度だけで次々と別のもようへ変わる見本を、Canvas 2D で作ってください。1周16秒。
・下じき：正12角形・正6角形・正方形のすき間のない敷きつめ（1辺66px）。12角形の中心は、間隔 66×(3+√3) の三角の格子に並べる。下じきの線は描かない。
・作図の決まり：どの多角形も、各辺の真ん中から内側へ、辺との角度 θ で左右に2本の線をのばし、となりの辺から来た線とぶつかった所で止める。
　- 辺の真ん中までの距離を a、辺の数を n とすると、ぶつかる所は中心から a ×( cos(180°/n) − sin(180°/n) × tan(θ − 180°/n) )。
　- 12角形だけは線をさらに先へのばす。上の式の 180°/n を2倍・3倍にすると、次にぶつかる所が出る。
・θ を 34° → 54° → 71° → 44° → 34° と変える。1回1.5〜2秒、行き過ぎて少し戻る。形ができたら2秒ほど止める。
・いちばん大事なこと：全部いっぺんに変えない。真ん中の星から外へ、最大1.5秒遅れて伝わるようにする（過去の θ を覚えておき、遠い所ほど古い値を使う）。
・色：地は紺 #14375e、12角形の花びらは青緑 #1f8f8c、4角形の星は山吹 #d9972b、中心は赤茶 #b23a24、6角形の星と目地は生成り #f7f1e2。1枚ごとに濃さを3段で少し変え、手で焼いたタイルに見せる。目地には右下へ細い影、全体に斜めのつやを1枚重ねる。
・左下に丸い拡大図（半径86px）。1つの交差だけを描き、角度を赤い扇形と数字で見せる。下に「交わる角度」のつまみ（32〜74°）。
・スマホの幅では1辺46pxにし、12角形の星を1つ、画面の真ん中より上に置く。`,
  code:`// n 角形の星。a = 中心から辺の真ん中まで、th = 辺との角度
const f = Math.PI / n;
const inner = a * (Math.cos(f) - Math.sin(f) * Math.tan(th - f));
for (let i = 0; i < n; i++){
  const m = rot + i * 2 * f;                    // 辺の真ん中の向き
  path.lineTo(x + Math.cos(m) * a, y + Math.sin(m) * a);
  path.lineTo(x + Math.cos(m + f) * inner, y + Math.sin(m + f) * inner);
}
// th は中心からの距離で遅らせる：th = history[今 - 距離 / 伝わる速さ]` });

TABS.push({ id:'field', label:'模様と場', icon:'❖',
  intro:'x', sections:[{ title:'x', layout:'cards lg', items }] });
})();

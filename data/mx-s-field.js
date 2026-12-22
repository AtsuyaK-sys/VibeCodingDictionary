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
// 「前のコマの絵を使って、次のコマを計算する」シェーダーの舞台。S.prog で式、S.buf で計算用の画面、S.run で計算、S.show で見せる
const fieldView = (el, setup, o) => MX.view3(el, (S) => {
  const { T, G } = S, r = G.r, cam = new T.Camera(), geo = new T.PlaneGeometry(2, 2), quad = new T.Mesh(geo), sc = new T.Scene(), trash = [geo]; quad.frustumCulled = false; sc.add(quad); S.tone = T.NoToneMapping;
  S.prog = (frag, U) => { const m = new T.ShaderMaterial({ uniforms:U, depthTest:false, depthWrite:false, vertexShader:'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader:'precision highp float; varying vec2 vUv;' + frag }); trash.push(m); return m; };
  S.buf = (w, h, near) => { const f = near ? T.NearestFilter : T.LinearFilter, b = new T.WebGLRenderTarget(w, h, { type:T.HalfFloatType, format:T.RGBAFormat, minFilter:f, magFilter:f, depthBuffer:false }); trash.push(b); return b; };
  S.run = (m, target) => { quad.material = m; r.setRenderTarget(target); r.render(sc, cam); r.setRenderTarget(null); };
  S.show = (m) => { const q = new T.Mesh(geo, m); q.frustumCulled = false; S.scene.add(q); };
  S.offs.push(() => trash.forEach(x => x.dispose())); setup(S);
}, { orbit:false, sun:false, ...o });

/* ---------- 1. 電気の力線（2D・白い紙に黒と朱） ---------- 長さは画素、c = 知らせが進む速さ */
items.push({ name:'電気の力線：止まった点を、遠くの線はまだ知らない', en:'Radiation Kink in Field Lines', h:420, wide:true, tags:['2D', '電気', '伝わる遅れ', '図'],
  desc:'電気を持った点から、力線が四方へのびています。点が急に動いたり止まったりしても、遠くの線は<b>すぐには気づかず、前の動きのままの場所を指し続けます</b>。知らせは光の速さでしか広がらないからです。古い線と新しい線をつなぐ所にできた朱色の折れ目が、輪になって外へ走ります。これが電波の正体です。点を指やマウスでゆすると、自分で波を作れます。1か所の変化が遅れて全体へ届く様子は、通知・同期・配信を見せる図に使えます。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h } = S, nar = w < 600, C = nar ? 150 : 215, DT = 1 / 60, NH = 420, LOOP = 15;
    // 点は軸 (ux,uy) の上だけを動く。広い画面では上下、狭い画面では左右（波は軸と直角の向きに強く出る）
    const ux = nar ? 1 : 0, uy = nar ? 0 : 1, ox = nar ? w * .5 : w * .33, oy = nar ? h * .36 : h * .5, N = nar ? 36 : 48, K = nar ? .82 : 1;
    const say = caption(S, '#1d1b18');
    // 動きの台本：速さの表を足し合わせて、場所にする。急に動く → 等速 → 急に止まる → 往復する → 止まる
    const V = nar ? 70 : 128, A = .11, T0 = -.95, T1 = .35, T2 = 3.9, SH = 8.7, SD = 1.5;
    const ramp = (t, a) => clamp((t - a) / A) * 1, vs = (t) => V * (ramp(t, T0) - ramp(t, T1)) * -1 + V * (ramp(t, T2) - ramp(t, T2 + T1 - T0));
    const vo = (t) => { const q = clamp((t - SH) / SD); return V * -1.05 * Math.sin(q * TAU) * Math.sin(q * PI); };      // なめらかに1往復だけ
    const tab = (() => { const n = Math.round(LOOP / DT), v = [], y = []; let s = 0; for (let i = 0; i < n; i++){ const t = i * DT, t2 = t > LOOP + T0 - .2 ? t - LOOP : t; const q = vs(t2) + vo(t2); v.push(q); s += q * DT; y.push(s); } const off = s; for (let i = 0; i < n; i++) y[i] -= off * i / n; const m = (Math.max(...y) + Math.min(...y)) / 2; return { n, v, y:y.map(q => q - m) }; })();
    // 過去の記録（新しい順ではなく輪）。0：場所 1：速さ/c 2：加速
    const P = new Float32Array(NH), B = new Float32Array(NH), Ac = new Float32Array(NH); let head = 0, y = 0, v = 0, hand = 0, free = 0;
    const push = (py, pv, pa) => { head = (head + 1) % NH; P[head] = py; B[head] = pv / C; Ac[head] = pa; };
    const at = (t) => mod(Math.round(t / DT), tab.n);
    for (let i = NH; i >= 0; i--){ const k = at(-i * DT), k0 = at((-i - 1) * DT); push(tab.y[k], tab.v[k], (tab.v[k] - tab.v[k0]) / DT); } y = P[head]; v = B[head] * C;
    const paper = sprite(w, h, S.dpr, (c) => { c.fillStyle = '#f5f2ea'; c.fillRect(0, 0, w, h); const R = rng(4); c.globalAlpha = .05; for (let i = 0; i < w * h / 260; i++){ c.fillStyle = R() < .5 ? '#7a6a4c' : '#fff'; c.fillRect(R() * w, R() * h, 1 + R() * 1.5, 1); } });
    const rx = nar ? w * .5 : w * .8, ry = nar ? h * .84 : h * .5; let rec = 0, rv = 0, hd = 0;      // 受け手（遠くの点）
    S.sim = (dt, t) => {
      const u0 = v; let ty, tv;
      if (S.ptr.down){ hand = 1; free = 0; const q = (nar ? S.ptr.px - ox : S.ptr.py - oy); tv = clamp((clamp(q, nar ? -w * .4 : -h * .4, nar ? w * .4 : h * .4) - y) * 9, -.78 * C, .78 * C); v += clamp(tv - v, -C * 9 * dt, C * 9 * dt); y += v * dt; }
      else if (hand){ free += dt; const k = at(t), e = tab.y[k] - y; tv = clamp(e * 2.4, -.5 * C, .5 * C) + tab.v[k] * sm(0, 1, free - .4); v += clamp(tv - v, -C * 6 * dt, C * 6 * dt); y += v * dt; if (free > 1.6 && Math.abs(e) < 1.2){ hand = 0; } }
      else { const k = at(t); y = tab.y[k]; v = tab.v[k]; }
      push(y, v, (v - u0) / dt);
      // 受け手に届いている横向きの力（遅れて届いた加速に比例する）
      let e = 0; for (let i = 0; i < NH - 1; i++){ const k = (head - i + NH) % NH, d = Math.hypot(rx - ox - P[k] * ux, ry - oy - P[k] * uy); if (d <= C * i * DT){ e = 0; for (let j = -2; j <= 2; j++) e += Ac[(k + j + NH) % NH] / 5; break; } } rec = damp(rec, e, 26, dt); rv = Math.abs(rec) > Math.abs(rv) || (rec * rv < 0 && Math.abs(rec) > C * .3) ? rec : damp(rv, rec, 3, dt); hd = Math.abs(rec) / C > .5 ? .6 : hd - dt;      // 見える動きは、押された後ゆっくり戻す
    };
    const halo = (s, x, y) => { g.lineJoin = 'round'; g.strokeStyle = '#f5f2ea'; g.lineWidth = 6; g.strokeText(s, x, y); g.fillStyle = '#1d1b18'; g.fillText(s, x, y); };      // 文字のまわりだけ紙の色でふちどる
    const X = new Float32Array(NH), Y = new Float32Array(NH), H = new Float32Array(NH), BD = new Uint8Array(NH), q3 = [0, 1, 2, 3].map(() => null);
    S.frame = (dt, t) => {
      g.drawImage(paper, 0, 0, w, h); g.lineJoin = 'round'; g.lineCap = 'butt';
      const far = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy)) + 60, n = Math.min(NH - 1, Math.ceil(far / C / DT));
      const red = [new Path2D(), new Path2D(), new Path2D()], ink = new Path2D(); let near = 1e9, amp = 0;
      for (let i = 1; i < n; i++){ const k = (head - i + NH) % NH, z = Math.abs(Ac[k]) + Math.abs(Ac[(k + 1) % NH]) + Math.abs(Ac[(k - 1 + NH) % NH]); BD[i] = z > C * .9 || (z > .5 && i % 3 === 0) ? 1 : 0; }      // 速さが変わらない間はまっすぐなので、点を省く
      for (let l = 0; l < N; l++){ const a0 = (l + .5) / N * TAU, c0 = Math.cos(a0), s0 = Math.sin(a0);
        // 点といっしょに動く人から見て等間隔の向きを、止まっている人の向きへ直す（光行差）。出た時刻ごとに点を置くと、力線になる
        for (let i = 0; i <= n; i++){ const k = (head - i + NH) % NH, b = B[k], q = 1 / (1 + b * c0), ca = (c0 + b) * q, sa = s0 * Math.sqrt(1 - b * b) * q, r = C * i * DT; X[i] = ox + ux * (P[k] + r * ca) + uy * r * sa; Y[i] = oy + uy * (P[k] + r * ca) + ux * r * sa; H[i] = Math.abs(Ac[k] * s0) / C; }
        ink.moveTo(X[0], Y[0]); for (let i = 1; i < n; i++) if (BD[i]) ink.lineTo(X[i], Y[i]); ink.lineTo(X[n], Y[n]);
        for (let i = 1; i <= n; i++) if (H[i] > 1 && i * C * DT > 30){ const p = red[H[i] > 3.2 ? 2 : H[i] > 1.5 ? 1 : 0]; p.moveTo(X[i - 1], Y[i - 1]); p.lineTo(X[i], Y[i]); } }
      g.strokeStyle = '#1d1b18'; g.lineWidth = nar ? .9 : 1.1; g.stroke(ink);
      g.strokeStyle = '#e2401f'; g.lineCap = 'round'; [1.8, 2.8, 4].forEach((lw, i) => { g.lineWidth = lw * K; g.stroke(red[i]); });
      // いまの状態：いちばん新しい「急な変化」が、どこまで広がったか
      let ed = 0, on = Math.abs(Ac[head]) / C > 3; for (let i = 0; i < n; i++) if (Math.abs(Ac[(head - i + NH) % NH]) / C > .55){ ed = i; break; } else ed = n + 1;
      let cnt = 0; for (let i = 0; i < Math.min(240, n); i++){ const q = Math.abs(Ac[(head - i + NH) % NH]) / C; if (q > .3 && q < 3) cnt++; } const osc = cnt > 6;      // ゆるい加速が続いている＝なめらかにゆすった
      const R0 = C * ed * DT, px = ox + ux * P[head], py = oy + uy * P[head], still0 = Math.abs(v) < 6;
      if (!osc && ed > 6 && ed <= n){ // 前の動きのままなら居るはずの場所
        const k = (head - ed - 9 + NH) % NH, gp = P[k] + B[k] * C * (ed + 9) * DT, gx = ox + ux * gp, gy = oy + uy * gp; if (Math.abs(gp - P[head]) > 14 && (nar ? Math.abs(gp) < w * .5 - 14 : gy > 68 && gy < h - 18)){ g.setLineDash([4, 5]); g.lineWidth = 2; g.strokeStyle = '#1d1b18'; g.fillStyle = '#f5f2ea'; g.beginPath(); g.arc(gx, gy, 13 * K, 0, TAU); g.fill(); g.stroke(); g.setLineDash([]); if (Math.abs(gp) < (nar ? w : h) * .43){ g.font = `700 ${nar ? 12 : 13}px ${FONT}`; const s = '遠くの線が指す場所', tw = g.measureText(s).width, lx = nar ? clamp(gx - tw / 2, 8, w - tw - 8) : gx + 22, ly = nar ? gy - 24 : gy + 5; halo(s, lx, ly); } } }
      // 点
      g.fillStyle = '#e2401f'; g.beginPath(); g.arc(px, py, 15 * K, 0, TAU); g.fill(); g.strokeStyle = '#f5f2ea'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(px - 6 * K, py); g.lineTo(px + 6 * K, py); g.moveTo(px, py - 6 * K); g.lineTo(px, py + 6 * K); g.stroke();
      // 受け手：届いた分だけゆれる
      const e = clamp(rv / C * (nar ? 8 : 9), -44, 44), qx = rx + ux * e, qy = ry + uy * e; g.lineCap = 'round'; for (const [col, lw, r] of [['#f5f2ea', 9, 14], ['#1d1b18', 1.8, 10]]){ g.strokeStyle = g.fillStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(rx - ux * 56, ry - uy * 56); g.lineTo(rx + ux * 56, ry + uy * 56); g.stroke(); g.beginPath(); g.arc(qx, qy, r * K, 0, TAU); g.fill(); }
      g.font = `700 ${nar ? 12 : 13}px ${FONT}`; { const s = '遠くの点', tw = g.measureText(s).width, lx = nar ? rx - tw / 2 : rx + 22, ly = nar ? ry + 32 : ry + 5; halo(s, lx, ly); }
      say(hd > 0 && !osc && !on ? '折れ目が届いて、遠くの点が動く' : osc ? (hd > 0 && Math.abs(v) < 4 ? '波が届いて、遠くの点もゆれる' : Math.abs(v) < 4 ? '波が、外へ広がっていく' : 'なめらかにゆすると、波になる') : on ? (Math.abs(v) < Math.abs(B[(head - 3 + NH) % NH]) * C ? '急に止まる' : '急に動き出す') : R0 < Math.hypot(rx - ox, ry - oy) - 8 ? (still0 ? '止まった。遠くの線はまだ知らない' : '動き出した。遠くの線はまだ知らない') : '折れ目が通りすぎて、線がまっすぐに戻る');
    }; },
    { still:1.25, cls:'mx-s-field-lines', bg:'#f5f2ea', label:'プラスの点から四方へのびる黒い力線。点が急に止まると、朱色の折れ目が輪になって外へ広がる' }),
  recipe:[['知らせの速さ', '毎秒215px（スマホの幅では150px）。本物の光の速さを、目で追える遅さにした物'], ['点の速さ', '急に動く時は、知らせの速さの約60%。0.11秒で動き出し、0.11秒で止まる'], ['時間', '1周15秒。0〜3.9秒 止まった時の折れ目、3.9〜8.7秒 逆向きにもう一度、8.7〜10.2秒 なめらかに1往復、残りは波を見送る。前の折れ目が画面を出てから、次を動かす'], ['ゆする時', '1.5秒で1往復だけ。広い画面では上下、スマホの幅では左右'], ['線', '力線48本（スマホの幅では36本）、太さ1.1px。折れ目は強さで1.8・2.8・4pxの3段'], ['色', '紙 #f5f2ea、線 #1d1b18、点と折れ目 #e2401f']],
  reduce:'点が止まった直後、折れ目が画面の中ほどまで広がった1枚で止めます。',
  prompt:`電気を持った点から四方へのびる力線が、点の動きに「遅れて」付いてくる図を、Canvas 2D で作ってください。紙は #f5f2ea、線は黒 #1d1b18、点と折れ目だけ朱色 #e2401f。1周15秒。
・いちばん大事なこと：変化は、点から一定の速さ（毎秒215px）でしか外へ伝わらない。点が止まっても、外の線は「止まらなければ居たはずの場所」を指し続け、内と外をつなぐ折れ目が輪になって広がる。
・計算：点の場所・速さ・加速を、1/60秒ごとに過去7秒ぶん覚える。力線1本は、過去の時刻 s ごとに点を1つ置いてつないだ線。点の置き場所は「時刻 s の点の場所 ＋ 215 ×（今 − s）× 向き」。
・向きは、点といっしょに動く人から見て等間隔の角度 a を、速さの比 b（点の速さ÷215）で直した物：cos = (cos a + b) ÷ (1 + b cos a)、sin = sin a × √(1−b²) ÷ (1 + b cos a)。
・線は48本。加速の強さ × |sin a| が大きい所だけ（点のすぐまわり30pxは除く）、朱色で太く（1.8〜4px）重ねる。点の動く向きには折れ目が出ず、横へいちばん強く出る。
・動き：①点が知らせの速さの60%で上へ動き、急に（0.11秒で）止まる ②3.9秒で下へ同じことをする ③8.7秒から1.5秒かけて、なめらかに1往復だけゆすり、折れ目がつながった波を1つ送り出す ④止めて、波が出ていくのを見送る。
・右に黒い小さな点（受け手）を置く。遅れて届いた加速に比例して上下に動かす（1回だけの時は、見えるように1秒ほどかけて戻す）。止まった直後は、外の線が指す場所を点線の丸で示す。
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
  desc:'青いしまを刷った紙に、朱色のまっすぐなしまを刷った透明な板を重ねました。板が右へ動くのは、1.6秒にしま<b>わずか1本分</b>（5.5px）。それだけで、日の輪が1つ外へ進み（白い点が、同じ輪を追いかけます）、光のすじが回り、波が動きます。左へ戻すと、全部が同じ道を戻ります。板を上へ抜くと、紙の絵は少しも動いていなかったと分かります。大きく動いて見えるのは、2枚のしまの重なり方だけです。静かな表紙の背景や、少しの操作に大きく応える画面に使えます。',
  init:(el) => { let man = -9, now = 0, val = 0, inp = null;
    const off = MX.shade(el, `

      float tri(float x){ return abs(fract(x) - .5) * 2.; }                       // 0（しまの真ん中）〜1
      float line(float ph, float w){ float f = max(fwidth(ph) * 2., 1e-4); return 1. - smoothstep(w - f, w + f, 1. - tri(ph)); }
      // 刷った絵：しまを何本分ずらしておくか
      float pic(vec2 q){
        vec2 s = q - uSun.xy; float r = length(s), a = atan(s.y, s.x), hz = uSun.w;
        float sky = 12. * a / 6.2831853 + .5, sun = -r / uSun.z * 4.2;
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
        float th = q.y > uSun.w ? .51 : length(q - uSun.xy) < uSun.z ? .5 : .54, A = 1. - smoothstep(th - uAA / zoom, th + uAA / zoom, 1. - tri(ph)); A = mix(1. - A, 1., e * .85) ; A = clamp(A, 0., 1.);      // 青い線の太さ：空46%・海49%・日50%
        c *= mix(vec3(1.), vec3(.13, .24, .60), A * in1 * (.95 + .05 * g));
        // しま板
        vec2 f = q - vec2(uOff, uUp), n = min(f - uFilm.xy, uFilm.zw - f); float cut = step(uCard.y, q.y), in2 = cut * smoothstep(-.6, .6, min(n.x, n.y));      // 板は、文の下の紙のふちへ差しこまれるように抜ける
        float B = smoothstep(.5 - uAA / zoom, .5 + uAA / zoom, 1. - tri(f.x / uPit)), inn = cut * smoothstep(-.6, .6, min(min(n.x - 0., n.y), uFilm.w - f.y - uFoot));
        c = mix(c, vec3(.96, .40, .28) * (1. - .04 * g), B * inn * .95);      // 下が透けない朱色：青が隠れた所は紙と朱だけで明るく、はみ出した所は暗い
        c *= mix(vec3(1.), vec3(.985, .985, .97), in2);
        float edge = in2 * (1. - smoothstep(.8, 1.8, min(n.x, n.y))); c = mix(c, vec3(1.), edge * .75);
        float sh = smoothstep(9., 0., max(max(-n.x, -n.y - 2.), 0.) ) * (1. - in2) * cut; c *= 1. - .16 * sh * step(-9., min(n.x, n.y));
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
        else { // どこを拡大しているか：元の場所の丸と、虫めがねへの線
          vec2 d = uLens.xy - uAt, e = normalize(d); float R2 = R / uLens.w + 1.5, s = dot(q - uAt, e), ln = s > R2 && s < length(d) - R - 4. ? abs(dot(q - uAt, vec2(-e.y, e.x))) : 9., m = min(ln, abs(length(q - uAt) - R2)); c = mix(c, vec3(.07, .09, .20), smoothstep(3.6, 2.6, m)); c = mix(c, vec3(1., .98, .93), smoothstep(1.7, .9, m)); }
        o = vec4(c, 1.);
      }`,
      { dpr:2, uniforms:{ uW:1000, uPit:7, uAA:.16, uOff:0, uUp:0, uFoot:0, uSun:[0, 0, 0, 0], uCard:[0, 0, 0, 0], uFilm:[0, 0, 0, 0], uLens:[0, 0, 0, 0], uAt:[0, 0] }, still:2.2, cls:'mx-s-field-moire', label:'青いしまを刷った紙に朱色のしまの板を重ねると、太陽の輪と光のすじと波が大きく動いて見える',
        setup:(S) => { const w = S.box.clientWidth, h = S.box.clientHeight, nar = w < 600, U = S.U, pit = nar ? 5 : 5.5, say = caption(S, '#16224a');
          U.uW.value = w; U.uPit.value = pit; U.uAA.value = 1 / pit / Math.min(2, devicePixelRatio || 1) * 1.1;
          const T = nar ? 62 : 58, m = nar ? 12 : 24; U.uCard.value.set(m, T, w - m, h - (nar ? 14 : 22)); const ch = h - T - 22;
          nar ? U.uSun.value.set(w * .5, h * .38, Math.min(86, w * .3), h * .62) : U.uSun.value.set(w * .57, T + ch * .43, 114, T + ch * .66);
          U.uFilm.value.set(m + 14, T + 10, w - m - 14, h - (nar ? 26 : 34));
          const R = nar ? 52 : 74; U.uLens.value.set(nar ? w - R - 22 : 122, nar ? h - R - 24 : h - R - 40, R, nar ? 5 : 5.6); U.uAt.value.set(nar ? w * .3 : w * .29, nar ? h * .76 : h * .52);
          const LOOP = 18, up = (t) => track([[0, 0], [11.6, 0], [13, -h - 30, ease.inOutCubic], [15, -h - 30], [16.6, 0, ease.inOutCubic], [LOOP, 0]], t);
          // 板の動き：右へ3本分、止まって、同じ道を左へ3本分もどる。どこでも飛ばない（1.6秒で1本分）
          const go = (t, a) => { const q = clamp(t - a, 0, 5.2), r = .4; return (q < r ? q * q / 2 / r : q > 5.2 - r ? 4.8 - (5.2 - q) ** 2 / 2 / r : q - r / 2) / 1.6; }, xs = (t) => go(t, 0) - go(t, 5.8);
          let o = 0, uy = 0, back = 0;
          const dot = document.createElement('i'); dot.className = 'mx-s-field-dot'; dot.setAttribute('aria-hidden', 'true'); S.box.append(dot);
          S.sim = (dt, t) => { now = t; const u = mod(t, LOOP), hand = t - man < 6, X = hand ? val : xs(u), Y = hand ? 0 : up(u); if (hand) back = 1; else if (back) back = Math.max(0, back - dt / 1.6);
            if (hand || back){ const k = hand ? 12 : lerp(30, 3, back); o = damp(o, X, k, dt); uy = damp(uy, Y, k, dt); } else { o = X; uy = Y; } U.uOff.value = o * pit; U.uUp.value = uy;
            say(uy < -h * .8 ? '板が無いと、絵は止まったまま' : uy < -4 ? (u < 14 ? '板をまっすぐ上へ抜く' : '板を戻す') : hand ? '板を動かした分だけ、絵が大きく動く' : u < 5 ? '板が右へ1本分ずれるたび、輪が1つ広がる' : u < 5.9 || u > 10.8 ? '板を止めると、絵も止まる' : '左へ戻すと、輪も同じだけ縮む');
            // 白い点は、同じ輪を追いかける
            const s = U.uSun.value, q = o > -.8 ? o : o + 3; dot.style.transform = `translate(${s.x}px,${s.y - (1 + q) * s.z / 4.2}px)`; dot.style.opacity = uy < -4 ? 0 : o > -.8 ? sm(-.8, -.6, o) : 1 - sm(-1, -.8, o);
            if (inp && !hand && Math.abs(inp.value - o) > .024){ inp.value = o; inp.nextElementSibling.textContent = (o > .04 ? '+' : '') + (Math.abs(o) < .05 ? 0 : o).toFixed(1) + '本'; } };
          S.sim(0, 0);
        } });
    const st = MX.panel(el, [['x', '板を横へ', -3, 3, .05, 0, v => (v > 0 ? '+' : '') + v.toFixed(1) + '本']], (s) => { val = s.x; man = now; });
    inp = el.querySelector('.mx-ctl input'); return off; },
  recipe:[['しまの間隔', '5.5px（スマホの幅では5px）。線とすき間は半分ずつ'], ['板の速さ', '1.6秒で1本分。横へ5.5px動く間に、日の輪は約27px外へ進む（約5倍）'], ['時間', '1周18秒。0〜5.2秒 右へ3本分、5.8〜11秒 左へ戻る、11.6〜13秒 上へ抜く、15〜16.6秒 板を戻す'], ['しまのずらし方', '日の中は中心から遠いほど（4.2本分）、空は角度で（1周12本分）、海は手前ほどゆるく'], ['白い点', '同じ1つの輪を追いかける目じるし。板が1本分進むと、輪も1つ分外へ動く'], ['虫めがね', '5.6倍（スマホの幅では5倍）。本当の動きの小ささを見せる。元の場所に小さな丸を置き、線でつなぐ'], ['色', '紙 #f4efe2、青いインク #213d99、朱色のインク #f56647。朱色は下が透けない塗り。青が隠れた所は明るく、はみ出した所は暗くなり、大きな絵の明暗になる']],
  reduce:'日の輪と波がはっきり見える1枚で止めます。',
  prompt:`2枚のしまを重ねて、小さなずれが大きな動きに見える「モアレ」の絵を、WebGL のシェーダー1枚で作ってください。2色刷りの版画のような見た目。紙 #f4efe2、青 #213d99、朱色 #f56647。
・1枚目（紙の絵・止まったまま）：間隔5.5pxのたてじま。ただし場所ごとに、しまを pic(x,y) 本分だけずらして刷る。
　- 丸い日の中：pic = −4.2 × 中心からの距離 ÷ 半径（114px）
　- 空：pic = 12 × 中心から見た角度 ÷ 1周
　- 海：pic = −3.4 × log(1 + 0.1 × 水平線からの距離 ÷ 5.5) ＋ 横に波うつ小さなゆれ
・2枚目（透明な板）：同じ5.5pxの、まっすぐなたてじま。朱色で、下が透けない塗り（掛け算にすると、重なりが黒くつぶれて絵が弱くなる）。しまの間は透明。
・板を右へ、1.6秒で5.5px（しま1本分）の速さで3本分動かし、少し止めて、同じ速さで左へ戻す。急に元の位置へ飛ばさない。すると、しまがそろう所が、日では輪になって広がり、空では回るすじになり、海では寄せる波になる。絵のほうは動かさない。
・日の輪の1つに白い点を乗せ、同じ輪を追わせる。しまが1本分動くたび、輪が1つ分外へ進むと分かるようにする。
・ずらす量の変わり方は、ゆるくする（しま1本が進む間に4本以上のしまが入るくらい）。急だと、ただの細かい模様に見える。
・戻りきったら（11.6秒）、しまと同じ向き（上）へまっすぐ抜く。板は紙の上のふちで切り、左上の文に重ねない。紙の絵が止まっていたと分かるようにし、2秒見せてから戻す。
・左下に虫めがね（半径74px・5.6倍）を置き、本物のしまの小さな動きを見せる。拡大している元の場所には小さな丸を描き、虫めがねと線でつなぐ。線のふちは、画面の細かさに合わせてなめらかにする。
・下に「板を横へ」のつまみ（−3〜＋3本）。左上に、いま起きていることを1行。
・スマホの幅では、日を上、海を下、虫めがねを右下に置く。`,
  code:`// 紙のしま：場所ごとに pic() 本分ずらして刷る（動かない）
float ink = step(.5, fract(p.x / pitch + pic(p)));
// 板のしま：まっすぐ。offset だけを 0 → pitch へ動かす
float film = step(.5, fract((p.x - offset) / pitch));
color = mix(paper * mix(vec3(1.), blue, ink), coral, film);   // 朱色は透けない塗り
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
      const V = T.filter(p => p.x > -p.a * 1.42 && p.x < w + p.a * 1.42 && p.y > -p.a * 1.42 && p.y < h + p.a * 1.42); for (const p of V){ p.cs = [...Array(p.n * 2)].map((_, i) => Math.cos(p.r + i * p.f)); p.sn = [...Array(p.n * 2)].map((_, i) => Math.sin(p.r + i * p.f)); p.k = [...Array(p.n * 3 + 2)].map(() => R() * 3 | 0); p.d = Math.hypot(p.x - cx, p.y - cy); const q = p.a / Math.cos(p.f); p.kv = [...Array(p.n)].map((_, i) => { const a = p.r + (i * 2 + 1) * p.f, vx = Math.round((p.x + Math.cos(a) * q) / 4), vy = Math.round((p.y + Math.sin(a) * q) / 4), z = Math.sin(vx * 12.9 + vy * 78.2) * 4375.5; return Math.floor((z - Math.floor(z)) * 3); }); }      // 地の色は、角ごとに1つ（となりの形と同じ色になる）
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
      // 地の色は動かないので、先に1枚描いておく
      const base = sprite(w, h, S.dpr, (c) => { c.fillStyle = COL.ground[0]; c.fillRect(0, 0, w, h); for (const { n, f, a, x, y, r, kv } of V){ const ci = 1 / Math.cos(f), pt = (rad, ang) => [x + Math.cos(r + ang) * rad, y + Math.sin(r + ang) * rad]; for (let i = 0; i < n; i++){ c.fillStyle = COL.ground[kv[i]]; c.beginPath(); c.moveTo(...pt(a, i * 2 * f)); c.lineTo(...pt(a * ci + .6, (i * 2 + 1) * f)); c.lineTo(...pt(a, (i * 2 + 2) * f)); c.lineTo(x, y); c.fill(); } } });
      const deg = document.createElement('p'); deg.className = 'mx-s-field-deg'; deg.setAttribute('aria-hidden', 'true'); S.box.append(deg);
      // 敷きつめの絵は別の1枚に描き、角度が変わった時だけ、1秒に30回まで描き直す
      const lay = document.createElement('canvas'); lay.width = Math.round(w * S.dpr); lay.height = Math.round(h * S.dpr); const lg = lay.getContext('2d'); lg.scale(S.dpr, S.dpr); let ld = -9, sig = '';
      const tiles = (g) => {
        const P = {}; for (const k in COL) P[k] = COL[k].map(() => new Path2D()); const net = new Path2D();
        for (const p of V){ const { n, f, a, x, y, cs, sn } = p, tt = at(p.d), r1 = rk(a, f, tt), big = n === 12, r2 = big ? Math.min(r1 - .5, rk(a, 2 * f, tt)) : 0, r3 = big ? rk(a, 3 * f, tt) : 0, in3 = big && r3 < r2 - 1, m = n * 2;
          const star = (z, u, v, c) => { for (let i = 0; i < c; i++){ const q = i % 2 ? v : u; i ? z.lineTo(x + cs[i] * q, y + sn[i] * q) : z.moveTo(x + cs[i] * q, y + sn[i] * q); } z.closePath(); };      // 中心から u と v の距離を、かわりばんこに結ぶ
          if (!big){ star(P[n === 6 ? 'six' : 'four'][p.k[n]], a, r1, m); star(net, a, r1, m); if (n === 6) star(P.petal[p.k[1]], r1 * .34 * .52, r1 * .34, m); continue; }
          const rc = in3 ? r3 : r2; for (let i = 0; i < n; i++){ const e = i * 2, l = (e + m - 1) % m, d = e + 1, u = (e + 2) % m, mx = x + cs[e] * a, my = y + sn[e] * a, ax = x + cs[d] * r1, ay = y + sn[d] * r1, lx = x + cs[l] * r1, ly = y + sn[l] * r1, bx = x + cs[e] * r2, by = y + sn[e] * r2, ux = x + cs[u] * r2, uy = y + sn[u] * r2;
            let z = P.petal[p.k[n + i]]; z.moveTo(mx, my); z.lineTo(ax, ay); z.lineTo(bx, by); z.lineTo(lx, ly); z = P.mid[p.k[n * 2 + i]]; z.moveTo(bx, by); z.lineTo(ax, ay); z.lineTo(ux, uy); z.lineTo(x + cs[d] * rc, y + sn[d] * rc);
            net.moveTo(bx, by); net.lineTo(lx, ly); net.lineTo(mx, my); net.lineTo(ax, ay); net.lineTo(ux, uy); }
          star(P.core[p.k[n * 3]], r2, rc, m); if (in3) star(net, r2, rc, m); const q = Math.min(r2, r3) * .42; star(P.four[p.k[n * 3 + 1]], q, q * .62, m); }
        g.drawImage(base, 0, 0, w, h); for (const k of ['six', 'petal', 'mid', 'core', 'four']) P[k].forEach((z, i) => { g.fillStyle = COL[k][i]; g.fill(z); });
        // 目地：右下に影、上に白い線
        g.lineJoin = 'miter'; g.miterLimit = 3; g.save(); g.translate(1.1, 1.4); g.strokeStyle = 'rgba(4,14,30,.42)'; g.lineWidth = nar ? 2.6 : 3.6; g.stroke(net); g.restore(); g.strokeStyle = '#f7f1e2'; g.lineWidth = nar ? 1.7 : 2.4; g.stroke(net);
        g.drawImage(glaze, 0, 0, w, h); };
      S.frame = (dt, t) => {
        const q = [0, .2, .4, .6, .8, 1].map(k => Math.round(at(FAR * k) / D2 * 12)).join(); if (q !== sig && Math.abs(t - ld) > .03){ sig = q; ld = t; tiles(lg); } g.drawImage(lay, 0, 0, w, h);
        // 交わる角度の拡大
        const r = nar ? 62 : 86, x = nar ? w - r - 16 : r + 30, y = h - r - (nar ? 16 : 26), t0 = at(0), len = r * .86; g.fillStyle = 'rgba(4,14,30,.35)'; g.beginPath(); g.arc(x + 2, y + 5, r + 5, 0, TAU); g.fill(); g.fillStyle = '#f7f1e2'; g.beginPath(); g.arc(x, y, r + 4, 0, TAU); g.fill();
        g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = '#e9e1cf'; g.fillRect(x - r, y - r, r * 2, r * 2); g.setLineDash([5, 5]); g.strokeStyle = '#14375e'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#b23a24'; for (const q of [0, PI]){ g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * .46, q - t0, q); g.fill(); } g.strokeStyle = '#14375e'; g.lineWidth = nar ? 4 : 5; g.beginPath(); for (const q of [t0, -t0]){ const d = q > 0 ? 1 : -1, k = Math.min(r, r * .55 / Math.sin(Math.abs(q))); g.moveTo(x - d * Math.cos(q) * r, y - d * Math.sin(q) * r); g.lineTo(x + d * Math.cos(q) * k, y + d * Math.sin(q) * k); } g.stroke(); g.restore();
        const dv = Math.round(t0 / D2); deg.textContent = dv + '°'; deg.style.left = x + 'px'; deg.style.top = (y + r * .73) + 'px';
        const mv = Math.abs(hist[hp] - hist[(hp + 120) % 140]) > 1.3; say(mv ? (th > hist[(hp + 120) % 140] ? '角度を大きく：赤い中心が縮む' : '角度を小さく：赤い中心がふくらむ') : dv > 62 ? dv + '°：細い花びらの花' : dv > 49 ? dv + '°：先のとがった星' : dv > 39 ? dv + '°：角のゆるい星' : dv + '°：赤い中心が大きな花');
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

/* ---------- 4. 等高線の切り紙（シェーダー） ---------- 高さの表を1枚作り、「同じ高さで切った紙」を重ねて見せる。海面だけが動く */
const LAND = {   // 山：[横, 縦, 高さ, 幅, 奥行き, 向き]。長さは画面の高さが1
  wide:{ w:2.5, h:1, p:[[.435, .394, .769, .22, .115, .855], [.804, .71, .768, .162, .097, -.777], [1.29, .274, .962, .183, .159, -.363], [1.583, .71, .705, .116, .192, -.022], [2.122, .319, .793, .231, .107, -.58], [1.25, .5, .3, .9, .24, 0]] },
  tall:{ w:1, h:1.32, p:[[.334, .202, 1.005, .203, .167, .665], [.766, .474, .879, .138, .129, .064], [.384, .773, .739, .167, .145, -.48], [.853, .918, .87, .136, .107, .373], [.306, 1.027, 1.02, .143, .066, .228], [.5, .66, .12, .3, .5, 0]] } };
const landAt = (D, x, y) => { let s = -.16; for (const [a, b, h, u, v, r] of D.p){ const dx = x - a, dy = y - b, c = Math.cos(r), q = Math.sin(r), X = (dx * c + dy * q) / u, Y = (-dx * q + dy * c) / v; s += h * Math.exp(-.5 * (X * X + Y * Y)); } return s + .05 * noise(x * 5.3 + 3, y * 5.3 + 7) + .022 * noise(x * 11 + 1, y * 11); };
items.push({ name:'等高線の切り紙：峠が沈むと、島が1つふえる', en:'Contours Split at a Saddle', h:430, wide:true, tags:['シェーダー', '切り紙', '等高線', '地図'],
  desc:'同じ高さで切った紙を重ねて、海に浮かぶ山なみを作りました。海面が上がると、岸の線がだんだん細くなり、<b>いちばん低い峠が沈んだ瞬間に、1つの島が2つに切れます</b>。くぼ地が無ければ、水の上の「山の数 − 峠の数」が、いつでも島の数です。下の式が、その場で数えています。形が「つながる・切れる」瞬間は、地図、地区の区分け、しきい値で色分けする図の見せ場になります。',
  init:(el) => { let man = -99, want = .3, now = 0, inp = null, free = null;
    const off = MX.shade(el, `
      uniform sampler2D tH;
      float hh(vec2 q){ vec2 r = uTex, p = q / uSpan * r - .5, i = floor(p), f = p - i; f = f * f * (3. - 2. * f) * .35 + f * .65; return mix(mix(texture2D(tH, (i + .5) / r).r, texture2D(tH, (i + vec2(1.5, .5)) / r).r, f.x), mix(texture2D(tH, (i + vec2(.5, 1.5)) / r).r, texture2D(tH, (i + 1.5) / r).r, f.x), f.y); }
      // その高さは、下から何枚目の紙か。海の紙（深い・中・浅い）は海面といっしょに動く
      float lay(float h){ return h < uL - .17 ? 0. : h < uL - .07 ? 1. : h < uL ? 2. : 3.4 + floor(h / uStep) - floor(uL / uStep); }
      float n21(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(n21(i), n21(i + vec2(1., 0.)), f.x), mix(n21(i + vec2(0., 1.)), n21(i + 1.), f.x), f.y); }
      vec3 col(float h){
        if (h < uL - .17) return vec3(.055, .165, .275); if (h < uL - .07) return vec3(.075, .255, .375); if (h < uL) return vec3(.13, .40, .48);
        float k = clamp((floor(h / uStep) * uStep - .1) / .85, 0., 1.);
        vec3 a = vec3(.955, .905, .79), b = vec3(.91, .74, .49), c = vec3(.80, .47, .27), d = vec3(.56, .24, .18);
        return k < .33 ? mix(a, b, k * 3.) : k < .66 ? mix(b, c, k * 3. - 1.) : mix(c, d, min(1., k * 3. - 2.));
      }
      void mainImage(out vec4 o, in vec2 p){
        float px = uSpan.y / uRes.y; vec2 q = vec2(p.x, uRes.y - p.y) * px; float h = hh(q), z = lay(h), w = max(fwidth(h), 1e-4);
        // 紙のふちをなめらかに：1段下の紙の色と混ぜる
        float e = h < uL - .17 ? 1. : h < uL - .07 ? (h - uL + .17) / w : h < uL ? (h - uL + .07) / w : min((h - uL) / w, h - uL > w * 1.2 ? (fract(h / uStep) * uStep) / w : 9.);
        vec3 c = col(h), lo = col(h - w * (e + .6)); c = mix(lo, c, clamp(e, 0., 1.));
        // 影：光の来る左上へたどり、上の紙がせり出していれば暗くする
        float sh = 0.; vec2 dir = normalize(vec2(-.62, -.78)); float j = n21(p) * .5;
        for (int i = 0; i < 12; i++){ float d = (float(i) + .6 + j) * .0052; float up = lay(hh(q + dir * d)) - z; sh = max(sh, clamp((up * .0125 - d * .62) / .006, 0., 1.) * (1. - d * 7.)); }
        c *= mix(vec3(1.), vec3(.42, .40, .50), sh * .78);
        // 紙の切り口：光の当たる側だけ、細く明るい
        float lit = lay(hh(q + dir * px * 1.6 * uRes.y / 430. * .6)); c += (lit < z - .5 ? .16 : 0.) * vec3(1., .96, .88) * (h > uL ? 1. : .45);
        float f = vn(p * vec2(.35, .9)) * .5 + vn(p * vec2(1.7, .5) + 9.) * .3 + n21(floor(p)) * .2; c *= .945 + .11 * f;
        c *= 1.04 - .16 * length((q / uSpan - .5) * vec2(1.1, 1.));
        // 切れた・つながった所の輪
        if (uHit.z < 1.6){ float r = length(q - uHit.xy), R = .02 + .13 * (1. - exp(-uHit.z * 2.6)), a = 1. - uHit.z / 1.6; c = mix(c, vec3(1., .98, .93), smoothstep(.0052, .0028, abs(r - R)) * a); }
        o = vec4(c, 1.);
      }`,
      { dpr:2, uniforms:{ uL:.2, uStep:.085, uSpan:[2.5, 1], uTex:[640, 256], uHit:[0, 0, 9] }, still:5.4, cls:'mx-s-field-paper', label:'切り紙を重ねた山なみの島。海面が上がると、峠の所で島が切れて、1つが5つに分かれていく',
        setup:(S) => { const { T, U } = S, w = S.box.clientWidth, h = S.box.clientHeight, nar = w < 600, D0 = nar ? LAND.tall : LAND.wide, D = { ...D0 }, say = caption(S, '#fff6e2');
          // 画面の縦横比に合わせる（高さ1に対する幅）
          const sy = nar ? Math.max(D.h * h / (h - 108), D.w * 1.09 * h / w) : Math.max(D.h * 1.1, D.w * 1.07 * h / w), sx = sy * w / h, dx = (D.w - sx) / 2, dy = (D.h - sy) * (nar ? .63 : .5); U.uSpan.value.set(sx, sy); const nx = 640, ny = Math.round(nx * sy / sx); U.uTex.value.set(nx, ny);
          const A = new Float32Array(nx * ny), F = new Uint16Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++){ const v = landAt(D, dx + (i + .5) / nx * sx, dy + (j + .5) / ny * sy); A[j * nx + i] = v; F[j * nx + i] = T.DataUtils.toHalfFloat(v); }
          const tex = new T.DataTexture(F, nx, ny, T.RedFormat, T.HalfFloatType); tex.minFilter = tex.magFilter = T.NearestFilter; tex.needsUpdate = true; U.tH = { value:tex }; free = () => tex.dispose();
          // 山と峠をさがす：まわり8つと比べて、高い・低いが何回入れかわるか（0回＝山、4回＝峠）
          const RN = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([a, b]) => [a * 3, b * 3]), pk = [], pq = [];
          for (let j = 4; j < ny - 4; j++) for (let i = 4; i < nx - 4; i++){ const v = A[j * nx + i]; if (v < .1) continue; let c = 0, was = A[(j + RN[7][1]) * nx + i + RN[7][0]] > v, one = was; for (const [a, b] of RN){ const q = A[(j + b) * nx + i + a] > v; if (q !== was) c++; was = q; } if (c && c < 4 || !c && one) continue; const L = c ? pq : pk, x = (i + .5) / nx * sx, y = (j + .5) / ny * sy, o = L.find(o => Math.hypot(o.x - x, o.y - y) < .07); if (!o) L.push({ x, y, v, n:1, X:x, Y:y, V:v }); else { o.n++; o.X += x; o.Y += y; o.V += v; o.v = c ? o.V / o.n : Math.max(o.v, v); if (c){ o.x = o.X / o.n; o.y = o.Y / o.n; } else if (v === o.v){ o.x = x; o.y = y; } } }
          const ps = pq.filter(o => !pk.some(k => Math.hypot(k.x - o.x, k.y - o.y) < .06));      // 山のすぐ上の見まちがいを外す
          const px = h / sy, box = document.createElement('div'); box.className = 'mx-s-field-marks'; box.setAttribute('aria-hidden', 'true'); box.innerHTML = '<svg></svg><p class="mx-s-field-sum"><span>山 <b></b></span><i>−</i><span>峠 <b></b></span><i>＝</i><span>島 <b></b></span></p>'; S.box.append(box); const svg = box.firstChild, nb = box.querySelectorAll('b');
          svg.innerHTML = pk.map(o => `<path d="M${o.x * px} ${o.y * px - 7}l7 12h-14z"/>`).join('') + ps.map(o => `<g transform="translate(${o.x * px} ${o.y * px})"><path d="M-7 -5q7 5 14 0M-7 5q7 -5 14 0"/></g>`).join(''); const mk = [...svg.children], LV = [...ps].map(o => o.v).sort((a, b) => a - b), top = LV[LV.length - 1];
          // 海面の台本：峠の高さに近づくと、ゆっくりになる
          const lo = .26, hi = top + .07, seq = []; { let L = lo; while (L < hi){ const d = Math.min(...LV.map(v => Math.abs(v - L))); L += (.024 + .1 * sm(.0, .045, d)) / 60; seq.push(L); } for (let i = 0; i < 90; i++) seq.push(hi); while (L > lo){ const d = Math.min(...LV.map(v => Math.abs(v - L))); L -= (.05 + .16 * sm(.0, .045, d)) / 60; seq.push(L); } for (let i = 0; i < 30; i++) seq.push(lo); }
          let L = seq[0], prev = L, hit = 9, msg = '海面が上がっていく', hold = 0, cnt = -1, back = 0;
          const N = (v) => { const a = pk.filter(o => o.v > v).length, b = ps.filter(o => o.v > v).length; return [a, b, a - b]; };
          S.sim = (dt, t) => { now = t; const hand = t - man < 7, goal = seq[Math.floor(t * 60) % seq.length]; if (hand){ L = damp(L, want, 5, dt); back = 1; } else if (back){ L = damp(L, goal, 3, dt); if (Math.abs(L - goal) < .01) back = 0; } else L = goal;
            for (const o of ps) if ((o.v - L) * (o.v - prev) < 0 || o.v === L){ U.uHit.value.set(o.x, o.y, 0); hit = 0; { const k = N(L)[2]; msg = L > prev ? `峠が沈んだ。島は${k}つになる` : `峠が出た。島は${k}つにつながる`; }; hold = 1.5; }
            hold -= dt; if (hold <= 0){ const c = Math.min(...LV.map(v => L > prev + 1e-6 && v > L ? v - L : L < prev - 1e-6 && v < L ? L - v : 9)); msg = c < .045 ? (L > prev ? '岸の線が、峠でくびれる' : '峠が、もうすぐ顔を出す') : Math.abs(L - prev) < 1e-6 ? (L > .5 ? '山だけが、島になって残る' : '全部つながって、1つの島') : L > prev ? '海面が上がっていく' : '海面が下がっていく'; }
            hit += dt; U.uHit.value.z = hit; prev = L; U.uL.value = L; say(msg); const k = N(L), key = k[0] * 100 + k[1]; if (key !== cnt){ cnt = key; k.forEach((v, i) => nb[i].textContent = v); mk.forEach((m, i) => m.setAttribute('class', (i < pk.length ? pk[i].v : ps[i - pk.length].v) > L ? 'on' : '')); }
            const s = Math.round(L * 100); if (inp && !hand && +inp.value !== s){ inp.value = s; inp.nextElementSibling.textContent = s + 'm'; } };
          S.sim(0, 0);
        } });
    MX.panel(el, [['l', '海面の高さ', 15, 85, 1, 26, v => v + 'm']], (st) => { want = st.l / 100; man = now; }); inp = el.querySelector('.mx-ctl input');
    return () => { off(); if (free) free(); }; },
  recipe:[['紙の段', '高さ8.5ごとに1枚。海は「深い・中・浅い」の3枚で、海面といっしょに動く'], ['海面', '高さ26 → 63 を約7秒で上がり、1.5秒止まって、約4秒で26へ戻る。つまみでは15〜85まで動かせる'], ['タメ', '峠の高さに近づくと、速さを約5分の1に落とす'], ['切れる順番', '低い峠から1つずつ。島は 1 → 2 → 3 → 4 → 5'], ['数え方', '山は、まわりが全部低い所。峠は、まわりを1周すると高い・低いが4回入れかわる所'], ['色', '海 #0e2a46・#134160・#216679、陸は生成り #f4e7c9 → 赤茶 #8f3d2e']],
  reduce:'島が4つに切れて、最後の峠がくびれている1枚で止めます。',
  prompt:`等高線で切った色紙を重ねた立体地図で、海面が上がると島が切れていく見本を、WebGL のシェーダー1枚で作ってください。上から見た図、光は左上。
・地形：高さの表を1枚（640×275くらい）作ってテクスチャにする。なだらかな山を5つ、向きと細長さを変えて置き、低い尾根でつなぐ。くぼ地は作らない。山と山のあいだの峠は、高さを1つずつ変える（34・42・49・56くらい）。
・紙：高さ8.5ごとに1段。段の色は、下から生成り #f4e7c9 → 山吹 → 赤茶 #8f3d2e。海は深い所から #0e2a46・#134160・#216679 の3枚で、海面の高さといっしょに形が変わる。
・影：それぞれの点から光の来る左上へ少しずつたどり、上の段の紙がせり出していれば暗くする。段が高いほど影を長く。光の当たる切り口には、細い明るい線を入れる。紙の繊維のざらつきも少し。
・動き：海面を26から63まで約7秒で上げ、1.5秒止め、約4秒で26へ戻す。いちばん大事なのは、岸の線が峠でくびれて切れる瞬間。海面が峠の高さに近づいたら、速さを5分の1に落とし、切れた所に白い輪を1つ広げる。
・山に小さな白い三角、峠に )( の印。沈んだら消す。
・左下に「山 5 − 峠 2 ＝ 島 3」の式を大きく出し、その場で数えた値を入れる。くぼ地が無い地形では、この式がいつも成り立つ。
・下に「海面の高さ」のつまみ。スマホの幅では、山を縦に並べた別の地形を使い、式は下に置く。`,
  code:`// 紙が何枚目か。海の3枚は海面 L といっしょに動き、陸の段は動かない
float layer(float h){
  return h < L - .17 ? 0. : h < L - .07 ? 1. : h < L ? 2.
       : 3.4 + floor(h / STEP) - floor(L / STEP);
}
// 影：光の来る方へ少しずつ進み、上の紙がせり出しているかを見る
for (int i = 0; i < 12; i++){
  float d = (float(i) + .6) * .005;
  float up = layer(height(p + toLight * d)) - layer(height(p));
  shade = max(shade, clamp((up * .0125 - d * .62) / .006, 0., 1.));
}` });

/* ---------- 5. 台風と風向（2D・黄色いポスター） ---------- 風＝中心のまわりを回る流れ＋中心へ吸いこむ流れ＋台風を運ぶ流れ。北が上 */
items.push({ name:'台風の風：右と左で、風の回る向きが逆', en:'Veering and Backing Winds', h:430, wide:true, tags:['2D', '風', '流れの線', '地図'],
  desc:'台風が2つの観測点のあいだを北へ通りぬけます。進む向きの右にある点では、風の吹いてくる向きが<b>東寄り → 南 → 西寄りと時計回り</b>に、左の点では<b>東寄り → 北 → 西と反時計回り</b>に変わります。丸い目もりの中の矢印は、風上から真ん中へ吹きこむ向き。外の太い弧は、<b>その風上が動いてきた道すじ</b>で、弧の先がいまの風上です。右側は、台風自身の風と台風を運ぶ風が同じ向きに重なるので、風も強くなります。たくさんの細い線が流れて場の形を見せる描き方は、風・人の流れ・お金の流れの図に使えます。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h } = S, nar = w < 600, q = nar ? .66 : 1, INK = '#22302c', BG = '#ecb93f', R0 = 44 * q, VM = 250 * q, SPD = nar ? 66 : 80, GAP = nar ? 720 : 820, say = caption(S, INK), R = rng(8);
    const X0 = w * .5, bend = (y) => X0 + (nar ? 8 : 24) * Math.sin((h * .5 - y) / h * 1.5);                       // 台風の道
    const pos = (t, k) => { const y = h * .86 - mod(t * SPD, GAP) + k * GAP; return [bend(y), y]; };
    const TN = 960, TT = new Float32Array(TN + 1), TNR = new Float32Array(TN + 1); for (let i = 0; i <= TN; i++){ const r = i / 2, s = r / R0, V = VM * 2.1 * s / Math.pow(1 + s * s, .84) * .62 * (1 - sm(nar ? 220 : 270, nar ? 400 : 480, r)), a = .36 * sm(.6, 2.2, s); TT[i] = V * Math.cos(a); TNR[i] = V * Math.sin(a); }      // 中心からの距離ごとの風を、先に表にしておく
    const out = [0, 0], C = [[0, 0], [0, 0], [0, 0]], wind = (x, y) => { let u = 0, v = 0, near = 1e9; for (const c of C){ const dx = x - c[0], dy = y - c[1], r = Math.sqrt(dx * dx + dy * dy) + .01; if (r < near) near = r; if (r >= 480) continue;
        const i = (r * 2 + .5) | 0, vt = TT[i] / r, vn = TNR[i] / r, V = Math.sqrt(TT[i] * TT[i] + TNR[i] * TNR[i]);      // 反時計回り（画面は下が＋）
        u += vt * dy - vn * dx; v += -vt * dx - vn * dy - SPD * .66 * V / VM; } out[0] = u; out[1] = v; return near; };
    const N = nar ? 380 : 680, TL = 10, px = new Float32Array(N * TL), py = new Float32Array(N * TL), age = new Float32Array(N), life = new Float32Array(N), sp = new Float32Array(N); let hd = 0, tick = 0;
    const born = (i) => { const x = R() * (w + 80) - 40, y = R() * (h + 80) - 40; for (let k = 0; k < TL; k++){ px[i * TL + k] = x; py[i * TL + k] = y; } age[i] = 0; life[i] = 1.2 + R() * 2.2; };
    for (let i = 0; i < N; i++){ born(i); age[i] = R() * 2; }
    const dy0 = nar ? h * .53 : h * .52, st = [{ x:nar ? Math.max(w * .17, 56) : w * .345, y:dy0, col:'#1f5fa8', side:'左' }, { x:nar ? w - Math.max(w * .17, 56) : w * .655, y:dy0, col:'#c8321f', side:'右' }]; for (const s of st){ s.a = null; s.a0 = 0; s.v = 0; }
    const NM = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'], name = (a) => NM[mod(Math.round(a / (PI / 4)), 8)];
    let run = 0;
    S.sim = (dt, t) => { for (let k = 0; k < 3; k++) C[k] = pos(t, k - 1);
      const p = mod(t * SPD, GAP), mid = h * .34 + GAP / 2; run = p;
      for (const s of st){ wind(s.x, s.y); const a = Math.atan2(-out[0], out[1]); s.v = Math.hypot(out[0], out[1]) / VM * 40;       // 吹いてくる向き。北＝0、時計回り
        if (s.a === null) s.a = s.a0 = a; else s.a += mod(a - s.a + PI, TAU) - PI; if (p > mid - 20 && p < mid + SPD * 1.5) s.a0 = damp(s.a0, s.a, 7, dt); }
      tick++; const rec = tick % 3 === 0; if (rec) hd = (hd + 1) % TL;
      for (let i = 0; i < N; i++){ age[i] += dt; const o = i * TL, k = rec ? (hd + TL - 1) % TL : hd, x = px[o + k], y = py[o + k], near = wind(x, y); if (age[i] > life[i] || near < R0 * .42 || x < -60 || x > w + 60 || y < -60 || y > h + 60){ born(i); continue; } px[o + hd] = x + out[0] * dt; py[o + hd] = y + out[1] * dt; sp[i] = Math.hypot(out[0], out[1]); } };
    for (let i = 0; i < 280; i++) S.sim(1 / 60, i / 60 - 280 / 60 + GAP / SPD);
    const bg = sprite(w, h, S.dpr, (c) => { c.fillStyle = BG; c.fillRect(0, 0, w, h); const r = rng(3); c.globalAlpha = .06; for (let i = 0; i < w * h / 160; i++){ c.fillStyle = r() < .5 ? '#7a4a00' : '#fff3c4'; c.fillRect(r() * w, r() * h, 1.3, 1.3); } c.globalAlpha = 1; c.strokeStyle = 'rgba(110,66,0,.22)'; c.lineWidth = 1; const u = nar ? 74 : 108; for (let x = (w / 2) % u; x < w; x += u){ c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = (h / 2) % u; y < h; y += u){ c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } });
    const arrow = (x, y, a, L, lw, col) => { const dx = Math.sin(a), dy = -Math.cos(a), hx = x - dx * L, hy = y - dy * L, tx = x + dx * L, ty = y + dy * L, n = lw * 2.3; g.strokeStyle = g.fillStyle = col; g.lineWidth = lw; g.lineCap = 'butt'; g.beginPath(); g.moveTo(tx, ty); g.lineTo(hx + dx * n, hy + dy * n); g.stroke(); g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + dx * n * 1.5 - dy * n * .85, hy + dy * n * 1.5 + dx * n * .85); g.lineTo(hx + dx * n * 1.5 + dy * n * .85, hy + dy * n * 1.5 - dx * n * .85); g.fill(); };
    S.frame = (dt, t) => {
      g.drawImage(bg, 0, 0, w, h);
      const B = [new Path2D(), new Path2D(), new Path2D(), new Path2D()]; for (let i = 0; i < N; i++){ const s = sp[i] / VM, b = B[s > .82 ? 3 : s > .55 ? 2 : s > .28 ? 1 : 0], o = i * TL, fade = Math.min(1, age[i] * 3, (life[i] - age[i]) * 3), n = Math.max(2, Math.round(TL * fade)); for (let k = 0; k < n; k++){ const j = o + (hd - k + TL) % TL; k ? b.lineTo(px[j], py[j]) : b.moveTo(px[j], py[j]); } }
      g.lineJoin = 'bevel'; g.lineCap = 'butt'; g.strokeStyle = INK; [.7, 1.1, 1.9].forEach((lw, i) => { g.globalAlpha = [.45, .72, .95][i]; g.lineWidth = lw * (nar ? .85 : 1); g.stroke(B[i]); }); g.globalAlpha = 1; g.strokeStyle = '#fff7dd'; g.lineWidth = nar ? 2 : 2.7; g.stroke(B[3]);
      // 通り道と目
      g.setLineDash([2, 9]); g.lineWidth = 3; g.strokeStyle = 'rgba(34,48,44,.55)'; g.beginPath(); for (let y = h + 10; y > -10; y -= 10) y > h ? g.moveTo(bend(y), y) : g.lineTo(bend(y), y); g.stroke(); g.setLineDash([]);
      for (const c of C) if (c[1] > -80 && c[1] < h + 80){ g.fillStyle = INK; g.beginPath(); g.arc(c[0], c[1], R0 * .36, 0, TAU); g.fill(); g.fillStyle = BG; g.beginPath(); g.arc(c[0], c[1], R0 * .17, 0, TAU); g.fill(); }
      const r = nar ? 35 : 62;
      for (const s of st){ g.fillStyle = 'rgba(60,34,0,.28)'; g.beginPath(); g.arc(s.x + 2, s.y + 5, r + 13 * q, 0, TAU); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(s.x, s.y, r + 12 * q, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(34,48,44,.16)'; g.lineWidth = 9 * q; g.beginPath(); g.arc(s.x, s.y, r + 4 * q, 0, TAU); g.stroke();
        const seen = sm(2.5, 5, s.v); if (seen > 0){ const a0 = s.a0 - PI / 2, a1 = s.a - PI / 2, rr = r + 4 * q; g.globalAlpha = seen; g.strokeStyle = g.fillStyle = s.col; g.lineWidth = 9 * q; g.beginPath(); g.arc(s.x, s.y, rr, a0, a1, a1 < a0); g.stroke(); g.strokeStyle = '#fffaf0'; g.lineWidth = 2; g.beginPath(); g.arc(s.x + Math.cos(a1) * rr, s.y + Math.sin(a1) * rr, 8.5 * q + 1, 0, TAU); g.fill(); g.stroke(); g.globalAlpha = 1; }      // 弧の先の丸が、いまの風上
        g.fillStyle = INK; g.font = `700 ${nar ? 12 : 13}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; [['北', 0], ['東', 1], ['南', 2], ['西', 3]].forEach(([c, i]) => { const a = i * PI / 2, k = r - (nar ? 9 : 12); g.fillText(c, s.x + Math.sin(a) * k, s.y - Math.cos(a) * k); });
        const f = clamp(s.v / 34, .3, 1), calm = s.v < 3; if (!calm){ const a = s.a, r0 = r - 7 * q, r1 = -r * (.1 + .16 * f), L = (r0 - r1) / 2, m = (r0 + r1) / 2; arrow(s.x + Math.sin(a) * m, s.y - Math.cos(a) * m, a, L, (3 + 6 * f) * q, s.col); }      // 風上のふちから、真ん中へ吹きこむ
        g.font = `900 ${nar ? 13 : 16}px ${FONT}`; const a = calm ? `${s.side}：ほぼ無風` : `${s.side}：${name(s.a)}の風`, b = `${Math.round(s.v)}m/s`, y1 = s.y + r + (nar ? 28 : 36), W = Math.max(g.measureText(a).width, g.measureText(b).width) + 14, H = nar ? 38 : 46; g.fillStyle = '#fffaf0'; g.fillRect(s.x - W / 2, y1 - H * .28, W, H); g.fillStyle = s.col; g.fillText(a, s.x, y1); g.fillStyle = INK; g.fillText(b, s.x, y1 + (nar ? 17 : 21)); }
      { const s = '弧の先の丸＝いまの風上（風が来る方）', y = h - (nar ? 16 : 20); g.font = `700 ${nar ? 12 : 14}px ${FONT}`; const tw = g.measureText(s).width; g.fillStyle = BG; g.fillRect(w / 2 - tw / 2 - 7, y - 11, tw + 14, 22); g.fillStyle = INK; g.fillText(s, w / 2, y); }
      g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      const [L, Q] = st, dl = L.a - L.a0, dr = Q.a - Q.a0, cy = C.reduce((a, c) => Math.abs(c[1] - dy0) < Math.abs(a - dy0) ? c[1] : a, 1e9);
      say(L.v < 7 && Q.v < 8 ? (cy > dy0 ? '次の台風が、南から近づいてくる' : '台風が遠ざかって、風が弱まる') : dr > 1.9 && dl < -1.9 ? '同じ台風なのに、回る向きは逆' : Math.abs(cy - dy0) < 46 ? '真横を通る時、右の風がいちばん強い' : dr > .5 && dl < -.5 ? '右は時計回り、左は反時計回り' : '台風が、2つの点のあいだを北へ進む');
    }; },
    { still:4.4, cls:'mx-s-field-wind', bg:'#ecb93f', label:'黄色い地図の上を台風が北へ通りぬける。右の観測点では風の来る向きが時計回りに、左では反時計回りに変わる' }),
  recipe:[['台風の速さ', '毎秒80pxで北へ。約10秒ごとに次が来る（スマホの幅では66px）'], ['風の形', '中心から約53px（目の壁。スマホの幅では約35px）でいちばん強く、内も外も弱い。480pxより外は無風'], ['吸いこみ', '回る向きより約20度だけ内がわへ。目の近くでは0度'], ['左右の差', '台風を運ぶ風を足すので、真横を通る時に右 約26m/s・左 約17m/s（見本用の値）'], ['風の線', '680本（スマホの幅では380本）。1本は過去0.5秒の道すじ。寿命は1.2〜3.4秒'], ['色', '地 #ecb93f、線 #22302c、いちばん強い風だけ #fff7dd、右 #c8321f、左 #1f5fa8']],
  reduce:'台風が真横を通りすぎた直後、2つの弧が反対へのびている1枚で止めます。',
  prompt:`台風が2つの観測点のあいだを通りぬける「風の地図」を、Canvas 2D で作ってください。1960年代の印刷ポスターのような、黄色い地 #ecb93f に濃い緑黒 #22302c の線。北が上。
・風の計算：中心からの距離を r として、s = r÷44。強さは s ÷ (1+s²)^0.84 に比例（r が約53pxの「目の壁」でいちばん強くなる）。向きは「反時計回り」に、内がわへ約20度かたむける。これに、台風の進む向き（北）の風を、強さに応じて少し足す。
・風の線：680個の点を風に流し、それぞれ過去0.5秒の道すじを1本の線で描く。弱い所は細く薄く（0.7px）、強い所は太く（1.9px）、いちばん強い所だけクリーム色 #fff7dd の2.7px。寿命は1.2〜3.4秒で、消えたら別の場所から生まれる。
・台風は真ん中を下から上へ、毎秒80px。目は小さな輪で描き、通り道は点線。0秒から画面に入っていること。
・いちばん見せたい物：左右150pxずつ離した、2つの丸い風向計（半径62px）。中の矢印は、風上のふちから真ん中へ吹きこむ形にし、強いほど太く長い。外の輪には、風上（風が来る方）が変わってきた道すじを太い弧でのこし、弧の先に丸を置いて、矢印の根元とそろえる。下に「弧の先の丸＝いまの風上」と一言そえる。風が3m/sより弱い時は「ほぼ無風」にして矢印を消す。右（赤 #c8321f）は時計回り、左（青 #1f5fa8）は反時計回りにのびる。
・風向計の下に「右：南の風 26m/s」のように、16方位ではなく8方位の言葉と強さを出す。右のほうが強くなる。
・台風が遠ざかったら弧を縮めて消し、次の台風で始めからのばす。左上に、いま起きていることを1行。風が弱い時は、いちばん近い台風が北にあれば「遠ざかる」、南にあれば「近づいてくる」と分ける。
・スマホの幅では、風向計を左右の端に寄せ、線を380本にする。`,
  code:`// 場所 (x, y) の風。c は台風の中心、R = 44（いちばん強いのは r が約 1.21R の所）
const dx = x - c.x, dy = y - c.y, r = Math.hypot(dx, dy), s = r / R;
const V = Vmax * 1.3 * s / (1 + s * s) ** .84;
const a = .36 * smoothstep(.6, 2.2, s);              // 内がわへのかたむき
const around = [dy / r, -dx / r], inward = [-dx / r, -dy / r];   // 反時計回り（画面は下が＋）
u = V * (Math.cos(a) * around[0] + Math.sin(a) * inward[0]);
v = V * (Math.cos(a) * around[1] + Math.sin(a) * inward[1]) - carry * V / Vmax; // 運ぶ風（北へ）
const from = Math.atan2(-u, v);                      // 吹いてくる向き。北=0、時計回り` });

/* ---------- 6. 雲の渦の列（シェーダー・衛星から見た海） ---------- 流れの向きに s、横に c。画面の短い辺が1 */
items.push({ name:'島の風下にできる、雲の渦の列', en:'Kármán Vortex Street', h:430, wide:true, tags:['シェーダー', '雲', '渦', '衛星写真'],
  desc:'風が高い島にぶつかると、後ろで風が左右交互に巻きこみ、<b>回る向きが1つおきに逆の渦</b>が列になって流れていきます。人工衛星から見ると、うすい雲がその渦に巻かれて、うずまき模様の列になります。見本の海は、雲1つずつではなく「風に運ばれた空気がどこから来たか」を計算して、雲の模様を貼っています。1つのじゃま物が、離れた所まで規則正しい模様を残す動きは、背景の長い映像や、待ち時間の画面に向きます。',
  init:(el) => fieldView(el, (S) => {
    const { T, w, h } = S, nar = w < 600, unit = Math.min(w, h), LS = (nar ? h : w) / unit, NX = Math.round(230 * LS), NY = 230, U0 = .17, PER = 4.6, UC = .8 * U0, SP = UC * PER, HH = .281 * SP, X0 = nar ? .37 : .42, A = nar ? .1 : .095, K = 12, say = caption(S, '#fff');
    const VX = [...Array(K)].map(() => new T.Vector4()), VR = new Float32Array(K).fill(.1), common = `uniform vec4 uV[${K}]; uniform float uRc[${K}]; uniform float uL;
      float n21(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(n21(i), n21(i + vec2(1., 0.)), f.x), mix(n21(i + vec2(0., 1.)), n21(i + 1.), f.x), f.y); }
      float isle(vec2 p){ vec2 d = p - vec2(${X0.toFixed(3)}, .5); float a = atan(d.y, d.x); return length(d * vec2(1., .92)) / (${A.toFixed(3)} * (1. + .13 * sin(a * 2. + 1.) + .09 * sin(a * 3. + 2.6) + .05 * sin(a * 7.))); }`;
    // 風：島をよける流れ ＋ 島の後ろの弱い所 ＋ 流れていく渦
    const wind = `vec2 wind(vec2 p){ vec2 d = p - vec2(${X0.toFixed(3)}, .5); float r2 = max(dot(d, d), ${(A * A).toFixed(4)}), a2 = ${(A * A).toFixed(4)}; vec2 u = ${U0.toFixed(3)} * vec2(1. - a2 * (d.x * d.x - d.y * d.y) / (r2 * r2), -2. * a2 * d.x * d.y / (r2 * r2));
      u.x -= ${(U0 * .72).toFixed(3)} * exp(-d.y * d.y / .0075) * smoothstep(-.02, .1, d.x) * exp(-max(d.x, 0.) * 2.2);
      for (int i = 0; i < ${K}; i++){ vec2 q = p - uV[i].xy; float r = dot(q, q) + 1e-5; u += uV[i].z * (1. - exp(-r / (uRc[i] * uRc[i]))) / r * vec2(-q.y, q.x); } return u; }`;
    let a = S.buf(NX, NY), b = S.buf(NX, NY); const uA = { value:a.texture }, uDt = { value:1 / 30 }, uV = { value:VX }, uRc = { value:VR }, uL = { value:LS }, uT = { value:0 };
    // xy：その空気が、風だけならどこにあったはずか（ずれの分）　z：島の後ろから出た、雲の無い空気
    const step = S.prog(common + wind + `uniform sampler2D tA; uniform float uDt; void main(){ vec2 p = vUv * vec2(uL, 1.); vec2 v = wind(p), m = p - v * uDt * .5; v = wind(m); vec2 q = p - v * uDt; vec4 s = texture2D(tA, q / vec2(uL, 1.));
      vec2 lab = q + s.xy + vec2(${U0.toFixed(3)} * uDt, 0.) - p; float t = s.z * (1. - uDt * .045); if (q.x < .004){ lab = vec2(0.); t = 0.; } float is = isle(p); t = max(t, smoothstep(1.12, .92, is)); lab *= mix(1., .9, smoothstep(1., .8, is)); gl_FragColor = vec4(lab, t, 1.); }`, { tA:uA, uDt, uV, uRc, uL });
    const view = S.prog(common + `uniform sampler2D tA; uniform float uT, uRot; uniform vec2 uPx;
      float puffs(vec2 q){ vec2 a = mat2(.8, -.6, .6, .8) * q, b = mat2(.31, .95, -.95, .31) * q; return vn(q * 24.) * .36 + vn(a * 43. + 7.) * .32 + vn(b * 86. + 3.) * .2 + vn(a * 150.) * .12; }
      vec2 lab(vec2 uv){ return uv * vec2(uL, 1.) + texture2D(tA, uv).xy; }
      void main(){ vec2 uv = uRot > .5 ? vec2(1. - vUv.y, vUv.x) : vUv; vec2 p = uv * vec2(uL, 1.); vec4 s = texture2D(tA, uv); vec2 q = p + s.xy - vec2(${U0.toFixed(3)} * uT, 0.);
        vec2 ex = vec2(.006 / uL, 0.), ey = vec2(0., .006); float st = max(length(lab(uv + ex) - lab(uv - ex)), length(lab(uv + ey) - lab(uv - ey))) / .012, keep = 1. / (1. + pow(max(st - 1., 0.), 2.) * .22);      // 引きのばされた所ほど、細かい粒を消す
        float big = vn(q * 2.6 + 4.) * .6 + vn(q * 6.3 + 9.) * .4, mid = vn(q * 13. + 2.), f0 = puffs(q), f1 = puffs(q + vec2(-.007, .005));
        float clear = smoothstep(.08, .7, s.z), d = .60 + (f0 - .5) * 1.25 * keep + (mid - .5) * .42 * mix(.5, 1., keep) + (big - .5) * 1.05 - clear * 1.05; d = clamp(d, 0., 1.);
        float dens = smoothstep(.06, .84, d), lit = clamp((f0 - f1) * 1.5 * keep, -.24, .24);
        vec3 sea = mix(vec3(.018, .075, .135), vec3(.03, .135, .20), vn(p * 1.6 + 3.)) + .012 * vn(p * 160.); float gl = exp(-pow(length((p - vec2(uL * .82, .9)) * vec2(.7, 1.)), 2.) * 2.6); sea += vec3(.10, .13, .13) * gl * .55;
        vec3 cl = mix(vec3(.50, .60, .69), vec3(.985, .975, .945), smoothstep(.15, 1., dens)) + lit; vec3 c = mix(sea, cl, dens * .96); c *= 1. - .25 * (1. - dens) * smoothstep(.0, .1, dens);
        // 島：緑のふもと、茶色の尾根、上に雪
        float is = isle(p) + (vn(p * 62.) - .5) * .20 + (vn(p * 140.) - .5) * .09; c *= 1. - .30 * smoothstep(1.3, .85, isle(p - vec2(.014, -.010))) * smoothstep(.95, 1.05, is); if (is < 1.14){ vec2 e = vec2(.004, 0.); vec2 z = p * 26.; float k = 1. - is, m0 = k + (vn(z) - .5) * .5 + (vn(z * 2.7) - .5) * .25, m1 = 1. - isle(p + vec2(-.004, .003)) + (vn(z + vec2(-.104, .078)) - .5) * .5 + (vn((z + vec2(-.104, .078)) * 2.7) - .5) * .25; float li = clamp((m0 - m1) * 9., -1., 1.);
          vec3 land = mix(vec3(.12, .20, .10), vec3(.36, .27, .17), smoothstep(.12, .5, m0)); land = mix(land, vec3(.95, .96, .97), smoothstep(.66, .8, m0)); land *= .92 + .55 * li; float in1 = smoothstep(1.02, .98, is); c = mix(c, land, in1 * (1. - dens * .3)); vec2 y = p - vec2(uT * .02, 0.); float cv = smoothstep(.50, .74, vn(y * 30.) * .6 + vn(y * 64. + 5.) * .4) * smoothstep(.5, 1., is) * smoothstep(.03, -.05, p.x - ${X0.toFixed(3)}); c = mix(c, vec3(.90, .92, .92), cv * .85); }      // 風上の岸に、ちぎれ雲がかかる
        c *= 1. - .3 * pow(length((vUv - .5) * vec2(1.05, 1.)), 2.4); c *= 1. - .66 * smoothstep(.24, .04, 1. - vUv.y) * smoothstep(.8, .3, vUv.x) - .5 * smoothstep(.16, .02, vUv.y) * smoothstep(.36, .1, vUv.x * uRot * .4 + vUv.x * (1. - uRot)); gl_FragColor = vec4(c, 1.); }`, { tA:uA, uV, uRc, uL, uT, uRot:{ value:nar ? 1 : 0 }, uPx:{ value:new T.Vector2(unit, 1) } });
    S.show(view);
    // 渦：半周期ごとに、上・下・上…とはがれる。はがれるまでは島のすぐ後ろで育つ
    const vort = (t) => { const k0 = Math.floor(t / (PER / 2)); let n = 0; for (let j = 0; j < K; j++){ const k = k0 + 1 - j, tb = k * PER / 2, ag = t - tb + PER * .5, up = mod(k, 2) === 0 ? 1 : -1, g = sm(0, PER * .75, ag), run = Math.max(0, ag - PER * .3), x = X0 + A * 1.25 + UC * run * (.75 + .25 * sm(0, 2.5, run)), y = .5 + up * lerp(A * .62, HH / 2, sm(0, 3, run)); VX[j].set(x, y, ag <= 0 ? 0 : -up * .0165 * g * Math.exp(-run * .035), up); VR[j] = .052 + .0055 * run; VX[j].age = ag; } return k0; };
    let tm = 60, odd = 0; const go = (dt) => { tm += dt; vort(tm); uDt.value = dt; uA.value = a.texture; S.run(step, b); [a, b] = [b, a]; uA.value = a.texture; };
    S.run(S.prog('void main(){ gl_FragColor = vec4(0.); }', {}), a); for (let i = 0; i < 260; i++) go(1 / 17);
    S.sim = (dt) => { odd += dt; if (odd > 1 / 31){ go(odd); odd = 0; } };
    S.frame = () => { uT.value = tm; const f = VX.filter(v => v.age > PER * .46).sort((x, y) => x.age - y.age)[0]; say(!f ? '' : f.w > 0 ? (nar ? '右に、時計回りの渦' : '上がわで、時計回りの渦がはがれる') : (nar ? '左に、反時計回りの渦' : '下がわで、反時計回りの渦がはがれる')); };
    S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); c.lineCap = 'round';
      for (const v of VX){ const o = sm(PER * .34, PER * .5, v.age) * (1 - sm(PER * 1.15, PER * 1.5, v.age)); if (o <= 0) continue; const x = nar ? v.y * unit : v.x * unit, y = nar ? v.x * unit : (1 - v.y) * unit, r = unit * .083, dir = v.w > 0 ? 1 : -1, a0 = v.age * 1.5 * dir, a1 = a0 + dir * 4.2; c.globalAlpha = o; c.strokeStyle = c.fillStyle = v.w > 0 ? '#ffae2b' : '#6fe0ff'; c.lineWidth = 3; c.shadowColor = 'rgba(0,14,28,.8)'; c.shadowBlur = 3; c.beginPath(); c.arc(x, y, r, a0, a1, dir < 0); c.stroke(); const ex = x + Math.cos(a1) * r, ey = y + Math.sin(a1) * r, ux = -Math.sin(a1) * dir, uy = Math.cos(a1) * dir; c.beginPath(); c.moveTo(ex + ux * 11, ey + uy * 11); c.lineTo(ex - uy * 6.5, ey + ux * 6.5); c.lineTo(ex + uy * 6.5, ey - ux * 6.5); c.fill(); }
      c.globalAlpha = 1; c.shadowBlur = 0; c.fillStyle = '#fff'; c.font = `700 12px ${FONT}`; const L = unit * A * 2, bx = nar ? 14 : 24, by = h - 20; c.fillRect(bx, by, L, 2.5); c.fillRect(bx, by - 5, 2, 8); c.fillRect(bx + L - 2, by - 5, 2, 8); c.fillText('15km　1秒＝約20分', bx, by - 11); c.restore(); };
  }, { still:.5, cls:'mx-s-field-cloud', bg:'#0a2233', label:'人工衛星から見た海。小さな島の風下に、うすい雲が左右交互に巻いた渦の列ができて流れていく' }),
  recipe:[['風', '左から右へ、毎秒73px（画面の高さの17%）。スマホの幅では上から下へ'], ['渦のはがれ方', '2.3秒ごとに、上・下・上…と交互。上は時計回り、下は反時計回り'], ['渦の並び', '同じ側の間隔は約270px、上下の列の幅はその0.28倍（安定して続く並び方）'], ['渦の育ち方', '島のすぐ後ろで1.6秒ほど育ってから、風の約80%の速さで流れる'], ['雲', '230段の表に「空気の元の場所」を入れて運び、最後に雲の模様を貼る。引きのばされた所は細かい粒を消す'], ['時間の縮め方', '1秒が約20分。島の幅は15kmくらいの見立て']],
  reduce:'5つの渦が並んでいる1枚で止めます。',
  prompt:`人工衛星から見下ろした海で、小さな島の風下に、うすい雲が渦の列（カルマン渦列）を作って流れていく映像を、WebGL のシェーダーで作ってください。写真のような見た目。海は #051322〜#08223a、雲は白〜青みの灰、島は緑・茶・雪。
・風：左から右へ毎秒「画面の高さの17%」。島（半径は高さの9.5%）をよけて流れ、島の後ろは弱い。
・渦：2.3秒ごとに、上・下・上…と交互に島の後ろから1つずつはがれる。上は時計回り、下は反時計回り。はがれる前に1.6秒ほど島の後ろで育ち、そのあと風の80%の速さで流れ、少しずつ太る。同じ側の渦の間隔 l と、上下の列の幅 h は h = 0.28 × l。
・渦1つの風の速さは「強さ ÷ 距離 ×（1 − e^(−距離²÷芯²)）」。芯は高さの5%ほど。
・いちばん大事な作り方：雲の絵そのものを動かすと、ぼやけて消える。代わりに「その場所の空気が、元はどこにあったか」という座標を、横500×縦230くらいの小さな表に入れて毎コマ風で運ぶ（2枚の計算用画面を交互に使う）。最後に、その座標で雲の模様（細かいノイズ）を引く。
・座標が引きのばされた所ほど、細かい粒を消してなめらかなすじにする。島の後ろから出た空気は「雲なし」の印を付けて運ぶと、渦の腕が暗い海の色になる。
・始まる前に15秒分ほど計算を進めておき、最初の1枚から渦が並んでいるようにする。
・はがれたばかりの渦2つにだけ、回る向きの細い矢印を付ける（時計回りはオレンジ #ffae2b、反時計回りは水色 #6fe0ff）。左下に「15km　1秒＝約20分」の物差し。左上に、いま どちら側で渦がはがれたかを1行。
・スマホの幅では、風を上から下へ流し、渦を縦に並べる。`,
  code:`// 毎コマ：風上へ少し戻った所の「元の場所」を読む（絵ではなく座標を運ぶ）
vec2 v = wind(p);
vec2 from = p - v * dt;
vec2 origin = texture2D(prev, from).xy;      // 小さな表でよい
// 見せる時：元の場所で雲の模様を引く
vec2 q = texture2D(state, p).xy;
float stretch = max(length(dFdx(q)), length(dFdy(q))) / pixel;
float cloud = base(q) + detail(q) / (1. + stretch * stretch * .2);
// 渦1つの風：芯の中はゆっくり、外は距離に反比例
u += strength * (1. - exp(-r2 / (core * core))) / r2 * vec2(-d.y, d.x);` });

/* ---------- 7. ぶつかると消える化学の波（シェーダー・皿の写真） ---------- u＝火がつく物質、v＝疲れの残り。どちらも0〜1 */
items.push({ name:'化学の波：ぶつかると消え、切れるとうずになる', en:'Excitable Medium Waves', h:430, wide:true, tags:['シェーダー', '反応', '輪とうず', '観察'],
  desc:'浅い皿の赤い液に、青い波がひとりでに広がります。水の波は出会っても通りぬけますが、この波は<b>ぶつかった所で両方とも消えます</b>。通ったばかりの場所は少しのあいだ「疲れて」いて、次の波を通せないからです。ガラス棒でなでて輪を切ると、切れた端が巻きこんで、いつまでも回るうずになります。皿を押すと、そこから新しい輪が出ます。広がる・ゆずらない・切れると回る、という性格のちがう波として、知らせの広がりや背景に使えます。',
  init:(el) => fieldView(el, (S) => {
    const { T, w, h } = S, nar = w < 600, N = 380, say = caption(S, '#43200f'), RX = nar ? w * .47 : Math.min(w * .36, h * .70), KY = nar ? .94 : .585, CX = w * .5, CY = nar ? h * .585 : h * .52, PP = nar ? .03 : .09, WALL = nar ? .055 : .075;
    let a = S.buf(N, N, true), b = S.buf(N, N, true); const uA = { value:a.texture }, dots = [...Array(6)].map(() => new T.Vector3(0, 0, 0)), uCut = { value:new T.Vector4(0, 0, 0, 0) }, uRe = { value:0 };
    const step = S.prog(`uniform sampler2D tA; uniform vec3 uDot[6]; uniform vec4 uCut; uniform float uRe;
      const float DT = .024, EPS = .021, AA = .75, BB = .014, H2 = .2116;
      vec2 at(vec2 p){ return texture2D(tA, p).xy; }
      float seg(vec2 p, vec4 c){ vec2 d = c.zw - c.xy, q = p - c.xy; return length(q - d * clamp(dot(q, d) / max(dot(d, d), 1e-6), 0., 1.)); }
      void main(){ float e = 1. / ${N}.; vec2 s = at(vUv), p = vUv * 2. - 1.; float R = length(p);
        vec2 L = at(vUv - vec2(e, 0.)), Q = at(vUv + vec2(e, 0.)), D = at(vUv - vec2(0., e)), U = at(vUv + vec2(0., e)), L2 = at(vUv + vec2(-e, -e)), Q2 = at(vUv + vec2(e, -e)), D2 = at(vUv + vec2(-e, e)), U2 = at(vUv + vec2(e, e));
        float lap = ((L.x + Q.x + D.x + U.x) * 4. + L2.x + Q2.x + D2.x + U2.x - 20. * s.x) / 6. / H2, u = s.x, v = s.y, th = (v + BB) / AA, k = DT / EPS;
        float un = u < th ? u / (1. - k * (1. - u) * (u - th)) : (k * u * (u - th) + u) / (1. + k * u * (u - th));
        un += DT * lap; float vn = v + DT * (u - v);
        for (int i = 0; i < 6; i++) if (uDot[i].z > 0. && length(p - uDot[i].xy) < uDot[i].z && v < .2) un = 1.;
        if (uCut.x != uCut.z || uCut.y != uCut.w){ if (seg(p, uCut) < .034) { un = 0.; vn = 0.; } }
        if (uRe > 0.){ un *= 1. - uRe; vn = mix(vn, .0, uRe * .25); }
        if (R > .985){ un = 0.; vn = 0.; } gl_FragColor = vec4(clamp(un, 0., 1.), clamp(vn, 0., 1.), 0., 1.); }`, { tA:uA, uDot:{ value:dots }, uCut, uRe });
    const view = S.prog(`uniform sampler2D tA; uniform vec2 uC; uniform float uR, uK, uP, uW, uWob; uniform vec2 uS;
      float n21(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(n21(i), n21(i + vec2(1., 0.)), f.x), mix(n21(i + vec2(0., 1.)), n21(i + 1.), f.x), f.y); }
      vec2 st(vec2 u){ vec2 p = u * ${N}. - .5, i = floor(p), f = fract(p); vec2 A = texture2D(tA, (i + .5) / ${N}.).xy, B = texture2D(tA, (i + vec2(1.5, .5)) / ${N}.).xy, C = texture2D(tA, (i + vec2(.5, 1.5)) / ${N}.).xy, D = texture2D(tA, (i + 1.5) / ${N}.).xy; return mix(mix(A, B, f.x), mix(C, D, f.x), f.y); }
      vec2 plane(vec2 px, float up){ vec2 q = vec2(px.x - uC.x - uWob, (px.y - uC.y - up * uR)) / vec2(uR, uR * uK); return q * (1. + uP * q.y); }
      void main(){ vec2 px = vec2(vUv.x, vUv.y) * uS; float aa = 1.4 / uR;
        vec2 q = plane(px, 0.), t = plane(px, uW); float r = length(q), rt = length(t), an = atan(q.y, q.x), at2 = atan(t.y, t.x);
        // 光る台
        vec3 c = mix(vec3(.80, .775, .725), vec3(.965, .95, .915), smoothstep(1.1, 0., length((vUv - vec2(.42, .7)) * vec2(1., .8)))); c *= .985 + .03 * n21(floor(px));
        vec2 sh = plane(px + vec2(-.05, .085) * uR, 0.); float rs = length(sh); c *= mix(vec3(1.), vec3(.60, .50, .46), smoothstep(1.16, .93, rs) * .75); c += vec3(.30, .085, .0) * smoothstep(1.12, .98, rs) * smoothstep(.72, 1.02, rs) * .55;
        // 液：v が高いほど青い。先頭（u）は明るい
        if (r < 1.02){ vec2 u = q * .5 / .965 + .5; vec2 s = st(u); float blue = smoothstep(.05, .52, s.y), head = smoothstep(.25, .9, s.x) * smoothstep(.62, .1, s.y);
          vec3 red = mix(vec3(.60, .115, .03), vec3(.80, .235, .07), smoothstep(1., .1, r) * .75 + .25 * vn(q * 3.)), bl = mix(vec3(.17, .27, .50), vec3(.46, .63, .80), smoothstep(.2, .7, s.y)); vec3 l = mix(red, bl, blue); l = mix(l, vec3(.80, .90, .95), head * .8);
          l *= 1. - .34 * smoothstep(.86, 1., r); l *= .97 + .05 * n21(floor(px * .8));
          float win = smoothstep(.02, .0, abs(q.x + .42 + q.y * .28) - .17) * smoothstep(.02, 0., abs(q.y - .50) - .23); win *= 1. - .85 * smoothstep(.012, .004, min(abs(q.x + .42 + q.y * .28), abs(q.y - .5))); l += vec3(.95, .97, 1.) * win * .10;
          c = mix(l, c, smoothstep(.965 - aa, .965 + aa, r)); }
        // ガラスのふち：下の輪・手前の壁・上の輪
        float base = smoothstep(aa * 1.5, 0., abs(r - .985) - .014); c = mix(c, vec3(.58, .60, .60) + .34 * pow(abs(sin(an * 1.5 + .8)), 6.), base * .72);
        float wall = smoothstep(1. + aa, 1. - aa, r) * smoothstep(1. - aa, 1. + aa, rt) + smoothstep(1. + aa, 1. - aa, rt) * smoothstep(.985 - aa, .985 + aa, r); c = mix(c, c * vec3(.90, .94, .95) + .035, wall); c += vec3(.5) * wall * (pow(max(0., cos(an + 1.25)), 60.) + .7 * pow(max(0., cos(an - 2.2)), 40.));
        float rim = smoothstep(aa * 1.3, 0., abs(rt - 1.) - .011); c = mix(c, vec3(.70, .73, .74) + .42 * pow(abs(cos(at2 * 1.5 - .6)), 5.) - .16 * pow(abs(sin(at2 * 2.5)), 8.), rim * .86);
        gl_FragColor = vec4(c, 1.); }`, { tA:uA, uC:{ value:new T.Vector2(CX, h - CY) }, uR:{ value:RX }, uK:{ value:KY }, uP:{ value:PP }, uW:{ value:WALL }, uWob:{ value:0 }, uS:{ value:new T.Vector2(w, h) } });
    S.show(view); const zero = S.prog('void main(){ gl_FragColor = vec4(0., 0., 0., 1.); }', {}); S.run(zero, a);
    // 画面の場所 ⇄ 皿の上の場所（上が＋）
    const toDish = (x, y) => { const q = [(x - CX) / RX, (CY - y) / RX / KY], k = 1 + PP * q[1]; return [q[0] * k, q[1] * k]; }, toScr = (x, y) => { let q = [x, y]; for (let i = 0; i < 6; i++){ const k = 1 + PP * q[1]; q = [x / k, y / k]; } return [CX + q[0] * RX, CY - q[1] * RX * KY]; };
    const LOOP = 27, src = [[-.52, .20, 1.02, 0], [.30, .52, .93, .35], [.46, -.34, 1.1, .1], [-.16, -.58, 1.25, .6]], cut = { t0:6.6, t1:8.1, a:[.80, .16], b:[-.62, -.12] }, PRE = 3.6;
    let ck = LOOP - PRE, acc = 0, hit = 0, tap = null; const rodAt = (u) => { const k = ease.inOutSine(clamp((u - cut.t0) / (cut.t1 - cut.t0))); return [lerp(cut.a[0], cut.b[0], k), lerp(cut.a[1], cut.b[1], k) + .10 * Math.sin(k * PI)]; };
    const go = () => { const u = mod(ck, LOOP); dots.forEach(d => d.z = 0); if (u > LOOP - PRE || u < cut.t0 + 1.5) src.forEach(([x, y, per, ph], i) => { if (mod(u + PRE + ph, per * 1.75) < .11) dots[i].set(x, y, .026); });
      if (u > cut.t0 && u < cut.t1){ const p = rodAt(u - .03), q = rodAt(u); uCut.value.set(p[0], p[1], q[0], q[1] + 1e-5); } else uCut.value.set(0, 0, 0, 0); uRe.value = u > LOOP - PRE - 1.6 && u < LOOP - PRE ? (u > LOOP - PRE - .4 ? .5 : .02 + .06 * clamp((u - LOOP + PRE + 1.6) / 1.2)) : 0; if (tap){ dots[5].set(tap[0], tap[1], .05); if (--tap[2] < 0) tap = null; }
      uA.value = a.texture; S.run(step, b); [a, b] = [b, a]; uA.value = a.texture; };
    const RATE = nar ? 165 : 180; for (let i = 0; i < PRE * RATE; i++){ ck += 1 / RATE; go(); }
    S.sim = (dt) => { if (S.ptr.hit !== hit){ hit = S.ptr.hit; const p = toDish(S.ptr.px, S.ptr.py); if (Math.hypot(...p) < .94) tap = [p[0], p[1], 6]; } acc += dt * RATE; while (acc >= 1){ acc--; ck += 1 / RATE; go(); } };
    let u = 0; S.frame = () => { u = mod(ck, LOOP); const k = clamp((u - (LOOP - PRE - 1.7)) / 1.6); view.uniforms.uWob.value = Math.sin(u * 17) * RX * .035 * Math.sin(k * PI);
      say(k > 0 && k < 1 ? '皿をゆすると、模様が混ざって消える' : u > LOOP - PRE - .2 && u < LOOP - 1.6 ? 'もとの赤い液に戻り、また青い点が生まれる' : u > LOOP - PRE - .2 || u < 2.2 ? '青い輪が、あちこちから広がる' : u < cut.t0 ? 'ぶつかった波は、両方とも消える' : u < cut.t1 + .1 ? 'ガラス棒でなでて、輪を切る' : u < cut.t1 + 3.6 ? '切れた端が、うずを巻き始める' : 'うずが回り続けて、輪の波を追い出す'); };
    // ガラス棒
    S.after = (c, pw) => { const e = sm(cut.t0 - .9, cut.t0, u) * (1 - sm(cut.t1, cut.t1 + .8, u)); if (e <= 0) return; const k = pw / w, p = rodAt(clamp(u, cut.t0, cut.t1)), [x, y0] = toScr(...p), y = y0 - (1 - e) * h * .5, L = h * 1.2, dx = .42, dy = -.91, r = nar ? 4.5 : 6.5; c.save(); c.scale(k, k); c.lineCap = 'round';
      c.globalAlpha = e * .3; c.strokeStyle = '#3a1206'; c.lineWidth = r * 1.7; c.beginPath(); c.moveTo(x + 3 + (1 - e) * 60, y0 + 2); c.lineTo(x + 3 + (1 - e) * 60 + L * .5, y0 - L * .16); c.stroke(); c.globalAlpha = 1;
      for (const [o, lw, col] of [[0, r * 2, 'rgba(196,214,218,.62)'], [r * .55, r * .7, 'rgba(70,96,106,.45)'], [-r * .45, r * .5, 'rgba(255,255,255,.95)'], [r * .85, 1, 'rgba(255,255,255,.7)']]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x - dy * o, y + dx * o - r); c.lineTo(x + dx * L - dy * o, y + dy * L + dx * o - r); c.stroke(); } c.restore(); };
  }, { still:12.5, cls:'mx-s-field-bz', bg:'#ddd8cc', label:'丸いガラス皿の赤い液に、青い輪がいくつも広がり、ぶつかって消える。棒でなでると、切れた端がうずになって回る' }),
  recipe:[['時間', '1周27秒。0〜6.6秒 輪が広がり、ぶつかって消える、6.6〜8.1秒 棒で切る、〜21.8秒 うずが育つ、そのあと皿をゆすって戻す'], ['計算', '380×380の表2枚を交互に使い、1秒に180回計算する（スマホの幅では165回）'], ['消えるわけ', '通ったあとは「疲れ」が残り、薄れるまで次の波が通れない'], ['速さ', '本物は1分に約7mm。皿を直径9cmと見て、約40倍の早回し'], ['色', '液 #cc3c12〜#991d08、通ったあと #75a1cc、先頭のふち #cce6f2、台 #f6f2e9'], ['操作', '皿を押すと、そこから新しい輪が出る']],
  reduce:'うずが2組巻いて、まわりへ広がった1枚で止めます。',
  prompt:`丸いガラス皿の中で、青い化学の波が広がる様子（BZ反応）を、WebGL で作ってください。明るい台の上の皿を、ななめ上から撮った写真のように見せる。
・計算：380×380の表に、u（反応の強さ）と v（疲れの残り）を入れ、2枚を交互に使って1秒に180回ほど更新する。
　- u の変化 = u(1−u)(u−(v+0.014)÷0.75) ÷ 0.021 ＋ まわりへの広がり（ラプラシアン）
　- v の変化 = u − v。1回の時間は0.024、ます目の幅は0.46。
・いちばん見せたいこと2つ：①輪と輪がぶつかると、通りぬけずに両方消えて、花びらのような境目になる ②輪を切ると、切れた端が巻いて、回り続けるうずになる。
・流れ：①4つの点から、間隔をずらして輪が出続ける（0秒からもう輪が見えている）②6.6秒でガラス棒が右から左へなで、その下の u と v を0にして輪を切る ③うずが細かい間隔で波を出し、輪の波を外へ追い出す ④22秒で皿をゆすって模様を消し、はじめに戻る。
・色：v が小さい所は赤橙 #cc3c12、大きい所は青 #75a1cc。u だけが高い先頭は、細く明るい #cce6f2。
・皿：だ円（たては横の0.585倍）。上のふちを少し上にずらして描き、ガラスの壁の厚みを見せる。液には窓の映りこみをうすく、台には赤い光のもれた影を落とす。
・皿を押すと、その場所の u を1にして新しい輪を出す。左上に、いま起きていることを1行。スマホの幅では、皿をほぼ真上から見た丸にする。`,
  code:`// 1ますの更新（バークリーのモデル）
float th = (v + .014) / .75;                    // これより強いと火がつく
float k = DT / .021;
float un = u < th ? u / (1. - k * (1. - u) * (u - th))
                  : (k * u * (u - th) + u) / (1. + k * u * (u - th));
un += DT * laplacian(u);                         // となりへ広がる
float vn = v + DT * (u - v);                     // 疲れは遅れてたまり、遅れて消える
if (distance(p, rod) < .034){ un = 0.; vn = 0.; } // 棒でなでて、輪を切る` });

/* ---------- 8. 砂の模様（3D・黒くみがいた鉄の板） ---------- 板の1辺は4。ゆれの大きさ W(x,z) の表から、砂1粒ずつの跳ね方を決める */
items.push({ name:'砂の模様：ゆれない線だけに、砂が残る', en:'Chladni Figures', h:430, wide:true, tags:['3D', '振動', '砂', '節'],
  desc:'黒くみがいた鉄の板に白い砂をまき、下から音でふるわせます。砂は大きくゆれる所からはじき出され、あちこちへ跳ねるうちに、<b>まったくゆれない線（節）の上にだけ残ります</b>。音の高さを変えると、線の場所が変わり、砂は散ってから次の模様に並び直します。だれも並べていないのに形ができる動きは、読み込みが終わって画面が整う場面や、音に合わせて変わる背景に使えます。',
  init:(el) => { let pick = null; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, R = rng(31), say = caption(S, '#fff4e4'), HZ = 13.7;
    const MODE = [[3, 7, -1], [1, 3, 1], [4, 6, 1], [3, 5, 1], [2, 8, 1]].map(([m, n, sg]) => ({ m, n, sg, f:Math.round(HZ * (m * m + n * n)) })), TB = 161;
    // ゆれの大きさの表（−1〜1）と、その坂の向き
    const tab = MODE.map(({ m, n, sg }) => { const W = new Float32Array(TB * TB); let mx = 0; for (let j = 0; j < TB; j++) for (let i = 0; i < TB; i++){ const x = i / (TB - 1), z = j / (TB - 1), v = Math.cos(m * PI * x) * Math.cos(n * PI * z) + sg * Math.cos(n * PI * x) * Math.cos(m * PI * z); W[j * TB + i] = v; mx = Math.max(mx, Math.abs(v)); } for (let i = 0; i < W.length; i++) W[i] /= mx; return W; });
    S.scene.background = new T.Color('#672a1c'); S.scene.fog = new T.Fog('#672a1c', 10, 19); S.cam.setViewOffset(w, h, nar ? 0 : w * .115, nar ? h * .045 : 0, w, h); if (nar){ S.cam.position.set(0, 6.9, 4.5); S.cam.lookAt(0, -.12, .05); S.cam.fov *= 1.1; S.cam.updateProjectionMatrix(); }
    // 板
    const P0 = new T.PlaneGeometry(4, 4, 48, 48); P0.rotateX(-PI / 2); const brush = new T.CanvasTexture(sprite(512, 512, 1, (c) => { c.fillStyle = '#bbb'; c.fillRect(0, 0, 512, 512); const r = rng(5); for (let i = 0; i < 2600; i++){ c.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,255,255'},${.02 + r() * .05})`; c.fillRect(r() * 512 - 200, r() * 512, 200 + r() * 400, .6); } })); brush.colorSpace = T.SRGBColorSpace; brush.anisotropy = 4;
    const brass = new T.MeshStandardMaterial({ color:0x2b2f36, map:brush, metalness:.55, roughness:.3, shadowSide:T.DoubleSide }), plate = S.add(P0, brass), pp = P0.attributes.position, np = P0.attributes.normal, side = new T.BufferGeometry(), SN = 48, sp = new Float32Array(SN * 4 * 2 * 3), si = []; for (let i = 0; i < SN * 4; i++){ const a = i * 2, b = ((i + 1) % (SN * 4)) * 2; si.push(a, a + 1, b, b, a + 1, b + 1); } side.setAttribute('position', new T.BufferAttribute(sp, 3)); side.setIndex(si); const rim = S.add(side, new T.MeshStandardMaterial({ color:0x9aa0a6, metalness:.9, roughness:.35, side:T.DoubleSide, flatShading:true }));
    const ring = []; for (let i = 0; i < SN; i++) ring.push([i, 0]); for (let i = 0; i < SN; i++) ring.push([SN, i]); for (let i = 0; i < SN; i++) ring.push([SN - i, SN]); for (let i = 0; i < SN; i++) ring.push([0, SN - i]);
    const steel = S.mat('#8b9296', .3, .9), dark = S.mat('#672a1c', .95); S.cyl(.09, 1, steel, 24).position.y = -.6; const drv = S.cyl(.62, .5, S.mat('#2a2422', .5, .4), 48); drv.position.y = -1.15; const lip = S.cyl(.66, .06, steel, 48); lip.position.y = -.92; const fl = S.add(new T.PlaneGeometry(40, 40), dark); fl.rotation.x = -PI / 2; fl.position.y = -1.4;
    S.sun.shadow.camera.left = S.sun.shadow.camera.bottom = -4; S.sun.shadow.camera.right = S.sun.shadow.camera.top = 4;
    // 砂
    const N = nar ? 7500 : 10000, X = new Float32Array(N), Z = new Float32Array(N), Y = new Float32Array(N), VX = new Float32Array(N), VY = new Float32Array(N), VZ = new Float32Array(N), pos = new Float32Array(N * 3), col = new Float32Array(N * 3); for (let i = 0; i < N; i++){ X[i] = R() * 3.96 - 1.98; Z[i] = R() * 3.96 - 1.98; const k = .9 + R() * .1; col[i * 3] = k; col[i * 3 + 1] = k * .975; col[i * 3 + 2] = k * .92; }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3)); const dot = new T.CanvasTexture(sprite(32, 32, 1, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(16, 16, 14, 0, TAU); c.fill(); }));
    const size = nar ? .06 : .056, grain = new T.Points(geo, new T.PointsMaterial({ size, map:dot, alphaTest:.5, vertexColors:true, sizeAttenuation:true })), shade = new T.Points(geo, new T.PointsMaterial({ size:size * 1.12, map:dot, alphaTest:.5, color:0x050607, sizeAttenuation:true })); grain.frustumCulled = shade.frustumCulled = false; shade.position.set(.02, -.006, .012); S.scene.add(shade, grain);
    const cur = new Float32Array(TB * TB); cur.set(tab[0]); let from = tab[0], to = tab[0], mix = 1, idx = 0, amp = 1, ph = 0, calm = 0, tm = 0, man = -99, auto = 0, kick = 0, since = 9;
    const at = (x, z) => { return (((z + 2) * 40 + .5) | 0) * TB + (((x + 2) * 40 + .5) | 0); };
    const sand = (dt) => { let far = 0, air = 0; for (let i = 0; i < N; i++){ if (Y[i] > 0 || VY[i] > 0){ air++; VY[i] -= 9 * dt; Y[i] += VY[i] * dt; X[i] += VX[i] * dt; Z[i] += VZ[i] * dt; if (X[i] < -1.98){ X[i] = -1.98; VX[i] *= -1; } if (X[i] > 1.98){ X[i] = 1.98; VX[i] *= -1; } if (Z[i] < -1.98){ Z[i] = -1.98; VZ[i] *= -1; } if (Z[i] > 1.98){ Z[i] = 1.98; VZ[i] *= -1; } if (Y[i] <= 0){ Y[i] = 0; VY[i] = 0; } continue; }
        const o = at(X[i], Z[i]), A = Math.max(Math.abs(cur[o]) * amp, kick); far += A; if (A < .008 || R() > .05 + A * .75) continue;
        // 跳ねる高さと横への飛び方は、ゆれの大きさしだい。横はほぼ、でたらめな向き。坂の低い側へ少しかたよる
        const ii = o % TB, jj = (o / TB) | 0, gx = (ii < TB - 1 && ii > 0) ? Math.abs(cur[o + 1]) - Math.abs(cur[o - 1]) : 0, gz = (jj < TB - 1 && jj > 0) ? Math.abs(cur[o + TB]) - Math.abs(cur[o - TB]) : 0, a = R() * TAU, k = (.05 + A * .8) * (.4 + R()), gl = Math.hypot(gx, gz) + 1e-4, bi = (.05 + .45 * A) / gl; VY[i] = (.16 + A * 1.65) * (.55 + R() * .6); VX[i] = Math.cos(a) * k - gx * bi; VZ[i] = Math.sin(a) * k - gz * bi; Y[i] = .001; } return air / N; };
    const set = (k) => { if (k === idx && mix === 1) return; from = Float32Array.from(cur); idx = k; to = tab[k]; mix = 0; };
    for (let i = 0; i < 260; i++) sand(1 / 60);
    const hz = document.createElement('p'); hz.className = 'mx-s-field-hz'; hz.setAttribute('aria-hidden', 'true'); hz.innerHTML = '<b></b> Hz'; S.box.append(hz); let shown = MODE[0].f;
    pick = (k) => { man = tm; set(k); };
    S.sim = (dt) => { tm += dt; if (tm - man > 6){ auto += dt; const k = Math.floor((auto + 3.6) / 5.8) % MODE.length; if (k !== idx) set(k); } if (mix < 1){ mix = Math.min(1, mix + dt / .5); const e = mix * mix * (3 - 2 * mix); for (let i = 0; i < cur.length; i++) cur[i] = from[i] + (to[i] - from[i]) * e; } kick = .75 * sm(.15, .5, mix) * (1 - since * .9 > 0 ? 1 - since * .9 : 0); since = mix < 1 ? 0 : since + dt; shown = damp(shown, MODE[idx].f, 9, dt); calm = damp(calm, sand(dt), 8, dt); ph += dt * TAU * 3.2; };
    S.frame = () => { const s = Math.sin(ph) * .042 * amp; for (let j = 0, k = 0; j <= SN; j++) for (let i = 0; i <= SN; i++, k++){ const o = Math.round(j / SN * (TB - 1)) * TB + Math.round(i / SN * (TB - 1)); pp.array[k * 3 + 1] = cur[o] * s; const c0 = o % TB, r0 = (o / TB) | 0, gx = (cur[c0 < TB - 2 ? o + 2 : o] - cur[c0 > 1 ? o - 2 : o]) * s * 10, gz = (cur[r0 < TB - 2 ? o + TB * 2 : o] - cur[r0 > 1 ? o - TB * 2 : o]) * s * 10, q = 1 / Math.sqrt(1 + gx * gx + gz * gz); np.array[k * 3] = -gx * q; np.array[k * 3 + 1] = q; np.array[k * 3 + 2] = -gz * q; } pp.needsUpdate = np.needsUpdate = true;
      ring.forEach(([i, j], q) => { const k = j * (SN + 1) + i, x = pp.getX(k), y = pp.getY(k), z = pp.getZ(k); sp.set([x, y, z, x, y - .07, z], q * 6); }); side.attributes.position.needsUpdate = true;
      for (let i = 0; i < N; i++){ const o = i * 3; pos[o] = X[i]; pos[o + 1] = .012 + Math.max(cur[at(X[i], Z[i])] * s, 0) * .7 + Y[i]; pos[o + 2] = Z[i]; } geo.attributes.position.needsUpdate = true;
      hz.firstChild.textContent = Math.round(shown); if (pick.sync) pick.sync(idx); say(mix < 1 || calm > .42 ? '音の高さが変わって、砂がはじけ飛ぶ' : calm > .13 ? 'ゆれない線へ、砂が集まっていく' : '砂は、ゆれない線の上にだけ残る'); };
    // 横から見ると：板の手前から3割の所を切った、ゆれのはば
    S.after = (c, pw) => { const k = pw / w, bw = nar ? w - 28 : 250, bh = nar ? 74 : 92, x = nar ? 14 : w - bw - 24, y = nar ? h - bh - 12 : h - bh - 22, my = y + bh * .62, row = Math.round((TB - 1) * .66); c.save(); c.scale(k, k);
      { // 切った所：板の上に、図と同じ色の線と白い点をのせる
        const v = new T.Vector3(), pt = (i) => { v.set(-2 + 4 * i / (TB - 1), .02 + cur[row * TB + Math.floor(i)] * Math.sin(ph) * .042, -2 + 4 * row / (TB - 1)).project(S.cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; }; c.lineCap = 'round'; for (const [col, lw] of [['rgba(20,8,4,.7)', 5], ['#f3a06b', 2.4]]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let i = 0; i < TB; i += 4) c.lineTo(...pt(i)); c.stroke(); }
        c.fillStyle = '#fff'; c.strokeStyle = '#b4491b'; c.lineWidth = 2; for (let i = 1; i < TB; i++){ const a = cur[row * TB + i - 1], b = cur[row * TB + i]; if (a * b < 0 || a === 0){ c.beginPath(); c.arc(...pt(i - .5), nar ? 3.4 : 4.4, 0, TAU); c.fill(); c.stroke(); } } }
      c.fillStyle = 'rgba(40,16,10,.9)'; c.fillRect(x, y, bw, bh); c.font = `700 12px ${FONT}`; c.fillStyle = '#f6ecd2'; c.fillText('橙の線で切って、横から見ると', x + 10, y + 18);
      const X1 = (i) => x + 12 + (bw - 24) * i / (TB - 1), A = nar ? 15 : 19; c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); for (let i = 0; i < TB; i++) c.lineTo(X1(i), my - Math.abs(cur[row * TB + i]) * A); for (let i = TB - 1; i >= 0; i--) c.lineTo(X1(i), my + Math.abs(cur[row * TB + i]) * A); c.fill(); c.strokeStyle = '#f3a06b'; c.lineWidth = 2.6; c.beginPath(); for (let i = 0; i < TB; i++) c.lineTo(X1(i), my - cur[row * TB + i] * A * Math.sin(ph)); c.stroke();
      c.fillStyle = '#fff'; for (let i = 1; i < TB; i++){ const a = cur[row * TB + i - 1], b = cur[row * TB + i]; if (a * b < 0 || a === 0){ c.beginPath(); c.arc(X1(i - .5), my - 2, 4, PI, TAU); c.arc(X1(i - .5), my - 2, 4, 0, PI); c.fill(); } } c.restore(); };
  }, { cam:[0, 5.1, 5.5], target:[0, -.12, .1], fov:29, fit:1.12, still:1.6, env:.75, sun:2.4, sunAt:[-4, 6, 3], orbit:false, cls:'mx-s-field-sand', label:'音でふるえる黒い鉄の板。白い砂が跳ねながら、ゆれない線の上に集まって模様になる' });
    const f = [795, 137, 712, 466, 932], ord = [1, 3, 2, 0, 4]; MX.panel(el, [['f', '音の高さ（Hz）', ord.map(i => '' + f[i]), 3]], (st) => { if (pick) pick(ord[st.f]); }); const btn = [...el.querySelectorAll('.mx-ctl button')];
    const tick = setInterval(() => { if (pick){ clearInterval(tick); let was = -1; pick.sync = (k) => { if (k !== was){ was = k; btn.forEach((b, i) => b.setAttribute('aria-pressed', ord[i] === k)); } }; } }, 200);
    return () => { clearInterval(tick); off(); }; },
  recipe:[['音の高さ', '795 → 137 → 712 → 466 → 932Hz。5.8秒ごとに変わる。ボタンで選ぶと6秒はそのまま'], ['模様の式', 'cos(mπx)cos(nπz) ± cos(nπx)cos(mπz)。(m,n) は 3と7・1と3・4と6・3と5・2と8'], ['砂', '10000粒（スマホの幅では7500粒）。ゆれが大きい所ほど、よく・高く・遠くへ跳ねる'], ['変わり目', '0.5秒で次のゆれ方に移り、約1秒は全部の砂が跳ねる。3秒ほどで並び直す'], ['板のゆれ', '見えるように、1秒3.2回まで遅くし、大きさも広げた'], ['色', '台 赤茶、板 #2b2f36、砂 白、横の図の線 #f3a06b']],
  reduce:'795Hzの、放射と輪の模様ができあがった1枚で止めます。',
  prompt:`音でふるえる鉄の板の上で、砂がひとりでに模様を作る様子（クラドニ図形）を、three.js で作ってください。赤茶の台の上に、黒くみがいた四角い板。ななめ上から見る。
・ゆれの大きさの式：板の上の場所を x, z（0〜1）として W = cos(mπx)cos(nπz) ± cos(nπx)cos(mπz)。最大が1になるよう割って、160×160の表にしておく。(m, n, 符号) は (3,7,−) 795Hz、(1,3,＋) 137Hz、(4,6,＋) 712Hz、(3,5,＋) 466Hz、(2,8,＋) 932Hz。
・砂：白い粒を10000個。1粒ごとに、その場所のゆれ |W| を表から読む。|W| が大きいほど、よく跳ね、高く、横へも遠く飛ぶ。横の向きはでたらめで、ゆれの小さい側へ少しだけかたよらせる。|W| がほとんど0の所では動かない。
・いちばん見せたいこと：音が変わった瞬間に砂がいっせいにはじけ、約3秒かけて、新しい「ゆれない線」の上に並び直す。並び方を直接動かして見せてはいけない。粒の跳ね方だけで模様が出てくるようにする。
・板は W の形にうねらせる（高さは板の幅の1%くらい、1秒に3回ほどに遅くする）。
・5.8秒ごとに音を変える。左下に「795 Hz」を大きく。下に5つのボタン。
・右下に「横から見ると」の図：板の手前寄りに橙の線を1本引き、そこを切った形と、ゆれのはばをうすい面で描き、動かない点に白い丸を置く。
・左上に、いま起きていることを1行。跳ねている砂の割合で文を決める。スマホの幅では砂を7500粒にし、横の図は板の下に置く。`,
  code:`// 砂1粒。ゆれの表 W から、跳ね方を決める
const A = Math.abs(W[cell(x, z)]);              // その場所のゆれ 0〜1
if (onPlate && A > .008 && Math.random() < .05 + A * .75){
  const dir = Math.random() * Math.PI * 2, run = (.05 + A * .8) * (.4 + Math.random());
  vy = (.16 + A * 1.65) * (.55 + Math.random() * .6);    // 大きくゆれる所ほど高く
  vx = Math.cos(dir) * run - slope.x * (.05 + A * .45);  // ほぼでたらめ＋静かな側へ少し
  vz = Math.sin(dir) * run - slope.z * (.05 + A * .45);
}
// A がほぼ0の線の上に来た砂は、もう跳ねない。だから線が残る` });

/* ---------- 9. 磁性流体のとげ（3D・白い展示台） ---------- とげ1本ずつが「立つ強さ」と「消える強さ」を別々に持つ。形は頂点シェーダーで作る */
items.push({ name:'磁石で立つ黒いとげ：急に立ち、遅れて消える', en:'Ferrofluid Spikes', h:430, wide:true, tags:['3D', '磁石', '液体', 'ためて放す'],
  desc:'磁石に引かれる黒い液の下で、コイルの力を少しずつ強くします。液はしばらく平らなままですが、<b>ある強さをこえた瞬間に、真ん中の1本が急に立ちます</b>。そこから外へ、輪になってふえます。途中で上から見て、とげの先を線で結ぶと、六角形に並んでいると分かります。力を弱めても、すぐには戻りません。立った時より弱い所まで下げて、やっと消えます。右の図は、その行きと帰りの道のちがいです。「少しずつ」が「急に」へ変わる動きは、しきい値をこえた知らせや、音に反応する立体の見せ場になります。',
  init:(el) => { let man = -99, want = 60, now = 0, inp = null; const off = MX.view3(el, (S) => {
    const { T, G, w, h } = S, nar = w < 600, say = caption(S, '#1c1b1e'), RD = 1.78, GAP = .335, UP = 1, DOWN = .8; S.scene.background = new T.Color('#e9e7e2'); S.cam.setViewOffset(w, h, nar ? 0 : w * .1, nar ? h * .1 : 0, w, h);
    if (nar){ S.cam.position.multiplyScalar(1.07); S.cam.updateMatrixWorld(); }
    // まわりの光：白い細長い灯りを並べた、暗い部屋
    const es = new T.Scene(); es.background = new T.Color(0x0d0e11); const lamp = (x, y, z, a, b, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(a, b), new T.MeshBasicMaterial({ color:new T.Color(c).multiplyScalar(k), side:T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
    lamp(-5, 5, 1.5, 1.6, 6, '#ffffff', 12); lamp(5.5, 3.2, -1, 1, 6, '#dfeaff', 10); lamp(0, 7, -3, 7, 1.4, '#ffffff', 7); lamp(1.5, 3.1, -7, 5, .16, '#e6eef8', 5); lamp(-3, 1.4, 7, 2.4, .8, '#ffffff', 5); lamp(-6, 2, -4, 1.2, 5, '#ffffff', 6); lamp(3.6, 2, 6, .5, 4, '#ffffff', 6); const pm = new T.PMREMGenerator(G.r), rt = pm.fromScene(es, .012); pm.dispose(); S.scene.environment = rt.texture; S.offs.push(() => { rt.dispose(); es.traverse(o => { if (o.geometry){ o.geometry.dispose(); o.material.dispose(); } }); });
    // とげの並び：六角形の輪を4つ
    const P = [[0, 0, 0]]; for (let k = 1; k <= 4; k++) for (let s = 0; s < 6; s++) for (let i = 0; i < k; i++){ const a = s * PI / 3, b = a + PI * 2 / 3; P.push([(Math.cos(a) * k + Math.cos(b) * i) * GAP, (Math.sin(a) * k + Math.sin(b) * i) * GAP, k]); } const n = P.length, R = rng(9), sp = P.map(([x, y, k]) => ({ x, y, k, r:Math.hypot(x, y), j:k ? 1 + (R() - .5) * .05 : 1, on:false, s:new Spring(0, 3.1 + R() * .8, .26) })), US = [...Array(n)].map(() => new T.Vector3());
    const U = { uS:{ value:US }, uC:{ value:new T.Vector2() }, uV:{ value:new T.Vector2() }, uM:{ value:0 } };
    const fluid = new T.MeshPhysicalMaterial({ color:0x08080a, roughness:.13, metalness:.25, clearcoat:1, clearcoatRoughness:.03, envMapIntensity:1.15 });
    fluid.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = `uniform vec3 uS[${n}]; uniform vec2 uC, uV; uniform float uM;
      float hf(vec2 p){ vec2 c = p - uC; float r2 = dot(c, c), h = uM * exp(-r2 * 1.25); for (int i = 0; i < ${n}; i++){ vec2 q = p - uC - uS[i].xy; float d = sqrt(dot(q, q) + .0004) / ${(GAP * .86).toFixed(4)}; if (d < 1.) h += uS[i].z * pow(1. - d, 1.75) * 1.12; } float e = length(p); return h * smoothstep(${RD.toFixed(2)}, ${(RD - .3).toFixed(2)}, e) + .035 * smoothstep(${(RD - .09).toFixed(2)}, ${RD.toFixed(2)}, e); }
      vec3 surf(vec2 p){ float h = hf(p); vec2 l = (p - uC) * .42 + uV; return vec3(p.x + h * l.x, h, p.y + h * l.y); }\n` + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec2 p0 = position.xz; vec3 s0 = surf(p0), sx = surf(p0 + vec2(.006, 0.)), sz = surf(p0 + vec2(0., .006)); vec3 objectNormal = normalize(cross(sz - s0, sx - s0));').replace('#include <begin_vertex>', 'vec3 transformed = s0;'); };
    const Q = nar ? 190 : 250, fg = new T.PlaneGeometry(2, 2, Q, Q); fg.rotateX(-PI / 2); { const a = fg.attributes.position; for (let i = 0; i < a.count; i++){ const x = a.getX(i), z = a.getZ(i); a.setXYZ(i, x * Math.sqrt(1 - z * z / 2) * RD, 0, z * Math.sqrt(1 - x * x / 2) * RD); } } const pool = S.add(fg, fluid); pool.frustumCulled = false; pool.castShadow = false; pool.receiveShadow = false;
    // 皿・ガラスの棚・コイル
    const wh = S.mat('#f4f2ee', .35), lathe = new T.LatheGeometry([[0, -.12], [1.7, -.12], [1.9, -.08], [1.97, .1], [1.94, .125], [1.88, .11], [1.8, -.03], [0, -.03]].map(([x, y]) => new T.Vector2(x, y)), 96); S.add(lathe, S.mat('#f4f2ee', .3, 0, { side:T.DoubleSide }));
    const coil = S.group(), cu = S.mat('#c96f3a', .32, .85), ir = S.mat('#3b3d42', .45, .8); for (let i = 0; i < 9; i++){ const t = S.add(new T.TorusGeometry(.66, .048, 10, 64), cu, coil); t.rotation.x = PI / 2; t.position.y = -.42 - i * .1; } S.cyl(.6, 1.1, ir, 48, coil).position.y = -.82; const cap = S.cyl(.74, .07, ir, 48, coil); cap.position.y = -.3; const cap2 = S.cyl(.8, .1, ir, 48, coil); cap2.position.y = -1.36; { const st = S.mat('#b9bcbf', .3, .9), hoop = S.add(new T.TorusGeometry(1.62, .035, 12, 96), st); hoop.rotation.x = PI / 2; hoop.position.y = -.155; for (const a of [.62, 2.52, 3.76, 5.66]) S.cyl(.035, 1.28, st, 16).position.set(Math.cos(a) * 1.62, -.79, Math.sin(a) * 1.62); }
    const fl = S.add(new T.PlaneGeometry(60, 60), S.mat('#e2dfd9', .9)); fl.rotation.x = -PI / 2; fl.position.y = -1.42; S.scene.fog = new T.Fog('#e9e7e2', 9, 18);
    // 強さの台本：強める → 横へすべる → 弱める → 平ら
    const LOOP = 22.4, KEY = [[0, .86], [1.1, 1.005, ease.linear], [2.4, 1.045, ease.linear], [6.4, 2.15, ease.linear], [14, 2.15], [17.7, .86, ease.linear], [19.1, .785, ease.linear], [19.6, .6, ease.linear], [21, .6], [LOOP, .86, ease.linear]], MV = [[0, 0], [10.7, 0], [11.7, -.68], [12.3, -.68], [13.5, .68], [14, .68], [14.8, 0], [LOOP, 0]], CAM = [[0, 0], [6.7, 0], [7.9, 1], [9.6, 1], [10.8, 0], [LOOP, 0]];
    const eye = S.cam.position.clone().sub(new T.Vector3(0, -.17, 0)), dist = eye.length(), e0 = Math.asin(eye.y / dist); let lift = 0;      // 立ちきったら、見る位置を上へ回して並び方を見せる
    let sway = 0, wasX = 0, B = .86, was = B, tm = 0, cx = 0, cv = 0; const mx = new Spring(0, 1.7, .42), field = (r, b) => b * Math.exp(-r * r * .47);
    const step = (dt, b, tx) => { was = B; B = b; mx.to = tx; const x0 = mx.x; mx.step(dt); cv = (mx.x - x0) / dt; let c = 0; for (const p of sp){ const f = field(p.r, B) * p.j; if (!p.on && f > UP){ p.on = true; p.s.v += 1.2; } else if (p.on && f < DOWN) p.on = false; p.s.to = p.on ? .34 + .50 * Math.sqrt(clamp(f - DOWN + .02, 0, 1.4)) : 0; p.s.hz = p.on ? 3.3 : 2.2; p.s.step(dt); if (p.on) c++; } return c; };
    let cnt = 0; for (let i = 0; i < 120; i++) step(1 / 60, .6 + .26 * i / 120, 0);
    S.sim = (dt, t) => { tm += dt; now = tm; const u = mod(tm, LOOP), hand = tm - man < 8; const goal = hand ? want / 40 : track(KEY, u), b = Math.abs(goal - B) > .02 ? B + clamp(goal - B, -1.1 * dt, 1.1 * dt) : goal; cx = hand ? 0 : track(MV, u); lift = damp(lift, hand ? 0 : track(CAM, u), 12, dt); { const d = cx - wasX; wasX = cx; sway = damp(sway, Math.abs(d) > .12 * dt ? Math.sign(d) : 0, 12, dt); coil.position.x = damp(coil.position.x, cx, 20, dt); } cnt = step(dt, b, cx); const s = Math.round(B * 40); if (inp && !hand && +inp.value !== s){ inp.value = s; inp.nextElementSibling.textContent = s; } };
    S.frame = () => { const el0 = lerp(e0, 1.42, lift), dist = eye.length() * lerp(1, nar ? 1.12 : 1.5, lift); S.cam.position.set(0, Math.sin(el0) * dist - .17, Math.cos(el0) * dist); S.cam.lookAt(0, -.17, 0); sp.forEach((p, i) => US[i].set(p.x, p.y, Math.max(0, p.s.x) * (1 - .06 * p.k))); U.uC.value.set(mx.x, 0); U.uV.value.set(clamp((cx - mx.x) * .9 - cv * .12, -.5, .5), 0); U.uM.value = .07 * clamp(B - .5, 0, 1.6);
      const dn = B < was - 1e-5, up = B > was + 1e-5, mv = Math.abs(cv) > .1 || Math.abs(mx.x) > .1; say(lift > .7 ? '上から見ると、六角形に並ぶ' : mv ? 'コイルを追って、群れがすべる' : dn ? (cnt === 0 ? '弱い所まで下げて、やっと平らに戻る' : B < UP ? '立った時の強さを下回っても、まだ残る' : B > UP && cnt > 30 ? '弱めても、しばらくは立ったまま' : '外がわの輪から、順に消える') : up ? (cnt === 0 ? '強めていっても、まだ平ら' : cnt < 2 ? 'ある強さをこえて、1本だけ急に立つ' : '外へ、輪になってふえていく') : cnt ? '61本のとげが立ちきった' : '弱い所まで下げて、やっと平らに戻る'); };
    // 図：横＝コイルの強さ、縦＝真ん中のとげの高さ
    S.after = (c, pw) => { const k = pw / w, bw = nar ? w - 28 : 250, bh = nar ? 116 : 158, x = nar ? 14 : w - bw - 24, y = h - bh - (nar ? 12 : 22), x0 = x + 34, y0 = y + bh - 30, W = bw - 50, H = bh - 62, lo = w < 300 ? .1 : .3, X = (b) => x0 + (b - lo) / (2.25 - lo) * W, Y = (v) => y0 - clamp(v / 1, 0, 1.12) * H; c.save(); c.scale(k, k); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(x, y, bw, bh); c.fillStyle = '#1c1b1e'; c.font = `700 12px ${FONT}`; c.fillText('真ん中のとげの高さ', x + 12, y + 19); c.textAlign = 'right'; c.fillText('コイルの強さ →', x + bw - 12, y + bh - 9); c.textAlign = 'left';
      c.strokeStyle = '#1c1b1e'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x0, y0 - H - 6); c.lineTo(x0, y0); c.lineTo(x0 + W, y0); c.stroke(); const hs = (b) => .34 + .50 * Math.sqrt(clamp(b - DOWN + .02, 0, 1.4)), curve = (a, b, col) => { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 30; i++){ const q = a + (b - a) * i / 30; c.lineTo(X(q), Y(hs(q))); } c.stroke(); }; c.lineJoin = 'round';
      // 上から見ている間：輪ごとに、とげの先を結んで六角形を示す
      if (lift > .75){ const v = new T.Vector3(); c.globalAlpha = sm(.75, .97, lift); c.strokeStyle = '#ffb65c'; c.lineWidth = 2.4; for (let k = 1; k <= 4; k++){ c.beginPath(); for (let s = 0; s < 6; s++){ const u = US[1 + 3 * k * (k - 1) + s * k]; v.set(u.x * 1.135 + mx.x, .3, u.y * 1.135).project(S.cam); const X = (v.x + 1) / 2 * w, Y = (1 - v.y) / 2 * h; s ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.closePath(); c.stroke(); } c.fillStyle = '#ffd9a6'; for (const u of US){ v.set(u.x * 1.135 + mx.x, .3, u.y * 1.135).project(S.cam); c.beginPath(); c.arc((v.x + 1) / 2 * w, (1 - v.y) / 2 * h, nar ? 1.8 : 3, 0, TAU); c.fill(); } c.globalAlpha = 1; }
      // コイルが動く間：コイルのとなりに、動く向きの矢印
      { const o = sway; if (Math.abs(o) > .1 && lift < .3){ const p = new T.Vector3(coil.position.x + Math.sign(o) * .9, -.85, .75).project(S.cam), s = Math.sign(o), L = nar ? 24 : 44, X = clamp((p.x + 1) / 2 * w, L + 18, w - L - 18), Y = (1 - p.y) / 2 * h; c.globalAlpha = Math.abs(o); c.strokeStyle = c.fillStyle = '#b4491b'; c.lineWidth = nar ? 4 : 6; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + s * L, Y); c.stroke(); c.beginPath(); c.moveTo(X + s * (L + 14), Y); c.lineTo(X + s * (L - 2), Y - 9); c.lineTo(X + s * (L - 2), Y + 9); c.fill(); c.globalAlpha = 1; } }
      c.strokeStyle = '#d5552a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0 - 1.5); c.lineTo(X(UP), y0 - 1.5); c.lineTo(X(UP), Y(hs(UP))); c.stroke(); curve(UP, 2.2, '#8a8580'); c.strokeStyle = '#2f6f9f'; c.setLineDash([6, 4]); c.beginPath(); for (let i = 0; i <= 12; i++){ const q = UP + (DOWN - UP) * i / 12; c.lineTo(X(q), Y(hs(q))); } c.lineTo(X(DOWN), y0 - 1.5); c.stroke(); c.setLineDash([]); c.fillStyle = '#d5552a'; c.fillText('立つ', X(UP) + 6, y0 - 10); c.fillStyle = '#2f6f9f'; c.textAlign = 'right'; c.fillText('消える', X(DOWN) - 5, Y(.38)); c.textAlign = 'left';
      c.fillStyle = '#1c1b1e'; c.beginPath(); c.arc(X(clamp(B, .5, 2.25)), Y(Math.max(0, sp[0].s.x)), 6, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); c.restore(); };
  }, { cam:[0, 2.15, 5.5], target:[0, -.17, 0], fov:31, fit:1.2, still:6.5, sun:1.5, sunAt:[-3, 7, 3], shadow:4, orbit:false, cls:'mx-s-field-ferro', bg:'#e9e7e2', label:'白い皿の黒い液の下でコイルを強めると、とがったとげが真ん中から六角形に立ち、弱めると遅れて消える' });
    MX.panel(el, [['b', 'コイルの強さ', 20, 88, 1, 34, v => '' + v]], (st) => { want = st.b; man = now; }); inp = el.querySelector('.mx-ctl input'); return off; },
  recipe:[['とげの数', '61本。真ん中の1本と、六角形の輪が4つ（6・12・18・24本）'], ['立つ・消える', '立つ強さを1とすると、消えるのは0.8。とげ1本ずつが「立っているか」を覚えている'], ['力の届き方', '真ん中がいちばん強く、外へ行くほど弱い。だから真ん中から立ち、外から消える'], ['1本の動き', '立つ時は1秒3.3回・減衰.26のばね。1〜2回ゆれて止まる'], ['1周', '22.4秒。1.1秒で1本目が立ち、6.4秒までに61本。6.7〜10.8秒に上から見せ、左右にすべらせ、5.6秒かけて弱める'], ['色', '液 #08080a（つやあり）、皿 白、銅線 #c96f3a、部屋 #e9e7e2']],
  reduce:'コイルが強く、61本のとげが立った1枚で止めます。',
  prompt:`磁石に引かれる黒い液（磁性流体）から、とげが急に立つ様子を three.js で作ってください。明るい灰白色の部屋に、脚の付いた白い皿。中に黒くつやのある液。皿の下に銅線を巻いたコイル。
・とげは61本。真ん中に1本、まわりに六角形の輪を4つ。1本の形は、先がとがり、すそがなだらかに広がる山。となりとすそがつながる。液の面1枚を頂点シェーダーで持ち上げ、別の円すいを置かない。
・コイルの強さ B は、とげの場所では B × exp(−0.47×中心からの距離²) に弱まる。
・いちばん見せたいこと：B を少しずつ上げても液は平ら。ある強さ（1とする）をこえた瞬間に真ん中のとげが急に立ち、外へ輪になってふえる。弱める時は1では消えず、0.8まで下げてやっと消える。とげ1本ずつに「立っている／いない」を覚えさせる。
・立つ動きはばね（1秒3.3回、減衰0.26）で、行きすぎて少しゆれる。高さは力が強いほど高い。
・見せ場はゆっくり：1本目が立ったら、強さをほぼ止めて約1秒、1本だけを見せる。全部が立ちきったら、カメラを約1秒で真上近くへ回し、とげの先を輪ごとに結ぶ橙色の線（六角形4つ）を重ねて2秒見せてから戻す。
・そのあと、コイルを左右へゆっくり動かす。とげの群れは少し遅れて、かたむきながら付いてくる。
・液は、黒・ざらつき0.13・透明な上ぬりあり。暗い部屋に白い細長い灯りを数本置いた映りこみ用の場面を作り、とげの1本ずつに白い筋を映す。
・右下に、横＝コイルの強さ、縦＝真ん中のとげの高さの図。上がる道を朱、下がる道を青い点線にし、いまの位置を黒い丸で示す。下に「コイルの強さ」のつまみ。
・スマホの幅では、図を皿の下に横長で置く。`,
  code:`// とげ1本ずつが、立っているかどうかを覚えている
const UP = 1, DOWN = .8;                               // 立つ強さと、消える強さ
for (const p of spikes){
  const f = coil * Math.exp(-p.r * p.r * .47);         // 中心から遠いほど弱い
  if (!p.on && f > UP) p.on = true;                    // ここで急に立つ
  else if (p.on && f < DOWN) p.on = false;             // 1を下回っても、まだ消えない
  p.spring.to = p.on ? .34 + .5 * Math.sqrt(Math.max(0, f - DOWN)) : 0;
  p.spring.step(dt);                                   // 行きすぎて、ゆれて止まる
}` });

const pickItems = (...k) => k.map(i => items[i]);
TABS.push({ id:'field', label:'模様と場', icon:'❖',
  intro:'磁石や風のように目に見えない「場」と、だれも並べていないのに現れる「模様」を集めました。どれも、<b>小さな決まりを1つ計算しただけで、画面全体の形が変わります</b>。形を1つずつ動かす代わりに、決まりのほうを動かす作り方の手本です。',
  sections:[
    { title:'見えない力を、形で見る', layout:'cards lg', items:pickItems(8, 0, 4) },
    { title:'ひとりでにできる模様', layout:'cards lg', items:pickItems(6, 7, 5) },
    { title:'数字1つで組み替わる模様', layout:'cards lg', items:pickItems(1, 2, 3) },
  ] });
const D = '2026年12月23日';
VD.annotate(TABS, {
  '電気の力線：止まった点を、遠くの線はまだ知らない': { source:[['MIT：動く電荷からの放射の解説（英語）', 'https://www.mit.edu/~ashrstnv/radiation-source.html']], checked:D, verify:'折れ目が光の速さで広がることは資料のとおりです。線の向きは、点がまっすぐ動く時の式を短い時間ごとに当てはめています。光の速さは毎秒215pxまで遅くした見本用の値です。' },
  'しまの重なり：1本分のずれが、大きな波になる': { source:[['Moiré pattern（Wikipedia、英語）', 'https://en.wikipedia.org/wiki/Moir%C3%A9_pattern']], checked:D, verify:'重ねた板より模様のほうが速く動くことは資料のとおりです。絵柄としまのずらし方は自作です。画面の拡大率によっては、しまの細かさのせいで色が少しちがって見えます。' },
  '星の敷きつめ：角度1つで、星が花に変わる': { source:[['C. S. Kaplan：交わる角度から作る星もよう（論文 PDF、英語）', 'https://cs.uwaterloo.ca/~csk/publications/Papers/kaplan_2005.pdf'], ['C. S. Kaplan：星もようの紹介ページ（英語）', 'https://cs.uwaterloo.ca/~csk/other/starpatterns/']], checked:D, verify:'辺の真ん中から同じ角度で2本ずつ線をのばす作図は論文のとおりです。角度の選び方と色は見本用で、特定の建物のタイルを写した物ではありません。' },
  '等高線の切り紙：峠が沈むと、島が1つふえる': { source:[['ThatsMaths：山・くぼ地・峠の数の関係（英語）', 'https://thatsmaths.com/2013/03/28/peaks-pits-passes/']], checked:D, verify:'資料の式は地球全体の「山 − 峠 ＋ くぼ地 ＝ 2」です。見本では、くぼ地の無い島だけを数える形に直しています。地形と高さは架空です。' },
  '台風の風：右と左で、風の回る向きが逆': { source:[['気象庁：台風に伴う風の特性', 'https://www.jma.go.jp/jma/kishou/know/typhoon/2-1.html']], checked:D, verify:'風向きの変わる順番と、右側で風が強いことは気象庁の説明のとおりです。風の形は簡単な式で、風速と台風の速さは見本用です。防災の判断には使わないでください。' },
  '島の風下にできる、雲の渦の列': { source:[['NASA：マデイラ島の雲の渦（英語）', 'https://science.nasa.gov/earth/earth-observatory/cloudy-curls-146971'], ['NASA：カルマン渦の2つの見え方（英語）', 'https://science.nasa.gov/earth/earth-observatory/two-views-of-von-karman-vortices-90734/']], checked:D, verify:'左右から交互にはがれ、回る向きが1つおきに逆になることは資料のとおりです。空気の流れを全部解いた計算ではなく、渦を決まった間隔で置いています。島の大きさと時間の縮め方は見立てです。' },
  '化学の波：ぶつかると消え、切れるとうずになる': { source:[['BZ反応の波の実験（arXiv 2406.18006、英語）', 'https://arxiv.org/abs/2406.18006']], checked:D, verify:'1分に約7mmという速さと、ぶつかると両方消えることは論文のとおりです。見本は反応を2つの数に減らした簡単な計算で、約40倍の早回しです。' },
  '砂の模様：ゆれない線だけに、砂が残る': { source:[['カリフォルニア大学サンタバーバラ校：クラドニの板の実演（英語）', 'https://web.physics.ucsb.edu/~lecturedemonstrations/Composer/Pages/44.45.html']], checked:D, verify:'砂がゆれる所からはじかれて節に集まることは資料のとおりです。模様は板のゆれを簡単な式で近づけた物で、Hz の数字は 137Hz を基準に式から出した見本用の値です。本物の板では、材質・厚み・支え方で模様も高さも変わります。' },
  '磁石で立つ黒いとげ：急に立ち、遅れて消える': { source:[['磁性流体のとげの測定（arXiv 0904.3864、英語）', 'https://arxiv.org/abs/0904.3864']], checked:D, verify:'急に立つこと、弱める時に遅れて消えること、六角形に並ぶことは論文のとおりです。ただし、本物の遅れの幅は見本よりずっと小さいです。とげの形と動きは液の計算ではなく、とげ1本ずつのしきい値とばねで近づけています。' },
});
})();

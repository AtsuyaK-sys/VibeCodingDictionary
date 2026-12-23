
/* ================= 6. 記録紙の帯 → 録音の、話していない間を折りたたむ =================
   録音を1本の紙の帯にする。残す間より長い所だけを、じゃばらに折る。折っても紙の長さは変わらず、机の上の長さ（＝聞く時間）だけが短くなる */
const TALK = [[.3, 3.4, 'あす集合は'], [5.2, 7.9, '駅の北口'], [8.5, 9.7, '8時に'], [12.5, 15.1, '雨なら地下'], [15.8, 17.8, '広場で待つ'], [21, 23.7, 'では、あす']], TAPE = 24;   // 話した所（秒）
const GAPS = [[0, TALK[0][0]], ...TALK.map((q, i) => [q[1], TALK[i + 1] ? TALK[i + 1][0] : TAPE])];
const cut = (keep) => GAPS.map(([a, b]) => Math.max(0, b - a - keep));
const PLEAT = `
<canvas aria-hidden="true"></canvas>
<p class="cap">連絡の録音</p><p class="num"></p><p class="msg"></p>
<div class="ctl"><label for="ID">残す間</label><input id="ID" type="range" min="3" max="34" step="1"><output for="ID"></output></div>
<button type="button" class="raw" aria-pressed="false">もとの長さを見る</button>`;
let pleatId = 0;
function pleat(el){ return app(el, 'pleat', '録音の、話していない間を縮める画面', '「残す間」を短くすると、それより長い間が折りたたまれます。', PLEAT.replace(/ID/g, P + '-tape' + (++pleatId)), (S) => {
  const cv = $(S.box, 'canvas'), W = S.box.clientWidth, H = S.box.clientHeight, small = W < 600, main = canvas(cv, W, H), inp = $(S.box, 'input'), out = $(S.box, 'output'), num = $(S.box, '.num'), msg = $(S.box, '.msg'), raw = $(S.box, '.raw'); S.size(S.box);
  // 帯の上の点（u＝時間の向き・v＝帯の幅・z＝机からの高さ）を画面へ。広い画面は横、せまい画面は縦に流す
  const PX = small ? (H - 276) / TAPE : (W - 96) / TAPE, D = small ? W - 92 : 118, OX = small ? 58 : 32, OY = small ? 138 : 268, SK = small ? .13 : .26, Q = small ? (u, v, z) => [OX + v - z * .8, OY + u - v * SK - z * .2] : (u, v, z) => [OX + u + v * SK, OY - v - z * 1.55];
  const n = GAPS.length, LIM = cut(.3), K = LIM.map(e => Math.max(1, Math.round(e * PX / (small ? 34 : 50)))), st = { keep:3.4, e:Array(n).fill(0), f:Array(n).fill(1), open:0 };
  const r = rng(21), wave = []; for (let t = 0; t < TAPE; t += small ? .16 : .085){ const s = TALK.find(q => t >= q[0] && t < q[1]); let a = .015 + r() * .02; if (s){ const k = (t - s[0]) / (s[1] - s[0]), syl = Math.abs(Math.sin((t - s[0]) * 9.5 + s[0])); a = (.22 + .78 * Math.pow(syl, .8)) * Math.min(1, k * 9, (1 - k) * 7) * (.62 + r() * .38); } wave.push([t, a]); }
  const total = (k = st.keep) => TAPE - cut(k).reduce((a, b) => a + b, 0), kept = TALK.reduce((s, q) => s + q[1] - q[0], 0);
  // 画面に出す秒は、1か所ずつ0.1秒にまるめてから足す。札の合計と、全体の差が、いつも合う
  const sec = (i) => Math.round(st.e[i] * st.f[i] * 10) / 10, gone = () => st.e.reduce((q, _, i) => q + sec(i), 0);
  let told = '';
  function say(){ const now = TAPE - gone(), c = cut(st.keep).filter(e => e > 1e-6).length, busy = st.f.some((_, i) => S.busy('f' + i)), t = now.toFixed(1), k = [t, c, busy, st.open, st.keep].join(); if (k === told) return; told = k;   // 数字は、いま折れている分（札と同じ数）から出す
    num.innerHTML = t === '24.0' ? '24.0<small>秒</small>' : `<s>24.0</s><b>${t}</b><small>秒</small>`; msg.textContent = !c ? '残す間より長い所が無いので、どこも折っていません。' : busy ? st.open ? '折り目を、右から順に開いています。' : '左から順に、折りたたんでいます。' : st.open ? '折る前の録音です。話していない間も、そのまま残っています。' : `${c}か所の間を${st.keep.toFixed(1)}秒に折りました。話した${kept.toFixed(1)}秒はそのまま。`;
    out.textContent = `${st.keep.toFixed(1)}秒`; inp.value = Math.round(st.keep * 10); inp.setAttribute('aria-valuetext', `${st.keep.toFixed(1)}秒まで残す。全部で${total().toFixed(1)}秒`); raw.setAttribute('aria-pressed', !!st.open); raw.disabled = !c && !st.open; raw.textContent = st.open ? 'また折りたたむ' : 'もとの長さを見る'; }
  function fold(open){ st.open = open; st.f.forEach((a, i) => S.go('f' + i, 620, (k) => { st.f[i] = lerp(a, open ? 0 : 1, k); }, { delay:(open ? n - 1 - i : i) * 130 })); say(); S.say(open ? 'もとの長さ、24秒に戻しました。' : `折りたたんで、${total().toFixed(1)}秒になりました。`); S.kick(); }
  function keep(v){ st.keep = Math.round(v * 10) / 10; if (st.open) fold(0); else { say(); S.kick(); } }
  inp.oninput = () => keep(+inp.value / 10); raw.onclick = (e) => e.detail < 2 && fold(st.open ? 0 : 1); once(raw);
  S.sim = (dt) => { const c = cut(st.keep); let mv = 0; for (let i = 0; i < n; i++){ st.e[i] += (c[i] - st.e[i]) * (1 - Math.exp(-11 * dt)); mv += Math.abs(c[i] - st.e[i]); } return mv > .01; };
  let g = main;
  const quad = (a, b, c, d) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); };
  const desk = layer(W, H, (q) => { q.fillStyle = '#bd3a24'; q.fillRect(0, 0, W, H); const k = rng(2); for (let i = 0; i < 1400; i++){ q.fillStyle = k() < .5 ? 'rgba(90,14,4,.09)' : 'rgba(255,190,150,.06)'; q.fillRect(k() * W, k() * H, 1 + k() * 2, 1 + k() * 2); } });
  const flat = (u0, u1, t0) => { if (u1 - u0 < .05) return; g.fillStyle = '#fdf7ea'; quad(Q(u0, 0, 0), Q(u1 + .4, 0, 0), Q(u1 + .4, D, 0), Q(u0, D, 0)); g.fill(); g.strokeStyle = 'rgba(120,100,80,.25)'; g.lineWidth = 1; g.beginPath(); const m = D * (small ? .75 : .6); g.moveTo(...Q(u0, m, 0)); g.lineTo(...Q(u1, m, 0)); g.stroke(); void t0; };
  const ink = (u0, t0, t1) => { g.strokeStyle = '#1d1816'; g.lineWidth = small ? 1.5 : 2.1; g.lineCap = 'butt'; g.beginPath(); const m = D * (small ? .75 : .6), h = D * (small ? .23 : .36); for (const [t, a] of wave) if (t >= t0 && t < t1){ const u = u0 + (t - t0) * PX; g.moveTo(...Q(u, m - a * h, 0)); g.lineTo(...Q(u, m + a * h, 0)); } g.stroke(); };
  const mkSegs = () => TALK.map((s) => { const u = 0, w = (s[1] - s[0]) * PX, C = [Q(0, 0, 0), Q(w, 0, 0), Q(w, D, 0), Q(0, D, 0)], O = Q(0, 0, 0), lo = [0, 1].map(k => Math.min(...C.map(c => c[k])) - 3), hi = [0, 1].map(k => Math.max(...C.map(c => c[k])) + 3), sw = hi[0] - lo[0], sh = hi[1] - lo[1];
    return { x:lo[0] - O[0], y:lo[1] - O[1], w:Math.ceil(sw * DPR()) / DPR(), h:Math.ceil(sh * DPR()) / DPR(), c:layer(sw, sh, (q) => { g = q; g.translate(-lo[0], -lo[1]); flat(u, u + w, s[0]); ink(u, s[0], s[1]); g.fillStyle = '#1d1816'; g.font = `700 ${small ? 12 : 13}px ${SANS}`; g.textBaseline = 'middle'; if (small){ g.textAlign = 'left'; const [x, y] = Q(u + w / 2, 7, 0); g.save(); g.translate(x, y); g.transform(1, -SK, 0, 1, 0, 0); g.fillText(s[2], 0, 0); g.restore(); } else { g.textAlign = 'center'; const [x, y] = Q(u + w / 2, 13, 0); g.fillText(s[2], x, y); } g = main; }) }; });
  let segs = mkSegs(); S.refont = () => { segs = mkSegs(); };
  S.draw = () => { say(); g.drawImage(desk, 0, 0, W, H); const base = st.e.map((e, i) => e * PX * (1 - st.f[i])), len = TAPE * PX - st.e.reduce((s, e, i) => s + e * PX * st.f[i], 0), full = TAPE * PX;
    // 折る前の長さの跡
    g.setLineDash([5, 5]); g.strokeStyle = 'rgba(255,226,205,.75)'; g.lineWidth = 1.5; quad(Q(0, 0, 0), Q(full, 0, 0), Q(full, D, 0), Q(0, D, 0)); g.stroke(); g.setLineDash([]);
    // 影と紙
    g.save(); g.translate(small ? 5 : 3, small ? 6 : 8); g.fillStyle = 'rgba(70,8,0,.34)'; quad(Q(0, 0, 0), Q(len, 0, 0), Q(len, D, 0), Q(0, D, 0)); g.fill(); g.restore();
    let u = 0; const stack = [];
    for (let i = 0; i < n; i++){ const [a, b] = GAPS[i], e = st.e[i], half = (b - a - e) / 2; flat(u, u + half * PX, a); ink(u, a, a + half); u += half * PX; if (e > .004) stack.push([u, i, base[i]]); u += base[i]; flat(u, u + half * PX, b - half); ink(u, b - half, b); u += half * PX;
      const s = TALK[i]; if (s){ const w = (s[1] - s[0]) * PX, [mx, my] = Q(u, 0, 0); g.drawImage(segs[i].c, mx + segs[i].x, my + segs[i].y, segs[i].w, segs[i].h); u += w; } }
    // じゃばら：紙の長さ E を 2K 枚の面に分ける。面の長さ hp は変えず、机の上の幅だけを縮める。折り終えた面は、残した間の紙の上に立つ
    for (const [u0, i, bw] of stack){ const E = st.e[i] * PX, k = K[i], hp = E / (2 * k), half = bw / (2 * k), f = st.f[i], rise = Math.sqrt(Math.max(0, hp * hp - half * half)), w = lerp(half, Math.min(hp * .5, Math.min(st.keep, 1) * PX * .5 / k), f), x = u0 + bw / 2 - w * k;
      const tilt = clamp(rise / (hp * .8 + .01), 0, 1), mix = (a, b, q) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], q)))})`;
      // 立った面が、となりの紙に落とす影（せまい画面は、面が細く見えるので強めに）
      for (const [d, al] of small ? [[4, .3], [8, .2], [12, .12]] : [[4, .14], [8, .08]]){ const xe = x + 2 * w * k; g.fillStyle = `rgba(80,36,10,${al * tilt})`; quad(Q(xe - 1, 0, 0), Q(xe + d, 0, 0), Q(xe + d, D, 0), Q(xe - 1, D, 0)); g.fill(); }
      for (let j = k - 1; j >= 0; j--){ const x0 = x + j * 2 * w, xm = x0 + w + (j - (k - 1) / 2) * 5 * f, x1 = x0 + 2 * w;
        g.fillStyle = mix([253, 247, 234], small ? [166, 130, 90] : [196, 171, 138], tilt); quad(Q(x1, 0, 0), Q(xm, 0, rise), Q(xm, D, rise), Q(x1, D, 0)); g.fill(); g.fillStyle = '#fffdf7'; quad(Q(x0, 0, 0), Q(xm, 0, rise), Q(xm, D, rise), Q(x0, D, 0)); g.fill(); g.fillStyle = '#8c6a48'; g.beginPath(); g.moveTo(...Q(x0, 0, 0)); g.lineTo(...Q(xm, 0, rise)); g.lineTo(...Q(x1, 0, 0)); g.fill(); g.strokeStyle = `rgba(96,60,36,${.22 + .58 * tilt})`; g.lineWidth = 1.1; g.beginPath(); g.moveTo(...Q(x0, 0, 0)); g.lineTo(...Q(xm, 0, rise)); g.lineTo(...Q(xm, D, rise)); g.lineTo(...Q(x0, D, 0)); g.moveTo(...Q(xm, 0, rise)); g.lineTo(...Q(x1, 0, 0)); g.stroke(); }
      if (sec(i) > .05){ const [X, Y] = Q(u0, small ? 0 : D, rise), tx = `−${sec(i).toFixed(1)}秒`; g.font = `900 ${small ? 12 : 15}px ${SANS}`; g.textBaseline = 'middle'; g.textAlign = small ? 'right' : 'center'; g.fillStyle = '#ffe3cf'; if (small) g.fillText(tx, OX - 6, Q(u0, 0, 0)[1] - 12); else g.fillText(tx, X, Y - 13); } }
    // 短くなった長さ
    if (full - len > (small ? 44 : 130)){ const m = small ? D / 2 : D * .5, p = Q(len + 6, m, 0), q = Q(full - 2, m, 0), c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], a = Math.atan2(q[1] - p[1], q[0] - p[0]); g.strokeStyle = g.fillStyle = '#ffe3cf'; g.lineWidth = 2; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); for (const [x, y, s] of [[...p, 1], [...q, -1]]){ g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.lineTo(9 * s, -5); g.lineTo(9 * s, 5); g.fill(); g.restore(); } const t = `${gone().toFixed(1)}秒 短い`; g.font = `900 ${small ? 15 : 20}px ${SANS}`; const w = g.measureText(t).width + 16; g.fillStyle = '#bd3a24'; g.fillRect(c[0] - w / 2, c[1] - 14, w, 28); g.fillStyle = '#fff4e8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, c[0], c[1]); } };
  if (S.rm) st.keep = .7;
  say(); S.reset = () => { st.keep = 3.4; st.open = 0; st.f.fill(1); say(); };
  const slide = (to, ms) => { let f = null; return { ms, drag:(k) => { if (f === null) f = st.keep; keep(lerp(f, to, k)); } }; }, knob = () => { const a = inp.getBoundingClientRect(), b = S.box.getBoundingClientRect(); return [a.left - b.left + 11 + (a.width - 22) * inv(3, 34, +inp.value), a.top - b.top + a.height / 2]; };
  S.auto = [[.35, () => S.tap(knob, null, slide(.7, 2300))], [6.4, () => S.tap(raw, () => fold(1))], [9.6, () => S.tap(raw, () => fold(0))], [13.2, () => S.tap(knob, null, slide(3.4, 900))]]; S.period = 15.4;
}); }
IT.pleat = { name:'話していない間を折りたたむ録音', en:'Pleated silence trimmer', wide:true, h:440, init:pleat, tags:['録音', '長さ', 'つまみ', '記録紙'],
  desc:'録音が、声の波を書いた1本の紙の帯になっています。「残す間」を短くすると、それより長い、話していない所だけが、じゃばらに折れて立ち上がります。紙は切らずに折るだけなので、話した所は1秒も減りません。右に空いた長さが、短くなった時間です。「もとの長さを見る」で、いつでも開けます。もとは、計器のペンが紙の帯に残す記録です。録音・動画・ログのように、「何も無い所を詰めたいが、消したくはない」画面に合います。',
  recipe:[['折る所', '話していない間のうち、「残す間」をこえた分だけ。折り目は間のまん中'], ['紙の計算', '面の長さは変えない。机の上の幅を縮めた分だけ、面が立ち上がる（高さ²＝面²−幅²）。高さは1.55倍に強めて描く'], ['開く・たたむ', '1か所0.62秒。0.13秒ずつずらし、開く時は右から、たたむ時は左から'], ['つまみ', '0.3〜3.4秒。動かすと、長い間から順に折れ始める'], ['数字のまるめ', '1か所ずつ0.1秒にまるめてから足す。札「−0.8秒」「−1.2秒」の合計と、「2.0秒 短い」がいつも合う'], ['見本の録音', '24.0秒。話した所は6か所・合計14.3秒'], ['色', '朱の机 #bd3a24・紙 #fdf7ea・墨 #1d1816']],
  reduce:'折れる途中は見せず、折った形・開いた形にすぐ替わります。',
  prompt:'録音の、話していない間を縮める画面を作ってください。背景は朱色の机 #bd3a24 で、その上に、声の波を墨で書いた白い紙の帯（#fdf7ea）を、少し斜め上から見た形で置きます。帯の長さが録音の長さです（24秒を画面の幅いっぱい）。スマホでは、帯を上から下へ流します。「残す間」のつまみ（0.3〜3.4秒）より長い、話していない所は、こえた分の紙を、間のまん中でじゃばらに折って立ち上げてください。計算：こえた長さ E を 2K 枚の面に分け、面の長さ E÷2K は変えません。机の上の幅を0へ縮めると、面の高さは √(面²−(幅÷2K)²) になります。左を向いた面は明るく、右を向いた面は暗くします。折った所の上に「−2.5秒」と縮めた秒数を書き、帯の右の空いた所に、もとの長さを点線で残して「5.7秒 短い」と両矢印で示します。話した所の波は、1つも消さないでください。「もとの長さを見る」のボタンで、右の折り目から順に0.13秒ずつずらして開き、もう一度押すと左から順にたたみます。上に「24.0 → 18.3秒」のように大きく書きます。秒数は1か所ずつ0.1秒にまるめてから足し、札の合計と全体の差を、動いている途中でも合わせてください。',
  code:`// keep：残す間（秒）。gap：話していない所
const extra = Math.max(0, gap.end - gap.start - keep);   // 折る分だけ
const paper = extra * PX;                                // 紙の長さは変わらない
const face = paper / (2 * K);                            // じゃばらの面1枚
const half = face * (1 - fold);                          // 机の上の幅（fold 0→1）
const rise = Math.sqrt(face * face - half * half);       // 立ち上がる高さ
for (let j = 0; j < K; j++){
  const x = foldX + j * 2 * half;
  drawFace(x, 0, x + half, rise, '#fffcf4');             // 上り
  drawFace(x + half, rise, x + 2 * half, 0, '#d9c9b0');  // 下り
}
// 聞く長さ ＝ もとの長さ − 折った分の合計
const total = 24 - gaps.reduce((s, g) => s + Math.max(0, g.end - g.start - keep), 0);` };
NOTE.pleat = { source:[['Audacity マニュアル：Truncate Silence（静かな所を決めた長さまで縮める機能。英語）', 'https://manual.audacityteam.org/man/truncate_silence.html']], checked:CK, verify:'静かな所を見つけて、まん中を取りのぞき、決めた長さまで縮める、という考え方は資料のとおりです。本物の道具は、音の大きさの境目で「静か」を決めます。見本は、話した所を先に決めた架空の録音で、音は出ません。' };

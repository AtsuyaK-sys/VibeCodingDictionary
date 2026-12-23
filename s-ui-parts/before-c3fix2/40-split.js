
/* ================= 4. 弦の節 → 紙面を分ける割合 =================
   弦のゆれを、1〜24この山をもつゆれの足し算で計算する。指が p にそっとふれると、p が動くゆれだけが早く消える。
   p＝2/5 なら、5の倍数の山だけが残る。だから、左に2つ・右に3つの山が見えたら、ちょうど 2：3 */
const SPLIT = `
<canvas aria-hidden="true"></canvas>
<p class="cap">写真と文章の割合</p><p class="num"></p><p class="msg"></p>
<input type="range" min="200" max="667" step="1" aria-label="写真の幅">
<div class="page"><div class="pic"><canvas aria-hidden="true"></canvas></div><div class="tx"><p class="hd">湖の朝は、音から始まる</p><p>舟をこぐ音が三つ、向こう岸へ遠ざかる。先に見えるのは、いつも水の輪のほうだ。わたしたちは桟橋で湯をわかし、輪が岸にとどくのを待つ。</p></div></div>`;
function split(el){ return app(el, 'split', '写真と文章の割合を決める画面', 'つまみを左右に動かします。左右の矢印キーは次のきれいな割合へ、上下の矢印キーは1%ずつ。', SPLIT, (S) => {
  const cv = $(S.box, 'canvas'), W = S.box.clientWidth, H = S.box.clientHeight, small = W < 600, g = canvas(cv, W, H), inp = $(S.box, 'input'), num = $(S.box, '.num'), msg = $(S.box, '.msg'), page = $(S.box, '.page'), pic = $(S.box, '.pic'), pc = $(pic, 'canvas'), hd = $(S.box, '.hd'), body = $(S.box, '.hd + p'); S.size(S.box);
  // 文章は、紙面に入る行数までにして、続きを「…」で示す（字が途中で切れない）
  const LH = parseFloat(getComputedStyle(body).lineHeight), ROOM_H = page.clientHeight - (small ? 24 : 32) - 6, fit = () => { if (st.lp === st.p) return; st.lp = st.p; const n = Math.max(1, Math.floor((ROOM_H - hd.offsetHeight) / LH)); if (n !== st.ln) body.style.webkitLineClamp = st.ln = n; }; S.refont = () => { st.lp = -1; };
  const X0 = small ? 16 : 40, L = W - X0 * 2, SY = small ? 218 : 150, AMP = small ? 34 : 42, NM = 24, CL = []; for (let b = 2; b <= 5; b++) for (let a = 1; a < b; a++) if (a / b < .67 && !(a === 2 && b === 4)) CL.push([a / b, a, b]); CL.sort((x, y) => x[0] - y[0]);
  const st = { p:.5, a:Array(NM + 1).fill(0), t:0, last:-9 }, hit = (p) => CL.find(c => Math.abs(c[0] - p) < 1e-6), PULL = [0, 0, .024, .019, .014, .011];   // きれいな割合ほど、つまみを引き寄せる幅が広い
  const snap = (v) => { const c = CL.find(c => Math.abs(c[0] - v) < PULL[c[2]]); return c ? c[0] : Math.round(v * 1000) / 1000; };
  // はじく：割り切れる所では、残したい山のてっぺん（端から 1÷(2×山の数)）をはじく。すると、山がその2倍のゆれは起きない
  function pluck(){ const c = hit(st.p), x0 = c ? .5 / c[2] : .13, b = c ? c[2] : 5; for (let n = 1; n <= NM; n++) st.a[n] = AMP * 1.02 * Math.pow(n, -.18) * Math.sin(n * Math.PI * x0) * Math.exp(-Math.max(0, n / b - 1.5) * 1.6); st.t = 0; if (S.rm) for (let n = 1; n <= NM; n++) st.a[n] *= Math.exp(-gam(n) * 2.5); talk(); }
  const gam = (n) => .1 + .004 * n * n + (n > 5 ? 2 : 0) + 30 * Math.pow(Math.sin(n * Math.PI * st.p), 2);   // ふれた所が動くゆれほど、早く消える
  // 文は、いまのゆれの様子から決める。ほかのゆれが消えて、残る山がはっきりしたら clear
  const look = () => { const c = hit(st.p); let all = 0, oth = 0; for (let n = 1; n <= NM; n++){ const v = Math.abs(st.a[n]); all += v; if (!c || n !== c[2]) oth += v; } return { c, clear:!!c && (S.rm || (all - oth > 1.2 && oth < (all - oth) * .3)), dead:!c && (S.rm || all < 4) }; };
  let told = ''; function talk(){ const { c, clear, dead } = look(), t = c ? clear || st.t > 1 ? `左に${c[1]}つ、右に${c[2] - c[1]}つの山が残りました。` : '指がじゃまするゆれから、消えていきます。' : dead ? '山が1つも残りません。きれいな割合から、ずれています。' : '指がどのゆれもじゃまして、消えていきます。'; if (t !== told){ told = t; msg.textContent = t; } }
  function say(){ const c = hit(st.p), l = Math.round(st.p * 100); num.textContent = c ? `${c[1]} : ${c[2] - c[1]}` : `${l} : ${100 - l}`; num.toggleAttribute('data-off', !c); talk(); inp.value = Math.round(st.p * 1000); inp.setAttribute('aria-valuetext', c ? `${c[1]}対${c[2] - c[1]}` : `${l}対${100 - l}`); }
  function set(v, ring = true){ const p = clamp(v, .2, 2 / 3), was = st.p; st.p = p; if (ring && Math.abs(p - was) > 1e-6 && (hit(p) || S.t - st.last > .22)){ pluck(); st.last = S.t; } say(); }
  inp.oninput = () => { set(snap(+inp.value / 1000)); S.kick(); }; inp.onchange = () => { pluck(); S.kick(); };
  inp.onkeydown = (e) => { const d = { ArrowRight:1, ArrowLeft:-1 }[e.key], u = { ArrowUp:.01, ArrowDown:-.01 }[e.key]; if (!d && !u) return; e.preventDefault(); if (u) set(Math.round((st.p + u) * 100) / 100); else { const c = d > 0 ? CL.find(c => c[0] > st.p + 1e-6) : [...CL].reverse().find(c => c[0] < st.p - 1e-6); if (c) set(c[0]); } S.say(num.textContent + '。' + msg.textContent); S.kick(); };
  inp.onfocus = inp.onblur = () => S.paint();
  inp.style.left = X0 - 22 + L * .2 + 'px'; inp.style.width = L * .467 + 44 + 'px'; inp.style.top = SY - 50 + 'px'; page.style.left = X0 + 'px'; page.style.width = L + 'px';
  S.sim = (dt) => { st.t += dt; let e = 0; for (let n = 1; n <= NM; n++){ st.a[n] *= Math.exp(-gam(n) * dt); e += Math.abs(st.a[n]); } talk(); return !S.rm && e > .3; };
  const wood = layer(W, H, (q) => { q.fillStyle = '#4a2a18'; q.fillRect(0, 0, W, H); const r = rng(12); for (let i = 0; i < 150; i++){ const y = r() * H, a = 3 + r() * 9, f = .004 + r() * .006, k = r() * 9; q.strokeStyle = r() < .55 ? `rgba(28,12,5,${.08 + r() * .22})` : `rgba(190,120,70,${.04 + r() * .1})`; q.lineWidth = .6 + r() * 2.2; q.beginPath(); for (let x = 0; x <= W; x += 12) q.lineTo(x, y + a * Math.sin(x * f + k) + 2.5 * Math.sin(x * .021 + k * 2)); q.stroke(); }
    const G = q.createLinearGradient(0, SY - 70, 0, SY + 70); G.addColorStop(0, 'rgba(20,8,3,0)'); G.addColorStop(.5, 'rgba(20,8,3,.55)'); G.addColorStop(1, 'rgba(20,8,3,0)'); q.fillStyle = G; q.fillRect(0, SY - 70, W, 140);
    for (const [p, , b] of CL){ const R = [0, 0, 6, 5, 4, 3.2][b]; q.fillStyle = '#efe2c4'; q.beginPath(); q.arc(X0 + p * L, SY + AMP + (small ? 12 : 15), R, 0, TAU); q.fill(); }
    for (const x of [X0, X0 + L]){ q.fillStyle = '#efe2c4'; q.beginPath(); q.roundRect(x - 4, SY - 24, 8, 48, 3); q.fill(); q.fillStyle = 'rgba(60,30,10,.35)'; q.fillRect(x + 1, SY - 22, 2, 44); } });
  // 写真：霧の湖。窓の広さに合わせて切り取る
  const PW = Math.ceil(L * .667) + 2, PH = page.clientHeight || 150, photo = layer(PW, PH, (q) => { const G = q.createLinearGradient(0, 0, 0, PH); G.addColorStop(0, '#f2c9a0'); G.addColorStop(.42, '#f7e3c6'); G.addColorStop(.52, '#cfd9d4'); G.addColorStop(1, '#4e7a80'); q.fillStyle = G; q.fillRect(0, 0, PW, PH); const r = rng(5), ridge = (y, h, c, s) => { q.fillStyle = c; q.beginPath(); q.moveTo(0, PH * .54); for (let x = 0; x <= PW; x += 4) q.lineTo(x, y - h * (.5 + .3 * Math.sin(x * .011 * s + s) + .2 * Math.sin(x * .031 * s + 2 * s))); q.lineTo(PW, PH * .54); q.fill(); }; ridge(PH * .42, PH * .3, '#c9a894', 1); ridge(PH * .48, PH * .22, '#9a8f8c', 1.7); ridge(PH * .53, PH * .14, '#5f6f72', 2.6);
    q.fillStyle = 'rgba(255,250,240,.5)'; q.fillRect(0, PH * .5, PW, PH * .07); for (let i = 0; i < 90; i++){ const y = PH * (.56 + .44 * Math.pow(r(), 1.3)); q.strokeStyle = `rgba(255,245,225,${.1 + r() * .22})`; q.lineWidth = 1; q.beginPath(); const x = r() * PW; q.moveTo(x, y); q.lineTo(x + 14 + r() * 50, y); q.stroke(); }
    for (const [x, y, k] of [[.18, .72, 1], [.4, .64, .62], [.62, .8, 1.25], [.86, .68, .75]]){ q.save(); q.translate(PW * x, PH * y); const z = k * Math.min(PH / 170, PW / 380); q.scale(z, z); q.strokeStyle = 'rgba(255,250,238,.6)'; for (let i = 1; i < 4; i++){ q.beginPath(); q.ellipse(0, 9, 22 + i * 13, 3 + i * 2.2, 0, 0, TAU); q.stroke(); } q.fillStyle = '#2c2420'; q.beginPath(); q.moveTo(-26, 0); q.quadraticCurveTo(0, 14, 28, -3); q.lineTo(20, 8); q.lineTo(-18, 8); q.fill(); q.fillRect(-4, -15, 6, 14); q.beginPath(); q.arc(-1, -19, 4, 0, TAU); q.fill(); q.strokeStyle = '#2c2420'; q.lineWidth = 1.6; q.beginPath(); q.moveTo(-2, -9); q.lineTo(20, 12); q.stroke(); q.restore(); } });
  pc.width = photo.width; pc.height = photo.height; pc.getContext('2d').drawImage(photo, 0, 0); pc.style.width = PW + 'px'; pc.style.height = PH + 'px';
  S.draw = () => { const p = st.p, px = X0 + p * L, c = hit(p), M = small ? 120 : 220; g.drawImage(wood, 0, 0, W, H); pic.style.width = p * 100 + '%'; pc.style.transform = `translateX(${(p * L - PW) * .5}px)`; fit();
    const y = new Float32Array(M + 1), e = new Float32Array(M + 1), ph = []; for (let n = 1; n <= NM; n++) ph[n] = Math.cos(TAU * .85 * n * st.t); for (let i = 0; i <= M; i++) for (let n = 1; n <= NM; n++){ if (Math.abs(st.a[n]) < .05) continue; const s = st.a[n] * Math.sin(n * Math.PI * i / M); y[i] += s * (S.rm ? 1 : ph[n]); e[i] += s * s; }
    const X = (i) => X0 + i / M * L, soft = (v) => AMP * Math.tanh(v / AMP), E = (i) => soft(Math.sqrt(e[i]) * 1.15);
    // ゆれの幅（残像）。左右で色を分ける
    for (const [f, col] of [[0, '233,150,58'], [1, '246,232,200']]){ g.save(); g.beginPath(); g.rect(f ? px : 0, 0, f ? W : px, H); g.clip(); g.fillStyle = `rgba(${col},.3)`; g.strokeStyle = `rgba(${col},.75)`; g.lineWidth = 1.2; for (const s of [1, -1]){ g.beginPath(); g.moveTo(X0, SY); for (let i = 0; i <= M; i++) g.lineTo(X(i), SY + s * E(i)); g.lineTo(X0 + L, SY); g.fill(); g.stroke(); } g.strokeStyle = `rgb(${col})`; g.lineWidth = small ? 2.6 : 3.4; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= M; i++) g.lineTo(X(i), SY + soft(y[i])); g.stroke(); g.restore(); }
    // 山の数。残った山がはっきりしてから数を出す
    if (c && look().clear){ g.font = `900 ${small ? 14 : 16}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let k = 0; k < c[2]; k++){ const x = X0 + (k + .5) / c[2] * L, lf = k < c[1]; g.fillStyle = lf ? '#e9963a' : '#f6e8c8'; g.beginPath(); g.arc(x, SY - AMP - (small ? 11 : 11), small ? 10 : 12, 0, TAU); g.fill(); g.fillStyle = '#2d170b'; g.fillText(lf ? k + 1 : k - c[1] + 1, x, SY - AMP - 10.5); } }
    // つまみ：弦にそっとふれる指。下の紙面の境目まで線を引く
    const bot = page.offsetTop; g.strokeStyle = '#fff8e6'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, SY); g.lineTo(px, bot); g.stroke(); g.fillStyle = c ? '#fff8e6' : '#c9b48e'; g.strokeStyle = '#2d170b'; g.lineWidth = 2; g.beginPath(); g.arc(px, SY + AMP + (small ? 12 : 15), small ? 12 : 14, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(px - 5, SY + 8); g.lineTo(px + 5, SY + 8); g.lineTo(px + 7, SY + AMP); g.lineTo(px - 7, SY + AMP); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(px, SY + 5, 6, 6, 0, 0, TAU); g.fill(); g.stroke(); if (document.activeElement === inp && inp.matches(':focus-visible')){ g.strokeStyle = '#ffd98a'; g.lineWidth = 3; g.beginPath(); g.arc(px, SY + AMP + (small ? 12 : 15), 19, 0, TAU); g.stroke(); } };
  pluck(); say(); S.reset = () => { st.p = .5; pluck(); say(); };
  const slide = (to) => { const from = { v:0 }; let f = null; return { ms:1100, drag:(k) => { if (f === null) f = st.p; from.v = lerp(f, to, k); set(k > .995 ? to : snap(from.v)); } }; }, knob = () => [X0 + st.p * L, SY + AMP + 12];
  S.auto = [[1.7, () => S.tap(knob, pluck, slide(.44))], [5, () => S.tap(knob, pluck, slide(.4))], [9.6, () => S.tap(knob, pluck, slide(.25))], [14, S.reset]]; S.period = 14.1;
}); }
IT.split = { name:'弦の節で、きれいな割合を見つける', en:'String-node ratio divider', wide:true, h:440, init:split, tags:['割合', '区切り', 'つまみ', '弦'],
  desc:'写真と文章の境目を動かすつまみが、弦にそっとふれる指になっています。2：3 のようなきれいな割合に来ると、弦に山が残り、左に2つ・右に3つと、割合がそのまま山の数で見えます。ずれた所では、どのゆれも指にじゃまされて、山が残らずに止まります。もとは、弦の節（動かない点）です。つまみも、きれいな割合ほど強く引き寄せられます。画面の分割・写真の切り取り・配分のように、「だいたい」ではなく「ちょうど」に合わせたい場面に合います。',
  recipe:[['ゆれの計算', '1〜24この山をもつゆれの足し算。指が p にふれると、sin²(山の数×π×p) が大きいゆれほど早く消える'], ['残る山', '2：3（p＝2/5）なら、5の倍数の山だけが残り、4秒たっても半分より大きくゆれている。6つ以上の細かい山は、指の太さで早く消える'], ['引き寄せる幅', '1：1 は±2.4%、3つに分けると±1.9%、4つ±1.4%、5つ±1.1%'], ['山の番号', 'ほかのゆれが十分に消えて、山がはっきりしてから出す'], ['キー', '左右の矢印は次のきれいな割合へ、上下の矢印は1%ずつ'], ['色', 'くるみの木 #4a2a18・左の山 #e9963a・右の山 #f6e8c8']],
  reduce:'弦はゆれず、残る山の形を止まった線で見せます。',
  prompt:'紙面の写真と文章の割合を決める画面を作ってください。背景は、くるみの木目（#4a2a18）。上に1本の弦を左右いっぱいに張り、その真下に、弦と同じ幅の紙面（左が霧の湖の写真、右が明朝の文章）を置きます。境目のつまみは本物の range の input で、弦にそっとふれる指の形にし、つまみから紙面の境目まで細い線を引きます。弦のゆれは、山が1〜24このゆれの足し算で計算します。つまみを動かすたびに、残したい山のてっぺんをはじき、山が n このゆれを、毎秒 0.1＋30×sin²(nπp) の速さで弱めます（6つ以上の細かい山には、さらに毎秒2を足します）（p はつまみの位置）。すると 2：3 では5この山だけが残り、割り切れない所ではすぐに止まります。ゆれの幅を半透明で残し、左の山をだいだい #e9963a、右の山を生成り #f6e8c8 に分け、山の上に「1 2｜1 2 3」と番号を付けます。割合は「2 : 3」と大きく書き、「左に2つ、右に3つの山が残りました」と、ゆれの様子を見て書きます。2〜5つに分ける割合の所には丸い目印を付け、近づくとつまみが吸い付くようにします（単純な割合ほど広く）。左右の矢印キーで次のきれいな割合へ、上下の矢印キーで1%ずつ動くようにしてください。',
  code:`// n＝山の数。指（p）の所が動くゆれほど、早く消える
const damping = (n) => .1 + .004 * n * n + 30 * Math.sin(n * Math.PI * p) ** 2;
function step(dt){
  time += dt;
  for (let n = 1; n <= 24; n++) amp[n] *= Math.exp(-damping(n) * dt);
}
const stringY = (x) => {                 // x は 0〜1
  let y = 0;
  for (let n = 1; n <= 24; n++)
    y += amp[n] * Math.sin(n * Math.PI * x) * Math.cos(2 * Math.PI * .85 * n * time);
  return y;
};
// p = 2/5 なら sin(5π・2/5) = 0。5この山のゆれは、じゃまされずに残る
slider.oninput = () => { p = snap(slider.value / 1000); pluck(); };` };
NOTE.split = { source:[['String harmonic（Wikipedia。弦を何等分かした所の節と、軽くふれて出す音。英語）', 'https://en.wikipedia.org/wiki/String_harmonic']], checked:CK, verify:'n等分の所に節があること、軽くふれると、その節をもつ音だけが取り出せることは資料のとおりです。弱まる速さの式は、「ふれた所が動くゆれほど止まる」という考えを簡単にした自作の式です。本物の弦は、1秒に何百回もゆれます。見本は、見えるようにとても遅くしています。' };

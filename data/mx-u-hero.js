/* 画面の演出 表現集 — 最初の画面
   サイトを開いてから5秒で、何の店かが分かり、次に押す所まで目が届く画面。止まった1枚がポスターになるように組んでから動かす。
   hero() … 画面の土台。下に絵（Canvas）、上に本物の文字とボタン（HTML）。画面の半分が見えてから始まり、end 秒で決めの1枚になる。
            文字の大きさは、画面の幅と高さに対する割合（cqw・cqh）で決める */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm, Spring } = MX, PI = Math.PI, { sin, cos, tan, abs, sqrt, min, max, pow, floor, ceil, round, hypot, atan2, exp } = Math;
const P = 'mx-u-hero', IT = {}, NOTE = {}, CK = '2026年12月23日';
const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const pr = (t, a, d, e = ease.outCubic) => e(clamp((t - a) / d));                       // a 秒から d 秒かけて 0→1
const chars = (s) => [...s].map(c => `<i>${c}</i>`).join('');                           // 1文字ずつ動かす見出し。読み上げは親の aria-label で1つの文にする
const sheet = (w, h, d, f) => { const c = document.createElement('canvas'); c.width = ceil(w * d); c.height = ceil(h * d); const g = c.getContext('2d'); g.scale(d, d); f(g, w, h); return c; };   // 先に描いておく絵
/* build(S) で S.draw = (T) => {}（描く）と、いるなら S.tick = (dt, T) => {}（計算）を書く。T は幕が上がってからの秒数 */
function hero(el, name, end, html, build, o = {}){
  const rm = MX.still(), off = MX.view2(el, (S) => {
    const ui = document.createElement('div'); ui.className = P + '-ui'; ui.innerHTML = html; S.box.append(ui);
    Object.assign(S, { ui, T:0, end, rm, nar:S.w < 600, $:(q) => ui.querySelector(q), $$:(q) => [...ui.querySelectorAll(q)],
      redraw(){ for (const m of MX._live) if (m.box === S.box) m.adv(0); },
      skip(){ if (S.T < end){ S.T = end; S.redraw(); } } });                              // 文字キーで進む人・急ぐ人は、待たずに終わりの画面へ
    let go = rm;
    build(S);
    S.sim = (dt) => { if (!go){ const b = S.box.getBoundingClientRect(); if (min(b.bottom, innerHeight) - max(b.top, 0) < min(b.height, innerHeight) * .5) return; go = true; } S.T += dt; if (S.tick) S.tick(dt, S.T); };
    S.frame = (dt) => S.draw(S.T, dt);
    ui.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) S.skip(); });
    S.box.addEventListener('click', (e) => { const b = e.target.closest('.mx-play'); if (b && /止/.test(b.textContent) && S.T >= end){ S.T = 0; if (S.reset) S.reset(); } });   // 動きを減らす設定で「動かす」を押した時は、はじめから
  }, { cls:`${P} ${P}-${name}`, still:o.still ?? end });
  return off;
}
const put = (e, x, y, a = 1, x2 = '') => { e.style.transform = `translate(${x}px, ${y}px) ${x2}`; e.style.opacity = a; };
/* シェーダーで描く画面の土台。U：シェーダーに渡す値（数か配列）、build(S) で S.draw = (T, dt) => {}（文字の位置と、渡す値を決める） */
function heroGL(el, name, end, html, frag, U, build, o = {}){
  const rm = MX.still();
  return MX.shade(el, frag, { cls:`${P} ${P}-${name}`, still:o.still ?? end, dpr:o.dpr || 1.5, uniforms:U, setup:(S) => {
    const ui = document.createElement('div'); ui.className = P + '-ui'; ui.innerHTML = html; S.box.append(ui); const w = S.box.clientWidth, h = S.box.clientHeight;
    const set = (k, ...v) => { const u = S.U[k]; v.length > 1 ? u.value.set(...v) : u.value = v[0]; };
    S.T3 = S.T; Object.assign(S, { ui, w, h, set, T:0, end, rm, nar:w < 600, $:(q) => ui.querySelector(q), $$:(q) => [...ui.querySelectorAll(q)],
      redraw(){ S.draw(S.T, 0); for (const m of MX._live) if (m.box === S.box) m.adv(0); }, skip(){ if (S.T < end){ S.T = end; S.redraw(); } } });
    let go = rm; build(S); S.draw(0, 0);
    S.sim = (dt) => { if (!go){ const b = S.box.getBoundingClientRect(); if (min(b.bottom, innerHeight) - max(b.top, 0) < min(b.height, innerHeight) * .5) return; go = true; } S.T += dt; S.draw(S.T, dt); };
    ui.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) S.skip(); });
    S.box.addEventListener('click', (e) => { const b = e.target.closest('.mx-play'); if (b && /止/.test(b.textContent) && S.T >= end){ S.T = 0; if (S.reset) S.reset(); } });
  } });
}

/* ---------- 大根の農園 ---------- 切り絵。抜いた穴が、申しこみの場所になる */
IT.daikon = { name:'大根の農園：抜いた穴が、申しこみの窓口になる', en:'Pull to Open', h:540, wide:true, tags:['切り絵', '農園', 'ためて放す', '申しこみ'],
  init:(el) => hero(el, 'daikon', 5.4, `
    <p class="nm">土居ノ上農園</p><nav><a>畑の日記</a><a>野菜</a><a>行き方</a></nav>
    <div class="wd"><h3 aria-label="抜きたて。">${chars('抜きたて。')}</h3></div>
    <p class="ld">朝六時に土から出して、<br>その日の夕ごはんに。</p>
    <div class="hole"><p class="k">次の金曜便</p><p class="n"><b>14</b>本</p><button type="button" aria-pressed="false"><span>1本、</span>取り置く</button><p class="v">空いた穴から、<br>次の種をまきます。</p></div>`, (S) => {
    const { w, h, dpr:D, nar, ui, $, $$ } = S, C = { sky:'#f6c445', soil:'#5b3422', so2:'#4d2a1b', so3:'#683e29', hole:'#23110b', white:'#fbf6e9', shade:'#e9dfc8', green:'#c3d479', leaf:'#2f6a3c', leaf2:'#418249', glove:'#fffdf6', sleeve:'#d5492f' };
    const gy = round(h * (nar ? .355 : .39)), L = nar ? w * .62 : min(w * .42, h * .8), R = L * (nar ? .262 : .195), hx = nar ? w - R - 14 : w * .79, bury = .15, DEP = L * (1 - bury);
    // 大根の横はば（s：葉の付け根0 → 先1）。穴も同じ式で描くので、形がぴったり合う
    const prof = (s) => R * sqrt(clamp(s / .07)) * (1 - .12 * s * s) * (s < .5 ? 1 : pow(cos((s - .5) * PI), .72)), bend = (s) => R * .16 * sin(s * 2.6 - .2);
    const body = (g, grow = 0, from = 0) => { g.beginPath(); const n = 60; for (let i = 0; i <= n; i++){ const s = from + (1 - from) * i / n, x = bend(s) + prof(s) + grow; i ? g.lineTo(x, s * L + grow * .6 * s) : g.moveTo(x, s * L); } for (let i = n; i >= 0; i--){ const s = from + (1 - from) * i / n; g.lineTo(bend(s) - prof(s) - grow, s * L + grow * .6 * s); } g.closePath(); };
    const paper = (g, W, H, k = .05, seed = 3) => { const r = rng(seed); g.save(); g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < W * H / 26; i++){ g.fillStyle = r() < .5 ? `rgba(255,255,255,${k * r()})` : `rgba(40,16,0,${k * r()})`; g.fillRect(r() * W, r() * H, 1 + r() * 2.2, 1); } g.restore(); };
    const M = 26, dk = sheet(R * 2.6 + M * 2, L + M * 2, D, (g, W, H) => {
      g.translate(W / 2, M); g.save(); g.shadowColor = 'rgba(40,16,4,.42)'; g.shadowBlur = 9 * D; g.shadowOffsetX = 3 * D; g.shadowOffsetY = 5 * D; g.fillStyle = C.white; body(g); g.fill(); g.restore();
      g.save(); body(g); g.clip(); g.fillStyle = C.shade; g.beginPath(); g.moveTo(R * 2, 0); for (let i = 0; i <= 30; i++){ const s = i / 30; g.lineTo(bend(s) + prof(s) * (.62 - .08 * sin(s * 5)), s * L); } g.lineTo(R * 2, L); g.fill();
      g.shadowColor = 'rgba(40,30,4,.3)'; g.shadowBlur = 4 * D; g.shadowOffsetY = 2 * D; g.fillStyle = C.green; g.beginPath(); g.moveTo(-R * 2, -9); g.lineTo(R * 2, -9); for (let i = 0; i <= 14; i++) g.lineTo(R * (1.3 - 2.6 * i / 14), L * (.17 + .018 * sin(i * 1.9) + .012 * sin(i * 4.3))); g.closePath(); g.fill(); g.shadowColor = 'transparent';
      g.strokeStyle = '#cdbf9f'; g.lineWidth = 1.6; g.lineCap = 'round'; for (const [s, x, l] of [[.3, -.7, .34], [.38, .22, .3], [.47, -.3, .42], [.56, .3, .3], [.63, -.62, .3], [.72, -.05, .3], [.8, -.4, .22], [.87, .02, .16]]){ g.beginPath(); g.moveTo(bend(s) + R * x, s * L); g.quadraticCurveTo(bend(s) + R * (x + l / 2), s * L + 5, bend(s) + R * (x + l), s * L - 1); g.stroke(); }
      g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); paper(g, W * D, H * D, .1); });
    /* 土と空（動かない所は、先に1枚に描く） */
    const wav = (x, a, k, s) => gy + a * noise(x * .012 + s, s) + k;
    const bx = w * .32, by = gy - 140, bw = w * 1.86, bh = h - by, bg = sheet(bw, bh, D, (g) => { const r = rng(9); g.translate(bx, -by); g.fillStyle = C.sky; g.fillRect(-bx, by, bw, bh);   // カメラが引いても足りるように、左右に広く描いておく
      g.fillStyle = '#fbdc7c'; g.beginPath(); g.arc(nar ? w * .26 : w * .93, nar ? gy * .62 : gy * .98, nar ? 46 : 92, 0, TAU); g.fill();
      const lay = (col, k, a, s) => { g.save(); g.shadowColor = 'rgba(30,10,0,.45)'; g.shadowBlur = 8 * D; g.shadowOffsetY = -2 * D; g.fillStyle = col; g.beginPath(); g.moveTo(-bx - 20, h + 20); for (let x = -bx - 20; x <= bw - bx + 20; x += 9) g.lineTo(x, wav(x, a, k, s)); g.lineTo(bw - bx + 20, h + 20); g.fill(); g.restore(); };
      lay(C.so3, 0, 5, 1.5); lay(C.soil, h * .035, 9, 4.2); lay(C.so2, h * .5, 26, 7.7);
      for (let i = 0; i < (nar ? 28 : 84); i++){ const x = r() * bw - bx, y = gy + 34 + r() * (h - gy - 40), a = 2 + r() * 6; g.fillStyle = r() < .5 ? '#7b4e35' : '#3d2014'; g.beginPath(); g.ellipse(x, y, a * 1.4, a, r() * 3, 0, TAU); g.fill(); }
      g.setTransform(1, 0, 0, 1, 0, 0); paper(g, bw * D, bh * D, .09, 5); });
    const holeArt = sheet(R * 2.8, DEP + 40, D, (g, W) => { g.translate(W / 2, -bury * L); g.save(); g.shadowColor = '#8b5a3d'; g.shadowBlur = 0; g.shadowOffsetX = 2.5 * D; g.shadowOffsetY = 1.5 * D; g.fillStyle = C.hole; body(g, 4, bury); g.fill(); g.restore(); g.save(); body(g, 4, bury); g.clip(); g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 16; g.shadowColor = '#000'; g.shadowBlur = 14 * D; body(g, 11, bury); g.stroke(); g.restore(); });
    /* 葉：1枚ずつ、軸を少しずつ曲げて描く。droop は、下へたれる強さ */
    const fr = rng(21), FR = [...Array(11)].map((_, i) => ({ a:(i - 5) / 5 * (.95 + fr() * .2), l:(nar ? .5 : .56) * (.8 + fr() * .3) * L * (1 - .2 * abs(i - 5) / 5), c:i % 2, d:.55 + fr() * .5, p:fr() * 6 })).sort((a, b) => abs(b.a) - abs(a.a));
    const frond = (g, x, y, a0, len, col, droop, wide) => { const n = 13, st = len / n; let a = a0; const pt = [[x, y, a]]; for (let i = 1; i <= n; i++){ let da = mod(PI / 2 - a + PI, TAU) - PI; a += da * droop * pow(i / n, 1.2) * .2; x += cos(a) * st; y += sin(a) * st; pt.push([x, y, a]); }
      g.fillStyle = col; g.beginPath(); for (let i = 3; i < n; i++){ const [px, py, pa] = pt[i], k = i / n, q = len * .17 * wide * (.35 + 1.1 * sin(k * 2.5)); for (const s of [-1, 1]){ const b = pa + s * .95, ex = px + cos(b) * q, ey = py + sin(b) * q, nx = -sin(b), ny = cos(b), m = q * .34; g.moveTo(px, py); g.quadraticCurveTo(px + cos(b) * q * .55 + nx * m, py + sin(b) * q * .55 + ny * m, ex, ey); g.quadraticCurveTo(px + cos(b) * q * .55 - nx * m, py + sin(b) * q * .55 - ny * m, px, py); } }
      const [tx, ty, ta] = pt[n], q = len * .2 * wide; g.moveTo(tx - cos(ta) * q * .5, ty - sin(ta) * q * .5); g.quadraticCurveTo(tx - sin(ta) * q * .5, ty + cos(ta) * q * .5, tx + cos(ta) * q, ty + sin(ta) * q); g.quadraticCurveTo(tx + sin(ta) * q * .5, ty - cos(ta) * q * .5, tx - cos(ta) * q * .5, ty - sin(ta) * q * .5); g.fill();
      g.strokeStyle = '#a9c36a'; g.lineCap = 'round'; for (let i = 0; i < n; i++){ g.lineWidth = lerp(R * .13, 1.2, i / n); g.beginPath(); g.moveTo(pt[i][0], pt[i][1]); g.lineTo(pt[i + 1][0], pt[i + 1][1]); g.stroke(); } };
    const leaves = (g, x, y, up, gather, droop, t, k = 1) => { for (const f of FR) frond(g, x, y, up + f.a * lerp(1, .13, gather), f.l * k * lerp(1, 1.12, gather), f.c ? C.leaf : C.leaf2, f.d * droop * (1 - gather) + .03 * sin(t * 1.4 + f.p), lerp(1, .62, gather)); };
    /* 軍手 */
    const hand = (g, x, y, tilt) => { const u = nar ? .74 : .96; g.save(); g.translate(x, y); g.rotate(tilt); g.scale(u, u); g.shadowColor = 'rgba(40,16,4,.4)'; g.shadowBlur = 8 * D; g.shadowOffsetY = 4 * D; const rr = (a, b, c, d, r) => { g.beginPath(); g.roundRect(a, b, c, d, r); g.fill(); };
      g.fillStyle = C.sleeve; g.beginPath(); g.moveTo(20, -52); g.lineTo(70, -34); g.lineTo(190, -420); g.lineTo(90, -440); g.fill(); g.fillStyle = C.glove; g.save(); g.translate(34, -32); g.rotate(.32); rr(-26, -26, 52, 34, 8); g.restore(); rr(-30, -26, 74, 62, 20); g.shadowBlur = 2 * D; g.shadowOffsetY = 1.5 * D; for (let i = 0; i < 4; i++) rr(-37, -25 + i * 15.5, 58 - i * 3, 16.5, 8.2);
      g.shadowColor = 'transparent'; g.strokeStyle = '#d9cfb6'; g.lineWidth = 1.5; for (let i = 0; i < 3; i++){ g.beginPath(); g.moveTo(26, -14 + i * 13); g.lineTo(37, -14 + i * 13); g.stroke(); } g.restore(); };
    /* 飛びちる土 */
    const cr = rng(5), clods = [...Array(nar ? 18 : 26)].map((_, i) => { const late = i % 3 === 2; return { t:late ? 3.36 : 2.36 + cr() * .12, x:late ? (cr() < .5 ? -L * (.86 + cr() * .18) : cr() * L * .3) : (cr() - .5) * R * 2.2, vx:(cr() - .5) * (late ? 160 : 420), vy:-(late ? 90 + cr() * 130 : 240 + cr() * 330), r:2.5 + cr() * 6, late, a:cr() * 6, z:cr() * 14 }; });
    /* カメラ：抜ける時だけ引いて、大根・葉・手をまるごと画面に入れる。落ちるのと一緒に、もとの大きさへもどる */
    const cam = (t) => { const k = track([[1.98, 0], [2.5, 1, ease.inOutQuad], [2.86, 1], [3.36, 0, ease.inOutQuad]], t), z = lerp(1, nar ? .9 : .6, k); return [z, lerp(hx, w * (nar ? .56 : .6), k) - hx * z, lerp(gy, h * (nar ? .6 : .775), k) - gy * z]; };
    const cx0 = hx, fin = { x:(nar ? w * .035 : w * .045) + L, y:gy - R * .86 };       // 横たわった時の、葉の付け根
    const pull = (t) => track([[.7, 0], [1.02, -9, ease.outQuad], [1.25, -2, ease.inOutQuad], [1.4, -2], [1.72, -20, ease.outQuad], [1.92, -10, ease.inOutQuad], [2.34, -30, ease.inQuad], [2.78, -(L * .86 + 26), ease.outCubic]], t);
    const wd = $('.wd'), ti = $$('h3 i'), hole = $('.hole'), btn = $('button'), bits = [...hole.children]; let res = 0, at = -9, was = null;
    ui.style.setProperty('--gy', gy + 'px'); Object.assign(hole.style, { left:hx - R + 'px', width:R * 2 + 'px', height:DEP + 'px' });
    btn.onclick = () => { S.skip(); res = res ? 0 : 1; at = S.rm ? -9 : S.T; btn.setAttribute('aria-pressed', !!res); btn.innerHTML = res ? '取り置き済み' : '<span>1本、</span>取り置く'; $('.n b').textContent = 14 - res; S.redraw(); };
    S.draw = (t) => { const g = S.g, [z, zx, zy] = cam(t); g.fillStyle = C.sky; g.fillRect(0, 0, w, h); g.save(); g.translate(zx, zy); g.scale(z, z); g.drawImage(bg, -bx, by, bw, bh); wd.style.transform = `translate(${zx}px, ${zy}px) scale(${z})`;
      const dy = pull(t), out = t > 2.35, sw = pr(t, 2.72, .64, ease.inOutQuad), fall = pr(t, 2.78, .58, ease.inQuad), hop = t > 3.36 ? 11 * sin(PI * clamp((t - 3.36) / .26)) + 3 * sin(PI * clamp((t - 3.62) / .16)) : 0;
      if (out) { const k = clamp(-dy / DEP); g.drawImage(holeArt, hx - R * 1.4, gy, R * 2.8, DEP + 40); }
      const th = sw * PI / 2, mid = L * .5, cxA = cx0, cyA = gy - bury * L + dy + mid, cxB = fin.x - mid, cyB = fin.y, X = lerp(cxA, cxB, sw), Y = lerp(cyA, cyB, fall) - hop, ox = X + sin(th) * mid, oy = Y - cos(th) * mid;       // 葉の付け根の位置
      const mound = () => { g.fillStyle = C.so3; g.beginPath(); const a = 1 + clamp(-dy / 26) * .8 * (1 - sm(2.36, 2.6, t)); for (const s of [-1, 1]){ g.moveTo(hx + s * R * 2.1, gy + 7); g.quadraticCurveTo(hx + s * R * 1.5, gy - 9 * a, hx + s * R * 1.02, gy - 7 * a); g.quadraticCurveTo(hx + s * R * .98, gy + 2, hx + s * R * 1.0, gy + 8); } g.fill(); };
      if (t >= 2.78) mound();
      const inG = 1 - pr(t, 2.72, .1, ease.linear), grip = pr(t, .3, .3, ease.inOutQuad) * (1 - pr(t, 2.9, .4, ease.outCubic)), strain = sm(2, 2.3, t) * (1 - sm(2.36, 2.5, t));
      const jit = strain * 1.4 * sin(t * 70);
      g.save(); if (inG > 0 && !(t > 2.78)){ g.beginPath(); g.rect(0, -999, w, 999 + gy + 3); g.clip(); }   // 土の中にある間は、地面から上だけを見せる
      g.save(); g.translate(ox + jit, oy); g.rotate(th); g.drawImage(dk, -(R * 1.3 + M), -M, R * 2.6 + M * 2, L + M * 2); g.restore(); g.restore();
      if (sw > .9){ g.save(); g.globalAlpha = .4 * (1 - hop / 16); g.fillStyle = '#1c0a04'; g.beginPath(); g.ellipse(fin.x - L * .52, gy + R * .13 + 5, L * .44, 6, 0, 0, TAU); g.fill(); g.restore(); g.save(); g.translate(ox, oy); g.rotate(th); g.drawImage(dk, -(R * 1.3 + M), -M, R * 2.6 + M * 2, L + M * 2); g.restore(); }
      const up = -PI / 2 + th, sq = t > 3.36 ? .25 * sin((t - 3.36) * 15) * exp(-(t - 3.36) * 4) : 0; leaves(g, ox + jit + cos(up) * 3, oy + sin(up) * 3, up + sq - .34 * sw, max(grip, .4 * sw), lerp(.75, .42, sw), t, lerp(nar ? .8 : .86, nar ? .82 : .9, sw));   // 横たわった葉は、束ねぎみにして題字にかけない
      const hd = nar ? 40 : 52, hy = lerp(-150 - oy, 0, pr(t, 0, .5, ease.outCubic)), gone = pr(t, 2.86, .5, ease.inCubic); if (t < 3.4) hand(g, ox + jit + sin(th) * hd * .6 + gone * 90, oy - hd * cos(th) + hy - gone * 420, th * .5);
      if (t < 2.78) mound();
      for (const c of clods){ const q = t - c.t; if (q < 0) continue; const x0 = (c.late ? fin.x : hx) + c.x, yy = gy + 2 - c.r * .4 + c.vy * q + 620 * q * q, land = -c.vy / 620, qq = min(q, land); g.save(); g.translate(x0 + c.vx * qq, q > land ? gy + 1 + c.z : yy + c.z * q / land); g.rotate(c.a + qq * 9); g.fillStyle = c.a > 3 ? C.so2 : C.so3; g.beginPath(); g.moveTo(-c.r, -c.r * .5); g.lineTo(c.r * .2, -c.r); g.lineTo(c.r, c.r * .1); g.lineTo(c.r * .1, c.r * .8); g.fill(); g.restore(); }
      if (res || t - at < .5){ const k = res ? (S.rm ? 1 : ease.outBack(clamp((t - at) / .55))) : 1 - clamp((t - at) / .3); g.save(); g.translate(hx, gy + 1); g.scale(k, k); g.strokeStyle = C.leaf2; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 10); g.quadraticCurveTo(2, -10, 0, -24); g.stroke(); g.fillStyle = C.leaf2; for (const s of [-1, 1]){ g.beginPath(); g.moveTo(0, -22); g.bezierCurveTo(s * 8, -46, s * 34, -46, s * 36, -34); g.bezierCurveTo(s * 30, -20, s * 12, -16, 0, -22); g.fill(); } g.restore(); }   // 取り置くと、穴から芽が出る
      g.restore();
      ti.forEach((e, i) => { const q = .04 + i * .07, k = clamp((t - 3.36 - q) / .5), y = k <= 0 ? 12 : 12 * (1 - ease.outBack(k, 3)); e.style.transform = `translateY(${y}px)`; e.style.color = k > 0 ? '#f9cf57' : '#6d432d'; });
      $('.ld').style.opacity = pr(t, 4, .5); $('.ld').style.transform = `translateY(${(1 - pr(t, 4, .5)) * 10}px)`;
      bits.forEach((e, i) => { const k = pr(t, 4 + i * .16, .75, ease.outQuint); e.style.transform = `translateY(${(1 - k) * DEP * .8}px)`; e.style.opacity = sm(.45, .8, k); }); hole.style.visibility = t > 3.9 ? 'visible' : 'hidden'; };
  }),
  desc:'畑の断面がそのまま画面になります。手が葉をつかみ、2回引いて、こらえて、すぽんと抜けます。抜ける所だけ画面が少し引いて、葉の先から根の先までが見えます。大根が地面にどすんと横たわると、その揺れで、土にうまっていた題字「抜きたて。」が「抜」から順に黄色くなり、抜けた穴の底から残りの本数とボタンがせり上がります。主役が動いた「あと」を、情報の置き場所にする演出です。農園・朝市・食べ物の定期便など、とれたてを売るサイトに向きます。',
  recipe:[['画面の割合', '地面の線は上から39%（スマホは35.5%）。空はほぼ1色で、主役を横たえる場所として空けておく'], ['文字の比', '題字は幅の10.7%（幅950pxで約102px）、本文16px、小さい字13px。およそ 8：1.2：1'], ['時間', '0.7〜1.9秒 2回引く（9px・20px）／1.9〜2.34秒 こらえる／2.34〜2.78秒 抜ける／3.36秒 地面に当たる／4.0〜5.4秒 穴から文字'], ['カメラ', '1.98〜2.5秒で0.6倍まで引き、2.86〜3.36秒でもとの大きさへ。大根が横たわるのと同時に止める（スマホは0.9倍で、地面を上から60%まで下げる）'], ['揺れの伝わり', '題字は「抜」から読む順に、1文字0.07秒おきに黄色へ。12px下から行き過ぎて止まる'], ['穴', '大根の輪かくと同じ式で描き、4pxだけ広げる'], ['色', '空 #f6c445、土 #5b3422、大根 #fbf6e9、葉 #2f6a3c。文字の黄 #f9cf57 は空と同じ仲間']],
  reduce:'抜き終わって、穴に文字が出そろった1枚で止めます。',
  prompt:`野菜の定期便を売る農園のサイトの、最初の画面を作ってください。畑の断面を切り絵のように見せ、大根が抜けた「穴」が申しこみの場所になる演出です。

・画面の組み方：地面の線を上から39%に引く。上は黄色い空、下は茶色い土。大根は右から約2割の所に、頭と葉だけ出してうめておく。左の土の中に、題字を土に近い茶色でうめておく（最初は、うっすら見えるだけ）。
・色は4色：空 #f6c445、土 #5b3422、大根の白 #fbf6e9、葉の緑 #2f6a3c。それぞれ紙を重ねたように、短い影とざらつきを付ける。グラデーションは使わない。
・文字：太いゴシック1種類。題字「抜きたて。」は画面の幅の約11%の大きさ、本文は16px、小さい字は13px。
・動きの順番：手袋の手が葉をつかむ → 0.7〜1.9秒で2回引く（9px、次に20px上がって、少し戻る）→ 1.9〜2.3秒は引いたままこらえて、小さくふるえる → 0.4秒で一気に抜ける（はじめが速い）→ 右へ90度回りながら落ち、3.4秒で地面に横たわる。11pxだけ1回はねる。土のかけらは重力で落とす。
・カメラ：こらえている間（2.0〜2.5秒）に、画面全体を穴を中心に0.6倍まで引き、抜けた大根・葉・手がまるごと入るようにする。落ちる間に、もとの大きさへもどす。
・着地した瞬間に、題字を「抜」から読む順に、0.07秒おきに黄色 #f9cf57 へ変える。横たわった葉は、題字にかぶらないように右上へ向ける。各字は12px下から少し行き過ぎて止まる。
・穴は、大根とまったく同じ輪かくで濃い茶色 #23110b。4秒から、穴の底から「次の金曜便」「14本」「1本、取り置く」のボタンを0.16秒おきにせり上げ、穴の形で切り取る。ボタンを押すと残りが1本減り、穴のふちから双葉の芽が出る。
・スマホ：題字を縦書きにして左に置き、穴は右。大根は画面の幅の62%の長さで、葉まで入れて地面に横たわらせる。穴の中は「次の金曜便」「14本」と「取り置く」（「1本、」を省いた短いボタン）だけにし、縦書きの「空いた穴から、次の種をまきます。」と、上のメニューは出さない。
・動きを減らす設定では、抜き終わった1枚を最初から出す。
・入れない物：中央そろえの見出し、角丸のカード、下からふわっと出るだけの動き、写真。`,
  code:`// 大根の横はばを1つの式で決め、穴も同じ式で描くと、形がぴったり合う（s：0が葉の付け根、1が先）
const half = (s) => R * Math.sqrt(Math.min(1, s / .07)) * (1 - .12 * s * s)
  * (s < .5 ? 1 : Math.cos((s - .5) * Math.PI) ** .72);
drawShape(half, 0);      // 大根
drawShape(half, 4);      // 穴（4pxだけ広い）
// 着地した時刻 HIT から、読む順に色が変わる
letters.forEach((el, i) => {
  const k = clamp((t - HIT - .04 - i * .07) / .5);
  el.style.color = k > 0 ? '#f9cf57' : '#6d432d';
  el.style.transform = \`translateY(\${12 * (1 - outBack(k))}px)\`;
});` };
NOTE.daikon = { verify:'農園の名前・本数・便の曜日は架空です。抜ける速さや落ち方は、見やすさで決めた値です。' };

/* ---------- 夜行列車 ---------- トンネルの出口のふちが、夜の画面を朝に張りかえる */
IT.train = { name:'夜行列車のトンネル出口で、題字の色が夜から朝に変わる', en:'Out of the Tunnel', h:540, wide:true, tags:['車窓', '旅', '色の反転', '奥行き'],
  init:(el) => { const words = `<p class="nm">夜行特急　かわたれ</p><p class="h">${'朝は、<br>左の窓から。'}</p>`; return hero(el, 'train', 6.6, `
    <div class="win"><h3 class="sr-only">朝は、左の窓から。</h3><div class="lay ni" aria-hidden="true">${words}</div><div class="lay mo" aria-hidden="true">${words}</div></div>
    <div class="ft"><p class="clk"><b>5:48</b><span>灘ノ浦の手前</span></p>
      <div class="ln" role="img" aria-label="東都 22時40分発、灘ノ浦 5時52分、鳴崎 7時15分着。灘ノ浦の手前にトンネルがあります。"><i class="tun"></i><i class="on"></i><i class="st" style="left:0"><b>22:40</b>東都</i><i class="st" style="left:62%"><b>5:52</b>灘ノ浦</i><i class="st r" style="left:100%"><b>7:15</b>鳴崎</i><i class="me"></i></div>
      <button type="button">左の窓の席をとる</button></div>`, (S) => {
    const { w, h, dpr:D, nar, $, $$ } = S, m = nar ? 8 : 14, fh = nar ? 168 : 122, W = w - m * 2, H = h - fh - m, ho = H * (nar ? .76 : .72), V = W * 1.2, OUT = 2.5, r = rng(12), sx = W * (nar ? .33 : .7), sr = nar ? 58 : 92;
    Object.assign($('.win').style, { left:m + 'px', top:m + 'px', width:W + 'px', height:H + 'px' }); $('.ft').style.height = fh + 'px';
    const wob = (g, y, a, s, x0 = 0, x1 = W) => { for (let x = x0; x <= x1 + 14; x += 14) g.lineTo(x, y + a * noise(x * .011 + s, s * 3)); };
    const sky = (cs) => sheet(W, H, D, (g) => { cs.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.moveTo(-10, H); g.lineTo(-10, 0); const y = i ? ho * (.34 + .66 * pow(i / cs.length, .8)) - 12 : -20; g.lineTo(0, y); wob(g, y, i ? 9 : 0, i * 2.1); g.lineTo(W + 20, H); g.fill(); }); });
    const sky0 = sky(['#c9d2cf', '#cfcfc6', '#d8ccba', '#e2c6a8']), sky1 = sky(['#f7e4ca', '#f8d5b0', '#f6bd90', '#f0a071']);
    // 横にくり返す景色。幅 pw の絵を2枚つなげて流す
    const strip = (pw, ph, f) => sheet(pw, ph, D, (g) => { for (const o of [-pw, 0, pw]){ g.save(); g.translate(o, 0); f(g, rng(f.length + pw)); g.restore(); } });
    const capeW = W * 1.6, cape = strip(capeW, 80, (g) => { g.fillStyle = '#9aa5a3'; g.beginPath(); g.moveTo(capeW * .02, 80); g.bezierCurveTo(capeW * .1, 62, capeW * .12, 26, capeW * .2, 24); g.bezierCurveTo(capeW * .27, 22, capeW * .3, 52, capeW * .4, 58); g.bezierCurveTo(capeW * .46, 62, capeW * .5, 74, capeW * .56, 80); g.fill(); g.fillRect(capeW * .205, 10, 5, 18); g.fillRect(capeW * .205 - 2, 8, 9, 3); });
    const isW = W * 1.9, isl = strip(isW, 70, (g) => { g.fillStyle = '#24424f'; for (const [x, a, b] of [[.12, 60, 34], [.17, 40, 22], [.71, 90, 26]]){ g.beginPath(); g.moveTo(isW * x - a, 70); g.bezierCurveTo(isW * x - a * .7, 70 - b * 1.5, isW * x + a * .5, 70 - b * 1.3, isW * x + a, 70); g.fill(); } });
    const pine = (g, x, y, s, q) => { g.strokeStyle = g.fillStyle = '#16232b'; g.lineWidth = s * .07; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * .12 * q, y - s * .5, x - s * .05 * q, y - s); g.stroke(); for (let i = 0; i < 5; i++){ const k = i / 4, cy = y - s * (.5 + .52 * k), a = s * (.42 - .26 * k), cx = x + (i % 2 ? 1 : -1) * s * .13 * (1 - k); g.beginPath(); g.ellipse(cx, cy, a, s * .085, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(cx + a * .2, cy - s * .05, a * .6, s * .075, 0, 0, TAU); g.fill(); } };
    const nW = W * 2.3, nh = nar ? 130 : 170, near = strip(nW, nh, (g, q) => { g.fillStyle = '#16232b'; g.beginPath(); g.moveTo(0, nh); g.lineTo(0, nh - 20); for (let x = 0; x <= nW; x += 12) g.lineTo(x, nh - 20 - 9 * sin(x / nW * TAU * 3) - 4 * sin(x / nW * TAU * 8)); g.lineTo(nW, nh); g.fill(); for (const [x, s] of nar ? [[.2, 84], [.29, 60], [.76, 92]] : [[.1, 100], [.145, 76], [.62, 128], [.665, 88], [.9, 70]]) pine(g, nW * x, nh - 16, s, q() < .5 ? 1 : -1); });
    /* トンネルの壁：出口からの距離で描く（明かり 620px おき、ケーブルの留め具 310px おき） */
    const wl = W * 1.35, wall = (g, E) => { g.save(); g.beginPath(); g.rect(0, 0, max(0, E), H); g.clip(); g.fillStyle = '#0c1017'; g.fillRect(0, 0, W, H); const k0 = E;
      for (let i = 0; i < 40; i++){ const x = k0 - 30 - i * 155; if (x < -60 || x > W) continue; g.fillStyle = i % 4 ? 'rgba(120,135,150,.09)' : 'rgba(150,165,180,.17)'; g.fillRect(x, 0, 34, H); }
      for (let i = 0; i < 9; i++){ const x = k0 - 190 - i * 620, y = H * (nar ? .74 : .80); if (x < -60 || x > W) continue; g.fillStyle = '#cfc6b4'; g.fillRect(x, y, 86, 25); g.fillStyle = '#18202e'; g.font = '700 14px "Noto Sans JP",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`出口 ${i * 20 + 10}m`, x + 43, y + 13.5); }   // 出口までの距離の札。数字がへっていく
      g.lineWidth = 3; for (const [y, sag, c] of [[.60, 20, '#2b323b'], [.65, 25, '#232a33'], [.71, 17, '#303842']]){ g.strokeStyle = c; g.beginPath(); for (let i = 0; i < 26; i++){ const a = k0 - 40 - i * 310, b = a - 310; if (a < -20 || b > W + 20) continue; g.moveTo(a, H * y); g.quadraticCurveTo((a + b) / 2, H * y + sag * 2, b, H * y); } g.stroke(); }
      for (let i = 1; i < 12; i++){ const x = k0 + 130 - i * 620; if (x < -260 || x > W + 260) continue; const G = g.createLinearGradient(x - 150, 0, x + 150, 0); G.addColorStop(0, 'rgba(255,196,120,0)'); G.addColorStop(.5, 'rgba(255,206,140,1)'); G.addColorStop(1, 'rgba(255,196,120,0)'); g.fillStyle = G; g.fillRect(x - 150, H * .5 - 3, 300, 6); const R = g.createRadialGradient(x, H * .5, 0, x, H * .5, 170); R.addColorStop(0, 'rgba(255,180,100,.2)'); R.addColorStop(1, 'rgba(255,180,100,0)'); g.fillStyle = R; g.fillRect(x - 170, H * .5 - 170, 340, 340); }
      g.restore(); };
    // 出口に近い壁ほど、外の光を受ける
    const spill = (g, E) => { if (E > W + 520) return; const G = g.createLinearGradient(E, 0, E - 420, 0); G.addColorStop(0, 'rgba(170,164,152,.7)'); G.addColorStop(.12, 'rgba(140,136,130,.42)'); G.addColorStop(1, 'rgba(150,150,150,0)'); g.fillStyle = G; g.fillRect(max(0, E - 420), 0, min(E, W) - max(0, E - 420), H); if (E < W + 60 && E > -60){ g.fillStyle = '#4c4a48'; g.fillRect(E - 34, 0, 34, H); g.fillStyle = '#716c66'; for (let i = 0; i < 9; i++) g.fillRect(E - 32, i * H / 8 - 20, 30, H / 8 - 4); } };
    /* 窓に映る自分：暗い間だけ見える */
    const me = sheet(nar ? 200 : 300, nar ? 260 : 330, D, (g, a, b) => { const s = b / 330; g.scale(s, s); g.fillStyle = '#6b4a35'; g.beginPath(); g.moveTo(10, 330); g.bezierCurveTo(16, 236, 60, 222, 112, 210); g.lineTo(186, 210); g.bezierCurveTo(240, 222, 284, 240, 290, 330); g.fill();
      g.fillStyle = '#a97650'; g.beginPath(); g.moveTo(122, 160); g.lineTo(120, 214); g.quadraticCurveTo(150, 244, 178, 214); g.lineTo(176, 160); g.fill(); g.beginPath(); g.ellipse(149, 120, 44, 56, 0, 0, TAU); g.fill();
      g.fillStyle = '#3a271f'; g.beginPath(); g.moveTo(94, 178); g.bezierCurveTo(78, 60, 112, 40, 150, 40); g.bezierCurveTo(192, 40, 220, 64, 204, 178); g.quadraticCurveTo(190, 188, 182, 176); g.quadraticCurveTo(196, 120, 176, 92); g.quadraticCurveTo(140, 104, 116, 90); g.quadraticCurveTo(100, 126, 116, 176); g.quadraticCurveTo(106, 188, 94, 178); g.fill();
      g.strokeStyle = '#5b3a28'; g.lineWidth = 3.4; g.lineCap = 'round'; for (const x of [131, 168]){ g.beginPath(); g.moveTo(x - 9, 122); g.quadraticCurveTo(x, 128, x + 9, 122); g.stroke(); } g.beginPath(); g.moveTo(150, 128); g.lineTo(147, 142); g.moveTo(142, 156); g.quadraticCurveTo(150, 160, 158, 155); g.stroke();
      g.fillStyle = '#d9b98f'; g.beginPath(); g.roundRect(120, 258, 60, 52, 6); g.fill(); g.strokeStyle = '#d9b98f'; g.lineWidth = 7; g.beginPath(); g.arc(186, 282, 14, -PI / 2, PI / 2); g.stroke(); g.fillStyle = '#a97650'; for (let i = 0; i < 4; i++){ g.beginPath(); g.roundRect(102, 262 + i * 11, 34, 10, 5); g.fill(); } });
    /* 窓に映る車内：天井の明かり・荷物だな・となりの座席。うすく重ねる */
    const cab = sheet(W, H, D, (g) => { const a = nar ? W * .02 + 100 : W * .6 + 150, s = nar ? .8 : 1; for (const [y, k] of [[H * .055, .5], [H * .10, .2]]){ const G = g.createLinearGradient(0, 0, W, 0); G.addColorStop(0, 'rgba(255,220,160,0)'); G.addColorStop(.5, `rgba(255,220,160,${k})`); G.addColorStop(1, `rgba(255,220,160,${k * .5})`); g.fillStyle = G; g.fillRect(0, y, W, 5); }
      g.fillStyle = 'rgba(150,72,48,.85)'; for (const x of [a - 96 * s, a + 116 * s + 60]){ g.beginPath(); g.roundRect(x - 78 * s, H - 232 * s, 156 * s, 260 * s, 30 * s); g.fill(); } g.fillStyle = 'rgba(214,196,160,.8)'; for (const x of [a - 96 * s, a + 116 * s + 60]){ g.beginPath(); g.roundRect(x - 52 * s, H - 222 * s, 104 * s, 54 * s, 10 * s); g.fill(); } });
    const E = (t) => W + V * (OUT - t);
    const ni = $('.ni'), mo = $('.mo'), clk = $('.clk b'), mk = $('.me'), on = $('.on'), pl = $('.clk span'), btn = $('button'); let ck = '', was = '';
    btn.onclick = () => { S.skip(); const p = btn.classList.toggle('ok'); btn.textContent = p ? '7号車 左の窓・4番' : '左の窓の席をとる'; };
    const roll = (g, img, pw, ph, x, y) => { x = -mod(x, pw); while (x < W){ g.drawImage(img, x, y, pw, ph); x += pw; } };
    S.draw = (t) => { const g = S.g, e = E(t), q = max(0, t - OUT), up = pr(t, OUT + .2, 3.6, ease.outQuad); g.fillStyle = '#18202e'; g.fillRect(0, 0, w, h);
      g.save(); g.beginPath(); g.roundRect(m, m, W, H, nar ? 16 : 24); g.clip(); g.translate(m, m);
      if (e < W){ g.save(); g.beginPath(); g.rect(max(0, e), 0, W, H); g.clip();
        g.drawImage(sky0, 0, 0, W, H); g.globalAlpha = up; g.drawImage(sky1, 0, 0, W, H); g.globalAlpha = 1;
        const sy = ho + sr * (1.02 - 1.55 * up); g.fillStyle = '#e0452a'; g.beginPath(); g.arc(sx, sy, sr, 0, TAU); g.fill();
        roll(g, cape, capeW, 80, 120 + q * 7, ho - 78);
        g.fillStyle = '#3f6a7a'; g.fillRect(0, ho, W, H - ho); g.fillStyle = '#35596a'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, ho + 30); wob(g, ho + 30, 5, 5); g.lineTo(W, H); g.fill();
        const n = 9; for (let i = 0; i < n; i++){ const y = ho + 3 + i * i * .9 + i * 5, a = sr * (1.02 - .06 * i) * up * (.75 + .25 * sin(t * (1.6 + i * .13) + i * 2)), dx = 7 * sin(t * 1.1 + i * 1.7); g.fillStyle = i % 3 === 1 ? '#f6bd90' : '#e0452a'; g.beginPath(); g.roundRect(sx - a + dx, y, a * 2, 2.6 + i * .5, 3); g.fill(); }
        roll(g, isl, isW, 70, 60 + q * 26, ho + 12 - 58); roll(g, near, nW, nh, nW * .3 + q * 170, H - nh + 6);
        g.fillStyle = 'rgba(14,20,26,.9)'; for (let i = 0; i < 40; i++){ const x = mod(i * 260 - q * V, 40 * 260) - 260; if (x < W) g.fillRect(x, H - 30, 26, 30); } g.fillRect(0, H - 34, W, 7);   // 線路のわきの、低い柵
        g.restore(); }
      if (e > 0){ wall(g, e); g.save(); g.beginPath(); g.rect(0, 0, e, H); g.clip(); const a = nar ? 200 : 300, b = nar ? 260 : 330, X = (nar ? W * .02 : W * .6) + 2.5 * sin(t * 2.1), Y = H - b + 2 + sin(t * 9) * .8, lx = mod(X + a / 2 - e - 130 + 310, 620) - 310, lamp = exp(-lx * lx / 26000);   // lamp：壁の明かりが、顔のうしろを通る強さ。外が明るいほど、映りはうすくなる
        g.globalAlpha = .34 - .12 * lamp; g.drawImage(cab, 3 * sin(t * 2.1), 0, W, H); g.globalAlpha = .15; g.drawImage(me, X + 10, Y - 5, a, b); g.globalAlpha = .56 - .24 * lamp; g.drawImage(me, X, Y, a, b);
        const sc = b / 330; g.lineCap = 'round'; for (let i = 0; i < 3; i++){ const q = mod(t * .45 + i / 3, 1); g.globalAlpha = .34 * sin(PI * q); g.strokeStyle = '#f3e6cf'; g.lineWidth = 3; g.beginPath(); const x0 = X + (138 + i * 13) * sc, y0 = Y + (250 - q * 46) * sc; g.moveTo(x0, y0); g.quadraticCurveTo(x0 + 7 * sin(t * 2 + i * 2), y0 - 11 * sc, x0, y0 - 22 * sc); g.stroke(); }
        g.restore(); spill(g, e); }
      g.restore();
      const cut = clamp(e / W); ni.style.clipPath = `inset(0 ${((1 - cut) * 100).toFixed(2)}% 0 0)`; mo.style.clipPath = `inset(0 0 0 ${(cut * 100).toFixed(2)}%)`;
      const mi = 48 + floor(clamp((t - OUT) / 3.6, 0, 1) * 4), s = `5:${mi}`; if (s !== ck){ ck = s; clk.textContent = s; }
      const st = t < OUT + .5 ? 'トンネルの中' : mi < 52 ? 'まもなく灘ノ浦' : '灘ノ浦'; if (st !== was) pl.textContent = was = st;
      const pos = t < OUT ? lerp(.5, .55, t / OUT) : lerp(.55, .62, clamp((t - OUT) / 3.6)); mk.style.left = pos * 100 + '%'; on.style.width = pos * 100 + '%'; };
  }); },
  desc:'画面そのものを、列車の窓に見立てます。はじめはトンネルの中で、壁の明かりと「出口まで」の札が後ろへ流れ、窓には、湯気の立つカップを持った自分と座席がうすく二重に映っています。右から出口の石のふちが横切ると、通った所から朝の海に変わり、白い題字は同じ線を境に紺へ変わります。外が明るくなるので、映っていた自分も消えます。下の路線図では、赤い丸がトンネルの印を抜けて次の駅へ進みます。旅行・宿・夜から朝へ移る企画の、最初の画面に向きます。',
  recipe:[['画面の割合', '窓が約75%、下の帯が約23%（122px）。スマホは窓が約70%で、題字を縦書きにする'], ['文字の比', '題字は幅の8.4%（幅950pxで約80px、太さ400、字間0.06）、時刻50px、小さい字13〜14px'], ['ふちの速さ', '1秒に窓の幅の1.2倍。2.5秒に右端から入り、約0.83秒で左端へ抜ける'], ['景色の速さ', '近い物ほど速い。壁と柵＝窓の幅の1.2倍／秒、松170px／秒、島26px／秒、岬7px／秒、太陽は動かない'], ['日の出', '2.7秒から3.6秒かけて、太陽の半径の1.55倍だけ上がる。最後はゆっくり'], ['色', '夜 #0c1017、紺 #1a2740、朝の空 #f7e4ca → #f0a071（4段の平らな帯）、太陽 #e0452a、海 #35596a']],
  reduce:'太陽がのぼりきった、朝の1枚で止めます。',
  prompt:`夜行列車の予約サイトの、最初の画面を作ってください。画面を列車の窓に見立て、トンネルの出口のふちが横切ると、夜から朝へ変わる演出です。

・画面の組み方：外側は紺 #18202e の車内。上の約75%を、角の丸い窓（まわりに14pxの余白）にする。下の約23%は、左に大きな時刻、中央に路線図の線、右にボタン。
・文字：ゴシックの細め（太さ400）で、題字「朝は、左の窓から。」を2行、画面の幅の8.4%の大きさ、字間を少し広く。時刻は50px、小さい字は13px。
・はじめの2.5秒：トンネルの中。ほぼ黒の壁に、橙色の明かりが1秒に2個ほど流れ、たるんだ3本のケーブルが上下にゆれて見える。「出口 50m」「出口 30m」と数がへる札も流す。窓には、湯気の立つカップを持った人と座席・天井の明かりがうすく映る。人は10pxずらした、もっとうすい像を重ねて、二重ガラスの映りにする。壁の明かりが後ろを通る時は、映りを少しうすくする。題字は白。
・2.5秒：トンネルの出口（石を積んだ縦のふち）が右端から入り、0.8秒で左へ通り抜ける。ふちの右側だけを朝の景色にし、題字も同じ線を境に白から紺 #1a2740 へ変える（同じ題字を2枚重ね、clip-path で切り分ける）。映っていた人は、ふちより左の暗い所にだけ残す。
・朝の景色：空はなめらかなぼかしにせず、クリーム色 #f7e4ca から橙 #f0a071 まで4段の平らな帯。海は青緑 #35596a。朱色 #e0452a の太陽が3.6秒かけて水平線から上がり、だんだんゆっくりになる。海には横線の照り返し。
・奥行き：近い物ほど速く左へ流す（柵が最速、松、島、岬の順におそく）。太陽と空は動かさない。
・路線図：赤い丸がトンネルの印を抜け、「5:52」の駅まで進む。時刻も 5:48 から 5:52 へ。
・スマホ：題字は縦書きで右上、太陽は左下。帯は時刻とボタンを1段目、路線図を2段目にする。
・動きを減らす設定では、朝の1枚を最初から出す。
・入れない物：全体が一度に切りかわるフェード、紫のグラデーション、窓の外の光の粒。`,
  code:`<!-- 同じ題字を2枚重ね、出口のふち（edge）で切り分ける。読み上げ用は別に1つ -->
<h1 class="sr-only">朝は、左の窓から。</h1>
<p class="title night" aria-hidden="true">朝は、左の窓から。</p>
<p class="title dawn"  aria-hidden="true">朝は、左の窓から。</p>
<script>
const edge = clamp(1 - (t - 2.5) * 1.2);          // 1＝右端、0＝左端
night.style.clipPath = \`inset(0 \${(1 - edge) * 100}% 0 0)\`;
dawn.style.clipPath  = \`inset(0 0 0 \${edge * 100}%)\`;
drawDawn(edge); drawTunnel(edge);                 // 絵も同じ edge で切る
<\/script>` };
NOTE.train = { verify:'列車・駅・時刻は架空です。進む向きと窓の関係（右へ走る列車の、左の窓から見た景色は、右から左へ流れる）に合わせています。速さは見やすさで決めた値です。' };

/* ---------- 銭湯 ---------- 湯がたまる水面が、桶にのせた時刻を運んでくる */
IT.bath = { name:'銭湯に湯がたまり、浮いた桶が回って、開店の時刻を見せる', en:'Filling the Bath', h:540, wide:true, tags:['タイル', '水面', '屈折', '開店の知らせ'],
  init:(el) => heroGL(el, 'bath', 7.4, `
    <h3 class="sr-only">うきぐも湯。きょうは15時から。</h3>
    <div class="bk" aria-hidden="true"><p class="fa">準備中</p><p class="fb">15:00<small>から</small></p></div>
    <div class="pl"><p class="nm">うきぐも湯</p><p class="ad">大人 480円・薪で沸かした湯</p><button type="button" aria-expanded="false">道順を見る</button><p class="rt">鳴瀬川ぞいに、駅から歩いて6分</p></div>`, `
uniform sampler2D tx;
float h1(float p){ return fract(sin(p * 127.1) * 43758.5453); }
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ return n2(p) * .55 + n2(p * 2.1 + 7.) * .28 + n2(p * 4.3 + 3.) * .17; }
// 水面の高さ（p.x は画素、上が+）
float wave(float x, float k){ return uA * (3.2 * sin(x * .021 + uT * 2.6) + 2.2 * sin(x * .047 - uT * 3.9 + 1.) + 1.2 * sin(x * .11 + uT * 5.3) + 7. * k * exp(-abs(x - uSx) * .014) * sin(abs(x - uSx) * .06 - uT * 9.)); }
// タイルの壁。q は画素（左上から）
vec3 tiles(vec2 q){
  vec2 c = q / uTile, i = floor(c), f = fract(c); float r = h2(i), bl = 0.; vec2 m = i - uOrg; if (m.x >= 0. && m.y >= 0. && m.x < 19. && m.y < 20.) bl = step(.5, texture2D(tx, (m + .5) / vec2(19., 20.)).r);
  vec3 wh = mix(vec3(.925, .935, .915), vec3(.985, .985, .965), r), nv = mix(vec3(.075, .16, .36), vec3(.12, .24, .47), r * r), col = mix(wh, nv, bl);
  float px = 1.5 / uTile, e = min(min(f.x, 1. - f.x), min(f.y, 1. - f.y)), g = smoothstep(.028, .028 + px, e);
  col += (smoothstep(.12, .04, f.y) + .5 * smoothstep(.1, .04, f.x)) * mix(.05, .16, bl) * g; col -= (smoothstep(.12, .03, 1. - f.y) + .5 * smoothstep(.1, .03, 1. - f.x)) * .09 * g;
  vec2 u = (q + (r - .5) * 9.) / uH; float win = smoothstep(.0, .05, sin((u.x * 1.2 + u.y * .9) * 3. + 2.1) - .86); col += win * mix(.05, .13, bl);   // 高い窓の写りこみ
  return mix(vec3(.80, .81, .78), col, g);
}
// 桶。q は桶の中心からの画素（上が+）。a が 0 なら桶の外
vec4 tub(vec2 q){
  float R = uB, H = uB * .98, y = q.y / H, hw = R * (1. + .07 * y), ry = R * .13; vec2 t = vec2(q.x / hw, (q.y - H * .5) / ry); float top = length(t), body = step(abs(q.x), hw) * step(-H * .5 - ry * .7 * sqrt(max(0., 1. - t.x * t.x)), q.y) * step(q.y, H * .5);
  if (top > 1. && body < .5) return vec4(0.);
  float s = asin(clamp(t.x, -1., 1.)), th = s + uSpin, k = th * 3.5, id = floor(k), f = fract(k), gr = fb(vec2(id * 9. + f * 2.5, q.y * .02)) ;
  vec3 wood = mix(vec3(.80, .60, .37), vec3(.93, .77, .54), h1(id) * .6 + gr * .5); wood *= .93 + .07 * sin((f * 7. + gr * 9.)); wood *= 1. - .3 * smoothstep(.06, .0, min(f, 1. - f) * cos(s));
  float lit = .5 + .56 * pow(max(0., cos(s + .55)), .8); wood *= lit;
  float cv = ry * .7 * sqrt(max(0., 1. - t.x * t.x)), yy = q.y + cv; for (int i = 0; i < 2; i++){ float hy = i == 0 ? H * .385 : -H * .33, d = abs(yy - hy) / (H * .05); if (d < 1.){ vec3 cu = mix(vec3(.50, .27, .15), vec3(.95, .68, .46), pow(max(0., cos(s + .7)), 5.)); wood = cu * (1. - .35 * d * d) * (.75 + .25 * lit); } else wood *= 1. - .22 * smoothstep(2., 1., d) * step(yy, hy); }
  if (top < 1.){ vec3 rim = vec3(.96, .83, .62) * (.86 + .14 * lit), in_ = mix(vec3(.34, .21, .12), vec3(.66, .46, .28), smoothstep(-1., 1., t.y) * .8 + t.x * .15); wood = mix(in_, rim, smoothstep(.86, .885, top)); }
  return vec4(wood, 1.);
}
vec4 tubAt(vec2 p){ vec2 q = p - uBp; float c = cos(uTilt), s = sin(uTilt); return tub(vec2(c * q.x + s * q.y, -s * q.x + c * q.y)); }
void mainImage(out vec4 o, in vec2 fc){
  float sc = uRes.y / uH; vec2 p = fc / sc; float W = uRes.x / sc, H = uH; vec2 q = vec2(p.x, H - p.y);
  float s0 = uL + wave(p.x, uF), band = uH * .032, back = s0 + band + uA * 2. * sin(p.x * .03 - uT * 2.);
  vec3 c = tiles(q); c *= .97 + .05 * smoothstep(0., 1., p.y / H);
  // 湯口から落ちる湯
  float sx = p.x - uSx, sw = uB * .11 * (1. - .22 * smoothstep(H, uL, p.y)), st = step(abs(sx), sw + 1.4 * sin(p.y * .05 + uT * 13.)) * step(uL, p.y) * step(H * 1.02 - uFall * H * 1.05, p.y) * step(p.y, H * uEnd);
  vec4 b = tubAt(p); float sh = tubAt(p + vec2(-uB * .1, uB * .06)).a;
  if (p.y > s0){
    c *= 1. - .16 * sh; if (st > .5){ float v = sx / sw, a = n2(vec2(v * 3., p.y * .013 + uT * 7.)), d = pow(abs(v), 3.); vec3 wt = tiles(q + vec2(v * 16., 0.)); c = mix(wt * vec3(.50, .74, .76), vec3(1.), .12 + .8 * smoothstep(.45, .72, a) * (1. - d)); c *= 1. - .12 * d; }
    if (p.y < back && uL > 2.){ float v = (p.y - s0) / band; vec2 m = vec2(q.x + 7. * uA * sin(p.y * .6 + uT * 3. + p.x * .02), H - (uL + band + (1. - v) * band * 9.)); vec3 rf = tiles(m); vec4 br = tubAt(vec2(m.x, uL + band + (1. - v) * uB * .5)); rf = mix(rf, br.rgb, br.a * .8); c = mix(vec3(.30, .60, .61), rf, .42 + .25 * v); c += .3 * smoothstep(.75, 1., n2(vec2(p.x * .05 + uT * .7, v * 3. + uT))) ; }
    c = mix(c, b.rgb, b.a);
    if (p.y < s0 + 2.2 && uL > 2.) c = mix(c, vec3(1.), .75);
  } else {
    float d = (s0 - p.y), near = exp(-d * .012), k = .35 + uA * .65; vec2 u = q;
    u.x += k * (uH * .030 + uH * .016 * sin(p.y * .055 + uT * 2.1) * (.5 + near) + 5. * sin(p.y * .13 - uT * 3.3 + p.x * .01)); u.y += k * (4. * sin(p.x * .03 + uT * 1.7) + 3. * sin(p.x * .07 - uT * 2.4)) - d * .1;
    c = tiles(u); vec4 bb = tubAt(vec2(p.x + (u.x - q.x) * .55 - uH * .016, p.y)); float bs = tubAt(vec2(p.x + (u.x - q.x) - uB * .12, p.y + uB * .1)).a; c *= 1. - .22 * bs;
    // 湯の底でゆれる光：2枚のむらの差が小さい所だけ明るくする
    vec2 w = p * .021; float a1 = fb(w + vec2(uT * .23, uT * .11)), a2 = fb(w * 1.07 + vec2(-uT * .19, uT * .16) + 5.), ca = pow(1. - clamp(abs(a1 - a2) * 5.5, 0., 1.), 5.); c += ca * .30 * (.35 + .65 * exp(-d * .004)) * (1. - bs * .6);
    c = mix(c, bb.rgb, bb.a); float dp = clamp(d / H, 0., 1.); c *= mix(vec3(.74, .95, .93), vec3(.36, .66, .68), pow(dp * 1.9, .7)); c += vec3(.02, .05, .05);
    float f = abs(sx) / (uB * .3); if (uF > .01 && f < 1.){ float z = n2(vec2(sx * .12, p.y * .06 + uT * 5.)) * n2(vec2(sx * .3 + 3., p.y * .16 + uT * 7.)); c = mix(c, vec3(.93, 1., .99), uF * smoothstep(.22, .5, z * (1.2 - f)) * exp(-d * .02)); }
    c = mix(c, vec3(.16, .42, .45), .55 * smoothstep(5., 0., d));
  }
  // 湯気
  float y = p.y - uL, wx = p.x + 22. * sin(y * .013 - uT * .5), sg = fb(vec2(wx * .011, y * .0045 - uT * .12)) * fb(vec2(wx * .021 + 4., y * .007 - uT * .2)); c = mix(c, vec3(.98, .99, .975), uSt * smoothstep(.12, .62, sg) * smoothstep(-6., 60., y) * smoothstep(uH * .62, uH * .1, y));
  o = vec4(c, 1.);
}`, { uH:540, uTile:21.6, uOrg:[3, 3], uL:0, uA:0, uB:100, uBp:[0, 0], uTilt:0, uSpin:0, uSx:0, uFall:0, uEnd:2, uF:0, uSt:0 }, (S) => {
    const { T3, w, h, nar, $, set } = S, YU = '........####.......|.........###.......|.###.....###.......|####....#######....|####..###########..|###..#############.|########.####.####.|#######..####..####|######...####..####|#####....####..####|####..#..####..####|####.###.####..####|####.#############.|####..############.|####...##########..|.###...########....|.......####........|......#####........|......####.........|.......##..........'.split('|');
    const px = new Uint8Array(19 * 20 * 4); YU.forEach((s, y) => [...s].forEach((c, x) => { px[(y * 19 + x) * 4] = c === '#' ? 255 : 0; px[(y * 19 + x) * 4 + 3] = 255; })); const tx = new T3.DataTexture(px, 19, 20); tx.magFilter = tx.minFilter = T3.NearestFilter; tx.needsUpdate = true; S.U.tx = { value:tx };
    const tile = nar ? w / 21 : w / 44, B = nar ? 50 : 112, bh = B * .98, bx = w * (nar ? .69 : .72), full = nar ? h - tile * 19.7 : h * .44, sx = w * (nar ? .88 : .925);
    set('uH', h); set('uTile', tile); set('uOrg', nar ? 1 : 3, nar ? 2 : 3); set('uB', B); set('uSx', sx);
    const bk = $('.bk'), pl = $('.pl'), btn = $('button'), rt = $('.rt'), tl = new Spring(0, .62, .16), by = new Spring(0, 1.1, .3); bk.style.setProperty('--r', B * .98 + 'px'); let bump = 0;
    btn.onclick = () => { S.skip(); const p = btn.getAttribute('aria-expanded') !== 'true'; btn.setAttribute('aria-expanded', p); rt.classList.toggle('on', p); };
    S.reset = () => { tl.x = tl.v = 0; bump = 0; };
    S.draw = (t, dt) => {
      const L = full * track([[.55, 0], [5.4, 1, ease.inOutSine]], t), F = sm(.5, .8, t) * (1 - sm(5.0, 5.5, t)), draft = bh * .22, floorY = bh * .5 + B * .09 + 4, fl = L + bh * .5 - draft, on = sm(0, 26, fl - floorY + 13), A = sm(.5, 1.4, t) * lerp(1, .32, sm(5.2, 7.2, t)); // 底についている間は floorY、浮いたら水面に従う
      if (dt){ tl.to = on * (.05 * sin(t * 1.5) * A - .05 * F); if (on > .3 && !bump){ bump = 1; tl.v += .55; } tl.step(dt); }
      const y = max(floorY, fl) + on * A * 5 * sin(t * 2.1), x = bx + on * (nar ? 5 : 14) * sin(t * .8 - 1) - on * F * 6, sp = pr(t, 3.0, 2.5, ease.inOutSine) * PI + on * .05 * sin(t * .9);
      set('uL', L); set('uA', A); set('uF', F); set('uBp', x, y); set('uTilt', tl.x); set('uSpin', sp); set('uFall', clamp((t - .2) / .38)); set('uEnd', 1.05 - 1.1 * clamp((t - 5) / .4) * (1)); set('uSt', .62 * sm(1.4, 5.5, t));
      bk.style.transform = `translate(${x}px, ${h - y}px) rotate(${-tl.x}rad)`; bk.style.setProperty('--a', sp + 'rad');
      const k = pr(t, 5.5, .9, ease.outQuint); pl.style.transform = `translateY(${(1 - k) * (nar ? 120 : -120)}%)`; pl.style.visibility = k > 0 ? 'visible' : 'hidden'; };
  }),
  desc:'白いタイルの壁に、紺のタイルで「ゆ」の字。右から湯が落ちて水面が上がると、湯につかった所だけ字が横にずれて、ゆらゆら曲がって見えます。床に置いてあった桶は、水面が届くと浮き上がり、くるりと回って「準備中」の裏の「15:00から」を見せます。水面の高さを、待ち時間の目盛りとして使う演出です。銭湯・温泉宿・プールなど、水のある場所のサイトに向きます。',
  recipe:[['画面の割合', '「ゆ」は横19×縦20枚のタイルで、画面の高さの約8割。水面は下から44%で止まる。スマホは「ゆ」の足先だけがつかる高さ（下から約50%）で止め、字を隠さない'], ['タイル', '1枚は画面の幅の44分の1（幅950pxで約21.6px）。目地は1枚の約6%。枚ごとに白さを少し変える'], ['文字の比', '「ゆ」約430px：桶の時刻50px：店の名前42px：小さい字13px'], ['時間', '0.5〜5.4秒 湯がたまる（はじめと終わりがゆっくり）／3.0〜5.5秒 桶が半回転／5.5〜6.4秒 名前の板が下りる'], ['湯の中の見え方', '横へ高さの約3%ずらし、波で±約1.6%ゆらす。深いほど青緑に。細い光の網を重ねる'], ['桶の浮き方', '高さの22%だけ沈む。傾きは、行き過ぎてもどるばね（1秒に0.62回・減衰0.16）'], ['色', '白 #fdfdf8、紺 #17305f、湯の青緑（約 #7cc9c2）、桶の木（約 #dcb380）']],
  reduce:'湯がたまり、桶が「15:00から」を見せている1枚で止めます。',
  prompt:`銭湯のサイトの、最初の画面を作ってください。正面から見たタイルの壁に湯がたまっていき、浮いた桶が開店の時刻を見せる演出です。1枚のフラグメントシェーダーで壁・湯・桶を描き、文字は上に重ねた HTML で出します。

・画面の組み方：画面の全部を正方形の白いタイル（幅の44分の1）でうめ、左寄りに紺 #17305f のタイルで大きな「ゆ」を組む（横19×縦20枚、画面の高さの約8割）。右側はタイルのまま空けておく。
・色：白、紺、湯の青緑、桶の木の色。この4色だけ。
・文字：太いゴシック1種類。桶の時刻50px、店の名前42px、小さい字13px。
・0秒：かわいた壁。右の床に木の桶があり、「準備中」と書いてある。
・0.5秒：右の端で、上から湯が細く落ちはじめる。水面は5.4秒までかけて下から44%まで上がる。落ちている間は波を立て、止まったら静める。
・湯につかった所：タイルの絵を横へ高さの3%ずらし、波の形にゆらす。深い所ほど青緑を濃くし、細い光の網をゆっくり動かす。水面のすぐ上に、うすい奥行きの帯を付けて、壁を逆さに映す。
・桶：水面が底に届くまでは床に付いたまま。浮く時に1回大きく傾き、だんだん落ち着く。3.0〜5.5秒で、たての軸まわりに半回転し、裏に書いた「15:00から」が正面に来る（文字は rotateY で桶の丸みにそわせる）。
・5.5秒：店の名前・料金・「道順を見る」のボタンを書いた白い板が、上から0.9秒で下りて止まる。湯気はうすく。
・スマホ：「ゆ」を画面の幅いっぱい・上のはしの近くに置き、水面は「ゆ」の足先だけがつかる高さで止める。桶は小さくして右に浮かべ、「ゆ」の字を隠さない。名前の板は下から出す。
・動きを減らす設定では、湯がたまった1枚を最初から出す。
・入れない物：青い光の玉、泡の粒を大量に浮かべること、すりガラスのカード。`,
  code:`// 水面より下だけ、壁を読む場所をずらす（屈折）。p.y は下からの画素
float surface = level + wave(p.x);
vec2 q = p;
if (p.y < surface) {
  float d = surface - p.y;                            // 深さ
  q.x += H * .03 + H * .016 * sin(p.y * .055 + t * 2.1);
  q.y += 4. * sin(p.x * .03 + t * 1.7) + d * .1;      // 浅く見える
}
vec3 c = tiles(q);
// 桶：床に付いている間は床の高さ、浮いたら水面の高さ
// float tubY = max(floorY, level + tubH * .5 - tubH * .22);` };
NOTE.bath = { verify:'店の名前・料金・時刻は架空です。湯のたまる速さと、曲がって見える大きさは、見やすさで決めた値です（光の曲がり方を正しく計算した物ではありません）。' };

/* ---------- 眼鏡店 ---------- ぼけた画面に、レンズの中だけ、はっきり読める所ができる */
IT.glasses = { name:'眼鏡店のぼけた画面：レンズが通った所だけ、読める', en:'Read Through the Lens', h:540, wide:true, tags:['ぼけ', '眼鏡', '視力表', '読む順番'],
  desc:'開いた画面は、度の合わない眼鏡のようにぼけています。右からべっ甲の眼鏡がすべって来て、まず見出しと本文、次に視力表の上で、「速く動いて、止まる」をくり返します。読めるのは、レンズの中だけ。止まる所では、文がまるごと1枚のレンズに入ります。さいごに眼鏡が真ん中へ来て、両方のレンズで全部が読め、少しずり落ちて、くいっと上がります。レンズの通り道が、そのまま読んでほしい順番です。眼鏡店・検査・「見えるようになる」ことを売るサイトに向きます。',
  recipe:[['画面の割合', '最後は眼鏡が画面いっぱい（1枚のレンズが幅の約46%・高さの約89%）。左のレンズに見出し、右に視力表とボタン。スマホは眼鏡を縦に向け、上のレンズに見出し、下に視力表'], ['文字の比', '見出しは幅の8.3%（幅950pxで約79px、太さ900）、本文15px。視力表の輪は 120・62・30px'], ['輪の割合', '直径5：線の太さ1：切れ目1'], ['ぼけ', '画面の幅の1.35%（約13px）。スマホは7px'], ['時間', '0.25〜1.2秒 見出しと本文へ（1秒止まる）／2.2〜2.7秒 視力表へ（0.6秒止まる）／3.3〜4.35秒 真ん中へ来る（0.97倍→1倍）'], ['しぐさ', '4.35〜4.75秒 15pxずり落ちる／4.9〜5.12秒 5px行き過ぎるまで上げる'], ['色', '地 #dcebe0、うすい輪 #c5dccd、墨 #14201b、べっ甲 #b8712a と #2e1408']],
  reduce:'眼鏡をかけて、全部が読める1枚で止めます。',
  prompt:`眼鏡店のサイトの、最初の画面を作ってください。はじめは画面がぼけていて、眼鏡のレンズが通った所だけ、はっきり読める演出です。

・しくみ：同じ画面を2枚重ねる。下はぼかした物（filter:blur、画面の幅の1.35%）、上はぼかさない物。上を、眼鏡のレンズ2枚の形の clip-path: path(…) で切り取り、眼鏡と一緒に動かす。読み上げに出すのは1枚だけ。
・画面の組み方：うすい緑の地。左半分に見出し「読める、うれしい。」を2行、右半分に視力表の輪（直径5・線1・切れ目1の割合）を、大1つ・中2つ・小3つと下ほど小さく並べる。うしろに、地より少し濃い大きな輪を1つ。
・色：地 #dcebe0、うすい輪 #c5dccd、墨 #14201b、べっ甲（#b8712a に焦げ茶 #2e1408 のにじんだまだら）。
・文字：見出しは太さ900のゴシックで、画面の幅の8.3%。本文は15px。約5対1の差を付ける。
・動きの順番：0.25〜1.2秒 眼鏡が右から来て、右のレンズに見出しと本文がまるごと入る所で止まる → 1秒読ませる → 0.5秒で、左のレンズに視力表が入る所へ → 0.6秒止まる → 1.05秒かけて真ん中へ来る（0.97倍→1倍）。止まる所で、文や輪がふちで欠けないようにする。目の動きのように、移る時は速く、読む所ではしっかり止める。
・さいごのしぐさ：0.4秒で15pxずり落ち、少し止まってから、0.2秒でくいっと上がる。
・眼鏡は、ふちの上に細い光、下に細い影を付け、画面から離れている間は影を大きくぼかす。
・ボタン「眼鏡をはずす」を右のレンズの下に置く。押すと画面がぼけ、小さい眼鏡がマウスや指に付いてくる。もう一度押すと、かけ直す。
・スマホ：眼鏡を90度回して縦に向ける。上のレンズに見出しと本文（中央ぞろえ）、下のレンズに視力表とボタンを入れ、真ん中に、つなぎの弧と鼻あてを見せて、眼鏡だと分かるようにする。
・動きを減らす設定では、かけ終わった1枚を最初から出す。
・入れない物：画面全体がじわっと晴れるだけの動き、丸い虫めがね、光の玉。`,
  code:`<div class="page blur" aria-hidden="true">…同じ中身…</div>
<div class="page clear">…中身…</div>
<style>.blur > * { filter: blur(1.35vw); }</style>
<script>
// 眼鏡の位置 x, y と大きさ s から、左右のレンズの輪かくを作り、上の1枚を切り取る
function put(x, y, s) {
  const d = [-1, 1].map(side => lensPath(x + side * gap * s, y, s)).join('');
  clear.style.clipPath = \`path('\${d}')\`;
  drawFrame(x, y, s);                 // 同じ輪かくを、べっ甲の線でなぞる
}
<\/script>`,
  init:(el) => { const rg = (...a) => a.map(r => `<i style="--r:${r}deg"></i>`).join(''), pg = `<b class="bg"></b><div class="L"><p class="nm">めがね工房　ひとみ坂</p><p class="h">読める、<br>うれしい。</p><p class="ld">検査は予約なしで、三十分。<br>合わない眼鏡も、お持ちください。</p></div><div class="R"><p class="c1">${rg(0)}</p><p class="c2">${rg(90, 180)}</p><p class="c3">${rg(-90, 0, 135)}</p></div>`;
    return hero(el, 'glasses', 5.6, `<h3 class="sr-only">読める、うれしい。</h3><div class="pg blur" aria-hidden="true">${pg}</div><div class="pg clear">${pg}</div><button type="button" aria-pressed="false">眼鏡をはずす</button>`, (S) => {
      const { w, h, dpr:D, nar, $, ptr } = S, clear = $('.clear'), btn = $('button'); clear.querySelector('.h').setAttribute('aria-hidden', 'true');
      const Q = nar ? PI / 2 : 0, A = (nar ? h : w) * .232, B = nar ? w * .462 : h * .447, G = (nar ? h : w) * .262, RIM = nar ? 15 : 21, small = nar ? .6 : .66, NEAR = .97, cx1 = w / 2, cy1 = h * .5;   // s＝1 が、かけた時の大きさ。Q：スマホは眼鏡を縦に向け、上のレンズに見出し、下のレンズに視力表を入れる
      // レンズの形。まるみのある四角（点は、中心からの割合）
      const LP = [[-1, -.28], [-1, -.86], [-.62, -1], [-.05, -1], [.62, -1], [1, -.8], [1, -.22], [1, .58], [.55, 1], [-.02, 1], [-.6, 1], [-1, .5], [-1, -.28]];
      const lens = (x, y, s, th, m, grow = 0) => { const c = cos(th), n = sin(th); return LP.map(([a, b]) => { const u = (m * G + -m * a * (A + grow / s)) * s, v = b * (B + grow / s) * s; return [x + u * c - v * n, y + u * n + v * c]; }); };
      const pathC = (g, p) => { g.moveTo(...p[0]); for (let i = 1; i < 13; i += 3) g.bezierCurveTo(...p[i], ...p[i + 1], ...p[i + 2]); g.closePath(); }, pathS = (p) => { const f = (q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1); let s = 'M' + f(p[0]); for (let i = 1; i < 13; i += 3) s += 'C' + f(p[i]) + ',' + f(p[i + 1]) + ',' + f(p[i + 2]); return s + 'Z'; };
      // べっ甲のもよう
      const tor = sheet(420, 300, 1, (g, W, H) => { const r = rng(31); g.fillStyle = '#b8712a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++){ const x = r() * W, y = r() * H, a = 14 + r() * 46; for (const [ox, oy] of [[0, 0], [W, 0], [-W, 0], [0, H], [0, -H]]){ const R = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, a); const c = i % 4 === 0 ? '226,160,74' : '46,20,8'; R.addColorStop(0, `rgba(${c},.95)`); R.addColorStop(.6, `rgba(${c},.75)`); R.addColorStop(1, `rgba(${c},0)`); g.fillStyle = R; g.fillRect(x + ox - a, y + oy - a, a * 2, a * 2); } } });
      const frame = (g, x, y, s, th, lift) => { const Ls = [-1, 1].map(m => lens(x, y, s, th, m)), pat = g.createPattern(tor, 'repeat'), rs = RIM * (.35 + .65 * s); pat.setTransform(new DOMMatrix().translateSelf(x, y).rotateSelf(th * 180 / PI).scaleSelf(.45 + .55 * s));
        g.lineJoin = 'round'; g.lineCap = 'round';
        // レンズの色と、ななめの照り返し
        g.save(); g.beginPath(); Ls.forEach(p => pathC(g, p)); g.clip(); g.translate(x, y); g.rotate(th); g.fillStyle = 'rgba(255,255,255,.34)'; for (const m of [-1, 1]){ const X = m * G * s; g.beginPath(); g.moveTo(X + A * s * .50, -B * s); g.lineTo(X + A * s * .74, -B * s); g.lineTo(X + A * s * 1.0, -B * s * .30); g.lineTo(X + A * s * 1.0, B * s * .08); g.closePath(); g.fill(); } g.restore();
        const all = () => { g.beginPath(); Ls.forEach(p => pathC(g, p)); }, arm = () => { g.save(); g.translate(x, y); g.rotate(th); g.scale(s, s); g.beginPath(); const e = G - A; g.moveTo(-e - RIM * .1, -B * .26); g.bezierCurveTo(-e * .6, -B * .50, e * .6, -B * .50, e + RIM * .1, -B * .26); g.restore(); }, pads = () => { g.save(); g.translate(x, y); g.rotate(th); g.scale(s, s); g.fillStyle = 'rgba(250,244,226,.92)'; g.strokeStyle = 'rgba(90,60,30,.55)'; g.lineWidth = 1.2; for (const m of [-1, 1]){ g.save(); g.translate(m * (G - A - RIM * .1), B * .10); g.rotate(-m * .22); g.beginPath(); g.ellipse(0, 0, RIM * .36, RIM * 1.02, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); } g.restore(); }, ends = () => { g.save(); g.translate(x, y); g.rotate(th); g.scale(s, s); g.beginPath(); for (const m of [-1, 1]){ g.moveTo(m * (G + A * .97), -B * .52); g.lineTo(m * (G + A + RIM * 1.4), -B * .56); } g.restore(); };
        g.save(); g.shadowColor = `rgba(20,50,38,${.5 - .2 * lift})`; g.shadowBlur = (8 + 26 * lift) * D; g.shadowOffsetY = (5 + 22 * lift) * D; g.strokeStyle = '#4a240f'; g.lineWidth = rs * 1.12; all(); g.stroke(); g.lineWidth = rs * 1.25; arm(); g.stroke(); ends(); g.stroke(); g.restore();
        g.strokeStyle = pat; g.lineWidth = rs * 1.2; arm(); g.stroke(); ends(); g.stroke(); g.lineWidth = rs; all(); g.stroke();
        g.save(); g.translate(-rs * .12, -rs * .24); g.strokeStyle = 'rgba(255,236,200,.5)'; g.lineWidth = rs * .14; all(); g.stroke(); arm(); g.stroke(); g.restore(); g.save(); g.translate(rs * .06, rs * .3); g.strokeStyle = 'rgba(20,6,0,.35)'; g.lineWidth = rs * .2; all(); g.stroke(); g.restore(); pads(); };
      // 止まる所は2つ。1つめは2枚めのレンズに見出しと文が、2つめは1枚めのレンズに視力表が、まるごと入る
      const on = (X, Y, m, a) => [X - m * G * NEAR * cos(Q + a), Y - m * G * NEAR * sin(Q + a)], T1 = .02, T2 = -.02, HD = nar ? [w * .49, h * .238] : [w * .244, h * .5], CH = nar ? [w * .5, h * .762] : [w * .762, h * .5], HOLD = nar ? [w * .5, h * .34] : [w * .5, h * .5];
      const px = [[.25, nar ? [w * 1.9, h * .1] : [w * 1.75, h * .3]], [1.2, on(...HD, 1, T1), ease.outCubic], [2.2, on(...HD, 1, T1)], [2.7, on(...CH, -1, T2), ease.inOutCubic], [3.3, on(...CH, -1, T2)], [4.35, [cx1, cy1], ease.inOutCubic]];
      let off = 0, m = 0, mx = HOLD[0], my = HOLD[1];                                   // m：1＝手に持っている
      btn.onclick = () => { S.skip(); off = off ? 0 : 1; mx = HOLD[0]; my = HOLD[1]; if (S.rm) m = off; btn.setAttribute('aria-pressed', !!off); btn.textContent = off ? '眼鏡をかける' : '眼鏡をはずす'; S.redraw(); };
      S.reset = () => { off = m = 0; btn.textContent = '眼鏡をはずす'; };
      S.tick = (dt) => { m = damp(m, off, 7, dt); if (off && ptr.over){ mx = damp(mx, ptr.px, 10, dt); my = damp(my, ptr.py, 10, dt); } };
      S.draw = (t) => { let [x, y] = track(px, t), s = track([[3.3, NEAR], [4.35, 1, ease.inOutCubic]], t), th = Q + track([[.25, .28], [1.2, T1, ease.outCubic], [2.2, T1], [2.7, T2], [3.3, T2], [4.2, 0]], t), lift = 1 - sm(3.3, 4.35, t);
        const slip = track([[4.35, 0], [4.75, nar ? 9 : 15, ease.inQuad], [4.9, nar ? 9 : 15], [5.12, nar ? -3 : -5, ease.outCubic], [5.4, 0]], t); if (nar) x -= slip; else y += slip;        // ずり落ちて、くいっと上げる
        x = lerp(x, mx, m); y = lerp(y, my, m); s = lerp(s, small, m);
        clear.style.clipPath = `path('${[-1, 1].map(q => pathS(lens(x, y, s, th, q))).join('')}')`; frame(S.g, x, y, s, th, max(lift * .7, m));
        const k = pr(t, 4.7, .5); btn.style.opacity = k; btn.style.visibility = k > 0 ? 'visible' : 'hidden'; };
    }); } };
NOTE.glasses = { source:[['雑学ネタ帳：視力検査とランドルト環', 'https://zatsuneta.com/archives/005397.html']], checked:CK, verify:'視力表の輪の割合（直径5・線の太さ1・切れ目1）は、出典で確かめました。店の名前・検査の時間は架空です。輪の大きさは見た目で決めた物で、本物の視力検査には使えません。' };

/* ---------- 和菓子屋 ---------- 丸い生地を少しずつ回し、へらで筋を1本ずつ入れると花になる */
IT.wagashi = { name:'和菓子屋：へらが16本の筋を入れて、丸い生地が菊になる', en:'Sixteen Presses', h:540, wide:true, tags:['和菓子', '縦書き', '手の仕事', '刻む'],
  init:(el) => heroGL(el, 'wagashi', 6.6, `
    <h3 class="sr-only">十六の筋で、菊になる。</h3><p class="h" aria-hidden="true">十六の<span>筋で、</span><br>菊になる。</p>
    <p class="nm">菓子処　くるみ坂</p>
    <fieldset><legend class="sr-only">今月の三つ</legend>${[['菊', '十六筋'], ['梅', '五筋'], ['柚子', '八筋']].map(([a, b], i) => `<label><input type="radio" name="wg${floor(performance.now())}" value="${i}"${i ? '' : ' checked'}><span><b>${a}</b>${b}</span></label>`).join('')}</fieldset>
    <p class="ld">今月の主菓子は、三つ。<br>一つ三百八十円、朝十時から。</p>`, `
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ return n2(p) * .55 + n2(p * 2.1 + 7.) * .28 + n2(p * 4.3 + 3.) * .17; }
// いちばん近い筋からの、角度の近さ（1＝筋の底、0＝花びらの真ん中）と、その筋の深さ
vec2 groove(vec2 q){ float seg = 6.2831853 / uN, a = atan(q.y, q.x) - uRot, k = floor(a / seg + .5), id = mod(k, uN), dep = clamp(uDone - id, 0., 1.); return vec2(1. - abs(a - k * seg) / (seg * .5), dep * uDeep); }
// 高さ。半径1の、つぶれた玉
float core(vec2 q){ float r = length(q) / .19; return r < 1. ? uCore * (.085 * sqrt(1. - r * r) + .05 * n2(q * 46.) + .03 * n2(q * 90.)) : 0.; }
float hgt(vec2 q){
  float r = length(q); if (r > 1.08) return 0.; vec2 g = groove(q); float v = g.x * g.x * g.x, rr = r * (1. + .085 * g.y * pow(g.x, 5.)); if (rr >= 1.) return 0.;
  float h = .56 * sqrt(1. - pow(rr, 2.7)); h *= 1. - .40 * g.y * v * smoothstep(.0, .42, r); h -= .10 * uDim * exp(-r * r * 26.); return h + core(q);
}
const vec3 L = vec3(-.62, .55, .56);
float shade(vec2 q, float z){ float s = 1., t = .03; for (int i = 0; i < 15; i++){ float d = z + L.z * t - hgt(q + L.xy * t); s = min(s, .5 + 7. * d / (t + .12)); t += .055 + t * .05; } return clamp(s, 0., 1.); }
void mainImage(out vec4 o, in vec2 fc){
  float sc = uRes.y / uH; vec2 p = fc / sc, q = (p - uC) / uR; float e = 1.4 / uR, r = length(q);
  // 敷いた紙：小豆色。うすい繊維のむらと、上から落ちる光
  float fib = fb(vec2(p.x * .02 + 3. * n2(p * .012), p.y * .22)) * .5 + fb(vec2(p.x * .3, p.y * .018)) * .5; vec3 pa = mix(vec3(.345, .118, .135), vec3(.415, .152, .165), fib); pa *= .80 + .42 * smoothstep(1.5, -.2, length((p / vec2(uRes.x / sc, uH)) - vec2(.30, .86)));
  // 皿：黒に近い漆。ふちだけが光る
  vec2 pc = q - vec2(.02, -.03); float pr = length(pc), PR = 1.30; vec3 bg = pa; float dsh = smoothstep(1.34, 1.0, length(pc - vec2(.10, -.12)) / 1.10); bg *= 1. - .55 * dsh;
  if (pr < PR){ vec2 pn = pc / pr; float edge = smoothstep(PR - .10, PR - .03, pr), lit = dot(pn, normalize(L.xy)); vec3 lac = vec3(.075, .045, .045) + vec3(.10, .055, .05) * smoothstep(1.3, -.6, length(pc - vec2(-.7, .75))); lac = mix(lac, vec3(.13, .07, .065) + vec3(.55, .42, .36) * pow(max(0., -lit), 3.) * .35 + vec3(.6, .48, .42) * pow(max(0., lit), 5.) * .5, edge * (1. - smoothstep(PR - .02, PR, pr)) ); bg = mix(lac, bg, smoothstep(PR - e, PR, pr)); }
  float z = hgt(q), s = shade(q + (z > 0. ? vec2(0.) : vec2(0.)), z); vec3 c;
  if (z > 0.){
    vec2 g = groove(q); vec3 n = normalize(vec3(hgt(q - vec2(e, 0)) - hgt(q + vec2(e, 0)), hgt(q - vec2(0, e)) - hgt(q + vec2(0, e)), 2. * e)); float gr = n2(p * 1.5) - .5; n = normalize(n + vec3(gr, n2(p * 1.5 + 9.) - .5, 0.) * .05);
    vec3 al = mix(uCa, uCb, smoothstep(.12, .95, r + .10 * (fb(q * 3.) - .5))); al = mix(al, uCa * vec3(1., .86, .86), .35 * g.y * pow(g.x, 6.)); bool co = length(q) < .185 && uCore > .02; if (co) al = mix(uCc * .95, uCc * 1.3, n2(q * 60.));
    float d = max(0., dot(n, L)), w = max(0., (dot(n, L) + .45) / 1.45), ao = 1. - .34 * g.y * pow(g.x, 3.) * smoothstep(0., .4, r); vec3 warm = mix(vec3(1.), vec3(1., .72, .66), .75);
    c = al * (vec3(1.0, .965, .90) * d * s * .50 + warm * w * .26 * (.5 + .5 * s) + vec3(.47, .42, .43) * ao * (.5 + .5 * n.z)); c += al * vec3(.55, .16, .12) * (smoothstep(.0, .6, 1. - s) * .30 + .20 * g.y * pow(g.x, 3.)) * (.4 + w);   // 影の中へ、色がにじむ
    vec3 hv = normalize(L + vec3(0., 0., 1.)); c += .10 * pow(max(0., dot(n, hv)), 22.) * s; float ed = smoothstep(1., .985, r * (1. + .085 * g.y * pow(g.x, 5.))); c = mix(bg * .4, c, ed);
  } else c = bg * (.32 + .68 * s);
  // へら：先が細く薄く、腹がふくらみ、手もとでまた細くなる。少し反らせる。先が筋に当たり、離れるほど影が遠くなる
  vec2 dir = vec2(cos(uTa), sin(uTa)); for (int k = 0; k < 2; k++){ vec2 b = q - (k == 0 ? vec2(.10, -.10) * (1. + uLift * 5.) : vec2(-.03, .05) * uLift * 2.); float x = dot(b, dir) - uTx, y = dot(b, vec2(-dir.y, dir.x)) + .085 * smoothstep(.1, 1.5, x) * x, hw = (1. + .10 * uLift) * mix(mix(.022, .128, smoothstep(0., .50, x)), .074, smoothstep(.55, 1.15, x)), bl = k == 0 ? .03 + .10 * uLift : e; float m = smoothstep(hw + bl, hw - bl * .2, abs(y)) * smoothstep(0. - bl, bl, x);
    if (k == 0) c *= 1. - .55 * m * (1. - .4 * uLift); else { float gr = fb(vec2(x * 2.2, y * 34.)), up = step(0., y); vec3 wd = mix(vec3(.70, .50, .30), vec3(.88, .70, .47), gr); float tip = 1. - smoothstep(.10, .52, x), rd = abs(y) / hw, rl = sqrt(max(0., 1. - rd * rd)); wd *= mix(mix(.62, 1.12, smoothstep(-1., .9, y / hw)), 1.16 - .22 * smoothstep(.0, .5, x), tip); wd += .13 * pow(rl, 3.) * smoothstep(.45, .1, abs(y / hw - .38)) * (1. - tip); wd *= 1. - .34 * smoothstep(.72, 1., rd); c = mix(c, wd, m); } }
  o = vec4(pow(clamp(c, 0., 1.), vec3(.92)), 1.);
}`, { uH:540, uC:[0, 0], uR:200, uN:16, uDone:0, uDeep:1, uRot:0, uCore:0, uDim:0, uTa:-.62, uTx:0, uLift:0, uCa:[0, 0, 0], uCb:[0, 0, 0], uCc:[0, 0, 0] }, (S) => {
    const { w, h, nar, $, $$, set } = S, R = nar ? w * .435 : min(h * .375, w * .23), TA = nar ? -.95 : -.62, hx = (s) => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
    set('uH', h); set('uR', R); set('uC', nar ? w * .5 : w * .63, nar ? h * .345 : h * .5); set('uTa', TA);
    const K = [{ n:16, a:'#ee9aa4', b:'#fdf6ee', c:'#e8b338' }, { n:5, a:'#f3b9bd', b:'#d9566e', c:'#f0c558' }, { n:8, a:'#f6c33e', b:'#fbe08a', c:'#6f8f3f' }].map(o => ({ ...o, a:hx(o.a), b:hx(o.b), c:hx(o.c) }));
    // 1本ごとの時間：はじめの2本はゆっくり、だんだん速く
    const plan = (n, t0, slow) => { const at = []; let t = t0; for (let i = 0; i < n; i++){ const d = max(slow ? .2 : .19, (slow ? .52 : .3) - i * .06); at.push([t, d]); t += d; } return { at, end:t }; };
    let kind = 0, prev = 0, pl = plan(16, .55, true), born = -9; const first = pl;
    S.end = first.end + 1.9;
    $$('input').forEach(e => e.onchange = () => { S.skip(); prev = kind; kind = +e.value; title(); born = S.T; pl = plan(K[kind].n, S.T + .5, false); if (S.rm){ S.T += pl.end - S.T + 1.2; } S.redraw(); });
    const TT = $('.h'), H3 = $('h3'), NM = [['十六', '菊'], ['五つ', '梅'], ['八つ', '柚子']], title = () => { const [a, b] = NM[kind]; TT.innerHTML = `${a}の<span>筋で、</span><br>${b}になる。`; TT.classList.toggle('lg', b.length > 1); H3.textContent = `${a}の筋で、${b}になる。`; }, rest = [$('.nm'), $('.ld'), $('fieldset')];
    S.reset = () => { kind = 0; born = -9; pl = first; $$('input')[0].checked = true; title(); };
    S.draw = (t) => {
      const fresh = t - born < .42 && born > 0, k = K[fresh ? prev : kind], A = pl.at, N = k.n, seg = TAU / N; let done = 0, rot = 0, lift = 1, near = 0;
      if (!fresh){ for (let i = 0; i < N; i++){ const [a, d] = A[i], u = clamp((t - a) / d); const press = sm(.18, .5, u), turn = i < N - 1 ? ease.inOutQuad(clamp((u - .62) / .38)) : 0; done += press; rot += turn * seg; if (t >= a && t < a + d) lift = u < .5 ? 1 - sm(0, .42, u) : sm(.52, .8, u); } near = pr(t, A[0][0] - .5, .42) * (1 - pr(t, pl.end + .05, .5, ease.inCubic)); if (t > pl.end) lift = 1; }
      const e = pl.end, deep = fresh ? 1 - sm(0, .36, t - born) : 1;
      set('uN', N); set('uDone', fresh ? N : done); set('uDeep', deep); set('uRot', (fresh ? 0 : -rot) + TA); set('uTx', .10 + (1 - near) * 2.6); set('uLift', lift * .55 + (1 - near) * .4);
      const co = fresh ? deep : pr(t, e + .35, .5, (x) => ease.outBack(x, 1.4)); set('uCore', co); set('uDim', fresh ? deep : sm(.3, .9, done / N) );
      const mx = born > 0 && !fresh ? sm(.42, .7, t - born) : 1, P0 = K[prev]; for (const [u, q] of [['uCa', 'a'], ['uCb', 'b'], ['uCc', 'c']]) set(u, ...k[q].map((v, i) => lerp(born > 0 ? P0[q][i] : v, v, mx)));
      const T1 = born > 0 ? 1 : 0; rest.forEach((x, i) => { const v = T1 || pr(t, first.end + .55 + i * .18, .7); x.style.opacity = v; x.style.visibility = v > 0 ? 'visible' : 'hidden'; }); };
  }) };

Object.assign(IT.wagashi, {
  desc:'大きな練り切りを真上から見ています。木のへらが中心まで筋を1本押すたびに、生地が少し回り、次の筋へ。はじめの数本はゆっくり、手がなれるように速くなり、16本でちょうど1周して菊になります。中心に黄色い芯がのると、店の名前と選ぶ丸が出ます。「梅」「柚子」を選ぶと、生地が丸くもどり、5本・8本の筋で別の形になります。手仕事の菓子・陶芸・彫り物など、作る手順を見せたい店に向きます。',
  recipe:[['画面の割合', '菓子の直径は、画面の高さの75%。皿はその1.3倍。題字は左に縦書き2行'], ['文字の比', '題字74px（明朝・太さ600）、店の名前17px、本文14px。およそ 5：1.2：1'], ['へらのリズム', '1本目0.52秒、2本目から0.06秒ずつ短くして、7本目からは0.2秒。16本で約4.2秒'], ['1本の中身', '前半で押し、後半で22.5度（360÷16）回す。押す間は回さない'], ['形', '半径1の、つぶれた玉。筋の底は高さの40%だけへこみ、ふちも約8%内側へ入る'], ['光', '左上から低めの光1つ。影は真っ黒にせず、生地の色がにじむ'], ['色', '小豆 #6b2529、漆 #1a1010、生地 #fdf6ee → #ee9aa4、芯 #e8b338、文字 #f8ecdd']],
  reduce:'16本の筋と芯が入った、できあがりの1枚で止めます。菓子を選ぶと、できあがりの形にすぐ変わります。',
  prompt:`和菓子屋のサイトの、最初の画面を作ってください。真上から見た丸い練り切りに、木のへらが筋を1本ずつ入れて、菊の花にしていく演出です。菓子・皿・へらは1枚のフラグメントシェーダーで、高さの式から光と影を計算して描きます。

・画面の組み方：小豆色 #6b2529 の布を画面いっぱいに敷く。中央より少し右（左から63%）に、黒い漆の丸皿と、画面の高さの75%もある大きな菓子。左に、縦書きの題字を2行「十六の筋で、／菊になる。」。
・文字：明朝だけ。題字74px・太さ600、店の名前17px、本文14px。色は生成り #f8ecdd。
・菓子の形：半径1の少しつぶれた玉。中心は桃色 #ee9aa4、外は白 #fdf6ee にぼかす。筋は V の形の谷で、高さの40%へこませ、ふちも花びらの間で少し内側へ入れる。
・光：左上から低い光を1つ。やわらかい影。つやは弱くし、影の中には生地の桃色をにじませる（あめやプラスチックに見せない）。
・へら：先が細く薄く、腹がふくらみ、手もとでまた細くなる木の道具。少し反らせ、棒や定規に見えないようにする。
・動き：へらは右下からのびたまま、向きを変えない。押す → 上げる → 生地が22.5度回る、を16回くり返す。1本目は0.52秒、だんだん速くして7本目からは0.2秒。へらを上げている間は、へらの影を遠く、ぼかす。
・16本目のあと、へらが右下へ引き、黄色い芯 #e8b338 が中心にのって少しだけ行き過ぎて止まる。続けて、店の名前・本文・選ぶ丸の順に0.18秒ずつずらして出す。
・右に「菊・梅・柚子」を選ぶ丸（本物の radio）。選ぶと0.4秒で丸い生地にもどり、梅は5本、柚子は8本の筋を、色を変えて入れ直す。
・スマホ：題字は右上に縦書き3行、菓子は画面の幅の87%で中央の下、選ぶ丸はいちばん下に横並び。
・動きを減らす設定では、できあがりの1枚を最初から出す。
・入れない物：花びらが舞う飾り、金色の光、写真。`,
  code:`// q：菓子の中心からの位置（半径1）。done：入れ終わった筋の数（小数）
vec2 groove(vec2 q) {
  float seg = 6.2832 / N, a = atan(q.y, q.x) - rot;
  float k = floor(a / seg + .5);                       // いちばん近い筋
  float depth = clamp(done - mod(k, N), 0., 1.);
  return vec2(1. - abs(a - k * seg) / (seg * .5), depth); // x：1＝筋の底
}
float height(vec2 q) {
  vec2 g = groove(q);
  float r = length(q) * (1. + .085 * g.y * pow(g.x, 5.)); // ふちも内側へ
  if (r >= 1.) return 0.;
  return .56 * sqrt(1. - pow(r, 2.7)) * (1. - .4 * g.y * pow(g.x, 3.));
}` });
NOTE.wagashi = { verify:'店の名前・値段は架空です。筋の数・押す順番・速さは、見やすさで決めた物で、和菓子の作り方の決まりではありません。' };

/* ---------- 木版画の美術館 ---------- 4枚の版が1色ずつ重なり、題字も1文字ずつそろう */
IT.print = { name:'木版画の美術館：4枚の版で、魚と題字が1色ずつそろう', en:'Four Blocks', h:540, wide:true, tags:['木版画', '重ね刷り', '美術館', '切りかえ'],
  init:(el) => hero(el, 'print', 6.4, `
    <h3 class="sr-only">四版の海　木版画展</h3>
    <div class="in"><p class="nm">渡瀬<span>木版美術館</span></p><p class="ld">木版画展　1月9日 — 3月21日<br>月曜休館　一般 900円</p></div>
    <fieldset><legend>版を1枚ずつ見る</legend>${['墨', '黄', '朱', '藍'].map((c, i) => `<label class="c${i}"><input type="checkbox" checked value="${i}"><span>${c}</span></label>`).join('')}</fieldset>`, (S) => {
    const { w, h, dpr:D, nar, $, $$ } = S, INK = ['#23201e', '#eab02c', '#dd4a2c', '#1f4f7d'], PAPER = '#f4efe3';
    const F = nar ? { x:w * .485, y:h * .455, s:w / 288 * .395, a:-.2 } : { x:w * .60, y:h * .437, s:min(w / 950, 1.12) * .94, a:-.17 }, seaY = nar ? h * .56 : h * .60, seaB = nar ? h * .735 : h * .865, x0 = nar ? 12 : w * .205, x1 = nar ? w - 12 : w * .965;
    /* 彫った線：点をなめらかにつなぎ、はじめと終わりを細くする */
    const cut = (g, P, wd, t0 = .15, t1 = .15) => { const Q = []; for (let i = 0; i < P.length - 1; i++){ const a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(P.length - 1, i + 2)]; for (let k = 0; k < 12; k++){ const t = k / 12, t2 = t * t, t3 = t2 * t; Q.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } Q.push(P[P.length - 1]);
      const n = Q.length - 1, L = [], R = []; Q.forEach((q, i) => { const a = Q[max(0, i - 1)], b = Q[min(n, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / n, hw = wd * .5 * (t0 ? sm(0, t0, u) * .85 + .15 : 1) * (t1 ? sm(0, t1, 1 - u) * .9 + .1 : 1) * (1 + .07 * sin(i * .9 + P[0][0])); const nx = -(b[1] - a[1]) / l * hw, ny = (b[0] - a[0]) / l * hw; L.push([q[0] + nx, q[1] + ny]); R.push([q[0] - nx, q[1] - ny]); });
      g.beginPath(); L.concat(R.reverse()).forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fill(); };
    /* 魚（鯛）。原点は体の中心、左向き */
    const body = (g) => { g.beginPath(); g.moveTo(-292, 26); g.bezierCurveTo(-262, -28, -226, -122, -118, -150); g.bezierCurveTo(10, -176, 130, -112, 214, -30); g.lineTo(214, 26); g.bezierCurveTo(140, 88, 30, 134, -84, 130); g.bezierCurveTo(-190, 126, -240, 92, -270, 58); g.quadraticCurveTo(-284, 48, -292, 26); g.closePath(); };
    const tail = (g) => { g.beginPath(); g.moveTo(208, -30); g.bezierCurveTo(250, -60, 280, -112, 338, -146); g.bezierCurveTo(316, -84, 296, -36, 292, -2); g.bezierCurveTo(298, 38, 316, 84, 334, 134); g.bezierCurveTo(280, 106, 250, 56, 208, 26); g.closePath(); };
    const DS = [...Array(12)].map((_, i) => { const u = i / 11, x = lerp(-128, 168, u); return [x, -150 + (u < .3 ? -12 * sin(u / .3 * PI) : 0) + 92 * pow(max(0, u - .3) / .7, 1.7) + 4]; });
    const dors = (g) => { g.beginPath(); g.moveTo(...DS[0]); DS.forEach(([x, y], i) => { const H = 74 * sin(PI * (.16 + .74 * i / 11)) + 8; if (i < 11){ g.lineTo(x + 16, y - H); const q = DS[i + 1]; g.quadraticCurveTo(x + 14, y - H * .55, q[0] - 1, (y + q[1]) / 2 - H * .62); } }); g.lineTo(...DS[11]); g.lineTo(168, -40); g.lineTo(-100, -100); g.closePath(); };
    const pec = (g) => { g.beginPath(); g.moveTo(-112, 26); g.bezierCurveTo(-60, -10, 20, 14, 62, 62); g.bezierCurveTo(10, 72, -60, 78, -112, 50); g.closePath(); };
    const anal = (g) => { g.beginPath(); g.moveTo(30, 116); g.lineTo(66, 172); g.quadraticCurveTo(108, 142, 142, 82); g.closePath(); }, pelv = (g) => { g.beginPath(); g.moveTo(-104, 126); g.quadraticCurveTo(-72, 190, -20, 198); g.quadraticCurveTo(-34, 154, -40, 126); g.closePath(); };
    const inFish = (g, f) => { g.save(); g.translate(F.x, F.y); g.rotate(F.a); g.scale(F.s, F.s); f(); g.restore(); };
    const wv = (x, k) => (nar ? 9 : 17) * sin(x * (nar ? .032 : .0165) + k * 1.9) + (nar ? 3 : 6) * sin(x * (nar ? .08 : .041) + k);
    const TS = nar ? w * .205 : min(h * .188, w * .11), tpos = (i) => nar ? [w * .055 + TS * 1.08 * i, h * .085] : [w * .045, h * .06 + TS * 1.05 * i], TT = '四版の海';
    const grain = (g, W, H, seed, k) => { const r = rng(seed); g.save(); g.globalCompositeOperation = 'destination-out'; for (let y = -10; y < H + 10; y += 2.2 + r() * 3.4){ g.strokeStyle = `rgba(0,0,0,${k * r()})`; g.lineWidth = .5 + r() * 1.5; g.beginPath(); for (let x = 0; x <= W + 20; x += 24) g.lineTo(x, y + 9 * noise(x * .004 + seed, y * .012)); g.stroke(); } for (let i = 0; i < W * H / 60; i++){ g.fillStyle = `rgba(0,0,0,${.32 * r()})`; const a = r() * 1.7; g.fillRect(r() * W, r() * H, a, a); } g.restore(); };
    const plate = (i, f) => sheet(w, h, D, (g) => { g.fillStyle = g.strokeStyle = INK[i]; g.lineJoin = g.lineCap = 'round'; f(g); g.setTransform(D, 0, 0, D, 0, 0); g.fillStyle = INK[i]; g.font = `900 ${TS}px "Noto Serif JP","Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif`; g.textBaseline = 'top'; const [a, b] = tpos(i); g.fillText(TT[i], a, b); grain(g, w, h, 11 + i, i ? .3 : .18); });
    /* 海の形：上は波。左右は、彫り残した波が舌のようにのびる。下は、波の形に3段に切れる。まっすぐな辺を作らない */
    const tongue = (g, side, r) => { const u = nar ? .5 : 1, X = side > 0 ? x1 : x0, n = nar ? 9 : 10, st = (seaB - seaY - 14) / n; for (let i = 0; i < n; i++){ const j = side > 0 ? i : n - 1 - i, y0 = seaY + 14 + st * j, a = (12 + r() * 40) * u, b = (30 + r() * 46) * u, ya = side > 0 ? y0 : y0 + st, yb = side > 0 ? y0 + st : y0, ym = (ya + yb) / 2 + (r() - .5) * 3; g.quadraticCurveTo(X - side * b * .4, lerp(ya, ym, .5), X - side * a * .2, ym); g.quadraticCurveTo(X - side * b * .5, lerp(ym, yb, .55), X - side * b, yb); } };
    const sea = (g, k, dy) => { const r = rng(23), u = nar ? .5 : 1; g.beginPath(); g.moveTo(x0, seaY + dy + wv(x0, k)); for (let x = x0; x <= x1; x += 6) g.lineTo(x, seaY + dy + wv(x, k)); g.lineTo(x1 - 24 * u, seaY + 14); tongue(g, 1, r);
      const ws = (nar ? [1, .6, 1.4, .8, 1.2] : [.8, 1.5, .6, 1.2, .7, 1.7, .9, .6]), W = (x1 - x0 - 90 * u) / ws.reduce((a, b) => a + b); let x = x1 - 45 * u; for (const q of ws){ const dx = W * q, d = (q > 1 ? 9 : 1) * u + r() * 5 * u; g.quadraticCurveTo(x - dx * .30, seaB + d, x - dx * .62, seaB + d * .35); g.quadraticCurveTo(x - dx * .85, seaB - 8 * u, x - dx, seaB - (10 + r() * 12) * u); x -= dx; } tongue(g, -1, r); g.closePath(); };
    const waves = (g) => { for (const [k, dy, a, b] of nar ? [[0, 0, 0, 1], [1.6, 30, .05, .55], [2.6, 52, .4, 1], [.6, 72, .1, .75]] : [[0, 0, 0, 1], [1.6, 40, .04, .46], [2.6, 58, .5, 1], [.6, 90, .16, .74], [3, 112, 0, .3]]){ const p = []; for (let u = a; u <= b + .001; u += .035) p.push([lerp(x0, x1, u), seaY + dy + wv(lerp(x0, x1, u), k)]); cut(g, p, nar ? 3 : 4.6, dy ? .3 : 0, dy ? .3 : 0); } };   // 波の線。魚に重なる所は、彫り残さない
    const PL = [
      plate(0, (g) => { waves(g); g.save(); g.globalCompositeOperation = 'destination-out'; inFish(g, () => { for (const f of [body, tail, pelv, anal]){ f(g); g.fill(); } }); g.restore(); inFish(g, () => {
          cut(g, [[-292, 26], [-254, -46], [-200, -114], [-118, -150], [-10, -160], [90, -122], [214, -30]], 9, .06, .1); cut(g, [[-292, 26], [-276, 54], [-226, 100], [-150, 124], [-40, 130], [90, 106], [214, 26]], 9, .06, .1);
          cut(g, [[212, -30], [262, -72], [338, -146], [306, -66], [292, -2], [306, 66], [334, 134], [262, 72], [212, 26]], 7, .05, .05); for (const y of [-3.4, -2.2, -1, .2, 1.4, 2.6]) cut(g, [[226, y * 5], [262, y * 15], [300 + abs(y) * 3, y * 33]], 4, .1, .5);
          DS.forEach(([x, y], i) => { const H = 74 * sin(PI * (.16 + .74 * i / 11)) + 8; if (i < 11) cut(g, [[x, y + 6], [x + 7, y - H * .5], [x + 16, y - H]], 6, 0, .5); });
          for (let i = 0; i < 6; i++) cut(g, [[-108, 30 + i * 3.4], [-40, 16 + i * 10.4], [lerp(38, 0, i / 5), 38 + i * 6.8]], 4.4, .05, .4); for (let i = 0; i < 5; i++){ cut(g, [[40 + i * 22, 114 - i * 7], [70 + i * 17, 162 - i * 18]], 4, .1, .4); cut(g, [[-96 + i * 13, 128], [-60 + i * 8, 182 + i * 2.6]], 4, .1, .4); }
          cut(g, [[-176, -122], [-140, -66], [-126, 0], [-136, 66], [-172, 112]], 8, .3, .3); cut(g, [[-206, -78], [-184, -20], [-196, 46], [-226, 82]], 4.5, .3, .3); cut(g, [[-291, 28], [-262, 34], [-238, 50]], 6, 0, .5);
          g.beginPath(); g.arc(-214, -36, 23, 0, TAU); g.arc(-214, -36, 17, 0, TAU, true); g.fill(); g.beginPath(); g.arc(-217, -36, 10, 0, TAU); g.fill();
          g.save(); body(g); g.clip(); for (let r = 0; r < 12; r++) for (let c = 0; c < 15; c++){ const x = -106 + c * 26 + (r % 2) * 13, y = -138 + r * 22; if (x < -112 + 14 * cos(y / 50) || (y > 8 && y < 76 && x < 64) || x > 200) continue; const q = 1 - .3 * (x + 100) / 300; cut(g, [[x + 9, y - 12 * q], [x + 15 * q + 1, y], [x + 9, y + 12 * q]], 3.6 * q + .6, .4, .4); } g.restore(); }); }),
      plate(1, (g) => { g.beginPath(); g.arc(nar ? w * .80 : w * .845, nar ? h * .285 : h * .235, nar ? 34 : 74, 0, TAU); g.fill(); inFish(g, () => { body(g); g.fill(); tail(g); g.fill(); dors(g); g.fill(); anal(g); g.fill(); pelv(g); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(-214, -36, 20, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-118, 108); g.bezierCurveTo(-60, 108, 20, 100, 96, 70); g.bezierCurveTo(40, 116, -50, 130, -118, 108); g.fill(); }); }),
      plate(2, (g) => { inFish(g, () => { g.save(); body(g); g.clip(); g.beginPath(); g.moveTo(-320, -200); g.lineTo(-320, 18); g.bezierCurveTo(-240, 26, -180, 40, -130, 34); for (let i = 0; i < 13; i++){ const x = -130 + i * 27; g.quadraticCurveTo(x + 13, 58 - i * 1.6, x + 27, 38 - i * 1.6); } g.lineTo(260, -200); g.fill(); g.restore(); tail(g); g.fill(); dors(g); g.fill(); pec(g); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(-214, -36, 21, 0, TAU); g.fill(); for (let i = 0; i < 6; i++) cut(g, [[-150 + i * 46, -126 + abs(i - 1.5) * 5], [-112 + i * 46, -120 + abs(i - 1) * 6]], 5, .4, .4); }); }),
      plate(3, (g) => { sea(g, 0, 3); g.fill(); g.save(); g.globalCompositeOperation = 'destination-out'; const r = rng(4); for (let i = 0; i < (nar ? 26 : 58); i++){ const x = lerp(x0, x1, r()), y = seaY + 22 + r() * (seaB - seaY - 26), l = (nar ? 16 : 34) + r() * (nar ? 26 : 60), k = r() * 6; cut(g, [[x, y + wv(x, k) * .4], [x + l * .5, y + wv(x + l * .5, k) * .4 - 3], [x + l, y + wv(x + l, k) * .4]], nar ? 3.2 : 5, .5, .5); }
        for (let i = 0; i < (nar ? 7 : 13); i++){ const x = lerp(x0 + 20, x1 - 90, r()), y = seaB - (nar ? 4 : 7) - r() * (nar ? 10 : 20), l = (nar ? 30 : 60) + r() * (nar ? 40 : 90); cut(g, [[x, y + 3], [x + l * .5, y - 3], [x + l, y + 4]], nar ? 4 : 7, .5, .5); }   // 下のふちに近いほど、白い彫りあとをふやす
        inFish(g, () => { g.fillStyle = '#000'; body(g); g.lineWidth = 9; g.fill(); g.stroke(); pelv(g); g.fill(); g.stroke(); anal(g); g.fill(); g.stroke(); tail(g); g.fill(); g.stroke(); }); g.restore();
        inFish(g, () => { for (const [x, y, a] of [[-96, -112, 8], [-52, -128, 9], [-58, -90, 7], [-10, -106, 9], [-20, -66, 6], [36, -110, 8], [38, -74, 7], [82, -78, 8], [84, -46, 6], [126, -50, 7], [160, -30, 5]]){ g.beginPath(); g.ellipse(x, y, a, a * .8, .3, 0, TAU); g.fill(); } g.beginPath(); g.arc(-217, -36, 11, 0, TAU); g.fill(); cut(g, [[-248, 84], [-170, 122], [-60, 128], [70, 104]], 13, .4, .5); });
        const q = rng(17); inFish(g, () => { for (let i = 0; i < 15; i++){ const a = 5 + q() * 11, x = 60 + q() * 260, y = 150 + q() * 60 - (x - 60) * .1; if (i < 9) { g.beginPath(); g.ellipse(-330 + q() * 90, 92 + q() * 110, a * .7, a, .4, 0, TAU); g.fill(); } else { g.beginPath(); g.ellipse(x + 40, y - 40, a * .8, a, -.4, 0, TAU); g.fill(); } } }); }) ];
    /* 紙：繊維の見える和紙 */
    const paper = sheet(w, h, D, (g) => { g.fillStyle = PAPER; g.fillRect(0, 0, w, h); const r = rng(2); for (let i = 0; i < w * h / 700; i++){ const x = r() * w, y = r() * h, a = r() * TAU, l = 8 + r() * 26; g.strokeStyle = r() < .6 ? 'rgba(150,125,85,.10)' : 'rgba(255,255,255,.55)'; g.lineWidth = .6 + r() * .6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cos(a) * l, y + sin(a) * l, x + cos(a + .8) * l * 1.6, y + sin(a + .8) * l * 1.6); g.stroke(); }
      g.strokeStyle = '#8d8372'; g.lineWidth = 1.4; g.beginPath(); const a = nar ? 6 : 14; g.moveTo(w - a - 22, h - a); g.lineTo(w - a, h - a); g.lineTo(w - a, h - a - 22); g.moveTo(w * .33, h - a); g.lineTo(w * .33 + 26, h - a); g.stroke(); });   // 見当（位置合わせの印）
    /* ばれん */
    const BR = nar ? 40 : 74, bar = sheet(BR * 2.6, BR * 2.6, D, (g, W) => { const c = W / 2; g.translate(c, c); g.save(); g.shadowColor = 'rgba(60,40,10,.45)'; g.shadowBlur = 16 * D; g.shadowOffsetY = 8 * D; g.shadowOffsetX = 5 * D; g.fillStyle = '#c9a566'; g.beginPath(); g.arc(0, 0, BR, 0, TAU); g.fill(); g.restore(); g.save(); g.beginPath(); g.arc(0, 0, BR, 0, TAU); g.clip(); const r = rng(6); for (let i = 0; i < 70; i++){ const y = lerp(-BR, BR, i / 69); g.strokeStyle = r() < .5 ? 'rgba(120,82,32,.34)' : 'rgba(246,222,170,.45)'; g.lineWidth = 1 + r() * 1.6; g.beginPath(); g.moveTo(-BR, y * .92); g.quadraticCurveTo(0, y * .55, BR, y * .92); g.stroke(); } g.restore();
      g.strokeStyle = 'rgba(90,58,18,.6)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, BR - 1, 0, TAU); g.stroke(); g.save(); g.shadowColor = 'rgba(60,40,10,.55)'; g.shadowBlur = 7 * D; g.shadowOffsetY = 4 * D; g.fillStyle = '#b98f4c'; g.beginPath(); g.moveTo(-BR * .92, -BR * .1); g.bezierCurveTo(-BR * .4, -BR * .26, -BR * .2, -BR * .15, 0, -BR * .15); g.bezierCurveTo(BR * .2, -BR * .15, BR * .4, -BR * .26, BR * .92, -BR * .1); g.lineTo(BR * .92, BR * .1); g.bezierCurveTo(BR * .4, BR * .26, BR * .2, BR * .15, 0, BR * .15); g.bezierCurveTo(-BR * .2, BR * .15, -BR * .4, BR * .26, -BR * .92, BR * .1); g.fill(); g.restore(); g.fillStyle = '#8d6528'; g.beginPath(); g.roundRect(-BR * .1, -BR * .17, BR * .2, BR * .34, 3); g.fill(); });
    /* こする道：左上から、3段を往復する */
    const rows = nar ? 6 : 4, LW = h / rows * 1.32, path = [...Array(rows * 14 + 1)].map((_, i) => { const u = i / (rows * 14) * rows, k = min(rows - 1, floor(u)), f = u - k, e = .5 - .5 * cos(PI * f), a = nar ? w * .1 : w * .07, b = nar ? w * .9 : w * .93; return [k % 2 ? lerp(b, a, e) : lerp(a, b, e), h * (k + .5 + (f - .5) * .55) / rows]; });
    const at = (k) => { const u = clamp(k) * (path.length - 1), i = min(path.length - 2, floor(u)), f = u - i; return [lerp(path[i][0], path[i + 1][0], f), lerp(path[i][1], path[i + 1][1], f)]; };
    const TM = [[.4, 1.35], [1.93, 1.1], [3.17, .98], [4.27, .92]], tmp = sheet(w, h, D, () => {}), tg = tmp.getContext('2d'), on = [1, 1, 1, 1], vis = [1, 1, 1, 1], base = sheet(w, h, D, () => {}), bg = base.getContext('2d'); let have = -1;
    const mul = (g, i, a) => { if (a <= 0) return; g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = a; g.drawImage(PL[i], i === 2 ? 1.2 : 0, i === 3 ? 1.2 : 0, w, h); g.restore(); };
    const rub = (g, i, k) => { tg.save(); tg.globalCompositeOperation = 'copy'; tg.drawImage(PL[i], 0, 0, w, h); tg.restore(); tg.save(); tg.globalCompositeOperation = 'destination-in'; const [x, y] = at(k), n = floor(k * (path.length - 1)); tg.lineJoin = tg.lineCap = 'round'; tg.strokeStyle = '#000'; tg.shadowColor = '#000'; tg.shadowBlur = 16 * D; tg.lineWidth = LW - 14; tg.beginPath(); tg.moveTo(...path[0]); for (let j = 1; j <= n; j++) tg.lineTo(...path[j]); tg.lineTo(x, y); tg.stroke(); tg.restore(); g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(tmp, i === 2 ? 1.2 : 0, i === 3 ? 1.2 : 0, w, h); g.restore(); };
    const inp = $$('input'); inp.forEach((e, i) => e.onchange = () => { S.skip(); on[i] = e.checked ? 1 : 0; if (S.rm) vis[i] = on[i]; S.redraw(); });
    S.reset = () => { have = -1; on.fill(1); vis.fill(1); inp.forEach(e => e.checked = true); };
    S.tick = (dt) => { for (let i = 0; i < 4; i++) vis[i] = abs(vis[i] - on[i]) < .01 ? on[i] : damp(vis[i], on[i], 9, dt); };
    const ld = $('.ld'), lab = $$('label');
    S.draw = (t) => { const g = S.g; let done = 0; while (done < 4 && t >= TM[done][0] + TM[done][1]) done++;
      if (vis.every(v => v === 1)){ if (have !== done){ have = done; bg.drawImage(paper, 0, 0, w, h); for (let i = 0; i < done; i++) mul(bg, i, 1); } g.drawImage(base, 0, 0, w, h); } else { have = -1; g.drawImage(paper, 0, 0, w, h); for (let i = 0; i < done; i++) mul(g, i, vis[i]); }
      const HOME = nar ? [w + BR * 1.5, h * .5] : [w + BR * 1.6, h * .3]; let p = HOME, lift = 1;
      if (done < 4){ const [a, d] = TM[done], k = clamp((t - a) / d); if (k > 0){ rub(g, done, k); p = at(k); lift = 0; } else { const from = done ? at(1) : [w * .5, h * .45], s = done ? TM[done - 1][0] + TM[done - 1][1] : 0, u = ease.inOutCubic(clamp((t - s) / (a - s))); p = [lerp(from[0], path[0][0], u), lerp(from[1], path[0][1], u)]; lift = sin(PI * u) * .8; } } else { const s = TM[3][0] + TM[3][1], u = ease.inCubic(clamp((t - s) / .5)), f = at(1); p = [lerp(f[0], HOME[0], u), lerp(f[1], HOME[1], u)]; lift = u; }
      if (p[0] < w + BR * 1.4){ const z = BR * 2.6 * (1 + lift * .12); g.save(); g.translate(p[0], p[1]); g.rotate(-.5 + .25 * sin(p[0] * .01)); g.drawImage(bar, -z / 2, -z / 2, z, z); g.restore(); }
      ld.style.opacity = pr(t, 5.3, .6); lab.forEach((e, i) => e.classList.toggle('dn', i < done)); };   // 刷り終わった版から、右下の色の札がうまる
  }) };

Object.assign(IT.print, {
  desc:'白い和紙に、墨・黄・朱・藍の4枚の版を順に刷る画面です。丸い「ばれん」が通った所だけ色が付くので、線だけの魚が、黄・朱・藍を重ねて1匹の鯛になっていきます。題字「四版の海」も1文字ずつ別の版に彫ってあり、4枚目が終わって、はじめて全部読めます。右下の4つの札は刷り終わった版からうまり、あとから押すと版を1枚ずつ外して見られます。版画展・印刷所・「重ねて作る」ことを見せたい展示に向きます。',
  recipe:[['画面の割合', '魚は幅の約65%。題字は左の約11%に縦1列。下の約13%は、会期と版の札のための余白'], ['文字の比', '題字は画面の高さの18.8%（約101px、明朝・太さ900）、館の名前17px、会期12.5px。およそ 8：1.4：1'], ['刷る順と時間', '墨0.4〜1.75秒／黄1.93〜3.03秒／朱3.17〜4.15秒／藍4.27〜5.19秒。だんだん短くする'], ['ばれん', '直径148px。左右に4段往復する。通り道の幅は画面の高さの33%'], ['重ね方', '紙の上に「乗算」で重ねる。黄の上の朱は、だいだいがかった赤になる'], ['版のずれ', '朱は右へ1.2px、藍は下へ1.2px。わざと少しだけずらす'], ['色', '和紙 #f4efe3、墨 #23201e、黄 #eab02c、朱 #dd4a2c、藍 #1f4f7d']],
  reduce:'4枚の版が全部重なった1枚で止めます。札を押すと、その版がすぐに消えたり出たりします。',
  prompt:`木版画の美術館のサイトの、最初の画面を作ってください。白い和紙に、墨・黄・朱・藍の4枚の版を1色ずつ刷り重ねて、大きな魚と題字が完成する演出です。絵は写真を使わず、Canvas の図形で描きます。

・画面の組み方：右側の約7割に、海の上へはね上がった大きな鯛を1匹（左向き、少し頭を下げる。全身を見せ、腹びれの先だけが波にかかる）。海は画面の下から約4割。海のふちはまっすぐ切らず、左右は波が舌のようにのびた形、下は波の形の彫りあとで終わらせる。左のはしに、題字「四版の海」を縦1列。下の約13%は余白にして、館の名前・会期・4色の四角い札を置く。
・色：和紙 #f4efe3、墨 #23201e、黄 #eab02c、朱 #dd4a2c、藍 #1f4f7d。重なりは乗算（multiply）で作り、ほかの色は足さない。
・版の分け方：墨＝輪かく線・うろこ・目・波の線。黄＝魚の全身と太陽。朱＝背中側・尾・ひれ（黄に重なって赤が深くなる）。藍＝海と、背中の点。海には、彫り残した白い波の線をたくさん入れる。
・題字は1文字ずつ別の版に入れる：四＝墨、版＝黄、の＝朱、海＝藍。太い明朝で、高さの約19%の大きさ。本文は12.5pxで、8倍の差を付ける。
・木版らしさ：線ははじめと終わりを細く。べた塗りには横の木目と、細かい白い点を入れる。朱と藍は1.2pxだけずらす。
・動き：直径148pxの丸いばれんが、紙の上を左右に4段往復する。通った所だけ、その版の色が出る。墨1.35秒、黄1.1秒、朱0.98秒、藍0.92秒と、だんだん速くする。版の間は、ばれんを持ち上げて左上へもどす。
・1版が終わるたびに、右下の札を1枚ずつその色でうめる。札は本物のチェックボックスにして、押すとその版だけを消したり出したりできるようにする。
・スマホ：題字は上に横書き、魚と海は中央、会期と札は下。
・動きを減らす設定では、4枚が重なった1枚を最初から出す。
・入れない物：色がじわっと出るフェード、四角く切れた海、3Dの紙、実在の浮世絵をまねた構図。`,
  code:`// 版ごとに、色の付いた透明な絵を先に作っておく。ばれんが通った道の形で切り抜いて、乗算で重ねる
function rub(plate, progress) {
  tmp.globalCompositeOperation = 'copy';
  tmp.drawImage(plate, 0, 0);
  tmp.globalCompositeOperation = 'destination-in';
  tmp.lineWidth = rowHeight * 1.32;       // となりの段と少し重ねる
  tmp.shadowBlur = 16;                    // ふちをやわらかく
  strokePath(tmp, path, progress);        // 左右に往復する道を、途中まで
  ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(tmp.canvas, 0, 0);
}` });
NOTE.print = { source:[['nippon.com：浮世絵の版と見当の解説', 'https://www.nippon.com/ja/views/b02306/']], checked:CK, verify:'輪かく線の版（主版）と色ごとの版を分けること、位置合わせの印（見当）があること、ばれんでこすって色版を刷り重ねることは、出典で確かめました。本物は紙の裏からこすりますが、色が付く様子が見えるように、表で見せています。刷る順の速さ・美術館の名前・会期は架空です。' };

/* ---------- 靴工房 ---------- 部品が合わさるたびに大きな数字がへり、最後の縫い目がボタンの枠になる */
IT.shoe = { name:'靴工房：6枚の部品が1足になり、縫い糸がボタンの枠を縫う', en:'Six Pieces, One Shoe', h:540, wide:true, tags:['革', '縫い目', '数字', '組み立て'],
  init:(el) => hero(el, 'shoe', 6.6, `
    <h3 class="sr-only">六枚の革が、一足になる。よこいと靴店</h3>
    <p class="big" aria-hidden="true"><b>6</b><span>枚</span></p>
    <div class="tx"><p class="nm">よこいと靴店</p><p class="ld">足を測って、革を裁って、縫う。<br>できあがりまで、およそ九十日。</p><p class="sl"><label>部品<input type="range" min="0" max="1" step="0.005" value="0" aria-label="部品から一足まで、組み立てを動かす">一足</label></p></div>
    ${['甲', '舌', 'つま先', '羽根', 'かかと側', '底'].map(s => `<i class="lb" aria-hidden="true">${s}</i>`).join('')}
    <button type="button" aria-expanded="false"><span>足を測りに行く</span></button>`, (S) => {
    const { w, h, dpr:D, nar, $, $$ } = S, K = nar ? w / 288 * .462 : min(w / 950, 1.12), KY = nar ? K * 1.16 : K, O = nar ? [w * .505, h * .70] : [w * .635, h * .775], C = { mat:'#1d4a41', line:'#3a6a5f', hi:'#f3e4c8', red:'#ff6a45' };
    /* 部品の形（つま先が左。地面が y＝0）。seam：前もって入っている縫い目 */
    const PT = [
      { k:'甲', c:'#b8652f', at:nar ? [.27, .415] : [.415, .27], r:.14, m:[-84, -100], d:'M-190 -116C-134 -124 -92 -146 -46 -184C-14 -150 24 -90 44 -38L-166 -38C-158 -70 -166 -96 -190 -116Z', seam:[] },
      { k:'舌', c:'#7b3b1e', at:nar ? [.47, .585] : [.605, .555], r:1.0, m:[2, -206], d:'M-66 -166L20 -262C36 -276 62 -270 66 -250L58 -196L-18 -140Z', seam:['M-46 -164L26 -248C36 -258 52 -256 54 -246L47 -200'] },
      { k:'つま先', c:'#8f441f', at:nar ? [.17, .61] : [.375, .60], r:-.42, m:[-236, -76], d:'M-300 -38C-308 -78 -280 -102 -226 -111C-208 -114 -194 -116 -182 -118C-158 -98 -148 -68 -156 -38Z', seam:['M-190 -110C-170 -92 -160 -66 -166 -42', 'M-197 -109C-177 -90 -168 -66 -174 -42'] },
      { k:'羽根', c:'#a85527', at:nar ? [.70, .385] : [.645, .235], r:-.2, m:[18, -136], d:'M-88 -152L38 -246C58 -250 80 -244 98 -236C118 -170 124 -100 118 -38L22 -38C2 -84 -42 -110 -88 -124C-98 -132 -98 -144 -88 -152Z', seam:['M-80 -146L42 -236C58 -240 74 -236 90 -229', 'M-84 -132C-36 -114 10 -86 30 -42'], eye:true },
      { k:'かかと側', c:'#b8652f', at:nar ? [.78, .625] : [.877, .54], r:.12, m:[186, -134], d:'M80 -240C130 -220 204 -214 258 -230C268 -232 274 -222 272 -210C264 -150 272 -90 292 -38L92 -38C106 -100 102 -176 80 -240Z', seam:['M92 -228C140 -210 204 -204 262 -218', 'M218 -214C200 -160 206 -92 222 -40', 'M104 -196C112 -140 110 -84 104 -42'] },
      { k:'底', c:'#3b2116', at:nar ? [.5, .80] : [.56, .885], r:.04, m:[0, -22], d:'M-308 -42C-310 -20 -284 -13 -240 -13C-120 -13 -30 -20 60 -27C110 -31 150 -31 168 -31L168 0L294 0L300 -42C200 -48 -200 -46 -308 -42Z', seam:[], sole:true } ];
    const ORD = [1, 2, 3, 4, 5];           // 合わせる順。下の LZ は重ねる順（舌がいちばん奥）
    const LZ = [1, 0, 2, 4, 3, 5];
    /* 革：地の色に、しぼ（細かいでこぼこ）と、切り口の明るい線 */
    const PAD = 16, art = PT.map((p, i) => { const W = p.sole ? 640 : 300, H = p.sole ? 90 : 300, P2 = new Path2D(p.d), spr = (glow) => sheet((W + PAD * 2) * K, (H + PAD * 2) * KY, D, (g) => { g.scale(K, KY); g.translate(W / 2 + PAD - p.m[0], H / 2 + PAD - p.m[1]);
        if (glow){ g.shadowColor = 'rgba(4,20,16,.62)'; g.shadowBlur = 13 * D * K; g.shadowOffsetX = 5 * D * K; g.shadowOffsetY = 9 * D * K; g.fillStyle = '#000'; g.fill(P2); g.globalCompositeOperation = 'destination-out'; g.shadowColor = 'transparent'; g.fill(P2); return; }
        g.fillStyle = p.c; g.fill(P2); g.save(); g.clip(P2); const r = rng(40 + i), x0 = p.m[0] - W / 2, y0 = p.m[1] - H / 2; for (let n = 0; n < W * H / 7; n++){ const x = x0 + r() * W, y = y0 + r() * H, a = .4 + r() * .9; g.fillStyle = r() < .55 ? `rgba(40,12,0,${.13 * r()})` : `rgba(255,214,160,${.12 * r()})`; g.beginPath(); g.ellipse(x, y, a * 1.5, a, r() * 3, 0, TAU); g.fill(); }
        for (let n = 0; n < 5; n++){ const x = x0 + r() * W, y = y0 + r() * H, G = g.createRadialGradient(x, y, 0, x, y, 90); G.addColorStop(0, `rgba(${n % 2 ? '255,200,140' : '40,10,0'},.13)`); G.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = G; g.fillRect(x0, y0, W, H); }
        if (p.sole){ g.fillStyle = '#9a6a42'; g.beginPath(); g.moveTo(-310, -44); g.bezierCurveTo(-200, -48, 200, -50, 302, -44); g.lineTo(302, -35); g.bezierCurveTo(200, -40, -200, -38, -310, -34); g.fill(); g.strokeStyle = 'rgba(210,150,100,.35)'; g.lineWidth = 1.2; for (const y of [-21, -11]){ g.beginPath(); g.moveTo(168, y); g.lineTo(297, y); g.stroke(); } }
        g.strokeStyle = 'rgba(255,214,160,.55)'; g.lineWidth = 3; g.stroke(P2); g.restore(); g.strokeStyle = 'rgba(30,8,0,.5)'; g.lineWidth = 1; g.stroke(P2);
        g.lineCap = 'round'; for (const s of p.seam){ const q = new Path2D(s); g.setLineDash([]); g.strokeStyle = 'rgba(40,12,0,.4)'; g.lineWidth = 3.4; g.stroke(q); g.setLineDash([6, 4.6]); g.strokeStyle = '#f3e0bd'; g.lineWidth = 1.9; g.stroke(q); } g.setLineDash([]);
        if (p.eye) for (let n = 0; n < 5; n++){ const x = lerp(-66, 34, n / 4), y = lerp(-146, -222, n / 4); g.fillStyle = '#d9b26a'; g.beginPath(); g.arc(x, y, 6.4, 0, TAU); g.fill(); g.fillStyle = '#1b0c06'; g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fill(); } });
      return { img:spr(false), sh:spr(true), W, H }; });
    /* 組み上がった時だけの立体感：上から光が当たり、下がかげる */
    const vol = sheet(660 * K, 320 * KY, D, (g) => { g.scale(K, KY); g.translate(330, 290); g.save(); const all = new Path2D(); [0, 2, 3, 4].forEach(i => all.addPath(new Path2D(PT[i].d))); g.clip(all); const G = g.createLinearGradient(0, -240, 0, -38); G.addColorStop(0, 'rgba(255,226,180,.20)'); G.addColorStop(.45, 'rgba(255,226,180,0)'); G.addColorStop(.62, 'rgba(30,6,0,0)'); G.addColorStop(1, 'rgba(24,4,0,.62)'); g.fillStyle = G; g.fillRect(-330, -290, 660, 320);
      for (const [x, y, a, b, r, k] of [[-248, -92, 46, 13, -.42, .75], [-112, -128, 60, 12, -.40, .5], [166, -186, 80, 14, .06, .38], [246, -134, 12, 60, .06, .42], [66, -190, 12, 44, -.1, .3]]){ g.save(); g.translate(x, y); g.rotate(r); g.scale(a, b); const R = g.createRadialGradient(0, 0, 0, 0, 0, 1); R.addColorStop(0, `rgba(255,236,206,${k})`); R.addColorStop(1, 'rgba(255,236,206,0)'); g.fillStyle = R; g.fillRect(-1, -1, 2, 2); g.restore(); } g.restore(); });
    /* 作業台：カッティングマット */
    const bg = sheet(w, h, D, (g) => { g.fillStyle = C.mat; g.fillRect(0, 0, w, h); const q = nar ? 24 : 38; for (let i = 0; i * q < max(w, h); i++){ g.strokeStyle = i % 5 ? 'rgba(130,190,170,.13)' : 'rgba(150,205,185,.30)'; g.lineWidth = 1; g.beginPath(); g.moveTo(i * q + .5, 0); g.lineTo(i * q + .5, h); g.moveTo(0, i * q + .5); g.lineTo(w, i * q + .5); g.stroke(); } const r = rng(3); for (let i = 0; i < 26; i++){ const x = r() * w, y = r() * h, a = r() * 3, l = 20 + r() * 120; g.strokeStyle = `rgba(8,34,28,${.25 * r()})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(a) * l, y + sin(a) * l); g.stroke(); } });
    /* 走る糸：靴のふちを左から右へ縫い、宙をわたって、ボタンの枠を1周する */
    const btn = $('button'), num = $('.big b'), un = $('.big span'), sl = $('input'), lbs = $$('.lb'), tx = $('.tx');
    const TR = []; let L1 = 0, L2 = 0, LEN = 0; const lay = () => { TR.length = 0; const add = (x, y) => { const p = TR[TR.length - 1], l = p ? p[2] + hypot(x - p[0], y - p[1]) : 0; TR.push([x, y, l]); }, sx = (x) => O[0] + x * K, sy = (y) => O[1] + y * KY; for (let i = 0; i <= 60; i++){ const u = i / 60; add(sx(lerp(-298, 296, u)), sy(-41 - 5.4 * sin(PI * u))); } L1 = TR[TR.length - 1][2];
      const bx = btn.offsetLeft, by = btn.offsetTop, bw = btn.offsetWidth, bh = btn.offsetHeight, m = 6, a = TR[TR.length - 1], e = [bx + bw - m, by + m]; const c1 = nar ? [a[0] + 12, a[1] + 6] : [a[0] + 70, a[1] - 10], c2 = nar ? [e[0] + 8, e[1] - 34] : [e[0] + 46, e[1] - 26]; for (let i = 1; i <= 26; i++){ const u = i / 26, v = 1 - u; add(v * v * v * a[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * e[0], v * v * v * a[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * e[1]); } L2 = TR[TR.length - 1][2]; for (const [x, y] of [[bx + m, by + m], [bx + m, by + bh - m], [bx + bw - m, by + bh - m], [bx + bw - m, by + m]]){ const p = TR[TR.length - 1], n = 10; for (let i = 1; i <= n; i++) add(lerp(p[0], x, i / n), lerp(p[1], y, i / n)); } LEN = TR[TR.length - 1][2]; }; lay();
    const thread = (g, l) => { if (l <= 0) return; const run = (a, b, dash) => { if (l <= a) return; const e = min(b, l); g.beginPath(); let on = false, q = null; for (const p of TR){ if (p[2] < a - .01) continue; if (p[2] > e){ if (q){ const f = (e - q[2]) / (p[2] - q[2] || 1); g.lineTo(lerp(q[0], p[0], f), lerp(q[1], p[1], f)); } break; } on ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); on = true; q = p; } g.setLineDash(dash); g.stroke(); g.setLineDash([]); }; const ds = nar ? [5, 3.5] : [9, 5]; g.lineCap = 'round'; g.save(); g.strokeStyle = 'rgba(0,16,10,.45)'; g.lineWidth = nar ? 2 : 3; g.translate(1, 2); run(0, L1, ds); run(L1, L2, []); run(L2, LEN, ds); g.restore(); g.strokeStyle = C.red; g.lineWidth = nar ? 1.8 : 2.8; run(0, L1, ds); run(L1, L2, []); run(L2, LEN, ds);
      if (l < LEN - .5){ let i = 1; while (i < TR.length - 1 && TR[i][2] < l) i++; const a = TR[i - 1], b = TR[i], f = (l - a[2]) / (b[2] - a[2] || 1), x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f), th = atan2(b[1] - a[1], b[0] - a[0]) - (l < L1 ? .18 * abs(sin(l * .12)) : 0), n = nar ? 34 : 66; g.save(); g.translate(x, y); g.rotate(th); g.strokeStyle = 'rgba(0,16,10,.4)'; g.lineWidth = 4; g.beginPath(); g.moveTo(2, 5); g.lineTo(n, 5); g.stroke(); g.fillStyle = '#eef2ee'; g.beginPath(); g.moveTo(-3, -2.4); g.lineTo(n * .5, -2); g.lineTo(n, 0); g.lineTo(n * .5, 2); g.lineTo(-3, 2.4); g.fill(); g.fillStyle = '#51605a'; g.fillRect(0, -.8, 7, 1.6); g.restore(); } };
    const Mt = (t) => track([[.7, 0], [3.9, .7, ease.linear], [4.05, .7], [6.1, 1, ease.inOutSine]], t); let man = false, M = 0, was = -1, hit = -9, opn = false;
    sl.oninput = () => { S.skip(); man = true; M = +sl.value; if (S.rm) hit = -9; S.redraw(); };
    btn.onclick = () => { S.skip(); opn = !opn; btn.setAttribute('aria-expanded', opn); btn.firstElementChild.textContent = opn ? '採寸 土・日 10–16時' : '足を測りに行く'; };
    S.reset = () => { man = false; was = -1; };
    S.draw = (t) => { const g = S.g; if (!man) M = Mt(t); g.drawImage(bg, 0, 0, w, h); if (!man || S.T < S.end) sl.value = M;
      let left = 6; const pos = PT.map((p, i) => { const j = ORD.indexOf(i), a = max(0, j) * .14, u = clamp((M - a) / .126), k = ease.inOutCubic(u); if (j >= 0 && u >= .93) left--; const fx = O[0] + p.m[0] * K, fy = O[1] + p.m[1] * KY, sx = w * p.at[0], sy = h * p.at[1]; return { x:lerp(sx, fx, k), y:lerp(sy, fy, k) - sin(PI * k) * (i ? 34 : 0) * K, r:p.r * (1 - k), k, up:sin(PI * k) }; });
      if (left !== was){ if (was > 0) hit = t; was = left; num.textContent = left; un.textContent = left === 1 ? '足' : '枚'; } const hb = clamp((t - hit) / .28); num.style.transform = `translateY(${-10 * (1 - ease.outCubic(hb)) * (t - hit < .3 && !S.rm ? 1 : 0)}px)`;
      const fin = sm(.6, .7, M), one = (i, sh) => { const p = pos[i], a = art[i], W = (a.W + PAD * 2) * K, H = (a.H + PAD * 2) * KY; g.save(); g.translate(p.x + (sh ? p.up * 9 : 0), p.y + (sh ? p.up * 14 : 0)); g.rotate(p.r); if (sh) g.globalAlpha = 1 - .75 * sm(.8, 1, p.k); g.drawImage(sh ? a.sh : a.img, -W / 2, -H / 2, W, H); g.restore(); };
      if (fin > 0){ g.save(); g.globalAlpha = fin; g.translate(O[0], O[1]); g.scale(K, KY); g.fillStyle = 'rgba(2,18,14,.55)'; g.beginPath(); g.ellipse(0, 3, 306, 11, 0, 0, TAU); g.fill(); g.fillStyle = '#4a2817'; g.beginPath(); g.moveTo(52, -242); g.bezierCurveTo(110, -262, 214, -252, 266, -226); g.bezierCurveTo(204, -206, 130, -212, 84, -234); g.fill(); g.restore(); }
      for (const i of LZ){ one(i, true); one(i, false); }
      if (fin > 0){ g.save(); g.globalAlpha = fin; g.drawImage(vol, O[0] - 330 * K, O[1] - 290 * KY, 660 * K, 320 * KY); g.translate(O[0], O[1]); g.scale(K, KY); g.lineCap = 'round'; for (const [c, lw] of [['#160a05', 7.4], ['#f3e0bd', 4.6]]){ g.strokeStyle = c; g.lineWidth = lw; for (let n = 0; n < 5; n++){ const x = lerp(-66, 34, n / 4), y = lerp(-146, -222, n / 4); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 10, y - 14, x - 28, y - 12); g.stroke(); } g.beginPath(); g.moveTo(24, -230); g.bezierCurveTo(-20, -290, -66, -262, 20, -232); g.moveTo(24, -230); g.bezierCurveTo(60, -286, 104, -262, 28, -230); g.moveTo(22, -230); g.quadraticCurveTo(-4, -214, -20, -188); g.moveTo(26, -230); g.quadraticCurveTo(44, -206, 40, -182); g.stroke(); } g.restore(); }
      thread(g, LEN * clamp((M - .7) / .3));
      lbs.forEach((e, i) => { const p = pos[i], o = 1 - sm(0, .1, p.k); e.style.opacity = o; const dy = (i === 5 ? 34 : [80, 70, 72, 116, 118][i]) * KY + 4; put(e, p.x, p.y + dy, o, 'translate(-50%, 0)'); });
      const b = clamp((M - .7) / .3 * LEN - L2) / 1; btn.classList.toggle('on', b > 0); const c = pr(t, 4.2, .7); tx.style.opacity = c; tx.style.visibility = c > 0 ? 'visible' : 'hidden'; };
  }) };

Object.assign(IT.shoe, {
  desc:'作業台に、靴の部品が6枚ばらばらに置かれています。1枚合わさるたびに左の大きな数字が 6、5、4 とへり、全部そろうと「6枚」が「1足」に変わります。ひもが結ばれると、朱色の糸が靴のふちを縫い、そのまま宙をわたってボタンの枠を縫い上げます。目は、数字から靴へ、靴から糸へ、糸から押す所へ運ばれます。つまみを動かすと、組み立てを自分の手で行き来できます。注文靴・かばん・家具など、部品から作る店に向きます。',
  recipe:[['画面の割合', '左の約3割に数字と文、右の約7割に靴。靴の長さは画面の幅の約64%（スマホは幅いっぱい）'], ['文字の比', '数字は約320px（欧文の斜体）、「枚」58px、店の名前24px、本文14px（どれも明朝の仲間）。数字は本文の約23倍'], ['合わせる時間', '0.7〜3.9秒に5回。1回0.64秒で、はじめと終わりがゆっくり'], ['合わせる順', '甲と舌 → つま先 → 羽根 → かかと側 → 底'], ['糸', '4.05〜6.1秒。靴のふち → 宙 → ボタンの枠1周を、1本の線でつなぐ。太さ2.8px、縫い目9px・すき間5px'], ['つまみ', '0〜0.7が部品の合わさり、0.7〜1が糸。時間の動きも、同じ1つの数で動かす'], ['色', '作業台 #1d4a41、革 #b8652f・#8f441f、文字 #f3e4c8、糸 #ff6a45']],
  reduce:'靴とボタンの枠を縫い終わった1枚で止めます。つまみで、部品までもどせます。',
  prompt:`注文靴の工房のサイトの、最初の画面を作ってください。靴の部品6枚が合わさって1足になり、最後に縫い糸がボタンの枠を縫う演出です。靴は Canvas の図形で、真横から見た形に描きます。

・画面の組み方：背景は深い緑のカッティングマット（うすい方眼の線）。左の約3割に、とても大きな数字と短い文。右の約7割に靴。右下に、枠だけのボタン「足を測りに行く」。
・文字：数字は欧文の明朝の斜体で約320px。横に「枚」58px。店の名前24px、本文14pxは明朝。数字と本文の差を20倍以上にして、数字を絵の一部にする。
・色：台 #1d4a41、革 #b8652f と #8f441f、文字 #f3e4c8。朱色 #ff6a45 は、走る糸とつまみだけに使う。
・部品：甲・舌・つま先・羽根（ひもの穴5つ）・かかと側・底。革には細かいしぼと明るい切り口、白い縫い目を付ける。はじめは平らに並べ、少しずつ回しておく。1枚ずつ小さな名前を添える。
・動き：0.7秒から0.64秒ごとに、甲と舌 → つま先 → 羽根 → かかと側 → 底の順に合わせる。動く間は少し持ち上げ、影を遠くする。1枚合わさるたびに数字を1つへらし、最後に「6枚」が「1足」になる。
・そろったら、上からの光と下のかげりを重ねて、平らな絵を立体に見せ、ひもを結ぶ。
・4秒から、針の付いた朱色の糸が、靴のふちを左から右へ縫う。かかとから宙をわたり、右下のボタンの枠を1周して6.1秒で止まる。糸は最後まで1本の線でつなげる。
・「部品 ― 一足」のつまみ（本物の input range）を置き、組み立てを行き来できるようにする。数字もいっしょに変える。
・スマホ：数字を左上、店の名前を右上に縦書き、靴は画面の幅いっぱい（左右のはしまで約5px）で中央、ボタンをいちばん下に幅いっぱいで置く。靴の上下に大きな空きを作らない。
・動きを減らす設定では、縫い終わった1枚を最初から出す。
・入れない物：光る枠のボタン、部品がくるくる回りながら飛ぶ動き、実在の靴の形や商品名。`,
  code:`// 動きを全部、1つの数 m（0〜1）で決めておくと、時間でも、つまみでも動かせる
function draw(m) {
  let left = 6;
  parts.forEach((p, i) => {
    const k = ease(clamp((m - p.order * .14) / .126));   // 0〜0.7 で順に合わさる
    if (p.order >= 0 && k > .99) left--;
    drawPart(p, lerp(p.from, p.to, k), p.turn * (1 - k));
  });
  number.textContent = left;
  unit.textContent = left === 1 ? '足' : '枚';
  drawThread(total * clamp((m - .7) / .3));              // 靴のふち→宙→ボタンの枠
}
slider.oninput = () => draw(+slider.value);` });
NOTE.shoe = { verify:'店の名前・日数・採寸の時間は架空です。部品の分け方と合わせる順は、見て分かるように少なくした物で、本物の靴はもっと多くの部品と手順で作ります。' };

/* ---------- 劇場の幕 ---------- 幕に書いた「空席」がひだに畳まれ、その奥に、本物の空いた席が1つある */
IT.curtain = { name:'劇場の幕：題字がひだに畳まれ、灯りの下に空いた椅子が残る', en:'An Empty Seat', h:540, wide:true, tags:['幕', 'ひだ', 'スポットライト', '公演'],
  init:(el) => heroGL(el, 'curtain', 5.4, `
    <h3 class="sr-only">汐見小劇場、冬の公演「空席」</h3>
    <p class="ft"><span>汐見小劇場</span><span>冬の公演</span></p>
    <div class="in"><p class="ti" aria-hidden="true">空席</p><p>待っている人の来ない、七十分。</p><p>2月5日（金）― 10日（水）<br>19:00 開演　3,200円</p><button type="button" aria-pressed="false">この席をとる</button></div>`, `
uniform sampler2D tt, ts, th;
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
// 幕の片側。sd は左が 1、右が -1。d は外の壁からの画素。a が 0 なら幕がない
vec4 cloth(vec2 p, float sd, vec2 S){
  float yy = p.y / S.y, d = sd > 0. ? p.x : S.x - p.x, E = S.x * mix(uEb, uE, pow(yy, .6)) + uSw * 5. * sin(yy * 6. - uT * 2.2), v = d / E; if (v > 1.) return vec4(0.);
  float s = v + uK * (v * v * v - v), ph = 6.2832 * (uN * s + .2 * sin(s * 11. + sd) + .11 * sin(s * 23.)) + (.35 + uSw) * sin(yy * 2.8 + s * 5. - uT * .9 * uSw * 2.), z = cos(ph), nx = sin(ph) * uA;   // 布の上の位置 s で、ひだの山と谷が決まる
  float hem = S.y * .078 + 5. * uA * (1. - z); if (p.y < hem) return vec4(0.);
  float st = clamp(s + uA * .8 * sin(ph) / (6.2832 * uN), 0., 1.), u = sd > 0. ? st * .5 : 1. - st * .5, ink = texture2D(tt, vec2(u, yy)).r;
  vec3 c = mix(vec3(.86, .585, .115), vec3(.075, .085, .14), ink * .96);
  float sh = mix(.50, .10, uA) + mix(.50, .90, uA) * pow(.5 + .5 * z, mix(.6, 1.15, uA)); c *= sh * (1. + .26 * nx * sd); c += vec3(.95, .72, .3) * .10 * pow(max(0., z), 9.) * (1. - ink * .75);
  c *= .74 + .55 * exp(-yy * 3.2) + .05 * n2(vec2(s * 300., p.y * .35)); c *= 1. - .3 * smoothstep(.75, 1., yy);
  float fr = p.y - hem; if (fr < 15.){ c = vec3(.97, .80, .42) * (.45 + .55 * sh) * (.72 + .28 * sin(s * uN * 70.)); if (fr > 12.) c *= .55; }
  if (v > .985 && fr > 15.) c = mix(c, vec3(.97, .80, .42) * sh, .55);
  return vec4(c, 1.);
}
void mainImage(out vec4 o, in vec2 fc){
  float sc = uRes.y / uH; vec2 p = fc / sc, S = vec2(uRes.x / sc, uH); vec3 c;
  vec4 a = cloth(p, 1., S); if (a.a < .5) a = cloth(p, -1., S);
  if (a.a > .5) c = a.rgb;
  else if (p.y < S.y * .078 + 1.){ float y = p.y / (S.y * .078); c = vec3(.105, .085, .09) * (.8 + .3 * n2(vec2(p.x * .02, p.y * .5))); c += vec3(.5, .3, .08) * .5 * smoothstep(.7, 1.05, y); }
  else {
    c = texture2D(ts, p / S).rgb; vec2 q = p - uC; float R = uR, hw = mix(R * .24, R, clamp((S.y - p.y) / (S.y - uC.y), 0., 1.)), cone = smoothstep(hw, hw * .74, abs(q.x)) * step(0., q.y), pool = smoothstep(1., .80, length(q / vec2(R, R * .24))), l = max(pool, cone);
    vec4 hat = texture2D(th, (q - vec2(-60., 88. + uHy) * uCs) / (vec2(120., 70.) * uCs)); vec2 hq = (q - vec2(-60., 88. + uHy) * uCs) / (vec2(120., 70.) * uCs); if (uHa > 0. && hq.x > 0. && hq.x < 1. && hq.y > 0. && hq.y < 1.) c = mix(c, hat.rgb, hat.a * uHa);
    c *= .10 + uL * 1.02 * l; float du = n2(vec2(p.x * .012 - uT * .1, p.y * .006 + uT * .07)); c += vec3(1., .86, .6) * uL * (q.y > 0. ? cone : pool) * (.055 + .06 * du) * (.5 + .9 * p.y / S.y);
    float m = min(abs(p.x - S.x * uEb), abs(S.x - p.x - S.x * uEb)); c *= mix(.45, 1., smoothstep(0., 60., m));
  }
  o = vec4(c, 1.);
}`, { uH:540, uE:.5, uEb:.5, uK:0, uA:.3, uN:8, uSw:.2, uL:0, uC:[0, 0], uR:150, uCs:1, uHy:200, uHa:0 }, (S) => {
    const { T3, w, h, nar, $, $$, set } = S, D = 1.6, MIN = '"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif CJK JP",serif', tex = (c) => { const t = new T3.CanvasTexture(c); t.generateMipmaps = false; t.minFilter = T3.LinearFilter; return { value:t }; };
    const cx = w * (nar ? .5 : .375), cy = h * (nar ? .485 : .215), cs = nar ? .82 : 1.24, R = nar ? 94 : 172;
    S.U.tt = tex(sheet(w, h, D, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; const z = nar ? w * .455 : min(w * .43, h * .80); g.font = `900 ${z}px ${MIN}`; [...'空席'].forEach((c, i) => { g.save(); g.translate(w * (i ? .748 : .252), h * .47); g.scale(1, nar ? 2.5 : 1); g.fillText(c, 0, z * .03); g.restore(); }); }));
    /* 舞台：床の板と、椅子。明るい時の色で描いておき、光の当たり方はシェーダーで決める */
    S.U.ts = tex(sheet(w, h, D, (g) => { g.fillStyle = '#231d1c'; g.fillRect(0, 0, w, h); const hy = h - cy - R * .36, G = g.createLinearGradient(0, hy, 0, h); G.addColorStop(0, '#7d5637'); G.addColorStop(1, '#a87a50'); g.fillStyle = G; g.fillRect(0, hy, w, h); const vx = w * .5, vy = hy - h * .34; g.strokeStyle = 'rgba(40,18,8,.55)'; for (let i = -30; i <= 30; i++){ g.lineWidth = 1.4; g.beginPath(); const X = vx + i * w * .085; g.moveTo(lerp(vx, X, (hy - vy) / (h - vy)), hy); g.lineTo(X, h); g.stroke(); }
      g.translate(cx, h - cy); g.scale(cs, cs); g.lineCap = 'round'; g.lineJoin = 'round'; const sh = g.createRadialGradient(0, 0, 4, 0, 0, 66); sh.addColorStop(0, 'rgba(14,4,0,.85)'); sh.addColorStop(.6, 'rgba(14,4,0,.6)'); sh.addColorStop(1, 'rgba(14,4,0,0)'); g.save(); g.scale(1, .26); g.fillStyle = sh; g.fillRect(-70, -70, 140, 140); g.restore();
      /* 木目：形の中だけに、細い線と節を重ねる。d は線の向き */
      const wood = (path, x0, y0, W, H, d, seed) => { const r = rng(seed); g.save(); path(); g.clip(); for (let i = 0; i < 26; i++){ const u = i / 25, wv = (r() - .5) * 5, dark = r() < .7; g.strokeStyle = dark ? `rgba(74,30,8,${.16 + .26 * r()})` : `rgba(255,232,186,${.12 + .2 * r()})`; g.lineWidth = .6 + r() * 1.3; g.beginPath(); if (d){ const x = x0 + W * u; g.moveTo(x, y0); g.bezierCurveTo(x + wv, y0 + H * .3, x - wv, y0 + H * .7, x + wv * .4, y0 + H); } else { const y = y0 + H * u; g.moveTo(x0, y); g.bezierCurveTo(x0 + W * .3, y + wv, x0 + W * .7, y - wv, x0 + W, y + wv * .3); } g.stroke(); } g.restore(); };
      const bar = (pts, lw, a, b) => { const path = (dx) => { g.beginPath(); g.moveTo(pts[0][0] + dx, pts[0][1]); pts.length > 2 ? g.quadraticCurveTo(pts[1][0] + dx, pts[1][1], pts[2][0] + dx, pts[2][1]) : g.lineTo(pts[1][0] + dx, pts[1][1]); }; path(0); g.strokeStyle = a; g.lineWidth = lw; g.stroke(); path(lw * .30); g.strokeStyle = 'rgba(30,10,2,.45)'; g.lineWidth = lw * .34; g.stroke(); path(-lw * .22); g.strokeStyle = b; g.lineWidth = lw * .3; g.stroke(); path(-lw * .30); g.strokeStyle = 'rgba(255,238,200,.5)'; g.lineWidth = lw * .1; g.stroke(); if (pts.length === 2 && abs(pts[1][1] - pts[0][1]) > 60){ g.save(); const [a0, b0] = pts, G = g.createLinearGradient(0, a0[1], 0, b0[1]); G.addColorStop(0, 'rgba(24,8,0,.62)'); G.addColorStop(.3, 'rgba(24,8,0,.12)'); G.addColorStop(1, 'rgba(24,8,0,.30)'); path(0); g.strokeStyle = G; g.lineWidth = lw; g.lineCap = 'butt'; g.stroke(); g.restore(); } };
      bar([[-36, -92], [-41, -10]], 7, '#3a1d0e', '#5e351c'); bar([[36, -92], [41, -10]], 7, '#3a1d0e', '#5e351c'); bar([[-40, -40], [40, -40]], 4, '#3a1d0e', '#5e351c');
      bar([[-39, -100], [-45, -160], [-46, -214]], 8, '#7a4522', '#d79a5e'); bar([[39, -100], [45, -160], [46, -214]], 8, '#7a4522', '#d79a5e'); for (const x of [-22, 0, 22]) bar([[x * .95, -102], [x * 1.05, -160], [x * 1.1, -206]], 5.5, '#6b3a1c', '#c08349');
      g.beginPath(); g.moveTo(-53, -206); g.quadraticCurveTo(0, -222, 53, -206); g.lineTo(51, -232); g.quadraticCurveTo(0, -250, -51, -232); g.closePath(); { const Gb = g.createLinearGradient(0, -246, 0, -206); Gb.addColorStop(0, '#c07a42'); Gb.addColorStop(.45, '#935528'); Gb.addColorStop(1, '#5d2f13'); g.fillStyle = Gb; } g.fill(); wood(() => { g.beginPath(); g.moveTo(-53, -206); g.quadraticCurveTo(0, -222, 53, -206); g.lineTo(51, -232); g.quadraticCurveTo(0, -250, -51, -232); g.closePath(); }, -54, -250, 108, 46, 0, 5); g.beginPath(); g.moveTo(-50, -231); g.quadraticCurveTo(0, -249, 50, -231); g.strokeStyle = '#ffe2ae'; g.lineWidth = 4; g.stroke();
      bar([[-46, -84], [-53, 4]], 9, '#7a4522', '#d79a5e'); bar([[46, -84], [53, 4]], 9, '#7a4522', '#d79a5e'); bar([[-49, -30], [49, -30]], 5, '#6b3a1c', '#c08349');
      g.beginPath(); g.moveTo(-54, -90); g.lineTo(54, -90); g.lineTo(52, -76); g.quadraticCurveTo(0, -70, -52, -76); g.closePath(); { const Gf = g.createLinearGradient(0, -90, 0, -72); Gf.addColorStop(0, '#94562a'); Gf.addColorStop(1, '#4a240e'); g.fillStyle = Gf; } g.fill();
      g.beginPath(); g.moveTo(-43, -108); g.quadraticCurveTo(0, -112, 43, -108); g.quadraticCurveTo(53, -104, 57, -90); g.quadraticCurveTo(0, -83, -57, -90); g.quadraticCurveTo(-53, -104, -43, -108); g.closePath(); const T = g.createLinearGradient(0, -110, 0, -86); T.addColorStop(0, '#b87a42'); T.addColorStop(.5, '#eab87a'); T.addColorStop(1, '#dca765'); g.fillStyle = T; g.fill();
      const seat = () => { g.beginPath(); g.moveTo(-43, -108); g.quadraticCurveTo(0, -112, 43, -108); g.quadraticCurveTo(53, -104, 57, -90); g.quadraticCurveTo(0, -83, -57, -90); g.quadraticCurveTo(-53, -104, -43, -108); g.closePath(); }; wood(seat, -58, -112, 116, 28, 0, 12); g.save(); seat(); g.clip(); for (const x of [-22, 0, 22]){ g.strokeStyle = 'rgba(70,26,4,.34)'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, -110); g.lineTo(x * 1.12, -97); g.stroke(); } const Gs = g.createRadialGradient(0, -96, 4, 0, -96, 52); Gs.addColorStop(0, 'rgba(110,52,14,.30)'); Gs.addColorStop(1, 'rgba(110,52,14,0)'); g.fillStyle = Gs; g.fillRect(-60, -112, 120, 30); g.restore(); g.strokeStyle = 'rgba(255,240,206,.85)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-56, -89.5); g.quadraticCurveTo(0, -82.5, 56, -89.5); g.stroke(); }));
    /* 席をとると置かれる、冬のフェルト帽 */
    S.U.th = tex(sheet(120, 70, 4, (g) => { g.save(); g.translate(60, 50); g.fillStyle = 'rgba(40,14,0,.45)'; g.beginPath(); g.ellipse(2, 6, 47, 8, 0, 0, TAU); g.fill(); const f = (y, rx, ry, a, b) => { const G = g.createLinearGradient(0, y - ry, 0, y + ry); G.addColorStop(0, a); G.addColorStop(1, b); g.fillStyle = G; g.beginPath(); g.ellipse(0, y, rx, ry, 0, 0, TAU); g.fill(); }; f(1, 48, 9.5, '#5a6076', '#1a1d2b'); f(-.4, 45, 7.6, '#474d63', '#262a3b'); const G = g.createLinearGradient(-28, 0, 28, 0); G.addColorStop(0, '#2b2f42'); G.addColorStop(.36, '#6a718a'); G.addColorStop(1, '#171a27'); g.fillStyle = G; g.beginPath(); g.moveTo(-28, 0); g.bezierCurveTo(-27, -14, -25, -26, -18, -34); g.bezierCurveTo(-10, -40, -4, -33, 1, -31); g.bezierCurveTo(7, -34, 14, -39, 20, -32); g.bezierCurveTo(26, -24, 27, -12, 28, 0); g.quadraticCurveTo(0, 7, -28, 0); g.fill(); g.strokeStyle = 'rgba(10,12,20,.55)'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(1, -30); g.quadraticCurveTo(-1, -22, 2, -14); g.stroke(); g.fillStyle = '#dc951d'; g.beginPath(); g.moveTo(-28, 0); g.lineTo(-27, -9); g.quadraticCurveTo(0, -2, 27, -9); g.lineTo(28, 0); g.quadraticCurveTo(0, 7, -28, 0); g.fill(); g.restore(); }));
    set('uH', h); set('uN', nar ? 5 : 8); set('uC', cx, cy); set('uR', R); set('uCs', cs);
    const inn = $$('.in > *'), btn = $('button'), hem = new Spring(0, .5, .3); let on = false, ht = 9; hem.x = hem.to = .5;
    btn.onclick = () => { S.skip(); on = !on; btn.setAttribute('aria-pressed', on); btn.textContent = on ? 'とりました' : 'この席をとる'; ht = S.rm ? 9 : 0; S.redraw(); };
    S.reset = () => { hem.x = .5; hem.v = 0; };
    const EN = nar ? .115 : .155, M = (t) => track([[.9, 0], [1.25, .03, ease.outCubic], [3.7, 1, ease.inOutCubic]], t);
    S.draw = (t, dt) => { const m = M(t), e = lerp(.503, EN, m), v = (M(t + .05) - M(t - .05)) * 10; if (dt){ hem.to = e; hem.step(dt); ht += dt; } else if (S.rm || t >= S.end){ hem.x = hem.to = e; hem.v = 0; }
      set('uE', e); set('uEb', min(.503, hem.x)); set('uK', .62 * sm(.9, 1.6, t) * (1 - sm(2.6, 4, t))); set('uA', lerp(.30, 1, sm(0, .75, m))); set('uSw', .10 + .5 * clamp(v) + .35 * sm(3.4, 3.8, t) * (1 - sm(4, 5.4, t))); set('uL', sm(1.3, 1.5, t) * .35 + sm(2.4, 3.6, t) * .65);
      const d = min(1, ht / .5), y = on ? 150 * (1 - d * d) : 0; set('uHy', y); set('uHa', on ? min(1, ht / .12) : 0);
      inn.forEach((n, i) => { const a = pr(t, 3.3 + i * .3, .16, ease.linear); n.style.opacity = a; n.style.visibility = a > 0 ? 'visible' : 'hidden'; }); };
  }) };

Object.assign(IT.curtain, {
  desc:'からし色の幕に、黒い明朝で「空席」と1文字ずつ大きく書いてあります。幕が左右に引かれると、字は真ん中からひだに畳まれて読めなくなり、その奥の暗い舞台で、1つだけの椅子に灯りが当たります。題字の意味が、そのまま舞台の上に置かれている、という見せ方です。最後に、公演の名前・日付・予約のボタンが順に灯ります。ボタンを押すと、椅子に冬のフェルト帽が1つ置かれて席がうまります。演劇・音楽会・映画祭など、始まる前の気持ちを作りたい画面に向きます。',
  recipe:[['画面の割合', '幕は、はじめ左右50%ずつ。開くと左右15.5%ずつに残る。灯りの中心は左から37.5%'], ['文字の比', '幕の字は約408px、開いた後の題は84px、本文は15px（すべて明朝）。およそ 27：5.6：1'], ['開く時間', '0.9秒に小さく引いてから、3.7秒までかけて左右へ。真ん中のふちから先に畳む'], ['ひだ', '片側に8つ（スマホは5つ）。はじめは浅く、縮むほど深くして影を濃くする'], ['すその遅れ', '上のふちに、すそが少し遅れてついて来る。ばねは1秒に0.5回・減衰0.3'], ['灯り', '1.3秒でうすく、2.4〜3.6秒で明るく。文字は3.3秒から0.3秒おきに1行ずつ'], ['色', '幕 #dc951d、墨 #14141c、文字 #fbeed2、椅子の木（約 #b87a42）']],
  reduce:'幕が開ききり、椅子に灯りが当たった1枚で止めます。ボタンを押すと、帽子は動かずに椅子の上に出ます。',
  prompt:`小劇場の公演サイトの、最初の画面を作ってください。題字「空席」が書かれた幕が左右に開き、奥に、灯りの当たった椅子が1つだけ見える演出です。幕は画像を使わず、フラグメントシェーダーで描きます。

・はじめの画面：からし色 #dc951d の布の幕が、画面の全部をおおう。左の幕に「空」、右の幕に「席」を、極太の明朝・墨色 #14141c で、画面の高さの約75%の大きさで書く。すそには金色の短いふさ。下の約8%は舞台のへりで、劇場の名前と「冬の公演」を小さく置く。
・色：からし色、墨、生成り #fbeed2、椅子の木の色。赤い幕にはしない。
・動き：0.9秒に小さく引かれ、3.7秒までかけて左右へ開く。真ん中のふちから先に畳まれ、外側があとから縮む。すそは、上より少し遅れてついて来て、止まる時に小さくゆれる。左右15.5%ずつ、幕を残す。
・字は布に染めた物として扱う：ひだが深くなるほど字も細かく折れて、読めなくなる。字だけを消したり、動かしたりしない。
・ひだ：片側8つ。幅は少しずつ変える。山は明るく、谷は暗く。下から足元の灯りが当たっているように、すその近くを明るくする。
・奥の舞台：黒に近い壁と、板の床。左から37.5%の所に、背もたれのある木の椅子を1つ（木目と、上からの光の陰影を付ける）。1.3秒からうすく、3.6秒で真上の灯りが明るくなる。灯りの筋には、ゆっくり動くうすいほこり。
・3.3秒から0.3秒おきに、椅子の右へ、題（84px）・1行の紹介・日付と料金・「この席をとる」のボタンを、灯りが点くように1行ずつ出す。
・ボタンを押したら、椅子の上に、からし色の帯の付いた冬のフェルト帽が落ちてきて「とりました」に変わる。もう1度押すと、もどる。
・スマホ：字は縦に2.5倍のばして幕いっぱいに。椅子は上、文字とボタンはその下に中央そろえ。
・動きを減らす設定では、開ききった1枚を最初から出す。
・入れない物：紙ふぶき、金色の額ぶち、文字が下からうき上がる動き。`,
  code:`// 幕の片側。d：外のはしからの距離、E：いまの幕の幅
float v = d / E;                               // 見えている位置 0〜1
float s = v + gather * (v * v * v - v);        // 布の上の位置。真ん中側を先に畳む
float ph = 6.2832 * folds * s;                 // ひだの位相。布にくっついて動く
float z  = cos(ph);                            // 山 +1、谷 -1
// 題字は「布の上の位置」で読む。だから、ひだと一緒に折れる
float ink = texture2D(title, vec2(s + depth * .8 * sin(ph) / (6.2832 * folds), y)).r;
vec3 c = mix(mustard, black, ink);
c *= mix(.50, .10, depth) + mix(.50, .90, depth) * pow(.5 + .5 * z, 1.15);` });
NOTE.curtain = { verify:'劇場と公演の名前・日付・料金は架空です。幕のひだと灯りは、それらしく見えるように決めた値で、布の動きを正しく計算した物ではありません。' };

/* ---------- 港の時刻表 ---------- 次の便の行だけが大きい。船が出ると、その行がしずみ、次の行がのび上がる */
IT.port = { name:'港の時刻表：船が出ると、次の便の行がのび上がる', en:'The Next Ferry', h:540, wide:true, tags:['時刻表', '数字', '行の高さ', '選べる'],
  init:(el) => { const RW = [['10:40', '蔦島 南港', 'かもめ丸', 42, 3], ['11:25', '蔦島 南港', 'しらなみ', 42, 58], ['13:10', '小鷺島', 'かもめ丸', 65, 71], ['15:45', '蔦島 北港', 'しらなみ', 50, 64], ['17:30', '蔦島 南港', 'かもめ丸', 42, 80]], id = 'mxport' + Math.random().toString(36).slice(2, 7);
    return hero(el, 'port', 5.2, `
    <h3 class="sr-only">さざなみ汽船の時刻表</h3>
    <div class="hd"><p>さざなみ汽船</p><p class="ck"><span class="sr-only">いまの時刻 </span><b></b></p></div>
    <div role="radiogroup" aria-label="乗る便">${RW.map((r, i) => `<label class="rw"><input type="radio" name="${id}" value="${i}" ${i ? '' : 'checked'}><span class="sr-only">${r[0]}発</span><span class="ds">${r[1]}</span><span class="st">残り${r[4]}席</span></label>`).join('')}</div>
    <div class="dt"><p class="to"></p><p class="nf"></p><button type="button" aria-pressed="false">この便に乗る</button></div>`, (S) => {
    const { w, h, nar, $, $$ } = S, C = { red:'#ee4b2b', wh:'#fff7ea', bk:'#17120f' }, HD = nar ? 42 : 46, TH = nar ? 54 : 46, BIG = h - HD - TH * 4, rw = $$('.rw'), inp = $$('input'), dt = $('.dt'), ck = $('.ck b'), btn = $('button'), to = $('.to'), nf = $('.nf'), TD = 1.7;
    const SW = nar ? 176 : 330, k = SW / 330, SX = nar ? w - SW * .56 : w * .775, IN = nar ? 14 : 30;            // 船の長さと、止まる所（船の中心）
    let sel = 0, prev = -1, t0 = -9, user = false, book = -1;
    const go = (i, t, u) => { if (i === sel) return; prev = sel; sel = i; t0 = t; user = u; inp[i].checked = true; };
    inp.forEach((e, i) => e.onchange = () => { S.skip(); go(i, S.rm ? S.T - 9 : S.T, true); S.redraw(); });
    btn.onclick = () => { S.skip(); book = book === sel ? -1 : sel; S.redraw(); };
    S.reset = () => { sel = 0; prev = -1; t0 = -9; user = false; book = -1; inp[0].checked = true; };
    /* 客船。原点は、船の中心の水面。f：1＝右向き（出る船）、-1＝左向き（入ってくる船） */
    const ship = (g, x, y, t, mv, f) => { g.save(); g.translate(x, y + 2 * sin(t * 1.9) * k); g.scale(k * f, k); g.rotate(.010 * sin(t * 1.5) - mv * .012); g.lineJoin = 'round'; g.lineWidth = 3.4; g.strokeStyle = C.bk;
      for (let i = 0; i < 5; i++){ const a = mod(t * .42 + i / 5, 1); g.globalAlpha = 1 - a; g.fillStyle = C.wh; g.beginPath(); g.arc(-52 - a * (46 + 90 * mv), -128 - a * 30, 5 + a * 11, 0, TAU); g.fill(); g.lineWidth = 2.6; g.stroke(); } g.globalAlpha = 1; g.lineWidth = 3.4;
      const box = (X, Y, W, H, c) => { g.fillStyle = c; g.fillRect(X, Y, W, H); g.strokeRect(X, Y, W, H); };
      g.beginPath(); g.moveTo(-66, -84); g.lineTo(-60, -122); g.lineTo(-34, -122); g.lineTo(-34, -84); g.closePath(); g.fillStyle = C.red; g.fill(); g.stroke(); g.fillStyle = C.bk; g.fillRect(-61, -122, 27, 9);
      box(-104, -66, 178, 26, C.wh); box(-84, -86, 122, 20, C.wh); g.beginPath(); g.moveTo(38, -86); g.lineTo(38, -104); g.lineTo(72, -104); g.lineTo(82, -86); g.closePath(); g.fillStyle = C.wh; g.fill(); g.stroke(); g.fillStyle = C.bk; g.fillRect(46, -99, 25, 8); g.beginPath(); g.moveTo(54, -104); g.lineTo(54, -132); g.stroke(); g.fillStyle = C.red; g.beginPath(); g.moveTo(54, -132); g.lineTo(30, -125); g.lineTo(54, -118); g.fill();
      g.fillStyle = C.bk; for (let i = 0; i < 9; i++) g.fillRect(-94 + i * 18, -59, 11, 10); for (let i = 0; i < 6; i++) g.fillRect(-76 + i * 18, -80, 11, 8);
      g.beginPath(); g.moveTo(-160, -42); g.lineTo(118, -42); g.quadraticCurveTo(146, -46, 172, -58); g.quadraticCurveTo(156, -14, 128, 22); g.lineTo(-146, 22); g.quadraticCurveTo(-160, -6, -160, -42); g.closePath(); g.fillStyle = C.bk; g.fill(); g.fillStyle = C.wh; g.beginPath(); g.moveTo(-157, -30); g.lineTo(158, -30); g.lineTo(154, -22); g.lineTo(-155, -22); g.fill(); g.restore(); };
    const wv = (x, t, a) => a * (sin(x * .028 + t * 1.7) + .5 * sin(x * .061 - t * 2.3));
    S.draw = (t) => { const g = S.g; if (!user && t >= TD && sel === 0) go(1, TD, false); if (S.rm && !user) t0 = -9;
      const q = t - t0, A = user ? [0, .75] : [.75, 1.0], o = RW.map((_, i) => { const u = ease.inOutCubic(clamp((q - A[0]) / A[1])); return i === sel ? (prev < 0 ? 1 : u) : i === prev ? 1 - u : 0; });
      g.fillStyle = C.red; g.fillRect(0, 0, w, h); let y = HD; const Y = o.map((v) => { const a = y, H = TH + (BIG - TH) * v; y += H; return [a, H]; });
      o.forEach((v, i) => { const [y0, H] = Y[i], last = i === 4, wh = H * (i === sel ? 1 : sm(.02, .3, v)), sea = y0 + wh, gone = i === 0 && t >= TD; if (v > .002){ g.save(); g.beginPath(); g.rect(0, y0, w, H + 6); g.clip(); g.fillStyle = C.wh; g.fillRect(0, y0, w, wh + 6);
          /* 出る船は右へ。次の船は、行がのび終わってから、右の沖から左向きで入ってくる。どちらも数字の上を通らない */
          let x = SX, mv = 0, f = 1, see = !gone; if (i === sel && prev >= 0){ const u = clamp((q - (user ? .75 : 1.8)) / (user ? 1.1 : 1.45)), e = ease.outCubic(u); x = lerp(w + SW * .75, SX, e); mv = (1 - u) * (1 - u); f = -1; } if (i === prev){ if (user) see = false; else { see = q < 1.4; x = SX + 250 * q * q * (nar ? 1 : 1.6); mv = clamp(q); } }
          const base = sea - (last ? 14 : 5); if (see && H > BIG * .4) { ship(g, x, base, t, mv, f); if (mv > .02){ g.strokeStyle = C.bk; g.lineWidth = 2.4; for (let n = 0; n < 3; n++){ const L = (40 + 40 * n) * k * (.4 + mv), X = x - f * SW * (.52 + .16 * n); g.beginPath(); g.moveTo(X, base - 3 - n * 4); g.lineTo(X - f * L, base - 3 - n * 4); g.stroke(); } } }
          if (i === sel || prev < 0 || v > .97 || v < .3){ g.fillStyle = C.red; g.beginPath(); g.moveTo(0, y0 + H + 8); for (let X = 0; X <= w + 8; X += 8) g.lineTo(X, base + 1 + wv(X, t, 2.6 * min(1, v * 2))); g.lineTo(w + 8, y0 + H + 8); g.fill(); } g.restore(); }
        /* 時刻の数字は、行の高さに合わせて、たてにのばす */
        g.save(); g.font = '900 100px "Noto Sans JP",sans-serif'; g.textBaseline = 'alphabetic'; const m = g.measureText(RW[i][0]), ah = m.actualBoundingBoxAscent, aw = m.width, cw = lerp(nar ? 62 : 84, nar ? w - IN * 2 : w * .475, v), ch = lerp(nar ? 17 : 23, nar ? BIG * .40 : BIG * .80, v), ty = lerp((TH - (nar ? 17 : 23)) / 2 + 1, nar ? 16 : BIG * .085, v); g.beginPath(); g.rect(0, y0, w, H); g.clip(); g.translate(IN, y0 + ty + ch); g.scale(cw / aw, ch / ah); if (v > .3){ g.strokeStyle = C.wh; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeText(RW[i][0], 0, 0); } g.fillStyle = C.bk; g.fillText(RW[i][0], 0, 0); g.restore();
        if (i) { g.fillStyle = C.bk; if (o[i - 1] < .02 || (i - 1 === prev && o[i - 1] < .97 && o[i - 1] > .3) || (i === prev && v < .97 && i - 1 === sel)) g.fillRect(0, y0 - 1, w, 2); }
        const e = rw[i]; e.style.top = y0 + 'px'; e.style.height = H + 'px'; const a = 1 - sm(0, .15, v); for (const c of [e.children[2], e.children[3]]) c.style.opacity = a; const s = book === i ? '予約ずみ' : gone ? '出航' : `残り${RW[i][4]}席`; if (e.children[3].textContent !== s) e.children[3].textContent = s; if (gone && v < .05){ g.fillStyle = C.bk; g.fillRect(IN - 4, y0 + TH / 2, (nar ? 70 : 92) * sm(.05, 0, v), 3); } });
      g.fillStyle = C.bk; g.fillRect(0, 0, w, HD);
      const s = 10 * 3600 + 40 * 60 + floor(t - TD + 1e-6), tx = [s / 3600, s / 60 % 60, s % 60].map(n => String(floor(n)).padStart(2, '0')).join(':'); if (ck.textContent !== tx) ck.textContent = tx;
      const r = RW[sel], M = r[0].slice(0, 2) * 60 + +r[0].slice(3) - floor(s / 60), wait = M > 59 ? `${floor(M / 60)}時間${M % 60 ? M % 60 + '分' : ''}` : M + '分', nt = `${r[2]}・${r[3]}分・残り${r[4]}席`, tt = r[1]; if (to.textContent !== tt) to.textContent = tt; const n2 = sel === 0 && t >= TD ? '出航しました' : `あと${wait}で出航<br>${nt}`; if (nf.dataset.v !== n2){ nf.dataset.v = n2; nf.innerHTML = n2; }
      const bt = book === sel ? '予約しました' : 'この便に乗る'; if (btn.textContent !== bt) btn.textContent = bt; btn.setAttribute('aria-pressed', book === sel); btn.style.visibility = sel === 0 && t >= TD ? 'hidden' : '';
      const vis = o[sel] > .97 && !(sel === 0 && !user && t > TD) ? 1 : 0; dt.style.top = Y[sel][0] + 'px'; dt.style.visibility = vis ? 'visible' : 'hidden'; };
  }); } };

Object.assign(IT.port, {
  desc:'時刻表そのものを、画面いっぱいのポスターにした見本です。次に出る便の行だけが画面の6割近くを占め、「10:40」の数字が行の高さいっぱいまで、たてに引きのばされています。上の時計が10時40分になると、船が右へ出ていき、その行は細くたたまれて線で消され、下の「11:25」がのび上がります。のび終わってから、次の船が右の沖から入ってきます。どの行を押しても、その便が大きくなって予約できます。船・バス・映画の上映時刻など、「次はいつか」がいちばん大事な画面に向きます。',
  recipe:[['行の高さ', '次の便は約310px（画面の57%）、ほかの4便は46pxずつ'], ['文字の比', '大きい数字は幅451px・高さ約248px、細い行の数字は高さ23px。およそ11：1。行き先38px、本文15px'], ['数字ののばし方', '太さ900のゴシックを、横1.8倍・たて3.4倍くらいに。大きさではなく「行の高さ」に合わせる'], ['時間', '1.7秒 船が出る／2.45〜3.45秒 行が入れかわる／3.5〜4.95秒 次の船が入って止まる'], ['読みやすさ', '数字は自分の行の中だけに描き、行からはみ出した分は切る。船は数字の上を通らない'], ['手で選んだ時', '行の入れかわりは0.75秒。そのあと船が1.1秒で入る'], ['海', 'すぐ下の行の上のふちを波の形にして、海に見せる。波の高さは±約4px'], ['色', '朱 #ee4b2b、生成り #fff7ea、黒 #17120f の3色だけ']],
  reduce:'「11:25」の行がのびて、次の船が止まっている1枚で止めます。行を押すと、動きなしで入れかわります。',
  prompt:`島へ渡る船の会社のサイトの、最初の画面を作ってください。時刻表の行を画面いっぱいに並べ、次に出る便の行だけを大きく見せる画面です。写真は使わず、色の面と数字と、平らな船の絵だけで作ります。

・画面の組み方：いちばん上に高さ46pxの黒い帯（左に会社の名前、右に秒まで動く時計）。その下に5便の行を、画面のはしからはしまで積む。次の便の行は約310px、ほかは46pxずつ。
・色：朱 #ee4b2b、生成り #fff7ea、黒 #17120f の3色だけ。ほかの便の行は朱の地に黒い字、次の便の行は生成りの地に黒い字。
・数字：太さ900のゴシック。大きい行では、時刻を幅451px・高さ248pxまで引きのばして左に置く。細い行では高さ23px。数字の大きさは、いつも行の高さから計算する。
・右側：行き先（38px）、「あと45分で出航」、船の名前・かかる時間・残りの席、「この便に乗る」のボタン。
・船：黒い船体、生成りの客室、朱のえんとつの、横から見た平らな絵。出る船は右向き、入ってくる船は左向き。すぐ下の朱の行のふちを波の形に動かして、海に見せる。
・動き：時計が10:40:00になったら（1.7秒）、船が右へ、だんだん速く出ていく。2.45秒から1秒で、その行が46pxにたたまれて時刻に線が引かれ、次の行が310pxまでのびる。入れかわる間は船を出さず、数字は行の中で切り抜いて、となりの行に食いこませない。3.5〜4.95秒で、次の船が左を向いて右の沖から入ってきて、ゆっくり止まる。
・どの行も、押すか、矢印キーで選べる（本物のラジオボタン）。選んだ行が0.75秒で大きくなる。
・スマホ：大きい行の中は、上から数字・行き先とボタン・船の順。細い行は54px。
・動きを減らす設定では、次の便が大きい1枚を最初から出す。
・入れない物：空や海の写真、角丸のカード、数字がくるくる回るカウンター。`,
  code:`// 行の「開き具合」o（0〜1）だけを動かす。高さも、数字の大きさも、そこから決める
rows.forEach((row, i) => {
  const h = thin + (big - thin) * o[i];
  const numberW = lerp(84, width * .475, o[i]);
  const numberH = lerp(23, big * .80, o[i]);
  ctx.save();
  ctx.translate(30, y + top + numberH);
  ctx.scale(numberW / textWidth, numberH / textHeight);   // たてと横を、別々にのばす
  ctx.fillText(row.time, 0, 0);
  ctx.restore();
  y += h;                                                 // 次の行は、その分だけ下がる
});` });
NOTE.port = { verify:'会社の名前・便・時刻・席の数は架空です。時計は見本用に10時39分58秒から始まる物で、本物の時刻ではありません。' };

const pick = (...k) => k.filter(x => IT[x]).map(x => IT[x]);
TABS.push({ id:'hero', label:'最初の画面', icon:'▣',
  intro:'サイトを開いてからの5秒を、1つの場面として演出する見本です。どれも、<b>止まった1枚がポスターになる</b>ように組んでから動かしています。頼むときは「主役は何か」「どの動きが、どの情報を連れてくるか」「何秒で、押す所まで目が届くか」を言葉にします。店の名前・日付・値段は、すべて架空です。',
  sections:[
    { title:'主役が動くと、情報の場所ができる', layout:'cards lg', items:pick('daikon', 'shoe', 'bath') },
    { title:'開く動きが、その店らしさになる', layout:'cards lg', items:pick('train', 'glasses', 'curtain') },
    { title:'手の仕事と時間を見せる', layout:'cards lg', items:pick('wagashi', 'print', 'port') },
  ].filter(s => s.items.length) });
VD.annotate(TABS, Object.fromEntries(Object.entries(NOTE).filter(([k]) => IT[k]).map(([k, v]) => [IT[k].name, v])));
})();

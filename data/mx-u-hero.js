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
    <h3 aria-label="抜きたて。">${chars('抜きたて。')}</h3>
    <p class="ld">朝六時に土から出して、<br>その日の夕ごはんに。</p>
    <div class="hole"><p class="k">次の金曜便</p><p class="n"><b>14</b>本</p><button type="button" aria-pressed="false"><span>1本、</span>取り置く</button><p class="v">空いた穴から、<br>次の種をまきます。</p></div>`, (S) => {
    const { w, h, dpr:D, nar, ui, $, $$ } = S, C = { sky:'#f6c445', soil:'#5b3422', so2:'#4d2a1b', so3:'#683e29', hole:'#23110b', white:'#fbf6e9', shade:'#e9dfc8', green:'#c3d479', leaf:'#2f6a3c', leaf2:'#418249', glove:'#fffdf6', sleeve:'#d5492f' };
    const gy = round(h * (nar ? .355 : .39)), L = nar ? w * .84 : min(w * .42, h * .8), R = L * (nar ? .222 : .195), hx = nar ? w - R - 14 : w * .79, bury = .15, DEP = L * (1 - bury);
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
    const bg = sheet(w, h, D, (g) => { const r = rng(9); g.fillStyle = C.sky; g.fillRect(0, 0, w, h);
      g.fillStyle = '#fbdc7c'; g.beginPath(); g.arc(nar ? w * .26 : w * .93, nar ? gy * .62 : gy * .98, nar ? 46 : 92, 0, TAU); g.fill();
      const lay = (col, k, a, s) => { g.save(); g.shadowColor = 'rgba(30,10,0,.45)'; g.shadowBlur = 8 * D; g.shadowOffsetY = -2 * D; g.fillStyle = col; g.beginPath(); g.moveTo(-20, h + 20); for (let x = -20; x <= w + 20; x += 9) g.lineTo(x, wav(x, a, k, s)); g.lineTo(w + 20, h + 20); g.fill(); g.restore(); };
      lay(C.so3, 0, 5, 1.5); lay(C.soil, h * .035, 9, 4.2); lay(C.so2, h * .5, 26, 7.7);
      for (let i = 0; i < (nar ? 16 : 46); i++){ const x = r() * w, y = gy + 34 + r() * (h - gy - 40), a = 2 + r() * 6; g.fillStyle = r() < .5 ? '#7b4e35' : '#3d2014'; g.beginPath(); g.ellipse(x, y, a * 1.4, a, r() * 3, 0, TAU); g.fill(); }
      paper(g, w * D, h * D, .09, 5); });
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
    const cx0 = hx, fin = { x:(nar ? w * .035 : w * .045) + L, y:gy - R * .86 };       // 横たわった時の、葉の付け根
    const pull = (t) => track([[.7, 0], [1.02, -9, ease.outQuad], [1.25, -2, ease.inOutQuad], [1.4, -2], [1.72, -20, ease.outQuad], [1.92, -10, ease.inOutQuad], [2.34, -30, ease.inQuad], [2.78, -(L * .86 + 26), ease.outCubic]], t);
    const ti = $$('h3 i'), hole = $('.hole'), btn = $('button'), bits = [...hole.children]; let res = 0, at = -9, was = null;
    ui.style.setProperty('--gy', gy + 'px'); Object.assign(hole.style, { left:hx - R + 'px', width:R * 2 + 'px', height:DEP + 'px' });
    btn.onclick = () => { S.skip(); res = res ? 0 : 1; at = S.rm ? -9 : S.T; btn.setAttribute('aria-pressed', !!res); btn.innerHTML = res ? '取り置き済み' : '<span>1本、</span>取り置く'; $('.n b').textContent = 14 - res; S.redraw(); };
    S.draw = (t) => { const g = S.g; g.drawImage(bg, 0, 0, w, h);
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
      const up = -PI / 2 + th, sq = t > 3.36 ? .25 * sin((t - 3.36) * 15) * exp(-(t - 3.36) * 4) : 0; leaves(g, ox + jit + cos(up) * 3, oy + sin(up) * 3, up + sq, grip, lerp(.75, .8, sw), t, lerp(1, .9, sw));
      const hd = nar ? 40 : 52, hy = lerp(-150 - oy, 0, pr(t, 0, .5, ease.outCubic)), gone = pr(t, 2.86, .5, ease.inCubic); if (t < 3.4) hand(g, ox + jit + sin(th) * hd * .6 + gone * 90, oy - hd * cos(th) + hy - gone * 420, th * .5);
      if (t < 2.78) mound();
      for (const c of clods){ const q = t - c.t; if (q < 0) continue; const x0 = (c.late ? fin.x : hx) + c.x, yy = gy + 2 - c.r * .4 + c.vy * q + 620 * q * q, land = -c.vy / 620, qq = min(q, land); g.save(); g.translate(x0 + c.vx * qq, q > land ? gy + 1 + c.z : yy + c.z * q / land); g.rotate(c.a + qq * 9); g.fillStyle = c.a > 3 ? C.so2 : C.so3; g.beginPath(); g.moveTo(-c.r, -c.r * .5); g.lineTo(c.r * .2, -c.r); g.lineTo(c.r, c.r * .1); g.lineTo(c.r * .1, c.r * .8); g.fill(); g.restore(); }
      if (res || t - at < .5){ const k = res ? (S.rm ? 1 : ease.outBack(clamp((t - at) / .55))) : 1 - clamp((t - at) / .3); g.save(); g.translate(hx, gy + 1); g.scale(k, k); g.strokeStyle = C.leaf2; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 10); g.quadraticCurveTo(2, -10, 0, -24); g.stroke(); g.fillStyle = C.leaf2; for (const s of [-1, 1]){ g.beginPath(); g.moveTo(0, -22); g.bezierCurveTo(s * 8, -46, s * 34, -46, s * 36, -34); g.bezierCurveTo(s * 30, -20, s * 12, -16, 0, -22); g.fill(); } g.restore(); }   // 取り置くと、穴から芽が出る
      ti.forEach((e, i) => { const q = nar ? .1 * i : .05 + abs(i - 4) * .07, k = clamp((t - 3.36 - q) / .5), y = k <= 0 ? 12 : 12 * (1 - ease.outBack(k, 3)); e.style.transform = `translateY(${y}px)`; e.style.color = k > 0 ? '#f9cf57' : '#6d432d'; });
      $('.ld').style.opacity = pr(t, 4, .5); $('.ld').style.transform = `translateY(${(1 - pr(t, 4, .5)) * 10}px)`;
      bits.forEach((e, i) => { const k = pr(t, 4 + i * .16, .75, ease.outQuint); e.style.transform = `translateY(${(1 - k) * DEP * .8}px)`; }); hole.style.visibility = t > 3.9 ? 'visible' : 'hidden'; };
  }),
  desc:'畑の断面がそのまま画面になります。手が葉をつかみ、2回引いて、こらえて、すぽんと抜けます。大根が地面にどすんと横たわると、その揺れで、土にうまっていた題字「抜きたて。」が近い字から順に黄色くなり、抜けた穴の底から残りの本数とボタンがせり上がります。主役が動いた「あと」を、情報の置き場所にする演出です。農園・朝市・食べ物の定期便など、とれたてを売るサイトに向きます。',
  recipe:[['画面の割合', '地面の線は上から39%（スマホは35.5%）。空はほぼ1色で、主役を横たえる場所として空けておく'], ['文字の比', '題字は幅の10.7%（幅950pxで約102px）、本文16px、小さい字13px。およそ 8：1.2：1'], ['時間', '0.7〜1.9秒 2回引く（9px・20px）／1.9〜2.34秒 こらえる／2.34〜2.78秒 抜ける／3.36秒 地面に当たる／4.0〜5.4秒 穴から文字'], ['揺れの伝わり', '題字は、葉の側の字から1文字0.07秒おきに黄色へ。12px下から行き過ぎて止まる'], ['穴', '大根の輪かくと同じ式で描き、4pxだけ広げる'], ['色', '空 #f6c445、土 #5b3422、大根 #fbf6e9、葉 #2f6a3c。文字の黄 #f9cf57 は空と同じ仲間']],
  reduce:'抜き終わって、穴に文字が出そろった1枚で止めます。',
  prompt:`野菜の定期便を売る農園のサイトの、最初の画面を作ってください。畑の断面を切り絵のように見せ、大根が抜けた「穴」が申しこみの場所になる演出です。

・画面の組み方：地面の線を上から39%に引く。上は黄色い空、下は茶色い土。大根は右から約2割の所に、頭と葉だけ出してうめておく。左の土の中に、題字を土に近い茶色でうめておく（最初は、うっすら見えるだけ）。
・色は4色：空 #f6c445、土 #5b3422、大根の白 #fbf6e9、葉の緑 #2f6a3c。それぞれ紙を重ねたように、短い影とざらつきを付ける。グラデーションは使わない。
・文字：太いゴシック1種類。題字「抜きたて。」は画面の幅の約11%の大きさ、本文は16px、小さい字は13px。
・動きの順番：手袋の手が葉をつかむ → 0.7〜1.9秒で2回引く（9px、次に20px上がって、少し戻る）→ 1.9〜2.3秒は引いたままこらえて、小さくふるえる → 0.4秒で一気に抜ける（はじめが速い）→ 右へ90度回りながら落ち、3.4秒で地面に横たわる。11pxだけ1回はねる。土のかけらは重力で落とす。
・着地した瞬間に、題字を大根の葉に近い字から0.07秒おきに黄色 #f9cf57 へ変える。各字は12px下から少し行き過ぎて止まる。
・穴は、大根とまったく同じ輪かくで濃い茶色 #23110b。4秒から、穴の底から「次の金曜便」「14本」「1本、取り置く」のボタンを0.16秒おきにせり上げ、穴の形で切り取る。ボタンを押すと残りが1本減り、穴のふちから双葉の芽が出る。
・スマホ：題字を縦書きにして左に置き、穴は右。大根は画面の幅の84%の長さで、地面に横たわる。
・動きを減らす設定では、抜き終わった1枚を最初から出す。
・入れない物：中央そろえの見出し、角丸のカード、下からふわっと出るだけの動き、写真。`,
  code:`// 大根の横はばを1つの式で決め、穴も同じ式で描くと、形がぴったり合う（s：0が葉の付け根、1が先）
const half = (s) => R * Math.sqrt(Math.min(1, s / .07)) * (1 - .12 * s * s)
  * (s < .5 ? 1 : Math.cos((s - .5) * Math.PI) ** .72);
drawShape(half, 0);      // 大根
drawShape(half, 4);      // 穴（4pxだけ広い）
// 着地した時刻 HIT から、近い字ほど早く色が変わる
letters.forEach((el, i) => {
  const k = clamp((t - HIT - .05 - (last - i) * .07) / .5);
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
      for (let i = 0; i < 40; i++){ const x = k0 - 30 - i * 155; if (x < -60 || x > W) continue; g.fillStyle = 'rgba(120,135,150,.07)'; g.fillRect(x, 0, 34, H); }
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
      if (e > 0){ wall(g, e); g.save(); g.beginPath(); g.rect(0, 0, e, H); g.clip(); g.globalAlpha = .62; const a = nar ? 200 : 300, b = nar ? 260 : 330; g.drawImage(me, nar ? W * .02 : W * .6, H - b + 2 + sin(t * 9) * .6, a, b); g.restore(); spill(g, e); }
      g.restore();
      const cut = clamp(e / W); ni.style.clipPath = `inset(0 ${((1 - cut) * 100).toFixed(2)}% 0 0)`; mo.style.clipPath = `inset(0 0 0 ${(cut * 100).toFixed(2)}%)`;
      const mi = 48 + floor(clamp((t - OUT) / 3.6, 0, 1) * 4), s = `5:${mi}`; if (s !== ck){ ck = s; clk.textContent = s; }
      const st = t < OUT + .5 ? 'トンネルの中' : mi < 52 ? 'まもなく灘ノ浦' : '灘ノ浦'; if (st !== was) pl.textContent = was = st;
      const pos = t < OUT ? lerp(.5, .55, t / OUT) : lerp(.55, .62, clamp((t - OUT) / 3.6)); mk.style.left = pos * 100 + '%'; on.style.width = pos * 100 + '%'; };
  }); },
  desc:'画面そのものを、列車の窓に見立てます。はじめはトンネルの中で、窓には自分の姿が映っています。右から出口の石のふちが横切ると、通った所から朝の海に変わり、白い題字は同じ線を境に紺へ変わります。外が明るくなるので、映っていた自分も消えます。下の路線図では、赤い丸がトンネルの印を抜けて次の駅へ進みます。旅行・宿・夜から朝へ移る企画の、最初の画面に向きます。',
  recipe:[['画面の割合', '窓が約75%、下の帯が約23%（122px）。スマホは窓が約70%で、題字を縦書きにする'], ['文字の比', '題字は幅の8.4%（幅950pxで約80px、太さ400、字間0.06）、時刻50px、小さい字13〜14px'], ['ふちの速さ', '1秒に窓の幅の1.2倍。2.5秒に右端から入り、約0.83秒で左端へ抜ける'], ['景色の速さ', '近い物ほど速い。壁と柵＝窓の幅の1.2倍／秒、松170px／秒、島26px／秒、岬7px／秒、太陽は動かない'], ['日の出', '2.7秒から3.6秒かけて、太陽の半径の1.55倍だけ上がる。最後はゆっくり'], ['色', '夜 #0c1017、紺 #1a2740、朝の空 #f7e4ca → #f0a071（4段の平らな帯）、太陽 #e0452a、海 #35596a']],
  reduce:'太陽がのぼりきった、朝の1枚で止めます。',
  prompt:`夜行列車の予約サイトの、最初の画面を作ってください。画面を列車の窓に見立て、トンネルの出口のふちが横切ると、夜から朝へ変わる演出です。

・画面の組み方：外側は紺 #18202e の車内。上の約75%を、角の丸い窓（まわりに14pxの余白）にする。下の約23%は、左に大きな時刻、中央に路線図の線、右にボタン。
・文字：ゴシックの細め（太さ400）で、題字「朝は、左の窓から。」を2行、画面の幅の8.4%の大きさ、字間を少し広く。時刻は50px、小さい字は13px。
・はじめの2.5秒：トンネルの中。ほぼ黒の壁に、橙色の明かりが1秒に2個ほど流れ、たるんだ3本のケーブルが上下にゆれて見える。窓には、カップを持った人がうすく映る。題字は白。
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
    const tile = nar ? w / 21 : w / 44, B = nar ? 62 : 112, bh = B * .98, bx = w * (nar ? .69 : .72), full = h * (nar ? .59 : .44), sx = w * (nar ? .88 : .925);
    set('uH', h); set('uTile', tile); set('uOrg', nar ? 1 : 3, nar ? 3 : 3); set('uB', B); set('uSx', sx);
    const bk = $('.bk'), pl = $('.pl'), btn = $('button'), rt = $('.rt'), tl = new Spring(0, .62, .16), by = new Spring(0, 1.1, .3); bk.style.setProperty('--r', B * .98 + 'px'); let bump = 0;
    btn.onclick = () => { S.skip(); const p = btn.getAttribute('aria-expanded') !== 'true'; btn.setAttribute('aria-expanded', p); rt.classList.toggle('on', p); };
    S.reset = () => { tl.x = tl.v = 0; bump = 0; };
    S.draw = (t, dt) => {
      const L = full * track([[.55, 0], [5.4, 1, ease.inOutSine]], t), F = sm(.5, .8, t) * (1 - sm(5.0, 5.5, t)), draft = bh * .27, floorY = bh * .5 + B * .09 + 4, fl = L + bh * .5 - draft, on = sm(0, 26, fl - floorY + 13), A = sm(.5, 1.4, t) * lerp(1, .32, sm(5.2, 7.2, t)); // 底についている間は floorY、浮いたら水面に従う
      if (dt){ tl.to = on * (.05 * sin(t * 1.5) * A - .05 * F); if (on > .3 && !bump){ bump = 1; tl.v += .55; } tl.step(dt); }
      const y = max(floorY, fl) + on * A * 5 * sin(t * 2.1), x = bx + on * (nar ? 5 : 14) * sin(t * .8 - 1) - on * F * 6, sp = pr(t, 3.0, 2.5, ease.inOutSine) * PI + on * .05 * sin(t * .9);
      set('uL', L); set('uA', A); set('uF', F); set('uBp', x, y); set('uTilt', tl.x); set('uSpin', sp); set('uFall', clamp((t - .2) / .38)); set('uEnd', 1.05 - 1.1 * clamp((t - 5) / .4) * (1)); set('uSt', .62 * sm(1.4, 5.5, t));
      bk.style.transform = `translate(${x}px, ${h - y}px) rotate(${-tl.x}rad)`; bk.style.setProperty('--a', sp + 'rad');
      const k = pr(t, 5.5, .9, ease.outQuint); pl.style.transform = `translateY(${(1 - k) * (nar ? 120 : -120)}%)`; pl.style.visibility = k > 0 ? 'visible' : 'hidden'; };
  }),
  desc:'白いタイルの壁に、紺のタイルで「ゆ」の字。右から湯が落ちて水面が上がると、湯につかった所だけ字が横にずれて、ゆらゆら曲がって見えます。床に置いてあった桶は、水面が届くと浮き上がり、くるりと回って「準備中」の裏の「15:00から」を見せます。水面の高さを、待ち時間の目盛りとして使う演出です。銭湯・温泉宿・プールなど、水のある場所のサイトに向きます。',
  recipe:[['画面の割合', '「ゆ」は横19×縦20枚のタイルで、画面の高さの約8割。水面は下から44%（スマホは59%）で止まる'], ['タイル', '1枚は画面の幅の44分の1（幅950pxで約21.6px）。目地は1枚の約6%。枚ごとに白さを少し変える'], ['文字の比', '「ゆ」約430px：桶の時刻50px：店の名前42px：小さい字13px'], ['時間', '0.5〜5.4秒 湯がたまる（はじめと終わりがゆっくり）／3.0〜5.5秒 桶が半回転／5.5〜6.4秒 名前の板が下りる'], ['湯の中の見え方', '横へ高さの約3%ずらし、波で±約1.6%ゆらす。深いほど青緑に。細い光の網を重ねる'], ['桶の浮き方', '高さの27%だけ沈む。傾きは、行き過ぎてもどるばね（1秒に0.62回・減衰0.16）'], ['色', '白 #fdfdf8、紺 #17305f、湯の青緑（約 #7cc9c2）、桶の木（約 #dcb380）']],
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
・スマホ：「ゆ」を画面の幅いっぱい、水面は下から59%、桶は右。名前の板は下から出す。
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
// float tubY = max(floorY, level + tubH * .5 - tubH * .27);` };
NOTE.bath = { verify:'店の名前・料金・時刻は架空です。湯のたまる速さと、曲がって見える大きさは、見やすさで決めた値です（光の曲がり方を正しく計算した物ではありません）。' };

/* ---------- 眼鏡店 ---------- ぼけた画面に、レンズの中だけ、はっきり読める所ができる */
IT.glasses = { name:'眼鏡店のぼけた画面：レンズが通った所だけ、読める', en:'Read Through the Lens', h:540, wide:true, tags:['ぼけ', '眼鏡', '視力表', '読む順番'],
  desc:'開いた画面は、度の合わない眼鏡のようにぼけています。右からべっ甲の眼鏡がすべって来て、見出し・次の行・視力表の順に、目が文字を追うように「速く動いて、止まる」をくり返します。読めるのは、レンズの中だけ。さいごに眼鏡が近づいて、かけた時の見え方になり、少しずり落ちて、くいっと上がります。レンズの通り道が、そのまま読んでほしい順番です。眼鏡店・検査・「見えるようになる」ことを売るサイトに向きます。',
  recipe:[['画面の割合', '最後は眼鏡が画面いっぱい（1枚のレンズが幅の約46%・高さの約89%）。左のレンズに見出し、右に視力表とボタン'], ['文字の比', '見出しは幅の8.3%（幅950pxで約79px、太さ900）、本文15px。視力表の輪は 120・62・30px'], ['輪の割合', '直径5：線の太さ1：切れ目1'], ['ぼけ', '画面の幅の1.35%（約13px）。スマホは7px'], ['時間', '0.25〜1.15秒 見出しへ／1.65〜1.9秒 次の行へ／2.4〜2.75秒 視力表へ／3.2〜4.35秒 近づく（0.66倍→1倍）'], ['しぐさ', '4.35〜4.75秒 15pxずり落ちる／4.9〜5.12秒 5px行き過ぎるまで上げる'], ['色', '地 #dcebe0、うすい輪 #c5dccd、墨 #14201b、べっ甲 #b8712a と #2e1408']],
  reduce:'眼鏡をかけて、全部が読める1枚で止めます。',
  prompt:`眼鏡店のサイトの、最初の画面を作ってください。はじめは画面がぼけていて、眼鏡のレンズが通った所だけ、はっきり読める演出です。

・しくみ：同じ画面を2枚重ねる。下はぼかした物（filter:blur、画面の幅の1.35%）、上はぼかさない物。上を、眼鏡のレンズ2枚の形の clip-path: path(…) で切り取り、眼鏡と一緒に動かす。読み上げに出すのは1枚だけ。
・画面の組み方：うすい緑の地。左半分に見出し「読める、うれしい。」を2行、右半分に視力表の輪（直径5・線1・切れ目1の割合）を、大1つ・中2つ・小3つと下ほど小さく並べる。うしろに、地より少し濃い大きな輪を1つ。
・色：地 #dcebe0、うすい輪 #c5dccd、墨 #14201b、べっ甲（#b8712a に焦げ茶 #2e1408 のにじんだまだら）。
・文字：見出しは太さ900のゴシックで、画面の幅の8.3%。本文は15px。約5対1の差を付ける。
・動きの順番：0.25〜1.15秒 眼鏡が右から来て見出しで止まる → 0.5秒読ませる → 0.25秒で次の行へ → 0.5秒 → 0.35秒で視力表へ → 0.45秒 → 1.15秒かけて画面いっぱいまで近づく。目の動きのように、移る時は速く、読む所ではしっかり止める。
・さいごのしぐさ：0.4秒で15pxずり落ち、少し止まってから、0.2秒でくいっと上がる。
・眼鏡は、ふちの上に細い光、下に細い影を付け、画面から離れている間は影を大きくぼかす。
・ボタン「眼鏡をはずす」を右のレンズの下に置く。押すと画面がぼけ、小さい眼鏡がマウスや指に付いてくる。もう一度押すと、かけ直す。
・スマホ：見出し・視力表・ボタンを縦に並べ、さいごはレンズ1枚で画面をおおい、ふちを上と下に見せる。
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
      const A = nar ? h * .56 : w * .232, B = nar ? h * .485 : h * .447, G = nar ? A * 1.13 : w * .262, RIM = nar ? 17 : 21, small = nar ? .42 : .66, cx1 = nar ? w / 2 + G : w / 2, cy1 = h * .5;   // s＝1 が、かけた時の大きさ。スマホは左のレンズだけが画面に残る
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
        const all = () => { g.beginPath(); Ls.forEach(p => pathC(g, p)); }, arm = () => { g.save(); g.translate(x, y); g.rotate(th); g.scale(s, s); g.beginPath(); const e = G - A; g.moveTo(-e - RIM * .1, -B * .26); g.bezierCurveTo(-e * .6, -B * .50, e * .6, -B * .50, e + RIM * .1, -B * .26); g.restore(); }, ends = () => { g.save(); g.translate(x, y); g.rotate(th); g.scale(s, s); g.beginPath(); for (const m of [-1, 1]){ g.moveTo(m * (G + A * .97), -B * .52); g.lineTo(m * (G + A + RIM * 1.4), -B * .56); } g.restore(); };
        g.save(); g.shadowColor = `rgba(20,50,38,${.5 - .2 * lift})`; g.shadowBlur = (8 + 26 * lift) * D; g.shadowOffsetY = (5 + 22 * lift) * D; g.strokeStyle = '#4a240f'; g.lineWidth = rs * 1.12; all(); g.stroke(); g.lineWidth = rs * 1.25; arm(); g.stroke(); ends(); g.stroke(); g.restore();
        g.strokeStyle = pat; g.lineWidth = rs * 1.2; arm(); g.stroke(); ends(); g.stroke(); g.lineWidth = rs; all(); g.stroke();
        g.save(); g.translate(-rs * .12, -rs * .24); g.strokeStyle = 'rgba(255,236,200,.5)'; g.lineWidth = rs * .14; all(); g.stroke(); arm(); g.stroke(); g.restore(); g.save(); g.translate(rs * .06, rs * .3); g.strokeStyle = 'rgba(20,6,0,.35)'; g.lineWidth = rs * .2; all(); g.stroke(); g.restore(); };
      const P1 = ((q) => nar ? [[w * 1.5 + q, h * .2], [w * .42 + q, h * .22], [w * .55 + q, h * .34], [w * .5 + q, h * .65]] : [[w * 1.3, h * .24], [w * .2 + q, h * .33], [w * .228 + q, h * .53], [w * .762 - q, h * .40]])(G * small);   // 見る所に、レンズ1枚の中心を合わせる
      const px = [[.25, P1[0]], [1.15, P1[1], ease.outCubic], [1.65, P1[1]], [1.9, P1[2]], [2.4, P1[2]], [2.75, P1[3]], [3.2, P1[3]], [4.35, [cx1, cy1], ease.inOutCubic]];
      let off = 0, m = 0, mx = P1[1][0], my = P1[1][1];                                   // m：1＝手に持っている
      btn.onclick = () => { S.skip(); off = off ? 0 : 1; mx = P1[2][0]; my = P1[2][1]; if (S.rm) m = off; btn.setAttribute('aria-pressed', !!off); btn.textContent = off ? '眼鏡をかける' : '眼鏡をはずす'; S.redraw(); };
      S.reset = () => { off = m = 0; btn.textContent = '眼鏡をはずす'; };
      S.tick = (dt) => { m = damp(m, off, 7, dt); if (off && ptr.over){ mx = damp(mx, ptr.px, 10, dt); my = damp(my, ptr.py, 10, dt); } };
      S.draw = (t) => { let [x, y] = track(px, t), s = track([[3.2, small], [4.35, 1, ease.inOutCubic]], t), th = track([[.25, .3], [1.15, -.05, ease.outCubic], [1.9, .02], [2.75, -.04], [3.2, -.04], [4.2, 0]], t);
        y += track([[4.35, 0], [4.75, nar ? 9 : 15, ease.inQuad], [4.9, nar ? 9 : 15], [5.12, nar ? -3 : -5, ease.outCubic], [5.4, 0]], t);        // ずり落ちて、くいっと上げる
        x = lerp(x, mx, m); y = lerp(y, my, m); s = lerp(s, small, m);
        clear.style.clipPath = `path('${[-1, 1].map(q => pathS(lens(x, y, s, th, q))).join('')}')`; frame(S.g, x, y, s, th, 1 - (s - small) / (1 - small));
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
  // 三角べら：木の棒。先が筋に当たり、離れるほど影が遠くなる
  vec2 dir = vec2(cos(uTa), sin(uTa)); for (int k = 0; k < 2; k++){ vec2 b = q - (k == 0 ? vec2(.10, -.10) * (1. + uLift * 5.) : vec2(-.03, .05) * uLift * 2.); float x = dot(b, dir) - uTx, y = dot(b, vec2(-dir.y, dir.x)), hw = .115 * (1. + .10 * uLift) * smoothstep(-.16, .10, x + .10), bl = k == 0 ? .03 + .10 * uLift : e; float m = smoothstep(hw + bl, hw - bl * .2, abs(y)) * smoothstep(0. - bl, bl, x);
    if (k == 0) c *= 1. - .55 * m * (1. - .4 * uLift); else { float gr = fb(vec2(x * 2.2, y * 34.)), up = step(0., y); vec3 wd = mix(vec3(.70, .50, .30), vec3(.88, .70, .47), gr); wd *= up > .5 ? 1.10 : .66; wd += .16 * smoothstep(.012, .0, abs(y)); c = mix(c, wd, m); } }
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

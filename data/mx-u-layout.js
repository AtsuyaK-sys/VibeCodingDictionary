/* 画面の演出 表現集 — 並びと組みかえ
   同じ物の並べ方を変えて、画面の意味を変える。変わる前と後の両方が1枚の絵になるように組み、間は「どれがどこへ行ったか」を目で追えるように動かす。
   lay() … 画面の土台。下に絵（Canvas）、上に本物の文字とボタン（HTML）。
     build(S) で書く物：S.go(i, 前の番号)＝i 番目の並びへ動かし始める　S.tick(dt, T)＝計算　S.draw(T)＝描く
     seq:[[秒, 並びの番号], …]＝操作しない時に見せる順番。だれかが操作したら、自動の順番はそこで終わる
   Mv … 数の組（場所・大きさ・角度）を、いまの所から次の所へ運ぶ。途中で行き先が変わっても、とばずに続きから動く */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm } = MX, PI = Math.PI, { sin, cos, tan, abs, sqrt, min, max, pow, floor, ceil, round, hypot, atan2, exp, sign } = Math;
const P = 'mx-u-layout', IT = {}, NOTE = {}, CK = '2026年12月23日';
const MIN = '"Yu Mincho", YuMincho, "Hiragino Mincho ProN", "Noto Serif JP", "BIZ UDPMincho", serif', GO = '"Noto Sans JP", system-ui, sans-serif';
const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const pr = (t, a, d, e = ease.outCubic) => e(clamp((t - a) / d));                       // a 秒から d 秒かけて 0→1
const sheet = (w, h, d, f) => { const c = document.createElement('canvas'); c.width = ceil(w * d); c.height = ceil(h * d); const g = c.getContext('2d'); g.scale(d, d); f(g, w, h); return c; };   // 先に描いておく絵
const at = (e, x, y, more = '') => { e.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) ${more}`; };
class Mv {
  constructor(v){ this.v = [...v]; this.a = this.b = [...v]; this.t = 1; this.w = 0; this.d = 0; this.e = ease.inOutCubic; this.k = 1; }
  go(b, wait = 0, d = .8, e = ease.inOutCubic){ this.a = [...this.v]; this.b = b; this.t = 0; this.w = wait; this.d = d; this.e = e; this.k = 0; return this; }
  step(dt){ if (this.k >= 1) return this.v; this.t += dt; this.k = clamp((this.t - this.w) / this.d); const q = this.e(this.k); for (let i = 0; i < this.v.length; i++) this.v[i] = lerp(this.a[i], this.b[i], q); return this.v; }
}
const seg = (label, names, cls = '') => `<div class="seg ${cls}" role="group" aria-label="${label}">${names.map((n, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}">${n}</button>`).join('')}</div>`;
function lay(el, name, html, build, o = {}){
  const rm = MX.still(), seq = o.seq || [];
  return MX.view2(el, (S) => {
    const ui = document.createElement('div'); ui.className = P + '-ui'; ui.innerHTML = html; S.box.append(ui);
    Object.assign(S, { ui, T:0, cur:0, n:0, user:false, nar:S.w < 600, $:(q) => ui.querySelector(q), $$:(q) => [...ui.querySelectorAll(q)],
      moving:() => { const b = S.box.querySelector('.mx-play'); return !rm || !!b && /止/.test(b.textContent); },
      redraw(){ for (const m of MX._live) if (m.box === S.box) m.adv(0); },
      set(i){ const p = S.cur; S.cur = i; S.$$('.seg [data-i]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i)); S.go(i, p); },
      settle(){ for (let k = 0; k < 480; k++) if (S.tick) S.tick(1 / 60, S.T); S.redraw(); },        // 動きを減らす設定：途中を見せず、着いた所を出す
      pick(i){ S.user = true; if (i !== S.cur) S.set(i); if (!S.moving()) S.settle(); if (S.say) S.say(i); } });
    let go = rm;
    // 絵の中で読みこみ済みの書体を使う。まだなら、届いた時に作り直す
    S.fonts = (font, text, again) => { if (document.fonts.check(font, text)) return; document.fonts.load(font, text).then(() => { if (S.box.isConnected){ again(); S.redraw(); } }).catch(() => {}); };
    build(S);
    ui.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) S.pick(+b.dataset.i); });
    S.sim = (dt) => { if (!go){ const b = S.box.getBoundingClientRect(); if (min(b.bottom, innerHeight) - max(b.top, 0) < min(b.height, innerHeight) * .5) return; go = true; }
      S.T += dt; while (!S.user && S.n < seq.length && S.T >= seq[S.n][0]) S.set(seq[S.n++][1]); if (S.tick) S.tick(dt, S.T); };
    S.frame = () => S.draw(S.T);
    S.box.addEventListener('click', (e) => { const b = e.target.closest('.mx-play'); if (b && /止/.test(b.textContent) && !S.user && S.n >= seq.length){ S.T = 0; S.n = 0; S.set(0); } });   // 動きを減らす設定で「動かす」を押した時は、はじめから
  }, { cls:`${P} ${P}-${name}`, still:o.still ?? (seq.length ? seq[seq.length - 1][0] + 4 : 3) });
}

/* ---------- ボタンの箱 ---------- 36個のボタンは増えも減りもしない。たずねることを変えると、同じ物が「色の列」「穴の島」「大きさのうず」に並ぶ */
IT.button = { name:'36個のボタンに質問すると、並びかわって答えになる', en:'Same Buttons, Three Answers', h:570, wide:true, tags:['分類', '写実の絵', '質問で選ぶ', '一覧の並べ方'],
  desc:'麻の布に出した36個の古いボタンが、質問を選ぶたびに並びかわります。「何色が多い？」では色ごとの列に、「穴は、いくつ？」では3つの島に、「どれが大きい？」では小さい順のうずになります。同じ物でも、並べ方が変わると別のことが分かります。道具や素材の店、博物館の収蔵品、たくさんの商品をちがう見方で見せたい画面に。',
  init:(el) => lay(el, 'button', `
    <div class="head"><b>まるあな商店</b><span>問屋箱 12番　36個</span></div>
    <div class="ans" aria-hidden="true"><p></p><p></p></div>
    ${seg('ボタンの並べ方', ['箱から出したまま', '何色が多い？', '穴は、いくつ？', 'どれが大きい？'], 'q')}
    <p class="mx-u-layout-sr" aria-live="polite"></p>
    <div class="labs" aria-hidden="true"></div>`, (S) => {
    const { g, w, h, nar, dpr } = S, D = max(1.5, dpr), R = rng(5), AX = nar ? 0 : 306, AY = nar ? 226 : 0, AW = w - AX - (nar ? 0 : 14), AH = h - AY, F = min(1, w / 290), K = nar ? 1.36 * F : 2.12;   // K：1mm が何 px か
    const ans = S.$$('.ans p'), labs = S.$('.labs'), sr = S.$('.mx-u-layout-sr');
    /* 素材ごとの色。u,v は中心から ±1。返り値は 0〜255 の3色 */
    const hex = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mixc = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
    const MAT = {
      plain:(c) => (u, v, s) => c, 
      marble:(c, c2) => (u, v, s) => mixc(c, c2, clamp(.5 + 1.5 * fbm(u * 1.6 + s, v * 1.6 + 1.4 * fbm(u * 2 + s, v * 2), 0, 3))),
      shell:(c, c2) => (u, v, s) => { const q = fbm(u * 1.1 + s, v * 2.2, 0, 3), k = sin(q * 14 + v * 5) * .5 + .5; return mixc(mixc(c, [255, 226, 226], k * .5), c2, sm(.55, 1, sin(q * 9 + u * 3) * .5 + .5) * .7); },
      wood:(c, c2) => (u, v, s) => mixc(c, c2, clamp(.5 + .5 * sin((v + .22 * fbm(u * 1.2 + s, v, 0, 2)) * 26 + fbm(u * 2, v * 9 + s, 0, 2) * 3)) * .75),
      check:(c, c2) => (u, v, s) => { const a = floor((u + 2) * 3.4) % 2, b = floor((v + 2) * 3.4) % 2; return mixc(c, c2, (a + b) / 2 + .08 * noise(u * 40, v * 40)); },
      dots:(c, c2) => (u, v, s) => { const p = .46, i = round(v / p), x = u + (i & 1) * p / 2, a = hypot(x - round(x / p) * p, v - i * p); return mixc(c2, c, sm(.115, .15, a)); } };
    // [色の組, 素材, 主の色, 副の色, 穴の数, 直径mm]
    const RAW = [
      ['青', 'plain', '#2f5fa8', '', 4, 25], ['青', 'marble', '#1e3f7c', '#6f9cd0', 4, 26], ['青', 'plain', '#7fb0dc', '', 2, 13], ['青', 'shell', '#8fb8d6', '#5d8fc0', 2, 18], ['青', 'dots', '#24468c', '#f3efe2', 0, 23], ['青', 'plain', '#1d2f5c', '', 4, 20], ['青', 'marble', '#4d86bf', '#c4dcee', 4, 15], ['青', 'check', '#eef1ee', '#3d6fb4', 0, 27], ['青', 'plain', '#4677c2', '', 2, 11], ['青', 'plain', '#5a8fae', '', 4, 22],
      ['茶', 'wood', '#a8713f', '#6d4222', 4, 26], ['茶', 'wood', '#c79358', '#93602f', 2, 28], ['茶', 'marble', '#5a2f18', '#b8793c', 4, 23], ['茶', 'wood', '#8a5530', '#573015', 2, 19], ['茶', 'marble', '#7a4524', '#d0a060', 4, 16], ['茶', 'plain', '#6b3f27', '', 4, 14], ['茶', 'wood', '#b57e49', '#7a4d28', 4, 21], ['茶', 'marble', '#3d2114', '#95602f', 2, 24],
      ['白', 'shell', '#f4eee4', '#cfe0dc', 4, 22], ['白', 'shell', '#f7f1ea', '#d9e4ee', 2, 14], ['白', 'plain', '#f3ecdc', '', 4, 18], ['白', 'shell', '#efe8dd', '#e6d3dc', 4, 27], ['白', 'plain', '#fbf7ee', '', 2, 10], ['白', 'shell', '#f5efe6', '#cddfe0', 2, 25], ['白', 'plain', '#ece2cc', '', 4, 12],
      ['赤', 'plain', '#c22f2b', '', 4, 24], ['赤', 'marble', '#8e1a22', '#d95a4e', 2, 20], ['赤', 'check', '#f4ece2', '#c93a35', 0, 26], ['赤', 'plain', '#dd5a48', '', 2, 12], ['赤', 'plain', '#a3202c', '', 4, 17],
      ['緑', 'plain', '#3f7d55', '', 4, 21], ['緑', 'marble', '#24523c', '#86b28a', 4, 26], ['緑', 'dots', '#4e8a63', '#f6f0dc', 0, 19], ['緑', 'plain', '#8cb58c', '', 2, 15],
      ['黄', 'plain', '#e5b02e', '', 4, 23], ['黄', 'marble', '#d8921f', '#f3d27a', 2, 16]];
    const make = ([, m, c1, c2, holes, mm], n) => { const r = mm * K / 2, pad = 1.5, N = ceil((r + pad) * 2 * D), c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N), d = im.data, col = MAT[m](hex(c1), c2 ? hex(c2) : null), rot = R() * PI, seed = R() * 50, cloth = !holes, H = [];
      for (let i = 0; i < holes; i++){ const a = rot + i / holes * TAU, q = holes === 4 ? .235 : .19; H.push([cos(a) * q, sin(a) * q]); }
      const hr = holes === 4 ? .088 : .105, L = [-.48, -.62, .62], gl = m === 'wood' ? .12 : cloth ? .05 : m === 'shell' ? .6 : .5, rim = n % 3;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){ const u = ((i + .5) / N * 2 - 1) * (r + pad) / r, v = ((j + .5) / N * 2 - 1) * (r + pad) / r, q = hypot(u, v), al = clamp((1 - q) * r * D + .5); if (al <= 0) continue;
        // 断面の形の傾き：外の丸み、ふちの山、まん中のくぼみ
        let s = 0; if (cloth) s = pow(q, 2.4) * 1.5; else { s = sm(.86, 1, q) * 2.1; if (rim === 0) s += .75 * (sm(.62, .7, q) - sm(.7, .78, q)) * -1; else if (rim === 1) s += -.95 * sm(.42, .56, q) * (1 - sm(.56, .68, q)); else s += -.32 * q * (1 - sm(.7, .8, q)); }
        let nx = s * u / (q || 1), ny = s * v / (q || 1), ao = 1, dark = 0;
        for (const [a, b] of H){ const e = hypot(u - a, v - b); if (e < hr * 1.45){ const k = sm(hr * 1.45, hr * .95, e); nx -= k * 1.3 * (u - a) / hr; ny -= k * 1.3 * (v - b) / hr; dark = max(dark, sm(hr * 1.02, hr * .8, e)); } }
        if (cloth){ nx += .13 * noise(u * r * 1.1, v * r * 1.1); ny += .13 * noise(v * r * 1.1, u * r * 1.1 + 9); }
        const l = hypot(nx, ny, 1); nx /= l; ny /= l; const nz = 1 / l, dif = max(0, nx * L[0] + ny * L[1] + nz * L[2]) / .995, hz = nx * -.27 + ny * -.35 + nz * .9, sp = pow(max(0, hz), 60) * gl + pow(max(0, hz), 12) * gl * .16;
        let b = col(u, v, seed); const sh = .36 + .92 * dif, o = (j * N + i) * 4; for (let k = 0; k < 3; k++){ let z = b[k] * sh + 255 * sp; z = lerp(z, 34 - k * 6, dark * .88); d[o + k] = z; } d[o + 3] = al * 255; }
      x.putImageData(im, 0, 0); return c; };
    const B = RAW.map((a, i) => ({ i, col:a[0], holes:a[4], mm:a[5], r:a[5] * K / 2, c:make(a, i), m:new Mv([0, 0]), spin:R() < .5 ? -1 : 1, bow:(R() - .5) * 50 }));
    /* 4つの並べ方。どれも、36個の行き先と札を返す */
    const relax = (list, x0, y0, x1, y1, gap, pull) => { for (let n = 0; n < 400; n++){ for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++){ const A = list[a], C = list[b], dx = C.x - A.x, dy = C.y - A.y, d = hypot(dx, dy) || .01, o = A.r + C.r + gap - d; if (o > 0){ A.x -= dx / d * o / 2; A.y -= dy / d * o / 2; C.x += dx / d * o / 2; C.y += dy / d * o / 2; } } for (const q of list){ if (pull){ q.x += (pull[0] - q.x) * .02; q.y += (pull[1] - q.y) * .02; } q.x = clamp(q.x, x0 + q.r, x1 - q.r); q.y = clamp(q.y, y0 + q.r, y1 - q.r); } } return list; };
    const COL = ['青', '茶', '白', '赤', '緑', '黄'].map(c => [c, B.filter(b => b.col === c).sort((a, b) => b.mm - a.mm)]).sort((a, b) => b[1].length - a[1].length), HOLE = [4, 2, 0].map(k => B.filter(b => b.holes === k)), SIZE = [...B].sort((a, b) => a.mm - b.mm), big = SIZE[SIZE.length - 1].mm, small = SIZE[0].mm;
    const pose = [], lab = [[], [], [], []];
    { const L = [], X1 = w - (nar ? 8 : 26); [...B].sort((a, b) => b.r - a.r).forEach(b => { let best = -1e9, q; for (let k = 0; k < 60; k++){ const x = AX + b.r + R() * (X1 - AX - 2 * b.r), y = AY + b.r + 10 + R() * (AH - 2 * b.r - 22); let d = min(60, x > w - 60 && y < 60 ? -99 : 60); for (const c of L) if (c) d = min(d, hypot(c.x - x, c.y - y) - c.r - b.r); if (d > best){ best = d; q = { x, y, r:b.r }; } } L[b.i] = q; }); relax(L, AX, AY + 6, X1, h - 12, nar ? 5 : 11); pose[0] = L.map((q, i) => [q.x, q.y, R() * .3]); }
    { const p = [], n = COL.length; COL.forEach(([c, l], j) => { const pit = nar ? 35 : 53; l.forEach((b, i) => { p[b.i] = nar ? [AW * (j + .5) / n, h - 40 - pit * (i + .5), j * .16 + i * .04] : [AX + 58 + pit * i, (h - 24) * (j + .5) / n + 12, j * .16 + i * .04]; }); lab[1].push(nar ? [c, l.length, AW * (j + .5) / n, h - 22, 'c'] : [c, l.length, AX + 34 + pit * l.length, (h - 24) * (j + .5) / n + 12, 'l']); }); pose[1] = p; }
    { const p = [], C = nar ? [[.27, .36], [.76, .27], [.7, .76]] : [[.3, .46], [.8, .28], [.74, .77]], nm = ['4つ穴', '2つ穴', '足つき']; HOLE.forEach((l, j) => { const cx = AX + AW * C[j][0], cy = AY + AH * C[j][1], q = relax(l.map((b, i) => ({ x:cx + cos(i * 2.4) * sqrt(i) * 24, y:cy + sin(i * 2.4) * sqrt(i) * 24, r:b.r })), AX, AY, w, h, nar ? 4 : 14, [cx, cy]); let bot = 0; l.forEach((b, i) => { p[b.i] = [q[i].x, q[i].y, j * .3 + i * .03]; bot = max(bot, q[i].y + b.r); }); lab[2].push([nm[j], l.length, cx, bot + (nar ? 13 : 20), 'c']); }); pose[2] = p; }
    { const p = [], cx = AX + AW * (nar ? .5 : .5), cy = AY + AH * (nar ? .49 : .5), pit = nar ? 45 * F : 82; let a = 1.1, rr = nar ? 10 : 15; SIZE.forEach((b, i) => { if (i){ const need = SIZE[i - 1].r + b.r + (nar ? 2 : 4); a += need / rr; } rr = (nar ? 9 * F : 13) + pit * a / TAU; const x = cx + cos(a) * rr * (nar ? .97 : 1), y = cy + sin(a) * rr * (nar ? 1.12 : .98); p[b.i] = [x, y, i * .045]; if (!i) lab[3].push(['', small + 'mm', x + (nar ? -6 : -10), y - (nar ? 18 : 30), 'c']); if (i === SIZE.length - 1) lab[3].push(['', big + 'mm', x - (nar ? -6 : 8), y - b.r - (nar ? 9 : 17), 'c']); }); pose[3] = p; }
    const li = lab.map((l) => l.map(([t, n, x, y, al]) => { const e = document.createElement('span'); e.className = al; e.innerHTML = `${t}<b>${n}</b>`; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.opacity = 0; labs.append(e); return e; }));
    const TXT = [['36個', 'まだ、何も分からない。'], [COL[0][0], `いちばん多いのは、${COL[0][0]}。\n${COL[0][1].length}個ありました。`], ['4つ', `4つ穴が${HOLE[0].length}個で、いちばん多い。\n足つきは、${HOLE[2].length}個だけ。`], [`${big}mm`, `いちばん大きいのは、うずの外の端。\nまん中へ行くほど、小さくなります。`]], TC = ['#2a241c', '#214a8c', '#2a241c', '#2a241c'];
    B.forEach((b, i) => { b.m = new Mv(pose[0][i].slice(0, 2)); });
    if (nar){ TXT[0][1] = 'まだ、何も\n分からない。'; TXT[2][1] = `4つ穴が、${HOLE[0].length}個。\n足つきは、${HOLE[2].length}個だけ。`; TXT[3][1] = 'うずの\n外の端。'; }
    let p = 9;
    S.go = (i) => { p = 0; B.forEach((b, k) => { const q = pose[i][k]; b.m.go([q[0], q[1]], .1 + q[2], .85, ease.inOutCubic); }); };
    S.say = (i) => { sr.textContent = TXT[i][1]; };
    S.tick = (dt) => { p += dt; for (const b of B) b.m.step(dt); };
    /* 麻の布：たて糸とよこ糸の太さのむら */
    const bg = sheet(w, h, dpr, (c) => { c.fillStyle = '#d6c8a8'; c.fillRect(0, 0, w, h); const r = rng(9); const th = (a) => { c.fillStyle = `rgba(${r() < .5 ? '110,88,52' : '255,248,228'},${.03 + r() * r() * .16})`; return a; }; for (let y = 0; y < h; y += 1.5) for (let x = -r() * 200; x < w;){ const l = 90 + r() * 300; th(); c.fillRect(x, y, l, 1.2); x += l; } for (let x = 0; x < w; x += 1.5) for (let y = -r() * 200; y < h;){ const l = 90 + r() * 300; th(); c.fillRect(x, y, 1.2, l); y += l; } for (let i = 0; i < w * h / 900; i++){ c.fillStyle = `rgba(90,70,40,${r() * .2})`; const a = r() < .5, l = 8 + r() * 26; c.fillRect(r() * w, r() * h, a ? l : 1.4, a ? 1.4 : l); } const q = c.createLinearGradient(0, 0, w, h); q.addColorStop(0, 'rgba(255,248,228,.34)'); q.addColorStop(1, 'rgba(70,48,18,.16)'); c.fillStyle = q; c.fillRect(0, 0, w, h); });
    const shd = sheet(64, 64, 1, (c) => { const q = c.createRadialGradient(32, 32, 14, 32, 32, 32); q.addColorStop(0, 'rgba(48,30,8,.62)'); q.addColorStop(.55, 'rgba(48,30,8,.34)'); q.addColorStop(1, 'rgba(48,30,8,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); });
    S.draw = () => {
      g.drawImage(bg, 0, 0, w, h);
      const L = B.map(b => { const k = b.m.k, up = k > 0 && k < 1 ? sin(PI * k) : 0, dx = b.m.b[0] - b.m.a[0], dy = b.m.b[1] - b.m.a[1], l = hypot(dx, dy) || 1, o = up * b.bow * min(1, l / 200); return [b, up, b.m.v[0] - dy / l * o, b.m.v[1] + dx / l * o]; });
      for (const [b, up, x, y] of L){ const r = b.r * (1.42 + up * .3), o = 3 + up * 13; g.globalAlpha = 1 - up * .4; g.drawImage(shd, x + o * .8 - r, y + o - r, r * 2, r * 2); }
      g.globalAlpha = 1; L.sort((a, b) => a[1] - b[1]);
      for (const [b, up, x, y] of L){ const q = b.c.width / D / 2 * (1 + up * .14); g.save(); g.translate(x, y - up * 5); if (up) g.rotate(up * .5 * b.spin); g.drawImage(b.c, -q, -q, q * 2, q * 2); g.restore(); }
      li.forEach((l, i) => l.forEach((e, j) => { e.style.opacity = i === S.cur ? pr(p, 1.35 + j * .12, .35) : 0; }));
      const f = S.cur ? pr(p, 1.3, .4) : pr(p, .5, .4), sw = p < .25 ? 1 - p / .25 : f; ans.forEach((e, k) => { if (p >= .25 || !S.user && !S.n) { e.textContent = TXT[S.cur][k]; if (!k) e.style.color = TC[S.cur]; } e.style.opacity = p > 8.5 ? 1 : sw; });
    };
  }, { seq:[[1.5, 1], [6, 2], [10.5, 3]], still:5 }),
};
Object.assign(IT.button, {
  recipe:[['画面', '左の3分の1に問いと答え、右の3分の2にボタン。スマホは上に問い、下にボタン'], ['ボタン', '36個。直径は10〜28mmを、1mm＝2.12px（スマホは1.36px）で描く。4つの並べ方のどれでも、数も大きさも変えない'], ['文字', 'ゴシックの太字だけ。答え104px、問い23px、札14px。答えは札の約7倍'], ['色', '麻の布 #d6c8a8、墨 #2a241c。色はボタンに任せ、「青」の答えだけ青 #214a8c にする'], ['色の列', '1.5秒から。多い色の列から順に、1個0.85秒ですべる。列の間は0.16秒、列の中は0.04秒ずつ遅らせる'], ['穴の島', '6秒から。4つ穴・2つ穴・足つきの順に集まり、ボタンどうしが重ならないよう押し合う'], ['大きさのうず', '10.5秒から。小さい順に0.045秒ずつ、中から外へ並ぶ'], ['動く時の見た目', '1.14倍に大きくなり、影が下へ離れ、最大で約30度回る。着くと元の大きさと影にもどる'], ['答えの出し方', '並び終わる1.3秒後に、大きな答えと数の札が出る']],
  reduce:'色ごとの列の1枚で止めます。質問を押すと、動きなしで並びが入れかわります。',
  prompt:`古いボタンの店の画面を作ってください。36個のボタンが、質問を選ぶたびに並びかわり、並びそのものが答えになります。HTML・CSS・Canvas だけで作ります。
・主役：真上から見た、本物らしいボタン36個（青10・茶8・白7・赤5・緑4・黄2）。直径は10〜28mmで、1mm＝約2pxで大きさの差をそのまま見せる。素材は、貝・木・まだら・無地・布でくるんだ物。左上からの光で、ふちの丸み、中のくぼみ、穴の中の暗さ、右下の影を付ける。
・画面の組み方：左の3分の1に文字、右の3分の2にボタン。左は上から、店の名前（19px）、答え（104px）、短い説明（15px）、4つの質問のボタン（23px）。
・色：地は麻の布 #d6c8a8、文字は墨 #2a241c。ほかの色はボタンだけにする。書体はゴシックの太字だけ。
・並べ方1「箱から出したまま」：重ならないように、ばらばらに散らす。
・並べ方2「何色が多い？」：色ごとの横の列。多い色から上に置き、列の右の端に色の名前と数を書く。答えは「青」。
・並べ方3「穴は、いくつ？」：4つ穴・2つ穴・足つきの3つの島に集める。
・並べ方4「どれが大きい？」：小さい順に、中から外へ1本のうずにする。いちばん内と外に「10mm」「28mm」と書く。答えは「28mm」。
・動き：ボタンは消さず、増やさず、1個ずつ0.85秒ですべらせる（始めと終わりをゆっくり）。0.04秒ずつ遅らせて、どれがどこへ行ったか目で追えるようにする。動く間だけ1.14倍に大きくし、影を離して、持ち上がったように見せる。並び終わってから、答えと数の札を出す。
・順番：1.5秒、6秒、10.5秒に自動で次の質問へ進む。だれかが質問を押したら、自動の順番は止める。
・数の札は、手で書かずに、並べたボタンを数えて出す。
・スマホ：上に答えと質問（2列）、下にボタン。色の列は縦に積む。
・質問は本物の button にし、選んだ物に aria-pressed を付け、答えの文を読み上げで伝える。動きを減らす設定では、並びだけを入れかえる。
・入れない物：カードの枠、グラフの軸、ボタンが消えて別の場所に現れる動き。`,
  code:`// 質問ごとに、同じ36個の「行き先」を先に計算しておく
const 行き先 = { 色:[[x, y, 遅れ], …], 穴:[…], 大きさ:[…] };
function 質問(名前){ ボタン.forEach((b, i) => { const [x, y, 遅れ] = 行き先[名前][i]; b.出発(x, y, 遅れ, 0.85); }); }
// 毎コマ：動いている間だけ、持ち上げる
const 上がり = 0 < k && k < 1 ? Math.sin(Math.PI * k) : 0;
影を描く(x + 上がり * 13, y + 3 + 上がり * 13);
ボタンを描く(x, y - 上がり * 5, 1 + 上がり * 0.14);
// 数は、並べた物から数える
札.textContent = 青いボタン.length;`,
});

Object.assign(IT.paper, {
  recipe:[['画面', '左の4分の1に大きな1字と短い文、右の4分の3に絵。台紙は瑠璃色 #2b57c9 の1色だけ'], ['紙', '14枚。半円（半径130px）2枚、丸（半径62pxと30px）を2枚ずつ、直角三角（130×250px）、黒い三角2枚、4分の1の円、長い帯（420×22pxと300×16px）、小さい半円、小さい三角'], ['色', '紙は5色。黒 #15161c、白 #fbf7ea、朱 #f2502a、黄 #ffc928、桃 #f7b2b4'], ['文字', 'ゴシックのいちばん太い字。題の1字は212px、説明は21px、案内は13px。題は説明の10倍'], ['役の移り変わり', '黒い半円＝フライパン→舟→ふくろうの体。白と黄の丸＝目玉焼き→太陽と浮き→目。帯＝柄→帆柱→枝'], ['動き', '2.6秒と9秒に、1枚1.05秒で動く。大きい紙から順に0.085秒ずつ遅らせ、まっすぐでなく、少し曲がった道を通る'], ['紙らしさ', '切り口をわずかにゆらし、白い切り口と繊維を入れる。動く間は1.03倍に大きくし、影を離す'], ['着いた後', '卵がはねる・舟が4.5度ゆれる・目が左右を見る。約4秒で静かに止まる'], ['題の1字', '前の字が上から消え、紙がほぼ着いた1.2秒後に、次の字が上から現れる']],
  reduce:'夜のふくろうの1枚で止めます。ボタンを押すと、動きなしで絵が入れかわります。',
  prompt:`工作展「のこり紙の一日」の画面を作ってください。同じ14枚の色紙が、場所と向きを変えるだけで、朝・昼・夜の3枚のポスターになります。HTML・CSS・Canvas（またはSVG）だけで作ります。
・決まり：紙は足さない、消さない、切らない、大きさも色も変えない。変えてよいのは、場所・向き・重なりの順だけ。
・紙14枚：半径130pxの半円が2枚（黒・朱）、半径62pxの丸が2枚（白）、半径30pxの丸が2枚（黄）、底辺142pxの三角が2枚（黒）、130×250pxの直角三角（白）、半径112pxの4分の1の円（桃）、420×22pxの帯（黒）、300×16pxの帯（白）、半径55pxの半円（桃）、小さい三角（黄）。
・色：台紙は瑠璃色 #2b57c9。紙は黒 #15161c、白 #fbf7ea、朱 #f2502a、黄 #ffc928、桃 #f7b2b4。
・朝の絵：黒い半円のフライパンに黒い帯の柄。白と黄の丸の目玉焼きが2つ、宙に浮く。朱の半円のカップに、桃の小さい半円の持ち手。右上の角に桃の朝日。
・昼の絵：黒い半円の舟に、黒い帯の帆柱。朱の半円と白い三角が帆。丸の太陽、桃の雲、黄の浮き。
・夜の絵：黒と朱の半円を縦に合わせて、ふくろうの体。目玉焼きだった白と黄の丸が、大きな目になる。黒い三角が耳、黄の三角がくちばし、黒い帯が枝。
・画面の組み方：左の4分の1に「朝・昼・夜」の1字を212pxで置き、下に21pxの短い文と、3つの四角いボタン。右の4分の3が絵。書体はいちばん太いゴシック。
・動き：2.6秒で昼、9秒で夜に変わる。1枚1.05秒、始めと終わりをゆっくり。大きい紙から順に0.085秒ずつ遅らせ、少し曲がった道を通って回りながら着く。動く間だけ、影を離して持ち上げる。
・着いた後：朝は卵がはね、昼は舟が4.5度ゆれ、夜は目が左右を見る。約4秒で止まる。
・紙らしさ：切り口をほんの少しゆらし、細い白い切り口、短い繊維、やわらかい影を付ける。
・スマホ：上に題の1字と文、その下にボタン、いちばん下に絵。
・ボタンは本物の button と aria-pressed。動きを減らす設定では、動きなしで絵を入れかえる。
・入れない物：グラデーション、顔や模様の描き足し、紙が消えて別の紙が出る動き。`,
  code:`// 1枚の紙に、3つの置き方を持たせる：[横, 縦, 角度, 重なりの順]
const 黒い半円 = { 朝:[488, 338, -7, 5], 昼:[636, 398, -4, 7], 夜:[640, 322, 90, 4] };
// 近い向きへ回す（350度も回らないように）
const 差 = ((次の角度 - 今の角度 + 180) % 360 + 360) % 360 - 180;
紙.動かす([次の横, 次の縦, 今の角度 + 差], 順番 * 0.085, 1.05);
// 重なりの順は、動きの半分を過ぎた所で入れかえる
if (進み > 0.5) 紙.重なり = 次の重なり;`,
});

/* ---------- 色紙14枚 ---------- 紙は足さない・切らない・大きさを変えない。場所と向きだけを変えて、3枚のポスターにする */
IT.paper = { name:'同じ14枚の色紙が、朝の台所・昼の海・夜の森になる', en:'Fourteen Scraps, Three Posters', h:570, wide:true, tags:['切り紙', '色面', 'ポスター', '部品の使い回し'],
  desc:'半円・丸・三角・帯の色紙が14枚。卵を放るフライパンの絵が、帆をはった舟になり、目の大きなふくろうになります。紙は1枚も増えず、大きさも変わりません。どの紙がどこへ行ったかを、最後まで目で追えます。絵本や工作の教室、同じ部品で何通りも作れる商品、朝・昼・夜で中身が変わる店の画面に。',
  init:(el) => lay(el, 'paper', `
    <p class="head"><b>のこり紙の一日</b><span>色紙14枚の工作展</span></p>
    <p class="kan" aria-hidden="true"><i>朝</i><i>昼</i><i>夜</i></p>
    <p class="two" aria-hidden="true"><span>フライパンが、<br>卵を放る。</span><span>赤い帆が、<br>風をつかむ。</span><span>ふくろうが、<br>目をあける。</span></p>
    ${seg('どの絵にするか', ['朝', '昼', '夜'])}
    <p class="mx-u-layout-sr" aria-live="polite"></p>`, (S) => {
    const { g, w, h, nar, dpr } = S, K = '#15161c', W = '#fbf7ea', R = '#f2502a', Y = '#ffc928', PK = '#f7b2b4', D = max(1.25, dpr), Z = nar ? w / 640 : h / 571, OX = nar ? -302 * Z : w - 950 * Z, OY = nar ? h - 571 * Z - 6 : 0, r = rng(8), sr = S.$('.mx-u-layout-sr');
    const arc = (R0, a0, a1, n = 44) => Array.from({ length:n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [cos(a) * R0, sin(a) * R0]; });
    const half = (q) => arc(q, 0, PI), circ = (q) => arc(q, 0, TAU, 60).slice(0, -1), bar = (a, b) => [[-a / 2, -b / 2], [a / 2, -b / 2 + 1.5], [a / 2, b / 2], [-a / 2, b / 2 - 1]], ear = [[-71, 0], [71, 0], [0, -71]];
    /* [色, 形, 朝, 昼, 夜]。場所は [x, y, 度, 重なりの順] */
    const L = [
      [K, half(130), [488, 338, -7, 5], [636, 398, -4, 7], [640, 322, 90, 4]],
      [R, half(130), [764, 408, 0, 6], [622, 232, 90, 4], [640, 322, -90, 4]],
      [W, circ(62), [430, 214, 0, 4], [846, 112, 0, 1], [579, 262, 0, 6]],
      [Y, circ(30), [437, 207, 0, 5], [846, 112, 0, 2], [592, 266, 0, 7]],
      [W, circ(62), [590, 118, 0, 4], [372, 172, 0, 1], [701, 262, 0, 6]],
      [Y, circ(30), [581, 110, 0, 5], [838, 470, 0, 5], [688, 266, 0, 7]],
      [K, ear, [300, 580, -9, 8], [344, 548, 8, 5], [566, 218, -26, 3]],
      [K, ear, [468, 580, 9, 8], [462, 562, 12, 5], [714, 218, 26, 3]],
      [W, [[0, 0], [130, 0], [0, -250]], [838, 116, 186, 1], [654, 380, 0, 4], [836, 590, 0, 1]],
      [PK, [[0, 0], ...arc(112, 0, PI / 2, 24)], [966, -16, 90, 0], [330, 236, -90, 2], [905, 48, 90, 1]],
      [K, bar(420, 22), [806, 300, -9, 4], [638, 214, 90, 5], [650, 456, -4, 5]],
      [W, bar(300, 16), [770, 549, 1, 7], [646, 530, -2, 8], [436, 506, -19, 2]],
      [PK, half(55), [891, 432, -90, 5], [434, 236, 180, 3], [768, 436, 176, 6]],
      [Y, [[-24, 0], [24, 0], [0, 40]], [690, 214, 32, 4], [838, 444, 180, 4], [640, 300, 0, 8]]];
    /* 紙を1枚ずつ作る：切り口のわずかなゆれ、繊維、白い切り口 */
    const PC = L.map(([c, pts], i) => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = min(...xs) - 4, y0 = min(...ys) - 4, bw = max(...xs) - x0 + 4, bh = max(...ys) - y0 + 4, path = (q) => { q.beginPath(); const n = pts.length; pts.forEach(([a, b], k) => { const e = n > 20 ? noise(k * .5, i * 9) * 1.1 : 0; q[k ? 'lineTo' : 'moveTo'](a * (1 + e / 130) - x0, b * (1 + e / 130) - y0); }); q.closePath(); };
      const im = sheet(bw * Z, bh * Z, D, (q) => { q.scale(Z, Z); path(q); q.fillStyle = c; q.fill(); q.save(); q.clip(); const dark = c === K, N = bw * bh / 34; for (let k = 0; k < N; k++){ const a = r() * PI, x = r() * bw, y = r() * bh, l = 2 + r() * 9; q.strokeStyle = r() < .5 ? `rgba(255,255,255,${r() * (dark ? .13 : .16)})` : `rgba(40,20,10,${r() * .1})`; q.lineWidth = .7; q.beginPath(); q.moveTo(x, y); q.lineTo(x + cos(a) * l, y + sin(a) * l); q.stroke(); } path(q); q.strokeStyle = 'rgba(255,255,255,.4)'; q.lineWidth = 1.6; q.stroke(); q.restore(); });
      const sh = sheet((bw + 40) * Z, (bh + 40) * Z, 1, (q) => { q.scale(Z, Z); q.shadowColor = 'rgba(4,10,48,.75)'; q.shadowBlur = 7 * Z; q.shadowOffsetX = 4000; q.translate(20 - 4000 / Z, 20); path(q); q.fillStyle = '#000'; q.fill(); });
      return { im, sh, x0, y0, bw, bh, pose:L[i].slice(2), m:new Mv(L[i][2].slice(0, 3)), z:L[i][2][3], bow:(i % 2 ? 1 : -1) * (30 + r() * 40) }; });
    const bg = sheet(w, h, 1, (c) => { c.fillStyle = '#2b57c9'; c.fillRect(0, 0, w, h); for (let k = 0; k < w * h / 60; k++){ c.fillStyle = r() < .5 ? `rgba(255,255,255,${r() * .07})` : `rgba(0,0,60,${r() * .1})`; c.fillRect(r() * w, r() * h, 1 + r() * 7, .9); } });
    const kan = S.$$('.kan i'), two = S.$$('.two span'), NM = ['朝。フライパンが、卵を放る。', '昼。赤い帆が、風をつかむ。', '夜。ふくろうが、目をあける。'];
    // 大きい紙が先に場所を取り、小さい紙があとから乗る
    const ORD = [0, 1, 5, 6, 7, 8, 9, 10, 3, 4, 2, 9.5, 8.5, 10.5];
    let p = 9, from = 0;
    S.go = (i, q) => { p = 0; from = q; PC.forEach((c, k) => { const b = c.pose[i], a = b.slice(0, 3), d = mod(a[2] - c.m.v[2] + 180, 360) - 180; a[2] = c.m.v[2] + d; c.m.go(a, .1 + ORD[k] * .085, 1.05, ease.inOutCubic); c.nz = b[3]; }); };
    S.say = (i) => { sr.textContent = NM[i]; };
    S.tick = (dt) => { p += dt; PC.forEach(c => { c.m.step(dt); if (c.nz != null && c.m.k > .5){ c.z = c.nz; c.nz = null; } }); };
    /* 着いた後の小さな演技：朝＝卵がはねる、昼＝舟がゆれる、夜＝目が動く */
    const act = (i, k, t) => { const e = sm(0, .5, t) * (1 - sm(3.6, 4.6, t)); if (e <= 0) return [0, 0, 0]; if (i === 0){ if (k === 2 || k === 3) return [0, -58 * e * abs(sin(t * 3.1)), 0]; if (k === 4 || k === 5) return [0, -40 * e * abs(sin(t * 3.1 + 1.2)), 0]; if (k === 0 || k === 10) return [0, 7 * e * cos(t * 6.2), 0]; }
      if (i === 1 && [0, 1, 8, 10].includes(k)){ const a = 4.5 * e * sin(t * 2.3) * PI / 180, dx = PC[k].m.v[0] - 636, dy = PC[k].m.v[1] - 470; return [dx * cos(a) - dy * sin(a) - dx, dx * sin(a) + dy * cos(a) - dy, a * 180 / PI]; }
      if (i === 2 && (k === 3 || k === 5)){ const q = track([[0, 0], [.6, -26], [1.7, -26], [2.1, 14], [3.2, 14], [3.8, 0]], t); return [q * (k === 5 && q > 0 ? 1.3 : 1), abs(q) > 1 ? 4 : 0, 0]; } return [0, 0, 0]; };
    S.draw = () => {
      g.drawImage(bg, 0, 0, w, h); g.save(); g.translate(OX, OY); g.scale(Z, Z);
      const T0 = p - 2.3;
      PC.map((c, k) => { const q = c.m.k, up = q > 0 && q < 1 ? sin(PI * q) : 0; return [c, k, up, up > .05 ? 20 + c.z : c.z]; }).sort((a, b) => a[3] - b[3]).forEach(([c, k, up]) => { const [ax, ay, ar] = p > 8.9 ? [0, 0, 0] : act(S.cur, k, T0), dx = c.m.b[0] - c.m.a[0], dy = c.m.b[1] - c.m.a[1], l = hypot(dx, dy) || 1, o = up * c.bow * min(1, l / 160), x = c.m.v[0] - dy / l * o + ax, y = c.m.v[1] + dx / l * o + ay, a = (c.m.v[2] + ar) * PI / 180;
        g.save(); g.globalAlpha = .62 - up * .2; g.translate(x + 2.5 + up * 9, y + 4 + up * 15); g.rotate(a); g.drawImage(c.sh, c.x0 - 20, c.y0 - 20, c.bw + 40, c.bh + 40); g.restore();
        g.save(); g.translate(x, y); g.rotate(a); g.scale(1 + up * .03, 1 + up * .03); g.drawImage(c.im, c.x0, c.y0, c.bw, c.bh); g.restore(); });
      g.restore();
      const f = p > 8 ? 1 : pr(p, 1.2, .5, ease.outCubic), o = p > 8 ? 1 : 1 - pr(p, 0, .4, ease.inCubic);
      kan.forEach((e, i) => { const on = i === S.cur; e.style.clipPath = on ? `inset(0 0 ${(1 - f) * 100}% 0)` : i === from && o > 0 && p < 8 ? `inset(${(1 - o) * 100}% 0 0 0)` : 'inset(100% 0 0 0)'; }); two.forEach((e, i) => { e.style.opacity = i === S.cur ? pr(p, 1.7, .4) : 0; });
    };
  }, { seq:[[2.6, 1], [9, 2]], still:12.2 }),
};

/* ---------- 絵の壁 ---------- 8枚の絵は、もとは1つの海の景色の切りぬき。そろえる線を「額の中心」から「絵の中の水平線」へ変えると、つながって見える */
IT.wall = { name:'そろえる線を変えると、8枚の別の絵が、1つの海になる', en:'Hang by the Horizon', h:570, wide:true, tags:['展示の壁', '油絵', 'そろえる線', '余白'],
  desc:'美術館の壁に、額の中心をそろえて8枚の絵が掛かっています。左右の順番を入れかえ、壁に赤い光の線を引き、絵の中の水平線をその高さへ1枚ずつ合わせると、別々に見えた絵が1つの海の景色につながります。白い帆の舟が、額から額へ渡っていきます。写真や作品の一覧、展覧会の案内、連作や旅の記録を見せる画面に。',
  init:(el) => lay(el, 'wall', `
    <div class="cap"><b>海のつづき</b><p class="two"><span>中心でそろえると、8枚の、別の絵。</span><span>水平線でそろえると、1枚の海。</span></p></div>
    ${seg('絵の掛け方', ['額の中心でそろえる', '水平線でそろえる'])}
    <p class="date">入江の小さな美術館　<span>4月3日〜6月27日　月曜休み</span></p>
    <p class="mx-u-layout-sr" aria-live="polite"></p>`, (S) => {
    const { g, w, h, nar, dpr } = S, D = max(1.25, dpr), PW = 878, PH = 420, H = 226, Z = nar ? .84 : (w - 72) / PW, WW = nar ? PW * Z + 40 : w, OX = nar ? 20 : (w - PW * Z) / 2, OY = nar ? 96 : 34, LY = OY + H * Z, sr = S.$('.mx-u-layout-sr'), two = S.$$('.two span');
    /* 景色を、短い筆のあとで描く。色は場所から決め、筆ごとに少しずらす */
    const hex = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mixc = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), ramp = (l) => { const q = l.map(([t, c]) => [t, hex(c)]); return (t) => { for (let i = 1; i < q.length; i++) if (t <= q[i][0]) return mixc(q[i - 1][1], q[i][1], inv(q[i - 1][0], q[i][0], t)); return q[q.length - 1][1]; }; };
    const SX = 556, SY = H - 44, sky = ramp([[0, '#3f7d92'], [.35, '#86b3b8'], [.62, '#e9d3ac'], [.84, '#f7b984'], [1, '#ee9170']]), sea = ramp([[0, '#d9a184'], [.06, '#6f9c9e'], [.3, '#2f7486'], [.7, '#1c5468'], [1, '#123c50']]);
    const cliff = (x) => x > 300 ? -1 : 128 * pow(clamp(1 - x / 296), .62) * (1 + .1 * noise(x * .03)) + 9 * noise(x * .09, 4), isle = (x) => 46 * sm(700, 772, x) * (1 - .35 * sm(800, 878, x)) + 5 * noise(x * .07, 9);
    const col = (x, y, r) => {
      if (y < H){ const up = H - y, d = hypot(x - SX, y - SY); if (up < cliff(x)){ const k = clamp(up / 120 + .35 * noise(x * .05, y * .05)); return mixc(mixc(hex('#24453f'), hex('#6f8a4c'), k), hex('#e2a765'), sm(.25, .75, noise(x * .035 + 3, y * .09) * .8 + .35 * k)); } if (up < isle(x)) return mixc(hex('#4f7a8d'), hex('#c98f86'), up / 60 + .1 * r());
        let c = sky(y / H); const n = fbm(x * .008 + 2, y * .034, 0, 4), cl = sm(.02, .3, n) * sm(0, .2, y / H + .2); c = mixc(c, mixc(hex('#fff1d6'), hex('#d97f6d'), sm(-.02, .22, fbm(x * .008 + 2, (y - 9) * .034, 0, 4) - n + .1)), cl * .85); c = mixc(c, hex('#ffe2a4'), exp(-d / 62) * .8); return c; }
      const t = (y - H) / (PH - H); let c = sea(clamp(t)); const n = noise(x * .02, y * .16) + .5 * noise(x * .06, y * .4, 3); c = mixc(c, hex('#8fc3bd'), clamp(n * .55) * (1 - t * .4)); c = mixc(c, hex('#0d3347'), clamp(-n * .45)); const sp = 10 + (y - H) * .42, k = exp(-pow((x - SX) / sp, 2)); if (r() < k * .85) c = mixc(c, hex('#ffd896'), .5 + .5 * r()); if (y - H < 40 && x < 300) c = mixc(c, hex('#1d4a4c'), .55 * sm(300, 150, x) * (1 - (y - H) / 40)); return c; };
    const pan = sheet(PW, PH, D * Z, (c) => { const r = rng(12); c.lineCap = 'round'; for (let y = 0; y < PH; y += 4) for (let x = 0; x < PW; x += 8){ c.fillStyle = `rgb(${col(x + 4, y + 2, r).map(round).join()})`; c.fillRect(x, y, 8.5, 4.5); } for (const [n, len, wd] of [[2600, 30, 11], [7600, 17, 5.2], [6200, 10, 2.6]]) for (let i = 0; i < n; i++){ const x = r() * PW, y = r() * PH, q = col(x, y, r), j = (r() - .5) * 26, land = y < H && H - y < cliff(x), a = land ? -.9 + r() * .7 : y > H ? (r() - .5) * .16 : .5 * noise(x * .01, y * .02) + (r() - .5) * .3, l = len * (.6 + r() * .8) * (land ? .5 : 1); if (y < H && y + wd * .5 > H) continue; c.strokeStyle = `rgba(${q.map(v => round(clamp(v + j, 0, 255))).join()},.92)`; c.lineWidth = wd * (.7 + r() * .6); c.beginPath(); c.moveTo(x - cos(a) * l / 2, y - sin(a) * l / 2); c.lineTo(x + cos(a) * l / 2, y + sin(a) * l / 2); c.stroke(); }
      c.fillStyle = '#fff4cf'; c.beginPath(); c.arc(SX, SY, 21, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,214,140,.9)'; c.lineWidth = 3; for (let i = 0; i < 3; i++){ c.beginPath(); c.arc(SX, SY, 22 + i, i, i + 2.4); c.stroke(); }
      // 水平線は、はっきり1本
      c.fillStyle = 'rgba(38,92,106,.75)'; c.fillRect(270, H - 1, PW, 2.2);
      // 町の家：白い壁と、朱と灰の屋根
      for (let i = 0; i < 30; i++){ const x = 8 + r() * 176, top = cliff(x), y = H - 4 - r() * min(62, top * .6), s = 9 + r() * 8; c.fillStyle = ['#f7ead2', '#efd7b6', '#dfc6a8'][i % 3]; c.fillRect(x, y - s * .8, s, s * .8); c.fillStyle = ['#c9543b', '#a8432f', '#5e6f73'][i % 3]; c.beginPath(); c.moveTo(x - 1.5, y - s * .8); c.lineTo(x + s * .5, y - s * 1.35); c.lineTo(x + s + 1.5, y - s * .8); c.fill(); c.fillStyle = 'rgba(40,50,52,.8)'; c.fillRect(x + s * .35, y - s * .5, 2, 3); }
      // 前の松
      c.strokeStyle = '#2b2a24'; c.lineWidth = 7; c.beginPath(); c.moveTo(212, PH); c.quadraticCurveTo(196, 300, 222, 210); c.quadraticCurveTo(238, 150, 216, 96); c.stroke(); c.lineWidth = 4; for (const [a, b, e, f] of [[222, 208, 262, 172], [226, 178, 180, 150], [224, 132, 254, 104]]){ c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + e) / 2, b, e, f); c.stroke(); } for (const [x, y, s] of [[262, 166, 26], [240, 158, 18], [178, 144, 26], [200, 134, 17], [254, 98, 22], [218, 84, 28], [196, 92, 16]]) for (let i = 0; i < 46; i++){ const a = r() * TAU, q = sqrt(r()) * s; c.strokeStyle = ['#1f3d33', '#2f5a42', '#4d7a4c', '#88a058'][floor(r() * 3.3)]; c.lineWidth = 2.2; const X = x + cos(a) * q, Y = y + sin(a) * q * .5; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + (r() - .5) * 11, Y - 4 - r() * 6); c.stroke(); }
      // かもめと、赤い浮き
      c.strokeStyle = '#fffaf0'; c.lineWidth = 3.4; for (const [x, y, s] of [[352, 66, 16], [383, 44, 12], [332, 96, 9]]){ c.beginPath(); c.moveTo(x - s, y - s * .3); c.quadraticCurveTo(x - s * .4, y - s * .75, x, y); c.quadraticCurveTo(x + s * .5, y - s * .8, x + s, y - s * .42); c.stroke(); }
      c.save(); c.translate(838, 352); c.rotate(.16); c.fillStyle = '#d2412c'; c.beginPath(); c.moveTo(-15, 8); c.lineTo(-6, -26); c.lineTo(6, -26); c.lineTo(15, 8); c.fill(); c.fillStyle = '#f8ead2'; c.fillRect(-10, -13, 20, 7); c.fillStyle = '#7c2418'; c.fillRect(-2, -36, 4, 10); c.fillStyle = 'rgba(12,45,60,.85)'; c.fillRect(-24, 8, 48, 4); c.fillStyle = 'rgba(210,65,44,.45)'; c.fillRect(-13, 14, 24, 3); c.fillRect(-8, 20, 18, 3); c.restore(); });
    /* 額：[切りぬく場所 x, y, 幅, 高さ, ふちの種類, はじめの列の順, はじめの中心の高さのずれ] */
    const FR = [[0, 104, 112, 176, 0], [150, 48, 144, 300, 1], [332, 22, 86, 92, 2], [332, 172, 86, 144, 0], [456, 88, 192, 262, 3], [686, 128, 78, 158, 1], [802, 118, 76, 146, 2], [802, 304, 76, 84, 0]], M = 12;
    // はじめの掛け方：列の順番を入れかえ、額の中心を H の高さにそろえる。小さい2枚は相手をかえて上下に積む
    const COLS = [[4], [7, 5], [1], [2, 0], [3], [6]], CWID = COLS.map(c => max(...c.map(i => FR[i][2]))), tot = CWID.reduce((a, b) => a + b), gap = (PW - tot) / (COLS.length - 1), home = [];
    { let x = 0; COLS.forEach((c, j) => { const hs = c.map(i => FR[i][3]), T = hs.reduce((a, b) => a + b) + (c.length - 1) * 40; let y = H - 8 - T / 2; c.forEach((i) => { home[i] = [x + (CWID[j] - FR[i][2]) / 2, y]; y += FR[i][3] + 40; }); x += CWID[j] + gap; }); }
    const KIND = [['#d8b98a', '#b8935f', '#ecd6ad'], ['#5a3a28', '#3d2518', '#7b5439'], ['#f3efe6', '#d3cbbd', '#ffffff'], ['#c79a4b', '#94692a', '#ecca82']];
    const F = FR.map(([x, y, fw, fh, k], i) => { const W = fw + M * 2, HH = fh + M * 2, [c0, c1, c2] = KIND[k];
      const rim = sheet(W * Z, HH * Z, D, (c) => { c.scale(Z, Z); const tr = (p, f) => { c.fillStyle = f; c.beginPath(); p.forEach(([a, b], n) => n ? c.lineTo(a, b) : c.moveTo(a, b)); c.fill(); }; tr([[0, 0], [W, 0], [W - M, M], [M, M]], c2); tr([[0, 0], [M, M], [M, HH - M], [0, HH]], c0); tr([[W, 0], [W, HH], [W - M, HH - M], [W - M, M]], c0); tr([[0, HH], [M, HH - M], [W - M, HH - M], [W, HH]], c1); c.strokeStyle = 'rgba(30,12,6,.45)'; c.lineWidth = 1; c.strokeRect(M - .5, M - .5, fw + 1, fh + 1); c.strokeStyle = 'rgba(255,255,255,.35)'; c.strokeRect(3.5, 3.5, W - 7, HH - 7); const q = c.createLinearGradient(0, M, 0, M + 13); q.addColorStop(0, 'rgba(20,10,8,.5)'); q.addColorStop(1, 'rgba(20,10,8,0)'); c.fillStyle = q; c.fillRect(M, M, fw, 13); const q2 = c.createLinearGradient(M, 0, M + 8, 0); q2.addColorStop(0, 'rgba(20,10,8,.32)'); q2.addColorStop(1, 'rgba(20,10,8,0)'); c.fillStyle = q2; c.fillRect(M, M, 8, fh); });
      const sh = sheet((W + 60) * Z, (HH + 70) * Z, 1, (c) => { c.scale(Z, Z); c.shadowColor = 'rgba(48,12,6,.62)'; c.shadowBlur = 17 * Z; c.shadowOffsetX = 4000; c.shadowOffsetY = 15 * Z; c.fillStyle = '#000'; c.fillRect(30 - 4000 / Z, 26, W, HH); });
      return { i, x, y, fw, fh, W, HH, rim, sh, X:new Mv([home[i][0]]), Y:new Mv([home[i][1]]) }; });
    const wall = sheet(w, h, 1, (c) => { c.fillStyle = '#a65545'; c.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < w * h / 26; i++){ c.fillStyle = r() < .5 ? `rgba(255,220,190,${r() * .06})` : `rgba(60,10,0,${r() * .07})`; c.fillRect(r() * w, r() * h, 2 + r() * 5, 1 + r() * 2); } for (let i = 0; i < (nar ? 2 : 4); i++){ const x = w * (i + .5) / (nar ? 2 : 4), q = nar ? c.createRadialGradient(x, h * .5, 20, x, h * .5, h * .36) : c.createRadialGradient(x, -40, 20, x, 60, h * .78); q.addColorStop(0, 'rgba(255,222,180,.3)'); q.addColorStop(1, 'rgba(255,222,180,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); } const q = c.createLinearGradient(0, h * .55, 0, h); q.addColorStop(0, 'rgba(60,14,10,0)'); q.addColorStop(1, 'rgba(60,14,10,.38)'); c.fillStyle = q; c.fillRect(0, 0, w, h); });
    let p = 9, boat = -40, bt = 0, cam = 0, laser = 0, hold = 0, dragX = null;
    const T1 = 1.35, YS = (i) => 2.35 + (F[i].x / PW) * 1.2;
    S.go = (i) => { p = 0; F.forEach((f) => { if (i){ f.X.go([f.x], .1 + (f.x / PW) * .8, T1, ease.inOutCubic); f.Y.go([f.y], YS(f.i), .6, (t) => ease.outBack(t, 1.1)); } else { f.X.go([home[f.i][0]], .5 + (home[f.i][0] / PW) * .8, T1, ease.inOutCubic); f.Y.go([home[f.i][1]], .1, .6, ease.inOutCubic); } }); if (i && boat > 500){ boat = -40; bt = 0; } };
    S.say = (i) => { sr.textContent = two[i].textContent; };
    S.tick = (dt, T) => { p += dt; F.forEach(f => { f.X.step(dt); f.Y.step(dt); });
      if (S.cur && p > 4.5){ bt += dt; boat = -40 + (SX - 54 + 40) * ease.inOutSine(clamp(bt / 9)); }
      if (nar){ const a = S.ptr; if (a.down && a.over){ if (dragX != null) cam -= (a.px - dragX); dragX = a.px; hold = 4; } else { dragX = null; hold -= dt; if (hold < 0) cam = damp(cam, S.cur ? (p > 4.5 ? OX + max(boat, 0) * Z - w * .45 : (WW - w) * clamp((p - 2.2) / 1.9)) : (WW - w) * clamp((T - .6) / 2.4) * .5, 2.2, dt); } cam = clamp(cam, 0, WW - w); } };
    if (nar) S.box.style.touchAction = 'pan-y';
    const drawBoat = (t) => { const x = boat, y = H + 46, s = .92 + .02 * sin(t); g.save(); g.translate(x, y + 1.6 * sin(t * 1.7)); g.rotate(-.05 + .025 * sin(t * 1.3)); g.scale(s, s); g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(3, -92); g.quadraticCurveTo(44, -46, 38, -13); g.lineTo(3, -11); g.fill(); g.fillStyle = '#f3c79a'; g.beginPath(); g.moveTo(-2, -82); g.quadraticCurveTo(-24, -36, -28, -13); g.lineTo(-2, -11); g.fill(); g.fillStyle = '#4a2a1c'; g.fillRect(-1, -96, 3, 92); g.beginPath(); g.moveTo(-34, -8); g.lineTo(44, -8); g.quadraticCurveTo(34, 9, 18, 9); g.lineTo(-20, 9); g.quadraticCurveTo(-30, 5, -34, -8); g.fill(); g.fillStyle = '#d2412c'; g.fillRect(-32, -8, 74, 3.4); g.restore(); g.fillStyle = 'rgba(255,248,232,.5)'; for (let i = 0; i < 6; i++){ const l = 46 - i * 6 + 5 * sin(t * 2 + i * 2); g.fillRect(x - l * .4 + 3 * sin(t * 1.6 + i), y + 13 + i * 6, l, 2); } g.fillStyle = 'rgba(255,250,238,.75)'; g.fillRect(x - 78, y + 7, 44, 1.8); g.fillRect(x - 100, y + 12, 50, 1.4); };
    S.draw = (T) => {
      g.drawImage(wall, 0, 0, w, h); g.save(); g.translate(OX - cam, OY); g.scale(Z, Z);
      const L = F.map(f => { const k = f.X.k, up = k > 0 && k < 1 ? sin(PI * k) : 0; return [f, up]; }).sort((a, b) => a[1] - b[1]);
      for (const [f, up] of L){ const x = f.X.v[0], y = f.Y.v[0]; g.globalAlpha = 1 - up * .35; g.drawImage(f.sh, x - M - 30 + up * 8, y - M - 26 + up * 13, f.W + 60, f.HH + 70); g.globalAlpha = 1; const s = 1 + up * .035; g.save(); g.translate(x + f.fw / 2, y + f.fh / 2); g.scale(s, s); g.translate(-f.fw / 2, -f.fh / 2);
        const q = D * Z; g.drawImage(pan, f.x * q, f.y * q, f.fw * q, f.fh * q, 0, 0, f.fw, f.fh);
        if (boat > f.x - 90 && boat < f.x + f.fw + 110){ g.save(); g.beginPath(); g.rect(0, 0, f.fw, f.fh); g.clip(); g.translate(-f.x, -f.y); drawBoat(T); g.restore(); }
        g.drawImage(f.rim, -M, -M, f.W, f.HH); g.restore(); }
      // 赤い光の線：左から右へ引かれ、全部そろうと消える
      const a = S.cur ? pr(p, 1.95, .5, ease.inOutCubic) : 0, o = S.cur ? 1 - sm(4.25, 4.8, p) : 0; if (a > 0 && o > 0){ const x0 = -OX / Z, x1 = x0 + (WW / Z) * a; g.globalAlpha = o * .35; g.fillStyle = '#ff2a12'; g.fillRect(x0, H - 4, x1 - x0, 8); g.globalAlpha = o; g.fillStyle = '#ff5a3c'; g.fillRect(x0, H - 1.1, x1 - x0, 2.4); g.fillStyle = '#fff'; if (a < 1) g.fillRect(x1 - 5, H - 2, 6, 4); }
      g.restore(); g.globalAlpha = 1;
      const f = pr(p, S.cur ? 4.2 : .7, .5), old = p < 8 ? clamp(1 - p / .4) : 0; two.forEach((e, i) => { e.style.opacity = i === S.cur ? (p > 8 ? 1 : f) : S.n || S.user ? old : 0; });
    };
  }, { seq:[[1.8, 1]], still:14 }),
};
Object.assign(IT.wall, {
  recipe:[['画面', '上の7割が絵の壁、下の3割に題（54px）と説明、右下に切りかえと会期。左右の余白は36px'], ['絵', '幅878・高さ420の夕方の海を、約16,000本の短い筆のあとで1枚だけ描く。水平線は上から54%の高さ。その絵を8か所切りぬいて額に入れる'], ['額', '白木・こげ茶・白・金の4種類。ふちの幅12px、額どうしのすき間は14px以上。すき間の分の景色は、見えないまま残す'], ['色', '壁の赤茶 #a65545、文字の生成り #fff1e2、海の青緑、夕日の橙。壁を海の反対の色にして、絵を浮き立たせる'], ['順番をかえる', '1.8秒から、1枚1.35秒で左右に動く。左の絵ほど先に着く'], ['高さをそろえる', '赤い光の線が0.5秒で壁を横切り、左の絵から順に0.6秒で、絵の中の水平線を線に合わせる。少しだけ行き過ぎてもどる'], ['つながりを見せる', 'そろったら線を消し、9秒かけて舟が左の端から夕日の前まで進む。額のすき間では見えず、次の額に現れる'], ['スマホ', '絵を0.84倍にし、壁が横に動いて舟を追う。指でも左右に動かせる']],
  reduce:'水平線がそろい、舟が夕日の前にいる1枚で止めます。ボタンを押すと、動きなしで掛けかわります。',
  prompt:`小さな美術館の展覧会「海のつづき」の案内画面を作ってください。壁に掛かった8枚の絵の、そろえる線を変えると、別々の絵が1つの海の景色につながります。HTML・CSS・Canvas だけで作り、画像ファイルは使いません。
・元の絵：幅878px・高さ420pxの夕方の海を1枚描く。左に家の並ぶ岬と松、右に島、中央より右に低い太陽、上にかもめ、右下に赤い浮き。油絵のように、長さ10〜30pxの短い筆のあとを約16,000本重ねる。水平線は、はっきり1本にする。
・8枚の絵：この1枚から、大きさのちがう8か所を切りぬき、幅12pxの額（白木・こげ茶・白・金）に入れる。額のすき間の景色は捨てずに「見えないだけ」にする。内側の上と左に細い影、壁に落ちる影を付ける。
・画面の組み方：上の7割が壁、下の3割に題と案内。題は細い明朝で54px、字間を広く。説明は16px、会期は13px。右下に「額の中心でそろえる／水平線でそろえる」の2つのボタン。
・色：壁は赤茶 #a65545（上から照らして少し明るく）、文字は生成り #fff1e2。壁の色は、海の青緑の反対の色にする。
・はじめの並び：左右の順番を入れかえ、額の中心を同じ高さにそろえる。説明は「中心でそろえると、8枚の、別の絵。」
・動き1（1.8秒から）：絵が左右にすべって、元の景色の順番になる。1枚1.35秒、左の絵から先に着く。動く間は影を離して、少し大きくする。
・動き2：赤い細い光の線が、水平線の高さを左から右へ0.5秒で横切る。左の絵から順に、絵の中の水平線が線に重なるまで上下に動く。1枚0.6秒で、ほんの少し行き過ぎてもどる。
・動き3：線が消え、説明が「水平線でそろえると、1枚の海。」に変わる。白い帆の舟が、9秒かけて左の額から夕日の額へ進む。額のすき間では見えなくなり、次の額に続きが現れる。
・スマホ：絵を小さくしすぎず、壁を横に動かして舟を追う。指で左右に動かせるようにする。題は上、ボタンは下に縦に2つ。
・ボタンは本物の button と aria-pressed。動きを減らす設定では、水平線がそろった1枚で止める。
・入れない物：同じ大きさの格子、角の丸いカード、絵を1枚ずつ送る矢印。`,
  code:`// 絵は1枚だけ。額は「元の絵のどこを見せるか」と「壁のどこに掛けるか」を別々に持つ
ctx.drawImage(元の絵, 額.x, 額.y, 額.w, 額.h, 壁.x, 壁.y, 額.w, 額.h);
// 中心でそろえる：壁.y = 中心線 - 額.h / 2
// 水平線でそろえる：壁.y = 額.y（元の絵と同じ高さ。だから景色がつながる）
// 舟は元の絵の座標で動かし、額ごとに切りぬいて描く
ctx.save(); ctx.rect(壁.x, 壁.y, 額.w, 額.h); ctx.clip();
ctx.translate(壁.x - 額.x, 壁.y - 額.y); 舟を描く(舟.x, 水平線 + 46); ctx.restore();`,
});

const pick = (...k) => k.filter(x => IT[x]).map(x => IT[x]);
TABS.push({ id:'layout', label:'並びと組みかえ', icon:'▦',
  intro:'同じ物の<b>並べ方だけを変えて、画面の意味を変える</b>見本です。変わる前と変わった後の両方が1枚の絵になり、間の動きで「どれがどこへ行ったか」を見せます。頼むときは「何を残すか」「何が場所をゆずるか」「並びが変わると何が分かるか」を言葉にします。どの見本も、少し待つと自分で変わり、ボタンでも変えられます。店や人の名前・日付・数字は、すべて架空です。',
  sections:[
    { title:'同じ物を、並べかえる', layout:'cards lg', items:pick('button', 'paper', 'wall') },
    { title:'場所をゆずる・広げる', layout:'cards lg', items:pick('bento', 'news', 'river') },
    { title:'文字の組み方を、変える', layout:'cards lg', items:pick('table', 'board', 'zip') },
  ].filter(s => s.items.length) });
VD.annotate(TABS, Object.fromEntries(Object.entries(NOTE).filter(([k]) => IT[k]).map(([k, v]) => [IT[k].name, v])));
})();

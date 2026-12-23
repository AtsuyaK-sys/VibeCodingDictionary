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

/* ---------- 折詰 ---------- 箱の大きさは変わらない。選んだおかずの分だけ仕切りがすべり、ほかのおかずは重なって寄る */
IT.bento = { name:'折詰の仕切りがすべり、選んだおかずに場所をゆずる', en:'The Bento Gives Way', h:570, wide:true, tags:['格子', '仕切り', '主役の交代', '商品の見せ方'],
  desc:'真上から見た黒塗りの折詰に、6つのおかずが入っています。1つ選ぶと、仕切りの板がすべって広い場所ができ、ほかのおかずは重なって寄ります。箱の大きさは変わらず、6品とも見えたままなので、「どれの話か」と「全部で何があるか」が同時に分かります。店の品書き、旅の行程、部屋の案内など、少ない数の物を1つずつ主役にする画面に。',
  init:(el) => lay(el, 'bento', `
    <p class="head"><b>ひよし屋</b><span>春の折詰　1,280円</span></p>
    <p class="kan" aria-hidden="true"></p>
    <p class="txt" aria-live="polite"></p>
    ${seg('主役にするおかず', ['六品', 'ごはん', '黒豆', '鮭', '卵焼き', '煮しめ', 'いんげん'])}
    <div class="hits" aria-hidden="true">${[1, 2, 3, 4, 5, 6].map(i => `<div data-i="${i}"></div>`).join('')}</div>`, (S) => {
    const { g, w, h, nar, dpr } = S, D = max(1.25, dpr), r = rng(21), kan = S.$('.kan'), txt = S.$('.txt'), hit = S.$$('.hits div');
    const BX = nar ? 14 : 336, BY = nar ? 262 : 38, BW = nar ? w - 28 : w - 336 - 32, BH = nar ? h - 262 - 16 : h - 76, RIM = nar ? 9 : 14, WALL = nar ? 6 : 9, IX = BX + RIM, IY = BY + RIM, IW = BW - RIM * 2, IH = BH - RIM * 2;
    const TX = [['折詰', '六つの品を、ひと箱に。\n見たい品を、選んでください。'], ['飯', '梅ごはん\n固めに炊いて、まん中に梅干し。'], ['豆', '黒豆\n三日かけて、つやよく煮ました。'], ['鮭', '塩鮭の焼きもの\n皮はぱりっと、身はしっとり。'], ['卵', '卵焼き\nだしを多めに、七回巻きます。'], ['煮', '煮しめ\n五つの野菜を、別々の鍋で。'], ['菜', 'いんげんのごま和え\n歯ごたえが残る、一分半ゆで。']];
    /* ---- 食べ物の絵（1つずつ、影つきで先に描いておく） ---- */
    const U = nar ? .62 : 1, spr = (sw, sh, f, sd = 1) => { const p = 12, c = sheet((sw + p * 2) * U, (sh + p * 2) * U, D, (q) => { q.scale(U, U); q.translate(p + sw / 2, p + sh / 2); f(q); }), o = sheet((sw + p * 2) * U, (sh + p * 2) * U, D, (q) => { q.shadowColor = `rgba(30,4,0,${.6 * sd})`; q.shadowBlur = 7 * D * U; q.shadowOffsetX = 2 * D * U; q.shadowOffsetY = 4 * D * U; q.drawImage(c, 0, 0, (sw + p * 2) * U, (sh + p * 2) * U); }); return { c:o, w:(sw + p * 2) * U, h:(sh + p * 2) * U }; };
    const rr = (q, x, y, a, b, R) => { q.beginPath(); q.roundRect(x, y, a, b, R); }, lin = (q, x0, y0, x1, y1, ...s) => { const l = q.createLinearGradient(x0, y0, x1, y1); s.forEach(([a, c]) => l.addColorStop(a, c)); return l; }, rad = (q, x, y, a, b, ...s) => { const l = q.createRadialGradient(x, y, a, x, y, b); s.forEach(([k, c]) => l.addColorStop(k, c)); return l; };
    const salmon = (sd) => spr(214, 96, (q) => { const e = rng(sd), P = () => { q.beginPath(); q.moveTo(-103, 12); q.bezierCurveTo(-96, -26, -40, -44, 30, -45); q.bezierCurveTo(74, -46, 104, -34, 105, -6); q.bezierCurveTo(106, 26, 84, 42, 44, 44); q.bezierCurveTo(-20, 47, -88, 46, -103, 12); q.closePath(); };
      P(); q.fillStyle = lin(q, 0, -46, 0, 46, [0, '#f79a62'], [.45, '#f0813f'], [1, '#d95f24']); q.fill(); q.save(); P(); q.clip();
      for (let i = 0; i < 13; i++){ const x = -96 + i * 17; q.strokeStyle = `rgba(255,226,196,${.5 + e() * .3})`; q.lineWidth = 2 + e() * 1.8; q.beginPath(); q.moveTo(x + 20, -48); q.quadraticCurveTo(x - 12 + e() * 5, -4, x + 24, 48); q.stroke(); q.strokeStyle = 'rgba(176,62,18,.28)'; q.lineWidth = 2.4; q.beginPath(); q.moveTo(x + 25, -48); q.quadraticCurveTo(x - 6, -4, x + 29, 48); q.stroke(); }
      q.strokeStyle = 'rgba(94,34,10,.62)'; q.lineWidth = 6; for (const x of [-52, 0, 52]){ q.beginPath(); q.moveTo(x - 18, 42); q.lineTo(x + 22, -44); q.stroke(); }
      q.lineWidth = 17; q.strokeStyle = 'rgba(110,40,10,.3)'; P(); q.stroke(); q.restore();
      q.strokeStyle = '#4a4744'; q.lineWidth = 8; q.lineCap = 'round'; q.beginPath(); q.moveTo(-99, 16); q.bezierCurveTo(-84, 45, -20, 46, 44, 43); q.bezierCurveTo(80, 41, 98, 28, 103, 4); q.stroke(); q.strokeStyle = 'rgba(214,214,206,.7)'; q.lineWidth = 2; q.beginPath(); q.moveTo(-92, 21); q.bezierCurveTo(-74, 41, -20, 43, 44, 40); q.stroke();
      for (let i = 0; i < 34; i++){ q.fillStyle = `rgba(255,255,255,${.5 + e() * .4})`; q.fillRect(-84 + e() * 170, -32 + e() * 56, 1.8, 1.8); } });
    const tamago = (sd) => spr(108, 82, (q) => { const e = rng(sd); rr(q, -52, -39, 104, 78, 20); q.fillStyle = lin(q, 0, -39, 0, 39, [0, '#ffe07a'], [1, '#f3bd35']); q.fill(); q.save(); q.clip(); q.lineWidth = 9; q.strokeStyle = 'rgba(196,122,24,.75)'; rr(q, -52, -39, 104, 78, 20); q.stroke();
      const sp = (o, c, l) => { q.strokeStyle = c; q.lineWidth = l; q.beginPath(); for (let a = 0; a < TAU * 3.1; a += .08){ const k = a / (TAU * 3.1), X = (6 + k * 41) * 1, Y = (3 + k * 31), n = 3, C = cos(a), Z = sin(a), m = pow(pow(abs(C), n) + pow(abs(Z), n), -1 / n); q.lineTo(C * m * X + o, Z * m * Y + o); } q.stroke(); }; sp(0, 'rgba(206,134,28,.62)', 2.6); sp(-1.6, 'rgba(255,246,196,.8)', 1.6);
      for (let i = 0; i < 46; i++){ q.fillStyle = `rgba(214,146,36,${e() * .5})`; q.beginPath(); q.arc(-48 + e() * 96, -36 + e() * 72, .6 + e() * 1.3, 0, TAU); q.fill(); } q.restore(); });
    const carrot = spr(66, 66, (q) => { const pt = (a, R) => [cos(a) * R, sin(a) * R], out = () => { q.beginPath(); for (let i = 0; i < 5; i++){ const a = i / 5 * TAU - PI / 2, a0 = a - TAU / 10, a1 = a + TAU / 10; if (!i) q.moveTo(...pt(a0, 21)); q.bezierCurveTo(...pt(a0 - .04, 34), ...pt(a - .2, 37), ...pt(a, 30)); q.bezierCurveTo(...pt(a + .2, 37), ...pt(a1 + .04, 34), ...pt(a1, 21)); } q.closePath(); }; out(); q.fillStyle = '#f0802a'; q.fill(); q.save(); q.clip(); for (let i = 0; i < 5; i++){ const a = i / 5 * TAU - PI / 2; q.fillStyle = 'rgba(190,66,10,.55)'; q.beginPath(); q.moveTo(0, 0); q.lineTo(...pt(a, 38)); q.lineTo(...pt(a + TAU / 10, 38)); q.fill(); q.fillStyle = 'rgba(255,190,110,.45)'; q.beginPath(); q.moveTo(0, 0); q.lineTo(...pt(a, 38)); q.lineTo(...pt(a - TAU / 10, 38)); q.fill(); } q.fillStyle = '#f7a24e'; q.beginPath(); q.arc(0, 0, 6, 0, TAU); q.fill(); q.restore(); });
    const lotus = spr(76, 76, (q) => { q.beginPath(); for (let i = 0; i <= 90; i++){ const a = i / 90 * TAU, R = 34 + 1.8 * cos(a * 9); q.lineTo(cos(a) * R, sin(a) * R); } q.fillStyle = rad(q, -8, -10, 4, 40, [0, '#f6e9c9'], [.8, '#e2c795'], [1, '#a97c45']); q.fill(); const ho = (x, y, a, b, t) => { q.save(); q.translate(x, y); q.rotate(t); q.fillStyle = '#6d3a1c'; q.beginPath(); q.ellipse(0, 0, a, b, 0, 0, TAU); q.fill(); q.strokeStyle = 'rgba(255,246,220,.8)'; q.lineWidth = 1.3; q.beginPath(); q.ellipse(.5, .8, a, b, 0, .2, 2.6); q.stroke(); q.restore(); }; for (let i = 0; i < 8; i++){ const a = i / 8 * TAU; ho(cos(a) * 20, sin(a) * 20, 6.6, 4.6, a); } ho(0, 0, 3.6, 3.6, 0); });
    const shii = spr(76, 76, (q) => { q.beginPath(); q.arc(0, 0, 34, 0, TAU); q.fillStyle = rad(q, -9, -11, 4, 44, [0, '#8d5c34'], [.6, '#5e3619'], [1, '#321a0b']); q.fill(); for (let i = 0; i < 3; i++){ q.save(); q.rotate(i * PI / 3 + .2); q.fillStyle = '#e9d2a4'; q.beginPath(); q.moveTo(-24, 0); q.quadraticCurveTo(0, -5.5, 24, 0); q.quadraticCurveTo(0, 5.5, -24, 0); q.fill(); q.strokeStyle = 'rgba(80,40,14,.6)'; q.lineWidth = 1; q.beginPath(); q.moveTo(-23, 0); q.quadraticCurveTo(0, -5.5, 23, 0); q.stroke(); q.restore(); } });
    const imo = spr(70, 70, (q) => { const P = (k) => { q.beginPath(); for (let i = 0; i <= 6; i++){ const a = i / 6 * TAU + .3, b = a + TAU / 12; i ? q.quadraticCurveTo(cos(a - .13) * 33 * k, sin(a - .13) * 33 * k, cos(a) * 31.5 * k, sin(a) * 31.5 * k) : q.moveTo(cos(a) * 31.5 * k, sin(a) * 31.5 * k); } q.closePath(); }; q.lineJoin = 'round'; P(1); q.fillStyle = '#c9ab78'; q.fill(); for (let i = 0; i < 6; i++){ const a = i / 6 * TAU + .3; q.fillStyle = ['#b9945c', '#c7a56e', '#e0c795', '#efdbb0', '#e2c793', '#c6a269'][(i + 1) % 6]; q.beginPath(); q.moveTo(cos(a) * 31, sin(a) * 31); q.lineTo(cos(a + TAU / 6) * 31, sin(a + TAU / 6) * 31); q.lineTo(cos(a + TAU / 6) * 20, sin(a + TAU / 6) * 20); q.lineTo(cos(a) * 20, sin(a) * 20); q.fill(); } P(.66); q.fillStyle = '#ecd9b1'; q.fill(); });
    const kinu = spr(104, 34, (q) => { q.beginPath(); q.moveTo(-50, 3); q.bezierCurveTo(-26, -21, 26, -20, 50, -3); q.bezierCurveTo(26, 19, -26, 19, -50, 3); q.fillStyle = lin(q, 0, -16, 0, 16, [0, '#8cc152'], [1, '#4c8a2c']); q.fill(); q.strokeStyle = 'rgba(214,240,150,.8)'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(-46, 1); q.bezierCurveTo(-24, -15, 26, -15, 46, -3); q.stroke(); for (let i = 0; i < 5; i++){ q.fillStyle = 'rgba(40,92,20,.3)'; q.beginPath(); q.ellipse(-26 + i * 13, 1, 5.4, 7, 0, 0, TAU); q.fill(); q.fillStyle = 'rgba(204,238,140,.4)'; q.beginPath(); q.ellipse(-28 + i * 13, -2, 3, 3.6, 0, 0, TAU); q.fill(); } });
    const bean = (sd) => spr(176, 20, (q) => { const e = rng(sd); q.lineCap = 'round'; q.strokeStyle = '#3f7a2a'; q.lineWidth = 15; const c = (o) => { q.beginPath(); q.moveTo(-78, 1 + o); q.quadraticCurveTo(0, -5 + e() * 0 + o, 78, 2 + o); q.stroke(); }; c(0); q.strokeStyle = '#5f9f3c'; q.lineWidth = 10; c(-1); q.strokeStyle = 'rgba(200,236,140,.6)'; q.lineWidth = 2.6; c(-4); for (let i = 0; i < 20; i++){ q.save(); q.translate(-70 + e() * 140, -5 + e() * 9); q.rotate(e() * PI); q.fillStyle = e() < .6 ? '#ead9ae' : '#3a2412'; q.beginPath(); q.ellipse(0, 0, 3, 1.7, 0, 0, TAU); q.fill(); q.restore(); } });
    const mame = spr(30, 26, (q) => { q.beginPath(); q.ellipse(0, 0, 14.5, 12, 0, 0, TAU); q.fillStyle = rad(q, -3, -4, 1, 17, [0, '#4b3350'], [.5, '#1f1222'], [1, '#0b060c']); q.fill(); q.fillStyle = 'rgba(255,255,255,.88)'; q.beginPath(); q.ellipse(-4.5, -5.4, 3.4, 1.9, -.5, 0, TAU); q.fill(); q.strokeStyle = 'rgba(180,140,190,.45)'; q.lineWidth = 1.2; q.beginPath(); q.arc(0, 0, 10.5, .5, 1.7); q.stroke(); });
    const ume = spr(78, 78, (q) => { q.beginPath(); for (let i = 0; i <= 80; i++){ const a = i / 80 * TAU, R = 34 + 2.2 * noise(cos(a) * 2 + 5, sin(a) * 2); q.lineTo(cos(a) * R, sin(a) * R); } q.fillStyle = rad(q, -9, -11, 3, 44, [0, '#f0605a'], [.45, '#cf2b30'], [1, '#7d0f1b']); q.fill(); q.save(); q.clip(); for (let i = 0; i < 17; i++){ const a = i * 2.4, R = 6 + i * 1.6; q.strokeStyle = i % 2 ? 'rgba(96,6,18,.42)' : 'rgba(255,176,160,.36)'; q.lineWidth = 2.6; q.beginPath(); q.arc(cos(a) * 9, sin(a) * 9, R, a, a + 1.1); q.stroke(); } q.restore(); q.fillStyle = 'rgba(255,240,230,.75)'; q.beginPath(); q.ellipse(-12, -15, 6, 3, -.6, 0, TAU); q.fill(); });
    const RS = nar ? 300 : 440, rice = sheet(RS, RS, D, (q) => { q.fillStyle = '#d9d4c4'; q.fillRect(0, 0, RS, RS); const n = RS * RS / 21; for (let i = 0; i < n; i++){ const x = r() * RS, y = r() * RS, a = r() * PI, k = nar ? .72 : 1; q.save(); q.translate(x, y); q.rotate(a); q.fillStyle = 'rgba(120,108,84,.35)'; q.beginPath(); q.ellipse(.8, 1.2, 5.8 * k, 2.9 * k, 0, 0, TAU); q.fill(); q.fillStyle = ['#ffffff', '#faf8f0', '#f3f0e4'][i % 3]; q.beginPath(); q.ellipse(0, 0, 5.4 * k, 2.6 * k, 0, 0, TAU); q.fill(); q.restore(); } for (let i = 0; i < RS * RS / 1500; i++){ const x = r() * RS, y = r() * RS; if (hypot(x - RS / 2, y - RS / 2) < 60) continue; q.save(); q.translate(x, y); q.rotate(r() * PI); q.fillStyle = '#1e1712'; q.beginPath(); q.ellipse(0, 0, 3.4, 1.9, 0, 0, TAU); q.fill(); q.fillStyle = 'rgba(255,255,255,.4)'; q.fillRect(-1, -1, 1.6, .7); q.restore(); } });
    /* ---- 6つの場所と中身 ---- [絵, ふつうの置き方 u,v,角度, 主役の時の置き方 u,v,角度]（u,v は場所の幅と高さに対する割合） */
    const SA = [1, 2, 3].map(salmon), TA = [1, 2, 3, 4, 5, 6].map(tamago), BE = [1, 2, 3, 4].map(bean);
    const CELL = [
      { it:[[ume, 0, 0, 0, 0, 0, 0]], ref:230 },
      { it:Array.from({ length:42 }, (_, i) => { const a = i * 2.39996, q = sqrt((i + .5) / 42), j = r(); return [mame, cos(a) * q * .43, sin(a) * q * .4, a, cos(a) * q * .46, sin(a) * q * .45, a + j]; }), ref:205 },
      { it:[[SA[0], .0, -.25, -.14, -.02, -.29, -.1], [SA[1], .02, .02, -.1, .03, .0, -.06], [SA[2], -.01, .28, -.13, -.03, .29, -.12]], ref:250 },
      { it:[[TA[0], -.2, -.26, .08, -.24, -.3, .06], [TA[1], .2, -.22, -.1, .24, -.27, -.09], [TA[2], -.22, .03, -.06, -.25, .02, -.05], [TA[3], .18, .06, .12, .23, .04, .1], [TA[4], -.18, .29, .05, -.23, .32, .07], [TA[5], .21, .3, -.07, .25, .33, -.05]], ref:238 },
      { it:[[shii, -.24, -.3, 0, -.31, -.32, .2], [imo, .22, -.31, .3, .06, -.36, .5], [lotus, -.02, -.1, 0, .35, -.24, .4], [kinu, .26, -.04, .9, -.3, .0, -.5], [imo, -.27, .02, .8, .03, -.06, 1], [shii, .24, .17, .5, .34, .1, .9], [carrot, -.06, .13, 0, -.12, .16, .2], [lotus, -.25, .3, .4, -.32, .32, .8], [kinu, .08, .36, -.35, .33, .35, -.7], [carrot, .29, .37, .6, .07, .37, .9], [carrot, .1, -.22, .3, -.13, -.17, .7]], ref:250 },
      { it:Array.from({ length:11 }, (_, i) => [BE[i % 4], (r() - .5) * .12, -.42 + i * .084, (r() - .5) * .16, (r() - .5) * .1, -.43 + i * .086, (r() - .5) * .3]), ref:215 }];
    CELL.forEach((c) => { c.it = c.it.map((a) => ({ s:a[0], A:a.slice(1, 4), B:a.slice(4), x:null, y:0, a:0, k:9 + r() * 6 })); c.b = 0; });
    const EV = [.36, .33, .31, .7, .52, .6], want = (i) => { if (!i) return EV; const c = (i - 1) >> 1, top = (i - 1) & 1 ^ 1, o = [.225, .225, .225, .66, .5, .58]; o[c] = .55; o[3 + c] = top ? .76 : .25; if (i === 2) o[3] = .32; return o; };
    const M = new Mv(EV), big = CELL.map((_, i) => new Mv([0]));
    const rect = (i) => { const v = M.v, c = i >> 1, x0 = IX + (IW + WALL) * v.slice(0, c).reduce((a, b) => a + b, 0), cw = (IW + WALL) * v[c] - WALL, top = (IH + WALL) * v[3 + c] - WALL; return i & 1 ? [x0, IY + top + WALL, cw, IH - top - WALL] : [x0, IY, cw, top]; };
    let p = 9, from = 0; const show = (i) => { kan.textContent = TX[i][0]; kan.classList.toggle('two', !i); const [a, b] = TX[i][1].split('\n'); txt.innerHTML = `<b>${a}</b>${b}`; }; show(0);
    S.go = (i, q) => { p = 0; from = q; M.go(want(i), .12, 1.15, ease.inOutCubic); big.forEach((b, k) => b.go([k + 1 === i ? 1 : 0], .12, 1.15, ease.inOutCubic)); S.sw = false; };
    S.tick = (dt) => { p += dt; if (!S.sw && p > .42 && p < 5){ S.sw = true; show(S.cur); } M.step(dt); big.forEach(b => b.step(dt));
      CELL.forEach((c, i) => { const [, , cw, ch] = c.R = rect(i), b = big[i].v[0]; wide = sm(1.35, 2.1, cw / ch), long = i === 2 || i === 5; c.s = clamp(sqrt(cw * ch) / (c.ref * U), .66, 1.3); if (long) c.s = max(.46, min(c.s, lerp(cw, i === 5 ? ch : cw, wide) * 1.04 / c.it[0].s.w));
        if (i === 3) c.s = min(c.s, cw / (c.it[0].s.w * 1.42));
        // 横に広く低い場所では、縦に並んだ物を横1列に寝かせる
        for (const t of c.it){ let u = lerp(t.A[0], t.B[0], b), v = lerp(t.A[1], t.B[1], b), a = lerp(t.A[2], t.B[2], b); const q = i ? wide : 0; [u, v] = [lerp(u, v * (i === 2 ? .92 : 1), q), lerp(v, u, q)]; if (long) a += q * (i === 5 ? PI / 2 : -.35); const x = u * cw, y = v * ch; if (t.x == null){ t.x = x; t.y = y; t.a = a; } t.x = damp(t.x, x, t.k, dt); t.y = damp(t.y, y, t.k, dt); t.a = damp(t.a, a, t.k * .7, dt); } }); };
    S.tick(0); p = 9;
    const bg = sheet(w, h, 1, (c) => { c.fillStyle = '#c6d59b'; c.fillRect(0, 0, w, h); const e = rng(3); for (let i = 0; i < w * h / 40; i++){ c.fillStyle = e() < .5 ? `rgba(255,255,230,${e() * .12})` : `rgba(70,96,20,${e() * .1})`; c.fillRect(e() * w, e() * h, 1 + e() * 5, 1); } c.save(); c.shadowColor = 'rgba(48,66,10,.62)'; c.shadowBlur = nar ? 16 : 30; c.shadowOffsetX = nar ? 5 : 10; c.shadowOffsetY = nar ? 9 : 18; c.fillStyle = '#17110f'; rr(c, BX, BY, BW, BH, nar ? 10 : 16); c.fill(); c.restore(); });
    const box = sheet(BW, BH, D, (c) => { const R = nar ? 10 : 16; rr(c, 0, 0, BW, BH, R); c.fillStyle = lin(c, 0, 0, BW, BH, [0, '#3a2e2a'], [.3, '#1a1311'], [1, '#0d0908']); c.fill(); c.strokeStyle = 'rgba(255,240,220,.4)'; c.lineWidth = 1.3; rr(c, 1.2, 1.2, BW - 2.4, BH - 2.4, R - 1); c.stroke(); c.strokeStyle = 'rgba(226,170,90,.75)'; c.lineWidth = 1.4; rr(c, RIM * .55, RIM * .55, BW - RIM * 1.1, BH - RIM * 1.1, R * .6); c.stroke(); c.fillStyle = '#8b2114'; c.fillRect(RIM, RIM, IW, IH); });
    S.draw = () => {
      g.drawImage(bg, 0, 0, w, h); g.drawImage(box, BX, BY, BW, BH);
      CELL.forEach((c, i) => { const [x, y, cw, ch] = c.R; g.save(); g.beginPath(); g.rect(x, y, cw, ch); g.clip(); g.translate(x + cw / 2, y + ch / 2); if (!i) g.drawImage(rice, -RS / 2, -RS / 2, RS, RS); for (const t of c.it){ const sw = t.s.w * c.s, sh = t.s.h * c.s; g.save(); g.translate(t.x, t.y); g.rotate(t.a); g.drawImage(t.s.c, -sw / 2, -sh / 2, sw, sh); g.restore(); } g.restore();
        // 仕切りの影が、おかずの左と上に落ちる
        const q = nar ? 8 : 15; let l = g.createLinearGradient(x, 0, x + q, 0); l.addColorStop(0, 'rgba(24,4,0,.62)'); l.addColorStop(1, 'rgba(24,4,0,0)'); g.fillStyle = l; g.fillRect(x, y, q, ch); l = g.createLinearGradient(0, y, 0, y + q * 1.2); l.addColorStop(0, 'rgba(24,4,0,.66)'); l.addColorStop(1, 'rgba(24,4,0,0)'); g.fillStyle = l; g.fillRect(x, y, cw, q * 1.2);
        const e = hit[i].style; e.left = x + 'px'; e.top = y + 'px'; e.width = cw + 'px'; e.height = ch + 'px'; });
      // 仕切りの板
      const board = (x, y, a, b) => { g.fillStyle = '#1b1310'; g.fillRect(x, y, a, b); g.fillStyle = 'rgba(255,236,214,.42)'; g.fillRect(x, y, a > b ? a : 1.4, a > b ? 1.4 : b); g.fillStyle = 'rgba(226,170,90,.35)'; if (a > b) g.fillRect(x, y + b - 1.4, a, 1); else g.fillRect(x + a - 1.4, y, 1, b); };
      for (let c = 0; c < 3; c++){ const [x, y, cw, ch] = CELL[c * 2].R; board(x, y + ch, cw, WALL); if (c < 2) board(x + cw, IY, WALL, IH); }
      const o = p < .42 ? 1 - p / .42 : pr(p, .5, .55), dy = p < .42 ? 0 : (1 - o) * 26; if (p < 8 || kan.style.opacity !== '1'){ kan.style.opacity = txt.style.opacity = p > 7.9 ? 1 : o; kan.style.transform = `translateX(${p < .42 ? 0 : (o - 1) * 40}px)`; }
    };
  }, { seq:[[1.6, 3], [5.6, 5], [9.6, 4]], still:5 }),
};

Object.assign(IT.bento, {
  recipe:[['画面', '左の3分の1に品の名前、右の3分の2に黒塗りの箱。スマホは、上に名前と品の一覧、下に箱'], ['格子', '縦3列×上下2段の6マス。はじめの列の幅は36%・33%・31%、上の段の高さは70%・52%・60%'], ['主役の時', '選んだ列が55%、ほかの2列は22.5%ずつ。選んだマスは、その列の高さの約75%をとる'], ['文字', '品の1字は太い明朝で200px、品の名前は19px、説明は14px'], ['色', '地は若草 #c6d59b、箱は黒、箱の中は朱塗り #8b2114。ほかの色は食べ物だけ'], ['仕切り', '厚さ9px。1.15秒で、始めと終わりをゆっくりすべる。左と上に影を落とし、板の高さを見せる'], ['おかずの寄り方', '数は変えない。場所がせまいと重なり、広いと離れる。横に低い場所では、横1列に寝る。仕切りより少し遅れて着く'], ['順番', '1.6秒に鮭、5.6秒に煮しめ、9.6秒に卵焼き。箱の中の品か、下の品書きを押しても選べる'], ['1字の入れかえ', '動き始めて0.42秒で前の字が消え、次の字が左から40px動いて出る']],
  reduce:'鮭が主役の1枚で止めます。品を選ぶと、動きなしで仕切りの場所が変わります。',
  prompt:`弁当の店「ひよし屋」の、折詰を紹介する画面を作ってください。真上から見た箱の仕切りがすべって、選んだおかずに場所をゆずります。HTML・CSS・Canvas だけで作り、画像ファイルは使いません。
・主役：黒塗りの折詰1つ。中は朱塗りで、6つのおかずが入る（梅ごはん・黒豆・鮭の切り身3つ・卵焼き6切れ・煮しめ・いんげんのごま和え）。本物らしく描く：鮭は白い脂のすじと焼き目と銀色の皮、卵焼きは巻いた線、黒豆は小さな光、れんこんは穴。1つずつに、右下へ落ちる影を付ける。
・画面の組み方：左の3分の1に文字、右の3分の2に箱。左は上から、店の名前（20px）と値段（14px）、おかずを表す漢字1字（太い明朝で200px）、名前（19px）と説明（14px）、6品の名前のボタン。
・色：地は若草色 #c6d59b、文字は墨 #1d1a12、箱は黒、中は #8b2114。ほかの色は食べ物だけにする。
・格子：縦3列×上下2段。はじめの列の幅は36%・33%・31%。1つ選ぶと、その列が55%、ほかは22.5%ずつになり、選んだマスは列の高さの約75%をとる。箱の外の大きさは変えない。
・動き：厚さ9pxの仕切りの板が、1.15秒ですべる（始めと終わりをゆっくり）。おかずは消さず、数も変えず、せまい所では重なって寄り、広い所では離れて大きく見える。仕切りより少し遅れて着く。
・名前の1字は、動き始めの0.42秒で消え、次の字が左から40px動いて出る。
・順番：1.6秒に鮭、5.6秒に煮しめ、9.6秒に卵焼きを自動で主役にする。だれかが選んだら、自動は止める。
・操作：下の品の名前（本物の button、aria-pressed つき）と、箱の中の品のどちらを押しても選べる。説明は読み上げで伝える。
・スマホ：上に1字と説明、次に品の名前、下に縦長の箱。同じ決まりで動かす。
・動きを減らす設定では、仕切りの場所だけを入れかえる。
・入れない物：角の丸いカード、おかずが消えて別の画面に出る動き、暗い背景。`,
  code:`/* 箱の大きさは同じまま、列と段の割合だけを変える */
.箱   { display:grid; grid-template-columns:36fr 33fr 31fr; transition:grid-template-columns 1.15s cubic-bezier(.65, 0, .35, 1); }
.箱.鮭 { grid-template-columns:22.5fr 55fr 22.5fr; }
/* 中のおかずは、マスの幅と高さに対する割合で置く。せまくなると、自然に重なる */
.切り身 { position:absolute; left:calc(50% + var(--u) * 1%); top:calc(50% + var(--v) * 1%); translate:-50% -50%; }`,
});

/* ---------- 川の地図 ---------- 川を、向きの並び（0〜1の場所ごとの角度）として持つ。角度を上流からそろえていくと、長さの割合を変えずに、まっすぐになる */
IT.river = { name:'曲がった川をまっすぐにのばすと、地図が橋の一覧になる', en:'A River Pulled Straight', h:570, wide:true, tags:['地図と一覧', '縦書き', '距離', '道のり'],
  desc:'山から海へ曲がりくねる川と、九つの橋の地図。「一覧」にすると、川が上流からほどけて1本の横線になり、橋は川に乗ったまま、流れの順に並びます。橋と橋の間の割合は変わらないので、近い橋・遠い橋がそのまま見えます。町歩きや旅の行程、路線、川下りの案内のように、「どこにあるか」と「どの順か」の両方を見せたい画面に。',
  init:(el) => lay(el, 'river', `
    <p class="ttl"><b>九つの橋</b><span class="two"><i>瀬名川の地図。源から海まで、31km。</i><i>流れの順の一覧。<u>間の割合は、地図と同じ。</u></i></span></p>
    ${seg('見せ方', ['地図', '一覧'])}
    <ol>${[['丸太橋', '1.2', '大雨の翌日は、流れている'], ['藤つる橋', '4.0', '一度に渡れるのは、三人まで'], ['水車橋', '7.1', '粉をひく音が、聞こえる'], ['二つ目橋', '9.8', '石を積んだ、丸い穴が二つ'], ['分校前橋', '13.5', '朝七時半は、子どもが先'], ['黒鉄橋', '17.2', '一日に六本、列車が渡る'], ['市場橋', '20.0', '日曜は、橋の上に店が出る'], ['はね橋', '24.4', '帆の高い舟が来ると、開く'], ['潮見大橋', '29.0', 'ここから先は、水がしょっぱい']].map(([n, k, t]) => `<li><b>${n}</b><span>${k}km</span><em>${t}</em></li>`).join('')}</ol>`, (S) => {
    const { g, w, h, nar, dpr } = S, NV = '#1f2b70', YE = '#f4b323', KM = [1.2, 4, 7.1, 9.8, 13.5, 17.2, 20, 24.4, 29], TOT = 31, li = S.$$('li').map(e => ({ e, k:e.children[1], t:e.children[2] })), two = S.$$('.two i');
    const CP = nar ? [[-20, 214], [60, 206], [150, 196], [226, 224], [240, 284], [176, 322], [82, 326], [36, 376], [78, 432], [176, 430], [246, 474], [226, 540], [126, 556], [56, 604], [90, 668], [184, 676], [300, 640]].map(([x, y]) => [x * w / 286, y]) : [[-30, 262], [70, 262], [150, 196], [246, 206], [286, 290], [214, 366], [166, 446], [238, 522], [352, 496], [410, 400], [384, 288], [446, 196], [562, 178], [640, 246], [606, 342], [560, 430], [628, 512], [742, 486], [796, 396], [870, 352], [980, 372]].map(([x, y]) => [x * w / 950, y]);
    // なめらかな線にし、同じ長さごとに点を取り直す
    const N = 420, raw = []; for (let i = 0; i < CP.length - 1; i++){ const a = CP[max(0, i - 1)], b = CP[i], c = CP[i + 1], d = CP[min(CP.length - 1, i + 2)]; for (let j = 0; j < 40; j++){ const t = j / 40, f = (k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); raw.push([f(0), f(1)]); } } raw.push(CP[CP.length - 1]);
    const len = [0]; for (let i = 1; i < raw.length; i++) len.push(len[i - 1] + hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1])); const LL = len[len.length - 1], pt = []; for (let i = 0, j = 0; i <= N; i++){ const s = i / N * LL; while (j < len.length - 2 && len[j + 1] < s) j++; const t = inv(len[j], len[j + 1], s); pt.push([lerp(raw[j][0], raw[j + 1][0], t), lerp(raw[j][1], raw[j + 1][1], t)]); }
    const TH = []; for (let i = 0; i < N; i++){ let a = atan2(pt[i + 1][1] - pt[i][1], pt[i + 1][0] - pt[i][0]); if (i) a = TH[i - 1] + mod(a - TH[i - 1] + PI, TAU) - PI; TH.push(a); }
    const END = nar ? PI / 2 : 0, LEN = nar ? h - 186 - 24 : w - 60, X1 = nar ? 26 : 44, Y1 = nar ? 186 : 226, wid = (s) => (nar ? 3 : 5) + (nar ? 17 : 34) * pow(s, 1.25);
    /* 地図の地：川から離れるほど高い。高さを段に分けて塗る */
    const land = sheet(w, h, 1, (c) => { const Q = 6, cw = ceil(w / Q) + 2, ch = ceil(h / Q) + 2, H = new Float32Array(cw * ch); for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++){ let d = 1e9; for (let k = 0; k < pt.length; k += 5) d = min(d, (pt[k][0] - i * Q) ** 2 + (pt[k][1] - j * Q) ** 2); const u = i * Q / w, v = j * Q / h; H[j * cw + i] = sm(8, nar ? 80 : 120, sqrt(d)) * (.62 - .34 * (nar ? v : u)) + .34 * fbm(i * .055 + 4, j * .055, 0, 3) + .1; }
      const im = c.createImageData(w, h), T = [[207, 201, 234], [194, 187, 227], [179, 171, 218], [162, 153, 207], [144, 134, 194]], L = [.2, .36, .5, .64]; const at2 = (x, y) => { const a = x / Q, b = y / Q, i = a | 0, j = b | 0, u = a - i, v = b - j, o = j * cw + i; return lerp(lerp(H[o], H[o + 1], u), lerp(H[o + cw], H[o + cw + 1], u), v); };
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const q = at2(x, y); let n = 0, e = 1; for (const l of L){ const k = clamp((q - l) * 90 + .5); n += k; } const a = floor(min(3.999, n)), f = n - a, o = (y * w + x) * 4; for (let k = 0; k < 3; k++) im.data[o + k] = lerp(T[a][k], T[a + 1][k], f); im.data[o + 3] = 255; } c.putImageData(im, 0, 0);
      // 町と林：橋の近くに家、山に木
      const r = rng(6), near = (x, y) => { let d = 1e9; for (let k = 0; k < pt.length; k += 5) d = min(d, hypot(pt[k][0] - x, pt[k][1] - y)); return d; };
      for (const km of KM){ const [bx, by] = pt[round(km / TOT * N)]; const n = km > 10 ? 15 : 5; for (let i = 0; i < n; i++){ const a = r() * TAU, q = 34 + r() * (nar ? 26 : 46), x = bx + cos(a) * q, y = by + sin(a) * q; if (near(x, y) < 20 + wid(km / TOT) * .6) continue; c.save(); c.translate(x, y); c.rotate((r() - .5) * .5 + TH[round(km / TOT * N)]); c.fillStyle = '#f5f2ff'; const z = nar ? .7 : 1; c.fillRect(-5 * z, -3.5 * z, 10 * z, 7 * z); c.fillStyle = '#8d82c6'; c.fillRect(-5 * z, 0, 10 * z, 3.5 * z); c.restore(); } }
      for (let i = 0; i < w * h / 700; i++){ const x = r() * w, y = r() * h; if (at2(x, y) < .5 || near(x, y) < 40) continue; c.fillStyle = '#7f74b8'; c.beginPath(); c.moveTo(x, y - 7); c.lineTo(x + 3.6, y + 2); c.lineTo(x - 3.6, y + 2); c.fill(); } });
    const plain = '#d3cdec';
    /* 札の置き場所：地図では橋のわき、一覧では橋の下（スマホは右） */
    const OFF = nar ? [[4, 12], [-20, -30], [-60, -8], [-20, 14], [18, -26], [-6, -34], [-62, -30], [24, -10], [-34, -46]] : [[4, 22], [-46, 16], [28, -26], [26, -88], [-56, -78], [-40, -70], [34, -22], [-56, -14], [4, -128]];
    let p = 9, from = 0, K = 0, boat = .02, pts = pt.map(q => [...q]), ang = new Float32Array(N + 1), sc = 1;
    const D = 2.7, DL = .85;
    S.go = (i, q) => { p = 0; from = K; };
    const solve = () => { let x = 0, y = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const kk = (s) => ease.inOutCubic(clamp(K * (1 + DL) - s * DL)), m = ease.inOutSine(K); sc = lerp(1, LEN / LL, m); const st = LL / N * sc;
      for (let i = 0; i <= N; i++){ const a = lerp(TH[min(i, N - 1)], END, kk(i / N)); ang[i] = a; pts[i][0] = x; pts[i][1] = y; x += cos(a) * st; y += sin(a) * st; if (pts[i][0] < x0) x0 = pts[i][0]; if (pts[i][0] > x1) x1 = pts[i][0]; if (pts[i][1] < y0) y0 = pts[i][1]; if (pts[i][1] > y1) y1 = pts[i][1]; }
      // 途中で画面の外へ出ないよう、全体の置き場所を決める
      const mx = K < 1e-4 ? pt[0][0] : 0, tx = lerp(pt[0][0], X1, m), ty = lerp(pt[0][1], Y1, m), dx = K < 1e-4 ? mx : clamp(tx, min(tx, lerp(-60, 0, m) - x0), max(lerp(-60, 0, m) - x0, w + lerp(60, -20, m) - x1)), dy = clamp(ty, lerp(-60, Y1, m) - y0, max(lerp(-60, Y1, m) - y0, h - 24 - y1)); const e = nar ? sm(0, .18, K) : 0, ax = lerp(dx, max(tx, 14 - x0), e), ay = lerp(dy, Y1 - y0, e); for (const q of pts){ q[0] += ax; q[1] += ay; } };
    S.tick = (dt, T) => { p += dt; K = lerp(from, S.cur, clamp(p / D)); if (p > D + 1.2 || !S.cur) boat = min(.985, boat + dt * (S.cur ? .075 : .05)); solve(); };
    solve(); const sr2 = S.$('ol');
    S.say = () => {};
    S.draw = (T) => {
      const m = ease.inOutSine(K), fade = 1 - sm(.12, .5, K); g.fillStyle = plain; g.fillRect(0, 0, w, h); if (fade > 0){ g.globalAlpha = fade; g.drawImage(land, 0, 0, w, h); g.globalAlpha = 1; }
      // 川
      const W = (s) => wid(s) * lerp(1, nar ? .95 : 1.45, m), side = (i, k) => { const a = ang[i], o = W(i / N) / 2 * k; return [pts[i][0] - sin(a) * o, pts[i][1] + cos(a) * o]; };
      g.fillStyle = NV; g.beginPath(); for (let i = 0; i <= N; i += 2) g.lineTo(...side(i, 1)); { const ex = 60 * cos(ang[N]), ey = 60 * sin(ang[N]), a = side(N, 1), b = side(N, -1); g.lineTo(a[0] + ex, a[1] + ey); g.lineTo(b[0] + ex, b[1] + ey); } for (let i = N; i >= 0; i -= 2) g.lineTo(...side(i, -1)); g.closePath(); g.fill(); g.beginPath(); g.arc(pts[0][0], pts[0][1], W(0) / 2, 0, TAU); g.fill();
      // 流れの線
      g.strokeStyle = 'rgba(150,164,240,.75)'; g.lineWidth = 1.3; for (const [o, ph, ds] of [[.42, 0, 34], [-.4, 20, 46], [0, 44, 60]]){ g.setLineDash([ds * .5, ds]); g.lineDashOffset = -T * 26 - ph; g.beginPath(); for (let i = round(N * .22); i <= N; i += 3) g.lineTo(...side(i, o)); g.stroke(); } g.setLineDash([]);
      // 橋
      KM.forEach((km, b) => { const s = km / TOT, i = round(s * N), a = ang[i], L = W(s) + (nar ? 11 : 20), th = nar ? 6 : 9, near = max(0, 1 - abs(boat - s) / .028); g.save(); g.translate(pts[i][0], pts[i][1]); g.rotate(a); g.fillStyle = 'rgba(20,26,80,.35)'; g.fillRect(-th / 2 + 2, -L / 2 + 3, th, L); g.fillStyle = YE; g.fillRect(-th / 2, -L / 2, th, L); g.fillStyle = '#fffdf4'; g.fillRect(-th / 2, -L / 2, th, 4); g.fillRect(-th / 2, L / 2 - 4, th, 4); g.restore();
        const q = li[b], [ox, oy] = OFF[b], x0 = pts[i][0] + ox, y0 = pts[i][1] + oy, x1 = nar ? pts[i][0] + 34 : pts[i][0] - 14, y1 = nar ? pts[i][1] - 11 : pts[i][1] + 78, e = sm(.08, .5, K), k = nar ? 1 : lerp(.82, 1, e); q.e.style.transform = `translate(${lerp(x0, x1, e).toFixed(1)}px, ${min(lerp(y0, y1, e), nar ? 1e4 : h - 98).toFixed(1)}px) scale(${k.toFixed(3)})`; const f = S.cur ? pr(p, D - .5 + b * .09, .45) : 1 - pr(p, 0, .3); q.k.style.opacity = q.t.style.opacity = p > 8 ? S.cur : f; q.e.style.setProperty('--on', near.toFixed(2)); });
      // 舟
      { const i = boat * N, a = floor(i), t = i - a, x = lerp(pts[a][0], pts[min(N, a + 1)][0], t), y = lerp(pts[a][1], pts[min(N, a + 1)][1], t), z = nar ? .72 : lerp(1, 1.3, m); g.save(); g.translate(x, y); g.rotate(ang[a] + .06 * sin(T * 2)); g.scale(z, z); g.fillStyle = '#fffdf4'; g.strokeStyle = NV; g.lineWidth = 1.6; g.beginPath(); g.moveTo(17, 0); g.quadraticCurveTo(5, -9, -13, -6); g.lineTo(-13, 6); g.quadraticCurveTo(5, 9, 17, 0); g.fill(); g.stroke(); g.fillStyle = '#e2573a'; g.beginPath(); g.arc(-3, 0, 3.6, 0, TAU); g.fill(); g.restore(); }
      two.forEach((e, i) => { e.style.opacity = p > 8 ? +(i === S.cur) : i === S.cur ? pr(p, 1.4, .5) : 1 - pr(p, 0, .3); });
    };
  }, { seq:[[2.4, 1]], still:14 }),
};

Object.assign(IT.river, {
  recipe:[['画面', '上に題（62px）と切りかえ、下は画面の端まで全部が地図。一覧では、上から4割の高さに川が1本の横線で通る'], ['川', '長さの割合を持った1本の線。源の幅5pxから海の幅39pxへ太る。一覧では1.45倍に太くする'], ['橋', '川の線の上に「源から何km」で置く。1.2・4.0・7.1・9.8・13.5・17.2・20.0・24.4・29.0km（全長31km）'], ['色', '地は藤色の5段（#cfc9ea〜#9086c2）、川と文字は紺 #1f2b70、橋は山吹 #f4b323、舟は白'], ['文字', 'ゴシックの縦書き。橋の名前25px、ひとこと14.5px、距離は横書きで13px。地図では名前だけを0.82倍で出す'], ['のばす動き', '2.4秒から2.7秒かけて、上流から順に曲がりがほどける。同時に全体を縮め、画面の外へ出さない'], ['地図の消え方', '川が動き始めると、山と町が先にうすくなる。橋の名前は、いつも自分の橋に付いて動く'], ['言葉の出し方', 'まっすぐになってから、距離とひとことを、上流の橋から0.09秒ずつ遅らせて出す'], ['舟', '源から海へ下る。舟が通る橋の名前に、山吹の線が付く']],
  reduce:'川がまっすぐになった一覧の1枚で止めます。「地図」を押すと、動きなしで地図にもどります。',
  prompt:`架空の川「瀬名川」の、九つの橋をめぐる案内の画面を作ってください。曲がった川の地図が、まっすぐにのびて、そのまま橋の一覧になります。HTML・CSS・Canvas だけで作ります。
・主役：源から海まで31kmの1本の川と、9つの橋。橋は「源から何km」で持つ（1.2・4.0・7.1・9.8・13.5・17.2・20.0・24.4・29.0）。
・地図の画面：画面の端まで全部を地図にする。川は左の山から右の海へ、大きく4回曲がる。幅は5pxから39pxへ太くする。高い所ほど濃い5段の色で塗り、橋の近くに小さな家、山に木を置く。橋の名前だけを、橋のわきに縦書きで出す。
・一覧の画面：川を、上から4割の高さに、左から右へ1本の太い横線で通す。橋は線の上の、距離の割合どおりの所。橋の下に、距離（横書き13px）、名前（縦書き25pxの太字）、ひとこと（縦書き14.5px）を置く。
・色：地は藤色 #cfc9ea〜#9086c2、川と文字は紺 #1f2b70、橋は山吹 #f4b323、舟は白。書体はゴシックだけ。題は62pxで左上、「地図／一覧」のボタンは右上。
・動き：2.4秒から2.7秒かけて、上流から順に曲がりをほどく。線の長さの割合は変えない（各点の向きの角度を、少しずつ横向きへそろえて、つなぎ直す）。画面からはみ出さないよう、全体を縮めながら動かす。山と町は先に消す。
・橋の名前は、消さずに、いつも自分の橋に付いて動かす。まっすぐになってから、距離とひとことを、上流から0.09秒ずつ遅らせて出す。
・小さな白い舟が、源から海へゆっくり下る。舟が通っている橋の名前に、山吹の線を付ける。
・スマホ：川を上から下へまっすぐにのばし、橋の右に名前・距離・ひとことを横書きで置く。
・一覧は本物の ol と li、切りかえは button と aria-pressed で作る。動きを減らす設定では、一覧で止める。
・入れない物：実在の地図の写し、紙をめくる動き、地図と一覧を別々に作って、すっと入れかえること。`,
  code:`// 川を「同じ長さの短い棒の、向きの並び」で持つ。向きをそろえると、長さの割合を変えずにのびる
let x = 0, y = 0;
for (let i = 0; i <= 数; i++){
  const s = i / 数;                                        // 0＝源、1＝海
  const k = easeInOut(clamp(進み * 1.85 - s * 0.85));      // 上流から先にほどける
  const 角度 = lerp(地図での角度[i], 0, k);                 // 0＝真横
  点[i] = [x, y];
  x += Math.cos(角度) * 棒の長さ; y += Math.sin(角度) * 棒の長さ;
}
// 橋は「源から何km」だけを持つ。どの形の川でも、同じ式で場所が決まる
const 橋の場所 = 点[Math.round(km / 31 * 数)];`,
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

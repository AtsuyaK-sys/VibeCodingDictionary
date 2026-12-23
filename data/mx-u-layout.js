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
  desc:'麻の布に出した36個の古いボタンが、質問を選ぶたびに並びかわります。「何色が多い？」では色ごとの列に、「どの穴が多い？」では3つの島に、「どれが大きい？」では小さい順のうずになります。同じ物でも、並べ方が変わると別のことが分かります。道具や素材の店、博物館の収蔵品、たくさんの商品をちがう見方で見せたい画面に。',
  init:(el) => lay(el, 'button', `
    <div class="head"><b>まるあな商店</b><span>問屋箱 12番　36個</span></div>
    <div class="ans" aria-hidden="true"><p></p><p></p></div>
    ${seg('ボタンの並べ方', ['箱から出したまま', '何色が多い？', 'どの穴が多い？', 'どれが大きい？'], 'q')}
    <p class="mx-u-layout-sr" aria-live="polite"></p>
    <div class="labs" aria-hidden="true"></div>`, (S) => {
    const { g, w, h, nar, dpr } = S, D = max(1.5, dpr), R = rng(5), AX = nar ? 0 : 306, AY = nar ? 252 : 0, AW = w - AX - (nar ? 0 : 14), AH = h - AY, F = min(1, w / 290), K = nar ? 1.36 * F : 2.12;   // K：1mm が何 px か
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
    { const p = [], C = nar ? [[.27, .36], [.76, .27], [.7, .76]] : [[.3, .46], [.8, .28], [.74, .77]], nm = ['4つ穴', '2つ穴', '足つき']; HOLE.forEach((l, j) => { const cx = AX + AW * C[j][0], cy = AY + AH * C[j][1], q = relax(l.map((b, i) => ({ x:cx + cos(i * 2.4) * sqrt(i) * 24, y:cy + sin(i * 2.4) * sqrt(i) * 24, r:b.r })), AX, AY, w, h, nar ? 4 : 14, [cx, cy]); let bot = 0; l.forEach((b, i) => { p[b.i] = [q[i].x, q[i].y, j * .5 + i * .035]; bot = max(bot, q[i].y + b.r); }); lab[2].push([nm[j], l.length, cx, bot + (nar ? 13 : 20), 'c']); }); pose[2] = p; }
    { const p = [], cx = AX + AW * (nar ? .5 : .5), cy = AY + AH * (nar ? .49 : .5), pit = nar ? 45 * F : 82; let a = 1.1, rr = nar ? 26 * F : 15; SIZE.forEach((b, i) => { if (i){ const need = SIZE[i - 1].r + b.r + (nar ? 2 : 4); a += need / rr; } rr = (nar ? 19 * F : 13) + pit * a / TAU; const x = cx + cos(a) * rr * (nar ? .97 : 1), y = cy + sin(a) * rr * (nar ? 1.12 : .98); p[b.i] = [x, y, i * .045]; if (!i) lab[3].push(['', small + 'mm', nar ? cx : x - 10, nar ? cy : y - 30, 'c']); if (i === SIZE.length - 1) { const d = hypot(x - cx, y - cy); lab[3].push(['', big + 'mm', nar ? max(27, x + (x - cx) / d * (b.r + 20)) : x - 8, nar ? y + (y - cy) / d * (b.r + 14) : y - b.r - 17, 'c']); } }); pose[3] = p; }
    const li = lab.map((l) => l.map(([t, n, x, y, al]) => { const e = document.createElement('span'); e.className = al; e.innerHTML = `${t}<b>${n}</b>`; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.opacity = 0; labs.append(e); return e; }));
    const TXT = [['36個', 'まだ、何も分からない。'], [COL[0][0], `いちばん多いのは、${COL[0][0]}。\n${COL[0][1].length}個ありました。`], ['4つ穴', `4つ穴が${HOLE[0].length}個で、いちばん多い。\n足つきは、${HOLE[2].length}個だけ。`], [`${big}mm`, `いちばん大きいのは、うずの外の端。\nまん中へ行くほど、小さくなります。`]], TC = ['#2a241c', '#214a8c', '#2a241c', '#2a241c'];
    B.forEach((b, i) => { b.m = new Mv(pose[0][i].slice(0, 2)); });

    const LAST = pose.map(l => max(...l.map(q => q[2])) + .6);   // ほぼ並び終わる時刻。答えは、その時に出す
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
      li.forEach((l, i) => l.forEach((e, j) => { e.style.opacity = i === S.cur ? pr(p, LAST[i] + .05 + j * .12, .35) : 0; }));
      const f = S.cur ? pr(p, LAST[S.cur], .4) : pr(p, .5, .4), sw = p < .25 ? 1 - p / .25 : f; ans.forEach((e, k) => { if (p >= .25 || !S.user && !S.n) { e.textContent = TXT[S.cur][k]; if (!k) e.style.color = TC[S.cur]; } e.style.opacity = p > 8.5 ? 1 : sw; });
    };
  }, { seq:[[1.5, 1], [6, 2], [10.5, 3]], still:5 }),
};
Object.assign(IT.button, {
  recipe:[['画面', '左の3分の1に問いと答え、右の3分の2にボタン。スマホは上に答えと問い、下にボタン（文は同じ）'], ['ボタン', '36個。直径は10〜28mmを、1mm＝2.12px（スマホは1.36px）で描く。4つの並べ方のどれでも、数も大きさも変えない'], ['文字', 'ゴシックの太字だけ。答え104px、問い23px、札14px。答えは札の約7倍'], ['色', '麻の布 #d6c8a8、墨 #2a241c。色はボタンに任せ、「青」の答えだけ青 #214a8c にする'], ['色の列', '1.5秒から。多い色の列から順に、1個0.85秒ですべる。列の間は0.16秒、列の中は0.04秒ずつ遅らせる'], ['穴の島', '6秒から。4つ穴・2つ穴・足つきの順に、0.5秒ずつ遅らせて集まり、ボタンどうしが重ならないよう押し合う'], ['大きさのうず', '10.5秒から。小さい順に0.045秒ずつ、中から外へ並ぶ'], ['動く時の見た目', '1.14倍に大きくなり、影が下へ離れ、最大で約30度回る。着くと元の大きさと影にもどる'], ['答えの出し方', '最後のボタンが着くころに、大きな答えと数の札が出る']],
  reduce:'色ごとの列の1枚で止めます。質問を押すと、動きなしで並びが入れかわります。',
  prompt:`古いボタンの店の画面を作ってください。36個のボタンが、質問を選ぶたびに並びかわり、並びそのものが答えになります。HTML・CSS・Canvas だけで作ります。
・主役：真上から見た、本物らしいボタン36個（青10・茶8・白7・赤5・緑4・黄2）。直径は10〜28mmで、1mm＝約2pxで大きさの差をそのまま見せる。素材は、貝・木・まだら・無地・布でくるんだ物。左上からの光で、ふちの丸み、中のくぼみ、穴の中の暗さ、右下の影を付ける。
・画面の組み方：左の3分の1に文字、右の3分の2にボタン。左は上から、店の名前（19px）、答え（104px）、短い説明（15px）、4つの質問のボタン（23px）。
・色：地は麻の布 #d6c8a8、文字は墨 #2a241c。ほかの色はボタンだけにする。書体はゴシックの太字だけ。
・並べ方1「箱から出したまま」：重ならないように、ばらばらに散らす。
・並べ方2「何色が多い？」：色ごとの横の列。多い色から上に置き、列の右の端に色の名前と数を書く。答えは「青」。
・並べ方3「どの穴が多い？」：4つ穴・2つ穴・足つきの3つの島に集める。答えは「4つ穴」。
・並べ方4「どれが大きい？」：小さい順に、中から外へ1本のうずにする。いちばん内と外に「10mm」「28mm」と書く。答えは「28mm」。
・動き：ボタンは消さず、増やさず、1個ずつ0.85秒ですべらせる（始めと終わりをゆっくり）。0.04秒ずつ遅らせて、どれがどこへ行ったか目で追えるようにする。動く間だけ1.14倍に大きくし、影を離して、持ち上がったように見せる。並び終わってから、答えと数の札を出す。
・順番：1.5秒、6秒、10.5秒に自動で次の質問へ進む。だれかが質問を押したら、自動の順番は止める。
・数の札は、手で書かずに、並べたボタンを数えて出す。
・スマホ：上から、答え、短い説明、質問（2列）、ボタン。色の列は縦に積む。答えと説明の文は、広い画面と同じ物を短くせずに出す。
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
  desc:'半円・丸・三角・帯の色紙が14枚。こんろのフライパンが、帆をはった舟になり、森のふくろうになります。紙は1枚も増えず、大きさも変わりません。どの紙がどこへ行ったかを、最後まで目で追えます。絵本や工作の教室、同じ部品で何通りも作れる商品、朝・昼・夜で中身が変わる店の画面に。',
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
      [K, half(130), [470, 366, -6, 5], [636, 398, -4, 7], [640, 322, 90, 4]],
      [R, half(130), [778, 404, 0, 6], [622, 232, 90, 4], [640, 322, -90, 4]],
      [W, circ(62), [408, 226, 0, 4], [846, 112, 0, 1], [579, 262, 0, 6]],
      [Y, circ(30), [415, 219, 0, 5], [846, 112, 0, 2], [592, 266, 0, 7]],
      [W, circ(62), [560, 134, 0, 4], [372, 172, 0, 1], [701, 262, 0, 6]],
      [Y, circ(30), [551, 126, 0, 5], [838, 470, 0, 5], [688, 266, 0, 7]],
      [K, ear, [396, 580, 0, 8], [388, 548, 8, 5], [566, 218, -26, 3]],
      [K, ear, [544, 580, 0, 8], [498, 562, 12, 5], [714, 218, 26, 3]],
      [W, [[0, 0], [130, 0], [0, -250]], [952, -4, 180, 1], [654, 380, 0, 4], [352, 540, 13.7, 1]],
      [PK, [[0, 0], ...arc(112, 0, PI / 2, 24)], [872, -10, 90, 0], [330, 236, -90, 2], [864, 172, 45, 3]],
      [K, bar(420, 22), [790, 318, -9, 4], [638, 214, 90, 5], [690, 460, -2, 5]],
      [W, bar(300, 16), [786, 544, 1, 7], [646, 530, -2, 8], [864, 424, 90, 2]],
      [PK, half(55), [902, 436, -90, 5], [434, 236, 180, 3], [398, 104, 118, 0]],
      [Y, [[-24, 0], [24, 0], [0, 40]], [470, 562, 180, 7], [838, 444, 180, 4], [640, 300, 0, 8]]];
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
    const act = (i, k, t) => { const e = sm(0, .5, t) * (1 - sm(3.6, 4.6, t)); if (e <= 0) return [0, 0, 0]; if (i === 0){ if (k === 2 || k === 3) return [0, -58 * e * abs(sin(t * 3.1)), 0]; if (k === 4 || k === 5) return [0, -40 * e * abs(sin(t * 3.1 + 1.2)), 0]; if (k === 0 || k === 10) return [0, 7 * e * cos(t * 6.2), 0]; if (k === 13) return [0, -5 * e * abs(sin(t * 7)), 5 * e * sin(t * 9)]; }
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
  recipe:[['画面', '左の4分の1に大きな1字と短い文、右の4分の3に絵。台紙は瑠璃色 #2b57c9 の1色だけ'], ['紙', '14枚。半円（半径130px）2枚、丸（半径62pxと30px）を2枚ずつ、直角三角（130×250px）、黒い三角2枚、4分の1の円、長い帯（420×22pxと300×16px）、小さい半円、小さい三角'], ['色', '紙は5色。黒 #15161c、白 #fbf7ea、朱 #f2502a、黄 #ffc928、桃 #f7b2b4'], ['文字', 'ゴシックのいちばん太い字。題の1字は212px、説明は21px、案内は13px。題は説明の10倍'], ['役の移り変わり', '黒い半円＝フライパン→舟→ふくろうの体。白と黄の丸＝目玉焼き→太陽と浮き→目。黒い帯＝柄→帆柱→枝。白い三角＝カーテン→帆→もみの木。白い帯＝棚→波→木のみき。桃の4分の1円＝朝日→雲→木の葉'], ['場所の分かる物', '朝は、こんろ（黒い三角2枚と黄の炎）・棚・カーテンで台所。夜は、もみの木・丸い葉の木・枝で森'], ['動き', '2.6秒と9秒に、1枚1.05秒で動く。大きい紙から順に0.085秒ずつ遅らせ、まっすぐでなく、少し曲がった道を通る'], ['紙らしさ', '切り口をわずかにゆらし、白い切り口と繊維を入れる。動く間は1.03倍に大きくし、影を離す'], ['着いた後', '卵がはね、こんろの炎がゆれる・舟が4.5度ゆれる・目が左右を見る。約4秒で静かに止まる'], ['題の1字', '前の字が上から消え、紙がほぼ着いた1.2秒後に、次の字が上から現れる']],
  reduce:'夜のふくろうの1枚で止めます。ボタンを押すと、動きなしで絵が入れかわります。',
  prompt:`工作展「のこり紙の一日」の画面を作ってください。同じ14枚の色紙が、場所と向きを変えるだけで、朝・昼・夜の3枚のポスターになります。HTML・CSS・Canvas（またはSVG）だけで作ります。
・決まり：紙は足さない、消さない、切らない、大きさも色も変えない。変えてよいのは、場所・向き・重なりの順だけ。
・紙14枚：半径130pxの半円が2枚（黒・朱）、半径62pxの丸が2枚（白）、半径30pxの丸が2枚（黄）、底辺142pxの三角が2枚（黒）、130×250pxの直角三角（白）、半径112pxの4分の1の円（桃）、420×22pxの帯（黒）、300×16pxの帯（白）、半径55pxの半円（桃）、小さい三角（黄）。
・色：台紙は瑠璃色 #2b57c9。紙は黒 #15161c、白 #fbf7ea、朱 #f2502a、黄 #ffc928、桃 #f7b2b4。
・朝の絵：黒い半円のフライパンに黒い帯の柄。その下に、黒い三角2枚のこんろと、間に黄の小さい三角の炎。白と黄の丸の目玉焼きが2つ、宙に浮く。朱の半円のカップに、桃の小さい半円の持ち手、下に白い帯の棚。右上の角に、白い三角のカーテンと、その後ろの桃の朝日。
・昼の絵：黒い半円の舟に、黒い帯の帆柱。朱の半円と白い三角が帆。丸の太陽、桃の雲、黄の浮き。
・夜の絵：黒と朱の半円を縦に合わせて、ふくろうの体。目玉焼きだった白と黄の丸が、大きな目になる。黒い三角が耳、黄の三角がくちばし、黒い帯が枝。まわりは森：白い三角を立てた、もみの木。白い帯のみきに、桃の4分の1円の葉をのせた木（枝は、このみきから出る）。桃の小さい半円は月。
・画面の組み方：左の4分の1に「朝・昼・夜」の1字を212pxで置き、下に21pxの短い文と、3つの四角いボタン。右の4分の3が絵。書体はいちばん太いゴシック。
・動き：2.6秒で昼、9秒で夜に変わる。1枚1.05秒、始めと終わりをゆっくり。大きい紙から順に0.085秒ずつ遅らせ、少し曲がった道を通って回りながら着く。動く間だけ、影を離して持ち上げる。
・着いた後：朝は卵がはねて炎がゆれ、昼は舟が4.5度ゆれ、夜は目が左右を見る。約4秒で止まる。
・紙らしさ：切り口をほんの少しゆらし、細い白い切り口、短い繊維、やわらかい影を付ける。
・スマホ：上に題の1字と文、その下にボタン、いちばん下に絵。
・ボタンは本物の button と aria-pressed。動きを減らす設定では、動きなしで絵を入れかえる。
・入れない物：グラデーション、顔や模様の描き足し、紙が消えて別の紙が出る動き。`,
  code:`// 1枚の紙に、3つの置き方を持たせる：[横, 縦, 角度, 重なりの順]
const 黒い半円 = { 朝:[470, 366, -6, 5], 昼:[636, 398, -4, 7], 夜:[640, 322, 90, 4] };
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
    <div class="cap"><b>海のつづき</b><p class="two"><span>中心でそろえると、8枚の別々の絵。</span><span>水平線でそろえると、1枚の海。</span><span class="m">もとの景色の順に、並べかえる。</span></p></div>
    ${seg('絵の掛け方', ['額の中心でそろえる', '水平線でそろえる'])}
    <p class="date">入江の小さな美術館　<span>4月3日〜6月27日　月曜休み</span></p>
    <p class="mx-u-layout-sr" aria-live="polite"></p>`, (S) => {
    const { g, w, h, nar, dpr } = S, D = max(1.25, dpr), PW = 902, PH = 420, H = 226, Z = nar ? .84 : (w - 66) / PW, ZF = (w - 26) / (PW + 18), WW = nar ? PW * Z + 40 : w, OX = nar ? 20 : (w - PW * Z) / 2, OY = nar ? 96 : 34, LY = OY + H * Z, sr = S.$('.mx-u-layout-sr'), two = S.$$('.two span:not(.m)'), midT = S.$('.two .m');
    /* 景色を、短い筆のあとで描く。色は場所から決め、筆ごとに少しずらす */
    const hex = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mixc = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), ramp = (l) => { const q = l.map(([t, c]) => [t, hex(c)]); return (t) => { for (let i = 1; i < q.length; i++) if (t <= q[i][0]) return mixc(q[i - 1][1], q[i][1], inv(q[i - 1][0], q[i][0], t)); return q[q.length - 1][1]; }; };
    const SX = 541, SY = H - 44, sky = ramp([[0, '#3f7d92'], [.35, '#86b3b8'], [.62, '#e9d3ac'], [.84, '#f7b984'], [1, '#ee9170']]), sea = ramp([[0, '#d9a184'], [.06, '#6f9c9e'], [.3, '#2f7486'], [.7, '#1c5468'], [1, '#123c50']]);
    const cliff = (x) => x > 276 ? -1 : 128 * pow(clamp(1 - x / 274), .62) * (1 + .1 * noise(x * .03)) + 9 * noise(x * .09, 4), isle = (x) => 46 * sm(655, 745, x) * (1 - .5 * sm(790, 902, x)) + 5 * noise(x * .07, 9);
    const col = (x, y, r) => {
      if (y < H){ const up = H - y, d = hypot(x - SX, y - SY); if (up < cliff(x)){ const k = clamp(up / 120 + .35 * noise(x * .05, y * .05)); return mixc(mixc(hex('#24453f'), hex('#6f8a4c'), k), hex('#e2a765'), sm(.25, .75, noise(x * .035 + 3, y * .09) * .8 + .35 * k)); } if (up < isle(x)) return mixc(hex('#4f7a8d'), hex('#c98f86'), up / 60 + .1 * r());
        let c = sky(y / H); const n = fbm(x * .008 + 2, y * .034, 0, 4), cl = sm(.02, .3, n) * sm(0, .2, y / H + .2); c = mixc(c, mixc(hex('#fff1d6'), hex('#d97f6d'), sm(-.02, .22, fbm(x * .008 + 2, (y - 9) * .034, 0, 4) - n + .1)), cl * .85); c = mixc(c, hex('#ffe2a4'), exp(-d / 62) * .8); return c; }
      const t = (y - H) / (PH - H); let c = sea(clamp(t)); const n = noise(x * .02, y * .16) + .5 * noise(x * .06, y * .4, 3); c = mixc(c, hex('#8fc3bd'), clamp(n * .55) * (1 - t * .4)); c = mixc(c, hex('#0d3347'), clamp(-n * .45)); const sp = 10 + (y - H) * .42, k = exp(-pow((x - SX) / sp, 2)); if (r() < k * .85) c = mixc(c, hex('#ffd896'), .5 + .5 * r()); if (y - H < 40 && x < 276) c = mixc(c, hex('#1d4a4c'), .55 * sm(276, 140, x) * (1 - (y - H) / 40)); return c; };
    const pan = sheet(PW, PH, D * Z, (c) => { const r = rng(12); c.lineCap = 'round'; for (let y = 0; y < PH; y += 4) for (let x = 0; x < PW; x += 8){ c.fillStyle = `rgb(${col(x + 4, y + 2, r).map(round).join()})`; c.fillRect(x, y, 8.5, 4.5); } for (const [n, len, wd] of [[2600, 30, 11], [7600, 17, 5.2], [6200, 10, 2.6]]) for (let i = 0; i < n; i++){ const x = r() * PW, y = r() * PH, q = col(x, y, r), j = (r() - .5) * 26, land = y < H && H - y < cliff(x), a = land ? -.9 + r() * .7 : y > H ? (r() - .5) * .16 : .5 * noise(x * .01, y * .02) + (r() - .5) * .3, l = len * (.6 + r() * .8) * (land ? .5 : 1); if (y < H && y + wd * .5 > H) continue; c.strokeStyle = `rgba(${q.map(v => round(clamp(v + j, 0, 255))).join()},.92)`; c.lineWidth = wd * (.7 + r() * .6); c.beginPath(); c.moveTo(x - cos(a) * l / 2, y - sin(a) * l / 2); c.lineTo(x + cos(a) * l / 2, y + sin(a) * l / 2); c.stroke(); }
      c.fillStyle = '#fff4cf'; c.beginPath(); c.arc(SX, SY, 21, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,214,140,.9)'; c.lineWidth = 3; for (let i = 0; i < 3; i++){ c.beginPath(); c.arc(SX, SY, 22 + i, i, i + 2.4); c.stroke(); }
      // 水平線は、はっきり1本
      c.fillStyle = 'rgba(38,92,106,.75)'; c.fillRect(250, H - 1, PW, 2.2);
      // 町の家：白い壁と、朱と灰の屋根
      for (let i = 0; i < 30; i++){ const x = 8 + r() * 176, top = cliff(x), y = H - 4 - r() * min(62, top * .6), s = 9 + r() * 8; c.fillStyle = ['#f7ead2', '#efd7b6', '#dfc6a8'][i % 3]; c.fillRect(x, y - s * .8, s, s * .8); c.fillStyle = ['#c9543b', '#a8432f', '#5e6f73'][i % 3]; c.beginPath(); c.moveTo(x - 1.5, y - s * .8); c.lineTo(x + s * .5, y - s * 1.35); c.lineTo(x + s + 1.5, y - s * .8); c.fill(); c.fillStyle = 'rgba(40,50,52,.8)'; c.fillRect(x + s * .35, y - s * .5, 2, 3); }
      // 前の松
      c.save(); c.translate(-20, 0); c.strokeStyle = '#2b2a24'; c.lineWidth = 7; c.beginPath(); c.moveTo(212, PH); c.quadraticCurveTo(196, 300, 222, 210); c.quadraticCurveTo(238, 150, 216, 96); c.stroke(); c.lineWidth = 4; for (const [a, b, e, f] of [[222, 208, 262, 172], [226, 178, 180, 150], [224, 132, 254, 104]]){ c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + e) / 2, b, e, f); c.stroke(); } for (const [x, y, s] of [[262, 166, 26], [240, 158, 18], [178, 144, 26], [200, 134, 17], [254, 98, 22], [218, 84, 28], [196, 92, 16]]) for (let i = 0; i < 46; i++){ const a = r() * TAU, q = sqrt(r()) * s; c.strokeStyle = ['#1f3d33', '#2f5a42', '#4d7a4c', '#88a058'][floor(r() * 3.3)]; c.lineWidth = 2.2; const X = x + cos(a) * q, Y = y + sin(a) * q * .5; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + (r() - .5) * 11, Y - 4 - r() * 6); c.stroke(); } c.restore();
      // かもめと、赤い浮き
      c.strokeStyle = '#fffaf0'; c.lineWidth = 3.4; for (const [x, y, s] of [[311, 78, 16], [328, 52, 11], [299, 112, 9]]){ c.beginPath(); c.moveTo(x - s, y - s * .3); c.quadraticCurveTo(x - s * .4, y - s * .75, x, y); c.quadraticCurveTo(x + s * .5, y - s * .8, x + s, y - s * .42); c.stroke(); }
      c.save(); c.translate(869, 316); c.rotate(.16); c.fillStyle = '#d2412c'; c.beginPath(); c.moveTo(-15, 8); c.lineTo(-6, -26); c.lineTo(6, -26); c.lineTo(15, 8); c.fill(); c.fillStyle = '#f8ead2'; c.fillRect(-10, -13, 20, 7); c.fillStyle = '#7c2418'; c.fillRect(-2, -36, 4, 10); c.fillStyle = 'rgba(12,45,60,.85)'; c.fillRect(-24, 8, 48, 4); c.fillStyle = 'rgba(210,65,44,.45)'; c.fillRect(-13, 14, 24, 3); c.fillRect(-8, 20, 18, 3); c.restore(); });
    /* 額：[切りぬく場所 x, y, 幅, 高さ, ふちの種類, はじめの列の順, はじめの中心の高さのずれ] */
    const FR = [[0, 104, 104, 172, 0], [134, 44, 116, 304, 1], [280, 22, 66, 232, 2], [376, 172, 62, 118, 0], [468, 84, 146, 268, 3], [644, 136, 64, 206, 1], [738, 116, 68, 134, 2], [836, 192, 66, 162, 0]], M = 9;   // どの切りぬきも、水平線（H）をまたぐ
    // はじめの掛け方：左右の順番を入れかえ、額の中心を H の高さにそろえる。LANE は、横に動く途中の上下のよけ方（小さい額だけがよける）
    const COLS = [[2], [0], [1], [4], [5], [3], [7], [6]], LANE = [0, 0, -64, 92, 0, 0, -76, 70], CWID = COLS.map(c => max(...c.map(i => FR[i][2]))), tot = CWID.reduce((a, b) => a + b), gap = (PW - tot) / (COLS.length - 1), home = [];
    { let x = 0; COLS.forEach((c, j) => { const hs = c.map(i => FR[i][3]), T = hs.reduce((a, b) => a + b) + (c.length - 1) * 40; let y = H - 8 - T / 2; c.forEach((i) => { home[i] = [x + (CWID[j] - FR[i][2]) / 2, y]; y += FR[i][3] + 40; }); x += CWID[j] + gap; }); }
    const KIND = [['#d8b98a', '#b8935f', '#ecd6ad'], ['#5a3a28', '#3d2518', '#7b5439'], ['#f3efe6', '#d3cbbd', '#ffffff'], ['#c79a4b', '#94692a', '#ecca82']];
    const F = FR.map(([x, y, fw, fh, k], i) => { const W = fw + M * 2, HH = fh + M * 2, [c0, c1, c2] = KIND[k];
      const rim = sheet(W * Z, HH * Z, D, (c) => { c.scale(Z, Z); const tr = (p, f) => { c.fillStyle = f; c.beginPath(); p.forEach(([a, b], n) => n ? c.lineTo(a, b) : c.moveTo(a, b)); c.fill(); }; tr([[0, 0], [W, 0], [W - M, M], [M, M]], c2); tr([[0, 0], [M, M], [M, HH - M], [0, HH]], c0); tr([[W, 0], [W, HH], [W - M, HH - M], [W - M, M]], c0); tr([[0, HH], [M, HH - M], [W - M, HH - M], [W, HH]], c1); c.strokeStyle = 'rgba(30,12,6,.45)'; c.lineWidth = 1; c.strokeRect(M - .5, M - .5, fw + 1, fh + 1); c.strokeStyle = 'rgba(255,255,255,.35)'; c.strokeRect(3.5, 3.5, W - 7, HH - 7); const q = c.createLinearGradient(0, M, 0, M + 13); q.addColorStop(0, 'rgba(20,10,8,.5)'); q.addColorStop(1, 'rgba(20,10,8,0)'); c.fillStyle = q; c.fillRect(M, M, fw, 13); const q2 = c.createLinearGradient(M, 0, M + 8, 0); q2.addColorStop(0, 'rgba(20,10,8,.32)'); q2.addColorStop(1, 'rgba(20,10,8,0)'); c.fillStyle = q2; c.fillRect(M, M, 8, fh); });
      const sh = sheet((W + 60) * Z, (HH + 70) * Z, 1, (c) => { c.scale(Z, Z); c.shadowColor = 'rgba(48,12,6,.62)'; c.shadowBlur = 17 * Z; c.shadowOffsetX = 4000; c.shadowOffsetY = 15 * Z; c.fillStyle = '#000'; c.fillRect(30 - 4000 / Z, 26, W, HH); });
      return { i, x, y, fw, fh, W, HH, rim, sh, X:new Mv([home[i][0]]), Y:new Mv([home[i][1]]) }; });
    const wall = sheet(w, h, 1, (c) => { c.fillStyle = '#a65545'; c.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < w * h / 26; i++){ c.fillStyle = r() < .5 ? `rgba(255,220,190,${r() * .06})` : `rgba(60,10,0,${r() * .07})`; c.fillRect(r() * w, r() * h, 2 + r() * 5, 1 + r() * 2); } for (let i = 0; i < (nar ? 2 : 4); i++){ const x = w * (i + .5) / (nar ? 2 : 4), q = nar ? c.createRadialGradient(x, h * .5, 20, x, h * .5, h * .36) : c.createRadialGradient(x, -40, 20, x, 60, h * .78); q.addColorStop(0, 'rgba(255,222,180,.3)'); q.addColorStop(1, 'rgba(255,222,180,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); } const q = c.createLinearGradient(0, h * .55, 0, h); q.addColorStop(0, 'rgba(60,14,10,0)'); q.addColorStop(1, 'rgba(60,14,10,.38)'); c.fillStyle = q; c.fillRect(0, 0, w, h); });
    // スマホの中間の大きさ：高さをそろえる間、赤い線の先を追って近づく
    const ZM = nar ? .5 : 1, txM = (x) => clamp(w / 2 - x * ZM, w - 13 - (PW + 9) * ZM, 13 + 9 * ZM);
    let p = 9, boat = -40, bt = 0, cam = 0, near = 0, laser = 0, hold = 0, dragX = null;
    const T1 = 1.35, YS = (i) => 2.35 + (F[i].x / PW) * 1.2;
    S.go = (i) => { p = 0; F.forEach((f) => { if (i){ f.X.go([f.x], .1 + (f.x / PW) * .8, T1, ease.inOutCubic); f.Y.go([f.y], YS(f.i), .6, (t) => ease.outBack(t, 1.1)); } else { f.X.go([home[f.i][0]], .5 + (home[f.i][0] / PW) * .8, T1, ease.inOutCubic); f.Y.go([home[f.i][1]], .1, .6, ease.inOutCubic); } }); if (i && boat > 500){ boat = -40; bt = 0; } };
    S.say = (i) => { sr.textContent = two[i].textContent; };
    S.tick = (dt, T) => { p += dt; F.forEach(f => { f.X.step(dt); f.Y.step(dt); });
      if (S.cur && p > 4.5){ bt += dt; boat = -40 + (SX - 34 + 40) * ease.inOutSine(clamp(bt / 9)); }
      // スマホ：はじめと終わりは8枚の全景、間は近づいて舟を追う
      if (nar){ const a = S.ptr; near = clamp(near + dt / 1.1 * (hold > 0 || (S.cur && p > 4.9 && bt < 10) ? 1 : -1)); if (a.down && a.over){ if (dragX != null) cam -= (a.px - dragX); dragX = a.px; hold = 4; } else { dragX = null; hold -= dt; if (hold < 0) cam = damp(cam, OX + max(boat, 0) * Z - w * .34, near > 0 ? 2.6 : 99, dt); } cam = clamp(cam, 0, WW - w); } };
    if (nar) S.box.style.touchAction = 'pan-y';
    const drawBoat = (t) => { const x = boat, y = H + 46, s = .92 + .02 * sin(t); g.save(); g.translate(x, y + 1.6 * sin(t * 1.7)); g.rotate(-.05 + .025 * sin(t * 1.3)); g.scale(s, s); g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(3, -92); g.quadraticCurveTo(44, -46, 38, -13); g.lineTo(3, -11); g.fill(); g.fillStyle = '#f3c79a'; g.beginPath(); g.moveTo(-2, -82); g.quadraticCurveTo(-24, -36, -28, -13); g.lineTo(-2, -11); g.fill(); g.fillStyle = '#4a2a1c'; g.fillRect(-1, -96, 3, 92); g.beginPath(); g.moveTo(-34, -8); g.lineTo(44, -8); g.quadraticCurveTo(34, 9, 18, 9); g.lineTo(-20, 9); g.quadraticCurveTo(-30, 5, -34, -8); g.fill(); g.fillStyle = '#d2412c'; g.fillRect(-32, -8, 74, 3.4); g.restore(); g.fillStyle = 'rgba(255,248,232,.5)'; for (let i = 0; i < 6; i++){ const l = 46 - i * 6 + 5 * sin(t * 2 + i * 2); g.fillRect(x - l * .4 + 3 * sin(t * 1.6 + i), y + 13 + i * 6, l, 2); } g.fillStyle = 'rgba(255,250,238,.75)'; g.fillRect(x - 78, y + 7, 44, 1.8); g.fillRect(x - 100, y + 12, 50, 1.4); };
    S.draw = (T) => {
      const e = nar ? ease.inOutCubic(near) : 1, zm = nar && S.cur && p < 9 ? ease.inOutSine(clamp((p - 1.5) / .75)) * (1 - sm(6.5, 7.5, p)) : 0, zz = lerp(lerp(ZF, ZM, zm), Z, e), tx = nar ? lerp(lerp(13 + 9 * ZF, txM(PW * ease.inOutSine(clamp((p - 2.3) / 1.7))), zm), OX - cam, e) : OX, ty = OY + H * (Z - zz);
      g.drawImage(wall, 0, 0, w, h); g.save(); g.translate(tx, ty); g.scale(zz, zz);
      const L = F.map(f => { const k = f.X.k, up = k > 0 && k < 1 ? sin(PI * k) : 0; return [f, up]; }).sort((a, b) => a[1] - b[1]);
      for (const [f, up] of L){ const x = f.X.v[0], y = f.Y.v[0] + LANE[f.i] * up; g.globalAlpha = 1 - up * .35; g.drawImage(f.sh, x - M - 30 + up * 8, y - M - 26 + up * 13, f.W + 60, f.HH + 70); g.globalAlpha = 1; const s = 1 + up * .035; g.save(); g.translate(x + f.fw / 2, y + f.fh / 2); g.scale(s, s); g.translate(-f.fw / 2, -f.fh / 2);
        const q = D * Z; g.drawImage(pan, f.x * q, f.y * q, f.fw * q, f.fh * q, 0, 0, f.fw, f.fh);
        if (boat > f.x - 90 && boat < f.x + f.fw + 110){ g.save(); g.beginPath(); g.rect(0, 0, f.fw, f.fh); g.clip(); g.translate(-f.x, -f.y); drawBoat(T); g.restore(); }
        g.drawImage(f.rim, -M, -M, f.W, f.HH); g.restore(); }
      // 赤い光の線：左から右へ引かれ、全部そろうと消える
      const a = S.cur ? pr(p, 1.95, .5, ease.inOutCubic) : 0, o = S.cur ? 1 - sm(4.25, 4.8, p) : 0; if (a > 0 && o > 0){ const x0 = -tx / zz, x1 = x0 + (w / zz) * a; g.globalAlpha = o * .35; g.fillStyle = '#ff2a12'; g.fillRect(x0, H - 4, x1 - x0, 8); g.globalAlpha = o; g.fillStyle = '#ff5a3c'; g.fillRect(x0, H - 1.1, x1 - x0, 2.4); g.fillStyle = '#fff'; if (a < 1) g.fillRect(x1 - 5, H - 2, 6, 4); }
      g.restore(); g.globalAlpha = 1;
      midT.style.opacity = S.cur && p < 8 ? sm(.35, .7, p) * (1 - sm(3.8, 4.1, p)) : 0; const f = pr(p, S.cur ? 4.2 : .7, .5), old = p < 8 ? clamp(1 - p / .4) : 0; two.forEach((e, i) => { e.style.opacity = i === S.cur ? (p > 8 ? 1 : f) : S.n || S.user ? old : 0; });
    };
  }, { seq:[[1.8, 1]], still:18 }),
};
Object.assign(IT.wall, {
  recipe:[['画面', '上の7割が絵の壁、下の3割に題（54px）と説明、右下に切りかえと会期。左右の余白は36px'], ['絵', '幅902・高さ420の夕方の海を、約16,000本の短い筆のあとで1枚だけ描く。水平線は上から54%の高さ。その絵を8か所切りぬいて額に入れる'], ['額', '大きさのちがう8枚。どれも、切りぬきの中に水平線を入れる。白木・こげ茶・白・金の4種類で、ふちの幅9px、額どうしのすき間12px。すき間の分の景色は、見えないまま残す'], ['色', '壁の赤茶 #a65545、文字の生成り #fff1e2、海の青緑、夕日の橙。壁を海の反対の色にして、絵を浮き立たせる'], ['順番をかえる', '1.8秒から、1枚1.35秒で左右に動く。左の絵ほど先に着く。入れかえは近くの2〜3枚の中だけにし、小さい額は上か下へ64〜92pxよけて通るので、中央に積み重ならない。この間の説明は「もとの景色の順に、並べかえる。」'], ['高さをそろえる', '赤い光の線が0.5秒で壁を横切り、左の絵から順に0.6秒で、絵の中の水平線を線に合わせる。少しだけ行き過ぎてもどる'], ['つながりを見せる', 'そろったら線を消し、9秒かけて舟が左の端から夕日の前まで進む。額のすき間では見えず、次の額に現れる'], ['スマホ', '並べかえている間は、8枚の全景を見せる。高さをそろえる間は0.5倍に近づき、赤い線の先を追う。そろったら0.84倍まで近づいて舟を追い、舟が夕日に着いたら、また全景へ引く。指で左右に動かすと近づく']],
  reduce:'水平線がそろい、舟が夕日の前にいる1枚で止めます。ボタンを押すと、動きなしで掛けかわります。',
  prompt:`小さな美術館の展覧会「海のつづき」の案内画面を作ってください。壁に掛かった8枚の絵の、そろえる線を変えると、別々の絵が1つの海の景色につながります。HTML・CSS・Canvas だけで作り、画像ファイルは使いません。
・元の絵：幅902px・高さ420pxの夕方の海を1枚描く。左に家の並ぶ岬と松、右に島、中央より右に低い太陽、上にかもめ、右下に赤い浮き。油絵のように、長さ10〜30pxの短い筆のあとを約16,000本重ねる。水平線は、はっきり1本にする。
・8枚の絵：この1枚から、大きさのちがう8か所を、左から右へ1列に切りぬき、幅9pxの額（白木・こげ茶・白・金）に入れる。8枚とも、切りぬきの中に必ず水平線が入るようにする（高さは、額ごとに上・中・下とばらばら）。額のすき間の景色は捨てずに「見えないだけ」にする。内側の上と左に細い影、壁に落ちる影を付ける。
・画面の組み方：上の7割が壁、下の3割に題と案内。題は細い明朝で54px、字間を広く。説明は16px、会期は13px。右下に「額の中心でそろえる／水平線でそろえる」の2つのボタン。
・色：壁は赤茶 #a65545（上から照らして少し明るく）、文字は生成り #fff1e2。壁の色は、海の青緑の反対の色にする。
・はじめの並び：近くの2〜3枚の中で左右の順番を入れかえ、額の中心を同じ高さにそろえる。説明は「中心でそろえると、8枚の別々の絵。」
・動き1（1.8秒から）：絵が左右にすべって、元の景色の順番になる。1枚1.35秒、左の絵から先に着く。動く間は影を離して、少し大きくする。小さい額は上か下へよけて通り、額が中央に積み重ならないようにする。この間の説明は「もとの景色の順に、並べかえる。」
・動き2：赤い細い光の線が、水平線の高さを左から右へ0.5秒で横切る。左の絵から順に、絵の中の水平線が線に重なるまで上下に動く。1枚0.6秒で、ほんの少し行き過ぎてもどる。
・動き3：線が消え、説明が「水平線でそろえると、1枚の海。」に変わる。白い帆の舟が、9秒かけて左の額から夕日の額へ進む。額のすき間では見えなくなり、次の額に続きが現れる。
・スマホ：並べかえの間は、壁を引いて8枚の全景を見せる。高さを合わせる間は約0.5倍まで近づき、赤い線の先を左から右へ追う。そろったら、もっと近づいて舟を追い、最後はまた全景へ引く。指で左右に動かせるようにする。題は上、ボタンは下に縦に2つ。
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
    const BX = nar ? 14 : 336, BY = nar ? 276 : 38, BW = nar ? w - 28 : w - 336 - 32, BH = nar ? h - 276 - 16 : h - 76, RIM = nar ? 9 : 14, WALL = nar ? 6 : 9, IX = BX + RIM, IY = BY + RIM, IW = BW - RIM * 2, IH = BH - RIM * 2;
    const TX = [['折詰', '六つの品を、ひと箱に。\n見たい品を、選んでください。'], ['ごはん', '梅ごはん\n固めに炊いて、まん中に梅干し。'], ['黒豆', '丹念に煮た黒豆\n三日かけて、つやよく煮ました。'], ['鮭', '塩鮭の焼きもの\n皮はぱりっと、身はしっとり。'], ['卵焼き', 'だし巻きの卵焼き\nだしを多めに、七回巻きます。'], ['煮しめ', '根菜としいたけの煮しめ\n五つの具を、別々の鍋で。'], ['いんげん', 'いんげんのごま和え\n歯ごたえが残る、一分半ゆで。']];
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
    let p = 9, from = 0; const show = (i) => { kan.textContent = TX[i][0]; kan.dataset.n = TX[i][0].length; const [a, b] = TX[i][1].split('\n'); txt.innerHTML = `<b>${a}</b>` + b.split(/(?<=、)/).map(s => `<span>${s}</span>`).join(''); }; show(0);
    S.go = (i, q) => { p = 0; from = q; M.go(want(i), .12, 1.15, ease.inOutCubic); big.forEach((b, k) => b.go([k + 1 === i ? 1 : 0], .12, 1.15, ease.inOutCubic)); S.sw = false; };
    S.tick = (dt) => { p += dt; if (!S.sw && p > .42 && p < 5){ S.sw = true; show(S.cur); } M.step(dt); big.forEach(b => b.step(dt));
      CELL.forEach((c, i) => { const [, , cw, ch] = c.R = rect(i), b = big[i].v[0]; wide = sm(1.35, 2.1, cw / ch), long = i === 2 || i === 5; c.s = clamp(sqrt(cw * ch) / (c.ref * U), .66, 1.3); if (long) c.s = max(.46, min(c.s, lerp(cw, i === 5 ? ch : cw, wide) * 1.04 / c.it[0].s.w));
        if (i === 3) c.s = min(c.s, cw / (c.it[0].s.w * 1.3));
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
  recipe:[['画面', '左の3分の1に品の名前、右の3分の2に黒塗りの箱。スマホは、上に名前と品の一覧、下に箱'], ['格子', '縦3列×上下2段の6マス。はじめの列の幅は36%・33%・31%、上の段の高さは70%・52%・60%'], ['主役の時', '選んだ列が55%、ほかの2列は22.5%ずつ。選んだマスは、その列の高さの約75%をとる'], ['文字', '品の名前は、切らずに太い明朝の縦書きで大きく（2字まで150px、3字112px、4字86px）。その右に、くわしい名前18pxと説明14px。スマホでは横書き62px'], ['色', '地は若草 #c6d59b、箱は黒、箱の中は朱塗り #8b2114。ほかの色は食べ物だけ'], ['仕切り', '厚さ9px。1.15秒で、始めと終わりをゆっくりすべる。左と上に影を落とし、板の高さを見せる'], ['おかずの寄り方', '数は変えない。場所がせまいと重なり、広いと離れる。横に低い場所では、横1列に寝る。仕切りより少し遅れて着く'], ['順番', '1.6秒に鮭、5.6秒に煮しめ、9.6秒に卵焼き。箱の中の品か、下の品書きを押しても選べる'], ['名前の入れかえ', '動き始めて0.42秒で前の名前が消え、次の名前が左から40px動いて出る']],
  reduce:'鮭が主役の1枚で止めます。品を選ぶと、動きなしで仕切りの場所が変わります。',
  prompt:`弁当の店「ひよし屋」の、折詰を紹介する画面を作ってください。真上から見た箱の仕切りがすべって、選んだおかずに場所をゆずります。HTML・CSS・Canvas だけで作り、画像ファイルは使いません。
・主役：黒塗りの折詰1つ。中は朱塗りで、6つのおかずが入る（梅ごはん・黒豆・鮭の切り身3つ・卵焼き6切れ・煮しめ・いんげんのごま和え）。本物らしく描く：鮭は白い脂のすじと焼き目と銀色の皮、卵焼きは巻いた線、黒豆は小さな光、れんこんは穴。1つずつに、右下へ落ちる影を付ける。
・画面の組み方：左の3分の1に文字、右の3分の2に箱。左は上から、店の名前（20px）と値段（14px）、選んだ品の名前（太い明朝の縦書き。「鮭」「黒豆」は150px、「煮しめ」「卵焼き」は112px、「いんげん」は86px）、その右にくわしい名前（18px）と説明（14px）、下にボタンを7つ（「六品」と、6品の名前）。はじめは「六品」を選んだ形（大きい文字だけは「折詰」）で、6品をどれも大きくせずに見せる。大きい名前とボタンの名前は、同じ言葉にする。
・色：地は若草色 #c6d59b、文字は墨 #1d1a12、箱は黒、中は #8b2114。ほかの色は食べ物だけにする。
・格子：縦3列×上下2段。はじめの列の幅は36%・33%・31%。1つ選ぶと、その列が55%、ほかは22.5%ずつになり、選んだマスは列の高さの約75%をとる。箱の外の大きさは変えない。
・動き：厚さ9pxの仕切りの板が、1.15秒ですべる（始めと終わりをゆっくり）。おかずは消さず、数も変えず、せまい所では重なって寄り、広い所では離れて大きく見える。仕切りより少し遅れて着く。
・大きい名前は、動き始めの0.42秒で消え、次の名前が左から40px動いて出る。
・順番：1.6秒に鮭、5.6秒に煮しめ、9.6秒に卵焼きを自動で主役にする。だれかが選んだら、自動は止める。
・操作：下の品の名前（本物の button、aria-pressed つき）と、箱の中の品のどちらを押しても選べる。説明は読み上げで伝える。
・スマホ：上に名前（横書き62px）と説明、次に品の名前、下に縦長の箱。同じ決まりで動かす。
・動きを減らす設定では、仕切りの場所だけを入れかえる。
・入れない物：角の丸いカード、おかずが消えて別の画面に出る動き、暗い背景。`,
  code:`/* 箱の大きさは同じまま、列と段の割合だけを変える */
.箱   { display:grid; grid-template-columns:36fr 33fr 31fr; transition:grid-template-columns 1.15s cubic-bezier(.65, 0, .35, 1); }
.箱.鮭 { grid-template-columns:22.5fr 55fr 22.5fr; }
/* 中のおかずは、マスの幅と高さに対する割合で置く。せまくなると、自然に重なる */
.切り身 { position:absolute; left:calc(50% + var(--u) * 1%); top:calc(50% + var(--v) * 1%); translate:-50% -50%; }`,
});

/* ---------- 折りたたみ新聞 ---------- 紙面は3枚の本物の面。右の1面から左へ開く。下の絵は3面を通して1本につながっている */
const PRESS = { body:['道を広げる工事で、駅舎は取りこわされる予定だった。「どかせばいい」。3年前、駅前のパン屋のひと言が始まりだ。', '床下に鉄のはりを入れ、24台のジャッキで持ち上げる。重さは62トン。1分に16センチ、歩くよりずっとおそい。', '正午、駅舎は新しい土台に下りた。改札の時計は止まらずに、12時を指していた。'] };
// 駅舎は、矢印と「48m」の下を通れる高さにする
const pressSt = (x) => `translate(${x.toFixed(1)} 0) translate(100 116) scale(.82) translate(-100 -116)`;
const pressArt = (u) => { let s = ''; const I = '#1b1918', R = '#d8391f'; for (let x = -10; x < 880; x += 17) s += `<path d="M${x} 126h9v5h-9z" fill="${I}"/>`; let win = ''; for (const x of [18, 46, 128, 156]) win += `<path d="M${x} 56h22v26h-22z" fill="#dedacd"/><path d="M${x + 11} 56v26M${x} 69h22" stroke="${I}" stroke-width="2"/>`; let bd = ''; for (let y = 88; y < 104; y += 5) bd += `<path d="M10 ${y}H190" stroke="#dedacd" stroke-width="1" opacity=".5"/>`;
  return `<svg viewBox="0 0 870 140" aria-hidden="true"><defs><pattern id="${u}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="2.5" cy="2.5" r="1.25" fill="${I}"/></pattern></defs><g class="far"><path d="M0 116V-20C50 -44 84 -96 128 -84C176 -70 196 -24 250 -30C318 -40 350 -128 408 -118C462 -108 480 -40 540 -34C610 -28 640 -98 700 -92C760 -84 800 -36 870 -52V116Z" fill="url(#${u})" opacity=".3"/><path d="M40 -140H190M80 -128H236M640 -150H800M690 -138H846" stroke="${I}" stroke-width="5" opacity=".55"/></g><circle class="sun" cx="626" cy="40" r="19" fill="${R}"/>
  <path d="M0 116V74C60 40 120 52 176 72C240 30 330 14 420 58C480 40 520 44 566 66C640 22 730 20 790 52C830 40 850 44 870 50V116Z" fill="url(#${u})" opacity=".55"/><path d="M0 120H870M0 125H870" stroke="${I}" stroke-width="2.4"/>${s}
  <path transform="${pressSt(43)}" d="M3 116V54H-7L19 24H181L207 54H197V116Z" fill="#dedacd" fill-opacity=".72" stroke="${R}" stroke-width="3" stroke-dasharray="9 6"/><path transform="${pressSt(657)}" d="M3 116V54H-7L19 24H181L207 54H197V116Z" class="old" fill="none" stroke="${I}" stroke-width="2" stroke-dasharray="3 6"/>
  <path d="M576 17H286M286 17l14-8M286 17l14 8" stroke="${R}" stroke-width="4.5" fill="none"/><g class="km"><path d="M404 5h68v24h-68z" fill="#dedacd"/><text x="438" y="26" text-anchor="middle" font-size="25" font-weight="900" fill="${I}">48m</text></g>
  <g class="st"><path d="M-4 109H204V116H-4z" fill="${R}"/><path d="M4 48H196V110H4z" fill="${I}"/><path d="M-10 52L18 18H182L210 52Z" fill="${I}"/><path d="M26 24H174M18 33H182M10 42H190" stroke="#dedacd" stroke-width="1.4" opacity=".7"/><path d="M70 50L100 12L130 50Z" fill="${I}" stroke="#dedacd" stroke-width="2.5"/><circle cx="100" cy="37" r="9" fill="#dedacd"/><path d="M100 31V37" stroke="${R}" stroke-width="2.4"/>${win}<path d="M78 62h44v48h-44z" fill="#dedacd"/><path d="M100 62v48M78 80h44" stroke="${I}" stroke-width="2"/>${bd.replace(/M10/g, 'M10').replace(/H190/g, 'H74')}</g></svg>`; };
IT.news = { name:'たたんだ新聞を開くたび、3秒・30秒・3分の紙面になる', en:'Newspaper That Unfolds in Three Depths', h:580, wide:true, tags:['新聞', '縦書き', '折りたたみ', '立体の動き'],
  desc:'木造の駅舎を、こわさずに48メートル動かした日の新聞。1面だけなら見出し、2面まで開くと何が起きたか、ぜんぶ開くとくわしい話が読めます。どこで止めても、1つの紙面として読み終われます。下の絵は折り目を越えてつながっていて、ぜんぶ開くと、駅舎が線路の上を新しい場所まで動きます。スマホでは、絵を1面の下の帯1本にまとめ、開くたびに引いて見せます。長い記事の入口、特集ページ、報告書のまとめに。',
  init:(el) => { const id = 'nw' + Math.random().toString(36).slice(2, 8); return lay(el, 'news', `
    <p class="mx-u-layout-sr" aria-live="polite"></p>
    <div class="big" aria-hidden="true"><b>3</b><b>0</b><i>秒</i><i>分</i></div><p class="cap"></p>
    <div class="pp"><section class="pg a"><p class="mast"><b>谷の新聞</b><span>11月9日　号外</span></p><p class="hl">駅舎、<br>歩く。</p><div class="art">${pressArt(id + 'a')}</div><u class="sh"></u></section>
      <div class="hb"><section class="pg b"><p class="mast"><span>2面　できごと</span></p><div class="vt"><p class="sub">築<s>96</s>年の駅舎を、<br><s>48</s>メートル動かした</p><p class="lead">水野原駅の木造駅舎が9日、線路ぞいの広場へ引っこした。建物を持ち上げ、レールにのせて押す「曳家（ひきや）」で、朝7時から5時間かけて動かした。</p></div><div class="art">${pressArt(id + 'b')}</div><u class="sh"></u></section>
        <div class="hc"><section class="pg c"><p class="mast"><span>3面　くわしい話</span></p><div class="vt"><p class="kick">パン屋の、ひと言から</p>${PRESS.body.map(t => `<p class="body">${t.replace(/(\d\d)/g, '<s>$1</s>')}</p>`).join('')}</div><div class="art">${pressArt(id + 'c')}</div><u class="sh"></u></section></div></div></div>
    ${seg('新聞の開き方', ['1面だけ', '2面まで', 'ぜんぶ開く'])}`, (S) => {
    const { g, w, h, nar, dpr } = S, hb = S.$('.hb'), hc = S.$('.hc'), sB = S.$('.b .sh'), sC = S.$('.c .sh'), st = S.$$('.st'), cap = S.$('.cap'), [d3, d0] = S.$$('.big b'), [sec, min_] = S.$$('.big i'), sr = S.$('[aria-live]'), AX = nar ? 'X' : 'Y', SG = nar ? 1 : -1;
    const desk = sheet(w, h, dpr, (q) => { const l = q.createRadialGradient(w * .5, h * .3, 20, w * .5, h * .4, max(w, h) * .8); l.addColorStop(0, '#312c29'); l.addColorStop(1, '#171413'); q.fillStyle = l; q.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < w * h / 60; i++){ q.fillStyle = `rgba(255,230,210,${r() * .035})`; q.fillRect(r() * w, r() * h, 1.2, 1.2); } });
    const AN = [[178, 178], [0, 178], [0, 0]], hinge = new Mv(AN[0]);
    /* 時間の数字：[3のx, 上, 大きさ, 0のx, 単位のx, 単位の上, 単位の大きさ]。大きさは100pxの何倍か */
    const yA = nar ? 10 + S.$('.pp').offsetHeight : 0, yB = yA + (nar ? hb.offsetHeight : 0);
    const q = min(1, w / 286), N = nar ? [[14, yA + 56, 2.5 * q, 150 * q, 170 * q, yA + 56 + 112 * q, .96 * q], [14, yB + 52, 1.5 * q, 104 * q, 200 * q, yB + 52 + 68 * q, .62 * q], [w - 66, h - 86, .3, w - 66, w - 46, h - 81, .21]] : [[52, 88, 4.3, 300, 332, 316, 1.7], [40, 150, 2.15, 168, 42, 372, .84], [w - 192, h - 58, .5, w - 192, w - 158, h - 45, .34]], num = new Mv(N[0]);
    const CAP = ['見出しを読む', '何が起きたか、分かる', 'ぜんぶ、くわしく読む'], CP = nar ? [[16, yA + 26], [16, yB + 24], [12, h - 88]] : [[58, 62], [44, 116], [w - 118, h - 41]];
    // スマホ：絵は1面の下の帯1本だけ。開くたびに引いて、駅舎 → 矢印 → 新しい場所まで見せる
    const sv = S.$('.a .art svg'), km = S.$('.a .km'), AW = S.$('.a .art').offsetWidth, AH = S.$('.a .art').offsetHeight, VW = [286, 580, 870], view = new Mv([VW[0]]);
    let p = 99, ze = 0, zf = 0, trav = 0, held = 0;
    const setCap = (i) => { cap.textContent = CAP[i]; cap.style.left = CP[i][0] + 'px'; cap.style.top = CP[i][1] + 'px'; cap.dataset.s = i; }; setCap(0);
    S.go = (i, prev) => { p = 0; zf = ze; hinge.go(AN[i], prev === 2 && i === 0 ? 0 : 0, abs(i - prev) > 1 ? 2.2 : 1.5, ease.inOutCubic); num.go(N[i], 0, 1.1, ease.inOutCubic); view.go([VW[i]], .15, 1.5, ease.inOutCubic); held = 0; };
    S.say = (i) => { sr.textContent = ['1面。駅舎、歩く。', '2面まで開きました。', '3面まで、ぜんぶ開きました。'][i]; };
    S.tick = (dt) => { p += dt; hinge.step(dt); num.step(dt); view.step(dt); ze = lerp(zf, S.cur === 1 ? 1 : 0, clamp(p / .5)); held += dt; const to = S.cur === 2 ? clamp((held - 2.1) / 5) : 0; trav = S.cur === 2 ? to : max(0, trav - dt * 1.6); };
    S.draw = () => {
      g.drawImage(desk, 0, 0, w, h);
      let [b, c] = hinge.v; if (hinge.k < 1 && abs(hinge.a[0] - hinge.b[0]) > 9 && abs(hinge.a[1] - hinge.b[1]) > 9){ const k = hinge.k, open = hinge.b[1] < 9; const f = (x) => ease.inOutCubic(clamp(x)); b = 178 * (open ? 1 - f(k * 1.8) : f(k * 1.8 - .8)); c = 178 * (open ? 1 - f(k * 1.8 - .8) : f(k * 1.8)); }
      hb.style.visibility = b > 91 ? 'hidden' : 'visible'; hc.style.visibility = b > 91 || c > 91 ? 'hidden' : 'visible';
      hb.style.transform = `rotate${AX}(${(SG * b).toFixed(2)}deg)`; hc.style.transform = `rotate${AX}(${(SG * c).toFixed(2)}deg)`; sB.style.opacity = (sin(min(90, b) * PI / 180) * .72).toFixed(3); sC.style.opacity = (sin(min(90, b + c) * PI / 180) * .72).toFixed(3);
      const v = num.v, put = (e, x, y, s) => { e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(4)})`; }; put(d3, v[0], v[1], v[2]); put(d0, v[3], v[1], v[2]); put(sec, v[4], v[5], v[6]); put(min_, v[4], v[5], v[6]); d0.style.opacity = ze; const m = S.cur === 2 ? clamp(p / .7 - .5) : 1 - clamp(p / .5); min_.style.opacity = p > 9 ? +(S.cur === 2) : m; sec.style.opacity = p > 9 ? +(S.cur !== 2) : S.cur === 2 ? ze : (1 - m) * abs(cos(PI * num.k));
      if (nar){ const vw = view.v[0], vh = vw * AH / AW, ls = max(1, .6 * vw / AW); sv.setAttribute('viewBox', `${(870 - vw).toFixed(1)} ${(140 - vh).toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`); km.setAttribute('transform', `translate(438 28) scale(${ls.toFixed(3)}) translate(-438 -28)`); }
      if (+cap.dataset.s !== S.cur && p > .45) setCap(S.cur); cap.style.opacity = p < .45 ? 1 - clamp(p / .3) : clamp((p - .9) / .4);
      // 駅舎：少し押しては、少し止まる
      const n = 22, a = trav * n, i = floor(a), k = min(1, (i + ease.inOutSine(a - i)) / n), x = lerp(657, 44, trav >= 1 ? 1 : S.cur === 2 ? k : ease.inOutSine(trav)); for (const e of st) e.setAttribute('transform', pressSt(x));
    };
  }, { seq:[[2.6, 1], [6.8, 2]], still:18 }); },
};

Object.assign(IT.news, {
  recipe:[['画面', '黒い机の上に、幅286px・高さ490pxの紙面を右端から置く。面は3枚で、右の1面から左へ開く'], ['1面', '見出し「駅舎、歩く。」を107pxの明朝で縦に2行。空いた左側に「3秒」を430pxの数字で置く'], ['2面', '縦書きの見出し29pxと、何が起きたかを16.5pxで4行。左の空きに「30秒」を215pxで置く'], ['3面', '縦書きの本文14px、行の高さ1.72倍。開くと机が紙でうまり、「3分」は右下で50pxになる'], ['絵', '3面で1枚の絵。駅舎は1面、48mの矢印は2面、赤い点線の新しい場所は3面にある。矢印と「48m」は屋根より上に置き、駅舎はその下を通る。奥に、2重の山、雲の線、朱の太陽'], ['色', '新聞紙 #dedacd、墨 #1b1918、朱 #d8391f の3色だけ。空の山は点の集まりで灰色に見せる'], ['開く動き', '2.6秒と6.8秒に、1面ずつ1.5秒で開く。折り目を軸に178度から0度まで回す'], ['折りの影', '面が立っている間は最大72%暗くし、平らになると消す。折り目の近くは、いつも少し暗い'], ['駅舎の動き', 'ぜんぶ開いて少したったら、5秒かけて線路の上を左へ動く。22回に分けて、押しては休む'], ['スマホ', '上から下へ開く。絵は1面の下の帯1本（高さ112px）だけにし、286・580・870の幅へ1.5秒で引く。駅舎は、同じ帯の中を続けて動く']],
  reduce:'ぜんぶ開き、駅舎が新しい場所に着いた1枚で止めます。ボタンを押すと、動きなしで開き方が変わります。',
  prompt:`たたんだ新聞を1面ずつ開くと、読む深さが変わる記事の画面を作ってください。HTML・CSS・JavaScript だけで作ります。
・主役：架空の「谷の新聞」。記事は、築96年の木造駅舎を、こわさずに48メートル動かした話。
・画面：黒い机（#312c29〜#171413）の上に、幅286px・高さ490pxの紙面を3枚。右の1面だけが見えた所から始まり、左へ開く。
・1面だけの時：紙面に見出し「駅舎、歩く。」を太い明朝の縦書き107pxで2行。空いた左側に、朱色の数字「3」を430px、「秒」を170pxで置く。
・2面まで開いた時：2面に縦書きの見出し29pxと、何が起きたかを16.5pxで4行。左の空きの数字は「30秒」（215px）に変わる。
・ぜんぶ開いた時：3面に縦書きの本文14px（行の高さ1.72倍）。数字は右下の小さな「3分」になる。どこで止めても、1つの画面として完成して見えること。
・絵：紙面の下132pxは、3面を通した1枚の絵。1面に黒い駅舎、2面に「48m」の左向きの矢印、3面に赤い点線で新しい場所。矢印と「48m」は駅舎の屋根より上に置き、駅舎が下を通っても隠れないようにする。奥に2重の山と雲の線、1面の左に朱の丸い太陽。線路は端から端まで続く。山は点の集まりで灰色に見せる。
・色：新聞紙 #dedacd、墨 #1b1918、朱 #d8391f（机の上の数字は #ee5236）だけ。
・動き1：2.6秒と6.8秒に、折り目を軸にして1面ずつ1.5秒で開く（rotateY を 178度から0度へ、perspective は2400px）。立っている面は最大72%暗くする。
・動き2：数字の「3」は消さずに、大きさと場所だけを変える。0と単位だけを、同じ速さで消して入れかえる。
・動き3：ぜんぶ開いたら、駅舎が5秒かけて、線路の上を1面から3面まで動く。22回に分けて、押しては休む動きにする。折り目を越えても、絵が切れないこと。
・操作：左下に「1面だけ／2面まで／ぜんぶ開く」のボタン。いつでも、どの開き方にもできる。
・スマホ：紙面を上から下へ開く（rotateX）。文は横書きにする。絵は面ごとに切らず、1面の見出しの下の帯1本にまとめる。1面では駅舎だけ、2面で「48m」の矢印まで、ぜんぶ開くと新しい場所までと、開くたびに引いて見せ、駅舎はその中を続けて動く。
・記事は本物の文字で置く。ボタンは button と aria-pressed。動きを減らす設定では、ぜんぶ開いた所で止める。
・入れない物：実在の新聞の題字や紙面、しわだらけの紙、くるくる回って飛んでくる新聞。`,
  code:`<div class="新聞">                       <!-- perspective:2400px -->
  <section class="面">1面</section>
  <div class="折り目">                   <!-- 1面の左の辺を軸に回る -->
    <section class="面">2面</section>
    <div class="折り目">                 <!-- 2面の中に入れると、2面と一緒に動く -->
      <section class="面">3面</section>
    </div>
  </div>
</div>
.新聞, .折り目 { transform-style:preserve-3d; }
.折り目 {
  position:absolute; right:100%; top:0; width:100%; height:100%;
  transform-origin:100% 50%;             /* 右の辺が折り目 */
  transform:rotateY(-178deg);            /* 裏へ折りこんだ形 */
  transition:transform 1.5s cubic-bezier(.65, 0, .35, 1);
}
.新聞[data-開き="2"] > .折り目,
.新聞[data-開き="3"] .折り目 { transform:rotateY(0deg); }

/* 3面で1枚の絵：3倍の幅の同じ絵を、面ごとにずらして見せる */
.面 .絵 { width:300%; }
.2面 .絵 { margin-left:-100%; }  .1面 .絵 { margin-left:-200%; }`,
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
    const END = nar ? PI / 2 : 0, LEN = nar ? h - 186 - 24 : w - 60, X1 = nar ? 26 : 44, Y1 = nar ? 186 : 218, wid = (s) => (nar ? 3 : 5) + (nar ? 17 : 34) * pow(s, 1.25);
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
        const q = li[b], [ox, oy] = OFF[b], x0 = pts[i][0] + ox, y0 = pts[i][1] + oy, x1 = nar ? pts[i][0] + 32 : pts[i][0] - 16, y1 = nar ? pts[i][1] - 12 : pts[i][1] + 82, e = sm(.08, .5, K), k = nar ? 1 : lerp(.7, 1, e); q.e.style.transform = `translate(${lerp(x0, x1, e).toFixed(1)}px, ${min(lerp(y0, y1, e), nar ? 1e4 : h - 146 * k).toFixed(1)}px) scale(${k.toFixed(3)})`; const f = S.cur ? pr(p, D - .5 + b * .09, .45) : 1 - pr(p, 0, .3); q.k.style.opacity = q.t.style.opacity = p > 8 ? S.cur : f; q.e.style.setProperty('--on', near.toFixed(2)); });
      // 舟
      { const i = boat * N, a = floor(i), t = i - a, x = lerp(pts[a][0], pts[min(N, a + 1)][0], t), y = lerp(pts[a][1], pts[min(N, a + 1)][1], t), z = nar ? .72 : lerp(1, 1.3, m); g.save(); g.translate(x, y); g.rotate(ang[a] + .06 * sin(T * 2)); g.scale(z, z); g.fillStyle = '#fffdf4'; g.strokeStyle = NV; g.lineWidth = 1.6; g.beginPath(); g.moveTo(17, 0); g.quadraticCurveTo(5, -9, -13, -6); g.lineTo(-13, 6); g.quadraticCurveTo(5, 9, 17, 0); g.fill(); g.stroke(); g.fillStyle = '#e2573a'; g.beginPath(); g.arc(-3, 0, 3.6, 0, TAU); g.fill(); g.restore(); }
      two.forEach((e, i) => { e.style.opacity = p > 8 ? +(i === S.cur) : i === S.cur ? pr(p, 1.4, .5) : 1 - pr(p, 0, .3); });
    };
  }, { seq:[[2.4, 1]], still:14 }),
};

Object.assign(IT.river, {
  recipe:[['画面', '上に題（62px）と切りかえ、下は画面の端まで全部が地図。一覧では、上から4割の高さに川が1本の横線で通る'], ['川', '長さの割合を持った1本の線。源の幅5pxから海の幅39pxへ太る。一覧では1.45倍に太くする'], ['橋', '川の線の上に「源から何km」で置く。1.2・4.0・7.1・9.8・13.5・17.2・20.0・24.4・29.0km（全長31km）'], ['色', '地は藤色の5段（#cfc9ea〜#9086c2）、川と文字は紺 #1f2b70、橋は山吹 #f4b323、舟は白'], ['文字', 'ゴシックの縦書き。橋の名前30px、ひとこと17.5px、距離は横書きで15.5px。地図では名前だけを0.7倍で出す'], ['のばす動き', '2.4秒から2.7秒かけて、上流から順に曲がりがほどける。同時に全体を縮め、画面の外へ出さない'], ['地図の消え方', '川が動き始めると、山と町が先にうすくなる。橋の名前は、いつも自分の橋に付いて動く'], ['言葉の出し方', 'まっすぐになってから、距離とひとことを、上流の橋から0.09秒ずつ遅らせて出す'], ['舟', '源から海へ下る。舟が通る橋の名前に、山吹の線が付く']],
  reduce:'川がまっすぐになった一覧の1枚で止めます。「地図」を押すと、動きなしで地図にもどります。',
  prompt:`架空の川「瀬名川」の、九つの橋をめぐる案内の画面を作ってください。曲がった川の地図が、まっすぐにのびて、そのまま橋の一覧になります。HTML・CSS・Canvas だけで作ります。
・主役：源から海まで31kmの1本の川と、9つの橋。橋は「源から何km」で持つ（1.2・4.0・7.1・9.8・13.5・17.2・20.0・24.4・29.0）。
・地図の画面：画面の端まで全部を地図にする。川は左の山から右の海へ、大きく4回曲がる。幅は5pxから39pxへ太くする。高い所ほど濃い5段の色で塗り、橋の近くに小さな家、山に木を置く。橋の名前だけを、橋のわきに縦書きで出す。
・一覧の画面：川を、上から4割の高さに、左から右へ1本の太い横線で通す。橋は線の上の、距離の割合どおりの所。橋の下に、距離（横書き15.5px）、名前（縦書き30pxの太字）、ひとこと（縦書き17.5px）を置く。
・色：地は藤色 #cfc9ea〜#9086c2、川と文字は紺 #1f2b70、橋は山吹 #f4b323、舟は白。書体はゴシックだけ。題は62pxで左上、「地図／一覧」のボタンは右上。
・動き：2.4秒から2.7秒かけて、上流から順に曲がりをほどく。線の長さの割合は変えない（各点の向きの角度を、少しずつ横向きへそろえて、つなぎ直す）。画面からはみ出さないよう、全体を縮めながら動かす。山と町は先に消す。
・橋の名前は、消さずに、いつも自分の橋に付いて動かす。動く途中で川に重なっても読めるように、字のまわりに地の色（#d3ceeb）の太さ2.5pxのふちを付ける。まっすぐになってから、距離とひとことを、上流から0.09秒ずつ遅らせて出す。
・小さな白い舟が、源から海へゆっくり下る。舟が通っている橋の名前に、山吹の線を付ける。
・スマホ：川を上から下へまっすぐにのばし、橋の右に名前（15px）・距離・ひとこと（13px）を横書きで置く。文は、広い画面と同じ物をぜんぶ出す。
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

/* ---------- 記録表が手紙になる ---------- 表のます目と、文の中の同じ言葉は、同じ1つの部品。2つの組み方で置き場所を測っておき、その間を運ぶ。罫線は、その言葉の下線になる */
const LOG = { head:['日付', '気温', '雪の深さ', '来たもの'],
  row:[['12月3日', '−4℃', '18cm', '郵便屋さん'], ['12月19日', '−11℃', '96cm', 'だれも来ない'], ['1月8日', '−17℃', '2m10cm', 'きつね'], ['2月2日', '−9℃', '1m74cm', 'あなた']],
  // / は、行を折ってよい所
  text:['[0]、/朝の/[h]は/[1]。/庭の/雪は/まだ/[2]で、/[3]が、/今年さいごの/手紙を/届けて/くれました。', '[0]は/[1]。/雪は/[2]になり、/[3]ので、/窓の/霜に/字を/書いて/遊びました。', '[0]、/いちばん/寒い/[1]。/[2]まで/積もった/雪を/登って、/[3]が、/二階の/窓を/のぞきました。', '[0]、/[1]。/雪が/[2]に/減った/朝、/ふもとの/道に、/[3]の/姿が/見えたのです。'] };
IT.table = { name:'記録表のます目がほどけて、冬の手紙になる', en:'A Table Turns into a Letter', h:580, wide:true, tags:['表と文章', '明朝とゴシック', '数字', '物語'],
  desc:'山小屋の冬番がつけた、4行4列の記録表。「手紙で読む」を押すと、日付・気温・雪の深さ・来たものが、表のます目から文の中へ1つずつ移り、間に言葉が書き足されます。罫線は、その言葉の下線になります。数字は1つも変わらないのに、だれも来なかった日や、うれしかった朝が伝わります。活動の報告、旅の記録、成績や健康の記録を、数字だけで終わらせたくない画面に。',
  init:(el) => lay(el, 'table', `
    <div class="mx-u-layout-sr"><table><caption>山小屋の冬番の記録</caption><tr>${LOG.head.map(t => `<th scope="col">${t}</th>`).join('')}</tr>${LOG.row.map(q => `<tr>${q.map(t => `<td>${t}</td>`).join('')}</tr>`).join('')}</table>${LOG.text.map((s, i) => `<p>${s.replace(/\//g, '').replace('[h]', '気温').replace(/\[(\d)\]/g, (_, k) => LOG.row[i][k])}</p>`).join('')}</div>
    <p class="mx-u-layout-sr" aria-live="polite"></p>
    <div aria-hidden="true"><p class="ttl"><b>山小屋の冬番</b><span>標高1,640m　ひと冬の記録</span></p>
      <div class="tb">${LOG.head.map(t => `<i class="hd">${t}</i>`).join('')}${LOG.row.flat().map(t => `<i>${t}</i>`).join('')}</div>
      <div class="tx">${LOG.text.map((s, i) => `<p>${s.split('/').map(b => `<span>${b.split(/(\[.\])/).map(t => t === '[h]' ? '<em class="h">気温</em>' : /^\[/.test(t) ? `<em class="k${t[1]}">${LOG.row[i][+t[1]]}</em>` : [...t].map(c => `<i>${c}</i>`).join('')).join('')}</span>`).join('')}</p>`).join('')}</div>
      <div class="fl">${LOG.row.map((q, i) => q.map((t, k) => `<b class="${i === 3 && k === 3 ? 'you' : ''}">${t}</b>`).join('')).join('')}</div></div>
    ${seg('見せ方', ['記録表で見る', '手紙で読む'])}`, (S) => {
    const { g, w, h, nar, dpr } = S, NV = '#17324a', RD = [193, 30, 56], IN = [23, 50, 74], sr = S.$('[aria-live]'), tb = S.$('.tb'), tx = S.$('.tx'), cells = S.$$('.tb > i:not(.hd)'), hd = S.$$('.tb > .hd'), ems = S.$$('.tx p').map(q => [0, 1, 2, 3].map(k => q.querySelector('.k' + k))).flat(), hw = S.$('.tx .h'), fly = S.$$('.fl b'), words = S.$$('.tx p').map(q => [...q.querySelectorAll('i')]), r = rng(14);
    let A = [], B = [], M = [], HA, HB, RL = [];
    /* 2つの組み方で、同じ言葉の場所と大きさを測る。[左, 下, 字の大きさの比, 線の左, 線の幅, 線の高さ, 赤み] */
    const measure = () => { const o = S.ui.getBoundingClientRect(), q = o.width / S.ui.clientWidth || 1, R = (e) => { const b = e.getBoundingClientRect(); return [(b.left - o.left) / q, (b.top - o.top) / q, b.width / q, b.height / q]; }; const base = parseFloat(getComputedStyle(fly[0]).fontSize);
      A = cells.map((e) => { const s = document.createRange(); s.selectNodeContents(e); const a = R(e), t = R(s), f = parseFloat(getComputedStyle(e).fontSize); return [t[0], t[1] + t[3] / 2, f / base, a[0], a[2], a[1] + a[3], 0]; });
      B = ems.map((e) => { const t = R(e), f = parseFloat(getComputedStyle(e).fontSize); return [t[0], t[1] + t[3] / 2, f / base, t[0], t[2], t[1] + t[3] / 2 + f * .68, 1]; });
      { const lh = parseFloat(getComputedStyle(tx).lineHeight); RL = []; for (let y = B[0][5]; y < h - 14; y += lh) RL.push(y); }
      hw.style.transform = 'none'; HA = R(hd[1]); HB = R(hw); { const s = document.createRange(); s.selectNodeContents(hd[1]); const a = R(s); HA[1] = a[1]; HA[3] = a[3]; } if (!M.length) M = A.map(a => new Mv(a)); else M.forEach((m, i) => { m.v = [...(S.cur ? B : A)[i]]; m.a = [...m.v]; m.b = [...m.v]; m.k = 1; }); };
    measure(); document.fonts.ready.then(() => { if (S.box.isConnected && M.every(m => m.k >= 1)){ measure(); S.redraw(); } });
    let p = 99, snow = 0, WT = Array(16).fill(0), T0 = [0, 0, 0, 0]; const from = { s:0 }, DUR = nar ? 1.15 : .95, BASE = 1.55;
    // スマホは行が詰まっているので、手紙へは「先に下りて、後から横へ」、表へは「先に横へ、後から上へ」動かす。横にすれちがう時の重なりをさける
    const QX = (k, on) => ease.inOutCubic(nar ? clamp(on ? (k - .4) / .6 : k / .6) : k), QY = (k, on) => ease.inOutCubic(nar ? clamp(on ? k / .6 : (k - .4) / .6) : k);
    // 広い画面でも、次の行へ移る言葉（VT）は、先に下りてから横へ動く。もどる時は、先に横へ動いてから上がる
    const VT = (a, b, on) => !nar && (on ? b[1] > a[1] + 4 : b[1] < a[1] - 4), DN = (a, b, k, on) => VT(a, b, on) ? ease.inOutCubic(clamp(on ? k / .5 : k * 2 - 1)) : QY(k, on);
    /* 出発の時刻を決める：1つずつ、ほかの言葉（動いている物も、まだ待っている物も）と重ならない、いちばん早い時刻をさがす */
    const plan = (from, to, order, on) => { const W = fly.map(e => [e.offsetWidth, e.offsetHeight * .8]), box = (i, t) => { const k = clamp(t / DUR), s = lerp(from[i][2], to[i][2], QX(k, on)), x = lerp(from[i][0], to[i][0], QX(k, on)), y = lerp(from[i][1], to[i][1], DN(from[i], to[i], k, on)) - (k > 0 && k < 1 && !VT(from[i], to[i], on) ? sin(PI * k) * (nar ? 2 : 16) : 0); return [x, y - W[i][1] * s / 2, x + W[i][0] * s, y + W[i][1] * s / 2]; };
      const hit = (a, b) => max(0, min(a[2], b[2]) - max(a[0], b[0]) + 9) * max(0, min(a[3], b[3]) - max(a[1], b[1])), done = {}; let t0 = 0;
      for (const r of order){ let best = null; for (const cols of [[0, 1, 2, 3], [3, 2, 1, 0], [1, 0, 2, 3], [2, 3, 1, 0], [1, 3, 2, 0], [3, 1, 2, 0]]){ const tr = { ...done }; let sum = 0, last = t0; for (const c of cols){ const i = r * 4 + c; let b = [1e9, 0]; for (let n = 0; n < 16; n++){ const w0 = last + n * .07; let v = n * .6; for (let m = 0; m <= 14; m++){ const t = w0 + DUR * m / 14, me = box(i, t - w0); for (let o = 0; o < 16; o++) if (o !== i) v += hit(me, tr[o] == null ? box(o, 0) : box(o, t - tr[o])) * .5; } if (v < b[0]) b = [v, w0]; } tr[i] = b[1]; last = b[1] + .06; sum += b[0]; } sum += last * 6; if (!best || sum < best[0]) best = [sum, tr, last]; } Object.assign(done, best[1]); t0 = best[2] + .1; }
      return Array.from({ length:16 }, (_, i) => done[i]); };
    S.go = (i) => { p = 0; from.s = snow; const q = plan(i ? A : B, i ? B : A, !!i === nar ? [3, 2, 1, 0] : [0, 1, 2, 3], i), b0 = i ? BASE : .35; WT = q.map(v => v + b0); M.forEach((m, k) => m.go(i ? B[k] : A[k], WT[k], DUR, ease.inOutCubic)); const end = max(...WT) + DUR; T0 = [0, 1, 2, 3].map(r => nar && !i ? end : max(...WT.slice(r * 4, r * 4 + 4)) + DUR + .05); };
    S.say = (i) => { sr.textContent = i ? '手紙の文章にしました。' : '記録の表にしました。'; };
    // 雪は、言葉より先に積もる。表にもどす時は、言葉が動いた後でとける
    S.tick = (dt) => { p += dt; snow = lerp(from.s, S.cur, ease.inOutSine(clamp((p - (S.cur ? .05 : nar ? 2.4 : 1.9)) / 1.5))); M.forEach(m => { m.step(dt); if (nar){ const x = QX(m.k, S.cur), y = QY(m.k, S.cur); for (const n of [0, 2, 3, 4]) m.v[n] = lerp(m.a[n], m.b[n], x); for (const n of [1, 5]) m.v[n] = lerp(m.a[n], m.b[n], y); } else if (m.k < 1 && VT(m.a, m.b, S.cur)) for (const n of [1, 5]) m.v[n] = lerp(m.a[n], m.b[n], DN(m.a, m.b, m.k, S.cur)); }); };
    /* 小屋：丸太は1本ずつ丸みを付け、窓の光は雪にも落ちる。屋根の雪は厚みと、かげの青を持つ */
    const HS = nar ? .6 : 1, HWd = 232, HHt = 440, hut = sheet((HWd + 40) * HS, HHt * HS, max(1.25, dpr), (q) => { q.scale(HS, HS); q.translate(20, 0); const R = rng(77), lin = (y0, y1, ...c) => { const l = q.createLinearGradient(0, y0, 0, y1); c.forEach((v, i) => l.addColorStop(i / (c.length - 1), v)); return l; };
      // 煙突：石積み
      q.fillStyle = '#1d3348'; q.fillRect(150, 22, 28, 80); for (let y = 24; y < 96; y += 9) for (let x = 0; x < 2; x++){ q.fillStyle = ['#3c556b', '#2f475d', '#4b647a'][floor(R() * 3)]; q.fillRect(151 + x * 14 - (y / 9 & 1) * 5 + 3, y, 11, 7); } q.fillStyle = '#fff'; q.beginPath(); q.roundRect(144, 10, 40, 17, 8); q.fill(); q.fillStyle = '#b9d3e2'; q.beginPath(); q.roundRect(146, 21, 36, 6, 3); q.fill();
      // 三角の壁と、丸太
      q.save(); q.beginPath(); q.moveTo(28, 152); q.lineTo(116, 54); q.lineTo(204, 152); q.lineTo(204, HHt); q.lineTo(28, HHt); q.clip(); for (let y = 50; y < HHt; y += 17){ q.fillStyle = lin(y, y + 17, '#4d6f88', '#2a4a63', '#142b40'); q.fillRect(20, y, 192, 17); for (let i = 0; i < 9; i++){ q.fillStyle = `rgba(${R() < .5 ? '160,195,215' : '8,22,36'},${.1 + R() * .16})`; q.fillRect(28 + R() * 170, y + 3 + R() * 11, 14 + R() * 40, 1); } } q.fillStyle = lin(120, 210, 'rgba(6,18,32,.6)', 'rgba(6,18,32,0)'); q.fillRect(20, 60, 200, 150); q.restore();
      for (let y = 166; y < HHt; y += 17) for (const x of [26, 206]){ q.fillStyle = '#122a40'; q.beginPath(); q.arc(x, y + 1, 9.4, 0, TAU); q.fill(); q.fillStyle = '#c79a63'; q.beginPath(); q.arc(x, y, 7.6, 0, TAU); q.fill(); q.strokeStyle = 'rgba(96,56,22,.7)'; q.lineWidth = 1; for (const a of [2.2, 4.8]){ q.beginPath(); q.arc(x + .4, y, a, 0, TAU); q.stroke(); } q.fillStyle = '#fff'; q.beginPath(); q.ellipse(x, y - 7.6, 7.4, 2.6, 0, 0, TAU); q.fill(); }
      // 窓：明かり、さん、カーテン、雪
      const win = (x, y, a, b) => { const gl = q.createRadialGradient(x + a / 2, y + b / 2, 8, x + a / 2, y + b / 2, a * 1.35); gl.addColorStop(0, 'rgba(255,196,92,.55)'); gl.addColorStop(1, 'rgba(255,196,92,0)'); q.fillStyle = gl; q.fillRect(x - a, y - b, a * 3, b * 3); q.fillStyle = '#6b4322'; q.fillRect(x - 6, y - 6, a + 12, b + 12); q.fillStyle = lin(y, y + b, '#ffd77e', '#ffb23e'); q.fillRect(x, y, a, b); q.fillStyle = '#fff3c8'; q.beginPath(); q.arc(x + a * .52, y + b * .34, a * .13, 0, TAU); q.fill(); q.fillStyle = 'rgba(178,54,48,.9)'; for (const d of [0, 1]){ q.beginPath(); q.moveTo(d ? x + a : x, y); q.lineTo(d ? x + a * .56 : x + a * .44, y); q.quadraticCurveTo(d ? x + a * .84 : x + a * .16, y + b * .45, d ? x + a : x, y + b * .72); q.fill(); } q.fillStyle = '#6b4322'; q.fillRect(x + a / 2 - 2, y, 4, b); q.fillRect(x, y + b / 2 - 2, a, 4); q.fillStyle = '#b9d3e2'; q.beginPath(); q.roundRect(x - 10, y + b + 5, a + 20, 9, 4); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.roundRect(x - 10, y + b + 1, a + 20, 9, 4.5); q.fill(); }; win(88, 172, 56, 56); win(46, 300, 48, 54);
      // 戸：板と、かんぬきと、灯り
      q.fillStyle = '#4a1420'; q.fillRect(118, 288, 66, 152); for (let i = 0; i < 4; i++){ q.fillStyle = ['#9b2b3c', '#8a2434', '#a53346', '#8f2838'][i]; q.fillRect(123 + i * 14.2, 293, 13, 147); } q.fillStyle = 'rgba(40,6,14,.55)'; q.fillRect(123, 322, 56, 6); q.fillRect(123, 402, 56, 6); q.fillStyle = '#ffc861'; q.beginPath(); q.arc(170, 368, 4.4, 0, TAU); q.fill(); { const gl = q.createRadialGradient(194, 284, 2, 194, 284, 46); gl.addColorStop(0, 'rgba(255,208,112,.85)'); gl.addColorStop(1, 'rgba(255,208,112,0)'); q.fillStyle = gl; q.fillRect(148, 238, 92, 92); q.fillStyle = '#ffe6a6'; q.fillRect(189, 277, 10, 14); q.strokeStyle = '#1a2230'; q.lineWidth = 2; q.strokeRect(189, 277, 10, 14); q.beginPath(); q.moveTo(194, 277); q.lineTo(194, 268); q.stroke(); }
      // 屋根の雪：厚み、かげ、つらら
      const roof = (d) => { q.beginPath(); q.moveTo(0, 168 + d); q.quadraticCurveTo(-8, 150 + d, 6, 134 + d); q.lineTo(102, 28 + d); q.quadraticCurveTo(116, 16 + d, 130, 28 + d); q.lineTo(226, 134 + d); q.quadraticCurveTo(240, 150 + d, 232, 168 + d); q.quadraticCurveTo(218, 178 + d, 204, 162 + d); q.lineTo(116, 70 + d); q.lineTo(28, 162 + d); q.quadraticCurveTo(14, 178 + d, 0, 168 + d); q.fill(); }; q.fillStyle = 'rgba(8,24,40,.45)'; roof(9); q.fillStyle = '#a9c8da'; roof(4); q.fillStyle = lin(20, 172, '#ffffff', '#f3f9fc', '#dcebf3'); roof(-2); q.strokeStyle = 'rgba(140,178,200,.6)'; q.lineWidth = 2; for (const [a, b, c, d] of [[34, 122, 70, 84], [150, 66, 176, 96], [190, 116, 206, 134]]){ q.beginPath(); q.moveTo(a, b); q.lineTo(c, d); q.stroke(); }
      for (const [x, y, l] of [[8, 172, 20], [17, 172, 13], [215, 172, 22], [224, 171, 12], [48, 146, 12], [62, 132, 16], [170, 131, 15], [186, 148, 11]]){ q.fillStyle = 'rgba(226,243,250,.95)'; q.beginPath(); q.moveTo(x - 2.6, y - 3); q.lineTo(x + 2.6, y - 3); q.lineTo(x, y + l); q.fill(); } });
    /* 遠くの山と、雪をのせた木 */
    const back = sheet(w, h, max(1, dpr), (q) => { const R = rng(5), l = q.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#a9cde0'); l.addColorStop(.7, '#d3e6ee'); l.addColorStop(1, '#dfedf2'); q.fillStyle = l; q.fillRect(0, 0, w, h); const y0 = nar ? h * .66 : h * .74, ridge = (b, a, f, c, sd) => { q.fillStyle = c; q.beginPath(); q.moveTo(0, h); for (let x = 0; x <= w + 4; x += 4) q.lineTo(x, b - a * (.5 + .5 * fbm(x * f + sd, sd, 0, 4) * 1.7) - a * .5 * sm(.3, 1, x / w)); q.lineTo(w, h); q.fill(); }; ridge(y0, nar ? 70 : 130, nar ? .012 : .005, '#c3dce8', 3); ridge(y0 + 40, nar ? 50 : 90, nar ? .016 : .007, '#b6d3e2', 11);
      for (let i = 0; i < (nar ? 15 : 34); i++){ const x = R() * w, H = nar ? 30 + R() * 26 : x > w * .66 ? 46 + R() * 46 : 22 + R() * 18, y = h - (nar ? 28 : 34) + R() * 10; for (let k = 0; k < 4; k++){ const a = H * (.12 + k * .075), b = y - H + H * k * .23; q.fillStyle = '#8fb5c9'; q.beginPath(); q.moveTo(x, b); q.lineTo(x + a, b + H * .34); q.lineTo(x - a, b + H * .34); q.fill(); q.fillStyle = '#f4fafc'; q.beginPath(); q.moveTo(x, b); q.lineTo(x + a * .8, b + H * .27); q.quadraticCurveTo(x + a * .1, b + H * .16, x - a * .55, b + H * .2); q.fill(); } } });
    const HX = nar ? w - HWd * HS - 14 : w - HWd - 40, S0 = nar ? h - 34 : h - 40, S1 = nar ? 136 : 152, HT0 = S0 - HHt * HS + 14 * HS, HT1 = nar ? S1 - 40 * HS : HT0;
    const FL = Array.from({ length:nar ? 34 : 70 }, () => [r() * w, r() * h, .9 + r() * 2.4, 14 + r() * 26, r() * TAU]);
    S.draw = (T) => {
      g.drawImage(back, 0, 0, w, h);
      const top = lerp(S0, S1, snow), hy = !nar ? HT0 : snow < .62 ? HT0 : lerp(lerp(S0, S1, snow) + 4, HT1, sm(.94, 1, snow)), surf = (x) => top + 9 * sin(x * .009 + 1) + 5 * noise(x * .02, 3) - 10 * exp(-pow((x - HX - HWd * HS * .5) / (120 * HS), 2));
      // 煙と小屋
      g.fillStyle = '#f2f8fb'; for (let i = 0; i < 6; i++){ const a = mod(T * .22 + i / 6, 1); g.globalAlpha = .75 * sin(PI * min(1, a * 1.1)); g.beginPath(); g.arc(HX + 163 * HS + 16 * sin(a * 5 + T * .4) * a + a * 26, hy + 12 * HS - a * 74 * (nar ? .8 : 1), (5 + a * 13) * HS, 0, TAU); g.fill(); } g.globalAlpha = 1; g.drawImage(hut, HX - 20 * HS, hy, (HWd + 40) * HS, HHt * HS);
      // 雪：下から積もり、そのまま便箋になる
      g.fillStyle = '#a9cbdb'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, surf(x) - 3); g.lineTo(w, h); g.fill(); g.fillStyle = '#f8fbfc'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, surf(x)); g.lineTo(w, h); g.fill();
      g.fillStyle = '#ffffff'; for (const [x, y, s, v, a] of FL){ const Y = mod(y + T * v, h), X = mod(x + 14 * sin(T * .5 + a), w); if (Y > surf(X)) continue; g.beginPath(); g.arc(X, Y, s, 0, TAU); g.fill(); }
      // 見出しの行
      const w1 = WT[1], kf = p > 20 ? S.cur : S.cur ? clamp((p - w1) / DUR) : 1 - clamp((p - w1) / DUR), hf = S.cur ? 1 - pr(p, w1 - .3, .3) : pr(p, w1 + DUR, .4); hd.forEach((e, i) => { e.style.opacity = i === 1 && !nar ? +(kf <= 0) : p > 20 ? +!S.cur : hf; });
      // 便箋の罫線：雪が積もり終わると、言葉が来る前に引かれる
      { const a = p > 20 ? S.cur : S.cur ? pr(p, 1.35, .5) : 1 - pr(p, 0, .4), x0 = tx.offsetLeft, W = tx.offsetWidth; if (a > 0){ g.fillStyle = '#b4cfdd'; RL.forEach((y, i) => g.fillRect(x0, y, W * ease.outCubic(clamp(a * 1.6 - i * .05)), 1)); } }
      // 罫線：言葉の下線になる
      const lit = nar ? 1.2 : 1.6; M.forEach((m) => { const v = m.v, c = v[6]; g.fillStyle = `rgb(${IN.map((a, i) => round(lerp(a, RD[i], c))).join()})`; g.globalAlpha = lerp(.55, 1, c); g.fillRect(v[3], v[5], v[4], lerp(lit, lit + .6, c)); }); g.globalAlpha = 1;
      M.forEach((m, i) => { const v = m.v, up = m.k > 0 && m.k < 1 ? sin(PI * m.k) : 0; fly[i].style.transform = `translate(${v[0].toFixed(2)}px, ${(v[1] - (VT(m.a, m.b, S.cur) ? 0 : up * (nar ? 2 : 16))).toFixed(2)}px) scale(${(v[2] * (1 + up * .12)).toFixed(4)}) translate(0, -50%)`; fly[i].style.color = `rgb(${IN.map((a, k) => round(lerp(a, RD[k], v[6]))).join()})`; });
      // 「気温」は、見出しから最初の文へ
      { const kk = nar ? +!!S.cur : ease.inOutCubic(kf); hw.style.opacity = nar ? sm(.7, 1, kf) : +(kf > 0); hw.style.fontFamily = kf < .5 ? GO : ''; hw.style.fontWeight = kf < .5 ? 700 : ''; const s0 = nar ? .8 : 14 / 23; hw.style.transform = `translate(${((HA[0] - HB[0]) * (1 - kk)).toFixed(2)}px, ${((HA[1] + HA[3] / 2 - HB[1] - HB[3] / 2) * (1 - kk)).toFixed(2)}px) scale(${lerp(s0, 1, kk).toFixed(3)})`; }
      // つなぎの言葉：その行の言葉が着いたら、1字ずつ書かれる
      words.forEach((l, i) => { const t0 = T0[i]; l.forEach((e, k) => { e.style.opacity = p > 20 ? S.cur : S.cur ? pr(p, t0 + k * .02, .2) : 1 - pr(p, 0, .3); }); });
    };
  }, { seq:[[2.6, 1]], still:13 }),
};

Object.assign(IT.table, {
  recipe:[['画面', '左に題（50px）と表、右に雪をかぶった山小屋、奥に雪山と木。手紙では、下から積もった雪がそのまま白い便箋になる'], ['記録表', '4行4列。左から610pxの幅に、日付・気温・雪の深さ・来たものを並べ、各ますの下に線を1本引く'], ['手紙', '同じ16の言葉を、4つの文の中に置く。文は23px、行の高さは1.95倍'], ['書体', '記録はゴシックの太字26px、つなぎの言葉は明朝23px。どれが記録で、どれが後から足した言葉かが分かる'], ['色', '空 #bfdbe8、雪 #f8fbfc、文字は紺 #17324a。手紙の中の記録だけ、椿の赤 #c11e38'], ['移る', '雪が積もり終わってから、1行目、2行目の順に、1つを0.95秒で運ぶ。出発の時刻は、動く途中でほかの言葉と重ならない、いちばん早い時刻を計算で決める'], ['罫線', '雪が積もり終わると、言葉が来る前に、便箋のうすい罫線（#b4cfdd）を引く。ますの下の線は、言葉と一緒に動いて短くなり、その罫線の上で赤い下線になる'], ['行の折り返し', '文を「庭の／雪は／まだ」のような言葉のまとまりに分け、まとまりの間だけで折る'], ['言葉を足す', '記録が着いた行から、つなぎの言葉を1字0.02秒ずつ出す'], ['雪', '言葉より先に、2.6秒から1.5秒かけて、小屋の足もとから屋根の近くまで積もる。煙突と煙だけが残る'], ['切りかえ', '題の右に「記録表で見る」「手紙で読む」。箱にせず、選んだほうの下線を太い赤にする（罫線が下線になる動きと、同じ考え）']],
  reduce:'手紙になった1枚で止めます。「記録表で見る」を押すと、動きなしで表にもどります。',
  prompt:`山小屋で冬を越した人の記録表が、そのまま手紙に変わる画面を作ってください。HTML・CSS・JavaScript・Canvas だけで作ります。
・主役：4行4列の記録の、16の言葉。表の中の言葉と、手紙の中の言葉は、同じ1つの部品として動かす。
・記録：12月3日／−4℃／18cm／郵便屋さん、12月19日／−11℃／96cm／だれも来ない、1月8日／−17℃／2m10cm／きつね、2月2日／−9℃／1m74cm／あなた。見出しは、日付・気温・雪の深さ・来たもの。
・記録表の画面：左上に題「山小屋の冬番」を明朝50px。その下に幅610pxの表を置き、ますの下だけに細い線を引く（縦の線は引かない）。右に、丸太の壁（1本ずつ丸みを付ける）と、カーテンごしに明かりのもれる窓と、厚い雪とつららの屋根の小屋を立てる。奥に、うすい雪山と木を置く。
・手紙の画面：雪が画面の上から3割の高さまで積もり、その白い面が便箋になる。小屋は煙突と煙だけが見える。16の言葉を、4つの文の中に置く（例「12月3日、朝の気温は −4℃。庭の雪はまだ 18cm で、郵便屋さん が、今年さいごの手紙を届けてくれました。」）。
・文字：記録はゴシックの太字26px、つなぎの言葉は明朝23px、行の高さ1.95倍。
・色：空 #bfdbe8、雪 #f8fbfc、文字は紺 #17324a、手紙の中の記録だけ赤 #c11e38。
・動き1：2.6秒で始める。先に雪だけが1.5秒で積もり、小屋が煙突まで隠れる。言葉は、まだ動かさない。
・動き2：雪が積もり終わったら、先に便箋のうすい罫線（#b4cfdd、行の高さと同じ間かく）を引く。続けて、1行目の言葉から順に、1つを0.95秒で、表のますから文の中へ運ぶ。出発の時刻をずらして、途中でほかの言葉に重ならないようにする。ますの下の線は、言葉と一緒に動いて、赤い下線になる。
・言葉が着いた行から、つなぎの言葉を1字ずつ（0.02秒おき）出す。赤い言葉だけが並ぶ時間を短くする。
・行の折り返し：文を言葉のまとまりごとに inline-block と nowrap で包み、「書／いて」のように語の途中で折らない。
・場所は、表と手紙の2つの組み方を見えない所に作って測る。画面の幅が変わっても、測り直す。
・操作：題の右の「記録表で見る／手紙で読む」で、いつでも行き来できる。箱のボタンにせず、選んだほうに太い赤の下線を引く。
・スマホ：手紙のほうが長くなるので、下の行から先に動かして、道をあける。言葉は先に下へ、後から横へ動かす。小屋は表の下に置く。
・読み上げ用に、本物の table と p を置く。ボタンは button と aria-pressed。動きを減らす設定では、手紙で止める。
・入れない物：表と手紙を別々に作って、すっと入れかえること。記録に無い数字を手紙に足すこと。`,
  code:`// 同じ言葉を、表と手紙の2つの組み方で置いて、場所を測る（見えない所で）
const 場所 = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
const 表 = [...document.querySelectorAll('.表 td')].map(場所);
const 文 = [...document.querySelectorAll('.手紙 em')].map(場所);

// 見せるのは、1つずつの言葉だけ。測った2つの場所の間を運ぶ
言葉.forEach((e, i) => {
  const 行 = Math.floor(i / 4), 比 = 文[i].height / 表[i].height;
  e.animate([
    { transform:\`translate(\${表[i].x}px, \${表[i].y}px)\`, color:'#17324a' },
    { transform:\`translate(\${文[i].x}px, \${文[i].y}px) scale(\${比})\`, color:'#c11e38' },
  ], { duration:950, delay:行 * 600 + (i % 4) * 100, easing:'cubic-bezier(.65, 0, .35, 1)', fill:'both' });
});`,
});

/* ---------- 黒板 ---------- 「水・雲・雨・川」の4字だけを消さずに残す。理科では横の行の頭、国語では縦の行の頭になる */
IT.board = { name:'消さずに残した4字が、理科の横書きから、国語の縦書きへ移る', en:'Same Four Words, Two Lessons', h:580, wide:true, tags:['横書きと縦書き', 'チョーク', '手書き', '同じ言葉'],
  desc:'理科の時間の黒板に、水・雲・雨・川の説明が横書きで並びます。黒板消しがふいたあとに残るのは、その4字だけ。左に縦に並んでいた字が、上の段へ右から順に移り、そこから下へ、縦書きの詩が書かれます。ここでは、順を追って読む説明を横に、声に出して読む詩を縦に組んでいます。学校や学習の画面、図書館の案内、同じ題材を2つの読み方で見せるページに。',
  init:(el) => lay(el, 'board', `
    <div class="mx-u-layout-sr"><p>理科「水のめぐり」。水は、日に当たると、目に見えない水蒸気になる。雲は、のぼって冷えた、小さな水のつぶ。雨は、つぶが合わさって、重くなって落ちる。川は、低いほうへ流れて、また海へもどる。</p><p>国語、詩「めぐる」。水は、だまってのぼる。雲は、ゆっくりまよう。雨は、いっせいに話しだす。川は、そのつづきを海まで話す。</p></div>
    <p class="mx-u-layout-sr" aria-live="polite"></p>
    ${seg('黒板の時間割', ['3時間目　理科', '4時間目　国語'])}`, (S) => {
    const { g, w, h, nar, dpr } = S, D = max(1.25, dpr), TR = nar ? 66 : 52, H = h - TR, WH = '#f4f3ea', YE = '#f6e27a', PK = '#f5a9b0', BL = '#a9d8ea', r = rng(31), sr = S.$('[aria-live]');
    const KY = '"UD Digi Kyokasho N-B", "UD デジタル 教科書体 N-B", "UD Digi Kyokasho NK-B", "YuKyokasho Yoko", YuKyokasho, Klee, "Hiragino Maru Gothic ProN", "BIZ UDPGothic", sans-serif';
    /* チョークのかすれ：小さな穴とななめの筋で、字をけずる */
    const grain = (() => { const c = document.createElement('canvas'); c.width = c.height = 320; const q = c.getContext('2d'); for (let i = 0; i < 15000; i++){ q.fillStyle = `rgba(0,0,0,${.15 + r() * .75})`; const s = .5 + r() * 1.3; q.fillRect(r() * 320, r() * 320, s, s); } q.lineWidth = .8; for (let i = 0; i < 700; i++){ q.strokeStyle = `rgba(0,0,0,${r() * .5})`; const x = r() * 320, y = r() * 320, l = 5 + r() * 18; q.beginPath(); q.moveTo(x, y); q.lineTo(x + l, y - l * .55); q.stroke(); } return c; })();
    const rub = (q, W2, H2, a = 1) => { q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'destination-out'; q.globalAlpha = a; q.fillStyle = q.createPattern(grain, 'repeat'); q.fillRect(0, 0, W2, H2); q.restore(); };
    const ch = (q, c, x, y, fs, col) => { q.save(); q.translate(x, y); q.rotate((r() - .5) * .07); q.scale(1 + (r() - .5) * .07, 1 + (r() - .5) * .07); q.font = `${fs}px ${KY}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(c, 0, fs * .04); q.restore(); };
    const hline = (q, s, x, y, fs, col, gap = 1.04) => [...s].forEach((c, i) => { if (c !== '　') ch(q, c, x + fs * (gap * i + .5), y + (r() - .5) * fs * .06, fs, col); });
    const vline = (q, s, x, y, fs, col, gap = 1.08) => [...s].forEach((c, i) => { const Y = y + fs * (gap * i + .5); if (c === '　') return; if ('、。'.includes(c)) ch(q, c, x + fs * .62, Y - fs * .62, fs, col); else if ('ー'.includes(c)){ q.save(); q.translate(x, Y); q.rotate(PI / 2); q.scale(1, -1); ch(q, c, 0, 0, fs, col); q.restore(); } else ch(q, c, x + ('っゃゅょ'.includes(c) ? fs * .1 : 0) + (r() - .5) * fs * .05, Y - ('っゃゅょ'.includes(c) ? fs * .1 : 0), fs, col); });
    const BIG = [...'水雲雨川'], F0 = nar ? 46 : 76, F1 = nar ? min(41, w * .145) : 104, FP = nar ? 27 : 37, ROW = nar ? [98, 170, 242, 314] : [150, 243, 336, 429], X0 = nar ? 34 : 86, COLX = nar ? [.71, .515, .32, .125].map(k => k * w) : [760, 566, 372, 178].map(x => x * w / 950), Y1 = nar ? 66 : 108, TXS = nar ? 13.5 : 25;
    const T0 = nar ? [['日に当たると、', '目に見えない水蒸気になる'], ['のぼって冷えた、', '小さな水のつぶ'], ['つぶが合わさって、', '重くなって落ちる'], ['低いほうへ流れて、', 'また海へもどる']] : [['日に当たると、', '目に見えない水蒸気になる'], ['のぼって冷えた、', '小さな水のつぶ'], ['つぶが合わさって、', '重くなって落ちる'], ['低いほうへ流れて、', 'また海へもどる']], T1 = [['は', 'だまって', 'のぼる'], ['は', 'ゆっくり', 'まよう'], ['は', 'いっせいに', '話しだす'], ['は', 'そのつづきを', '海まで話す']];   // 1行を2段に分け、続きは少し下げる
    let LAY, SPR, SEGS;
    const make = () => {
      const wob = (q, pts, col, lw) => { q.strokeStyle = col; q.lineWidth = lw; q.lineCap = q.lineJoin = 'round'; q.beginPath(); pts.forEach(([x, y], i) => i ? q.lineTo(x + (r() - .5) * 1.6, y + (r() - .5) * 1.6) : q.moveTo(x, y)); q.stroke(); }, curve = (a, b, c, d) => Array.from({ length:26 }, (_, i) => { const t = i / 25, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); }), head = (q, x, y, a, col, s) => { for (const o of [2.55, -2.55]) wob(q, [[x, y], [x + cos(a + o) * s, y + sin(a + o) * s]], col, 4 * (nar ? .7 : 1)); };
      const a = sheet(w, H, D, (q) => { const fs = nar ? 25 : 40; hline(q, '水のめぐり', nar ? 12 : 48, nar ? 38 : 62, fs, YE, 1.1); wob(q, Array.from({ length:20 }, (_, i) => [(nar ? 12 : 48) + i * (nar ? 7.4 : 11.8), nar ? 58 : 93]), YE, nar ? 2 : 3);
        T0.forEach((l, i) => l.forEach((s, j) => hline(q, s, nar ? 66 : 146, ROW[i] + (j - .5) * TXS * 1.42, TXS, WH)));
        // 図：海 → 雲 → 山 → 川
        const z = nar ? min(1, w / 286) * .92 : 1; q.save(); if (nar) q.translate((w - 286 * z) / 2 + 2, 352); else q.translate(w - 416, 66); if (nar) q.scale(z * .7, z * .47); q.lineWidth = 4;
        const L = 4.5;
        for (let i = 0; i < 24; i++){ const t = i / 24 * TAU; if (i % 3 === 0) wob(q, [[318 + cos(t) * 40, 52 + sin(t) * 40], [318 + cos(t) * 54, 52 + sin(t) * 54]], YE, L); } wob(q, Array.from({ length:30 }, (_, i) => [318 + cos(i / 29 * TAU) * 28, 52 + sin(i / 29 * TAU) * 28]), YE, L);
        wob(q, curve([18, 330], [70, 220], [84, 190], [112, 190]).concat(curve([112, 190], [150, 190], [160, 300], [232, 330])), WH, L); wob(q, [[92, 214], [104, 226], [114, 212], [126, 228], [138, 216]], WH, L * .8);
        for (let k = 0; k < 3; k++) wob(q, Array.from({ length:30 }, (_, i) => [236 + k * 6 + i * (4.9 - k * .3), 336 + k * 20 + sin(i * .9 + k) * 4]), BL, L);
        const cl = [[74, 116, 26], [104, 96, 32], [142, 104, 26], [164, 122, 18]]; wob(q, cl.flatMap(([x, y, R], j) => Array.from({ length:13 }, (_, i) => { const t = lerp([2.4, 3.5, 4.4, 4.9][j], [4.8, 5.8, 6.4, 7.6][j], i / 12); return [x + cos(t) * R, y + sin(t) * R]; })).concat([[58, 138]]), WH, L); for (let i = 0; i < 6; i++) wob(q, [[70 + i * 17, 150], [64 + i * 17, 172]], BL, L);
        wob(q, curve([330, 318], [356, 250], [310, 200], [292, 176]), PK, L); head(q, 292, 176, atan2(-24, -18), PK, 16); wob(q, curve([252, 96], [236, 84], [214, 82], [196, 92]), PK, L); head(q, 196, 92, atan2(10, -18), PK, 16); wob(q, curve([150, 268], [170, 300], [196, 326], [226, 336]), BL, L * 1.3); head(q, 226, 336, .3, BL, 15); q.restore();
        hline(q, '蒸発', nar ? w * .8 : w - 76, nar ? 352 + 118 * z : 66 + 246, nar ? 13 : 23, PK); rub(q, ceil(w * D), ceil(H * D)); });
      const b = sheet(w, H, D, (q) => { const fs = FP, y = Y1 + F1 * .62, dx = 0; T1.forEach(([a, b, c], i) => { vline(q, a, COLX[i] + dx, y, fs, WH, 1.04); vline(q, b, COLX[i] + dx, y + fs * 1.55, fs, WH, 1.04); nar ? vline(q, c, COLX[i], y + fs * (2.1 + b.length * 1.04), fs, WH, 1.04) : vline(q, c, COLX[i] - fs * 1.28, y + fs * 3.9, fs, WH, 1.04); }); vline(q, 'めぐる', nar ? w * .905 : w - 58, nar ? 40 : 58, nar ? 23 : 40, YE, 1.14); vline(q, '四年二組', nar ? COLX[3] : 62, nar ? H - 74 : H - 150, nar ? 14 : 24, PK, 1.1); rub(q, ceil(w * D), ceil(H * D)); });
      LAY = [a, b]; const m = 1.5; SPR = BIG.map((c, i) => sheet(F1 * m, F1 * m, D, (q) => { ch(q, c, F1 * m / 2, F1 * m / 2, F1, i === 0 ? BL : WH); rub(q, ceil(F1 * m * D), ceil(F1 * m * D), .9); }));
      const rh = TXS * 3.1; SEGS = [[[0, 0, nar ? w : 300, nar ? 66 : 104, 'h', .5]].concat(ROW.map(y => [nar ? 60 : 136, y - rh / 2, nar ? w - 60 : 390, rh, 'h', .62]), [nar ? [0, 344, w, H - 344, 'h', .9] : [w - 430, 40, 430, H - 40, 'h', 1]]), [[nar ? w * .82 : w - 100, 0, nar ? w * .18 : 100, nar ? H * .5 : 220, 'v', .4]].concat(COLX.map((x, i) => [x - (nar ? 22 : 74), Y1 + F1 * .5, nar ? 44 : 104, F1 * .12 + (nar ? FP * (2.5 + (T1[i][1].length + T1[i][2].length) * 1.04) : FP * (.4 + max(1.55 + T1[i][1].length * 1.04, 3.9 + T1[i][2].length * 1.04))), 'v', .8]), [nar ? [COLX[3] - 13, H - 78, 26, 74, 'v', .3] : [30, H - 190, 60, 150, 'v', .3]])]; };
    make();
    const P0 = BIG.map((_, i) => [X0, ROW[i], F0 / F1]), P1 = BIG.map((_, i) => [COLX[i], Y1, 1]), M = P0.map(q => new Mv(q));
    // 黒板消しの道：残す4字をよけて、往復する
    const PATH = nar ? [[[w + 30, 34], [10, 34], [90, 100], [w, 100], [90, 160], [w, 160], [90, 220], [w, 220], [90, 280], [w, 280], [90, 345], [w, 345], [-10, 420], [w, 420], [0, H - 20], [w + 60, H - 20]], [[w * .9, -30], [w * .9, 120], [-10, 140], [w, 140], [-10, 215], [w, 215], [-10, 290], [w, 290], [-10, 365], [w, 365], [-10, 440], [w, 440], [0, H - 14], [w + 60, H - 14]]] : [[[w + 60, 60], [40, 60], [214, 165], [w, 165], [214, 275], [w, 275], [214, 385], [w, 385], [214, H - 30], [w + 90, H - 30]], [[w - 50, -60], [w - 50, 200], [30, 238], [w, 238], [30, 340], [w, 340], [30, 440], [w, 440], [20, H - 20], [w + 90, H - 20]]];
    const PL = PATH.map(p => { const l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return l; }), EW = nar ? 88 : 132, ER = 2.1, along = (k, u) => { const l = PL[k], d = u * l[l.length - 1]; let i = 0; while (i < l.length - 2 && l[i + 1] < d) i++; const t = inv(l[i], l[i + 1], d); return [i, lerp(PATH[k][i][0], PATH[k][i + 1][0], t), lerp(PATH[k][i][1], PATH[k][i + 1][1], t)]; };
    let p = 99, from = 0; const tmp = document.createElement('canvas'); tmp.width = ceil(w * D); tmp.height = ceil(H * D); const tg = tmp.getContext('2d');
    S.go = (i, q) => { if (p > 1) from = q; else from = i === from ? from : q; p = 0; const to = i ? P1 : P0; M.forEach((m, k) => m.go(to[k], ER - .15 + k * .2, .95, ease.inOutCubic)); };
    S.say = (i) => { sr.textContent = i ? '国語、縦書きの詩「めぐる」。' : '理科、横書きの「水のめぐり」。'; };
    S.tick = (dt) => { p += dt; M.forEach(m => m.step(dt)); };
    const board = sheet(w, h, dpr, (q) => { q.fillStyle = '#1f4f3f'; q.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++){ q.save(); q.translate(r() * w, r() * H); q.rotate((r() - .5) * .5); q.fillStyle = `rgba(226,240,228,${.004 + r() * .01})`; const a = 90 + r() * 260, b = 20 + r() * 50; for (let k = 0; k < 4; k++){ q.beginPath(); q.ellipse(0, 0, a * (.35 + k * .1), b * (.35 + k * .14), 0, 0, TAU); q.fill(); } q.restore(); } for (let i = 0; i < w * H / 30; i++){ q.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '0,20,10'},${r() * .06})`; q.fillRect(r() * w, r() * H, 1.4, 1.4); }
      const l = q.createLinearGradient(0, H - 8, 0, h); l.addColorStop(0, '#e0b67a'); l.addColorStop(.14, '#c69352'); l.addColorStop(.22, '#a87338'); l.addColorStop(1, '#8a5a28'); q.fillStyle = l; q.fillRect(0, H, w, TR); for (let i = 0; i < 60; i++){ q.fillStyle = `rgba(70,36,8,${r() * .16})`; q.fillRect(r() * w, H + 8 + r() * (TR - 8), 60 + r() * 200, 1); } q.fillStyle = 'rgba(0,20,10,.35)'; q.fillRect(0, H - 3, w, 3);
      [[WH, 26, 46], [YE, 78, 30], [PK, 114, 38], [BL, 160, 24]].forEach(([c, x, a]) => { const X = nar ? x * .5 + 2 : x, Y = H + (nar ? 4 : 10); q.fillStyle = 'rgba(50,24,4,.4)'; q.fillRect(X + 2, Y + 8, a * (nar ? .5 : 1), nar ? 3 : 5); q.fillStyle = c; q.beginPath(); q.roundRect(X, Y, a * (nar ? .5 : 1), nar ? 7 : 11, 4); q.fill(); }); });
    const stick = (x, y, col, v) => { const z = nar ? .6 : 1; g.save(); g.translate(x, y); g.rotate(v ? -.75 : -.6); g.scale(z, z); g.fillStyle = 'rgba(0,16,8,.35)'; g.fillRect(8, 6, 54, 12); g.fillStyle = col; g.beginPath(); g.roundRect(0, -6, 56, 12, 4); g.fill(); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 1, 56, 5); g.restore(); };
    S.draw = () => {
      g.drawImage(board, 0, 0, w, h); const c = S.cur, done = p > 12, ghost = (k, a) => { g.globalAlpha = a; g.drawImage(LAY[k], 0, 0, w, H); g.globalAlpha = 1; };
      if (done) ghost(c, 1); else { const u = ease.inOutSine(clamp((p - .15) / (ER - .15)));
        if (from !== c){ ghost(from, .028); if (u < 1){ tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, tmp.width, tmp.height); tg.drawImage(LAY[from], 0, 0); if (u > 0){ tg.scale(D, D); tg.globalCompositeOperation = 'destination-out'; tg.lineWidth = EW; tg.lineJoin = 'round'; tg.lineCap = 'butt'; const [i, x, y] = along(from, u); tg.beginPath(); PATH[from].slice(0, i + 1).forEach(([a, b], n) => n ? tg.lineTo(a, b) : tg.moveTo(a, b)); tg.lineTo(x, y); tg.stroke(); } g.drawImage(tmp, 0, 0, w, H); } }
        // 書く：1行ずつ、チョークの先まで見せる
        let t = from === c ? 0 : ER + 1.35; for (const [n, [x, y, a, b, dir, d]] of SEGS[c].entries()){ const k = clamp((p - t) / d); t += d + .06; if (k <= 0 || a <= 0) continue; const v = dir === 'v', aa = v ? a : a * k, bb = v ? b * k : b, X = max(0, x), Y = max(0, y), ww = min(w, x + aa) - X, hh = min(H, y + bb) - Y; if (ww <= 0 || hh <= 0) continue; g.drawImage(LAY[c], X * D, Y * D, ww * D, hh * D, X, Y, ww, hh); if (k < 1){ const jig = sin(p * 34) * (v ? a : b) * .16; stick(v ? x + a / 2 + jig : x + aa, v ? y + bb : y + b / 2 + jig, n ? WH : YE, v); } }
        if (from !== c && u < 1 && p > .05){ const [i, x, y] = along(from, u), z = nar ? .66 : 1; g.save(); g.translate(x, y); g.rotate(PI / 2 + .06 * sin(p * 20)); g.scale(z, z); g.fillStyle = 'rgba(0,16,8,.4)'; g.beginPath(); g.roundRect(-64, -20, 140, 58, 6); g.fill(); g.fillStyle = '#e9e4d2'; g.beginPath(); g.roundRect(-70, -28, 140, 56, 5); g.fill(); g.fillStyle = '#2b4c9b'; g.beginPath(); g.roundRect(-70, -22, 140, 44, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(-64, -18, 128, 5); g.fillStyle = '#d9b36a'; g.fillRect(-70, -7, 140, 14); g.restore(); } }
      // 移る先の印：ふき終わるころに、点線の四角が先に出て、字が着くと消える
      if (!done && from !== c) M.forEach((m, i) => { const [x, y, s] = m.b, a = sm(ER * .62, ER * .85, p) * (1 - sm(.7, 1, m.k)); if (a <= 0) return; const z = F1 * s * .56; g.save(); g.globalAlpha = a * .75; g.strokeStyle = YE; g.lineWidth = nar ? 1.4 : 2.4; g.setLineDash(nar ? [4, 4] : [8, 7]); g.strokeRect(x - z, y - z, z * 2, z * 2); g.restore(); });
      M.forEach((m, i) => { const [x, y, s] = m.v, k = m.k, up = k > 0 && k < 1 ? sin(PI * k) : 0, z = F1 * 1.5 * s * (1 + up * .1), bx = up * (nar ? 8 : 40); g.save(); g.translate(x + bx, y); g.rotate(-up * .12); g.drawImage(SPR[i], -z / 2, -z / 2, z, z); g.restore(); });
    };
    S.fonts(`40px ${KY}`, '水雲雨川', () => { make(); });
  }, { seq:[[2.6, 1]], still:14 }),
};

Object.assign(IT.board, {
  recipe:[['画面', '上の9割が黒板、下の1割が木の粉受け。粉受けの右に、時間割の札（ボタン）を2枚置く'], ['理科（横書き）', '左に水・雲・雨・川を76pxで縦に4つ。その右に25pxの説明を2行ずつ、右半分に図。題は40px'], ['国語（縦書き）', '同じ4字を104pxで上の段へ、右から順に並べる。その下に37pxの詩を縦に書き、続きの言葉は次の行へ下げる'], ['書体', '教科書体（UDデジタル教科書体など）。1字ずつ、わずかに傾け、大きさを変える'], ['チョーク', '白 #f4f3ea、黄 #f6e27a、桃 #f5a9b0、水 #a9d8ea の4色。小さな穴とななめの筋で字をけずり、かすれさせる'], ['黒板', '緑 #1f4f3f に、ふいたあとの白いむら。消した字は、3%だけうすく残る'], ['消す', '2.6秒から約2秒。黒板消しが、4字のある左の列をよけて往復する'], ['移る', '行き先に黄色の点線の四角が先に出る。4字が0.2秒ずつ遅れて、0.95秒で左の列から上の段へ動く。途中で少しふくらんだ道を通る'], ['書く', '題を0.4秒、詩を右の行から1行0.8秒ずつ。チョークの先が、いま書いている所を追う']],
  reduce:'国語の詩が書き上がった1枚で止めます。札を押すと、動きなしで黒板が入れかわります。',
  prompt:`学校の黒板を使った、学習の画面を作ってください。理科の横書きの板書が消され、残った4字「水・雲・雨・川」から、国語の縦書きの詩が始まります。HTML・CSS・Canvas だけで作ります。
・主役：4つの漢字「水・雲・雨・川」。理科でも国語でも、同じ字を消さずに使い回す。
・理科の板書（横書き）：左の上に題「水のめぐり」（黄・40px・下線つき）。左の列に4字を76pxで縦に並べ、その右に説明を25pxで2行ずつ書く。右半分に、海から水蒸気がのぼり、雲になり、雨になり、川になって海へもどる線の図を描く。
・国語の板書（縦書き）：4字を104pxで上の段に、右から左へ並べる。それぞれの下に詩を37pxで縦に書く。「水は だまって／のぼる」「雲は ゆっくり／まよう」「雨は いっせいに／話しだす」「川は そのつづきを／海まで話す」。続きの言葉は、左の行へ移して下げる。右の端に題「めぐる」、左の端に「四年二組」。
・見た目：黒板は緑 #1f4f3f で、ふいたあとの白いむらを入れる。チョークは白 #f4f3ea・黄 #f6e27a・桃 #f5a9b0・水色 #a9d8ea。書体は教科書体。字の中に小さな穴と筋を入れてかすれさせ、1字ずつ少し傾ける。下の端に木の粉受けとチョーク。
・動き1（2.6秒から約2秒）：青い黒板消しが、4字の列をよけて左右に往復し、ほかの字と図を消す。消えた字は3%だけうすく残す。
・動き2：4字が、水から順に0.2秒ずつ遅れて、左の列から上の段へ0.95秒で移り、大きくなる。
・動き3：題、詩の順に、右の行から1行0.8秒で上から下へ書く。書いている所にチョークの先を見せる。
・操作：粉受けの上の札「3時間目 理科」「4時間目 国語」で切りかえる。もどる時も、消す・移る・書くの順にする。
・スマホ：理科は図を下に置く。国語は4つの漢字（41px）の間を、漢字の半分ほどあけて、4つの別の字と分かるようにする。1つの漢字の下に、詩を27pxの1行で縦に書く。
・字は絵で描き、同じ内容を読み上げ用の文でも置く。札は本物の button と aria-pressed。動きを減らす設定では、国語の画面で止める。
・入れない物：光る文字、黒板の外の教室の絵、実在の詩の引用。`,
  code:`/* 同じ4つの字を、2つの並べ方で置く */
.黒板 { display:grid; }
.理科 { writing-mode:horizontal-tb; }          /* 字は左の列、説明は右へのびる */
.国語 { writing-mode:vertical-rl; }            /* 字は上の段、詩は下へのびる */
// 移る前と後の場所を測り、差の分だけ動かす（どの字がどこへ行ったか、目で追える）
const 前 = 字.getBoundingClientRect(); 黒板.className = '国語'; const 後 = 字.getBoundingClientRect();
字.animate([
  { transform:\`translate(\${前.x - 後.x}px, \${前.y - 後.y}px) scale(\${前.width / 後.width})\` },
  { transform:'none' },
], { duration:950, delay:番号 * 200, easing:'cubic-bezier(.65, 0, .35, 1)', fill:'backwards' });`,
});

/* ---------- ファスナーのお知らせ ---------- 左の黄色いページと右の緑のページは、どちらも5つの帯。ファスナーが下りた所から、黄色の帯がやせて、できたすき間へ緑の帯が入る */
// 空白が、折り返してよい所。{漢字|かな} は、ふりがな
const ZP = [['{台風|たいふう}が {来|き}ます。', '大型の 台風9号が 接近して います。'],
  ['{今日|きょう}の {夜|よる}、 {雨|あめ}と {風|かぜ}が {強|つよ}く なります。', '今夜は 暴風雨の おそれが あります。'],
  ['{川|かわ}の {近|ちか}くは、 とても {危|あぶ}ないです。', '河川の 氾濫に 厳重に 警戒して ください。'],
  ['{高|たか}い ところへ {逃|に}げて ください。', '高台か 上階へ、 速やかに 避難して ください。'],
  ['{小学校|しょうがっこう}で {寝|ね}る ことが できます。', '市立小学校に 避難所を 開設しました。']];
const zpY = (t) => t.split(' ').map(q => `<span>${q.replace(/\{(.+?)\|(.+?)\}/g, (_, a, b) => `<ruby${b.length > 3 && b.length >= a.length * 2 ? ` class="l${b.length > 5 ? ' ll' : ''}"` : ''}>${a}<rt>${b}</rt></ruby>`)}</span>`).join(' '), zpG = (t) => t.split(' ').map(q => `<span>${q}</span>`).join('');
IT.zip = { name:'2つのお知らせを、ファスナーで1文ずつかみ合わせる', en:'Zipping Two Notices Together', h:590, wide:true, tags:['対訳', 'やさしい日本語', '絵文字のような図', 'つまみで操作'],
  desc:'台風のお知らせを、やさしい日本語（黄）と、いつもの書き方（緑）で並べた画面。ファスナーを下ろすと、緑の帯の先が、黄色の言葉を1つずつ押し上げながら、同じ意味の文のすぐ下へ入ります。離れていた2ページが1文ごとの組になり、空いた右半分には、台風から避難所までが1枚につながった絵が現れます。市役所や学校のお知らせ、外国語とのならべ書き、専門の言葉と言いかえを見くらべるページに。',
  init:(el) => lay(el, 'zip', `
    <div class="bar"><b class="ttl">台風のお知らせ</b><p class="lg"><span class="y">やさしい日本語</span><span class="g">いつもの書き方</span></p><label><span>文をかみ合わせる</span><input type="range" min="0" max="100" value="0" step="1"></label></div>
    <div class="rows">${ZP.map(([a, b]) => `<p class="ya">${zpY(a)}</p><p class="ga">${zpG(b)}</p>`).join('')}</div>`, (S) => {
    const { g, w, h, nar } = S, ya = S.$$('.ya'), ga = S.$$('.ga'), inp = S.$('input'), bar = S.$('.bar'), Y0 = bar.offsetHeight, HW = round(w / 2), YE = '#ffd21f', GR = '#0f4c4a', BK = '#141414', WL = nar ? 36 : 84, VG = nar ? 7 : 15;
    // 段の高さ：広い画面は5等分。スマホは、文の行数に合わせて決める
    let RY = [], RQ = [], WD = []; const measure = () => { const a = ya.map(e => e.offsetHeight), b = ga.map(e => e.offsetHeight), n = a.map((v, i) => v + b[i]), pad = (h - Y0 - n.reduce((x, y) => x + y, 0)) / 5; RY = [Y0]; n.forEach((v, i) => { const H = nar ? v + pad : (h - Y0) / 5; RY.push(RY[i] + H); RQ[i] = nar ? (a[i] + pad * .5) / H : .57; }); S.box.dataset.pad = round(pad); WD = ya.map(e => [...e.querySelectorAll(':scope > span')].map(q => [q, q.offsetLeft + q.offsetWidth])); }; measure();
    document.fonts.ready.then(() => { if (S.box.isConnected){ measure(); S.redraw(); } });
    let z = 0, from = 0, p = 99, dur = 6.2; const show = () => { const v = round(z * 100); if (+inp.value !== v) inp.value = v; inp.setAttribute('aria-valuetext', z < .02 ? '2ページに分かれている' : z > .98 ? '5つの文が、ぜんぶかみ合った' : `${ZP.filter((_, i) => K(i) > .9).length}つの文がかみ合った`); };
    // つまみは先に下りる。緑の文は、つまみが段を通りぬけてから動き出す（どこで止めても、つまみが文にかからない）
    const U = 7.4, K = (i) => clamp((z * U - i - 1.4) / 2);
    S.go = (i) => { from = z; p = 0; };
    inp.addEventListener('input', () => { S.user = true; z = +inp.value / 100; p = 99; show(); S.redraw(); });
    S.tick = (dt) => { if (S.user || p > dur) return; p += dt; z = lerp(from, S.cur, ease.inOutSine(clamp(p / dur))); show(); };
    const L = (...q) => { g.beginPath(); q.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke(); }, box = (x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, a, b, r); g.fill(); };
    // 坂を登る4人：荷物の人、子ども、つえの人、先に立って指す人
    const FOLK = [{ s:1, bag:1 }, { s:.7 }, { s:.94, cane:1, r:.1 }, { s:1, point:1 }], BED = [[YE, GR], [GR, YE]];
    const man = (x, y, s, o) => { g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.r || 0); g.strokeStyle = g.fillStyle = BK; g.lineCap = g.lineJoin = 'round'; const a = sin(o.t) * 13; g.beginPath(); g.arc(6, -71, 10, 0, TAU); g.fill(); g.lineWidth = 9; L([-3, -26], [6 + a * .6, -14], [a * 1.2, 0], [a * 1.2 + 5, 0]); L([-3, -26], [4 - a * .6, -14], [-a * 1.2 - 3, 0], [-a * 1.2 + 2, 0]);
      if (o.bag){ g.fillStyle = GR; g.lineWidth = 3; g.beginPath(); g.roundRect(-24, -57, 19, 29, 6); g.fill(); g.stroke(); g.fillStyle = YE; g.fillRect(-20, -42, 11, 4); g.fillStyle = BK; } g.lineWidth = 16; L([2, -50], [-3, -29]); g.lineWidth = 7;
      if (o.point) L([2, -51], [15, -58], [28, -68]); else L([2, -51], [10 - a * .7, -40], [19 - a * .5, -44]); L([2, -51], [-8 + a * .6, -40], [-4 + a * .8, -30]); if (o.cane){ g.lineWidth = 4; L([19 - a * .5, -46], [25 - a * .7, 1]); } g.restore(); };
    /* 右の絵：1文に1段。台風の雨が川にふり、坂を登った先の学校で寝るまでを、1枚でつなぐ */
    const art = (T) => {
      const X = HW, W = w - HW, [, y1, y2, y3, y4] = RY, H = (i) => RY[i + 1] - RY[i], lw = nar ? .55 : 1; g.save(); g.beginPath(); g.rect(X, Y0, W, h - Y0); g.clip(); g.fillStyle = '#fff'; g.fillRect(X, Y0, W, h - Y0); g.lineCap = g.lineJoin = 'round';
      // 1 台風：3本の雲の腕がうずをまく。ななめ上から見た、つぶれた円
      { const R = nar ? W * .62 : W * .43, cx = X + W * (nar ? .52 : .43), cy = Y0 + (nar ? H(0) * .5 : H(0) * .74); g.save(); g.translate(cx, cy); g.scale(1, nar ? .8 : .56); g.rotate(-T * .45); const sp = (ph, r0, thick, col, n = 34) => { const o = [], q = []; for (let i = 0; i <= n; i++){ const t = i / n, an = ph + t * 4.3, r = R * r0 * pow(1 - t * .8, 1.15), d = R * thick * pow(sin(PI * min(1, t * .62 + .02)), .8); o.push([cos(an) * r, sin(an) * r]); q.push([cos(an) * max(0, r - d), sin(an) * max(0, r - d)]); } g.fillStyle = col; g.beginPath(); o.concat(q.reverse()).forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.fill(); };
        for (let k = 0; k < 3; k++) sp(k * TAU / 3 + .5, 1.12, .035, BK); for (let k = 0; k < 3; k++) sp(k * TAU / 3, 1, .33, GR); g.fillStyle = GR; g.beginPath(); g.arc(0, 0, R * .36, 0, TAU); g.fill(); for (let k = 0; k < 3; k++) sp(k * TAU / 3 + .34, .8, .035, '#fff'); for (let k = 0; k < 3; k++) sp(k * TAU / 3 + 1.3, .56, .04, YE); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, R * .13, 0, TAU); g.fill(); g.strokeStyle = BK; g.lineWidth = R * .03; g.stroke(); g.restore(); }
      // 2〜4 雨：上は太く、下へ行くほど細い
      { const gap = nar ? 23 : 40, y9 = y4 - 4; g.strokeStyle = BK; for (let i = -1; i < W / gap + 9; i++) for (let j = 0; j < 6; j++){ const q = mod(T * .62 + i * .37 + j / 6, 1), yy = y1 - H(1) * .12 + q * (y9 - y1), f = clamp((yy - y1) / (y9 - y1)), xx = X + i * gap - (yy - y1) * .42 + j * 7, l = (nar ? 15 : 25) * (1 - f * .4) * (.7 + .5 * mod(i * .61 + j * .27, 1)); g.lineWidth = lerp(5.4, 1.8, sm(.2, .6, f)) * lw; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx - l * .42, yy + l); g.stroke(); } }
      // 2 風：しなる木と、裏返って飛ぶかさ
      { const k = nar ? .86 : H(1) / 104, x = X + W * (nar ? .8 : .93), y = y2 + 8, b = -26 - 7 * sin(T * 2.6) - 4 * sin(T * 5.3); g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = '#fff'; g.lineWidth = 17; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(4, -44, b, -78); g.stroke(); g.strokeStyle = BK; g.lineWidth = 9; g.stroke(); for (let i = 0; i < 8; i++){ const a = i / 7, X1 = b + 8 - a * 14, Y1 = -78 + (i % 4) * 9 - 8, d = sin(T * 7 + i * 1.3) * 5; g.fillStyle = GR; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X1 + 12, Y1 - 8); g.quadraticCurveTo(X1 - 18, Y1 - 20 + d, X1 - 48 - (i % 3) * 8, Y1 + 2 + d); g.quadraticCurveTo(X1 - 16, Y1 + 8 + d, X1 + 12, Y1 + 8); g.closePath(); g.fill(); g.stroke(); } g.restore();
        const u = nar ? .62 : .86 * H(1) / 104, ux = X + W * (nar ? .26 : .7) + sin(T * .9) * W * .035, uy = y1 + H(1) * (nar ? .28 : .56) + sin(T * 1.7) * 6; g.save(); g.translate(ux, uy); g.rotate(-.75 + .22 * sin(T * 1.3)); g.scale(u, u); g.beginPath(); g.moveTo(-44, -30); g.quadraticCurveTo(-24, 6, 0, 8); g.quadraticCurveTo(24, 6, 44, -30); g.quadraticCurveTo(30, -18, 18, -27); g.quadraticCurveTo(0, -12, -18, -27); g.quadraticCurveTo(-30, -18, -44, -30); g.closePath(); g.fillStyle = YE; g.strokeStyle = '#fff'; g.lineWidth = 13; g.stroke(); g.fill(); g.strokeStyle = BK; g.lineWidth = 5; g.stroke(); L([-18, -27], [0, 8], [18, -27]); L([0, 8], [0, 48]); g.beginPath(); g.arc(-7, 48, 7, 0, PI); g.stroke(); g.restore(); }
      // 3 川：波がしらが白くくだけ、土手をこえそうに流れる
      { const hh = H(2), lam = nar ? 15 : 27, wave = (yy, a, s, c, foam) => { const Y = (x) => yy - a * pow(.5 + .5 * sin(x / lam + s), 2.4); g.fillStyle = c; g.beginPath(); g.moveTo(X, y3 + 4); for (let x = 0; x <= W + 4; x += 4) g.lineTo(X + x, Y(x)); g.lineTo(X + W, y3 + 4); g.fill(); g.strokeStyle = foam; g.lineWidth = 6 * lw; g.beginPath(); for (let x = -4; x <= W + 4; x += 4) x < 0 ? g.moveTo(X + x, Y(x)) : g.lineTo(X + x, Y(x)); g.stroke();
          for (let n = floor((s) / TAU) - 1; n < (W / lam + s) / TAU + 1; n++){ const cx = X + ((n + .25) * TAU - s) * lam; g.fillStyle = foam; for (const [dx, dy, r] of [[0, 1, 6], [-9, 3, 5], [-16, 8, 3.6], [-19, -3, 2.4], [-11, -8, 2]]){ g.beginPath(); g.arc(cx + dx * lw, yy - a + dy * lw, r * lw, 0, TAU); g.fill(); } } };
        wave(y2 + hh * .44, hh * .24, T * 1.1, GR, BK); const s = nar ? 25 : 46, tx = X + W * (nar ? .5 : .22), ty = y2 + hh * .42 + sin(T * 1.6) * 2; g.save(); g.translate(tx, ty); g.rotate(.05 * sin(T * 1.3)); g.strokeStyle = BK; g.lineWidth = s * .16; L([0, s * .8], [0, y3 - ty]); g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 1.1, s * .85); g.lineTo(-s * 1.1, s * .85); g.closePath(); g.strokeStyle = '#fff'; g.lineWidth = s * .42; g.stroke(); g.fillStyle = YE; g.strokeStyle = BK; g.lineWidth = s * .22; g.stroke(); g.fill(); box(-s * .1, -s * .36, s * .2, s * .68, BK, s * .1); g.beginPath(); g.arc(0, s * .56, s * .13, 0, TAU); g.fill(); g.restore();
        wave(y2 + hh * .78, hh * .2, T * 1.5 + 2, GR, '#fff'); box(X, y3 - 3 * lw, W, 6 * lw, BK); g.strokeStyle = '#fff'; g.lineWidth = 3.5 * lw; for (let i = 0; i < (nar ? 5 : 11); i++){ const q = mod(i * .29 - T * .13, 1), x = X - 40 + q * (W + 80), y = y2 + hh * (.84 + (i % 3) * .055); L([x, y], [x + (nar ? 14 : 34), y]); } }
      // 4 坂：段のついた道を登り、上の学校の入口へ
      const hy = (q) => y4 - H(3) * (.05 + .42 * sm(.04, .84, q)), tw = X + W * (nar ? .76 : .82), tb = hy(1);
      { const k = nar ? .5 : 1, x0 = tw, ww = X + W * .97 - tw, ty = y3 + H(3) * .24; g.strokeStyle = BK; g.lineWidth = 3.5 * lw; L([x0 + ww * .5, ty - 16 * k], [x0 + ww * .5, y3 - 6]); g.fillStyle = YE; g.beginPath(); g.moveTo(x0 + ww * .5, y3 - 7); for (let i = 0; i <= 8; i++) g.lineTo(x0 + ww * .5 - i * 4.6 * k, y3 - 7 + sin(T * 9 + i * .8) * i * .45 * k); for (let i = 8; i >= 0; i--) g.lineTo(x0 + ww * .5 - i * 4.6 * k, y3 - 7 + 14 * k + sin(T * 9 + i * .8) * i * .45 * k); g.closePath(); g.stroke(); g.fill();
        box(x0, ty, ww, y4 - ty + 6, '#fff'); g.strokeStyle = BK; g.lineWidth = 6 * lw; g.strokeRect(x0, ty, ww, y4 - ty + 20); g.fillStyle = BK; g.beginPath(); g.moveTo(x0 - 8 * k, ty + 2); g.lineTo(x0 + ww * .5, ty - 19 * k); g.lineTo(x0 + ww + 8 * k, ty + 2); g.fill(); const r = nar ? 6.5 : 11, cy = ty + r * 1.55, kx = nar ? 0 : -ww * .2; g.fillStyle = YE; g.beginPath(); g.arc(x0 + ww / 2 + kx, cy, r, 0, TAU); g.fill(); g.lineWidth = 3 * lw; g.stroke(); L([x0 + ww / 2 + kx, cy - r * .6], [x0 + ww / 2 + kx, cy], [x0 + ww / 2 + kx + r * .45, cy + r * .2]); const dw = ww * (nar ? .46 : .3), dx = x0 + ww * (nar ? .5 : .74), dy = nar ? cy + r * 1.35 : ty + 8; box(dx - dw / 2, dy, dw, tb - dy + 2, YE); g.strokeRect(dx - dw / 2, dy, dw, tb - dy + 2); L([dx, dy], [dx, tb]); }
      g.fillStyle = YE; g.strokeStyle = BK; g.lineWidth = 5 * lw; g.beginPath(); g.moveTo(X - 9, y4 + 9); for (let i = 0; i <= 40; i++) g.lineTo(X - 6 + (W + 12) * i / 40, hy(i / 40)); g.lineTo(X + W + 9, y4 + 9); g.fill(); g.stroke(); g.lineWidth = 3 * lw; for (let i = 0; i < 12; i++){ const q = .06 + i * .064, y = hy(q) + (nar ? 6 : 11); L([X + W * q, y], [X + W * (q + .026), y - (hy(q) - hy(q + .026))]); } for (let i = 0; i < 7; i++){ const x = X + W * (.24 + i * .115), y = y4 - 5 * lw; if (hy((x - X) / W) < y - 16 * lw) L([x - 5 * lw, y - 7 * lw], [x, y], [x + 5 * lw, y - 7 * lw]); }
      const s4 = H(3) / (nar ? 215 : 156); FOLK.forEach((o, i) => { const k = (nar ? [.12, .29, .47, .65] : [.13, .29, .47, .66])[i] + .014 * sin(T * .7 + i); man(X + W * k, hy(k) + 1, s4 * o.s, { ...o, t:T * 6 + i * 1.7 }); });
      // 5 学校の中：窓の外は雨、明かりの下で2人が寝る
      { const hh = H(4), a = X + W * .05, b = X + W * .97, t = y4 + hh * .07; box(X, y4, W, hh + 2, BK); box(a, t, b - a, h - t, '#fff'); const nw = nar ? 2 : 3, wh = hh * (nar ? .16 : .3), ww = nar ? W * .22 : W * .13; for (let i = 0; i < nw; i++){ const x = a + (b - a) * (nar ? [.07, .69][i] : [.05, .23, .8][i]), y = t + hh * .06; box(x, y, ww, wh, GR); g.save(); g.beginPath(); g.rect(x, y, ww, wh); g.clip(); g.strokeStyle = '#fff'; g.lineWidth = 2 * lw; for (let k = 0; k < 7; k++){ const q = mod(T * .9 + k * .37, 1); L([x + ww * (k / 5) - q * 8, y + wh * (q * 1.3 - .2)], [x + ww * (k / 5) - q * 8 - 4 * lw, y + wh * (q * 1.3 - .2) + 9 * lw]); } g.restore(); g.strokeStyle = BK; g.lineWidth = 4 * lw; g.strokeRect(x, y, ww, wh); L([x + ww / 2, y], [x + ww / 2, y + wh]); }
        const lx = a + (b - a) * (nar ? .5 : .6), sw = .05 * sin(T * 1.1); g.save(); g.translate(lx, t); g.rotate(sw); const ll = hh * (nar ? .1 : .14), le = nar ? 11 : 24; g.strokeStyle = BK; g.lineWidth = 3 * lw; L([0, 0], [0, ll]); g.fillStyle = BK; g.beginPath(); g.moveTo(-le * .3, ll); g.lineTo(le * .3, ll); g.lineTo(le, ll + le * .7); g.lineTo(-le, ll + le * .7); g.fill(); g.fillStyle = YE; g.beginPath(); g.ellipse(0, ll + le * .72, le * .62, le * .3, 0, 0, PI); g.fill(); g.restore();
        const bw = nar ? (b - a) * .84 : (b - a) * .43, bh = nar ? hh * .24 : hh * .36; BED.forEach(([c, d], i) => { const x = nar ? a + (b - a) * .08 : a + (b - a) * (.04 + i * .5), y = nar ? h - hh * (.375 - i * .315) : h - hh * .11, br = bh * .04 * sin(T * 1.8 + i * 1.4); box(x, y - bh * .16, bw, bh * .26, BK, 3); box(x + bw * .02, y - bh * .42, bw * .2, bh * .27, d === YE ? YE : GR, bh * .1); g.fillStyle = BK; g.beginPath(); g.arc(x + bw * .135, y - bh * .52, bh * .235, 0, TAU); g.fill(); const q = () => { g.beginPath(); g.moveTo(x + bw * .23, y - bh * .16); g.lineTo(x + bw * .23, y - bh * .5 - br); g.bezierCurveTo(x + bw * .36, y - bh * .98 - br * 2, x + bw * .56, y - bh * .74 - br, x + bw * .7, y - bh * .66); g.bezierCurveTo(x + bw * .82, y - bh * .72, x + bw * .92, y - bh * .62, x + bw * .97, y - bh * .16); g.closePath(); }; g.save(); q(); g.fillStyle = c; g.fill(); g.clip(); if (i){ g.fillStyle = d; for (let m = 0; m < 9; m++) for (let n = 0; n < 4; n++){ g.beginPath(); g.arc(x + bw * (.3 + m * .085 + (n % 2) * .042), y - bh * (.24 + n * .2) - br, bh * .045, 0, TAU); g.fill(); } } else { g.fillStyle = d; for (let m = 0; m < 6; m++) g.fillRect(x + bw * (.34 + m * .115), y - bh - 4, bw * .045, bh); } g.restore(); g.strokeStyle = BK; g.lineWidth = 4 * lw; q(); g.stroke(); }); }
      g.restore(); };
    S.box.dataset.fig = `登る人${FOLK.length}|寝る人${BED.length}|組${ZP.length}`;
    S.draw = (T) => {
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); if (z > .001) art(T);
      ZP.forEach((_, i) => { const k = K(i), y = RY[i], H = RY[i + 1] - y, Q = RQ[i], yh = H * Q, a = ease.inOutCubic(clamp(k / .34)), b = ease.inOutCubic(clamp((k - .06) / .76)), hit = clamp((k - .8) / .2), kick = hit > 0 && hit < 1 ? sin(hit * PI * 2) * (1 - hit) * (nar ? 4 : 9) : 0, gy = y + H * Q * a, gx = lerp(HW, 0, b) + kick, wl = min(WL, (HW - gx) * .8);
        // 黄の帯の下を、緑の帯の先（くさび）が進む
        g.fillStyle = YE; g.fillRect(0, y - .4, HW, H + .8); const e = ease.outCubic(clamp((k - .62) / .38)); if (e > 0){ g.beginPath(); g.roundRect(HW - 20, y + 1, 20 + (nar ? 6 : 15) * e, yh - 2, [0, nar ? 5 : 11, nar ? 5 : 11, 0]); g.fill(); }
        g.fillStyle = GR; g.beginPath(); if (gx >= HW - .5) g.rect(HW, gy - .4, w - HW, y + H - gy + .8); else { g.moveTo(gx - wl, y + H + .4); g.lineTo(gx, y + yh); g.lineTo(HW, y + yh); g.lineTo(HW, gy); const r = min(w, gx + (w - HW)); if (r > HW){ g.lineTo(r, gy); g.lineTo(r, y + H + .4); } else g.lineTo(HW, y + H + .4); } g.closePath(); g.fill();
        if (k > 0 && k < .84 && gx < HW - 3){ g.strokeStyle = BK; g.lineWidth = nar ? 2 : 3.5; L([max(0, gx - wl), y + H - (gx - wl < 0 ? H * (1 - Q) * clamp(-(gx - wl) / wl) : 0)], [max(0, gx), y + yh], [HW, y + yh]); }
        // 言葉は、くさびが来る前に、右から順に坂のように持ち上がる
        const up = (H - yh) / 2; ya[i].style.transform = `translate(0, ${(y - Y0 + H / 2).toFixed(2)}px) translate(0, -50%)`; WD[i].forEach(([q, xr]) => { const v = ease.inOutSine(clamp(((nar ? HW : xr) - gx) / 260 + 1)) * sm(0, .26, k); q.style.transform = `translate(0, ${(-up * v).toFixed(2)}px)`; });
        ga[i].style.transform = `translate(${(gx + (nar ? 5 : 20) * (1 - b)).toFixed(2)}px, ${(lerp(y + H / 2, y + yh + (H - yh) / 2, a) - Y0).toFixed(2)}px) translate(0, -50%)`; if (i && (k <= 0 || k >= 1)){ g.fillStyle = k >= 1 ? BK : 'rgba(0,0,0,.2)'; g.fillRect(0, y - (k >= 1 ? 1.5 : .5), k >= 1 ? HW : w, k >= 1 ? 3 : 1); } });
      // ファスナー：つまみより下は、左右の歯がはなれて、すき間が開いている
      const q6 = z * U, n0 = min(4, floor(q6)), fy = q6 >= 5 ? h + (q6 - 5) * 160 : lerp(RY[n0], RY[n0 + 1], q6 - n0) + 10 * (1 - clamp(q6)), th = nar ? 9 : 12, sp = (y) => VG * (1 - Math.exp(-max(0, y - fy) / (nar ? 60 : 90)));
      if (fy < h){ g.fillStyle = BK; g.beginPath(); g.moveTo(HW - 1, fy); for (let y = fy; y <= h + 8; y += 8) g.lineTo(HW - sp(y) - 1.5, y); for (let y = h + 8; y >= fy; y -= 8) g.lineTo(HW + sp(y) + 1.5, y); g.fill(); const tl = nar ? 5.5 : 10; for (let y = fy + 6, n = 0; y < h; y += th / 2, n++){ const d = n % 2 ? 1 : -1, v = sp(y); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(d < 0 ? HW - v - 1.5 : HW + v + 1.5 - tl, y, tl, th * .46, 1.5); g.fill(); } }
      if (fy < h + 90){ const s = nar ? .5 : 1.1; g.save(); g.beginPath(); g.rect(0, Y0, w, h); g.clip(); g.translate(HW, fy); g.scale(s, s); const bd = (m) => { g.beginPath(); g.moveTo(-13 - m, -24 - m); g.quadraticCurveTo(0, -31 - m, 13 + m, -24 - m); g.lineTo(21 + m, 17 + m); g.quadraticCurveTo(0, 26 + m, -21 - m, 17 + m); g.closePath(); }; g.fillStyle = '#fff'; bd(4); g.fill(); g.fillStyle = BK; bd(0); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; L([-9, -17], [-14, 11]); g.save(); g.rotate(p < dur ? .12 * sin(T * 7) : .05 * sin(T * 2.4)); g.lineWidth = 14; g.beginPath(); g.roundRect(-10, -6, 20, 58, 9); g.stroke(); g.strokeStyle = BK; g.lineWidth = 6.5; g.stroke(); box(-5, 28, 10, 18, YE, 4); g.restore(); box(-9, -11, 18, 9, '#fff', 4); box(-6.5, -8.5, 13, 4, BK, 2); g.restore(); }
    };
    show();
  }, { seq:[[2.4, 1]], still:11 }),
};

Object.assign(IT.zip, {
  recipe:[['画面', '上に黒い帯（高さ68px）。その下を左右に半分ずつ分け、左を黄色、右を深い緑で端までぬる'], ['5つの帯', '左右とも5段に分ける。同じ段の黄と緑は、同じ意味の文'], ['文字', '黄はゴシックの極太25px、漢字に12pxのふりがな、言葉の間に空き。ふりがなが長くても、漢字の間は広げない。緑は17.5pxで1文のまま'], ['色', '黄 #ffd21f、緑 #0f4c4a、黒 #141414、白の4色。絵にも同じ4色だけを使う'], ['ファスナー', 'つまみより下は、すき間が30pxまで開き、白い歯が互いちがいに並ぶ。つまみが通ると閉じる。緑の文は、つまみが自分の段を通りぬけるまで動かさない（つまみが文を隠さない）'], ['かみ合わせ', '緑の帯は先が長さ84pxのくさび形。黄の帯の下へもぐりこむ。上の言葉は、くさびが来る前に、右から順に坂のように持ち上がる。はまった時に、9pxだけ行きすぎてもどる'], ['かみ合った形', '1段の高さは、黄57%・緑43%。黄の帯は右へ15px出て、歯のように見える'], ['時間', '2.4秒から6.2秒かけて、上から順に5組。前の組の途中で次の組が始まる'], ['現れる絵', '空いた右半分に、上から台風、雨と風（しなる木・裏返ったかさ）、川、坂を登る4人、学校で寝る2人。1段が1文に当たり、雨は下の段まで続く'], ['スマホ', '文もふりがなも人数も同じ。文は言葉の切れ目で折り返し、段の高さは行数に合わせる'], ['つまみ', '上のスライダーで、好きな所まで動かせる。もどすと、2ページに分かれる']],
  reduce:'5つの文がぜんぶかみ合い、絵がそろった1枚で止めます。スライダーは、そのまま使えます。',
  prompt:`台風のお知らせを、やさしい日本語と、いつもの書き方で見くらべる画面を作ってください。2つのページが、ファスナーのように1文ずつかみ合います。HTML・CSS・JavaScript・Canvas だけで作ります。
・主役：同じ意味の文の、5つの組。
 「台風が 来ます。」と「大型の台風9号が接近しています。」
 「今日の 夜、雨と 風が 強く なります。」と「今夜は暴風雨のおそれがあります。」
 「川の 近くは、とても 危ないです。」と「河川の氾濫に厳重に警戒してください。」
 「高い ところへ 逃げて ください。」と「高台か上階へ、速やかに避難してください。」
 「小学校で 寝る ことが できます。」と「市立小学校に避難所を開設しました。」
・はじめの画面：上に高さ68pxの黒い帯（題30px、2つの書き方の名前、スライダー）。下を左右に半分ずつ、左は黄色、右は緑で端までぬる。どちらも5段。真ん中にファスナー。つまみより下は、黒いすき間が開き、白い歯が互いちがいに並ぶ。
・かみ合った画面：左半分に、黄の文と緑の文が交互に並ぶ（高さの割合は57：43）。空いた右半分に、上から台風のうず、ななめの雨、高い波と「!」の三角、坂を登る4人（荷物の人、子ども、つえの人、先に立って指す人）、坂の上の学校の入口、学校の中でふとんに寝る2人を、1枚の続いた絵で描く。雨は、川と坂の段まで続けてふらせる。
・色：黄 #ffd21f、緑 #0f4c4a、黒 #141414、白だけ。絵も同じ4色で、線の太い、案内板のような形にする。
・文字：黄はゴシックの極太25px、漢字に12pxのふりがな（ruby）。「台風」「小学校」のような語は、ふりがなが長くても字の間を開けず、ふりがなのほうを次のかなの上へはみ出させる。緑は17.5pxの白。
・動き：2.4秒から6.2秒かけて、ファスナーのつまみが先に下り、つまみが完全に通りすぎた段から順に、緑の帯が、先のとがったくさびの形で黄の帯の下へもぐりこむ。上の黄の言葉は、くさびが来る前に、右から順に坂のように持ち上がる。スライダーをどこで止めても、つまみが文に重ならないようにする。はまった時は、9pxだけ行きすぎてもどる。緑が動いた所に絵が見える。
・操作：「文をかみ合わせる」のスライダー（input type="range"）で、好きな所まで動かせる。操作したら、自動の動きは止める。
・絵は、台風が回り、雨が降り、人が足を動かすくらいの、小さな動きだけを続ける。
・スマホ：左右に分ける形は同じ。文、ふりがな（12px以上）、絵の人数は、広い画面と同じにする。文は言葉の切れ目だけで折り返し、段の高さは行数に合わせる。寝る2人は上下に並べる。
・文は本物の文字で、黄と緑を交互の順で置く。動きを減らす設定では、ぜんぶかみ合った所で止める。
・入れない物：赤い点滅、警報の音、実在の市の名前、写真。`,
  code:`<input type="range" id="z" min="0" max="100" value="0" aria-label="文をかみ合わせる">

// つまみは z * 7.4 段ぶん下りる。段の文は、つまみがその段を 0.4 段ぶん通りすぎてから動き出す
const 進み = (z, 段) => clamp((z * 7.4 - 段 - 1.4) / 2);
function 並べる(z){                         // z は 0〜1
  組.forEach(({ 黄, 緑 }, 段) => {
    const k = 進み(z, 段);
    const 先 = lerp(幅, 0, ease(clamp((k - .06) / .76))) - くさび;  // 緑の帯の先の位置
    緑.style.transform = \`translateX(\${先}px)\`;   // 緑の左はしは clip-path で、ななめに切っておく
    黄の言葉[段].forEach(({ 要素, 右はし }) => {     // くさびが来る 260px 手前から、右の言葉ほど先に、上へよける
      const よける = k <= 0 ? 0 : clamp((右はし - 先 - くさび) / 260 + 1) * clamp(k * 4);
      要素.style.transform = \`translateY(\${-持ち上げる高さ * ease(よける)}px)\`;
    });
  });
}
z.addEventListener('input', () => 並べる(z.value / 100));`,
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

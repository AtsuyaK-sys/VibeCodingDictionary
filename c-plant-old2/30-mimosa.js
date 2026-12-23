
/* ---- 3. おじぎ草：合図が軸を伝わり、葉が順にたたまれる（SVG・切り紙） ---- */
items.mimosa = (el) => {
  const st = { where:0 };
  const stop = view2(el, (S) => {
    S.cv.remove(); const W = S.w, H = S.h, small = W < 600, cap = caption(S, '#fff3e4'), NS = 'http://www.w3.org/2000/svg';
    const mk = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.append(e); return e; };
    const svg = mk('svg', { viewBox:`0 0 ${W} ${H}`, class:'mx-c-plant-svg', 'aria-hidden':'true' }); S.box.prepend(svg);
    const K = small ? .68 : .98, NP = 4, N = 13, SP = 15.5 * K, L0 = 58 * K;                       // 羽片4本、1本に小葉13対
    const bg = mk('g', {}, svg), shade = mk('g', { fill:'#5e1730', opacity:.42 }, svg), fg = mk('g', {}, svg), over = mk('g', {}, svg);
    // 背景：重ねた切り紙の丘と、丸い花
    mk('rect', { width:W, height:H, fill:'#b8395a' }, bg); mk('path', { d:`M0 ${H * .62}Q${W * .3} ${H * .4} ${W * .62} ${H * .66}T${W} ${H * .52}V${H}H0Z`, fill:'#a22c4f' }, bg); mk('path', { d:`M0 ${H * .86}Q${W * .35} ${H * .68} ${W * .7} ${H * .88}T${W} ${H * .8}V${H}H0Z`, fill:'#8a2145' }, bg);
    const flower = (x, y, r, g, c, seed) => { const q = rng(seed); let d = ''; for (let i = 0; i < 46; i++){ const a = i / 46 * TAU, l = r * (.82 + .18 * q()), w = .028; d += `M${x} ${y}L${(x + cos(a - w) * l).toFixed(1)} ${(y + sin(a - w) * l).toFixed(1)}L${(x + cos(a + w) * l).toFixed(1)} ${(y + sin(a + w) * l).toFixed(1)}Z`; } mk('path', { d, fill:c }, g); mk('circle', { cx:x, cy:y, r:r * .42, fill:c }, g); };
    // 茎。根元は左下
    const root = small ? [W * .2, H + 10] : [W * .2, H + 10], node = small ? [W * .24, H * .46] : [W * .3, H * .4], stem = `M${root[0] - (small ? 34 : 0)} ${root[1]}Q${root[0] - (small ? 26 : -6)} ${H * .72} ${node[0]} ${node[1]}T${node[0] + 16 * K} -20`;
    mk('path', { d:stem, fill:'none', stroke:'#5e1730', 'stroke-width':13 * K, opacity:.42, transform:'translate(7 9)' }, bg); mk('path', { d:stem, fill:'none', stroke:'#2f2350', 'stroke-width':12 * K, 'stroke-linecap':'round' }, fg);
    { const fx = node[0] - (small ? 62 : 128) * K, fy = node[1] + (small ? 6 : -6) * K; mk('path', { d:`M${node[0] - 6} ${node[1] + 26 * K}Q${fx + 40 * K} ${fy + 50 * K} ${fx} ${fy}`, fill:'none', stroke:'#2f2350', 'stroke-width':4 * K }, fg); flower(fx + 6, fy + 8, 34 * K, bg, '#7a1c3c', 3); flower(fx, fy, 34 * K, fg, '#ffc2c7', 3); }
    // 小葉の形（付け根が原点、x の正の向きへのびる）
    const LL = (i) => (39 - abs(i - 5.5) * 1.6) * K, leafD = (l, w) => `M0 0C${l * .12} ${-w} ${l * .8} ${-w * 1.15} ${l} ${-w * .1}C${l * .86} ${w * .95} ${l * .2} ${w * .9} 0 0Z`;
    const pet = [mk('path', { fill:'none', stroke:'#5e1730', opacity:.42, 'stroke-width':8 * K, 'stroke-linecap':'round' }, shade), mk('path', { fill:'none', stroke:'#2f2350', 'stroke-width':8 * K, 'stroke-linecap':'round' }, fg)]; pet[0].setAttribute('opacity', 1);
    const pin = Array.from({ length:NP }, (_, p) => { const sg = mk('g', {}, shade), g = mk('g', {}, fg), rs = mk('path', { fill:'none', stroke:'#5e1730', 'stroke-width':4 * K }, sg), leaves = []; for (let i = N - 1; i >= 0; i--) for (const s of [1, -1]){ const d = leafD(LL(i), 7.4 * K), a = mk('path', { d }, sg), b = mk('path', { d }, g); leaves.push({ i, s, a, b, k:0, o:0 }); } const r = mk('path', { fill:'none', stroke:'#2f2350', 'stroke-width':3.6 * K, 'stroke-linecap':'round' }, g), dot = mk('circle', { r:6.5 * K, fill:'#ffd23f', opacity:0 }, over); return { rs, r, leaves, dot, bend:(p - 1.5) }; });
    const drop = mk('path', { d:'M0 -17C7 -6 11 0 11 6A11 11 0 0 1 -11 6C-11 0 -7 -6 0 -17Z', fill:'#8fd6e8' }, over), bits = Array.from({ length:5 }, () => mk('circle', { r:3, fill:'#8fd6e8', opacity:0 }, over)), petDot = mk('circle', { r:8 * K, fill:'#ffd23f', opacity:0 }, over);
    // 拡大窓：葉の柄の付け根（葉枕）。下側の細胞から水がぬける
    const LR = small ? 60 : 96, LX = small ? W - LR - 14 : W - LR - 40, LY = small ? H - LR - 16 : H - LR - 26, id = 'mxp' + Math.random().toString(36).slice(2, 8), cp = mk('clipPath', { id }, mk('defs', {}, svg)); mk('circle', { r:LR }, cp);
    const link = mk('path', { stroke:'#fff3e4', 'stroke-width':1.5, 'stroke-dasharray':'3 5', fill:'none' }, svg), lens = mk('g', { transform:`translate(${LX} ${LY})` }, svg); mk('circle', { r:LR, fill:'#f7e6cf' }, lens); const lin = mk('g', { 'clip-path':`url(#${id})` }, lens), cells = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) cells.push({ r, c, e:mk('path', { stroke:'#f7e6cf', 'stroke-width':2.2 }, lin) }); const water = Array.from({ length:9 }, (_, i) => mk('circle', { r:LR * .035, fill:'#2c7fa3', opacity:0 }, lin)); mk('circle', { r:LR, fill:'none', stroke:'#fff3e4', 'stroke-width':3 }, lens);
    const lab = mk('text', { y:-LR * .66, 'text-anchor':'middle', 'font-size':12, 'font-weight':700, fill:'#5e1730', style:'font-family:var(--font)' }, lens);
    // ---- 時間の決まり（s） ----
    const HIT = 1.0, V = 118 * K, TT = 13.5; let u = 0, w0 = -1;
    // さわった羽片と小葉：0 = 先、1 = まん中
    const plan = () => { const tp = 2, ti = st.where ? 5 : N - 1, xt = L0 * .35 + ti * SP, base = HIT + xt / V; return { tp, ti, xt, base }; };
    const arrive = (p, i, q) => { const x = L0 * .35 + i * SP; return p === q.tp ? HIT + abs(x - q.xt) / V : q.base + .12 + x / V + .05 * abs(p - q.tp); };
    const fold = (a, u, rec) => { if (u < a) return 0; const c = 1 - exp(-(u - a - .06) * 11) * cos((u - a - .06) * 9), f = u < a + .06 ? 0 : c; return f * (1 - ease.inOutSine(inv(rec, rec + 1.7, u))); };
    const place = (e, x, y, a, sx, sy) => e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a / D2R).toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
    S.sim = (dt) => { if (w0 !== st.where){ w0 = st.where; u = 0; } u = (u + dt) % TT; };
    S.frame = () => { const q = plan(), tDrop = q.base + .55 + (small ? 0 : 0), dq = u < tDrop ? 0 : 1 - exp(-(u - tDrop) * 5.2) * cos((u - tDrop) * 7.5), down = dq * (1 - ease.inOutSine(inv(9.6, 12.6, u))), sway = .012 * sin(u / TT * TAU * 4);
      // 柄：付け根で折れ、先は少し遅れてしなる
      const up = small ? -.52 : -.2, dn = small ? 1.08 : .42, a0 = lerp(up, dn, down) + sway, PL = (small ? 78 : 148) * K, bendA = .16 - .22 * down, pts = []; let x = node[0], y = node[1], a = a0; for (let i = 0; i <= 8; i++){ pts.push([x, y]); x += cos(a) * PL / 8; y += sin(a) * PL / 8; a += bendA / 8 * (1 + i * .1); } const d = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L'), off = 7 + 7 * (1 - down) , end = pts[8]; pet[1].setAttribute('d', d); pet[0].setAttribute('d', d); shade.setAttribute('transform', `translate(${off} ${off * 1.25})`);
      let closed = 0;
      pin.forEach((P, p) => { const spread = lerp(small ? .43 : .37, small ? .13 : .16, down), len = L0 * .35 + (N - 1) * SP + 6 * K, n = 16, tr = []; let x = end[0], y = end[1], a = a0 + bendA + P.bend * spread + sway * 2 * sin(p); const curl = -P.bend * .05 + .1 + .32 * down; for (let i = 0; i <= n; i++){ tr.push([x, y, a]); x += cos(a) * len / n; y += sin(a) * len / n; a += curl / n; } const dd = 'M' + tr.map(t => t[0].toFixed(1) + ' ' + t[1].toFixed(1)).join('L'); P.r.setAttribute('d', dd); P.rs.setAttribute('d', dd);
        let fx = -1, fy = 0, best = 9;
        for (const l of P.leaves){ const at = arrive(p, l.i, q), k = fold(at, u, 7.6 + l.i * .13 + p * .16), s = (L0 * .35 + l.i * SP) / len * n, j = min(n - 1, floor(s)), f = s - j, A = tr[j], B = tr[j + 1], px = lerp(A[0], B[0], f), py = lerp(A[1], B[1], f), an = A[2]; closed += k;
          // 開いていると軸からほぼ直角、閉じると先の方へ倒れて重なる
          const ang = an + l.s * lerp(1.24, .2, k), wide = lerp(1, .56, clamp(k)); place(l.b, px, py, ang, 1, l.s * wide); place(l.a, px, py, ang, 1, l.s * wide); const c = clamp(k); if (abs(c - l.k) > .01 || !l.set){ l.k = c; l.set = 1; l.b.setAttribute('fill', mixc(l.s > 0 ? 0x1f8a7a : 0x2ba08a, 0xd9e2b4, c)); }
          const dtA = u - at; if (l.s > 0 && dtA > -.03 && dtA < .09 && abs(dtA) < best){ best = abs(dtA); fx = px; fy = py; } }
        P.dot.setAttribute('opacity', fx < 0 ? 0 : 1); if (fx >= 0){ P.dot.setAttribute('cx', fx); P.dot.setAttribute('cy', fy); }
        if (p === q.tp){ const s = q.xt / len * n, j = min(n - 1, floor(s)), hx = tr[j][0], hy = tr[j][1], kf = clamp((u - .45) / (HIT - .45)); drop.setAttribute('opacity', u < HIT ? 1 : 0); drop.setAttribute('transform', `translate(${hx} ${lerp(-24, hy - 8, kf * kf)})`); bits.forEach((b, i) => { const t = u - HIT; b.setAttribute('opacity', t > 0 && t < .5 ? 1 : 0); b.setAttribute('cx', hx + (i - 2) * 62 * t); b.setAttribute('cy', hy - 8 - (110 + 30 * (i % 2)) * t + 420 * t * t); }); } });
      const tp = inv(q.base, tDrop, u); petDot.setAttribute('opacity', tp > 0 && tp < 1 ? 1 : 0); { const f = (1 - tp) * 8, j = min(7, floor(f)); petDot.setAttribute('cx', lerp(pts[j][0], pts[j + 1][0], f - j)); petDot.setAttribute('cy', lerp(pts[j][1], pts[j + 1][1], f - j)); }
      // 拡大窓：下の列ほどしぼみ、全体が下へ折れる
      const cw = LR * .4, ch = LR * .3, kb = lerp(-.2, .34, down); const at = (cx, ry) => { const s = cx * cw - LR * 1.2, A = kb * (s / LR), R = LR / (kb || 1e-3), yy = ry; return [sin(s / R) * (R - yy) , R - cos(s / R) * (R - yy)]; };
      for (const c of cells){ const low = c.r >= 2, sq = low ? 1 - .42 * down : 1 + .1 * down, y0 = c.r < 2 ? (c.r - 2) * ch * (1 + .1 * down) : (c.r - 2) * ch * sq, y1 = y0 + ch * sq, P = [at(c.c, y0), at(c.c + 1, y0), at(c.c + 1, y1), at(c.c, y1)]; c.e.setAttribute('d', 'M' + P.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z'); c.e.setAttribute('fill', low ? mixc(0x2c7fa3, 0xb9cfd0, down) : '#e0637a'); }
      water.forEach((e, i) => { const t = mod((u - tDrop) * .8 + i * .37, 1), on = u > tDrop - .05 && u < tDrop + 1.5; e.setAttribute('opacity', on ? 1 - t : 0); e.setAttribute('cx', (i - 4) * LR * .19); e.setAttribute('cy', LR * (.42 + .4 * t)); });
      lab.textContent = down > .5 ? '水がぬけた' : '付け根の細胞'; link.setAttribute('d', `M${node[0] + 8} ${node[1] + 6}L${LX - LR * .8} ${LY - LR * .6}`);
      if (u < HIT) cap('しずくが、葉に落ちる'); else if (u < q.base + .3) cap('さわった所から、順に閉じる'); else if (u < tDrop) cap('ほかの羽へも、合図が伝わる'); else if (u < 7.6) cap('付け根の水がぬけて、柄が落ちる'); else cap('ゆっくり、元へ戻る', '本物は15〜30分'); };
  }, { cls:'mx-c-plant-taller', bg:'#b8395a', still:2.35, label:'おじぎ草の小葉が、さわった所から順に閉じ、葉の柄が下へ落ちる' });
  Object.assign(st, panel(el, [['where', 'さわる所', ['先にさわる', 'まん中にさわる'], 0]], (s) => { st.where = s.where; }));
  return stop;
};
def.mimosa = { name:'おじぎ草の合図と葉のたたみ', en:'Sensitive Plant Folding', h:420, tags:['SVG', '切り紙', '順に伝わる'],
  desc:'しずくが当たった所から、黄色い合図が軸を走り、<b>通りすぎた小葉から順に</b>たたまれます。付け根まで届くと、ほかの羽にも伝わり、最後に葉の柄がすとんと落ちます。右の丸い図は柄の付け根の細胞で、下側の水がぬけて折れるしくみです。さわった所から広がる反応や、一覧をまとめて閉じる動きの手本になります。',
  recipe:[['合図の速さ', '1秒に小葉 約7.6対ぶん。通りすぎて 0.06秒後にたたみ始める'], ['小葉', '羽4本 × 13対。軸に対して71度 → 11度へ倒れ、幅は56%に'], ['柄', '合図が付け根に着いてから落ちる。広い画面で約36度、狭い画面で約90度。1回だけ行き過ぎて戻る'], ['戻る', '7.6秒から小葉が付け根側から開き、12.6秒で柄が上がりきる'], ['一周', '13.5秒']],
  reduce:'さわった羽が、先から順に閉じている途中の1枚で止まります。',
  prompt:'おじぎ草の葉が閉じる様子を、色紙を切って重ねたような SVG の見本にしてください。13.5秒でくり返します。\n・絵：背景は赤紫 #b8395a と、少し濃い2色の丘。左下から茎（紺 #2f2350）がのび、右へ葉の柄が1本。柄の先から羽が4本、扇のように広がり、1本の軸に小葉が13対ならびます。小葉は青緑 #1f8a7a と #2ba08a。閉じると裏の色（うす黄緑 #d9e2b4）に変わります。影は、同じ形をこい赤でずらして下に置くだけにし、ぼかしません。左に桃色の丸い花を1つ。\n・順番：①1.0秒 水のしずくが、上から2〜3本目の羽の先に落ちる ②黄色い点（合図）が、当たった所から軸を付け根へ走る。通りすぎた小葉から、軸に沿って先の方へ倒れる（71度→11度、幅は56%に。少し行き過ぎて戻る） ③付け根に着くと、ほかの羽にも伝わり、こちらは付け根から先へ順に閉じる ④黄色い点が柄を通って茎に着くと、柄が約36度落ち、羽の扇もすぼまる ⑤7.6秒から、付け根側の小葉から順にゆっくり開き、最後に柄が上がる。\n・計算：小葉1枚ずつに「合図が届く時刻 = さわった時刻 + 軸に沿った距離 ÷ 合図の速さ」を持たせ、そこからの経過時間だけで角度を決めます。全部を同時に動かしません。\n・右下に丸い拡大図：柄の付け根の細胞を、上2段は桃色、下2段は青の四角で描きます。柄が落ちるとき、下の段だけ約4割うすくなって色が抜け、水の粒が外へ出て、全体が下へ折れます。\n・ボタンで「先にさわる」「まん中にさわる」を選べます。まん中なら、合図は両側へ広がります。\n・スマホの幅では葉を小さくし、丸い図を右下に、葉は図の左に垂れるようにします。',
  code:'// 1枚ずつ「合図が届く時刻」を持つ\nconst arrive = leaf => touchedAt + Math.abs(leaf.x - touchedX) / SPEED;\nconst s = now - arrive(leaf) - 0.06;\nconst fold = s < 0 ? 0 : 1 - Math.exp(-11 * s) * Math.cos(9 * s); // 少し行き過ぎる\nangle = axis + side * lerp(1.24, 0.20, fold);   // 71度 → 11度\nwidth = lerp(1, 0.56, fold);' };
note.mimosa = { source:[['Calcium-mediated rapid movements defend Mimosa pudica（Nature Communications 2022、英語）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9663552'], ['おじぎ草の合図と葉枕の解説（Plants 2020、英語）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7284940/'], ['Thigmonasty（Wikipedia、英語。戻る時間）', 'https://en.wikipedia.org/wiki/Thigmonasty']], verify:'合図は軸を毎秒約5.5〜5.9mmで進み、届いてから約0.1秒で閉じるという測定にもとづきます。付け根の下側の細胞が縮むことも資料のとおりです。柄が落ちる角度と、戻る速さは見本用です。' };

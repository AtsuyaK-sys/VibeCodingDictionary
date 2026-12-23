/* 画面の演出 表現集 — しるし・題字
   店や催しの「しるし」が、作られ方・使われ方・意味を動きで伝える画面。どのしるしも、止めた形だけ（1色・小さい大きさ・白黒を逆にした時）で成り立つように形を決めてから動かす。
   mark() … 画面の土台。下に絵（Canvas）、上に本物の文字とボタン（HTML）。絵で描いた文字にも、読み上げ用の本物の文（.mx-u-mark-sr）を置く。
            画面の半分が見えてから始まり、end 秒で決めの1枚になる */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm, Spring } = MX, PI = Math.PI, { sin, cos, tan, abs, sqrt, min, max, pow, floor, ceil, round, hypot, atan2, exp, sign } = Math;
const P = 'mx-u-mark', IT = {}, NOTE = {}, CK = '2026年12月23日';
const MIN = '"Yu Mincho", YuMincho, "Hiragino Mincho ProN", "Noto Serif JP", "BIZ UDPMincho", serif', GO = '"Noto Sans JP", system-ui, sans-serif';
const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const pr = (t, a, d, e = ease.outCubic) => e(clamp((t - a) / d));                       // a 秒から d 秒かけて 0→1
const sheet = (w, h, d, f) => { const c = document.createElement('canvas'); c.width = max(1, ceil(w * d)); c.height = max(1, ceil(h * d)); const g = c.getContext('2d'); g.scale(d, d); f(g, w, h); return c; };   // 先に描いておく絵
const put = (e, x, y, a = 1, more = '') => { e.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) ${more}`; e.style.opacity = a; };
const poly = (g, p, close = true) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath(); };
/* build(S) で S.draw = (T, dt) => {}（描く）と、いるなら S.tick = (dt, T) => {}（計算）を書く。T は始まってからの秒数 */
function mark(el, name, end, html, build, o = {}){
  const rm = MX.still();
  return MX.view2(el, (S) => {
    const ui = document.createElement('div'); ui.className = P + '-ui'; ui.innerHTML = html; S.box.append(ui);
    Object.assign(S, { ui, T:0, end, rm, nar:S.w < 600, $:(q) => ui.querySelector(q), $$:(q) => [...ui.querySelectorAll(q)],
      redraw(){ for (const m of MX._live) if (m.box === S.box) m.adv(0); },
      skip(){ if (S.T < end){ S.T = end; } S.redraw(); } });                                // 操作した人は、待たずに終わりの画面へ
    let go = rm;
    build(S);
    S.sim = (dt) => { if (!go){ const b = S.box.getBoundingClientRect(); if (min(b.bottom, innerHeight) - max(b.top, 0) < min(b.height, innerHeight) * .5) return; go = true; } S.T += dt; if (S.tick) S.tick(dt, S.T); };
    S.frame = (dt) => S.draw(S.T, dt);
    S.box.addEventListener('click', (e) => { const b = e.target.closest('.mx-play'); if (b && /止/.test(b.textContent) && S.T >= end){ S.T = 0; if (S.reset) S.reset(); } });   // 動きを減らす設定で「動かす」を押した時は、はじめから
  }, { cls:`${P} ${P}-${name}`, still:o.still ?? end });
}

/* ---------- 合鍵店：町の屋根をなぞる針と、鍵を削る刃 ---------- 針と刃が1本の棒でつながり、屋根の並びがそのまま鍵の山になる */
IT.kagi = { name:'合鍵店のしるし：町の屋根をなぞると、鍵の山になる', en:'Rooftop Key', h:540, wide:true, tags:['ロゴ', '作られ方', '切り絵', '重ね合わせ'],
  init:(el) => mark(el, 'kagi', 7.5, `
    <h3 class="mx-u-mark-sr">坂の町の、合鍵。</h3><p class="mx-u-mark-sr">鍵の山が、家の屋根の並びになっているしるしです。</p>
    <div class="ft"><b>坂上合鍵店</b><p>1本 10分　／　10時〜19時・水曜休み</p></div>`, (S) => {
    const { w, h, nar } = S, C = { bg:'#f3aaa0', dk:'#4d1127', wh:'#fff1e8', md:'#e08579' };
    /* 町の屋根。[はば, 屋根の点（はばに対する割合, 高さ）, 窓（x, y）]。すき間はどこも12、窓は一辺13 */
    const G = 12, B = [
      [88, [[0, 62], [.5, 100], [1, 62]], [[37.5, 34]]], [66, [[0, 90], [.2, 90], [.2, 112], [.4, 112], [.4, 90], [1, 90]], [[13, 60], [40, 60], [13, 34], [40, 34]]], [96, [[0, 74], [.5, 124], [1, 74]], [[41.5, 62], [41.5, 34]]],
      ...(nar ? [] : [[99, [[0, 92], [1 / 3, 62], [1 / 3, 92], [2 / 3, 62], [2 / 3, 92], [1, 62]], [[10, 34], [43, 34], [76, 34]]]]),
      [26, [[0, 108], [-.2, 108], [.5, 134], [1.2, 108], [1, 108]], [[6.5, 82]]], [90, [[0, 58], [.5, 98], [1, 58]], [[22, 34], [55, 34]]], ...(nar ? [] : [[50, [[0, 82], [1, 82]], [[18.5, 44]]]])], HM = 140, BASE = 30, LOW = 30;
    const pf = [[0, LOW]], win = []; let X = 0; for (const [bw, r, ws] of B){ X += G; pf.push([X, LOW]); for (const [a, y] of r) pf.push([X + a * bw, y]); pf.push([X + bw, LOW]); for (const [a, y] of ws) win.push([X + a, y]); X += bw; } X += G; pf.push([X, LOW]); const L = X + 62;
    const at = (x) => { let m = 0; for (let d = -4; d <= 4; d += 2){ const u = x + d; for (let i = 1; i < pf.length; i++){ const a = pf[i - 1], b = pf[i]; if (u >= min(a[0], b[0]) && u <= max(a[0], b[0])) m = max(m, a[0] === b[0] ? max(a[1], b[1]) : lerp(a[1], b[1], (u - a[0]) / (b[0] - a[0]))); } } return u0(x, m); }, u0 = (x, m) => x > X ? LOW : m;
    const BOW = 96, SH = 26, TOT = BOW * 2 + SH + L, M = nar ? 14 : 44, k = (w - M * 2) / TOT, FT = nar ? 84 : 70;
    const gy = nar ? h - FT - 48 : h - FT - 62, kx = M + (BOW * 2 + SH) * k, ty = nar ? h * .33 : 40 + HM * k;              // 鍵の地面の高さ、山のはじまりのx、町の地面の高さ
    const body = (g, full) => { g.beginPath(); const y1 = BASE; g.moveTo(0, y1); if (full){ g.lineTo(0, -HM); g.lineTo(X, -HM); } else for (const [x, y] of pf) g.lineTo(x, -y); g.lineTo(X + 4, -LOW); g.lineTo(L - 6, y1 - 24); g.quadraticCurveTo(L + 4, y1 - 12, L - 12, y1); g.closePath(); };
    const bow = (g) => { const cx = -SH - BOW, cy = -HM / 2 + BASE / 2 + 2; g.beginPath(); g.arc(cx, cy, BOW, 0, TAU); g.moveTo(cx - BOW * .42 + 27, cy); g.arc(cx - BOW * .42, cy, 27, 0, TAU, true); g.fill('evenodd'); g.fillRect(-SH - 30, -44, SH + 31, 44 + BASE); g.fillRect(-16, -72, 17, 72 + BASE); };
    const holes = (g, q = 1, n = win.length) => { for (let i = 0; i < n; i++){ const [x, y] = win[i], s = 13 * q; g.fillRect(x + 6.5 - s / 2, -y - 6.5 - s / 2, s, s); } };
    /* しるし1個。ox,oy は山のはじまりの地面 */
    const key = (g, ox, oy, s, fg, bg, q = 1) => { g.save(); g.translate(ox, oy); g.scale(s, s); g.fillStyle = fg; bow(g); body(g); g.fill(); g.fillStyle = bg; if (q > 0) holes(g, q); g.fillRect(8, BASE - 13, L - 70, 4.5); g.restore(); };
    const T0 = .5, T1 = 3.7, chips = Array.from({ length:70 }, (_, i) => { const r = rng(i * 7 + 3); r(); return [T0 + (i + r()) / 70 * (T1 - T0), (r() - .72) * 190, -90 - r() * 190, 3 + r() * 6, r() * 9]; });
    const HL = nar ? ['坂の町の、', '合鍵。'] : ['坂の町の、合鍵。'], FS = nar ? [(w - 24) / 4.75, (w - 20) / 2.75] : [w * .131];
    S.draw = (t) => { const g = S.g; g.fillStyle = C.bg; g.fillRect(0, 0, w, h);
      const u = clamp((t - T0) / (T1 - T0)), cx = lerp(-16, X + 30, u), hy = at(cx), drop = ease.inQuad(clamp((t - 4.35) / .36)), hit = t - 4.71, bump = hit > 0 ? 9 * exp(-hit * 7) * cos(hit * 26) : 0, fade = sm(5.15, 5.6, t), KY = gy + bump;
      /* 題字：屋根の後ろから上がる */
      const rise = pr(t, 5.35, 1.0, ease.outCubic); if (rise > 0){ g.save(); g.beginPath(); g.rect(0, 0, w, KY + 4); g.clip(); g.fillStyle = C.dk; g.textBaseline = 'alphabetic'; HL.forEach((s, i) => { const fs = FS[i], Y1 = (nar ? [28, 100][i] : 40) + fs * .84, Y0 = KY + fs * (nar ? 1.5 : .9); g.font = `900 ${fs}px ${GO}`; let x = nar ? 12 : M - 6; for (const c of s){ g.fillText(c, x, lerp(Y0, Y1, rise)); x += fs * ('、'.includes(c) ? .62 : .985); } }); g.restore(); }
      /* 鍵。刃が通った所だけ、町の形に下がる */
      g.save(); g.translate(kx, KY); g.scale(k, k); g.fillStyle = C.dk; bow(g); g.save(); g.beginPath(); g.rect(-5, -400, u < 1 ? cx + 5 : 3000, 800); g.clip(); body(g); g.fill(); g.restore(); if (u < 1){ g.save(); g.beginPath(); g.rect(cx - .8, -400, 2000, 800); g.clip(); body(g, true); g.fill(); g.restore(); }
      g.fillStyle = C.bg; g.fillRect(8, BASE - 13, L - 70, 4.5); if (hit > 0) holes(g); const lit = floor(win.length * clamp((t - 6.3) / 1.1)); if (lit){ g.fillStyle = C.wh; holes(g, 1, lit); } g.restore();
      /* 町。なぞり終わると、鍵の上へ落ちて、ぴったり重なる */
      if (fade < 1){ const y = lerp(ty, KY, drop); if (hit < 0){ g.globalAlpha = 1 - sm(3.9, 4.35, t); g.fillStyle = C.wh; g.fillRect(0, ty - 1, w, 3); g.globalAlpha = 1; } g.save(); g.globalAlpha = 1 - fade; g.translate(kx, y); g.scale(k, k); g.beginPath(); pf.forEach(([x, Y], i) => i ? g.lineTo(x, -Y) : g.moveTo(x, -Y)); g.lineTo(X, 0); g.lineTo(0, 0); g.closePath(); g.fillStyle = C.wh; g.fill(); g.fillStyle = C.dk; holes(g); g.restore(); }
      /* 針と刃。1本の棒でつながって、同じだけ上下する */
      const up = pr(t, T1, .55, ease.inCubic); if (up < 1){ const tip = ty - hy * k, cut = KY - hy * k, X1 = kx + cx * k, oy = -up * (h + 60), bx = X1 + 26 * k; g.save(); g.translate(0, oy); g.strokeStyle = g.fillStyle = C.md; g.lineWidth = 7 * max(k, .55); g.lineJoin = 'round'; const a = tip - 46 * k, b = cut - 58 * k; g.beginPath(); g.moveTo(X1, a); g.lineTo(bx, a); g.lineTo(bx, b); g.lineTo(X1, b); g.stroke(); g.fillStyle = C.dk; poly(g, [[X1 - 5 * k, a - 8 * k], [X1 + 5 * k, a - 8 * k], [X1 + 5 * k, tip - 12 * k], [X1, tip], [X1 - 5 * k, tip - 12 * k]]); g.fill(); g.fillStyle = C.wh; poly(g, [[X1 - 8 * k, b - 14 * k], [X1 + 8 * k, b - 14 * k], [X1 + 8 * k, cut - 12 * k], [X1, cut], [X1 - 8 * k, cut - 12 * k]]); g.fill(); g.strokeStyle = C.dk; g.lineWidth = 2 * k; for (let y = b - 8 * k + mod(t * 60, 9) * k; y < cut - 14 * k; y += 9 * k){ g.beginPath(); g.moveTo(X1 - 8 * k, y + 4 * k); g.lineTo(X1 + 8 * k, y - 3 * k); g.stroke(); } g.restore(); }
      g.fillStyle = C.dk; for (const [a, vx, vy, s, r] of chips){ const q = t - a; if (q < 0 || q > .75) continue; const c0 = lerp(-16, X + 30, (a - T0) / (T1 - T0)); if (c0 < 0 || c0 > X) continue; g.save(); g.translate(kx + (c0 * 1 + vx * q) * k, KY + (-at(c0) + vy * q + 420 * q * q) * k); g.rotate(r + q * 9); g.globalAlpha = 1 - q / .75; g.fillRect(-s / 2, -s / 4, s, s / 2); g.restore(); } g.globalAlpha = 1;
      /* 下の帯：小さくして、色を逆にした、しるし */
      g.fillStyle = C.dk; g.fillRect(0, h - FT, w, FT); const s2 = (nar ? 92 : 142) / TOT; key(g, (nar ? 14 : 34) + (BOW * 2 + SH) * s2, h - (nar ? 57 : 26), s2, C.wh, C.dk, 0); };
  }) };

Object.assign(IT.kagi, {
  desc:'ロゴの「なぜこの形か」を、作る手順で見せる見本です。上に白い町、下に何も削っていない大きな鍵。針が町の屋根をなぞると、1本の棒でつながった刃が同じだけ上下して、鍵の山を屋根の形に削っていきます。削り終わると、町が鍵の上へ落ちてぴったり重なり、窓の穴があきます。最後に屋根の後ろから題字が上がり、窓に灯りがつきます。2つの物を重ねて作ったロゴの紹介や、店のサイトの最初の画面に向きます。',
  recipe:[['重ねた物', '「町の屋根の並び」と「鍵の山」。どちらも、高い所と低い所が続く横長の形'], ['そろえた寸法', '家と家のすき間はどこも12、窓はどれも一辺13（鍵の全長を891とした時）。同じ数にすると、7軒が1つのしるしに見える'], ['しるしの大きさ', '鍵は画面の幅の約91%。左の丸い持ち手は直径約186px'], ['文字の比', '題字は幅の13.1%（約124px）、店の名前24px、小さい字14px。およそ9：1.7：1'], ['時間', '0.5〜3.7秒 なぞって削る／4.35〜4.71秒 町が落ちて重なる／5.35〜6.35秒 題字が上がる／6.3〜7.4秒 窓に灯り'], ['針と刃', '高さは同じ1つの式から出す。針の上下＝刃の上下'], ['小さい時', '下の帯の142pxのしるしは、窓を消し、色を逆にした物'], ['色', '桃 #f3aaa0、えんじ #4d1127、白 #fff1e8、棒 #e08579']],
  reduce:'題字が上がり、窓に灯りがついた1枚で止めます。',
  prompt:`坂の多い町にある、小さな合鍵店のロゴと、そのロゴができるまでを見せる横長の画面を作ってください。ロゴは「鍵の山（ギザギザ）が、町の屋根の並びになっている鍵」です。

・ロゴの形：横に寝かせた鍵。左に丸い持ち手（まん中より左に丸い穴）、右へ太い軸。軸の上のふちを、7つの建物の輪かくにする：三角屋根の家、煙突のある四角い家、背の高い三角屋根、のこぎり屋根の工場、細い見張り塔、低い三角屋根、平らな店。先はななめに細くなる。軸の下寄りに細い線を1本ぬく。
・寸法をそろえる：鍵の全長を891とした時、建物のすき間はすべて12、窓は一辺13の正方形。輪かくの線は使わず、面だけで描く。
・色：桃 #f3aaa0 の地に、えんじ #4d1127 の鍵。町は白 #fff1e8。影・グラデーション・写真は使わない。
・画面の組み方：下から約7割の所に、画面の幅の91%の鍵。いちばん下に高さ70pxのえんじの帯を敷き、白く逆にした小さなロゴ（142px。窓は消す）、店の名前24px、値段と時間14px。
・動き：はじめは、鍵の軸が削られていない四角い板で、上に同じ幅の白い町がある。町の屋根に当てた針と、鍵に当てた刃を、コの字の棒でつなぐ。0.5〜3.7秒で左から右へ同じ速さで進め、針が屋根をなぞった高さのまま、刃が板を削る。小さな削りくずを左へ飛ばす。
・4.35秒から0.36秒で、町がだんだん速く落ちて鍵に重なる。当たった時に鍵が9px沈んで戻り、窓の穴があく。白い町は0.45秒で消える。
・5.35秒から1秒で、題字「坂の町の、合鍵。」（太さ900のゴシック、画面の幅の13%）が、屋根の後ろから上がって、上の余白に止まる。最後に窓が左から順に白く灯る。
・スマホ：建物を5つにへらし、題字は「坂の町の、」と、大きな「合鍵。」の2行。
・動きを減らす設定では、完成した1枚だけを出す。
・入れない物：鍵が回る動き、光る線、家のイラストの細かい模様、本物の会社のロゴに似た形。`,
  code:`// 屋根の高さを出す式は1つだけ。針と刃は、同じ高さを使う
const roof = heightAt(x);                 // x の所の、屋根の高さ
needle.y = townGround - roof;             // 上：町をなぞる針
blade.y  = keyGround  - roof;             // 下：鍵を削る刃

ctx.save();
ctx.beginPath(); ctx.rect(0, 0, x, H); ctx.clip();
drawKey(roofLine);                        // 刃が通った所は、町の形
ctx.restore();
ctx.save();
ctx.beginPath(); ctx.rect(x, 0, W, H); ctx.clip();
drawKey(flatLine);                        // まだの所は、平らな板
ctx.restore();` });
NOTE.kagi = { source:[['Key duplication（Wikipedia 英語版）', 'https://en.wikipedia.org/wiki/Key_duplication']], checked:CK, verify:'元の鍵をガイドに当てて動かすと、合わせて動く新しい鍵が刃で削られる、という機械のしくみは上の資料で確かめました。町をなぞって鍵にするのは、このしるしのための作り話です。店の名前・時間・色は架空です。' };

/* ---------- ブラシ店：はりねずみの毛が、小さくなるほど2本ずつまとまる ---------- 大きさが半分になるたびに毛も半分。画面の上の毛の太さは、いつも同じ */
IT.hari = { name:'ブラシ店のはりねずみ：半分に縮むたび、毛も半分にへる', en:'Fewer Bristles When Small', h:540, wide:true, tags:['ロゴ', '小さく使う', '黒一色', '切り替え'],
  init:(el) => { const LB = [['看板', 32], ['箱', 16], ['値札', 8], ['封のシール', 4], ['ブラウザのタブ', 2]], B0 = '毛を32本のまま縮める', B1 = '毛をへらした形にもどす';
    return mark(el, 'hari', 5.6, `
    <h3 class="mx-u-mark-sr">小さい時は、毛をへらす。</h3><p class="nm">ちくり刷子店</p>
    ${LB.map(([a]) => `<p class="lb"><b>${a}</b><em></em></p>`).join('')}
    <button type="button" class="tg" aria-pressed="false">${B0}</button>`, (S) => {
    const { w, h, nar, $, $$ } = S, BK = '#17130a', BG = '#ffd21f', A0 = .03, SP = 2.52, lb = $$('.lb'), em = $$('.lb em'), btn = $('.tg');
    /* 1ぴき。原点は体のまん中の地面、R は毛の先までの長さ。n 本の毛を、m（0〜1）だけ2本ずつまとめる */
    const hog = (g, x, y, R, n, m, st = 0, jig = 0) => { g.save(); g.translate(x, y); const lift = .10 * R, ro = min(5, R * .09); g.fillStyle = BG; g.beginPath(); g.arc(0, -lift, R + ro, -SP - .1, 0); g.lineTo(R + ro, -2); g.lineTo(-.95 * R - ro, -2); g.lineTo(-1.0 * R - ro, -.36 * R); g.closePath(); g.fill(); g.fillStyle = BK; const on = st ? 1 : 0;
      for (const [fx, q] of [[-.33, 0], [.34, 1]]){ const up = on * max(0, sin(st + q * PI)) * .09 * R; g.beginPath(); g.ellipse(fx * R + on * cos(st + q * PI) * .05 * R, -.075 * R - up, .115 * R, .075 * R, 0, 0, TAU); g.fill(); }
      g.translate(0, -lift - on * abs(sin(st)) * .025 * R); g.beginPath(); g.arc(0, 0, .46 * R, PI, TAU); g.quadraticCurveTo(.46 * R, .055 * R, .36 * R, .055 * R); g.lineTo(-.7 * R, .055 * R); g.closePath(); g.fill();
      const da = SP / n, hw = da * .29; g.beginPath(); for (let i = 0; i < n; i++){ const s = i % 2 ? -1 : 1, a = -(A0 + (i + .5) * da) - s * da * .5 * m, H = hw * (1 + m), j = jig ? jig * sin(i * .55 - jig * 9) : 0, c0 = a - H, c1 = a + H; g.moveTo(cos(c0) * .44 * R, sin(c0) * .44 * R); g.arc(0, 0, R, c0 + j, c1 + j); g.lineTo(cos(c1) * .44 * R, sin(c1) * .44 * R); g.closePath(); } g.fill();
      g.beginPath(); g.moveTo(-.2 * R, .055 * R); g.lineTo(-.2 * R, -.414 * R); g.bezierCurveTo(-.46 * R, -.52 * R, -.62 * R, -.30 * R, -.90 * R, -.20 * R); g.lineTo(-.90 * R, -.04 * R); g.quadraticCurveTo(-.80 * R, .055 * R, -.62 * R, .055 * R); g.closePath(); g.fill(); g.beginPath(); g.arc(-.93 * R, -.135 * R, .085 * R, 0, TAU); g.fill();
      if (R > 16){ g.fillStyle = BG; g.beginPath(); g.arc(-.60 * R, -.17 * R, max(.040 * R, 1.6), 0, TAU); g.fill(); }
      if (R > 34){ g.lineWidth = max(.028 * R, 2); g.strokeStyle = BG; g.lineCap = 'round'; g.beginPath(); g.arc(-.345 * R, -.255 * R, .095 * R, -PI * .9, PI * .3); g.stroke(); } g.restore(); };
    /* 置き場所。幅の広い画面は1列、スマホは2段 */
    const R0 = nar ? w * .40 : w * .188, RR = [1, .5, .25, .125, .0625].map(q => q * R0), GY = nar ? [h * .565, h * .765] : [h - 112, h - 112];
    const wide = () => { const W = [2.09 * R0, 1.045 * R0, 92, 92, 104], gap = (w - 56 - W.reduce((a, b) => a + b)) / 4; let x = 28; return W.map((v, i) => { const c = x + (i < 2 ? RR[i] * 1.07 : v / 2); x += v + gap; return c; }); };
    const PX = nar ? [w * .485, w * .30, w * .635, w * .80, w * .925] : wide(), PY = [GY[0], GY[1], GY[1], GY[1], GY[1]];
    const T = [0, .7, 1.65, 2.45, 3.1], D = [1, 1.05, .9, .75, .65], HT = ['小さい時は、', '毛をへらす。'], fs = nar ? (w - 28) / 5.72 : w * .094, hx = nar ? 14 : w - 34 - fs * 5.62, hy = nar ? 48 : 34;
    let keep = false, kt = -9; const show = () => { btn.setAttribute('aria-pressed', keep); btn.textContent = keep ? B1 : B0; };
    btn.onclick = () => { S.skip(); keep = !keep; kt = S.T; show(); S.redraw(); };
    S.reset = () => { keep = false; kt = -9; show(); };
    S.draw = (t) => { const g = S.g; g.fillStyle = BG; g.fillRect(0, 0, w, h);
      const kq = S.rm ? 1 : clamp((t - kt) / .7), K = keep ? kq : kt < 0 ? 0 : 1 - kq, idle = t > S.end ? mod(t - S.end, 5) : -1;
      for (let i = 4; i >= 0; i--){ if (i && t < T[i]){ lb[i].style.opacity = 0; continue; }
        const u = i ? clamp((t - T[i]) / D[i]) : 1, e = ease.inOutCubic(u), j = max(0, i - 1), x = lerp(PX[j], PX[i], e), y = lerp(PY[j], PY[i], e), R = lerp(RR[j], RR[i], e), n = 32 >> j, m = i ? sm(.42, .95, u) : 0;
        const sh = i ? 0 : t > .15 && t < 1 ? (1 - (t - .15) / .85) * .10 : idle >= 0 && idle < .8 ? (1 - idle / .8) * .07 : 0;
        if (K > 0 && i){ const lv = i * K, a = floor(lv + 1e-6), f = lv - a, nn = min(32, (32 >> i) << (a + (f > 0 ? 1 : 0))); hog(g, x, y, R, nn, f > 0 ? 1 - f : 0); } else hog(g, x, y, R, n, m, u < 1 && i ? u * 26 : 0, sh);
        const o = i ? sm(.8, 1, u) : 1, s = `${round(RR[i] * 2.1)}px・毛${K > .5 ? 32 : LB[i][1]}本`; if (em[i].textContent !== s) em[i].textContent = s; const W = lb[i].offsetWidth;
        if (!nar) put(lb[i], clamp(PX[i] - W / 2, 20, w - W - 14), PY[i] + 16, o); else if (i < 3) put(lb[i], [14, 14, w * .47][i], PY[i] + 6, o); else put(lb[i], 0, 0, 0); }
      g.fillStyle = BK; g.fillRect(0, GY[0], w, nar ? 2 : 3); if (nar) g.fillRect(0, GY[1], w, 2);
      /* 題字：32本の毛先でなでた跡で、左から塗られる */
      const p = clamp((t - 3.7) / 1.15);
      if (p > 0){ g.save(); if (p < 1){ g.beginPath(); const H = fs * 2.5 / 32; for (let i = 0; i < 32; i++){ const q = clamp(p * 1.7 - (i > 15 ? .42 : 0) - .22 * (.5 + .5 * sin(i * 2.4))), W = fs * 6 * ease.inOutSine(q); if (W > 0) g.rect(hx - 6, hy + i * H, W, H * (q < 1 ? .72 : 1.02)); } g.clip(); }
        g.font = `900 ${fs}px ${GO}`; g.textBaseline = 'alphabetic'; HT.forEach((s, i) => { let x = hx; for (const c of s){ g.fillText(c, x, hy + fs * (.95 + i * 1.17)); x += fs * ('、。'.includes(c) ? .6 : .99); } }); g.restore(); }
      btn.style.opacity = sm(4.6, 5, t); btn.style.visibility = t > 4.6 ? 'visible' : 'hidden'; };
  }); } };

Object.assign(IT.hari, {
  desc:'ロゴは、ただ縮めると細い所がつぶれます。使う大きさごとに形を作り分ける考え方を、はりねずみの親子で見せる見本です。375pxの看板から1ぴきずつ生まれ、大きさが半分になるたびに毛が2本ずつまとまって、32本、16本、8本、4本、2本とへります。毛の先の太さは、どの大きさでも約8pxのまま。ボタンを押すと、毛を32本のまま縮めた形に変わり、小さい方から灰色にくもるのが分かります。ロゴの使い方の案内や、店のサイトの読み物に向きます。',
  recipe:[['大きさと毛の数', '375px＝32本／188px＝16本／94px＝8本／47px＝4本／23px＝2本（幅950pxの時）'], ['毛の先の太さ', 'どの大きさでも約8px、すき間は約6px。角度で割りふるので、根もとは細い'], ['消していく順', '毛をまとめる → 耳の線を消す（幅70px以下）→ 目を消す（幅34px以下）'], ['文字の比', '題字は幅の9.4%（約89px）、使う場所16px、数字13px。およそ7：1.2：1'], ['組み方', '左下の大きな親から右へ小さくなり、空いた右上に題字を置く。5ひきは同じ地面の線に立つ'], ['時間', '0.7〜3.75秒に4ひき。1ぴき1.05秒から0.65秒へ、だんだん短く。題字は3.7〜4.85秒'], ['切り替え', '毛を増やす・へらすのは0.7秒'], ['色', '黄 #ffd21f、黒 #17130a の2色だけ']],
  reduce:'5ひきと題字がそろった1枚で止めます。ボタンを押すと、動きなしで形だけが変わります。',
  prompt:`ブラシ（刷子）の店のロゴ「背中の毛がブラシのはりねずみ」と、そのロゴを大きさごとに作り分ける考え方を見せる、横長の画面を作ってください。Canvas で描きます。

・ロゴの形：左を向いたはりねずみの横顔と体。黒一色の面だけで描く。体は低い半円、鼻先は丸い玉。背中の毛は、体の中心から広がる扇の形に、同じ角度の間で並べる。毛の先は丸めず、ブラシのようにまっすぐ切る。毛の幅はピッチの58%、すき間は42%。目は地の色の丸い穴、耳は地の色の細い線。
・作り分け：幅が半分になるたびに、毛の数も半分にする。375px＝32本、188px＝16本、94px＝8本、47px＝4本、23px＝2本。こうすると、毛の先の太さがどの大きさでも約8pxでそろう。小さい物から、耳の線、目の順に消す。
・画面の組み方：下から約2割の高さに、はしからはしまでの黒い地面の線。左下に375pxの親、右へ順に小さい4ひき。それぞれの下に、使う場所（看板・箱・値札・封のシール・ブラウザのタブ）を16px、「94px・毛8本」のような数字を13pxで中央そろえ。空いた右上に、題字「小さい時は、毛をへらす。」を太さ900のゴシック約89pxで2行。
・色：黄 #ffd21f の地に黒 #17130a だけ。
・動き：はじめは親だけ。0.7秒から、親の後ろから子が歩いて出て、右へ進みながら半分に縮む。縮む後半で、となり合う毛が2本ずつ寄って1本になる。次の子は、その子の後ろから出る。1ぴきの時間は1.05秒から0.65秒へ短くしていく。手前の1ぴきのまわりには、地の色のふちを付けて、重なりを見分けられるようにする。
・3.7秒から、題字を、32本の毛先でなでたように、横じまのすき間を残しながら左から塗る。
・ボタン「毛を32本のまま縮める」（本物の button）で、4ひきの毛を32本に戻し、つぶれ方を見せる。もう一度押すと元にもどす。変わる時間は0.7秒。
・スマホ：上に題字2行、中に親、その下の線に4ひきを並べる。ボタンはいちばん下に幅いっぱい。
・動きを減らす設定では、5ひきがそろった1枚を最初から出す。
・入れない物：影、グラデーション、毛の1本ずつの色分け、実在の会社のロゴに似た動物。`,
  code:`// 大きさが半分になるたびに、毛も半分。画面の上の毛の太さは変わらない
const sizes = [375, 188, 94, 47, 23];
const count = (width) => Math.max(2, 32 >> Math.round(Math.log2(375 / width)));

// となり合う2本を、m（0〜1）だけ寄せる。m = 1 で、半分の数の毛と同じ形になる
for (let i = 0; i < n; i++) {
  const side  = i % 2 ? -1 : 1;
  const angle = start + (i + .5) * pitch + side * pitch * .5 * m;
  const half  = pitch * .29 * (1 + m);
  drawBristle(angle - half, angle + half);
}` });
NOTE.hari = { source:[['Iconography（Fluent 2 Design System・Microsoft）', 'https://fluent2.microsoft.design/iconography']], checked:CK, verify:'小さい時に細かい所をへらすのは、広く使われている考え方です。上の資料には、製品のアイコンは48pxより小さくなると、読みやすさのために細部を簡単にすると書かれています。「半分ごとに毛も半分」は、この見本で決めた規則です。店の名前は架空です。' };

/* ---------- クリーニング店：1本の針金が、サギの形のハンガーになる ---------- 長さは変えず、曲げるだけ。シャツを掛けると、鳥の体になる */
IT.sagi = { name:'クリーニング店のサギ：針金1本を曲げ、シャツを掛けて鳥になる', en:'One-Wire Heron', h:540, wide:true, tags:['ロゴ', '1本の線', '作られ方', '揺れて止まる'],
  init:(el) => mark(el, 'sagi', 6, `
    <div class="tx"><h3 class="nm"><span>さぎ沢</span><br><span>クリーニング</span></h3><p class="nf">朝8時までのお預かりは、<br>その日の夕方6時にお返しします。</p></div>`, (S) => {
    const { w, h, nar, $ } = S, WH = '#ffffff', BG = '#1746b8', RD = '#ff5a3c', nm = [...S.$$('.nm span')], nf = $('.nf'), D = PI / 180;
    /* 針金：まん中から右と左へ、[まっすぐの長さ] か [曲げる角度, 半径, はじまる秒, かかる秒] をつなぐ */
    const B = 116, RC = 20, SL = 24, HM = 176;
    const R = [[B], [-(180 - SL), RC, .6, .62], [0], [90 - SL, 16, 1.62, .4], [76], [-30, 64, 2.0, .4], [66, 62, 2.2, .45], [16], [-140, 45, 2.55, .6], [14], [-9, 60, 2.95, .3], [84], [-171, 2.5, 3.3, .4], [84]];
    const L = [[B], [180 - SL, RC, .78, .62], [0], [-(90 - SL), 16, 1.75, .4], [4], [-62, 8, 2.05, .3], [124, 8, 2.15, .3], [-124, 8, 2.25, .3], [124, 8, 2.35, .3], [-124, 8, 2.45, .3], [70, 8, 2.55, .3]];
    /* 曲げ終わりは、少し行き過ぎてから戻る（針金のはね返り） */
    const bend = (t, a, d) => { const u = clamp((t - a) / d); return u < .74 ? 1.05 * ease.inOutCubic(u / .74) : 1.05 - .05 * ease.inOutSine((u - .74) / .26); };
    const wire = (seg, head, t, tips) => { let x = 0, y = 0, a = head; const p = [[0, 0]]; seg.forEach((s) => { if (s.length === 1){ x += cos(a) * s[0]; y += sin(a) * s[0]; p.push([x, y]); } else { const T = s[0] * D, len = abs(T) * s[1], n = max(3, ceil(abs(s[0]) / 9)), da = T / n * bend(t, s[2], s[3]), ds = len / n; if (tips) tips.push([s[2], s[3], x, y]); for (let i = 0; i < n; i++){ a += da / 2; x += cos(a) * ds; y += sin(a) * ds; a += da / 2; p.push([x, y]); } } }); return p; };
    /* 肩の長さは、左右がまん中で出会うように決める */
    for (const [q, hd] of [[R, 0], [L, PI]]){ const e = wire(q.slice(0, 4), hd, 99).pop(); q[2][0] = abs(e[0]) / cos(SL * D); }
    const fin = wire(R, 0, 99), apex = fin.slice(20).reduce((a, b) => b[1] < a[1] ? b : a), neck = wire(R.slice(0, 4), 0, 99).pop(), ROW = -neck[1];
    const LW = 11, PEG = [apex[0] - 3, apex[1] + LW / 2 + 10], k = min(w / 388, (nar ? h * .70 - 44 : h - 76) / (HM + 14 - apex[1])), cx = nar ? w * .5 : w * .275, by = (nar ? 26 : 38) - apex[1] * k;                              // 底の棒の高さ by
    const px = cx + PEG[0] * k, py = by + PEG[1] * k;
    const stroke = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    /* 白いシャツ。原点は底の棒のまん中。q は、肩から下へ広がった割合 */
    const shirt = (g, q, lag) => { const y0 = -ROW + 6, SX = B + RC + 12, TS = tan(SL * D), sy = (x) => y0 + 2 + (abs(x) - 26) * TS, Y = (y) => y0 + (y - y0) * q, bx = (y) => lag * (y - y0) * q, side = (d, o) => { const P = [[30, y0 - 12], [27, sy(27)], [SX - 14, sy(SX - 14) - 3], [SX + 4, sy(SX) + 14], [SX + 34, 74], [SX - 20, 88], [SX - 32, 40], [SX - 36, HM]].map(([x, y], i) => [d * x + (i > 3 ? bx(y) : 0), i > 3 ? Y(y) : i === 3 ? lerp(sy(SX - 14) + 4, y, q) : y]); (o ? P.reverse() : P).forEach((v, i) => o && i === 0 ? g.quadraticCurveTo(bx(HM) * 1.1, Y(HM + 14), ...v) : (!o && i === 0) ? g.moveTo(...v) : g.lineTo(...v)); }; g.save(); g.fillStyle = g.strokeStyle = WH; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); side(-1, false); side(1, true); g.closePath(); g.fill(); g.stroke();
      if (q > .5){ g.globalAlpha = sm(.5, 1, q); g.strokeStyle = BG; g.lineWidth = 3.2; g.lineCap = 'round'; g.lineJoin = 'round'; const m = (...p) => stroke(g, p.map(([x, y]) => [x + bx(y), Y(y)]));
        m([0, y0 + 40], [0, HM + 7]); g.fillStyle = WH; g.beginPath(); g.moveTo(-29, y0 - 14); g.lineTo(0, y0 + 14); g.lineTo(29, y0 - 14); g.lineTo(39, y0 + 16); g.lineTo(15, y0 + 40); g.lineTo(0, y0 + 15); g.lineTo(-15, y0 + 40); g.lineTo(-39, y0 + 16); g.closePath(); g.fill(); g.stroke();
        m([-SX + 32, 42], [-SX + 24, -12]); m([SX - 32, 42], [SX - 24, -12]); m([32, 14], [32, 52], [53, 63], [74, 52], [74, 14], [32, 14]); m([32, 26], [74, 26]); g.fillStyle = BG; for (const y of [14, 54, 94, 134]){ g.beginPath(); g.arc(11 + bx(y), Y(y), 4, 0, TAU); g.fill(); } g.globalAlpha = 1; } g.restore(); };
    const line = (g, t, lw, plain) => { g.strokeStyle = WH; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; const a = wire(R, 0, t), b = wire(plain ? L.slice(0, 5) : L, PI, t); stroke(g, [...b.slice().reverse(), ...a.slice(1)]); };
    const TS = 4.3, sw = new Spring(0, .62, .13), lg = new Spring(0, 1.1, .2); let kicked = false; S.reset = () => { sw.x = sw.v = lg.x = lg.v = 0; kicked = false; };
    S.tick = (dt, t0) => { const t = t0 + .3; if (t > TS + .3 && !kicked){ kicked = true; sw.v = .34; } sw.to = t > 9 ? .012 * sin((t - 9) * 1.15) : 0; sw.step(dt); lg.to = -sw.v * .5; lg.step(dt); };
    const NS = nar ? nm.forEach(e => { e.style.fontSize = min(31, w * .105) + 'px'; }) : 0, mk = [nar ? w - 40 : w * .57 + 52, nar ? h - 80 : h * .44, nar ? .19 : .40];
    S.draw = (t0) => { const t = t0 + .3, g = S.g; g.fillStyle = BG; g.fillRect(0, 0, w, h);
      const q = clamp((t - TS) / .5), drop = t < TS ? 0 : q < 1 ? ease.inQuad(q) : 1 + .07 * exp(-(t - TS - .5) * 6) * sin((t - TS - .5) * 17);
      g.save(); g.translate(px, py); g.rotate(sw.x); g.translate(-PEG[0] * k, -PEG[1] * k); g.scale(k, k); line(g, t, LW); if (drop > 0) shirt(g, drop, clamp(lg.x, -.08, .08));
      /* えりから出る首は、シャツの手前 */
      g.restore();
      /* 赤い点：いま曲げている所を指し、最後は掛け釘になる */
      const tips = []; wire(R, 0, t, tips); const tl = []; wire(L, PI, t, tl); const all = [...tips, ...tl.slice(0, 2)].sort((a, b) => a[0] - b[0]); let c = null; for (const b of all) if (t >= b[0] - .12 && (!c || b[0] > c[0])) c = b;
      const pg = pr(t, 3.75, .4, ease.inOutCubic); let X = px, Y = py, r = 10 * k; if (pg < 1 && c){ X = lerp(cx + c[2] * k, px, pg); Y = lerp(by + c[3] * k, py, pg); } { if (!c){ X = cx + all[0][2] * k; Y = by; } g.fillStyle = RD; g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fill(); }
      /* 右の小さなしるし：線だけの形 */
      const a = pr(t, 4.9, .5); if (a > 0){ g.save(); g.globalAlpha = a; g.translate(mk[0], mk[1]); g.scale(mk[2], mk[2]); line(g, 99, 17, true); g.fillStyle = RD; g.beginPath(); g.arc(PEG[0], PEG[1] + 3, 14, 0, TAU); g.fill(); g.restore(); }
      nm.forEach((e, i) => { const u = pr(t, 4.75 + i * .16, .7); e.style.clipPath = `inset(-10% ${(1 - u) * 100}% -20% 0)`; e.style.display = 'inline-block'; }); nf.style.opacity = pr(t, 5.5, .6); };
  }) };

Object.assign(IT.sagi, {
  desc:'「ハンガー」と「サギ」という2つの物が、同じ1本の線でできていることを見せるロゴの見本です。画面をはしからはしまで横切る白い針金が、赤い点の所から順に曲がっていきます。角が2つ折れて三角のハンガーになり、残りがのびて首・頭・くちばしになります。針金の長さは、はじめから終わりまで変わりません。シャツを掛けると、えりから首を出した鳥になり、重さでゆっくり揺れます。赤い点は、最後に掛け釘になります。線1本でできたロゴの紹介や、店のサイトの最初の画面に向きます。',
  recipe:[['重ねた物', '「ハンガーのフック」と「サギの首」。どちらも、上で丸く曲がって先がのびる形'], ['線', '太さは1種類。大きい物で約9px。先と角は丸くする。三角の高さの約2倍が首の長さ'], ['曲げ方', '角度だけを0から決めた値まで変える。角は5%行き過ぎてから戻す（針金のはね返り）'], ['曲げる順', '0.3〜1.1秒 三角の2つの角／1.3〜1.9秒 首の根もと／1.7〜3.4秒 首・頭・くちばし'], ['シャツ', '4.0秒から0.5秒で、肩からすそへ落ちる。そのあと掛け釘を中心に、1秒に0.62回の速さで揺れて止まる'], ['文字の比', '店の名前57px（太さ400の細めのゴシック）、本文15px。およそ3.8：1'], ['小さい時', '右の小さなしるしは、首のねじりを消し、線を1.5倍の太さの割合にする'], ['色', 'コバルト #1746b8、白 #ffffff、赤 #ff5a3c は点1つだけ']],
  reduce:'シャツが掛かり、揺れが止まった1枚で止めます。',
  prompt:`「さぎ沢クリーニング」という架空のクリーニング店のロゴと、そのロゴができるまでを見せる横長の画面を作ってください。ロゴは「1本の針金でできたハンガーが、鳥のサギにも見える形」です。

・ロゴの形：同じ太さの白い1本線だけで描く。底の棒はまっすぐ、左右の角は丸く折れ、24度の坂でまん中へ上がって三角になる。まん中から上へ、S字の首、丸い頭、左へのびるくちばし。くちばしの先で折り返して、とがって見せる。もう片方のはしは、首の根もとに巻きつける。塗りつぶしは使わない。
・画面の組み方：左から27%の所に、画面の高さいっぱいのロゴ。右の57%の位置から、小さなロゴ、店の名前57px（太さ400のゴシック、2行）、本文15px。ほかは何も置かない。
・色：コバルトブルー #1746b8 の地、白 #ffffff の線、赤 #ff5a3c の丸1つ。
・動き：はじめは、白い線が1本、画面のはしからはしまで横切っている。線の長さを変えずに、曲がり角の角度だけを0から増やして形にする。底の棒のまん中を動かない所にして、右の角、左の角、首の根もと、首、頭、くちばしの順に、3.4秒まで。どの角も5%だけ曲げすぎてから戻す。いま曲げている所に赤い丸を置き、最後は頭の下へ移して、掛け釘にする。
・4秒から、白い半そでシャツを、肩からすそへ0.5秒で落とすように広げる。シャツの絵は白い面と、青い細い線（えり、前の合わせ、ボタン4つ、ポケット、そでの付け根）。
・シャツの重さで、赤い釘を中心に、全体が振り子のように揺れ、だんだん小さくなって止まる。すそは、少し遅れて付いてくる。
・揺れの間に、右の店の名前を左から順に出し、線だけの小さなロゴを上に置く。
・スマホ：上の7割にロゴ、下に店の名前と本文を左そろえ。
・動きを減らす設定では、シャツが掛かった1枚だけを出す。
・入れない物：線がなぞられて現れる動き（長さが変わって見えるため）、影、水のあわ、羽の細かい模様。`,
  code:`// 形は「まっすぐ○px」「△度、半径□で曲げる」の並びで持つ
// p（0〜1）を変えると、長さはそのままで、曲がり具合だけが変わる
function wire(parts, t) {
  let x = 0, y = 0, angle = 0;
  const points = [[0, 0]];
  for (const part of parts) {
    if (part.straight) { x += Math.cos(angle) * part.straight; y += Math.sin(angle) * part.straight; points.push([x, y]); continue; }
    const p = bendProgress(t, part.start, part.time);      // 少し行き過ぎて戻る
    const length = Math.abs(part.turn) * part.radius, n = 12;
    for (let i = 0; i < n; i++) {
      angle += part.turn / n * p;
      x += Math.cos(angle) * length / n; y += Math.sin(angle) * length / n;
      points.push([x, y]);
    }
  }
  return points;
}` });
NOTE.sagi = { verify:'店の名前と受け付けの時間は架空です。針金の曲げ方は、長さが変わらないように計算した物で、本物のハンガーの作り方の順番とは限りません。' };

const pick = (...k) => k.filter(x => IT[x]).map(x => IT[x]);
TABS.push({ id:'mark', label:'しるし・題字', icon:'印',
  intro:'店のしるし（ロゴ）・題字・看板が動いて、<b>どう作られたか・どこで使われるか・何を表すか</b>を伝える見本です。どのしるしも、止めた形だけで分かるように、線の太さとすき間をそろえてから動かしています。頼むときは「何と何を重ねた形か」「いちばん小さく使う場所はどこか」「動きは、作り方と意味のどちらを見せるか」を言葉にします。店・催し・映画の名前は、すべて架空です。',
  sections:[
    { title:'作られ方が、そのまま形の理由になる', layout:'cards lg', items:pick('kagi', 'sagi', 'hako') },
    { title:'使う場所に合わせて、形が変わる', layout:'cards lg', items:pick('hari', 'shio', 'zoo') },
    { title:'素材と光で、見え方が変わる', layout:'cards lg', items:pick('okojo', 'yaki', 'kyaku') },
  ].filter(s => s.items.length) });
VD.annotate(TABS, Object.fromEntries(Object.entries(NOTE).filter(([k]) => IT[k]).map(([k, v]) => [IT[k].name, v])));
})();

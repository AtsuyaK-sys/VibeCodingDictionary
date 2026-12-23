/* 画面の演出 表現集 — しるし・題字
   店や催しの「しるし」が、作られ方・使われ方・意味を動きで伝える画面。どのしるしも、止めた形だけ（1色・小さい大きさ・白黒を逆にした時）で成り立つように形を決めてから動かす。
   mark() … 画面の土台。下に絵（Canvas）、上に本物の文字とボタン（HTML）。絵で描いた文字にも、読み上げ用の本物の文（.mx-u-mark-sr）を置く。
            画面の半分が見えてから始まり、end 秒で決めの1枚になる */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm, Spring } = MX, PI = Math.PI, { sin, cos, tan, abs, sqrt, min, max, pow, floor, ceil, round, hypot, atan2, acos, exp, log, sign } = Math;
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
    <h3 class="mx-u-mark-sr">町の形の、合鍵。</h3><p class="mx-u-mark-sr">鍵の山が、家の屋根の並びになっているしるしです。</p>
    <div class="ft"><b>坂上合鍵店</b><p>1本 10分　／　10時〜19時・水曜休み</p></div>`, (S) => {
    const { w, h, nar } = S, C = { bg:'#f3aaa0', dk:'#4d1127', wh:'#fff1e8', md:'#e08579' };
    /* 町の屋根。[はば, 屋根の点（はばに対する割合, 高さ）, 窓（x, y）]。すき間はどこも12、窓は一辺13 */
    const G = 12, B = [
      [88, [[0, 62], [.5, 100], [1, 62]], [[37.5, 34]]], [66, [[0, 90], [.2, 90], [.2, 112], [.4, 112], [.4, 90], [1, 90]], [[13, 60], [40, 60], [13, 34], [40, 34]]], [96, [[0, 74], [.5, 124], [1, 74]], [[41.5, 62], [41.5, 34]]],
      [99, [[0, 92], [1 / 3, 62], [1 / 3, 92], [2 / 3, 62], [2 / 3, 92], [1, 62]], [[10, 34], [43, 34], [76, 34]]],
      [26, [[0, 108], [-.2, 108], [.5, 134], [1.2, 108], [1, 108]], [[6.5, 82]]], [90, [[0, 58], [.5, 98], [1, 58]], [[22, 34], [55, 34]]], [50, [[0, 82], [1, 82]], [[18.5, 44]]]], HM = 140, BASE = 30, LOW = 30;
    const pf = [[0, LOW]], win = []; let X = 0; for (const [bw, r, ws] of B){ X += G; pf.push([X, LOW]); for (const [a, y] of r) pf.push([X + a * bw, y]); pf.push([X + bw, LOW]); for (const [a, y] of ws) win.push([X + a, y]); X += bw; } X += G; pf.push([X, LOW]); const L = X + 62;
    const at = (x) => { let m = 0; for (let d = -4; d <= 4; d += 2){ const u = x + d; for (let i = 1; i < pf.length; i++){ const a = pf[i - 1], b = pf[i]; if (u >= min(a[0], b[0]) && u <= max(a[0], b[0])) m = max(m, a[0] === b[0] ? max(a[1], b[1]) : lerp(a[1], b[1], (u - a[0]) / (b[0] - a[0]))); } } return u0(x, m); }, u0 = (x, m) => x > X ? LOW : m;
    const BOW = 96, SH = 26, TOT = BOW * 2 + SH + L, M = nar ? 14 : 44, k = (w - M * 2) / TOT, FT = nar ? 116 : 70;
    const gy = nar ? (h - FT + 28 + (w - 24) * .21 + (w - 20) * .36 + 24) / 2 + HM * k / 2 : h - FT - 62, kx = M + (BOW * 2 + SH) * k, ty = nar ? h * .34 : 40 + HM * k;              // 鍵の地面の高さ、山のはじまりのx、町の地面の高さ
    const body = (g, full) => { g.beginPath(); const y1 = BASE; g.moveTo(0, y1); if (full){ g.lineTo(0, -HM); g.lineTo(X, -HM); } else for (const [x, y] of pf) g.lineTo(x, -y); g.lineTo(X + 4, -LOW); g.lineTo(L - 6, y1 - 24); g.quadraticCurveTo(L + 4, y1 - 12, L - 12, y1); g.closePath(); };
    const bow = (g) => { const cx = -SH - BOW, cy = -HM / 2 + BASE / 2 + 2; g.beginPath(); g.arc(cx, cy, BOW, 0, TAU); g.moveTo(cx - BOW * .42 + 27, cy); g.arc(cx - BOW * .42, cy, 27, 0, TAU, true); g.fill('evenodd'); g.fillRect(-SH - 30, -44, SH + 31, 44 + BASE); g.fillRect(-16, -72, 17, 72 + BASE); };
    const holes = (g, q = 1, n = win.length) => { for (let i = 0; i < n; i++){ const [x, y] = win[i], s = 13 * q; g.fillRect(x + 6.5 - s / 2, -y - 6.5 - s / 2, s, s); } };
    /* 小さく使う時のしるし：家を4軒にへらし、窓を大きくする。ox,oy は山のはじまりの地面 */
    const SB = [[128, [[0, 70], [.5, 122], [1, 70]]], [112, [[0, 92], [.22, 92], [.22, 124], [.5, 124], [.5, 92], [1, 92]]], [140, [[0, 78], [.5, 138], [1, 78]]], [112, [[0, 84], [1, 84]]]];
    const key = (g, ox, oy, s, fg, bg) => { const gp = (X - SB.reduce((a, b) => a + b[0], 0)) / 5; g.save(); g.translate(ox, oy); g.scale(s, s); g.fillStyle = fg; bow(g); g.beginPath(); g.moveTo(0, BASE); g.lineTo(0, -16); let x = 0; const ws = []; for (const [bw, r] of SB){ x += gp; g.lineTo(x, -16); for (const [a, y] of r) g.lineTo(x + a * bw, -y); g.lineTo(x + bw, -16); ws.push(x + bw / 2); x += bw; } g.lineTo(X + 4, -16); g.lineTo(L, BASE - 8); g.lineTo(L - 12, BASE); g.closePath(); g.fill(); g.fillStyle = bg; for (const c of ws) g.fillRect(c - 17, -62, 34, 34); g.restore(); };
    const T0 = .5, T1 = 3.7, chips = Array.from({ length:70 }, (_, i) => { const r = rng(i * 7 + 3); r(); return [T0 + (i + r()) / 70 * (T1 - T0), (r() - .72) * 190, -90 - r() * 190, 3 + r() * 6, r() * 9]; });
    const HL = nar ? ['町の形の、', '合鍵。'] : ['町の形の、合鍵。'], FS = nar ? [(w - 24) / 4.75, (w - 20) / 2.75] : [w * .131];
    S.draw = (t) => { const g = S.g; g.fillStyle = C.bg; g.fillRect(0, 0, w, h);
      const u = clamp((t - T0) / (T1 - T0)), cx = lerp(-16, X + 30, u), hy = at(cx), drop = ease.inQuad(clamp((t - 4.35) / .36)), hit = t - 4.71, bump = hit > 0 ? 9 * exp(-hit * 7) * cos(hit * 26) : 0, fade = sm(5.15, 5.6, t), KY = gy + bump;
      /* 題字：屋根のすぐ上の、見えない線から上がる。同じ色の鍵とは重ねない */
      const rise = pr(t, 5.35, 1.0, ease.outCubic); if (rise > 0){ g.save(); g.beginPath(); g.rect(0, 0, w, gy - HM * k - 10); g.clip(); const DY = (gy - HM * k - 10 - (nar ? 28 : 40)) * (1 - rise); g.fillStyle = C.dk; g.textBaseline = 'alphabetic'; HL.forEach((s, i) => { const fs = FS[i], Y1 = (nar ? [28, 100][i] : 40) + fs * .84; g.font = `900 ${fs}px ${GO}`; let x = nar ? 12 : M - 6; for (const c of s){ g.fillText(c, x, Y1 + DY); x += fs * ('、'.includes(c) ? .62 : .985); } }); g.restore(); }
      /* 鍵。刃が通った所だけ、町の形に下がる */
      g.save(); g.translate(kx, KY); g.scale(k, k); g.fillStyle = C.dk; bow(g); g.save(); g.beginPath(); g.rect(-5, -400, u < 1 ? cx + 5 : 3000, 800); g.clip(); body(g); g.fill(); g.restore(); if (u < 1){ g.save(); g.beginPath(); g.rect(cx - .8, -400, 2000, 800); g.clip(); body(g, true); g.fill(); g.restore(); }
      g.fillStyle = C.bg; g.fillRect(8, BASE - 13, L - 70, 4.5); if (hit > 0) holes(g); const lit = floor(win.length * clamp((t - 6.3) / 1.1)); if (lit){ g.fillStyle = C.wh; holes(g, 1, lit); } g.restore();
      /* 町。なぞり終わると、鍵の上へ落ちて、ぴったり重なる */
      if (fade < 1){ const y = lerp(ty, KY, drop); if (hit < 0){ g.globalAlpha = 1 - sm(3.9, 4.35, t); g.fillStyle = C.wh; g.fillRect(0, ty - 1, w, 3); g.globalAlpha = 1; } g.save(); g.globalAlpha = 1 - fade; g.translate(kx, y); g.scale(k, k); g.beginPath(); pf.forEach(([x, Y], i) => i ? g.lineTo(x, -Y) : g.moveTo(x, -Y)); g.lineTo(X, 0); g.lineTo(0, 0); g.closePath(); g.fillStyle = C.wh; g.fill(); g.fillStyle = C.dk; holes(g); g.restore(); }
      /* 針と刃。1本の棒でつながって、同じだけ上下する */
      const up = pr(t, T1, .55, ease.inCubic); if (up < 1){ const tip = ty - hy * k, cut = KY - hy * k, X1 = kx + cx * k, oy = -up * (h + 60), bx = X1 + 26 * k; g.save(); g.translate(0, oy); g.strokeStyle = g.fillStyle = C.md; g.lineWidth = 7 * max(k, .55); g.lineJoin = 'round'; const a = tip - 46 * k, b = cut - 58 * k; g.beginPath(); g.moveTo(X1, a); g.lineTo(bx, a); g.lineTo(bx, b); g.lineTo(X1, b); g.stroke(); g.fillStyle = C.dk; poly(g, [[X1 - 5 * k, a - 8 * k], [X1 + 5 * k, a - 8 * k], [X1 + 5 * k, tip - 12 * k], [X1, tip], [X1 - 5 * k, tip - 12 * k]]); g.fill(); g.fillStyle = C.wh; poly(g, [[X1 - 8 * k, b - 14 * k], [X1 + 8 * k, b - 14 * k], [X1 + 8 * k, cut - 12 * k], [X1, cut], [X1 - 8 * k, cut - 12 * k]]); g.fill(); g.strokeStyle = C.dk; g.lineWidth = 2 * k; for (let y = b - 8 * k + mod(t * 60, 9) * k; y < cut - 14 * k; y += 9 * k){ g.beginPath(); g.moveTo(X1 - 8 * k, y + 4 * k); g.lineTo(X1 + 8 * k, y - 3 * k); g.stroke(); } g.restore(); }
      g.fillStyle = C.dk; for (const [a, vx, vy, s, r] of chips){ const q = t - a; if (q < 0 || q > .75) continue; const c0 = lerp(-16, X + 30, (a - T0) / (T1 - T0)); if (c0 < 0 || c0 > X) continue; g.save(); g.translate(kx + (c0 * 1 + vx * q) * k, KY + (-at(c0) + vy * q + 420 * q * q) * k); g.rotate(r + q * 9); g.globalAlpha = 1 - q / .75; g.fillRect(-s / 2, -s / 4, s, s / 2); g.restore(); } g.globalAlpha = 1;
      /* 下の帯：小さくして、色を逆にした、しるし */
      g.fillStyle = C.dk; g.fillRect(0, h - FT, w, FT); const s2 = (nar ? 96 : 142) / TOT; key(g, (nar ? 14 : 34) + (BOW * 2 + SH) * s2, h - (nar ? 78 : 26), s2, C.wh, C.dk); };
  }) };

Object.assign(IT.kagi, {
  desc:'ロゴの「なぜこの形か」を、作る手順で見せる見本です。上に白い町、下に何も削っていない大きな鍵。針が町の屋根をなぞると、1本の棒でつながった刃が同じだけ上下して、鍵の山を屋根の形に削っていきます。削り終わると、町が鍵の上へ落ちてぴったり重なり、窓の穴があきます。最後に、屋根のすぐ上から題字が上がり、窓に灯りがつきます。2つの物を重ねて作ったロゴの紹介や、店のサイトの最初の画面に向きます。',
  recipe:[['重ねた物', '「町の屋根の並び」と「鍵の山」。どちらも、高い所と低い所が続く横長の形'], ['そろえた寸法', '家と家のすき間はどこも12、窓はどれも一辺13（鍵の全長を891とした時）。同じ数にすると、7軒が1つのしるしに見える'], ['しるしの大きさ', '鍵は画面の幅の約91%。左の丸い持ち手は直径約186px'], ['文字の比', '題字は幅の13.1%（約124px）、店の名前24px、小さい字14px。およそ9：1.7：1'], ['時間', '0.5〜3.7秒 なぞって削る／4.35〜4.71秒 町が落ちて重なる／5.35〜6.35秒 題字が上がる／6.3〜7.4秒 窓に灯り'], ['針と刃', '高さは同じ1つの式から出す。針の上下＝刃の上下'], ['小さい時', '下の帯の142pxのしるしは、描き分けた別の形。家を7軒から4軒にへらし、窓を約2.6倍の大きさにして、色を逆にする'], ['色', '桃 #f3aaa0、えんじ #4d1127、白 #fff1e8、棒 #e08579']],
  reduce:'題字が上がり、窓に灯りがついた1枚で止めます。',
  prompt:`小さな町にある合鍵店のロゴと、そのロゴができるまでを見せる横長の画面を作ってください。ロゴは「鍵の山（ギザギザ）が、町の屋根の並びになっている鍵」です。

・ロゴの形：横に寝かせた鍵。左に丸い持ち手（まん中より左に丸い穴）、右へ太い軸。軸の上のふちを、7つの建物の輪かくにする：三角屋根の家、煙突のある四角い家、背の高い三角屋根、のこぎり屋根の工場、細い見張り塔、低い三角屋根、平らな店。先はななめに細くなる。軸の下寄りに細い線を1本ぬく。
・寸法をそろえる：鍵の全長を891とした時、建物のすき間はすべて12、窓は一辺13の正方形。輪かくの線は使わず、面だけで描く。
・色：桃 #f3aaa0 の地に、えんじ #4d1127 の鍵。町は白 #fff1e8。影・グラデーション・写真は使わない。
・画面の組み方：画面の下寄りに、幅の91%の鍵。いちばん下に高さ70pxのえんじの帯を敷き、白く逆にした小さなロゴ（142px。家を4軒にへらし、窓を大きくした別の形）、店の名前24px、値段と時間14px。
・動き：はじめは、鍵の軸が削られていない四角い板で、上に同じ幅の白い町がある。町の屋根に当てた針と、鍵に当てた刃を、コの字の棒でつなぐ。0.5〜3.7秒で左から右へ同じ速さで進め、針が屋根をなぞった高さのまま、刃が板を削る。小さな削りくずを左へ飛ばす。
・4.35秒から0.36秒で、町がだんだん速く落ちて鍵に重なる。当たった時に鍵が9px沈んで戻り、窓の穴があく。白い町は0.45秒で消える。
・5.35秒から1秒で、題字「町の形の、合鍵。」（太さ900のゴシック、画面の幅の13%）が、いちばん高い屋根のすぐ上の、見えない線から上がって、上の余白に止まる。題字と鍵は同じ色なので、通る間も重ねない。最後に窓が左から順に白く灯る。
・スマホ：建物の数は変えずに鍵を小さくし、題字は「町の形の、」と、大きな「合鍵。」の2行。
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

/* ---------- ブラシ店：はりねずみの毛が、小さくなるほど2本ずつまとまる ---------- 大きさが半分になるたびに毛も半分。小さい段は、鼻・背の山・毛の3つだけで読める形に描き分ける */
IT.hari = { name:'ブラシ店のはりねずみ：半分に縮むたび、毛も半分にへる', en:'Fewer Bristles When Small', h:540, wide:true, tags:['ロゴ', '小さく使う', '黒一色', '切り替え'],
  init:(el) => { const LB = [['看板', 32], ['箱', 16], ['値札', 8], ['シール', 4], ['タブ', 2]], B0 = '毛を32本のまま縮める', B1 = '毛をへらした形にもどす';
    return mark(el, 'hari', 5.6, `
    <h3 class="mx-u-mark-sr">縮めるなら、毛をへらす。</h3><p class="nm">ちくり刷子店<span>ほうき・たわし・洋服ブラシ</span></p>
    ${LB.map(([a]) => `<p class="lb"><b>${a}</b><em></em></p>`).join('')}
    <p class="zm">2倍に拡大</p><p class="zm">4倍に拡大</p>
    <button type="button" class="tg" aria-pressed="false">${B0}</button>`, (S) => {
    const { w, h, nar, $, $$ } = S, BK = '#17130a', BG = '#ffd21f', A0 = .03, SP = 2.52, lb = $$('.lb'), em = $$('.lb em'), btn = $('.tg'), zm = $$('.zm');
    /* 1ぴき。原点は体のまん中の地面、R は毛の先までの長さ。鼻は右を向く。n 本の毛を、m（0〜1）だけ2本ずつまとめる。
       v は作り分けの段（0＝看板 … 4＝タブ）。小さい段は、毛を太く、すき間を細くして背の山を1つに見せ、鼻を大きくする。耳、足の順に消し、目は大きくして残す */
    const V = (a, v) => { const i = min(3, floor(v)); return lerp(a[i], a[i + 1], v - i); };
    const hog = (g, x, y, R, n, m, v = 0, jig = 0) => {
      const lift = V([.145, .145, .14, .06, 0], v) * R, bot = min(.055 * R, lift), b = V([.46, .46, .46, .48, .44], v) * R, cx = V([0, 0, 0, .06, .10], v) * R, hf = V([.29, .29, .30, .375, .41], v), leg = V([1, 1, 1, 0, 0], v), nr = V([.085, .09, .10, .13, .145], v) * R, ny = -V([.135, .135, .14, .15, .15], v) * R, k = sm(1.4, 3, v);
      g.save(); g.translate(x, y); g.scale(-1, 1);
      g.fillStyle = BK;   /* 足：平らな足の裏から、つま先を前（鼻の方）へ出す。後ろ足は大きく、前足は細い */
      if (leg > .02) for (const [fx, z] of [[-.36, .8], [.27, 1.15]]){ const F = (x, y) => [(fx + x * z * leg) * R, y * R]; g.beginPath(); g.moveTo(...F(.075, -.17)); g.lineTo(...F(.06, -.02)); g.quadraticCurveTo(...F(.055, 0), ...F(.03, 0)); g.lineTo(...F(-.15, 0)); g.quadraticCurveTo(...F(-.20, -.005), ...F(-.17, -.04)); g.quadraticCurveTo(...F(-.10, -.055), ...F(-.055, -.09)); g.lineTo(...F(-.055, -.17)); g.closePath(); g.fill(); }
      g.translate(0, -lift); g.beginPath(); g.arc(cx, 0, b, PI, TAU); g.quadraticCurveTo(cx + b, bot, cx + b - .1 * R, bot); g.lineTo(-.7 * R, bot); g.closePath(); g.fill();
      const da = SP / n, hw = da * hf, b0 = b - .02 * R; const tl = sm(2.5, 3, v) * .16 * R; if (tl > 0) g.fillRect(cx, bot - tl, .985 * R, tl); g.beginPath();
      for (let i = 0; i < n; i++){ const s = i % 2 ? -1 : 1, a = -(A0 + (i + .5) * da) - s * da * .5 * m, H = hw * (1 + m), j = jig ? jig * sin(i * .55 - jig * 9) : 0, c0 = a - H, c1 = a + H; g.moveTo(cx + cos(c0) * b0, sin(c0) * b0); g.arc(cx, 0, R, c0 + j, c1 + j); g.lineTo(cx + cos(c1) * b0, sin(c1) * b0); g.closePath(); } g.fill();
      const L = (p, q) => lerp(p * R, q, k); g.beginPath(); g.moveTo(cx, bot); g.lineTo(L(-.2, cx - .05 * R), L(-.414, -.42 * R)); g.bezierCurveTo(L(-.46, -.42 * R), L(-.52, -.60 * R), L(-.62, -.66 * R), L(-.30, -.34 * R), -.93 * R, ny - nr * .86); g.lineTo(-.93 * R, ny + nr); g.quadraticCurveTo(-.80 * R, bot, -.62 * R, bot); g.closePath(); g.fill(); g.beginPath(); g.arc(-.93 * R, ny, nr, 0, TAU); g.fill();
      const ey = V([.04, .045, .065, .095, .12], v) * R; { g.fillStyle = BG; g.beginPath(); g.arc(-.60 * R, -V([.17, .17, .19, .24, .23], v) * R, ey, 0, TAU); g.fill(); }
      const er = 1 - sm(1.2, 1.9, v); if (er > .02){ g.lineWidth = .028 * R * er; g.strokeStyle = BG; g.lineCap = 'round'; g.beginPath(); g.arc(-.345 * R, -.255 * R, .095 * R, -PI * .9, PI * .3); g.stroke(); }
      g.restore(); };
    const HT = ['縮めるなら、', '毛をへらす。'], fs = nar ? (w - 28) / 5.72 : w * .084, hx = nar ? 14 : w - 34 - fs * 5.62, hy = nar ? 58 : 24;
    /* 置き場所。幅の広い画面は1列。スマホは2段で、上の段に親、下の段に子 */
    const R0 = nar ? w * .365 : w * .1805, RR = [1, .5, .25, .125, .0625].map(q => q * R0), G0 = hy + fs * 2.17 + R0 * 1.16 + 4, GY = nar ? [G0, h - 108] : [h - 112, h - 112], LR = R0 * .315;
    const wide = () => { const W = [2.09 * R0, 1.045 * R0, 92, 112, 112], gap = (w - 52 - W.reduce((a, b) => a + b)) / 4; let x = 26; return W.map((v) => { const c = x + v / 2; x += v + gap; return c; }); };
    const PX = nar ? [w * .47, w * .23, w * .565, w * .755, w * .915] : wide(), PY = [GY[0], GY[1], GY[1], GY[1], GY[1]];
    /* 虫めがね：実際の大きさ（1px を縦横2つに分けた細かさ）で描いた絵を、点のまま大きくする。つぶれ方も、そのまま大きく見える */
    const LX = nar ? [w - 18 - LR * 3, w - 10 - LR] : [PX[3], PX[4]], LY = nar ? GY[0] + 66 + LR : GY[1] - 98, SM = [3, 4].map(i => sheet(ceil(RR[i] * 2.7), ceil(RR[i] * 1.5), 2, () => {}));
    const lens = (q, a, n, m, v) => { if (a < .02) return;
      const g = S.g, i = q + 3, c = SM[q], o = c.getContext('2d'), W = c.width / 2, H = c.height / 2, z = 2 << q, r = LR * a, X = PX[i], Y = PY[i] - RR[i] * 1.25 - 3, d = atan2(Y - LY, X - LX[q]);
      o.clearRect(0, 0, W, H); hog(o, W / 2, H - RR[i] * .16, RR[i], n, m, v);
      g.save(); g.strokeStyle = BK; g.lineWidth = nar ? 1.5 : 2; g.beginPath(); g.moveTo(LX[q] + cos(d) * r, LY + sin(d) * r); g.lineTo(X, Y); g.stroke(); g.beginPath(); g.arc(LX[q], LY, r, 0, TAU); g.fillStyle = BG; g.fill(); g.lineWidth = nar ? 2.5 : 3.5; g.stroke(); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(c, LX[q] - W * z / 2 * a, LY - H * z * .56 * a, W * z * a, H * z * a); g.restore(); };
    zm.forEach((e, q) => { e.style.left = LX[q] + 'px'; e.style.top = LY - LR - (nar ? 18 : 22) + 'px'; });
    const T = [0, .7, 1.65, 2.45, 3.1], D = [1, 1.05, .9, .75, .65], TE = Array.from({ length:32 }, (_, i) => rng(i + 5)());
    let keep = false, kt = -9; const show = () => { btn.setAttribute('aria-pressed', keep); btn.textContent = keep ? B1 : B0; };
    btn.onclick = () => { S.skip(); keep = !keep; kt = S.T; show(); S.redraw(); };
    S.reset = () => { keep = false; kt = -9; show(); };
    S.draw = (t) => { const g = S.g; g.fillStyle = BG; g.fillRect(0, 0, w, h);
      const kq = S.rm ? 1 : clamp((t - kt) / .7), K = keep ? kq : kt < 0 ? 0 : 1 - kq, idle = t > S.end ? mod(t - S.end, 5) : -1;
      for (let i = 4; i >= 0; i--){ const la = i > 2 ? t - T[i] - D[i] : 0; if (i > 2) zm[i - 3].style.opacity = S.rm ? 1 : sm(.3, .6, la); if (i && t < T[i]){ lb[i].style.opacity = 0; continue; }
        const u = i ? clamp((t - T[i]) / D[i]) : 1, j = max(0, i - 1), R = RR[i], x = PX[i], y = PY[i] + (1 - ease.outCubic(clamp(u * 2))) * R * 1.25, n = 32 >> j, m = i ? sm(.5, 1, u) : 0;   /* 子は、できあがった大きさのまま地面の線の下から出て、出きってから毛をまとめる */
        const sh = i ? 0 : t > .15 && t < 1 ? (1 - (t - .15) / .85) * .10 : idle >= 0 && idle < .8 ? (1 - idle / .8) * .07 : 0;
        const lv = i * K, a = floor(lv + 1e-6), f = lv - a, big = K > 0 && i > 0, N = big ? min(32, (32 >> i) << (a + (f > 0 ? 1 : 0))) : n, M = big ? (f > 0 ? 1 - f : 0) : m, v = min(i, big ? i - lv : j + m);
        g.save(); if (u < 1){ g.beginPath(); g.rect(0, 0, w, PY[i]); g.clip(); }
        hog(g, x, y, R, N, M, v, sh); g.restore();
        if (i > 2) lens(i - 3, S.rm ? 1 : ease.outBack(clamp(la / .45)), N, M, v);
        const o = i ? sm(.8, 1, u) : 1, s = `毛${K > .5 ? 32 : LB[i][1]}本`; if (em[i].textContent !== s) em[i].textContent = s; const W = lb[i].offsetWidth;
        if (!nar) put(lb[i], clamp(PX[i] - W / 2, 20, w - W - 14), PY[i] + 16, o); else put(lb[i], clamp(PX[i] - W / 2, 6, w - W - 6), PY[i] + 6, o); }
      g.fillStyle = BK; g.fillRect(0, GY[0], w, nar ? 2 : 3); if (nar) g.fillRect(0, GY[1], w, 2);
      /* 題字：左から、ふちが毛先のようにそろわない1なでで塗る */
      const p = clamp((t - 3.9) / .75);
      if (p > 0){ g.save(); if (p < 1){ const H = fs * 2.5 / 32, X = lerp(-.7 * fs, fs * 6.2, ease.inOutSine(p)); g.beginPath(); TE.forEach((q, i) => g.rect(hx - 6, hy + i * H, max(0, X + fs * .6 * q), H + .6)); g.clip(); }
        g.font = `900 ${fs}px ${GO}`; g.textBaseline = 'alphabetic'; HT.forEach((s, i) => { let x = hx; for (const c of s){ g.fillText(c, x, hy + fs * (.95 + i * 1.17)); x += fs * ('、。'.includes(c) ? .6 : .99); } }); g.restore(); }
      btn.style.opacity = sm(4.6, 5, t); btn.style.visibility = t > 4.6 ? 'visible' : 'hidden'; };
  }); } };

Object.assign(IT.hari, {
  desc:'ロゴは、ただ縮めると細い所がつぶれます。使う大きさごとに形を作り分ける考え方を、はりねずみの親子で見せる見本です。いちばん大きい看板の親の右に、半分ずつ小さい子が地面の下から1ぴきずつ出て、出るたびに毛が2本ずつまとまり、32本、16本、8本、4本、2本とへります。だから、小さい形でも毛は細くなりません。いちばん小さい2つは、毛よりも鼻と背の山を残すように描き分け、丸い窓に拡大して見せます。ボタンを押すと、毛を32本のまま縮めた形に変わり、小さい方から灰色にくもるのが分かります。ロゴの使い方の案内や、店のサイトの読み物に向きます。',
  recipe:[['大きさと毛の数', '幅950pxの画面で、360px＝32本／180px＝16本／90px＝8本／45px＝4本／22px＝2本。スマホは、全部がその約5〜6割の大きさ'], ['毛の太さとすき間', '32〜8本は、毛の幅がピッチの約6割。4本は75%、2本は82%に太らせ、すき間は細い切れこみにする'], ['消していく順', '毛をまとめる → 耳の線（値札から）→ 足（シールから）。目と鼻は残し、体のわりに大きくしていく'], ['拡大の窓', 'シールは2倍、タブは4倍。実際の大きさで、1pxを縦横2つに分けた細かさ（細かい画面と同じくらい）で描き、その点のまま大きくする'], ['文字の比', '題字は幅の8.4%（約80px）、使う場所16px、数字13px。およそ6：1.2：1'], ['組み方', '左下の大きな親から右へ小さくなり、空いた右上に題字を置く。幅の広い画面では、5ひきが同じ地面の線に立つ'], ['時間', '0.7〜3.75秒に4ひき。1ぴき1.05秒から0.65秒へ、だんだん短く。前半で出て、後半で毛をまとめる。題字は3.9〜4.65秒'], ['切り替え', '毛を増やす・へらすのは0.7秒'], ['色', '黄 #ffd21f、黒 #17130a の2色だけ']],
  reduce:'5ひきと拡大の窓、題字がそろった1枚で止めます。ボタンを押すと、動きなしで形だけが変わります。',
  prompt:`ブラシ（刷子）の店のロゴ「背中の毛がブラシのはりねずみ」と、そのロゴを大きさごとに作り分ける考え方を見せる、横長の画面を作ってください。Canvas で描きます。

・ロゴの形：右を向いたはりねずみの横顔と体。黒一色の面だけで描く。体は低い半円、鼻先は丸い玉。背中の毛は、体の中心から広がる扇の形に、同じ角度の間で並べる。毛の先は丸めず、ブラシのようにまっすぐ切る。毛の幅はピッチの58%、すき間は42%。目は地の色の丸い穴、耳は地の色の細い線。
・作り分け：幅が半分になるたびに、毛の数も半分にする。360px＝32本、180px＝16本、90px＝8本、45px＝4本、22px＝2本。大きい形をただ縮めず、段ごとに描き分ける。4本と2本は、毛をピッチの75〜82%まで太らせ、すき間を細い切れこみにして、背の山を1つのかたまりに見せる。耳の線は値札から、足はシールから消す。目と鼻は残して、体のわりに大きくし、最後は「鼻・目・背の山・2本の毛」だけの形にする。足は、平らな足の裏からつま先を前へ出し、前足を細く、後ろ足を大きくする（半円にすると車輪に見える）。
・拡大の窓：シールとタブの上に、直径約108pxの丸い窓を1つずつ置き、細い線で本物とつなぐ。中には、実際の大きさで（1pxを縦横2つに分けた細かさで）描いた絵を、点のまま2倍・4倍にして見せる。窓の上に「2倍に拡大」「4倍に拡大」と12pxで書く。
・画面の組み方：下から約2割の高さに、はしからはしまでの黒い地面の線。左下に360pxの親、右へ順に小さい4ひき。それぞれの下に、使う場所（看板・箱・値札・シール・タブ）を16px、「毛8本」のような毛の数を13pxで中央そろえ。左上に店の名前「ちくり刷子店」と「ほうき・たわし・洋服ブラシ」。空いた右上に、題字「縮めるなら、毛をへらす。」を太さ900のゴシック約80pxで2行。
・色：黄 #ffd21f の地に黒 #17130a だけ。
・動き：はじめは親だけ。0.7秒から、親の右どなりで、半分の大きさの子が地面の線の下からせり上がる。大きさは変えず、線より下は見せない。出きってから、となり合う毛が2本ずつ寄って1本になる。続けて次の子が、その右に出る。親や、となりの子には重ねない。1ぴきの時間は1.05秒から0.65秒へ短くしていく。
・3.9秒から、題字を左から0.75秒の1なでで塗る。塗りの先のふちだけを、毛先のように不ぞろいにする。通った後に、すき間は残さない。
・ボタン「毛を32本のまま縮める」（本物の button）で、4ひきの毛を32本に戻し、つぶれ方を見せる。もう一度押すと元にもどす。変わる時間は0.7秒。
・スマホ：上に題字2行、中に親、その下の線に4ひきを並べ、間に拡大の窓を2つ。ボタンはいちばん下に幅いっぱい。
・動きを減らす設定では、5ひきと窓、題字がそろった1枚を最初から出す。
・入れない物：影、グラデーション、毛の1本ずつの色分け、実在の会社のロゴに似た動物。`,
  code:`// 大きさが半分になるたびに、毛も半分。画面の上の毛は細くならない
const sizes = [360, 180, 90, 45, 22];
const count = (width) => Math.max(2, 32 >> Math.round(Math.log2(360 / width)));

// となり合う2本を、m（0〜1）だけ寄せる。m = 1 で、半分の数の毛と同じ形になる
for (let i = 0; i < n; i++) {
  const side  = i % 2 ? -1 : 1;
  const angle = start + (i + .5) * pitch + side * pitch * .5 * m;
  const half  = pitch * fat * (1 + m);   // fat は 32〜8本で .29、4本で .375、2本で .41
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
    const R = [[B], [-(180 - SL), RC, .6, .62], [0], [90 - SL, 16, 1.62, .4], [58], [-54, 58, 2.0, .4], [104, 52, 2.2, .45], [26], [-152, 37, 2.55, .6], [8], [-11, 60, 2.95, .3], [96], [-174, 2.5, 3.2, .4], [122], [34, 78, 3.4, .3], [34]];
    const L = [[B], [180 - SL, RC, .78, .62], [0], [-(90 - SL), 16, 1.75, .4], [30]];
    /* 曲げ終わりは、少し行き過ぎてから戻る（針金のはね返り） */
    const bend = (t, a, d) => { const u = clamp((t - a) / d); return u < .74 ? 1.05 * ease.inOutCubic(u / .74) : 1.05 - .05 * ease.inOutSine((u - .74) / .26); };
    const wire = (seg, head, t, tips) => { let x = 0, y = 0, a = head; const p = [[0, 0]]; seg.forEach((s) => { if (s.length === 1){ x += cos(a) * s[0]; y += sin(a) * s[0]; p.push([x, y]); } else { const T = s[0] * D, len = abs(T) * s[1], n = max(3, ceil(abs(s[0]) / 9)), da = T / n * bend(t, s[2], s[3]), ds = len / n; if (tips) tips.push([s[2], s[3], x, y]); for (let i = 0; i < n; i++){ a += da / 2; x += cos(a) * ds; y += sin(a) * ds; a += da / 2; p.push([x, y]); } } }); return p; };
    /* 肩の長さは、左右がまん中で出会うように決める */
    for (const [q, hd] of [[R, 0], [L, PI]]){ const e = wire(q.slice(0, 4), hd, 99).pop(); q[2][0] = abs(e[0]) / cos(SL * D); }
    const fin = wire(R, 0, 99), apex = wire(R.slice(0, 11), 0, 99).slice(20).reduce((a, b) => b[1] < a[1] ? b : a), neck = wire(R.slice(0, 4), 0, 99).pop(), ROW = -neck[1];
    const LW = 11, PEG = [apex[0] - 3, apex[1] + LW / 2 + 10], k = min(w / 410, (nar ? h * .70 - 44 : h - 76) / (HM + 14 - apex[1])), cx = nar ? w * .5 : w * .275, by = (nar ? 26 : 38) - apex[1] * k;                              // 底の棒の高さ by
    const px = cx + PEG[0] * k, py = by + PEG[1] * k;
    const stroke = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    /* 白いシャツ。原点は底の棒のまん中。q は、上から肩まで落ちてきた割合 */
    const shirt = (g, q, lag) => { const y0 = -ROW + 6, SX = B + RC + 12, TS = tan(SL * D), sy = (x) => y0 + 2 + (abs(x) - 26) * TS, u = min(1, q), Y = (y) => y0 + (y - y0) * max(1, q), bx = (y) => lag * (y - y0), side = (d, o) => { const P = [[30, y0 - 12], [27, sy(27)], [SX - 14, sy(SX - 14) - 3], [SX + 4, sy(SX) + 14], [SX + 34, 74], [SX - 20, 88], [SX - 32, 40], [SX - 36, HM]].map(([x, y], i) => [d * x + (i > 3 ? bx(y) : 0), i > 3 ? Y(y) : y]); (o ? P.reverse() : P).forEach((v, i) => o && i === 0 ? g.quadraticCurveTo(bx(HM) * 1.1, Y(HM + 14), ...v) : (!o && i === 0) ? g.moveTo(...v) : g.lineTo(...v)); }; g.save(); g.translate(0, (1 - u) * (apex[1] - HM - 60)); g.fillStyle = g.strokeStyle = WH; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); side(-1, false); side(1, true); g.closePath(); g.fill(); g.stroke();
      /* 中のハンガーが、うすい青で透ける。首から三角まで、1本の針金のまま見える */
      g.globalAlpha = sm(.86, 1, q); g.strokeStyle = '#bccdf6'; g.lineWidth = LW - 2; g.lineCap = 'round'; const hg = [...wire(L.slice(0, 3), PI, 99).reverse(), ...wire(R.slice(0, 3), 0, 99).slice(1)]; stroke(g, hg); g.globalAlpha = 1;
      { g.strokeStyle = BG; g.lineWidth = 3.2; g.lineCap = 'round'; g.lineJoin = 'round'; const m = (...p) => stroke(g, p.map(([x, y]) => [x + bx(y), Y(y)]));
        m([0, y0 + 40], [0, HM + 7]); g.fillStyle = WH; g.beginPath(); g.moveTo(-29, y0 - 14); g.lineTo(0, y0 + 14); g.lineTo(29, y0 - 14); g.lineTo(39, y0 + 16); g.lineTo(15, y0 + 40); g.lineTo(0, y0 + 15); g.lineTo(-15, y0 + 40); g.lineTo(-39, y0 + 16); g.closePath(); g.fill(); g.stroke();
        m([-SX + 32, 42], [-SX + 24, -12]); m([SX - 32, 42], [SX - 24, -12]); m([32, 14], [32, 52], [53, 63], [74, 52], [74, 14], [32, 14]); m([32, 26], [74, 26]); g.fillStyle = BG; for (const y of [54, 94, 134]){ g.beginPath(); g.arc(11 + bx(y), Y(y), 4, 0, TAU); g.fill(); } } g.restore(); };
    const line = (g, t, lw, plain) => { g.strokeStyle = WH; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; const a = wire(R, 0, t), b = wire(L, PI, t); stroke(g, [...b.slice().reverse(), ...a.slice(1)]); };
    const TS = 4.3, sw = new Spring(0, .62, .13), lg = new Spring(0, 1.1, .2); let kicked = false; S.reset = () => { sw.x = sw.v = lg.x = lg.v = 0; kicked = false; };
    S.tick = (dt, t0) => { const t = t0 + .3; if (t > TS + .3 && !kicked){ kicked = true; sw.v = .34; } sw.to = t > 9 ? .012 * sin((t - 9) * 1.15) : 0; sw.step(dt); lg.to = -sw.v * .5; lg.step(dt); };
    const NS = nar ? nm.forEach(e => { e.style.fontSize = min(31, w * .105) + 'px'; }) : 0, mk = [nar ? w - 20 - w * .1 : w * .57 + 58, nar ? h - 110 : h * .505, nar ? w * .00072 : .42];
    S.draw = (t0) => { const t = t0 + .3, g = S.g; g.fillStyle = BG; g.fillRect(0, 0, w, h);
      const q = clamp((t - TS) / .5), drop = t < TS ? 0 : q < 1 ? ease.inQuad(q) : 1 + .07 * exp(-(t - TS - .5) * 6) * sin((t - TS - .5) * 17);
      const na = pr(t, 3.6, .3); if (na > 0){ g.fillStyle = '#0c2a78'; g.beginPath(); g.arc(px, py, 10 * k * na, 0, TAU); g.fill(); }   // 掛け釘は、壁の青
      g.save(); g.translate(px, py); g.rotate(sw.x); g.translate(-PEG[0] * k, -PEG[1] * k); g.scale(k, k); line(g, t, LW); if (drop > 0) shirt(g, drop, clamp(lg.x, -.08, .08));
      /* えりから出る首は、シャツの手前 */
      g.restore();
      /* 赤い点は、いま曲げている所を指し、最後はシャツの一番上のボタンになる */
      const tips = []; wire(R, 0, t, tips); const tl = []; wire(L, PI, t, tl); const all = [...tips, ...tl].sort((a, b) => a[0] - b[0]); let c = null; for (const b of all) if (t >= b[0] - .12 && (!c || b[0] > c[0])) c = b;
      const pg = pr(t, 3.85, .75, ease.inOutCubic), rot = (x, y) => { const X = (x - PEG[0]) * k, Y = (y - PEG[1]) * k, C = cos(sw.x), N = sin(sw.x); return [px + X * C - Y * N, py + X * N + Y * C]; }, bt = rot(11 + clamp(lg.x, -.08, .08) * (14 + ROW), 14), c1 = c || all[0], Q = rot(c1[2], c ? c1[3] : 0);
      g.fillStyle = RD; g.beginPath(); g.arc(lerp(Q[0], bt[0], pg), lerp(Q[1], bt[1], pg), lerp(10, 5.5, pg) * k, 0, TAU); g.fill();
      /* 右の小さなしるし：線だけの形 */
      const a = pr(t, 4.9, .5); if (a > 0){ g.save(); g.globalAlpha = a; g.translate(mk[0], mk[1]); g.scale(mk[2], mk[2]); line(g, 99, 16, true); g.restore(); }
      nm.forEach((e, i) => { const u = pr(t, .95 + i * .16, .6); e.style.clipPath = `inset(-10% ${(1 - u) * 100}% -20% 0)`; e.style.display = 'inline-block'; }); nf.style.opacity = 1; };
  }, { still:14 }) };

Object.assign(IT.sagi, {
  desc:'「ハンガー」と「サギ」という2つの物が、同じ1本の線でできていることを見せるロゴの見本です。画面をはしからはしまで横切る白い針金が、赤い点の所から順に曲がっていきます。角が2つ折れて三角のハンガーになり、残りがのびてS字の首・頭・くちばしになり、折り返した先が、頭の後ろへ流れる冠羽（かんむりばね）になります。針金の長さは、はじめから終わりまで変わりません。シャツを掛けると、えりから首を出した鳥になり、重さでゆっくり揺れます。シャツの中にも、うすい青でハンガーが透けて見えます。赤い点は、最後にシャツのボタンの1つになります。線1本でできたロゴの紹介や、店のサイトの最初の画面に向きます。',
  recipe:[['重ねた物', '「ハンガーのフック」と「サギの首」。どちらも、上で丸く曲がって先がのびる形。サギらしさは、S字の首と、後ろへ流れる冠羽で出す'], ['線', '太さは1種類。大きい物で約9px。先と角は丸くする。三角の高さの約2倍が首の長さ'], ['曲げ方', '角度だけを0から決めた値まで変える。角は5%行き過ぎてから戻す（針金のはね返り）'], ['曲げる順', '0.3〜1.1秒 三角の2つの角／1.3〜1.9秒 首の根もと／1.7〜3.4秒 首・頭・くちばし・冠羽'], ['シャツ', '4.0秒から0.5秒で、形を変えずに上から落ちてきて、えりから首が出る。そのあと掛け釘を中心に、1秒に0.62回の速さで揺れて止まる'], ['文字の比', '店の名前57px（太さ400の細めのゴシック）、本文15px。およそ3.8：1'], ['小さい時', '右の小さなしるしは、シャツと釘を付けず、線を約1.5倍の太さの割合にする'], ['色', 'コバルト #1746b8、白 #ffffff、赤 #ff5a3c は点1つだけ。頭の上には置かない（赤い頭はツルに見える）']],
  reduce:'シャツが掛かり、揺れが止まった1枚で止めます。',
  prompt:`「さぎ沢クリーニング」という架空のクリーニング店のロゴと、そのロゴができるまでを見せる横長の画面を作ってください。ロゴは「1本の針金でできたハンガーが、鳥のサギにも見える形」です。

・ロゴの形：同じ太さの白い1本線だけで描く。底の棒はまっすぐ、左右の角は丸く折れ、24度の坂でまん中へ上がって三角になる。まん中から上へ、大きく曲がるS字の首、丸い頭、左へのびるくちばし。くちばしの先で折り返して、とがって見せ、残りの線を頭の後ろまでのばして、後ろへ流れる冠羽にする。もう片方のはしは、首の根もとに重ねて終える。塗りつぶしは使わない。
・画面の組み方：左から27%の所に、画面の高さいっぱいのロゴ。右の57%の位置から、小さなロゴ、店の名前57px（太さ400のゴシック、2行）、本文15px。ほかは何も置かない。
・色：コバルトブルー #1746b8 の地、白 #ffffff の線、赤 #ff5a3c の丸1つ。
・動き：はじめは、白い線が1本、画面のはしからはしまで横切っている。線の長さを変えずに、曲がり角の角度だけを0から増やして形にする。底の棒のまん中を動かない所にして、右の角、左の角、首の根もと、首、頭、くちばしの順に、3.4秒まで。どの角も5%だけ曲げすぎてから戻す。いま曲げている所に赤い丸を置き、最後はシャツのいちばん上のボタンにする。頭のそばに赤を置くとツルに見えるので、掛け釘は地より濃い青 #0c2a78 にする。
・4秒から、白い半そでシャツを、形を変えずに画面の上から0.5秒で落とし、えりから首を出して肩で止める。シャツの絵は白い面と、青い細い線（えり、前の合わせ、ボタン、ポケット、そでの付け根）。中のハンガーを、うすい青 #bccdf6 の線で透けさせ、首から三角まで1本の針金だと分かるようにする。
・シャツの重さで、釘を中心に、全体が振り子のように揺れ、だんだん小さくなって止まる。すそは、少し遅れて付いてくる。
・本文は、はじめから右下に置く。店の名前は、針金が右から離れる0.7秒から、左から順に出す。揺れの間に、線だけの小さなロゴを、名前の上に出す。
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

/* ---------- 渡し場：潮が引くと、2つの島のしるしがつながる ---------- 島と海の底の高さを1枚の地図で持ち、「海より高い所」だけをぬる。道がつながっている時だけ、しるしもつながる */
IT.shio = { name:'渡し場のしるし：潮が引いて道が出ると、2つの丸がつながる', en:'A Mark That Follows the Tide', h:540, wide:true, tags:['変わるロゴ', '時刻', '地図', 'つまみ'],
  init:(el) => mark(el, 'shio', 5.6, `
    <h3 class="mx-u-mark-sr">とどき島の渡し場</h3>
    <p class="il">渡し場</p><p class="il">とどき島</p>
    <p class="bg" aria-live="polite"></p><p class="sb"></p>
    <input type="range" min="360" max="1080" step="10" value="420" aria-label="時刻"><output class="ck" aria-hidden="true"></output>`, (S) => {
    const { w, h, nar, $, $$ } = S, C = { sea:'#17767d', s2:'#2a8d90', s3:'#4aa7a3', wet:'#e2c787', dry:'#fbebc3', ink:'#12343b', red:'#e0492f', wh:'#fff6dc' }, FT = nar ? 112 : 112, H = h - FT - (nar ? 100 : 0);
    /* 島2つと、その間の浅い尾根。長さの単位は s。高さは、ふつうの海の高さを0、いちばん引いた時を−0.9とする */
    const s = nar ? min(w * .87, H * .77) : 318, A = nar ? [.35, .74, .30] : [.60, .74, .43], B = nar ? [.74, .24, .175] : [1.66, .44, .25], M = [(A[0] + B[0]) / 2 + (nar ? .10 : .04), (A[1] + B[1]) / 2 + (nar ? .07 : .15)], SAD = -.35, RDG = { on:true }, bow = (u) => { const a = 1 - u; return [a * a * A[0] + 2 * a * u * M[0] + u * u * B[0], a * a * A[1] + 2 * a * u * M[1] + u * u * B[1]]; };
    const RG = Array.from({ length:33 }, (_, i) => [...bow(i / 32), i / 32]), hgt = (x, y) => { const a = (A[2] - hypot(x - A[0], y - A[1])) * 13, b = (B[2] - hypot(x - B[0], y - B[1])) * 13; let d = 9, u = 0; for (let i = 0; i < 32; i++){ const p = RG[i], r = RG[i + 1], ex = r[0] - p[0], ey = r[1] - p[1], v = clamp(((x - p[0]) * ex + (y - p[1]) * ey) / (ex * ex + ey * ey)), q = hypot(x - p[0] - ex * v, y - p[1] - ey * v); if (q < d){ d = q; u = (i + v) / 32; } } const c = !RDG.on ? -9 : min(SAD + 1.5 * (2 * u - .96) ** 4, .1) - d * d * (nar ? 150 : 72), K = 5; return clamp(log(exp(a * K) + exp(b * K) + exp(c * K)) / K, -3, 6); };
    /* 高さの表から、ある高さの輪かく線をたどる（マーチングスクエア） */
    const field = (W, HH, st, sc, ox, oy) => { const nx = ceil(W / st) + 1, ny = ceil(HH / st) + 1, v = new Float32Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[j * nx + i] = i && j && i < nx - 1 && j < ny - 1 ? hgt((i * st - ox) / sc, (j * st - oy) / sc) : -9; return { nx, ny, st, v }; };
    const contour = (F, lv) => { const { nx, ny, st, v } = F, next = new Map(), pt = new Map(), E = (k, i, j) => { const o = j * nx + i, key = o * 2 + k, a = v[o], b = v[k ? o + nx : o + 1], u = (lv - a) / (b - a); if (!pt.has(key)) pt.set(key, k ? [i * st, (j + u) * st] : [(i + u) * st, j * st]); return key; };
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++){ const o = j * nx + i, m = (v[o] > lv) | (v[o + 1] > lv) << 1 | (v[o + nx + 1] > lv) << 2 | (v[o + nx] > lv) << 3; if (!m || m === 15) continue; const t = () => E(0, i, j), r = () => E(1, i + 1, j), b = () => E(0, i, j + 1), l = () => E(1, i, j), go = (p, q) => next.set(p, q);
        switch (m){ case 1: go(l(), t()); break; case 2: go(t(), r()); break; case 3: go(l(), r()); break; case 4: go(r(), b()); break; case 5: go(l(), t()); go(r(), b()); break; case 6: go(t(), b()); break; case 7: go(l(), b()); break; case 8: go(b(), l()); break; case 9: go(b(), t()); break; case 10: go(t(), r()); go(b(), l()); break; case 11: go(b(), r()); break; case 12: go(r(), l()); break; case 13: go(r(), t()); break; case 14: go(t(), l()); break; } }
      const loops = []; while (next.size){ const s0 = next.keys().next().value, L = []; let k = s0; while (next.has(k)){ L.push(pt.get(k)); const n = next.get(k); next.delete(k); k = n; } if (L.length > 4) loops.push(L); } return loops; };
    const fill = (g, L, c, ox = 0, oy = 0) => { g.fillStyle = c; g.beginPath(); for (const p of L){ p.forEach(([x, y], i) => i ? g.lineTo(x + ox, y + oy) : g.moveTo(x + ox, y + oy)); g.closePath(); } g.fill(); };
    const OX = nar ? w * .06 : 0, OY = nar ? 54 : 16, EX = 40, F = field(w + EX * 2, H + EX * 2, nar ? 5 : 8, s, OX + EX, OY + EX), at = (p) => [p[0] * s + OX, p[1] * s + OY];
    const LOW = 700, tide = (m) => -.9 * cos(TAU * (m - LOW) / 745), open = 745 / TAU * acos(-SAD / .9) , O1 = LOW - open, O2 = LOW + open, hm = (m) => { const q = round(m / 10) * 10; return `${floor(q / 60)}時${String(q % 60).padStart(2, '0')}分`; };
    /* 下の列：2時間ごとの、小さなしるし。はなれている時刻は、間に舟を1つ置く */
    const hrs = [6, 8, 10, 12, 14, 16, 18], IN = nar ? 30 : 64, hx = (m) => IN + (m - 360) / 720 * (w - IN * 2), mw = nar ? 25 : 84, ms = nar ? mw / 1.0 : mw / 1.98, [mini, lone] = [true, false].map(v => { RDG.on = v; const f = field(mw + 6, ms * (nar ? 1.12 : 1.24) + 4, nar ? .75 : 1.1, ms, 3, 1); RDG.on = true; return f; }), row = sheet(w, FT, S.dpr, (g) => { g.fillStyle = C.dry; g.fillRect(0, 0, w, FT); for (const q of hrs){ const x = hx(q * 60) - mw / 2 - 3, on = q * 60 > O1 && q * 60 < O2 - 5; g.save(); g.translate(x, nar ? 52 : 35); fill(g, contour(on ? mini : lone, tide(q * 60)), C.ink); if (!on){ g.translate((nar ? .82 : 1.25) * ms + 3, (nar ? .72 : .93) * ms + 1); g.scale(nar ? .36 : .62, nar ? .36 : .62); g.beginPath(); g.moveTo(-11, 0); g.lineTo(11, 0); g.lineTo(6, 6); g.lineTo(-7, 6); g.closePath(); g.moveTo(-1, -2); g.lineTo(-1, -17); g.lineTo(9, -2); g.closePath(); g.fill(); } g.restore(); } });
    hrs.forEach((q) => { const e = document.createElement('span'); e.className = 'hr'; e.textContent = q + '時'; e.style.left = hx(q * 60) - 22 + 'px'; S.ui.append(e); });
    const inp = $('input'), ck = $('.ck'), bg = $('.bg'), sb = $('.sb'), il = $$('.il'); Object.assign(inp.style, { left:IN - 10 + 'px', width:w - IN * 2 + 20 + 'px', bottom:FT - 41 + 'px' }); let man = null; inp.oninput = () => { man = +inp.value; S.skip(); }; S.reset = () => { man = null; };
    [[A, .02], [B, .0]].forEach(([p, d], i) => { const [x, y] = at(p); const up = nar && i; il[i].style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`; if (up) il[i].style.color = C.wh;   /* スマホの小さい島は、名前を島のすぐ上の海に置き、ふちに合わせて動かす */ });
    const walker = (g, x, y, ph, k) => { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = g.strokeStyle = C.ink; g.lineCap = 'round'; g.beginPath(); g.arc(0, -15, 3, 0, TAU); g.fill(); g.lineWidth = 5; g.beginPath(); g.moveTo(0, -9.5); g.lineTo(0, -5); g.stroke(); g.lineWidth = 2.4; const a = sin(ph) * 3; g.beginPath(); g.moveTo(0, -4); g.lineTo(a, 1); g.moveTo(0, -4); g.lineTo(-a, 1); g.stroke(); g.restore(); };
    const ship = (g, x, y, k, f) => { g.save(); g.translate(x, y); g.scale(k * f, k); g.fillStyle = C.wh; g.beginPath(); g.moveTo(-19, 0); g.lineTo(20, 0); g.quadraticCurveTo(15, 10, 9, 10); g.lineTo(-13, 10); g.closePath(); g.fill(); g.fillStyle = C.ink; g.fillRect(-9, -9, 12, 8); g.fillStyle = C.red; g.fillRect(-9, -13, 12, 4); g.restore(); };
    let was = ''; if (nar) bg.style.fontSize = min(32, (w - 32) / 7.8) + 'px';
    S.draw = (t) => { const g = S.g, m = man ?? track([[0, 420], [.5, 432], [2.3, 548, ease.inOutSine], [3.3, 590, ease.linear], [5.2, 690, ease.outCubic]], t), lv = tide(m), on = m > O1 && m < O2; g.fillStyle = C.sea; g.fillRect(0, 0, w, h);
      for (const [v, c] of [[lv - .95 + .05 * sin(t * 1.3), C.s2], [lv - .42 + .05 * sin(t * 1.3 + 1.2), C.s3], [lv + .02 * sin(t * 2.1), C.wet], [max(lv + .5, -.12), C.dry]]) fill(g, contour(F, v), c, -EX, -EX);
      /* 人は、道が出ている間だけ渡る。11時30分で止まった後も、歩き続ける。昼すぎからは、島から帰る向き */
      const kk = nar ? .8 : 1; const gate = sm(596, 640, m) * (1 - sm(800, 832, m)); if (gate > 0) for (let i = 0; i < 5; i++){ const v = mod(i / 5 + t * .05, 1), u = m < 752 ? v : 1 - v, p = at(bow(lerp(.30, .84, u))); g.globalAlpha = gate * sm(0, .08, v) * (1 - sm(.92, 1, v)); walker(g, p[0], p[1] + 4, t * 7 + i * 2, kk); g.globalAlpha = 1; }
      /* 舟は、道が沈んでいる間だけ通う。止まる所は、その時の砂のふちより外の水の上 */
      { const v = m < O1 ? sm(400, 470, m) - sm(480, 545, m) : m > O2 ? sm(860, 930, m) - sm(960, 1040, m) : 0, out = (nar ? .10 : .115) - lv / 13, ra = A[2] + out, rb = B[2] + out, p = at([lerp(A[0] + ra * .75, B[0] + rb * (nar ? .3 : -.2), v) + (nar ? .07 * sin(PI * v) : 0), lerp(A[1] + ra * .66, B[1] + rb * .98, v)]); ship(g, p[0], p[1] + 2.5 * sin(t * 2), nar ? .8 : 1.15, m > 475 && m < 700 || m > 945 ? -1 : 1); }
      if (nar){ const [bx, by] = at(B); il[1].style.transform = `translate(${bx}px, ${max(15, by - (B[2] - (lv - .95) / 13) * s - 12).toFixed(1)}px) translate(-50%, -50%)`; }
      g.drawImage(row, 0, h - FT, w, FT); g.fillStyle = C.ink; g.fillRect(0, h - FT, w, 3);
      const x = hx(m); if (man === null) inp.value = m; const s0 = hm(m); if (ck.textContent !== s0){ ck.textContent = s0; inp.setAttribute('aria-valuetext', s0 + (on ? '、歩いて渡れます' : '、舟で渡ります')); } const cw = ck.offsetWidth; put(ck, clamp(x - cw / 2, 4, w - cw - 4), h - FT - 14);
      const st = on ? 'a' : m < O1 ? 'b' : 'c'; if (was !== st){ was = st; bg.textContent = on ? 'いまは、歩いて。' : 'いまは、舟で。'; const n = (q) => { const [a, b] = hm(q).split('時'); return nar ? `${a}時${b}` : `<i>${a}</i>時<i>${b.replace('分', '')}</i>分`; }; sb.innerHTML = on ? `海の底から、道が出ました。<br>${n(O2)}までに、おもどりを。` : m < O1 ? `歩ける道が出るのは、<br>${n(O1)}からです。` : `今日の道は、もう海の中です。<br>舟は、三十分ごとに出ます。`; } };
  }) };

Object.assign(IT.shio, {
  desc:'いつも同じ形ではなく、今の様子に合わせて形が変わるロゴの見本です。大きい丸が渡し場、小さい丸が島。朝は海にはなれている2つの丸が、潮が引くと、海の底から出た砂の道で1つにつながります。人が歩いて渡れるのは、しるしがつながっている間だけです。下の帯には2時間ごとの小さなしるしが7個並び、はなれている時刻には小さな舟が付いて、そのまま「今日の時刻表」になっています。つまみを動かすと、好きな時刻の海を見られます。渡し船・直売所・天文台など、「今どうなっているか」を伝えたい場所に向きます。',
  recipe:[['形の決め方', '島と海の底の高さを1枚の地図で持ち、「今の海より高い所」だけをぬる。大きさも、つながり方も、ここから決まる'], ['丸の大きさの比', '大きい丸：小さい丸＝およそ1.7：1。中心を結ぶ道は、下へゆるく曲げる'], ['つながる時間', '9時20分〜14時00分。いちばん引くのは11時40分（海の高さは、約12時間25分で1回りする波の形）'], ['色の帯', '乾いた砂 #fbebc3、ぬれた砂 #e2c787、浅い海 #4aa7a3・#2a8d90、深い海 #17767d'], ['文字の比', '縦書きの題字49px（明朝）、説明17px、時刻12px。およそ4：1.4：1'], ['時間', '0〜2.3秒で7時から9時すぎ／2.3〜3.3秒 つながる所だけゆっくり／5.2秒で11時30分に止まる'], ['下の帯', '高さ112px。2時間に1個、幅84pxのしるしを墨 #12343b の1色で7個。つながっているのは10時と12時。ほかの5つは、丸の間に舟を1つ置き、海だと分かるようにする'], ['赤', '#e0492f は、今の時刻と舟だけ']],
  reduce:'道がつながった11時30分の1枚で止めます。つまみを動かすと、その時刻の形に変わります。',
  prompt:`潮が引いた時だけ歩いて渡れる、架空の島「とどき島」の渡し場のロゴと、そのロゴが時刻で変わる画面を作ってください。ロゴは「大小2つの丸が、道でつながったり、はなれたりする形」です。Canvas で描きます。

・形の作り方：2つの島と、その間の浅い海の底の高さを、1つの式で決める（大きい島、小さい島、2つを結ぶ低い尾根。なめらかに混ぜる）。今の海の高さより高い所の輪かくをたどって、面でぬる。海の高さを変えるだけで、丸の大きさと、道のつながり方が変わるようにする。形を2つ用意して切り替えるやり方にはしない。
・海の高さ：約12時間25分で1回りする波の形。いちばん低いのは11時40分。道が出るのは9時20分〜14時00分になるよう、尾根の高さを決める。
・画面の組み方：真上から見た地図。左の約3分の2に、大きい丸（左下）と小さい丸（右上）。右はしに縦書きの明朝49pxで「いまは、舟で。」、横に17pxの説明を2行。いちばん下に高さ112pxの砂色の帯を敷き、6時から18時まで、2時間ごとの小さなロゴを墨1色で7個並べて、時刻表にする。2つの丸がはなれている時刻には、間に小さな舟の形を1つ足す（丸2つだけだと、場所のしるしに見えない）。
・色：深い海 #17767d、浅い海 #2a8d90 と #4aa7a3、ぬれた砂 #e2c787、乾いた砂 #fbebc3、墨 #12343b。赤 #e0492f は今の時刻と舟だけ。
・動き：7時から始める。小さな舟が2つの島の間を通う。9時すぎ、道がつながる所だけ、時間の進みをゆっくりにする。つながったら題字を「いまは、歩いて。」に変え、小さな人を5人、1列に渡らせる。5.2秒で時刻は11時30分に止め、人はそのまま歩き続ける。舟は、砂のふちより外の、水の上で待つ。
・帯の上に、時刻のつまみ（本物の input range、10分きざみ）を置く。動かすと、地図・題字・説明・舟と人がその時刻に合う。
・スマホ：島を斜めに置き直して上半分に、題字は横書きにする。小さい島の名前は、字がはみ出さないように、島のすぐ上の海に白で置く。下の小さなロゴは、数を変えずに小さくする。
・動きを減らす設定では、11時30分の1枚で止め、つまみはそのまま使えるようにする。
・入れない物：波の写真、光の反射、ロゴを回す動き。`,
  code:`// 「高さの地図」と「今の海の高さ」だけで、しるしの形が決まる
const height = (x, y) => smoothMax(
  (bigR   - distance(x, y, big))   * 13,      // 大きい島
  (smallR - distance(x, y, small)) * 13,      // 小さい島
  ridge(x, y)                                 // 間の浅い尾根。いちばん低い所が −0.35
);
const sea = (minute) => -.9 * Math.cos(2 * Math.PI * (minute - 700) / 745);

fillContour(height, sea(now));                // 海より高い所だけをぬる
for (let h = 6; h <= 18; h += 2)
  drawSmallMark(h, contour(height, sea(h * 60)));   // 時刻表も同じ式で描く` });
NOTE.shio = { source:[['江の島のトンボロの解説（神奈川県）', 'https://www.pref.kanagawa.jp/docs/ph7/cnt/f7631/2024shokuin-memo-enoshimatonboro.html'], ['潮汐の解説（気象庁）', 'https://www.data.jma.go.jp/kaiyou/db/tide/knowledge/tide/choseki.html']], checked:CK, verify:'潮が大きく引くと島が陸続きになる地形があること、多くの場所で満潮と干潮が1日に2回ずつあることは、上の資料で確かめました。島の名前・形・時刻は架空です。本物の海では、日によって時刻も高さも変わります。渡る時は、必ずその場所の案内を見てください。' };

/* ---------- 動物園の案内板：矢印が、その動物になる ---------- 向きを先に読ませ、次に行き先を見せる。エイ・ワニ・ヘビは、もとの矢印の先と軸を残す。ペンギンは、軸が体、三角が下り階段になる */
IT.zoo = { name:'動物園の案内板：4つの矢印が、行き先の動物になる', en:'Arrows Turn into Animals', h:540, wide:true, tags:['案内板', '矢印', '形の変化', '押せる'],
  init:(el) => { const A = [['エイ', 'まっすぐ', 60], ['ワニ', '右へ', 40], ['ヘビ', '右に曲がる', 25], ['ペンギン', '階段を下りる', 90]];
    return mark(el, 'zoo', 5.4, `
    <h3 class="mx-u-mark-sr">くるみ丘動物園の案内板</h3>
    ${A.map(([n, d, m]) => `<button type="button" class="pn" aria-label="${n}、${d}${m}メートル。押すと動きます"><span class="nm">${n}</span><span class="di">${d} <b>${m}m</b></span></button>`).join('')}
    <p class="ft">くるみ丘動物園<span>北口の分かれ道</span></p>`, (S) => {
    const { w, h, nar, $$ } = S, OR = '#ff7a1c', BK = '#20140a', WH = '#fff3e0', FT = nar ? 44 : 58, H = h - FT, pn = $$('.pn'), nm = $$('.pn .nm');
    const c = round(w * .265), PN = nar ? [[0, H * .26, w / 2, H * .48], [0, 0, w, H * .26], [0, H * .74, w, H * .26], [w / 2, H * .26, w / 2, H * .48]] : [[0, 0, c, H], [c, 0, w - 2 * c, H / 2], [c, H / 2, w - 2 * c, H / 2], [w - c, 0, c, H]];
    const COL = [[OR, BK], [WH, BK], [BK, OR], [OR, BK]];
    PN.forEach(([x, y, W, HH], i) => { Object.assign(pn[i].style, { left:x + 'px', top:y + 'px', width:W + 'px', height:HH + 'px', color:COL[i][1] }); });
    /* 輪かくを、矢印（q=0）と動物（q=1）の間で動かす。角は、同じ色の太さ8の線で丸める */
    const fin = (g) => { g.closePath(); g.fill(); g.stroke(); }, dot = (g, x, y, r) => { if (r > .2){ g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } };
    const mir = (g, f) => { for (const s of [1, -1]){ g.save(); g.scale(s, 1); f(); g.restore(); } };
    const NS = document.createElementNS('http://www.w3.org/2000/svg', 'path'), pts = (d, n = 26) => { NS.setAttribute('d', d); const l = NS.getTotalLength(), a = []; for (let i = 0; i < n; i++){ const p = NS.getPointAtLength(l * i / (n - 1)); a.push([p.x, p.y]); } return a; };
    /* ペンギンの体：4つの角の矢印の軸（PGA）と、同じ区間に分けた横向きの体（PGB）。STA → STB は、先の三角 → 下り階段 */
    const PGA = ['M22 -150V-130', 'M22 -130V20', 'M22 20H-6', 'M-6 20H-22', 'M-22 20V-170', 'M-22 -170H22', 'M22 -170V-150'].flatMap(d => pts(d));
    const PGB = ['M70 -130C56 -126 42 -122 36 -112', 'M36 -112C54 -84 66 -30 56 12C52 36 40 50 26 56', 'M26 56L44 60C52 62 52 66 46 66H-6L-12 56', 'M-12 56C-26 54 -36 48 -42 42L-57 57', 'M-57 57C-60 40 -62 26 -58 10C-66 -40 -52 -92 -32 -112', 'M-32 -112C-36 -150 -12 -172 10 -170C30 -168 40 -158 44 -146', 'M44 -146L70 -130'].flatMap(d => pts(d));
    const STA = [[-95, 20], [-36, 20], [-34, 20], [34, 20], [36, 20], [95, 20], [0, 170], [-70, 59.5]], STB = [[-108, 26], [-58, 26], [-58, 70], [42, 70], [42, 114], [108, 114], [108, 165], [-108, 70]];
    const DRAW = [
      /* エイ：先の三角がひれに、軸が尾になる */
      (g, q, t, bg) => { const L = (a, b) => a + (b - a) * q, fl = q * 13 * sin(t * 3.2), sw = q * 17 * sin(t * 3.2 - 1.4); mir(g, () => { g.beginPath(); g.moveTo(0, -170); g.bezierCurveTo(L(31.7, 44), L(-120, -160), L(63.3, 82), L(-70, -92) + fl * .4, L(95, 116), L(-20, -34) + fl); g.bezierCurveTo(L(70, 84), L(-20, -8) + fl * .6, L(46, 34), L(-20, 24), L(22, 9), L(-20, 66)); g.lineTo(0, L(-20, 66)); fin(g); }); g.beginPath(); g.moveTo(-L(22, 9), L(-24, 60)); g.bezierCurveTo(-L(22, 7), 100, -L(22, 5) + sw * .4, 130, -L(22, 1) + sw, 170); g.lineTo(L(22, 1) + sw, 170); g.bezierCurveTo(L(22, 5) + sw * .4, 130, L(22, 7), 100, L(22, 9), L(-24, 60)); fin(g); g.fillStyle = bg; mir(g, () => { dot(g, 19, -116, 6.5 * q); dot(g, 52, -56, 6 * q); dot(g, 76, -46 + fl * .5, 4.5 * q); dot(g, 40, -28, 4.5 * q); }); },
      /* ワニ：先の三角が、上あごと下あごに分かれる */
      (g, q, t, bg, bite) => { const L = (a, b) => a + (b - a) * q, tl = q * 9 * sin(t * 2.4); g.beginPath(); g.moveTo(-200, L(-22, -34) + tl); g.bezierCurveTo(-140, L(-22, -12) + tl * .5, -80, L(-22, -36), 74, L(-22, -36)); g.lineTo(74, L(22, 36)); g.bezierCurveTo(-60, L(22, 46), -130, L(22, 12) + tl * .5, -200, L(22, -28) + tl); fin(g);
        if (q > .02){ for (let i = 0; i < 8; i++){ const x = -158 + i * 27, y = lerp(-22, -34, sm(-170, -40, x)) + (x < -100 ? tl * .4 : 0); g.beginPath(); g.moveTo(x - 12, y + 12); g.lineTo(x + 1, y - 15 * q); g.lineTo(x + 14, y + 12); fin(g); } for (const [x, k] of [[-62, 1], [38, 0]]){ const st = q * 5 * sin(t * 4.8 + k * PI); g.beginPath(); g.moveTo(x - 17, 24); g.lineTo(x - 13 + st, 24 + 48 * q); g.lineTo(x + 25 + st, 24 + 48 * q); g.lineTo(x + 25 + st, 24 + 38 * q); g.lineTo(x + 13, 24 + 28 * q); g.lineTo(x + 17, 24); fin(g); } }
        const op = q * (.05 + .42 * bite), jaw = (a, P0, P1, teeth, sg) => { g.save(); g.translate(72, 0); g.rotate(a); g.translate(-72, 0); g.beginPath(); P0.forEach(([x, y], i) => { const X = L(x, P1[i][0]), Y = L(y, P1[i][1]); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); fin(g); if (q > .3) for (const x of teeth){ g.beginPath(); g.moveTo(x - 6, 0); g.lineTo(x, sg * 13 * q); g.lineTo(x + 6, 0); fin(g); } g.restore(); };
        g.lineWidth = 5; jaw(op * .35, [[66, 0], [200, 0], [170, 17], [120, 46], [66, 77]], [[66, 2], [194, 3], [198, 14], [122, 34], [60, 38]], [98, 124, 150, 176], -1);
        jaw(-op, [[66, 0], [200, 0], [160, -23], [130, -40], [110, -52], [90, -63], [66, -77]], [[62, -1], [204, -2], [206, -20], [132, -34], [116, -58], [84, -62], [58, -38]], [86, 112, 138, 164, 190], 1); g.fillStyle = bg; g.save(); g.translate(72, 0); g.rotate(-op); g.translate(-72, 0); dot(g, 100, -44, 7 * q); dot(g, 190, -13, 3.4 * q); g.restore(); const ln = 5.5 * q * (1 - sm(.02, .28, bite)); if (ln > .2){ g.strokeStyle = bg; g.lineWidth = ln; g.lineCap = 'round'; g.beginPath(); [[86, 2], [104, -5], [122, 3], [140, -4], [158, 3], [176, -3], [212, 0]].forEach(([x, y], i) => i ? g.lineTo(x, y - (x - 72) * op * .32) : g.moveTo(x, y - (x - 72) * op * .32)); g.stroke(); } },   /* 閉じても、口の線は残す */
      /* ヘビ：軸が波うって、しっぽがのびる */
      (g, q, t, bg, f) => { const N = 64, Z = [[-214, 66], [-196, 100], [-154, 106], [-116, 82], [-104, 34], [-114, -14], [-88, -52], [-40, -58], [10, -56], [62, -56]], P = []; for (let i = 0; i <= N; i++){ const u = i / N, l0 = 110, l1 = 78.5, l2 = 120, s = u * (l0 + l1 + l2); let x, y; if (s < l0){ x = -110; y = 104 - s; } else if (s < l0 + l1){ const a = (s - l0) / 50; x = -60 - 50 * cos(a); y = -6 - 50 * sin(a); } else { x = -60 + (s - l0 - l1); y = -56; }
          const v = u * (Z.length - 1), j = min(Z.length - 2, floor(v)), k = v - j, p = [Z[max(0, j - 1)], Z[j], Z[j + 1], Z[min(Z.length - 1, j + 2)]], cr = (a, b, c2, d) => .5 * (2 * b + (c2 - a) * k + (2 * a - 5 * b + 4 * c2 - d) * k * k + (3 * b - a - 3 * c2 + d) * k * k * k), wv = 5 * (1 - u) * sin(t * 4 - u * 9), up = sm(.24, .36, u) * (1 - sm(.5, .62, u)); P.push([lerp(x, cr(...p.map(a => a[0])) + wv * up, q), lerp(y, cr(...p.map(a => a[1])) + wv * (1 - up) * (1 - sm(.6, .75, u)), q), lerp(22, 2.5 + 19.5 * sm(0, .55, u) * sm(-.12, .3, u) - 2.5 * (1 - sm(0, .03, u)), q)]); } g.lineWidth = 8 - 5 * q;
        const E = P.map(([x, y, r], i) => { const a = P[max(0, i - 1)], b = P[min(N, i + 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x, y, -(b[1] - a[1]) / d * r, (b[0] - a[0]) / d * r]; }); g.beginPath(); E.forEach(([x, y, nx, ny], i) => i ? g.lineTo(x + nx, y + ny) : g.moveTo(x + nx, y + ny)); E.reverse().forEach(([x, y, nx, ny]) => g.lineTo(x - nx, y - ny)); fin(g); g.lineWidth = 8;
        const L = (a, b) => a + (b - a) * q, hy = P[N][1]; g.save(); g.translate(0, hy); for (const s of [1, -1]){ g.save(); g.scale(1, s); g.beginPath(); g.moveTo(176, 0); g.bezierCurveTo(L(139, 164), L(-22, -30), L(101, 112), L(-44, -54), L(64, 78), L(-66, -46)); g.lineTo(L(64, 48), L(-20, -21)); g.lineTo(L(64, 48), 0); fin(g); g.restore(); }
        const tg = q * (22 + 20 * max(0, sin(t * 5)) + 14 * f); if (q > .4){ g.beginPath(); g.lineWidth = 6; g.lineCap = 'round'; g.moveTo(176, 0); g.lineTo(176 + tg * .6, 0); g.lineTo(176 + tg, -9); g.moveTo(176 + tg * .6, 0); g.lineTo(176 + tg, 9); g.stroke(); } g.fillStyle = bg; dot(g, 124, -23, 6.5 * q); dot(g, 124, 23, 6.5 * q); g.restore(); for (let i = 14; i < N - 2; i += 8) dot(g, P[i][0], P[i][1], q * min(6.5, P[i][2] * .34)); },
      /* ペンギン：軸が、頭を上にした横向きの体に、先の三角が、右へ下りる階段になる。変わった後は、階段が1段ずつ左上へ流れ、体がはねて下りる */
      (g, q, t, bg, f, a) => { const mix = (A, B) => { g.beginPath(); A.forEach(([x, y], i) => g.lineTo(lerp(x, B[i][0], q), lerp(y, B[i][1], q))); fin(g); }, p = a > .9 ? clamp(mod(a - .9, 1.5) / .62) : 0, s = ease.inOutSine(p), hop = sin(PI * p);
        if (p > 0 && p < 1){ g.save(); g.beginPath(); g.rect(-112, -60, 224, 260); g.clip(); g.beginPath(); for (let i = -2; i < 4; i++){ const x = -58 + 100 * (i - s), y = 70 + 44 * (i - s); g.lineTo(x, y); g.lineTo(x + 100, y); } g.lineTo(342 - 100 * s, 268 - 44 * s); g.lineTo(-258 - 100 * s, 4 - 44 * s); fin(g); g.restore(); } else mix(STA, STB);
        g.save(); g.translate(-4 + 12 * q, 66 - 15 * hop); g.rotate(q * (.05 * sin(PI * 2 * p) - .02)); g.translate(4, -66); mix(PGA, PGB);
        if (q > .05){ const B = (x, y) => [lerp(0, x, q), lerp(-60, y, q)], C = (...v) => g.bezierCurveTo(...B(v[0], v[1]), ...B(v[2], v[3]), ...B(v[4], v[5])); g.fillStyle = bg; g.beginPath(); g.moveTo(...B(26, -112)); C(44, -84, 54, -34, 44, 8); C(40, 30, 30, 42, 14, 48); C(2, 30, 4, -20, 8, -50); C(10, -76, 14, -98, 26, -112); g.closePath(); g.fill(); dot(g, 18, -143, 6.5 * q);
          const w1 = q * (.10 + .25 * hop); g.fillStyle = COL[3][1]; g.translate(-26, -92); g.rotate(w1); g.beginPath(); g.moveTo(-12, -4); g.bezierCurveTo(-40 * q, 22, -58 * q, 58, -60 * q, 88); g.bezierCurveTo(-46 * q, 88, -20 * q, 66, 2, 40); fin(g); } g.restore(); }];
    const DIR = [[0, -1], [1, 0], [1, 0], [0, 1]], ORD = [1.95, .9, 2.95, 3.95], SZ = [[250, 380], [430, 170], [440, 218], [250, 380]], k = PN.map(([, , W, HH], i) => min(W * (nar && i % 3 === 0 ? .92 : .88) / SZ[i][0], (i % 3 ? HH * (nar ? .70 : .80) : nar ? HH - 98 : HH * .74) / SZ[i][1]));
    const hit = [-9, -9, -9, -9]; pn.forEach((b, i) => b.onclick = () => { S.skip(); hit[i] = S.T; if (S.rm){ S.flip = S.flip === i ? -1 : i; } S.redraw(); }); S.flip = -1; S.reset = () => { hit.fill(-9); S.flip = -1; };
    S.draw = (t) => { const g = S.g; PN.forEach(([x, y, W, HH], i) => { const [bg, fg] = COL[i], u = t - hit[i], again = hit[i] > 0; let q = pr(t, ORD[i], .62, ease.outBack), a = t - ORD[i] - .5; if (again && !S.rm){ q = u < .35 ? 1 - ease.inOutCubic(u / .35) : pr(u, .6, .55, ease.outBack); a = u - 1.1; } if (S.rm) q = S.flip === i ? 0 : 1;
          const go = !S.rm && i < 3 && a > 0 && a < 1.2 ? sin(PI * clamp(a / 1.2)) * (1 - a / 1.2) : 0, bite = S.rm ? .75 : a < 0 ? (again ? .32 * (1 - sm(0, .3, u)) : 0) : a < .9 ? sin(PI * a / .9) ** 2 : .32 * sm(.9, 1.6, a) * (a > 4 ? 1 - sin(PI * clamp(mod(a - 4, 4) / 1.1)) ** 2 : 1);   // 大きく1回かみ、その後は4秒ごとに、なめらかに閉じて開く
          g.save(); g.beginPath(); g.rect(x, y, W, HH); g.clip(); g.fillStyle = bg; g.fillRect(x, y, W, HH); const nx = i === 1 ? (nar ? 4 : 6) : i === 2 ? -6 : 0, ny = i === 1 ? (nar ? -1 : 2) : i === 2 ? (nar ? 0 : -4) : nar ? -10 : i ? 2 : 0; g.translate(x + W / 2 + nx + DIR[i][0] * go * (nar ? 8 : 46), y + HH / 2 + ny + DIR[i][1] * go * (nar ? 12 : 28)); g.scale(k[i], k[i]); g.fillStyle = g.strokeStyle = fg; g.lineWidth = 8; g.lineJoin = 'round'; DRAW[i](g, q, S.rm ? 1.2 : t, bg, bite, S.rm ? 0 : a); g.restore(); const o = S.rm ? 1 : again ? 1 : sm(ORD[i] + .15, ORD[i] + .5, t); nm[i].style.opacity = o; });
      g.fillStyle = BK; if (nar){ g.fillRect(0, PN[0][1] - 1.5, w, 3); g.fillRect(0, PN[2][1] - 1.5, w, 3); g.fillRect(w / 2 - 1.5, PN[0][1], 3, PN[0][3]); } else { g.fillRect(c - 2, 0, 4, H); g.fillRect(w - c - 2, 0, 4, H); } g.fillStyle = WH; g.fillRect(0, H, w, FT); g.fillStyle = BK; g.fillRect(0, H - 2, w, nar ? 3 : 4); };
  }); } };

Object.assign(IT.zoo, {
  desc:'案内板の絵文字を、1つの決まりから何種類も作る見本です。はじめは、太い矢印が4つあるだけ。向きはもう読めます。次に、ワニ・エイ・ヘビ・ペンギンの順に、矢印が1つずつ動物に変わります。先の三角はひれや頭やあごに、軸は胴や尾になり、行き先が分かります。エイ・ワニ・ヘビは、矢印の先と軸の向きを残しているので、どちらを指すかが変わりません。ペンギンだけは、軸が体に、三角が下り階段になります。頭を下にすると何の動物か分からなくなるので、向きは階段で伝えます。変わった後は、3つは案内する向きへ少しだけ進み、ペンギンは階段を下り続けます。押すと、矢印にもどって、もう一度変わります。動物園・水族館・校舎・駅などの案内や、地図アプリの絵文字に向きます。',
  recipe:[['そろえた物', '長さ340〜400、軸の太さ40〜44、先の三角の幅はその3〜4倍、角の丸みは半径4。4つとも同じ作り方'], ['残した物', 'エイ・ワニ・ヘビは、矢印の先の位置と、軸の向き。ペンギンは「下へ」を、右へ下りる階段で残す'], ['変えた所', 'エイ＝三角のふちをふくらませ、軸を細い尾に／ワニ＝三角を上下のあごに割り、足とせなかのとげを足す／ヘビ＝曲がり角は残し、尾だけをくねらせて先をとがらせる／ペンギン＝軸を、頭を上にした横向きの体に、三角を3段の階段に。目は1つ、くちばしは右'], ['画面の割合', '左右の縦長の面が幅の26.5%ずつ、中央の47%を上下に2つ。動物は面の高さの約7〜8割。スマホは、動物を文字の手前で止め、進んで戻る分のすき間も空ける'], ['文字の比', '動物の名前34px、距離22px、向きの言葉16px、園の名前21px'], ['時間', '0.9・1.95・2.95・3.95秒に1つずつ。1回0.62秒で、少し行き過ぎて止まる'], ['変わった後', '1.2秒で、向きの方へ最大約27px（スマホは約7px）進んで戻る（ペンギンは進まず、1.5秒に1段ずつ階段を下り続ける）。ワニは大きく1回かみ、その後は4秒ごとに、口を1.1秒かけて閉じて開く。閉じても口の線を残す'], ['色', '橙 #ff7a1c、黒 #20140a、生成り #fff3e0。ワニは生成りに黒、ヘビは黒に橙、エイとペンギンは橙に黒。どの幅でも同じ']],
  reduce:'4つとも動物になった1枚で止めます。押すと、その面だけ矢印と動物が入れ替わります。',
  prompt:`架空の「くるみ丘動物園」の分かれ道に立つ案内板を、画面いっぱいに作ってください。矢印が、そのまま行き先の動物になる絵文字を4つ使います。Canvas か SVG の図形で描きます。

・4つの行き先：まっすぐ（上向き）＝エイ 60m、右へ＝ワニ 40m、右に曲がる＝ヘビ 25m、階段を下りる（下向き）＝ペンギン 90m。
・はじめの形：どれも同じ作りの太い矢印。軸の太さ約40、先の三角の幅は軸の3〜4倍、角は少し丸い。塗りつぶしだけで、輪かくの線は使わない。
・動物の形：エイ・ワニ・ヘビは、矢印の「先の位置」と「軸の向き」を動かさない。ペンギンは、軸を体に、三角を階段にする。
  エイ＝先の三角の両わきを外へふくらませてひれに、軸を細い尾に。目と、背中の点。
  ワニ＝横から見た形。三角を上あごと下あごに分けて口を開け、歯を付ける。軸は胴になり、左のはしが細い尾に。背中のとげ、足2本、目。口を閉じた時も、地の色の細い線を口に残す。
  ヘビ＝真上から見た形。曲がり角と、そこから先はまっすぐのまま残し、尾だけをくねらせて、端は細くとがらせる。三角は丸みのある頭に。目2つと、二またの舌。
  ペンギン＝頭を上にして、右下へ下りる階段に立つ横向きの姿。くちばしは右、目は1つ、つばさは体の後ろへ少し開く。腹は、右側だけを地の色でぬく。階段は3段で、足もとの段から右下へ続く。（頭を下にすると、虫や木の実に見える。）
・画面の組み方：左右に幅26.5%の縦長の面（上向きと下向き）、中央47%を上下に2つ（右へ・右に曲がる）。面の間は4pxの黒い線。各面の左上に動物の名前34px、下に向きの言葉16pxと距離22px。いちばん下に高さ58pxの帯で、園の名前。文字は太いゴシック。
・色：橙 #ff7a1c、黒 #20140a、生成り #fff3e0 の3色だけ。エイとペンギンは橙に黒、ワニは生成りに黒、ヘビは黒に橙。画面の幅が変わっても、同じ動物は同じ色。
・動き：0秒では矢印と、向き・距離だけを見せる。0.9秒からワニ、エイ、ヘビ、ペンギンの順に約1秒おきに、0.62秒で形を変え、少し行き過ぎて止める。変わる途中も1つの形のまま、点の位置を動かす（2枚の絵の重ねがえにしない）。名前は形が変わる時に出す。変わったエイ・ワニ・ヘビは、案内する向きへ少し進んで戻る。ペンギンはその場に立ち、1.5秒ごとに、階段を1段分だけ左上へ流し、体を小さくはねさせて、下り続けて見せる。ワニの口は、開き具合を必ず続けて変える（一瞬で飛ばさない）。
・各面は本物のボタン。押すと、矢印にもどって、もう一度動物になる。
・スマホ：上から、右へ／（まっすぐ・階段を下りる）を左右に／右に曲がる、の3段。動物は、名前と向きの言葉の間に収め、進んで戻る時も文字に重ねない。
・動きを減らす設定では、4つとも動物の1枚で止める。
・入れない物：実在の動物園や標識の絵文字に似せること、影、グラデーション、毛やうろこの細かい模様。`,
  code:`// 輪かくの点を、矢印の位置 a から動物の位置 b へ、同じ割合 q で動かす
const L = (a, b) => a + (b - a) * q;

ctx.beginPath();
ctx.moveTo(0, -170);                                  // 先は動かさない（向きが残る）
ctx.bezierCurveTo(L(32, 44), L(-120, -160),           // 三角のふち → ひれのふくらみ
                  L(63, 82), L(-70, -92),
                  L(95, 116), L(-20, -34));           // 三角の角 → ひれの先
ctx.bezierCurveTo(L(70, 84), L(-20, -8),
                  L(46, 34), L(-20, 24),
                  L(22, 9),  L(-20, 66));             // 軸の付け根 → 尾の付け根
ctx.lineTo(0, L(-20, 66));
ctx.fill();                                           // 左右対称なので、もう半分は裏返して描く` });
NOTE.zoo = { verify:'動物園の名前・行き先・距離は架空です。本物の案内板では、公共の場所の絵文字の決まり（規格）や、はなれた所からの見え方も確かめて作ります。' };

/* ---------- 映画の題字：字の穴が、宿の窓になる ---------- はじめは窓の灯りだけ。客が窓から窓へ歩き、車の灯りが横切ると、窓のある壁が題字だと分かる */
IT.kyaku = { name:'映画の題字「四日目の客」：宿の窓の灯りが、字の穴だった', en:'Windows Inside the Letters', h:540, wide:true, tags:['題字', '映画', '自作の字', '影絵'],
  init:(el) => mark(el, 'kyaku', 7.4, `
    <h3 class="mx-u-mark-sr">四日目の客</h3><p class="cp"></p><p class="cr"><span>長編映画　98分</span><span>2月19日（金）から、海鳴り座で。</span></p>`, (S) => {
    const { w, h, nar, $, dpr } = S, BG = '#0a1110', RED = '#b8402a', LT = '#f0dc93', cp = $('.cp'), cr = $('.cr');
    /* 自作の題字。高さ250、線の太さ30〜32でそろえる。b：壁（字の画）、l：部屋の灯り（字の穴） */
    const rc = (p, ...r) => { for (const [x, y, a, b] of r) p.rect(x, y, a, b); return p; }, T = 32;
    const NO = 'M104 44 C99 112 84 176 56 200 C32 218 17 176 17 138 C17 66 58 17 100 17 C146 17 167 68 167 118 C167 184 134 222 92 233';
    const GL = [
      { w:190, b:(g) => { g.fill(rc(new Path2D(), [0, 0, 190, T], [0, 218, 190, T], [0, 0, T, 250], [158, 0, T, 250], [110, 20, 21, 116], [110, 116, 36, 20])); g.lineWidth = 21; g.lineCap = 'butt'; g.stroke(new Path2D('M70 20 L70 84 C70 110 62 128 44 142')); }, l:() => rc(new Path2D(), [20, 20, 150, 210]) },
      { w:134, b:(g) => { g.fill(rc(new Path2D(), [0, 0, 134, T], [0, 218, 134, T], [0, 0, T, 250], [102, 0, T, 250], [20, 104, 94, 30])); }, l:() => rc(new Path2D(), [20, 20, 94, 210]) },
      { w:134, b:(g) => { g.fill(rc(new Path2D(), [0, 0, 134, 30], [0, 220, 134, 30], [0, 0, T, 250], [102, 0, T, 250], [20, 76, 94, 24], [20, 146, 94, 24])); }, l:() => rc(new Path2D(), [20, 20, 94, 210]) },
      { w:184, b:(g) => { g.lineWidth = 34; g.lineCap = 'butt'; g.lineJoin = 'round'; g.stroke(new Path2D(NO)); }, l:() => new Path2D(NO + ' Z') },
      { w:192, b:(g) => { g.fill(rc(new Path2D(), [80, -14, 32, 30], [0, 12, 192, 30], [0, 12, 30, 72], [162, 12, 30, 72], [36, 138, 120, 27], [36, 138, 30, 112], [126, 138, 30, 112], [36, 223, 120, 27])); g.lineWidth = 24; g.lineCap = 'butt'; g.lineJoin = 'miter'; g.stroke(new Path2D('M86 46 C78 70 60 88 36 99 M72 68 L134 68 C116 100 72 128 5 142 M74 82 C102 110 142 128 187 138')); }, l:() => rc(new Path2D(), [50, 150, 92, 86]) }];
    const GP = 15, rows = nar ? [[0, 1, 2], [3, 4]] : [[0, 1, 2, 3, 4]], RW = rows.map(r => r.reduce((a, i) => a + GL[i].w + GP, -GP)), M = nar ? 16 : 42, k = (w - M * 2) / max(...RW), LH = 250 * k, Y0 = nar ? h * .175 : h * .232, RG = nar ? 22 : 0, pos = [], KR = RW.map(a => nar ? (w - M * 2) / a : k); /* スマホの2段目は、幅をそろえるために少し大きく */
    rows.forEach((r, j) => { let x = M; for (const i of r){ pos[i] = [x, Y0 + j * (LH + RG), j, KR[j]]; x += (GL[i].w + GP) * KR[j]; } });
    const GY = Y0 + (rows.length - 1) * (LH + RG) + 250 * KR[rows.length - 1], each = (g, f) => GL.forEach((q, i) => { g.save(); g.translate(pos[i][0], pos[i][1]); g.scale(pos[i][3], pos[i][3]); f(q, i, g); g.restore(); });
    const body = sheet(w, h, dpr, (g) => { g.fillStyle = g.strokeStyle = RED; each(g, (q) => q.b(g)); }), dark = sheet(w, h, dpr, (g) => { g.fillStyle = g.strokeStyle = BG; each(g, (q) => q.b(g)); });
    const scene = sheet(w, h, dpr, () => {}), sg = scene.getContext('2d'); sg.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pool = sheet(w, h, dpr, () => {}), pg = pool.getContext('2d'); pg.setTransform(dpr, 0, 0, dpr, 0, 0);
    /* 客：帽子とコートと、かばん。原点は足もと。高さ約92 */
    const man = (g, ph, mv, face) => { const s = sin(ph) * mv; g.fillStyle = g.strokeStyle = '#0d0f0c'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 7.5; g.beginPath(); g.moveTo(0, -36); g.lineTo(s * 17 + 1, -4); g.lineTo(s * 17 + 6, -4); g.moveTo(0, -36); g.lineTo(-s * 17 + 1, -4); g.lineTo(-s * 17 + 6, -4); g.stroke(); g.beginPath(); g.moveTo(-5, -80); g.lineTo(5, -80); g.lineTo(5, -73); g.quadraticCurveTo(17, -71, 17, -60); g.lineTo(16, -30); g.lineTo(-17, -30); g.lineTo(-17, -60); g.quadraticCurveTo(-17, -71, -5, -73); g.closePath(); g.fill(); g.lineWidth = 7; g.beginPath(); g.moveTo(-13, -64); g.lineTo(-22 + s * 3, -40); g.stroke(); g.fillRect(-32 + s * 4, -38, 26, 19); g.beginPath(); g.ellipse(face ? 0 : 2, -84, 8.5, 10, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(face ? 0 : 1, -90, 17, 3.2, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-10, -90); g.lineTo(-8, -103); g.quadraticCurveTo(0, -99, 8, -103); g.lineTo(11, -90); g.closePath(); g.fill(); };
    /* 客の歩み。同じ速さで歩き続ける。体が壁より広いので、窓と窓の間でも、ほとんど消えない。[秒, 横の位置, 段] */
    const AT = (i, x) => pos[i][0] + x * pos[i][3], END = AT(4, 96), WK = nar ? [[.1, AT(0, 0), 0], [2.7, AT(2, 146), 0], [2.75, AT(3, 0), 1], [4.6, END, 1]] : [[.1, AT(0, 0), 0], [4.6, END, 0]], MS = [1.75, 1.75, 1.75, 1.75, 1.1], FY = [217, 217, 204, 217, 285], stop = (q) => { const u = clamp((q - .8) / .2); return min(q, .8) / .9 + (u - u * u / 2) * .2 / .9; };
    const drops = Array.from({ length:nar ? 34 : 80 }, (_, i) => { const r = rng(i * 13 + 5); r(); return [r(), r(), .7 + r() * .6]; }), CP = ['海ぎわの宿、午前二時。', '宿帳には、三人しかいない。'];
    S.draw = (t) => { const g = S.g; g.fillStyle = BG; g.fillRect(0, 0, w, h);
      /* 部屋の灯りと、歩く客。壁（字の画）で切り取る */
      let sx = WK[0][1], row = 0, way = 0; for (let i = 1; i < WK.length; i++){ const a = WK[i - 1], b = WK[i], q = clamp((t - a[0]) / (b[0] - a[0])), Q = i === WK.length - 1 ? stop(q) : q; if (q <= 0) break; if (a[2] !== b[2]){ sx = q < 1 ? -99 : b[1]; row = q < 1 ? a[2] : b[2]; } else { sx = lerp(a[1], b[1], Q); row = b[2]; way += abs(b[1] - a[1]) * Q; } } if (t < WK[0][0]) sx = -99; const mv = 1 - sm(4.2, 4.6, t), ph = way / k / 44;
      sg.clearRect(0, 0, w, h); each(sg, (q, i) => { const near = 1 - .10 * sin(t * 1.7 + i * 2); sg.fillStyle = LT; sg.globalAlpha = i === 3 ? 1 : .93 + .07 * near; const P = q.l(); sg.fill(P); sg.globalAlpha = 1; if (pos[i][2] === row){ sg.save(); sg.clip(P); sg.translate((sx - pos[i][0]) / pos[i][3], FY[i] - abs(sin(ph)) * 5 * mv); sg.scale(MS[i], MS[i]); man(sg, ph, mv, t > 4.5); sg.restore(); } });
      sg.drawImage(dark, 0, 0, w, h);
      /* 車の灯りが、壁を左から右へ照らす。通ったあとは、字の色が残る */
      const c = clamp((t - 5.0) / 1.5), cx = lerp(-w * .25, w * 1.35, ease.inOutSine(c)); if (c > 0){ pg.globalCompositeOperation = 'source-over'; pg.clearRect(0, 0, w, h); pg.drawImage(body, 0, 0, w, h); if (c < 1){ pg.globalCompositeOperation = 'destination-in'; const a = pg.createLinearGradient(cx - w * .30, 0, cx + w * .16, 0); a.addColorStop(0, 'rgba(0,0,0,1)'); a.addColorStop(1, 'rgba(0,0,0,0)'); pg.fillStyle = a; pg.fillRect(0, 0, w, h); pg.globalCompositeOperation = 'source-atop'; const b = pg.createRadialGradient(cx - w * .06, GY - LH * .4, 10, cx - w * .06, GY - LH * .4, w * .26); b.addColorStop(0, 'rgba(255,214,150,.75)'); b.addColorStop(1, 'rgba(255,190,120,0)'); pg.fillStyle = b; pg.fillRect(0, 0, w, h); } sg.drawImage(pool, 0, 0, w, h); }
      g.drawImage(scene, 0, 0, w, h);
      /* ぬれた道に、うつる */
      const rh = nar ? 62 : 74; g.save(); g.beginPath(); g.rect(0, GY + 7, w, rh); g.clip(); g.globalAlpha = .30; g.translate(0, GY + 7); for (let y = 0; y < rh; y += 2){ const sy = GY - y * 2.1 - 6; if (sy < 0) break; g.globalAlpha = .34 * (1 - y / rh); g.drawImage(scene, 0, sy * dpr, w * dpr, 4 * dpr, 2.6 * sin(y * .5 + t * 2.2) * (y / rh + .2), y, w, 2.05); } g.restore();
      g.fillStyle = '#26332f'; g.fillRect(0, GY + 5, w, 2);
      g.strokeStyle = 'rgba(200,214,200,.20)'; g.lineWidth = 1; g.beginPath(); for (const [a, b, v] of drops){ const y = mod(b + t * v * 1.1, 1) * (h + 40) - 20, x = a * (w + 80) - y * .10; g.moveTo(x, y); g.lineTo(x - 2.2 * v, y + 22 * v); } g.stroke();
      const n = t < 5 ? 0 : 1; if (cp.textContent !== CP[n]) cp.textContent = CP[n]; cp.style.opacity = n ? pr(t, 6.1, .7) : 1 - sm(4.4, 5, t); cr.style.opacity = pr(t, 6.5, .7); };
  }) };

Object.assign(IT.kyaku, {
  desc:'題字そのものを、映画の1場面にする見本です。はじめに見えるのは、雨の夜に浮かぶ黄色い窓だけ。帽子の客の大きな影が、窓から窓へと右へ歩いていき、いちばん右の小さな窓で止まります。そこへ車の灯りが左から横切り、窓のある壁が赤い字で「四日目の客」と書かれていたことが分かります。窓の灯りだと思っていた物は、字の穴でした。終わりには、客は「客」の字の口（くち）の中に立っています。映画・ドラマ・ゲームの題名や、催しの告知に向きます。',
  recipe:[['字の作り方', '高さ250に対して、画の太さ24〜34。書体は使わず、四角と太い線で作る。窓になる穴を、はじめから大きく取る'], ['字の大きさ', '5字で幅いっぱい（画面の幅の91%）、高さ約242px。画面の高さの45%'], ['文字の比', '題字242px、ひとこと22px、公開日15px。およそ16：1.5：1'], ['時間', '0.1〜4.6秒 客が歩く／5.0〜6.5秒 車の灯りが横切る／6.1秒 ひとこと、6.5秒 公開日'], ['客の歩き方', '身長は字の高さの約7割。頭と肩、開いた足が、窓の中に入る高さにする。同じ速さで歩き続ける。体の幅を、窓と窓の間の壁に近い広さにすると、かくれる時間が短くなり、点滅に見えない'], ['車の灯り', '右へ動く灯りの前は暗いまま、通ったあとに赤が残る。灯りの幅は画面の約半分'], ['道の映り', '題字を上下逆にして、横に小さくゆらし、下ほどうすくする。はじめのこさは34%'], ['色', '夜 #0a1110、灯り #f0dc93、壁の赤 #b8402a、文字 #efe3bf']],
  reduce:'題字が全部見え、客が「客」の字の窓に立つ1枚で止めます。',
  prompt:`架空の映画「四日目の客」の題字が現れる、横長の画面を作ってください。海ぎわの宿に、宿帳にはいない4人目の客がいる、という静かなこわさの映画です。「字の中の空いた所が、宿の窓に見える」のが、ただ1つの仕かけです。

・題字の形：既製の書体を使わず、太い四角と太い線で作る。高さ250に対して画の太さは24〜34、字と字のすき間は15。「四」「日」「目」は四角い壁に四角い窓（「四」の中の2画は、左右の壁から離す）、「の」は太い丸い線、「客」は下の口を大きめの窓にする。5字を同じ高さ・同じ地面にそろえて、1つの長い建物のように並べ、画面の幅の91%にする。
・はじめの画面：夜 #0a1110 の中に、字の穴（窓の灯り #f0dc93）だけを見せる。字の形は、まだ見せない。左上に「海ぎわの宿、午前二時。」を明朝22pxで置く。細い雨と、ぬれた道への映りこみを付ける。
・動き1（0.1〜4.6秒）：帽子とコート、かばんを持った黒い人影が、窓の中を左から右へ、同じ速さで歩き続ける。身長は字の高さの約7割と大きくし、帽子・頭・肩と、交互に開く足が窓の中に見える高さで歩かせる。体の幅を壁の幅に近づけ、全身がかくれる時間をできるだけ短くする。最後に「客」の口の中で立ち止まり、こちらを向く。ここでは肩から上だけを見せる。
・動き2（5.0〜6.5秒）：車の灯りが、左から右へ壁をなでる。灯りの手前は暗いまま、通ったあとに、壁が赤 #b8402a で残る。ここで初めて、窓のある壁が字だったと分かる。
・動き3（6.1秒から）：左上の文を「宿帳には、三人しかいない。」に替える。下の左に長さ、右に公開日を、明朝15pxで出す。
・終わり：人影は「客」の字の窓に残す。窓の灯りは、ごくわずかにゆれるだけにする。
・スマホ：「四日目」「の客」の2段にし、2段目を約1.25倍にして、左右の幅をそろえる。人影は1段目を右へ出て、2段目の左から入る。
・動きを減らす設定では、終わりの1枚だけを出す。
・入れない物：血や刃物の絵、字がこわれる動き、激しい点滅、実在の映画の題字に似た形。`,
  code:`// 下から順に重ねる：部屋の灯り → 歩く人影 → 壁（字の画）
for (const letter of letters) {
  ctx.fillStyle = '#f0dc93';
  ctx.fill(letter.rooms);                 // 字の穴より少し大きい、灯りの面
  ctx.save();
  ctx.clip(letter.rooms);                 // 人影は、部屋の中でだけ見える
  drawGuest(guestX);
  ctx.restore();
}
ctx.fillStyle = lit(x) ? '#b8402a' : '#0a1110';   // 照らされるまで、壁は夜と同じ色
ctx.fill(letter.walls);                   // 壁が、窓の形を切り出す` });
NOTE.kyaku = { verify:'映画・題名・劇場・公開日は架空です。同じ題名の作品が無いか、2026年12月23日に検索で確かめ、見つかりませんでした（全部の作品を調べたわけではありません）。' };

/* ---------- 雪山の小屋の刺しゅう：白い布に、白い糸のオコジョ ---------- 色ではなく糸の向きで描く。光が糸と平行なら布にまぎれ、直角なら姿が出る */
const OK = [   // [形, 糸の向き（度）, 糸の曲がり]。310×510 の中に描く。後の物ほど手前。糸の向きは90度（たて）の前後40度に収める
  ['M204 166 C234 174 272 192 289 228 C297 246 295 262 287 264 C278 264 275 254 267 244 C254 228 240 224 222 222 L204 200 Z', 106, 0],
  ['M122 462 C84 486 40 464 25 412 C15 372 22 334 44 304 L67 317 C53 346 49 376 61 402 C73 429 96 438 112 420 Z', 66, .004],
  ['M166 104 C155 148 158 190 152 232 C146 286 108 326 98 384 C90 438 112 484 154 496 L214 496 C232 476 234 438 224 404 C216 362 236 318 240 268 C243 222 227 180 226 134 Z', 100, .0016],
  ['M214 132 C226 180 243 222 240 268 C236 318 216 362 224 404 C205 384 196 334 206 282 C214 232 204 190 192 146 Z', 72, -.002],
  ['M104 398 C114 356 158 342 186 370 C210 396 204 440 216 474 C212 492 170 498 140 490 C112 480 96 440 104 398Z', 128, -.004],
  ['M168 484 C202 468 250 474 276 485 C288 492 285 503 270 503 L166 503 C154 499 156 489 168 484Z', 66, 0],
  ['M196 214 C214 203 241 213 257 236 C269 252 275 273 268 285 C262 292 252 288 250 276 C246 260 236 251 222 247 C204 242 191 230 196 214Z', 122, .004],
  ['M213 69 C211 55 218 46 227 47 C237 50 237 60 230 70Z', 96, 0],
  ['M173 121 C156 88 168 55 204 53 C228 53 244 67 254 80 C266 87 276 93 274 102 C271 111 254 116 240 122 C230 128 221 134 211 138 C197 139 182 134 173 121Z', 118, .003],
  ['M211 138 C223 134 230 128 240 122 C254 116 271 111 274 102 C259 105 240 103 226 109 C213 114 204 126 211 138Z', 60, 0],
  ['M171 78 C160 68 161 53 173 49 C186 47 195 58 192 69 C190 80 179 84 171 78Z', 70, 0]];
const OKT = 'M42 308 C43 274 56 244 84 224 C93 240 90 280 68 319 Z', OKB = OK.map(q => q[0]);
IT.okojo = { name:'山小屋の刺しゅうのしるし：白い布に白い糸、光で現れるオコジョ', en:'White Thread on White Cloth', h:540, wide:true, tags:['しるし', '刺しゅう', '光', '素材'],
  init:(el) => mark(el, 'okojo', 6.4, `
    <h3 class="bg"><span>雪の日は、</span><span>光の向きで見つかる。</span></h3><p class="sb"><span>冬のオコジョは、全身が白い。</span><span>尾の先は、冬も黒い。</span></p>
    <div class="lk"><svg viewBox="-12 24 326 496" aria-hidden="true"><g fill="#15181c" stroke="#15181c" stroke-width="28" stroke-linejoin="round">${[...OKB, OKT].map(d => `<path d="${d}"/>`).join('')}</g><g fill="#fff" stroke="#fff" stroke-width="2">${OKB.map(d => `<path d="${d}"/>`).join('')}</g><path fill="#15181c" d="${OKT}"/><path d="M196 214 C214 203 241 213 257 236 C269 252 275 273 268 285" fill="none" stroke="#15181c" stroke-width="13" stroke-linecap="round"/><circle cx="230" cy="86" r="11" fill="#15181c"/><circle cx="270" cy="99" r="12" fill="#15181c"/></svg><p><b>しらつき小屋</b>冬の営業は、3月21日まで。</p></div>
    <label>光の向き<span class="tk"><input type="range" min="0" max="360" step="1" value="196" aria-label="光の向き（度。0が右、90が下、180が左、270が上）"><i aria-hidden="true"><b>右</b><b>下</b><b>左</b><b>上</b><b>右</b></i></span></label>`, (S) => {
    const { w, h, nar, $, dpr } = S, inp = $('input'), k = nar ? min((h - 276) / 500, w / 330) : .885, ox = nar ? (w - 310 * k) / 2 : w * .33, oy = nar ? 132 - 40 * k : -8, q = k * min(dpr, 2), W = ceil(330 * q), H = ceil(530 * q), CL = [226, 229, 233];
    /* どの部分かを、番号で塗り分ける */
    const lab = sheet(W, H, 1, (g) => { g.scale(q, q); [...OKB, OKT].forEach((d, i) => { g.fillStyle = `rgb(${(i + 1) * 18},0,0)`; g.fill(new Path2D(d)); }); }).getContext('2d').getImageData(0, 0, W, H).data;
    const N = W * H, id = new Uint8Array(N); for (let i = 0; i < N; i++) { const r = lab[i * 4], n = round(r / 18); id[i] = lab[i * 4 + 3] < 24 ? 0 : (abs(r - n * 18) > 2 || lab[i * 4 + 3] < 250) && id[i - 1] ? id[i - 1] : n; }
    const hash = (a, b) => mod(sin(a * 12.99 + b * 78.23) * 437.58, 1), at = (x, y) => { const X = round(x * q), Y = round(y * q); return X < 0 || Y < 0 || X >= W || Y >= H ? 0 : id[Y * W + X]; };
    /* 糸：画素ごとに、糸の向き（V0,V1）・糸の丸みの中の位置（V2）・糸のみぞや針の終わりの暗さ（V3）を先に計算する */
    const px = [], V = [], blk = [], PD = max(5, 3.5 / q), CX = 170, CY = 270;
    for (let y0 = 2; y0 < H - 2; y0++) for (let x0 = 2; x0 < W - 2; x0++){ const i = y0 * W + x0; if (!id[i]) continue;
      const x = x0 / q, y = y0 / q, j = id[i] - 1, b = j >= OK.length, th = (b ? 112 : OK[j][1]) * PI / 180, kp = b ? 0 : OK[j][2], c0 = cos(th), s0 = sin(th), X = x - CX, Y = y - CY, uu = c0 * X + s0 * Y, vv = -s0 * X + c0 * Y, ut = j === 1 ? uu - 60 : j === 4 ? uu - 150 : uu, v = (vv - kp * ut * ut / 2) / PD, n = floor(v), f = (v - n - .5) * 2;
      const dt = atan2(kp * ut, 1), a = th + dt + (hash(n, j) - .5) * .06, c = cos(a), s = sin(a), e = 1 + 3.4 * hash(n, j + 40); if (!at(x + c * e, y + s * e) || !at(x - c * e, y - s * e)) continue;   // ふちは、糸ごとに長さをそろえない
      const len = 36, p = mod(uu / len + .26 * hash(n, 7) + .5 * (floor(n / 6) % 2), 1), d = min(p, 1 - p) * len,   /* 6本ずつの束。束の中は針の終わりをそろえ、となりの束とは半分ずらす */
        ed = at(x + c * 2, y + s * 2) !== j + 1 || at(x - c * 2, y - s * 2) !== j + 1;
      px.push(i); V.push(c, s, f, min(1, f * f * f * f * .95 + (d < 1.2 ? .34 : 0) + (ed && !b ? .55 : 0))); blk.push(b ? 1 : 0); }
    const M = px.length, VV = Float32Array.from(V), img = new ImageData(W, H), pix = new Uint32Array(img.data.buffer), out = sheet(W, H, 1, () => {}), og = out.getContext('2d');
    /* 布：平織りの細かい目 */
    const tile = sheet(4, 4, 1, (g) => { g.fillStyle = 'rgba(40,52,70,.050)'; g.fillRect(0, 0, 2, 1); g.fillRect(2, 2, 2, 1); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, 1, 1, 2); g.fillRect(2, 3, 1, 1); g.fillRect(2, 0, 1, 1); }), cloth = sheet(w, h, dpr, (g) => { g.fillStyle = `rgb(${CL})`; g.fillRect(0, 0, w, h); g.fillStyle = g.createPattern(tile, 'repeat'); g.fillRect(0, 0, w, h); });
    const TAIL = new Path2D(OKT), shade = sheet(330 * k + 80, 530 * k + 80, 1, (g) => { g.shadowColor = '#33415a'; g.shadowBlur = 5; g.shadowOffsetX = 2000; g.translate(40 - 2000, 40); g.scale(k, k); [...OKB, OKT].forEach(d => g.fill(new Path2D(d))); });
    let man = null, la = -1, lg = -1, vis = 0; inp.oninput = () => { man = +inp.value; S.skip(); }; S.reset = () => { man = null; };
    /* 明るさ：糸と光の向きが直角に近いほど 1。平行なら 0 で、布と同じ色になる */
    const light = (A, G) => { const ca = cos(A * PI / 180), sa = sin(A * PI / 180); let sum = 0;
      for (let m = 0, p = 0; m < M; m++, p += 4){ const c = VV[p], s = VV[p + 1], f = VV[p + 2], al = c * ca + s * sa, ac = c * sa - s * ca, o = 1 - al * al, L = o * o * o; sum += L; let r, g, b;
        if (blk[m]){ const u = (.25 + L) * G * (1 - VV[p + 3]); r = 19 + 27 * u; g = r + 2; b = r + 6; } else { const D = VV[p + 3], u = G * (L * (30 * (1 - D) + 15 * f * ac - 74 * D) - 5 * D); r = CL[0] + u * 1.08; g = CL[1] + u; b = CL[2] + u * .86; }
        pix[px[m]] = 255 << 24 | (b > 255 ? 255 : b) << 16 | (g > 255 ? 255 : g) << 8 | (r > 255 ? 255 : r); }
      vis = sum / M; og.putImageData(img, 0, 0); };
    /* 光の道すじ：上（まぎれる）→ 左横（見つかる）→ 下（まぎれる）→ 左上に寄せて止まる */
    S.draw = (t) => { const g = S.g, G = pr(t, .9, .8, ease.inOutCubic), A = man ?? lerp(272, 96, ease.inOutSine(clamp((t - 1.5) / 2.8))) + 100 * pr(t, 4.6, 1.6, ease.inOutSine) + (t > 6.4 && !S.rm ? 7 * sin((t - 6.4) * .6) : 0);
      if (abs(A - la) > .35 || abs(G - lg) > .002){ light(A, G); la = A; lg = G; } if (man === null) inp.value = round(A);
      g.drawImage(cloth, 0, 0, w, h); const a = A * PI / 180, cx = w / 2, cy = h / 2, r = w * .55, lin = g.createLinearGradient(cx + cos(a) * r, cy + sin(a) * r, cx - cos(a) * r, cy - sin(a) * r); lin.addColorStop(0, `rgba(255,255,255,${.42 * G})`); lin.addColorStop(.5, 'rgba(235,238,242,0)'); lin.addColorStop(1, `rgba(96,112,140,${.16 * G})`);
      g.globalAlpha = .55 * G * vis; g.drawImage(shade, ox - 40 - cos(a) * 3, oy - 40 - sin(a) * 3); g.globalAlpha = 1; if (G < .3){ g.save(); g.translate(ox, oy); g.scale(k, k); g.fillStyle = '#14161a'; g.fill(TAIL); g.restore(); } g.globalAlpha = min(1, G * 5); g.drawImage(out, ox, oy, W / q * k, H / q * k); g.globalAlpha = 1;
      g.fillStyle = lin; g.fillRect(0, 0, w, h);
      const dot = (x, y, rx, ry) => { g.fillStyle = '#14171b'; g.beginPath(); g.ellipse(ox + x * k, oy + y * k, rx * k, ry * k, 0, 0, TAU); g.fill(); if (G > 0){ g.fillStyle = `rgba(255,255,255,${.85 * G})`; g.beginPath(); g.arc(ox + (x + cos(a) * rx * .45) * k, oy + (y + sin(a) * ry * .45) * k, 1.6 * k, 0, TAU); g.fill(); } }; dot(230, 85, 6.2, 6.8); dot(271, 98, 6.2, 5.4); };
  }) };

Object.assign(IT.okojo, {
  desc:'白い布に白い糸でぬった刺しゅうを、光の向きだけで見せる見本です。はじめは、目と鼻と尾の先の黒い所しか見えません。光が横へ回ると、立ち上がったオコジョの姿が出てきて、下まで回ると、また布にまぎれます。白い糸は、光と直角の時に明るく光り、平行の時は布と同じ色に見えるからです。糸の向きは、体全体ではたてにそろえ、部分ごとに少しずつ変えてあるので、光る順番もちがいます。冬のオコジョが雪にまぎれる様子を、作り方でそのまま伝えています。下のつまみで、光を1周させられます（右・下・左・上の目印つき）。帽子やタオルの刺しゅう、白い箱の型押しなど、色を使わないしるしの確かめに向きます。',
  recipe:[['糸の向き', 'たて（90度）の前後40度に収める。背中100度、腹72度、もも128度、頭118度、あご60度、尾66度、手前の前足122度。となり合う部分は、15度以上ちがえる'], ['見つかる向き', '光が左右から（0度・180度の近く）＝姿が出る／上下から（90度・270度の近く）＝布にまぎれる'], ['糸', '太さ約4px、1針の長さ約30px。6本ずつの束にして、束の中は向きと針の終わりをほぼそろえ、となりの束とは半分ずらす。糸の間に細いみぞ'], ['ふくらみ', 'ほとんど付けない。布に落ちるかげは、ずれ3px・ぼかし5pxで、糸が光っている時だけ'], ['画面の割合', 'オコジョの高さは、幅の広い画面で約4分の3、スマホで約半分。右に縦書きの題字、左の上下に小屋の名前と説明'], ['文字の比', '題字38px、小屋の名前21px、説明15px。およそ2.5：1.4：1'], ['小さなしるし', '高さ約75px。糸は描かず、白い形に黒い輪かく。尾の先だけ黒くぬる'], ['時間', '0.9〜1.7秒 布の目に光が当たる／1.5〜4.3秒 光が上から左を通って下へ／4.6〜6.2秒 左へ戻って、姿が出る'], ['色', '布 #e2e5e9、光った糸は白、かげは青みの灰色、黒 #15181c だけ']],
  reduce:'左から光が当たり、姿が見える1枚で止めます。つまみを動かすと、光の向きが変わります。',
  prompt:`架空の山小屋「しらつき小屋」のしるしとして、白い布に白い糸でぬった、立ち上がったオコジョの刺しゅうを、画面いっぱいに作ってください。色ではなく、糸の向きと光で形を見せるのが主役です。Canvas で描きます。

・形：横を向いて後ろ足で立つオコジョ。細長い胴、小さな丸い耳、胸の前に下げた前足2本、左へのびて上に曲がる尾。首と胴は、しなやかに曲がった1本の線の流れにし、棒や正円を組み合わせない。黒くぬるのは、目・鼻・尾の先。画面のまん中より少し左に、画面の高さの約4分の3で1つ置く。
・部分：背中、腹、頭、あご、耳2つ、前足2本、もも、後ろ足、尾、尾の先に分ける。糸の向きは、どこもたて（90度）の前後40度に収め、となり合う部分は15度以上ちがえる。輪かくの線は描かない。
・糸：太さ約4px、1針約30px。糸の間に細いみぞを入れ、1本ずつ見えるようにする。6本ずつの束にして、束の中は向きと針の終わりをほぼそろえ、となりの束とは半分ずらす。形のふちの長さだけ、糸ごとに少しずらす。盛り上がりとかげは、ごく弱く。
・光の計算：画素ごとに「糸の向き」と「糸の丸みの中の位置」を先に用意しておく。糸は、光に対して直角の時に白く光って、みぞも見える。平行の時は、布と同じ色にして、見えなくする。変わるのは光の向きだけなので、明るさだけを計算し直す。
・色：布は少し灰色の白 #e2e5e9、光った糸は白、かげは青みの灰色。黒 #15181c。ほかの色は使わない。
・文字：右に、縦書きのゴシックで題字38pxを2行「雪の日は、」「光の向きで見つかる。」。左下に15pxで「冬のオコジョは、全身が白い。」「尾の先は、冬も黒い。」。左上に、白い形に黒い輪かくで、尾の先だけ黒い小さなしるし（高さ約75px）と、小屋の名前21px、営業の期間14px。
・動き：はじめは黒い所しか見えない。1.5秒から、光を上から左を通って下へ回す。左に来た時に姿が出て、下に来るとまた布にまぎれる。4.6〜6.2秒で光を左へ戻し、姿が見える所で止める。その後は、ごくゆっくり左右に7度ずつゆらす。
・操作：光の向きを変えるつまみ（0〜360度）を、画面の下に幅いっぱいで置く。つまみの線の下に「右・下・左・上・右」の目印を付ける。
・スマホ：題字は横書き。上から、題字と説明、オコジョ、小屋の名前、つまみの順。文は減らさない。
・動きを減らす設定では、左からの光で姿が見える1枚で止め、つまみは使えるようにする。
・入れない物：雪の粒、山の絵、毛の細かい描きこみ、色の付いた光。`,
  code:`// 糸は、光と直角なら明るく、平行なら布と同じ色。だから、光の向きで現れたり消えたりする
const lx = Math.cos(angle), ly = Math.sin(angle);      // つまみの角度から
for (const p of pixels) {
  const along = p.tx * lx + p.ty * ly;                 // (tx, ty) は先に計算した糸の向き
  const shine = Math.pow(1 - along * along, 3);        // 直角で 1、平行で 0
  const side  = p.tx * ly - p.ty * lx;                 // 糸の丸みの、光に近い側
  const v = shine * (30 * (1 - p.gap) + 15 * p.across * side - 74 * p.gap);   // gap：糸の間のみぞ
  setPixel(p, 229 + v);                                // 229 は布の明るさ
}` });
NOTE.okojo = { source:[['オコジョの解説（岐阜県）', 'https://www.pref.gifu.lg.jp/kurashi/kankyo/shizenhogo/c11265/okojo.html']], checked:CK, verify:'冬に全身が白くなり、尾の先は黒いことを、上の資料で確かめました。小屋の名前と営業の期間は架空です。本物の刺しゅうでは、使える糸の太さや針の長さに限りがあるので、作る所に小さな見本をぬってもらって確かめます。' };

/* ---------- 球根の店の箱：4枚のふたを順に重ねると、花が咲く ---------- 真上から見た紙の箱。どのふたも「左どなりの上、右どなりの下」に入る */
IT.hako = { name:'球根の店の箱：4枚のふたを順に重ねると、花のしるしになる', en:'Four Flaps, One Flower', h:540, wide:true, tags:['しるし', '箱', '折りたたみ', '立体'],
  init:(el) => mark(el, 'hako', 6.2, `
    <div class="tx"><h3 class="bg">咲くまでは、箱が花。</h3><p class="sb">球根屋うねうね<br>植えどきは、十一月の終わりまで。</p></div>`, (S) => {
    const { w, h, nar, dpr } = S, G0 = '#a5c25a', CR = '#fdf5e6', SEAL = '#ffd23f', COL = ['#c9215f', '#e8603c', '#7a3b98'], a = nar ? w * .29 : h * .285, HC = 4.4;
    /* 置き方：主役を1つ大きく、ほかの5箱は小さく、机に置いたように少しずつ傾ける。[x, y, 大きさ, 傾き（度）, 色]。最後の1箱は、球根が見えるように開けたまま */
    const SM = nar ? .4 : .36, CELL = nar ? [[.5, .205, 1, 0, 1], [.19, .60, SM, -8, 0], [.5, .635, SM, 6, 2], [.82, .60, SM, -5, 1], [.21, .845, SM, 7, 2], [.65, .845, SM, -6, 0]] : [[.5, .335, 1, 0, 1], [.115, .20, SM, -9, 0], [.215, .50, SM, 7, 2], [.09, .835, SM, -5, 1], [.80, .20, SM, 8, 2], [.88, .61, SM, -7, 0]], HERO = 0, STAY = 5, Z0 = nar ? 1.25 : 1.32, tx = S.$('.tx'); Object.assign(tx.style, { left:0, right:0, top:(nar ? h * .385 : h * .655) + 'px' });
    const box = CELL.map(([x, y, k, r, c], n) => ({ x:x * w, y:y * h, k, r:r * PI / 180, c:COL[c], s:n === HERO ? .7 : n === STAY ? 1e9 : 3.1 + .16 * n, v:n === HERO ? 1 : .62, open:n === STAY, pic:null }));
    const mix = (c, k) => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), to = k > 0 ? [255, 250, 235] : [52, 30, 56]; return `rgb(${v.map((q, i) => round(lerp(q, to[i], abs(k)))).join()})`; };
    /* ふたの形（つけ根の幅を2、箱のまん中までを1とする）と、印刷した花びら */
    const LOBE = [[-1, 0], ...Array.from({ length:33 }, (_, i) => { const s = PI - i / 32 * PI; return [cos(s), .26 + .86 * pow(sin(s), .92)]; }), [1, 0]], PET = Array.from({ length:44 }, (_, i) => { const s = i / 44 * TAU; return [cos(s) * .84, .555 + sin(s) * .475]; });
    const pt = (i, th, [x, y], lift = 0) => { const d = -1 + y * cos(th), z = y * sin(th) + lift, f = HC / (HC - z) * a; let X = x * f, Y = d * f; for (let q = 0; q < i; q++) [X, Y] = [-Y, X]; return [X, Y]; };
    /* 光は左上から。ふたの傾きで明るさを変える */
    const lit = (i, th) => { const up = cos(th), side = sin(th), nx = [0, -1, 0, 1][i] * side, ny = [1, 0, -1, 0][i] * side; return abs(up) * .0 + (nx * .5 + ny * .62) * -.55; };
    const petal = (g, i, th, c) => { g.fillStyle = mix(c, clamp(lit(i, th) * .8, -.4, .3)); poly(g, PET.map(p => pt(i, th, p))); g.fill(); };
    const flap = (g, i, th, c) => { const P = LOBE.map(p => pt(i, th, p)), out = th < PI * .5 - .16 * cos(th), z = sin(th), sh = 2 + z * a * .42; if (th < 1.5){ for (const [e, al] of [[1, .10], [.62, .10], [.3, .10]]){ g.save(); g.translate(sh * .55 * e, sh * .8 * e); g.fillStyle = `rgba(48,36,20,${al * (1 - z * .55)})`; poly(g, LOBE.map(p => pt(i, 0, [p[0], p[1] * max(.12, cos(th))]))); g.fill(); g.restore(); } }
      const L = lit(i, th); g.fillStyle = out ? mix(CR, L < 0 ? L * .55 : 0) : mix('#efe2c8', L < 0 ? L * .5 : L * .5); poly(g, P); g.fill(); if (out) petal(g, i, th, c); g.strokeStyle = 'rgba(80,58,30,.28)'; g.lineWidth = .9; g.beginPath(); P.forEach(([x, y], q) => q ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    /* 箱の中：細く切った紙の上に、球根が5つ */
    const inner = sheet(a * 2, a * 2, dpr * 2.4, (g, W) => { const r = rng(12); r(); g.fillStyle = '#d9c08c'; g.fillRect(0, 0, W, W); for (let i = 0; i < 210; i++){ const x = r() * W, y = r() * W, q = r() * TAU, l = W * (.05 + r() * .09); g.strokeStyle = ['#f0dcae', '#c4a566', '#e6cf9c', '#b3945a'][i % 4]; g.lineWidth = W * .012; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cos(q) * l, y + sin(q) * l, x + cos(q + .9) * l * 1.5, y + sin(q + .9) * l * 1.5); g.stroke(); }
      const s = W * .185; for (const [x, y, q] of [[.27, .29, -.5], [.71, .26, .6], [.5, .52, .1], [.26, .76, -2.4], [.75, .74, 2.5]]){ g.save(); g.translate(x * W, y * W); g.fillStyle = 'rgba(60,34,12,.38)'; g.beginPath(); g.ellipse(s * .12, s * .18, s * .82, s * .9, 0, 0, TAU); g.fill(); g.rotate(q); const B = new Path2D(`M0 ${-s * 1.25} C${s * .16} ${-s * .8} ${s * .82} ${-s * .5} ${s * .78} ${s * .18} C${s * .74} ${s * .72} ${s * .3} ${s * .84} 0 ${s * .84} C${-s * .3} ${s * .84} ${-s * .74} ${s * .72} ${-s * .78} ${s * .18} C${-s * .82} ${-s * .5} ${-s * .16} ${-s * .8} 0 ${-s * 1.25}Z`), k = g.createRadialGradient(-s * .25, -s * .2, s * .05, 0, 0, s * 1.05); k.addColorStop(0, '#d98f4a'); k.addColorStop(.6, '#a85f2a'); k.addColorStop(1, '#74391a'); g.fillStyle = k; g.fill(B); g.save(); g.clip(B); g.strokeStyle = 'rgba(80,36,12,.4)'; g.lineWidth = s * .035; for (const u of [-.62, -.3, .02, .34, .64]){ g.beginPath(); g.moveTo(0, -s * 1.1); g.quadraticCurveTo(u * s * 1.35, 0, u * s * .5, s * .84); g.stroke(); } g.restore(); g.strokeStyle = '#ead9b4'; g.lineWidth = s * .05; for (const u of [-.2, 0, .2]){ g.beginPath(); g.moveTo(u * s, s * .8); g.lineTo(u * s * 1.7, s * 1.06); g.stroke(); } g.restore(); } });
    const DUR = 2.75, D = 1.05, bs = HC / (HC + D), OP = 118 * PI / 180, eio = ease.inOutCubic;
    /* 1つの箱。u は折りはじめてからの秒数 */
    const draw = (g, b, u) => { const th = [0, 1, 2, 3].map(i => OP * (1 - eio(clamp((u - i * .52) / .66)))); th[0] += .30 * sin(PI * clamp((u - 1.42) / .95)); const cl = u > 2.3;
      g.fillStyle = 'rgba(40,58,14,.16)'; for (const e of [5, 9, 13]) { g.beginPath(); g.roundRect(-a + e * .5, -a + e * .8, a * 2, a * 2, 5); g.fill(); }
      if (!cl){ const q = a * bs, W = [[-1, -1], [1, -1], [1, 1], [-1, 1]], sd = ['#b89f70', '#d6c092', '#f0e0ba', '#d0b886']; for (let i = 0; i < 4; i++){ const p = W[i], n = W[(i + 1) % 4]; g.fillStyle = sd[i]; poly(g, [[p[0] * a, p[1] * a], [n[0] * a, n[1] * a], [n[0] * q, n[1] * q], [p[0] * q, p[1] * q]]); g.fill(); } g.drawImage(inner, -q, -q, q * 2, q * 2); g.fillStyle = 'rgba(60,40,14,.20)'; poly(g, [[-q, -q], [q, -q], [q, -q * .62], [-q * .72, -q * .62], [-q * .72, q], [-q, q]]); g.fill(); }
      else { g.fillStyle = CR; g.fillRect(-a, -a, a * 2, a * 2); }
      for (let i = 0; i < 4; i++) flap(g, i, th[i], b.c);
      if (th[3] < OP * .8) for (const [f, e] of [[flap, 0], [petal, 1]]){ g.save(); g.beginPath(); g.rect(-a * 2, -a * 2, a * 4, a * 4); LOBE.map(p => pt(1, th[1], p)).forEach(([x, y], q) => q ? g.lineTo(x + e, y) : g.moveTo(x + e, y)); g.closePath(); g.clip('evenodd'); f(g, 0, th[0], b.c); g.restore(); }   // 1枚目は、4枚目の上で、2枚目の下
      if (th[3] < OP * .8){ const path = (i) => LOBE.map(p => pt(i, th[i], p)).forEach(([x, y], q) => q ? g.lineTo(x, y) : g.moveTo(x, y)); g.save(); g.beginPath(); g.rect(-a * 2, -a * 2, a * 4, a * 4); path(2); g.closePath(); g.clip('evenodd'); flap(g, 1, th[1], b.c); g.restore(); }   // 2枚目は、1枚目の上で、3枚目の下。4枚目より上になる所もある
      const p = clamp((u - 2.42) / .3); if (p > 0){ const k = lerp(1.9, 1, ease.outCubic(p)), r = a * .21 * k; g.globalAlpha = min(1, p * 2); g.fillStyle = 'rgba(60,30,10,.25)'; g.beginPath(); g.arc((1.5 + (k - 1) * 12), 2 + (k - 1) * 18, r, 0, TAU); g.fill(); g.fillStyle = SEAL; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.globalAlpha = 1; } };
    box.forEach((b, n) => { const e = document.createElement('button'); e.type = 'button'; e.className = 'bx'; e.setAttribute('aria-label', `${n + 1}つ目の箱を、もう一度たたむ`); Object.assign(e.style, { left:b.x - a * b.k + 'px', top:b.y - a * b.k + 'px', width:a * b.k * 2 + 'px', height:a * b.k * 2 + 'px' }); e.onclick = () => { if (S.rm){ b.open = !b.open; S.skip(); } else { S.skip(); b.re = b.s < 1e9 ? S.T : 0; b.s = S.T + (b.re ? .35 : 0); b.v = 1; } }; S.ui.append(e); });
    const s0 = box.map(b => [b.s, b.v]); S.reset = () => box.forEach((b, i) => { [b.s, b.v] = s0[i]; b.open = i === STAY; b.re = 0; });
    S.draw = (t) => { const g = S.g; g.fillStyle = G0; g.fillRect(0, 0, w, h); const H = box[HERO], z = lerp(Z0, 1, ease.inOutCubic(clamp((t - 3.35) / 1.35))), q = (z - 1) / (Z0 - 1), cx = lerp(w / 2, H.x, q), cy = lerp(h / 2, H.y, q);
      g.save(); g.translate(w / 2, h / 2); g.scale(z, z); g.translate(-cx, -cy); g.fillStyle = 'rgba(70,98,30,.16)'; for (let k = -4; k < 24; k++) g.fillRect(-w, (k + .5) * h / 18, w * 3, 1.2);
      for (const b of box){ const u = S.rm ? (b.open ? 0 : 9) : (t - b.s) / b.v; g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.scale(b.k, b.k);
        if (u > DUR && z === 1){ if (!b.pic) b.pic = sheet(a * 2.6, a * 2.6, dpr, (c) => { c.translate(a * 1.3, a * 1.3); draw(c, b, 9); }); g.drawImage(b.pic, -a * 1.3, -a * 1.3, a * 2.6, a * 2.6); } else draw(g, b, b.re && u < 0 ? (b.s - t) / .35 * 2.3 : u); g.restore(); }
      g.restore(); const k = pr(t, 4.5, .8); tx.style.opacity = k; };
  }) };

Object.assign(IT.hako, {
  desc:'箱のふたのたたみ方が、そのまま店のしるしになる見本です。はじめは、球根が5つ入った箱を真上から見ています。上・右・下・左の順に、丸いふたが1枚ずつたたまれます。4枚目を1枚目の下へ差しこむと、どのふたも、片側はとなりの上、もう片側はとなりの下に入り、4枚の花びらになります。最後に黄色い丸いシールをはると、花のまん中ができて、箱も開かなくなります。そのあと少し引くと、まわりの小さな箱も次々に咲きます。右下の1箱は、球根が見えるように開けたままです。箱を押すと、開いて、もう一度たたみます。菓子箱・苗の箱・通販の箱など、開け閉めする物のしるしに向きます。',
  recipe:[['ふたの形', '四角い辺から、丸い先がのびる形。先は、箱のまん中を箱の幅の約6%だけこえる'], ['花びらの印刷', 'ふた1枚に、だ円を1つ。まわりに細く紙の色を残すと、重なった時に、花びらのすき間になる'], ['重ね方', '上・右・下・左の順。4枚目の時に、1枚目を約17度持ち上げて、その下へ入れる。まん中では、2枚目が1枚目の上に来るように描き直す'], ['開いた角度', 'はじめは118度。0度で閉じる。高い所ほど大きく見えるように、真上から遠近を付ける'], ['画面の割合', '主役の1箱は、はじめ画面の高さの約7割、引いた後も約5〜6割（スマホは約3割）。ほかの5箱はその約3分の1の大きさで、5〜9度ずつ傾けて散らす'], ['時間', '0.7〜3.4秒 1箱目をたたむ／3.4〜4.7秒 引く／3.3〜5.4秒 小さい4箱がたたまれる'], ['文字の比', '題字52px、説明17px。およそ3：1'], ['色', '若草 #a5c25a、紙 #fdf5e6、花 #c9215f・#e8603c・#7a3b98、シール #ffd23f']],
  reduce:'5箱が閉じ、1箱が開いた1枚で止めます。箱を押すと、その箱だけ開いたり閉じたりします。',
  prompt:`架空の「球根屋うねうね」の箱を、真上から見た画面にしてください。4枚のふたを順にたたむと、重なりがそのまま花のしるしになる、というのが主役です。Canvas で描きます。

・箱：上から見て正方形。中に、細く切った紙と、茶色い球根を5つ入れる。4つの辺に、先の丸いふたを1枚ずつ付ける。ふたの先は、箱のまん中を少しだけこえる長さ。
・ふたの表：クリーム色の紙に、だ円の花びらを1つ印刷する。だ円のまわりに紙の色を細く残す。ふたの裏は無地の薄い茶色。
・たたむ順：上、右、下、左。1枚0.66秒、0.52秒おき。4枚目の時に、1枚目を少し持ち上げて、4枚目を1枚目の下へ差しこむ。どのふたも「片側はとなりの上、もう片側はとなりの下」になるようにする。描く順だけでは輪にならないので、最後に1枚目を、2枚目にかくれる所をのぞいて、もう一度描く。まん中の近くでは4枚目が2枚目にもかかるので、1枚目と2枚目が重なる所だけ、2枚目も描き直す。
・立体：ふたは辺を軸に回す。立っている時は、高い所ほど大きく見えるようにし、開いた角度118度から0度まで回す。光は左上から。下の紙に、ずれた薄いかげを落とす。
・最後に、まん中へ黄色い丸いシールをはる。これが花のまん中になる。
・画面の動き：はじめは1箱を大きく（画面の高さの約7割）。0.7秒からたたみ、3.4秒から少しだけ引いて、4.7秒で6箱が見えるようにする。小さい4箱も0.16秒ずつずらして閉じる。
・終わりの画面：若草色 #a5c25a の台に、まん中の上に、大きな主役の箱を1つ。左に3つ、右に2つ、主役の約3分の1の小さな箱を、机に置いたように少しずつ傾けて散らす。右下の1箱は、球根が見えるように開けたままにする。同じ大きさの箱をきれいに並べない。主役の下に題字「咲くまでは、箱が花。」52px、店の名前と「植えどきは、十一月の終わりまで。」17px。やわらかい教科書体。
・色：花は #c9215f・#e8603c・#7a3b98 の3色を2箱ずつ、紙 #fdf5e6、シール #ffd23f。
・箱は本物のボタン。押すと、その箱が開いて、もう一度たたまれる。
・スマホ：上から、主役の箱、文、小さい5箱。箱の数と文は変えない。
・動きを減らす設定では、5箱が閉じ、1箱が開いた1枚で止め、押した箱だけ開け閉めする。
・入れない物：本物の花の写真、花びらが散る動き、リボン。`,
  code:`// どのふたも「左どなりの上、右どなりの下」。輪になる重なりは、1枚目を描き直して作る
flaps.forEach((f) => drawFlap(f));            // 1→2→3→4 の順。このままだと4枚目が一番上
ctx.save();
const keep = new Path2D();
keep.rect(-W, -W, W * 2, W * 2);
keep.addPath(outline(flaps[1]));              // 2枚目にかくれる所は、のぞく
ctx.clip(keep, 'evenodd');
drawFlap(flaps[0]);                           // 1枚目が、4枚目の上にもどる
ctx.restore();
// 同じように、1枚目と重なる所だけ、2枚目も描き直す（まん中の段をなくす）

// 辺を軸に回す。高い所ほど大きく見える
const depth = -1 + y * Math.cos(angle), z = y * Math.sin(angle);
const k = eye / (eye - z);                    // 遠近
point = [x * k, depth * k];` });
NOTE.hako = { verify:'店の名前は架空です。この見本は紙の厚みを考えていません。本物の箱を作る時は、厚みの分だけふたを小さくし、紙で1つ折ってみて、4枚目が入るかを確かめます。' };

/* ---------- 燻製小屋の焼き印：1秒・3秒・6秒 ---------- 同じ形の鉄を同時に押し、離す時だけを変える。焦げの濃さとにじみは、しるしのふちからの距離で決まる */
IT.yaki = { name:'燻製小屋の焼き印：押す秒数で、しるしの濃さとにじみが変わる', en:'Branded for Three Seconds', h:540, wide:true, tags:['しるし', '焼き印', '木目', '時間'],
  init:(el) => mark(el, 'yaki', 8.6, `
    <p class="tm"><b></b><span>うすい</span></p><p class="tm"><b></b><span>ちょうどいい</span></p><p class="tm"><b></b><span>つぶれた</span></p>
    <h3 class="bg">3秒で、魚になる。</h3><p class="sb"><b>燻製小屋けむりだな</b><br>木箱の焼き印は、一つずつ手で。</p>`, (S) => {
    const { w, h, nar, $, $$, dpr } = S, k = nar ? min(w / 3 / 104, 250 / 300) : 1.04, TOP = nar ? 54 : 27, FX = nar ? [w / 6, w / 2, w * 5 / 6] : [w * .19, w * .5, w * .81], SEC = [1, 3, 6], T0 = 1.1, q = min(dpr, 2) * k, PAD = 26, W = ceil((100 + PAD * 2) * q), H = ceil((300 + PAD * 2) * q);
    /* しるし。高さ300：つり輪、尾、体。体に煙の形のすき間が3本（幅9） */
    const smoke = [34, 50, 66].map((x, i) => `M${x} ${[104, 92, 104][i]} c-9 20 9 34 0 54 s9 34 0 ${[52, 60, 52][i]}`), BODY = 'M50 62 C60 78 92 128 92 190 C92 236 70 272 50 292 C30 272 8 236 8 190 C8 128 40 78 50 62Z', TAIL = 'M50 84 C44 62 26 44 14 32 C28 28 42 32 50 42 C58 32 72 28 86 32 C74 44 56 62 50 84Z';
    const fish = (g, c) => { g.fillStyle = g.strokeStyle = c; g.fill(new Path2D(BODY)); g.fill(new Path2D(TAIL)); g.lineWidth = 7.5; g.beginPath(); g.arc(50, 16, 10.5, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(50, 26); g.lineTo(50, 48); g.stroke(); g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = 9; for (const d of smoke) g.stroke(new Path2D(d)); g.beginPath(); g.moveTo(22, 236); g.quadraticCurveTo(50, 252, 78, 236); g.stroke(); g.beginPath(); g.arc(61, 262, 5, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; };
    const mask = sheet(W, H, 1, (g) => { g.scale(q, q); g.translate(PAD, PAD); fish(g, '#000'); }), al = mask.getContext('2d').getImageData(0, 0, W, H).data, N = W * H;
    const dist = (inside) => { const D = new Float32Array(N), s = (i, j, c) => { if (D[j] + c < D[i]) D[i] = D[j] + c; }; for (let i = 0; i < N; i++) D[i] = (al[i * 4 + 3] > 127) === inside ? 1e4 : 0;
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++){ const i = y * W + x; s(i, i - 1, 1); s(i, i - W, 1); s(i, i - W - 1, 1.41); s(i, i - W + 1, 1.41); }
      for (let y = H - 2; y > 0; y--) for (let x = W - 2; x > 0; x--){ const i = y * W + x; s(i, i + 1, 1); s(i, i + W, 1); s(i, i + W + 1, 1.41); s(i, i + W - 1, 1.41); } return D; }, OUT = dist(false), INN = dist(true);
    /* 杉板：木目は横に長いので、横だけ粗く計算して引きのばす */
    const PL = 4, ph = h / PL, wood = sheet(w, h, dpr, (g) => { const st = 3, nx = ceil(w / st), ny = ceil(h * 1.5), im = new ImageData(nx, ny), D = im.data;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++){ const x = i * st, y = j / 1.5, p = floor(y / ph), Y = y - p * ph, cy = ph * [.42, 1.15, .3, .75, .5][p % 5], cx = w * [.25, .7, .55, .1, .8][p % 5], R = hypot(Y - cy, (x - cx) * .05) * .115 + 1.5 * noise(x * .004, y * .012, p * 7) + .35 * noise(x * .016, y * .05, p + 30), f = mod(R, 1), late = f * f * f * .85, fib = noise(x * .02, y * 1.5, 5) - .5, bl = noise(x * .006, y * .02, 90 + p) - .5, v = late * .72 + fib * .30 + bl * .28 + [0, .10, -.05, .07, -.02][p % 5], o = (j * nx + i) * 4; D[o] = 226 - v * 74; D[o + 1] = 180 - v * 92; D[o + 2] = 122 - v * 84; D[o + 3] = 255; }
      const c = document.createElement('canvas'); c.width = nx; c.height = ny; c.getContext('2d').putImageData(im, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h);
      for (let p = 1; p < PL; p++){ g.fillStyle = 'rgba(58,28,8,.75)'; g.fillRect(0, p * ph - 1, w, 2); g.fillStyle = 'rgba(255,232,190,.35)'; g.fillRect(0, p * ph + 1, w, 1.2); g.fillStyle = 'rgba(80,42,14,.12)'; g.fillRect(0, p * ph - 6, w, 5); } });
    /* 焦げ。中は時間で濃くなり、外は時間の分だけにじむ。6秒は、黒 → こげ茶 → 茶の段で、ふちから不ぞろいに広がる */
    const burn = SEC.map((sec, n) => sheet(W, H, 1, (g) => { const im = g.createImageData(W, H), D = im.data, core = [.60, .93, 1][n], sp = [.55, 1.25, 1][n] * q, halo = [2, 5, 1][n] * q;
      for (let i = 0; i < N; i++){ const u = (i % W) / q, v = floor(i / W) / q, gr = noise(u * .03, v * .75, n * 9 + 2), pt = noise(u * .035, v * .03, n * 5 + 40), o = i * 4; let a, b;
        if (OUT[i] < .5){ const ed = exp(-INN[i] / (2.6 * q)); a = n ? core * (1 - .10 * gr) + ed * .06 : core * (.55 + .55 * gr) * (.62 + .7 * pt) + ed * .20; b = [0, .72 + .28 * ed - .22 * gr, .95 - .12 * gr][n]; }
        else if (n === 2){ const d = OUT[i] / q / max(.45, 1 + .55 * noise(u * .05, v * .10, 61) + .22 * noise(u * .05, v * .42, 7)), blk = 1 - sm(2.2, 6.2, d), br = 1 - sm(5.5, 10.5, d), tan = exp(-d / 7.5); a = max(blk, .80 * br, .62 * tan - .06); b = max(blk * .95, .34 * br); }
        else { const d = OUT[i] * (.75 + .6 * gr); a = max(core * exp(-pow(d / sp, 2) * .7), [.12, .34][n] * (exp(-d / halo) - .056)); b = .3 * exp(-d / sp); }
        D[o] = lerp(112, 26, b); D[o + 1] = lerp(56, 13, b); D[o + 2] = lerp(20, 7, b); D[o + 3] = 255 * clamp(a); } g.putImageData(im, 0, 0); }));
    /* 焼けた鉄。形そのものの枠なので、裏から見ても同じ形 */
    const iron = sheet(W, H, 1, (g) => { g.drawImage(mask, 0, 0); g.globalCompositeOperation = 'source-in'; const l = g.createLinearGradient(0, 0, W, H); l.addColorStop(0, '#d9581c'); l.addColorStop(.45, '#b8340f'); l.addColorStop(1, '#6e1408'); g.fillStyle = l; g.fillRect(0, 0, W, H); const im = g.getImageData(0, 0, W, H), D = im.data;
      for (let i = 0; i < N; i++) if (D[i * 4 + 3]){ const e = exp(-INN[i] / (2.2 * q)), m = noise((i % W) / q * .06, floor(i / W) / q * .06, 3); D[i * 4] = min(255, D[i * 4] + e * 70 - m * 26); D[i * 4 + 1] = min(255, D[i * 4 + 1] + e * 120 - m * 26); D[i * 4 + 2] = min(255, D[i * 4 + 2] + e * 60); } g.putImageData(im, 0, 0); });
    const blurred = (c, b, n) => sheet(W, H, 1, (g) => { g.shadowColor = c; g.shadowBlur = b * q; g.shadowOffsetX = W * 2; for (let i = 0; i < n; i++) g.drawImage(mask, -W * 2, 0); }), shadow = blurred('#2a0d02', 10, 1), glow = blurred('#ff6a1c', 13, 1), hole = sheet(W, H, 1, (g) => { g.scale(q, q); g.translate(PAD, PAD); g.fillStyle = 'rgba(52,20,6,.86)'; g.fill(new Path2D(BODY)); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out'; g.drawImage(mask, 0, 0); });   // 鉄のすき間：かげになった板が見える
    const puff = sheet(64, 64, 1, (g) => { const l = g.createRadialGradient(32, 32, 2, 32, 32, 31); l.addColorStop(0, 'rgba(250,244,236,.5)'); l.addColorStop(.5, 'rgba(244,236,226,.2)'); l.addColorStop(1, 'rgba(240,232,222,0)'); g.fillStyle = l; g.fillRect(0, 0, 64, 64); });
    const dw = W / q * k, dh = H / q * k, tm = $$('.tm'), num = tm.map(e => e.firstChild), wd = tm.map(e => e.lastChild), LY = TOP + 300 * k + (nar ? 10 : 4), bg = $('.bg');
    S.draw = (t) => { const g = S.g; g.drawImage(wood, 0, 0, w, h);
      FX.forEach((x, n) => { const off = T0 + SEC[n], x0 = x - dw / 2, y0 = TOP - PAD * k, on = t >= T0 && t < off, li = pr(t, off, .55, ease.inCubic), z = t < T0 ? 1 - ease.inCubic(clamp((t - .55) / .55)) : 0, heat = clamp((t - T0) / SEC[n]);
        if (t >= off) g.drawImage(burn[n], x0, y0, dw, dh); else if (on){ g.globalAlpha = .2 * heat + .75 * heat * SEC[n] / 6; g.drawImage(shadow, x0, y0, dw, dh); g.globalAlpha = 1; }
        /* 離したすぐ後は、まだ赤い */
        const em = t >= off ? exp(-(t - off) * 2.6) : 0; if (em > .02){ g.globalCompositeOperation = 'lighter'; g.globalAlpha = em * .55; g.drawImage(iron, x0, y0, dw, dh); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
        if (li < 1){ const up = z + li, sc = 1 + .035 * up + .5 * li, oy = -li * (h * .95) - z * 3, X = x0 - dw * (sc - 1) / 2, Y = y0 - dh * (sc - 1) * lerp(.14, .5, li) + oy; if (up > 0){ g.globalAlpha = .55 * (1 - li); g.drawImage(shadow, x0 + 13 * up * k, y0 + 24 * up * k + oy * .5, dw, dh); } g.globalAlpha = .75 + .15 * sin(t * 5 + n); g.drawImage(glow, X, Y, dw * sc, dh * sc); g.globalAlpha = 1; g.drawImage(hole, X, Y, dw * sc, dh * sc); g.drawImage(iron, X, Y, dw * sc, dh * sc); }
        /* 煙。押している間と、離して少しの間 */
        if (t > T0 && t < off + 2.2) for (let i = 0; i < 9; i++){ const r = mod(t * .55 + i / 9 + n * .3, 1), b = t - r / .55; if (b < T0 || b > off + .4) continue; const s = (34 + 70 * r) * k; g.globalAlpha = .85 * sin(PI * pow(r, .6)); g.drawImage(puff, x + (mod(i * 37, 60) - 30 + 16 * sin(r * 5 + i)) * k - s / 2, TOP + (230 - mod(i * 53, 150) - 170 * r) * k - s / 2, s, s); } g.globalAlpha = 1;
        const s = (t < T0 ? 0 : min(SEC[n], floor(t - T0 + 1e-6))) + '秒'; if (num[n].textContent !== s) num[n].textContent = s; tm[n].style.transform = `translate(${x}px, ${LY}px) translateX(-50%)`; wd[n].style.opacity = pr(t, off + .35, .4); });
      bg.style.opacity = pr(t, 4.5, .7); };
  }, { still:10 }) };

Object.assign(IT.yaki, {
  desc:'同じ焼き印を3つ同時に押し、離す時だけを変えて見くらべる見本です。赤く焼けた鉄が、杉の板に当たります。1秒で離すとうすく、木目のほうが目立ちます。3秒だと、つり輪・尾・体の3本の煙まで読めます。6秒では、焦げがとなりへ広がって、煙のすき間がほとんどふさがります。魚のしるしのすき間を広めに取った理由が、作り方から分かります。焼き印のほか、判子・布への印刷・型押しなど、インクや熱がにじむ物のしるしを決める時に向きます。',
  recipe:[['しるしの形', '高さ300に対して、煙のすき間の幅は9、つり輪の太さ7.5。すき間を、線より太くする'], ['押す時間', '1.1秒に3つ同時に当て、1秒・3秒・6秒で離す。画面の秒数も本当の時間と同じ'], ['焦げの濃さ', '1秒は約6割で、むらが出る。3秒は約9割、6秒はほぼ黒'], ['にじみ', '形のふちからの距離で決める。3秒は1〜2px、6秒は約2〜6px外まで黒く、その外にこげ茶、うすい茶の段が続く（約10〜15px）。広がり方は、場所ごとに変える'], ['画面の割合', '魚3つの高さは画面の約6割。その下に秒数、いちばん下に題字と店の名前'], ['文字の比', '題字54px、秒数30px、店の名前21px、説明16px。およそ3.4：1.9：1.3：1'], ['題字の出る時', '4.5秒。3秒の鉄が離れて、しるしが見えたすぐ後'], ['色', '板 #e2b47a、焦げ #1a0d07、焼けた鉄 #d9581c〜#6e1408']],
  reduce:'3つとも鉄を離した後の1枚で止めます。1秒・3秒・6秒のちがいは、そのまま見くらべられます。',
  prompt:`架空の「燻製小屋けむりだな」の焼き印を、押す秒数を変えて見くらべる画面を作ってください。主役は、同じしるしが1秒・3秒・6秒でどう変わるかです。Canvas で描きます。

・しるし：頭を下にしてつるした魚。上から、つり輪、二またの尾、細長い体。体の中に、煙の形の波線を3本、白くぬく。えらの線1本と、目の点も白くぬく。高さ300に対して、波線の幅は9。輪かくの線は使わず、塗りつぶした形にする。
・板：杉の板を横に4枚ならべる。明るい茶色 #e2b47a に、横に長い木目。画面いっぱいに敷く。
・画面の組み方：魚を横に3つ、同じ大きさで並べる（高さは画面の約6割）。それぞれの下に秒数を30pxで置く。いちばん下の左に題字「3秒で、魚になる。」54px、右に店の名前21pxと短い説明16px。書体は太い明朝、色は焦げ茶 #2b1408。
・動き：0秒では、赤く焼けた魚形の鉄が3つ、板の少し上に浮いて、かげを落としている。すき間には、かげになった板が見えていて、しるしの柄が読める。1.1秒で3つ同時に板へ当てる。薄い煙が上がる。左は1秒、まん中は3秒、右は6秒で離し、鉄は上へ出ていく。秒数は本当の時間で数え、離した所で止める。離したすぐ後は焦げが赤く光り、1秒ほどで消える。
・焦げの作り方：形のふちからの距離を先に計算しておく。形の中は時間で濃くし、外は時間の分だけにじませる。
  1秒＝約6割の濃さで、むらがある。「うすい」。
  3秒＝濃い焦げ茶で、すき間がはっきり残る。「ちょうどいい」。
  6秒＝ほぼ黒。ふちから外へ、黒、こげ茶、うすい茶の順に、場所ごとにちがう幅でにじみ、波線がほとんどふさがる。「つぶれた」。
・にじみは、ゆるいむらで不ぞろいにする。横一方向に細かくのばすと、写真のぶれに見えるので、しない。
・題字は、まん中の鉄が離れた後（4.5秒）に出す。
・スマホ：魚は3つとも横に並べたまま小さくし、題字と店の名前をその下に置く。数と文は変えない。
・動きを減らす設定では、3つとも離した後の1枚で止める。
・入れない物：炎、火花、手の絵、板の写真。`,
  code:`// 形のふちからの距離 d（中は0）と、押した秒数 s だけで、焦げを決める
const spread = [0.55, 1.25, 4];               // 1秒・3秒・6秒で、にじむ広さ（px）
const core   = [0.6, 0.93, 1];                // 形の中の濃さ
for (const p of pixels) {
  const uneven = noise(p.x * .045, p.y * .11); // ゆるいむら（−1〜1）。横に少し長い
  const d = p.distance / (1 + .55 * uneven); // 場所ごとに、広がり方を変える
  const a = p.inside
    ? core[n] * (1 - .1 * uneven)
    : core[n] * Math.exp(-((d / spread[n]) ** 2) * .7);
  setAlpha(p, a);                             // 6秒は、この外に茶色の段を2つ足す
  //                              // すき間がせまいと、両側のにじみがつながる
}` });
NOTE.yaki = { source:[['焼き印の使い方（Fine Woodworking、英語）', 'https://www.finewoodworking.com/2019/08/30/how-to-use-a-branding-iron'], ['焼き印を押す時の目安（BrandingIrons.com、英語）', 'https://brandingirons.com/blogs/make-your-mark/making-your-mark-a-reference-guide-for-electric-branding-irons']], checked:CK, verify:'焼きすぎると絵のふちがぼやけること、木の硬さで当てる時間が変わること、小さい印ほど細かい形が出にくいことを、上の資料で確かめました。1秒・3秒・6秒と、すき間の幅は、この見本で決めた値です。本物は、鉄の温度と木の種類で変わるので、同じ木の切れはしで試します。店の名前は架空です。' };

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

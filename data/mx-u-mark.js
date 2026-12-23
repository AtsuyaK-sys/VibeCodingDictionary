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

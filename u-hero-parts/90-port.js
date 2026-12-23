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

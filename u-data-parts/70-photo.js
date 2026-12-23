/* ---------- 卒業写真 ---------- 人の数を、グラフにせず、集合写真の人数のまま見せる */
IT.photo = { name:'島の小学校の卒業写真：48人が、ひとりになるまで', en:'Class of One', h:540, wide:true, tags:['人数', '年の移り', '写真', '架空の数字'],
  init:(el) => data(el, 'photo', 9, `
    <h3>島の小学校、<span class="nb">卒業写真。</span></h3>
    <p class="ls" aria-hidden="true"><span class="nb">1964年は、48人。</span><span class="nb">2024年は、ひとり。</span></p>
    <div class="tr" aria-hidden="true">${[48, 31, 19, 11, 6, 3, 1].map(n => `<b>${n}</b>`).join('')}</div>
    <p class="${P}-sr">架空の島の小学校の卒業生は、1964年の48人から、31人、19人、11人、6人、3人とへり、2024年はひとりになりました。</p>
    <p class="n" aria-hidden="true"><b>48</b>人</p>
    <div class="sl"><label for="ID">写した年</label><input type="range" id="ID" min="0" max="6" step="1" value="0"><output for="ID">1964年</output></div>
    <p class="ft"><span class="nb">写真の中の子どもの数が、</span><span class="nb">その年の人数。</span><span class="nb">架空の島です。</span></p>`.replaceAll('ID', 'mx-u-data-ph' + (photoId++)), (S) => {
    const { g, w, h, nar, dpr, $, $$ } = S, Y = [[1964, 48], [1974, 31], [1984, 19], [1994, 11], [2004, 6], [2014, 3], [2024, 1]];
    const ROW = nar ? [[8, 8, 8, 8, 8, 8], [7, 8, 8, 8], [6, 6, 7], [5, 6], [6], [3], [1]] : [[12, 12, 12, 12], [10, 11, 10], [9, 10], [5, 6], [6], [3], [1]];   // 前の列から
    const B = nar ? 7 : 11, PW = nar ? w - 28 : w - 118, PH = nar ? 372 : 398, px = nar ? 14 : 42, py = nar ? 14 : 24, FS = nar ? .58 : .68, FX = PW * (1 - FS) / 6, FY = (PH * (1 - FS) - (nar ? 22 : 24)) / 6, W = PW - B * 2, H = PH - B * 2, z = nar ? .56 : 1, dx = W / (nar ? 8.6 : 13), dy = nar ? 29 : 44, gy = H - (nar ? 26 : 34), D = min(dpr, 1.6);
    S.chk = { 人数:Y.map(y => y[1]), 描いた数:ROW.map(sum) };
    const SAT = [0, .06, .42, .6, .78, .92, 1], SEP = [1, .8, .34, .18, .06, 0, 0];
    /* 1枚の写真。古いほど、色がなくて茶色い */
    const make = (k) => sheet(PW, PH, D, (c) => {
      const T = (x) => { const v = [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), l = v[0] * .3 + v[1] * .59 + v[2] * .11, se = [l * 1.02 + 16, l * .93 + 11, l * .78 + 5], s = SAT[k], p = SEP[k]; return `rgb(${v.map((q, i) => round(clamp(lerp(lerp(l, q, s), lerp(se[i], q, s * .5), p), 0, 255))).join(',')})`; }, F = (x) => { c.fillStyle = T(x); }, r = rng(40 + k);
      c.fillStyle = k < 3 ? '#f3ead6' : '#fbfaf6'; c.fillRect(0, 0, PW, PH); c.save(); c.beginPath(); c.rect(B, B, W, H); c.clip(); c.translate(B, B);
      /* 空・海・山 */
      const q = c.createLinearGradient(0, 0, 0, H * .5); q.addColorStop(0, T('#9cc7dc')); q.addColorStop(1, T('#dcebea')); c.fillStyle = q; c.fillRect(0, 0, W, H); F('#5f93a6'); c.fillRect(0, H * .43, W, H * .57); F('#7d9b78'); c.beginPath(); c.moveTo(W * .74, H * .5); c.quadraticCurveTo(W * .84, H * .2, W * .93, H * .27); c.quadraticCurveTo(W * 1.02, H * .3, W * 1.1, H * .5); c.fill();
      /* 木の校舎 */
      const bx = nar ? -W * .1 : W * .07, bw = nar ? W * 1.02 : W * .66, by = H * (nar ? .14 : .17), bh = gy - by - 6; F('#54473f'); c.beginPath(); c.moveTo(bx - 16, by + 6); c.lineTo(bx + 14, by - H * .1); c.lineTo(bx + bw - 14, by - H * .1); c.lineTo(bx + bw + 16, by + 6); c.fill(); F('#b99a78'); c.fillRect(bx, by, bw, bh); c.strokeStyle = 'rgba(60,40,25,.20)'; c.lineWidth = 1; for (let y = by + 9; y < by + bh; y += 9){ c.beginPath(); c.moveTo(bx, y); c.lineTo(bx + bw, y); c.stroke(); }
      const nw = nar ? 5 : 8, ww = bw / nw; for (let i = 0; i < nw; i++) for (let j = 0; j < 2; j++){ const x = bx + ww * (i + .17), y = by + H * .055 + j * H * .25, a = ww * .66, b = H * .15; F('#f2ead8'); c.fillRect(x - 3, y - 3, a + 6, b + 6); F('#4d6a74'); c.fillRect(x, y, a, b); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(x, y + b); c.lineTo(x + a * .5, y); c.lineTo(x + a * .8, y); c.lineTo(x + a * .3, y + b); c.fill(); c.strokeStyle = T('#f2ead8'); c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + a / 2, y); c.lineTo(x + a / 2, y + b); c.moveTo(x, y + b / 2); c.lineTo(x + a, y + b / 2); c.stroke(); }
      const ck = bx + bw / 2; F('#f7f2e4'); c.beginPath(); c.arc(ck, by - H * .035, H * .042, 0, TAU); c.fill(); c.strokeStyle = T('#2e2825'); c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(ck, by - H * .035); c.lineTo(ck, by - H * .063); c.moveTo(ck, by - H * .035); c.lineTo(ck + H * .018, by - H * .025); c.stroke();
      /* 桜 */
      if (nar){ c.strokeStyle = T('#5b463c'); c.lineWidth = 3; c.beginPath(); c.moveTo(W * 1.02, H * .05); c.quadraticCurveTo(W * .86, H * .05, W * .72, H * .11); c.stroke(); for (let i = 0; i < 34; i++){ F(['#f0b9c3', '#f6d0d6', '#e8a5b3'][i % 3]); const a = r() * TAU, d = sqrt(r()); c.beginPath(); c.arc(W * .9 + cos(a) * d * W * .2, H * .075 + sin(a) * d * H * .06, 5 + r() * 7, 0, TAU); c.fill(); } }
      if (!nar){ F('#5b463c'); c.beginPath(); c.moveTo(W * .885, gy); c.quadraticCurveTo(W * .895, H * .5, W * .87, H * .32); c.lineTo(W * .892, H * .32); c.quadraticCurveTo(W * .915, H * .5, W * .912, gy); c.fill(); for (let i = 0; i < 60; i++){ F(['#f0b9c3', '#f6d0d6', '#e8a5b3'][i % 3]); const a = r() * TAU, d = sqrt(r()); c.beginPath(); c.arc(W * .885 + cos(a) * d * W * .105, H * .25 + sin(a) * d * H * .19, 9 + r() * 15, 0, TAU); c.fill(); } }
      F('#cdb992'); c.fillRect(0, gy - 8, W, H); c.fillStyle = 'rgba(80,55,30,.10)'; for (let i = 0; i < 70; i++) c.fillRect(r() * W, gy + r() * (H - gy), 20 + r() * 50, 1.5);
      /* 段の台。人が減っても、台はそのまま */
      const tiers = ROW[0].length - 1, tw = dx * (ROW[0][0] + .5); for (let i = tiers; i >= 1; i--){ const y = gy - 12 * z - i * dy; F('#a98a64'); c.fillRect(W / 2 - tw / 2, y, tw, dy + 2); F('#d3b58b'); c.fillRect(W / 2 - tw / 2, y, tw, 6 * z); c.fillStyle = 'rgba(50,30,15,.18)'; c.fillRect(W / 2 - tw / 2, y + 6 * z, tw, 3 * z); }
      const kid = (x, y) => { const s = z * (.9 + r() * .2), lean = (r() - .5) * .07, nap = k < 5 && r() < .09, girl = r() < .5, old = k < 3; c.save(); c.translate(x, y); c.rotate(lean); c.scale(s, s); const skin = T(['#f0c8a4', '#e8b890', '#f4d2b2'][floor(r() * 3)]), hair = T(k > 4 && r() < .4 ? '#4a332a' : '#26201f'), top = T(k === 6 ? '#e2452c' : old ? (girl ? '#2c3a5a' : '#2a2b33') : ['#c8502f', '#2f6f9f', '#dfa436', '#5b8a5c', '#8b5573', '#e6dfd0', '#3c4a66'][floor(r() * 7)]), bot = T(old ? '#2a2b33' : ['#3a4256', '#6a5a4c', '#2f2f38'][floor(r() * 3)]);
        c.fillStyle = 'rgba(40,20,10,.22)'; c.beginPath(); c.ellipse(5, 1, 25, 5, 0, 0, TAU); c.fill();
        c.fillStyle = girl ? skin : bot; c.fillRect(-12, -42, 10, 40); c.fillRect(2, -42, 10, 40); c.fillStyle = T('#f4f0e6'); c.fillRect(-12, -14, 10, 10); c.fillRect(2, -14, 10, 10); c.fillStyle = T('#2e2623'); c.beginPath(); c.roundRect(-15, -6, 13, 7, 3); c.roundRect(2, -6, 13, 7, 3); c.fill();
        if (girl){ c.fillStyle = bot; c.beginPath(); c.moveTo(-15, -62); c.lineTo(15, -62); c.lineTo(21, -30); c.lineTo(-21, -30); c.fill(); } else { c.fillStyle = bot; c.fillRect(-14, -60, 28, 22); }
        c.fillStyle = top; c.beginPath(); c.moveTo(-9, -99); c.quadraticCurveTo(-20, -98, -23, -84); c.lineTo(-26, -52); c.lineTo(-17, -50); c.lineTo(-15, -74); c.lineTo(-15, -54); c.lineTo(15, -54); c.lineTo(15, -74); c.lineTo(17, -50); c.lineTo(26, -52); c.lineTo(23, -84); c.quadraticCurveTo(20, -98, 9, -99); c.fill(); c.fillStyle = skin; c.beginPath(); c.arc(-21.5, -49, 4.6, 0, TAU); c.arc(21.5, -49, 4.6, 0, TAU); c.fill();
        if (old){ c.fillStyle = T('#f4f0e6'); if (girl){ c.beginPath(); c.moveTo(-13, -98); c.lineTo(13, -98); c.lineTo(3, -84); c.lineTo(-3, -84); c.fill(); c.fillStyle = T('#b3402f'); c.beginPath(); c.moveTo(-3, -86); c.lineTo(3, -86); c.lineTo(5, -72); c.lineTo(-5, -72); c.fill(); } else { c.fillRect(-7, -100, 14, 3); c.fillStyle = T('#d9b45a'); for (let i = 0; i < 4; i++) c.fillRect(-1.5, -92 + i * 10, 3, 3); } }
        c.fillStyle = skin; c.fillRect(-5, -106, 10, 10);
        if (girl){ c.fillStyle = hair; c.beginPath(); c.arc(0, -119, 19.5, 0, TAU); c.fill(); c.fillRect(-19.5, -119, 39, r() < .5 ? 15 : 22); }
        c.fillStyle = skin; c.beginPath(); c.ellipse(0, -117, 15.5, 16.5, 0, 0, TAU); c.fill(); c.fillStyle = hair; c.beginPath(); c.arc(0, -119, 18, PI, 0); if (girl) c.quadraticCurveTo(0, -121, -18, -117); else if (r() < .5) c.quadraticCurveTo(6, -131, -18, -123); else c.quadraticCurveTo(0, -127, -18, -119); c.fill();
        c.fillStyle = c.strokeStyle = T('#2b201d'); if (nap){ c.lineWidth = 1.4; for (const e of [-5.6, 5.6]){ c.beginPath(); c.arc(e, -116, 2.4, .3, PI - .3); c.stroke(); } } else { c.beginPath(); c.arc(-5.6, -115, 1.7, 0, TAU); c.arc(5.6, -115, 1.7, 0, TAU); c.fill(); } c.strokeStyle = T('#8a4a38'); c.lineWidth = 1.5; c.beginPath(); c.arc(0, -111.5, 4, .25, PI - .25); c.stroke();
        if (k === 6){ c.fillStyle = '#4f8a55'; c.fillRect(9.4, -80, 2, 10); c.fillStyle = '#f6c62f'; for (let i = 0; i < 6; i++){ c.beginPath(); c.arc(10.4 + cos(i * TAU / 6) * 3.6, -82 + sin(i * TAU / 6) * 3.6, 2.7, 0, TAU); c.fill(); } c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(10.4, -82, 2.2, 0, TAU); c.fill(); c.fillStyle = '#2e2825'; c.save(); c.translate(-22, -50); c.rotate(-.12); c.fillRect(-4, -32, 8, 42); c.fillStyle = '#d9b45a'; c.fillRect(-4, -20, 8, 3); c.restore(); }   // 胸の花と、卒業証書の筒
        c.restore(); };
      const R = ROW[k]; for (let j = R.length - 1; j >= 0; j--) for (let i = 0; i < R[j]; i++) kid(W / 2 + (i - (R[j] - 1) / 2) * dx + (r() - .5) * 5 * z, gy - (j ? 12 * z + j * dy - 4 * z : -9 * z));
      /* 古い写真ほど、四すみが暗い */
      const v = c.createRadialGradient(W / 2, H * .5, H * .5, W / 2, H * .5, W * .62); v.addColorStop(0, 'rgba(50,25,8,0)'); v.addColorStop(1, `rgba(50,25,8,${[.42, .34, .24, .16, .1, .06, .03][k]})`); c.fillStyle = v; c.fillRect(0, 0, W, H); c.restore(); });
    const pic = [], get = (k) => pic[k] || (pic[k] = make(k)), rot = [-.012, .010, -.007, .013, -.010, .007, 0], AT = [-9, 1.4, 2.4, 3.4, 4.4, 5.4, 6.5];
    const num = $('.n b'), sl = $('input'), out = $('output'), h3 = $('h3'), ls = $('.ls'), tr = $$('.tr b'); let cur = 0, at = -9, hand = false, down = -1;
    const go = (k) => { if (k === cur) return; at = k > cur ? S.T : -9; cur = k; sl.value = k; label(); }, label = () => { say(out, Y[cur][0] + '年'); sl.setAttribute('aria-valuetext', `${Y[cur][0]}年、${Y[cur][1]}人`); say(num, String(Y[cur][1])); }; label();
    sl.oninput = () => { if (S.T < S.end) S.T = S.end; hand = true; go(+sl.value); S.redraw(); }; S.reset = () => { hand = false; cur = 0; at = -9; sl.value = 0; label(); };
    S.tick = (dt, t) => { if (hand) return; let k = 0; for (let i = 1; i < 7; i++) if (t >= AT[i]) k = i; if (k > cur) go(k); };
    const cloth = sheet(w, h, dpr, (c) => { c.fillStyle = '#5e352b'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,220,190,.045)'; for (let x = 0; x < w; x += 4) c.fillRect(x, 0, 1.4, h); c.fillStyle = 'rgba(20,5,0,.07)'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1.4); });
    /* f：0＝重ねた山、1＝左上から右下へずらして広げた形。広げると、前の年の左はしの子どもたちが残って見える */
    tr.forEach((e, i) => { e.style.left = px + i * FX + FX / 2 + 'px'; e.style.top = py + i * FY + PH * FS + (nar ? 3 : 5) + 'px'; });
    const lay = (k, u, f) => { const p = get(k), e = ease.outCubic(u), z2 = lerp(1, FS, f); g.save(); g.translate(lerp(px + PW / 2, px + k * FX + PW * FS / 2, f) + (1 - e) * w * -.05, lerp(py + PH / 2, py + k * FY + PH * FS / 2, f) - (1 - e) * h * .5); g.rotate(rot[k] * (1 - f) + (1 - e) * .16); g.scale(z2 * (1 + (1 - e) * .1), z2 * (1 + (1 - e) * .1)); g.globalAlpha = min(1, u * 20); g.fillStyle = 'rgba(25,6,0,.34)'; const o = 4 + (1 - e) * 26; g.fillRect(-PW / 2 - f * 5, -PH / 2 + o, PW + o * .6, PH); g.drawImage(p, -PW / 2, -PH / 2, PW, PH); g.restore(); };
    S.draw = (t) => {
      const u = S.rm && !(at > .1 && S.T < S.end) ? 1 : clamp((t - at) / .5), f = hand || (S.rm && t >= S.end) ? 1 : pr(t, 7.4, .8, ease.inOutCubic); g.drawImage(cloth, 0, 0, w, h);
      for (let k = f > 0 ? 0 : max(0, cur - 2); k < cur; k++) lay(k, 1, f); lay(cur, u, f);
      if (cur < 6 && t < 7 && u >= 1 && t > .2) get(cur + 1);   // 次の写真は、止まっている間に焼いておく
      tr.forEach((e, i) => show(e, i <= cur ? sm(.7, 1, f) : 0)); show(ls, cur !== 6 ? 0 : S.rm && t >= S.end ? 1 : hand ? pr(t, at + .4, .3) : pr(t, 8.2, .4)); };
  }) };

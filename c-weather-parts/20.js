/* ---------- 2. 稲妻（2D・墨と朱） ---------- 背景は紙のまま変えない。光は「線の太さと朱色」で見せる */
items.push({ name:'稲妻：下りる枝と、上る光', en:'Leader and Return Stroke', h:420, wide:true, tags:['2D', '墨絵', '枝分かれ', 'スローモーション'],
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, K = { paper:'#ebe4d4', ink:'#23211f', grey:'#6d675e', red:'#d3341b', core:'#fff4de' }, gy = h * (nar ? .93 : .92), tx = w * (nar ? .66 : .4), TH = h * (nar ? .13 : .15), top = h * (nar ? .17 : .13), DOWN = 3.1, STEP = nar ? 24 : 18, SP = nar ? 1.05 : 1.7, RUN = .95, LOOP = 9.6;
    const mg = nar ? { x:w * .19, y:h * .77, r:w * .165, z:1.45 } : { x:w * .81, y:h * .5, r:Math.min(h * .35, w * .16), z:3.3 };
    // 折れ線：まっすぐな1歩を、中点をずらして細かく曲げる
    const jag = (R, a, b, amp) => { let p = [a, b]; for (let k = 0; k < 3; k++){ const q = [p[0]]; for (let i = 1; i < p.length; i++){ const [x0, y0] = p[i - 1], [x1, y1] = p[i], L = Math.hypot(x1 - x0, y1 - y0), d = (R() - .5) * L * amp; q.push([(x0 + x1) / 2 - (y1 - y0) / L * d, (y0 + y1) / 2 + (x1 - x0) / L * d], p[i]); } p = q; } return p; };
    let segs, joint, fo, strs, seed = -1;
    const grow = (n) => { const R = rng(40 + n * 17); segs = []; strs = []; const tipY = gy - TH, meet = [tx + (R() - .5) * 10, tipY - h * .11], y0 = top, L = (meet[1] - y0) / STEP;
      let tips = [{ x:tx + w * (nar ? .02 : .05) * (R() - .3), y:y0, a:PI / 2, par:-1, main:true, life:99, wd:1 }];
      for (let k = 0; k < STEP; k++){ const next = [];
        for (const t of tips){ const left = STEP - k; let a = lerp(t.a, PI / 2, t.main ? .3 : .16) + (R() - .5) * (t.main ? .95 : .8), len = L * SP * (.75 + R() * .5), x, y;
          if (t.main){ y = y0 + (meet[1] - y0) * (k + 1) / STEP; x = t.x + (R() - .5) * L * (nar ? 1.9 : 2.4) + (meet[0] - t.x) / left * (left < 6 ? 1.1 : .5); if (left === 1) [x, y] = meet; }
          else { for (const o of tips) if (o !== t){ const dx = t.x - o.x, d = Math.abs(dx) + 1; if (d < w * .06) a -= Math.sign(dx) * .16; } a = clamp(a, PI / 2 - 1.2, PI / 2 + 1.2); x = t.x + Math.cos(a) * len; y = t.y + Math.sin(a) * len; a = Math.atan2(y - t.y, x - t.x); }
          if (y > gy - h * .07 && !t.main) continue;
          const id = segs.length; segs.push({ p:jag(R, [t.x, t.y], [x, y], .55), k, par:t.par, main:t.main, len:Math.hypot(x - t.x, y - t.y), wd:t.wd, hair:[...Array(3)].map(() => [(R() - .5) * 1.5, .4 + R() * .8]) });
          const da = Math.atan2(y - t.y, x - t.x); next.push({ ...t, x, y, a:da, par:id, life:t.life - 1 });
          if (k > 1 && k < STEP - 3 && R() < (t.main ? .42 : .2) && tips.length + next.length < 26){ const s = t.main ? (tips.side = -(tips.side || (R() < .5 ? 1 : -1))) : (R() < .5 ? 1 : -1); next.push({ x, y, a:PI / 2 - s * (.55 + R() * .5), par:id, main:false, life:4 + R() * (t.main ? 13 : 5), wd:t.wd * .62 }); } }
        const side = tips.side; tips = next.filter(t => t.life > 0); tips.side = side; }
      // 迎えに行く上向きの線：塔の先（つながる）と、まわりの木（届かない）
      strs.push({ p:jag(R, [tx, tipY], meet, .5), main:true }); for (const [x, l] of nar ? [[.89, .045], [.46, .03]] : [[.235, .05], [.545, .055], [.62, .035]]) strs.push({ p:jag(R, [w * x, gy - h * .055], [w * x + (R() - .5) * 14, gy - h * (.055 + l)], .7) });
      // つながった所からの道のり。帰りの光は、この順に届く
      joint = meet; let last = segs.length - 1; while (!segs[last].main) last--; let d = 0; for (let i = last; i >= 0; i = segs[i].par){ segs[i].end = d; d += segs[i].len; segs[i].d = d; } const total = d; segs.forEach(s => { if (s.main) return; const q = segs[s.par]; s.from = q.main ? q.end : q.from + q.len; }); segs.total = total; };
    const cloud = sprite(w, h, dpr, (c) => { c.fillStyle = K.paper; c.fillRect(0, 0, w, h); const R = rng(3);
      for (let i = 0; i < 260; i++){ const x = R() * w * 1.1 - w * .05, k = R(), y = h * (-.05 + (nar ? .23 : .19) * k * k) + h * .035 * noise(x / w * 6), r = h * (.05 + R() * .1), q = c.createRadialGradient(x, y - r * .2, r * .1, x, y, r); q.addColorStop(0, 'rgba(45,42,40,.13)'); q.addColorStop(.8, 'rgba(45,42,40,.1)'); q.addColorStop(1, 'rgba(45,42,40,0)'); c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(35,33,31,.05)'; for (let i = 0; i < 90; i++){ const x = R() * w; c.fillRect(x, h * .2, .8 + R() * 2, h * (.1 + R() * .45)); }
      for (let i = 0; i < 2600; i++){ c.fillStyle = R() < .5 ? 'rgba(255,255,255,.22)' : 'rgba(60,50,40,.07)'; c.fillRect(R() * w, R() * h, 1 + R() * 2.4, 1); } });
    const land = () => { g.fillStyle = K.ink; g.beginPath(); g.moveTo(-5, h + 5); g.lineTo(-5, gy + 6); g.bezierCurveTo(w * .2, gy - 8, w * .3, gy + 2, tx, gy); g.bezierCurveTo(w * .7, gy - 2, w * .8, gy + 12, w + 5, gy - 6); g.lineTo(w + 5, h + 5); g.fill();
      // 火の見やぐら
      const b = TH * .2, t = TH * .1, y1 = gy - TH * .74; g.strokeStyle = K.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(tx - b, gy + 3); g.lineTo(tx - t, y1); g.moveTo(tx + b, gy + 3); g.lineTo(tx + t, y1); g.stroke(); g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 4; i++){ const u = i / 4, v = (i + 1) / 4, X = (q) => lerp(b, t, q), Y = (q) => lerp(gy + 3, y1, q); g.moveTo(tx - X(u), Y(u)); g.lineTo(tx + X(v), Y(v)); g.moveTo(tx + X(u), Y(u)); g.lineTo(tx - X(v), Y(v)); g.moveTo(tx - X(v), Y(v)); g.lineTo(tx + X(v), Y(v)); } g.stroke();
      g.fillRect(tx - TH * .16, y1 - 1, TH * .32, 3); g.fillRect(tx - TH * .13, y1 - TH * .1, 1.4, TH * .1); g.fillRect(tx + TH * .13 - 1, y1 - TH * .1, 1.4, TH * .1); g.beginPath(); g.moveTo(tx - TH * .19, y1 - TH * .09); g.lineTo(tx, y1 - TH * .2); g.lineTo(tx + TH * .19, y1 - TH * .09); g.fill(); g.fillRect(tx - .8, gy - TH, 1.6, TH * .1);
      for (const [x, s] of nar ? [[.46, 1], [.89, 1.1], [.95, .8]] : [[.2, .8], [.235, 1.1], [.26, .7], [.545, 1.15], [.575, .8], [.62, .9]]){ const X = w * x, H = h * .055 * s; g.beginPath(); g.moveTo(X, gy - H); g.lineTo(X + H * .32, gy + 8); g.lineTo(X - H * .32, gy + 8); g.fill(); } };
    const path = (p, u = 1, rev) => { const n = p.length - 1, m = clamp(u) * n, at = (i) => rev ? p[n - i] : p[i]; g.beginPath(); g.moveTo(...at(0)); for (let i = 1; i <= Math.floor(m); i++) g.lineTo(...at(i)); const f = m - Math.floor(m); if (f > 0 && m < n){ const a = at(Math.floor(m)), b = at(Math.floor(m) + 1); g.lineTo(lerp(a[0], b[0], f), lerp(a[1], b[1], f)); } };
    // 1回分：下りる（DOWN秒）→ 迎える → つながる → 上る → 薄れる → 2回目
    const T1 = .5 + DOWN, TU = T1 - .42, T2 = T1 + .16, T3 = T2 + RUN + 1.05, T4 = T3 + .45;
    const scene = (t, q) => { g.lineCap = g.lineJoin = 'round';
      const wave = (t0) => (t - t0) / RUN * segs.total, W1 = wave(T2), W2 = wave(T4), off = 1 - sm(LOOP - 1.3, LOOP - .4, t);
      // 幹の光は、雲に届くまで太さを保ち、届いてから全体で薄れる
      const heat = (x, W, dk, trunk) => W < x ? 0 : trunk ? Math.exp(-(Math.min(W, segs.total) - x) / segs.total * .22 - Math.max(0, W - segs.total) / segs.total * dk) : Math.exp(-(W - x) / segs.total * dk);
      for (const s of segs){ const b = .5 + s.k / STEP * DOWN, u = (t - b) / .05; if (u <= 0) continue; const age = t - b, fresh = Math.exp(-age * 5);        // 一歩は素早く、次の一歩まで休む
        const x = s.main ? s.end : s.from, after = W1 > x ? Math.exp(-(W1 - x) / segs.total * .5) : 1;
        g.globalAlpha = off * (.25 + .75 * after) * lerp(s.main ? .8 : .5, 1, fresh); g.strokeStyle = fresh > .3 ? K.ink : K.grey; g.lineWidth = ((s.main ? 1.5 : 1.1 * s.wd + .3) + 2.2 * fresh) * q; path(s.p, u); g.stroke();
        if (fresh > .12 && t < T2){ const e = s.p[s.p.length - 1], a0 = Math.atan2(e[1] - s.p[4][1], e[0] - s.p[4][0]), R0 = segs.total / STEP; g.globalAlpha = fresh * .7; g.lineWidth = .8 * q; g.beginPath(); for (const [a, l] of s.hair){ g.moveTo(e[0], e[1]); g.lineTo(e[0] + Math.cos(a0 + a) * R0 * l, e[1] + Math.sin(a0 + a) * R0 * l); } g.stroke(); } }
      for (const s of strs){ const u = sm(TU, s.main ? T1 + .05 : T1 - .1, t); if (u <= 0) continue; g.globalAlpha = s.main ? off * lerp(1, .3, sm(T2 + RUN, T2 + RUN + .8, t)) : 1 - sm(T2, T2 + .5, t); g.strokeStyle = K.red; g.lineWidth = (s.main ? 2.4 : 1.6) * q; path(s.p, u * (s.main ? 1 : .9)); if (s.main || t < T2 + .5) g.stroke(); }
      // 帰りの光：地面から雲へ。通った所が太く朱くなり、枝へは分かれ目から下向きに流れこむ
      for (const pass of [0, 1]) { for (const s of [...segs, ...strs.slice(0, 1).map(q => ({ p:[...q.p].reverse(), main:true, end:-1, len:1, wd:1, str:1 }))]){ let I = 0, u = 1; const x = s.main ? s.end : s.from;
          for (const [W, A, k] of [[W1, 1, s.main ? 2.2 : 5], [W2, s.main ? .8 : 0, 2.4]]){ if (W <= x || !A) continue; const v = A * heat(x, W, k, s.main); if (v > I){ I = v; u = (W - x) / Math.max(4, s.len); } }
          I *= off; if (I < .03) continue; g.globalAlpha = clamp(I * 1.7); g.lineWidth = (s.main ? 3 + 11 * I : 1 + 6 * I * s.wd) * (pass ? .34 : 1) * lerp(1, q, .55); g.strokeStyle = pass ? K.core : K.red; if (pass && I < .3) continue; path(s.p, u, s.main && !s.str); g.stroke(); } }
      // 2回目は、同じ道を枝なしで一気に下りる
      if (t > T3 && t < T4){ const D = (1 - (t - T3) / (T4 - T3)) * segs.total; g.globalAlpha = 1; g.strokeStyle = K.ink; for (const s of segs) if (s.main && s.d > D){ g.lineWidth = (1.2 + 3.5 * Math.exp(-(s.d - D) / segs.total * 5)) * q; path(s.p, (s.d - D) / s.len); g.stroke(); } }
      g.globalAlpha = 1; land(); };
    grow(0); let cur = 0; fo = [tx, top + h * .06];
    // 拡大窓は、下りていく枝の先を追いかけ、最後は塔の先で待つ
    S.sim = (dt, time) => { const t = mod(time, LOOP), home = [tx, gy - TH - h * .055]; let a = home; if (t < TU || (t > LOOP - .5)) { const k = t > LOOP - .5 ? 0 : clamp(Math.ceil((t - .5) / DOWN * STEP), 0, STEP - 1); let q = null; for (const s of segs) if (s.main && s.k <= k) q = s; const e = q.p[q.p.length - 1]; a = [e[0], Math.min(e[1], home[1])]; } fo[0] = damp(fo[0], a[0], 7, dt); fo[1] = damp(fo[1], a[1], 7, dt); };
    S.frame = (dt, time) => { const t = mod(time, LOOP), n = Math.floor(time / LOOP) % 5; if (n !== cur) grow(cur = n);
      g.drawImage(cloud, 0, 0, w, h); scene(t, 1);
      // 丸い拡大窓：下りてきた枝と、塔から迎える線が出会う所
      // （枝が見えてから開き、薄れたら閉じる）
      const lens = sm(.62, .85, t) * sm(LOOP - .5, LOOP - .8, t);
      if (lens > .01){ const { x, y, z } = mg, r = mg.r * lens, [cx, cy] = fo, rr = r / z, a = Math.atan2(y - cy, x - cx), d = Math.hypot(x - cx, y - cy), o = Math.acos((rr - r) / d); g.strokeStyle = 'rgba(35,33,31,.55)'; g.lineWidth = 1; g.beginPath(); for (const s of [-1, 1]){ g.moveTo(cx + rr * Math.cos(a + s * o), cy + rr * Math.sin(a + s * o)); g.lineTo(x + r * Math.cos(a + s * o), y + r * Math.sin(a + s * o)); } g.moveTo(cx + rr, cy); g.arc(cx, cy, rr, 0, TAU); g.stroke();
      g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = '#f7f1e3'; g.fillRect(x - r, y - r, r * 2, r * 2); g.translate(x, y); g.scale(z, z); g.translate(-cx, -cy); scene(t, .62); g.restore(); g.strokeStyle = K.ink; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
      const s = t < .5 ? '' : t < TU ? '暗い枝が、探りながら下りる' : t < T1 + .05 ? '地面から、細い線が迎えに出る' : t < T2 ? 'つながった' : t < T2 + RUN + .35 ? '光は、地面から雲へ上る' : t < T3 ? '' : t < T4 ? '同じ道を、もう一度下りる' : t < T4 + RUN + .3 ? '2回目の光も、上へ' : '';
      if (s){ g.font = `900 ${w < 300 ? 14 : nar ? 16 : 20}px ${FONT}`; g.textBaseline = 'middle'; const W = g.measureText(s).width, X = nar ? 12 : 22, Y = nar ? 26 : 32; g.fillStyle = K.paper; g.fillRect(X - 6, Y - 16, W + 18, 32); g.fillStyle = K.ink; g.fillText(s, X + 3, Y + 1); } };
  }, { label:'雲から枝分かれしながら下りる暗い線と、塔から迎える線がつながり、朱色の光が地面から雲へ上る墨絵ふうの図', still:4.15, cls:'mx-c-weather-tall' }) });


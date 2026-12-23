
/* ---------- すき間を抜けて曲がる波（3D・石こうの浮き彫り） ---------- 波は格子で解く。壁の青い石が立っている所だけ、波を通さない */
items.push({ name:'すき間の波：せばめるほど、広がる', en:'Diffraction Through a Gap', h:460, wide:true, tags:['3D', '波の計算', '石こう', 'つまみ'],
  desc:'まっすぐな波が、青い石の壁へ向かって進みます。すき間が広いうちは、<b>波は帯のまままっすぐ抜け</b>、わきへは、低い波がもれるだけです。石が両側から立ち上がって、すき間が波1つ分より狭くなると、<b>同じ波が半円になって、壁のうしろまで回りこみます</b>。しぼったのに広がる、逆の結果になるところが見どころです。港の入口の波や、ドアのすき間から聞こえる声と同じしくみです。すき間は、つまみでも変えられます。「1か所から全体へ伝わる」動きの手本になります。',
  init:(el) => { let st = null, touched = false; const nar = el.clientWidth < 600, BW = nar ? .12 : .14, LAM = nar ? .42 : .49, NW = nar ? 6 : 7, lab = (n) => '波の長さの ' + (n * 2 * BW / LAM).toFixed(1) + '倍';
    const V = MX.view3(el, (S) => {
      const { T, scene } = S, say = caption(S.box, 'mx-s-wave-gap'), LX = nar ? 5 : 4.9, LZ = nar ? 3 : 7.2, XW = -LX / 2 + (nar ? 1.45 : 1.25), DX = nar ? .036 : .042, NX = Math.round((LX + 1.1) / DX), NZ = Math.round((LZ + 1.2) / DX), N = NX * NZ, X0 = -LX / 2 - .5, Z0 = -(NZ - 1) * DX / 2;
      const all = new T.Group(); all.rotation.y = -PI / 2; scene.add(all); S.floor.position.y = -.42;
      /* 波：高さ h と速さ v。隣との差で動く。はしと壁の手前だけ、吸い取って はね返りを消す */
      const h = new Float32Array(N), v = new Float32Array(N), old = new Float32Array(N), wall = new Uint8Array(NZ), dmp = new Float32Array(N), iw = Math.round((XW - X0) / DX), IS = 12, C = 1, CR = C / DX / 60, C2 = CR * CR, OM = TAU * C / LAM; let ph = 0;
      const base = new Float32Array(N); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++){ let e = Math.max(0, 1 - i / 11), r = Math.max(0, 1 - (NX - 1 - i) / 20); e = Math.max(e, r); if (i > iw + 3) e = Math.max(e, 1 - Math.min(j, NZ - 1 - j) / 20); base[j * NX + i] = 1 - .2 * e * e; }
      const NB = Math.ceil(LZ / BW / 2) * 2, blocks = [], blue = S.mat('#2a3fb0', .62), geo = new S.G.RBox(.2, .62, BW * .965, 3, .022); for (let k = 0; k < NB; k++){ const z = (k - NB / 2 + .5) * BW; blocks.push({ z, m:S.add(geo, blue, all), s:new MX.Spring(0, 1.7, .62) }); }
      let n = NW, front = 99, was = '', calm = 0, kept = false; const place = () => { let sig = ''; for (const b of blocks) sig += b.s.x > .3 ? 1 : 0; if (sig === was) return; was = sig; calm = .4; for (let j = 0; j < NZ; j++){ const z = Z0 + j * DX, k = Math.floor(z / BW + NB / 2); wall[j] = k < 0 || k >= NB || blocks[k].s.x > .3 ? 1 : 0; }
        dmp.set(base); for (let j = 0; j < NZ; j++) if (wall[j] && wall[Math.max(0, j - 4)] && wall[Math.min(NZ - 1, j + 4)]) for (let q = 1; q < 13; q++) dmp[j * NX + iw - q] *= 1 - .16 * (1 - q / 13); };
      const step = (dt) => { ph += OM * dt; calm = Math.max(0, calm - dt); const keep = calm > 0, NU = keep && kept ? .02 : 0; kept = keep; // 石が動いた直後だけ、細かいさざ波を消す
        const s = 2 * CR * Math.cos(ph) * 1.0; for (let j = 0; j < NZ; j++) h[j * NX + IS] += s;
        for (let j = 0; j < NZ; j++){ const o = j * NX, u = j ? -NX : 0, d = j < NZ - 1 ? NX : 0, W = wall[j]; for (let i = 1; i < NX - 1; i++){ if (W && (i === iw || i === iw + 1)) continue; const k = o + i, a = h[k], L = W && i === iw + 2 ? a : h[k - 1], R = W && i === iw - 1 ? a : h[k + 1]; const q = L + R + h[k + u] + h[k + d] - 4 * a; if (keep){ v[k] = (v[k] + C2 * q + NU * (q - old[k])) * dmp[k]; old[k] = q; } else v[k] = (v[k] + C2 * q) * dmp[k]; } }
        for (let k = 0; k < N; k++) h[k] += v[k]; for (let j = 0; j < NZ; j++) if (wall[j]) for (const i of [iw, iw + 1]) h[j * NX + i] = v[j * NX + i] = 0; };
      /* 石こうの板：上の面は波の高さ、横の面は切り口 */
      const AMP = .05, gx = Math.round(LX / DX), gz = Math.round(LZ / DX), i0 = Math.round((-LX / 2 - X0) / DX), j0 = Math.round((-LZ / 2 - Z0) / DX), VX = gx + 1, VZ = gz + 1, pos = new Float32Array(VX * VZ * 3), nor = new Float32Array(VX * VZ * 3), uv = new Float32Array(VX * VZ * 2), idx = new Uint32Array(gx * gz * 6);
      for (let j = 0; j < VZ; j++) for (let i = 0; i < VX; i++){ const k = j * VX + i; pos[k * 3] = -LX / 2 + i * DX; pos[k * 3 + 2] = -LZ / 2 + j * DX; uv[k * 2] = i * DX / 2; uv[k * 2 + 1] = j * DX / 2; } let q = 0; for (let j = 0; j < gz; j++) for (let i = 0; i < gx; i++){ const a = j * VX + i, b = a + VX; idx[q++] = a; idx[q++] = b; idx[q++] = a + 1; idx[q++] = a + 1; idx[q++] = b; idx[q++] = b + 1; }
      const top = new T.BufferGeometry(), pA = new T.BufferAttribute(pos, 3), nA = new T.BufferAttribute(nor, 3); top.setAttribute('position', pA); top.setAttribute('normal', nA); top.setAttribute('uv', new T.BufferAttribute(uv, 2)); top.setIndex(new T.BufferAttribute(idx, 1));
      const R = rng(5), gr = new T.CanvasTexture(sprite(512, 512, 1, (g) => { g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++){ const c = R() < .5 ? 60 : 190; g.fillStyle = `rgba(${c},${c},${c},${.05 + R() * .16})`; g.fillRect(R() * 512, R() * 512, 1 + R() * 2.4, 1 + R() * 2.4); } for (let i = 0; i < 70; i++){ g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(R() * 512, R() * 512, .6 + R() * 1.6, 0, TAU); g.fill(); } })); gr.wrapS = gr.wrapT = T.RepeatWrapping;
      const pl = new T.MeshStandardMaterial({ color:'#f1ebdf', roughness:.93, bumpMap:gr, bumpScale:.6 }), face = S.add(top, pl, all); face.frustumCulled = false;
      const rim = []; for (let i = 0; i < gx; i++) rim.push([i, 0, 0, -1]); for (let j = 0; j < gz; j++) rim.push([gx, j, 1, 0]); for (let i = gx; i > 0; i--) rim.push([i, gz, 0, 1]); for (let j = gz; j > 0; j--) rim.push([0, j, -1, 0]);
      const sp = new Float32Array(rim.length * 12), sn = new Float32Array(rim.length * 12), si = []; rim.forEach(([a, b, x, z], k) => { const e = [[a, b], [a + (z < 0 ? 1 : z > 0 ? -1 : 0), b + (x > 0 ? 1 : x < 0 ? -1 : 0)]]; e.forEach(([i, j], m) => { for (const y of [0, 1]){ const o = (k * 4 + m * 2 + y) * 3; sp[o] = -LX / 2 + i * DX; sp[o + 1] = y ? -.42 : 0; sp[o + 2] = -LZ / 2 + j * DX; sn[o] = x; sn[o + 2] = z; } }); const o = k * 4; si.push(o, o + 2, o + 1, o + 2, o + 3, o + 1); });
      const side = new T.BufferGeometry(), sA = new T.BufferAttribute(sp, 3); side.setAttribute('position', sA); side.setAttribute('normal', new T.BufferAttribute(sn, 3)); side.setIndex(si); const sk = S.add(side, new T.MeshStandardMaterial({ color:'#e2d9c8', roughness:.95 }), all); sk.frustumCulled = false;
      // 高さの付け方：小さい波も見えるように、低い所ほど持ち上げる
      let KR = 2.4; const H = new Float32Array(N), relief = () => { for (let j = j0 - 1; j <= j0 + VZ; j++) for (let k = j * NX + i0 - 1, e = k + VX + 2; k < e; k++){ const a = h[k]; H[k] = AMP * (1 + KR) * a / (Math.abs(a) + KR); } for (let j = 0; j < NZ; j++) if (wall[j]) for (const i of [iw, iw + 1]) H[j * NX + i] = i === iw ? H[j * NX + iw - 1] : H[j * NX + iw + 2];
        for (let j = 0; j < VZ; j++) for (let i = 0; i < VX; i++){ const g = (j + j0) * NX + i + i0, k = (j * VX + i) * 3, a = (H[g - 1] - H[g + 1]) / (2 * DX), b = (H[g - NX] - H[g + NX]) / (2 * DX), l = 1 / Math.sqrt(a * a + b * b + 1); pos[k + 1] = H[g]; nor[k] = a * l; nor[k + 1] = l; nor[k + 2] = b * l; } pA.needsUpdate = nA.needsUpdate = true;
        for (let k = 0; k < rim.length * 2; k++){ const o = k * 6; sp[o + 1] = H[Math.round((sp[o + 2] - Z0) / DX) * NX + Math.round((sp[o] - X0) / DX)]; } sA.needsUpdate = true; };
      /* 広がり具合：壁のうしろの「正面」と「わき」の波の大きさをくらべる */
      let eC = 1, eS = 0; const ix = iw + Math.round(1 / DX), jc = NZ >> 1, js = Math.round((1.28 - Z0) / DX), sense = (dt) => { let c = 0, s = 0; for (let q = 0; q < 18; q++){ c += h[jc * NX + ix + q] ** 2; s += h[js * NX + ix + q] ** 2; } eC = damp(eC, c, 3, dt); eS = damp(eS, s, 3, dt); };
      const auto = (t) => Math.round(track([[0, NW], [2, NW], [3.6, 1], [11.6, 1], [13.2, NW], [21, NW]], t % 21, ease.linear)), tgt = (b) => Math.abs(b.z) < n * BW ? 0 : 1;
      for (const b of blocks) b.s.x = b.s.to = tgt(b); place(); for (let i = 0; i < 460; i++) step(1 / 60);
      S.sim = (dt, t) => { n = touched ? st.n : auto(t); for (const b of blocks){ b.s.to = tgt(b); b.s.step(dt); } place(); step(dt); sense(dt); front = n * 2 * BW / LAM > 3.3 ? front + C * dt : 0; };
      S.frame = (dt) => { KR = damp(KR, lerp(.7, 2.4, sm(1.2, 3.3, n * 2 * BW / LAM)), 2.5, dt); relief(); for (const b of blocks) b.m.position.set(XW + DX / 2, lerp(-.45, -.09, b.s.x), b.z); if (!touched) follow(el, 0, n, lab(n)); const g = n * 2 * BW / LAM, r = Math.sqrt(eS / (eC + 1e-6));
        say((g < 1.2 ? (r > .3 && eC > .02 ? '半円になって、回りこむ' : '波1つ分より、せまい') : g < 3.3 ? (r > .3 ? 'また、開いていく' : 'すき間をせばめる') : front < (LX / 2 - XW) * .92 ? '帯が、弧を押し出していく' : '広いと、まっすぐ抜ける') + `<small>すき間は ${lab(n)}</small>`); };
      if (S.controls){ S.controls.minPolarAngle = .3; S.controls.maxPolarAngle = 1.2; }
    }, { cam:nar ? [0, 7.4, 6] : [0, 5.7, 6.3], target:nar ? [0, 0, -.12] : [0, -.1, .02], fov:nar ? 26 : 28, fit:nar ? .82 : 1.9, env:.24, sun:3.5, sunAt:nar ? [-2.6, 3, 6.2] : [-2.6, 3, 6.2], sunColor:0xfff1dc, shadow:5.2, floor:.4, exposure:.98, bg:'linear-gradient(#a8503a, #c97355 65%, #b8604a)', still:7.5, label:'白い石こうの板の上を波が進み、青い石の壁のせまいすき間を抜けて、半円に広がっていく' });
    st = MX.panel(el, [['n', 'すき間', 1, 10, 1, NW, lab]], () => { touched = true; }); return V; },
  recipe:[['板', '横7.2 × 奥4.9（スマホは横3 × 奥5）。波の長さは0.49（スマホ0.42）、1秒に1進む'], ['波の計算', '0.042 のますで、1秒に60回解く。板のはしと壁の手前では波を吸い取り、はね返りを消す'], ['壁', '幅0.14の石が52個（スマホ0.12の石が26個）。真ん中から外へ、順に沈む・立つ'], ['すき間', '21秒で1周。波の長さの 4.0倍（スマホ3.4倍）→ 1.6秒で 0.6倍 → 8秒そのまま → 1.6秒で元へ → 約10秒そのまま（まっすぐな帯が、板のはしまで届くのを待つ）'], ['高さ', 'せまい時は 1.7 × 高さ ÷（高さ＋0.7）で、小さい波を持ち上げて半円を見やすくする。広い時は 3.4 × 高さ ÷（高さ＋2.4）に変え、本当の高さの差に近づける'], ['光', '左手前の低い所から1つ。壁の影は、波が来る側へ落ちる。波の影で形を見せる'], ['色', '石こう #f1ebdf、石 #2a3fb0、背景 れんが色 #a8503a〜#c97355']],
  reduce:'半円が広がりきった1枚で止めます。つまみは使えます。',
  prompt:`「すき間をせばめるほど、波が大きく広がる」ことを、白い石こうの浮き彫りが動く three.js の見本で見せてください。
・白い石こう #f1ebdf の板（横7.2、奥4.9、厚さ0.42）を、れんが色の背景に置き、手前の高い所から見下ろす。つやは出さず、細かい粒と小さな穴だけ付ける。
・板の表面そのものが波になる。波は奥から手前へ、長さ0.49、1秒に1の速さで進む。絵や決まった式ではなく、0.042のますで「隣との高さの差で速さが変わる」計算を毎回する。板のはしでは波を吸い取る。
・奥から4分の1の所に、幅0.14の青い石 #2a3fb0 を横に52個並べて壁にする。石は板から出たり沈んだりし、立っている石だけが波を止める。
・時間（21秒で1周）：はじめは真ん中の14個が沈んでいて、すき間は波の長さの4倍。波は帯のまま、まっすぐ抜ける。2秒から、外側の石が2個ずつ順に立ち上がり、1.6秒ですき間は石2個分（波の長さの0.6倍）になる。抜けた波が半円になって、壁のうしろ全体へ広がる。ここが主役なので8秒見せる。最後に、内側から順に沈んで元に戻る。広い状態は10秒ほど続け、まっすぐな帯が前の半円を押し出して、板のはしまで届くのを見せる。
・すき間を抜けた波は弱くなるので、小さい波ほど高さを持ち上げて、半円がはっきり見えるようにする。広い時は持ち上げ方を弱め、まっすぐな帯と、わきへもれる低い波との差を見せる。
・光は、左手前の低い所から1つだけ。壁の影は、波が来る側へ落とす。波の山ごとに影ができて、形が分かるようにする。上からの明るい光は足さない。
・「すき間」のつまみを付ける。左上の文は、すき間の広さと、波がどこまで届いたかを計算して変える。弧が残っている間は「まっすぐ抜ける」と書かない。`,
  code:`// 高さ h と速さ v。隣との差で動かす。石が立っている所は通さない
for (const k of cells){
  if (blocked[k]) continue;
  const sum = around(k).reduce((a, n) => a + (blocked[n] ? h[k] : h[n]), 0);
  v[k] = (v[k] + c2 * (sum - 4 * h[k])) * absorb[k];   // absorb：はしだけ1より小さい
}
for (const k of cells) h[k] += v[k];
for (const z of rows) h[sourceX + z * W] += push * Math.cos(omega * t);  // 左の列をゆらす
relief[k] = 1.7 * h[k] / (Math.abs(h[k]) + .7);      // 小さい波を持ち上げる` });

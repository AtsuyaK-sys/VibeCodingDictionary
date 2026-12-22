/* 波・弦・信号の動き表現集 — 音を見せる
   音・声・響き・電波を、目で見える形にする。形も字幕も音も、同じ計算の値から決める（時刻では決めない）。
   音は「音を鳴らす」を押した時だけ、小さく鳴る。止めるボタン・画面の外・別のタブ・やり直しで止まり、AudioContext も閉じる。 */
(function(){
const { TAU, clamp, lerp, inv, damp, mod, ease, track, rng, noise, fbm } = MX, PI = Math.PI;
const FONT = '"Noto Sans JP", system-ui, sans-serif';
const items = [];
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const sprite = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * d)); c.height = Math.max(1, Math.ceil(h * d)); const g = c.getContext('2d'); g.scale(d, d); draw(g, c); return c; };
// 見出し1行。文は、計算した状態から決めて say() に渡す
const caption = (box, cls = '') => { const p = document.createElement('p'); p.className = 'mx-s-sound-cap ' + cls; box.append(p); let old = ''; return (s) => { if (s !== old) p.innerHTML = old = s; }; };
// 自動で動いている間、つまみの位置と数字を今の値に合わせる
const follow = (el, i, v, txt) => { const r = el.querySelectorAll('.mx-sl')[i]; if (!r) return; const a = r.children[1], b = r.children[2]; if (Math.abs(a.value - v) >= +a.step * .5) a.value = v; if (b.textContent !== txt) b.textContent = txt; };
/* 音のボタン。make(ac, out) で音を組み立て、毎コマ呼ぶ関数（なくてもよい）を返す。out の音量は小さく決めてある。
   返り値 A.tick() を S.frame から呼ぶ。A.end() は片付け。30秒たつと自分で止まる */
function sound(el, make, o = {}){
  let bar = el.querySelector('.mx-ctl'); if (!bar){ bar = document.createElement('div'); bar.className = 'mx-ctl'; el.append(bar); }
  const b = document.createElement('button'); b.type = 'button'; b.className = 'mx-s-sound-btn'; b.textContent = '音を鳴らす'; b.setAttribute('aria-pressed', 'false'); bar.prepend(b);
  let ac = null, out = null, run = null, tm = 0;
  const off = () => { clearTimeout(tm); if (!ac) return; const c = ac, g = out; ac = run = null; try{ g.gain.setTargetAtTime(0, c.currentTime, .03); }catch(e){} setTimeout(() => c.close().catch(() => {}), 180); b.textContent = '音を鳴らす'; b.setAttribute('aria-pressed', 'false'); };
  const on = () => { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); ac.resume().catch(() => {}); out = ac.createGain(); out.gain.value = 0; out.gain.setTargetAtTime(o.vol ?? .1, ac.currentTime, .05); const lim = ac.createDynamicsCompressor(); lim.threshold.value = -20; lim.ratio.value = 12; out.connect(lim).connect(ac.destination); run = make(ac, out) || null; b.textContent = '音を止める'; b.setAttribute('aria-pressed', 'true'); tm = setTimeout(off, 30000); };
  b.onclick = () => ac ? off() : on();
  const io = new IntersectionObserver(es => { if (!es[es.length - 1].isIntersecting) off(); }); io.observe(el); const hid = () => { if (document.hidden) off(); }; document.addEventListener('visibilitychange', hid);
  return { tick(){ if (run) run(ac.currentTime); }, on:() => !!ac, off, end(){ off(); io.disconnect(); document.removeEventListener('visibilitychange', hid); } };
}
// 近づけたい値へ、なめらかに動かす（プツッという音を防ぐ）
const to = (p, v, t, k = .02) => p.setTargetAtTime(v, t, k);
const osc = (ac, type, f, dest) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; const g = ac.createGain(); g.gain.value = 0; o.connect(g).connect(dest); o.start(); return { o, g }; };

/* ---------- 1. レコードの溝（3D） ---------- 溝の底の位置 = 左の音×(1,1)/√2 + 右の音×(1,−1)/√2。針は底に乗るだけ */
items.push({ name:'レコードの溝：左右の音が、谷の両側にいる', en:'Stereo Record Groove', h:460, wide:true, tags:['3D', 'レコード', '左右の音', '拡大'],
  desc:'レコードの溝を、髪の毛ほどの細さの世界まで拡大して、針のうしろから見た景色です。V字の谷の<b>左のかべに左の音、右のかべに右の音</b>がきざまれています。片方の音だけのとき、針は斜め45度に動きます。両方が同じ音なら、まっすぐ横へ。1本の針が、2つの音を同時に受け取っています。前へ進み続ける景色なので、音楽の画面の背景や、ものづくりの紹介に向きます。',
  init:(el) => { let A; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, V = 2.5, LP = 40, D = .92, P = 2.72, Q = Math.SQRT1_2, NZ = 190, Z0 = 2.6, Z1 = -17, G = [-2, -1, 0, 1, 2];
    if (nar){ S.cam.position.set(0, 3.5, 4.9); S.cam.fov = 46; S.cam.lookAt(0, -.75, -1.6); S.cam.updateProjectionMatrix(); }
    // 音：道のり s（針の進んだ長さ）の関数。左だけ → 右だけ → 同じ音 → べつべつの音、で1周（LP）
    const K = TAU / LP, bump = (s, a, b) => sm(a, a + 1.6, s) * (1 - sm(b - 1.6, b, s));
    const eL = (s) => { s = mod(s, LP); return Math.max(bump(s, -1, 9), bump(s, 19.4, 28.4), bump(s, 29.4, 39.4)); }, eR = (s) => { s = mod(s, LP); return Math.max(bump(s, 9.6, 18.8), bump(s, 19.4, 28.4), bump(s, 29.4, 39.4)); };
    const wv = (s) => .30 * Math.sin(K * 27 * s) + .07 * Math.sin(K * 54 * s + .6), wd = (s) => .24 * Math.sin(K * 16 * s + 1) + .13 * Math.sin(K * 41 * s), duo = (s) => sm(28.6, 29.4, mod(s, LP));
    const L = (s) => eL(s) * wv(s), R = (s) => { const k = duo(s); return eR(s) * (k ? lerp(wv(s), wd(s), k) : wv(s)); };
    const nb = (g, s) => [.2 * noise(s * .62 + g * 31, 3) + .1 * noise(s * 1.9 + g * 7, 9), .2 * noise(s * .7 + g * 17, 5) + .1 * noise(s * 1.7 + g * 5, 2)];   // となりの溝
    // 面：溝ごとに、断面の点を並べた帯。左のかべと右のかべは頂点を分けて、底の折れ目をくっきりさせる
    const NX = 9, mats = new T.MeshPhysicalMaterial({ color:0xffffff, vertexColors:true, roughness:.34, metalness:0, clearcoat:.6, clearcoatRoughness:.28 });
    const strip = (g) => { const n = NZ * NX, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = []; for (let i = 0; i < NZ - 1; i++) for (const j of [0, 1, 2, 4, 5, 6, 7]){ const a = i * NX + j, b = a + NX; idx.push(a, a + 1, b, a + 1, b + 1, b); } const geo = new T.BufferGeometry(); for (const [k, a] of [['position', pos], ['normal', nor], ['color', col]]) geo.setAttribute(k, new T.BufferAttribute(a, 3)); geo.setIndex(idx); const m = new T.Mesh(geo, mats); m.frustumCulled = false; m.receiveShadow = m.castShadow = true; S.scene.add(m); return { g, pos, nor, col, geo, edge:new Float32Array(NZ * 2) }; };
    const ST = G.map(strip), zs = Float32Array.from({ length:NZ }, (_, i) => { const u = i / (NZ - 1); return lerp(Z0, Z1, u * (.42 + .58 * u)); });
    const cL = [1.0, .30, .10], cR = [.10, .62, .95], base = [.030, .029, .033];
    const tip = (g, s) => { let l, r; if (g === 0){ l = L(s); r = R(s); } else [l, r] = nb(g, s); return [l, r]; };
    const build = (s0) => { // 溝の左ふち・右ふちを出してから、面を張る
      const rows = ST.map(st => { const o = []; for (let i = 0; i < NZ; i++){ const s = s0 - zs[i], [l, r] = tip(st.g, s); let dl = 0, dr = 0; if (st.g === 0){ dl = (L(s + .02) - l) / .02; dr = (R(s + .02) - r) / .02; } o.push([st.g * P + (l + r) * Q, -D + (l - r) * Q, dl, dr, l, r]); } if (st.g) for (let i = 0; i < NZ; i++){ const a = Math.max(0, i - 1), b = Math.min(NZ - 1, i + 1), q = 1 / (zs[a] - zs[b]); o[i][2] = (o[b][4] - o[a][4]) * q; o[i][3] = (o[b][5] - o[a][5]) * q; } return o; });
      ST.forEach((st, q) => { const { pos, nor, col } = st; for (let i = 0; i < NZ; i++){ const [cx, cy, dl, dr, l, r] = rows[q][i], z = zs[i], dep = -cy, xl = cx - dep, xr = cx + dep, hm = P * .5, right = q < 4 ? rows[q + 1][i][0] + rows[q + 1][i][1] : xr + 6, land = (xr + right) / 2, left = q ? (rows[q - 1][i][0] - rows[q - 1][i][1] + xl) / 2 : xl - 6;
          // かべの向き：左のかべは l だけ、右のかべは r だけで傾く（√2 は 45度の分）
          const a = dl * 1, b = dr * 1, nl = Math.hypot(1, 1, a * Math.SQRT2), nr = Math.hypot(1, 1, b * Math.SQRT2), f = [[left, 0, 0], [xl - .05, 0, 0], [xl + .03, -.03, 1], [lerp(xl, cx, .55), lerp(0, cy, .55), 2], [cx - .02, cy + .02, 2], [cx + .02, cy + .02, 3], [lerp(xr, cx, .55), lerp(0, cy, .55), 3], [xr - .03, -.03, 4], [xr + .05, 0, 0]];
          for (let j = 0; j < NX; j++){ const o = (i * NX + j) * 3, [x, y, k] = f[j]; pos[o] = x; pos[o + 1] = y; pos[o + 2] = z; let nx = 0, ny = 1, nz = 0; if (k === 1 || k === 2){ nx = 1 / nl; ny = 1 / nl; nz = a * Math.SQRT2 / nl; } else if (k >= 3){ nx = -1 / nr; ny = 1 / nr; nz = -b * Math.SQRT2 / nr; } if (k === 1 || k === 4){ ny += 1; const m = Math.hypot(nx, ny, nz); nx /= m; ny /= m; nz /= m; }
            nor[o] = nx; nor[o + 1] = ny; nor[o + 2] = nz; const on = q === 2 ? (k === 1 || k === 2 ? eL(s0 - z) : k >= 3 ? eR(s0 - z) : 0) : 0, c = k === 1 || k === 2 ? cL : cR, amt = on * (.2 + .42 * clamp(Math.abs(k <= 2 ? l : r) * 2.6)); for (let e = 0; e < 3; e++) col[o + e] = base[e] + c[e] * amt; } }
        for (const k of ['position', 'normal', 'color']) st.geo.attributes[k].needsUpdate = true; }); };
    S.scene.fog = new T.Fog('#0d0b0e', 7, 17); S.scene.background = new T.Color('#0d0b0e');
    // 光：左うしろの電球色と、右の奥の青白い光
    const l1 = new T.DirectionalLight('#ffb36b', 2.6); l1.position.set(-5, 3.6, -7.5); S.scene.add(l1); const l2 = new T.DirectionalLight('#8fc4ff', 2.6); l2.position.set(7, 2.6, -5); S.scene.add(l2);
    // 針：先が丸いダイヤの円すいと、金属の管
    const r0 = .30, st = S.group(), dia = new T.MeshBasicMaterial({ vertexColors:true });
    const pf = []; for (let i = 0; i <= 10; i++){ const a = -PI / 2 + i / 10 * (PI / 2 - .42); pf.push(new T.Vector2(Math.max(.0001, Math.cos(a) * r0), Math.sin(a) * r0)); } pf.push(new T.Vector2(.27, .62), new T.Vector2(.27, .74)); const cg = new T.LatheGeometry(pf, 12).toNonIndexed(), cn = cg.attributes.position.count, cc = new Float32Array(cn * 3), gem = ['#dfe6e8', '#8fb0c4', '#d9b98a', '#5e7f95', '#c6d6dc', '#a98555'].map(c => new T.Color(c)); for (let i = 0; i < cn; i++){ const q = Math.floor(i / 6), k = gem[(q % 11 * 5 + (q / 11 | 0) * 3 + (q % 11 > 9 ? 1 : 0)) % 6]; cc.set([k.r, k.g, k.b], i * 3); } cg.setAttribute('color', new T.BufferAttribute(cc, 3)); const cone = S.add(cg, dia, st);
    const arm = S.cyl(.1, 6.4, S.mat('#c9ccd0', .28, .95), 32, st); arm.position.set(0, 1.76, -2.95); arm.rotation.x = -PI / 2 + .3; const cup = S.cyl(.26, .2, S.mat('#8f9297', .35, .9), 32, st); cup.position.set(0, .84, 0);
    if (nar) S.cam.setViewOffset(w, h, 0, 62, w, h);   // スマホ：図の分だけ、絵を上げる
    const say = caption(S.box, 'mx-s-sound-lt'), tr = []; let x = 0, y = 0, s0 = 0;
    
    S.sim = (dt, t) => { s0 = t * V + 1.2; const l = L(s0), r = R(s0); x = (l + r) * Q; y = (l - r) * Q; tr.push([l, r]); if (tr.length > 70) tr.shift(); };
    S.frame = (dt, t) => { build(s0); st.position.set(x, -D + y + r0 * Math.SQRT2, 0); st.rotation.z = -x * .22; st.rotation.x = -y * .12;
      const a = eL(s0), b = eR(s0), m = mod(s0, LP), d = duo(s0); say(a < .25 && b < .25 ? '針の下の溝は、まっすぐ<small>ここには、音がきざまれていない</small>' : b < .4 ? '左の音だけ：左のかべがうねる<small>針は、斜め45度に動く</small>' : a < .4 ? '右の音だけ：右のかべがうねる<small>針は、反対の斜め45度に動く</small>' : d < .5 ? '左右が同じ音：谷ごと横へうねる<small>針は、まっすぐ横に動く</small>' : '左右がべつの音：両側がちがう形<small>それでも、針は1本だけ</small>'); if (A) A.tick(); };
    // 右下：溝の切り口と、針の動いた跡
    S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); const bw = nar ? 128 : 190, bh = nar ? 118 : 168, x0 = w - bw - (nar ? 10 : 18), y0 = h - bh - (nar ? 10 : 18), u = nar ? 46 : 70, cx = x0 + bw / 2, cy = y0 + bh - (nar ? 26 : 34); const gr = c.createLinearGradient(0, 0, 0, 96); gr.addColorStop(0, 'rgba(10,8,11,.86)'); gr.addColorStop(.55, 'rgba(10,8,11,.6)'); gr.addColorStop(1, 'rgba(10,8,11,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, 96); c.fillStyle = '#f1e6d2'; c.fillRect(x0, y0, bw, bh); c.save(); c.beginPath(); c.rect(x0, y0, bw, bh); c.clip();
      const X = cx + x * u, Y = cy - y * u, dep = (D - y) * u, on = (e, col) => { c.strokeStyle = col; c.lineWidth = 3 + 3 * e; }; c.fillStyle = '#17141a'; c.beginPath(); c.moveTo(x0, Y - dep); c.lineTo(X - dep, Y - dep); c.lineTo(X, Y); c.lineTo(X + dep, Y - dep); c.lineTo(x0 + bw, Y - dep); c.lineTo(x0 + bw, y0 + bh); c.lineTo(x0, y0 + bh); c.fill();
      c.lineCap = 'round'; on(eL(s0), '#e2491b'); c.beginPath(); c.moveTo(X - dep, Y - dep); c.lineTo(X, Y); c.stroke(); on(eR(s0), '#1d84c9'); c.beginPath(); c.moveTo(X + dep, Y - dep); c.lineTo(X, Y); c.stroke();
      const ry = r0 * Math.SQRT2 * u; c.fillStyle = '#fff'; c.strokeStyle = '#17141a'; c.lineWidth = 2; c.beginPath(); c.arc(X, Y - ry, r0 * u, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#8a6a00'; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); tr.forEach(([l, r]) => c.lineTo(cx + (l + r) * Q * u, cy - (l - r) * Q * u - ry)); c.stroke(); c.fillStyle = '#17141a'; c.beginPath(); c.arc(X, Y - ry, 3.5, 0, TAU); c.fill(); c.restore();
      c.font = `700 12px ${FONT}`; c.textBaseline = 'top'; c.fillStyle = '#a5310c'; c.textAlign = 'left'; c.fillText('左', x0 + 8, y0 + 6); c.fillStyle = '#0f5f96'; c.textAlign = 'right'; c.fillText('右', x0 + bw - 8, y0 + 6); c.fillStyle = '#241a14'; c.textAlign = 'center'; c.fillText('切り口', cx, y0 + 6); c.restore(); };
    S.now = () => ({ l:eL(s0), r:eR(s0), d:duo(s0) }); el._S = S;
  }, { cam:[.5, 2.75, 3.9], target:[.32, -.62, -1.2], fov:36, env:.16, sun:1.1, sunColor:'#ffd9b0', sunAt:[-3, 6, -2], shadow:7, orbit:false, fit:1.5, still:2.2, bg:'#0d0b0e', label:'レコードの溝を拡大した谷。左のかべだけがうねり、針が斜めに動いている', cls:'mx-s-sound-tall' });
    A = sound(el, (ac, out) => { const pan = (p) => { const n = ac.createStereoPanner(); n.pan.value = p; n.connect(out); return n; }, pl = pan(-1), pr = pan(1), a = [osc(ac, 'triangle', 262, pl), osc(ac, 'sine', 524, pl)], b = [osc(ac, 'triangle', 262, pr), osc(ac, 'sine', 524, pr)], c = osc(ac, 'triangle', 196, pr); return (t) => { const n = el._S.now(); to(a[0].g.gain, n.l * .7, t); to(a[1].g.gain, n.l * .15, t); to(b[0].g.gain, n.r * .7 * (1 - n.d), t); to(b[1].g.gain, n.r * .15 * (1 - n.d), t); to(c.g.gain, n.r * n.d * .8, t); }; }, { vol:.12 });
    return () => { A.end(); off(); delete el._S; }; },
  recipe:[['進む速さ', '1秒に2.5（谷の幅は約1.8）。本物のLPは1秒に約51cm進むので、約7千分の1の速さ'], ['溝の形', '90度に開いたV字。深さ0.92、となりの溝まで2.72。うねりの大きさは最大0.37（目に見えるように大きくした）'], ['針の動き', '左の音は（1, 1）÷√2、右の音は（1, −1）÷√2 の向き。2つを足した所に、丸い先（半径0.30）が乗る'], ['順番', '左だけ → 右だけ → 同じ音 → べつべつの音。16秒で1周し、区切りの溝はまっすぐ'], ['色と光', '黒 #0d0b0e・左のかべ 赤だいだい・右のかべ 青緑。左の奥から電球色 #ffb36b、右の奥から青白 #8fc4ff の光']],
  reduce:'左のかべだけがうねり、針が斜めに上がった1枚で止めます。',
  prompt:`レコードの溝を大きく拡大し、針のうしろから谷を見下ろして進む景色を、three.js の3Dで作ってください。画面の下に、溝の切り口の図も出します。
・舞台：つやのある黒い塩化ビニールの面（#0d0b0e の暗がり）に、V字の溝が奥へ何本も並ぶ。左の奥から電球色 #ffb36b、右の奥から青白い #8fc4ff の光を低く当て、かべのうねりに長い光の筋を出す。
・溝の計算：谷の底の位置 =（左の音＋右の音）÷√2 だけ横、（左の音−右の音）÷√2 だけ縦。底から左右へ45度で面を立て、レコードの表面の高さで切る。こうすると、左の音は左のかべだけ、右の音は右のかべだけをうねらせる。
・主役の溝は、左のかべを赤だいだい、右のかべを青緑に。音がある所だけ色が付き、音のない所は黒いまま。となりの溝はなめらかな乱れで作る。
・針：先が丸い淡い色のダイヤと、奥へのびる銀の管。丸い先が両方のかべに触れた高さに置き、底の動きにそのまま従わせる。溝は1秒に2.5（谷の幅の1.4倍）の速さで手前へ流れる。
・順番：左の音だけ（針は斜め45度）→ 右の音だけ（反対の斜め）→ 左右が同じ音（真横）→ べつべつの音。16秒で1周。間に、音のないまっすぐな溝をはさむ。字幕は、その場所の左右の音の大きさから決める。
・右下の生成りの四角に、溝の切り口・針の丸い先・ここ1秒ほどの動きの跡を描く。
・「音を鳴らす」ボタンを押した時だけ、同じ左右の音の大きさで、左右に分けた小さな音を鳴らす。もう一度押すと止め、AudioContext を閉じる。`,
  code:`// l, r：左の音と右の音（針の真下の値）。底は2つの足し算で決まる
const x = (l + r) * Math.SQRT1_2;           // 同じ音なら、横だけに動く
const y = (l - r) * Math.SQRT1_2 - depth;   // ちがう分だけ、上下に動く
// 溝の断面：底から左右へ45度。上の面（高さ0）で切る
const leftEdge  = x - (0 - y), rightEdge = x + (0 - y);
// 丸い先（半径 rad）が、両方のかべに触れる高さ
needle.position.set(x, y + rad * Math.SQRT2, 0);` });

/* ---------- 2. うぐいすの声を筆で書く（2D・墨） ---------- 縦＝音の高さ、横＝時間。筆の位置・太さ・かすれを、声の高さと強さから決める */
items.push({ name:'うぐいすの声を、筆が書く', en:'Birdsong as Brushwork', h:440, wide:true, tags:['2D', '墨と和紙', '鳥の声', 'ためて放す'],
  desc:'「ホーホケキョ」の<b>音の高さを、筆の上下</b>にしました。「ホー」は高さの変わらない長い口笛なので、まっすぐな横線。ため切ったところで「ホケキョ」が一気に跳ね上がり、折れて、はらいになります。線の太さは声の強さです。次の歌では「ホ・ホ・ホ」と短く切るので、点が並びます。静かな場面の背景、和の店や旅の紹介、音声の波形の代わりに使えます。',
  init:(el) => { let A; const off = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, SW = nar ? 430 : 1080, X0 = nar ? w * .62 : w * .66, yOf = (f) => lerp(h * .9, h * (nar ? .27 : .3), Math.log(f / 650) / Math.log(5600 / 650)), U = nar ? .62 : 1;
    // 声：[秒, 高さHz, 強さ0〜1]。強さ0で筆が紙から離れる。本物の歌の形（変わらない部分→折れ曲がる部分）をもとにした自作
    const H = { d:9.2, k:[[.3, 1500, 0], [.4, 1500, .5], [.62, 1500, .36], [1.4, 1500, .42], [2.6, 1505, .74], [3.3, 1500, 1], [3.5, 1500, .5], [3.6, 1500, 0], [4.0, 2250, 0], [4.08, 2250, .7], [4.36, 3000, .9], [4.55, 2700, .35], [4.62, 2700, 0], [4.78, 3500, 0], [4.84, 3500, .8], [5.05, 5000, 1], [5.28, 2300, .85], [5.42, 1750, .3], [5.48, 1700, 0], [5.6, 2900, 0], [5.68, 2900, .8], [5.9, 4100, 1], [6.25, 1500, .9], [6.7, 800, .45], [7.0, 730, 0]], w:[[1.9, 'ホー', 1500, 1], [4.2, 'ホ', 2250, 1], [5.06, 'ケ', 5000, -1], [6.1, 'キョ', 3500, -1.4]] };
    const Lo = { d:8.4, k:[[.3, 1050, 0], [.38, 1050, .5], [.72, 1050, .7], [.8, 1050, 0], [1.1, 1050, 0], [1.18, 1050, .6], [1.52, 1050, .8], [1.6, 1050, 0], [1.9, 1050, 0], [1.98, 1050, .7], [2.32, 1050, .9], [2.4, 1050, 0], [2.7, 1050, 0], [2.78, 1050, .8], [3.12, 1050, 1], [3.2, 1050, 0], [3.7, 1700, 0], [3.78, 1700, .7], [4.05, 2300, .9], [4.24, 1900, .4], [4.3, 1900, 0], [4.42, 2700, 0], [4.48, 2700, .8], [4.68, 3700, 1], [4.92, 1900, .8], [5.05, 1450, .3], [5.1, 1420, 0], [5.24, 2300, 0], [5.32, 2300, .8], [5.54, 3200, 1], [5.88, 1250, .9], [6.3, 780, .45], [6.6, 720, 0]], w:[[.55, 'ホ', 1050, 1], [1.35, 'ホ', 1050, 1], [2.15, 'ホ', 1050, 1], [2.95, 'ホ', 1050, 1], [3.95, 'ホ', 2300, -1], [4.7, 'ケ', 3700, -1], [5.75, 'キョ', 2900, -1.4]] };
    const songs = [H, Lo], at = (q, t) => { const k = q.k; if (t <= k[0][0]) return [k[0][1], 0]; for (let i = 1; i < k.length; i++) if (t <= k[i][0]){ const a = k[i - 1], b = k[i], u = (t - a[0]) / (b[0] - a[0]), e = b[2] === 0 && a[2] === 0 ? ease.inOutCubic(u) : lerp(u, ease.inOutSine(u), .75); return [a[1] * Math.pow(b[1] / a[1], e), lerp(a[2], b[2], u)]; } return [k[k.length - 1][1], 0]; };
    // 横の進み：歌のあいだ一定の速さ。紙が左へ流れ、筆は同じあたりで書く
    const VX = SW / 9.2;
    const paper = sprite(w, h, dpr, (c) => { c.fillStyle = '#efe5cf'; c.fillRect(0, 0, w, h); const R = rng(8); for (let i = 0; i < w * h / 260; i++){ const x = R() * w, y = R() * h, a = R() * TAU, l = 6 + R() * 22; c.strokeStyle = R() < .6 ? `rgba(255,252,240,${.12 + R() * .3})` : `rgba(140,112,66,${.05 + R() * .12})`; c.lineWidth = .4 + R() * .8; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 + R() * 6 - 3, y + Math.sin(a) * l * .5 + R() * 6 - 3, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } });
    const edge = sprite(w, h, 1, (c) => { const q = c.createLinearGradient(0, 0, nar ? 80 : 130, 0); q.addColorStop(0, 'rgba(239,229,207,1)'); q.addColorStop(.6, 'rgba(239,229,207,.94)'); q.addColorStop(1, 'rgba(239,229,207,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); });
    // 高さの目安の線（1・2・4kHz）
    const guide = [1000, 2000, 4000];
    // 墨：1曲ごとに1枚の透明な紙に書きためる
    const mk = () => { const c = document.createElement('canvas'), W = SW * 1.02; c.width = Math.ceil(W * dpr); c.height = Math.ceil(h * dpr); const q = c.getContext('2d'); q.scale(dpr, dpr); return { c, q, W, i:-1 }; }, sheets = [mk(), mk(), mk()];
    const NB = nar ? 30 : 46, R0 = rng(21), bri = [...Array(NB)].map((_, i) => ({ o:(i + .5) / NB * 2 - 1 + (R0() - .5) * .05, ink:.35 + R0() * .75, w:.6 + R0() * .9, s:R0() * 100 }));
    let n = 0, ts = 0, bx = 0, by = h * .5, vx = 0, vy = 0, last = null, press = 0, lift = 1, load = 1, F = 1500, P = 0, moved = 0, tilt = 0;
    const put = (sh, a, b, sp) => { const q = sh.q, dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1e-6, wa = a.w, wb = b.w; q.lineCap = 'round';
      // にじみ：うすい太い線を先に
      sh.bl = (sh.bl || 0) + l; if (sh.bl > wb * .3){ sh.bl = 0; q.fillStyle = 'rgba(60,52,48,.05)'; q.beginPath(); q.arc(b.x, b.y, wb * .5 + 5 * U, 0, TAU); q.fill(); q.beginPath(); q.arc(b.x, b.y, wb * .5 + 2 * U, 0, TAU); q.fill(); }
      const dry = clamp((sp - 150 * U) / (700 * U)) * .62 + (1 - load) * .75; // 速いほど・墨が減るほど、かすれる
      q.strokeStyle = `rgba(20,17,18,${.75 * clamp(1 - dry * 1.9)})`; q.lineWidth = wb * .8; q.beginPath(); q.moveTo(a.x, a.y); q.lineTo(b.x, b.y); q.stroke();
      for (const z of bri){ const ink = z.ink - dry * (.55 + .5 * noise(z.s, sh.len * .011 / U) + .25 * noise(z.s * 3, sh.len * .05 / U)) ; if (ink < .06) continue; const c = Math.sqrt(1 - z.o * z.o * .82); q.strokeStyle = `rgba(20,17,18,${clamp(.25 + ink * .8)})`; q.lineWidth = Math.max(.5, wb / NB * 1.75 * z.w * c); const [ax, ay] = [a.nx, a.ny], [cx, cy] = [b.nx, b.ny]; q.beginPath(); q.moveTo(a.x + ax * z.o * wa * .5, a.y + ay * z.o * wa * .5); q.lineTo(b.x + cx * z.o * wb * .5, b.y + cy * z.o * wb * .5); q.stroke(); }
      sh.len = (sh.len || 0) + l; };
    const step = (dt) => { ts += dt; let q = songs[n % 2]; if (ts >= q.d){ ts -= q.d; n++; q = songs[n % 2]; last = null; load = 1; } const sh = sheets[n % 3]; if (sh.i !== n){ sh.i = n; sh.len = 0; sh.q.clearRect(0, 0, sh.W, h); } const [f, p] = at(q, ts); F = f; P = p; const x = ts * VX + 8, y = yOf(f), pw = p * (nar ? 23 : 44) + (p > 0 ? 1.2 : 0); vx = VX; const oy = by; by = y; vy = lerp(vy, (y - oy) / dt, .35); bx = x; press = damp(press, p, 30, dt); lift = damp(lift, p > 0 ? 0 : 1, 14, dt); moved = Math.hypot(VX, vy);
      if (p > 0){ load = Math.max(.2, load - dt * .2); const a = Math.atan2(vy, VX * 1.0), want = a * .62 + PI / 2 + .25, t = (last && last.a != null) ? lerp(last.a, want, .3) : want, b = { x, y, w:pw, nx:Math.cos(t), ny:Math.sin(t), a:t }; if (last) put(sh, last, b, moved); else { sh.q.fillStyle = 'rgba(20,17,18,.9)'; } last = b; } else { last = null; load = Math.min(1, load + dt * .5); } };
    n = 1; for (let i = 0; i < Lo.d * 120 && n < 2; i++) step(1 / 120); ts = 0; for (let i = 0; i < 180; i++) step(1 / 120); const ON = songs.map(q => { let u = 0; while (at(q, u)[1] <= 0 && u < 3) u += .01; return u; });   // 1枚目から、前の歌の跡がある
    S.sim = (dt) => { step(dt / 2); step(dt / 2); };
    const say = caption(S.box, ''), wash = '#b4402a';
    const songX = (k) => { let x = 0; if (k < n) for (let i = k; i < n; i++) x -= songs[i % 2].d * VX; return x; };
    S.frame = (dt, t) => { g.drawImage(paper, 0, 0, w, h);
      const cam = X0 - ts * VX; g.textBaseline = 'middle';
      for (const f of guide){ const y = Math.round(yOf(f)) + .5; g.strokeStyle = 'rgba(180,64,42,.32)'; g.lineWidth = 1; g.beginPath(); g.moveTo(nar ? 62 : 84, y); g.lineTo(w, y); g.stroke(); }
      for (let k = Math.max(0, n - 2); k <= n; k++){ const sh = sheets[k % 3]; if (sh.i !== k) continue; const x = cam + songX(k); if (x + sh.W < 0) continue; g.drawImage(sh.c, x, 0, sh.W, h); const q = songs[k % 2]; g.fillStyle = '#8c2f1d'; g.textAlign = 'center'; for (const [tm, s, f, d] of q.w){ const a = k < n ? 1 : sm(tm, tm + .35, ts); if (a <= 0) continue; g.globalAlpha = a; g.font = `900 ${nar ? 15 : 19}px "Hiragino Mincho ProN", "Yu Mincho", serif`; const yy = yOf(f) + d * (nar ? 26 : 38); g.fillText(s, x + tm * VX + 8, yy); } g.globalAlpha = 1; }
      g.drawImage(edge, 0, 0, w, h); g.font = `700 12px ${FONT}`; g.textAlign = 'left'; g.fillStyle = '#8c2f1d'; for (const f of guide) g.fillText(f / 1000 + 'kHz', nar ? 14 : 24, yOf(f));
      brush(cam + bx, by); say(ts < ON[n % 2] + .25 ? '次の歌の前に、間を置く<small>縦は音の高さ、太さは声の強さ</small>' : P > 0 && F > 1560 ? '「ホケキョ」：高さが一気に折れる<small>縦は音の高さ、太さは声の強さ</small>' : ts < 3.75 && n % 2 === 0 ? '「ホー」：高さが変わらない口笛<small>縦は音の高さ、太さは声の強さ</small>' : n % 2 && ts < 3.3 ? '「ホ・ホ・ホ」：同じ高さで短く切る<small>縦は音の高さ、太さは声の強さ</small>' : P > 0 || ts < 6.6 ? '「ホケキョ」：高さが一気に折れる<small>縦は音の高さ、太さは声の強さ</small>' : '次の歌の前に、間を置く<small>縦は音の高さ、太さは声の強さ</small>'); if (A) A.tick(); };
    // 筆：竹の軸は少し遅れて傾く。穂は、押すほど太く、動く向きと反対へしなる
    let ax = 0, ay = 0; const shade = sprite(120, 36, 1, (c) => { c.scale(1, .3); const q = c.createRadialGradient(60, 60, 0, 60, 60, 60); q.addColorStop(0, 'rgba(66,50,28,.6)'); q.addColorStop(.5, 'rgba(66,50,28,.28)'); q.addColorStop(1, 'rgba(66,50,28,0)'); c.fillStyle = q; c.fillRect(0, 0, 120, 120); });
    const brush = (x, y) => { const e = nar ? .62 : 1, up = lift * 26 * e, lx = clamp(-vx / 260 - .1, -.6, 0), ly = clamp(-vy / 900, -.5, .5); ax = lerp(ax, lx, .2); ay = lerp(ay, ly, .2); const tx = x + 2, ty = y - up, hx = tx + (46 + ax * -10 ) * e, hy = ty - (86 - ay * 40 - press * 16) * e, dx = hx - tx, dy = hy - ty, ang = Math.atan2(-90, 50 - ay * 40);
      // 影
      { const q = 1 + up / 30, sw = 46 * e * q; g.save(); g.globalAlpha = .5 / q; g.translate(tx + 30 * e + up * .7, ty + 8 * e + up * .9); g.rotate(-.42); g.drawImage(shade, -sw, -sw * .3, sw * 2, sw * .6); g.restore(); }
      const ux = Math.cos(ang), uy = Math.sin(ang), px = -uy, py = ux, W = (15 + press * 7) * e;
      // 穂
      g.fillStyle = '#17130f'; g.beginPath(); g.moveTo(hx + px * 11 * e, hy + py * 11 * e); g.bezierCurveTo(hx + px * W * 1.2 - ux * 34 * e, hy + py * W * 1.2 - uy * 34 * e, tx + px * W * .7 + ux * 16 * e, ty + py * W * .7 + uy * 16 * e, tx - press * 9 * e, ty + 1); g.bezierCurveTo(tx - px * W * .7 + ux * 18 * e, ty - py * W * .7 + uy * 18 * e, hx - px * W * 1.2 - ux * 34 * e, hy - py * W * 1.2 - uy * 34 * e, hx - px * 11 * e, hy - py * 11 * e); g.fill();
      g.strokeStyle = 'rgba(150,132,110,.5)'; g.lineWidth = 1; for (let i = -2; i <= 2; i++){ g.beginPath(); g.moveTo(hx + px * i * 4 * e, hy + py * i * 4 * e); g.quadraticCurveTo(hx + px * i * 6 * e - ux * 36 * e, hy + py * i * 6 * e - uy * 36 * e, tx + ux * 24 * e + px * i * 3 * e, ty + uy * 24 * e + py * i * 3 * e); g.stroke(); }
      // 軸
      const L = 330 * e, r = 11.5 * e, gr = g.createLinearGradient(hx + px * r, hy + py * r, hx - px * r, hy - py * r); gr.addColorStop(0, '#7d5a28'); gr.addColorStop(.4, '#d9b66c'); gr.addColorStop(.62, '#f0d798'); gr.addColorStop(1, '#8c6630'); g.strokeStyle = gr; g.lineCap = 'butt'; g.lineWidth = r * 2; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + ux * L, hy + uy * L); g.stroke(); g.strokeStyle = '#33251a'; g.lineWidth = r * 2 + 2; g.beginPath(); g.moveTo(hx - ux * 2, hy - uy * 2); g.lineTo(hx + ux * 15 * e, hy + uy * 15 * e); g.stroke(); g.strokeStyle = 'rgba(92,62,24,.75)'; g.lineWidth = 2; for (const q of [110, 240]){ g.beginPath(); g.moveTo(hx + ux * q * e + px * r, hy + uy * q * e + py * r); g.lineTo(hx + ux * q * e - px * r, hy + uy * q * e - py * r); g.stroke(); } };
    el._S = { now:() => [F, P] };
  }, { still:5.08, bg:'#efe5cf', label:'和紙の上で、筆がうぐいすの声の高さをなぞる。まっすぐな線のあと、鋭く跳ね上がって折れる墨の跡', cls:'mx-s-sound-ug' });
    A = sound(el, (ac, out) => { const a = osc(ac, 'sine', 1500, out), b = osc(ac, 'sine', 3000, out); return (t) => { const [f, p] = el._S.now(); to(a.o.frequency, f, t, .012); to(b.o.frequency, f * 2, t, .012); to(a.g.gain, p * .8, t, .02); to(b.g.gain, p * .05, t, .02); }; }, { vol:.07 });
    return () => { A.end(); off(); delete el._S; }; },
  recipe:[['縦の位置', '音の高さ（650Hz〜5.6kHz）を対数で。1オクターブがどこでも同じ高さになる'], ['ホー', '1.5kHzのまま約3.2秒。強さは 0.4 → 1.0 へふくらむ（本物はもっと短い。見えるように引きのばした）'], ['ホケキョ', '2.25→3.0kHz、3.5→5.0→1.75kHz、2.9→4.1→0.73kHz の3画。1画0.6〜1.4秒、画の間は0.1〜0.2秒'], ['線の太さ', '声の強さ×44px。速く動くほど、墨が減るほど、46本の穂先が1本ずつかすれる'], ['紙の流れ', '1秒に約117px。歌と歌の間に2〜3秒の間を置く'], ['色', '和紙 #efe5cf・墨 #141112・朱 #8c2f1d']],
  reduce:'「ホケキョ」のはらいを書き終えるところの1枚で止めます。',
  prompt:`うぐいすの「ホーホケキョ」を、筆が和紙に書いていく動きを、Canvas 2D で作ってください。縦が音の高さ、横が時間、線の太さが声の強さです。
・舞台：生成りの和紙 #efe5cf に細い繊維。1・2・4kHz の高さに、うすい朱色の横線と数字を置く。紙は左へゆっくり流れ（1秒に約117px）、筆は画面の右寄り（横66%）で書き続ける。前に書いた歌は左へ流れて消える。
・声の表：[秒, 高さHz, 強さ] で持つ。「ホー」は 1.5kHz のまま3秒、強さ 0.4→1.0。0.4秒の間をあけ、「ホ」2.25→3.0→2.7kHz、「ケ」3.5→5.0→1.75kHz、「キョ」2.9→4.1→1.5→0.73kHz を、それぞれ0.6〜1.4秒で一気に。高さは対数で縦の位置にする。強さ0の間は、筆が紙から離れて次の書き出しへ動く。
・2つ目の歌は「ホ・ホ・ホ・ホ」と1kHzで4回短く切ってから「ホケキョ」。2つを交互に書く。
・筆の線：穂先46本を、進む向きと直角に並べて1本ずつ引く。穂先ごとに墨の量を変え、速く動く所と墨が減った所ほど、細い筋の間から紙が見える（かすれ）。ふちに、ごくうすいにじみ。色は墨 #141112。
・筆：竹の軸と黒い穂を、右上へ傾けて描く。押すと穂がふくらみ、上下に動くと軸が少し遅れて傾く。紙から離れると、影も離れる。
・筆が通った後に、小さな朱色の明朝体で「ホー」「ホ」「ケ」「キョ」を添える。
・「音を鳴らす」ボタンを押した時だけ、同じ高さと強さの澄んだ音（正弦波）を小さく鳴らす。もう一度押すと止める。`,
  code:`// 声の表 [秒, 高さHz, 強さ] から、筆の位置と太さを出す
const y = lerp(bottom, top, Math.log(f / 650) / Math.log(5600 / 650));  // 高さは対数
const width = 44 * power;
const speed = Math.hypot(vx, vy);
const dry = clamp((speed - 150) / 700) * .62 + (1 - inkLeft) * .75;     // 速いほど、かすれる
for (const b of bristles){                                             // 穂先を1本ずつ
  const ink = b.ink - dry * (.55 + .5 * noise(b.seed, length * .011));
  if (ink < .06) continue;                                             // 墨が無い所は、紙が見える
  line(prev.x + prev.nx * b.off * prev.w / 2, prev.y + prev.ny * b.off * prev.w / 2,
       x + nx * b.off * width / 2, y + ny * b.off * width / 2, ink);
}` });

/* ---------- 3. 耳の中のうずまき（3D・磁器） ---------- 膜の上を波が走り、音の高さで決まる場所でいちばんふくらむ */
items.push({ name:'耳のうずまき：音の高さが、場所に変わる', en:'Cochlea Travelling Wave', h:460, wide:true, tags:['3D', '耳', '進む波', '磁器'],
  desc:'耳の奥にある、かたつむり形の器官の中をのぞきます。音は、うずの中に張られた1枚の膜の上を、入口から奥へ走る波になります。<b>高い音は入口の近くで、低い音は奥まで進んでから、大きくふくらんで消えます</b>。3つの音を重ねると、3か所がべつべつにふくらみます。耳は、音の高さを「場所」で聞き分けているのです。音の分析、音量の表示、体のしくみの説明に使えます。',
  init:(el) => { let st, A; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, TURN = 2.5, N = 300, up = (f) => clamp(1 - Math.log10(f / 165.4 + .88) / 2.1, .03, .97);
    S.scene.background = new T.Color('#2f585b'); if (nar){ S.cam.position.set(.2, 9.4, 6.6); S.cam.fov = 2 * Math.atan(.415 * h / w) * 180 / PI; S.cam.updateProjectionMatrix(); S.controls.target.set(.3, -.3, -.62); }
    const flr = S.add(new T.CircleGeometry(30, 48), S.mat('#2f585b', .95)); flr.rotation.x = -PI / 2; flr.position.y = -1.0; flr.castShadow = false;
    const ang = (u) => u * TURN * TAU + 1.05, rad = (u) => lerp(3.5, .62, Math.pow(u, .8)), hgt = (u) => 1.75 * Math.pow(u, 1.25), rho = (u) => lerp(.47, .41, u), wid = (u) => rho(u) * lerp(.28, .82, u), pt = (u) => { const a = ang(u), r = rad(u); return [Math.cos(a) * r, hgt(u), Math.sin(a) * r, Math.cos(a), Math.sin(a)]; };
    // 器：切り口が C の字の、上が開いたうずまきのとい
    const prof = []; for (let i = 0; i <= 12; i++){ const a = PI + i / 12 * PI; prof.push([Math.cos(a), Math.sin(a)]); } prof.push([1.02, .06], [.93, .1], [.86, .05]); for (let i = 0; i <= 12; i++){ const a = -i / 12 * PI; prof.push([Math.cos(a) * .84, Math.sin(a) * .84]); } prof.push([-.86, .05], [-.93, .1], [-1.02, .06]);
    const M = prof.length, NB = 240, pos = new Float32Array((NB + 1) * M * 3), idx = []; for (let i = 0; i <= NB; i++){ const [x, y, z, cx, cz] = pt(i / NB), q = rho(i / NB); prof.forEach(([a, b], j) => pos.set([x + cx * a * q, y + b * q * (b < 0 ? 1.75 : 1), z + cz * a * q], (i * M + j) * 3)); if (i < NB) for (let j = 0; j < M; j++){ const a = i * M + j, b = i * M + (j + 1) % M; idx.push(a, a + M, b, b, a + M, b + M); } }
    for (const [i, s] of [[0, 1], [NB, -1]]) for (let j = 1; j < 14; j++){ const a = i * M + j, b = a + 1, c = i * M + (M - 3 - j) , d = c + 1; if (s > 0) idx.push(a, b, d, b, c, d); else idx.push(a, d, b, b, d, c); }
    const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(pos, 3)); bg.setIndex(idx); bg.computeVertexNormals(); const por = new T.MeshPhysicalMaterial({ color:'#f4f1e8', roughness:.32, clearcoat:.7, clearcoatRoughness:.2, side:T.DoubleSide }); S.add(bg, por);
    // 真ん中の柱
    const core = S.add(new T.CylinderGeometry(.16, 1.1, 2.2, 48), por); core.position.y = .1; S.floor = flr;
    const foot = S.add(new T.CylinderGeometry(3.3, 3.7, .12, 80), S.mat('#23413f', .8)); foot.position.y = -.94;
    // 膜：入口は細く、奥ほど広い（本物と同じ）
    const C = 7, rp = new Float32Array((N + 1) * C * 3), rc = new Float32Array((N + 1) * C * 3), ri = []; for (let i = 0; i < N; i++) for (let j = 0; j < C - 1; j++){ const a = i * C + j; ri.push(a, a + C, a + 1, a + 1, a + C, a + C + 1); }
    const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.BufferAttribute(rp, 3)); rg.setAttribute('color', new T.BufferAttribute(rc, 3)); rg.setIndex(ri); const rib = S.add(rg, new T.MeshPhysicalMaterial({ vertexColors:true, roughness:.42, clearcoat:.4, side:T.DoubleSide })); rib.frustumCulled = false;
    const G = [...Array(N + 1)].map((_, i) => { const u = i / N, p = pt(u); return [...p, wid(u)]; }), cols = ['#26437f', '#3f6fb5', '#f0b23a', '#e8421c'].map(c => new T.Color(c)), tint = (k) => { const s = clamp(k) * 3, i = Math.min(2, Math.floor(s)), f = s - i, a = cols[i], b = cols[i + 1]; return [lerp(a.r, b.r, f), lerp(a.g, b.g, f), lerp(a.b, b.b, f)]; };
    // 膜の両わきを支える、白い棚（膜が細い入口ほど、棚が広い）
    { const sp = [], si = [], q = 200; for (const s of [-1, 1]) for (let i = 0; i <= q; i++){ const u = i / q, [x, y, z, cx, cz] = pt(u), n = sp.length / 3; for (const r of [wid(u), rho(u) * .88]) sp.push(x + cx * s * r, y + .02, z + cz * s * r); if (i < q) si.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); g.setIndex(si); g.computeVertexNormals(); S.add(g, por); }
    // 入口の窓：音が入る所
    const [ex, ey, ez] = pt(0), win = S.group(), red = new T.MeshPhysicalMaterial({ color:'#e8421c', roughness:.4, clearcoat:.5 }), wd = S.add(new T.CylinderGeometry(.46, .46, .1, 40), red, win), rod = S.add(new T.CylinderGeometry(.1, .1, 1.5, 20), red, win), knob = S.add(new T.SphereGeometry(.2, 24, 16), red, win); rod.position.y = .8; knob.position.y = 1.55; const [, , , ca, sa] = pt(0); win.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(sa, 0, -ca));
    // 音：[高さHz, 強さ]。自動＝高い音から低い音へ下げる → 3つ同時
    const LOOP = 21, tones = [[7000, 0, 0], [900, 0, 0], [260, 0, 0]], S3 = [12000, 2000, 250]; let mode = 'one', hold = 0;
    const plan = (t) => { const c = mod(t + .6, LOOP), m = st ? st.m : 0; if (m === 2) return ['one', st.f, 1]; if (m === 1) return ['three', 0, 1]; if (c < 12.4) return ['one', 7000, sm(0, .5, c) * (1 - sm(11.7, 12.4, c))]; return ['three', 0, sm(12.6, 13.2, c) * (1 - sm(20.3, 21, c))]; };
    const glide = (a, b, k) => a * Math.pow(b / a, k); let fNow = 7000;
    S.sim = (dt, t) => { const [m, f, a] = plan(t); mode = m; let ff = f; if (m === 'one' && !(st && st.m === 2)){ const c = mod(t + .6, LOOP); ff = glide(7000, 230, ease.inOutSine(inv(2.6, 9.4, c))); } if (m === 'one') fNow = st && st.m === 2 ? damp(fNow, ff, 9, dt) : ff;
      tones.forEach((q, i) => { const on = m === 'three' ? a : i === 0 ? a : 0; if (m === 'three') q[0] = S3[i]; else if (i === 0) q[0] = fNow; q[1] = damp(q[1], on, 12, dt); q[2] += dt * lerp(.75, 1.9, inv(Math.log(200), Math.log(5000), Math.log(q[0]))); }); };
    const env = (u, p) => { const d = u - p; return Math.exp((mode === 'three' ? 15 : 4.2) * Math.min(d, 0)) / (1 + Math.exp(46 * (d - .035))) * 1.12 * sm(0, .05, u); };
    const say = caption(S.box, 'mx-s-sound-lt'), v = new T.Vector3(), [lab, lab3] = [[[4000, '4000Hz'], [2000, '2000'], [1000, '1000'], [500, '500'], [250, '250']], S3.map(f => [f, f + 'Hz'])].map(L => L.map(([f, s]) => { const p = pt(up(f)), q = rho(up(f)); return [s, p[0] + p[3] * q * 1.45, p[1] - .02, p[2] + p[4] * q * 1.45, p[0] + p[3] * q, p[2] + p[4] * q]; }));
    for (const l of lab){ const a = new T.Vector3(l[4], l[2] + .05, l[5]), m = S.add(new T.SphereGeometry(.05, 16, 10), S.mat('#e8421c', .5)); m.position.copy(a); }
    S.frame = (dt, t) => { const act = tones.filter(q => q[1] > .004).map(q => [up(q[0]), q[1] * (mode === 'three' ? .85 : 1), q[2]]), eAmp = act.reduce((s, q) => s + q[1] * Math.sin(TAU * q[2]), 0);
      for (let i = 0; i <= N; i++){ const u = i / N, [x, y, z, cx, cz, W] = G[i]; let d = 0, e = 0; for (const [p, a, ph] of act){ const k = env(u, p) * a; e = Math.max(e, k); d += k * Math.sin(TAU * (ph - 3.3 * Math.exp(4.6 * Math.min(.04, u - p)))); } const [r, g, b] = tint(Math.pow(e, 1.4) * .74 + Math.abs(d) * .5 * e);
        for (let j = 0; j < C; j++){ const s = j / (C - 1) * 2 - 1, o = (i * C + j) * 3; rp[o] = x + cx * s * W; rp[o + 1] = y + .02 + d * lerp(.66, .5, u) * (1 - s * s); rp[o + 2] = z + cz * s * W; rc[o] = r; rc[o + 1] = g; rc[o + 2] = b; } }
      rg.attributes.position.needsUpdate = rg.attributes.color.needsUpdate = true; rg.computeVertexNormals(); const q0 = .12 + .11 * clamp(eAmp, -1, 1); win.position.set(ex + sa * q0, ey - .02, ez - ca * q0);
      const f = fNow, off1 = tones[0][1] < .3; say(off1 ? (mod(t + .6, LOOP) < 3 ? '高い音を、入口から送る' : '音が止むと、膜は平らに戻る') : mode === 'three' ? '3つの音：3か所がふくらむ<small>高・中・低を同時に</small>' : `${f > 4200 ? '高い音：入口の近くでふくらむ' : f > 520 ? '低くするほど、奥へ進む' : '低い音：うずの奥まで届く'}<small>${Math.round(f / 10) * 10}Hz</small>`); el.classList.toggle('mx-s-sound-three', mode === 'three'); if (st && st.m !== 2) follow(el, 0, Math.round(f / 10) * 10, Math.round(f / 10) * 10 + 'Hz'); if (A) A.tick(); };
    S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); c.font = `700 12px ${FONT}`; c.textBaseline = 'middle'; c.textAlign = 'center'; for (const [s, x, y, z] of mode === 'three' ? lab3 : lab){ v.set(x, y, z).project(S.cam); const m = c.measureText(s).width + 8, X = clamp((v.x + 1) / 2 * w, m / 2 + 4, w - m / 2 - 4), Y = (1 - v.y) / 2 * h - (nar && s === '12000Hz' ? 14 : 0); c.fillStyle = mode === 'three' ? '#b32f12' : 'rgba(31,58,60,.82)'; c.fillRect(X - m / 2, Y - 8, m, 16); c.fillStyle = '#f6efe4'; c.fillText(s, X, Y + .5); } v.set(ex + sa * 1.5, ey, ez - ca * 1.5).project(S.cam); c.fillStyle = '#ffd9c8'; c.fillText('音の入口', Math.min(w - 32, (v.x + 1) / 2 * w), (1 - v.y) / 2 * h + (nar ? 34 : 24)); c.restore(); };
    el._S = { now:() => tones };
  }, { cam:[0, 5.7, 8.4], target:[.1, -.3, .2], fov:37, env:.5, sun:2.4, sunColor:'#fff0dc', sunAt:[-5, 7, 2], shadow:6, fit:1.75, still:7.2, bg:'#2b4f52', label:'白い磁器のうずまきの中で、青い膜の上を波が走り、1か所だけ赤く大きくふくらんでいる', cls:'mx-s-sound-ear' });
    st = MX.panel(el, [['m', '見方', ['自動', '3つの音', 'つまみで選ぶ'], 0], ['f', '音の高さ', 200, 8000, 10, 7000, v => v + 'Hz']], (s, k) => { if (k === 'f' && s.m !== 2) el.querySelectorAll('.mx-seg button')[2].click(); });
    A = sound(el, (ac, out) => { const a = [0, 1, 2].map(() => osc(ac, 'sine', 440, out)); return (t) => el._S.now().forEach((q, i) => { to(a[i].o.frequency, q[0], t, .02); to(a[i].g.gain, q[1] * .55 * Math.min(1, Math.sqrt(700 / q[0])) * (el._S.now()[1][1] > .3 ? .5 : 1), t, .03); }); }, { vol:.09 });
    return () => { A.end(); off(); delete el._S; }; },
  recipe:[['場所と高さ', 'いちばんふくらむ所（奥からの割合 x）は、高さ＝165.4×(10^(2.1x)−0.88)。7000Hzは入口から22%、1000Hzは60%、230Hzは83%'], ['波の形', '入口からゆっくり大きくなり、ふくらんだ後は膜の長さの約5%で急に消える。奥へ行くほど波の間かくがつまる'], ['動く速さ', '1秒に0.75〜1.9回（高い音ほど速い）。本物は、音の高さと同じ回数ゆれる'], ['順番', '7000Hz → 7秒かけて230Hzへ下げる → 止む → 3つ同時（12000・2000・250Hz。見分けやすいように、入口側へのすそを短くした）。21秒で1周'], ['形', '2回転半のうずまき。膜の幅は、奥が入口の約2.6倍（本物も奥ほど広く、数倍になる）。残りの幅は、白い棚がうめる。ふくらみは、とても大きくした'], ['色', '背景 #2f585b・磁器 #f4f1e8・膜 #26437f → #f0b23a → 朱 #e8421c']],
  reduce:'低い音の波が、うずの奥でふくらんだ1枚で止めます。',
  prompt:`耳の奥の「うずまき」の中を走る音の波を、three.js の3Dで作ってください。白い磁器の置物のような見た目にします。
・形：深い青緑 #2f585b の床に、上が開いた「とい」（切り口がUの字）を、2回転半のうずまきに巻いて置く。外側の入口から、中心の奥へ向かって少しずつ高く、細くする。素材はつやのある白い磁器 #f4f1e8。
・といの上に、青い膜 #26437f を1枚張る。奥の幅を入口の2.6倍ほどにし、奥へ行くほどはっきり広くする。膜の両わきのすき間は、器と同じ白い棚でうめる。両ふちは動かず、まん中だけが上下する。
・入口に朱色 #e8421c の丸い板と棒を付け、音に合わせて前後に押す。
・波の計算：入口を0、奥を1とした位置を u、音の高さを f Hz とする。ふくらむ場所は p = 1 − log10(f÷165.4＋0.88)÷2.1。大きさは e^(4.2·min(u−p,0)) ÷ (1＋e^(46(u−p−0.035)))。ゆれは sin(2π(回数 − 3.3·e^(4.6(u−p))))。入口から奥へ走り、p のそばでいちばん大きくなり、その先ですぐ消える。
・色は大きさで決める：青 → 水色 → 山吹 #f0b23a → 朱。ふくらむ場所がひと目で分かるようにする。
・順番：7000Hz で始め、7秒かけて230Hzまで下げると、ふくらみが手前から奥へうずをなぞって移る。少し止めて、12000・2000・250Hz の3つを同時に出し、3か所がべつべつにふくらむ（この間は、入口側のすそを短くする。それぞれのふくらみに音の高さの札を付け、つまみは隠す）。21秒で1周。
・うずのふちに 4000・2000・1000・500・250Hz の目印。「3つの音」「つまみで選ぶ」も用意し、つまみは 200〜8000Hz。
・「音を鳴らす」ボタンを押した時だけ、同じ高さの音を小さく鳴らす。もう一度押すと止める。`,
  code:`// u：入口0〜奥1、f：音の高さ、turns：これまでのゆれの回数
const p = 1 - Math.log10(f / 165.4 + .88) / 2.1;         // ふくらむ場所
const d = u - p;
const size = Math.exp(4.2 * Math.min(d, 0))              // 手前では、だんだん大きく
           / (1 + Math.exp(46 * (d - .035)));            // 通りすぎると、急に消える
const height = size * Math.sin(2 * Math.PI * (turns - 3.3 * Math.exp(4.6 * d)));
color = ramp(Math.pow(size, 1.4) * .74 + Math.abs(height) * .5 * size);` });

/* ---------- 4. 口の形と声の山（2D・切り紙） ---------- 口の開きが1つ目の山を、舌の前後が2つ目の山を動かす。音も同じ山で作る */
items.push({ name:'あいうえお：口の形が、声の山を動かす', en:'Vowel Shapes & Formants', h:470, wide:true, tags:['2D', '切り紙', '声', '形の変化'],
  desc:'横から見た口の中と、そこから出る声の「山」を、切り紙で並べました。のどで生まれる音は、どの母音でもほとんど同じ。<b>口を開くと白い旗の山が右へ、舌を前に出すと青い旗の山が右へ</b>動き、その2つの場所のちがいが「あ」と「い」を分けています。前の声の山は後ろへ下がって、山なみになって残ります。ボタンで好きな母音を選べます。発音の練習、音声の入力や合成の説明に使えます。',
  init:(el) => { let st, A; const off = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, C = { bg:'#e7b440', head:'#5b1d2f', jaw:'#6d2538', air:'#fbe9c8', tongue:'#e25b43', tooth:'#ffffff', ink:'#33121b', blue:'#1f5fa8' };
    // 母音ごとの形：開き、くちびるの突き出し、舌の7点（のど側 → 舌の先）、山の場所 F1・F2（Hz）
    const V = [
      { c:'あ', o:11, p:0, t:[43, 90, 41, 81, 42, 75, 48, 72.6, 55, 75, 61, 78.4, 65.6, 79.4], f:[765, 1138] },
      { c:'い', o:1.6, p:-1.2, t:[46.5, 90, 47, 80, 50, 69, 55.5, 61.5, 62, 58.4, 67.6, 62, 71.4, 69], f:[302, 2463] },
      { c:'う', o:2, p:.6, t:[45, 90, 45, 80, 45.5, 69, 51, 60.5, 57.5, 59.5, 65, 65.5, 71, 70.5], f:[295, 1071] },
      { c:'え', o:5, p:-.6, t:[45.5, 90, 45.5, 80, 48, 71, 54.5, 65, 61, 62.2, 67, 65.5, 72, 70.5], f:[517, 2066] },
      { c:'お', o:5.6, p:3.4, t:[43, 90, 40.8, 80, 41.8, 68.5, 47.5, 63, 55, 65.5, 62, 72, 68.5, 74.5], f:[465, 794] }];
    // 配置：頭（左か上）と、山（右か下）
    const HS = nar ? h * .48 / 96 : h / 101, HX = nar ? w * .5 - 47 * HS : -HS * 1 + w * .015, HY = nar ? 34 : HS * 1.5, X = (x) => HX + x * HS, Y = (y) => HY + y * HS;
    const mx0 = nar ? 14 : HX + 93 * HS, mx1 = nar ? w - 14 : w - 30, my1 = h - 30, mh = nar ? h * .255 : h * .52, FM = 3300, fx = (f) => lerp(mx0, mx1, f / FM);
    const grain = sprite(w, h, 1, (c) => { const R = rng(3); for (let i = 0; i < w * h / 14; i++){ c.fillStyle = R() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(40,10,0,.06)'; c.fillRect(R() * w, R() * h, 1 + R() * 2, 1); } });
    const cur = { o:11, p:0, t:[...V[0].t], f:[...V[0].f] }, ridge = []; let v = 0, vt = 0, mix = 1, from = null, S0 = 0;
    const NF = 90, env = (F) => { const f = [F[0], F[1], 2900], b = [95, 120, 190], a = [1, .9, .5], r = new Float32Array(NF + 1); for (let i = 0; i <= NF; i++){ const q = i / NF * FM; let m = 0; for (let k = 0; k < 3; k++) m += a[k] / Math.sqrt(1 + Math.pow((q - f[k]) / b[k], 2)); r[i] = (.10 + .9 * Math.min(1.25, Math.pow(m, .72))) * (1 - .1 * q / FM) * sm(0, 130, q); } return r; };
    const copy = (a) => ({ o:a.o, p:a.p, t:[...a.t], f:[...a.f] });
    const go = (n) => { if (n === v) return; ridge.unshift({ e:env(cur.f), c:V[v].c, d:0 }); if (ridge.length > 5) ridge.pop(); from = copy(cur); v = n; vt = 0; mix = 0; };
    // はじめから山なみがある：前の4つの母音
    for (const k of [1, 2, 3, 4]) ridge.unshift({ e:env(V[k].f), c:V[k].c, d:0 }); ridge.forEach((r, i) => { r.d = i + 1; });
    S.sim = (dt, t) => { S0 = t; vt += dt; const m = st ? st.m : 0; if (m === 0){ if (vt > 2.1) go((v + 1) % 5); } else go(m - 1);
      if (mix < 1){ mix = Math.min(1, mix + dt / .5); const e = ease.inOutCubic(mix), b = V[v]; cur.o = lerp(from.o, b.o, e); cur.p = lerp(from.p, b.p, e); cur.t = from.t.map((q, i) => lerp(q, b.t[i], ease.inOutCubic(clamp(mix * 1.35 - .35 * (1 - (i >> 1) / 6))))); cur.f = from.f.map((q, i) => q * Math.pow(b.f[i] / q, e)); }
      ridge.forEach((r, i) => { r.d = damp(r.d, i + 1, 6, dt); }); };
    const spline = (p, c = g) => { const n = p.length / 2; c.lineTo(p[0], p[1]); for (let i = 0; i < n - 1; i++){ const a = Math.max(0, i - 1) * 2, b = i * 2, d = (i + 1) * 2, e = Math.min(n - 1, i + 2) * 2; c.bezierCurveTo(p[b] + (p[d] - p[a]) / 6, p[b + 1] + (p[d + 1] - p[a + 1]) / 6, p[d] - (p[e] - p[b]) / 6, p[d + 1] - (p[e + 1] - p[b + 1]) / 6, p[d], p[d + 1]); } };
    const P = (a) => a.map((q, i) => i % 2 ? Y(q) : X(q)), cut = (path, col, d = 4) => { g.save(); g.translate(d * .6, d); g.fillStyle = 'rgba(45,12,10,.28)'; path(); g.fill(); g.restore(); g.fillStyle = col; path(); g.fill(); };
    // あごの点：関節のまわりに回す
    const jr = (x, y) => { const a = cur.o * .0225, cx = 34, cy = 52, c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; }, J = (a) => { const r = []; for (let i = 0; i < a.length; i += 2) r.push(...jr(a[i], a[i + 1])); return r; };
    const say = caption(S.box, 'mx-s-sound-mouth'), WORDS = ['口を大きく開く：白い旗が右へ', '舌を前へ、上へ：青い旗が右はしへ', '舌を後ろへ引く：青い旗が左へ', '「い」より少し開く：白い旗が右へ', '舌が後ろ、口は丸い：旗が近づく'];
    S.frame = () => { g.fillStyle = C.bg; g.fillRect(0, 0, w, h); const q = cur.p;
      // 山なみ：古い声ほど、奥（上）で淡い
      const tone = ['#7a2436', '#b8402f', '#d3692f', '#de8a35', '#e39f3a', '#e6ac3e'];
      const mount = (e, d, col) => { const oy = my1 - d * mh * .17, k = mh * (1 - d * .07), ins = d * (nar ? 5 : 9); cut(() => { g.beginPath(); g.moveTo(mx0 + ins, my1 + 2); for (let i = 0; i <= NF; i++) g.lineTo(lerp(mx0 + ins, mx1 - ins, i / NF), oy - e[i] * k * .78); g.lineTo(mx1 - ins, my1 + 2); g.closePath(); }, col, 3); };
      for (let i = ridge.length - 1; i >= 0; i--){ const d = ridge[i].d, a = Math.min(4.99, d), n = Math.floor(a), c = a - n; if (d > 5.2) continue; mount(ridge[i].e, d, c < .5 ? tone[n] : tone[Math.min(5, n + 1)]); }
      const e = env(cur.f); mount(e, 0, tone[0]);
      // のどの音の細かい段（130Hzごとの倍音）を、山の形に切り抜く
      g.save(); g.beginPath(); g.moveTo(mx0, my1); for (let i = 0; i <= NF; i++) g.lineTo(lerp(mx0, mx1, i / NF), my1 - e[i] * mh * .78); g.lineTo(mx1, my1); g.clip(); g.fillStyle = '#f0b9a0'; for (let k = 1; k * 130 < FM; k++){ const x = fx(k * 130), i = Math.round(k * 130 / FM * NF), sh = .5 + .5 * Math.sin(TAU * (S0 * 2.2 - k * .06)), H = e[i] * mh * .78 * (.80 + .06 * sh); g.globalAlpha = .85; g.fillRect(x - (nar ? 1.2 : 2), my1 - H, nar ? 2.4 : 4, H); } g.restore(); g.globalAlpha = 1;
      g.fillStyle = C.ink; g.fillRect(mx0, my1, mx1 - mx0, 2); g.font = `700 12px ${FONT}`; g.textBaseline = 'top'; g.textAlign = 'center'; for (const f of [1000, 2000, 3000]){ g.fillRect(fx(f) - .75, my1, 1.5, 6); g.fillText(f + 'Hz', fx(f), my1 + 9); }
      // 頭：上の部分は動かない。下あごと首は回る
      const lip = [81 + q, 62.4, 82.4 + q, 64.8, 79.8 + q, 67, 76.5 + q * .7, 66.6];
      const jaw = [...J([75.3 + q * .7, 67.4, 79 + q, 67.2, 81.4 + q, 70, 80 + q, 73, 75.6, 76, 77.4, 81.6, 75, 87.6, 65, 91]), 52, 92, 47, 97, 46, 106];
      cut(() => { g.beginPath(); g.moveTo(X(10), Y(108)); spline(P([10, 106, 11, 84, 5, 62, 4, 36, 16, 11, 40, 1, 61, 6, 71, 20, 72, 34, 74, 41, 84, 52.5, 81, 56, 76.6, 57.5, 77.6 + q * .3, 60.5, ...lip])); g.lineTo(X(60), Y(66)); g.lineTo(X(40), Y(80)); g.lineTo(X(46), Y(106)); g.closePath(); }, C.head, 6);
      cut(() => { g.beginPath(); g.moveTo(X(30), Y(60)); spline(P(jaw)); g.lineTo(X(24), Y(108)); g.closePath(); }, C.head, 0);
      // 空気の通り道
      const roof = [76.5 + q * .7, 66.6, 74.6, 66.2, 73.4, 62.4, 70.5, 59.2, 64, 55, 56, 53.6, 48, 55.4, 43.6, 60, 42.6, 65.4, 40.4, 66, 37.4, 70, 36.6, 80, 37.2, 94], bot = J([75.5 + q * .7, 67.4, 74.2, 68.4, 73.6, 75, 70, 80, 60, 84]), air = () => { g.beginPath(); g.moveTo(X(roof[0]), Y(roof[1])); spline(P(roof)); g.lineTo(X(43.4), Y(94)); g.lineTo(X(46), Y(88)); g.lineTo(X(bot[8]), Y(bot[9])); g.lineTo(X(bot[6]), Y(bot[7])); g.lineTo(X(bot[4]), Y(bot[5])); g.lineTo(X(bot[2]), Y(bot[3])); g.lineTo(X(bot[0]), Y(bot[1])); g.closePath(); };
      g.fillStyle = C.air; air(); g.fill();
      // 鼻の奥（ここへの道は、のどちんこが閉じている）
      g.fillStyle = '#82374a'; g.beginPath(); g.moveTo(X(79.5), Y(56)); spline(P([79.5, 55.6, 74, 48, 66, 44, 54, 45, 45, 50, 42, 57, 47, 52.8, 56, 50.4, 66, 52, 74, 57])); g.closePath(); g.fill();
      // 音のつぶ：のどから出て、口から外へ
      const path = [40.4, 93, 39.4, 82, 40.6, 70, 46, 61, 56, 57.5, 67, 61 + cur.o * .15, 75, 66.6 + cur.o * .25, 84, 66.8 + cur.o * .3], out = [X(80 + q), Y(66.6 + cur.o * .3)], NP = 9; g.save(); air(); g.clip(); for (let i = 0; i < NP; i++){ const u = mod(S0 * .55 + i / NP, 1) * 7, k = Math.min(6, Math.floor(u)), f = u - k, x = lerp(path[k * 2], path[k * 2 + 2], f), y = lerp(path[k * 2 + 1], path[k * 2 + 3], f), a = Math.atan2(path[k * 2 + 3] - path[k * 2 + 1], path[k * 2 + 2] - path[k * 2]); g.save(); g.translate(X(x), Y(y)); g.rotate(a); g.strokeStyle = '#f3c58c'; g.lineWidth = .6 * HS; g.beginPath(); g.arc(-7 * HS, 0, 7 * HS, -1.1, 1.1); g.stroke(); g.restore(); } g.restore();
      // 舌：下あごの上に乗る
      const T = cur.t, tg = () => { g.beginPath(); g.moveTo(X(T[0]), Y(T[1] + 3)); spline(P([...T])); const u = jr(70.5, 80), z = jr(58, 87); g.quadraticCurveTo(X(T[12] + 1.6), Y(T[13] + 2.2), X(u[0]), Y(Math.max(u[1], T[13] + 3))); g.lineTo(X(z[0]), Y(z[1] + 2)); g.lineTo(X(47), Y(93)); g.closePath(); }; g.save(); g.beginPath(); g.rect(0, 0, w, h); cut(tg, C.tongue, 3); tg(); g.clip(); g.strokeStyle = '#f2917b'; g.lineWidth = 4.4 * HS; g.lineJoin = 'round'; g.beginPath(); g.moveTo(X(T[0]), Y(T[1] + 3)); spline(P([...T])); g.stroke(); g.restore();
      // 歯
      g.fillStyle = C.tooth; const tth = (a, s) => { g.beginPath(); g.moveTo(X(a[0] - 1.5), Y(a[1])); g.lineTo(X(a[0] + 1.6), Y(a[1])); g.lineTo(X(a[0] + 1.4), Y(a[1] + s)); g.lineTo(X(a[0] + .2), Y(a[1] + s)); g.closePath(); g.fill(); }; tth([74.4, 62], 6); tth(jr(73.4, 73.4), -6);
      // 印：口の開き（白）と、舌のいちばん高い所（青）
      let hi = 3; for (let i = 2; i < 6; i++) if (T[i * 2 + 1] < T[hi * 2 + 1]) hi = i; const lp = jr(78.4 + q, 70.6), pin = (x, y, c) => { g.fillStyle = 'rgba(45,12,10,.3)'; g.beginPath(); g.arc(x + 1.5, y + 2.5, nar ? 6 : 8, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, nar ? 6 : 8, 0, TAU); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 1.5; g.stroke(); }; pin(X(lp[0]), Y(lp[1]), '#fff'); const hx = [0, 1, 2, 3, 4, 5, 6].reduce((s, i) => { const k = Math.exp(-(T[i * 2 + 1] - T[hi * 2 + 1]) * .9); return [s[0] + T[i * 2] * k, s[1] + T[i * 2 + 1] * k, s[2] + k]; }, [0, 0, 0]); pin(X(hx[0] / hx[2]), Y(hx[1] / hx[2] + 1.4), C.blue);
      // 口から出た輪
      for (let i = 0; i < 4; i++){ const u = mod(S0 * .9 + i / 4, 1), r = (4 + u * (nar ? 16 : 13)) * HS; g.strokeStyle = '#fbe9c8'; g.globalAlpha = 1 - u; g.lineWidth = (1.1 - u * .5) * HS; g.beginPath(); g.arc(out[0] - 3 * HS, out[1], r, -.55, .5); g.stroke(); } g.globalAlpha = 1;
      // 旗
      cur.f.forEach((f, i) => { const x = fx(f), y = my1 - e[Math.round(f / FM * NF)] * mh * .78, L = (nar ? 22 : 34) + (i && cur.f[1] - cur.f[0] < 520 ? (nar ? 20 : 26) : 0), W = nar ? 21 : 28, H = nar ? 15 : 20; g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - L); g.stroke(); cut(() => { g.beginPath(); g.moveTo(x, y - L); g.lineTo(x + W, y - L + H * .5); g.lineTo(x, y - L + H); g.closePath(); }, i ? C.blue : '#fff', 2); });
      // 頭の中の大きな字
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${30 * HS}px ${FONT}`; const k = mix < .5 ? 1 - mix * 2 : mix * 2 - 1, ch = V[mix < .5 && from ? (V.findIndex(z => z.f[0] === from.f[0]) + 5) % 5 : v].c; g.save(); g.translate(X(37), Y(26)); g.globalAlpha = mix >= 1 ? 1 : k; g.fillStyle = C.air; g.fillText(ch, 0, 0); g.restore();
      g.drawImage(grain, 0, 0, w, h); say(WORDS[v]); if (A) A.tick(); };
    el._S = { now:() => cur };
  }, { still:3.2, bg:'#e7b440', label:'切り紙の横顔。舌の形が変わると、声の山の旗が動く', cls:'mx-s-sound-kuchi' });
    st = MX.panel(el, [['m', '母音', ['自動', 'あ', 'い', 'う', 'え', 'お'], 0]]);
    A = sound(el, (ac, out) => { const s = ac.createOscillator(), vib = ac.createOscillator(), vg = ac.createGain(); s.type = 'sawtooth'; s.frequency.value = 130; vib.frequency.value = 5; vg.gain.value = 1.6; vib.connect(vg).connect(s.frequency); s.start(); vib.start(); const fs = [[90, 1], [110, .55], [180, .22]].map(([b, a], i) => { const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; g.gain.value = a; f._b = b; s.connect(f).connect(g).connect(out); f.frequency.value = [765, 1138, 2900][i]; f.Q.value = f.frequency.value / b; return f; }); return (t) => { const F = el._S.now().f; for (let i = 0; i < 2; i++){ to(fs[i].frequency, F[i], t, .015); to(fs[i].Q, F[i] / fs[i]._b, t, .015); } }; }, { vol:.2 });
    return () => { A.end(); off(); delete el._S; }; },
  recipe:[['山の場所', 'あ 765・1138Hz／い 302・2463Hz／う 295・1071Hz／え 517・2066Hz／お 465・794Hz（日本語の話し手1人を測った値）。3つ目の山は2900Hzで固定'], ['変わり方', '1つの母音を2.1秒。移り変わりは0.5秒で、舌は、のど側から先へ少しずつ遅れて動く'], ['山の形', '山ごとに 1÷√(1＋((f−中心)÷幅)²)。幅は95・120・190Hz'], ['山なみ', '前の5つの声が、1段ずつ後ろ（上）へ下がり、淡くなる'], ['色', '背景 からし色 #e7b440・頭 #5b1d2f・舌 #e25b43・空気の通り道 #fbe9c8・旗 白と青 #1f5fa8']],
  reduce:'「い」の口の形と、2つの旗がいちばんはなれた1枚で止めます。',
  prompt:`「あいうえお」で口の中の形が変わり、声の成分の「山」が動く見本を、切り紙ふうの Canvas 2D で作ってください。
・背景はからし色 #e7b440、紙のざらつきを薄く。左に、右を向いた横顔を1枚の濃いえんじ色 #5b1d2f の紙で大きく置く。口からのどまでの空気の通り道を生成り #fbe9c8 で抜き、その中に舌 #e25b43、白い前歯。頭の中に、いまの母音をひらがなで大きく抜く。
・母音ごとに、下あごの角度・くちびるの突き出し・舌の7点（のど側から先へ）を決め、なめらかな曲線でつなぐ。あ＝大きく開いて舌は低く後ろ、い＝ほとんど閉じて舌は前の天井のすぐ下、う＝せまく舌は後ろ寄りの上、え＝いの少し下、お＝舌は後ろ、くちびるは丸く前へ。0.5秒で移り、舌の先は少し遅れる。
・右に、声の成分の山（横は0〜3300Hz）を同じえんじ色で。山の中心は あ 765・1138／い 302・2463／う 295・1071／え 517・2066／お 465・794Hz、3つ目は2900Hz。1つ目の山に白い旗、2つ目に青い旗 #1f5fa8。下くちびるに白い丸、舌のいちばん高い所に青い丸を付けて、旗と対にする。
・山の中に、130Hzごとの細い縦の棒を抜く（のどの音）。棒の高さは山に合わせる。
・母音が変わるたびに、前の山を1段後ろへ下げ、赤だいだい → だいだい → 山吹と淡くして山なみを残す。
・のどから口へ、だいだい色の弧がいつも流れ、口から輪になって出る。
・ボタン「自動・あ・い・う・え・お」。「音を鳴らす」を押した時だけ、130Hzのこぎり波を、同じ中心の3つのフィルターに通して小さく鳴らす。もう一度押すと止める。
・スマホの幅では、横顔を上、山を下に並べる。`,
  code:`// 山の形も、鳴らす音も、同じ F1・F2 から作る
const vowels = { あ:[765,1138], い:[302,2463], う:[295,1071], え:[517,2066], お:[465,794] };
const level = (f, F) => [F[0], F[1], 2900].reduce((s, c, i) =>
  s + [1, .9, .5][i] / Math.sqrt(1 + ((f - c) / [95, 120, 190][i]) ** 2), 0);
// 音：のこぎり波（のど）→ 3つの帯域フィルター（口の形）
const src = ac.createOscillator(); src.type = 'sawtooth'; src.frequency.value = 130;
filters.forEach((b, i) => { b.type = 'bandpass'; src.connect(b).connect(gains[i]).connect(out); });
// 毎コマ：いまの口の形の値を、フィルターにも渡す
filters[0].frequency.setTargetAtTime(cur.f[0], ac.currentTime, .015);
filters[1].frequency.setTargetAtTime(cur.f[1], ac.currentTime, .015);` });

/* ---------- 5. 和音の彫刻（3D） ---------- x＝ド、y＝ミ、z＝ソ の速さで動く点の道。比が 4:5:6 のときだけ、同じ道にもどる */
items.push({ name:'和音の彫刻：ぴったり合うと、形が止まる', en:'Chord Sculpture', h:460, wide:true, tags:['3D', '和音', 'くり返し', '影'],
  desc:'ド・ミ・ソの3つの音で、1つの点を横・縦・奥へ同時にゆらすと、空中に1本の線の彫刻ができます。3つの音の速さが<b>ぴったり 4:5:6 なら、点は同じ道をまわり続け、形が止まります</b>。ピアノの調律ではミがほんの少し高いので、道が毎回ずれ、彫刻はいつまでも形を変えます。壁と床の影は、2つずつの音の組み合わせです。ミの入らない、ドとソだけの床の影は、はじめから止まったままです。音合わせ、設定が「決まる」瞬間、数字がそろった時の演出に使えます。',
  init:(el) => { let st, A; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, N = 720, RG = 6, R = 1.42, WX = -2.15, WZ = -2.15, FY = -1.95, r0 = nar ? .038 : .034; if (nar) S.cam.setViewOffset(w, h, 0, -19, w, h);   // スマホ：字幕の分だけ、絵を下げる
   
    S.scene.background = new T.Color('#e6d3c3'); const wall = S.mat('#ecdccd', .95);
    const mkw = (a, b, c, d, e, f) => { const m = S.add(new T.PlaneGeometry(14, 9), wall); m.position.set(a, b, c); m.rotation.set(d, e, f); m.castShadow = false; }; mkw(WX + 7, FY + 4.5, WZ, 0, 0, 0); mkw(WX, FY + 4.5, WZ + 7, 0, PI / 2, 0); const fl = S.add(new T.PlaneGeometry(14, 14), S.mat('#dcc5b2', .95)); fl.rotation.x = -PI / 2; fl.position.set(WX + 7, FY, WZ + 7); fl.castShadow = false;
    // 線の太さを付けた管。面の張り方は最初に作り、点と向きだけ毎コマ直す
    const pos = new Float32Array(N * RG * 3), nor = new Float32Array(N * RG * 3), idx = []; for (let i = 0; i < N; i++) for (let j = 0; j < RG; j++){ const a = i * RG + j, b = i * RG + (j + 1) % RG, i2 = (i + 1) % N, c = i2 * RG + j, d = i2 * RG + (j + 1) % RG; idx.push(a, b, c, b, d, c); }
    const geo = new T.BufferGeometry(), ap = new T.BufferAttribute(pos, 3), an = new T.BufferAttribute(nor, 3); geo.setAttribute('position', ap); geo.setAttribute('normal', an); geo.setIndex(idx);
    const mat = new T.MeshPhysicalMaterial({ color:'#c8862a', metalness:.75, roughness:.26, clearcoat:.6 }), sculpt = new T.Mesh(geo, mat); sculpt.frustumCulled = false; S.scene.add(sculpt);
    const shm = ['#dfa997', '#d49c8a', '#8d7a6b'].map(c => new T.MeshBasicMaterial({ color:c, toneMapped:false })), sh = shm.map(m => { const k = new T.Mesh(geo, m); k.frustumCulled = false; S.scene.add(k); return k; });
    sh[0].scale.set(1, 1, .0004); sh[0].position.z = WZ + .012; sh[1].scale.set(.0004, 1, 1); sh[1].position.x = WX + .012; sh[2].scale.set(1, .0004, 1); sh[2].position.y = FY + .012;
    const cs = [...Array(RG)].map((_, j) => [Math.cos(j / RG * TAU), Math.sin(j / RG * TAU)]), PSI = .06, PHI = .12, P = (a, phi, psi) => [R * Math.sin(4 * a), R * Math.sin(5 * a + phi), R * Math.sin(6 * a + psi)];
    let old = '';
    const build = (phi, psi) => { const key = phi.toFixed(4) + psi.toFixed(4); if (key === old) return; old = key; let ux = 0, uy = 1, uz = 0; for (let i = 0; i < N; i++){ const a = i / N * TAU, x = R * Math.sin(4 * a), y = R * Math.sin(5 * a + phi), z = R * Math.sin(6 * a + psi); let tx = 4 * Math.cos(4 * a), ty = 5 * Math.cos(5 * a + phi), tz = 6 * Math.cos(6 * a + psi); const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; let d = ux * tx + uy * ty + uz * tz; ux -= d * tx; uy -= d * ty; uz -= d * tz; const q = Math.hypot(ux, uy, uz) || 1; ux /= q; uy /= q; uz /= q; const vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux;
        for (let j = 0; j < RG; j++){ const [c, s] = cs[j], o = (i * RG + j) * 3, nx = ux * c + vx * s, ny = uy * c + vy * s, nz = uz * c + vz * s; nor[o] = nx; nor[o + 1] = ny; nor[o + 2] = nz; pos[o] = x + nx * r0; pos[o + 1] = y + ny * r0; pos[o + 2] = z + nz * r0; } } ap.needsUpdate = an.needsUpdate = true; };
    // 走る玉と、影へ下ろした糸
    const ball = S.add(new T.SphereGeometry(.12, 28, 20), new T.MeshPhysicalMaterial({ color:'#1f4f8f', roughness:.25, clearcoat:1 })), dots = shm.map((m, i) => { const k = new T.Mesh(new T.CircleGeometry(.1, 28), new T.MeshBasicMaterial({ color:'#1f4f8f', toneMapped:false })); if (i === 1) k.rotation.y = PI / 2; if (i === 2) k.rotation.x = -PI / 2; S.scene.add(k); return k; }), lp = new Float32Array(18), lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(lp, 3)); const ln = new T.LineSegments(lg, new T.LineBasicMaterial({ color:'#1f4f8f', transparent:true, opacity:.55 })); ln.frustumCulled = false; S.scene.add(ln);
    // ミのずれ（セント）。ピアノの調律は +13.7。合わせていって、止まる（ドとソは、いつも 2:3 に合わせておく）
    const LOOP = 17, E = [[0, 13.7], [3.2, 13.7], [6.6, 0, ease.inOutSine], [13.6, 0], [15.4, 13.7, ease.inOutSine], [17, 13.7]], ct = (t) => track(E, mod(t, LOOP)); let sum = 0; for (let i = 0; i < 1700; i++) sum += ct(i / 100) * .01; const K = TAU * Math.round(sum * .125 / TAU) / sum;
    let phi = PHI, psi = PSI, c3 = 13.7, c5 = 0, a = 0, was = 0; { for (let i = 0; i < 660; i++){ phi -= ct(i / 100) * .01 * K; } }
    S.sim = (dt, t) => { const man = st && st.m === 1; if (man){ c3 = damp(c3, st.c, 8, dt); if (Math.abs(c3) < .25) c3 = 0; } else { if (was) c3 = damp(c3, ct(t), 6, dt); else c3 = ct(t); if (Math.abs(c3 - ct(t)) < .05) was = 0; } if (man) was = 1; phi += c3 * K * dt; a += dt * TAU / 9; };
    const say = caption(S.box, ''), steel = new T.Color('#6d7f8c'), gold = new T.Color('#d8942c'), v = new T.Vector3();
    const lab = [['ドとミの影', R * 1.0, FY + .30, WZ, 0], ['ソとミの影', WX, FY + .30, R * 1.0, 1], ['ドとソの影', R * .9, FY, R * 1.28, 2]];
    S.frame = () => { build(phi, psi); const fit = Math.exp(-Math.pow(c3 / 3.2, 2)); mat.color.copy(steel).lerp(gold, fit); mat.metalness = lerp(.5, .78, fit); const p = P(a, phi, psi); ball.position.set(...p); dots[0].position.set(p[0], p[1], WZ + .03); dots[1].position.set(WX + .03, p[1], p[2]); dots[2].position.set(p[0], FY + .03, p[2]); lp.set([...p, p[0], p[1], WZ, ...p, WX, p[1], p[2], ...p, p[0], FY, p[2]]); lg.attributes.position.needsUpdate = true;
      const man = st && st.m === 1, x = Math.abs(c3); say(x < .3 ? 'ぴったり 4:5:6：形が止まる<small>玉は、いつも同じ道をまわる</small>' : x < (man ? 6 : 13.2) ? 'ミが合ってくると、動きがゆっくりに<small>ミのずれ ' + c3.toFixed(1) + 'セント</small>' : (man ? 'ミがずれると、道が閉じない' : 'ピアノの調律：形が変わり続ける') + '<small>ミのずれ ' + (c3 > 0 ? '+' : '') + c3.toFixed(1) + 'セント</small>'); if (st && !man) follow(el, 0, c3.toFixed(1), (c3 > .05 ? '+' : '') + c3.toFixed(1)); if (A) A.tick(); };
    S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); c.font = `700 12px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [s, x, y, z, i] of lab){ v.set(x, y, z).project(S.cam); c.fillStyle = i === 2 ? '#4b392d' : '#8d2f17'; c.fillText(s, (v.x + 1) / 2 * w, (1 - v.y) / 2 * h); } c.restore(); };
    el._S = { now:() => [c3, c5] };
  }, { cam:[7.4, 4.3, 7.9], target:[-.15, -.42, -.15], fov:27.5, env:.85, sun:1.7, sunColor:'#fff3e2', sunAt:[5, 8, 4], shadow:6, fit:1.12, still:9, bg:'#e6d3c3', label:'部屋の角に浮かぶ金色の線の彫刻と、壁と床にうつる3つの影', cls:'mx-s-sound-chord' });
    st = MX.panel(el, [['m', '合わせ方', ['自動', '自分で合わせる'], 0], ['c', 'ミの高さ', -30, 30, .5, 13.5, v => (v > 0 ? '+' : '') + v]], (s, k) => { if (k === 'c' && s.m !== 1) el.querySelectorAll('.mx-seg button')[1].click(); });
    A = sound(el, (ac, out) => { const wv = ac.createPeriodicWave(new Float32Array(9), Float32Array.from([0, 1, .5, .4, .32, .26, .16, .1, .06])), o = [261.6, 327, 392.4].map((f, i) => { const q = ac.createOscillator(), g = ac.createGain(); q.setPeriodicWave(wv); q.frequency.value = f; g.gain.value = .3; q.connect(g).connect(out); q.start(); return q; }); return (t) => { const [c3, c5] = el._S.now(); to(o[1].frequency, 327 * Math.pow(2, c3 / 1200), t, .03); to(o[2].frequency, 392.4 * Math.pow(2, c5 / 1200), t, .03); }; }, { vol:.13 });
    return () => { A.end(); off(); delete el._S; }; },
  recipe:[['線の式', 'x＝sin(4a)、y＝sin(5a＋ずれ1)、z＝sin(6a＋ずれ2)。a を1周させて閉じた線にする'], ['ずれの速さ', 'ミが1セント高いごとに、ずれ1が1秒に約7度進む（本物の和音では、1秒に10回ほどのうなりになる。見えるように遅くした）'], ['調律', 'ミを、ピアノの調律と同じ ＋13.7セントから始める（ソのずれ −2.0セントは省いた）。3.2秒そのまま → 3.4秒かけて0へ → 7秒止まる → 1.8秒でもどす。17秒で1周'], ['玉', '1周9秒。横・縦・奥の3つのゆれを足した場所にいる'], ['色', '壁 #ecdccd・合わない時 鉄色 #6d7f8c・合った時 金 #d8942c・影 うすい朱 #dfa997 と 茶 #8d7a6b・玉 #1f4f8f']],
  reduce:'和音がぴったり合い、金色で止まった1枚を見せます。',
  prompt:`ド・ミ・ソの和音を、空中に浮かぶ1本の線の彫刻にして、音が合うと形が止まる見本を three.js の3Dで作ってください。
・舞台：うす桃色のしっくいの部屋の角（壁 #ecdccd、床 #dcc5b2）を、ななめ上から見る。
・彫刻：a を0〜360度で1周させ、x＝sin(4a)、y＝sin(5a＋p)、z＝sin(6a＋q) の点をつないだ、太さのある金属の線（720点、閉じた管）。x がド、y がミ、z がソ。
・左の壁・奥の壁・床に、線を真横・真正面・真上から押しつぶした影を出す。ミの入る2つの影はうすい朱色 #dfa997、ドとソの床の影はこげ茶。下に「ドとミの影」などの札。
・青い玉を9秒で1周走らせ、3つの影の上にも点を置いて、細い糸でつなぐ。
・ずれ：ミの高さが、ぴったり（ドの1.25倍）から c セントずれている時、p を1秒に 7度×c ずつ進める。c が0なら形は完全に止まる。
・順番：ミがピアノの調律（＋13.7セント）の間は形が回り続ける → 3.4秒かけて0へ近づき、動きがゆっくりになる → 0で止まり、線が鉄色 #6d7f8c から金 #d8942c に変わる → 7秒見せる → またずれる。17秒で1周。
・「自分で合わせる」と、ミの高さのつまみ（−30〜＋30セント）。字幕と数字は、いまのずれから出す。ドとソは合わせたままなので、床の影は動かない。
・「音を鳴らす」を押した時だけ、ド 261.6・ミ 327・ソ 392.4Hz（4:5:6）の、倍音を含む3つの音を同じずれで小さく鳴らす。合うと、うなりが消える。もう一度押すと止める。`,
  code:`// cents：ミのずれ。0なら p が進まないので、形が止まる
p += cents * rate * dt;
for (let i = 0; i < N; i++){
  const a = i / N * Math.PI * 2;
  put(i, R * Math.sin(4 * a), R * Math.sin(5 * a + p), R * Math.sin(6 * a + q));
}
// 影：同じ形を、1つの向きだけつぶして壁に貼る（計算は1回で済む）
back.scale.z = left.scale.x = floor.scale.y = .0004;
// 音：同じ cents で、ミの高さだけを変える
mi.frequency.value = 327 * 2 ** (cents / 1200);` });

/* ---------- 6. 電波に声をのせる（3D・紙のひだ） ---------- AM＝ひだの高さ、FM＝ひだの間かく。雑音は高さだけをみだす。横から見て、輪かくで見くらべる */
items.push({ name:'電波に声をのせる：ひだの高さと、ひだの間かく', en:'AM & FM as Pleated Paper', h:460, wide:true, tags:['3D', '紙のひだ', '電波', '通信'],
  desc:'ラジオの電波を、細かく折った紙のひだにして、2段の棚にのせました。同じ声を、上の赤い紙（AM）は<b>ひだの高さ</b>で、下の青い紙（FM）は<b>ひだの間かく</b>で運びます。上の線は、ひだから取り出した声です。雑音は、赤にも青にも<b>同じだけ</b>来て、ひだの高さを乱します。高さで運ぶAMは声の線まで乱れますが、間かくで運ぶFMの声はなめらかなままです。通信やラジオの紹介、2つの方式の見くらべに使えます。',
  init:(el) => { let st, A; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, WV = nar ? 5.6 : 14.4, HV = WV * h / w, XM = WV / 2 + 2.2, V = .85, K0 = 7.7, DM = .55, DEP = 1.1, YA = nar ? .2 : .45, YF = nar ? -2.62 : -2.3, CY = nar ? .1 : -.02, LP = 24, DS = 42;
    S.scene.background = new T.Color('#ece2cf'); { const a = -.23, e = .15; S.cam.position.set(Math.sin(a) * Math.cos(e) * DS, CY + Math.sin(e) * DS, Math.cos(a) * Math.cos(e) * DS); S.cam.fov = 2 * Math.atan(HV / 2 / DS) * 180 / PI; S.cam.lookAt(0, CY, 0); S.cam.updateProjectionMatrix(); }
    const wall = S.add(new T.PlaneGeometry(60, 30), S.mat('#e6dac3', .96)); wall.position.z = -.95; wall.castShadow = false;
    for (const y of [YA, YF]) S.box3(40, .4, 1.9, S.mat('#b99b72', .8), 0).position.set(0, y - .2, 0);
    // 声：1つの音の波（道のり s の関数）。integ はその積分（FM のひだの数え方に使う）
    const W = TAU / LP, parts = [[4, .85, 0], [2, .2, 1.1], [9, .1, .4]], vo = (s) => { let v = 0; for (const [k, a, p] of parts) v += a * Math.sin(W * k * s + p); return v; }, integ = (s) => { let v = 0; for (const [k, a, p] of parts) v -= a / (W * k) * Math.cos(W * k * s + p); return v; };
    const jit = (s) => (hsh(Math.floor(s / .4)) * 2 - 1) * .62, nz = (s) => { const m = st ? st.n : 0; if (m === 1) return 0; if (m === 2) return 1; s = mod(s, LP); return sm(10.2, 11, s) * (1 - sm(19, 19.8, s)); }, hsh = (n) => { const x = Math.sin(n * 91.7 + 5.3) * 43758.5; return x - Math.floor(x); };
    // 1枚の紙：折った面と、手前の切り口（輪かくが読めるように、明るい細い帯にする）
    const MAXF = 170, buf = (n) => new T.BufferAttribute(new Float32Array(n), 3), quads = () => { const idx = []; for (let i = 0; i < MAXF; i++) idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); return idx; };
    const make = (col, edge) => { const g = new T.BufferGeometry(), e = new T.BufferGeometry(); g.setAttribute('position', buf(MAXF * 12)); g.setAttribute('normal', buf(MAXF * 12)); g.setIndex(quads()); e.setAttribute('position', buf(MAXF * 12)); e.setIndex(quads()); S.add(g, new T.MeshStandardMaterial({ color:col, roughness:.85, side:T.DoubleSide })).frustumCulled = false; const m = new T.Mesh(e, new T.MeshBasicMaterial({ color:edge, side:T.DoubleSide, toneMapped:false })); m.frustumCulled = false; S.scene.add(m); return { g, e, pos:g.attributes.position.array, nor:g.attributes.normal.array, ep:e.attributes.position.array }; };
    const am = make('#e2492c', '#a82a12'), fm = make('#2a6fb8', '#123f73'), EW = nar ? .035 : .03;
    // ひだ：折り目（山と谷）の場所を求め、となりどうしを1枚の面でつなぐ
    const fold = (o, y0, s0, phaseOf, top) => { let n = 0; const pts = o.pts = [], s1 = s0 - XM, s2 = s0 + XM; let s = s1; const kEnd = Math.floor(phaseOf(s2) / PI); for (let k = Math.ceil(phaseOf(s1) / PI); k <= kEnd; k++){ let a = s, b = s + 1.6; for (let i = 0; i < 14; i++){ const m = (a + b) / 2; if (phaseOf(m) < k * PI) a = m; else b = m; } s = (a + b) / 2; pts.push([s - s0, (k & 1) ? top(s, k) : .02, s, k]); }
      const zb = -DEP / 2, zf = DEP / 2, ze = zf + .01; for (let i = 0; i < pts.length - 1 && n < MAXF; i++, n++){ const [x1, a1] = pts[i], [x2, a2] = pts[i + 1], y1 = y0 + a1, y2 = y0 + a2, q = n * 12, l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l, ny = (x2 - x1) / l, ex = nx * EW, ey = ny * EW; o.pos.set([x1, y1, zb, x1, y1, zf, x2, y2, zb, x2, y2, zf], q); for (let j = 0; j < 4; j++) o.nor.set([nx, ny, 0], q + j * 3); o.ep.set([x1 + ex, y1 + ey, ze, x1 - ex, y1 - ey, ze, x2 + ex, y2 + ey, ze, x2 - ex, y2 - ey, ze], q); }
      o.g.setDrawRange(0, n * 6); o.e.setDrawRange(0, n * 6); o.g.attributes.position.needsUpdate = o.g.attributes.normal.needsUpdate = o.e.attributes.position.needsUpdate = true; };
    // 取り出した声：点をなめらかにつないだ太い線
    let s0 = 1.2; const NC = 220, LW = nar ? .05 : .055, line = (col) => { const g = new T.BufferGeometry(), idx = []; for (let i = 0; i < NC; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setAttribute('position', buf((NC + 1) * 6)); g.setIndex(idx); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color:col, side:T.DoubleSide, toneMapped:false })); m.frustumCulled = false; S.scene.add(m); return g; }, la = line('#5e1206'), lf = line('#0a2a50'), ys = new Float32Array(NC + 1);
    const curve = (g, P) => { let j = 0; const n = P.length, sl = (i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; return (b[1] - a[1]) / ((b[0] - a[0]) || 1); }; for (let i = 0; i <= NC; i++){ const x = lerp(-XM + .9, XM - .9, i / NC); while (j < n - 2 && P[j + 1][0] < x) j++; const a = P[j], b = P[j + 1], d = b[0] - a[0], u = clamp((x - a[0]) / d), u2 = u * u, u3 = u2 * u; ys[i] = (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * d * sl(j) + (3 * u2 - 2 * u3) * b[1] + (u3 - u2) * d * sl(j + 1); }
      const o = g.attributes.position.array, dx = (XM - .9) * 2 / NC; for (let i = 0; i <= NC; i++){ const d = (ys[Math.min(NC, i + 1)] - ys[Math.max(0, i - 1)]) / (dx * 2), l = Math.hypot(1, d), x = lerp(-XM + .9, XM - .9, i / NC), nx = -d / l * LW, ny = 1 / l * LW; o.set([x + nx, ys[i] + ny, DEP / 2 + .05, x - nx, ys[i] - ny, DEP / 2 + .05], i * 6); } g.attributes.position.needsUpdate = true; };
    // 見くらべる場所：黒い細い柱
    const gm = S.mat('#26211c', .6), gt = YA + 2.0, gate = S.cyl(nar ? .022 : .028, gt - YF + .4, gm, 10); gate.position.set(0, (gt + YF - .4) / 2, DEP / 2 + .5); gate.castShadow = false;
    const HF = .8, hA = (s) => .12 + 1.7 * (.5 + .44 * vo(s)), say = caption(S.box, 'mx-s-sound-pl'), v3 = new T.Vector3(); let now = [0, 0], up = 1;
    S.sim = (dt, t) => { s0 = t * V + 1.2; };
    S.frame = () => { fold(am, YA, s0, s => s * K0, (s, k) => { const n = nz(s); return clamp(hA(s) + n * jit(s), .1, 1.85); }); fold(fm, YF, s0, s => K0 * (s + DM * integ(s)), (s, k) => clamp(HF + nz(s) * jit(s), .1, 1.85));
      // AM：山の頭をつなぐ。FM：折り目2つ分の間かくから求める
      curve(la, am.pts.filter(p => p[3] & 1).map(p => [p[0], YA + p[1] + .09])); const f = fm.pts, q = []; for (let i = 0; i < f.length - 2; i++) q.push([(f[i][0] + f[i + 2][0]) / 2, YF + 1.72 + (nar ? .5 : .42) * (TAU / (f[i + 2][0] - f[i][0]) / K0 - 1) / DM]); curve(lf, q);
      const n = nz(s0), v = vo(s0); now = [v, n]; up = v > .2 ? 1 : v < -.2 ? -1 : 0; say(n > .4 ? 'どちらにも雑音が来た<small>乱れるのはAMの声だけ</small>' : !up ? '声が変わると、ひだも変わる<small>黒い柱の所を見くらべる</small>' : up > 0 ? '声の山：AMは高いひだ、FMは細かいひだ<small>黒い柱の所を見くらべる</small>' : '声の谷：AMは低いひだ、FMはまばら<small>黒い柱の所を見くらべる</small>'); if (A) A.tick(); };
    S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); c.font = `900 ${nar ? 12 : 14}px ${FONT}`; c.textBaseline = 'middle'; c.fillStyle = '#2a1c0d'; for (const [y, a, b] of [[YA, 'AM：高さで運ぶ', '線＝取り出した声'], [YF, 'FM：間かくで運ぶ', '線＝取り出した声']]) for (const s of [-1, 1]){ v3.set(s * WV * .42, y - .13, .95).project(S.cam); c.textAlign = s < 0 ? 'left' : 'right'; c.fillText(s < 0 ? a : nar ? '線＝声' : b, s < 0 ? (nar ? 12 : 24) : w - (nar ? 12 : 24), (1 - v3.y) / 2 * h); } c.restore(); };
    el._S = { now:() => now };
  }, { cam:[0, 3, 20], target:[0, 0, 0], fov:20, env:.5, sun:2.7, sunColor:'#fff1d8', sunAt:[-7, 7, 9], shadow:9, orbit:false, fit:.2, still:11.5, bg:'#ece2cf', label:'2段の棚にのった赤と青の紙のひだを横から見た図。赤はひだの高さ、青はひだの間かくで、同じ声を運んでいる', cls:'mx-s-sound-pleat' });
    st = MX.panel(el, [['n', '雑音', ['雑音：ときどき', 'なし', 'ずっと'], 0]]);
    A = sound(el, (ac, out) => { const L = ac.createStereoPanner(), R = ac.createStereoPanner(); L.pan.value = -.9; R.pan.value = .9; L.connect(out); R.connect(out); const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = 330; g.gain.value = .5; o.connect(g); g.connect(L); g.connect(R); o.start(); const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0); let q = 0; for (let i = 0; i < d.length; i++){ if (Math.random() < .004) q = (Math.random() * 2 - 1); d[i] = q; q *= .9; } const b = ac.createBufferSource(), ng = ac.createGain(); b.buffer = buf; b.loop = true; ng.gain.value = 0; b.connect(ng).connect(L); b.start(); return (t) => { const [v, n] = el._S.now(); to(o.frequency, 330 * Math.pow(2, v * .5), t, .03); to(g.gain, .3 + .25 * Math.max(0, v), t, .03); to(ng.gain, n * .9, t, .05); }; }, { vol:.1 });
    return () => { A.end(); off(); delete el._S; }; },
  recipe:[['AM（上の棚・赤）', '折り目の間かくは一定。山の高さ＝0.12＋1.7×(0.5＋0.44×声)'], ['FM（下の棚・青）', '山の高さは0.8で一定。折り目の数え方が 7.7×(1＋0.55×声) の速さで進むので、声が大きい所ほど細かい'], ['雑音', '赤と青の両方に、同じ場所で同じ大きさ（−0.62〜0.62のでたらめな数）を足し、山の高さを乱す。紙が24進むごとに、約9の長さだけ'], ['取り出した声', 'AMは山の頭の高さから、FMは折り目2つ分の間かくから逆に計算。どちらも、同じなめらかな曲線でつなぐ'], ['進む速さ', '1秒に0.85。見本の電波は、声の1つの波に山が約7つ。本物のラジオの電波は、さらに百倍以上も細かい'], ['見る向き', '左ななめ13度、上へ9度。ほとんど真横から見て、山の高さを輪かくで見せる'], ['色', 'かべ #e6dac3・棚 #b99b72・赤い紙 #e2492c・青い紙 #2a6fb8']],
  reduce:'雑音がどちらにも来て、赤い線だけが乱れた1枚で止めます。',
  prompt:`ラジオの電波に声をのせる2つの方式（AMとFM）を、折り紙の「ひだ」で見せる3Dの見本を three.js で作ってください。
・舞台：生成りのかべ #e6dac3 の前に、木の棚を上下に2段。ほとんど真横（左へ13度、上へ9度）から見て、ひだの高さが輪かくで分かるようにする。左上の手前から光を当て、かべに影を落とす。
・上の棚に赤い紙 #e2492c のひだ（AM）、下の棚に青い紙 #2a6fb8 のひだ（FM）。どちらも左へ、1秒に0.85の速さで流れ続ける。山の数は、画面に17ほど（スマホは7ほど）におさえる。手前の切り口は、濃い色の細い線にする。
・声：長さのちがう3つの正弦波を足した、−1〜1のゆっくりした線。
・AM：折り目の間かくは一定で、山の高さ＝0.12＋1.7×(0.5＋0.44×声)。
・FM：山の高さは一定で、折り目の番号が 7.7×(進んだ長さ＋0.55×声をためた量) で進む。声が大きい所ほど、ひだが細かい。
・それぞれの上に、ひだから取り出した声を太い線で出す。AMは山の頭をつなぎ、FMは折り目の間かくから計算する。
・雑音：ときどき、赤と青の両方の山の高さに、同じ場所で同じ大きさのでたらめな数を足す（間かくは変えない）。声の線は、どちらも同じなめらかな曲線でつなぐ。AMの線だけが乱れ、FMの線はなめらかなまま。字幕で「どちらにも雑音が来た。乱れるのはAMの声だけ」と言う。
・まん中に細い黒い柱を立て、字幕はこの柱の所の値から決める（声の山／声の谷／雑音）。「雑音：ときどき・なし・ずっと」の切り替えを付ける。
・「音を鳴らす」を押した時だけ、同じ声の高さの音を小さく鳴らす。左の耳がAM、右の耳がFMで、雑音の間は左だけにぱちぱちという音が入る。もう一度押すと止める。
・スマホの幅でも、同じ横からの向きのまま、見える長さを短くする。`,
  code:`// 声 v(s) を、ひだの形に変える（s：紙の上の場所）
const amPhase = s => K * s;                              // AM：間かくは同じ
const fmPhase = s => K * (s + depth * sumOfVoice(s));    // FM：声の分だけ、先へ進む
const amTop = s => .12 + 1.7 * (.5 + .44 * v(s));        // AM：高さが声
// 折り目は、phase が π の倍数になる所
for (let k = first; k <= last; k++) points.push([solve(phase, k * Math.PI), k % 2 ? top : 0]);
// 取り出す：AMは高さから、FMは間かくから
const fromAM = ((peak - .12) / 1.7 - .5) / .44;
const fromFM = (2 * Math.PI / (x[k + 2] - x[k]) / K - 1) / depth;` });

/* ---------- 7. ホールの響き（2D・青写真） ---------- 音のつぶを壁ではね返らせ、客席の輪を通った時刻と強さを棒にする */
items.push({ name:'ホールの響き：1回の拍手が、折れて重なる', en:'Room Reverberation', h:580, wide:true, tags:['2D', '青写真', '響き', 'はね返り'],
  desc:'音楽ホールをたてに切った青写真の中で、舞台の人が1回だけ手を打ちます。音の輪は天井と壁で<b>折れ、重なり、だんだん細かく</b>なっていきます。客席の赤い輪に音が届くたび、下の図に棒が立ちます。最初の1本がじかに届いた音、少し遅れて天井や壁からの返り、最後はすき間なく続く残響です。「幕を下ろす」にすると、あとの棒がすっと消えます。待ち時間、広がりの説明、建物や音楽の紹介に使えます。',
  init:(el) => { let man = 0, st, A; const off = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, BG = '#1d4c7c', PA = '#eaf1ee', RED = '#ff7a4d', C0 = 343;
    // 部屋の形（m）。[x, y, 種類] 種類 0＝壁と天井、1＝客席、2＝舞台の床
    const P = nar ? [[0, 1.2, 2], [7, 1.2, 2], [7, 0, 1], [10, 0, 1], [21, 5, 1], [23.5, 5, 0], [23.5, 15.5, 0], [20, 17.2, 0], [15.4, 15, 0], [14.6, 17, 0], [8.4, 13.8, 0], [7.4, 15.6, 0], [2, 11.6, 0], [0, 10, 0]] : [[0, 1.2, 2], [9, 1.2, 2], [9, 0, 1], [13, 0, 1], [34, 6, 1], [37.5, 6, 0], [37.5, 14.2, 0], [33, 15.8, 0], [27, 13.7, 0], [26, 15.5, 0], [19, 13, 0], [18, 14.9, 0], [11, 12, 0], [10, 13.8, 0], [3, 10.4, 0], [0, 9, 0]];
    const WM = nar ? 23.5 : 37.5, HM = nar ? 17.4 : 16, K = nar ? (w - 30) / WM : Math.min((w - 70) / WM, (h - 196) / HM), ox = (w - WM * K) / 2, oy = (nar ? 74 : 62) + HM * K, X = (x) => ox + x * K, Y = (y) => oy - y * K, src = nar ? [3.6, 2.75] : [5.2, 2.75], ear = nar ? [17, 4.5] : [25.5, 5.0], ER = 1.15, NE = P.length;
    const NR = 5200, ND = nar ? 1500 : 2600, MAXD = 520, TB = .004, NB = 380, G = { on:-1 };
    // 音のつぶの道を、先に全部計算しておく
    const solve = (curtain) => { const R = rng(12), segs = [], hist = new Float32Array(NB), paths = new Map(); for (let q = 0; q < NR; q++){ let [x, y] = src, a = (q + .5) / NR * TAU, dx = Math.cos(a), dy = Math.sin(a), d = 0, e = 1, last = -1, n = 0; const L = [], tr = [x, y]; while (d < MAXD && e > .0008 && n < 60){ let best = 1e9, bi = -1; for (let i = 0; i < NE; i++){ if (i === last) continue; const p = P[i], r = P[(i + 1) % NE], ex = r[0] - p[0], ey = r[1] - p[1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue; const t = ((p[0] - x) * ey - (p[1] - y) * ex) / den, u = ((p[0] - x) * dy - (p[1] - y) * dx) / den; if (t > 1e-6 && t < best && u >= -1e-6 && u <= 1 + 1e-6){ best = t; bi = i; } } if (bi < 0) break;
          // 客席の輪を通るか
          const cx = ear[0] - x, cy = ear[1] - y, pr = cx * dx + cy * dy, off2 = cx * cx + cy * cy - pr * pr; if (pr > 0 && pr < best && off2 < ER * ER){ const T0 = (d + pr) / C0, b = Math.floor(T0 / TB); if (b < NB) hist[b] += e; const key = n === 0 ? 'd' : n === 1 ? 'e' + last : ''; if (key){ const m = Math.sqrt(off2), o = paths.get(key); if (!o || m < o.m) paths.set(key, { m, d:d + pr, p:[...tr, ...ear] }); } }
          L.push(x, y, dx, dy, d, e); x += dx * best; y += dy * best; d += best; tr.push(x, y); const p = P[bi], r = P[(bi + 1) % NE], ex = r[0] - p[0], ey = r[1] - p[1], l = Math.hypot(ex, ey); let nx = -ey / l, ny = ex / l; if (nx * dx + ny * dy > 0){ nx = -nx; ny = -ny; } const k = dx * nx + dy * ny; dx -= 2 * k * nx; dy -= 2 * k * ny; if (n > 0 && R() < (p[2] === 1 ? .6 : .22)){ const z = Math.asin(R() * 2 - 1), c = Math.cos(z), s = Math.sin(z); dx = nx * c - ny * s; dy = ny * c + nx * s; } e *= p[2] === 1 ? .52 : p[2] === 2 ? .85 : curtain ? .3 : .87; last = bi; n++; } L.push(x, y, 0, 0, 1e9, 0); if (q % Math.ceil(NR / ND) === 0) segs.push({ L:Float32Array.from(L), i:0 }); }
      const ref = Math.max(...hist.slice(0, 40)); return { segs, hist, lv:Float32Array.from(hist, v => v ? clamp(1 + 10 * Math.log10(v / ref) / 32) : 0), paths:[...paths.values()].sort((a, b) => a.d - b.d).slice(0, 7) }; };
    const sol = [solve(false), solve(true)]; let sc = sol[0]; const direct = Math.hypot(ear[0] - src[0], ear[1] - src[1]) / C0;
    // 青写真の紙と図面
    const plan = sprite(w, h, dpr, (c) => { c.fillStyle = BG; c.fillRect(0, 0, w, h); const R = rng(9); for (let i = 0; i < w * h / 40; i++){ c.fillStyle = R() < .5 ? 'rgba(255,255,255,.022)' : 'rgba(5,20,50,.05)'; const s = 1 + R() * 5; c.fillRect(R() * w, R() * h, s, s); } c.strokeStyle = 'rgba(234,241,238,.10)'; c.lineWidth = 1; for (let x = 0; x <= WM + 5; x += 2.5){ c.beginPath(); c.moveTo(X(x), Y(HM + .4)); c.lineTo(X(x), Y(-1)); c.stroke(); } for (let y = 0; y <= HM; y += 2.5){ c.beginPath(); c.moveTo(X(0), Y(y)); c.lineTo(X(WM), Y(y)); c.stroke(); }
      // 壁の厚み：外がわへ斜線
      const path = () => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.closePath(); }; c.save(); c.beginPath(); c.rect(0, 0, w, h); P.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.closePath(); c.clip('evenodd'); path(); c.lineWidth = nar ? 14 : 20; c.strokeStyle = '#163b63'; c.stroke(); c.restore(); c.save(); c.beginPath(); c.rect(0, 0, w, h); P.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.closePath(); c.clip('evenodd'); c.lineWidth = nar ? 14 : 20; c.lineJoin = 'bevel'; c.setLineDash([1.4, nar ? 5 : 6]); c.strokeStyle = 'rgba(234,241,238,.6)'; path(); c.stroke(); c.restore(); path(); c.strokeStyle = PA; c.lineWidth = 2.2; c.stroke();
      // 客席と人
      const a = nar ? [10, 0, 21, 5] : [13, 0, 34, 6], n = nar ? 11 : 20; c.fillStyle = 'rgba(234,241,238,.85)'; for (let i = 0; i < n; i++){ const u = (i + .5) / n, x = lerp(a[0], a[2], u), y = lerp(a[1], a[3], u); c.beginPath(); c.arc(X(x), Y(y + 1.05), .24 * K, 0, TAU); c.fill(); c.beginPath(); c.ellipse(X(x), Y(y + .42), .3 * K, .42 * K, 0, 0, TAU); c.fill(); } });
    // 幕：壁と天井の内がわに、ひだのある布を下げる
    const cloth = sprite(w, h, dpr, (c) => { const mx = [P.reduce((s, p) => s + p[0], 0) / NE, P.reduce((s, p) => s + p[1], 0) / NE]; for (let i = 0; i < NE; i++){ const p = P[i], r = P[(i + 1) % NE]; if (p[2]) continue; const x0 = X(p[0]), y0 = Y(p[1]), x1 = X(r[0]), y1 = Y(r[1]), l = Math.hypot(x1 - x0, y1 - y0); let nx = -(y1 - y0) / l, ny = (x1 - x0) / l; if ((X(mx[0]) - (x0 + x1) / 2) * nx + (Y(mx[1]) - (y0 + y1) / 2) * ny < 0){ nx = -nx; ny = -ny; } const n = Math.max(2, Math.round(l / (nar ? 7 : 11))), d = nar ? 6 : 10; c.fillStyle = '#e9b48f'; c.strokeStyle = '#a8603c'; c.lineWidth = 1; for (let k = 0; k < n; k++){ const a = k / n, b = (k + 1) / n, A = [lerp(x0, x1, a) + nx, lerp(y0, y1, a) + ny], B = [lerp(x0, x1, b) + nx, lerp(y0, y1, b) + ny]; c.beginPath(); c.moveTo(...A); c.bezierCurveTo(A[0] + nx * d * 1.3, A[1] + ny * d * 1.3, B[0] + nx * d * 1.3, B[1] + ny * d * 1.3, ...B); c.closePath(); c.fill(); c.stroke(); } } });
    const LOOP = 17, OFF = 1.1, tau = (q) => { const c = Math.max(0, q - .35); return c < 8.4 ? c * .0148 : .1243 + (c - 8.4) * .0148 + Math.pow(c - 8.4, 2) * .0062; }, say = caption(S.box, 'mx-s-sound-lt mx-s-sound-hallcap'); let T1 = tau(OFF), cyc = -1, ring = 0, lvN = 0;
    S.sim = (dt, t) => { const c = mod(t + OFF, LOOP), n = Math.floor((t + OFF) / LOOP); if (st && !man && st.w !== mod(n, 2)){ st.w = mod(n, 2); el.querySelectorAll('.mx-seg button').forEach((b, i) => b.setAttribute('aria-pressed', i === st.w)); } const m = st ? st.w : 0; if (sol[m] !== sc || n !== cyc){ sc = sol[m]; for (const s of sc.segs) s.i = 0; if (cyc >= 0 && n === cyc) S.t = n * LOOP - OFF + .0001; cyc = n; T1 = 0; } T1 = tau(Math.min(mod(S.t + OFF, LOOP), LOOP - .02)); const b = Math.floor(T1 / TB); lvN = b < NB ? sc.lv[b] : 0; ring = Math.max(ring * Math.exp(-dt * 5), lvN); };
    const gx0 = nar ? 14 : Math.max(40, ox), gx1 = w - gx0, gy = h - 26, gh = nar ? h - oy - 26 - 58 : h - oy - 26 - 34, TM = .5, tx = (t) => lerp(gx0, gx1, t / TM);
    S.frame = (dt, t) => { g.drawImage(plan, 0, 0, w, h); if (m0()) g.drawImage(cloth, 0, 0, w, h); const c = mod(t + OFF, LOOP), out = 1 - sm(LOOP - 1.1, LOOP - .1, c), D = T1 * C0;
      // 音のつぶ
      const sz = nar ? 1.7 : 2.1; g.fillStyle = PA; const lanes = [[], [], [], []]; for (const s of sc.segs){ const L = s.L; while (L[(s.i + 1) * 6 + 4] <= D) s.i++; const o = s.i * 6, e = L[o + 5]; if (e < .02) continue; const r = D - L[o + 4]; lanes[e > .7 ? 3 : e > .35 ? 2 : e > .12 ? 1 : 0].push(X(L[o] + L[o + 2] * r) - sz / 2, Y(L[o + 1] + L[o + 3] * r) - sz / 2); } lanes.forEach((a, i) => { g.globalAlpha = [.22, .42, .7, 1][i] * out; const z = sz * [.8, .9, 1, 1.15][i]; for (let k = 0; k < a.length; k += 2) g.fillRect(a[k], a[k + 1], z, z); }); g.globalAlpha = 1;
      // 客席へ届いた道
      sc.paths.forEach((p, i) => { if (D < p.d) return; const a = Math.max(i ? .38 : .5, 1 - (D - p.d) / 5) * out; g.globalAlpha = a; g.strokeStyle = RED; g.lineWidth = i ? 1.4 : 2; g.beginPath(); for (let k = 0; k < p.p.length; k += 2) g.lineTo(X(p.p[k]), Y(p.p[k + 1])); g.stroke(); }); g.globalAlpha = 1;
      // 客席の輪
      g.strokeStyle = RED; g.lineWidth = 2.5; g.beginPath(); g.arc(X(ear[0]), Y(ear[1]), ER * K, 0, TAU); g.stroke(); g.fillStyle = `rgba(255,122,77,${.15 + .75 * ring * out})`; g.beginPath(); g.arc(X(ear[0]), Y(ear[1]), ER * K, 0, TAU); g.fill();
      // 手を打つ人：0.35秒まで腕を開き、打つ
      const op = c < .35 ? 1 - ease.inCubic(c / .35) : c < LOOP - .8 ? sm(.6, 1.4, c) * .35 : .35 + .65 * sm(LOOP - .8, LOOP - .1, c), hx = X(src[0]), hy = Y(src[1]); g.fillStyle = PA; g.strokeStyle = PA; g.lineCap = 'round'; const u = K * (nar ? 1.15 : 1); g.beginPath(); g.arc(hx - .85 * u, hy - .38 * u, .25 * u, 0, TAU); g.fill(); g.lineWidth = .42 * u; g.beginPath(); g.moveTo(hx - .87 * u, hy + .15 * u); g.lineTo(hx - .87 * u, Y(1.2) - .62 * u); g.stroke(); g.lineWidth = .17 * u; g.beginPath(); g.moveTo(hx - .93 * u, Y(1.2) - .7 * u); g.lineTo(hx - 1.0 * u, Y(1.2)); g.moveTo(hx - .8 * u, Y(1.2) - .7 * u); g.lineTo(hx - .7 * u, Y(1.2)); for (const s of [-1, 1]){ g.moveTo(hx - .82 * u, hy + .02 * u); g.lineTo(hx - .4 * u, hy + (.12 + s * op * .42) * u); g.lineTo(hx - .02 * u, hy + s * op * .62 * u); } g.stroke();
      // 届いた音の棒
      g.fillStyle = 'rgba(234,241,238,.8)'; g.fillRect(gx0, gy, gx1 - gx0, 1.5); g.font = `700 12px ${FONT}`; g.textBaseline = 'top'; g.textAlign = 'center'; for (const m of nar ? [0, .2, .4] : [0, .1, .2, .3, .4, .5]){ const x = tx(m); g.fillRect(x, gy, 1.5, 5); g.textAlign = m === 0 ? 'left' : m === .5 ? 'right' : 'center'; g.fillText(m ? m.toFixed(1) + '秒' : '0', x, gy + 8); }
      const bw = Math.max(1.4, (gx1 - gx0) * TB / TM - 1), nb = Math.min(TM / TB, Math.floor(T1 / TB) + 1); for (let i = 0; i < nb; i++){ const v = sc.lv[i]; if (!v) continue; const T = i * TB; g.globalAlpha = lerp(.25, 1, out); g.fillStyle = T < direct + .008 ? RED : T < direct + .08 ? '#ffd9b8' : PA; g.fillRect(tx(T), gy - v * gh, bw, v * gh); } g.globalAlpha = 1;
      { const x = tx(Math.min(TM, T1)); g.fillStyle = '#f2b705'; g.beginPath(); g.moveTo(x, gy + 1); g.lineTo(x + 5, gy + 7); g.lineTo(x - 5, gy + 7); g.fill(); } g.textBaseline = 'bottom'; g.textAlign = 'left'; const lb = (s, x, col) => { g.fillStyle = col; g.fillText(s, x, gy - gh - 3); }; if (T1 > direct) lb('じか', tx(direct) - 6, RED); if (T1 > direct + .02) lb('早い返り', tx(direct + (nar ? .055 : .02)), '#ffd9b8'); if (T1 > direct + .08) lb('残響', tx(direct + (nar ? .22 : .14)), PA);
      const ms = '<small>手を打ってから ' + T1.toFixed(3) + '秒</small>'; say((T1 < direct ? '1回の拍手が、輪になって広がる' : T1 < direct + .012 ? 'まず、じかに届く' : T1 < direct + .08 ? '天井と壁で折れた音が、遅れて届く' : m0() ? '幕が音を吸い、あとの返りが少ない' : 'すき間なく重なって、残響になる') + ms); if (A) A.tick(); };
    const m0 = () => st && st.w === 1; el._S = { hist:() => sc.hist, key:() => sol.indexOf(sc) };
  }, { still:5.2, bg:'#1d4c7c', label:'ホールの断面の青写真。舞台から出た音の点の輪が、天井と壁で折れて重なっている', cls:'mx-s-sound-hall' });
    st = MX.panel(el, [['w', '壁', ['かたい壁', '幕を下ろす'], 0]], () => { man = 1; });
    A = sound(el, (ac, out) => { const sr = ac.sampleRate, clap = ac.createBuffer(1, sr * .05, sr), d = clap.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / sr / .006); let cv = null, k = -1, next = 0; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = .6; bp.connect(out); return (t) => { const S = el._S; if (S.key() !== k){ k = S.key(); const H = S.hist(), n = Math.floor(sr * .004), b = ac.createBuffer(2, H.length * n, sr), mx = Math.max(...H); for (let c = 0; c < 2; c++){ const q = b.getChannelData(c); for (let i = 0; i < H.length; i++){ const a = Math.sqrt(H[i] / mx); for (let j = 0; j < n; j++) q[i * n + j] = (Math.random() * 2 - 1) * a; } } if (cv) cv.disconnect(); cv = ac.createConvolver(); cv.buffer = b; cv.connect(bp); next = t + .1; } if (t >= next){ const s = ac.createBufferSource(); s.buffer = clap; s.connect(cv); s.start(t + .02); next = t + 2.4; } }; }, { vol:.5 });
    return () => { A.end(); off(); delete el._S; }; },
  recipe:[['時間', 'はじめの8.4秒で、本物の0.124秒を見せる（約68分の1の速さ）。そのあと少しずつ速め、17秒で1周・本物の約0.7秒まで'], ['音の速さ', '1秒に343m。横37.5m・高さ約16mのホールで、じかの音は約0.060秒で席に届く'], ['つぶの計算', '5200本の線を全方向へ出し、壁・天井・床・客席ではね返す（絵に出すのは2600個）。2回目からは、壁で22%・客席で60%が別の向きに散る'], ['1回で残る強さ', 'かたい壁 87%・幕 30%・舞台 85%・客席 52%'], ['棒の図', '席の半径1.15mの輪を通ったつぶを、0.004秒ごとに足す。高さは32dB分の幅。0.080秒までを「早い返り」にした'], ['色', '青写真 #1d4c7c・線 #eaf1ee・席とじかの音 #ff7a4d・幕 #e9b48f']],
  reduce:'天井で折れた音が、席に届いた瞬間の1枚で止めます。',
  prompt:`音楽ホールの中で、1回の拍手が響きに変わるようすを、青写真ふうの Canvas 2D で作ってください。
・舞台：青 #1d4c7c の紙に、ホールをたてに切った図を生成りの線 #eaf1ee で描く。左が舞台、右へ上がっていく客席、のこぎりのように折れた天井。横37.5m、高さ約16m。壁の外がわに短い斜線。舞台に手を打つ人、客席に人の列、まん中より後ろの1席に朱色 #ff7a4d の輪。
・動き：手を打った瞬間、同じ点から全方向へ数千個のつぶを、1秒343mで飛ばす。壁・天井・客席に当たったら、鏡のようにはね返す（2回目からは一部を別の向きに散らす）。はね返るたびに弱くし、点を薄くする。道は先に全部計算しておき、毎コマは場所を求めるだけにする。
・見え方：1本の輪 → 天井で折れて何本もの弧 → 細かな点が全体に広がる → 薄れて消える。
・時間：はじめの0.12秒を8秒かけて見せ、そのあと速める。17秒で1周。
・席の輪を通ったつぶの強さを0.004秒ごとに足し、下の図に棒を立てる。じかの音は朱、そこから0.08秒までの「早い返り」はうす桃、あとの「残響」は生成り。はじめに届いた数本の道は、輪に着いた瞬間に朱色の線で引く。
・切り替え「かたい壁／幕を下ろす」。自動では1周ごとに入れかわり、ボタンを押したら、選んだ方のままにする。幕では壁と天井にひだのある布を下げ、はね返りで残る強さを87%から30%に下げる。残響の棒が短くなる。
・「音を鳴らす」を押した時だけ、短い拍手の音に、図の棒から作った響きをかけて2.4秒ごとに小さく鳴らす。もう一度押すと止める。
・スマホの幅では、奥行きの短いホールにして、図を下に大きく置く。`,
  code:`// 1つぶの道を、壁に当たるたびに区切って覚える
while (d < 520 && energy > .0008){
  const hit = nearestWall(x, y, dx, dy);            // いちばん近い壁
  path.push([x, y, dx, dy, d, energy]);
  x += dx * hit.t; y += dy * hit.t; d += hit.t;
  const k = dx * hit.nx + dy * hit.ny;              // 鏡のはね返り
  dx -= 2 * k * hit.nx; dy -= 2 * k * hit.ny;
  energy *= hit.curtain ? .30 : .87;                // 布は音を吸う
}
// 席の輪を通った時刻に、強さを足す → 棒の図にも、鳴らす響きにも使う
bins[Math.floor(time / .004)] += energy;` });

/* ---------- 8. 雑音消し（3D・木の柱） ---------- 下の柱＝C0＋n、上の柱＝C1−n(遅れ)。足した高さが、耳に届く音 */
items.push({ name:'雑音消し：逆さの柱をのせると、上が平らになる', en:'Noise Cancelling in Wood', h:460, wide:true, tags:['3D', '木', '足し算', '雑音消し'],
  desc:'イヤホンの雑音消しを、木の柱の足し算で見せます。下のこげ茶の柱は雑音で、左から右へ波打っています。上に浮いた白木の柱は、雑音と<b>高さがちょうど逆</b>の音です。左から順に落ちて重なると、さかい目は波打ったままなのに、<b>上の面だけがぴたりと平ら</b>になり、こけしのゆれが止まります。逆さの音が少し遅れると上がまたゆれ始め、同じ遅れでも、細かい波（高い音）のほうが大きく残ります。イヤホンや防音の紹介、「打ち消す」「つり合う」の説明に使えます。',
  init:(el) => { let st, A; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, CW = .2, N = nar ? 27 : 62, X0 = -N * CW / 2, DZ = nar ? 1.5 : 2.1, C0 = 1.35, C1 = 1.25, HV = nar ? 2.2 : 2.5, KL = TAU / 5.2, KH = TAU / 2.3, V = 1.15, DM = .36;
    S.scene.background = new T.Color('#d7dbd0'); if (nar){ S.cam.fov = 2 * Math.atan(3.45 / 14.1 * h / w) * 180 / PI; S.cam.lookAt(0, 2.72, 0); S.cam.updateProjectionMatrix(); } const tab = S.add(new T.PlaneGeometry(300, 300), S.mat('#b7c6b4', .95)); tab.rotation.x = -PI / 2; tab.castShadow = false;
    // 木目：たての筋。柱の高さが変わっても、筋の向きにのびるだけ
    const grain = (seed, a, b) => { const c = sprite(128, 256, 1, (g) => { const R = rng(seed); g.fillStyle = a; g.fillRect(0, 0, 128, 256); for (let i = 0; i < 90; i++){ g.strokeStyle = b; g.globalAlpha = .06 + R() * .22; g.lineWidth = .6 + R() * 2; const x = R() * 128, q = (R() - .5) * 8; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + q, 80, x - q, 170, x + q / 2, 256); g.stroke(); } }), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
    const geo = new T.BoxGeometry(CW * .985, 1, DZ); geo.translate(0, .5, 0); const mk = (map, seed, dv) => { const m = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ map, roughness:.62 }), N), R = rng(seed), c = new T.Color(); for (let i = 0; i < N; i++){ c.setHSL(.08, .12, .86 + R() * dv); m.setColorAt(i, c); } m.castShadow = m.receiveShadow = true; m.frustumCulled = false; S.scene.add(m); return m; };
    const dark = mk(grain(3, '#7a4a2d', '#2f170a'), 5, .13), pale = mk(grain(8, '#f0d9ae', '#b98a4c'), 6, .13);
    // こけし：上の面に立つ。面が動けば、いっしょにゆれる
    const doll = S.group(), DX = nar ? .55 : 1.7, L = (p, col, r = .5) => { const m = new T.Mesh(new T.LatheGeometry(p.map(q => new T.Vector2(...q)), 40), S.mat(col, r)); m.castShadow = true; doll.add(m); return m; }; L([[0, 0], [.2, 0], [.215, .05], [.19, .42], [.15, .6], [.07, .66]], '#f7ead0'); L([[.216, .1], [.216, .16], [.211, .2]], '#c2351f'); L([[.2, .34], [.198, .4], [.192, .44]], '#c2351f'); const hd = new T.Mesh(new T.SphereGeometry(.205, 32, 24), S.mat('#f7ead0', .5)); hd.position.y = .82; hd.castShadow = true; doll.add(hd); const hair = new T.Mesh(new T.SphereGeometry(.212, 32, 16, 0, TAU, 0, PI * .36), S.mat('#231a17', .45)); hair.position.y = .825; hair.rotation.x = -.25; doll.add(hair); for (const s of [-1, 1]){ const e = new T.Mesh(new T.SphereGeometry(.022, 12, 8), S.mat('#231a17', .4)); e.scale.set(1.6, .5, .5); e.position.set(s * .078, .82, .19); doll.add(e); } doll.position.set(DX, 0, DZ * .18); doll.scale.setScalar(nar ? .9 : 1.15);
    const LOOP = 20, LAG = [[0, 0], [8.8, 0], [10.2, DM, ease.inOutSine], [16.8, DM], [18, 0, ease.inOutSine], [20, 0]], HI = [[0, 0], [12.6, 0], [13.8, 1, ease.inOutSine], [16.8, 1], [18, 0, ease.inOutSine], [20, 0]];
    let lag = 0, hi = 0, dr = 0, s0 = 0, rest = 1, man = false; const n = (x) => { const q = x - s0; return (1 - hi) * (.50 * Math.sin(KL * q) + .10 * Math.sin(KL * 1.7 * q + 1)) + hi * .40 * Math.sin(KH * q); };
    // 落ちる：左から順に。重さで速くなり、ごく小さくはねる
    const fall = (t, i) => { const u = clamp((t - 2.7 - i / N * 1.7) / .75); const d = u < .76 ? (u / .76) ** 2 : 1 - .05 * Math.sin(PI * (u - .76) / .24); return d * (1 - sm(18 + i / N * .7, 19 + i / N * .7, t)); };
    S.sim = (dt, t) => { s0 = t * V; const c = mod(t, LOOP); man = !!(st && st.m === 1); if (man){ lag = damp(lag, st.d, 8, dt); if (Math.abs(lag - st.d) < .002) lag = st.d; hi = damp(hi, st.t, 5, dt); dr = damp(dr, 1, 4, dt); if (dr > .999) dr = 1; } else { const a = track(LAG, c), b = track(HI, c); lag = Math.abs(lag - a) < .03 ? a : damp(lag, a, 8, dt); hi = Math.abs(hi - b) < .04 ? b : damp(hi, b, 6, dt); dr = damp(dr, 0, 4, dt); if (dr < .001) dr = 0; } };
    const M = new T.Matrix4(), q0 = new T.Quaternion(), p = new T.Vector3(), sc = new T.Vector3(), v3 = new T.Vector3(), say = caption(S.box, 'mx-s-sound-wood'), top = new Float32Array(N); let on = 0;
    S.frame = (dt, t) => { const c = mod(t, LOOP); let a = 0, b = 0, sum = 0; on = 0; for (let i = 0; i < N; i++){ const x = X0 + (i + .5) * CW, y = C0 + n(x), u = lerp(fall(c, i), 1, dr), g = C1 - n(x + lag), yb = lerp(HV, y, u); M.compose(p.set(x, 0, 0), q0, sc.set(1, y, 1)); dark.setMatrixAt(i, M); M.compose(p.set(x, yb + .006, 0), q0, sc.set(1, g, 1)); pale.setMatrixAt(i, M); top[i] = yb + g; a += n(x) ** 2; const e = n(x) - n(x + lag); b += e * e; sum += u; } on = sum / N; dark.instanceMatrix.needsUpdate = pale.instanceMatrix.needsUpdate = true; rest = Math.sqrt(b / a);
      const f = (DX - X0) / CW - .5, i0 = Math.floor(f); doll.position.y = lerp(top[i0], top[i0 + 1], f - i0) + .01; doll.rotation.z = Math.atan2(top[Math.min(N - 1, i0 + 2)] - top[i0 - 1], CW * 3) * .75;
      const pct = Math.round(rest * 100); say(on < .02 ? '下は雑音、上は逆さの音<small>山の真上は、谷になっている</small>' : on < .98 ? (c < 10 ? '逆さの柱が、左から順に重なる' : 'もう一度、はなして見る') + '<small>さかい目は、波の形のまま</small>' : lag < .004 ? '上の面が平ら：雑音が消えた<small>さかい目は波打ったまま。残り 1%未満</small>' : lag < .1 ? '逆さの音を、少しずつ遅らせる<small>残り 約' + pct + '%</small>' : hi > .5 ? '高い音は、同じ遅れでも大きく残る<small>残り 約' + pct + '%</small>' : '逆さの音が遅れると、上がゆれる<small>残り 約' + pct + '%</small>');
      if (st && !man){ follow(el, 0, lag, lag.toFixed(2)); st.d = lag; const q = hi > .5 ? 1 : 0; if (q !== st.t){ st.t = q; [...el.querySelectorAll('.mx-seg')[1].children].forEach((b, i) => b.setAttribute('aria-pressed', i === q)); } } if (A) A.tick(); };
    S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); c.font = `900 ${nar ? 12 : 13}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const X = X0 + (nar ? .75 : 1.1), i = Math.round((X - X0) / CW); for (const [s, y, bg, fg] of [['雑音', .42, 'rgba(47,23,10,.9)', '#fbeedd'], ['逆さの音', top[i] - .42, 'rgba(255,249,234,.95)', '#5b3a14']]){ v3.set(X, y, DZ / 2).project(S.cam); const x = (v3.x + 1) / 2 * w, Y = (1 - v3.y) / 2 * h, m = c.measureText(s).width + 12; c.fillStyle = bg; c.fillRect(x - m / 2, Y - 10, m, 20); c.fillStyle = fg; c.fillText(s, x, Y + .5); } c.restore(); };
    el._S = { now:() => [on, lag, hi] };
  }, { cam:[-2.4, 6.1, 12.6], target:[0, 1.95, 0], fov:30, env:.5, sun:2.9, sunColor:'#fff0d6', sunAt:[-6, 8, 5], shadow:8, orbit:false, fit:1.9, still:7.4, bg:'#d7dbd0', label:'波打つこげ茶の木の柱に、逆の高さの白木の柱がのり、上の面が平らになっている', cls:'mx-s-sound-wd' });
    st = MX.panel(el, [['m', '動き', ['自動', '自分で'], 0], ['t', '音', ['低い音', '高い音'], 0], ['d', '遅れ', 0, .9, .01, 0, v => (+v).toFixed(2)]], (s, k) => { if (k !== 'm' && s.m !== 1) el.querySelectorAll('.mx-seg button')[1].click(); });
    A = sound(el, (ac, out) => { const b = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; s.loop = true; const mix = ac.createGain(), F0 = 170, band = (f) => { const q = ac.createBiquadFilter(), g = ac.createGain(); q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 5; g.gain.value = 0; s.connect(q).connect(g).connect(mix); return g; }, lo = band(F0), hg = band(F0 * 5.2 / 2.3), dl = ac.createDelay(.02), inv2 = ac.createGain(); inv2.gain.value = 0; mix.connect(out); mix.connect(dl).connect(inv2).connect(out); dl.delayTime.value = 0; s.start(); return (t) => { const [on, lag, hi] = el._S.now(); to(lo.gain, (1 - hi) * 2.6, t, .05); to(hg.gain, hi * 1.7, t, .05); to(inv2.gain, -on, t, .05); to(dl.delayTime, lag / 5.2 / F0, t, .05); }; }, { vol:.2 });
    return () => { A.end(); off(); delete el._S; }; },
  recipe:[['下の柱（雑音）', '高さ＝1.35＋波。低い音は長さ5.2の波、高い音は長さ2.3の波。右へ1秒に1.15進む'], ['上の柱（逆さの音）', '長さ＝1.25−遅れた波。ずれが0なら、足した高さはどこでも2.6になる'], ['重なり方', '左から順に1.7秒かけて落とす。1本は0.75秒。重さで速くなり、着いた時に5%だけ小さくはねる'], ['遅れ', '8.8秒から0.36だけ遅らせる。残る割合は 2×sin(π×遅れ÷波の長さ)。低い音で約43%（重ねた細かい波も入れると約45%）、高い音で約94%'], ['時間', '1周20秒。はなれて2.7秒 → 重なる → 平らが約3.6秒 → 遅れる → 高い音に変わる → もどる'], ['色', '雑音 くるみ色 #7a4a2d・逆さの音 白木 #f0d9ae・背景 #c3cfbf・こけしの帯 #c2351f']],
  reduce:'柱が重なり、上の面が平らになった1枚で止めます。',
  prompt:`イヤホンの雑音消しのしくみを、木の柱の足し算で見せる3Dの見本を three.js で作ってください。
・舞台：灰みの若草色 #c3cfbf の台を、少し左のななめ上から見る。左上からあたたかい光。
・こげ茶の木 #7a4a2d の細い柱（幅0.2・奥行き2.1）を横に62本すき間なく並べる。高さは 1.35＋波で、波は右へ進む。これが雑音。
・白木 #f0d9ae の柱を同じ数、上に浮かべる。長さは 1.25−波。これが逆さの音。下の山の真上が、谷になる。
・動き：白木の柱が左から1本ずつ落ちて重なる（重さで速くなり、着いたら小さくはねる）。重なると、さかい目は波打ったままで、上の面だけが完全に平らになる。約3.6秒そのまま見せる。
・そのあと、白木の波を少し遅らせる。上の面がゆれ始める。遅れは同じまま、波を細かく（高い音に）すると、もっと大きくゆれる。最後に遅れを0へもどし、柱を持ち上げて、1周20秒でくり返す。
・上の面に、赤い帯のこけしを1つ立てる。面が波打つ間は上下し、面のかたむきに合わせて傾く。平らになると止まる。
・字幕の「残り 約○%」は、上の面のゆれの大きさ÷雑音の大きさで計算する（ずれが0の時は「1%未満」と書く）。
・つまみ「遅れ」と、「低い音・高い音」「自動・自分で」の切り替えを付ける。
・「音を鳴らす」を押した時だけ、小さなざわざわした音を鳴らす。柱が重なる割合に合わせて、同じ音を逆向きにして足し、音も消えていくようにする。もう一度押すと止める。
・スマホの幅では柱を27本にし、近くから見る。`,
  code:`// 下の柱＝雑音、上の柱＝逆さの音
const noise = x => .50 * Math.sin(K * (x - speed * t));
bars.forEach((b, i) => {
  const low = 1.35 + noise(b.x);
  const up  = 1.25 - noise(b.x + delay);     // 逆さ。delay は遅れ
  dark(i).set(0, low);                        // 0 から low まで
  pale(i).set(lerp(floatY, low, fall(i)), up); // low の上にのる
});
// 音も同じ足し算：同じ雑音を、遅らせて −1倍で足す
noiseNode.connect(out);
noiseNode.connect(delayNode).connect(minusGain).connect(out);
minusGain.gain.value = -landedRatio;` });

/* ---------- 9. スピーカーの上の絵の具（3D） ---------- 膜が上がる速さで絵の具が投げ上がる。柱は伸びるほど細り、くびれて玉になる */
items.push({ name:'低い一打で、絵の具が立ち上がる', en:'Paint on a Speaker', h:480, wide:true, tags:['3D', '絵の具', 'スローモーション', '低い音'],
  desc:'スピーカーにゴムの膜を張り、4色の絵の具をのせて、低い音を一打。スローモーションで見ています。<b>先に膜がぐっと沈み、はね上がった膜が絵の具を投げ上げます</b>。柱は伸びるほど細くなり、首がくびれて、先から玉にちぎれて落ちます。強い一打は高く、弱い一打は低い盛り上がりで終わります。音楽の見出し、低音の強さの表現、「力がたまって放たれる」場面に使えます。',
  init:(el) => { let st, A; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, G = 5.2, RM = 2.05, COL = ['#f2401c', '#ffb300', '#009c8c', '#e2206f'];
    S.scene.background = new T.Color('#f7d3bd'); S.sun.shadow.mapSize.set(1024, 1024); const tab = S.add(new T.PlaneGeometry(200, 200), new T.ShadowMaterial({ color:'#7a3420', opacity:.28 })); tab.rotation.x = -PI / 2; tab.position.y = -1.45; tab.castShadow = false;
    // スピーカー：箱とわく、まん中にゴムの膜
    const nav = S.mat('#262d4e', .5), cab = S.box3(4.9, .3, 4.9, nav, .1); cab.position.y = -1.3; { const s = new T.Shape(), q = 2.42, r = .3; s.moveTo(-q + r, -q); s.lineTo(q - r, -q); s.quadraticCurveTo(q, -q, q, -q + r); s.lineTo(q, q - r); s.quadraticCurveTo(q, q, q - r, q); s.lineTo(-q + r, q); s.quadraticCurveTo(-q, q, -q, q - r); s.lineTo(-q, -q + r); s.quadraticCurveTo(-q, -q, -q + r, -q); const o = new T.Path(); o.absarc(0, 0, RM + .06, 0, TAU, true); s.holes.push(o); const pl = S.add(new T.ExtrudeGeometry(s, { depth:.98, bevelEnabled:true, bevelSize:.07, bevelThickness:.05, bevelSegments:4, curveSegments:32 }), nav); pl.rotation.x = -PI / 2; pl.position.y = -1.06; } const ring = S.add(new T.TorusGeometry(RM + .1, .13, 24, 96), S.mat('#c9ced8', .3, .85)); ring.rotation.x = PI / 2; ring.position.y = .02; for (let i = 0; i < 8; i++){ const a = i / 8 * TAU + .2, b = S.cyl(.06, .06, S.mat('#8a90a0', .3, .9), 16); b.position.set(Math.cos(a) * (RM + .1), .15, Math.sin(a) * (RM + .1)); }
    const NRR = 16, NA = 40, mg = new T.CircleGeometry(RM, NA, 0, TAU), mpos = [], midx = []; for (let i = 0; i <= NRR; i++) for (let j = 0; j <= NA; j++){ const r = i / NRR * RM, a = j / NA * TAU; mpos.push(Math.cos(a) * r, 0, Math.sin(a) * r); } for (let i = 0; i < NRR; i++) for (let j = 0; j < NA; j++){ const a = i * (NA + 1) + j, b = a + NA + 1; midx.push(a, a + 1, b, a + 1, b + 1, b); } mg.dispose(); const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(mpos, 3)); geo.setIndex(midx); const mcol = new Float32Array(mpos.length); geo.setAttribute('color', new T.BufferAttribute(mcol, 3)); geo.computeVertexNormals(); const mem = S.add(geo, new T.MeshStandardMaterial({ vertexColors:true, roughness:.5, side:T.DoubleSide })), mc = ['#10142a', '#6f7fb4', '#dfe6ff'].map(c => new T.Color(c));   // 膜：沈むほど暗く、上がるほど明るい。白い輪の印が、上下の目安になる
    const shape = (r) => { const q = clamp(1 - (r / RM) ** 2); return q * q; };
    // 柱：1本ずつ、場所・色・投げ上がる強さを決めておく
    const R = rng(41), cols = []; const NC = nar ? 15 : 17; for (let i = 0; i < NC; i++){ const a = i * 2.39996 + .4, r = Math.sqrt((i + .3) / NC) * 1.32, sh = shape(r); cols.push({ x:Math.cos(a) * r, z:Math.sin(a) * r, r0:.15 + R() * .07, k:(.52 + .48 * sh) * (.8 + R() * .34), out:.10 + R() * .16, c:COL[i % 4], ph:R(), tw:R() * TAU, n:0 }); }
    const mats = COL.map(c => new T.MeshPhysicalMaterial({ color:c, roughness:.2, clearcoat:1, clearcoatRoughness:.08 }));
    // 柱の形：NV 段の輪
    const NV = 21, NS = 10, ang = [...Array(NS + 1)].map((_, j) => [Math.cos(j / NS * TAU), Math.sin(j / NS * TAU)]); const VN = (NV + 1) * (NS + 1), geos = COL.map((q, k) => { const own = cols.filter(c => c.c === q), g = new T.BufferGeometry(), idx = []; own.forEach((c, o) => { c.g = g; c.o = o * VN; for (let i = 0; i < NV; i++) for (let j = 0; j < NS; j++){ const a = c.o + i * (NS + 1) + j, b = a + NS + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }); for (const s of ['position', 'normal']) g.setAttribute(s, new T.BufferAttribute(new Float32Array(own.length * VN * 3), 3)); g.setIndex(idx); S.add(g, mats[k]).frustumCulled = false; return g; });   // 同じ色の柱は、1つの形にまとめる
    const sph = new T.SphereGeometry(1, 16, 10), drops = COL.map((c, i) => { const m = new T.InstancedMesh(sph, mats[i], 90); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; S.scene.add(m); return m; }), pud = COL.map((c, i) => { const m = new T.InstancedMesh(sph, mats[i], 12); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; S.scene.add(m); return m; });
    // 一打：強さの列。HIT 秒に膜がいちばん下、そのあと上がる
    const BD = [3.3, 2.1, 2.9], LEN = 8.3, PW = [1, .42, .8], POW = () => st && st.m ? [0, .42, .72, 1][st.m] : 0, T0 = .75, pw = (n) => POW() || PW[mod(n, 3)], memY = (u, p) => { if (u < 0) return 0; const d = -p, e = .08 + .74 * p; if (u < .45) return d * ease.inOutCubic(u / .45); if (u < T0) return lerp(d, e, ease.inQuad((u - .45) / (T0 - .45))); const q = u - T0; return e * Math.exp(-q * 1.7) * Math.cos(q * 8.5) * (1 - sm(1.5, 1.9, q)); };
    const V0 = 5.25, tipAt = (c, q, p) => { const v = V0 * p * c.k; return v * q - G * q * q / 2; };
    const M = new T.Matrix4(), Q = new T.Quaternion(), P3 = new T.Vector3(), SC = new T.Vector3(), say = caption(S.box, 'mx-s-sound-pt'); let beat = 0, u = 0, p = 1, my = 0, lastP = 0;
    S.sim = (dt, t) => { const tt = t + .3; let n = Math.floor(tt / LEN) * 3, r = mod(tt, LEN); while (r >= BD[mod(n, 3)] && mod(n, 3) < 2){ r -= BD[mod(n, 3)]; n++; } if (n !== beat || !lastP){ beat = n; p = pw(n); lastP = 1; } u = r; if (u > 1.05) u = 1.05 + (u - 1.05) * .7; my = memY(u, p); }; S.sim(0, 0);
    let omy = 9; const cnt = [0, 0, 0, 0], drop = (ci, x, y, z, r, st2) => { const i = COL.indexOf(ci); if (cnt[i] >= 90 || r < .008) return; M.compose(P3.set(x, y, z), Q, SC.set(r / Math.sqrt(st2), r * st2, r / Math.sqrt(st2))); drops[i].setMatrixAt(cnt[i]++, M); };
    const ry = new Float32Array(NV + 1), rr = new Float32Array(NV + 1);
    S.frame = () => { const a = geo.attributes.position; if (Math.abs(my - omy) > .0008){ omy = my; for (let i = 0; i <= NRR; i++){ const y = my * shape(i / NRR * RM); const r0 = i / NRR * RM, dy = i ? my * (shape(r0 + .02) - shape(r0 - .02)) / .04 : 0, nl = 1 / Math.hypot(1, dy); for (let j = 0; j <= NA; j++){ const n = i * (NA + 1) + j; a.setY(n, y); geo.attributes.normal.setXYZ(n, -dy * Math.cos(j / NA * TAU) * nl, nl, -dy * Math.sin(j / NA * TAU) * nl); } const rim = i % 4 === 0 && i, k = clamp(.5 + y * .62), A = k < .5 ? mc[0] : mc[1], B = k < .5 ? mc[1] : mc[2], f = k < .5 ? k * 2 : k * 2 - 1, wh = rim ? .55 : 0, cr = lerp(lerp(A.r, B.r, f), 1, wh), cg = lerp(lerp(A.g, B.g, f), 1, wh), cb = lerp(lerp(A.b, B.b, f), 1, wh); for (let j = 0; j <= NA; j++){ const o = (i * (NA + 1) + j) * 3; mcol[o] = cr; mcol[o + 1] = cg; mcol[o + 2] = cb; } } a.needsUpdate = geo.attributes.color.needsUpdate = geo.attributes.normal.needsUpdate = true; } cnt.fill(0); let nb = 0, nk = 0, hi = 0; const pc = [0, 0, 0, 0];
      for (const c of cols){ const rd = Math.hypot(c.x, c.z), base = my * shape(rd), q = u - T0, v = V0 * p * c.k, tipR = c.r0 * .82; let top = 0, neck = 0, brk = 99; if (q > 0){ top = Math.max(0, tipAt(c, q, p)); brk = (.62 + .22 * c.ph) * Math.min(1, .55 + .45 * p); if (v < 2.5) brk = 99; }
        const lx = c.x / (rd || 1) * c.out, lz = c.z / (rd || 1) * c.out, X = (y) => c.x + lx * y, Z = (y) => c.z + lz * y;
        // 体積をほぼ保つ：伸びるほど細い
        const broke = q > brk, tq = q - brk, yb = broke ? tipAt(c, brk, p) : 0; let H = broke ? Math.max(0, yb * .52 + (v * .35 - G * brk * .3) * tq - G * tq * tq * .5) : top; if (broke) nb++; if (H > hi) hi = H; const wide = c.r0 * (1.15 - .15 * clamp(H)), thin = c.r0 * .95 / Math.sqrt(1 + H * 3.4), blob = tipR * (broke ? .62 : 1) * clamp(H * 3.5, .001, 1);
        const amp = broke ? .25 * Math.max(0, 1 - tq * 3) : clamp((q - .2) / (brk - .2)) ** 2 * .72; if (!broke && brk < 9 && amp > .2) nk++;
        for (let i = 0; i <= NV; i++){ const s = i / NV; let y = s * (H + blob * .9), r = lerp(wide * 1.25, thin, sm(0, .42 / (H + .35), s)); if (H > .05){ const s2 = y / (H + blob); r *= 1 - amp * (.5 + .5 * Math.cos(TAU * (s2 * (2.3 + c.ph * 1.1) + c.ph))) * sm(.18, .5, s2); const d = y - H; if (Math.abs(d) < blob) r = Math.max(r * (d > 0 ? Math.sqrt(Math.max(0, 1 - (d / blob) ** 2)) : 1), Math.sqrt(blob * blob - d * d)); else if (d >= blob * .9) r = 0; } else r = wide * 1.25 * Math.sqrt(Math.max(0, 1 - s * s)), y = s * (.1 + H); ry[i] = y; rr[i] = i === NV ? 0 : r; }
        const g = c.g, ps = g.attributes.position.array, ns = g.attributes.normal.array; for (let i = 0; i <= NV; i++){ const i0 = Math.max(0, i - 1), i1 = Math.min(NV, i + 1), sl = -(rr[i1] - rr[i0]), dy = ry[i1] - ry[i0], l = Math.hypot(sl, dy) || 1; for (let j = 0; j <= NS; j++){ const o = (c.o + i * (NS + 1) + j) * 3, [cx, sx] = ang[j]; ps[o] = X(ry[i]) + cx * rr[i]; ps[o + 1] = base + ry[i] - .01; ps[o + 2] = Z(ry[i]) + sx * rr[i]; ns[o] = cx * dy / l; ns[o + 1] = sl / l; ns[o + 2] = sx * dy / l; } }
        // ちぎれた玉：4つ。上ほど速い
        if (broke) for (let k = 0; k < 4; k++){ const f = [1, .84, .70, .60][k], y0 = yb * f, vy = (v - G * brk) * f + (k === 0 ? .12 : 0), y = y0 + vy * tq - G * tq * tq / 2; const land = my * .3 + .06; if (y + base < land && tq > .1) continue; const sr = c.r0 * [.80, .5, .40, .30][k], wob = 1 + .42 * Math.exp(-tq * 3.2) * Math.cos(tq * 15 + k); drop(c.c, X(y0) + lx * tq * .8, y + base * .3 + .02, Z(y0) + lz * tq * .8, sr, Math.sqrt(wob)); }
        // 根もとのたまり
        const i = COL.indexOf(c.c); if (pc[i] < 12){ M.compose(P3.set(c.x, base + .005, c.z), Q, SC.set(c.r0 * 1.95, .075, c.r0 * 1.95)); pud[i].setMatrixAt(pc[i]++, M); } }
      for (const g of geos) g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; drops.forEach((m, i) => { m.count = cnt[i]; m.instanceMatrix.needsUpdate = true; }); pud.forEach((m, i) => { m.count = pc[i]; m.instanceMatrix.needsUpdate = true; });
      const nm = p > .9 ? '強い一打' : p > .6 ? '中くらいの一打' : '弱い一打', q = u - T0; const nd = cnt[0] + cnt[1] + cnt[2] + cnt[3]; say((u < .46 ? '膜が、先に沈む' : q < .12 ? 'はね上がる膜が、絵の具を投げる' : nd > nb * 2.2 || nk > 2 ? '首がくびれ、先から玉にちぎれる' : nd > 0 ? '玉が、膜へ落ちてもどる' : hi > .12 ? (p < .6 ? '低く盛り上がって、もどる' : '柱が伸びて、細くなる') : '膜のゆれが、しずまる') + '<small>' + nm + '</small>'); if (A) A.tick(); };
    el._S = { now:() => [beat, u, p] };
  }, { cam:[0, 4.1, 9.9], target:[0, .6, 0], fov:30.5, env:.4, sun:3.1, sunColor:'#fff4e6', sunAt:[-4, 8, 5], shadow:5, orbit:true, fit:1.42, still:1.6, bg:'#f7d3bd', label:'スピーカーの膜の上で、4色の絵の具の柱が立ち上がり、先が玉にちぎれている', cls:'mx-s-sound-paint' });
    st = MX.panel(el, [['m', '強さ', ['強弱をつける', '弱', '中', '強'], 0]]);
    A = sound(el, (ac, out) => { let last = -1; const hit = (t, p) => { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(); o.type = 'triangle'; o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(88, t + .09); l.type = 'lowpass'; l.frequency.value = 500; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(p, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + .5); o.connect(l).connect(g).connect(out); o.start(t); o.stop(t + .6); }; return (t) => { const [n, u, p] = el._S.now(); if (u > .02 && u < .6 && last !== n){ last = n; hit(t + .01, p); } }; }, { vol:.3 });
    return () => { A.end(); off(); delete el._S; }; },
  recipe:[['拍', '強い 3.3秒 → 弱い 2.1秒 → 中くらい 2.9秒のくり返し。強さは 1 → 0.42 → 0.8。前の玉が落ちたら、すぐ次の一打'], ['膜', '0.45秒かけて「1.0×強さ」だけ沈み、0.3秒で「0.08＋0.74×強さ」の高さまでだんだん速く上がる。弱い一打は、沈みも浅い。そのあと、だんだん小さくゆれる。沈むほど暗く、上がるほど明るい色にし、白い輪の印を付ける'], ['絵の具の高さ', '膜が上がりきった時に放す。高さ＝速さ×時間−5.2×時間²÷2。速さ＝5.25×強さ×（まん中ほど大きい数）'], ['柱の太さ', 'もとの太さ×0.95÷√(1＋3.4×高さ)。伸びるほど細い'], ['ちぎれ', '放してから約0.6〜0.85でくびれが深くなり、上が4つの玉、下が短い柱に分かれる。玉は少しの間、たてと横にふるえる'], ['スロー', '柱が伸びきる所から、時間を0.7倍に遅くする'], ['色', '絵の具 #f2401c・#ffb300・#009c8c・#e2206f、スピーカー #262d4e、膜 #6f7fb4、背景 #f7d3bd']],
  reduce:'柱の先が玉にちぎれた、いちばん高い瞬間の1枚で止めます。',
  prompt:`スピーカーの上の絵の具が、低い一打で立ち上がるようすを、three.js の3Dのスローモーションで作ってください。
・舞台：あんず色 #f7d3bd の背景に、紺 #262d4e の四角いスピーカーを、ななめ上から見る。まん中に銀のわくと、青みの灰色のゴムの丸い膜。膜には白い輪の印を付け、沈むほど暗く、上がるほど明るくする（上下が読めるように）。膜の上に、朱 #f2401c・山吹 #ffb300・青緑 #009c8c・桃 #e2206f のつやのある絵の具を17か所（スマホは15か所）にたらす。
・まず0.45秒かけて膜が深いお椀のように沈み（半径の約半分）、次の0.3秒で速くはね上がり、まん中が山の形に盛り上がる。沈む深さは一打の強さに比べる（弱い一打は、浅い）。絵の具は、膜が上がりきった瞬間に放される（膜より先に動かさない）。
・絵の具の柱：高さ＝速さ×時間−重さ×時間²÷2。まん中に近いほど速い。伸びるほど細くし、先は丸くふくらませる。
・柱が伸びきるころ、時間を0.7倍に遅くする。首のくびれを深くし、先から大小4つの玉にちぎる。玉は少しふるえながら落ち、残った柱は低くなって、たまりにもどる。
・強さは「強（3.3秒）→弱（2.1秒）→中（2.9秒）」のくり返し。前の玉が落ちたらすぐ次の一打にし、止まって見える時間を作らない。弱い時は低く盛り上がるだけで、ちぎれない。「強弱をつける・弱・中・強」の切り替えを付ける。
・字幕は、いまある玉の数・くびれた柱の数・膜の動きから「膜が、先に沈む」「柱が伸びて、細くなる」「首がくびれ、先から玉にちぎれる」「玉が、膜へ落ちてもどる」と変える。
・「音を鳴らす」を押した時だけ、膜の動きに合わせて、太鼓のような低い音を小さく鳴らす。もう一度押すと止める。`,
  code:`// 膜が上がりきった時からの時間 q で、柱の先の高さを決める
const v = 5.25 * power * strength(r);          // まん中ほど速い
const top = Math.max(0, v * q - 5.2 * q * q / 2);
// 伸びるほど細い（絵の具の量は変わらないので）
const thin = r0 * .95 / Math.sqrt(1 + 3.4 * top);
// くびれ：時間とともに深くなり、ちぎれたら玉にする
const neck = clamp((q - .2) / (cut - .2)) ** 2 * .72;
radius *= 1 - neck * (.5 + .5 * Math.cos(waves * y));
if (q > cut) balls.forEach(b => {
  b.y = b.y0 + b.v * (q - cut) - 5.2 * (q - cut) ** 2 / 2;
});` });

TABS.push({ id:'sound', label:'音を見せる', icon:'♪',
  intro:'声、和音、響き、電波。耳でしか分からない物を、<b>目で追える形</b>にしました。どれも、音を鳴らさなくても意味が伝わります。鳴らしたい時は、下の「音を鳴らす」を押してください（小さな音で鳴り、もう一度押すと止まります）。描き方は、黒い溝・墨と和紙・磁器・切り紙・金属の線・紙のひだ・青写真・木の柱・絵の具と、1件ごとに変えました。',
  sections:[{ title:'音・声・響き・電波', layout:'cards lg', items }] });
const day = '2026年12月23日';
VD.annotate(TABS, {
  'レコードの溝：左右の音が、谷の両側にいる': { source:[['レコードの溝のしくみ（ヤマハ、英語）', 'https://hub.yamaha.com/?p=33644'], ['ステレオのレコード（Radio-Electronics 誌 1958年7月号、英語）', 'https://www.rfcafe.com/references/radio-electronics/stereo-disc-july-1958-radio-electronics.htm'], ['Phonograph record（Wikipedia、英語）', 'https://en.wikipedia.org/wiki/Phonograph_record']], checked:day, verify:'溝がV字で、内側のかべが左、外側のかべが右の音であること、針先の動きが2つの音の足し算になること、LPの外側が1秒に約51cm進むことを本文で確かめました。溝の幅（約0.056mm）は、検索の要約だけで見た値です。うねりの大きさ・色・音の節は見本用で、うねりは見えるように大きくしました。' },
  'うぐいすの声を、筆が書く': { source:[['ウグイスのさえずりの研究（百瀬 1999、京都大学、PDF）', 'https://repository.kulib.kyoto-u.ac.jp/dspace/bitstream/2433/258927/1/mfsku-bn_16_2_55.pdf']], checked:day, verify:'高さの変わらない口笛のあとに、高さがすばやく変わる部分が続くこと、いちばん低い所が約700Hzであること、長い1音で始まる歌と、短い音を同じ高さでくり返して始まる歌があることを論文で確かめました。「ホケキョ」の細かい高さと長さは、耳で聞く形に近づけた見本用の値で、特定の鳥の記録ではありません。' },
  '耳のうずまき：音の高さが、場所に変わる': { source:[['Greenwood function（Wikipedia、英語）', 'https://en.wikipedia.org/wiki/Greenwood_function'], ['Basilar membrane（Wikipedia、英語）', 'https://en.wikipedia.org/wiki/Basilar_membrane']], checked:day, verify:'高さと場所の式、長さ約35mm、入口が高い音・奥が低い音、膜は奥ほど広いことを本文で確かめました。ふくらみの大きさ、波の間かく、ゆれる速さは、見えるように作った値です。器の形も簡単にしてあります。' },
  'あいうえお：口の形が、声の山を動かす': { source:[['日本語の母音の測定（Koopmans-van Beinum 1983、アムステルダム大学、PDF・英語）', 'https://www.fon.hum.uva.nl/archive/1983/Proc7GraafBeinum.pdf'], ['Formant（Wikipedia、英語）', 'https://en.wikipedia.org/wiki/Formant']], checked:day, verify:'山の場所は、論文の表にある日本語の話し手1人の値です。人によって変わります。口の開きで1つ目の山、舌の前後で2つ目の山が動くことも本文で確かめました。3つ目の山、舌と口の絵の形は見本用です。発音の正しさを確かめる図ではありません。' },
  '和音の彫刻：ぴったり合うと、形が止まる': { source:[['Major chord（Wikipedia、英語）', 'https://en.wikipedia.org/wiki/Major_chord'], ['Just intonation（Wikipedia、英語）', 'https://en.wikipedia.org/wiki/Just_intonation'], ['Lissajous knot（Wikipedia、英語）', 'https://en.wikipedia.org/wiki/Lissajous_knot']], checked:day, verify:'ド・ミ・ソが 4:5:6 であること、ピアノの調律（12平均律）ではミが約14セント高く、ソが約2セント低いことを本文で確かめました。見本ではソのずれを省き、ドとソは 2:3 に合わせました。形の変わる速さは、見えるように遅くしてあります。' },
  '電波に声をのせる：ひだの高さと、ひだの間かく': { source:[['Amplitude modulation（Wikipedia、英語）', 'https://en.wikipedia.org/wiki/Amplitude_modulation'], ['Frequency modulation（Wikipedia、英語）', 'https://en.wikipedia.org/wiki/Frequency_modulation']], checked:day, verify:'AMは波の大きさ、FMは波の細かさで音を運ぶこと、FMは大きさが一定なので、大きさに乗った雑音を取り除けることを本文で確かめました（2つとも、長いページの終わりの一部は読んでいません）。雑音が強すぎると、本物のFMの声もくずれます。見本は、弱めの雑音の場合を紙の形にした物です。' },
  'ホールの響き：1回の拍手が、折れて重なる': { source:[['Reverberation（Wikipedia、英語）', 'https://en.wikipedia.org/wiki/Reverberation'], ['ホールのじかの音・早い返り・遅い返りの研究（Haapaniemi・Lokki 2015、アールト大学、PDF・英語）', 'https://users.aalto.fi/~ktlokki/Publs/Haapaniemi_pmmb_2015.pdf']], checked:day, verify:'たくさんの返りが重なって、だんだん弱まるのが残響であることを本文で確かめました。0.080秒までを「早い返り」とした区切りは、論文と国際規格で使われる目安です（聞こえ方の境目は、音によって変わります）。ホールの形、壁と幕の返す強さは見本用です。たての断面だけの平らな計算なので、本物のホールの響きの長さとは合いません。' },
  '雑音消し：逆さの柱をのせると、上が平らになる': { source:[['Active noise control（Wikipedia、英語）', 'https://en.wikipedia.org/wiki/Active_noise_control']], checked:day, verify:'逆さの音を足して消すこと、低い音のほうが消しやすいことを本文で確かめました。残る割合は、遅れた波の引き算から計算しています。見本の計算では、ずれが0なら差も0ですが、本物の雑音はもっと不規則で少し残るので、画面では「1%未満」と書きました。波の形・遅れの大きさ・柱の数は見本用です。' },
  '低い一打で、絵の具が立ち上がる': { source:[['音で絵の具の彫刻を撮る方法（Digital Photography School、英語）', 'https://digital-photography-school.com/paint-sculpture-tutorial/'], ['スピーカーの上の絵の具の高速撮影（GIGAZINE、英語）', 'https://gigazine.net/gsc_news/en/20131017-paint-on-speaker-highspeed-cam']], checked:day, verify:'スピーカーにゴムの膜を張って絵の具をのせること、80〜200Hzの低く短い音がよく跳ぶことを記事で確かめました。柱の高さ・太さ・ちぎれる時間は、記事の説明をもとに作った簡単な式です。鳴らす音は、膜の動きに合わせた作り物です。' },
});
})();

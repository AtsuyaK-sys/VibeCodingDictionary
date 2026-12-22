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
    const { T, w, h } = S, nar = w < 600, V = 2.5, LP = 40, D = .92, P = 2.72, Q = Math.SQRT1_2, NZ = 250, Z0 = 2.6, Z1 = -17, G = [-2, -1, 0, 1, 2];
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
      const rows = ST.map(st => { const o = []; for (let i = 0; i < NZ; i++){ const s = s0 - zs[i], [l, r] = tip(st.g, s), [l2, r2] = tip(st.g, s + .02); o.push([st.g * P + (l + r) * Q, -D + (l - r) * Q, (l2 - l) / .02, (r2 - r) / .02, l, r]); } return o; });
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
    const pf = []; for (let i = 0; i <= 10; i++){ const a = -PI / 2 + i / 10 * (PI / 2 - .42); pf.push(new T.Vector2(Math.max(.0001, Math.cos(a) * r0), Math.sin(a) * r0)); } pf.push(new T.Vector2(.40, .86), new T.Vector2(.40, 1.06)); const cg = new T.LatheGeometry(pf, 12).toNonIndexed(), cn = cg.attributes.position.count, cc = new Float32Array(cn * 3), gem = ['#dfe6e8', '#8fb0c4', '#d9b98a', '#5e7f95', '#c6d6dc', '#a98555'].map(c => new T.Color(c)); for (let i = 0; i < cn; i++){ const q = Math.floor(i / 6), k = gem[(q % 11 * 5 + (q / 11 | 0) * 3 + (q % 11 > 9 ? 1 : 0)) % 6]; cc.set([k.r, k.g, k.b], i * 3); } cg.setAttribute('color', new T.BufferAttribute(cc, 3)); const cone = S.add(cg, dia, st);
    const arm = S.cyl(.2, 6.4, S.mat('#c9ccd0', .28, .95), 32, st); arm.position.set(0, 2.06, -2.95); arm.rotation.x = -PI / 2 + .3; const cup = S.cyl(.38, .36, S.mat('#8f9297', .35, .9), 32, st); cup.position.set(0, 1.2, 0);
    const say = caption(S.box, 'mx-s-sound-lt'), tr = []; let x = 0, y = 0, s0 = 0;
    
    S.sim = (dt, t) => { s0 = t * V + 1.2; const l = L(s0), r = R(s0); x = (l + r) * Q; y = (l - r) * Q; tr.push([l, r]); if (tr.length > 70) tr.shift(); };
    S.frame = (dt, t) => { build(s0); st.position.set(x, -D + y + r0 * Math.SQRT2, 0); st.rotation.z = -x * .22; st.rotation.x = -y * .12;
      const a = eL(s0), b = eR(s0), m = mod(s0, LP), d = duo(s0); say(a < .25 && b < .25 ? '音のない溝は、まっすぐ' : b < .4 ? '左の音だけ：左のかべがうねる<small>針は、斜め45度に動く</small>' : a < .4 ? '右の音だけ：右のかべがうねる<small>針は、反対の斜め45度に動く</small>' : d < .5 ? '左右が同じ音：谷ごと横へうねる<small>針は、まっすぐ横に動く</small>' : '左右がべつの音：両側がちがう形<small>それでも、針は1本だけ</small>'); if (A) A.tick(); };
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
    const Lo = { d:8.4, k:[[.3, 1050, 0], [.38, 1050, .5], [.72, 1050, .7], [.8, 1050, 0], [1.1, 1050, 0], [1.18, 1050, .6], [1.52, 1050, .8], [1.6, 1050, 0], [1.9, 1050, 0], [1.98, 1050, .7], [2.32, 1050, .9], [2.4, 1050, 0], [2.7, 1050, 0], [2.78, 1050, .8], [3.12, 1050, 1], [3.2, 1050, 0], [3.7, 1700, 0], [3.78, 1700, .7], [4.05, 2300, .9], [4.24, 1900, .4], [4.3, 1900, 0], [4.5, 2700, 0], [4.56, 2700, .8], [4.78, 3300, 1], [5.2, 1200, .85], [5.7, 760, .4], [5.95, 720, 0]], w:[[.55, 'ホ', 1050, 1], [1.35, 'ホ', 1050, 1], [2.15, 'ホ', 1050, 1], [2.95, 'ホ', 1050, 1], [3.95, 'ホ', 2300, -1], [4.95, 'ケキョ', 3000, -1.4]] };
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
    n = 1; for (let i = 0; i < Lo.d * 120 && n < 2; i++) step(1 / 120); ts = .28;   // 1枚目から、前の歌の跡がある
    S.sim = (dt) => { step(dt / 2); step(dt / 2); };
    const say = caption(S.box, ''), wash = '#b4402a';
    const songX = (k) => { let x = 0; if (k < n) for (let i = k; i < n; i++) x -= songs[i % 2].d * VX; return x; };
    S.frame = (dt, t) => { g.drawImage(paper, 0, 0, w, h);
      const cam = X0 - ts * VX; g.textBaseline = 'middle';
      for (const f of guide){ const y = Math.round(yOf(f)) + .5; g.strokeStyle = 'rgba(180,64,42,.32)'; g.lineWidth = 1; g.beginPath(); g.moveTo(nar ? 62 : 84, y); g.lineTo(w, y); g.stroke(); }
      for (let k = Math.max(0, n - 2); k <= n; k++){ const sh = sheets[k % 3]; if (sh.i !== k) continue; const x = cam + songX(k); if (x + sh.W < 0) continue; g.drawImage(sh.c, x, 0, sh.W, h); const q = songs[k % 2]; g.fillStyle = '#8c2f1d'; g.textAlign = 'center'; for (const [tm, s, f, d] of q.w){ const a = k < n ? 1 : sm(tm, tm + .35, ts); if (a <= 0) continue; g.globalAlpha = a; g.font = `900 ${nar ? 15 : 19}px "Hiragino Mincho ProN", "Yu Mincho", serif`; const yy = yOf(f) + d * (nar ? 26 : 38); g.fillText(s, x + tm * VX + 8, yy); } g.globalAlpha = 1; }
      g.drawImage(edge, 0, 0, w, h); g.font = `700 12px ${FONT}`; g.textAlign = 'left'; g.fillStyle = '#8c2f1d'; for (const f of guide) g.fillText(f / 1000 + 'kHz', nar ? 14 : 24, yOf(f));
      brush(cam + bx, by); say(P > 0 && F > 1560 ? '「ホケキョ」：高さが一気に折れる<small>縦は音の高さ、太さは声の強さ</small>' : ts < 3.75 && n % 2 === 0 ? '「ホー」：高さが変わらない口笛<small>縦は音の高さ、太さは声の強さ</small>' : n % 2 && ts < 3.3 ? '「ホ・ホ・ホ」：同じ高さで短く切る<small>縦は音の高さ、太さは声の強さ</small>' : P > 0 || ts < 6 ? '「ホケキョ」：高さが一気に折れる<small>縦は音の高さ、太さは声の強さ</small>' : '次の歌の前に、間を置く<small>縦は音の高さ、太さは声の強さ</small>'); if (A) A.tick(); };
    // 筆：竹の軸は少し遅れて傾く。穂は、押すほど太く、動く向きと反対へしなる
    let ax = 0, ay = 0;
    const brush = (x, y) => { const e = nar ? .62 : 1, up = lift * 26 * e, lx = clamp(-vx / 260 - .1, -.6, 0), ly = clamp(-vy / 900, -.5, .5); ax = lerp(ax, lx, .2); ay = lerp(ay, ly, .2); const tx = x + 2, ty = y - up, hx = tx + (46 + ax * -10 ) * e, hy = ty - (86 - ay * 40 - press * 16) * e, dx = hx - tx, dy = hy - ty, ang = Math.atan2(-90, 50 - ay * 40);
      // 影
      g.save(); g.globalAlpha = .2; g.strokeStyle = '#4a3a24'; g.lineCap = 'round'; g.lineWidth = 15 * e; g.beginPath(); g.moveTo(tx + 26 * e + up * .8, ty + 10 * e + up * 1.3); g.lineTo(tx + 250 * e + up, ty - 150 * e + up * 1.6); g.stroke(); g.restore();
      const ux = Math.cos(ang), uy = Math.sin(ang), px = -uy, py = ux, W = (15 + press * 7) * e;
      // 穂
      g.fillStyle = '#17130f'; g.beginPath(); g.moveTo(hx + px * 11 * e, hy + py * 11 * e); g.bezierCurveTo(hx + px * W * 1.2 - ux * 34 * e, hy + py * W * 1.2 - uy * 34 * e, tx + px * W * .7 + ux * 16 * e, ty + py * W * .7 + uy * 16 * e, tx - press * 9 * e, ty + 1); g.bezierCurveTo(tx - px * W * .7 + ux * 18 * e, ty - py * W * .7 + uy * 18 * e, hx - px * W * 1.2 - ux * 34 * e, hy - py * W * 1.2 - uy * 34 * e, hx - px * 11 * e, hy - py * 11 * e); g.fill();
      g.strokeStyle = 'rgba(150,132,110,.5)'; g.lineWidth = 1; for (let i = -2; i <= 2; i++){ g.beginPath(); g.moveTo(hx + px * i * 4 * e, hy + py * i * 4 * e); g.quadraticCurveTo(hx + px * i * 6 * e - ux * 36 * e, hy + py * i * 6 * e - uy * 36 * e, tx + ux * 24 * e + px * i * 3 * e, ty + uy * 24 * e + py * i * 3 * e); g.stroke(); }
      // 軸
      const L = 330 * e, r = 11.5 * e, gr = g.createLinearGradient(hx + px * r, hy + py * r, hx - px * r, hy - py * r); gr.addColorStop(0, '#7d5a28'); gr.addColorStop(.4, '#d9b66c'); gr.addColorStop(.62, '#f0d798'); gr.addColorStop(1, '#8c6630'); g.strokeStyle = gr; g.lineCap = 'butt'; g.lineWidth = r * 2; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + ux * L, hy + uy * L); g.stroke(); g.strokeStyle = '#33251a'; g.lineWidth = r * 2 + 2; g.beginPath(); g.moveTo(hx - ux * 2, hy - uy * 2); g.lineTo(hx + ux * 15 * e, hy + uy * 15 * e); g.stroke(); g.strokeStyle = 'rgba(92,62,24,.75)'; g.lineWidth = 2; for (const q of [110, 240]){ g.beginPath(); g.moveTo(hx + ux * q * e + px * r, hy + uy * q * e + py * r); g.lineTo(hx + ux * q * e - px * r, hy + uy * q * e - py * r); g.stroke(); } };
    el._S = { now:() => [F, P] };
  }, { still:6.3, bg:'#efe5cf', label:'和紙の上で、筆がうぐいすの声の高さをなぞる。まっすぐな線のあと、鋭く跳ね上がって折れる墨の跡', cls:'mx-s-sound-ug' });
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

TABS.push({ id:'sound', label:'音を見せる', icon:'♪',
  intro:'声、和音、響き、電波。耳でしか分からない物を、<b>目で追える形</b>にしました。どれも、音を鳴らさなくても意味が伝わります。鳴らしたい時は、下の「音を鳴らす」を押してください（小さな音で鳴り、もう一度押すと止まります）。描き方は、黒い溝・和紙・磁器・切り紙・木・青写真と、1件ごとに変えました。',
  sections:[{ title:'音・声・響き・電波', layout:'cards lg', items }] });
const day = '2026年12月23日';
VD.annotate(TABS, {
});
})();

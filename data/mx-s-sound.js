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

TABS.push({ id:'sound', label:'音を見せる', icon:'♪',
  intro:'声、和音、響き、電波。耳でしか分からない物を、<b>目で追える形</b>にしました。どれも、音を鳴らさなくても意味が伝わります。鳴らしたい時は、下の「音を鳴らす」を押してください（小さな音で鳴り、もう一度押すと止まります）。描き方は、黒い溝・和紙・磁器・切り紙・木・青写真と、1件ごとに変えました。',
  sections:[{ title:'音・声・響き・電波', layout:'cards lg', items }] });
const day = '2026年12月23日';
VD.annotate(TABS, {
});
})();

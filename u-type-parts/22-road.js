/* ---------- 道路の「おかえり」 ---------- 運転席から見える字の形を先に決め、その1点1点を路面へ写す（写した先が、縦に長くのびた字になる） */
IT.road = { name:'路面の白い線は、運転席の高さまで下りると「おかえり」と読める', en:'Text Painted for the Driver', h:570, wide:true, tags:['かな', '立体', '見る場所で読める', 'カメラ'],
  desc:'夕方の道に、白い線がのびています。真上から見ると、道いっぱいに長くのびた、読みにくい形です。カメラが運転席の高さまで下りると、長い線がちぢんで見え、ヘッドライトの中で「おかえり」と読めます。字は変えず、見る場所だけを変えています。帰省や観光の案内、車や道の仕事、「その場所に来た人だけに届く」と言いたい画面に。',
  init:(el) => { const rm = MX.still(), END = 7.6; return MX.view3(el, (S) => {
    const { T, scene, cam, w, h } = S, nar = w < 600, H = 1.2; S.tone = T.NoToneMapping;
    const ui = document.createElement('div'); ui.className = 'mx-u-type-ui'; ui.innerHTML = `<div class="top"><b><i>この字は、</i><i>帰る人にだけ読める。</i></b><span><i>しおみ町　里帰りバス　</i><i>12月28日（火）から</i></span></div><p class="mx-u-type-sr">夕方の道路に、大きく「おかえり」と書いてあります。運転席の高さから見た時だけ、正しい形に見えます。</p><button type="button" class="go">真上から見る</button>`; S.box.append(ui); const btn = ui.querySelector('.go'), top = ui.querySelector('.top');
    const basic = (c, x) => new T.MeshBasicMaterial({ color:c, ...x }), tex = (W, Hh, f) => { const c = document.createElement('canvas'); c.width = W; c.height = Hh; f(c.getContext('2d'), W, Hh); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    const flat = (W, L, x, z, mat, y = 0) => { const m = new T.Mesh(new T.PlaneGeometry(W, L), mat); m.rotation.x = -PI / 2; m.position.set(x, y, z); scene.add(m); return m; };
    // 決めの1枚のカメラ：地平線の高さ hy と、画角から、下を向く角度を出す
    const fov = nar ? 63 : 34, hy = nar ? .33 : .31, ext = 2 * Math.tan(fov * PI / 360); cam.fov = fov; cam.updateProjectionMatrix();
    const P1 = new T.Vector3(0, H, 0), Q1 = new T.Quaternion().setFromEuler(new T.Euler(-Math.atan((.5 - hy) * ext), 0, 0)); cam.position.copy(P1); cam.quaternion.copy(Q1); cam.updateMatrixWorld(true);
    const ground = (sx, sy) => { const v = new T.Vector3(sx * 2 - 1, 1 - sy * 2, .5).unproject(cam).sub(P1); return P1.clone().addScaledVector(v, -H / v.y); };   // 画面の点 → 路面の点
    /* 路面 */
    const RW = 7.6, road = tex(512, 1024, (g, W, L) => { const r = rng(4); g.fillStyle = '#383a40'; g.fillRect(0, 0, W, L); for (let i = 0; i < 26000; i++){ const v = r(); g.fillStyle = v < .5 ? `rgba(12,13,18,${.35 * r()})` : `rgba(190,190,195,${.2 * r()})`; const s = .8 + r() * 1.6; g.fillRect(r() * W, r() * L, s, s); } }); road.wrapS = road.wrapT = T.RepeatWrapping; road.repeat.set(3, 26);
    flat(RW, 66, 0, -27, basic('#ffffff', { map:road })); flat(120, 140, 0, -50, basic('#39483f'), -.04);
    for (const s of [-1, 1]){ flat(.13, 66, s * (RW / 2 - .28), -27, basic('#cfcabb'), .006); S.box3(.2, .16, 60, basic('#8f8c86'), 0).position.set(s * (RW / 2 + .1), .06, -24); flat(1.3, 60, s * (RW / 2 + .85), -24, basic('#6a6a69'), .12); }
    flat(.14, 40, 0, -32, basic('#f2b035'), .006);
    /* 字：画面の四角（左上から右下）を細かく分け、1点ずつ路面へ写す */
    const X0 = nar ? .07 : .1, wf = 1 - X0 * 2, rows = nar ? ['おか', 'えり'] : ['おかえり'], cell = wf * w / rows[0].length, Y1 = nar ? .885 : .9, Y0 = Y1 - cell * rows.length * .98 / h, NX = 60, NY = 40, pos = [], uv = [], idx = [];
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++){ const p = ground(X0 + wf * i / NX, lerp(Y0, Y1, j / NY)); pos.push(p.x, .012, p.z); uv.push(i / NX, 1 - j / NY); if (i < NX && j < NY){ const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
    const zf = ground(.5, Y0).z, zn = ground(.5, Y1).z, zc = (zf + zn) / 2, geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    const FS = 300, paint = (g) => { const W = g.canvas.width, L = g.canvas.height, r = rng(9); g.clearRect(0, 0, W, L); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#ece7d8'; g.font = `900 ${FS * .98}px "Noto Sans JP", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; rows.forEach((s, j) => [...s].forEach((c, i) => g.fillText(c, (i + .5) * FS, (j + .5) * FS + FS * .02)));
      g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 5200; i++){ g.fillStyle = `rgba(0,0,0,${.5 * r()})`; g.fillRect(r() * W, r() * L, 1 + r() * 3, .8 + r() * 1.4); } };   // ペンキのかすれ
    const cv = document.createElement('canvas'); cv.width = FS * rows[0].length; cv.height = FS * rows.length; const cg = cv.getContext('2d'); paint(cg); const lt = new T.CanvasTexture(cv); lt.colorSpace = T.SRGBColorSpace; lt.anisotropy = 8;
    const letters = new T.Mesh(geo, basic('#ffffff', { map:lt, transparent:true, depthWrite:false })); scene.add(letters);
    document.fonts.load('900 100px "Noto Sans JP"', 'おかえり').then(() => { if (S.box.isConnected){ paint(cg); lt.needsUpdate = true; for (const m of MX._live) if (m.box === S.box) m.adv(0); } });
    /* 空・山・家・電柱 */
    const sky = tex(1024, 512, (g, W, L) => { const k = g.createLinearGradient(0, 0, 0, L); k.addColorStop(0, '#2f4a57'); k.addColorStop(.62, '#2f4a57'); k.addColorStop(.77, '#4b6063'); k.addColorStop(.87, '#c48f62'); k.addColorStop(.95, '#f2ab62'); g.fillStyle = k; g.fillRect(0, 0, W, L); const r = rng(12); g.fillStyle = 'rgba(247,178,110,.28)'; for (let i = 0; i < 16; i++){ const y = L * (.83 + r() * .1), x = r() * W, a = 60 + r() * 190; g.beginPath(); g.ellipse(x, y, a, 1.5 + r() * 4, 0, 0, TAU); g.fill(); }
      g.fillStyle = '#4b5f5c'; g.beginPath(); g.moveTo(0, L); for (let x = 0; x <= W; x += 6) g.lineTo(x, L - 26 - 24 * noise(x / 150, 3) - 7 * noise(x / 40, 8) - 20 * exp(-(((x - 760) / 120) ** 2))); g.lineTo(W, L); g.fill(); });
    const sk = new T.Mesh(new T.PlaneGeometry(150, 46), basic('#ffffff', { map:sky })); sk.position.set(0, 22.6, -92); scene.add(sk);
    const LIT = [], win = (x, y, z, a, b, ry, on) => { const m = new T.Mesh(new T.PlaneGeometry(a, b), basic('#26363c')); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); LIT.push({ m:m.material, on }); };
    const roofG = (W, D, R) => { const s = new T.Shape(); s.moveTo(-W / 2 - .35, 0); s.lineTo(W / 2 + .35, 0); s.lineTo(0, R); s.closePath(); return new T.ExtrudeGeometry(s, { depth:D + .5, bevelEnabled:false }); };
    const house = (x, z, W, D, Hh, R, c, t) => { const f = basic(c), e = basic(new T.Color(c).multiplyScalar(1.35)), m = new T.Mesh(new T.BoxGeometry(W, Hh, D), [e, e, f, f, f, f]); m.position.set(x, Hh / 2, z); scene.add(m); const q = new T.Mesh(roofG(W, D, R), basic('#1f2a30')); q.position.set(x, Hh, z - D / 2 - .25); scene.add(q);
      const s = x < 0 ? 1 : -1, zf2 = z + D / 2 + .03; if (abs(x) > 1){ win(x + s * (W / 2 + .03), 1.55, z + D * .18, D * .24, 1.1, s * PI / 2, t); win(x + s * (W / 2 + .03), 1.55, z - D * .24, D * .16, .9, s * PI / 2, t + .5); } win(x - s * W * .16, 1.6, zf2, W * .26, 1.15, 0, t + .2); if (Hh > 4.4) win(x + s * W * .2, 4, zf2, W * .2, .95, 0, t + .8); };
    house(9.6, -16, 6.6, 7.5, 5.2, 2, '#35464b', 5.9); house(9.4, -28, 6.4, 8, 3.2, 1.7, '#3d4c4d', 6.6); house(9.3, -40, 6.2, 8, 5.2, 1.9, '#465251', 6.2);
    house(-10, -26, 7, 8, 3.1, 1.7, '#38484c', 6.4); house(-9.4, -38, 6.4, 8, 3.2, 1.8, '#42504f', 5.8); house(-1.4, -58, 9, 6, 5.2, 2.4, '#394648', 5.3);
    win(1.7, 1.1, -54.95, 1.2, 2.1, 0, 5.3);
    const pole = basic('#273238'), lamp = [], wire = (x, za, zb, y) => { const q = []; for (let i = 0; i <= 10; i++){ const k = i / 10; q.push(new T.Vector3(x, y - .55 * sin(PI * k), lerp(za, zb, k))); } scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(q), 14, .018, 4), pole)); };
    const PZ = [6, -11, -37, -50]; PZ.forEach((z, i) => { const p = new T.Mesh(new T.CylinderGeometry(.11, .15, 8.4, 10), pole); p.position.set(-5.1, 4.2, z); scene.add(p); const a = new T.Mesh(new T.BoxGeometry(1.7, .1, .1), pole); a.position.set(-5.1, 7.6, z); scene.add(a); const b = new T.Mesh(new T.BoxGeometry(1.5, .07, .07), pole); b.position.set(-4.45, 4.47, z); scene.add(b); const l = new T.Mesh(new T.BoxGeometry(.6, .1, .2), basic('#ffe2a0')); l.position.set(-3.9, 4.4, z); scene.add(l); if (PZ[i + 1] != null) for (const x of [-5.85, -5.1, -4.35]) wire(x, z, PZ[i + 1], 7.7); });
    const glow = (W, L, x, z, f) => flat(W, L, x, z, basic('#ffffff', { map:tex(256, 256, f), transparent:true, blending:T.AdditiveBlending, depthWrite:false, opacity:0 }), .02);
    const pool = (g) => { const k = g.createRadialGradient(128, 128, 0, 128, 128, 128); k.addColorStop(0, 'rgba(255,196,110,.42)'); k.addColorStop(.5, 'rgba(255,180,90,.14)'); k.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = k; g.fillRect(0, 0, 256, 256); };
    for (const z of [-11, -37, -50]){ const m = glow(9, 9, -2.6, z, pool); m.material.opacity = 1; }
    const beam = glow(9.4, 22, 0, -11.6, (g) => { const I = g.createImageData(256, 256), r = rng(3); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++){ const k = 1 - y / 255, wd = 26 + k * 74, v = (exp(-(((x - 96) / wd) ** 2)) + exp(-(((x - 160) / wd) ** 2))) * sm(0, .12, k) * (1 - sm(.3, 1, k)) * sm(0, 40, min(x, 255 - x)) * .15, o = (y * 256 + x) * 4, n = r() - .5; I.data[o] = 255 * v + n; I.data[o + 1] = 236 * v + n; I.data[o + 2] = 196 * v + n; I.data[o + 3] = 255; } g.putImageData(I, 0, 0); });
    /* カメラ：真上（A）→ 運転席（B）。k=0〜1。真上では、字の上をゆっくり横へなぞる */
    const QA = new T.Quaternion().setFromEuler(new T.Euler(-PI / 2, 0, 0)), HA = nar ? 6.4 : 5.2, HM = nar ? 6.4 : 8.6, pA = new T.Vector3(); let k = rm ? 1 : 0, man = null, Tm = 0, go = rm;
    btn.onclick = () => { man = (man ?? 1) > .5 ? 0 : 1; btn.textContent = man ? '真上から見る' : '運転席から見る'; if (rm || Tm < END) Tm = max(Tm, END); if (rm){ k = man; S.frame(0); for (const m of MX._live) if (m.box === S.box) m.adv(0); } };
    S.sim = (dt) => { if (!go){ const b = S.box.getBoundingClientRect(); if (min(b.bottom, innerHeight) - max(b.top, 0) < min(b.height, innerHeight) * .5) return; go = true; } Tm += dt; if (man != null) k = clamp(k + (man ? 1 : -1) * dt / 2.6); else k = clamp((Tm - 1.8) / 3.3); };
    S.frame = () => { const e = ease.inOutCubic(k), drift = pr(Tm, 0, 3, ease.inOutSine);      // 押して真上へもどった時は、字の全体が入る高さまで上がる
      if (man == null) pA.set(lerp(nar ? -2.25 : -2.2, .1, drift), HA, zc + lerp(.6, -.3, drift)); else pA.set(0, HM, zc);
      const say = man == null ? pr(Tm, 4.4, .5) : 1; top.style.opacity = man == null ? say : e; btn.style.opacity = say; btn.style.visibility = say > 0 ? 'visible' : 'hidden';
      cam.position.lerpVectors(pA, P1, e); cam.position.y = lerp(pA.y, H, ease.inOutCubic(clamp(k * 1.02))); cam.quaternion.slerpQuaternions(QA, Q1, ease.inOutSine(clamp(k * 1.08 - .04)));
      const lit = man == null ? Tm : END; beam.material.opacity = .95 * pr(lit, 4.5, .5) * e; LIT.forEach(q => q.m.color.set('#26363c').lerp(aim2, pr(lit, q.on - .7, .25))); };
    const aim2 = new T.Color('#ffcf7a');
    S.box.addEventListener('click', (e) => { const b = e.target.closest('.mx-play'); if (b && /止/.test(b.textContent) && man == null && Tm >= END){ Tm = 0; } });
  }, { cls:'mx-u-type mx-u-type-road', still:END, orbit:false, sun:false, fit:.01, fov:34 }); },
  recipe:[['画面（決めの1枚）', '地平線は上から31%。字は横幅の80%、下の約3分の1をうめる。題は左上に25px、日付は14px'], ['路面の字', '運転席（高さ1.2m）から見て正しい形になるように、画面の上の点を1つずつ路面へ写す。写した字は、長さ4.2m、幅は手前2.7m・奥6.1m。1字の幅の、およそ4倍の長さになる'], ['色', 'アスファルト #383a40、字 #ece7d8、暗い青緑の空 #2f4a57 と家。地平線だけ夕焼け #f2ab62、まん中の線と窓は黄 #f2b035・#ffcf7a'], ['はじめ', '0〜1.8秒は、高さ5.2m（スマホは6.4m）から真下を見て、道のはしから字の上へなぞる。歩道と道のはしの線も入れて、道だと分かるようにする'], ['下りる', '1.8〜5.1秒で、向きを真下から前へ起こしながら、運転席へ下りる'], ['明かり', '4.5秒にヘッドライト。4.6秒につき当たりの家、つづいて6.7秒までに、ほかの窓が1つずつつく。題とボタンは4.4秒から出す'], ['ペンキ', '字に細かい欠けを5200か所。ふちは、はっきり残す'], ['スマホ', '「おか／えり」の2行に分け、横幅の86%にする']],
  reduce:'運転席から「おかえり」と読め、窓に明かりがついた、7.6秒の1枚で止めます。ボタンを押すと、真上からの絵に切りかわります。',
  prompt:`里帰りの案内画面を、3D（three.js）で作ってください。夕方の道路に白いペンキで「おかえり」と書いてあり、運転席の高さから見た時だけ、正しい形に読めます。
・主役：路面の「おかえり」。決めの1枚では、画面の横幅の80%をうめる。書体は太さ900のゴシック。
・字の作り方（いちばん大事）：字をただ縦に引きのばさない。先に、運転席のカメラ（高さ1.2m、縦の画角34度）から見た画面の上に、字を入れる四角を決める。その四角を縦40・横60に分け、カメラから各点へのばした線が路面に当たる所を計算して、そこに字の絵をはる。路面では、手前がせまく奥が広い、長さ約4mの字になる。
・はじめ（0〜1.8秒）：高さ5.2m（スマホは6.4m）から真下を見て、道のはしから字の上へゆっくり動く。歩道と道のはしの線を入れて、「道に引いた白い線」だと分かるようにする。寄りすぎない。題もボタンも、まだ出さない。
・下りる（1.8〜5.1秒）：向きを真下から前へ起こしながら、運転席の位置へなめらかに下りる。最後の位置と向きは、字を計算したカメラと必ず同じにする。
・明かり：下りきるころにヘッドライトで路面を照らし、つき当たりの家の戸口、ほかの家の窓の順に、1つずつ明かりをつける。
・背景：道の幅は7.6m。両側に影絵のような家、左に電柱と電線、奥のつき当たりに1軒の家。影の計算は使わず、色の面だけで見せる。
・色：アスファルト #383a40、字 #ece7d8、空 #2f4a57、地平線の夕焼け #f2ab62、窓 #ffcf7a。空のほとんどは暗いままにして、夕焼けは地平線のすぐ上だけ。
・文字：左上に25pxの題と14pxの日付。右下に「真上から見る／運転席から見る」の切りかえボタン。押すと2.6秒で行き来する。
・スマホ：「おか／えり」の2行にして、横幅の86%まで大きくする。
・読み上げ：道路に何と書いてあるかを文で伝える。動きを減らす設定では、読める場所で止める。
・入れない物：車の絵、ハンドル、本物の交通標識、レンズの光。`,
  code:`// 画面の点(sx, sy) → 路面の点。カメラは「決めの1枚」の位置と向きにしておく
const ground = (sx, sy) => {
  const v = new THREE.Vector3(sx * 2 - 1, 1 - sy * 2, 0.5).unproject(camera).sub(eye);
  return eye.clone().addScaledVector(v, -eye.y / v.y);   // 高さ0になるまでのばす
};
for (let j = 0; j <= 40; j++) for (let i = 0; i <= 60; i++){
  const p = ground(左 + 幅 * i / 60, lerp(上, 下, j / 40));
  position.push(p.x, 0.012, p.z);
  uv.push(i / 60, 1 - j / 40);
}
// カメラ：位置は直線で、向きは回転どうしをまぜる
camera.position.lerpVectors(真上, 運転席, easeInOutCubic(k));
camera.quaternion.slerpQuaternions(真下を向く, 前を向く, easeInOutSine(k));`,
};
NOTE.road = { checked:CK, verify:'字ののび方は、カメラの高さと画角から計算した、この見本だけの値です。本物の道路の文字の寸法や、道路に書いてよい言葉の決まりを示すものではありません。' };

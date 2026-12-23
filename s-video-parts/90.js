/* ---------- 回る彫刻（3D・立体ゾートロープ） ---------- 羽の形が少しずつちがう鳥が12羽。台は止まらずに回る。
   カメラが1秒に10こま写すので、1こまに「ちょうど1羽ぶん」回ると、同じ席に次の形の鳥が来て、羽ばたいて見える。 */
items.push({ name:'回る彫刻：1こまに1羽ぶんで、羽ばたきだす', en:'3D Zoetrope Sync', h:480, wide:true, tags:['three.js', 'こま撮り', '彫刻', '目の錯覚'],
  desc:'丸い台の上に、羽の形が少しずつちがう焼き物の鳥が12羽ならんでいます。どの鳥も台に止めてあり、羽の形も変わりません。回っているのは台だけです。それなのに、1秒に10こま写すカメラで見て、台が<b>1こまに、ちょうど1羽ぶん</b>回ると、どの鳥もその場で羽ばたきだします。同じ席に、次の形の鳥が入れ替わるからです。まず、真ん中のいちばん手前の席だけを見てください。次に、赤い鳥を目で追うと、となりの席へ飛び移っていくのが見えます。速さが少しずれると、鳥の列はゆっくり進んだり、もどったりします。商品をぐるりと見せる映像や、止まった物が動きだす表紙に使えます。',
  init:(el) => { let st = null, touched = false; const nar0 = el.clientWidth < 600, V = MX.view3(el, (S) => {
      const { T, box, scene } = S, say = caption(box, 'mx-s-video-zo'), N = 12, SEC = TAU / N, FPS = 10, disc = S.group(), RB = 3.02;
      const white = S.mat('#f3eee4', .42), red = S.mat('#dd4326', .4), gold = S.mat('#c79a4b', .3, .85), base = S.mat('#5b9180', .7);
      // 台：1枚の円盤と、真ん中の低い段
      const lathe = (pts, m, p = disc) => S.add(new T.LatheGeometry(pts.map(a => new T.Vector2(...a)).reverse(), 96), m, p);
      lathe([[0, 0], [4.02, 0], [4.08, -.06], [4.08, -.26], [4.0, -.32], [0, -.32]], base); lathe([[0, .3], [1.32, .3], [1.38, .24], [1.38, 0]], S.mat('#285549', .5)); lathe([[4.09, -.07], [4.13, -.1], [4.13, -.2], [4.09, -.23]], gold);
      scene.fog = new T.Fog('#2c5e51', nar0 ? 12.6 : 9.6, nar0 ? 19 : 15);   // 奥の列は、背景の色へしずむ。手前の列だけがはっきり見える
      const foot = S.add(new T.CylinderGeometry(.7, 1.3, .7, 64), S.mat('#22463d', .6)); foot.position.y = -.68;
      const fill = new T.DirectionalLight(0xffeedd, 1.1); fill.position.set(1, -1.5, 9); scene.add(fill);   // 手前からの弱い光。こちらへ上がった羽の裏が、灰色の板に見えないように
      // 鳥：体は1つながりの回転体を曲げた物。羽は2つに折れ、先が遅れて動く
      const bodyG = (() => { const n = 26, m = 14, p = [], ix = []; for (let i = 0; i <= n; i++){ const u = i / n, x = lerp(-.62, .62, u), r = .148 * Math.pow(Math.sin(PI * Math.pow(u, .9)), .8) * (u < .3 ? .55 + 1.5 * u : 1) * (u > .74 ? 1 - .32 * sm(.74, .84, u) + .16 * sm(.84, .92, u) : 1), y = .05 * Math.sin(PI * u) + (u > .7 ? .09 * sm(.7, 1, u) - .10 * sm(.93, 1, u) : 0), fl = u < .22 ? lerp(.28, 1, u / .22) : 1, wd = u < .22 ? lerp(1.9, 1, u / .22) : 1; for (let j = 0; j < m; j++){ const a = j / m * TAU, q = Math.max(.004, r + (u < .1 ? .035 * (1 - u * 10) : 0)); p.push(x, y + Math.sin(a) * q * fl, Math.cos(a) * q * wd); if (i < n){ const A = i * m + j, B = i * m + (j + 1) % m; ix.push(A, B, A + m, B, B + m, A + m); } } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; })();
      const wingG = (a1, a2, s) => { const ns = 14, nc = 6, p = [], ix = []; for (const sd of [1, -1]) for (let i = 0; i <= ns; i++){ const u = i / ns, L = 1.14, l = u * L, e = .46, ang = a1 + (a2 - a1) * sm(.3, .62, u), k = Math.min(l, e), m1 = clamp(l - e, 0, .16), m2 = Math.max(0, l - e - .16), am = (a1 + ang) / 2, y = Math.sin(a1) * k + Math.sin(am) * m1 + Math.sin(ang) * m2, z = .07 + Math.cos(a1) * k + Math.cos(am) * m1 + Math.cos(ang) * m2, ch = .42 * (1 - .3 * u) * Math.pow(Math.max(0, 1 - Math.pow(u, 1.9)), .8) + .012, x0 = .24 + .14 * Math.sin(u * PI * .9) - .62 * u * u; for (let j = 0; j <= nc; j++){ const c = j / nc, th = .032 * (1 - u * .7) * Math.sin(PI * Math.sqrt(c)) + .004; p.push(x0 - c * ch, y + .055 + .04 * Math.sin(PI * c) + sd * th * .5, s * z); } } const row = nc + 1, off = (ns + 1) * row; for (let q = 0; q < 2; q++) for (let i = 0; i < ns; i++) for (let j = 0; j < nc; j++){ const A = q * off + i * row + j, B = A + row; if ((q === 0) === (s > 0)) ix.push(A, B, A + 1, B, B + 1, A + 1); else ix.push(A, A + 1, B, B, A + 1, B + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
      for (let i = 0; i < N; i++){ const f = mod(-i / N, 1), a = f * TAU, m = i ? white : red, g = S.group(disc); g.rotation.y = i * SEC;   // となりの席ほど、1こまずつ形が進んでいる
        const b = S.group(g); b.position.set(0, 1.5 - .13 * Math.sin(a + .5), RB); b.rotation.z = .1 + .08 * Math.cos(a); b.scale.setScalar(1.22); S.add(bodyG, m, b); const a1 = .12 + .66 * Math.sin(a), a2 = .02 + .98 * Math.sin(a - .95); for (const s of [-1, 1]) S.add(wingG(a1, a2, s), m, b); const beak = S.add(new T.ConeGeometry(.03, .13, 12), gold, b); beak.rotation.z = -PI / 2 - .15; beak.position.set(.665, .02, 0);
        const y0 = b.position.y - .06, rod = S.add(new T.CylinderGeometry(.016, .016, 1, 8), gold, g); rod.scale.y = y0; rod.position.set(0, y0 / 2, RB);
        const pin = S.add(new T.CylinderGeometry(.13, .15, .07, 24), i ? gold : red, g); pin.position.set(0, .035, RB); }
      // 描く回数を減らすため、同じ素材の物を1つの形にまとめる
      { disc.rotation.y = 0; disc.updateMatrixWorld(true); const by = new Map(); disc.traverse(o => { if (o.isMesh){ if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(o); } });
        for (const [m, L] of by){ const P = [], Nm = [], I = []; for (const o of L){ const q = o.geometry.clone().applyMatrix4(o.matrixWorld), b = P.length / 3, a = q.attributes, id = q.index.array; for (let i = 0; i < a.position.array.length; i++){ P.push(a.position.array[i]); Nm.push(a.normal.array[i]); } for (let i = 0; i < id.length; i++) I.push(id[i] + b); q.dispose(); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Nm, 3)); g.setIndex(I); by.set(m, g); for (const o of L) if (o.geometry !== bodyG) o.geometry.dispose(); }
        bodyG.dispose(); disc.clear(); for (const [m, g] of by) S.add(g, m, disc); }
      let rot = 0, tick = 0, sp = 1, eff = 1; disc.rotation.y = rot; const LOOP = 19, auto = (t) => track([[0, 1], [4.6, 1], [5.2, 1.045], [7.8, 1.045], [9.4, .07], [12.6, .07], [14.2, .955], [16.4, .955], [17, 1], [19, 1]], t % LOOP, ease.inOutSine);
      S.sim = (dt, t) => { sp = touched ? damp(sp, st.v, 6, dt) : auto(t); if (Math.abs(sp - 1) < .002) sp = 1; tick += dt * FPS; while (tick >= 1){ tick -= 1; const slip = rot / SEC - Math.round(rot / SEC); eff = !touched && sp === 1 && Math.abs(slip) > .002 ? 1 - clamp(slip * .2, -.02, .02) : sp; rot += eff * SEC; disc.rotation.y = rot; } };
      S.frame = () => { if (!touched) follow(el, 0, Math.round(eff * 100) / 100, eff.toFixed(2) + '羽'); const e = eff, d = e - 1; say((Math.abs(d) < .006 ? 'その場で、羽ばたいて見える' : e < .3 ? '鳥は台に付いたまま。台ごと回る' : Math.abs(d) < .12 ? (d > 0 ? '少し速いと、列が前へ飛ぶ' : '少しおそいと、列がうしろへ') : e < 1 ? '1羽ぶんに、まだ足りない' : '1羽ぶんを、こえている') + `<small>1こまに ${e.toFixed(2)}羽ぶん回る</small>`); };
      if (S.controls){ S.controls.minPolarAngle = .5; S.controls.maxPolarAngle = 1.4; }
    }, { cam:nar0 ? [0, 10, 10.8] : [0, 6.2, 11], target:nar0 ? [0, .9, 0] : [0, .35, .35], fov:nar0 ? 34 : 29, fit:nar0 ? 1.15 : 2, env:.6, sun:3, sunAt:[-5, 8, 5], sunColor:0xfff0d6, shadow:6, exposure:.98, bg:'radial-gradient(circle at 42% 40%, #3f7565, #1f4238 75%)', still:2, cls:'mx-s-video-tall', label:'丸い台に、羽の形が少しずつちがう鳥の彫刻が12羽ならんで回る。速さが合うと、鳥がその場で羽ばたいて見える' });
    st = MX.panel(el, [['v', '1こまに回る量', 0, 1.2, .01, 1, v => v.toFixed(2) + '羽']], () => { touched = true; }); return V; },
  recipe:[['鳥', '12羽。羽ばたき1回を12の形に分け、となりへ1つずつ形をずらして置く。1羽は赤'], ['カメラ', '1秒に10こま。こまの間は、前の絵のまま止める'], ['回る速さ', '19秒で1周。1こまに1羽ぶん（1.2秒で1回転）を4.6秒 → 1.045羽ぶんを2.6秒 → 0.07羽ぶんを3.2秒 → 0.955羽ぶんを2.2秒 → 1羽ぶんへ'], ['羽', '付け根は中心から約38度ずつ、先は約56度ずつ上下。先は約54度ぶん遅れる'], ['奥のうすさ', '奥の列は、背景の緑 #2c5e51 へしずめる。手前の列だけが白く見える'], ['色', '白い焼き物 #f3eee4、赤 #dd4326、金 #c79a4b、台 #5b9180、背景 #3f7565〜#1f4238']], reduce:'鳥がならんだ1枚で止めます。', prompt:`回る円盤の上の、動かない鳥の彫刻が、羽ばたいて見えだす「立体ゾートロープ」を three.js で作ってください。
・深い緑の背景 #3f7565〜#1f4238。少し明るい緑の丸い台 #5b9180（半径4.1、金のふち）の全体を、下も切らずに見せる。左上から暖かい光。
・台の上に、白い焼き物 #f3eee4 の鳥を12羽、30度ずつ並べる。金の細い棒で支え、頭は回る向き。体は1つながりのなめらかな形、羽は途中で折れて、先が付け根より遅れて上下する。
・12羽の羽の形は、羽ばたき1回を12に分けた物。同じ席に、次のこまで「次の形」が来るように、1羽ずつ形をずらす。鳥そのものは動かさない。1羽だけ赤 #dd4326 にする。
・手前の鳥を大きく、はっきり見せる。羽は先へ行くほど細く、うしろへ反らせる。手前から弱い光を足し、羽の裏を灰色にしない。カメラは斜め上（約30度）から近づけ、奥の列が手前の列に重ならない高さにする。奥の列は霧で背景の緑 #2c5e51 へしずめる。いちばん手前の席は、画面の真ん中に置く。スマホでは見下ろしを約40度にして引き、12羽と台の全部を左右で切らずに入れる。
・主役のしくみ：台は連続して回るが、画面に出す角度は1秒に10回だけ新しくする（10こまのカメラ）。1.2秒で1回転なら、1こまにちょうど1羽ぶん（30度）回り、どの席の鳥も、その場で羽ばたいて見える。羽の形を時間で変えることは、しない。
・時間（19秒で1周）：はじめから羽ばたいて見える（1こまに1羽ぶんを4.6秒）→ 1.045羽ぶんにすると、鳥の列がゆっくり前へ進む → 0.07羽ぶんまで遅くして、鳥は台に付いたままで、台ごと回っているだけだと3.2秒見せる → 0.955羽ぶんで、列がゆっくりうしろへ流れる → また1羽ぶんへ。
・明るさを点滅させて止める方法は使わない（目に悪いため）。
・「1こまに回る量」のつまみ（0〜1.2羽ぶん）を付ける。左上に「1こまに何羽ぶん回ったか」と、それで決まる1文を出す。ドラッグで見る向きを変えられる。`, code:`// 形は、作る時に1羽ずつずらすだけ。あとは変えない
for (let i = 0; i < 12; i++){
  const phase = ((12 - i) % 12) / 12;                 // となりの席ほど、1こま分ちがう
  const bird = makeBird({ wing: .66 * Math.sin(phase * Math.PI * 2) });
  bird.rotation.y = i * Math.PI * 2 / 12;
  disc.add(bird);
}
// 角度は、1秒に10回だけ新しくする（10こまのカメラで見た絵）
tick += dt * 10;
while (tick >= 1){ tick--; angle += birdsPerFrame * Math.PI * 2 / 12; disc.rotation.y = angle; }` });
SRC['回る彫刻：1こまに1羽ぶんで、羽ばたきだす'] = { source:[['Zoetrope（Wikipedia。立体の模型をならべた物、1887年にカモメの羽ばたきの石こう模型10個を使った例、回る速さと光の合わせ方がずれると進む・もどること。英語）', 'https://en.wikipedia.org/wiki/Zoetrope']], checked:'2026年12月23日', verify:'少しずつ形のちがう模型を円に並べ、1つぶん回るごとに見せると動いて見えること、速さが少しずれると前後へゆっくり流れることは資料のとおりです。本物は、一瞬だけ光る照明や、細いすき間を使います。見本は、目に負担をかけないように、点滅させずに「1秒10こまのカメラ」で見た絵にしました。鳥の形と速さは見本用です。羽の形は、鳥の種類を表した物ではありません。' };

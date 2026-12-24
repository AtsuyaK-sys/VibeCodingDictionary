/* 3Dの表現集 — 実務のUI
   奥行き・重なり・視点・影という立体の性格を、どの仕事の画面にもある部品へ移した見本。
   three.js を使うのは「指で回せる商品の立体表示」だけ。ほかは CSS の perspective と影で作る。
   型の使い方は data/mx-use-core.js の先頭。 */
(function(){
const IT = {}, CK = '2026年12月25日';
// 立体ができる（または、出せないと分かる）まで待つ
const ready = async (u) => { for (let i = 0; i < 100 && !u.root.classList.contains('is-3d') && u.$('.retry').hidden; i++) await u.wait(100); await u.wait(500); };

IT.viewer = US.item({
  cls:'ud-case', name:'指で回せる商品の立体表示', en:'3D product viewer', tags:['商品ページ', '立体', '色の切りかえ'],
  desc:'旅行かばんの店の商品ページです。<b>指やマウスで左右に回せて、「前・横・うしろ・底」のボタンなら、見たい向きでぴたりと止まります。</b>止まった向きに合わせて、厚みや車輪の説明が1文だけ出ます。立体が届くまでと、立体を出せない端末では、同じ向きの絵を見せるので、買い物は止まりません。',
  html:`
    <div class="page">
      <div class="view">
        <div class="pic" role="img"></div>
        <div class="say"><p class="text" role="status"></p><button type="button" class="retry" hidden>もう一度読み込む</button></div>
      </div>
      <div class="turn">
        <div class="views" role="group" aria-label="見る向き">
          <button type="button" data-v="front">前</button><button type="button" data-v="side">横</button><button type="button" data-v="back">うしろ</button><button type="button" data-v="base">底</button>
        </div>
        <input type="range" class="dial" min="-180" max="180" step="5" value="-30" aria-label="左右に回す">
        <p class="fact"></p>
      </div>
      <div class="info">
        <h3>前開きの旅行ケース 36L</h3>
        <p class="price">28,600円<span>税込・送料込み</span></p>
        <fieldset><legend>色　<b class="cname"></b></legend>
          <div class="colors">
            <label><input type="radio" name="ud-case-c" value="#24405e" data-n="濃紺" checked><i style="background:#24405e"></i><span>濃紺</span></label>
            <label><input type="radio" name="ud-case-c" value="#7f9a8c" data-n="青磁"><i style="background:#7f9a8c"></i><span>青磁</span></label>
            <label><input type="radio" name="ud-case-c" value="#c7402d" data-n="朱"><i style="background:#c7402d"></i><span>朱</span></label>
            <label><input type="radio" name="ud-case-c" value="#c9c6bd" data-n="砂" data-out="1"><i style="background:#c9c6bd"></i><span>砂</span></label>
          </div>
        </fieldset>
        <p class="stock"></p>
        <button type="button" class="buy"></button>
        <p class="result" role="status"></p>
        <dl><dt>重さ</dt><dd>2.9kg</dd><dt>入る量</dt><dd>36L（2〜3泊の荷物）</dd><dt>外がわ</dt><dd>ポリカーボネート</dd><dt>保証</dt><dd>5年。車輪と引き手は何度でも修理</dd></dl>
      </div>
    </div>`,
  css:`
    .ud-case{
      --shell:#24405e;       /* ケースの色。色のボタンで変わる */
      --ink:#111; --sub:#5b5f63; --line:#c9cccf; --stage:#e4e6e8; --focus:#0b57d0;
      --swap:.25s;           /* 絵と立体の入れかわり、色の変わる速さ */
      color:var(--ink); background:#fff;
    }
    .ud-case .page{ display:grid; grid-template-columns:minmax(0, 1.35fr) minmax(300px, 1fr); grid-template-rows:auto 1fr; }
    .ud-case .view{ position:relative; height:430px; background:var(--stage); overflow:hidden; }
    .ud-case .pic, .ud-case canvas{ position:absolute; inset:0; width:100%; height:100%; transition:opacity var(--swap); }
    .ud-case .pic{ pointer-events:none; }
    .ud-case .pic svg{ width:100%; height:100%; display:block; }
    .ud-case .pic .s{ fill:var(--shell); transition:fill var(--swap); }
    .ud-case canvas{ opacity:0; cursor:grab; touch-action:pan-y; }   /* 縦のスクロールはページに残し、横の動きだけ使う */
    .ud-case canvas:active{ cursor:grabbing; }
    .ud-case.is-3d canvas{ opacity:1; }
    .ud-case.is-3d .pic{ opacity:0; }
    .ud-case .say{ position:absolute; z-index:1; left:0; right:0; top:0; display:flex; align-items:center; gap:8px 20px; padding:14px 20px; font-size:14px; line-height:1.6; pointer-events:none; }
    .ud-case .text{ flex:1; margin:0; }
    .ud-case .retry{ min-height:44px; padding:0 16px; border:1px solid var(--ink); border-radius:0; background:#fff; font-size:14px; cursor:pointer; pointer-events:auto; }
    .ud-case.is-flat .say{ background:#fff; border:1px solid var(--line); }
    .ud-case.is-flat .pic{ top:84px; height:calc(100% - 96px); }      /* 知らせの下に、絵を小さくして置く */
    .ud-case .turn{ grid-column:1; display:grid; grid-template-columns:auto minmax(0, 1fr); align-items:center; gap:0 24px; padding:0 20px 14px; background:var(--stage); }
    .ud-case .views{ display:flex; }
    .ud-case .views button{ min-width:56px; min-height:44px; padding:0 10px; border:0; border-bottom:2px solid transparent; background:none; color:var(--sub); font-size:15px; cursor:pointer; }
    .ud-case .views button:hover{ color:var(--ink); }
    .ud-case .views button[aria-pressed=true]{ color:var(--ink); font-weight:700; border-color:var(--ink); }
    /* 回すつまみ。目もりは15度ごと */
    .ud-case .dial{ appearance:none; -webkit-appearance:none; width:100%; height:44px; margin:0; background:repeating-linear-gradient(90deg, #8f9498 0 1px, transparent 1px calc((100% - 1px) / 24)) center / calc(100% - 20px) 10px no-repeat; cursor:pointer; }
    .ud-case .dial::-webkit-slider-thumb{ appearance:none; -webkit-appearance:none; width:20px; height:28px; border:8px solid var(--stage); border-width:0 8px; background:var(--ink); }
    .ud-case .dial::-moz-range-thumb{ width:4px; height:28px; border:8px solid var(--stage); border-width:0 8px; border-radius:0; background:var(--ink); }
    .ud-case .fact{ grid-column:1 / -1; margin:8px 0 0; min-height:3.2em; font-size:14px; line-height:1.6; }
    .ud-case .info{ grid-column:2; grid-row:1 / 3; padding:32px 32px 24px; }
    .ud-case h3{ margin:0; font-size:24px; line-height:1.4; font-weight:600; }
    .ud-case .price{ margin:8px 0 24px; font-size:20px; line-height:1.4; font-variant-numeric:tabular-nums; }
    .ud-case .price span{ margin-left:10px; font-size:13px; color:var(--sub); }
    .ud-case fieldset{ margin:0; padding:16px 0 0; border:0; border-top:1px solid var(--line); }
    .ud-case legend{ float:left; width:100%; padding:0; font-size:14px; color:var(--sub); }
    .ud-case legend b{ color:var(--ink); font-weight:600; }
    .ud-case .colors{ clear:both; display:grid; grid-template-columns:repeat(4, 1fr); gap:8px; padding-top:10px; }
    .ud-case .colors label{ position:relative; font-size:13px; line-height:1.4; text-align:center; cursor:pointer; }
    .ud-case .colors input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .ud-case .colors i{ display:block; height:44px; margin-bottom:6px; box-shadow:inset 0 0 0 1px rgb(0 0 0 / .14); }
    .ud-case .colors input:checked + i{ outline:2px solid var(--ink); outline-offset:2px; }
    .ud-case .colors input:checked ~ span{ font-weight:700; }
    .ud-case .colors input:focus-visible + i{ outline:3px solid var(--focus); outline-offset:3px; }
    .ud-case .stock{ margin:16px 0 12px; font-size:14px; line-height:1.6; color:var(--sub); }
    .ud-case .buy{ width:100%; min-height:52px; border:1px solid var(--ink); border-radius:0; background:var(--ink); color:#fff; font-size:16px; font-weight:600; cursor:pointer; }
    .ud-case .buy:hover{ background:#333; }
    .ud-case .buy.wait{ background:#fff; color:var(--ink); }
    .ud-case .result{ margin:12px 0 0; min-height:1.6em; font-size:14px; line-height:1.6; }
    .ud-case dl{ display:grid; grid-template-columns:auto 1fr; margin:12px 0 0; border-top:1px solid var(--line); font-size:14px; line-height:1.6; }
    .ud-case dt, .ud-case dd{ margin:0; padding:7px 0; border-bottom:1px solid var(--line); }
    .ud-case dt{ padding-right:24px; color:var(--sub); }
    .ud-case button:focus-visible, .ud-case .dial:focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    .ud-case [hidden]{ display:none; }
    @container (max-width:760px){
      .ud-case .page{ grid-template-columns:minmax(0, 1fr); grid-template-rows:none; }
      .ud-case .view, .ud-case .turn, .ud-case .info{ grid-column:1 / -1; grid-row:auto; }
      .ud-case .view{ height:320px; }
      .ud-case .turn{ padding:0 16px 12px; gap:0 12px; }
      .ud-case .info{ padding:24px 16px; }
    }
    @container (max-width:480px){
      .ud-case .turn{ grid-template-columns:1fr; }
      .ud-case .views button{ flex:1; min-width:0; padding:0 4px; }
      .ud-case h3{ font-size:20px; }
      .ud-case .say{ flex-wrap:wrap; padding:12px 16px; }
      .ud-case.is-flat .text{ flex-basis:100%; }
      .ud-case.is-flat .pic{ top:146px; height:calc(100% - 152px); }
    }
    @media (prefers-reduced-motion:reduce){ .ud-case{ --swap:0s; } }`,
  js:(root) => {
    const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
    // 向き（左右の角度・見下ろす角度）と、その向きで伝えること
    const VIEW = {
      front:{ yaw:-30, up:7, t:'高さ54cm、幅36cm。前に開くふたの中に、13型のノートPCが入ります。' },
      side:{ yaw:-90, up:4, t:'厚みは23cm。ファスナーを開けると、ふた側だけ4cm広がります。' },
      back:{ yaw:150, up:7, t:'引き手は3段。いちばん伸ばすと、床から98cmです。' },
      base:{ yaw:-24, up:-44, t:'車輪は4つとも2輪で、ねじ1本で外れます。替えの車輪は1組1,980円。' },
    };
    const $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)];
    const stage = $('.view'), pic = $('.pic'), msg = $('.text'), retry = $('.retry'), dial = $('.dial'), buy = $('.buy'), done = $('.result');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let view = 'front', color = '#24405e', aim = { ...VIEW.front }, now = { ...VIEW.front }, scene3d = null, gone = false;

    /* ---- 立体の代わりの絵（向きごとに1枚） ---- */
    const band = (x, y, w, h) => `<path d="M${x} ${y}h${w}v${h}h-${w}z" fill="#fff" fill-opacity=".08"/>`;
    const PIC = {
      front:`<ellipse cx="146" cy="291" rx="96" ry="6" opacity=".14"/><path d="M104 62V18h72v44" fill="none" stroke="#8b9094" stroke-width="6"/><rect x="98" y="10" width="84" height="13" rx="5" fill="#22262a"/><rect class="s" x="68" y="58" width="144" height="216" rx="19"/>${[88, 109, 130, 150, 171, 192].map((x) => `<path d="M${x} 62v208" stroke="#000" stroke-opacity=".2" stroke-width="5"/>`).join('')}${band(92, 62, 14, 208)}${band(112, 62, 15, 208)}<path d="M78 274h26v18H78zM176 274h26v18h-26z" fill="#22262a"/>`,
      side:`<ellipse cx="146" cy="294" rx="72" ry="5" opacity=".14"/><path d="M168 62V18" stroke="#8b9094" stroke-width="7"/><rect x="161" y="10" width="14" height="13" rx="4" fill="#22262a"/><rect class="s" x="94" y="58" width="92" height="216" rx="19"/>${band(104, 66, 24, 200)}<path d="M140 58v216" stroke="#22262a" stroke-width="6"/><path d="M128 140h24v46h-24z" fill="#22262a"/><circle cx="110" cy="284" r="11" fill="#22262a"/><circle cx="170" cy="284" r="11" fill="#22262a"/>`,
      base:`<rect class="s" x="68" y="104" width="144" height="92" rx="19"/><path d="M68 150h144" stroke="#22262a" stroke-width="6"/>${[[88, 124], [192, 124], [88, 176], [192, 176]].map(([x, y]) => `<rect x="${x - 15}" y="${y - 13}" width="30" height="26" rx="6" fill="#22262a"/><path d="M${x} ${y - 13}v26" stroke="#5c6166" stroke-width="3"/>`).join('')}`,
    };
    PIC.back = PIC.front.replace('x="98"', 'x="98" data-back=""') + '<rect x="122" y="196" width="36" height="22" rx="3" fill="#d9dcde"/>';
    const NAME = { front:'前', side:'横', back:'うしろ', base:'底' };
    function draw2d(){ const k = near(); pic.innerHTML = `<svg viewBox="0 0 280 300" aria-hidden="true">${PIC[k]}</svg>`; pic.setAttribute('aria-label', `旅行ケースの${NAME[k]}の絵`); }
    // いまの向きに、いちばん近い絵
    const near = () => aim.up < -25 ? 'base' : ['front', 'side', 'back'].map((k) => [k, Math.min(...[1, -1].map((s) => Math.abs(wrap(aim.yaw - VIEW[k].yaw * s))))]).sort((a, b) => a[1] - b[1])[0][0];
    const wrap = (d) => ((d + 180) % 360 + 360) % 360 - 180;

    /* ---- 立体。three.js は、見本が画面に近づいてから読み込む ---- */
    async function start(){
      retry.hidden = true; root.classList.remove('is-flat'); msg.textContent = '立体を読み込んでいます。';
      try{
        const T = await import(THREE_URL); if (gone) return;
        scene3d = build(T); stage.prepend(scene3d.canvas); scene3d.draw();
        root.classList.add('is-3d'); msg.textContent = '横へ動かすと回ります。'; pic.setAttribute('aria-hidden', 'true');
      }catch(e){ fail(); }
    }
    function fail(){
      if (gone) return; drop(); draw2d(); root.classList.add('is-flat');
      msg.textContent = '立体を表示できないため、絵で見せています。向きと色は、このまま変えられます。'; retry.hidden = false;
    }
    function drop(){ if (scene3d) scene3d.free(); scene3d = null; root.classList.remove('is-3d'); pic.removeAttribute('aria-hidden'); }

    function build(T){
      const canvas = document.createElement('canvas'), W = 3.6, H = 5.4, D = 2.3, R = .44;
      const r = new T.WebGLRenderer({ canvas, antialias:true, alpha:true }), scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 1, 60), bag = new T.Group(); scene.add(bag);
      canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', '旅行ケースの立体。左右に動かすと回ります');
      r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
      // まわりの光：白い部屋に、大きな灯りを3枚（写真スタジオと同じ置き方）
      const room = new T.Scene(), lamp = (x, y, z, w, h, v) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color:new T.Color(v, v, v), side:T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
      room.add(new T.Mesh(new T.BoxGeometry(30, 30, 30), new T.MeshBasicMaterial({ color:0x8d9194, side:T.BackSide })));
      lamp(-11, 5, 8, 7, 16, 5); lamp(12, 3, 4, 4, 16, 3.2); lamp(0, 13, 0, 14, 14, 3); lamp(0, -9, 11, 16, 4, 1.4);
      const pm = new T.PMREMGenerator(r), env = pm.fromScene(room, .03); pm.dispose(); scene.environment = env.texture; scene.environmentIntensity = .8; room.traverse(toss);
      const sun = new T.DirectionalLight(0xffffff, 1.4); sun.position.set(-5, 9, 7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; Object.assign(sun.shadow.camera, { left:-5, right:5, top:6, bottom:-5, far:30 }); scene.add(sun);
      // 素材
      const shell = new T.MeshPhysicalMaterial({ color, roughness:.46, clearcoat:.35, clearcoatRoughness:.32 }), dark = new T.MeshStandardMaterial({ color:0x24272a, roughness:.62 }), metal = new T.MeshStandardMaterial({ color:0xb9bdc1, roughness:.28, metalness:1 }), tag = new T.MeshStandardMaterial({ color:0xdfe2e4, roughness:.5 });
      const add = (geo, mat, x = 0, y = 0, z = 0, parent = bag) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
      // 角の丸い箱。rib を入れると、前・上・うしろ・底へ続く縦のみぞを彫る
      const soft = (w, h, d, rad, seg, rib) => {
        const g = new T.BoxGeometry(w, h, d, ...seg), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), c = new T.Vector3(), in3 = [w / 2 - rad, h / 2 - rad, d / 2 - rad];
        for (let i = 0; i < p.count; i++){
          v.fromBufferAttribute(p, i); c.set(...[v.x, v.y, v.z].map((a, k) => Math.max(-in3[k], Math.min(in3[k], a)))); v.sub(c).normalize(); c.addScaledVector(v, rad);
          if (rib && Math.abs(c.x) < 1.42){
            const u = (c.x / .47 % 1 + 1.5) % 1 - .5, a = Math.abs(u) / .17, k = a < 1 ? (1 + Math.cos(Math.PI * a)) / 2 : 0, flat = 1 - Math.abs(v.x);
            c.addScaledVector(v, -.055 * k * flat); if (a < 1) v.x -= .055 * flat * Math.sin(Math.PI * a) * Math.PI / 2 / (.17 * .47) * Math.sign(u) * .85; v.normalize();
          }
          p.setXYZ(i, c.x, c.y, c.z); n.setXYZ(i, v.x, v.y, v.z);
        }
        return g;
      };
      add(soft(W, H, D, R, [150, 60, 34], true), shell);
      const o = new T.Shape(), x = W / 2 + .02, y = H / 2 + .02; o.moveTo(-x + R, -y); o.lineTo(x - R, -y); o.absarc(x - R, -y + R, R, -Math.PI / 2, 0); o.lineTo(x, y - R); o.absarc(x - R, y - R, R, 0, Math.PI / 2); o.lineTo(-x + R, y); o.absarc(-x + R, y - R, R, Math.PI / 2, Math.PI); o.lineTo(-x, -y + R); o.absarc(-x + R, -y + R, R, Math.PI, Math.PI * 1.5);
      add(new T.ExtrudeGeometry(o, { depth:.1, bevelSize:.012, bevelThickness:.012, bevelSegments:2, curveSegments:12 }), dark, 0, 0, .2);       // 合わせ目
      for (const s of [-1, 1]) add(new T.CylinderGeometry(.065, .065, 1.1, 20), metal, s * .82, H / 2 + .52, -.72);                              // 引き手
      add(soft(2.06, .3, .34, .13, [16, 8, 8]), dark, 0, H / 2 + 1.1, -.72);
      for (const s of [-1, 1]) add(soft(.34, .1, .3, .05, [6, 4, 6]), dark, s * .82, H / 2 + .02, -.72);
      const grip = (px, py, rz) => { const g = new T.Group(); g.position.set(px, py, .25); g.rotation.z = rz; bag.add(g); add(new T.TubeGeometry(new T.CatmullRomCurve3([[-.62, 0], [-.55, .17], [-.32, .22], [.32, .22], [.55, .17], [.62, 0]].map(([a, b]) => new T.Vector3(a, b, 0))), 40, .075, 12), dark, 0, 0, 0, g); };
      grip(0, H / 2, 0); grip(W / 2, .5, -Math.PI / 2);                                                                                          // 上と横の持ち手
      add(soft(.12, .62, .62, .05, [4, 8, 8]), dark, W / 2 + .01, -.75, .25); for (const s of [-1, 1]) add(new T.CylinderGeometry(.07, .07, .1, 20).rotateZ(Math.PI / 2), metal, W / 2 + .06, -.75 + s * .15, .25);   // 錠
      add(soft(.95, .56, .05, .02, [4, 4, 2]), tag, 0, -1.5, -D / 2 + .015);                                                                      // 名札
      for (const sx of [-1, 1]) for (const sz of [-1, 1]){                                                                                       // 車輪
        const px = sx * 1.28, pz = sz * .72; add(soft(.62, .34, .56, .1, [8, 6, 8]), dark, px, -H / 2 - .02, pz);
        for (const s of [-1, 1]){ add(new T.CylinderGeometry(.29, .29, .15, 32).rotateZ(Math.PI / 2), dark, px + s * .13, -H / 2 - .36, pz); add(new T.CylinderGeometry(.13, .13, .02, 24).rotateZ(Math.PI / 2), metal, px + s * .212, -H / 2 - .36, pz); }
      }
      const floor = new T.Mesh(new T.CircleGeometry(14, 40), new T.ShadowMaterial({ opacity:.26 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -H / 2 - .65; floor.receiveShadow = true; scene.add(floor);   // 底から見る時は、裏がわなので消える

      const to = new T.Color(color); let raf = 0, last = 0;
      const fit = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); paint(); };
      const paint = () => { const u = now.up * Math.PI / 180, dist = 18.8 / Math.min(1, cam.aspect * 1.1); bag.rotation.y = now.yaw * Math.PI / 180; cam.position.set(0, Math.sin(u) * dist + .26, Math.cos(u) * dist); cam.lookAt(0, .26, 0); r.render(scene, cam); };
      // 目標へなめらかに近づき、着いたら描くのを止める（電池を使わない）
      const tick = (t) => {
        const dt = Math.min(.05, (t - last) / 1000 || .016), k = calm ? 1 : 1 - Math.exp(-dt * 9), dy = aim.yaw - now.yaw, du = aim.up - now.up; last = t;
        now.yaw += dy * k; now.up += du * k; shell.color.lerp(to, calm ? 1 : 1 - Math.exp(-dt * 14)); paint();
        const more = Math.abs(dy) > .05 || Math.abs(du) > .05 || Math.abs(shell.color.r - to.r) + Math.abs(shell.color.g - to.g) + Math.abs(shell.color.b - to.b) > .002; raf = more ? requestAnimationFrame(tick) : 0;
      };
      const draw = () => { if (!raf){ last = performance.now(); raf = requestAnimationFrame(tick); } };
      const ro = new ResizeObserver(fit); ro.observe(stage);
      let hold = null;
      canvas.addEventListener('pointerdown', (e) => { hold = { x:e.clientX, yaw:aim.yaw }; try{ canvas.setPointerCapture(e.pointerId); }catch(_){} });
      canvas.addEventListener('pointermove', (e) => { if (hold){ turn(hold.yaw + (e.clientX - hold.x) * .55, 7); msg.textContent = ''; } });
      for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { hold = null; });
      const lost = (e) => { e.preventDefault(); fail(); }; canvas.addEventListener('webglcontextlost', lost);
      function toss(m){ if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); }
      return { canvas, draw, paint:(c) => { to.set(c); draw(); },
        free(){ cancelAnimationFrame(raf); ro.disconnect(); canvas.removeEventListener('webglcontextlost', lost); scene.traverse(toss); sun.dispose(); env.dispose(); r.dispose(); r.forceContextLoss(); canvas.remove(); } };
    }

    /* ---- 向き・色・かご ---- */
    function turn(yaw, up){                                                    // 自由に回した時
      aim.yaw = yaw; aim.up = up; const w = wrap(yaw); dial.value = w; dial.setAttribute('aria-valuetext', `前から${Math.abs(Math.round(w))}度`);
      const k = near(), hit = Math.abs(wrap(yaw - VIEW[k].yaw)) < 14 && Math.abs(up - VIEW[k].up) < 8; mark(hit ? k : null); if (scene3d) scene3d.draw(); else draw2d();
    }
    function mark(k){ view = k; $$('.views button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === k))); if (k) $('.fact').textContent = VIEW[k].t; }
    function face(k){ turn(aim.yaw + wrap(VIEW[k].yaw - aim.yaw), VIEW[k].up); mark(k); }   // 近い方から回る
    $$('.views button').forEach((b) => b.addEventListener('click', () => face(b.dataset.v)));
    dial.addEventListener('input', () => turn(aim.yaw + wrap(+dial.value - aim.yaw), 7));
    function paintColor(){
      const c = $('.colors input:checked'), out = !!c.dataset.out; color = c.value; root.style.setProperty('--shell', color); $('.cname').textContent = c.dataset.n; if (scene3d) scene3d.paint(color);
      $('.stock').textContent = out ? '売り切れました。次の入荷は2月12日（金）の予定です。' : '在庫あり。1月8日（金）までに届きます。'; buy.textContent = out ? '入荷したら知らせる' : 'かごに入れる'; buy.classList.toggle('wait', out); done.textContent = '';
    }
    root.querySelectorAll('.colors input').forEach((c) => c.addEventListener('change', paintColor));
    buy.addEventListener('click', () => { const c = $('.colors input:checked'); done.textContent = c.dataset.out ? `${c.dataset.n}が入荷したら、登録のメールへ知らせます。` : `${c.dataset.n}を1つ、かごに入れました。`; });
    retry.addEventListener('click', start);

    face('front'); now = { ...aim }; paintColor(); draw2d();
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)){ io.disconnect(); start(); } }, { rootMargin:'300px' }); io.observe(stage);
    return () => { gone = true; io.disconnect(); drop(); };
  },
  states:[
    { t:'前から', note:'立体を横へ引っぱるか、下のつまみで回せます。', do:ready },
    { t:'横を見た', note:'0.5秒ほどで横向きに止まり、厚みの説明に変わります。', do:async (u) => { await ready(u); u.click('[data-v=side]'); await u.wait(700); } },
    { t:'底を見た', note:'売り場では見にくい車輪も、下からのぞけます。', do:async (u) => { await ready(u); u.click('[data-v=base]'); await u.wait(700); } },
    { t:'色を替えた', note:'向きはそのままで、色だけが変わります。', do:async (u) => { await ready(u); u.click('[data-v=back]'); u.click('[data-n="朱"]'); u.click('.buy'); await u.wait(700); } },
    { t:'売り切れの色', note:'選べますが、ボタンは「入荷したら知らせる」に変わります。', do:async (u) => { await ready(u); u.click('[data-out]'); await u.wait(400); } },
    { t:'読み込み中', note:'立体が届くまで、同じ向きの絵を出しておきます（この見本では4秒で立体に変わります）。', do:async (u) => { await ready(u); u.root.classList.remove('is-3d'); u.$('.text').textContent = '立体を読み込んでいます。'; setTimeout(() => { u.root.classList.add('is-3d'); u.root.querySelector('.text').textContent = '横へ動かすと回ります。'; }, 4000); } },
    { t:'立体を出せない時', note:'絵に切りかわります。向き・色・かごは、そのまま使えます。', do:async (u) => { await ready(u); u.$('canvas').dispatchEvent(new Event('webglcontextlost', { cancelable:true })); } },
  ],
  from:[['motion-3d/form', '月の彫刻：影は「日」、ななめに見ると「明」', '形は変えずに向きだけを回し、意味のある向きで止めて見せる']],
  recipe:[['決まった向き', '前 −30度／横 −90度／うしろ 150度／底は44度下から'], ['回る速さ', '残りの角度を1秒に約9回分の割合でつめる。約0.5秒で止まる'], ['引っぱった量', '1px で 0.55度'], ['色の変わる速さ', '約0.25秒'], ['見る角度', '画角24度の望遠。形がゆがまない'], ['描く時', '動いている間だけ。止まったら描かない'], ['three.js', '0.170.0（jsDelivr から、見本が近づいた時に読み込む）']],
  reduce:'回る途中を見せず、選んだ向きへすぐ変わります。指で引っぱった時は、同じように回ります。',
  prompt:`旅行かばんの商品ページに、指で回せる立体の表示を作ってください。three.js 0.170.0を jsDelivr から import() で読み、立体は計算で作ります（画像と3Dモデルのファイルは使わない）。
【見せ方】左に高さ400pxの灰色（#e4e6e8）の舞台、右に商品名・値段・色・かご。角は丸めず、線は1px、文字は黒。目立つ色は商品だけ。
【動き】横へ引っぱると回る（1pxで0.55度）。「前・横・うしろ・底」のボタンを押すと、近い方から回って約0.5秒で止まる。止まった向きに合わせて、寸法や車輪の説明を1文出す。色を替えると、向きはそのままで0.25秒で色だけ変わる。止まったら描画も止める。
【状態】読み込み中は同じ向きのSVGの絵を見せ、立体ができたら0.25秒で入れかえる。読めない時やWebGLが止まった時は絵に戻し、「もう一度読み込む」を出す。売り切れの色は「入荷したら知らせる」に変える。
【使いやすさ】回す操作はスライダーでもできるようにする。色はラジオボタンで作り、色の名前も書く。スマホでは縦のスクロールを止めない。画面から消す時は、描画の輪とWebGLの資源を捨てる。
【動きを減らす設定】途中を見せず、すぐその向きにする。`,
});


const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(US.tab({
  intro:'どのサイトやアプリにもある部品に、<b>奥行き・重なり・視点・影</b>を1つずつ移しました。上のボタンで途中・失敗・空などの状態を見比べ、コードはそのまま1つのファイルとして使えます。',
  sections:[
    { title:'買う前に、形と大きさを確かめる', items:pick('viewer', 'photo', 'parcel') },
    { title:'重なりの中から、1つを前に出す', items:pick('stack', 'floor', 'nest') },
    { title:'入れる・送る時のまちがいを減らす', items:pick('card', 'dialog', 'drop') },
    { title:'影の決まりをそろえる', items:pick('level') },
  ].filter((s) => s.items.length),
}));
})();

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

IT.dialog = US.item({
  cls:'ud-dlg', name:'うしろの画面が下がるダイアログ', en:'Dialog with receding background', tags:['ダイアログ', '下書き', '確認'],
  desc:'保育園の先生が、家へ連絡を書く場面です。<b>書く画面が手前に来るのと同時に、名簿の画面が1段うしろへ下がります。</b>書きかけで閉じようとすると、書く画面も1段下がり、確認がいちばん手前に出ます。いま答える相手はいつも1つで、閉じれば元の場所へ戻ると、見ただけで分かります。',
  html:`
    <div class="scene">
      <div class="back">
        <header><h3>ことり組の連絡帳</h3><p>1月13日（水）</p><p class="sum" role="status"></p></header>
        <ul>
          <li data-n="あおい"><b>あおい</b><span class="in">8:12 登園</span><span class="temp">36.5℃</span><span class="st"></span><button type="button">書く</button></li>
          <li data-n="そうた" data-sent="14:05"><b>そうた</b><span class="in">8:30 登園</span><span class="temp">36.7℃</span><span class="st"></span><button type="button">書く</button></li>
          <li data-n="つむぎ"><b>つむぎ</b><span class="in">8:41 登園</span><span class="temp">36.4℃</span><span class="st"></span><button type="button">書く</button></li>
          <li data-n="ひなの" data-sent="14:20"><b>ひなの</b><span class="in">9:05 登園</span><span class="temp">36.9℃</span><span class="st"></span><button type="button">書く</button></li>
          <li data-n="りく"><b>りく</b><span class="in">9:10 登園</span><span class="temp">36.6℃</span><span class="st"></span><button type="button">書く</button></li>
        </ul>
      </div>
      <dialog class="write" aria-labelledby="ud-dlg-h">
        <form novalidate>
          <h4 id="ud-dlg-h"></h4>
          <fieldset><legend>何の連絡ですか</legend>
            <label><input type="radio" name="ud-dlg-k" value="ようす" checked> ようす</label><label><input type="radio" name="ud-dlg-k" value="体調"> 体調</label><label><input type="radio" name="ud-dlg-k" value="持ち物"> 持ち物</label>
          </fieldset>
          <label class="lead-in" for="ud-dlg-t">家の人へ伝えること</label>
          <textarea id="ud-dlg-t" rows="4" maxlength="200" aria-describedby="ud-dlg-e ud-dlg-c"></textarea>
          <p class="under"><span class="err" id="ud-dlg-e" role="alert"></span><span class="count" id="ud-dlg-c"></span></p>
          <div class="ends"><button type="button" class="close">閉じる</button><button type="submit" class="main">送る</button></div>
        </form>
      </dialog>
      <dialog class="ask" role="alertdialog" aria-labelledby="ud-dlg-a" aria-describedby="ud-dlg-b">
        <h4 id="ud-dlg-a">書きかけの文があります</h4>
        <p id="ud-dlg-b">下書きに残すと、この名簿からいつでも続きを書けます。</p>
        <button type="button" class="main" data-a="stay">続きを書く</button><button type="button" data-a="keep">下書きに残して閉じる</button><button type="button" class="drop" data-a="drop">文を消して閉じる</button>
      </dialog>
    </div>`,
  css:`
    .ud-dlg{
      --main:#0a6b73;        /* 園の色 */
      --deep:#073f45;        /* 画面が下がった時に、まわりに見える色 */
      --ink:#1d2b2d; --sub:#56676a; --line:#d5dfe0; --bad:#b3261e; --focus:#e08a00;
      --r:12px;              /* 角の丸さ。小さい物は半分 */
      --step:90px;           /* 1段で下がる奥行き */
      --t:.34s; --ease:cubic-bezier(.2, .8, .2, 1);
      color:var(--ink); background:var(--deep); font-family:"BIZ UDPGothic", "Hiragino Maru Gothic ProN", system-ui, sans-serif;
    }
    .ud-dlg .scene{ position:relative; min-height:500px; display:grid; perspective:1000px; overflow:hidden; }
    /* うしろの画面。data-depth の数だけ奥へ下がる */
    .ud-dlg .back{ position:relative; background:#fff; overflow:hidden; transition:transform var(--t) var(--ease), border-radius var(--t); }
    .ud-dlg .back::after, .ud-dlg .write::after{ content:""; position:absolute; inset:0; background:var(--deep); opacity:0; pointer-events:none; transition:opacity var(--t); }
    .ud-dlg[data-depth="1"] .back{ transform:translateZ(calc(var(--step) * -1)); border-radius:var(--r); }
    .ud-dlg[data-depth="2"] .back{ transform:translateZ(calc(var(--step) * -2)); border-radius:var(--r); }
    .ud-dlg[data-depth="1"] .back::after{ opacity:.45; } .ud-dlg[data-depth="2"] .back::after{ opacity:.68; }
    .ud-dlg header{ display:flex; flex-wrap:wrap; align-items:baseline; gap:0 20px; padding:22px 32px 18px; background:var(--main); color:#fff; }
    .ud-dlg h3{ margin:0; font-size:22px; line-height:1.4; } .ud-dlg header p{ margin:0; font-size:15px; } .ud-dlg .sum{ margin-left:auto; }
    .ud-dlg ul{ list-style:none; margin:0; padding:8px 32px 20px; }
    .ud-dlg li{ display:grid; grid-template-columns:minmax(90px, 1.2fr) 1fr .8fr 1.4fr auto; align-items:center; gap:0 16px; min-height:72px; border-bottom:1px solid var(--line); font-size:15px; font-variant-numeric:tabular-nums; }
    .ud-dlg li:last-child{ border-bottom:0; } .ud-dlg li b{ font-size:18px; }
    .ud-dlg li .in, .ud-dlg li .temp{ color:var(--sub); }
    .ud-dlg li[data-sent] .st{ color:var(--main); } .ud-dlg li.fresh .st{ animation:ud-dlg-fresh 1.2s; }
    .ud-dlg button{ min-height:44px; padding:0 20px; border:2px solid var(--main); border-radius:calc(var(--r) / 2); background:#fff; color:var(--main); font-weight:700; font-size:15px; cursor:pointer; }
    .ud-dlg li button{ min-width:104px; padding:0 8px; }
    .ud-dlg button:hover{ background:#e6f2f3; } .ud-dlg .main{ background:var(--main); color:#fff; } .ud-dlg .main:hover{ background:#08575e; }
    /* ダイアログ。手前（目に近い所）から、置き場所へおりてくる */
    .ud-dlg dialog{ position:absolute; inset:0; margin:auto; width:min(540px, 100% - 24px); height:fit-content; max-height:calc(100% - 24px); padding:26px 28px 24px; border:0; border-radius:var(--r); background:#fff; color:var(--ink); overflow:auto; box-shadow:0 24px 60px rgb(3 32 35 / .45);
      opacity:0; transform:translate3d(0, 24px, 80px); transition:opacity .2s, transform var(--t) var(--ease), display var(--t) allow-discrete; }
    .ud-dlg dialog[open]{ opacity:1; transform:none; }
    @starting-style{ .ud-dlg dialog[open]{ opacity:0; transform:translate3d(0, 24px, 80px); } }
    .ud-dlg[data-depth="2"] .write[open]{ transform:translateZ(calc(var(--step) * -1)); overflow:hidden; } .ud-dlg[data-depth="2"] .write::after{ opacity:.45; }
    .ud-dlg h4{ margin:0 0 14px; font-size:20px; line-height:1.5; }
    .ud-dlg fieldset{ display:flex; flex-wrap:wrap; gap:0 24px; margin:0 0 8px; padding:0; border:0; } .ud-dlg legend{ padding:0; font-size:14px; color:var(--sub); }
    .ud-dlg fieldset label{ display:flex; align-items:center; gap:8px; min-height:44px; cursor:pointer; } .ud-dlg input{ width:20px; height:20px; margin:0; accent-color:var(--main); }
    .ud-dlg .lead-in{ display:block; font-size:14px; color:var(--sub); }
    .ud-dlg textarea{ display:block; width:100%; margin-top:6px; padding:12px 14px; border:2px solid #8fa3a6; border-radius:calc(var(--r) / 2); background:#fff; font:inherit; resize:none; }
    .ud-dlg textarea[aria-invalid=true]{ border-color:var(--bad); }
    .ud-dlg .under{ display:flex; justify-content:space-between; gap:16px; min-height:1.7em; margin:6px 0 14px; font-size:14px; } .ud-dlg .err{ color:var(--bad); font-weight:700; } .ud-dlg .count{ flex:none; margin-left:auto; color:var(--sub); font-variant-numeric:tabular-nums; }
    .ud-dlg .ends{ display:flex; justify-content:space-between; gap:12px; } .ud-dlg .close{ border-color:transparent; padding:0 12px; margin-left:-12px; } .ud-dlg .ends .main{ min-width:200px; }
    .ud-dlg .ask{ width:min(400px, 100% - 40px); } .ud-dlg .ask h4{ margin-bottom:6px; } .ud-dlg .ask p{ margin:0 0 18px; font-size:15px; } .ud-dlg .ask button{ display:block; width:100%; margin-top:10px; } .ud-dlg .drop{ border-color:transparent; color:var(--bad); }
    .ud-dlg button:focus-visible, .ud-dlg textarea:focus-visible, .ud-dlg input:focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    @keyframes ud-dlg-fresh{ from{ background:#ffe39a; } to{ background:transparent; } }
    @container (max-width:640px){
      .ud-dlg header{ padding:18px 16px 14px; } .ud-dlg .sum{ width:100%; margin:4px 0 0; } .ud-dlg ul{ padding:4px 16px 12px; }
      .ud-dlg li{ grid-template-columns:auto 1fr auto; gap:0 12px; padding:12px 0; font-size:14px; line-height:1.6; white-space:nowrap; }
      .ud-dlg li b, .ud-dlg li .st{ grid-column:1 / 3; } .ud-dlg li button{ grid-column:3; grid-row:1 / 4; min-width:92px; }
      .ud-dlg dialog{ padding:20px 16px 16px; } .ud-dlg h4{ font-size:18px; } .ud-dlg fieldset{ gap:0 14px; } .ud-dlg fieldset label{ gap:6px; }
      .ud-dlg .under{ flex-wrap:wrap; } .ud-dlg .err:not(:empty){ flex-basis:100%; } .ud-dlg .ends .main{ min-width:0; flex:1; }
    }
    @media (prefers-reduced-motion:reduce){ .ud-dlg{ --t:.01s; } .ud-dlg li.fresh .st{ animation:none; } }   /* 下がった後の大きさの差は残し、途中だけ省く */`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), back = $('.back'), write = $('.write'), ask = $('.ask'), form = $('form'), text = $('textarea'), err = $('.err'), send = $('.write .main');
    const draft = {}; let who = null, busy = 0;
    // 奥行きの段を変える：0 名簿、1 書く画面、2 確認。うしろの段は inert にして、押せない・読み上げない
    // （画面全体で使う時は、show() を showModal() に替えると、うしろを止める仕事はブラウザがしてくれる）
    function depth(n){
      root.dataset.depth = n; back.inert = n > 0; write.inert = n > 1;
      if (n > 0 && !write.open) write.show(); if (n === 0 && write.open) write.close();
      if (n > 1 && !ask.open) ask.show(); if (n < 2 && ask.open) ask.close();
    }
    function list(){
      const li = [...root.querySelectorAll('li')];
      li.forEach((x) => { const n = x.dataset.n; x.querySelector('.st').textContent = draft[n] ? '下書きがあります' : x.dataset.sent ? x.dataset.sent + ' に送りました' : 'まだ書いていません';
        const b = x.querySelector('button'); b.textContent = draft[n] ? '続き' : x.dataset.sent ? 'もう1通' : '書く'; b.setAttribute('aria-label', `${n}さんの家への連絡を${draft[n] ? '続きから' : ''}書く`); });
      $('.sum').textContent = `5人のうち${li.filter((x) => x.dataset.sent).length}人に送りました`;
    }
    const count = () => { $('.count').textContent = `${text.value.length} / 200字`; };
    const say = (s, wrong = !!s) => { err.textContent = s; text.setAttribute('aria-invalid', String(wrong)); };
    const wait = (on) => { send.textContent = on ? '送っています' : '送る'; send.setAttribute('aria-disabled', String(on)); text.readOnly = on; };
    function openFor(li){ who = li; $('h4').textContent = `${li.dataset.n}さんの家へ`; text.value = draft[li.dataset.n] || ''; say(''); count(); wait(false); depth(1); text.focus({ preventScroll:true }); }
    function leave(){ busy++; wait(false); depth(0); list(); who.querySelector('button').focus({ preventScroll:true }); }      // 開いた時のボタンへ戻る
    function tryClose(){ if (text.value.trim() && text.value !== draft[who.dataset.n]){ depth(2); $('[data-a=stay]').focus({ preventScroll:true }); } else leave(); }
    // ここを、自分のサーバーへ送る処理に替える（data-net="off" にすると、送れない時を試せる）
    const post = () => new Promise((ok, no) => setTimeout(root.dataset.net === 'off' ? no : ok, 1200));

    root.querySelectorAll('li button').forEach((b) => b.addEventListener('click', () => openFor(b.closest('li'))));
    text.addEventListener('input', () => { count(); say(''); });
    $('.close').addEventListener('click', tryClose);
    root.addEventListener('keydown', (e) => { if (e.key !== 'Escape' || e.isComposing) return; if (ask.open){ depth(1); text.focus({ preventScroll:true }); } else if (write.open) tryClose(); });
    ask.addEventListener('click', (e) => {
      const a = e.target.dataset.a; if (!a) return;
      if (a === 'stay'){ depth(1); text.focus({ preventScroll:true }); return; }
      if (a === 'keep') draft[who.dataset.n] = text.value; else delete draft[who.dataset.n];
      leave();
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); if (send.getAttribute('aria-disabled') === 'true') return;                                       // 二重に送らない
      if (!text.value.trim()){ say('伝えることを1文以上書いてください。'); text.focus({ preventScroll:true }); return; }
      const me = ++busy, li = who; wait(true); say('');
      try{ await post(); if (me !== busy) return; li.dataset.sent = '16:20'; delete draft[li.dataset.n]; li.classList.remove('fresh'); void li.offsetWidth; li.classList.add('fresh'); leave(); }
      catch(_){ if (me !== busy) return; wait(false); say('送れませんでした。電波を確かめて、もう一度送ってください。文は残っています。', false); }
    });
    root.dataset.depth = 0; list();
    return () => { busy++; };
  },
  states:[
    { t:'名簿', note:'「書く」を押すと、書く画面が手前に来ます。' },
    { t:'書いている', note:'名簿は1段うしろへ下がり、押せません。Esc キーでも閉じられます。', do:async (u) => { await u.wait(80); u.click('li button'); await u.wait(350); await u.type('textarea', '園庭でこおりを見つけて、手にのせて見せてくれました。', 14); } },
    { t:'書かずに送った', note:'欄の下に、足りない事を書きます。画面は閉じません。', do:async (u) => { await u.wait(80); u.click('li button'); await u.wait(300); u.click('.write .main'); } },
    { t:'書きかけで閉じた', note:'書く画面も1段下がり、答えるのは手前の確認だけになります。', do:async (u) => { await u.wait(80); u.click('li button'); u.set('textarea', '園庭でこおりを見つけて、手にのせて見せてくれました。'); await u.wait(500); u.click('.close'); await u.wait(350); } },
    { t:'送っている', note:'文はそのまま見えていて、二重には送れません（1.2秒で終わります）。', do:async (u) => { u.click('li button'); u.set('textarea', '園庭でこおりを見つけて、手にのせて見せてくれました。'); await u.wait(350); u.click('.write .main'); } },
    { t:'送れなかった', note:'文を残したまま、もう一度送れます。', do:async (u) => { u.root.dataset.net = 'off'; u.click('li button'); u.set('textarea', '園庭でこおりを見つけて、手にのせて見せてくれました。'); await u.wait(300); u.click('.write .main'); await u.wait(1300); delete u.root.dataset.net; } },
    { t:'送った', note:'名簿が元の位置へ戻り、押したボタンに焦点が戻ります。', do:async (u) => { u.click('li button'); u.set('textarea', '園庭でこおりを見つけて、手にのせて見せてくれました。'); await u.wait(300); u.click('.write .main'); await u.wait(1300); } },
  ],
  from:[['motion-3d/space', '山が迫る：離れながら望遠にすると、背景が伸びる', '主役の大きさは変えず、うしろとの奥行きの差だけで、見る所を決める']],
  recipe:[['1段の奥行き', '90px（perspective 1,000px の中で、約92%の大きさに見える）'], ['下がる・出てくる', '0.34秒、cubic-bezier(.2, .8, .2, 1)'], ['うすさ', '0.2秒で現れる'], ['うしろの暗さ', '1段で45%、2段で68%'], ['角の丸さ', '画面とダイアログ 12px／ボタンと欄 6px'], ['色', '園の色 #0a6b73／奥の色 #073f45／まちがい #b3261e']],
  reduce:'下がる途中を見せません。うしろが小さく暗くなった結果だけは残し、どれが手前かは同じように分かります。',
  prompt:`保育園の連絡帳の画面に、家への連絡を書くダイアログを作ってください。HTML・CSS・JavaScriptだけで作ります。
【動き】名簿の行の「書く」を押すと、書く画面が手前（少し大きい所）から0.34秒で置き場所へおりる。同時に、うしろの名簿全体が perspective 1000px の中で90px奥へ下がり、角が丸くなって45%暗くなる。閉じると逆の動きで元に戻る。
【未保存の確認】文を書きかけて閉じようとしたら、書く画面も90px下げ、その手前に「続きを書く／下書きに残して閉じる／文を消して閉じる」を出す。
【状態】何も書かずに送ったら欄の下に足りない事を書く。送っている間は「送っています」にして二重に送らない。送れない時は文を残したまま、理由と、もう一度送れることを書く。送れたら閉じて、行に送った時刻を出す。
【使いやすさ】dialog要素を使い、うしろは inert で押せなくする。開いたら文の欄に、閉じたら開いた時のボタンに焦点を置く。Escキーは手前の1枚だけを閉じる。ボタンは44px以上。
【見た目】青緑（#0a6b73）を1色だけ強く使い、角は12pxと6pxの2種類。
【動きを減らす設定】途中を見せず、下がった結果だけを見せる。`,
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

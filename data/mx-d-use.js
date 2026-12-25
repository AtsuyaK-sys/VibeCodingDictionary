/* 3Dの表現集 — 実務のUI
   奥行き・重なり・視点・影という立体の性格を、どの仕事の画面にもある部品へ移した見本。
   three.js を使うのは「指で回せる商品の立体表示」だけ。ほかは CSS の perspective と影で作る。
   型の使い方は data/mx-use-core.js の先頭。 */
(function(){
const IT = {};
// 立体ができる（または、出せないと分かる）まで待つ
const ready = async (u) => { for (let i = 0; i < 100 && !u.root.classList.contains('is-3d') && u.$('.retry').hidden; i++) await u.wait(100); await u.wait(500); };
// ファイルを近づける・落とす（本物の引っぱる動きと同じ出来事を起こす）
const bring = (u, name, type, size, act, q = '[data-k=front]') => {
  const dt = new DataTransfer(), el = u.$('.slot' + q), r = el.getBoundingClientRect(); dt.items.add(new File([type === 'application/pdf' ? '%PDF-1.7' : '', new ArrayBuffer(size)], name, { type }));
  for (const n of act === 'drop' ? ['drop'] : ['dragenter', 'dragover']) u.$('.table').dispatchEvent(new DragEvent(n, { bubbles:true, cancelable:true, dataTransfer:dt, clientX:r.x + r.width / 2, clientY:r.y + r.height / 2 }));
};
// カードの入力を、裏の番号のほかは書いた所にする
const fill = (u, n = '9900123405670011') => { u.set('[data-at=num]', n); u.set('[data-at=who]', 'HARU MORITA'); u.set('[data-at=till]', '0529'); };

IT.viewer = US.item({
  cls:'ud-case', name:'指で回せる商品の立体表示', en:'3D product viewer', tags:['商品ページ', '立体', '色の切りかえ'],
  desc:'旅行かばんの店の商品ページです。<b>指やマウスで左右に回せて、「前・横・うしろ・底」のボタンなら、見たい向きでぴたりと止まります。</b>止まった向きに合わせて、厚みや車輪の説明が1文だけ出ます。立体が届くまでと、立体を出せない端末では、同じ向きの絵を見せるので、買い物は止まりません。',
  html:`
    <div class="page">
      <div class="left"><div class="view">
        <div class="pic" role="img"></div>
        <div class="say"><p class="text" role="status"></p><button type="button" class="retry" hidden>もう一度読み込む</button></div>
      </div>
      <div class="turn">
        <div class="views" role="group" aria-label="見る向き">
          <button type="button" data-v="front">前</button><button type="button" data-v="side">横</button><button type="button" data-v="back">うしろ</button><button type="button" data-v="base">底</button>
        </div>
        <input type="range" class="dial" min="-180" max="180" step="5" value="-30" aria-label="左右に回す">
        <p class="fact"></p>
      </div></div>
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
        <div class="bag"><p class="result" role="status"></p><button type="button" class="less" hidden>1つ減らす</button></div>
        <dl><dt>重さ</dt><dd>2.9kg</dd><dt>入る量</dt><dd>36L（2〜3泊の荷物）</dd><dt>外がわ</dt><dd>ポリカーボネート</dd><dt>保証</dt><dd>5年。車輪は何度でも修理</dd></dl>
      </div>
    </div>`,
  css:`
    .ud-case{
      text-wrap:pretty; word-break:auto-phrase;      /* 言葉の途中や、1字だけ残る所で折り返さない */
      --shell:#24405e;       /* ケースの色。色のボタンで変わる */
      --ink:#111; --sub:#5b5f63; --line:#c9cccf; --stage:#e4e6e8; --focus:#0b57d0;
      --swap:.25s;           /* 絵と立体の入れかわり、色の変わる速さ */
      color:var(--ink); background:#fff;
    }
    .ud-case .page{ display:grid; grid-template-columns:minmax(0, 1.35fr) minmax(300px, 1fr); } .ud-case .left{ background:var(--stage); }
    .ud-case .view{ position:relative; height:430px; background:var(--stage); overflow:hidden; }
    .ud-case .pic, .ud-case canvas{ position:absolute; inset:0; width:100%; height:100%; transition:opacity var(--swap); }
    .ud-case .pic{ pointer-events:none; }
    .ud-case .pic svg{ width:100%; height:100%; display:block; overflow:visible; stroke-linejoin:round; stroke-linecap:round; }
    .ud-case .pic .s{ fill:var(--shell); stroke:var(--shell); transition:fill var(--swap), stroke var(--swap); }
    .ud-case .view{ cursor:grab; touch-action:pan-y; }               /* 縦のスクロールはページに残し、横の動きだけ使う */
    .ud-case .view:active{ cursor:grabbing; }
    .ud-case canvas{ opacity:0; }
    .ud-case.is-3d canvas{ opacity:1; }
    .ud-case.is-3d .pic{ opacity:0; }
    .ud-case .say{ position:absolute; z-index:1; left:0; right:0; top:0; display:flex; align-items:center; gap:8px 20px; padding:14px 20px; font-size:14px; line-height:1.6; pointer-events:none; }
    .ud-case .text{ flex:1; margin:0; }
    .ud-case .retry{ min-height:44px; padding:0 16px; border:1px solid var(--ink); border-radius:0; background:#fff; font-size:14px; cursor:pointer; pointer-events:auto; }
    .ud-case.is-flat .say{ background:#fff; border:1px solid var(--line); }
    .ud-case.is-flat .pic{ top:84px; height:calc(100% - 96px); }      /* 知らせの下に、絵を小さくして置く */
    .ud-case .turn{ display:grid; grid-template-columns:auto minmax(0, 1fr); align-items:center; gap:0 24px; padding:0 20px 14px; background:var(--stage); }
    .ud-case .views{ display:flex; }
    .ud-case .views button{ min-width:56px; min-height:44px; padding:0 10px; border:0; border-bottom:2px solid transparent; background:none; color:var(--sub); font-size:15px; cursor:pointer; }
    .ud-case .views button:hover{ color:var(--ink); }
    .ud-case .views button[aria-pressed=true]{ color:var(--ink); font-weight:700; border-color:var(--ink); }
    /* 回すつまみ。目もりは15度ごと */
    .ud-case .dial{ appearance:none; -webkit-appearance:none; width:100%; height:44px; margin:0; background:repeating-linear-gradient(90deg, #8f9498 0 1px, transparent 1px calc((100% - 1px) / 24)) center / calc(100% - 20px) 10px no-repeat; cursor:pointer; }
    .ud-case .dial::-webkit-slider-thumb{ appearance:none; -webkit-appearance:none; width:20px; height:28px; border:8px solid var(--stage); border-width:0 8px; background:var(--ink); }
    .ud-case .dial::-moz-range-thumb{ width:4px; height:28px; border:8px solid var(--stage); border-width:0 8px; border-radius:0; background:var(--ink); }
    .ud-case .fact{ grid-column:1 / -1; margin:8px 0 0; min-height:3.2em; font-size:14px; line-height:1.6; }
    .ud-case .info{ padding:32px 32px 24px; }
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
    .ud-case .bag{ display:flex; align-items:center; gap:12px; min-height:48px; margin-top:4px; }
    .ud-case .result{ flex:1; margin:0; font-size:14px; line-height:1.6; }
    .ud-case .less{ min-height:44px; padding:0 4px; border:0; background:none; color:var(--ink); font-size:14px; white-space:nowrap; text-decoration:underline; text-underline-offset:4px; cursor:pointer; } .ud-case .less:hover{ text-decoration-thickness:2px; }
    .ud-case dl{ display:grid; grid-template-columns:auto 1fr; margin:12px 0 0; border-top:1px solid var(--line); font-size:14px; line-height:1.6; }
    .ud-case dt, .ud-case dd{ margin:0; padding:7px 0; border-bottom:1px solid var(--line); }
    .ud-case dt{ padding-right:24px; color:var(--sub); }
    .ud-case button:focus-visible, .ud-case .dial:focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    .ud-case [hidden]{ display:none; }
    @container (max-width:760px){
      .ud-case .page{ grid-template-columns:minmax(0, 1fr); }
      .ud-case .view{ height:320px; }
      .ud-case .turn{ padding:0 16px 12px; gap:0 12px; }
      .ud-case .info{ padding:24px 16px; }
    }
    @container (max-width:480px){
      .ud-case .turn{ grid-template-columns:1fr; }
      .ud-case .view{ height:350px; }
      .ud-case .pic, .ud-case canvas{ top:30px; height:calc(100% - 30px); }      /* 左上の文に、取っ手が重ならないように */
      .ud-case .views button{ flex:1; min-width:0; padding:0 4px; }
      .ud-case h3{ font-size:20px; }
      .ud-case .say{ flex-wrap:wrap; padding:12px 16px; }
      .ud-case.is-flat .text{ flex-basis:100%; }
      .ud-case.is-flat .pic{ top:146px; height:calc(100% - 152px); }
    }
    @media (prefers-reduced-motion:reduce){ .ud-case{ --swap:0s; } }`,
  js:(root) => {
    const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
    // 向き（左右の角度・見下ろす角度）と、その向きで伝えること。lie が1の時は、横に寝かせて置く
    const VIEW = {
      front:{ yaw:-30, up:7, t:'高さ54cm、幅36cm。前に開くふたの中に、13型のノートPCが入ります。' },
      side:{ yaw:-90, up:4, t:'厚みは23cm。ファスナーを開けると、ふた側だけ4cm広がります。' },
      back:{ yaw:150, up:7, t:'引き手は3段。いちばん伸ばすと、床から98cmです。' },
      base:{ yaw:-18, up:15, lie:1, t:'車輪は4つとも2輪で、ねじ1本で外れます。替えの車輪は1組1,980円。' },
    };
    const $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)];
    const stage = $('.view'), pic = $('.pic'), msg = $('.text'), retry = $('.retry'), dial = $('.dial'), buy = $('.buy'), done = $('.result');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let color = '#24405e', aim = { lie:0, ...VIEW.front }, now = { ...aim }, scene3d = null, gone = false, hold = null, tries = 0;
    const cart = {};                                                           // かごの中：{ 色の名前:数 }

    /* ---- 立体の代わりの絵。立体と同じ寸法の点を、同じ場所から見た時の位置に直して、SVGで描く ---- */
    const W = 3.6, H = 5.4, D = 2.3, R = .44, FAR = 18.8, LEG = H / 2 + .65, DARK = '#24272a';                  // LEG は、立てた時の、まん中から床まで
    const eyeAt = (lie) => .26 - 2.56 * lie;                                    // 見る高さ。寝かせた時は低くする
    const NAME = { front:'前', side:'横', back:'うしろ', base:'底' };
    function draw2d(){
      const a = aim.yaw * Math.PI / 180, u = aim.up * Math.PI / 180, [sa, ca, su, cu] = [Math.sin(a), Math.cos(a), Math.sin(u), Math.cos(u)], ONE = [-1, 1];
      const turned = ([x, y, z]) => { if (aim.lie) [y, z] = [z, -y]; return [x * ca + z * sa, y, z * ca - x * sa]; };        // 寝かせてから、左右に回す
      const eye = eyeAt(aim.lie), spin = (p) => { const q = turned(p); if (aim.lie) q[1] += D / 2 - LEG; return q; };       // 寝かせた時は、背中が床に着くまで下げる
      const lens = ([x, y, z]) => { y -= eye; const k = FAR / (FAR - y * su - z * cu); return [x * k, (z * su - y * cu) * k]; };   // 遠いほど小さく
      const at = (p) => lens(spin(p)), see = (n, p) => { n = turned(n); p = spin(p); return -n[0] * p[0] + n[1] * (su * FAR + eye - p[1]) + n[2] * (cu * FAR - p[2]) > 0; };   // その面が、こちらを向いているか
      const line = (ps) => 'M' + ps.map((p) => p.map((v) => v.toFixed(2)).join(' ')).join('L');
      const hull = (ps) => {                                                                                              // 点の集まりを囲む、いちばん外の線
        const half = (s) => { const o = []; for (const p of s){ while (o.length > 1 && (o.at(-1)[0] - o.at(-2)[0]) * (p[1] - o.at(-2)[1]) <= (o.at(-1)[1] - o.at(-2)[1]) * (p[0] - o.at(-2)[0])) o.pop(); o.push(p); } o.pop(); return o; };
        ps.sort((p, q) => p[0] - q[0] || p[1] - q[1]); return line([...half(ps), ...half([...ps].reverse())]) + 'z';
      };
      const box = ([x, y, z], w, h, d, r) => ONE.flatMap((i) => ONE.flatMap((j) => ONE.map((k) => [x + i * (w / 2 - r), y + j * (h / 2 - r), z + k * (d / 2 - r)])));
      const fill = (ps, c = DARK, r = 0) => `<path d="${hull(ps)}" fill="${c}" stroke="${c}" stroke-width="${r * 2}"/>`, wire = (d, w, c = DARK, o = 1) => d && `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}"/>`;
      const disc = (x, y, z, r) => [...Array(16)].map((_, i) => at([x, y + r * Math.cos(i * Math.PI / 8), z + r * Math.sin(i * Math.PI / 8)]));
      // 角の丸い四角の線のうち、こちらを向いている所だけ
      const ring = (w, h, put, dir) => { let s = '', on = false; for (let i = 0; i <= 32; i++){ const c = Math.floor(i % 32 / 8), t = (c + i % 8 / 7) * Math.PI / 2, n = [Math.cos(t), Math.sin(t)], p = put((c % 3 ? -1 : 1) * (w / 2 - R) + n[0] * R, (c < 2 ? 1 : -1) * (h / 2 - R) + n[1] * R), ok = see(dir(...n), p); if (ok) s += (on ? 'L' : 'M') + at(p).map((v) => v.toFixed(2)).join(' '); on = ok; } return s; };

      let shadow = '', body = `<path class="s" d="${hull(box([0, 0, 0], W, H, D, R).map(at))}" stroke-width="${R * 2}"/>`, wheel = '', bar = '';
      if (u > 0){                                                                                                         // 床の影。日は左上の手前から
        const cast = (p) => { const [x, y, z] = spin(p), t = (y + LEG) / 9; return lens([x + 5 * t, -LEG, z - 7 * t]); };
        shadow = `<g opacity=".24">${fill(box([0, 0, 0], W, H, D, .1).map(cast), '#000', .06)}${fill(box([0, H / 2 + 1.1, -.72], 2.06, .3, .34, .05).map(cast), '#000')}${ONE.map((s) => wire(line([[s * .82, H / 2, -.72], [s * .82, H / 2 + 1.1, -.72]].map(cast)), .1, '#000')).join('')}</g>`;
      }
      for (const [i, s] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]){                                          // 面ごとの明るさ。本体の外へ出ないよう、少し内側に塗る
        const n = [0, 0, 0]; n[i] = s; const size = [W, H, D], c = n.map((v, k) => v * size[k] / 2); if (!see(n, c)) continue;
        c[i] -= s * .19; const [x, y, z] = turned(n), k = (x * -5 + y * 9 + z * 7) / 12.45 - .56, face = ONE.flatMap((p) => ONE.map((q) => { const v = [...c]; v[(i + 1) % 3] = p * (size[(i + 1) % 3] / 2 - R); v[(i + 2) % 3] = q * (size[(i + 2) % 3] / 2 - R); return at(v); }));
        body += `<g opacity="${Math.min(.34, Math.abs(k) * .5).toFixed(2)}">${fill(face, k < 0 ? '#000' : '#fff', .2)}</g>`;
      }
      for (let i = -3; i < 4; i++) for (const [dx, w, c, o] of [[0, .12, '#000', .3], [.11, .06, '#fff', .14]]) body += wire(ring(D - .13, H - .13, (p, q) => [i * .47 + dx, q, p], (p, q) => [0, q, p]), w, c, o);   // 縦のみぞ
      body += wire(ring(W + .04, H + .04, (p, q) => [p, q, .25], (p, q) => [p, q, 0]), .11);                              // 合わせ目
      const grip = [[-.62, 0], [-.55, .17], [-.32, .22], [.32, .22], [.55, .17], [.62, 0]], side = see([1, 0, 0], [W / 2, 0, 0]);
      if (side) body += wire(line(grip.map(([p, q]) => at([W / 2 + q, .5 - p, .25]))), .15) + fill(box([W / 2 + .01, -.75, .25], .12, .62, .62, .05).map(at), DARK, .05) + ONE.map((s) => fill(disc(W / 2 + .1, -.75 + s * .15, .25, .07), '#8b9094')).join('');
      if (see([0, 0, -1], [0, 0, -D / 2])) body += fill(box([0, -1.5, -D / 2 - .01], .95, .56, .05, .02).map(at), '#dfe2e4', .02);      // 名札
      bar = ONE.map((s) => wire(line([[s * .82, H / 2, -.72], [s * .82, H / 2 + 1, -.72]].map(at)), .13, '#9ba0a5')).join('') + fill(box([0, H / 2 + 1.1, -.72], 2.06, .3, .34, .13).map(at), DARK, .13);
      const top = wire(line(grip.map(([p, q]) => at([p, H / 2 + q, .25]))), .15);
      for (const [x, z] of ONE.flatMap((i) => ONE.map((k) => [i * 1.28, k * .72])).sort((p, q) => spin([p[0], -H / 2, p[1]])[2] - spin([q[0], -H / 2, q[1]])[2])){      // 車輪は、奥から順に
        wheel += fill(box([x, -H / 2 - .02, z], .62, .34, .56, .1).map(at), DARK, .1);
        for (const s of see([1, 0, 0], [x, -H / 2, z]) ? ONE : [1, -1]) wheel += fill([...disc(x + s * .13 - .075, -H / 2 - .36, z, .29), ...disc(x + s * .13 + .075, -H / 2 - .36, z, .29)], s === 1 ? '#2b2f33' : '#1b1e21') + (see([s, 0, 0], [x, -H / 2, z]) ? fill(disc(x + s * .212, -H / 2 - .36, z, .13), '#9ba0a5') : '');
      }
      pic.innerHTML = `<svg viewBox="-3.635 -3.996 7.27 7.992" aria-hidden="true">${shadow}${aim.lie ? bar + top + body + wheel : wheel + body + bar + top}</svg>`; pic.setAttribute('aria-label', `旅行ケースの${NAME[near()]}の絵`);
    }
    // いまの向きに、いちばん近い決まった向き
    const near = () => aim.lie ? 'base' : ['front', 'side', 'back'].map((k) => [k, Math.min(...[1, -1].map((s) => Math.abs(wrap(aim.yaw - VIEW[k].yaw * s))))]).sort((a, b) => a[1] - b[1])[0][0];
    const wrap = (d) => ((d + 180) % 360 + 360) % 360 - 180;

    /* ---- 立体。three.js は、見本が画面に近づいてから読み込む ---- */
    async function start(){
      retry.hidden = true; root.classList.remove('is-flat'); msg.textContent = '立体を読み込んでいます。';
      try{
        const T = await import(THREE_URL + (tries++ ? '?' + tries : '')); if (gone) return;      // 2回目からは番地を少し変え、前の失敗を使い回させない
        now = { ...aim }; scene3d = build(T); stage.prepend(scene3d.canvas); scene3d.draw();
        root.classList.add('is-3d'); msg.textContent = '横へ動かすと回ります。'; pic.setAttribute('aria-hidden', 'true');
      }catch(e){ fail(); }
    }
    function fail(){
      if (gone) return; drop(); draw2d(); root.classList.add('is-flat');
      msg.textContent = '立体を表示できないため、絵で見せています。向きと色は、このまま変えられます。'; retry.hidden = false;
    }
    function drop(){ if (scene3d) scene3d.free(); scene3d = null; root.classList.remove('is-3d'); pic.removeAttribute('aria-hidden'); }

    function build(T){
      const canvas = document.createElement('canvas');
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
      const floor = new T.Mesh(new T.CircleGeometry(14, 40), new T.ShadowMaterial({ opacity:.26 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -LEG; floor.receiveShadow = true; scene.add(floor); bag.rotation.order = 'YXZ';

      const to = new T.Color(color); let raf = 0, last = 0;
      const fit = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); paint(); };
      const paint = () => {
        const u = now.up * Math.PI / 180, dist = FAR / Math.min(1, cam.aspect * 1.1), t = now.lie * Math.PI / 2, eye = eyeAt(now.lie);
        bag.rotation.set(-t, now.yaw * Math.PI / 180, 0); bag.position.y = LEG * Math.cos(t) + D / 2 * Math.sin(t) - LEG;      // 寝かせる途中も、床に着いたまま
        cam.position.set(0, Math.sin(u) * dist + eye, Math.cos(u) * dist); cam.lookAt(0, eye, 0); r.render(scene, cam);
      };
      // 目標へなめらかに近づき、着いたら描くのを止める（電池を使わない）
      const tick = (t) => {
        const dt = Math.min(.05, (t - last) / 1000 || .016), k = calm ? 1 : 1 - Math.exp(-dt * 9), dy = aim.yaw - now.yaw, du = aim.up - now.up, dl = aim.lie - now.lie; last = t;
        now.yaw += dy * k; now.up += du * k; now.lie += dl * k; shell.color.lerp(to, calm ? 1 : 1 - Math.exp(-dt * 14)); paint();
        const more = Math.abs(dy) > .05 || Math.abs(du) > .05 || Math.abs(dl) > .001 || Math.abs(shell.color.r - to.r) + Math.abs(shell.color.g - to.g) + Math.abs(shell.color.b - to.b) > .002; raf = more ? requestAnimationFrame(tick) : 0;
      };
      const draw = () => { if (!raf){ last = performance.now(); raf = requestAnimationFrame(tick); } };
      const ro = new ResizeObserver(fit); ro.observe(canvas);
      const lost = (e) => { e.preventDefault(); fail(); }; canvas.addEventListener('webglcontextlost', lost);
      function toss(m){ if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); }
      return { canvas, draw, paint:(c) => { to.set(c); draw(); },
        free(){ cancelAnimationFrame(raf); ro.disconnect(); canvas.removeEventListener('webglcontextlost', lost); scene.traverse(toss); sun.dispose(); env.dispose(); r.dispose(); r.forceContextLoss(); canvas.remove(); } };
    }

    /* ---- 向き・色・かご ---- */
    function turn(yaw, up, lie = 0){                                           // 自由に回した時は、立てた形に戻る
      Object.assign(aim, { yaw, up, lie }); const w = wrap(yaw); dial.value = w; dial.setAttribute('aria-valuetext', `前から${Math.abs(Math.round(w))}度`);
      const k = near(), hit = Math.abs(wrap(yaw - VIEW[k].yaw)) < 14 && Math.abs(up - VIEW[k].up) < 8;
      $('.fact').textContent = VIEW[k].t;                                      // 途中の向きでも、いちばん近い向きの説明にする
      $$('.views button').forEach((b) => b.setAttribute('aria-pressed', String(hit && b.dataset.v === k))); if (scene3d) scene3d.draw(); else draw2d();
    }
    const face = (k) => turn(aim.yaw + wrap(VIEW[k].yaw - aim.yaw), VIEW[k].up, VIEW[k].lie);   // 近い方から回る
    stage.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; hold = { x:e.clientX, yaw:aim.yaw }; try{ stage.setPointerCapture(e.pointerId); }catch(_){} });
    stage.addEventListener('pointermove', (e) => { if (hold){ turn(hold.yaw + (e.clientX - hold.x) * .55, 7); if (scene3d) msg.textContent = ''; } });
    for (const n of ['pointerup', 'pointercancel']) stage.addEventListener(n, () => { hold = null; });
    $$('.views button').forEach((b) => b.addEventListener('click', () => { face(b.dataset.v); toView($('.left')); }));
    dial.addEventListener('input', () => turn(aim.yaw + wrap(+dial.value - aim.yaw), 7));
    function paintColor(){
      const c = $('.colors input:checked'), out = !!c.dataset.out; color = c.value; root.style.setProperty('--shell', color); $('.cname').textContent = c.dataset.n; if (scene3d) scene3d.paint(color);
      $('.stock').textContent = out ? '売り切れました。次の入荷は2月12日（金）の予定です。' : '在庫あり。1月8日（金）までに届きます。'; buy.textContent = out ? '入荷したら知らせる' : 'かごに入れる'; buy.classList.toggle('wait', out); const n = cart[c.dataset.n] || 0; tell(n ? `かごに、${c.dataset.n}が${n}つ入っています。` : '');
    }
    const less = $('.less'), tell = (s) => { done.textContent = s; less.hidden = !cart[$('.colors input:checked').dataset.n]; };      // 選んでいる色がかごにある時だけ、減らすボタンを出す
    let tapped = null, tapAt = -999; const again = (b) => { const t = performance.now(), hit = b === tapped && t - tapAt < 400; tapped = b; if (!hit) tapAt = t; return hit; };      // 同じボタンを、続けて押した2回目
    // 続けて押した2回目が、送って動いた画面の別の所に当たっても、焦点を外さない
    let tap = { t:-999 }; root.addEventListener('mousedown', (e) => {
      if (e.timeStamp - tap.t < 400 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 24 && !e.target.closest('input, textarea')) e.preventDefault();
      else tap = { t:e.timeStamp, x:e.clientX, y:e.clientY };
    });
    // 自分で押した結果が画面の外に出る時だけ、見える所まで送る
    let real = false; root.addEventListener('click', (e) => { real = e.isTrusted; }, true); const toView = (e) => { if (real) e.scrollIntoView({ block:'nearest', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); };
    root.addEventListener('keydown', (e) => { if (e.repeat && ['Enter', ' '].includes(e.key) && e.target.tagName === 'BUTTON') e.preventDefault(); });      // キーの押しっぱなしは、1回だけ数える
    root.querySelectorAll('.colors input').forEach((c) => c.addEventListener('change', paintColor));
    const total = () => Object.values(cart).reduce((a, b) => a + b, 0);
    buy.addEventListener('click', () => {
      const c = $('.colors input:checked'), n = c.dataset.n; if (again(buy)) return; toView($('.bag')); if (c.dataset.out) return tell(`${n}が入荷したら、登録のメールへ知らせます。`);
      cart[n] = (cart[n] || 0) + 1; tell(total() === 1 ? `${n}を1つ、かごに入れました。` : `${n}を${cart[n] > 1 ? 'もう' : ''}1つ入れました。かごの中は${total()}点です。`);
    });
    less.addEventListener('click', () => {
      const n = $('.colors input:checked').dataset.n; if (again(less)) return; cart[n]--; if (!cart[n]){ buy.focus({ preventScroll:true }); toView(buy); }      // 0になるとこのボタンは消えるので、焦点は「かごに入れる」へ
      tell(total() ? `${n}を1つ減らしました。かごの中は${total()}点です。` : `${n}を1つ減らしました。かごは空です。`);
    });
    retry.addEventListener('click', () => { dial.focus({ preventScroll:true }); toView($('.left')); start(); });      // このボタンは消えるので、焦点はつまみへ

    face('front'); now = { ...aim }; paintColor(); draw2d();
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)){ io.disconnect(); start(); } }, { rootMargin:'300px' }); io.observe(stage);
    return () => { gone = true; io.disconnect(); drop(); };
  },
  states:[
    { t:'前から', note:'立体を横へ引っぱるか、下のつまみで回せます。', do:ready },
    { t:'横を見た', note:'0.5秒ほどで横向きに止まり、厚みの説明に変わります。', do:async (u) => { await ready(u); u.click('[data-v=side]'); await u.wait(700); } },
    { t:'底を見た', note:'ケースがころんと寝て、車輪がこちらを向きます。床に置いたままなので、どちらが底か迷いません。', do:async (u) => { await ready(u); u.click('[data-v=base]'); await u.wait(700); } },
    { t:'色を替えた', note:'向きはそのままで、色だけが変わります。かごに入れた物は、1つずつ減らせます。', do:async (u) => { await ready(u); u.click('[data-v=back]'); u.click('[data-n="朱"]'); u.click('.buy'); await u.wait(700); } },
    { t:'売り切れの色', note:'選べますが、ボタンは「入荷したら知らせる」に変わります。', do:async (u) => { await ready(u); u.click('[data-out]'); await u.wait(400); } },
    { t:'読み込み中', note:'立体が届くまで、同じ向きの絵を出しておきます（この見本では4秒で立体に変わります）。', do:async (u) => { await ready(u); u.root.classList.remove('is-3d'); u.$('.text').textContent = '立体を読み込んでいます。'; setTimeout(() => { u.root.classList.add('is-3d'); u.root.querySelector('.text').textContent = '横へ動かすと回ります。'; }, 4000); } },
    { t:'立体を出せない時', note:'絵に切りかわります。向き・色・かごは、そのまま使えます。', do:async (u) => { await ready(u); u.$('canvas').dispatchEvent(new Event('webglcontextlost', { cancelable:true })); } },
  ],
  from:[['motion-3d/form', '月の彫刻：影は「日」、ななめに見ると「明」', '形は変えずに向きだけを回し、意味のある向きで止めて見せる']],
  recipe:[['決まった向き', '前 −30度／横 −90度／うしろ 150度／底は −18度で、寝かせて15度見下ろす'], ['回る速さ', '残りの角度を1秒に約9回分の割合でつめる。約0.5秒で止まる'], ['引っぱった量', '1px で 0.55度'], ['色の変わる速さ', '約0.25秒'], ['見る角度', '画角24度の望遠。形がゆがまない'], ['描く時', '動いている間だけ。止まったら描かない'], ['three.js', '0.170.0（jsDelivr から、見本が近づいた時に読み込む）']],
  reduce:'回る途中を見せず、選んだ向きへすぐ変わります。指で引っぱった時は、同じように回ります。',
  prompt:`旅行かばんの商品ページに、指で回せる立体の表示を作ってください。three.js 0.170.0を jsDelivr から import() で読み、立体は計算で作ります。
【見せ方】左に高さ430px（スマホは350px）の灰色（#e4e6e8）の舞台、右に商品名・値段・色・かご。角は丸めず、目立つ色は商品だけ。
【中身】
・商品：前開きの旅行ケース 36L、28,600円（税込・送料込み）。幅36×高さ54×厚み23cm、縦の溝、引き手、車輪4つ
・表：重さ 2.9kg／入る量 36L（2〜3泊の荷物）／外がわ ポリカーボネート／保証 5年。車輪は何度でも修理
・色：濃紺 #24405e、青磁 #7f9a8c、朱 #c7402d、砂 #c9c6bd。砂だけ売り切れ
・在庫：「在庫あり。1月8日（金）までに届きます。」、砂は「売り切れました。次の入荷は2月12日（金）の予定です。」
・前（左へ30度）：「高さ54cm、幅36cm。前に開くふたの中に、13型のノートPCが入ります。」
・横（左へ90度）：「厚みは23cm。ファスナーを開けると、ふた側だけ4cm広がります。」
・うしろ（右へ150度）：「引き手は3段。いちばん伸ばすと、床から98cmです。」
・底（床に横に寝かせ、車輪のある面をこちらへ向けて15度見下ろす）：「車輪は4つとも2輪で、ねじ1本で外れます。替えの車輪は1組1,980円。」
【動き】「見る向き」のボタン4つと、「左右に回す」のスライダー。横へ引っぱると回る（1pxで0.55度）。向きのボタンを押すと、近い方から回って約0.5秒で止まり、説明を1文出す。どの向きでも床の影を付ける。色は、向きを保って0.25秒で替える。止まったら描画も止める。
【状態】読み込み中は「立体を読み込んでいます。」と同じ向きのSVGの絵を見せ、立体ができたら入れかえて「横へ動かすと回ります。」と書く。読めない時やWebGLが止まった時は絵に戻し、「立体を表示できないため、絵で見せています。向きと色は、このまま変えられます。」と「もう一度読み込む」を出す。売り切れの色は、ボタンを「入荷したら知らせる」に替え、押すと「砂が入荷したら、登録のメールへ知らせます。」と出す。
【かご】「かごに入れる」を押すと「濃紺を1つ、かごに入れました。」、2つ目からは「濃紺をもう1つ入れました。かごの中は2点です。」と出し、「1つ減らす」を置く。減らしたら「濃紺を1つ減らしました。かごの中は1点です。」、0なら「かごは空です。」。色を替えて戻った時は「かごに、濃紺が1つ入っています。」。続けて押した2回目（0.4秒以内）と、Enterの押しっぱなしは数えない。
【使いやすさ】スライダーでも回せる。色はラジオボタンで、名前も書く。スマホでは縦のスクロールを止めない。押した結果が画面の外に出る時は、見える所まで送る。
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
      <dialog class="write" tabindex="-1" aria-labelledby="ud-dlg-h">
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
      <dialog class="ask" tabindex="-1" role="alertdialog" aria-labelledby="ud-dlg-a" aria-describedby="ud-dlg-b">
        <h4 id="ud-dlg-a">書きかけの文があります</h4>
        <p id="ud-dlg-b">下書きに残すと、この名簿からいつでも続きを書けます。</p>
        <button type="button" class="main" data-a="stay">続きを書く</button><button type="button" data-a="keep">下書きに残して閉じる</button><button type="button" class="drop" data-a="drop">文を消して閉じる</button>
      </dialog>
    </div>`,
  css:`
    .ud-dlg{
      text-wrap:pretty; word-break:auto-phrase;      /* 言葉の途中や、1字だけ残る所で折り返さない */
      --main:#0a6b73;        /* 園の色 */
      --deep:#073f45;        /* 画面が下がった時に、まわりに見える色 */
      --ink:#1d2b2d; --sub:#56676a; --line:#d5dfe0; --bad:#b3261e; --focus:#e08a00;
      --r:12px;              /* 角の丸さ。小さい物は半分 */
      --step:130px;          /* 1段で下がる奥行き */
      --t:.3s; --ease:cubic-bezier(.35, .35, .2, 1);
      --wait:.07s;           /* うしろが先に下がり、手前の1枚は、この分だけおくれて出る */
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
      opacity:0; transform:translate3d(0, 24px, 80px); transition:opacity .05s, transform var(--t) var(--ease), display var(--t) allow-discrete; }      /* うすい字が、うしろの字と重なる時間を短く */
    .ud-dlg textarea{ text-wrap:wrap; word-break:normal; }      /* 書いている文は、打つたびに折り返しが動かないように、ふつうに折る */
    .ud-dlg dialog{ scroll-margin-block:24px; } .ud-dlg li{ scroll-margin-block:48px; }      /* 動きの途中で場所を測るので、ずれの分だけ余分に送る */
    .ud-dlg dialog:focus{ outline:none !important; } .ud-dlg dialog[open]{ opacity:1; transform:none; transition-duration:.05s, calc(var(--t) - var(--wait)), var(--t); transition-delay:var(--wait), var(--wait), 0s; }
    @starting-style{ .ud-dlg dialog[open]{ opacity:0; transform:translate3d(0, 24px, 80px); } }
    .ud-dlg[data-depth="2"] .write[open]{ transform:translateZ(calc(var(--step) * -1)); transition-delay:0s; overflow:hidden; } .ud-dlg[data-depth="2"] .write::after{ opacity:.45; }
    .ud-dlg h4{ margin:0 0 14px; font-size:20px; line-height:1.5; }
    .ud-dlg fieldset{ display:flex; flex-wrap:wrap; gap:0 24px; margin:0 0 8px; padding:0; border:0; } .ud-dlg legend{ padding:0; font-size:14px; color:var(--sub); }
    .ud-dlg fieldset label{ display:flex; align-items:center; gap:8px; min-height:44px; cursor:pointer; } .ud-dlg input{ width:20px; height:20px; margin:0; accent-color:var(--main); } .ud-dlg :disabled{ pointer-events:none; }
    .ud-dlg .lead-in{ display:block; font-size:14px; color:var(--sub); }
    .ud-dlg textarea{ display:block; width:100%; margin-top:6px; padding:12px 14px; border:2px solid #8fa3a6; border-radius:calc(var(--r) / 2); background:#fff; font:inherit; resize:none; }
    .ud-dlg textarea[aria-invalid=true]{ border-color:var(--bad); }
    .ud-dlg .close[aria-disabled=true]{ color:var(--sub); cursor:default; } .ud-dlg .close[aria-disabled=true]:hover{ background:none; } .ud-dlg .write .main[aria-disabled=true]{ background:var(--sub); cursor:default; }
    .ud-dlg .under{ display:flex; justify-content:space-between; gap:16px; min-height:1.7em; margin:6px 0 14px; font-size:14px; } .ud-dlg .err{ color:var(--bad); font-weight:700; } .ud-dlg .err.calm{ color:var(--sub); font-weight:400; } .ud-dlg .count{ flex:none; margin-left:auto; color:var(--sub); font-variant-numeric:tabular-nums; }
    .ud-dlg .ends{ display:flex; justify-content:space-between; gap:12px; } .ud-dlg .close{ border-color:transparent; padding:0 12px; margin-left:-12px; } .ud-dlg .ends .main{ min-width:200px; }
    .ud-dlg .ask{ width:min(400px, 100% - 40px); } .ud-dlg .ask h4{ margin-bottom:6px; } .ud-dlg .ask p{ margin:0 0 18px; font-size:15px; } .ud-dlg .ask button{ display:block; width:100%; margin-top:10px; } .ud-dlg .drop{ border-color:transparent; color:var(--bad); }
    .ud-dlg button:focus-visible, .ud-dlg textarea:focus-visible, .ud-dlg input:focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    @keyframes ud-dlg-fresh{ from{ background:#ffe39a; } to{ background:transparent; } }
    @container (max-width:640px){
      .ud-dlg header{ padding:18px 16px 14px; } .ud-dlg .sum{ width:100%; margin:4px 0 0; } .ud-dlg ul{ padding:4px 16px 12px; }
      .ud-dlg li{ grid-template-columns:auto 1fr auto; gap:0 12px; padding:12px 0; font-size:14px; line-height:1.6; white-space:nowrap; }
      .ud-dlg li b, .ud-dlg li .st{ grid-column:1 / 3; } .ud-dlg li button{ grid-column:3; grid-row:1 / 4; min-width:92px; }
      .ud-dlg dialog{ padding:20px 16px 16px; } .ud-dlg h4{ font-size:18px; } .ud-dlg fieldset{ gap:0 10px; } .ud-dlg fieldset label{ gap:5px; }
      .ud-dlg .under{ flex-wrap:wrap; } .ud-dlg .err:not(:empty){ flex-basis:100%; } .ud-dlg .ends .main{ min-width:0; flex:1; }
    }
    @media (prefers-reduced-motion:reduce){ .ud-dlg{ --t:.01s; --wait:0s; } .ud-dlg li.fresh .st{ animation:none; } }   /* 下がった後の大きさの差は残し、途中だけ省く */`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), back = $('.back'), write = $('.write'), ask = $('.ask'), form = $('form'), text = $('textarea'), err = $('.err'), send = $('.write .main');
    const draft = {};                                             // 名前ごとの下書き：{ text:文, kind:何の連絡か }
    let who = null, sending = false, gone = false, moved = -999, last = {}, spot = {}, auto = null, from = null;
    // 続けて押した2回目は受けない。画面が入れかわって0.4秒以内に、さっきと同じ場所を押した時だけ止める（別の行のボタンは、すぐに押せる）
    const soon = () => performance.now() - moved < 400, swap = () => { moved = last.target ? performance.now() : -999; spot = last; queueMicrotask(() => { auto = document.activeElement; }); };
    const twice = (e) => soon() && (e.clientX || e.clientY ? Math.hypot(e.clientX - spot.clientX, e.clientY - spot.clientY) < 24 : e.target === spot.target || e.target === auto);
    // 自分で押した結果が画面の外に出る時だけ、見える所まで送る
    const toView = (e) => { if (last.isTrusted) e.scrollIntoView({ block:'nearest', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); };
    // キーボードには場所が無いので、焦点が自動で移った先（auto）への Enter だけを2回目とみなす。押しっぱなしも受けない
    root.addEventListener('keydown', (e) => {
      if (!e.repeat) from = e.target; if (!['Enter', ' '].includes(e.key)) moved = -999;
      else if (e.repeat ? e.target !== from || e.target.tagName === 'BUTTON' : soon() && e.target === auto) e.preventDefault();
    }, true);
    root.addEventListener('click', (e) => { if (twice(e)){ e.preventDefault(); e.stopPropagation(); } last = e; }, true);
    // 奥行きの段を変える：0 名簿、1 書く画面、2 確認。うしろの段は inert にして、押せない・読み上げない
    // （画面全体で使う時は、show() を showModal() に替えると、うしろを止める仕事はブラウザがしてくれる）
    function depth(n){
      swap(); root.dataset.depth = n; back.inert = n > 0; write.inert = n > 1;
      if (n > 0 && !write.open) write.show(); if (n === 0 && write.open) write.close();
      if (n > 1 && !ask.open) ask.show(); if (n < 2 && ask.open) ask.close();
      if (n) toView(n > 1 ? ask : write);      // 手前に来た1枚を、画面の中へ
    }
    function list(){
      const li = [...root.querySelectorAll('li')];
      li.forEach((x) => { const n = x.dataset.n; x.querySelector('.st').textContent = draft[n] ? '下書きがあります' : x.dataset.sent ? x.dataset.sent + ' に送りました' : 'まだ書いていません';
        const b = x.querySelector('button'); b.textContent = draft[n] ? '続き' : x.dataset.sent ? 'もう1通' : '書く'; b.setAttribute('aria-label', `${n}さんの家への連絡を${draft[n] ? '続きから' : ''}書く`); });
      $('.sum').textContent = `5人のうち${li.filter((x) => x.dataset.sent).length}人に送りました`;
    }
    const count = () => { $('.count').textContent = `${text.value.length} / 200字`; };
    const say = (s, wrong = !!s) => { err.setAttribute('role', 'alert'); err.textContent = s; err.classList.remove('calm'); text.setAttribute('aria-invalid', String(wrong)); };
    const kind = () => $('fieldset input:checked').value;
    // 送っている間は、閉じる・書きかえる・もう一度送る、を全部止める（送れたのに「下書き」と出て、二重に送るのを防ぐ）
    function wait(on){
      sending = on; send.textContent = on ? '送っています' : '送る'; text.readOnly = $('fieldset').disabled = on;
      for (const b of [send, $('.close')]) b.setAttribute('aria-disabled', String(on));
      if (on){ say('', false); err.setAttribute('role', 'status'); err.textContent = '送り終わると、この画面は閉じます。'; err.classList.add('calm'); send.focus({ preventScroll:true }); toView(write); }
    }
    function openFor(li){
      const n = li.dataset.n, d = draft[n] || { text:'', kind:'ようす' }; who = li; $('h4').textContent = `${n}さんの家へ`;
      wait(false); text.value = d.text; $(`fieldset input[value="${d.kind}"]`).checked = true; say(''); count(); depth(1); text.focus({ preventScroll:true });      // 種類も、開くたびに入れ直す
    }
    function leave(){ wait(false); depth(0); list(); who.querySelector('button').focus({ preventScroll:true }); toView(who); }      // 開いた時のボタンへ戻る
    function tryClose(){
      if (sending) return; const n = who.dataset.n, d = draft[n];
      if (!text.value.trim()) delete draft[n];                                                                         // 文を全部消して閉じたら、下書きも無くす
      else if (!d || d.text !== text.value || d.kind !== kind()){ depth(2); $('[data-a=stay]').focus({ preventScroll:true }); return; }
      leave();
    }
    // ここを、自分のサーバーへ送る処理に替える（data-net="off" にすると、送れない時を試せる）
    const post = () => new Promise((ok, no) => setTimeout(root.dataset.net === 'off' ? no : ok, 1200));

    root.querySelectorAll('li button').forEach((b) => b.addEventListener('click', () => openFor(b.closest('li'))));
    text.addEventListener('input', () => { count(); say(''); });
    $('.close').addEventListener('click', tryClose);
    for (const d of [write, ask]) d.addEventListener('cancel', (e) => e.preventDefault());                                  // showModal() にした時も、Esc は下の onKey で受ける
    // うしろの画面や何も無い所を押しても、焦点をなくさない（なくすと、Esc も Tab も効かなくなる）
    root.addEventListener('mousedown', (e) => { if (twice(e) || sending || (write.open && !e.target.closest('dialog'))) e.preventDefault(); });
    // キーは、ページ全体で受ける。焦点が外へ出ていても、Esc で手前の1枚が閉じる
    function onKey(e){
      const d = ask.open ? ask : write.open ? write : null, at = document.activeElement;
      if (!d || e.isComposing || (at !== document.body && !root.contains(at))) return;                                    // ページのほかの部品を使っている時は、じゃましない
      if (e.key === 'Escape' && !e.repeat){ last = { isTrusted:e.isTrusted }; if (d === write) tryClose(); else { depth(1); text.focus({ preventScroll:true }); } }
      if (e.key === 'Tab'){                                                                                                // Tab は、手前の1枚の中で回す
        const all = [...d.querySelectorAll('button, textarea, input:checked')].filter((x) => !x.matches(':disabled')), i = all.indexOf(at);
        if (i < 0 || i === (e.shiftKey ? 0 : all.length - 1)){ e.preventDefault(); all.at(e.shiftKey ? -1 : 0).focus(); }
      }
    }
    document.addEventListener('keydown', onKey);
    ask.addEventListener('click', (e) => {
      const a = e.target.dataset.a; if (!a) return;
      if (a === 'stay'){ depth(1); text.focus({ preventScroll:true }); return; }
      if (a === 'keep') draft[who.dataset.n] = { text:text.value, kind:kind() }; else delete draft[who.dataset.n];
      leave();
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); if (sending) return;
      if (!text.value.trim()){ say('伝えることを書いてください。'); text.focus({ preventScroll:true }); toView(write); return; }
      const li = who; say(''); wait(true);
      try{ await post(); if (gone) return; li.dataset.sent = '16:20'; delete draft[li.dataset.n]; li.classList.remove('fresh'); void li.offsetWidth; li.classList.add('fresh'); leave(); }
      catch(_){ if (gone) return; wait(false); say('送れませんでした。電波を確かめて、もう一度送ってください。文は残っています。', false); toView(write); }
    });
    root.dataset.depth = 0; list();
    return () => { gone = true; document.removeEventListener('keydown', onKey); };
  },
  states:[
    { t:'名簿', note:'「書く」を押すと、書く画面が手前に来ます。' },
    { t:'書いている', note:'名簿は1段うしろへ下がり、押せません。Tab キーは手前の1枚の中だけを回り、Esc キーで閉じます。', do:async (u) => { await u.wait(80); u.click('li button'); await u.wait(350); await u.type('textarea', '園庭でこおりを見つけて、手にのせて見せてくれました。', 14); } },
    { t:'書かずに送った', note:'欄の下に、足りない事を書きます。画面は閉じません。', do:async (u) => { await u.wait(80); u.click('li button'); await u.wait(450); u.click('.write .main'); } },
    { t:'書きかけで閉じた', note:'書く画面も1段下がり、答えるのは手前の確認だけになります。', do:async (u) => { await u.wait(80); u.click('li button'); u.set('textarea', '園庭でこおりを見つけて、手にのせて見せてくれました。'); await u.wait(500); u.click('.close'); await u.wait(350); } },
    { t:'送っている', note:'1.2秒の間は、閉じることも書きかえることもできません。送れたかどうかが、必ず分かります。', do:async (u) => { u.click('li button'); u.set('textarea', '園庭でこおりを見つけて、手にのせて見せてくれました。'); await u.wait(450); u.click('.write .main'); } },
    { t:'送れなかった', note:'文を残したまま、もう一度送れます。', do:async (u) => { u.root.dataset.net = 'off'; u.click('li button'); u.set('textarea', '園庭でこおりを見つけて、手にのせて見せてくれました。'); await u.wait(450); u.click('.write .main'); await u.wait(1300); delete u.root.dataset.net; } },
    { t:'送った', note:'名簿が元の位置へ戻り、押したボタンに焦点が戻ります。', do:async (u) => { u.click('li button'); u.set('textarea', '園庭でこおりを見つけて、手にのせて見せてくれました。'); await u.wait(450); u.click('.write .main'); await u.wait(1300); } },
  ],
  from:[['motion-3d/space', '山が迫る：離れながら望遠にすると、背景が伸びる', '主役の大きさは変えず、うしろとの奥行きの差だけで、見る所を決める']],
  recipe:[['1段の奥行き', '130px（perspective 1,000px の中で、約88%の大きさに見える）'], ['下がる・出てくる', '合わせて0.3秒、cubic-bezier(.35, .35, .2, 1)。うしろが先に下がり、手前は0.07秒おくれて出る'], ['うすさ', '0.05秒で現れて消える（うしろの字と重なって見える時間を短く）'], ['うしろの暗さ', '1段で45%、2段で68%'], ['角の丸さ', '画面とダイアログ 12px／ボタンと欄 6px'], ['色', '園の色 #0a6b73／奥の色 #073f45／まちがい #b3261e']],
  reduce:'下がる途中を見せません。うしろが小さく暗くなった結果だけは残し、どれが手前かは同じように分かります。',
  prompt:`保育園の連絡帳に、家への連絡を書くダイアログを作ってください。HTML・CSS・JavaScriptだけで作ります。
【動き】名簿の行の「書く」を押すと、うしろの名簿が perspective 1000px の中で130px奥へ0.3秒で下がり、角が丸くなって45%暗くなる。書く画面は0.07秒おくれて、手前からおりてくる。閉じると逆に戻る。
【中身】「ことり組の連絡帳」1月13日（水）。行は、名前・登園・体温・送ったか・「書く」。
・あおい 8:12 36.5℃／そうた 8:30 36.7℃（14:05に送信ずみ）／つむぎ 8:41 36.4℃／ひなの 9:05 36.9℃（14:20に送信ずみ）／りく 9:10 36.6℃
・名簿の上に「5人のうち2人に送りました」。行には「14:05 に送りました」「まだ書いていません」「下書きがあります」と書き、ボタンは「書く／もう1通／続き」に替える
・書く画面：題は「あおいさんの家へ」。「何の連絡ですか」（ようす・体調・持ち物）と、「家の人へ伝えること」200字まで。右下に「48 / 200字」
【未保存の確認】書きかけで閉じようとしたら、書く画面も130px下げ、手前に「書きかけの文があります」「下書きに残すと、この名簿からいつでも続きを書けます。」と「続きを書く／下書きに残して閉じる／文を消して閉じる」を出す。下書きは子どもごとに残す。
【状態】空のまま送ったら、欄の下に「伝えることを書いてください。」。送っている間は「送っています。送り終わると、この画面は閉じます。」と書き、閉じる・Esc・書きかえ・二重の送信を止める。送れない時は文を残し、「送れませんでした。電波を確かめて、もう一度送ってください。文は残っています。」と書く。送れたら閉じて、行に時刻を出す。
【使いやすさ】dialog要素を使い、うしろは inert にする。Tabキーは手前の1枚の中で回し、Escキーは焦点がどこにあっても、手前の1枚だけを閉じる。開いたら文の欄に、閉じたら元のボタンに焦点を置く。押した結果が画面の外に出る時は、見える所まで送る。画面が入れかわって0.4秒は、同じ場所を続けて押した2回目と、Enterの押しっぱなしだけを止める。
【見た目】青緑（#0a6b73）を1色だけ強く使い、角は12pxと6px。
【動きを減らす設定】途中を見せず、下がった結果だけを見せる。`,
});

IT.stack = US.item({
  cls:'ud-pile', name:'重なったカードから選ぶ支払い方法', en:'Stacked card picker', tags:['支払い', '選択', 'ラジオボタン'],
  desc:'花の配達を注文する、支払いの場面です。<b>束の中の1枚を選ぶと、手前の札が下へずれて、その1枚が全部見えます。</b>札の順番は入れかわらないので、さっき見た札がどこにあるか迷いません。残高が足りない札や期限の切れた札は、選んだその場で、どうすればよいかを出します。',
  html:`
    <div class="page">
      <div class="left">
        <fieldset><legend>支払い方法</legend><div class="pile"></div></fieldset>
        <form class="add" novalidate><label for="ud-pile-g">ギフトカードの番号</label><div><input id="ud-pile-g" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="16" aria-describedby="ud-pile-e"><button type="submit">足す</button></div><p id="ud-pile-e" role="alert"></p></form>
      </div>
      <div class="order">
        <h3>注文の内容</h3>
        <dl><dt>桃とミモザの枝もの</dt><dd>5,400円</dd><dt>手書きのカード「お誕生日おめでとう」</dt><dd>0円</dd><dt>配達　1月20日（水）午前</dt><dd>880円</dd></dl>
        <p class="total"><span>合計</span><b>6,280円</b></p>
        <p class="how" role="status"></p>
        <p class="rest" hidden><label for="ud-pile-r"></label><select id="ud-pile-r"></select></p>
        <button type="button" class="pay">6,280円を払う</button>
      </div>
    </div>`,
  css:`
    .ud-pile{
      text-wrap:pretty; word-break:auto-phrase;      /* 言葉の途中や、1字だけ残る所で折り返さない */
      --main:#1f4a38;        /* 店の色 */
      --ink:#17241d; --sub:#57655d; --line:#c6d0c9; --paper:#edf1ee; --bad:#a3271c; --focus:#b45309;
      --strip:54px;          /* 重なっている時に見える高さ */
      --tall:196px;          /* カードの高さ */
      --t:.38s; --ease:cubic-bezier(.22, .9, .24, 1);
      color:var(--ink); background:var(--paper);
    }
    .ud-pile .page{ display:grid; grid-template-columns:minmax(0, 1.15fr) minmax(280px, 1fr); }
    .ud-pile .left{ padding:28px 36px 28px 32px; } .ud-pile .order{ display:flex; flex-direction:column; padding:28px 32px; background:#fff; }
    .ud-pile fieldset{ margin:0; padding:0; border:0; } .ud-pile legend, .ud-pile h3{ padding:0; margin:0 0 16px; font-size:18px; line-height:1.5; font-weight:700; }
    /* 束。--i は何枚目か、--k は選んだ1枚が何枚目か。手前の札は、下の端がそろう高さにする */
    .ud-pile .pile{ position:relative; height:calc(var(--strip) * (var(--n) - 1) + var(--tall)); perspective:900px; perspective-origin:50% 0; transition:height var(--t) var(--ease); }
    .ud-pile .slip{ --d:calc(var(--i) - var(--k)); position:absolute; left:0; right:0; top:0; height:calc(var(--tall) + var(--open) * (var(--strip) * (var(--n) - var(--i)) + 14px - var(--tall))); padding:0 20px; border-radius:12px; background:var(--c); color:#fff; cursor:pointer; overflow:hidden; box-shadow:0 -1px 0 rgb(255 255 255 / .28), 0 -8px 18px rgb(16 32 24 / .16);
      transform:translate3d(0, calc(var(--i) * var(--strip) + var(--open) * (var(--tall) - var(--strip) - 14px)), calc(min(var(--d), 0) * 16px + max(var(--d), 0) * 5px)); transition:transform var(--t) var(--ease), height var(--t) var(--ease), filter var(--t); }
    .ud-pile .slip.light{ color:var(--ink); }
    .ud-pile .slip:hover{ filter:brightness(1.07); }
    .ud-pile .slip input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    /* 焦点の枠。手前の札にかくれる下の14pxをさけて、4つの辺を全部見せる */
    .ud-pile .slip:has(:focus-visible)::after{ content:""; position:absolute; inset:2px 2px calc(2px + 14px * min(1, var(--n) - 1 - var(--k))); border:3px solid var(--focus); border-radius:10px; box-shadow:0 0 0 2px #fff, inset 0 0 0 1px #fff; pointer-events:none; }
    .ud-pile .top{ display:flex; align-items:center; gap:12px; height:var(--strip); font-size:15px; line-height:1.4; } .ud-pile .top em{ font-style:normal; } .ud-pile .top span{ margin-left:auto; font-size:14px; font-variant-numeric:tabular-nums; text-align:right; }
    .ud-pile .dot{ flex:none; width:20px; height:20px; border:2px solid currentColor; border-radius:50%; display:grid; place-items:center; }
    .ud-pile .dot::after{ content:""; width:10px; height:10px; border-radius:50%; background:currentColor; transform:scale(0); transition:transform .16s; } .ud-pile :checked ~ .top .dot::after{ transform:none; }
    .ud-pile .big{ position:absolute; left:20px; bottom:calc(100% - var(--tall) + 30px); margin:0; font-size:30px; line-height:1.3; font-weight:600; letter-spacing:.04em; font-variant-numeric:tabular-nums; } .ud-pile .big small{ display:block; font-size:13px; font-weight:400; letter-spacing:0; }
    .ud-pile .slip svg{ position:absolute; right:-6px; top:calc(var(--tall) - 128px); width:150px; height:150px; fill:none; stroke:currentColor; stroke-width:1.5; opacity:.42; pointer-events:none; }
    .ud-pile .add{ padding-top:18px; } .ud-pile .add label{ font-size:14px; color:var(--sub); } .ud-pile .add div{ display:flex; gap:8px; margin-top:6px; }
    .ud-pile .add input{ flex:1; min-width:0; height:46px; padding:0 14px; border:1px solid #7d8b83; border-radius:6px; background:#fff; font:inherit; letter-spacing:.08em; } .ud-pile .add input[aria-invalid=true]{ border:2px solid var(--bad); }
    .ud-pile .add button{ min-width:76px; border:1px solid var(--main); border-radius:6px; background:none; color:var(--main); font-weight:700; cursor:pointer; } .ud-pile .add button:hover{ background:#fff; }
    .ud-pile .add p{ margin:6px 0 0; min-height:1.6em; font-size:14px; line-height:1.6; color:var(--sub); } .ud-pile .add p.err{ color:var(--bad); }
    .ud-pile dl{ display:grid; grid-template-columns:1fr auto; margin:0; font-size:15px; } .ud-pile dt, .ud-pile dd{ margin:0; padding:10px 0; border-top:1px solid var(--line); } .ud-pile dt{ padding-right:16px; } .ud-pile dd{ text-align:right; font-variant-numeric:tabular-nums; }
    .ud-pile .total{ display:flex; justify-content:space-between; align-items:baseline; margin:0; padding:12px 0; border-top:2px solid var(--ink); font-size:15px; } .ud-pile .total b{ font-size:28px; line-height:1.4; font-variant-numeric:tabular-nums; }
    .ud-pile .how:focus{ outline:none !important; } .ud-pile .how{ margin:auto 0 16px; padding-top:16px; min-height:8.2em; font-size:15px; line-height:1.7; } .ud-pile .how b{ display:block; font-size:17px; } .ud-pile .how.err b{ color:var(--bad); }
    .ud-pile .how:has(+ .rest:not([hidden])){ min-height:0; margin-bottom:8px; } .ud-pile .rest{ margin:0 0 16px; font-size:15px; } .ud-pile .rest[hidden]{ display:none; }      /* 足りない分を払うカード */
    .ud-pile select{ display:block; width:100%; height:46px; margin-top:4px; padding:0 10px; border:1px solid #7d8b83; border-radius:6px; background:#fff; color:var(--ink); font:inherit; } .ud-pile select:disabled{ background:#e3e7e4; opacity:1; } .ud-pile :disabled{ pointer-events:none; }
    .ud-pile .undo{ display:block; min-height:44px; margin-top:8px; padding:0 18px; border:1px solid var(--bad); border-radius:6px; background:#fff; color:var(--bad); font-size:15px; font-weight:700; cursor:pointer; } .ud-pile .undo:hover{ background:#fbeeec; }
    .ud-pile .pay{ min-height:54px; border:1px solid var(--main); border-radius:6px; background:var(--main); color:#fff; font-size:17px; font-weight:700; cursor:pointer; } .ud-pile .pay:hover{ background:#163629; }
    .ud-pile .pay[aria-disabled=true]{ background:#e3e7e4; border-color:#e3e7e4; color:#56635b; cursor:not-allowed; } .ud-pile .pay.back{ background:#fff; color:var(--main); }
    .ud-pile :is(button, select, .add input):focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    @container (max-width:720px){ .ud-pile .page{ grid-template-columns:minmax(0, 1fr); } .ud-pile .left{ padding:20px 24px; } .ud-pile .order{ padding:20px 24px 24px; } .ud-pile .how{ margin-top:0; } }
    @container (max-width:400px){ .ud-pile .left, .ud-pile .order{ padding-inline:16px; } .ud-pile .slip{ padding:0 14px; } .ud-pile .big{ left:14px; font-size:26px; }
      .ud-pile .top{ display:grid; grid-template-columns:20px auto 1fr; align-content:center; gap:0 10px; font-size:14px; line-height:1.35; } .ud-pile .dot{ grid-row:1 / 3; } .ud-pile .top span{ grid-column:2 / 4; grid-row:2; margin:0; font-size:12px; text-align:left; } }
    @media (prefers-reduced-motion:reduce){ .ud-pile{ --t:.01s; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), pile = $('.pile'), how = $('.how'), pay = $('.pay'), add = $('.add'), code = $('.add input'), hint = $('.add p'), rest = $('.rest'), other = $('.rest select'), TOTAL = 6280, yen = (n) => n.toLocaleString('ja-JP') + '円';
    const LEAF = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M18 88C14 46 40 16 86 12c4 46-20 74-68 76zM18 88 74 26M34 70l-3-22M34 70l22 3M48 55l-2-20M48 55l20 2M61 41l-1-15M61 41l15 1"/></svg>';
    // 札の並び。奥から順。left は残高、dead は使えない理由、small は開いた時だけ出す事
    let cards = [
      { id:'a', name:'クレジットカード', sub:'末尾 1180', side:'期限切れ', num:'•••• 1180', small:'2026年11月まで', c:'#5d6660', dead:'このカードは、2026年11月で期限が切れました。' },
      { id:'b', name:'店のギフトカード', sub:'', side:'残り 3,000円', num:'3,000円', small:'2027年6月30日まで', c:'#dccf9f', light:true, left:3000 },
      { id:'c', name:'デビットカード', sub:'末尾 7718', side:'2029年5月まで', num:'•••• 7718', small:'', c:'#6f2e49' },
      { id:'d', name:'クレジットカード', sub:'末尾 4021', side:'2028年3月まで', num:'•••• 4021', small:'', c:'#1f4a38' },
    ];
    let now = 'd', timer = 0, state = 'pick', added = false, moved = -999, last = {}, spot = {}, auto = null, from = null;
    const get = (id) => cards.find((c) => c.id === id), lack = (c) => c.left ? Math.max(0, TOTAL - c.left) : 0;
    // 残高が足りない時に、残りを払うカード。変わるのは、この欄で選んだ時だけ（束の札を見ていくだけで、払うカードが変わらないように）
    other.innerHTML = cards.filter((c) => !c.dead && !c.left).reverse().map((c) => `<option value="${c.id}">${c.name}（${c.sub}）</option>`).join('');
    // 続けて押した2回目は受けない。ボタンの役目が替わって0.4秒以内に、さっきと同じ場所を押した時だけ止める
    const soon = () => performance.now() - moved < 400, swap = () => { moved = last.target ? performance.now() : -999; spot = last; queueMicrotask(() => { auto = document.activeElement; }); };
    const twice = (e) => soon() && (e.clientX || e.clientY ? Math.hypot(e.clientX - spot.clientX, e.clientY - spot.clientY) < 24 : e.target === spot.target || e.target === auto);
    // 自分で押した結果が画面の外に出る時だけ、見える所まで送る
    const toView = (e) => { if (last.isTrusted) e.scrollIntoView({ block:'nearest', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); };
    // キーボードには場所が無いので、焦点が自動で移った先（auto）への Enter だけを2回目とみなす。押しっぱなしも受けない
    root.addEventListener('keydown', (e) => {
      if (!e.repeat) from = e.target; if (!['Enter', ' '].includes(e.key)) moved = -999;
      else if (e.repeat ? e.target !== from || e.target.tagName === 'BUTTON' : soon() && e.target === auto) e.preventDefault();
    }, true);
    root.addEventListener('click', (e) => { if (twice(e)){ e.preventDefault(); e.stopPropagation(); } last = e; }, true); 
    root.addEventListener('mousedown', (e) => { if (twice(e) || (state !== 'pick' && !e.target.closest('button'))) e.preventDefault(); });      // 払った後に、止めた札や欄を押しても、焦点をなくさない

    function slip(c){
      const l = document.createElement('label'); l.className = 'slip' + (c.light ? ' light' : ''); l.dataset.id = c.id; l.style.setProperty('--c', c.c);
      l.innerHTML = `<input type="radio" name="ud-pile-p" value="${c.id}"><div class="top"><i class="dot"></i><b>${c.name}</b>${c.sub ? `<em>${c.sub}</em>` : ''}<span>${c.side}</span></div><p class="big" aria-hidden="true">${c.small && `<small>${c.small}</small>`}${c.num}</p>${LEAF}`;
      l.querySelector('input').addEventListener('change', () => choose(c.id)); return l;
    }
    // 選んだ1枚より手前の札を、カード1枚ぶん下へずらす
    function lay(){
      const k = cards.findIndex((c) => c.id === now); pile.style.setProperty('--n', cards.length); pile.style.setProperty('--k', k);
      cards.forEach((c, i) => { const l = pile.querySelector(`[data-id="${c.id}"]`); l.style.setProperty('--i', i); l.style.setProperty('--open', i > k ? 1 : 0); l.querySelector('input').checked = i === k; });
    }
    function choose(id){ now = id; lay(); tell(); }
    function tell(){
      const c = get(now), n = lack(c); rest.hidden = !n; rest.style.visibility = ''; $('.rest label').textContent = `残りの${yen(n)}を払うカード`; how.className = 'how' + (c.dead ? ' err' : ''); pay.className = 'pay'; pay.textContent = yen(TOTAL) + 'を払う'; pay.setAttribute('aria-disabled', String(!!c.dead));
      how.innerHTML = c.dead ? `<b>期限切れです</b>${c.dead}ほかの札を選んでください。` : n ? `<b>ギフトカードで${yen(c.left)}</b>足りない分は、下で選んだカードで払います。` : c.left ? `<b>ギフトカードで${yen(TOTAL)}</b>払った後の残りは${yen(c.left - TOTAL)}です。` : `<b>${c.name} ${c.sub}</b>1回払いです。`;
    }
    how.tabIndex = -1; const lock = (on) => { for (const x of [$('fieldset'), code, add.querySelector('button'), other]) x.disabled = on; };
    pay.addEventListener('click', () => {
      if (state === 'done'){ state = 'ask'; swap(); how.innerHTML = '<b>注文を取り消しますか</b>お金は、払った所へ戻ります。<button type="button" class="undo">取り消す</button>'; pay.textContent = '取り消さない'; toView(how); return; }      // 1回目は確かめる。同じ場所は「取り消さない」になるので、2度押しでは消えない
      if (state === 'ask') return done();
      if (state === 'wait' || pay.getAttribute('aria-disabled') === 'true') return;
      if (code.value.trim()){ how.className = 'how err'; how.innerHTML = '<b>書いた番号を、まだ足していません</b>「足す」を押すか、番号を消してから払ってください。'; toView(how); return; }      // 足したつもりのまま、ちがう額で払うのを防ぐ
      tell(); state = 'wait'; lock(true); pay.textContent = '払っています'; pay.setAttribute('aria-disabled', 'true'); toView(how);
      timer = setTimeout(done, 1200);
    });
    function done(){ state = 'done'; swap(); const n = lack(get(now)); rest.style.visibility = 'hidden'; how.className = 'how';      // 欄は消さずに見えなくする。消すと、ボタンの場所が動く
      how.innerHTML = `<b>注文を受け付けました</b>${n ? `残りの${yen(n)}は、${other.selectedOptions[0].textContent}で払いました。` : ''}1月20日（水）の午前に届けます。前日の17時までは取り消せます。`; pay.textContent = '注文を取り消す'; pay.className = 'pay back'; pay.setAttribute('aria-disabled', 'false'); toView(how); }
    how.addEventListener('click', (e) => {
      if (!e.target.closest('.undo')) return; state = 'pick'; swap(); lock(false); tell();
      how.innerHTML = '<b>注文を取り消しました</b>支払い方法を選び直して、もう一度注文できます。'; how.focus({ preventScroll:true }); toView(how);      // 払うボタンへは移さない。続けて Enter を押した時に、また払ってしまう
    });
    // ギフトカードを足す。合う番号は、本番ではサーバーで確かめる
    const say = (s, bad) => { hint.setAttribute('role', bad ? 'alert' : 'status'); hint.textContent = s; hint.className = bad ? 'err' : ''; if (bad) toView(hint); code.setAttribute('aria-invalid', String(!!bad)); };
    add.addEventListener('submit', (e) => {
      e.preventDefault(); const v = code.value.normalize('NFKC').replace(/[\s-]/g, '').toUpperCase();      // 全角・空白入り・小文字でも、同じ番号として読む
      if (!v && added) return;                                                     // 足した直後の2回目。成功の知らせを消さない
      if (get(v)){ say('この番号は、もう足してあります。', true); code.value = ''; code.setAttribute('aria-invalid', 'false'); return; }      // 直す物が無いので、欄は空にする
      if (v !== 'HANA7000') return say(v.length !== 8 ? '番号は8けたです。カードの裏を見て、もう一度入れてください。' : 'この番号のカードは見つかりません。1字ずつ確かめてください。', true);
      const c = { id:v, name:'店のギフトカード', sub:'', side:'残り 7,000円', num:'7,000円', small:'2027年12月31日まで', c:'#b9cfc0', light:true, left:7000 };
      cards.push(c); const l = slip(c); l.style.setProperty('--i', cards.length - 1); l.style.setProperty('--open', 0); pile.append(l); code.value = ''; added = true; swap(); say('7,000円のカードを足しました。'); choose(v);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) l.animate([{ transform:`translate3d(0, ${(cards.length - 1) * 54 + 60}px, 160px)`, opacity:0 }, { opacity:1, offset:.5 }, {}], { duration:420, easing:'cubic-bezier(.22, .9, .24, 1)' });   // 手前から束の上へ置く
      l.querySelector('input').focus({ preventScroll:true }); toView($('.pile'));
    });
    code.addEventListener('input', () => { added = false; if (state === 'pick') tell(); if (hint.className) say('見本では HANA7000 が使えます。'); });
    cards.forEach((c) => pile.append(slip(c))); choose(now); say('見本では HANA7000 が使えます。');
    return () => clearTimeout(timer);
  },
  states:[
    { t:'ふつう', note:'前に使ったカードが、はじめから選んであります。矢印キーでも選べます。' },
    { t:'奥の1枚を選んだ', note:'手前の札が下へずれて、選んだ札が全部見えます。順番は変わりません。', do:async (u) => { await u.wait(80); u.click('[value=c]'); await u.wait(400); } },
    { t:'残高が足りない', note:'残りを払うカードを、別の欄で選べます。束の札を矢印キーで見ていくだけでは、変わりません。', do:async (u) => { await u.wait(80); u.click('[value=b]'); await u.wait(400); } },
    { t:'期限切れ', note:'選ぶことはできますが、払うボタンは使えません。理由を右に出します。', do:async (u) => { await u.wait(80); u.click('[value=a]'); await u.wait(400); } },
    { t:'足した', note:'新しい札は手前から束に乗り、そのまま選ばれます。', do:async (u) => { u.set('.add input', 'HANA7000'); u.click('.add button'); await u.wait(450); } },
    { t:'番号がちがう', note:'まちがえた番号は残したまま、直し方を書きます。', do:(u) => { u.set('.add input', 'HANA7OOO'); u.click('.add button'); } },
    { t:'取り消す前', note:'払った後に「注文を取り消す」を押した所。同じ場所は「取り消さない」になるので、2度押しても消えません。', do:async (u) => { u.click('.pay'); await u.wait(1700); u.click('.pay'); } },
  ],
  from:[['motion-3d/product', '腕時計：1本の軸にそって、ほどけて組み上がる', '重なりの順を変えず、1本の軸にそってずらすので、どこに何があるか分かる']],
  recipe:[['見える高さ', '重なった札は54px、選んだ札は196px。どれを選んでも、束の下の端はそろう'], ['奥行き', '奥へ1枚ごとに16px（perspective 900px）。奥の札ほど少し小さい'], ['ずれる動き', '0.38秒、cubic-bezier(.22, .9, .24, 1)。手前の札がいっしょに動く'], ['足す動き', '手前160pxの所から0.42秒で束へ'], ['払っている間', '1.2秒（見本の値）'], ['角の丸さ', '札 12px／ボタンと欄 6px']],
  reduce:'札がずれる途中を見せず、選んだ札が開いた形にすぐ変わります。',
  prompt:`花屋の注文画面に、重なったカードの束から支払い方法を選ぶ部品を作ってください。HTML・CSS・JavaScriptだけで作ります。
【形】カードを奥から手前へ4枚重ね、ふだんは上の54pxだけ見せる。選んだ1枚だけ196px全部を見せる。束の下の端は、切らずに札の角丸（12px）でそろえる。perspective 900pxの中で、1枚ごとに16pxずつ奥へ置く。
【動き】奥の1枚を選ぶと、それより手前の札が0.38秒でいっしょに下へずれる。順番は入れかえない。
【中身】
・注文：桃とミモザの枝もの 5,400円／手書きのカード「お誕生日おめでとう」0円／配達 1月20日（水）午前 880円／合計 6,280円
・札（奥から）：クレジットカード 末尾1180（2026年11月まで。期限切れ、灰）、店のギフトカード 残り3,000円（2027年6月30日まで、うすい黄）、デビットカード 末尾7718（2029年5月まで、えんじ）、クレジットカード 末尾4021（2028年3月まで、緑）。はじめは末尾4021で「1回払いです。」
・「ギフトカードの番号」の欄と「足す」。足せるのは HANA7000（残り7,000円、2027年12月31日まで）。全角・小文字・空白入りでも、同じ番号として読む
【状態】
・ギフトカードで足りない時は「足りない分は、下で選んだカードで払います。」と書き、「残りの3,280円」を払うカードを別の欄で選ばせる。足りる時は「払った後の残りは720円です。」。矢印キーで通っただけの札には変えない
・期限切れの札は選べるが、「このカードは、2026年11月で期限が切れました。ほかの札を選んでください。」と書いて、払うボタンを止める
・足した札は、手前から0.42秒で束に乗って選ばれ、「7,000円のカードを足しました。」と出す
・番号がちがう時は、文字を残して「番号は8けたです。カードの裏を見て、もう一度入れてください。」「この番号のカードは見つかりません。1字ずつ確かめてください。」、同じ物は「この番号は、もう足してあります。」。書いただけの時は「書いた番号を、まだ足していません。『足す』を押すか、番号を消してから払ってください。」
・「6,280円を払う」を押すと「払っています」、終わったら「注文を受け付けました。1月20日（水）の午前に届けます。前日の17時までは取り消せます。」と「注文を取り消す」
・取り消す時は「注文を取り消しますか。お金は、払った所へ戻ります。」「取り消さない」と1度確かめ、終わったら「注文を取り消しました。支払い方法を選び直して、もう一度注文できます。」
・役目が入れかわって0.4秒は、同じ場所を続けて押した2回目と、Enterの押しっぱなしを止める
・番号の欄の下に「見本では HANA7000 が使えます。」
【使いやすさ】ラジオボタンで作り、選んだ札には丸の印も付ける。押した結果が画面の外に出る時は、見える所まで送る。
【見た目】背景は #edf1ee、店の色は深い緑（#1f4a38）。スマホでは注文の内容を下に置く。
【動きを減らす設定】途中を見せず、すぐ開いた形にする。`,
});

IT.card = US.item({
  cls:'ud-flip', name:'裏返るカード番号の入力', en:'Flipping card number form', tags:['支払い', 'フォーム', '入力の確認'],
  desc:'スイミングスクールの月会費に使うカードを登録する場面です。<b>「裏の3けた」の欄に進むと、カードがくるりと裏返り、番号の場所が見えます。</b>書いた字はすぐカードの同じ場所に出て、いま書いている所には黄色い枠が付きます。見本なので、本物の番号は入れないでください。本番では、決済会社が用意する入力欄を使い、番号を自分のサーバーで預からないようにします。',
  html:`
    <div class="page">
      <div class="desk">
        <div class="space"><div class="plastic" aria-hidden="true">
          <div class="rim"></div>
          <div class="front"><i class="chip"></i><svg class="touch" viewBox="0 0 22 26"><path d="M4 8q5 5 0 10M9 5q8 8 0 16M14 2q11 11 0 22"/></svg><p class="num"></p><p class="who"></p><p class="till"></p><i class="rope"></i></div>
          <div class="rear"><i class="band"></i><p class="sign"><span class="cvc"></span></p><small>白い帯の、右はしの3けたです</small></div>
        </div></div>
        <i class="shade"></i>
        <button type="button" class="flip">裏を見る</button>
      </div>
      <form novalidate>
        <h3>月会費を払うカード</h3>
        <p class="plan">水曜コース　8,250円（毎月27日）</p>
        <div class="f"><label for="ud-flip-n">カード番号</label><input id="ud-flip-n" data-at="num" inputmode="numeric" autocomplete="off" aria-describedby="ud-flip-ne"><p class="er" id="ud-flip-ne"></p></div>
        <div class="f"><label for="ud-flip-w">カードに書いてある名前</label><input id="ud-flip-w" data-at="who" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="ud-flip-we"><p class="er" id="ud-flip-we"></p></div>
        <div class="two">
          <div class="f"><label for="ud-flip-t">期限（月 / 年）</label><input id="ud-flip-t" data-at="till" inputmode="numeric" autocomplete="off" aria-describedby="ud-flip-te"><p class="er" id="ud-flip-te"></p></div>
          <div class="f"><label for="ud-flip-c">裏の3けた</label><input id="ud-flip-c" data-at="cvc" inputmode="numeric" autocomplete="off" aria-describedby="ud-flip-ce"><p class="er" id="ud-flip-ce"></p></div>
        </div>
        <p class="all" role="alert"></p>
        <button type="submit" class="go2">このカードを登録する</button>
        <button type="button" class="quit">登録しないでやめる</button>
        <p class="care">見本です。試す番号は <span>9900 1234 0567 0011</span> です。</p>
      </form>
      <div class="ok2" hidden><h3 tabindex="-1">カードを登録しました</h3><p>次の支払いは1月27日（水）、8,250円です。支払いの3日前に、メールで知らせます。</p><button type="button" class="again">別のカードに替える</button></div>
    </div>`,
  css:`
    .ud-flip{
      text-wrap:pretty; word-break:auto-phrase;      /* 言葉の途中や、1字だけ残る所で折り返さない */
      --main:#0059a6;        /* スクールの青。カードもボタンもこの色 */
      --rope:#ffcc33;        /* コースロープの黄。いま書いている所の印 */
      --ink:#101820; --sub:#4a5763; --field:#eaf3f9; --bad:#c4161c; --focus:#0059a6;
      --turn:.52s;           /* 裏返る速さ */
      --spring:cubic-bezier(.3, 1.22, .5, 1);   /* 少しだけ行きすぎて止まる */
      color:var(--ink); background:#fff;
    }
    .ud-flip .page{ display:grid; grid-template-columns:minmax(0, 1fr) minmax(0, 1fr); min-height:500px; }
    .ud-flip .desk{ position:relative; display:grid; place-content:center; justify-items:center; padding:32px 24px 24px; background:radial-gradient(85% 70% at 34% 26%, #e9f2f6, #c9dbe5); }      /* 光は左の上から */
    .ud-flip .space{ perspective:1100px; } .ud-flip .plastic{ position:relative; width:min(392px, 50cqi - 48px); aspect-ratio:1.586; transform-style:preserve-3d; transform:rotateX(5deg) rotateY(-13deg); transition:transform var(--turn) var(--spring); }
    .ud-flip.is-back .plastic{ transform:rotateX(5deg) rotateY(-193deg); }
    .ud-flip .front, .ud-flip .rear, .ud-flip .rim, .ud-flip .rim::before, .ud-flip .rim::after{ position:absolute; inset:0; border-radius:14px; }
    .ud-flip .rim, .ud-flip .rim::before, .ud-flip .rim::after{ content:""; background:#cfe0ea; transform-style:preserve-3d; } .ud-flip .rim::before{ transform:translateZ(1.5px); } .ud-flip .rim::after{ transform:translateZ(-1.5px); }      /* 厚み。白い芯を3枚重ねる */
    /* 券面。左の上から光が当たり、下に水の波が2つ。細い横線は、プラスチックの地もよう */
    .ud-flip .front, .ud-flip .rear{
      background:linear-gradient(118deg, rgb(255 255 255 / .24), rgb(255 255 255 / .05) 34%, transparent 52%, rgb(0 20 50 / .22)),
        repeating-linear-gradient(rgb(255 255 255 / .045) 0 1px, transparent 1px 3px),
        radial-gradient(92% 120% at 88% 152%, #00407a 60%, transparent 60.4%), radial-gradient(110% 130% at 22% 168%, #004d92 62%, transparent 62.4%), var(--main);
      box-shadow:inset 0 1px 0 rgb(255 255 255 / .55), inset 0 0 0 1px rgb(255 255 255 / .16); color:#fff; backface-visibility:hidden; -webkit-backface-visibility:hidden; overflow:hidden; } .ud-flip .front{ transform:translateZ(2.5px); } .ud-flip .rear{ transform:rotateY(180deg) translateZ(2.5px); }
    .ud-flip .plastic p{ position:absolute; margin:0; padding:2px 6px; border-radius:3px; line-height:1.3; white-space:nowrap; font-variant-numeric:tabular-nums; outline:2px solid transparent; transition:outline-color .15s; }
    .ud-flip .front p{ text-shadow:0 1px 1px rgb(0 20 45 / .7), 0 -1px 0 rgb(255 255 255 / .22); }      /* 字は、少しうき出た形 */
    .ud-flip .touch{ position:absolute; left:24%; top:20%; width:6%; fill:none; stroke:#e4edf3; stroke-width:2; stroke-linecap:round; }
    .ud-flip .chip{ position:absolute; left:8%; top:17%; width:13%; aspect-ratio:1.3; border-radius:5px; box-shadow:0 1px 1px rgb(0 20 45 / .5), inset 0 1px 0 #fff; background:linear-gradient(90deg, transparent 32%, #8a94a0 32% 35%, transparent 35% 65%, #8a94a0 65% 68%, transparent 68%), linear-gradient(transparent 47%, #8a94a0 47% 52%, transparent 52%), #cfd6dc; }
    .ud-flip .num{ left:6.5%; top:43%; font-size:clamp(17px, 6.1cqi, 28px); font-weight:600; letter-spacing:.02em; } .ud-flip .who, .ud-flip .till{ bottom:9%; font-size:15px; letter-spacing:.04em; }
    .ud-flip .who{ left:6.5%; max-width:62%; overflow:hidden; text-overflow:ellipsis; } .ud-flip .till{ right:6.5%; }
    .ud-flip .plastic span.no{ opacity:.55; }
    .ud-flip .rope{ position:absolute; left:0; right:0; top:71%; height:5px; background:repeating-linear-gradient(90deg, #fff 0 18px, var(--rope) 18px 36px); }
    .ud-flip .band{ position:absolute; left:0; right:0; top:12%; height:19%; background:#0b1a28; } .ud-flip .rear .sign{ left:7%; right:7%; top:44%; height:17%; background:#fff; color:var(--ink); display:flex; align-items:center; justify-content:flex-end; font-size:20px; }
    .ud-flip .cvc{ padding:0 8px; border-radius:3px; outline:3px solid transparent; letter-spacing:.12em; } .ud-flip .rear small{ position:absolute; left:7%; right:7%; bottom:12%; font-size:13px; }
    .ud-flip[data-at=num] .num, .ud-flip[data-at=who] .who, .ud-flip[data-at=till] .till, .ud-flip[data-at=cvc] .cvc{ outline-color:var(--rope); } .ud-flip[data-at=cvc] .cvc{ background:var(--rope); }
    .ud-flip .shade{ width:min(330px, 50cqi - 92px); height:18px; pointer-events:none; margin-top:22px; border-radius:50%; background:#07365c; opacity:.32; filter:blur(9px); }
    .ud-flip .flip{ min-height:44px; margin-top:8px; padding:0 20px; border:0; border-radius:4px; background:#fff; color:var(--main); font-size:15px; font-weight:700; cursor:pointer; } .ud-flip .flip:hover{ background:var(--main); color:#fff; }
    .ud-flip form, .ud-flip .ok2{ padding:32px 36px 28px; } .ud-flip .ok2{ align-self:center; }
    .ud-flip h3{ margin:0; font-size:24px; line-height:1.4; font-weight:800; outline:none; } .ud-flip .plan{ margin:4px 0 18px; font-size:15px; color:var(--sub); }
    .ud-flip .f label{ font-size:14px; font-weight:700; } .ud-flip .two{ display:grid; grid-template-columns:1fr 1fr; gap:0 16px; }
    .ud-flip input{ display:block; width:100%; height:46px; margin-top:4px; padding:0 12px; border:0; border-bottom:2px solid var(--ink); border-radius:0; background:var(--field); font:inherit; font-size:18px; font-variant-numeric:tabular-nums; }
    .ud-flip input[aria-invalid=true]{ border-bottom:4px solid var(--bad); background:#fdeeee; }
    .ud-flip .er{ margin:3px 0 8px; min-height:20px; font-size:13px; line-height:1.5; font-weight:700; color:var(--bad); }
    .ud-flip .all{ margin:0; font-size:14px; line-height:1.6; color:var(--bad); font-weight:700; } .ud-flip .all:not(:empty){ margin-bottom:12px; }
    .ud-flip .go2, .ud-flip .again{ min-height:52px; padding:0 24px; border:0; border-radius:4px; background:var(--main); color:#fff; font-size:17px; font-weight:800; cursor:pointer; } .ud-flip .go2{ width:100%; }
    .ud-flip .go2:hover, .ud-flip .again:hover{ background:#00427c; } .ud-flip .go2[aria-disabled=true]{ background:#5d7387; cursor:default; }
    .ud-flip input:read-only{ background:none; border-bottom-color:#9aa8b3; }      /* 確かめている間 */
    .ud-flip .quit{ display:block; min-height:44px; margin:6px 0 0 -10px; padding:0 10px; border:0; background:none; color:var(--main); font-size:15px; text-decoration:underline; text-underline-offset:4px; cursor:pointer; } .ud-flip .quit:hover{ text-decoration-thickness:2px; } .ud-flip .quit[aria-disabled=true]{ color:var(--sub); text-decoration:none; cursor:default; }
    .ud-flip .care{ margin:2px 0 0; font-size:13px; line-height:1.6; color:var(--sub); } .ud-flip .ok2 p{ margin:8px 0 20px; }
    .ud-flip button:focus-visible, .ud-flip input:focus-visible{ outline:3px solid var(--focus); outline-offset:3px; } .ud-flip input:focus-visible{ outline-offset:0; }
    .ud-flip h3:focus-visible{ outline:none !important; } .ud-flip [hidden]{ display:none; }
    /* 1列になる幅。画面を送ると、カードの面は下の118pxだけが上に残る（sticky）。
       カードとボタンの場所（--x --y --bx --by）と大きさ（--s）は、送った量に合わせて follow() が決める。どの欄に書いている時も、カードが見える */
    @container (max-width:760px){
      .ud-flip .page{ --w:min(392px, 100cqi - 56px); --h:calc(var(--w) / 1.586 + 108px); display:block; min-height:0; }
      .ud-flip .desk{ position:sticky; z-index:2; top:calc(var(--bar, 0px) + 118px - var(--h)); display:block; height:var(--h); padding:0; }
      .ud-flip .desk{ box-shadow:0 2px 10px rgb(7 54 92 / calc(.28 - .28 * var(--open, 1))); }      /* --open は、全部見えている時が1、帯だけの時が0 */
      .ud-flip :is(.space, .shade, .flip){ position:absolute; left:0; top:0; margin:0; transform-origin:50% 0; }
      .ud-flip .space{ translate:calc(var(--x) - 50%) var(--y); scale:var(--s); } .ud-flip :is(.plastic p, .cvc){ outline-width:calc(2.5px / var(--s, 1)); }      /* 枠の太さは、縮めても同じに見せる */
      .ud-flip .plastic{ width:var(--w); } .ud-flip .shade{ width:min(330px, 100cqi - 100px); translate:calc(var(--x) - 50%) calc(var(--low) + 4px); scale:var(--s); opacity:calc(.32 * var(--open, 1)); }
      .ud-flip .flip{ translate:calc(var(--bx) - 50%) var(--by); }
      .ud-flip form, .ud-flip .ok2{ padding:24px 16px; }
      .ud-flip :is(input, .go2, .quit, .again){ scroll-margin:152px 0 28px; } .ud-flip :is(.f, .all, .ok2){ scroll-margin-top:126px; }      /* 残った帯の裏に、書く欄をかくさない */
    }
    @container (max-width:480px){ .ud-flip .rope{ top:67%; height:4px; } .ud-flip .who, .ud-flip .till{ bottom:6%; font-size:13px; } .ud-flip .rear .sign{ top:41%; height:25%; font-size:16px; } .ud-flip .rear small{ bottom:8%; font-size:12px; } }
    .ud-flip .care span{ white-space:nowrap; }
    @media (prefers-reduced-motion:reduce){ .ud-flip .plastic{ transition:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), form = $('form'), I = Object.fromEntries([...form.querySelectorAll('input')].map((i) => [i.dataset.at, i])), all = $('.all'), send = $('.go2'), flipB = $('.flip');
    const only = (s) => s.normalize('NFKC').replace(/\D/g, ''),      // 全角の数字も、半角にして読む
       calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let timer = 0, busy = false, draft = null, moved = -999, last = {}, spot = {}, auto = null, from = null, card = null;      // card：登録ずみのカード（最後の4けた・名前・期限だけ）
    const DENY = '9900123405670029';                                  // 見本用：この番号は、カード会社に断られたことにする

    /* ---- カードの絵 ---- */
    function side(back){
      if (root.classList.contains('is-back') === back) return;
      root.classList.toggle('is-back', back); flipB.textContent = back ? '表を見る' : '裏を見る';
      if (!calm) $('.shade').animate([{}, { transform:'scaleX(.22)', offset:.38 }, {}], { duration:520, easing:'ease-in-out' });      // 横を向いた時だけ、影が細くなる
    }
    const part = (box, s, full) => { const no = document.createElement('span'); no.className = 'no'; no.textContent = full.slice(s.length); box.replaceChildren(s, no); };
    function draw(){ part($('.num'), I.num.value, '0000 0000 0000 0000'); part($('.who'), I.who.value.toUpperCase(), I.who.value ? '' : 'TARO YAMADA'); part($('.till'), I.till.value, '00 / 00'); $('.cvc').textContent = I.cvc.value.padEnd(3, '•'); }

    /* ---- 1列になる幅：画面を送った量に合わせて、カードとボタンの大きさと場所を決める ---- */
    const desk = $('.desk'), space = $('.space'), mix = (a, b, t) => a + (b - a) * t;
    function follow(){
      const top = Math.max(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0, visualViewport.offsetTop);      // ページの上に帯がある時は、その下。スマホの鍵盤で画面がずれた時は、見えている所の上のはし
      root.style.setProperty('--bar', top + 'px'); const w = space.offsetWidth, h = space.offsetHeight; if (!w || getComputedStyle(desk).position !== 'sticky') return;
      const full = desk.offsetHeight, wide = desk.clientWidth, b = flipB.offsetWidth, gap = Math.min(24, (wide - 150 - b) / 3);
      const hid = Math.min(full - 118, Math.max(0, top - $('.page').getBoundingClientRect().top)), see = full - hid, q = hid / (full - 118);      // hid：上にかくれた高さ。see：見えている高さ（118pxまで）。q：0（全部見える）〜1（帯だけ）
      // 前半（q が .55 まで）、ボタンはカードの下を右へ寄る。後半は、カードの右を上へ動く。どこで止めても、カードと重ならない
      const p = Math.min(1, q / .55), r = Math.max(0, (q - .55) / .45), small = h * Math.min(1, 150 / w), half = Math.max(small, mix(full, 118, .55) - 76);
      const tall = r ? mix(half, small, r) : mix(h, half, p), y = r ? mix(12, (see - tall) / 2, r) : mix(22, 12, p), by = r ? mix(see - 54, see / 2 - 22, r) : see - mix(56, 54, p);
      const card2 = w * tall / h, far = p * (card2 / 2 + gap + b / 2), x = (wide - Math.max(0, far + b / 2 - card2 / 2)) / 2;      // far：カードのまん中から、ボタンのまん中まで。2つを合わせた形が、いつも面のまん中に来る
      const at = { x, y:hid + y, low:hid + y + tall, bx:x + far, by:hid + by };
      for (const k in at) desk.style.setProperty('--' + k, at[k].toFixed(1) + 'px'); desk.style.setProperty('--s', (tall / h).toFixed(3)); desk.style.setProperty('--open', (1 - q).toFixed(3));
    }
    const watch = [[window, 'scroll'], [window, 'resize'], [visualViewport, 'scroll'], [visualViewport, 'resize']], sizes = new ResizeObserver(follow); watch.forEach(([t, n]) => t.addEventListener(n, follow, { passive:true })); sizes.observe($('.page'));

    /* ---- 書いた字を、読みやすい形にそろえる。書いている場所（カーソル）は動かさない ---- */
    function shape(el){
      const was = only(el.value.slice(0, el.selectionStart)).length; let v = el.value;
      if (el === I.num) v = only(v).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
      if (el === I.till){                                             // 529・5/29・05/2029 のどれでも、05 / 29 にする
        let d = only(v.normalize('NFKC').replace(/^\s*(\d)\s*\//, '0$1')); if (/^[2-9]/.test(d)) d = '0' + d; let y = d.slice(2);
        y = !y.startsWith('20') ? y.slice(0, 2) : y.length > 3 ? y.slice(2, 4) : y; v = y ? d.slice(0, 2) + ' / ' + y : d;
      }
      if (el === I.cvc) v = only(v).slice(0, 3);
      if (el === I.who) v = v.normalize('NFKC');
      if (v !== el.value){ const end = el.selectionStart >= el.value.length; el.value = v; let p = 0, n = was; while (n > 0 && p < v.length) if (/\d/.test(v[p++])) n--; if (end) p = v.length; if (el !== I.who) el.setSelectionRange(p, p); }
    }
    /* ---- 確かめる ---- */
    const luhn = (s) => [...s].reverse().reduce((t, c, i) => { let d = +c; if (i % 2){ d *= 2; if (d > 9) d -= 9; } return t + d; }, 0) % 10 === 0;      // カード番号の、打ちまちがいを見つける計算
    const CHECK = {
      num:(v) => { const d = only(v); return !d ? 'カードの表にある16けたを入れてください。' : d.length < 16 ? `あと${16 - d.length}けた足りません。` : luhn(d) ? '' : 'どこかの数字がちがうようです。カードを見て確かめてください。'; },
      who:(v) => /^[A-Za-z .'-]{3,}$/.test(v.trim()) ? '' : 'カードと同じローマ字で入れてください。',
      till:(v) => { const d = only(v), m = +d.slice(0, 2), y = 2000 + +d.slice(2); if (d.length !== 4) return '月と年を2けたずつ入れてください。'; if (m < 1 || m > 12) return '月は01〜12で入れてください。'; if (y > new Date().getFullYear() + 20) return `${y}年は先すぎます。カードの年を確かめてください。`; return new Date(y, m, 1) > new Date() ? '' : `${y}年${m}月で期限が切れています。`; },
      cvc:(v) => v.length === 3 ? '' : '裏の3けたを入れてください。',
    };
    function mark(k, s){ I[k].setAttribute('aria-invalid', String(!!s)); I[k].parentElement.querySelector('.er').textContent = s; return !s; }

    for (const k in I){
      const edit = () => { shape(I[k]); draw(); all.textContent = ''; if (I[k].getAttribute('aria-invalid') === 'true' && !CHECK[k](I[k].value)) mark(k, ''); };      // 直ったら、すぐ消す
      I[k].addEventListener('input', (e) => { if (!e.isComposing) edit(); if (e.isTrusted) I[k].scrollIntoView({ block:'nearest' }); });      // 帯の裏にかくれた欄は、打った時に見える所へ戻す
      I[k].addEventListener('compositionend', edit);      // 日本語入力の変換中は、触らない
      I[k].addEventListener('focus', () => { root.dataset.at = k; side(k === 'cvc'); });
      I[k].addEventListener('blur', () => { root.dataset.at = ''; if (I[k].value) mark(k, CHECK[k](I[k].value)); if (k === 'cvc') side(false); });      // 書き終えてから知らせる
    }
    // 確かめている間は、4つの欄とやめるボタンを止める（押した時とちがう番号で登録されるのを防ぐ）
    function wait(on){
      busy = on; for (const k in I) I[k].readOnly = on; send.textContent = on ? 'カード会社に確かめています' : 'このカードを登録する';
      for (const b of [send, $('.quit')]) b.setAttribute('aria-disabled', String(on));
    }
    // 書く欄をしまい、結果を出す。番号と裏の3けたは、画面にも残さない
    function close(title, body, next){
      form.reset(); if (card){ I.who.value = card.who; I.till.value = card.till; } draw(); side(false);
      if (card){ $('.num').textContent = '•••• •••• •••• ' + card.last; $('.cvc').textContent = '•••'; }
      $('.ok2 h3').textContent = title; $('.ok2 p').textContent = body; $('.again').textContent = next; form.hidden = true; $('.ok2').hidden = false; $('.ok2 h3').focus({ preventScroll:true }); swap(); toView($('.ok2'));
    }
    flipB.addEventListener('pointerdown', (e) => e.preventDefault());
    // 続けて押した2回目は受けない。書く欄と結果が入れかわって0.4秒以内に、さっきと同じ場所を押した時だけ止める
    const soon = () => performance.now() - moved < 400, swap = () => { moved = last.target ? performance.now() : -999; spot = last; queueMicrotask(() => { auto = document.activeElement; }); };
    const twice = (e) => soon() && (e.clientX || e.clientY ? Math.hypot(e.clientX - spot.clientX, e.clientY - spot.clientY) < 24 : e.target === spot.target || e.target === auto);
    // 自分で押した結果が画面の外に出る時だけ、見える所まで送る
    const toView = (e) => { if (last.isTrusted) e.scrollIntoView({ block:'nearest', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); };
    // キーボードには場所が無いので、焦点が自動で移った先（auto）への Enter だけを2回目とみなす。押しっぱなしも受けない
    root.addEventListener('keydown', (e) => {
      if (!e.repeat) from = e.target; if (!['Enter', ' '].includes(e.key)) moved = -999;
      else if (e.repeat ? e.target !== from || e.target.tagName === 'BUTTON' : soon() && e.target === auto) e.preventDefault();
    }, true);
    root.addEventListener('click', (e) => { if (twice(e)){ e.preventDefault(); e.stopPropagation(); } last = e; }, true);
    const keep = (e) => { if (twice(e)) e.preventDefault(); }; document.addEventListener('mousedown', keep);      // 結果に替わると枠が低くなり、2回目が枠の外に当たることもあるので、ページ全体で受ける
    flipB.addEventListener('click', () => { side(!root.classList.contains('is-back')); toView(space); });
    form.addEventListener('submit', (e) => {
      e.preventDefault(); if (busy) return; all.textContent = '';
      const bad = Object.keys(I).filter((k) => !mark(k, CHECK[k](I[k].value))); if (bad.length){ I[bad[0]].focus({ preventScroll:true }); toView(I[bad[0]].parentElement); return; }
      const num = only(I.num.value), who = I.who.value, till = I.till.value; wait(true); send.focus({ preventScroll:true });      // 押した時の値を使う
      timer = setTimeout(() => {
        wait(false);
        if (num === DENY){ all.textContent = 'カード会社に断られました。別のカードにするか、カード会社に問い合わせてください。' + (card ? `カードは替わっていません。これまでどおり、末尾${card.last}のカードで払います。` : '月会費はまだ払っていません。'); toView(all); return; }
        draft = null; card = { last:num.slice(-4), who, till }; close('カードを登録しました', '次の支払いは1月27日（水）、8,250円です。支払いの3日前に、メールで知らせます。', '別のカードに替える');
      }, 1400);
    });
    $('.quit').addEventListener('click', () => {
      if (busy) return;
      const v = Object.fromEntries(Object.keys(I).map((k) => [k, I[k].value])); draft = Object.values(v).some((s) => s.trim()) ? v : null;      // 何か書いてあった時だけ、1回で戻せるようにする
      const back = draft ? '書いた内容は、まだ送っていません。下のボタンで、続きから書けます。' : '';
      if (card) close('カードは替えていません', `${back}これまでどおり、末尾${card.last}のカードで払います。次の支払いは1月27日（水）、8,250円です。`, draft ? '続きを書く' : '別のカードに替える');
      else close('カードは登録していません', `${back}1月20日（水）までに登録すると、1月27日（水）の支払いに間に合います。`, draft ? '続きを書く' : 'カードを登録する');
    });
    $('.again').addEventListener('click', () => {
      form.reset(); for (const k in I){ if (draft) I[k].value = draft[k]; mark(k, draft && draft[k] ? CHECK[k](draft[k]) : ''); }
      draft = null; all.textContent = ''; draw(); form.hidden = false; $('.ok2').hidden = true; swap(); (Object.values(I).find((i) => !i.value || i.getAttribute('aria-invalid') === 'true') || I.num).focus({ preventScroll:true }); toView(document.activeElement.parentElement);      // 続きは、まだ書いていない欄から
    });
    draw(); follow();
    return () => { clearTimeout(timer); document.removeEventListener('mousedown', keep); watch.forEach(([t, n]) => t.removeEventListener(n, follow)); sizes.disconnect(); };
  },
  states:[
    { t:'書く前', note:'カードには、どこに何が書いてあるかの見本がうすく出ています。' },
    { t:'番号を書いている', note:'4けたごとに間があき、カードの同じ場所に黄色い枠が付きます。', do:async (u) => { u.focus('[data-at=num]'); await u.type('[data-at=num]', '9900123405', 45); } },
    { t:'裏の3けた', note:'0.5秒で裏返ります。次の欄へ移ると、表に戻ります。', do:async (u) => { fill(u); await u.wait(80); u.focus('[data-at=cvc]'); await u.type('[data-at=cvc]', '12', 200); } },
    { t:'まちがい', note:'欄ごとに、何がちがうかを言葉で書きます。直すとその場で消えます。', do:(u) => { u.set('[data-at=num]', '9900123405670017'); u.set('[data-at=who]', 'HARU MORITA'); u.set('[data-at=till]', '1126'); u.click('.go2'); } },
    { t:'確かめている', note:'1.4秒の間は、欄も書きかえられません。何をしているかは、ボタンに書きます。', do:(u) => { fill(u); u.set('[data-at=cvc]', '123'); u.click('.go2'); } },
    { t:'断られた', note:'書いた物は残したまま、次にできることを書きます。', do:async (u) => { fill(u, '9900123405670029'); u.set('[data-at=cvc]', '123'); u.click('.go2'); await u.wait(1500); } },
    { t:'登録した', note:'番号は最後の4けただけを残し、次の支払いの日を出します。', do:async (u) => { fill(u); u.set('[data-at=cvc]', '123'); u.click('.go2'); await u.wait(1500); } },
  ],
  from:[['motion-3d/form', '球の裏返し：穴をあけずに、中の色が外へ出る', '見えていない面にある物を、面ごと返して見せる'], ['motion-3d/particle', '2枚の絵のドミノ：左から倒すと朝、右から倒すと夜', '1枚の表と裏に、ちがう役目を持たせる']],
  recipe:[['裏返る動き', '0.52秒、cubic-bezier(.3, 1.22, .5, 1)。少し行きすぎて止まる'], ['置いた角度', '左へ13度、上へ5度（perspective 1,100px）'], ['影', '横を向いた時に、幅が22%まで細くなる'], ['せまい幅', '画面を送った量に合わせて、カードは150pxまでなめらかに縮み、上の118pxの帯に残る。ボタンは、カードの下から右へ回る'], ['いま書いている所', '黄色 #ffcc33 の枠。0.15秒で出る'], ['確かめる時間', '1.4秒（見本の値）'], ['番号の確かめ方', '16けたと、ルーン（Luhn）の計算']],
  reduce:'回る途中を見せず、裏と表がすぐ入れかわります。',
  prompt:`スイミングスクールの月会費に使う、カード番号の登録画面を作ってください。HTML・CSS・JavaScriptだけで作ります。見本なので、架空の番号だけを使います。
【形】左に水色の面とカードの絵、右に入力欄。カードは青（#0059a6）で、perspective 1100pxの中で左へ13度かたむけて置く。光、濃い青の波、白い芯の厚み、うき出た字で、プラスチックの板に見せる。左上に銀色のICの印と、かざして払う印（弧3本）。まん中に番号、その下にコースロープのような黄と白のしまの帯（高さ5px）、左下に名前、右下に期限を置く。スマホではカードを上に置く。画面を送ると、送った量に合わせてカードがなめらかに幅150pxまで縮み、上に残る118pxの帯の中ほどに、「裏を見る」と並んで残る。ボタンはカードの下から右へ回し、途中でどこで止めても、カードと重ねず、大きなすき間も作らない。どの欄に書いている時も、カードの同じ場所と欄が両方見えるようにする。Tab で移った欄やボタンを帯の裏にかくさず、手でかくれた欄は、打った時に見える所へ戻す。
【動き】「裏の3けた」の欄に入ると、カードが0.52秒で裏返り、少し行きすぎて止まる。ほかの欄へ移ると表に戻る。書いた字はすぐカードに出し、いま書いている所に黄色い枠を付ける。
【中身】
・「月会費を払うカード」「水曜コース 8,250円（毎月27日）」
・欄：カード番号／カードに書いてある名前／期限（月 / 年）／裏の3けた
・ボタン：「このカードを登録する」「登録しないでやめる」「裏を見る」（裏の時は「表を見る」）
・カードの裏：「白い帯の、右はしの3けたです」
・見本の番号：「見本です。試す番号は 9900 1234 0567 0011 です。」。末尾0029は断られる
【入力】番号は4けたごとに間をあけ、途中を直してもカーソルを動かさない。期限は、529・5/29・05/2029 のどれでも「05 / 29」にそろえる。全角の数字は半角に直す。
【状態】
・書き終えて欄を出た時に、欄の下に理由を書く。直ったらすぐ消す：「あと4けた足りません。」「どこかの数字がちがうようです。カードを見て確かめてください。」「カードと同じローマ字で入れてください。」「月は01〜12で入れてください。」「2026年11月で期限が切れています。」、20年より先は「2099年は先すぎます。カードの年を確かめてください。」
・空の欄：「カードの表にある16けたを入れてください。」「月と年を2けたずつ入れてください。」「裏の3けたを入れてください。」
・確かめている間は「カード会社に確かめています」と書き、欄を readonly にする。断られたら、書いた物を残して「カード会社に断られました。別のカードにするか、カード会社に問い合わせてください。月会費はまだ払っていません。」。登録ずみのカードから替える時に断られたら、最後の文を「カードは替わっていません。これまでどおり、末尾0011のカードで払います。」にする
・登録できたら、最後の4けたと「カードを登録しました」「次の支払いは1月27日（水）、8,250円です。支払いの3日前に、メールで知らせます。」、「別のカードに替える」だけを出す。替えるのをやめたら「カードは替えていません。これまでどおり、末尾0011のカードで払います。」
・やめたら「カードは登録していません。1月20日（水）までに登録すると、1月27日（水）の支払いに間に合います。」。書きかけの時だけ「書いた内容は、まだ送っていません。下のボタンで、続きから書けます。」と「続きを書く」を出し、1回で元に戻せるようにする
・画面が入れかわって0.4秒は、同じ場所を続けて押した2回目と、Enterの押しっぱなしを止める
【使いやすさ】label と aria-invalid を付け、数字のキーボードを出す。押した結果が画面の外に出る時は、見える所まで送る。
【動きを減らす設定】すぐ入れかえる。`,
});

IT.nest = US.item({
  cls:'ud-room', name:'奥へ進む3段の設定メニュー', en:'Nested settings with depth', tags:['設定', '階層', 'パンくず'],
  desc:'いちご農園の、温室を見張るアプリの設定です。<b>項目を選ぶと次の画面が奥から近づいて、通ってきた画面は外わくになって残ります。</b>わくの数を見れば何段目にいるかが分かり、わくの上の名前を押せば、そこまで一度に戻れます。設定を変えると、温室の表示もその場で変わります。',
  html:`
    <div class="page">
      <section class="farm" aria-label="温室の今"><h3>温室の今<span>1月18日（月）13:40</span></h3><ul></ul><p class="tell"></p></section>
      <div class="hall" role="group" aria-label="設定"></div>
    </div>`,
  css:`
    .ud-room{
      text-wrap:pretty; word-break:auto-phrase;      /* 言葉の途中や、1字だけ残る所で折り返さない */
      --w1:#17352a; --w2:#2b5a46; --w3:#43765e;      /* 外わくの色。奥へ行くほど明るい */
      --ink:#14241c; --sub:#52635a; --line:#cfdad3; --hot:#ad3a12; --cold:#1f5f8b; --focus:#d97706;
      --bar:46px;            /* 残る外わくの、上の高さ */
      --side:12px;           /* 残る外わくの、横の幅 */
      --far:-280px;          /* 次の画面が出てくる奥行き */
      --t:.38s; --ease:cubic-bezier(.3, .5, .2, 1);
      color:var(--ink); background:#e9f0eb;
    }
    .ud-room .page{ display:grid; grid-template-columns:minmax(0, 1fr) minmax(0, 440px); }
    .ud-room .farm{ padding:26px 32px; display:flex; flex-direction:column; } .ud-room h3{ margin:0 0 12px; font-size:18px; line-height:1.5; } .ud-room h3 span{ margin-left:16px; font-size:14px; font-weight:400; color:var(--sub); }
    .ud-room ul{ list-style:none; margin:0; padding:0; } .ud-room .farm li{ padding:14px 0 16px; border-top:1px solid #b9c8bf; }
    .ud-room .row1{ display:flex; align-items:baseline; gap:12px; } .ud-room .row1 b{ font-size:16px; } .ud-room .row1 em{ flex:none; font-style:normal; font-size:14px; font-weight:700; color:var(--hot); }
    .ud-room .cold em{ color:var(--cold); } .ud-room .row1 strong{ margin-left:auto; font-size:30px; line-height:1.2; font-weight:600; font-variant-numeric:tabular-nums; } .ud-room .hot strong{ color:var(--hot); }
    .ud-room .cold strong{ color:var(--cold); }
    /* 0〜45℃のものさし。線は、知らせる温度 */
    .ud-room .rule{ position:relative; height:8px; margin:10px 0 20px; background:#c9d7ce; } .ud-room .rule i{ position:absolute; top:-4px; width:2px; height:16px; background:var(--ink); transition:left .2s; }
    .ud-room .rule small{ position:absolute; top:12px; font-size:12px; line-height:1.4; color:var(--sub); font-variant-numeric:tabular-nums; } .ud-room .rule small:first-of-type{ transform:translateX(-100%); }
    .ud-room .rule u{ position:absolute; top:-3px; width:14px; height:14px; margin-left:-7px; border-radius:50%; background:var(--w2); } .ud-room .hot u{ background:var(--hot); }
    .ud-room .cold u{ background:var(--cold); }
    .ud-room .tell{ margin:auto 0 0; padding-top:12px; font-size:14px; line-height:1.7; color:var(--sub); }
    /* 設定。--lv は何段目か */
    .ud-room .hall{ position:relative; height:500px; background:var(--w1); perspective:800px; overflow:hidden; }
    .ud-room .room{ position:absolute; top:calc(var(--lv) * var(--bar)); left:calc(var(--lv) * var(--side)); right:calc(var(--lv) * var(--side)); bottom:0; display:flex; flex-direction:column; background:#fff; transition:transform var(--t) var(--ease), opacity .05s, background-color var(--t); }      /* 来る画面は、すぐ不透明にする。前の画面の字が、すけて重ならない */
    .ud-room .room.far{ transform:translateZ(var(--far)); opacity:0; transition-delay:0s, .16s, 0s; transition-duration:var(--t), .06s, var(--t); }      /* 帰る画面は、小さくなるのが見えるまで残し、さっと消す */
    .ud-room .room header{ position:relative; flex:none; height:var(--bar); display:flex; align-items:center; gap:8px; padding:0 20px; background:var(--w1); color:#fff; } .ud-room .room[data-lv="1"] header{ background:var(--w2); } .ud-room .room[data-lv="2"] header{ background:var(--w3); }
    .ud-room h4{ margin:0; font-size:16px; line-height:1.5; outline:none; } .ud-room header svg{ width:0; opacity:0; transition:width .2s, opacity .2s; } .ud-room .passed header svg{ width:18px; opacity:1; }
    .ud-room .up{ position:absolute; inset:0; border:0; background:none; cursor:pointer; } .ud-room .up:hover{ background:rgb(255 255 255 / .12); } .ud-room .up[hidden]{ display:none; }
    .ud-room .body{ flex:1; padding:12px 20px 20px; overflow:auto; transition:transform var(--t) var(--ease), opacity .1s; }
    .ud-room .passed{ background:var(--w1); } .ud-room .passed[data-lv="1"]{ background:var(--w2); } .ud-room .passed .body{ transform:scale(1.12); opacity:0; visibility:hidden; transition:transform var(--t) var(--ease), opacity .16s .14s, visibility 0s .3s; }      /* 通りすぎる部屋の中身は、次の画面が前に来るまで、まわりに残る */
    .ud-room .go{ display:grid; grid-template-columns:1fr auto 18px; align-items:center; gap:0 12px; width:100%; min-height:58px; padding:6px 0; border:0; border-bottom:1px solid var(--line); background:none; color:inherit; text-align:left; cursor:pointer; }
    .ud-room .go:hover b{ text-decoration:underline; text-underline-offset:4px; } .ud-room .go b{ font-size:16px; line-height:1.5; }
    .ud-room .go span{ font-size:14px; color:var(--sub); font-variant-numeric:tabular-nums; } .ud-room .go small{ display:block; font-size:13px; font-weight:400; color:var(--sub); }
    .ud-room svg{ width:18px; height:18px; fill:none; stroke:currentColor; stroke-width:2; }
    .ud-room .find{ display:block; padding-bottom:8px; font-size:14px; color:var(--sub); }
    .ud-room .find input, .ud-room .nm input{ display:block; width:100%; height:44px; margin-top:4px; padding:0 12px; border:1px solid #74867c; border-radius:3px; background:#fff; color:var(--ink); font:inherit; font-size:16px; }
    .ud-room input[aria-invalid=true]{ border:2px solid var(--hot); }
    .ud-room .body .big{ margin:16px 0 4px; font-size:56px; line-height:1.2; font-weight:600; font-variant-numeric:tabular-nums; } .ud-room .step{ display:flex; align-items:center; gap:12px; margin:8px 0 12px; }
    .ud-room .step input{ flex:1; min-width:0; height:44px; margin:0; accent-color:var(--w2); }
    .ud-room .step button{ width:48px; height:48px; border:1px solid var(--w2); border-radius:3px; background:#fff; color:var(--w2); font-size:22px; line-height:1; cursor:pointer; }
    .ud-room .step button:hover{ background:#e9f0eb; }
    .ud-room .body p{ margin:0 0 8px; font-size:15px; line-height:1.7; } .ud-room .er{ color:var(--hot); font-weight:700; } .ud-room .body .kept{ margin:14px 0 0; font-size:14px; }
    .ud-room .body .off1{ display:none; padding-top:8px; border-top:1px solid var(--line); }
    .ud-room .rad{ display:flex; align-items:center; gap:12px; min-height:54px; border-bottom:1px solid var(--line); cursor:pointer; }
    .ud-room .rad input{ width:20px; height:20px; margin:0; accent-color:var(--w2); } .ud-room .nm{ display:block; margin:12px 0; font-size:14px; color:var(--sub); }
    .ud-room button:focus-visible, .ud-room input:focus-visible{ outline:3px solid var(--focus); outline-offset:2px; } .ud-room .up:focus-visible{ outline-offset:-4px; } .ud-room h4:focus-visible{ outline:none !important; }
    @container (max-width:760px){
      .ud-room .page{ grid-template-columns:minmax(0, 1fr); } .ud-room .farm{ padding:20px 16px 16px; } .ud-room .hall{ height:480px; } .ud-room .page{ --side:7px; } .ud-room .body{ padding:10px 16px 16px; }
      .ud-room .body .off1{ display:block; }      /* 上下に並ぶと温室の表示が見えないので、変わる所をここにも出す */
      .ud-room .room header{ padding:0 16px; } .ud-room h3 span{ margin-left:12px; font-size:13px; }
    }
    @container (max-width:480px){ .ud-room .row1{ gap:8px; } .ud-room .row1 strong{ font-size:26px; } }
    .ud-room .body p{ overflow-wrap:anywhere; }      /* 長い字で探しても、はみ出さない */
    @media (prefers-reduced-motion:reduce){ .ud-room{ --t:.01s; --far:0px; } .ud-room .room, .ud-room .body{ transition:none !important; } }`,
  js:(root) => {
    const hall = root.querySelector('.hall'), farm = root.querySelector('.farm ul'), h = (t, a = {}, ...c) => { const e = document.createElement(t); for (const k in a) k.startsWith('on') ? e.addEventListener(k.slice(2), a[k]) : e.setAttribute(k, a[k]); e.append(...c); return e; };
    const icon = (d) => { const s = h('span'); s.innerHTML = `<svg viewBox="0 0 18 18" aria-hidden="true"><path d="${d}"/></svg>`; return s.firstChild; }, NEXT = 'M6.5 3.5 12 9l-5.5 5.5', BACK = 'M11.5 3.5 6 9l5.5 5.5';
    // 今の設定と、温室の今の温度
    const S = { high:32, low:8, when:'いつでも', unit:'℃', sort:'番号の順' }, HOUSE = [{ name:'1号　実をとる棟', now:24.8 }, { name:'2号　実をとる棟', now:29.4 }, { name:'3号　苗の棟', now:18.2 }];
    const deg = (c, d = 0) => S.unit === '℃' ? c.toFixed(d) + '℃' : (c * 9 / 5 + 32).toFixed(d) + '°F';
    // 設定の木。kids があれば次の段、無ければその場で変える画面
    const TREE = { t:'設定', kids:[
      { t:'知らせ', now:() => `${deg(S.low)}〜${deg(S.high)}`, kids:[
        { t:'高温の知らせ', now:() => deg(S.high), view:() => number('high', 20, 40, 'この温度を超えると知らせます。') },
        { t:'低温の知らせ', now:() => deg(S.low), view:() => number('low', 0, 30, 'この温度を下回ると知らせます。') },
        { t:'知らせる時間', now:() => S.when, view:() => radios('when', ['いつでも', '5時から21時まで', '知らせない']) }] },
      { t:'温室の名前', now:() => HOUSE.length + '棟', kids:HOUSE.map((x, i) => ({ get t(){ return `${i + 1}つ目の温室`; }, now:() => x.name, view:() => rename(x) })) },
      { t:'見え方', now:() => S.unit, kids:[
        { t:'温度の単位', now:() => S.unit, view:() => radios('unit', ['℃', '°F']) },
        { t:'並べ方', now:() => S.sort, view:() => radios('sort', ['番号の順', '温度の高い順']) }] }] };

    let commit = null;      // 書きかけの名前を決める仕事。戻る時にも呼ぶ
    function number(key, min, max, text){
      // つまみは、選んだ単位の数で動かす（°F の時も1度ずつ）。しまう時だけ ℃ に直す
      const f = S.unit !== '℃', out = (c) => Math.round(f ? c * 9 / 5 + 32 : c), back = (v) => f ? (v - 32) * 5 / 9 : v; min = out(min); max = out(max);
      const big = h('p', { class:'big' }), er = h('p', { class:'er', role:'alert' }), off = h('p', { class:'off1' }), r = h('input', { type:'range', min, max, step:1, value:out(S[key]), 'aria-label':'知らせる温度' });
      const show = (v) => { big.textContent = v + S.unit; r.setAttribute('aria-valuetext', v + S.unit); const o = HOUSE.filter((x) => x.now > S.high || x.now < S.low); off.textContent = o.length ? `いま外れている温室：${o.map((x) => `${x.name.split(/\s/)[0]}（${deg(x.now, 1)}）`).join('、')}` : 'いま外れている温室はありません。'; };
      const put = (v) => { v = Math.max(min, Math.min(max, v)); r.value = v; const bad = key === 'high' ? v <= out(S.low) : v >= out(S.high); r.setAttribute('aria-invalid', String(bad));
        er.textContent = bad ? (key === 'high' ? `低温の知らせ（${deg(S.low)}）より高くしてください。` : `高温の知らせ（${deg(S.high)}）より低くしてください。`) + 'まだ変えていません。' : ''; if (!bad){ S[key] = back(v); paint(); } show(v); };
      r.addEventListener('input', () => put(+r.value)); const box = [big, h('div', { class:'step' }, h('button', { type:'button', 'aria-label':'1度下げる', onclick:() => { put(+r.value - 1); toView(big); } }, '−'), r, h('button', { type:'button', 'aria-label':'1度上げる', onclick:() => { put(+r.value + 1); toView(big); } }, '＋')), er, h('p', {}, text), off]; show(+r.value);
      commit = () => r.getAttribute('aria-invalid') === 'true' ? `${key === 'high' ? '低温の知らせ以下' : '高温の知らせ以上'}だったので、${deg(S[key])}のままにしました。` : ''; return box;      // さかさまのまま戻った時も、戻った先に理由を出す
    }
    const radios = (key, of) => of.map((v) => { const i = h('input', { type:'radio', name:'ud-room-' + key, onchange:() => { S[key] = v; paint(); } }); i.checked = S[key] === v; return h('label', { class:'rad' }, i, v); });
    function rename(x){ const er = h('p', { class:'er', role:'alert' }), i = h('input', { maxlength:12, autocomplete:'off' }); i.value = x.name;
      const say = (s) => { i.setAttribute('aria-invalid', String(!!s)); er.textContent = s; };
      commit = () => { const v = i.value.trim(); if (v){ x.name = v; paint(); } else i.value = ''; say(v ? '' : `名前を1字以上入れてください。いまは「${x.name}」のままです。`); return v ? '' : `名前が空だったので、「${x.name}」のままにしました。`; };      // 返す文は、戻った先に出す
      i.addEventListener('input', () => { if (i.value.trim()) say(''); }); i.addEventListener('change', commit);      // change は、Enter を押した時か、欄を出た時に起きる
      return [h('label', { class:'nm' }, '名前（12字まで）', i), er, h('p', {}, '書き終えて戻ると、温室の表示も変わります。')]; }

    /* ---- 部屋。path は通ってきた項目の並び ---- */
    let path = [TREE], timer = [], moved = -999, last = {}, spot = {}, auto = null, from = null;
    // 続けて押した2回目は受けない。部屋が入れかわって0.4秒以内に、さっきと同じ場所を押した時だけ止める（別の行は、すぐに押せる）
    const soon = () => performance.now() - moved < 400, swap = () => { moved = last.target ? performance.now() : -999; spot = last; queueMicrotask(() => { auto = document.activeElement; }); };
    const twice = (e) => soon() && (e.clientX || e.clientY ? Math.hypot(e.clientX - spot.clientX, e.clientY - spot.clientY) < 24 : e.target === spot.target || e.target === auto);
    // 自分で押した結果が画面の外に出る時だけ、見える所まで送る
    const toView = (e) => { if (last.isTrusted) e.scrollIntoView({ block:'nearest', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); };
    // キーボードには場所が無いので、焦点が自動で移った先（auto）への Enter だけを2回目とみなす。押しっぱなしも受けない
    root.addEventListener('keydown', (e) => {
      if (!e.repeat) from = e.target; if (!['Enter', ' '].includes(e.key)) moved = -999;
      else if (e.repeat ? e.target !== from || e.target.tagName === 'BUTTON' : soon() && e.target === auto) e.preventDefault();
    }, true);
    root.addEventListener('click', (e) => { if (twice(e)){ e.preventDefault(); e.stopPropagation(); } last = e; }, true); root.addEventListener('mousedown', (e) => { if (twice(e)) e.preventDefault(); });
    const later = (f, ms) => timer.push(setTimeout(f, ms));
    const row = (x, go, note) => { const b = h('button', { type:'button', class:'go', onclick:go }, h('b', {}, x.t, ...(note ? [h('small', {}, note)] : [])), h('span', {}, x.now ? x.now() : ''), icon(NEXT)); b.dataset.t = x.t; return b; };
    function body(x, lv){
      if (x.view) return x.view(); const rows = () => x.kids.map((k) => row(k, () => enter([...path.slice(0, lv + 1), k]))); if (lv) return rows();
      const list = h('div', {}, ...rows()), i = h('input', { type:'search', autocomplete:'off' }); let q = '', hit = [];
      // 見つけた設定の一覧。戻ってきた時は、同じ一覧のまま、今の値で作り直す
      x.redraw = () => list.replaceChildren(...(!q ? rows() : hit.length ? hit.map(([a, b]) => row(b, () => enter([x, a, b]), `「${a.t}」の中`)) : [h('p', { style:'padding-top:12px' }, `「${q}」に合う設定はありません。「温度」「名前」「時間」などで探せます。`)]));
      i.addEventListener('input', () => { q = i.value.normalize('NFKC').trim(); hit = x.kids.flatMap((a) => a.kids.map((b) => [a, b])).filter(([a, b]) => (a.t + b.t + b.now()).normalize('NFKC').includes(q)); x.redraw(); });      // 2段目・3段目をまとめて探す
      return [h('label', { class:'find' }, '設定を探す', i), list];
    }
    function make(x, lv){ const r = h('section', { class:'room far', 'data-lv':lv, style:`--lv:${lv}` }, h('header', {}, icon(BACK), h('h4', { tabindex:-1 }, x.t), h('button', { type:'button', class:'up', hidden:'', 'aria-label':`${x.t}へ戻る`, onclick:() => leave(lv) })), h('div', { class:'body' }, ...body(x, lv))); r.item = x; return r; }
    const rooms = () => [...hall.querySelectorAll('.room:not(.gone)')];
    function sync(){ rooms().forEach((r, i, a) => { const passed = i < a.length - 1; r.classList.toggle('passed', passed); r.querySelector('.up').hidden = !passed; }); }
    function enter(p){      // 奥から近づく
      const from = path.length; path = p; swap(); hall.querySelectorAll('.kept').forEach((x) => x.remove()); p.slice(from).forEach((x, i) => { const r = make(x, from + i); hall.append(r); void r.offsetWidth; r.style.transitionDelay = i * .09 + 's'; r.classList.remove('far'); });
      sync(); rooms().at(-1).querySelector('h4').focus({ preventScroll:true }); toView(hall);
    }
    function leave(lv){      // 奥へ帰っていき、わくだった画面が元に戻る
      const a = rooms(), was = path.slice(lv + 1).map((x) => x.t); if (!was.length) return; const why = commit && commit(); commit = null; swap(); path = path.slice(0, lv + 1);
      a.slice(lv + 1).forEach((r) => { r.style.transitionDelay = ''; r.classList.add('far', 'gone'); r.inert = true; later(() => r.remove(), 380); });
      const r = a[lv]; if (path[lv].redraw) path[lv].redraw(); else r.querySelector('.body').replaceChildren(...body(path[lv], lv)); sync(); hall.querySelectorAll('.kept').forEach((x) => x.remove()); if (why) r.querySelector('.body').append(h('p', { class:'er kept', role:'status' }, why));
      ([...r.querySelectorAll('.go')].find((b) => was.includes(b.dataset.t)) || r.querySelector('h4')).focus({ preventScroll:true }); toView(hall);      // 入ってきた行へ焦点を戻す
    }
    // Esc は、ページ全体で受ける。余白を押した後でも、1段戻れる（ページのほかの部品を使っている時は、じゃましない）
    const onKey = (e) => { const at = document.activeElement; if (e.key !== 'Escape' || e.repeat || e.isComposing || path.length < 2 || (at !== document.body && !root.contains(at))) return; e.preventDefault(); last = { isTrusted:e.isTrusted }; leave(path.length - 2); };
    document.addEventListener('keydown', onKey);

    /* ---- 温室の今 ---- */
    function paint(){
      const list = S.sort === '番号の順' ? HOUSE : [...HOUSE].sort((a, b) => b.now - a.now), at = (c) => `left:${c / 45 * 100}%`;
      farm.innerHTML = list.map((x) => { const k = x.now > S.high ? 'hot' : x.now < S.low ? 'cold' : '';
        return `<li class="${k}"><div class="row1"><b></b><em>${k === 'hot' ? '高すぎ' : k ? '低すぎ' : ''}</em><strong>${deg(x.now, 1)}</strong></div>
          <div class="rule" aria-hidden="true"><i style="${at(S.low)}"></i><i style="${at(S.high)}"></i><small style="${at(S.low)}">${deg(S.low)}</small><small style="${at(S.high)}">${deg(S.high)}</small>
          <u style="${at(x.now)}"></u></div></li>`; }).join('');
      farm.querySelectorAll('b').forEach((b, i) => { b.textContent = list[i].name; });
      root.querySelector('.tell').textContent = S.when === '知らせない' ? '知らせは止めています。温度が外れても、だれにも届きません。' : `${deg(S.low)}を下回るか、${deg(S.high)}を超えると、${S.when === 'いつでも' ? 'いつでも' : S.when + '、'}森田さんの電話に知らせます。`;
    }
    const first = make(TREE, 0); first.classList.remove('far'); hall.append(first); paint();
    return () => { timer.forEach(clearTimeout); document.removeEventListener('keydown', onKey); };
  },
  states:[
    { t:'1段目', note:'行の右に、今の値が出ています。上の欄で、奥の設定まで探せます。' },
    { t:'2段目', note:'1段目は外わくになって残ります。わくの「設定」を押すと戻ります。', do:async (u) => { await u.wait(80); u.click('[data-t="知らせ"]'); await u.wait(400); } },
    { t:'3段目', note:'わくが2つなので、3段目。温度を下げると、2号が「高すぎ」に変わります。', do:async (u) => { await u.wait(80); u.click('[data-t="知らせ"]'); await u.wait(450); u.click('[data-t="高温の知らせ"]'); await u.wait(500); u.set('[data-lv="2"] input', 28); } },
    { t:'さかさまの値', note:'高温が低温より低くなる時は、変えずに理由を書きます。', do:async (u) => { await u.wait(80); u.click('[data-t="知らせ"]'); await u.wait(450); u.click('[data-t="低温の知らせ"]'); await u.wait(450); u.set('[data-lv="2"]:not(.gone) input', 26); u.click('[aria-label="知らせへ戻る"]'); await u.wait(450); u.click('[data-lv="1"] [data-t="高温の知らせ"]'); await u.wait(450); u.set('[data-lv="2"]:not(.gone) input', 24); } },
    { t:'探す', note:'見つかった設定は、どの段の中にあるかも書きます。押すと、わくごと一度に進みます。', do:async (u) => { await u.type('.find input', '温', 60); } },
    { t:'見つからない', note:'次に試せる言葉を書きます。', do:async (u) => { await u.type('.find input', '湿度', 60); } },
  ],
  from:[['motion-3d/space', '続き間：ふすまが順に開き、庭の光が走ってくる', '通ってきた枠が手前に残るので、いくつ奥にいるかが分かる'], ['motion-3d/space', '額の中へ：絵だと思った部屋に、入っていく', '次の部屋が、同じ形のまま奥から近づいてくる']],
  recipe:[['次の画面が出る奥行き', '280px 奥（perspective 800px。約74%の大きさ）から'], ['進む・戻る', '0.38秒、cubic-bezier(.3, .5, .2, 1)'], ['通りすぎる画面', '中身が1.12倍になりながら、次の画面が前に来る0.3秒まで残って消える'], ['残る外わく', '上46px、横12px（スマホは横7px）'], ['わくの色', '#17352a、#2b5a46、#43765e と、奥ほど明るい'], ['2段まとめて進む時', '2枚目を0.09秒おくらせる']],
  reduce:'奥から近づく動きを省き、次の画面がすぐ出ます。外わくは同じように残るので、何段目かは分かります。',
  prompt:`温室を見張るアプリの設定メニューを、3段の階層で作ってください。HTML・CSS・JavaScriptだけで作ります。
【動き】項目を選ぶと、次の画面が280px奥（perspective 800px）から0.38秒で近づいて止まる。次の画面は不透明にして、字が重ならないようにする。通ってきた画面は、中身を1.12倍にしながら0.3秒まで見せて消し、上46px・横12pxの外わくとして残す。わくは、奥の段ほど明るい緑にする（#17352a、#2b5a46、#43765e）。
【戻り方】わくの上の名前が、そのまま戻るボタン。戻ると、手前の画面が小さくなるのを0.16秒見せてから消す。1段目のわくなら、一度に1段目まで戻る。Escキーは1段だけ戻る。焦点は、入ってきた行へ戻す。
【探す】1段目の欄で、奥の設定までまとめて探せる。欄は「設定を探す」。結果には「『知らせ』の中」と場所を書く。見つからない時は「『〇〇』に合う設定はありません。『温度』『名前』『時間』などで探せます。」。
【中身】
・温室の今（1月18日（月）13:40）：1号 実をとる棟 24.8℃／2号 実をとる棟 29.4℃／3号 苗の棟 18.2℃
・温室の下の文：「8℃を下回るか、32℃を超えると、いつでも森田さんの電話に知らせます。」、止めた時は「知らせは止めています。温度が外れても、だれにも届きません。」。外れた温室には「高すぎ」「低すぎ」
・知らせ ＞ 高温の知らせ（20〜40℃、はじめ32℃。「この温度を超えると知らせます。」）、低温の知らせ（0〜30℃、はじめ8℃。「この温度を下回ると知らせます。」）、知らせる時間（いつでも・5時から21時まで・知らせない）
・温度の画面は「1度下げる」「1度上げる」のボタンとつまみ。下に「いま外れている温室：3号（18.2℃）」か「いま外れている温室はありません。」
・温室の名前 ＞ 3つの温室。「名前（12字まで）」「書き終えて戻ると、温室の表示も変わります。」
・見え方 ＞ 温度の単位（℃・°F）、並べ方（番号の順・温度の高い順）
【設定の動き】変えたら温室の表示もすぐ変える。高温が低温より低くなる時は変えずに「低温の知らせ（8℃）より高くしてください。まだ変えていません。」、逆は「高温の知らせ（32℃）より低くしてください。まだ変えていません。」。名前は書き終えた時に変え、空なら「名前を1字以上入れてください。いまは『2号 実をとる棟』のままです。」。そのまま戻ったら前の値を残し、戻った先に「低温の知らせ以下だったので、32℃のままにしました。」「名前が空だったので、『2号 実をとる棟』のままにしました。」と出す（低温の時は「高温の知らせ以上」）。
【使いやすさ】行の右に今の値を書く。押した結果が画面の外に出る時は、見える所まで送る。入れかわって0.4秒は、同じ場所を続けて押した2回目と、Enterの押しっぱなしだけを止める。
【見た目】行の高さは58px。広い画面では左に温室の今、右に設定。スマホでは上下に並べる。
【動きを減らす設定】近づく動きを省き、外わくだけ残す。`,
});

IT.photo = US.item({
  cls:'ud-pot', name:'元の場所から大きくなる写真の一覧', en:'Zoom from thumbnail gallery', tags:['写真', '一覧', '拡大'],
  desc:'焼きものの窯の、今月の作品一覧です。<b>選んだ写真が、一覧のその場所から大きくなり、まわりの写真は近づいて通りすぎるように消えます。</b>閉じると、いま見ている作品の場所へ戻るので、一覧のどこまで見たかを見失いません。取り置きを頼んだ作品には、一覧でも印が付きます。写真が読めない時も、寸法や説明は読めて、取り置きも頼めます。',
  html:`
    <div class="shelf">
      <div class="lead1"><h3>一月の窯出し</h3><p>1月24日（日）に窯から出した8点です。どれも1点だけなので、気に入った物は取り置きを頼んでください。</p></div>
      <ul></ul>
    </div>
    <div class="look" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="ud-pot-n" hidden>
      <div class="photo"><div class="thumb"></div><div class="fine"></div><p class="lost" hidden>写真を読み込めませんでした。<button type="button" class="retry">もう一度読み込む</button></p></div>
      <div class="about">
        <p class="nth"></p><h4 id="ud-pot-n" tabindex="-1"></h4><p class="size"></p><p class="text1"></p>
        <div class="keep"><button type="button" class="hold2"></button><p role="status" tabindex="-1"></p></div>
        <div class="nav"><button type="button" class="prev">前の作品</button><button type="button" class="next2">次の作品</button><button type="button" class="shut">一覧へ戻る</button></div>
      </div>
    </div>`,
  css:`
    .ud-pot{
      text-wrap:pretty; word-break:auto-phrase;      /* 言葉の途中や、1字だけ残る所で折り返さない */
      --ink:#1b1e1f; --sub:#54595a; --paper:#e3e5e4; --dark:#1b1e1f; --on:#f1f2f1; --on-sub:#b4b9b9; --focus:#0a62c4;
      --t:.42s; --ease:cubic-bezier(.22, .85, .25, 1);
      --near:1.4;            /* 通りすぎる一覧の大きさ */
      color:var(--ink); background:var(--dark); font-weight:400;
      position:relative; overflow:clip;      /* 見る画面はこの枠の中に重ね、大きくなる一覧は枠の外へ出さない */
    }
    .ud-pot .shelf{ display:grid; grid-template-columns:200px minmax(0, 1fr); gap:32px; min-height:510px; padding:32px; background:var(--paper); transition:transform var(--t) var(--ease), opacity .2s .08s; }
    .ud-pot .shelf.near{ transform:scale(var(--near)); opacity:0; transition-delay:0s; transition-duration:var(--t), .12s; }
    .ud-pot h3{ margin:0 0 16px; font-size:26px; line-height:1.4; font-weight:400; letter-spacing:.06em; } .ud-pot .lead1 p, .ud-pot .text1{ text-wrap:balance; } .ud-pot .lead1 p{ margin:0; font-size:14px; line-height:1.9; color:var(--sub); }
    .ud-pot ul{ list-style:none; margin:0; padding:0; display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:16px 12px; }
    .ud-pot li button{ display:block; width:100%; padding:0; border:0; background:none; color:inherit; text-align:left; cursor:pointer; } .ud-pot li .im{ position:relative; display:block; aspect-ratio:1; overflow:hidden; }      /* 絵が入るまでは、後ろの紙の色だけを出す */
    .ud-pot li em{ position:absolute; left:0; bottom:0; padding:3px 9px; background:var(--dark); color:var(--on); font-size:13px; line-height:1.5; font-style:normal; }
    .ud-pot li canvas{ transition:transform .3s var(--ease); } .ud-pot li button:hover canvas{ transform:scale(1.05); }
    .ud-pot li b{ display:block; margin-top:8px; font-size:14px; line-height:1.5; font-weight:600; } .ud-pot li span:last-child{ font-size:13px; line-height:1.5; color:var(--sub); }
    .ud-pot canvas{ display:block; width:100%; height:100%; object-fit:cover; }      /* 写真の img に替える時も、この1行でよい */
    .ud-pot .look{ position:absolute; inset:0; display:grid; grid-template-columns:auto minmax(0, 1fr); gap:0 40px; padding:24px 40px 24px 24px; color:var(--on); --focus:#8fc1ff; }
    .ud-pot .photo{ position:relative; width:462px; aspect-ratio:1; align-self:center; background:#33393b; overflow:hidden; touch-action:pan-y; cursor:grab; will-change:transform; }
    .ud-pot .photo > div{ position:absolute; inset:0; } .ud-pot .fine{ opacity:0; transition:opacity .25s; } .ud-pot .fine.in{ opacity:1; }
    .ud-pot .lost{ position:absolute; inset:0; display:flex; flex-direction:column; justify-content:center; align-items:center; gap:14px; margin:0; background:#33393b; font-size:15px; } .ud-pot .lost button{ background:none; }
    .ud-pot .about{ display:flex; flex-direction:column; padding:8px 0; transition:opacity .2s .14s, transform .3s .1s var(--ease); } .ud-pot .look.off .about{ opacity:0; transform:translateY(12px); transition-delay:0s; transition-duration:.08s; }      /* 消える字を先に消して、出てくる字と重ねない */
    .ud-pot .nth, .ud-pot .size{ margin:0; font-size:14px; color:var(--on-sub); font-variant-numeric:tabular-nums; }
    .ud-pot h4{ margin:6px 0 4px; font-size:30px; line-height:1.4; font-weight:400; letter-spacing:.05em; outline:none; } .ud-pot .text1{ margin:20px 0; font-size:15px; line-height:1.95; }
    .ud-pot .keep p{ margin:8px 0 0; min-height:1.7em; font-size:14px; color:var(--on-sub); }
    .ud-pot .look button{ min-height:46px; padding:0 18px; border:1px solid var(--on); border-radius:0; background:none; color:var(--on); font-size:15px; cursor:pointer; }
    .ud-pot .look button:hover{ background:rgb(255 255 255 / .12); } .ud-pot .look .hold2{ background:var(--on); color:var(--dark); } .ud-pot .look .hold2:hover{ background:#fff; }
    .ud-pot .look .hold2.yes{ background:none; color:var(--on); }
    .ud-pot .look button[aria-disabled=true]{ border-color:#454b4d; background:none; color:#7c8385; cursor:default; }      /* はしまで来て、進めない時 */
    .ud-pot .nav{ display:flex; gap:8px; margin-top:auto; } .ud-pot .nav .shut{ margin-left:auto; border-color:transparent; padding:0 4px; text-decoration:underline; text-underline-offset:5px; }
    .ud-pot :is(h4, .look, .keep p):focus{ outline:none !important; } .ud-pot .look.off{ pointer-events:none; } .ud-pot button:focus-visible{ outline:3px solid var(--focus); outline-offset:3px; } .ud-pot [hidden]{ display:none; }
    @container (max-width:860px){ .ud-pot .shelf{ grid-template-columns:minmax(0, 1fr); gap:20px; padding:24px; } .ud-pot .photo{ width:min(48cqi, 462px); align-self:start; } .ud-pot .look{ gap:0 24px; padding:24px; } .ud-pot .nav{ flex-wrap:wrap; } .ud-pot .nav .shut{ margin-left:0; } }
    @container (max-width:600px){
      .ud-pot .shelf{ padding:24px 16px; } .ud-pot ul{ grid-template-columns:repeat(2, minmax(0, 1fr)); } .ud-pot li .im{ aspect-ratio:4 / 3; } .ud-pot li button{ scroll-margin:120px 0 24px; }
      /* 一覧は長いので、見る画面は、いま見えている所に合わせて出す（--top と --tall は、開く時に決める） */
      .ud-pot .look{ inset:var(--top, 0) 0 auto; height:var(--tall, 640px); grid-template-columns:minmax(0, 1fr); grid-template-rows:minmax(140px, 1fr) minmax(0, auto); padding:0; }      /* 説明は中身の高さ。余りは全部、写真へ回す */
      .ud-pot .photo{ width:auto; height:auto; aspect-ratio:auto; align-self:stretch; } .ud-pot .about{ position:relative; min-height:0; padding:10px 16px 14px; }
      .ud-pot h4{ margin:0; padding-right:48px; font-size:22px; } .ud-pot .nth{ position:absolute; right:16px; top:14px; }      /* 何番目かは、題と同じ行の右 */
      .ud-pot .text1{ min-height:4.95em; margin:6px 0; overflow:auto; font-size:14px; line-height:1.65; } .ud-pot .nav button{ flex:1; padding:0 4px; white-space:nowrap; font-size:14px; }
      .ud-pot .keep{ display:flex; align-items:center; gap:10px; min-height:56px; margin-bottom:6px; } .ud-pot .keep p{ margin:0; font-size:13px; line-height:1.4; } .ud-pot .keep .hold2{ flex:none; padding:0 12px; font-size:14px; }
    }
    @media (prefers-reduced-motion:reduce){ .ud-pot{ --t:.01s; --near:1; } .ud-pot .look.off .about{ transform:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), shelf = $('.shelf'), look = $('.look'), photo = $('.photo'), thumb = $('.thumb'), fine = $('.fine'), lost = $('.lost'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // 作品。p は形（下からの高さと半径）、c は土・釉・ふちの色、g は釉がかかる高さ、bg は後ろの紙の色、z は大きさ、k は見下ろす強さ
    const WORK = [
      { n:'灰青の飯碗', s:'口 12.6cm／高さ 6.2cm', y:'4,800円', t:'高台のきわで釉を止め、土の色を残しました。手にのせると、指がちょうど土に当たります。', p:[[0, 21], [6, 22], [10, 31], [26, 51], [48, 61], [62, 64]], c:['#9a7f68', '#8fa9b4', '#b9a184'], g:.2, bg:'#c3c9ca', z:1 },
      { n:'鉄黒の湯のみ', s:'口 7.4cm／高さ 8.6cm', y:'3,600円', t:'黒い釉の口もとだけが、うすくなって茶色に見えます。ゆっくり冷ました日の色です。', p:[[0, 25], [4, 29], [20, 35], [50, 36], [80, 35]], c:['#7a5a47', '#26282a', '#7d4a2a'], g:.12, bg:'#b4bebe', z:1.15 },
      { n:'白い徳利', s:'胴 9.0cm／高さ 14.5cm', y:'7,200円', t:'二合入ります。首を細くして、注ぎ終わりのしずくが口へ戻るようにしました。', p:[[0, 28], [6, 33], [34, 45], [64, 37], [86, 16], [98, 13], [112, 18]], c:['#b0967c', '#d5d4cc', '#cdbfa8'], g:.08, bg:'#8d999c', z:1 },
      { n:'藍の平皿', s:'直径 21.0cm／高さ 3.4cm', y:'6,500円', t:'ふちだけ釉が流れて、うすい輪になりました。焼き魚が1尾のる大きさです。', p:[[0, 40], [5, 44], [10, 72], [20, 86]], c:['#8a705c', '#1f4569', '#b4c8d0'], g:0, bg:'#d2d4d2', z:.96, k:.52, ring:true },
      { n:'緑釉の花入れ', s:'胴 8.2cm／高さ 19.8cm', y:'9,800円', t:'1輪だけ挿す形です。緑の釉が肩から流れ、途中で止まった所が濃く残りました。', p:[[0, 25], [28, 39], [58, 34], [84, 13], [112, 8], [122, 11]], c:['#b2977b', '#3f6b52', '#8a8a5a'], g:.44, bg:'#c9ccc6', z:1, drip:20 },
      { n:'ふた付きの塩つぼ', s:'胴 10.4cm／高さ 11.0cm', y:'8,400円', t:'ふたの裏と口には釉をかけていません。しめった日は、土が水気を吸います。', p:[[0, 32], [10, 46], [38, 52], [52, 50], [55, 48], [66, 36], [73, 15], [77, 9], [86, 10], [91, 5]], c:['#93765f', '#c7b98f', '#a58c62'], g:.1, bg:'#9da9ad', z:1.05, seam:54 },
      { n:'灰かぶりの大鉢', s:'口 24.0cm／高さ 9.6cm', y:'15,000円', t:'火の通り道に置いたので、片側に薪の灰がかかりました。', p:[[0, 27], [8, 31], [28, 63], [54, 82]], c:['#6b5140', '#7c6a54', '#5c4636'], g:0, bg:'#b7bdc2', z:1, k:.42, ash:true },
      { n:'雪色のぐい呑み', s:'口 6.0cm／高さ 4.2cm', y:'2,800円', t:'厚くかけた白い釉が、ちぢれて小さな粒になりました。持つと少しざらりとします。', p:[[0, 20], [5, 23], [22, 42], [46, 47]], c:['#8a6f5d', '#dddcd5', '#d8cfc0'], g:.22, bg:'#7f8b8f', z:1.3, rough:true },
    ];

    /* ---- 写真の代わりの絵。ろくろの形に窓の光を当て、1画素ずつ色を計算する ----
            本物の写真がある時は、ここから quick までを捨てて、<img> を使う */
    const mix = (a, b, t) => a + (b - a) * t, long = (x, z) => Math.sqrt(x * x + z * z), ease = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    const unit = ([x, y, z]) => { const l = Math.sqrt(x * x + y * y + z * z); return [x / l, y / l, z / l]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const tone = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);      // 色を、光の強さの数に直す
    const dice = (x, y, z) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1274126177); n = Math.imul(n ^ n >> 13, 1103515245); return ((n ^ n >> 16) & 0xffffff) / 0x1000000; };
    function grain(x, y, z){      // なめらかな、むら（0〜1）
      [x, y, z] = [x * .36 + y * .48 - z * .8, y * .6 - x * .8, x * .48 + y * .64 + z * .6];
      const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = ease(0, 1, x - i), v = ease(0, 1, y - j), row = (a, b) => mix(dice(i, j + a, k + b), dice(i + 1, j + a, k + b), u);
      return mix(mix(row(0, 0), row(1, 0), v), mix(row(0, 1), row(1, 1), v), ease(0, 1, z - k));
    }
    function speck(x, y, z){      // 土に入った鉄の、丸い粒
      const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), q = dice(i, j, k), r = .05 + .16 * (q - .45); if (q < .45) return 0;
      const a = x - i - .3 - .4 * dice(i, j, k + 99), b = y - j - .3 - .4 * dice(i, j + 99, k), c = z - k - .3 - .4 * dice(i + 99, j, k); return 1 - ease(r * .6, r * 1.3, Math.sqrt(a * a + b * b + c * c));
    }
    const SUN = unit([-.62, .74, .42]), SX = unit([SUN[2], 0, -SUN[0]]), SY = [SUN[1] * SX[2], SUN[2] * SX[0] - SUN[0] * SX[2], -SUN[1] * SX[0]];      // 窓は左上の手前。どの作品も同じ光

    // 形の表：高さごとの、外の半径と中の半径。点の間はなめらかにつなぎ、口のふちは丸くする
    function shape(w){
      const P = w.p.map(([h, r]) => [h * w.z, r * w.z]), T = P.at(-1)[0], N = 400, wall = 2.7, floor = P[1][0] + 4, out = [], hole = [];
      const rad = (h) => {
        h = Math.max(0, Math.min(T, h)); const j = Math.max(1, P.findIndex((q) => q[0] >= h)), a = P[j - 1], b = P[j], d = b[0] - a[0], t = (h - a[0]) / d, go = (p, q) => (q[1] - p[1]) / (q[0] - p[0]) * d;
        return a[1] * (1 + 2 * t) * (1 - t) ** 2 + go(P[j - 2] || a, b) * t * (1 - t) ** 2 + b[1] * t * t * (3 - 2 * t) + go(a, P[j + 1] || b) * t * t * (t - 1);
      };
      for (let i = 0; i <= N; i++){
        const h = i / N * T, r = rad(h), q = w.seam ? 5 * w.z : wall / 2, a = Math.max(0, h - T + q), round = q - Math.sqrt(Math.max(0, q * q - a * a));
        out.push(r - round); hole.push(h < floor ? 0 : Math.min(r - wall, rad(h - wall * 1.25)) + round);
      }
      const R = (t, h) => { const x = Math.max(0, Math.min(N - .001, h / T * N)), i = Math.floor(x); return mix(t[i], t[i + 1], x - i); };
      return { T, R, out, hole, floor, lid:!!w.seam, mouth:hole[N], big:Math.max(...out), lean:(t, h) => (R(t, h + .35) - R(t, h - .35)) / .7, rings:[...Array(13)].map((_, i) => [i / 12 * T, R(out, i / 12 * T)]) };
    }
    // 器の面の色。side は 1 が外がわ、2 が中
    function skin(w, S, side, x, y, z, eye){
      const { T, R, big } = S, r = Math.max(1, long(x, z)), flat = side === 2 && y <= S.floor + .05, bend = flat ? ease(.35, 1, r / R(S.hole, S.floor + .5)) * .6 : 1, [clay, glaze, lip] = w.tones;
      let n = side === 1 ? [x / r, -S.lean(S.out, y), z / r] : [-x / r * bend, flat ? 1 : Math.min(9, S.lean(S.hole, y)), -z / r * bend]; n = unit(n);
      // 肌：釉のむら、ろくろの筋、土のざらつき、釉が流れて止まった所
      const wide = grain(x * .05 + 9, y * .05, z * .05), mid = grain(x * .16, y * .16 + 5, z * .16), fine = grain(x * .9, y * .9, z * .9), turn1 = Math.atan2(x, z), line = Math.sin((side === 1 ? y : r) * 1.25 + mid * 2.4);
      const edge = w.g * T + (grain(turn1 * 3 + 20, 1, 0) - .5) * 9 - (w.drip || 0) * Math.max(0, grain(turn1 * 4 + 7, 4, 0) - .45) * 2.2, on = side === 2 ? 1 : ease(edge - .5, edge + .7, y), pool = side === 1 ? ease(edge + 7, edge, y) * on : 0;
      const thin = ease(T - 5 - mid * 6, T + 1, y) * .85, ring = w.ring ? ease(.84, .93, r / big + (wide - .5) * .12 + (mid - .5) * .05) * (side === 2 ? .8 : .35) : 0, ash = w.ash ? ease(.5, .95, x / big * -.55 + .28 + wide * .6 + mid * .22) * .9 : 0, iron = speck(x / 7, y / 7, z / 7) * (.35 + .4 * on);
      let bump = .035 * line + (fine - .5) * mix(.32, .05, on) + (mid - .5) * .12, crack = 0, gloss = mix(.05, w.ash ? .35 : .95, on);
      if (w.rough){ const h = grain(x * .8, y * .8 + 3, z * .8); bump += ((grain(x * .34, y * .34, z * .34) - .5) * .5 + (h - .5) * 1.3) * on; crack = ease(.36, .26, h) * on * .5; gloss *= .6; }
      const gap = w.seam ? Math.abs(y - w.seam * w.z) : 9; if (gap < 1.4 && y < w.seam * w.z) n[1] += .5;      // ふたの合わせ目
      const paint = (i) => { let c = mix(glaze[i] * (.72 + .5 * wide + .2 * mid), lip[i], thin) * (1 - .38 * pool) * (1 + .035 * line); c = mix(mix(c, lip[i], ring), [.47, .45, .3][i] * (.75 + .4 * fine), ash); c = mix(mix(clay[i] * (.74 + .3 * fine + .22 * mid), c, on), clay[i], crack); return mix(c, [.09, .055, .035][i], iron) * mix(.28, 1, ease(.2, 1.5, gap)); };
      n = unit([n[0] + (grain(z * .1, x * .1, y * .1 + 3) - .5) * .12 + (w.rough ? bump * .4 : 0), n[1] + bump, n[2]]);
      // 光の届き方：中は、ふちの影が落ちて奥ほど暗い。外は、床に近い所が暗い
      let lit = 1, open = 1 - .55 * Math.exp(-y / 7) * ease(.25, -.5, n[1]) - .2 * Math.exp(-y / 14);
      if (side === 2){ const e = (T - y) / SUN[1], a = 2 + (T - y) * .22; lit = 1 - ease(S.mouth - a, S.mouth + a, long(x + SUN[0] * e, z + SUN[2] * e)); open = 1 / (1 + ((T - y) / S.mouth) ** 2 * .9); }
      const key = Math.max(0, (dot(n, SUN) + .18) / 1.18) * lit * 1.18, sky = (.5 + .5 * n[1]) * open * .34, back = Math.max(0, .35 - n[1]) * .39 * (1 - Math.exp(-y / 10)) + Math.max(0, n[0]) * .13;
      // 映りこみ：窓の形と、うしろの白い紙
      const face = Math.max(0, dot(n, eye)), m = n.map((v, i) => 2 * face * v - eye[i]), a = Math.abs(dot(m, SX)), b = dot(m, SY) * Math.sign(-SY[1]), rim = (1 - face) ** 4;
      const pane = dot(m, SUN) > 0 ? (1 - ease(.2, .27, a)) * ease(.012, .03, a) * ease(-.38, -.3, b) * (1 - ease(.93, .96, b)) * mix(1, .16, ease(.2, .7, b)) : 0, sheet = ease(.1, .9, -m[2]) * ease(-.1, .7, m[1]) * ease(.8, -.8, m[0]);
      const shine = gloss * (pane * (.42 + .5 * rim) * mix(.25, 1, lit) + (rim * .28 * (.6 + .4 * m[1]) + .03 + sheet * .1) * open);
      return [0, 1, 2].map((i) => paint(i) * (key * [1.03, 1, .95][i] + sky * [.93, 1, 1.09][i] + back * w.tones[3][i]) + shine);
    }
    // うしろの紙と、器の影。影は、器の高い所ほど大きくぼける
    function paper(w, S, x, up, z){
      let dark = 0, near = 0; if (long(x, z) < S.big + S.T * 2.4) for (const [h, q] of S.rings){
        const e = 1.6 + h * .4; dark = Math.max(dark, 1 - ease(q - e, q + e, long(x + SUN[0] / SUN[1] * h, z + SUN[2] / SUN[1] * h))); near = Math.max(near, (1 - ease(q - h * .9 - 1, q + h * .9 + 2, long(x, z))) * (1 - h / S.T * .75));
      }
      const k = (1.06 - .16 * ease(-90, 130, x) - .3 * ease(30, 190, up) - .1 * ease(60, 140, long(x, up - 50))) * (1 - .62 * dark) * (1 - .5 * near); return w.tones[3].map((c, i) => c * k * (1 + dark * [-.03, 0, .04][i]));
    }
    // 1画素ずつ、目から線をのばして、器の外がわ・中・うしろの紙のどれに当たるかを調べる
    function studio(w, W, H){
      const S = shape(w), tilt = w.k || .36, cos = Math.sqrt(1 - tilt * tilt), eye = [0, tilt, cos], s = Math.min(W, H) / 200, foot = H / 2 + s * (w.k ? 34 : 50); w.tones = [...w.c, w.bg].map(tone);
      return (px, py) => {
        const x = (px + .5 - W / 2) / s, up = (foot - py - .5) / s, zAt = (y) => (y * cos - up) / tilt, room = S.big * S.big - x * x; let side = 0, y = 0;
        if (room > 0){
          const far = Math.sqrt(room) * tilt, top = Math.min(S.T, (up + far) / cos), end = (up - far) / cos, into = !S.lid && top >= S.T && long(x, zAt(S.T)) < S.mouth;
          const hit = (h) => { const r = long(x, zAt(h)); return into ? h <= S.floor || r > S.R(S.hole, h) : r < S.R(S.out, h); };
          for (let h = top; h > Math.max(0, end) - .4 && !side; h -= .4) if (hit(Math.max(0, h))){ side = into ? 2 : 1; let a = Math.max(0, h), b = Math.min(top, a + .4); for (let i = 0; i < 6; i++){ const m = (a + b) / 2; hit(m) ? a = m : b = m; } y = a; }
        }
        return side ? skin(w, S, side, x, y, zAt(y), eye) : paper(w, S, x, up, -up / tilt);
      };
    }
    // y0 行めから y1 行めまでを、canvas に描く
    function rows(cv, look1, y0, y1){
      const W = cv.width, h = y1 - y0, img = new ImageData(W, h); for (let j = 0; j < h; j++) for (let i = 0; i < W; i++){ const c = look1(i, y0 + j), o = (j * W + i) * 4, film = (dice(i, y0 + j, 7) - .5) * 4; for (let k = 0; k < 3; k++) img.data[o + k] = 255 * Math.min(1, c[k] * 1.08 / (1 + c[k] * .14)) ** (1 / 2.2) + film; img.data[o + 3] = 255; }
      cv.getContext('2d').putImageData(img, 0, y0);
    }
    const sheet1 = (W, H) => Object.assign(document.createElement('canvas'), { width:Math.max(1, Math.round(W)), height:Math.max(1, Math.round(H)) });
    const quick = (i, W, H) => { const cv = sheet1(W, H); rows(cv, studio(WORK[i], cv.width, cv.height), 0, cv.height); return cv; };      // 小さい絵を、すぐ描く
    async function slow(i, W, H, go){ const cv = sheet1(W, H), f = studio(WORK[i], cv.width, cv.height); for (let y = 0; y < cv.height; y += 16){ if (!go()) return null; rows(cv, f, y, Math.min(cv.height, y + 16)); await new Promise((ok) => setTimeout(ok)); } return cv; }      // 大きい絵は16行ずつ。画面を止めない
    let now = -1, turn = 0, gone = false, moved = -999, last = {}, spot = {}, auto = null, from = null; const kept = new Set();
    // 続けて押した2回目は受けない。画面が入れかわって0.4秒以内に、さっきと同じ場所を押した時だけ止める（別の写真は、すぐに開ける）
    const soon = () => performance.now() - moved < 400, swap = () => { moved = last.target ? performance.now() : -999; spot = last; queueMicrotask(() => { auto = document.activeElement; }); };
    const twice = (e) => soon() && (e.clientX || e.clientY ? Math.hypot(e.clientX - spot.clientX, e.clientY - spot.clientY) < 24 : e.target === spot.target || e.target === auto);
    // 自分で押した結果が画面の外に出る時だけ、見える所まで送る
    const toView = (e) => { if (last.isTrusted) e.scrollIntoView({ block:'nearest', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); };
    // キーボードには場所が無いので、焦点が自動で移った先（auto）への Enter だけを2回目とみなす。押しっぱなしも受けない
    root.addEventListener('keydown', (e) => {
      if (!e.repeat) from = e.target; if (!['Enter', ' '].includes(e.key)) moved = -999;
      else if (e.repeat ? e.target !== from || e.target.tagName === 'BUTTON' : soon() && e.target === auto) e.preventDefault();
    }, true);
    root.addEventListener('click', (e) => { if (twice(e)){ e.preventDefault(); e.stopPropagation(); } last = e; }, true); root.addEventListener('mousedown', (e) => { if (twice(e)) e.preventDefault(); });
    $('ul').innerHTML = WORK.map((w, i) => `<li><button type="button" data-i="${i}"><span class="im" style="background:${w.bg}"><em hidden>取り置き中</em></span><b>${w.n}</b><span>${w.y}</span></button></li>`).join('');
    const cell = (i) => $(`[data-i="${i}"]`), box = (e) => e.getBoundingClientRect();
    (async () => { for (const i of WORK.keys()){ const im = cell(i).querySelector('.im'), cv = await slow(i, (im.clientWidth || 160) * 1.25, (im.clientHeight || 160) * 1.25, () => !gone); if (!cv) return; im.prepend(cv); } })();      // 一覧の絵を、1点ずつ入れる

    // 大きい写真を読む。失敗しても、小さい写真と説明は残る（data-net="off" で試せる）
    function load(i){
      const me = ++turn, W = photo.clientWidth, H = photo.clientHeight, k = Math.min(1.5, Math.max(1.2, devicePixelRatio || 1)); thumb.replaceChildren(quick(i, W / 3, H / 3)); fine.replaceChildren(); fine.classList.remove('in'); lost.hidden = true;
      setTimeout(async () => {
        if (me !== turn) return; if (root.dataset.net === 'off'){ lost.hidden = false; return; }
        const cv = await slow(i, W * k, H * k, () => me === turn); if (cv){ fine.replaceChildren(cv); fine.classList.add('in'); }
      }, 450);
    }
    function fillIn(i){
      const w = WORK[i]; now = i; load(i); $('.nth').textContent = `${i + 1} / ${WORK.length}`; $('h4').textContent = w.n; $('.size').textContent = `${w.s}　${w.y}`; $('.text1').textContent = w.t; paintKeep('');
      $('.prev').setAttribute('aria-disabled', String(i === 0)); $('.next2').setAttribute('aria-disabled', String(i === WORK.length - 1));
    }
    const paintKeep = (s) => { const y = kept.has(now); $('.hold2').textContent = y ? '取り置きをやめる' : '取り置きを頼む'; $('.hold2').classList.toggle('yes', y); $('.keep p').textContent = s || (y ? '1月31日（日）まで取り置きます。' : ''); };
    // 写真を、四角 a の位置から四角 b の位置へ動かす。途中でやめた時は、今の位置から動かす
    function fly(a, b, end){
      photo.getAnimations().forEach((x) => x.cancel()); const o = box(photo), to = (r) => { const s = Math.max(r.width / o.width, r.height / o.height); return `translate(${r.x + r.width / 2 - o.x - o.width / 2}px, ${r.y + r.height / 2 - o.y - o.height / 2}px) scale(${s})`; };
      const cut = (r) => { const s = Math.max(r.width / o.width, r.height / o.height); return `inset(${(o.height - r.height / s) / 2}px ${(o.width - r.width / s) / 2}px)`; };      // 縦横の比がちがう時は、はみ出す所を切る
      const x = photo.animate([{ transform:to(a), clipPath:cut(a) }, { transform:to(b), clipPath:cut(b) }], { duration:calm ? 1 : 420, easing:'cubic-bezier(.22, .85, .25, 1)', fill:end ? 'forwards' : 'none' }); x.onfinish = end || null;
    }
    // せまい画面で、見る画面を出す場所。一覧のうち、いま見えている所に合わせる（ページの上に帯が残る時は、その下から）
    function place(){
      const r = box(root), bar = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0, to = Math.min(r.bottom, innerHeight), from = Math.max(r.top, bar);
      // 高さは、帯の下から画面の下まで。低い画面では、写真の方を低くする。下のボタンは、いつも見えている
      const tall = Math.min(r.height, 760, Math.max(430, innerHeight - bar)), top = from - r.top + Math.max(0, (to - from - tall) / 2);
      root.style.setProperty('--tall', tall + 'px'); root.style.setProperty('--top', Math.max(0, Math.min(r.height - tall, top)) + 'px');
    }
    // 一覧が大きくなっていても、元の大きさでの場所を出す
    function home(i){ const e = cell(i).querySelector('.im'), r = box(root); let x = 0, y = 0; for (let n = e; n && n !== root; n = n.offsetParent){ x += n.offsetLeft; y += n.offsetTop; } return new DOMRect(r.x + x, r.y + y, e.offsetWidth, e.offsetHeight); }
    const aim = (i) => { const e = home(i), r = box(root); shelf.style.transformOrigin = `${e.x - r.x + e.width / 2}px ${e.y - r.y + e.height / 2}px`; };
    function open(i){ swap();
      const from = look.hidden ? home(i) : box(photo); if (look.hidden) place(); look.hidden = false; look.classList.add('off'); fillIn(i); aim(i); shelf.classList.add('near'); shelf.inert = true; fly(from, (photo.getAnimations().forEach((x) => x.cancel()), box(photo))); void look.offsetWidth; look.classList.remove('off'); $('h4').focus({ preventScroll:true }); toView(look); }
    function close(e){      // e は、ボタンで閉じた時だけ入る。Esc で閉じた時は2度押しの心配が無いので、すぐ次の写真を開ける
      if (now < 0) return; const i = now, from = box(photo); now = -1; if (e) swap(); else moved = -999; cell(i).scrollIntoView({ block:'nearest', behavior:'instant' }); aim(i); look.classList.add('off'); shelf.classList.remove('near'); shelf.inert = false; cell(i).focus({ preventScroll:true });
      fly(from, home(i), () => { if (now < 0){ look.hidden = true; photo.getAnimations().forEach((x) => x.cancel()); turn++; } });
    }
    function step(d){ const i = now + d; if (now < 0 || i < 0 || i >= WORK.length) return; fillIn(i); toView(photo); if (!calm) photo.animate([{ transform:`translateX(${d * 36}px) scale(.96)`, opacity:0 }, {}], { duration:260, easing:'cubic-bezier(.22, .85, .25, 1)' }); }
    root.querySelectorAll('li button').forEach((b) => b.addEventListener('click', () => open(+b.dataset.i)));
    $('.shut').addEventListener('click', close); $('.prev').addEventListener('click', () => step(-1)); $('.next2').addEventListener('click', () => step(1)); $('.retry').addEventListener('click', () => { $('h4').focus({ preventScroll:true }); load(now); });      // もう一度読むボタンは消えるので、焦点は題へ
    $('.hold2').addEventListener('click', () => { swap(); const y = !kept.has(now); y ? kept.add(now) : kept.delete(now); cell(now).querySelector('em').hidden = !y; paintKeep(y ? '' : '取り置きをやめました。'); $('.keep p').focus({ preventScroll:true }); toView($('.keep')); });      // 同じボタンが反対の役目に替わるので、焦点は知らせの文へ。Enter を続けて押しても、やめる方へ進まない
    // キーは、ページ全体で受ける。焦点が外へ出ていても、Esc で閉じる。Tab は、見る画面の中で回す
    function onKey(e){
      const at = document.activeElement; if (now < 0 || (at !== document.body && !root.contains(at))) return;      // ページのほかの部品を使っている時は、じゃましない
      const f = { Escape:() => close(), ArrowLeft:() => step(-1), ArrowRight:() => step(1) }[e.key]; if (f){ e.preventDefault(); f(); } if (e.key !== 'Tab') return;
      const all = [...look.querySelectorAll('button')].filter((b) => !b.closest('[hidden]')); if (!look.contains(at) || !all.some((b) => at.compareDocumentPosition(b) & (e.shiftKey ? 2 : 4))){ e.preventDefault(); all.at(e.shiftKey ? -1 : 0).focus(); }      // Tab は、この1枚の中で回す。前（2）か後ろ（4）にボタンが残っていれば、ブラウザに任せる
    }
    document.addEventListener('keydown', onKey);
    let x0 = null; photo.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; x0 = e.clientX; try{ photo.setPointerCapture(e.pointerId); }catch(_){} }); photo.addEventListener('pointercancel', () => { x0 = null; }); photo.addEventListener('pointerup', (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 48) step(e.clientX < x0 ? 1 : -1); x0 = null; });      // 横へはらうと前後へ
    return () => { gone = true; turn++; document.removeEventListener('keydown', onKey); };
  },
  states:[
    { t:'一覧', note:'どの写真も押せます。Tab キーでも順に選べます。', do:async (u) => { for (let i = 0; i < 40 && !u.$$('li:last-child canvas').length; i++) await u.wait(100); } },
    { t:'大きくした', note:'写真は一覧の場所から0.4秒で大きくなり、細かい写真に替わります。', do:async (u) => { await u.wait(80); u.click('[data-i="4"]'); await u.wait(950); } },
    { t:'次へ進んだ', note:'左右の矢印キーや、横へはらう動きでも進めます。最後の作品では「次の作品」が薄くなります。', do:async (u) => { await u.wait(80); u.click('[data-i="6"]'); await u.wait(500); u.click('.next2'); await u.wait(750); } },
    { t:'取り置いた', note:'いつまで取り置くかを出し、やめることもできます。', do:async (u) => { await u.wait(80); u.click('[data-i="1"]'); await u.wait(900); u.click('.hold2'); } },
    { t:'読み込めない', note:'写真が無くても、寸法と説明は読めて、取り置きも頼めます。', do:async (u) => { u.root.dataset.net = 'off'; await u.wait(80); u.click('[data-i="6"]'); await u.wait(600); delete u.root.dataset.net; } },
    { t:'一覧へ戻った', note:'いま見ていた作品の場所へ縮んで戻ります。取り置きを頼んだ作品には「取り置き中」と出ます。', do:async (u) => { await u.wait(80); u.click('[data-i="1"]'); await u.wait(600); u.click('.next2'); await u.wait(400); u.click('.hold2'); await u.wait(450); u.click('.shut'); await u.wait(500); } },
  ],
  from:[['motion-3d/space', '額の中へ：絵だと思った部屋に、入っていく', '見たい1枚へカメラが近づき、まわりは大きくなりながら外へ流れて消える']],
  recipe:[['大きくなる・戻る', '0.42秒、cubic-bezier(.22, .85, .25, 1)'], ['まわりの一覧', '選んだ写真を中心に1.4倍になりながら、0.12秒で消える'], ['説明', '0.14秒おくれて、0.2秒で出る'], ['前後', '0.26秒。進む側から36px動いて入る'], ['細かい写真', '読めたら0.25秒で重ねて替える'], ['せまい幅の写真', '説明は中身の高さ。余りは全部写真へ'], ['はらう長さ', '横へ48px以上で次へ']],
  reduce:'大きくなる途中と、一覧が近づく動きを省きます。写真と説明がすぐ入れかわり、戻る場所は同じです。',
  prompt:`焼きものの作品一覧から、写真を大きくして見る画面を作ってください。HTML・CSS・JavaScriptだけで作ります。
【動き】一覧の写真を押すと、その写真が一覧の場所から0.42秒で大きくなり、左の枠に収まる。同時に、一覧は1.4倍へ広がりながら0.12秒で消える。閉じると、いま見ている作品の場所へ縮んで戻る。
【中身】題は「一月の窯出し」。「1月24日（日）に窯から出した8点です。どれも1点だけなので、気に入った物は取り置きを頼んでください。」。大きく見る時は、寸法と説明を付ける。
・灰青の飯碗 4,800円。口 12.6cm／高さ 6.2cm。高台のきわで釉を止め、土の色を残しました。手にのせると、指がちょうど土に当たります。
・鉄黒の湯のみ 3,600円。口 7.4cm／高さ 8.6cm。黒い釉の口もとだけが、うすくなって茶色に見えます。ゆっくり冷ました日の色です。
・白い徳利 7,200円。胴 9.0cm／高さ 14.5cm。二合入ります。首を細くして、注ぎ終わりのしずくが口へ戻るようにしました。
・藍の平皿 6,500円。直径 21.0cm／高さ 3.4cm。ふちだけ釉が流れて、うすい輪になりました。焼き魚が1尾のる大きさです。
・緑釉の花入れ 9,800円。胴 8.2cm／高さ 19.8cm。1輪だけ挿す形です。緑の釉が肩から流れ、途中で止まった所が濃く残りました。
・ふた付きの塩つぼ 8,400円。胴 10.4cm／高さ 11.0cm。ふたの裏と口には釉をかけていません。しめった日は、土が水気を吸います。
・灰かぶりの大鉢 15,000円。口 24.0cm／高さ 9.6cm。火の通り道に置いたので、片側に薪の灰がかかりました。
・雪色のぐい呑み 2,800円。口 6.0cm／高さ 4.2cm。厚くかけた白い釉が、ちぢれて小さな粒になりました。持つと少しざらりとします。
【写真】小さい写真と大きい写真を用意する。まだ無い時は、canvasで、ろくろの形に光を当てて描く（釉のむら、ふちの厚み、窓の映りこみ、床の影）。光はどれも左上の手前から。細かい写真が読めるまでは、小さい写真を大きくして見せる。
【前後】「一覧へ戻る」「前の作品」「次の作品」のボタン、左右の矢印キー、横へ48px以上はらう動きで進む。「3 / 8」と書き、はしでは止まる。
【状態】写真が読めない時は、枠の中に「写真を読み込めませんでした。」と「もう一度読み込む」を出す。「取り置きを頼む」を押すと「1月31日（日）まで取り置きます。」と出し、ボタンを「取り置きをやめる」に替える。やめたら「取り置きをやめました。」。押した後の焦点は知らせの文へ移し、Enter を続けて押しても反対の役目が動かないようにする。頼んだ作品は、一覧にも「取り置き中」と書く。
【使いやすさ】開いている間は一覧を inert にし、Tabキーは見る画面の中で回す。Escキーで閉じ、その作品のボタンに焦点を戻す。押した結果が画面の外に出る時は、見える所まで送る。入れかわって0.4秒は、同じ場所を続けて押した2回目と、Enterの押しっぱなしだけを止める。
【見た目】一覧は明るい灰色（#e3e5e4）に4列、見る画面は墨色（#1b1e1f）。スマホは2列。見る画面は写真を上、説明を下に置く。説明は中身の高さにして、余りを全部写真へ回す（高さ640pxの画面で220px以上）。低い画面でも下のボタンが切れないようにする。
【動きを減らす設定】途中を省き、すぐ切りかえる。`,
});

IT.drop = US.item({
  cls:'ud-drop', name:'近づくと紙が持ち上がるファイルの受け取り枠', en:'File drop zone with lift', tags:['ファイル', 'ドラッグ', '送信'],
  desc:'印刷会社に、両面チラシのPDFを渡す画面です。<b>ファイルを近づけると、その下の紙だけが机から持ち上がり、影が離れます。</b>「放すとここに入る」場所が、放す前に分かります。写真など受け取れない物を近づけた時は、紙は持ち上がらず、理由がすぐ出ます。おもてとうらの2つを、一度に落とすこともできます。紙を押せばファイルを選べるので、スマホでもキーボードでも同じに使えます。',
  html:`
    <div class="page">
      <div class="table">
        <div class="desk">
          <div class="slot" data-k="front"><i class="cast"></i>
            <button type="button" class="sheet"><span class="mark"></span><span class="side">おもて</span>
              <svg class="art" viewBox="0 0 100 141" aria-hidden="true"><path class="c" d="M0 0h100v62H0z"/><circle cx="72" cy="34" r="17" fill="#fff"/><path d="M10 76h62M10 86h44" stroke="#15191c" stroke-width="5"/><path d="M10 101h80M10 108h80M10 115h56" stroke="#8b969d" stroke-width="2"/><path class="c" d="M10 124h34v9H10z"/></svg></button></div>
          <div class="slot" data-k="back"><i class="cast"></i>
            <button type="button" class="sheet"><span class="mark"></span><span class="side">うら</span>
              <svg class="art" viewBox="0 0 100 141" aria-hidden="true"><path d="M10 13h50" stroke="#15191c" stroke-width="5"/><path d="M10 26h80M10 38h80M10 50h80M10 62h80" stroke="#8b969d" stroke-width="1.5"/><path d="M10 32h30M10 44h36M10 56h26" stroke="#5b666d" stroke-width="3"/>
                <path d="M10 74h80v44H10z" fill="#dfe6ea"/><path d="M10 98h80M58 74v44" stroke="#fff" stroke-width="5"/><circle class="c" cx="38" cy="88" r="5"/><path class="c" d="M10 126h80v7H10z"/></svg></button></div>
        </div>
        <p class="hintline" role="status"></p>
        <input type="file" accept="application/pdf,.pdf" tabindex="-1" aria-label="PDFを選ぶ" hidden>
      </div>
      <div class="job">
        <h3>両面チラシの入稿</h3>
        <p class="spec">A4　2,000枚　2月3日（水）発送<b>18,400円</b></p>
        <ul></ul>
        <p class="why" role="status"></p>
        <button type="button" class="submit"></button>
      </div>
    </div>`,
  css:`
    .ud-drop{
      text-wrap:pretty; word-break:auto-phrase;      /* 言葉の途中や、1字だけ残る所で折り返さない */
      --main:#00739a;        /* 会社の色（藍のインキ） */
      --ink:#15191c; --sub:#535e65; --line:#c3cbd0; --table:#cfd6da; --bad:#b4123f; --focus:#0f62fe;
      --up:64px;             /* 近づいた時に持ち上がる高さ */
      --t:.26s; --ease:cubic-bezier(.2, .9, .25, 1);
      color:var(--ink); background:#fff;
    }
    .ud-drop .page{ display:grid; grid-template-columns:minmax(0, 1.25fr) minmax(300px, 1fr); min-height:470px; }
    .ud-drop .table{ display:grid; grid-template-rows:1fr auto; background:var(--table); perspective:900px; overflow:hidden; }
    /* 机の面を52度たおし、その上で紙を持ち上げる。影は机に残るので、離れた高さが分かる */
    .ud-drop .desk{ display:flex; justify-content:center; align-items:center; gap:44px; transform-style:preserve-3d; transform:translateY(16px) rotateX(48deg); }
    .ud-drop .slot{ position:relative; width:min(190px, 34cqi); aspect-ratio:1 / 1.414; transform-style:preserve-3d; } .ud-drop .slot:first-child{ rotate:-3deg; } .ud-drop .slot:last-child{ rotate:2.5deg; }
    .ud-drop .cast{ position:absolute; inset:1px; background:#1d3038; opacity:.42; filter:blur(3px); transform:translate(2px, 3px); transition:transform var(--t) var(--ease), opacity var(--t), filter var(--t); }
    .ud-drop .sheet{ position:absolute; inset:0; padding:0; border:0; border-radius:1px; background:#fff; color:var(--ink); cursor:pointer; transform-origin:50% 100%; transform:translateZ(1px); transition:transform var(--t) var(--ease); }
    .ud-drop .sheet:not([aria-disabled]):hover{ transform:translateZ(10px); } .ud-drop .slot:has(.sheet:not([aria-disabled]):hover) .cast{ transform:translate(6px, 8px); filter:blur(6px); }
    .ud-drop .sheet[aria-disabled]{ cursor:default; }
    .ud-drop .up .sheet{ transform:translateZ(var(--up)) rotateX(-14deg); } .ud-drop .up .cast{ transform:translate(26px, 30px) scale(1.03); opacity:.24; filter:blur(15px); }
    .ud-drop .refuse .sheet{ transform:translateZ(1px); background:#dfe4e7; box-shadow:none; } .ud-drop .refuse .side{ color:#56626a; font-weight:400; }      /* 受け取れない時は、紙を机にとけるほど薄くする。理由は下の赤い字で */
    /* 断ち切りの印（トンボ） */
    .ud-drop .mark{ position:absolute; inset:9px;
      background:linear-gradient(var(--ink), var(--ink)) 0 12px / 12px 1px, linear-gradient(var(--ink), var(--ink)) 12px 0 / 1px 12px,
        linear-gradient(var(--ink), var(--ink)) 100% 12px / 12px 1px, linear-gradient(var(--ink), var(--ink)) calc(100% - 12px) 0 / 1px 12px,
        linear-gradient(var(--ink), var(--ink)) 0 calc(100% - 12px) / 12px 1px, linear-gradient(var(--ink), var(--ink)) 12px 100% / 1px 12px,
        linear-gradient(var(--ink), var(--ink)) 100% calc(100% - 12px) / 12px 1px, linear-gradient(var(--ink), var(--ink)) calc(100% - 12px) 100% / 1px 12px; background-repeat:no-repeat; }
    .ud-drop .side{ position:absolute; inset:0; display:grid; place-items:center; font-size:26px; font-weight:700; letter-spacing:.08em; }
    .ud-drop .art{ position:absolute; inset:0; width:100%; height:100%; display:none; background:#fff; } .ud-drop .art .c{ fill:var(--main); } .ud-drop .has .art{ display:block; }
    .ud-drop .has .side{ inset:auto auto 8px 8px; padding:0 6px; background:var(--ink); color:#fff; font-size:14px; letter-spacing:0; }
    .ud-drop .hintline{ margin:0; padding:0 28px 24px; min-height:5.4em; font-size:15px; line-height:1.7; text-align:center; } .ud-drop .hintline b{ display:block; font-size:18px; } .ud-drop .hintline.bad b{ color:var(--bad); }
    .ud-drop .job{ display:flex; flex-direction:column; padding:28px 32px; } .ud-drop h3{ margin:0; font-size:22px; line-height:1.4; }
    .ud-drop .spec{ display:flex; flex-wrap:wrap; justify-content:space-between; margin:4px 0 20px; font-size:14px; color:var(--sub); }
    .ud-drop .spec b{ color:var(--ink); font-size:16px; font-variant-numeric:tabular-nums; }
    .ud-drop ul{ list-style:none; margin:0; padding:0; border-top:2px solid var(--ink); }
    .ud-drop li{ position:relative; display:grid; grid-template-columns:64px minmax(0, 1fr) auto; align-items:center; gap:0 8px; min-height:76px; padding:8px 0; border-bottom:1px solid var(--line); font-size:14px; line-height:1.55; }
    .ud-drop li > b{ font-size:15px; } .ud-drop li strong{ display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; font-size:15px; font-weight:600; overflow-wrap:anywhere; }      /* 長い名前は2行まで */ .ud-drop li span{ color:var(--sub); font-variant-numeric:tabular-nums; }
    .ud-drop li i{ position:absolute; left:0; right:0; bottom:-2px; height:3px; background:var(--main); transform-origin:left; transform:scaleX(0); }
    .ud-drop li button{ min-width:44px; min-height:44px; padding:0 8px; margin-right:-8px; border:0; background:none; color:var(--main); font-size:14px; font-weight:700; text-decoration:underline; text-underline-offset:4px; cursor:pointer; }
    .ud-drop .why{ margin:auto 0 12px; padding-top:20px; box-sizing:border-box; min-height:calc(3.4em + 20px); font-size:14px; line-height:1.7; }
    .ud-drop .submit{ min-height:52px; border:1px solid var(--main); border-radius:2px; background:var(--main); color:#fff; font-size:16px; font-weight:700; cursor:pointer; }
    .ud-drop .submit:hover{ background:#005a79; } .ud-drop .submit[aria-disabled=true]{ background:#e4e8ea; border-color:#e4e8ea; color:#57626a; cursor:default; }
    .ud-drop .submit.undo2{ background:#fff; color:var(--main); }
    .ud-drop .why:focus{ outline:none !important; } .ud-drop button:focus-visible{ outline:3px solid var(--focus); outline-offset:3px; }
    @container (max-width:760px){
      .ud-drop .page{ grid-template-columns:minmax(0, 1fr); } .ud-drop .table{ grid-template-rows:auto auto; } .ud-drop .desk{ --up:44px; gap:24px; margin:clamp(28px, 6.4cqi, 48px) 0 4px; } .ud-drop .hintline{ box-sizing:content-box; min-height:5.5em; padding:0 16px 16px; }      /* 2行の文でも、下のボタンが動かない高さ */
      .ud-drop .job{ padding:24px 16px; } .ud-drop .side{ font-size:22px; } .ud-drop li{ grid-template-columns:48px minmax(0, 1fr) auto; }
    }
    @media (prefers-reduced-motion:reduce){ .ud-drop{ --t:.01s; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), table = $('.table'), hint = $('.hintline'), pick = $('input'), submit = $('.submit'), LIMIT = 20e6, SIDE = { front:'おもて', back:'うら' }, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const files = { front:null, back:null }, gone = { front:null, back:null }, slot = (k) => $(`.slot[data-k=${k}]`);      // gone は、はずした物。「戻す」で使う
    const mb = (n) => n < 1e5 ? Math.max(1, Math.round(n / 1e3)) + 'KB' : (n / 1e6).toFixed(1) + 'MB'; let asked = 'front', sent = false;
    // 続けて押した2回目は受けない（「はずす」が「戻す」に、「入稿する」が「取り消す」に、同じ場所で入れかわるため）
    const last = {}, turns = {}, again = (k) => { const t = performance.now(), hit = t - (last[k] ?? -999) < 400; if (!hit) last[k] = t; return hit; };
    let fade = 0; const say = (b, s = '', bad) => { clearTimeout(fade); hint.className = 'hintline' + (bad ? ' bad' : ''); hint.replaceChildren(Object.assign(document.createElement('b'), { textContent:b }), s); };
    const short = (s) => s.length > 30 ? s.slice(0, 18) + '…' + s.slice(-10) : s;      // 知らせの文では、長い名前のまん中を略す。終わりの「うら.pdf」は残す
    const full = () => Object.values(files).every((x) => x && !x.up);
    const rest = () => sent ? say('入稿ずみです', '紙を替える時は、先に「入稿を取り消す」を押してください。') : full() ? say('2枚ともそろいました', '紙を押すと、別のPDFに替えられます。') : say('PDFを紙の上へ落とす', '紙を押して選べます。1つ20MBまで。');

    /* ---- 右の一覧 ---- */
    function paint(){
      const had = $('ul').contains(document.activeElement) && document.activeElement.closest('li').dataset.k;      // 作り直しても、焦点は同じ行に残す
      $('ul').replaceChildren(...Object.keys(SIDE).map((k) => {
        const f = files[k], g = gone[k], li = document.createElement('li'); li.dataset.k = k; li.innerHTML = '<b></b><div><strong></strong><span></span></div><button type="button"></button><i></i>';
        li.querySelector('b').textContent = SIDE[k]; li.querySelector('strong').textContent = f ? f.name : 'まだありません'; li.querySelector('strong').title = f ? f.name : ''; li.querySelector('span').textContent = !f ? (g ? `${short(g.name)} をはずしました` : 'PDF、A4、塗り足し3mm') : f.up ? `送っています　${mb(f.size)}` : `届きました　${mb(f.size)}`;
        const b = li.querySelector('button'); b.textContent = !f ? (g ? '戻す' : '選ぶ') : f.up ? 'やめる' : 'はずす'; b.setAttribute('aria-label', `${SIDE[k]}のPDFを${b.textContent}`); b.hidden = sent; b.addEventListener('click', () => { if (!again(k)) f ? take(k) : g ? undo(k) : ask(k); }); return li;
      })); if (had && !sent) focusRow(had);
      for (const k in SIDE){ const p = slot(k).querySelector('.sheet'), f = files[k]; slot(k).classList.toggle('has', !!f); p.toggleAttribute('aria-disabled', sent); if (sent) p.setAttribute('aria-disabled', 'true');
        p.setAttribute('aria-label', !f ? `${SIDE[k]}のPDFを選ぶ` : `${SIDE[k]}：${f.name}。` + (sent ? '入稿ずみ' : '押すと別のPDFに替えられます')); }
      const lack = Object.keys(SIDE).filter((k) => !files[k] || files[k].up); submit.className = 'submit' + (sent ? ' undo2' : ''); submit.setAttribute('aria-disabled', String(!sent && lack.length > 0)); submit.textContent = sent ? '入稿を取り消す' : 'この2つで入稿する';
      $('.why').textContent = sent ? '入稿を受け付けました。1月29日（金）までに、刷る前の確かめの絵を送ります。' : lack.length ? `${lack.map((k) => SIDE[k]).join('と')}のPDFがそろうと、入稿できます。` : 'おもてとうらがそろいました。';
    }
    const ask = (k) => { if (sent) return rest(); asked = k; pick.value = ''; pick.click(); }, focusRow = (k) => $(`li[data-k=${k}] button`).focus({ preventScroll:true });
    function take(k){ const f = files[k]; if (f.run) f.run.cancel(); files[k] = f.up ? f.was : null; gone[k] = f.up ? f.off : f; paint(); f.up && f.was ? say('送るのをやめました', `前の ${short(f.was.name)} のままです。`) : rest(); focusRow(k); }
    function undo(k){ files[k] = gone[k]; gone[k] = null; paint(); say(`「${SIDE[k]}」に戻しました`, short(files[k].name)); focusRow(k); }

    /* ---- 受け取る。at は落とした場所（無ければ、上から置く） ---- */
    async function wrong(f){      // 受け取れない時だけ、[見出し, 直し方] を返す
      const dot = f.name.lastIndexOf('.'), kind = dot > 0 ? f.name.slice(dot + 1).toUpperCase() : '';
      if (kind !== 'PDF') return [`${/^\w{1,5}$/.test(kind) ? kind : 'この種類'}は受け取れません`, 'PDFに書き出してから、もう一度落としてください。'];
      if (f.size > LIMIT) return [mb(f.size) === '20.0MB' ? '20MBを少しこえています' : `${mb(f.size)}は大きすぎます`, '20MBまでです。写真の細かさを350dpiにすると、小さくなります。'];
      if (!(await f.slice(0, 5).text()).startsWith('%PDF')) return ['PDFとして開けません', 'ファイルがこわれているか、名前だけがPDFです。書き出し直してください。'];
    }
    async function putAll(list, k, at){
      settle(); if (list.length > 2) return say('一度に置けるのは2つまでです', 'おもてとうらのPDFを選んで、落としてください。', true);
      if (list.length < 2) return put(k, list[0], at);
      const [a, b] = list, swap = /うら|裏|back/i.test(a.name) || /おもて|表|front/i.test(b.name), ng = await put('front', swap ? b : a) || await put('back', swap ? a : b);      // 名前に「うら」とあれば、うらへ
      if (!ng) say('2つとも置きました', '逆の時は、紙を押して替えてください。');
    }
    async function put(k, f, at){      // 断った時は true を返す
      settle(); const n = turns[k] = (turns[k] || 0) + 1, ng = await wrong(f); if (n !== turns[k] || sent) return true;      // 調べている間に別の物を置いたら、後の物を使う
      if (ng){ say(...ng, true); toView(hint); return true; }
      const old = files[k], mid = old?.up; if (old?.run) old.run.cancel();
      const me = files[k] = { name:f.name, size:f.size, up:true, was:mid ? old.was : old, off:mid ? old.off : gone[k] }; gone[k] = null; paint();      // was と off は、「やめる」を押した時に戻す、前のPDFとはずした物
      land(k, at); say(`「${SIDE[k]}」に置きました`, short(f.name));
      // ここを、自分のサーバーへ送る処理に替える（この見本では1.6秒で届いたことにする）
      me.run = $(`li[data-k=${k}] i`).animate([{ transform:'scaleX(0)' }, { transform:'scaleX(1)' }], { duration:1600, easing:'linear' });
      me.run.onfinish = () => { if (files[k] !== me) return; me.up = false; me.run = null; paint(); if (full()) rest(); };
    }
    function land(k, at){      // 落とした場所から、机の上の紙へおりて、影がくっつく
      if (calm) return; const s = slot(k), r = s.getBoundingClientRect(), dx = at ? at.x - r.x - r.width / 2 : 0, dy = at ? at.y - r.y - r.height / 2 : 0, o = { duration:340, easing:'cubic-bezier(.3, .1, .25, 1)' };
      s.querySelector('.sheet').animate([{ transform:`translate(${dx}px, ${dy}px) translateZ(88px) rotateX(-24deg)` }, { transform:'translateZ(1px)' }], o);
      s.querySelector('.cast').animate([{ transform:`translate(${dx + 40}px, ${dy + 46}px)`, opacity:.12, filter:'blur(20px)' }, {}], o);
    }
    /* ---- 近づいた時 ---- */
    let depth = 0; const settle = () => { depth = 0; root.querySelectorAll('.slot').forEach((s) => s.classList.remove('up', 'refuse')); };
    const near = (e) => ['front', 'back'].map((k) => { const r = slot(k).getBoundingClientRect(); return [k, Math.abs(e.clientX - r.x - r.width / 2)]; }).sort((a, b) => a[1] - b[1])[0][0];
    table.addEventListener('dragenter', (e) => { e.preventDefault(); depth++; });
    // 断った物は、放すと drop ではなく dragleave が起きる。理由を読めるように、8秒か、次の操作まで残す
    table.addEventListener('dragleave', () => { if (--depth > 0) return; settle(); if (hint.classList.contains('bad')) fade = setTimeout(rest, 8000); else rest(); });
    table.addEventListener('dragover', (e) => {
      e.preventDefault(); if (sent){ e.dataTransfer.dropEffect = 'none'; return rest(); }
      const all = [...e.dataTransfer.items].filter((i) => i.kind === 'file'), k = near(e), type = all.map((i) => i.type).find((t) => t && t !== 'application/pdf') || '', many = all.length > 2, ok = !type && !many; e.dataTransfer.dropEffect = ok ? 'copy' : 'none';
      root.querySelectorAll('.slot').forEach((s) => { s.classList.toggle('up', ok && (all.length === 2 || s.dataset.k === k)); s.classList.toggle('refuse', !ok); });
      if (many) say('一度に置けるのは2つまでです', 'おもてとうらのPDFを選んで、持ってきてください。', true); else if (ok && all.length === 2) say('放すと、おもてとうらに1つずつ入ります'); else if (ok) say(`放すと「${SIDE[k]}」に入ります`, files[k] ? `今の ${short(files[k].name)} と入れかわります。` : ''); else say(`${(type.split('/')[1] || 'この種類').toUpperCase()}は受け取れません`, 'PDFに書き出してから、持ってきてください。', true);
    });
    table.addEventListener('drop', (e) => { e.preventDefault(); const list = [...e.dataTransfer.files]; if (list.length && !sent) putAll(list, near(e), { x:e.clientX, y:e.clientY }); else { settle(); rest(); } });
    for (const n of ['dragover', 'drop']) root.addEventListener(n, (e) => e.preventDefault());      // 枠の外に落としても、画面が切りかわらない
    root.querySelectorAll('.sheet').forEach((b) => b.addEventListener('click', () => ask(b.closest('.slot').dataset.k)));
    pick.addEventListener('change', () => { if (pick.files[0]) put(asked, pick.files[0]); });
    $('.why').tabIndex = -1;
    submit.addEventListener('click', () => { toView($('.why')); if (submit.getAttribute('aria-disabled') === 'true' || again('submit')) return; sent = !sent; gone.front = gone.back = null; paint(); if (!sent) $('.why').textContent = '入稿を取り消しました。2枚のPDFは残っています。'; sent ? say('印刷の準備を始めます') : say('入稿を取り消しました', 'PDFは残っています。替えてから、もう一度入稿できます。'); $('.why').focus({ preventScroll:true }); });      // 同じボタンが反対の役目に替わるので、焦点は知らせの文へ。Enter を続けて押しても、取り消しへ進まない
    // 続けて押した2回目が、送って動いた画面の別の所に当たっても、焦点を外さない
    let tap = { t:-999 }; root.addEventListener('mousedown', (e) => {
      if (e.timeStamp - tap.t < 400 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 24 && !e.target.closest('input, textarea')) e.preventDefault();
      else tap = { t:e.timeStamp, x:e.clientX, y:e.clientY };
    });
    // 自分で押した結果が画面の外に出る時だけ、見える所まで送る
    let real = false; for (const n of ['click', 'drop', 'change']) root.addEventListener(n, (e) => { real = e.isTrusted; }, true); const toView = (e) => { if (real) e.scrollIntoView({ block:'nearest', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); };
    root.addEventListener('keydown', (e) => { if (e.repeat && ['Enter', ' '].includes(e.key) && e.target.tagName === 'BUTTON') e.preventDefault(); });      // キーの押しっぱなしは、1回だけ数える
    rest(); paint();
    return () => { clearTimeout(fade); for (const k in files) if (files[k]?.run) files[k].run.cancel(); };
  },
  states:[
    { t:'何もない', note:'紙を押すか、パソコンのPDFを引っぱってきて、試せます。' },
    { t:'近づいた', note:'入る側の紙だけが64px持ち上がり、影が離れてぼけます。', do:async (u) => { await u.wait(80); bring(u, '春まつり_おもて.pdf', 'application/pdf', 2.4e6, 'dragover'); } },
    { t:'ちがう種類', note:'放す前に断ります。紙は持ち上がりません。理由は、放した後も8秒残ります。', do:async (u) => { await u.wait(80); bring(u, '店の写真.jpg', 'image/jpeg', 3e6, 'dragover'); } },
    { t:'置いた', note:'紙が机へおりて影がくっつき、送り始めます。「やめる」で取り消せます。', do:async (u) => { await u.wait(80); bring(u, '春まつり_おもて.pdf', 'application/pdf', 2.4e6, 'dragover'); await u.wait(300); bring(u, '春まつり_おもて.pdf', 'application/pdf', 2.4e6, 'drop'); await u.wait(500); } },
    { t:'大きすぎる', note:'今の大きさと上限、小さくする方法を書きます。', do:async (u) => { bring(u, '春まつり_高画質.pdf', 'application/pdf', 21.6e6, 'drop'); await u.wait(150); } },
    { t:'2枚そろった', note:'そろうまで押せなかった「入稿する」が、押せるようになります。', do:async (u) => { bring(u, '春まつり_おもて.pdf', 'application/pdf', 2.4e6, 'drop'); await u.wait(120); bring(u, '春まつり_うら.pdf', 'application/pdf', 1.1e6, 'drop', '[data-k=back]'); await u.wait(1900); } },
    { t:'入稿した', note:'次に何が届くかと、日にちを書きます。', do:async (u) => { bring(u, '春まつり_おもて.pdf', 'application/pdf', 2.4e6, 'drop'); await u.wait(120); bring(u, '春まつり_うら.pdf', 'application/pdf', 1.1e6, 'drop', '[data-k=back]'); await u.wait(1900); u.click('.submit'); } },
  ],
  from:[['motion-3d/space', 'らせん階段：はずむボールを、真上から追いかける', '離れると影がずれて薄くなり、着くと影がくっつくので、高さが分かる'], ['motion-3d/ui', '3辺がはがれて並ぶ箱', '決める前に、それで合うかを見せる']],
  recipe:[['机のかたむき', '48度（perspective 900px）'], ['持ち上がる高さ', '64px（スマホ44px）。手前を14度起こす'], ['持ち上がる速さ', '0.26秒、cubic-bezier(.2, .9, .25, 1)'], ['影', '置いた時は2px・ぼけ3px・濃さ42%。持ち上がると26px・ぼけ15px・24%'], ['置く動き', '88pxの高さから0.34秒'], ['受け取れない時', '紙を #dfe4e7 にして影を消し、下に赤い字で理由'], ['送る時間', '1.6秒（見本の値）'], ['大きさの上限', '1つ20MB']],
  reduce:'持ち上がる途中と、おりる動きを省きます。持ち上がった形と影は出るので、どちらに入るかは分かります。',
  prompt:`印刷会社の入稿画面に、PDFを落とす枠を作ってください。HTML・CSS・JavaScriptだけで作ります。
【形】48度たおした机（perspective 900px）の上に、断ち切りの印が付いたA4の紙を2枚、「おもて」「うら」と書いて並べる。右に注文の内容と、2つのファイルの一覧を置く。
【動き】ファイルを近づけると、近い方の紙だけが0.26秒で64px持ち上がり、机の影が離れてぼける。放すと0.34秒で机におりて、影がくっつく。2つ同時なら、おもてとうらに1つずつ入れる（名前に「うら」とある方をうらへ）。
【中身】
・注文：両面チラシの入稿。A4、2,000枚、2月3日（水）発送、18,400円
・受け取る物：PDF、A4、塗り足し3mm、1つ20MBまで
・紙の下の文：はじめは「PDFを紙の上へ落とす」「紙を押して選べます。」。2つ持ってきたら「放すと、おもてとうらに1つずつ入ります」、1つなら「放すと『おもて』に入ります」（入っている時は「今の〇〇と入れかわります。」）。置いたら「『おもて』に置きました」、2つなら「2つとも置きました」「逆の時は、紙を押して替えてください。」。そろったら「2枚ともそろいました」「紙を押すと、別のPDFに替えられます。」。やめたら「送るのをやめました」
・一覧の行：「まだありません」と「選ぶ」、「送っています」と「やめる」、「届きました」と「はずす」、「〇〇をはずしました」と「戻す」
・ボタン「この2つで入稿する」の上：「おもてとうらのPDFがそろうと、入稿できます。」、そろったら「おもてとうらがそろいました。」
・入稿した後：「入稿を受け付けました。1月29日（金）までに、刷る前の確かめの絵を送ります。」と「入稿を取り消す」。紙を押したら「入稿ずみです。紙を替える時は、先に『入稿を取り消す』を押してください。」。取り消したら「入稿を取り消しました。2枚のPDFは残っています。替えてから、もう一度入稿できます。」
【状態】
・PDFでない物と3つ以上は、放す前に、紙を持ち上げず、机にとけるほど薄くして断る。理由は紙の下に赤で書き、放した後も8秒か次の操作まで残す
・断る文：「JPEGは受け取れません。PDFに書き出してから、もう一度落としてください。」「一度に置けるのは2つまでです。おもてとうらのPDFを選んで、落としてください。」「34.0MBは大きすぎます。20MBまでです。写真の細かさを350dpiにすると、小さくなります。」「PDFとして開けません。ファイルがこわれているか、名前だけがPDFです。書き出し直してください。」
・送っている間は一覧に細い進みの線を出し、「やめる」で前の状態に戻す
・届いた後は「はずす」で外せて、「戻す」で元に戻せる
・2枚そろうまで「入稿する」は押せず、足りない側を書く。入稿した後は取り消せて、PDFは残す
・長いファイル名は、2行で省略する
【使いやすさ】紙は本物のボタンにし、押すとファイルを選べる。枠の外に落としても、画面が切りかわらない。押した結果が画面の外に出る時は、見える所まで送る。続けて押した2回目（0.4秒以内）と、Enterの押しっぱなしは受けない。入稿と取り消しの後、焦点はボタンの上の文へ移し、Enter を続けて押しても反対の役目が動かないようにする。
【見た目】机は青みの灰色（#cfd6da）、強い色は藍（#00739a）だけ。角は丸めない。スマホでは紙を上、一覧を下にする。
【動きを減らす設定】途中を省き、持ち上がった形だけ見せる。`,
});

IT.floor = US.item({
  cls:'ud-hall', name:'建物の階から選ぶ会議室の予約', en:'Floor and room picker', tags:['予約', '見取り図', '選択'],
  desc:'市の交流館の、部屋を借りる画面です。<b>階を選ぶと、その階の床が建物から手前へすべり出て、同じ形の見取り図が右に起き上がります。</b>「どの階の、どのあたりの部屋か」が、当日に迷わない形で頭に残ります。満室の部屋を押すと、次に空いている時間を教え、その場で替えられます。部屋はいくつでも借りられ、予約はいつも見取り図の下に並びます。',
  html:`
    <div class="page">
      <div class="pickers">
        <h3>部屋を借りる</h3><p class="when">2月10日（水）</p>
        <fieldset class="time"><legend>時間</legend></fieldset>
        <fieldset class="levels"><legend>階</legend><div class="rowsF"></div><div class="tower" aria-hidden="true"></div></fieldset>
        <p class="near" aria-hidden="true"></p>
      </div>
      <div class="floor">
        <h4 aria-live="polite"></h4>
        <div class="space"><div class="plan" role="group" aria-label="見取り図"></div></div>
        <div class="deal"><p role="status"></p><div class="acts"><button type="button" class="alt2" hidden></button><button type="button" class="book">予約を申し込む</button></div></div>
        <div class="held"></div>
      </div>
    </div>`,
  css:`
    .ud-hall{
      text-wrap:pretty; word-break:auto-phrase;      /* 言葉の途中や、1字だけ残る所で折り返さない */
      --ink:#14181c; --sub:#50585f; --wall:#14181c;
      --pick:#ffd21f;        /* 選んだ所。画面でこの色はここだけ */
      --full:#dfe3e6;        /* 満室の床 */
      --bad:#b00020; --focus:#0050c8;
      --rowh:52px;           /* 1階ぶんの高さ。左の行と、右の床がそろう */
      --out:48px;            /* すべり出る長さ */
      --t:.4s; --ease:cubic-bezier(.2, .8, .2, 1);
      color:var(--ink); background:#fff; font-family:"BIZ UDPGothic", system-ui, sans-serif;
    }
    .ud-hall .page{ display:grid; grid-template-columns:minmax(0, 424px) minmax(0, 1fr); } .ud-hall .pickers{ padding:28px 0 60px 32px; border-right:2px solid var(--ink); } .ud-hall .floor{ display:flex; flex-direction:column; padding:28px 32px 24px; }
    .ud-hall h3{ display:inline; font-size:22px; line-height:1.4; } .ud-hall .when{ display:inline; margin:0 0 0 14px; font-size:16px; } .ud-hall h4{ margin:0 0 14px; font-size:20px; line-height:1.5; }
    .ud-hall fieldset{ margin:0; padding:0; border:0; min-width:0; } .ud-hall legend{ padding:0; font-size:14px; color:var(--sub); }
    .ud-hall .time{ display:flex; margin:16px 32px 18px 0; } .ud-hall .time legend{ margin-bottom:4px; }
    .ud-hall .time label{ position:relative; flex:1; margin-right:-2px; padding:6px 4px; border:2px solid var(--ink); font-size:15px; line-height:1.4; text-align:center; cursor:pointer; }
    .ud-hall .time label:has(:checked){ background:var(--ink); color:#fff; } .ud-hall .time small{ display:block; font-size:12px; }
    .ud-hall .near{ display:none; margin:56px 0 0; font-size:14px; line-height:1.6; }      /* 1列の幅で、見取り図が下へ離れる時だけ出す */
    .ud-hall label input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; } .ud-hall label:has(:focus-visible){ outline:3px solid var(--focus); outline-offset:2px; z-index:3; }
    .ud-hall .levels{ position:relative; }
    .ud-hall .rowsF label{ position:relative; display:flex; flex-direction:column; justify-content:center; width:168px; height:var(--rowh); padding:0 12px; border-bottom:1px solid #aeb6bc; line-height:1.4; cursor:pointer; }
    .ud-hall .rowsF b{ font-size:16px; } .ud-hall .rowsF span{ font-size:13px; color:var(--sub); } .ud-hall .rowsF label:hover{ background:#f1f3f4; }
    .ud-hall .rowsF label:has(:checked){ background:var(--pick); border-color:var(--ink); } .ud-hall .rowsF :checked ~ span{ color:var(--ink); }
    /* 建物。床を1枚ずつ、同じ向きにたおして重ねる（遠近を付けない図なので、何階でも同じ大きさ） */
    .ud-hall .tower{ position:absolute; left:168px; right:0; top:22px; bottom:0; }
    .ud-hall .plate{ position:absolute; left:50%; width:158px; height:104px; margin:-66px 0 0 -72px; background:#fff; outline:2px solid var(--wall); transform-style:preserve-3d; transform:rotateX(58deg) rotateZ(-36deg); transition:transform var(--t) var(--ease), background-color .2s; cursor:pointer; }
    .ud-hall .plate::before, .ud-hall .plate::after{ content:""; position:absolute; background:#6c757c; outline:2px solid var(--wall); }
    .ud-hall .plate::before{ left:0; right:0; top:100%; height:11px; transform-origin:0 0; transform:rotateX(-90deg); }
    .ud-hall .plate::after{ top:0; bottom:0; left:0; width:11px; transform-origin:0 0; transform:rotateY(90deg); background:#3c444a; }
    .ud-hall .plate.picked{ background:var(--pick); transform:rotateX(58deg) rotateZ(-36deg) translateY(var(--out)); } .ud-hall .plate:hover{ background-color:#f1f3f4; } .ud-hall .plate.picked:hover{ background-color:var(--pick); }
    .ud-hall .plate i{ position:absolute; outline:1.5px solid var(--wall); } .ud-hall .plate i.full{ background:repeating-linear-gradient(45deg, #8d979e 0 2px, transparent 2px 6px); } .ud-hall .plate i.me{ background:var(--ink); }
    /* 見取り図。すべり出た床が起き上がる */
    .ud-hall .space{ perspective:1100px; scroll-margin:12px 0 20px; } .ud-hall .plan{ position:relative; height:280px; outline:3px solid var(--wall); background:#fff; } .ud-hall .plan.rise{ animation:ud-hall-rise .45s var(--ease); }
    @keyframes ud-hall-rise{ from{ opacity:.2; background:var(--pick); transform:translate(var(--fx), var(--fy)) rotateX(58deg) rotateZ(-36deg) scale(var(--fs)); } 25%{ opacity:1; } }      /* 選んだ床の場所と大きさから始める。値はJSで測る */
    .ud-hall .held{ margin:16px 0 0; font-size:15px; line-height:1.5; } .ud-hall .held:empty{ display:none; } .ud-hall .held ul{ list-style:none; margin:4px 0 0; padding:0; border-top:1px solid var(--wall); }
    .ud-hall .held li{ display:flex; align-items:center; justify-content:space-between; gap:12px; min-height:44px; border-bottom:1px solid var(--full); font-variant-numeric:tabular-nums; }
    .ud-hall .held button{ min-height:44px; padding:0 8px; margin-right:-8px; border:0; background:none; color:var(--ink); font-size:14px; font-weight:700; white-space:nowrap; text-decoration:underline; text-underline-offset:4px; cursor:pointer; } .ud-hall .held button:hover{ background:#fff6cf; }
    .ud-hall .rm{ position:absolute; display:flex; flex-direction:column; justify-content:space-between; align-items:flex-start; padding:12px 14px; border:0; outline:2px solid var(--wall); outline-offset:-1px; background:#fff; color:inherit; text-align:left; font-size:14px; line-height:1.5; cursor:pointer; overflow:hidden; }
    .ud-hall .rm b{ display:block; font-size:16px; } .ud-hall .rm em{ font-style:normal; font-weight:700; } .ud-hall .rm:hover{ background:#fff6cf; }
    .ud-hall .rm.full{ background:repeating-linear-gradient(45deg, #cdd3d7 0 1.5px, transparent 1.5px 9px), var(--full); color:#3c444a; }
    .ud-hall .rm.full :is(b, span, em){ background:inherit; background-image:none; } .ud-hall .rm[aria-pressed=true]{ background-color:var(--pick); color:var(--ink); }
    .ud-hall .rm.full[aria-pressed=true]{ background-image:repeating-linear-gradient(45deg, #b89300 0 1.5px, transparent 1.5px 9px); } .ud-hall .rm i{ font-style:normal; display:inline-block; white-space:nowrap; } .ud-hall .rm i:first-of-type{ margin-right:8px; }
    .ud-hall .rm.me{ background:var(--ink); color:#fff; } .ud-hall .pub{ position:absolute; display:grid; place-items:center; outline:2px solid var(--wall); outline-offset:-1px; background:#fff; font-size:14px; color:var(--sub); }
    .ud-hall .deal{ display:flex; align-items:center; gap:12px 20px; padding-top:18px; min-height:84px; } .ud-hall .deal p{ flex:1; margin:0; font-size:15px; line-height:1.6; }
    .ud-hall .deal p b{ display:block; font-size:17px; } .ud-hall .deal.err p b{ color:var(--bad); } .ud-hall .acts{ display:flex; gap:8px; }
    .ud-hall .deal button{ min-height:52px; padding:0 20px; border:2px solid var(--ink); border-radius:0; background:var(--ink); color:#fff; font-size:16px; font-weight:700; white-space:nowrap; cursor:pointer; }
    .ud-hall .deal button:hover{ background:#3c444a; } .ud-hall .deal .book[aria-disabled=true]{ background:#e6e9eb; border-color:#e6e9eb; color:#555e65; cursor:default; }
    .ud-hall[data-busy] :is(.time, .rowsF, .rm){ cursor:progress; } .ud-hall[data-busy] :is(.time, .rowsF) label:not(:has(:checked)), .ud-hall[data-busy] .rm:not([aria-pressed=true]){ opacity:.45; }
    .ud-hall .deal p:focus{ outline:none !important; }
    .ud-hall .deal .book.back2{ background:#fff; color:var(--ink); }
    .ud-hall button:focus-visible{ outline:3px solid var(--focus); outline-offset:2px; } .ud-hall .rm:focus-visible{ outline-offset:-5px; z-index:2; } .ud-hall [hidden]{ display:none; }
    @container (max-width:860px){ .ud-hall .page{ grid-template-columns:minmax(0, 1fr); } .ud-hall .pickers{ padding:24px 24px 16px; border-right:0; border-bottom:2px solid var(--ink); } .ud-hall .near{ display:block; } .ud-hall .time{ margin-right:0; } .ud-hall .floor{ padding:20px 24px 24px; } }
    @container (max-width:480px){
      .ud-hall .pickers{ padding:20px 16px 12px; } .ud-hall .near{ margin-top:42px; } .ud-hall .floor{ padding:18px 16px 20px; } .ud-hall .rowsF label{ width:136px; padding:0 8px; } .ud-hall .rowsF span{ font-size:12px; } .ud-hall .tower{ left:136px; }
      .ud-hall .plate{ width:96px; height:64px; margin:-39px 0 0 -49px; } .ud-hall .page{ --out:20px; } .ud-hall .plan{ height:300px; } .ud-hall .rm{ padding:8px 6px; font-size:13px; }
      .ud-hall .rm b{ font-size:13px; line-height:1.4; } .ud-hall .rm i{ display:block; } .ud-hall .deal{ flex-direction:column; align-items:stretch; } .ud-hall .deal p{ flex:none; min-height:75px; } .ud-hall .acts > *{ flex:1; } .ud-hall .deal button{ padding:0 8px; font-size:15px; }
    }
    @media (prefers-reduced-motion:reduce){ .ud-hall{ --t:.01s; } .ud-hall .plan.rise{ animation:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)], SLOT = [['午前', '9〜12時'], ['午後', '13〜17時'], ['夜', '18〜21時']], yen = (n) => n.toLocaleString('ja-JP') + '円';
    // 部屋：名前、定員、1こまの料金、場所（左・上・幅・高さを％で）、満室の時間（0午前 1午後 2夜）。料金が無い所は借りられない
    const FLOOR = [
      { t:'4階', s:'ホール', r:[['ホール', 300, 18000, [0, 0, 72, 100], [1]], ['控え室1', 10, 1200, [72, 0, 28, 50], []], ['控え室2', 10, 1200, [72, 50, 28, 50], [1]]] },
      { t:'3階', s:'会議室・和室', r:[['会議室 301', 24, 2400, [0, 0, 36, 55], [1, 0]], ['会議室 302', 24, 2400, [36, 0, 36, 55], []], ['和室', 20, 2000, [72, 0, 28, 100], [2]], ['会議室 303', 12, 1500, [0, 55, 36, 45], []], ['ろうか', 0, 0, [36, 55, 36, 45]]] },
      { t:'2階', s:'会議室・工作室', r:[['工作室', 30, 3200, [0, 0, 50, 100], [0]], ['会議室 201', 16, 1800, [50, 0, 50, 50], [1]], ['会議室 202', 16, 1800, [50, 50, 50, 50], []]] },
      { t:'1階', s:'展示室・相談室', r:[['展示室', 60, 5400, [0, 0, 60, 60], [0, 1, 2]], ['相談室', 6, 800, [60, 0, 40, 60], []], ['受付と入り口', 0, 0, [0, 60, 100, 40]]] },
      { t:'地下1階', s:'音楽室', r:[['音楽室 大', 15, 2800, [0, 0, 58, 100], [1, 2]], ['音楽室 小', 6, 1600, [58, 0, 42, 100], [1]]] },
    ];
    let slot = 1, lv = 1, room = -1, mine = [], busy = false, asking = false, timer = 0, bad = '', undone = '', moved = -999, last = {}, spot = {}, auto = null, from = null;      // mine は予約した物。'階,部屋,時間' を並べる
    const full = (r, s = slot) => r[4]?.includes(s), key = (l, i) => [l, i, slot].join(), isMine = (l, i) => mine.includes(key(l, i)), nameOf = (k) => { const [l, i, s] = k.split(','); return `${FLOOR[l].t} ${FLOOR[l].r[i][0]}（${SLOT[s][0]}）`; }, pos = ([x, y, w, h]) => `left:${x}%;top:${y}%;width:${w}%;height:${h}%`;

    $('.time').insertAdjacentHTML('beforeend', SLOT.map(([a, b], i) => `<label><input type="radio" name="ud-hall-s" value="${i}"${i === slot ? ' checked' : ''}>${a}<small>${b}</small></label>`).join(''));
    $('.rowsF').innerHTML = FLOOR.map((f, i) => `<label><input type="radio" name="ud-hall-f" id="ud-hall-f${i}" value="${i}"${i === lv ? ' checked' : ''}><b>${f.t}</b><span></span></label>`).join('');
    $('.tower').innerHTML = FLOOR.map((f, i) => `<label class="plate" for="ud-hall-f${i}" style="top:calc(var(--rowh) * ${i + .5});z-index:${9 - i}">${f.r.map((r) => `<i style="${pos(r[3])}"></i>`).join('')}</label>`).join('');

    function paint(rise){
      const f = FLOOR[lv];
      FLOOR.forEach((g, l) => { const free = g.r.filter((r, i) => r[2] && !full(r) && !isMine(l, i)).length; $$('.rowsF span')[l].textContent = free ? `${g.s}　空き${free}` : `${g.s}　満室`; const p = $$('.plate')[l]; p.classList.toggle('picked', l === lv); [...p.children].forEach((e, i) => { e.className = isMine(l, i) ? 'me' : full(g.r[i]) ? 'full' : ''; }); });
      $('h4').textContent = `${f.t}の見取り図（${SLOT[slot][0]}）`; const free = f.r.filter((r, i) => r[2] && !full(r) && !isMine(lv, i)).length; $('.near').textContent = `${f.t}：${free ? '空き' + free : '満室'}（見取り図はこの下）`;
      const plan = $('.plan'), had = plan.contains(document.activeElement) ? document.activeElement.dataset.i : null;
      plan.innerHTML = f.r.map((r, i) => !r[2] ? `<div class="pub" style="${pos(r[3])}">${r[0]}</div>`
        : `<button type="button" class="rm${isMine(lv, i) ? ' me' : full(r) ? ' full' : ''}" data-i="${i}" aria-pressed="${i === room}" style="${pos(r[3])}"><span><b>${r[0]}</b><i>${r[1]}人</i><i>${yen(r[2])}</i></span>
          <em>${isMine(lv, i) ? 'あなたの予約' : full(r) ? '満室' : i === room ? '選択中' : '空き'}</em></button>`).join('');
      if (had) plan.querySelector(`[data-i="${had}"]`)?.focus({ preventScroll:true });
      $('.held').innerHTML = mine.length ? `<b>あなたの予約</b><ul>${mine.map((k) => `<li>${nameOf(k)}<button type="button" data-k="${k}" aria-label="${nameOf(k)}の予約を取り消す">取り消す</button></li>`).join('')}</ul>` : '';
      if (rise){ plan.classList.remove('rise'); const p = $$('.plate')[lv], a = p.getBoundingClientRect(), b = $('.space').getBoundingClientRect(), put = (k, v) => plan.style.setProperty(k, v);
        put('--fx', a.x + a.width / 2 - b.x - b.width / 2 + 'px'); put('--fy', a.y + a.height / 2 - b.y - b.height / 2 + 'px'); put('--fs', p.offsetWidth / plan.offsetWidth); void plan.offsetWidth; plan.classList.add('rise'); }
      deal();
    }
    // 続けて押した2回目は受けない。ボタンの役目が替わって0.4秒以内に、さっきと同じ場所を押した時だけ止める
    const soon = () => performance.now() - moved < 400, swap = () => { moved = last.target ? performance.now() : -999; spot = last; queueMicrotask(() => { auto = document.activeElement; }); };
    const twice = (e) => soon() && (e.clientX || e.clientY ? Math.hypot(e.clientX - spot.clientX, e.clientY - spot.clientY) < 24 : e.target === spot.target || e.target === auto);
    // 自分で押した結果が画面の外に出る時だけ、見える所まで送る
    const toView = (e) => { if (last.isTrusted) e.scrollIntoView({ block:'nearest', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); };
    // キーボードには場所が無いので、焦点が自動で移った先（auto）への Enter だけを2回目とみなす。押しっぱなしも受けない
    root.addEventListener('keydown', (e) => {
      if (!e.repeat) from = e.target; if (!['Enter', ' '].includes(e.key)) moved = -999;
      else if (e.repeat ? e.target !== from || e.target.tagName === 'BUTTON' : soon() && e.target === auto) e.preventDefault();
    }, true);
    const shut = (e) => twice(e) || (busy && !e.target.closest('.book'));      // 申し込んでいる間も、ほかを押した事は受けない。fieldset を disabled にすると、押した時に焦点が消えるので使わない
    let hand = false; root.addEventListener('pointerdown', () => { hand = true; }, true); root.addEventListener('keydown', () => { hand = false; }, true);
    root.addEventListener('click', (e) => { if (shut(e)){ e.preventDefault(); e.stopPropagation(); } last = e; }, true);
    root.addEventListener('mousedown', (e) => { if (shut(e)) e.preventDefault(); });
    function deal(){
      $$('fieldset, .rm').forEach((b) => b.setAttribute('aria-disabled', String(busy))); root.toggleAttribute('data-busy', busy);      // 返事を待つ間は、階も時間も部屋も選べない
      const r = FLOOR[lv].r[room], p = $('.deal p'), book = $('.book'), alt = $('.alt2'), place = r ? `${FLOOR[lv].t} ${r[0]}` : ''; let can = false; alt.hidden = true; delete alt.dataset.s;
      const lend = FLOOR[lv].r.filter((x) => x[2]), shut = lend.filter((x) => full(x)).length; let head = shut === lend.length ? `${SLOT[slot][0]}は、どの部屋も満室です` : '借りる部屋を選んでください', more = !shut ? '' : shut === lend.length ? '押すと、空いている時間が出ます。' : 'しまの部屋は、この時間は満室です。';
      if (undone){ head = '予約を取り消しました'; more = `${undone}。料金はかかりません。`; can = !!r; }
      else if (bad){ head = bad; more = 'ほかの部屋か、ほかの時間を選んでください。料金はかかっていません。'; }
      else if (asking){ head = `${r[0]}の予約を取り消しますか`; more = `${SLOT[slot].join('（')}）の分です。取り消すと、ほかの人が借りられます。`; alt.hidden = false; alt.textContent = '取り消す'; }
      else if (r && isMine(lv, room)){ head = '予約を受け付けました'; more = `${r[0]}、${SLOT[slot][0]}。前の日まで、料金なしで取り消せます。`; }
      else if (r && full(r)){ const next = [0, 1, 2].filter((s) => !full(r, s)); head = `${r[0]}は、${SLOT[slot][0]}は満室です`;
        more = next.length ? `${next.map((s) => SLOT[s].join('（') + '）').join('と')}は空いています。` : 'この日は、どの時間も空いていません。';
        if (next.length){ alt.hidden = false; alt.dataset.s = next[0]; alt.textContent = SLOT[next[0]][0] + 'に替える'; } }
      else if (r){ head = `${place}　${yen(r[2])}`; more = `${SLOT[slot].join('（')}）、定員${r[1]}人`; can = true; }
      $('.deal').classList.toggle('err', !!bad); p.innerHTML = `<b>${head}</b>${more}`; const own = r && isMine(lv, room);
      book.textContent = busy ? '申し込んでいます' : asking ? '取り消さない' : own ? '予約を取り消す' : '予約を申し込む'; book.className = 'book' + (own ? ' back2' : ''); book.setAttribute('aria-disabled', String(busy || !(can || own))); book.hidden = !!alt.dataset.s;
    }
    const change = (f, rise) => { if (busy) return; bad = undone = ''; asking = false; f(); paint(rise); if (rise) toView($(hand ? '.space' : '.near')); };      // 指やマウスで階を替えた時は、起き上がる見取り図の全体を見せる。矢印キーの時は、焦点のある行を画面に残し、一覧のすぐ下の短い文で知らせる
    $$('[name=ud-hall-f]').forEach((i) => i.addEventListener('change', () => { if (busy){ $$('[name=ud-hall-f]')[lv].checked = true; return; } change(() => { lv = +i.value; room = -1; }, true); }));
    $$('[name=ud-hall-s]').forEach((i) => i.addEventListener('change', () => { if (busy){ $$('[name=ud-hall-s]')[slot].checked = true; return; } change(() => { slot = +i.value; }); }));
    $('.plan').addEventListener('click', (e) => { const b = e.target.closest('.rm'); if (b){ change(() => { room = +b.dataset.i; }); toView($('.deal')); } });
    // 一覧の行の「取り消す」。その部屋を開いて、1度確かめる
    $('.held').addEventListener('click', (e) => {
      const k = e.target.dataset.k; if (!k || busy) return; const [l, i, s] = k.split(',').map(Number);
      change(() => { [lv, room, slot, asking] = [l, i, s, true]; $$('[name=ud-hall-f]')[l].checked = $$('[name=ud-hall-s]')[s].checked = true; }, l !== lv); swap(); $('.book').focus({ preventScroll:true }); toView($('.deal'));
    });
    $('.deal p').tabIndex = -1;
    $('.alt2').addEventListener('click', (e) => { const s = e.target.dataset.s; change(() => { if (s){ slot = +s; $$('[name=ud-hall-s]')[slot].checked = true; } else { const k = key(lv, room); mine = mine.filter((x) => x !== k); undone = nameOf(k); } }); swap(); $(s ? '.book' : '.deal p').focus({ preventScroll:true }); toView($('.deal')); });      // 取り消した後は、知らせの文へ。続けて Enter を押しても、また申し込まない
    $('.book').addEventListener('click', () => {
      if ($('.book').getAttribute('aria-disabled') === 'true') return;
      if (isMine(lv, room)){ const was = asking; change(() => { asking = !was; }); swap(); toView($('.deal')); return; }      // 1回目は確かめる。同じ場所は「取り消さない」になるので、2度押しでは消えない
      bad = undone = ''; busy = true; deal();
      // ここを、自分のサーバーへ申し込む処理に替える（data-race="on" にすると、先に取られた時を試せる）
      timer = setTimeout(() => { busy = false; const r = FLOOR[lv].r[room]; if (root.dataset.race === 'on'){ r[4].push(slot); bad = `${r[0]}は、今埋まりました`; room = -1; } else mine.push(key(lv, room)); paint(); swap(); toView($('.deal')); }, 1200);
    });
    paint();
    return () => clearTimeout(timer);
  },
  states:[
    { t:'3階を見ている', note:'黄色い床が、右の見取り図と同じ物です。行の右の数は、空いている部屋の数。' },
    { t:'階を選んだ', note:'床がすべり出て、見取り図が起き上がります。矢印キーでも階を替えられます。', do:async (u) => { await u.wait(80); u.click('#ud-hall-f4'); await u.wait(500); } },
    { t:'部屋を選んだ', note:'選んだ部屋の料金と時間が、下にそろいます。', do:(u) => { u.click('[data-i="1"]'); } },
    { t:'満室の部屋', note:'断るだけでなく、同じ部屋が空いている時間を出し、1回で替えられます。', do:(u) => { u.click('[data-i="0"]'); } },
    { t:'申し込んでいる', note:'返事が来るまで、階も時間も変わりません（1.2秒で終わります）。', do:(u) => { u.click('[data-i="1"]'); u.click('.book'); } },
    { t:'先に取られた', note:'何が起きたかと、料金がかかっていないことを書きます。', do:async (u) => { u.root.dataset.race = 'on'; u.click('[data-i="1"]'); u.click('.book'); await u.wait(1300); delete u.root.dataset.race; } },
    { t:'2つ予約した', note:'自分の部屋は黒くなり、建物の図でも同じ場所が黒くなります。下の一覧の「取り消す」は、1度確かめてから取り消します。', do:async (u) => { for (const i of [1, 2]){ u.click(`[data-i="${i}"]`); u.click('.book'); await u.wait(1300); } } },
  ],
  from:[['motion-3d/space', '開く家：窓の灯りの正体が、部屋ごとに分かる', '建物の外の形と、中の部屋の場所を、ぴったり合わせて見せる'], ['motion-3d/ui', 'すわる前に、その席から見る劇場', '予約する前に、その場所を先に見せる']],
  recipe:[['床の向き', '58度たおし、36度回す（遠近は付けない）'], ['すべり出る長さ', '床の手前へ48px（スマホ20px）'], ['すべり出る速さ', '0.4秒、cubic-bezier(.2, .8, .2, 1)'], ['見取り図が起きる動き', '0.45秒。選んだ床の場所・大きさ・かたむきから、まっすぐへ'], ['1階ぶんの高さ', '52px。左の行と床がそろう'], ['色', '選んだ所 #ffd21f／線 #14181c／満室 #dfe3e6 にしま']],
  reduce:'床がすべる途中と、見取り図が起き上がる動きを省き、選んだ形にすぐ変わります。',
  prompt:`市の交流館の、会議室を予約する画面を作ってください。HTML・CSS・JavaScriptだけで作ります。
【形】左に時間と階の一覧、その横に5枚の床を重ねた建物の図、右に選んだ階の見取り図と申し込む所。床は58度たおして36度回し、遠近は付けない。1階ぶんは52pxで、一覧の行とそろえる。
【動き】階を選ぶと、その床だけが0.4秒で手前へ48pxすべり出て黄色になり、同じ形の見取り図が、床の場所から0.45秒で右へ起き上がる。
【中身】題は「部屋を借りる」、2月10日（水）。時間は、午前9〜12時・午後13〜17時・夜18〜21時。はじめは3階の午後。
・4階（ホール）：ホール（300人、18,000円）、控え室1・2（10人、1,200円）
・3階（会議室・和室）：会議室 301・302（24人、2,400円）、会議室 303（12人、1,500円）、和室（20人、2,000円）、ろうか
・2階（会議室・工作室）：工作室（30人、3,200円）、会議室 201・202（16人、1,800円）
・1階（展示室・相談室）：展示室（60人、5,400円）、相談室（6人、800円）、受付と入り口
・地下1階（音楽室）：音楽室 大（15人、2,800円）、小（6人、1,600円）
・満室の時間：展示室は1日じゅう。午前は301・工作室、午後はホール・控え室2・301・201・音楽室の大と小、夜は和室・音楽室 大
【状態】
・空きは白、満室はしま、選んだ部屋は黄色、予約ずみは黒。字でも書く
・選ぶ前：「借りる部屋を選んでください。しまの部屋は、この時間は満室です。」。全部満室なら「午後は、どの部屋も満室です。押すと、空いている時間が出ます。」
・部屋を選んだら「3階 和室　2,000円」「午後（13〜17時）、定員20人」と「予約を申し込む」
・満室の部屋を押したら「音楽室 小は、午後は満室です。午前（9〜12時）と夜（18〜21時）は空いています。」と「午前に替える」。空きが無い時は「この日は、どの時間も空いていません。」
・申し込み中は「申し込んでいます」と書き、階・時間・部屋を選べなくする。先に取られた時は満室に変え、「和室は、今埋まりました。ほかの部屋か、ほかの時間を選んでください。料金はかかっていません。」
・終わったら「予約を受け付けました。前の日まで、料金なしで取り消せます。」と「予約を取り消す」
・「あなたの予約」は1件1行にし、行ごとに「取り消す」を置いて、「和室の予約を取り消しますか。取り消すと、ほかの人が借りられます。」「取り消さない」と1度確かめる。終わったら「予約を取り消しました。料金はかかりません。」。一覧はボタンの下に置く。続けて押した2回目（0.4秒以内）と、Enterの押しっぱなしは止める
【使いやすさ】階と時間はラジオボタン。階の行に、空いている部屋の数を書く。押した結果が画面の外に出る時は、見える所まで送る。スマホで階を選んだ時は、起き上がる見取り図の全体が見える所まで送る。上下に並べる幅では、階の一覧のすぐ下に「2階：空き2（見取り図はこの下）」のように短く書き、矢印キーで階を替えた時も、見ている所で分かるようにする。
【見た目】白地に黒の2pxの線、角は丸めない。強い色は黄色（#ffd21f）だけ。スマホでは上下に並べる。
【動きを減らす設定】途中を省き、すぐ形を変える。`,
});

IT.parcel = US.item({
  cls:'ud-box', name:'荷物の寸法から決まる箱の大きさと料金', en:'Box size calculator', tags:['発送', '寸法の入力', '料金'],
  desc:'町の発送窓口の画面です。<b>荷物の横・奥行き・高さを入れると、立体の箱がその場で合う大きさに変わり、すき間がどれだけ残るかまで見えます。</b>あと1〜3cm小さければ安い箱に入る時は、どの辺を何cm減らせばよいかを教えます。入らない時は、荷物が箱から突き出て、出ている辺の寸法が赤くなります。',
  html:`
    <div class="page">
      <div class="left">
        <div class="stand" role="img"><div class="ground">
          <div class="a4"><span>A4</span></div>
          <div class="cube goods"><i class="f1"></i><i class="f2"></i><i class="f3"></i><i class="f4"></i><i class="f6"></i></div>
          <div class="cube carton"><i class="f1"></i><i class="f2"></i><i class="f3"></i><i class="f4"></i><i class="f5"></i><i class="w2"></i><i class="w3"></i></div>
          <div class="cube meas"><b class="d0"></b><b class="d1"></b><b class="d2"></b></div>
        </div></div>
        <p class="key"></p>
        <div class="dims" role="group" aria-label="荷物の寸法"></div>
        <p class="soon" aria-hidden="true"></p>
        <label class="up2"><input type="checkbox"> 上下が決まっている（たおさない）</label>
      </div>
      <div class="right">
        <p class="size2" role="status"></p>
        <p class="tip"></p>
        <fieldset><legend>箱の大きさ（内がわの寸法）</legend></fieldset>
        <button type="button" class="ship"></button>
        <p class="got" role="status" tabindex="-1"></p>
      </div>
    </div>`,
  css:`
    /* 箱の寸法を、動かせる長さとして登録する（なめらかに大きさが変わる） */
    @property --ud-box-w{ syntax:"<length>"; inherits:true; initial-value:100px; }
    @property --ud-box-d{ syntax:"<length>"; inherits:true; initial-value:100px; }
    @property --ud-box-h{ syntax:"<length>"; inherits:true; initial-value:100px; }
    .ud-box{
      text-wrap:pretty; word-break:auto-phrase;      /* 言葉の途中や、1字だけ残る所で折り返さない */
      --kraft:#c8995c;       /* 段ボール。選んだ行も、この色 */
      --edge:#7d5526; --item:#4f7390;    /* 荷物 */
      --ink:#231b14; --sub:#625a52; --line:#d3d6d9; --bad:#b3261e; --focus:#1a5fb4;
      --cm:3.7px;            /* 1cm を何pxで描くか */
      --t:.36s; --ease:cubic-bezier(.3, 1.3, .5, 1);
      color:var(--ink); background:#fff;
    }
    .ud-box .page{ display:grid; grid-template-columns:minmax(0, 1.45fr) minmax(300px, 1fr); }
    .ud-box .stand{ position:relative; height:330px; background:radial-gradient(90% 90% at 40% 78%, #f0f3f5, #dbe1e5); perspective:1300px; overflow:hidden; }
    .ud-box .ground{ position:absolute; left:49.5%; top:71%; transform-style:preserve-3d; transform:rotateX(-26deg) rotateY(-34deg); transition:left var(--t) ease-out, top var(--t) ease-out; }
    .ud-box .cube, .ud-box .cube > *, .ud-box .a4{ position:absolute; left:0; top:0; }
    .ud-box .cube{ transform-style:preserve-3d; --w:var(--ud-box-w); --d:var(--ud-box-d); --h:var(--ud-box-h); transition:--ud-box-w var(--t) var(--ease), --ud-box-d var(--t) var(--ease), --ud-box-h var(--t) var(--ease); }
    /* 面：1手前 2うしろ 3左 4右 5底 6上。床のまん中を0として置く */
    .ud-box .f1, .ud-box .f2{ width:var(--w); height:var(--h); transform:translate(-50%, -100%) translateZ(calc(var(--d) / 2)); } .ud-box .f2{ transform:translate(-50%, -100%) translateZ(calc(var(--d) / -2)); }
    .ud-box .f3, .ud-box .f4{ width:var(--d); height:var(--h); transform:translate(-50%, -100%) rotateY(90deg) translateZ(calc(var(--w) / -2)); } .ud-box .f4{ transform:translate(-50%, -100%) rotateY(90deg) translateZ(calc(var(--w) / 2)); }
    .ud-box .f5, .ud-box .f6{ width:var(--w); height:var(--d); transform:translate(-50%, -50%) rotateX(90deg); } .ud-box .f6{ transform:translateY(calc(var(--h) * -1)) translate(-50%, -50%) rotateX(90deg); }
    /* 光は左の手前の上から。上の面がいちばん明るく、右の面が暗い */
    .ud-box .goods i{ background:var(--item); } .ud-box .goods .f1{ background:linear-gradient(#668eae, #517794); } .ud-box .goods .f6{ background:linear-gradient(20deg, #9dbdd3, #82a6c0); } .ud-box .goods .f3, .ud-box .goods .f4{ background:linear-gradient(#46677f, #345067); } .ud-box .goods{ transform:translateY(-1px); }
    .ud-box .goods.thru i{ background:rgb(79 115 144 / .34); outline:1.5px solid #2f4f68; }      /* 荷物が箱をおおう時は、すかして中の箱を見せる */
    .ud-box .carton i{ background:var(--kraft); outline:1px solid var(--edge); } .ud-box .carton .f2{ background:linear-gradient(#c08f52, #a1733b); } .ud-box .carton .f3{ background:linear-gradient(#b38348, #8f6431); }
    .ud-box .carton .f5{ background:#956a35; box-shadow:0 0 9px 3px rgb(40 30 20 / .4), calc(var(--h) * .34) calc(var(--h) * -.2) 26px 4px rgb(40 30 20 / .26); }      /* 床の影。箱が高いほど、右のうしろへのびる */
    .ud-box .carton .f1, .ud-box .carton .f4{ background:rgb(200 153 92 / .08); }                       /* 手前の2面は、中が見えるようにすかす */
    .ud-box .carton .w2{ width:var(--w); height:calc(var(--d) / 2.6); } .ud-box .carton .w3{ width:var(--d); height:calc(var(--d) / 2.6); }      /* うしろのふた2枚。上のふちから外へひらく。手前の2枚は、荷物とすき間にかぶるので描かない */
    .ud-box .carton :is(.w2, .w3){ border-top:3px solid #ecd2a8; border-bottom:2px solid var(--edge); background:linear-gradient(#d9ad72, #c6975a); }      /* 上は段ボールの切り口、下は折り目 */
    .ud-box .w2{ transform-origin:50% 100%; transform:translate(-50%, -100%) translate3d(0, calc(var(--h) * -1), calc(var(--d) / -2)) rotateX(38deg); }
    .ud-box .w3{ transform-origin:50% 100%; transform:translate(-50%, -100%) translate3d(calc(var(--w) / -2), calc(var(--h) * -1), 0) rotateY(90deg) rotateX(38deg); }
    .ud-box .meas b{ padding:0 6px; background:#e9edf0; font-size:14px; line-height:1.5; white-space:nowrap; font-variant-numeric:tabular-nums; } .ud-box .meas small{ font-size:1em; } .ud-box .meas b.over{ background:var(--bad); color:#fff; }      /* 寸法。いつも正面を向く */
    .ud-box .d0{ transform:translate3d(0, 14px, calc(var(--d) / 2 + 16px)) rotateY(34deg) rotateX(26deg) translate(calc(-50% - var(--push, 0px)), 0); }      /* --push は、2つの札がくっつく時に、左右へはなす長さ */
    .ud-box .d1{ transform:translate3d(calc(var(--w) / 2 + 16px), 14px, 0) rotateY(34deg) rotateX(26deg) translate(calc(-10% + var(--push, 0px)), 0); }
    .ud-box .d2{ transform:translate3d(calc(var(--w) / -2), calc(var(--h) / -2), calc(var(--d) / 2)) rotateY(34deg) rotateX(26deg) translate(calc(-100% - 10px), -50%); }
    /* 床に置いたA4の紙。文の線と影で、紙だと分かるようにする */
    .ud-box .a4{ width:calc(21 * var(--cm)); height:calc(29.7 * var(--cm)); background:repeating-linear-gradient(#b4bcc2 0 calc(.5 * var(--cm)), transparent 0 calc(2.2 * var(--cm))) 50% 42% / 70% 66% no-repeat, #fff; box-shadow:0 0 2px rgb(40 30 20 / .5), 4px -3px 7px rgb(40 30 20 / .3); transform-style:preserve-3d; transition:transform var(--t), width var(--t), height var(--t); }
    .ud-box .a4 span{ position:absolute; left:50%; top:0; font-size:14px; line-height:1.4; white-space:nowrap; color:var(--sub); transform-origin:0 0; transform:rotateX(-90deg) rotateY(34deg) rotateX(26deg) translate(-50%, calc(-100% - 3px)); }
    .ud-box .dims{ display:grid; grid-template-columns:repeat(3, 1fr); gap:0 20px; padding:18px 28px 0; }
    .ud-box .key{ margin:12px 28px -6px; font-size:13px; line-height:1.6; color:var(--sub); }
    .ud-box .dim label{ font-size:14px; font-weight:700; } .ud-box .num1{ display:flex; align-items:baseline; gap:6px; }
    .ud-box .num1 input{ width:84px; height:46px; margin-top:4px; padding:0 10px; border:1px solid #7a7168; border-radius:3px; background:#fff; font:inherit; font-size:20px; font-weight:600; font-variant-numeric:tabular-nums; }
    .ud-box .num1 input[aria-invalid=true]{ border:2px solid var(--bad); }
    .ud-box .dim [type=range]{ display:block; width:100%; height:44px; margin:0; accent-color:var(--ink); }
    .ud-box .up2{ display:inline-flex; align-items:center; gap:10px; min-height:44px; margin:0 28px 16px; font-size:15px; cursor:pointer; }
    .ud-box .up2 input{ width:20px; height:20px; margin:0; accent-color:var(--ink); }
    .ud-box .right{ display:flex; flex-direction:column; padding:26px 28px 24px; border-left:1px solid var(--line); } .ud-box .size2{ margin:0; font-size:15px; line-height:1.5; }
    .ud-box .size2 b{ display:block; font-size:34px; line-height:1.3; font-weight:800; } .ud-box .size2.err b{ text-wrap:balance; font-size:22px; line-height:1.5; color:var(--bad); }
    .ud-box .tip{ margin:8px 0 14px; min-height:3.2em; font-size:14px; line-height:1.6; color:var(--sub); } .ud-box fieldset{ margin:0; padding:0; border:0; } .ud-box legend{ padding:0 0 6px; font-size:13px; color:var(--sub); }
    .ud-box .opt{ position:relative; display:grid; grid-template-columns:58px 1fr auto; align-items:center; min-height:44px; padding:0 12px; border-top:1px solid var(--line); font-size:14px; font-variant-numeric:tabular-nums; cursor:pointer; }
    .ud-box .opt b{ font-size:17px; } .ud-box .opt em{ font-style:normal; font-weight:600; } .ud-box .opt:last-child{ border-bottom:1px solid var(--line); } .ud-box .opt:hover{ background:#f3f4f5; }
    .ud-box .opt input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:inherit; } .ud-box .opt:has(:checked){ background:var(--kraft); }
    .ud-box .opt:has(:disabled){ cursor:default; } .ud-box .opt:has(:disabled:not(:checked)){ color:#6b6864; background:none; } .ud-box .opt:has(:focus-visible){ outline:3px solid var(--focus); outline-offset:1px; }
    .ud-box .ship{ min-height:52px; margin-top:18px; border:1px solid var(--ink); border-radius:3px; background:var(--ink); color:#fff; font-size:16px; font-weight:700; cursor:pointer; }
    .ud-box .ship:hover{ background:#40342a; } .ud-box .ship[aria-disabled=true]{ background:#e5e6e8; border-color:#e5e6e8; color:#5f5a55; cursor:default; } .ud-box .ship.undo3{ background:#fff; color:var(--ink); }
    .ud-box .got{ margin:10px 0 0; font-size:14px; line-height:1.6; } .ud-box .got:empty{ display:none; } .ud-box .got:focus{ outline:none !important; }
    .ud-box button:focus-visible, .ud-box .dims input:focus-visible, .ud-box .up2 input:focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    .ud-box .soon{ display:none; margin:8px 28px 0; font-size:16px; line-height:1.6; font-weight:700; } .ud-box .soon.err{ color:var(--bad); }      /* せまい画面では、料金の表が下へ離れるので、欄のすぐ下にも出す */
    /* 1列の時は、寸法を入れている間、図を画面の上に残す。--top と --show は place() が決める */
    @container (max-width:760px){ .ud-box .stand{ position:sticky; top:var(--top, -10px); z-index:2; } .ud-box .dims input{ scroll-margin:calc(var(--show, 240px) + 30px) 0 var(--under, 44px); } .ud-box .up2 input{ scroll-margin:calc(var(--show, 240px) + 16px) 0 16px; }      /* Tab で移った欄とチェックを、残した図の裏にかくさない */
      .ud-box .page{ grid-template-columns:minmax(0, 1fr); } .ud-box .soon{ display:block; } .ud-box .right{ border-left:0; border-top:1px solid var(--line); } }
    @container (max-width:480px){
      .ud-box .page{ --cm:1.9px; } .ud-box .meas b{ padding:0 3px; font-size:13px; line-height:1.4; } .ud-box .meas small{ display:none; } .ud-box .meas .d1{ transform:translate3d(calc(var(--w) / 2 + 16px), 14px, 0) rotateY(34deg) rotateX(26deg) translate(calc(-26% + var(--push, 0px)), 0); }
      .ud-box .meas .d2{ transform:translate3d(calc(var(--w) / -2), calc(var(--h) / -2), calc(var(--d) / 2)) rotateY(34deg) rotateX(26deg) translate(calc(-100% - 2px), -50%); } .ud-box .stand{ height:250px; }
      .ud-box .ground{ left:55%; top:63%; } .ud-box .size2 b{ font-size:28px; } .ud-box .dims{ gap:0 12px; padding:16px 16px 0; } .ud-box .num1 input{ width:100%; min-width:0; padding:0 4px; font-size:18px; text-align:center; } .ud-box .num1{ gap:4px; }
      .ud-box .key{ margin:12px 16px -6px; } .ud-box .soon{ margin:8px 16px 0; } .ud-box .up2{ margin:0 16px 12px; } .ud-box .right{ padding:20px 16px; }
    }
    @media (prefers-reduced-motion:reduce){ .ud-box{ --t:.01s; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)], yen = (n) => n.toLocaleString('ja-JP') + '円';
    // 箱：呼び名、横、奥行き、高さ（内がわ・cm）、料金（箱代こみ）。GAP は、つめ物を入れるすき間（両がわで2cm）
    const BOX = [[60, 25, 20, 14, 960], [80, 35, 25, 18, 1230], [100, 42, 32, 24, 1530], [120, 50, 38, 30, 1830], [140, 60, 45, 33, 2180]], GAP = 2, NAME = ['横', '奥行き', '高さ'], MAX = 90;
    const TURN = [[0, 1, 2], [1, 0, 2], [0, 2, 1], [1, 2, 0], [2, 0, 1], [2, 1, 0]];      // 置き方。はじめの2つは、上下を変えない
    const size = [30, 20, 12], was = [...size], raw = ['', '', '']; let moved = -999, picked = -1, done = false, undone = false, span = null;      // raw は、小数で入れた時の元の字。was は、書き始める前の寸法
    const ways = () => $('.up2 input').checked ? TURN.slice(0, 2) : TURN, over = (b, w) => w.map((a, i) => Math.max(0, size[a] + GAP - b[i + 1]));
    const fit = (b) => ways().find((w) => over(b, w).every((n) => !n));

    $('.dims').innerHTML = NAME.map((n, i) => `<div class="dim"><label for="ud-box-${i}">${n}</label><div class="num1"><input id="ud-box-${i}" type="text" inputmode="decimal" maxlength="5" value="${size[i]}">cm</div><input type="range" min="1" max="${MAX}" value="${size[i]}" aria-label="${n}（cm）" tabindex="-1"></div>`).join('');
    $('fieldset').insertAdjacentHTML('beforeend', BOX.map((b, i) => `<label class="opt"><input type="radio" name="ud-box-s" value="${i}"><b>${b[0]}</b><span>${b.slice(1, 4).join('×')}</span><em>${yen(b[4])}</em></label>`).join(''));

    // 図の縮尺。A4の紙が枠からはみ出す時と、箱に入らない荷物の時だけ、全部が収まるまで下げて、まん中に置く
    // かける数は、26度見下ろして34度回した時に、1cmが横と縦へどれだけ広がるか
    function place(){
      const st = $('.stand'), g = $('.ground').style, base = parseFloat(getComputedStyle($('.page')).getPropertyValue('--cm')); if (!st.clientWidth || !span) return;
      const bar = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0, high = st.offsetHeight, cut = Math.min(high * .4, Math.max(10, high + 96 - (window.visualViewport?.height ?? innerHeight) + bar));      // 上に残す図。スマホの鍵盤が出て低くなったら、図の上（空いている所）から、4割までかくす
      const put = (k, v) => $('.left').style.setProperty(k, v + 'px'), room = (window.visualViewport?.height ?? innerHeight) - bar - high + cut; put('--top', bar - cut); put('--show', high - cut); put('--under', Math.min(44, Math.max(6, room - 84)));      // room は、図の下に残る高さ
      const hide = cut > 10 && getComputedStyle(st).position === 'sticky' ? cut : 0;      // 図の上がかくれる高さ。その時は、ふたの先はかくれてもよいが、箱の上のふちとすき間は見せる
      const small = base < 3, [b0, b1, b2] = [0, 1, 2].map((i) => $('.d' + i)), [w, d, h, right, big, m] = span, pl = b2.offsetWidth + (small ? 11 : 28), pr = small ? 8 : 16, pt = hide ? 4 : small ? 10 : 14, foot = small ? 44 : 58, W = st.clientWidth - pl - pr, H = st.clientHeight - hide - pt - 6;      // p は、札のためにあける幅。foot は、下の2つの札の高さ
      const L = .415 * w + .28 * d, B = .122 * w + .182 * d, U = .9 * (hide ? m[2] : h) + B, x0 = st.clientWidth * (small ? .55 : .495);
      let cm = base;
      if (!big && x0 + right * base <= st.clientWidth - pr && L * base <= x0 - pl && (!hide || U * base <= st.clientHeight * (small ? .63 : .71) - hide - pt)){ st.style.removeProperty('--cm'); g.left = g.top = ''; }      // 収まる時は、CSSの場所のまま
      else {
        cm = Math.min(base, .93 * W / (L + right), .95 * H / (U + B), .95 * (H - foot) / (U + .182 * m[1])); const low = Math.max(B * cm, .182 * m[1] * cm + foot);      // low は、床のまん中から下の長さ（箱の手前の角と、札の、長い方）
        st.style.setProperty('--cm', cm.toFixed(2) + 'px'); g.left = pl + (W - (L + right) * cm) / 2 + L * cm + 'px'; g.top = hide + pt + (H - U * cm - low) / 2 + U * cm + 'px';
      }
      const apart = .829 * (m[0] / 2 * cm + 16) + .559 * (m[1] / 2 * cm + 16) - b0.offsetWidth / 2 - b1.offsetWidth * (small ? .26 : .1); st.style.setProperty('--push', Math.max(0, (12 - apart) / 2).toFixed(1) + 'px');      // apart は、横と奥行きの札の間
    }
    function set3d(el, w, d, h){ [['w', w], ['d', d], ['h', h]].forEach(([k, v]) => el.style.setProperty('--ud-box-' + k, `calc(${v} * var(--cm))`)); }
    function paint(){
      const wrong = $$('.num1 input').findIndex((i) => i.getAttribute('aria-invalid') === 'true'), best = BOX.findIndex(fit), now = best < 0 ? BOX.length - 1 : Math.max(best, picked), b = BOX[now], s = $('.size2'), tip = $('.tip');
      const least = (x) => ways().map((w) => [w, over(x, w)]).sort((p, q) => p[1].reduce((a, c) => a + c) - q[1].reduce((a, c) => a + c))[0], [w, ex] = best < 0 ? least(b) : [fit(b), [0, 0, 0]];
      const g = w.map((a) => size[a]), m = g.map((n, i) => Math.max(n, b[i + 1]));      // m は、荷物と箱を合わせた大きさ。札と紙は、その外に置く
      const big = best < 0, flap = big ? 21 : 0;      // flap は、開いたふたの幅
      span = [Math.max(m[0], b[1] + flap), Math.max(m[1], b[2] + flap), Math.max(m[2], b[3] + 14), .829 * (m[0] / 2 + 28.5) + .559 * (m[1] / 2 + 19), big, m];
      w.forEach((a, i) => { const e = $('.d' + i); e.innerHTML = `${NAME[a]} ${size[a]} / ${b[i + 1]}<small>cm</small>`; e.classList.toggle('over', ex[i] > 0); }); place();      // 札の幅を測るので、字を先に入れる
      set3d($('.carton'), b[1], b[2], b[3]); set3d($('.goods'), ...g); set3d($('.meas'), ...m); $('.goods').classList.toggle('thru', ex.filter(Boolean).length > 1);
      $('.a4').style.transform = `translate3d(calc(var(--cm) * ${m[0] / 2 + 18}), 0, calc(var(--cm) * ${-m[1] / 2 - 4})) translate(-50%, -50%) rotateX(90deg)`; $('.key').textContent = '図の青が荷物、茶色が箱。数字は「荷物 / 箱の内がわ」（cm）です。' + (big ? '全部が入るように、図を縮めています。' : '');
      $('.stand').setAttribute('aria-label', `${b[0]}サイズの箱と、${size.join('×')}cmの荷物の図`);
      $$('.opt').forEach((o, i) => { const r = o.querySelector('input'); r.disabled = done || best < 0 || i < best; r.checked = best >= 0 && i === now; o.querySelector('em').textContent = i < best || best < 0 ? '入りません' : yen(BOX[i][4]); });
      s.classList.toggle('err', best < 0 || wrong >= 0); let hint = '';
      if (wrong >= 0){ s.innerHTML = `<b>${NAME[wrong]}を、1〜${MAX}の数で入れてください</b>`; hint = `図は、前に入れた${size[wrong]}cmのままです。`; }
      else if (best < 0){ s.innerHTML = '<b>いちばん大きい箱にも入りません</b>'; hint = ex.map((n, i) => n ? `${NAME[w[i]]}を${n}cm` : '').filter(Boolean).join('、') + '小さくするか、2つに分けてください。'; }
      else {
        s.innerHTML = `<b>${b[0]}サイズ　${yen(b[4])}</b>${now > best ? `合う大きさは${BOX[best][0]}サイズ（${yen(BOX[best][4])}）です` : '箱代をふくみます'}`;
        const small = BOX[best - 1], near = small && ways().map((v) => [v, over(small, v)]).filter(([, o]) => o.filter(Boolean).length === 1 && Math.max(...o) <= 3).sort((p, q) => Math.max(...p[1]) - Math.max(...q[1]))[0];      // 1つの辺だけ、3cmまで大きい
        const laid = w[2] !== 2; if (near && now === best){ const i = near[1].findIndex(Boolean);
          hint = `${laid ? 'たおして入れます。' : ''}${NAME[near[0][i]]}をあと${near[1][i]}cm小さくできれば、${small[0]}サイズに入り、${yen(b[4] - small[4])}安くなります。`; }
        else hint = laid ? '荷物をたおして入れます。中身がこぼれる物は「上下が決まっている」を選んでください。' : 'まわりに1cmずつ、つめ物のすき間があります。';
      }
      const up = raw.findIndex(Boolean); if (up >= 0 && wrong < 0) hint = `${raw[up]}cmは、切り上げて${size[up]}cmで計算しています。` + hint;
      const near1 = $('.soon'); near1.classList.toggle('err', best < 0 || wrong >= 0); near1.textContent = wrong >= 0 ? `${NAME[wrong]}は、1〜${MAX}の数で入れてください` : best < 0 ? 'どの箱にも入りません' : `${b[0]}サイズの箱、${yen(b[4])}`;
      tip.textContent = hint; const go = $('.ship'); go.className = 'ship' + (done ? ' undo3' : ''); go.textContent = done ? '申し込みを取り消す' : 'この箱で申し込む'; go.setAttribute('aria-disabled', String(best < 0 || wrong >= 0));
      $('.got').textContent = done ? `受け付けました。1月16日（土）までに、窓口へお持ちください。受付番号は0417です。` : undone ? '申し込みを取り消しました。寸法は残してあります。' : ''; $$('.dims input, .up2 input').forEach((i) => { i.disabled = done; });
    }
    $$('.dim').forEach((d, i) => { const [n, r] = d.querySelectorAll('input');
      let typed = -1e4;                                       // 最後に打った時。1.2秒手が止まったら、そこまでの寸法を「書き始める前」にする
      n.addEventListener('input', (e) => { if (e.timeStamp - typed > 1200) was[i] = size[i]; typed = e.timeStamp; const t = n.value.normalize('NFKC').trim(), v = /^\d+(\.\d*)?$/.test(t) ? Math.ceil(+t) : 0, ok = v >= 1 && v <= MAX; n.setAttribute('aria-invalid', String(!ok)); undone = false; raw[i] = ok && +t !== v ? t : ''; if (ok){ size[i] = v; picked = -1; if (!e.isTrusted) was[i] = v; } else size[i] = was[i];
        r.value = size[i]; paint(); if (e.isTrusted) n.scrollIntoView({ block:'nearest' }); });      // 小数は、入らない事が無いように切り上げる。200 と打つ途中の 20 は、入れた事にしない。図の裏にかくれた欄は、打った時に見える所へ戻す
      n.addEventListener('focus', () => { was[i] = size[i]; });
      n.addEventListener('keydown', (e) => { const k = { ArrowUp:1, ArrowDown:-1 }[e.key]; if (k){ e.preventDefault(); n.value = Math.min(MAX, Math.max(1, size[i] + k)); n.dispatchEvent(new Event('input')); } });
      r.addEventListener('input', () => { n.value = r.value; n.dispatchEvent(new Event('input')); }); });
    $('.up2 input').addEventListener('change', () => { picked = -1; undone = false; paint(); });
    $$('.opt input').forEach((r) => r.addEventListener('change', () => { picked = +r.value; undone = false; paint(); toView($('.size2')); }));
    $('.ship').addEventListener('click', () => { if ($('.ship').getAttribute('aria-disabled') === 'true' || performance.now() - moved < 400) return; moved = performance.now();      // 同じ場所が「取り消す」に替わるので、続けて押した2回目は受けない
      undone = done; done = !done; paint(); $('.got').focus({ preventScroll:true }); toView($('.got')); });      // 焦点は知らせの文へ。Enter を続けて押しても、取り消しへ進まない
    // 続けて押した2回目が、送って動いた画面の別の所に当たっても、焦点を外さない
    let tap = { t:-999 }; root.addEventListener('mousedown', (e) => {
      if (e.timeStamp - tap.t < 400 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 24 && !e.target.closest('input, textarea')) e.preventDefault();
      else tap = { t:e.timeStamp, x:e.clientX, y:e.clientY };
    });
    // 自分で押した結果が画面の外に出る時だけ、見える所まで送る
    let real = false; root.addEventListener('click', (e) => { real = e.isTrusted; }, true); const toView = (e) => { if (real) e.scrollIntoView({ block:'nearest', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); };
    root.addEventListener('keydown', (e) => { if (e.repeat && ['Enter', ' '].includes(e.key) && e.target.tagName === 'BUTTON') e.preventDefault(); });      // キーの押しっぱなしは、1回だけ数える
    const st = $('.stand'); st.style.setProperty('--t', '0s'); paint(); void st.offsetWidth; st.style.removeProperty('--t');      // 開いた時は、のび縮みさせずに置く
    const ro = new ResizeObserver(place); ro.observe(st); window.visualViewport?.addEventListener('resize', place); return () => { ro.disconnect(); window.visualViewport?.removeEventListener('resize', place); };
  },
  states:[
    { t:'入れた', note:'図の数は「荷物の辺 / 箱の内がわ」。手前の2面はすかし、手前のふたは省いて、すき間が見えるようにしています。' },
    { t:'あと少し', note:'1つの辺が少しだけ大きい時は、何cm減らせばいくら安くなるかを出します。', do:async (u) => { await u.wait(80); [34, 22, 12].forEach((v, i) => u.set('#ud-box-' + i, v)); await u.wait(400); } },
    { t:'たおして入れる', note:'たおした形で箱に入れて見せ、あと何cmで安くなるかも書きます。', do:async (u) => { await u.wait(80); [10, 5, 24].forEach((v, i) => u.set('#ud-box-' + i, v)); await u.wait(400); } },
    { t:'大きすぎる', note:'出ている辺の寸法が赤くなり、減らす長さを書きます。図は、荷物が全部入るところまで縮めます。', do:async (u) => { await u.wait(80); [66, 40, 28].forEach((v, i) => u.set('#ud-box-' + i, v)); await u.wait(400); } },
    { t:'数でない', note:'どの欄の、何を直すかを書きます。図は消しません。「12.5」のような小数は、切り上げて計算します。', do:(u) => { u.set('#ud-box-1', '2O'); } },
    { t:'大きめを選んだ', note:'合う大きさより大きい箱も選べます。料金の差が分かるように、合う大きさも残します。', do:async (u) => { await u.wait(80); u.click('.opt input[value="3"]'); await u.wait(400); } },
    { t:'申し込んだ', note:'いつまでに、どこへ持っていくかを書きます。', do:(u) => { u.click('.ship'); } },
  ],
  from:[['motion-3d/ui', '3辺がはがれて並ぶ箱', '箱をしばる前に、あと何cmで1つ下の大きさになるかを見せる'], ['motion-3d/ui', '角を曲がれるか、運んでみるソファ', '数字だけでは分からない「入るか」を、同じ縮尺の形で確かめる']],
  recipe:[['縮尺', '1cm＝3.7px（スマホ1.9px）。箱も荷物もA4の紙も同じ。枠からはみ出す時だけ、全部が入るまで下げる'], ['大きさの変わり方', '0.36秒、cubic-bezier(.3, 1.3, .5, 1)'], ['見る向き', '上から26度、左へ34度（perspective 1,300px）'], ['すかす面', '手前の2面。段ボール色を8%だけ。手前のふた2枚は描かない'], ['すき間', '両がわに1cmずつ'], ['せまい幅', '寸法を入れている間、図は画面の上に残る。鍵盤が出て低い時は、図の上を4割までかくし、箱の上のふちがかくれる時は、見える大きさまで縮める'], ['料金と箱', '見本のための架空の値']],
  reduce:'箱がのび縮みする途中を省き、合う大きさにすぐ変わります。',
  prompt:`町の発送窓口の、箱の大きさと料金が分かる画面を作ってください。HTML・CSS・JavaScriptだけで作ります。
【形】左の上に立体の図、その下に横・奥行き・高さの欄（数字とつまみ）、右に料金の表を置く。箱はCSSの preserve-3d で作る、段ボール色（#c8995c）の開いた箱。手前の2面は8%の濃さにし、手前のふた2枚は描かずに、中の青い荷物とすき間を見せる。1cm＝3.7pxで描き、横の床に、同じ縮尺のA4の紙を置く。光は左の手前の上から。
【動き】寸法を変えると、箱が合う大きさまで0.36秒でのび縮みし、少し行きすぎて止まる（CSSの @property）。
【計算】下の5つの箱から、両がわに1cmずつすき間を取って入る、いちばん小さい箱を選ぶ。たおせば入る時は、たおした形で見せ、「荷物をたおして入れます。中身がこぼれる物は『上下が決まっている』を選んでください。」と書く。「上下が決まっている（たおさない）」も選べる。
【中身】表の題は「箱の大きさ（内がわの寸法）」。横×奥行き×高さ（cm）。
・60サイズ：25×20×14、960円
・80サイズ：35×25×18、1,230円
・100サイズ：42×32×24、1,530円
・120サイズ：50×38×30、1,830円
・140サイズ：60×45×33、2,180円
・はじめの荷物は30×20×12cm。入れられる数は1〜90cmで、小数は切り上げて「24.5cmは、切り上げて25cmで計算しています。」
・図の下に「図の青が荷物、茶色が箱。数字は『荷物 / 箱の内がわ』（cm）です。」。右に「80サイズ　1,230円」「箱代をふくみます」と、「まわりに1cmずつ、つめ物のすき間があります。」
【状態】
・1つの辺が3cm以内だけ大きい時は「奥行きをあと1cm小さくできれば、80サイズに入り、300円安くなります」と書く
・合わない小さい箱の行は、料金の代わりに「入りません」と書く。どれにも入らない時は「いちばん大きい箱にも入りません」とし、出ている寸法を赤くして「横を12cm小さくするか、2つに分けてください。」と減らす長さを書く。箱をおおう荷物はすかす
・図の札どうしは、12pxより近づけない。図が枠からはみ出す時は、荷物・箱・紙・札が全部収まるまで縮め、「全部が入るように、図を縮めています。」と書く
・数でない物を入れたら「高さを、1〜90の数で入れてください」「図は、前に入れた12cmのままです。」。200と打つ途中の20で図が変わっても、200になったら、書き始める前の寸法に戻す
・大きめの箱も選べる（「合う大きさは80サイズ（1,230円）です」と書く）
・「この箱で申し込む」を押すと「受け付けました。1月16日（土）までに、窓口へお持ちください。受付番号は0417です。」。「申し込みを取り消す」で戻せて、「申し込みを取り消しました。寸法は残してあります。」
・続けて押した2回目（0.4秒以内）と、Enterの押しっぱなしは受けない。申し込みと取り消しの後、焦点は知らせの文へ移し、Enter を続けて押しても反対の役目が動かないようにする
【使いやすさ】図の寸法は「高さ 12 / 18cm」のように、荷物と箱の内がわを並べる（スマホでは cm を省いて1行に）。スマホでは、寸法を入れている間も図を画面の上に残し（鍵盤が出て低い時は、図の上を4割までかくす。箱の上のふちとすき間がかくれる時は、見える大きさまで図を縮める）、欄のすぐ下にも料金を出す。Tab で欄やチェックへ移った時は、残した図の裏にかくさない。押した結果が画面の外に出る時は、見える所まで送る。
【動きを減らす設定】途中を省く。`,
});

IT.level = US.item({
  cls:'ud-lift', name:'影で高さを伝える5段階の決まり', en:'Elevation scale', tags:['影', 'デザインの決まり', '明暗'],
  desc:'倉庫の在庫システムで使う、影の決まりです。<b>「ななめから見る」にすると、同じ画面の部品が低い順に並びながら浮き、5つの高さのちがいをひと目で比べられます。</b>影は5段階だけ。押せる物は、押すと1段下がります。暗い画面では影が見えにくいので、高い物ほど面を明るくします。5つの値は、そのままCSSで写せます。',
  html:`
    <div class="page">
      <div class="sample">
        <p class="first" id="ud-lift-f">部品は見本です。押すと、その影の決まりが出ます。</p>
        <div class="view3"><div class="board">
          <div class="base"><b>3番の棚</b><span><i>段ボール</i><em>42</em></span><span><i>気泡シート</i><em>18</em></span><span><i>あて名の紙</i><em>260</em></span><span><i>すき間の紙</i><em>35</em></span><span><i>布テープ</i><em>0</em></span></div>
          <div class="pc" data-lv="1"><i></i><u></u><button type="button" class="el"><i class="tx">出荷する</i></button></div>
          <div class="pc" data-lv="2"><i></i><u></u><button type="button" class="el"><i class="tx"><b>布テープ</b>残り0。<wbr>月曜に<wbr>20届く</i></button></div>
          <div class="pc" data-lv="3"><i></i><u></u><button type="button" class="el"><i class="tx"><span>数を直す</span><span>場所を移す</span><span>札を刷る</span></i></button></div>
          <div class="pc" data-lv="4"><i></i><u></u><button type="button" class="el"><i class="tx">出荷<wbr>しました</i></button></div>
          <div class="pc" data-lv="5"><i></i><u></u><button type="button" class="el"><i class="tx"><b>棚を空に<wbr>しますか</b><span>355個を0にします。</span><em>空にする</em></i></button></div>
        </div></div>
        <div class="looks" role="group" aria-label="見え方"><label><input type="checkbox" name="tilt">ななめから見る</label><label><input type="checkbox" name="dark">暗い画面</label><label><input type="checkbox" name="same">全部同じ影にする</label></div>
      </div>
      <div class="rules">
        <h3>影の高さの決まり</h3>
        <p class="sum">光は真上から。高い物ほど、影は下へずれてぼけます。ぼけは、ずれの2倍です。</p>
        <div class="five" role="radiogroup" aria-label="高さ"></div>
        <p class="use" role="status"></p>
        <button type="button" class="take">5段階のCSSを写す</button>
        <p class="took" role="status"></p>
        <textarea readonly rows="8" wrap="off" aria-label="5段階のCSS" hidden></textarea>
      </div>
    </div>`,
  css:`
    .ud-lift{
      text-wrap:pretty; word-break:auto-phrase;      /* 言葉の途中や、1字だけ残る所で折り返さない */
      /* 影の5段階。下へのずれ：ぼけ＝1：2 */
      --lv1:0 1px 2px rgb(18 24 30 / .34);
      --lv2:0 3px 6px rgb(18 24 30 / .26);
      --lv3:0 8px 16px rgb(18 24 30 / .28);
      --lv4:0 14px 28px rgb(18 24 30 / .32);
      --lv5:0 24px 48px rgb(18 24 30 / .4);
      /* 暗い画面の影と、高い物ほど明るくする面 */
      --dk1:0 1px 2px rgb(0 0 0 / .6); --dk2:0 3px 6px rgb(0 0 0 / .6); --dk3:0 8px 16px rgb(0 0 0 / .6); --dk4:0 14px 28px rgb(0 0 0 / .6); --dk5:0 24px 48px rgb(0 0 0 / .6);
      --face2:#262c31; --face3:#30373d; --face4:#3a4249; --face5:#454e56;
      --safe:#c43c06;        /* 押せる物の色（安全色のだいだい） */
      --ink:#1a1f24; --sub:#525b63; --line:#c9ced3; --floor:#e4e7ea; --top:#fff; --focus:#0b57d0;
      --t:.55s; --ease:cubic-bezier(.3, .9, .25, 1);
      color:var(--ink); background:#fff;
    }
    .ud-lift .page{ display:grid; grid-template-columns:minmax(0, 1.35fr) minmax(330px, 1fr); }
    .ud-lift .sample{ display:flex; flex-direction:column; background:#cfd4d8; overflow:hidden; } .ud-lift .first{ margin:0; padding:12px 24px 0; font-size:14px; line-height:1.6; color:var(--ink); } .ud-lift .view3{ flex:1; display:grid; place-items:center; padding:14px 24px 20px; perspective:2600px; }
    .ud-lift .board{ position:relative; width:min(100%, 480px); height:424px; background:var(--floor); transform-style:preserve-3d; transition:transform var(--t) var(--ease), background-color .25s; }
    .ud-lift .page:has([name=tilt]:checked) .board{ transform:translateY(var(--down, 26px)) rotateX(48deg) scale(var(--size, 1)); --k:1; }
    .ud-lift .page:has([name=tilt]:checked) .view3{ scroll-margin-top:-88px; }      /* いちばん高い部品の上は、88pxまで空いている。画面を送る時は、そこを数えない */
    /* 床：棚の名前と、在庫の一覧。傾けた時は字を消し、うすい線だけにして、浮いた部品を見せる */
    .ud-lift .base{ font-size:15px; color:var(--ink); } .ud-lift .base b{ display:block; padding:0 5%; font-size:19px; line-height:72px; }
    .ud-lift .base span{ display:flex; justify-content:space-between; margin:0 5%; padding-right:47%; border-top:1px solid var(--line); line-height:34px; } .ud-lift .base span:nth-child(2){ margin-top:62px; }
    .ud-lift em, .ud-lift .base i, .ud-lift .el i{ font-style:normal; font-variant-numeric:tabular-nums; } .ud-lift .base :is(i, em){ transition:opacity .2s; } .ud-lift .page:has([name=tilt]:checked) .base :is(i, em){ opacity:0; }
    /* 部品1つ。i は床に落ちる形、u は床からの高さの線、.el が持ち上がる。
       x・y・w・h は正面での場所と大きさ。傾けた時は、低い順に、横1列（下のはしをそろえる）へ並べる */
    .ud-lift .pc{ position:absolute; left:var(--x); top:var(--y); width:var(--w); height:var(--h); transform-style:preserve-3d; transition:left var(--t) var(--ease), top var(--t) var(--ease), width var(--t) var(--ease), height var(--t) var(--ease); --lift:calc(var(--z) * var(--k, 0)); }
    .ud-lift .pc > i{ position:absolute; inset:0; background:#12181e; opacity:0; transition:opacity .3s; } .ud-lift .page:has([name=tilt]:checked) .pc > i{ opacity:.2; }
    .ud-lift .pc > u{ position:absolute; left:0; bottom:0; width:2px; height:var(--z); background:var(--sub); transform-origin:50% 100%; transform:rotateX(-90deg) scaleY(var(--k, 0)); transition:transform var(--t) var(--ease); }
    .ud-lift .el{ position:relative; display:block; width:100%; height:100%; padding:8px 14px; border:0; border-radius:3px; background:var(--face, var(--top)); color:var(--ink); font-size:14px; line-height:1.6; text-align:left; cursor:pointer; box-shadow:var(--sh); transform:translateZ(var(--lift)); transition:transform var(--t) var(--ease), box-shadow .15s, background-color .25s; }
    .ud-lift .el{ scroll-margin:12px; } .ud-lift .el b{ font-size:15px; } .ud-lift .tx{ display:block; word-break:keep-all; }
    .ud-lift [data-lv="1"]{ --z:8px; --sh:var(--lv1); --x:69%; --y:14px; --w:26%; --h:44px; } .ud-lift [data-lv="1"] .el{ padding:0; background:var(--safe); color:#fff; font-size:15px; font-weight:700; text-align:center; }
    .ud-lift [data-lv="2"]{ --z:24px; --sh:var(--lv2); --x:5%; --y:74px; --w:90%; --h:46px; } .ud-lift [data-lv="2"] .tx b{ margin-right:14px; line-height:30px; }
    .ud-lift [data-lv="3"]{ --z:64px; --sh:var(--lv3); --x:62%; --y:168px; --w:33%; --h:108px; } .ud-lift [data-lv="3"] span{ display:block; line-height:30px; }
    .ud-lift [data-lv="4"]{ --z:112px; --sh:var(--lv4); --x:5%; --y:356px; --w:40%; --h:48px; } .ud-lift [data-lv="4"] .el{ padding:12px 14px; }
    .ud-lift [data-lv="5"]{ --z:192px; --sh:var(--lv5); --x:51%; --y:296px; --w:44%; --h:116px; } .ud-lift [data-lv="5"] .el{ padding:12px 14px; } .ud-lift [data-lv="5"] :is(b, span){ display:block; }
    .ud-lift .el em{ display:block; width:fit-content; margin-top:8px; padding:5px 14px; border:1px solid var(--safe); border-radius:3px; color:var(--safe); font-weight:700; }
    .ud-lift .page:has([name=tilt]:checked) .pc{ --y:calc(330px - var(--h)); --w:17%; } .ud-lift .page:has([name=tilt]:checked) .el{ padding-inline:8px; } .ud-lift .page:has([name=tilt]:checked) [data-lv="2"] .tx b{ display:block; margin:0; line-height:1.6; } .ud-lift .page:has([name=tilt]:checked) .el em{ padding-inline:4px; } .ud-lift .page:has([name=tilt]:checked) [data-lv="5"] span{ display:none; }
    .ud-lift .page:has([name=tilt]:checked) [data-lv="1"]{ --x:1.5%; --h:50px; } .ud-lift .page:has([name=tilt]:checked) [data-lv="2"]{ --x:21.5%; --h:108px; } .ud-lift .page:has([name=tilt]:checked) [data-lv="3"]{ --x:41.5%; --h:106px; }
    .ud-lift .page:has([name=tilt]:checked) [data-lv="4"]{ --x:61.5%; --h:72px; } .ud-lift .page:has([name=tilt]:checked) [data-lv="5"]{ --x:81.5%; --h:118px; }
    .ud-lift :is([data-lv="1"], [data-lv="2"]) .el:active{ transform:translateZ(var(--lift)) translateY(1px); } .ud-lift [data-lv="1"] .el:active{ box-shadow:none; } .ud-lift [data-lv="2"] .el:active{ box-shadow:var(--lv1); }      /* 押すと1段下がる */
    .ud-lift .chosen .el{ outline:2px solid var(--safe); outline-offset:3px; } .ud-lift .chosen > u{ background:var(--safe); width:4px; }
    .ud-lift .page:has([name=same]:checked) .pc{ --z:64px; --sh:var(--lv3); }
    /* 暗い画面。影は濃くし、面を1段ごとに明るくする */
    .ud-lift .page:has([name=dark]:checked) .sample{ --lv1:var(--dk1); --lv2:var(--dk2); --lv3:var(--dk3); --lv4:var(--dk4); --lv5:var(--dk5); --ink:#eef1f3; --sub:#aeb7be; --line:#3a4248; --floor:#1b2024; background:#0f1214; }
    .ud-lift .page:has([name=dark]:checked) [data-lv="2"]{ --face:var(--face2); } .ud-lift .page:has([name=dark]:checked) [data-lv="3"]{ --face:var(--face3); }
    .ud-lift .page:has([name=dark]:checked) [data-lv="4"]{ --face:var(--face4); } .ud-lift .page:has([name=dark]:checked) [data-lv="5"]{ --face:var(--face5); }
    .ud-lift .page:has([name=same]:checked):has([name=dark]:checked) .pc{ --face:var(--face3); }      /* 全部同じ影の時は、面の明るさも3にそろえる */
    .ud-lift .page:has([name=dark]:checked) .el em{ border-color:#ffb08a; color:#ffc4a6; } .ud-lift .page:has([name=dark]:checked) .chosen .el{ outline-color:#ff9a68; }
    .ud-lift .looks{ display:flex; flex-wrap:wrap; gap:0 24px; padding:8px 24px; background:#fff; border-top:1px solid #c9ced3; color:#1a1f24; font-size:15px; }
    .ud-lift .looks label{ display:flex; align-items:center; gap:8px; min-height:44px; cursor:pointer; } .ud-lift .looks input{ width:20px; height:20px; margin:0; accent-color:#c43c06; }
    .ud-lift .rules{ display:flex; flex-direction:column; padding:26px 28px 24px; } .ud-lift h3{ margin:0; font-size:21px; line-height:1.4; } .ud-lift .sum{ margin:4px 0 14px; font-size:14px; line-height:1.7; color:var(--sub); }
    .ud-lift .lvl{ position:relative; display:grid; grid-template-columns:44px 100px 1fr; align-items:center; min-height:52px; border-bottom:1px solid var(--line); font-size:16px; font-weight:700; cursor:pointer; }
    .ud-lift .lvl:first-of-type{ border-top:1px solid var(--line); } .ud-lift .lvl input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .ud-lift .lvl span{ font-size:14px; font-weight:400; color:var(--sub); font-variant-numeric:tabular-nums; }
    .ud-lift .lvl i{ display:grid; place-items:center; width:28px; height:28px; margin-left:4px; border-radius:3px; background:#fff; font-style:normal; font-size:14px; } .ud-lift .lvl:hover{ background:#f3f5f6; }
    .ud-lift .lvl:has(:checked){ background:#fbe7dd; } .ud-lift .lvl:has(:checked) span{ color:var(--ink); }
    .ud-lift .use{ margin:14px 0 16px; min-height:3.4em; font-size:15px; line-height:1.7; }
    .ud-lift .take{ min-height:48px; margin-top:auto; border:0; border-radius:3px; background:var(--safe); color:#fff; font-size:16px; font-weight:700; cursor:pointer; box-shadow:var(--lv1); }
    .ud-lift .take:hover{ background:#a53204; } .ud-lift .take:active{ box-shadow:none; transform:translateY(1px); }
    .ud-lift .took{ margin:8px 0 0; font-size:14px; line-height:1.6; } .ud-lift .took:empty{ display:none; }
    .ud-lift .rules textarea{ width:100%; margin-top:8px; padding:8px 12px; border:1px solid #7b858d; border-radius:3px; background:#fff; color:var(--ink); font:13px/1.6 ui-monospace, Consolas, monospace; white-space:pre; resize:none; }
    .ud-lift [hidden]{ display:none; }
    .ud-lift :is(button, textarea):focus-visible, .ud-lift .looks input:focus-visible, .ud-lift .lvl:has(:focus-visible){ outline:3px solid var(--focus); outline-offset:2px; }
    /* 番号と名前の札。床の手前のはしに1列に立て、板が傾いた分だけ逆に回して、正面を向ける */
    .ud-lift .no{ position:absolute; left:50%; top:calc(100% + 84px); padding:1px 6px 3px; border-radius:3px; color:var(--ink); font-size:14px; line-height:1.3; font-weight:700; text-align:center; white-space:nowrap; transform-origin:50% 100%; transform:translate(-50%, -100%) rotateX(-48deg); opacity:0; transition:opacity .2s; pointer-events:none; }
    .ud-lift .no b{ display:block; font-size:20px; line-height:1.2; } .ud-lift .page:has([name=tilt]:checked) .no{ opacity:1; transition-delay:.25s; } .ud-lift .chosen .no{ background:var(--safe); color:#fff; }
    @container (max-width:800px){ .ud-lift .page{ grid-template-columns:minmax(0, 1fr); } }
    @container (max-width:480px){
      .ud-lift .first{ box-sizing:border-box; min-height:calc(3.2em + 12px); padding:12px 16px 0; } .ud-lift .view3{ padding:12px 12px 16px; } .ud-lift .looks{ padding:8px 16px; } .ud-lift .rules{ padding:20px 16px; } .ud-lift .lvl{ grid-template-columns:44px 88px 1fr; }
      .ud-lift .el, .ud-lift [data-lv] .el{ padding-inline:10px; font-size:13px; } .ud-lift .el b{ font-size:14px; } .ud-lift [data-lv="1"]{ --x:61%; --w:34%; } .ud-lift [data-lv="3"]{ --x:57%; --w:38%; } .ud-lift [data-lv="5"]{ --x:46%; --w:49%; }
      .ud-lift .base span{ padding-right:52%; font-size:14px; } .ud-lift .page{ --size:.93; --down:40px; }
      /* せまい画面で傾けると、部品の字は小さくて読めない。見出し・文・ボタンの形を、太い線に替える */
      .ud-lift .el::before{ content:""; position:absolute; inset:12px 8px; opacity:0; transition:opacity .2s; background:linear-gradient(currentColor 0 0) 0 0 / 84% 9px, linear-gradient(var(--sub) 0 0) 0 26px / 100% 5px, linear-gradient(var(--sub) 0 0) 0 42px / 70% 5px; background-repeat:no-repeat; }
      .ud-lift [data-lv="1"] .el::before{ background:linear-gradient(#fff 0 0) 50% 50% / 80% 8px no-repeat; }
      .ud-lift [data-lv="3"] .el::before{ background:linear-gradient(var(--sub) 0 0) 0 8% / 78% 6px, linear-gradient(var(--sub) 0 0) 0 50% / 100% 6px, linear-gradient(var(--sub) 0 0) 0 92% / 78% 6px; background-repeat:no-repeat; }
      .ud-lift [data-lv="4"] .el::before{ background:linear-gradient(var(--sub) 0 0) 0 30% / 100% 6px, linear-gradient(var(--sub) 0 0) 0 75% / 60% 6px; background-repeat:no-repeat; }
      .ud-lift [data-lv="5"] .el::before{ background:linear-gradient(currentColor 0 0) 0 0 / 100% 9px, linear-gradient(var(--sub) 0 0) 0 26px / 80% 5px, linear-gradient(var(--safe) 0 0) 0 100% / 90% 20px; background-repeat:no-repeat; }
      .ud-lift .page:has([name=tilt]:checked) .el::before{ opacity:1; } .ud-lift .tx{ transition:opacity .1s; } .ud-lift .page:has([name=tilt]:checked) .tx{ opacity:0; }
      .ud-lift .page:has([name=tilt]:checked) .el::after{ content:""; position:absolute; inset:-10px -1px; }      /* たおすと小さく見えるので、押せる所を44pxまで広げる */
      .ud-lift .no{ padding:1px 2px 3px; font-size:12px; }
    }
    @media (prefers-reduced-motion:reduce){ .ud-lift{ --t:.01s; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)];
    const LV = [['ボタン', 'その場で押す物。押すと影が消え、床に着きます。'],
      ['カード', '押せるかたまり。押すと、1の高さまで下がります。'],
      ['メニュー', '一時だけ開く物。本番では、外を押すと閉じる作りにします。'],
      ['知らせ', '画面の上に、しばらく出る物。下の画面はそのまま使えます。'],
      ['ダイアログ', '答えるまで、下の画面を使えなくする物。いつもいちばん手前です。']];
    const get = (n) => getComputedStyle(root).getPropertyValue(n).trim(), val = (i) => get('--lv' + i), five = (k, sp) => LV.map((l, i) => `${sp}--lv${i + 1}: ${get('--' + k + (i + 1))};  /* ${l[0]} */`).join('\n');
    const css = () => `:root{\n${five('lv', '  ')}\n}\n/* 暗い画面。面も、高い物ほど明るくする */\n@media (prefers-color-scheme:dark){\n  :root{\n${five('dk', '    ')}\n${[2, 3, 4, 5].map((n) => `    --face${n}: ${get('--face' + n)};`).join('\n')}\n  }\n}`;      // 値はCSSに1か所だけ。表も、写す文も、そこから作る
    let now = 3, timer = 0, told = false; $$('.pc .el').forEach((e) => { const lv = e.parentNode.dataset.lv, n = document.createElement('strong'); n.className = 'no'; n.setAttribute('aria-hidden', 'true'); n.innerHTML = `<b>${lv}</b>${LV[lv - 1][0]}`; e.after(n); e.setAttribute('aria-describedby', 'ud-lift-f'); });
    $('.five').insertAdjacentHTML('beforeend', LV.map((l, i) => `<label class="lvl"><input type="radio" name="ud-lift-l" value="${i + 1}"${i + 1 === now ? ' checked' : ''}><i style="box-shadow:var(--lv${i + 1})">${i + 1}</i>${l[0]}<span>ずれ${val(i + 1).split(' ')[1]}、ぼけ${val(i + 1).split(' ')[2]}</span></label>`).join(''));
    function paint(){
      const same = $('[name=same]').checked; $$('.pc').forEach((p) => p.classList.toggle('chosen', +p.dataset.lv === now)); $$('.lvl input')[now - 1].checked = true;
      // 部品のすぐ上に出す、いま選んでいる段の決まり。全部同じ影の時は、見えている影とちがう事も書く
      const [, y, b] = val(now).split(' '), rule = `ずれ${y}、ぼけ${b}`; if (told) $('.first').textContent = `${now} ${LV[now - 1][0]}：` + (same && now !== 3 ? `本来は、${rule}。いまは3の影です。` : rule);
      $('.use').textContent = same ? '全部を3の影にした、まちがいの例です。メニューとダイアログのどちらが手前か、影では分かりません。' : LV[now - 1][1] + ($('[name=dark]').checked && now > 1 ? '暗い画面では、面も1段ぶん明るくします。' : '') + ($('[name=tilt]').checked ? '線の長さが床からの高さで、影のずれの8倍です。' : '');
    }
    // 続けて押した2回目（0.4秒以内）が、送って動いた画面の別の所に当たったら、受けない。焦点も外さない
    let tap = { t:-999 }, slip = false, hand = false; const on = (e) => e.target.closest('label, button, textarea');
    root.addEventListener('mousedown', (e) => {
      const again = e.timeStamp - tap.t < 400 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 24; slip = again && on(e) !== tap.on;
      if (again && !e.target.closest('input, textarea') || slip) e.preventDefault(); if (!again) tap = { t:e.timeStamp, x:e.clientX, y:e.clientY, on:on(e) };
    });
    root.addEventListener('pointerdown', () => { hand = true; }, true); root.addEventListener('keydown', () => { hand = slip = false; }, true);
    // 自分で押した結果が画面の外に出る時だけ、見える所まで送る
    let real = false; root.addEventListener('click', (e) => { if (slip){ slip = false; e.preventDefault(); e.stopPropagation(); } real = e.isTrusted; }, true);
    const toView = (e, block = 'nearest') => { if (real) e.scrollIntoView({ block, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); };
    const view = $('.view3'), bar = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0, room = () => innerHeight - bar();      // ページの上に残る帯（scroll-padding）の下だけを、見えている所として数える
    const seen = () => { const r = view.getBoundingClientRect(); return (Math.min(r.bottom, innerHeight) - Math.max(r.top, bar())) / Math.min(r.height, room()); };
    const choose = (n) => { now = n; told = true; paint(); };
    // 表の行を指で押した時は、見本の同じ部品が見えていなければ、そこまで送る。矢印キーの時は、焦点のある行を画面に残し、使い方の文を見せる
    $$('.lvl input').forEach((r) => r.addEventListener('change', () => {
      choose(+r.value); const e = $('.chosen .el'), s = e.getBoundingClientRect(), up = s.top < bar(), hid = up || s.bottom > innerHeight, beside = $('.rules').offsetTop < view.offsetTop + view.offsetHeight;
      if (!hand || beside && !hid) toView($('.use')); else if (hid) toView(up && view.offsetHeight + $('.first').offsetHeight <= room() ? $('.first') : e);
    }));
    $$('.el').forEach((b) => b.addEventListener('click', () => { choose(+b.parentNode.dataset.lv); toView($('.first')); }));
    $$('.looks input').forEach((c) => c.addEventListener('change', () => {
      paint(); if (c.name === 'tilt' && c.checked) toView(view, view.offsetHeight - 88 > room() ? 'start' : 'nearest');      // ななめにした時は、いちばん高い部品の上のはしまで見せる
      else if (seen() < .6) toView(view);      // ほかは、6割が見えていれば送らない。同じ所をすぐもう一度押せるように
    }));
    $('.take').addEventListener('click', async () => {
      clearTimeout(timer); const box = $('textarea');
      try {
        if (root.dataset.clip === 'off') throw 0;      // data-clip="off" で、写せない時を試せる
        await navigator.clipboard.writeText(css()); box.hidden = true; $('.took').textContent = '写しました。CSSのいちばん上にはって使います。'; timer = setTimeout(() => { $('.took').textContent = ''; }, 5000);
      } catch { $('.took').textContent = '自動では写せませんでした。選んである下の文を、Ctrl＋C（Macは⌘＋C）で写してください。'; box.value = css(); box.hidden = false; box.focus({ preventScroll:true }); box.select(); }
      toView(box.hidden ? $('.took') : box);
    });
    paint();
    return () => clearTimeout(timer);
  },
  states:[
    { t:'正面', note:'見本の部品を押すと、右の表でその段が選ばれます。「出荷する」と「布テープ」は、押すと1段下がります。' },
    { t:'ななめから見た', note:'同じ部品が、低い順に並んで浮きます。線の長さが床からの高さで、影のずれの8倍です。', do:async (u) => { await u.wait(80); u.check('[name=tilt]', true); await u.wait(600); } },
    { t:'ダイアログを選んだ', note:'選んだ段の部品に、だいだいの枠が付きます。', do:async (u) => { await u.wait(80); u.check('[name=tilt]', true); u.click('.lvl input[value="5"]'); await u.wait(600); } },
    { t:'まちがいの例', note:'全部を同じ影にすると、重なりの順が分からなくなります。', do:async (u) => { await u.wait(80); u.check('[name=same]', true); await u.wait(200); } },
    { t:'暗い画面', note:'影だけでは見えにくいので、高い物ほど面を明るくします。', do:async (u) => { await u.wait(80); u.check('[name=dark]', true); u.click('.lvl input[value="4"]'); await u.wait(300); } },
    { t:'写せない', note:'ブラウザに止められた時は、文を選んだ形で出し、手で写せるようにします。', do:async (u) => { u.root.dataset.clip = 'off'; u.click('.take'); await u.wait(80); delete u.root.dataset.clip; } },
  ],
  from:[['motion-3d/light', '白い壁に、低い光が船と波をうかび上がらせる', '色を変えずに、影だけで高さを見せる'], ['motion-3d/light', 'ろうそくが短くなると、積み木の村が大きな街になる', '光は1つ。どの影も、同じ光の向きにそろえる']],
  recipe:[['影のずれ', '1・3・8・14・24px（真下だけ）'], ['影のぼけ', 'ずれの2倍（2・6・16・28・48px）'], ['影の濃さ', '34・26・28・32・40%。暗い画面は60%'], ['暗い画面の面', '床 #1b2024 から、#262c31、#30373d、#3a4249、#454e56'], ['ななめの向き', '48度たおす。部品は低い順に、横1列へ並ぶ。0.55秒'], ['浮く高さ', '影のずれの8倍（8・24・64・112・192px）。ななめの時だけ'], ['押した時', '1段下の影にして、1px下げる']],
  reduce:'ななめへ変わる途中を省き、向きと並びがすぐ変わります。影の値は同じです。',
  prompt:`倉庫の在庫システムのために、影の高さの決まりを見せるページを作ってください。HTML・CSS・JavaScriptだけで作ります。
【決まり】影は5段階だけ。光は真上から。ぼけは、ずれの2倍。値はCSSの変数に1か所だけ書き、表も見本もそこから作る。影の色は rgb(18 24 30)、暗い画面では黒の60%。
・1 ボタン：ずれ1px、濃さ34%
・2 カード：3px、26%。暗い画面の面は #262c31
・3 メニュー：8px、28%。#30373d
・4 知らせ：14px、32%。#3a4249
・5 ダイアログ：24px、40%。#454e56
・床は #e4e7ea、暗い画面では #1b2024
【見本】左に、1つの在庫の画面を置く。床は「3番の棚」の一覧（段ボール42／気泡シート18／あて名の紙260／すき間の紙35／布テープ0）。その上に、右上のボタン「出荷する」、カード「布テープ　残り0。月曜に20届く」、行から出るメニュー「数を直す・場所を移す・札を刷る」、左下の知らせ「出荷しました」、右下のダイアログ「棚を空にしますか　355個を0にします。［空にする］」。上に「部品は見本です。押すと、その影の決まりが出ます。」と書き、押したらそこに「3 メニュー：ずれ8px、ぼけ16px」のように値を出す。
【ななめから見る】主役は5つの高さのちがいだけ。画面が0.55秒で48度たおれ（回さない）、一覧の字は消えて線だけになる。5つの部品は低い順に横1列へ並びながら、影のずれの8倍（8・24・64・112・192px）まで浮く。床に部品の形の影、床から部品まで高さの線を引く。番号と名前の札は床の手前に1列に並べ、線・札・部品をどれも重ねない。押した時は、いちばん高い部品の上のはしが見えるまで画面を送る（ページの上に残る帯の高さを引いて数える）。スマホでは、部品の中の字を、見出しと文の形の太い線に替える。
【表】右に「影の高さの決まり」「光は真上から。高い物ほど、影は下へずれてぼけます。ぼけは、ずれの2倍です。」と5段階を並べ、選ぶと見本の同じ部品に枠を付け、使い方を書く。押した結果が画面の外に出る時は、見える所まで送る。スマホで表の行を指で押し、見本の同じ部品が見えていない時は、そこまで送る（矢印キーの時は、焦点のある行を画面に残す）。続けて押した2回目が、送って動いた別の部品に当たっても受けない。
・1「その場で押す物。押すと影が消え、床に着きます。」
・2「押せるかたまり。押すと、1の高さまで下がります。」
・3「一時だけ開く物。本番では、外を押すと閉じる作りにします。」
・4「画面の上に、しばらく出る物。下の画面はそのまま使えます。」
・5「答えるまで、下の画面を使えなくする物。いつもいちばん手前です。」
・ななめの時は「線の長さが床からの高さで、影のずれの8倍です。」、暗い画面では「暗い画面では、面も1段ぶん明るくします。」を足す
【切りかえ】「暗い画面」は影を濃くし、高い物ほど面を明るくする。「全部同じ影にする」は、まちがいの例で、「全部を3の影にした、まちがいの例です。メニューとダイアログのどちらが手前か、影では分かりません。」と書く。暗い画面では、面の明るさも3にそろえる。この間に部品を選んだら「5 ダイアログ：本来は、ずれ24px、ぼけ48px。いまは3の影です。」のように、本来の値と分けて書く。
【押した時】ボタンとカードは、1段下の影になり1px下がる。
【写す】「5段階のCSSを写す」で、両方の画面の変数をまとめて写し、「写しました。CSSのいちばん上にはって使います。」。止められたら、文を選んだ形で出し、「自動では写せませんでした。選んである下の文を、Ctrl＋C（Macは⌘＋C）で写してください。」と書く。
【見た目】灰色の面に、強い色は安全色のだいだい（#c43c06）だけ。角は3px。
【動きを減らす設定】途中を省く。`,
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

(function(){
const { TAU, track, ease, ik2, lerp, damp, clamp } = MX;
TABS.push({ id:'build', label:'建設機械', icon:'⚙', intro:'試作', sections:[{ title:'試作', layout:'cards lg', items:[
{ name:'油圧ショベルの掘る動き', en:'Excavator', desc:'試作', wide:true, h:380, init:(el) => MX.view3(el, (S) => {
  const { T } = S, Y = S.mat(0xe0a11b, .42, .1), D = S.mat(0x2b2d2f, .7, .2), K = S.mat(0x17181a, .85), M = S.mat(0xb9bcc0, .22, .95), G = S.mat(0x27343b, .08, .3, { transparent:true, opacity:.75 }), soil = S.mat(0x6d5540, 1);
  // 履帯
  const base = S.group(), shoes = [], tr = 1.02, tl = 1.05, P = 2 * tl * 2 + TAU * .36;
  for (const z of [-.82, .82]){
    S.box3(2.0, .42, .34, D, .06, base).position.set(0, .38, z);
    for (const x of [-1.05, 1.05]){ const w = S.cyl(.31, .36, K, 28, base); w.rotation.x = Math.PI / 2; w.position.set(x, .38, z); }
    for (let i = 0; i < 7; i++){ const w = S.cyl(.12, .38, M, 18, base); w.rotation.x = Math.PI / 2; w.position.set(-.78 + i * .26, .17, z); }
    for (let i = 0; i < 38; i++){ const s = S.box3(.145, .05, .5, K, .012, base); shoes.push({ s, i, z }); }
  }
  S.box3(1.3, .3, 1.3, D, .05, base).position.y = .62; const ring = S.cyl(.55, .16, M, 40, base); ring.position.y = .83;
  // 上部旋回体
  const up = S.group(); up.position.y = .92;
  S.box3(2.3, .16, 1.75, D, .05, up).position.set(-.25, .06, 0); S.box3(1.15, .8, 1.7, Y, .12, up).position.set(-.85, .52, 0); S.box3(.42, .72, 1.76, Y, .16, up).position.set(-1.42, .44, 0);
  S.box3(1.05, 1.18, .72, Y, .1, up).position.set(.35, .74, .5); S.box3(1.09, .66, .6, G, .05, up).position.set(.36, .92, .5); S.box3(.78, .62, .75, G, .04, up).position.set(.3, .93, .5);
  for (let i = 0; i < 6; i++) S.box3(.5, .025, .02, D, 0, up).position.set(-.85, .3 + i * .075, .86);
  const ex = S.cyl(.055, .4, D, 16, up); ex.position.set(-.9, 1.1, -.45);
  // ブーム・アーム・バケット（z=-0.12 の面で動く）
  const slab = (pts, d, mat, p) => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const g = new T.ExtrudeGeometry(s, { depth:d, bevelEnabled:true, bevelSize:.025, bevelThickness:.025, bevelSegments:2 }); g.translate(0, 0, -d / 2); return S.add(g, mat, p); };
  const L1 = 2.55, L2 = 1.55, boom = S.group(up), arm = S.group(up), bk = S.group(up); [boom, arm, bk].forEach(g => g.position.z = -.12);
  slab([[-.12, -.14], [1.1, .34], [2.55, -.1], [2.6, .08], [1.3, .72], [1.0, .74], [-.12, .15]], .26, Y, boom); slab([[-.42, .02], [-.36, .26], [.1, .2], [1.6, .07], [1.6, -.08], [0, -.16]], .2, Y, arm);
  { const s = [[-.06, .1], [.12, .14], [.5, -.02], [.66, -.32], [.58, -.62], [.28, -.74], [.02, -.6], [.05, -.55], [.27, -.66], [.52, -.56], [.58, -.32], [.44, -.08], [.1, .04]]; slab(s, .74, D, bk); for (const z of [-.37, .37]) slab([[-.06, .1], [.12, .14], [.5, -.02], [.66, -.32], [.58, -.62], [.28, -.74], [.02, -.6]], .02, D, bk).position.z = z; for (let i = 0; i < 5; i++){ const t = S.box3(.16, .05, .07, M, .01, bk); t.position.set(-.04, -.58, -.32 + i * .16); t.rotation.z = -.35; } }
  const heap = S.add(new T.IcosahedronGeometry(.3, 2), soil, bk); heap.position.set(.3, -.34, 0); heap.scale.set(1, .9, 1.15);
  const pins = [[boom, 0, 0], [arm, 0, 0], [bk, 0, 0]].map(([g]) => { const p = S.cyl(.075, .46, M, 20, g); p.rotation.x = Math.PI / 2; return p; });
  // 油圧シリンダー：両端の点を結んで、筒と棒を伸び縮みさせる
  const V = (g, x, y, z) => g.localToWorld(new T.Vector3(x, y, z)), cyls = [];
  const cylr = (ga, a, gb, b, r, len) => { const o = S.group(), t = S.cyl(r, len, D, 20, o), q = S.cyl(r * .55, len, M, 20, o); cyls.push({ ga, a, gb, b, o, t, q, len }); };
  cylr(up, [.62, -.02, .1], boom, [1.15, .4, .2], .085, 1.05); cylr(up, [.62, -.02, -.34], boom, [1.15, .4, -.2], .085, 1.05); cylr(boom, [1.05, .8, 0], arm, [-.38, .2, 0], .08, 1.0); cylr(arm, [.1, .27, 0], bk, [.1, .2, 0], .06, .95);
  // 地面：掘る穴と、積む山
  const hole = S.add(new T.SphereGeometry(.8, 28, 16), soil); hole.scale.set(1.15, .12, .75); hole.position.set(3.5, 0, 0); const pile = S.add(new T.ConeGeometry(1, .7, 9, 4), soil); pile.position.set(-.2, .3, -3.3);
  { const p = pile.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + MX.noise(i * 1.7) * .09, p.getY(i) + MX.noise(i, 5) * .05, p.getZ(i) + MX.noise(i, 9) * .09); pile.geometry.computeVertexNormals(); }
  const clods = [...Array(26)].map((_, i) => { const m = S.add(new T.DodecahedronGeometry(.05 + (i % 5) * .014), soil); m.visible = false; return { m, k:i / 26 }; });
  const DUR = 9; let sw = 0;
  // 先端（バケットのピン）の道筋 [x, y]、バケットの角度、旋回
  const tip = [[0, [3.35, .62]], [1.1, [3.55, .1]], [2.3, [2.55, -.05]], [3.2, [2.35, 1.35]], [4.6, [2.65, 1.55]], [5.6, [2.75, 1.6]], [7.4, [3.1, 1.3]], [9, [3.35, .62]]];
  const cur = [[0, .55], [1.1, .3], [2.3, -.75], [3.1, -1.15], [4.7, -1.15], [5.6, 1.0], [7, .7], [9, .55]], sws = [[0, 0], [3, 0], [4.8, 1.48], [5.8, 1.48], [7.6, 0], [9, 0]], load = [[0, 0], [1.2, 0], [2.4, 1], [4.8, 1], [5.5, 0], [9, 0]];
  S.frame = (dt, t) => {
    const u = t % DUR, [x, y] = track(tip, u, ease.inOutSine), a = track(cur, u, ease.inOutSine), s = track(sws, u, ease.inOutCubic), k = ik2(.62, .28, x, y - .55, L1, L2, 1);
    up.rotation.y = s; boom.position.set(.62, .28, -.12); boom.rotation.z = k.a; arm.position.set(k.ax, k.ay, -.12); arm.rotation.z = k.b; bk.position.set(k.x, k.y, -.12); bk.rotation.z = k.b + 1.2 + a;
    heap.scale.setScalar(Math.max(.001, track(load, u))); pile.scale.set(1, .8 + .2 * ease.outCubic(MX.inv(5.2, 6, u)), 1);
    S.scene.updateMatrixWorld(true);
    for (const c of cyls){ const p = V(c.ga, ...c.a), q = V(c.gb, ...c.b), d = q.clone().sub(p), L = d.length(); c.o.position.copy(p); c.o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); c.t.position.y = c.len * .5; c.q.position.y = L - c.len * .5; }
    const bp = V(bk, .1, -.6, 0); clods.forEach(({ m, k }) => { const q = (u - 4.95 - k * .55) / .55; m.visible = q > 0 && q < 1; if (m.visible) m.position.set(bp.x + MX.noise(k * 90) * .28, lerp(bp.y, .45, q * q), bp.z + MX.noise(k * 90, 7) * .28); });
    shoes.forEach(({ s, i, z }) => { const R = .36, st = 2.1, per = 2 * st + TAU * R; let d = (i / 38) * per, x, y, r; if (d < st){ x = -1.05 + d; y = .38 + R; r = 0; } else if ((d -= st) < Math.PI * R){ const a = d / R; x = 1.05 + Math.sin(a) * R; y = .38 + Math.cos(a) * R; r = -a; } else if ((d -= Math.PI * R) < st){ x = 1.05 - d; y = .38 - R; r = Math.PI; } else { const a = (d - st) / R; x = -1.05 - Math.sin(a) * R; y = .38 - Math.cos(a) * R; r = Math.PI - a; } s.position.set(x, y, z); s.rotation.z = r; });
  };
}, { cam:[6.2, 4.6, 8.6], target:[.9, 1.0, -.5], fov:30, floor:true, shadow:6, bg:'linear-gradient(#cfd9dc, #e9e4d8 62%, #d8cdb8)', label:'油圧ショベルが土を掘り、旋回して、横の山に積む' }) } ] }] });
})();

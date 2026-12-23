/* ---- 形の道具（この下の見本で使い回す） ---- */
// 角の丸い箱。角の丸みを変えずに、幅・高さ・奥行きだけを伸び縮みさせる
const sbox = (S, R, mat, r, parent) => { const g = rbox(S, 1, 1, 1, r, 4), b = g.attributes.position.array.slice(), m = R.add(g, mat, parent); m.size = (a, h, d) => { const p = g.attributes.position.array, H = [a, h, d]; for (let i = 0; i < p.length; i++){ const v = b[i]; p[i] = Math.sign(v) * (H[i % 3] / 2 - (.5 - abs(v))); } g.attributes.position.needsUpdate = true; g.computeBoundingSphere(); return m; }; return m; };
// ふくらんだクッション（角の丸い箱と玉の中間の形）。e が小さいほど箱に近い
const puff = (T, e = .32, e2 = .42) => { const pw = (v, k) => Math.sign(v) * pow(abs(v), k); return loft(T, 26, 56, (u, v, o) => { const a = (u - .5) * PI, b = v * TAU, c = pw(cos(a), e2); o[0] = c * pw(cos(b), e) / 2; o[1] = pw(sin(a), e2) / 2; o[2] = -c * pw(sin(b), e) / 2; }); };

/* ================= 角を曲がれるか、運んでみるソファ =================
   床に落とした形（長い辺 a・短い辺 b の四角）が、幅 w の廊下の直角の角を通れるかを計算する。
   ・向きを変えずに横へずらす … 長い辺が廊下に入ればよい。あまりは w−a
   ・外がわの2つの壁にそわせて t 度回す … 内がわの角までの距離は w·sin t＋w·cos t−a·sin t·cos t。45度でいちばん狭く、あまりは w×1.414−a÷2−b
   立てる時は、床の形が「奥行き×高さ」になる。ただし、起こす途中の対角線が天井より低いこと */
const SOFA = `<div class="side"><p class="ttl">ソファは廊下の角を曲がれるか</p><p class="num"></p><p class="msg"></p>
${radios('up', '運び方', [['0', 'そのまま'], ['1', '立てる']], '0')}${slider('L', 'ソファの長さ', 120, 240, 5, 180)}${slider('d', 'ソファの奥行き', 65, 110, 5, 80)}${slider('w', '廊下の幅', 70, 130, 5, 90)}
<button type="button" class="go">入口から運んでみる</button></div><svg class="ov" aria-hidden="true"></svg><div class="loupe" aria-hidden="true"><svg viewBox="-60 -60 120 120"><polygon class="so"/><path class="wa" d="M0 0H90V90H0Z"/><path class="gap"/></svg><b></b></div>`;
function sofa(el){ return app(el, 'sofa', 'ソファが廊下の角を曲がれるか確かめる画面', '変えると、いちばん狭い所で止まります。', SOFA, (S) => {
  const { T } = S, q = (k) => $(S.box, `input[data-k=${k}]`), out = (k) => q(k).previousElementSibling, ups = $$(S.box, '[data-k=up] input'), num = $(S.box, '.num'), msg = $(S.box, '.msg'), go = $(S.box, '.go'), ov = $(S.box, '.ov'), lp = $(S.box, '.loupe'), lb = $(lp, 'b'), so = $(lp, '.so'), gp = $(lp, '.gap');
  const env = room(S, '#eaf0f6', '#cfc6b8', [[-7, 6, 4, 8, 7, '#fff4e4', 5, .6], [6, 5, -6, 7, 5, '#cfe0f5', 2.2, .6], [0, 10, 0, 9, 9, '#ffffff', 2, .8]]);
  const R = cine(S, { bg:'#8fa3b3', fov:18, pos:[3.3, 9.6, 9.9], tgt:[.42, .12, .2], shift:[.155, .01], nar:{ fov:20.5, pos:[3.1, 10.8, 9.6], tgt:[.42, 0, .1], shift:[0, 0], vig:.05 }, env, envK:.74, key:{ at:[-3.6, 6.4, 4.2], color:'#fff0da', k:2.5, soft:.2, box:4.2, bias:.0009 }, ao:[.3, .85], exp:1.04, vig:.14, near:1, far:40 });
  const uw = { value:1 }, XR = 2.35, ZR = 1.75, H = .58, TH = .11, HT = .8, CEIL = 2.4;
  const table = skin(S, { color:'#8fa3b3', roughness:.9 }, { color:'diffuseColor.rgb *= .97 + .05 * fb2(vW.xz * 3.);' }), plaster = skin(S, { color:'#f6f2ea', roughness:.88 }, { color:'diffuseColor.rgb *= .965 + .05 * fb2(vW.xz * 9. + vW.y * 7.);' }), cut = skin(S, { color:'#33445a', roughness:.7 });
  const fl = skin(S, { color:'#efe9de', roughness:.62 }, { uniforms:{ uw }, color:`vec2 p = vW.xz; bool a = p.y > -uw && p.y < 0. && p.x > -uw, b = p.x > -uw && p.x < 0. && p.y > -uw; if (a || b){ vec2 q = p.y < 0. ? p.yx : p; float k = floor(q.x / .13), o = h2(vec2(k, 3.)) * 1.3, j = floor((q.y + o) / 1.1); float g = h2(vec2(k, j)); vec3 c = mix(vec3(.62,.43,.27), vec3(.74,.55,.36), g); c *= .9 + .2 * n2(vec2(q.x * 70., q.y * 4. + g * 40.)); float e = min(fract(q.x / .13), 1. - fract(q.x / .13)) * .13; c *= mix(.62, 1., smoothstep(.0, .006, e)); diffuseColor.rgb = c; }` });
  { const g = new T.PlaneGeometry(60, 60); g.rotateX(-PI / 2); R.add(g, table).position.y = -.16; }
  const base = R.add(rbox(S, XR + 1.62, .15, ZR + 1.62, .02), fl); base.position.set((XR - 1.62) / 2, -.075, (ZR - 1.62) / 2);
  const land = R.add(rbox(S, 2.9, .15, 2.1, .02), fl); land.visible = false;   // 廊下の入口の外の床。入らない大きさの時だけ、ここに止める
  // 壁：白い石こうの体に、切り口だけ紺をのせる
  const wall = (p, len, along) => { const g = R.group(p), a = R.add(new T.BoxGeometry(along ? len : TH, H, along ? TH : len), plaster, g), b = R.add(new T.BoxGeometry((along ? len : TH) + .002, .012, (along ? TH : len) + .002), cut, g); a.position.y = H / 2; b.position.y = H + .005; return g; };
  const outA = R.group(), outB = R.group(); wall(outA, XR + 1.4 + TH, 1); wall(outB, ZR + 1.4, 0);
  const inA = wall(null, XR, 1); inA.position.set(XR / 2, 0, TH / 2); const inB = wall(null, ZR - TH, 0); inB.position.set(TH / 2, 0, TH + (ZR - TH) / 2);
  if (!R.nar){ const g = R.group(); g.position.set(1.12, 0, .95); const w = skin(S, { color:'#faf7f0', roughness:.85 }); R.add(lathe(T, [[0, 0], [.30, 0, .02], [.30, .03, .015], [.04, .04, .02], [.04, .40], [.36, .41, .012], [.36, .44, .012], [0, .44]], 64), w, g); for (let i = 0; i < 3; i++){ const a = i * TAU / 3 + .5, m = R.add(lathe(T, [[0, 0], [.15, 0, .02], [.17, .26, .03], [0, .27]], 40), w, g); m.position.set(cos(a) * .52, 0, sin(a) * .52); } R.add(lathe(T, [[0, 0], [.06, 0, .01], [.085, .1, .02], [.07, .13], [0, .11]], 40), skin(S, { color:'#33445a', roughness:.4 }), g).position.y = .44; }
  // ソファ：からし色のベルベット。sg＝床の形の置き場所、gi＝起こす角度
  const vel = skin(S, { color:'#d99a1c', roughness:.82, sheen:1, sheenRoughness:.42, sheenColor:'#ffd98a' }, { color:'float n = fb3(vO * 5. + 3.); diffuseColor.rgb *= .88 + .24 * smoothstep(.32, .66, n);', normal:'normal = bumpN(normal, n3(vO * 260.) * .0012);' }), leg = skin(S, { color:'#3a2417', roughness:.45 });
  const sg = R.group(), gi = R.group(sg), bs = sbox(S, R, vel, .05, gi), bk = sbox(S, R, vel, .075, gi), ar = [0, 1].map(() => sbox(S, R, vel, .07, gi)), pg = puff(T), cs = Array.from({ length:3 }, () => R.add(pg, vel, gi)), bc = Array.from({ length:3 }, () => R.add(pg, vel, gi)), lg = Array.from({ length:4 }, () => R.add(new T.CylinderGeometry(.022, .014, .13, 20), leg, gi));
  const fit = (L, d) => { bs.size(L - .04, .2, d - .02).position.set(0, .22, 0); bk.size(L, .66, .17).position.set(0, .47, -d / 2 + .085); ar.forEach((m, i) => m.size(.16, .42, d).position.set((i ? 1 : -1) * (L / 2 - .08), .35, 0)); const n = L < 1.65 ? 2 : 3, W = (L - .33) / n; for (let i = 0; i < 3; i++){ cs[i].visible = bc[i].visible = i < n; const x = (i - (n - 1) / 2) * W; cs[i].scale.set(W * 1.0, .19, d - .19); cs[i].position.set(x, .385, .075); bc[i].scale.set(W * .97, .36, .17); bc[i].position.set(x, .60, -d / 2 + .215); bc[i].rotation.x = -.16; } lg.forEach((m, i) => m.position.set((i % 2 ? 1 : -1) * (L / 2 - .1), .065, (i < 2 ? 1 : -1) * (d / 2 - .09))); };
  // 計算。長さの単位は m。a≧b の四角が、幅 w の角を通れるか
  const f = (w, a, t) => w * (sin(t) + cos(t)) - a * sin(t) * cos(t);
  const solve = (x, y, w) => { const a = max(x, y), b = min(x, y), mt = w - a, mr = min(w, f(w, a, PI / 4)) - b, m = max(mt, mr), o = { a, b, m, kind:mt >= mr ? 'move' : 'turn', ok:m > -1e-9, enter:w - b > -1e-9, ts:PI / 4 }; if (!o.ok && o.enter){ let p = 0, r = PI / 4; for (let i = 0; i <= 400; i++){ const t = i / 400 * PI / 4; if (f(w, a, t) < b){ r = t; break; } p = t; } for (let i = 0; i < 30; i++){ const c = (p + r) / 2; f(w, a, c) < b ? r = c : p = c; } o.ts = p; } return o; };
  const st = { pan:0, L:1.8, d:.8, w:.9, up:0, u:1, phi:0, yaw:0, o:null }; const cm = (v) => floor(v * 100 + 1e-6), cmUp = (v) => ceil(v * 100 - 1e-6);
  const read = () => { for (const k of ['L', 'd', 'w']){ st[k] = +q(k).value / 100; text(out(k), q(k).value + 'cm'); } st.up = +ups.find(r => r.checked).value; const { L, d, w } = st, A = solve(L, d, w), B = solve(d, HT, w), diag = hypot(L, min(d, HT)), rise = diag <= CEIL + 1e-9, upOk = B.ok && rise, o = st.o = st.up ? B : A; st.rise = rise; fit(L, d); uw.value = w;
    outA.position.set((XR - w - TH) / 2, 0, -w - TH / 2); outA.children[0].children.forEach(m => m.scale.x = (XR + w + TH) / (XR + 1.4 + TH)); outB.position.set(-w - TH / 2, 0, (ZR - w) / 2); outB.children[0].children.forEach(m => m.scale.z = (ZR + w) / (ZR + 1.4));
    let n, a, b; const ok = st.ok = o.ok && (!st.up || rise); n = ok ? '曲がれます' : '曲がれません'; b = '';
    if (ok){ a = o.m < .01 ? 'あまりは1cmもありません。' : `いちばん狭い所で、${cm(o.m)}cmあまります。`; b = o.m < .1 ? '手の厚みを考えると、きびしい広さです。' : '手の厚みは入れていません。'; }
    else if (st.up && !rise){ n = '起こせません'; a = `起こす途中で、ななめの長さが${cmUp(diag)}cm。`; b = `天井の${CEIL * 100}cmにつかえます。`; }
    else { a = o.enter ? `いちばん狭い所で、${cmUp(-o.m)}cm足りません。` : `まっすぐの所でも、${cmUp(o.b - w)}cm足りません。`; if (!st.up) b = upOk ? '立てて運ぶと、曲がれます。' : '立てて運んでも、通せません。'; }
    text(num, n); num.dataset.s = ok ? 'ok' : 'ng'; html(msg, lines(a, b)); S.dirty = true; return n + '。' + a + b; };
  const outK = (o) => st.w + ZR - o.a - .04, inK = (o) => st.w + XR - o.a - .04;
  const probe = () => { const o = st.o; if (st.up && !st.rise) return .45; return !o.enter ? 0 : !o.ok ? 1 + o.ts / (PI / 2) : o.kind === 'turn' ? 1.5 : 2 + max(.02, st.w - o.b / 2) / outK(o); };   // いちばん狭い所
  const pose = () => { const o = st.o, u = st.u, t = o.kind === 'turn' || !o.ok ? clamp(u - 1) * PI / 2 : 0, ix = u < 1 ? (1 - u) * inK(o) : 0, oz = u > 2 ? (u - 2) * outK(o) : 0; if (!o.enter) return { x:XR + .02 + max(o.a / 2, st.L / 2 * cos(st.phi) + HT / 2 * sin(st.phi)) + u * .45, z:-st.w / 2, t:0 }; return { x:o.a * cos(t) / 2 + sin(t) * o.b / 2 + ix - st.w, z:o.a * sin(t) / 2 + cos(t) * o.b / 2 + oz - st.w, t }; };
  const to = (b, ms, e, done, o = {}) => { const a = st.u; S.go('run', ms, (k) => { st.u = lerp(a, b, k); }, { ease:e, done, ...o }); }, settle = (ms = 520) => { to(probe(), ms, ease.outCubic); S.set(); };
  const run = () => { S.say(read()); const o = st.o; if (S.rm){ st.u = probe(); S.set(); return; } if (st.up && !st.rise){ st.lift = 1; S.go('lift', 1600, (k) => { st.lift = 1 - .5 * sin(PI * k); }, { ease:ease.linear }); S.set(); return; }
    st.u = 0; if (!o.enter){ S.go('run', 1500, (k) => { st.u = k < .6 ? 1.4 * (1 - k / .6) ** 2 : .16 * sin(PI * (k - .6) / .4) * (1 - k); }, { ease:ease.linear }); S.set(); return; }
    const outro = () => to(3, 1500, ease.inOutQuad, () => S.go('run', 1, () => {}, { delay:700, done:() => settle(1300) }));
    to(1, 1400, ease.inOutQuad, () => { if (!o.ok){ const e = 1 + o.ts / (PI / 2); to(e, 700 + 2400 * (e - 1), ease.inOutQuad, () => S.go('run', 700, (k) => { st.u = 1 + (e - 1) * (1 - .3 * sin(PI * 2 * k) ** 2 * (1 - k)); }, { ease:ease.linear })); }
      else if (o.kind === 'turn') to(2, 3300, (x) => { const y = x * 2 - 1; return .5 + .5 * (y * .55 + y * y * y * .45); }, outro); else { st.u = 2; outro(); } }); S.set(); };
  ['L', 'd', 'w'].forEach(k => q(k).addEventListener('input', () => { const s = read(); settle(); S.say(s); })); ups.forEach(r => r.addEventListener('change', () => { const s = read(); settle(900); S.say(s); })); go.onclick = run; once(go);
  st.lift = 1; S.sim = (dt) => { const p = st.up ? (st.rise ? PI / 2 : asin(clamp(CEIL / hypot(st.L, min(st.d, HT)))) - atan2(min(st.d, HT), st.L)) * st.lift : 0, y = st.up && st.d > HT ? PI / 2 : 0, a = st.phi, b = st.yaw; st.phi = damp(a, p, 5, dt); st.yaw = damp(b, y, 7, dt); if (abs(st.phi - p) + abs(st.yaw - y) < .002){ st.phi = p; st.yaw = y; } const g = st.pan, h = st.o.enter ? 0 : 1; st.pan = abs(g - h) < .003 ? h : damp(g, h, 6, dt); return a !== st.phi || b !== st.yaw || g !== st.pan; };
  // 天井の高さを示す、細い棒
  const rod = R.add(merge(T, [[new T.BoxGeometry(.016, CEIL - H, .016), mtx(T, -.03, (CEIL + H) / 2, -.03)], [new T.BoxGeometry(1.6, .016, .016), mtx(T, .77, CEIL, -.03)], [new T.BoxGeometry(.016, .016, 1), mtx(T, -.03, CEIL, .47)]]), cut, null, false);
  const f0 = R.fov, y0 = R.tgt.y, x0 = R.tgt.x, p0 = R.pos.x;
  S.draw = () => { const { w, L } = st, o = st.o, { x, z, t } = pose(), c = cos(t), s = sin(t), rk = sin(st.phi); { const e = max(0, w - .9) * rk; R.fov = f0 * (1 + .17 * rk + .3 * e); R.tgt.y = y0 + .5 * rk + .45 * e; const g = st.pan; R.tgt.x = x0 + 1.45 * g; R.pos.x = p0 + 1.45 * g; R.fov *= 1 + (R.nar ? .38 : .34) * g; land.visible = !o.enter; land.position.set(XR + 1.45, -.0752, -w / 2); } R.look();   // 立てる時は、上まで入るように少し引く
    sg.position.set(x, 0, z); sg.rotation.y = t; const cy = L / 2 * sin(st.phi) + HT / 2 * cos(st.phi); gi.rotation.set(0, st.yaw, 0, 'YXZ'); gi.rotation.z = st.phi; const lx = -sin(st.phi) * HT / 2, ly = cos(st.phi) * HT / 2; gi.position.set(-lx * cos(st.yaw), cy - ly, lx * sin(st.yaw));
    // 内がわの角（原点）から、床の形までのいちばん近い点
    const W = S.gl.clientWidth, Hh = S.gl.clientHeight, ha = o.a / 2, hb = o.b / 2, px = -x * c + z * s, pz = -x * s - z * c, nx = clamp(px, -ha, ha), nz = clamp(pz, -hb, hb), wx = x + nx * c + nz * s, wz = z - nx * s + nz * c, gap = hypot(wx, wz), on = o.enter && (!st.up || st.rise) && gap < .62, stop = !o.enter && !(st.up && !st.rise) && st.u < .02, here = abs(st.u - probe()) < .02, hot = !o.ok && on && here;
    const P2 = (a, b, h) => R.at(a, b, h).slice(0, 2).map(v => v.toFixed(1)); let v = ''; if (!o.enter){ const c = P2(XR, H, -w); v += `<text x="${(+c[0] - 6).toFixed(1)}" y="${(+c[1] - 14).toFixed(1)}">廊下 ${round(w * 100)}cm</text>`; } else { const a = P2(-w, .01, ZR + .09), b = P2(0, .01, ZR + .09); v += `<path d="M${a}L${b}"/><text x="${((+a[0] + +b[0]) / 2 - 4).toFixed(1)}" y="${((+a[1] + +b[1]) / 2 + 22).toFixed(1)}">廊下 ${round(w * 100)}cm</text>`; }
    rod.visible = rk > .3; if (rk > .3){ rod.position.set(-w, 0, -w); const c = P2(1.62 - w, CEIL, -w); v += `<text class="r" x="${(+c[0] + 6).toFixed(1)}" y="${(+c[1] + 5).toFixed(1)}">天井 ${CEIL * 100}cm</text>`; }
    if (hot) for (const [a, b] of [[o.a * cos(o.ts) - w, -w], [-w, o.a * sin(o.ts) - w], [0, 0]]){ const p = P2(a, .5, b); v += `<circle cx="${p[0]}" cy="${p[1]}" r="9"/>`; }
    if (stop) for (const c of [0, -w]){ const p = P2(XR, .4, c); v += `<circle cx="${p[0]}" cy="${p[1]}" r="9"/>`; }
    const C = R.at(0, H, 0), lx2 = S.small ? C[0] + 8 : W - 156, ly2 = S.small ? C[1] + 26 : Hh - 172; if (on && !S.small) v += `<path class="ld" d="M${P2(0, H, 0)}L${lx2 + 24} ${ly2 + 26}"/>`;
    html(ov, v); ov.setAttribute('viewBox', `0 0 ${W} ${Hh}`); lp.style.transform = `translate(${lx2.toFixed(1)}px, ${ly2.toFixed(1)}px)`;
    // 拡大図：真上から見た角（1cm＝2.2）
    const K = 220; so.setAttribute('points', [[-ha, -hb], [ha, -hb], [ha, hb], [-ha, hb]].map(([a, b]) => `${((x + a * c + b * s) * K).toFixed(1)},${((z - a * s + b * c) * K).toFixed(1)}`).join(' ')); gp.setAttribute('d', gap > .012 ? `M0 0L${(wx * K).toFixed(1)} ${(wz * K).toFixed(1)}` : ''); lp.style.opacity = on ? 1 : 0; text(lb, hot ? `${cmUp(-o.m)}cm 足りない` : here ? (gap < .01 ? '1cm未満' : `すき間 ${cm(gap)}cm`) : `この場所は ${cm(gap)}cm`); lp.dataset.s = hot ? 'ng' : 'ok'; };
  S.reset = () => { ['run', 'lift'].forEach(S.stop); st.lift = 1; q('L').value = 180; q('d').value = 80; q('w').value = 90; ups[0].checked = true; read(); st.u = probe(); st.phi = st.yaw = 0; }; S.reset();
  S.auto = [[1.6, () => S.tap(ups[1].parentNode, () => { ups[1].checked = true; read(); settle(900); })], [4.6, () => S.tap(go, run)], [11.6, S.slide(q('L'), 235, 1500)], [16, () => S.tap(ups[0].parentNode, () => { S.reset(); })]]; S.period = 18;
}); }
IT.sofa = { name:'角を曲がれるか、運んでみるソファ', en:'Will the Sofa Turn the Corner', wide:true, h:510, init:sofa, tags:['買い物', '大きさの確認', '重い', '立体'],
  desc:'家具を買う前に、<b>廊下の角を通せるか</b>を確かめる画面です。長さ・奥行き・廊下の幅を変えると、ソファがいちばん狭い所まで進んで止まり、丸い拡大図に、壁の角とのすき間が実際の比で出ます。そのままではつかえる時も、「立てる」を選ぶと、起き上がって通り抜けます。家具・家電の通販や、引っ越しの見積もりの画面に合います。',
  recipe:[['決めの1枚', '石こうの間取り模型を、右ななめ上から望遠（画角18度）で見下ろす'], ['角の計算', '向きを変えない時のあまり＝廊下の幅−長い辺。回す時のあまり＝廊下の幅×1.414−長い辺÷2−短い辺。大きいほうを使う'], ['立てる時', '床の形は 奥行き×高さ80cm。起こす途中の対角線が、天井240cmより低いこと'], ['見本の結果', '長さ180・奥行き80・廊下90cm：そのままは43cm足りない、立てると10cmあまる'], ['動き', '入口から角まで1.4秒、回すのは3.3秒（45度の前後をゆっくり）、出るのに1.5秒。つかえる時は、角で小さくはね返る。廊下の幅より大きい時は、入口の手前で止まる'], ['素材', 'ソファ：からし色 #d99a1c・粗さ0.82・布の毛（sheen）1.0。壁：石こう #f6f2ea・粗さ0.88。床：幅13cmの板'], ['光', '左手前の上から1つ、色 #fff0da・強さ2.5。影は離れるほどぼける'], ['拡大図', '1cm＝2.2px。つかえた所は赤い丸3つ']],
  reduce:'運ぶ動きは出さず、いちばん狭い所に置いたソファと、結果の文だけがすぐ変わります。',
  prompt:`家具の通販に置く「この廊下の角を曲がれるか」を確かめる画面を、three.js と HTML で作ってください。
【絵】L字の廊下がある間取り模型を、右ななめ上から画角18度の望遠で見下ろします。青灰色の台（#8fa3b3）、白い石こうの壁（#f6f2ea・粗さ0.88・高さ58cmで切り、切り口は紺 #33445a）、幅13cmの板の床。主役は、からし色（#d99a1c）のベルベットのソファで、MeshPhysicalMaterial の sheen を1にします。クッションは、角の丸い箱と玉の中間の形で、ふくらませます。光は左手前の上から1つ（#fff0da・強さ2.5）、影は物から離れるほどぼかします。
【操作】本物の radio で「そのまま／立てる」、range で長さ120〜240cm・奥行き65〜110cm・廊下の幅70〜130cm、ボタン「入口から運んでみる」。
【計算】床に落とした四角の長い辺を a、短い辺を b、廊下の幅を w とします。あまりは「w−a」と「w×1.414−a÷2−b」の大きいほう。0以上なら曲がれます。立てる時の四角は、奥行き×高さ80cm。ただし、起こす途中の対角線（長さと、奥行き・高さの小さいほう）が天井240cmをこえたら「起こせません」と出します。
【動き】ソファは外がわの2つの壁にそって回し、入口から角まで1.4秒、回すのに3.3秒（45度の前後をゆっくり）、出るのに1.5秒。足りない時は、内がわの角に当たる角度を計算してそこで止め、小さくはね返し、当たった3か所に赤い丸を付けます。短い辺が廊下の幅より大きい時は、中に入れず、入口の外の床で止めて、入口の両がわの壁の端に赤い丸を付けます（壁を突き抜けさせない）。
【文字】3Dには貼らず、HTMLで左に大きく「曲がれます／曲がれません」、その下に「いちばん狭い所で、あまりは10cm」。角を真上から見た丸い拡大図も、実際の比で出します。スマホでは模型を上300px、操作を下に置きます。動きを減らす設定では、いちばん狭い所の絵と文だけを変えます。`,
  code:`// 床に落とした四角 x×y が、幅 w の廊下の直角の角を通れるか
function corner(x, y, w){
  const a = Math.max(x, y), b = Math.min(x, y);
  const slide = w - a;                              // 向きを変えずに横へずらす
  const turn  = Math.min(w, w * Math.SQRT2 - a / 2) - b;   // 回しながら曲がる（45度がいちばん狭い）
  return Math.max(slide, turn);                     // 0以上なら通れる
}
// 外がわの壁にそわせて t だけ回した時の、中心の位置と向き
const cx = a * Math.cos(t) / 2 + Math.sin(t) * b / 2;
const cz = a * Math.sin(t) / 2 + Math.cos(t) * b / 2;
sofa.position.set(cx - w, 0, cz - w);               // 内がわの角を原点にする
sofa.rotation.y = t;` };
NOTE.sofa = { source:[['Mushkarov・Nikolov「Moving rectangular sofas」（arXiv 2604.01174）', 'https://arxiv.org/html/2604.01174v1'], ['MathWorld：Moving Ladder Problem', 'https://mathworld.wolfram.com/MovingLadderProblem.html']], checked:CK, verify:'角の式は、上の論文が使う「線と角の距離の最小」と同じ考え方です。幅・長さ・奥行きの全部の組み合わせを、少しずつ動かす総当たりとも比べました。ソファは角のとれていない箱、廊下は直角で同じ幅、手すりやドアは無いものとしています。本物では、手の厚み・手すり・照明の分をさらに引いて、店の人にも確かめてください。' };


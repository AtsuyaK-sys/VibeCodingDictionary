/* ================= 3辺がはがれて、ものさしに並ぶ箱 =================
   箱の横・奥行き・高さに色の帯をはり、はがしてものさしへ1本に並べる。帯の長さは箱の辺そのもの（1＝10cm）なので、並んだ先が3辺の合計になる */
const PCL = [60, 80, 100, 120, 140, 160, 170];
const pclass = (n) => PCL.find(c => n <= c) || 0;   // ちょうど同じ長さは、その区分に入る（以下）
const PARCEL = `<div class="side"><p class="ttl">箱の大きさの区分をしらべる</p><p class="num"></p><p class="msg"></p>${slider('w', '<i class="sw" style="background:#ffc93c"></i>横', 10, 80, 1, 45)}${slider('d', '<i class="sw" style="background:#fff"></i>奥行き', 10, 60, 1, 32)}${slider('h', '<i class="sw" style="background:#ff6a4d"></i>高さ', 3, 60, 1, 26)}</div>${[0, ...PCL].map(c => `<b class="mk" data-c="${c}">${c}</b>`).join('')}<b class="mk sum"></b>`;
function parcel(el){ return app(el, 'parcel', '箱の3辺から、送る時の大きさの区分をしらべる画面', '3つのつまみで、箱の大きさが変わります。', PARCEL, (S) => {
  const { T } = S, q = ['w', 'd', 'h'].map(k => $(S.box, `input[data-k=${k}]`)), num = $(S.box, '.num'), msg = $(S.box, '.msg'), mk = $$(S.box, '.mk:not(.sum)'), sum = $(S.box, '.sum'), nar = S.small;
  const X0 = -8.6, RZ = nar ? 6 : 4.9, BX = nar ? .4 : 3.7, BZ = nar ? -.2 : -.9;   // ものさしの0・手前の位置・箱の中心
  const env = room(S, '#dfe6ff', '#26347e', [[-6, 8, 5, 5, 5, '#ffffff', 5, .4], [8, 5, 3, 4, 8, '#cfdcff', 1.6, .7], [0, 9, -7, 9, 4, '#ffffff', 1.8, .7]]);
  const R = cine(S, { bg:'#2b44b8', fov:24, pos:[1.5, 13.4, 23], tgt:[.1, 1.25, .5], nar:{ fov:2 * atan(9.7 / 33 / S.v.asp) / D2R, pos:[1.2, 25, 28], tgt:[0, .8, 1.7], vig:.05 }, env, envK:.62, key:{ at:[-6.5, 11, 9.5], color:'#fff1d8', k:3.6, soft:.012, box:11, bias:.0008, nb:.02 }, ao:[.5, 1], exp:1.02, vig:.14, near:8, far:150 });
  { const g = new T.PlaneGeometry(300, 300); g.rotateX(-PI / 2); R.add(g, skin(S, { color:'#2440b0', roughness:.92 }, { color:'diffuseColor.rgb *= .93 + .12 * n2(vW.xz * 34.) * n2(vW.xz * 5.);' }), null, false); }
  // 段ボール箱。ふたの合わせ目とガムテープは、今の大きさに合わせて式で描く
  const dim = { value:new T.Vector3(4, 3, 3) }, card = skin(S, { color:'#c99a62', roughness:.88 }, { uniforms:{ dim }, color:`float n = fb3(vO * 9.), f = n3(vec3(vO.x * 6., vO.y * 70., vO.z * 6.)); diffuseColor.rgb *= .84 + .2 * n + .12 * f; float tp = step(.5, vON.y), sd = step(.5, abs(vON.x)), z = abs(vO.z), top = vO.y - dim.y * .5; float seam = tp * smoothstep(.028, .014, z); float tape = smoothstep(.26, .25, z) * max(tp, sd * step(-.7, top)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.27, .13, .045) * (.95 + .12 * n2(vO.xz * 30.)), tape * .82); diffuseColor.rgb *= 1. - seam * .45; diffuseColor.rgb *= 1. - .3 * smoothstep(.035, .0, abs(top + .02)) * (1. - tp) * (1. - tape); vec3 E = dim * .5 - vO * vec3(1., 1., 1.); float be = min(.24, dim.y * .3); if (E.y < be && E.z < be) diffuseColor.rgb = vec3(1., .58, .045); if (E.y < be && E.x < be) diffuseColor.rgb = vec3(.95); if (E.x < be && E.z < be) diffuseColor.rgb = vec3(1., .145, .075);`, rough:'if (abs(vO.z) < .25 && vON.y > .5) roughnessFactor = .32;' }), box = sbox(S, R, card, .045);
  // ものさし：1目もり1cm、10cmごとに長く。区分の境目は太い線
  const L = 17, rul = R.add(rbox(S, L + .5, .1, 1.5, .04), skin(S, { color:'#0f1a52', roughness:.5 }, { color:`if (vON.y > .5){ float x = (vW.x - (${X0.toFixed(2)})) * 10., z = vW.z - ${(RZ - .75).toFixed(3)}, w = max(fwidth(x), .12); float a = abs(fract(x + .5) - .5), b = abs(fract(x / 10. + .5) - .5) * 10., t = 0.; if (x > -.4 && x < 170.4) t = max(smoothstep(w, w * .2, a) * step(z, .3) * smoothstep(1.2, .5, w), smoothstep(w * 1.3, w * .4, b) * step(z, .55)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .9, .78), t);
    float c = 0.; ${PCL.map(v => `c = max(c, 1. - smoothstep(.3, w * .6 + .35, abs(x - ${v}.)));`).join(' ')} diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .9, .78), c * step(z, 1.42)); }` })); rul.position.set(X0 + L / 2, .05, RZ);
  // 帯：長さの向きに40に分けた、うすい板。箱の辺の上と、ものさしの上の2つの形の間を、先からめくれて移る
  const SEG = 40, WID = .6, bands = ['#ffc93c', '#ffffff', '#ff6a4d'].map((c) => { const g = loft(T, SEG, 4, (u, v, o) => { o[0] = o[1] = o[2] = 0; }, false), m = R.add(g, skin(S, { color:c, roughness:.55, side:T.DoubleSide })); m.frustumCulled = false; return m; });
  const v = [4.5, 3.2, 2.6], tg = [4.5, 3.2, 2.6], P = [1, 1, 1], A = new T.Vector3(), B = new T.Vector3(), Wa = new T.Vector3(), Na = new T.Vector3(), o = new T.Vector3();
  const lay = () => { const [w, d, h] = v; box.size(w, h, d); box.position.set(BX, h / 2 + .01, BZ); dim.value.set(w, h, d); const kd = 1 + max(0, h - 3) * .07 + max(0, d - 3.6) * .035; R.pos.set(R.tgt.x + (R.C.pos[0] - R.C.tgt[0]) * kd, R.C.tgt[1] + (kd - 1) * 3 + (R.C.pos[1] - R.C.tgt[1]) * kd, R.C.tgt[2] + (R.C.pos[2] - R.C.tgt[2]) * kd); R.tgt.y = R.C.tgt[1] + (kd - 1) * 3; let acc = 0;
    bands.forEach((m, i) => { const len = v[i], p = m.geometry.attributes.position, e = .02, x1 = BX + w / 2, z1 = BZ + d / 2;
      for (let k = 0; k <= SEG; k++){ const s = k / SEG, t = clamp(P[i] * 1.7 - (1 - s) * .7), c = t * t * (3 - 2 * t), y = sin(PI * c);
        if (i === 0){ A.set(BX - w / 2 + s * w, h + e, z1 - WID / 2 - .06); Wa.set(0, 0, 1); Na.set(0, 1, 0); } else if (i === 1){ A.set(x1 - WID / 2 - .06, h + e * 1.4, z1 - s * d); Wa.set(1, 0, 0); Na.set(0, 1, 0); } else { A.set(x1 - WID / 2 - .06, h - s * h, z1 + e); Wa.set(1, 0, 0); Na.set(0, 0, 1); }
        B.set(X0 + acc + s * len, .13, RZ + .42); A.lerp(B, c); A.y += y * (.35 + .55 * i); A.z += y * (i ? .5 : 1.7); Wa.lerp(o.set(0, 0, 1), c).normalize(); Na.lerp(o.set(0, 1, 0), c).normalize(); const hw = WID / 2, th = .003 + .011 * c;
        for (let j = 0; j <= 4; j++){ const a = [-1, 1, 1, -1, -1][j], b = [1, 1, -1, -1, 1][j]; p.setXYZ(k * 5 + j, A.x + Wa.x * hw * a + Na.x * th * b, A.y + Wa.y * hw * a + Na.y * th * b, A.z + Wa.z * hw * a + Na.z * th * b); } }
      p.needsUpdate = true; m.geometry.computeVertexNormals(); m.castShadow = P[i] > .01; acc += len; }); };
  const read = () => { const a = q.map(e => +e.value), n = a[0] + a[1] + a[2], c = pclass(n), i = PCL.indexOf(c), lo = i > 0 ? PCL[i - 1] : 0; q.forEach((e, k) => { text(e.previousElementSibling, a[k] + 'cm'); tg[k] = a[k] / 10; });
    html(num, c ? `${c}<small>サイズ</small>` : '<em>送れない大きさ</em>'); const s1 = `3辺の合計は${n}cm。`, s2 = !c ? `170cmまで、あと${n - 170}cm小さくします。` : lo ? `あと${n - lo}cm小さいと、${lo}サイズです。` : 'いちばん小さい区分です。'; html(msg, lines(s1, s2)); mk.forEach(e => e.classList.toggle('on', c > 0 && +e.dataset.c === c)); text(sum, `${n}cm`); S.n = n; S.dirty = true; return `${c ? c + 'サイズ。' : '送れない大きさ。'}${s1}${s2}`; };
  // つまみを動かしている間は、帯は箱にはりついたまま伸び縮みし、止まると順にはがれて並ぶ
  const peel = (d = 0) => [0, 1, 2].forEach(i => S.go('p' + i, 900, (k) => { P[i] = k; }, { delay:d + i * 260, ease:ease.inOutSine }));
  const upd = () => { S.say(read()); [0, 1, 2].forEach(i => S.stop('p' + i)); const a = [...P]; S.go('back', 220, (k) => { for (let i = 0; i < 3; i++) P[i] = a[i] * (1 - k); }, { ease:ease.outCubic, done:() => peel(260) }); S.set(); };
  q.forEach(e => e.addEventListener('input', upd)); S.sim = (dt) => { let on = false; for (let i = 0; i < 3; i++) if (v[i] !== tg[i]){ v[i] = damp(v[i], tg[i], 14, dt); if (abs(v[i] - tg[i]) < .002) v[i] = tg[i]; on = true; } return on; };
  S.draw = () => { lay(); R.look(); const put = (e, x, z, y = .1, dy = 0) => { let [a, b] = R.at(X0 + x / 10, y, z); a = clamp(a, e === sum ? 34 : 6, S.w - (e === sum ? 34 : 14)); e.style.transform = `translate(${a.toFixed(1)}px, ${(b + dy).toFixed(1)}px) translate(-50%, 0)`; }; const on = pclass(S.n); mk.forEach(e => { put(e, +e.dataset.c, RZ + .8); if (nar) e.style.opacity = +e.dataset.c === (on === 160 ? 170 : 160) ? 0 : 1; });   /* スマホでは160と170が重なるので、選ばれていないほうを隠す */ sum.style.opacity = clamp(P[2] * 1.5 - .5); put(sum, min(S.n, 174), RZ - .3, .1, -30); };
  S.reset = () => { q[0].value = 45; q[1].value = 32; q[2].value = 26; [0, 1, 2].forEach(i => S.stop('p' + i)); S.stop('back'); read(); tg.forEach((x, i) => { v[i] = x; }); P.fill(1); }; S.reset();
  S.auto = [[.6, () => { S.go('back', 500, (k) => P.fill(1 - k), { done:() => peel(350) }); }], [4.6, S.slide(q[2], 22, 1300)], [10, S.slide(q[0], 78, 1600)], [15.4, S.slide(q[0], 45, 1300)], [17.4, S.slide(q[2], 26, 700)]]; S.period = 22;
}); }
IT.parcel = { name:'3辺がはがれて並ぶ箱', en:'Unpeeled Parcel', wide:true, h:510, init:parcel, tags:['長さくらべ', 'めくれる帯', '同じ縮尺'],
  desc:'段ボール箱の横・奥行き・高さにはった3色の帯が、つまみを止めると順にはがれ、ものさしの上へ1本に並ぶ。帯の長さは箱の辺と同じなので、並んだ先がそのまま3辺の合計になる。荷物の区分と、あと何cm小さければ1つ下の区分になるかが、箱をしばる前に分かる。',
  recipe:[['長さの決まり', '立体の1が10cm。箱・帯・ものさしで同じ'], ['区分', '3辺の合計が60・80・100・120・140・160・170cm以下（日本郵便のゆうパックの例）'], ['境目', 'ちょうど100cmは100サイズに入る'], ['色の帯', '幅6cm。はがした後も、箱の辺には幅2.4cmの色を、となり合う2つの面に回して残す'], ['はがれる順', '横→奥行き→高さ。0.26秒ずつずらし、1本に0.9秒'], ['めくれ方', '帯を40に分け、先のほうから先に動かして、山なりに運ぶ'], ['動かしている間', '帯は0.22秒で箱へもどり、箱と一緒にのびる'], ['光', '左の手前から、かたい白い光を1つ']],
  reduce:'帯がめくれる途中を見せず、ものさしに並んだ形をすぐに出します。',
  prompt:'荷物の箱の大きさから、送る時の区分をしらべる画面を作ってください。背景は群青の紙、主役は段ボール箱です。光は左の手前からかたい白い光を1つ当て、右の奥へくっきりした影を落とします。カメラは画角24度で、少し上から見ます。\n箱の横・奥行き・高さの辺に、黄・白・朱色の太い帯（幅6cm）をはります。はがした後も、どの辺がどの色か分かるように、箱の辺には幅2.4cmの色を、となり合う2つの面に回して残します。画面の下には、0〜170cmの紺色のものさしを置き、1cmごとの目もりと、60・80・100・120・140・160・170の太い線を入れてください。箱・帯・ものさしは、必ず同じ縮尺にします。\n操作は「横」「奥行き」「高さ」の3つのつまみ（1cmきざみ）です。動かしている間は帯が箱にはりつき、一緒にのび縮みします。止めて約0.5秒たつと、横・奥行き・高さの順に0.26秒ずつずらして、1本0.9秒で先からめくれ、ものさしの0からすき間なく並びます。\n文字では、区分の数字、3辺の合計、「あと何cm小さいと1つ下の区分になるか」を出してください。区分は合計が○cm以下で決め、ちょうどの長さもその区分に入れます。170cmをこえたら「送れない大きさ」と、あと何cm小さくするかを出します。\n文字は立体にはらず、普通の文字を重ねます。スマホでは箱とものさしを上、つまみを下に置き、ものさしの両はしまで入れてください。キーボードで動かせるようにし、結果は読み上げにも入れます。動きを減らす設定では、並び終わった形だけを見せます。',
  code:`// 3辺の合計から区分を出す。ちょうどの長さも、その区分に入る
const SIZES = [60, 80, 100, 120, 140, 160, 170];

function parcelSize(w, d, h){
  const total = w + d + h;
  const i = SIZES.findIndex(s => total <= s);
  return { total,
    size: i < 0 ? null : SIZES[i],                    // null＝送れない大きさ
    toSmaller: i < 0 ? total - 170 : i > 0 ? total - SIZES[i - 1] : 0 };
}

// 帯の中の点（s は 0〜1）を、箱の辺からものさしの上へ運ぶ。p は全体の進み 0〜1
function bandPoint(s, p, onBox, onRuler){
  const t = Math.min(1, Math.max(0, p * 1.7 - (1 - s) * 0.7));   // 先のほうが早い
  const k = t * t * (3 - 2 * t);
  const at = onBox(s).lerp(onRuler(s), k);
  at.y += Math.sin(Math.PI * k) * 1.1;                           // 山なりに運ぶ
  return at;
}` };
NOTE.parcel = { source:[['日本郵便：ゆうパックの重さと大きさ', 'https://www.post.japanpost.jp/service/send/domestic/delivery/yu-pack/weight/']], checked:CK, verify:'区分の数字は、日本郵便のゆうパック（60〜170サイズ、重さ25kg以下）に合わせました。ほかの会社では区分も上限も違います。重さが25kgをこえると別のあつかいになるので、本物では重さの欄も足してください。箱のふくらみや角の出っぱりも長さに入るので、実際に測った長さを入れます。' };

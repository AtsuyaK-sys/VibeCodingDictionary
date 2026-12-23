/* 3Dの動き表現集 — 形の変化
   形そのものが、決まりを守ったまま別の形へ移る見本。折る・ねじる・裏返す・切り分ける・締めるを、1件ずつちがう光と素材で見せる。
   共通の道具は4つだけ：studio（面の灯りで写り込みを作る）、hook（three.js の素材に、形の式とやわらかい影を足す）、caption（計算した状態から決める一言）、veil（画面のふちを少し落とす）。 */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm, Spring } = MX, PI = Math.PI;
const items = [];
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const caption = (S, color) => { const p = document.createElement('p'); p.className = 'mx-d-form-cap'; p.style.color = color; p.setAttribute('aria-hidden', 'true'); S.box.append(p); let was = null; return (s) => { if (s !== was){ was = s; p.textContent = s; } }; };
const veil = (S, css) => { const d = document.createElement('i'); d.className = 'mx-d-form-veil'; d.setAttribute('aria-hidden', 'true'); d.style.background = css; S.box.append(d); return d; };
// まわりの光：色のついた部屋に、光る四角い板（面光源）を置いて、写り込みとやわらかい光の元にする。lamps:[[x,y,z, 幅,高さ, 色, 強さ]]
const studio = (S, bg, lamps, blur = .02, k = 1) => {
  const { T, G } = S, es = new T.Scene(), [top, bot] = [].concat(bg), g = new T.SphereGeometry(30, 24, 16), a = new Float32Array(g.attributes.position.count * 3), c1 = new T.Color(top), c2 = new T.Color(bot || top), c = new T.Color();
  for (let i = 0; i < a.length / 3; i++){ c.copy(c2).lerp(c1, sm(-.5, .6, g.attributes.position.getY(i) / 30)); a.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(a, 3));
  es.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors:true, side:T.BackSide })));
  for (const [x, y, z, w, h, col, p] of lamps){ const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color:new T.Color(col).multiplyScalar(p), side:T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); }
  const pm = new T.PMREMGenerator(G.r), rt = pm.fromScene(es, blur); pm.dispose(); es.traverse(o => { if (o.geometry){ o.geometry.dispose(); o.material.dispose(); } }); S.scene.environment = rt.texture; S.scene.environmentIntensity = k; S.offs.push(() => rt.dispose()); return rt.texture;
};
// 距離で広がるやわらかい影：影を落とす物が遠いほど、影のふちをぼかす（sun.shadow.radius を、光の大きさとして使う）
const SOFT = `
  float dSum(vec2 v){ return fract(52.9829189 * fract(dot(v, vec2(.06711056, .00583715)))); }
  float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ){
    vec3 q = shadowCoord.xyz / shadowCoord.w; q.z += shadowBias; if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1. || q.z > 1.) return 1.;
    float a0 = dSum(gl_FragCoord.xy) * 6.2831853, bl = 0., n = 0., R = shadowRadius * .16 + .002;
    for (int i = 0; i < 12; i++){ float f = (float(i) + .5) / 12., a = a0 + float(i) * 2.3999632; float d = unpackRGBAToDepth(texture2D(shadowMap, q.xy + vec2(cos(a), sin(a)) * sqrt(f) * R)); if (d < q.z){ bl += d; n += 1.; } }
    if (n < .5) return 1.;
    float w = clamp((q.z - bl / n) * shadowRadius, 1.2 / shadowMapSize.x, R), s = 0.;
    for (int i = 0; i < TAPS; i++){ float f = (float(i) + .5) / float(TAPS), a = a0 + float(i) * 2.3999632; s += step(q.z, unpackRGBAToDepth(texture2D(shadowMap, q.xy + vec2(cos(a), sin(a)) * sqrt(f) * w))); }
    return mix(1., s / float(TAPS), shadowIntensity);
  }`;
// 素材に手を入れる。o.even は、影のぼけ幅をそろえる時（奥行きのある物の影が、所々ふくらまない）、o.touch は、物どうしがふれ合う所の影の点々をおさえる時に使う。o: U（値）, vert（頂点の関数）, move（transformed と objectNormal を決める文）, frag（画素の関数）, color / rough / emit / ao（それぞれの直後に足す文）
let hid = 0;
const hook = (T, m, o = {}) => { const id = ++hid, U = o.U || {}, taps = o.taps || 24;
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    if (o.vert || o.move) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + (o.vert || '')).replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(normal); vec3 transformed = vec3(position);' + (o.move || '')).replace('#include <begin_vertex>', '');
    let f = s.fragmentShader; if (f.includes('#include <shadowmap_pars_fragment>') && m.isMeshStandardMaterial){ const c = T.ShaderChunk.shadowmap_pars_fragment, i = c.indexOf('float getShadow('), j = c.indexOf('#if NUM_POINT_LIGHT_SHADOWS > 0', i); let k = c.lastIndexOf('}', j > 0 ? j : c.length); f = f.replace('#include <shadowmap_pars_fragment>', c.slice(0, i) + (o.touch ? SOFT.replace('1.2 / shadowMapSize.x', '3.5 / shadowMapSize.x').replace('/ float(TAPS), shadowIntensity)', '/ float(TAPS), shadowIntensity * min(1., n / 5.))') : o.even ? SOFT.replace('float w = clamp((q.z - bl / n) * shadowRadius,', `float w = q.z - bl / n < .3 ? ${o.even.toFixed(5)} : clamp((q.z - bl / n) * shadowRadius,`) : SOFT).replace(/TAPS/g, taps) + '\n' + (j > 0 ? c.slice(j) : '#endif')); }
    f = f.replace('#include <common>', '#include <common>\n' + (o.frag || '')).replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.color || '')).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (o.rough || '')).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.normal || '')).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (o.emit || '')).replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + (o.ao || '')).replace('#include <opaque_fragment>', (o.out || '') + '\n#include <opaque_fragment>');
    s.fragmentShader = f; };
  m.customProgramCacheKey = () => 'mx-d-form-' + id; return m; };
// 影の地図のほうにも、同じ形の式を使う
const depthOf = (T, mesh, o) => { const d = new T.MeshDepthMaterial({ depthPacking:T.RGBADepthPacking }), id = ++hid; d.onBeforeCompile = (s) => { Object.assign(s.uniforms, o.U || {}); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + (o.vert || '')).replace('#include <begin_vertex>', 'vec3 objectNormal = vec3(0., 1., 0.); vec3 transformed = vec3(position);' + o.move); }; d.customProgramCacheKey = () => 'mx-d-form-d' + id; mesh.customDepthMaterial = d; S_free(mesh, d); return d; };
const S_free = (mesh, m) => { mesh.addEventListener('removed', () => m.dispose()); };
// 床と奥の壁を、丸くつないだ1枚の背景紙。明るい所を1か所だけ作り、離れるほど落とす。pool:[x, z, 半径, 端の明るさ]
const sweep = (S, color, o = {}) => { const { T } = S, w = o.w || 60, R = o.r || 5, z0 = o.back ?? -7, P = []; for (let i = 0; i <= 4; i++) P.push([lerp(24, z0 + R, i / 4), 0]); for (let i = 1; i <= 14; i++){ const a = i / 14 * PI / 2; P.push([z0 + R - Math.sin(a) * R, R - Math.cos(a) * R]); } P.push([z0, 40]);
  const g = new T.PlaneGeometry(1, 1, 1, P.length - 1), p = g.attributes.position; for (let i = 0; i < P.length; i++) for (let k = 0; k < 2; k++) p.setXYZ(i * 2 + k, (k - .5) * w, P[P.length - 1 - i][1], P[P.length - 1 - i][0]); g.computeVertexNormals();
  const U = { pool:{ value:new T.Vector4(...(o.pool || [0, 0, 9, .35])) }, blob:{ value:new T.Vector4(0, 0, 1, 0) }, ...(o.U || {}) };
  const m = hook(T, new T.MeshStandardMaterial({ color, roughness:o.rough ?? .92, side:T.DoubleSide }), { U, taps:o.taps || 28, vert:'varying vec3 vWp;', move:'vWp = position;', frag:'varying vec3 vWp; uniform vec4 pool, blob;' + (o.frag || ''),
    color:'{ float d = length(vec3(vWp.xz - pool.xy, vWp.y * .8)) / pool.z; diffuseColor.rgb *= mix(1., pool.w, smoothstep(.15, 1.5, d)); }', ao:'reflectedLight.indirectDiffuse *= ' + (o.env ?? 1).toFixed(3) + '; { float d = length(vWp.xz - blob.xy) / blob.z; float k = 1. - blob.w * exp(-d * d * 1.6) * step(vWp.y, .02); reflectedLight.indirectDiffuse *= k; reflectedLight.directDiffuse *= mix(1., k, .35); }' + (o.ao || '') });
  const f = new T.Mesh(g, m); f.receiveShadow = true; f.userData.U = U; S.scene.add(f); return f; };
const sunAt = (S, p, size, k, col, cam) => { const s = S.sun; s.position.set(...p); s.intensity = k; if (col) s.color.set(col); s.shadow.radius = size; if (cam) Object.assign(s.shadow.camera, { left:-cam, right:cam, top:cam, bottom:-cam, near:1, far:26 }); s.shadow.normalBias = .03; s.shadow.bias = -.0006; };

/* ---------- 球の裏返し（陶器） ---------- 形は Bednorz の式。頂点シェーダーで計算する */
const EVERT = `
  uniform float t0, q0, xi0, al0, be0, la0; 
  vec3 ev(float ph, float th){
    float c = cos(th), s = sin(th), c2 = max(c * c, 2e-6), t = t0, p = 1. - abs(q0 * t), h = 2. * s / c2, cp = cos(ph), sp = sin(ph), S2 = sin(2. * ph), C2 = cos(2. * ph);
    vec2 a = vec2(t * cp + p * sp - h * sp, t * sp + p * cp + h * cp); float z = h * S2 - t * .5 * C2 - q0 * t * h;
    if (la0 < 1.){ float L = la0, k = t * (1. - L + L * c2); a = vec2(k * cp - L * 2. * s * sp, k * sp + L * 2. * s * cp) / c2; z = L * (2. * s * (S2 - q0 * t) / c2 - t * .5 * C2) - (1. - L) * t * sqrt(abs(t)) * s / (c2 * c2); }
    float w = xi0 + dot(a, a); vec2 b = a / sqrt(sqrt(w)); float zz = z / w, r2 = dot(b, b), g = 2. * sqrt(al0 * be0), d = al0 + be0 * r2, e = exp(g * zz);
    float em = g > 1e-3 ? (e - 1.) / g : zz;
    return vec3(b * e / d, (al0 - be0 * r2) / d * em + sqrt(al0 * be0) * (1. - r2) / (d * (al0 + be0)));
  }`;
// うわぐすり：むらのノイズと、青磁の細かいひび（貫入）。場所は、はじめの球の上の点で決めるので、形が変わっても模様が付いていく
const GLZ = `varying vec2 vUVv; varying vec3 vSt; varying float vAo;
  float h3(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float vns(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1., 0., 0.)), f.x), mix(h3(i + vec3(0., 1., 0.)), h3(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(h3(i + vec3(0., 0., 1.)), h3(i + vec3(1., 0., 1.)), f.x), mix(h3(i + vec3(0., 1., 1.)), h3(i + 1.), f.x), f.y), f.z); }
  float crk(vec3 p){ vec3 i = floor(p), f = p - i; float a = 9., b = 9.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++){ vec3 g = vec3(x, y, z), q = g + vec3(h3(i + g), h3(i + g + 17.), h3(i + g + 41.)) - f; float d = dot(q, q); if (d < a){ b = a; a = d; } else if (d < b) b = d; } float e = sqrt(b) - sqrt(a), w = fwidth(length(p)) + length(fwidth(p)) * .5; return (1. - smoothstep(.008, .02 + w * .9, e)) * (1. - smoothstep(.08, .3, w)); }`;
items.push({ name:'球の裏返し：穴をあけずに、中の色が外へ出る', en:'Sphere Eversion', h:440, wide:true, tags:['3D', '陶器', '数式の形', '裏返す'],
  desc:'外が赤、中が青磁色の、うわぐすりをかけた陶器のような球。<b>穴も、とがった折り目も作らずに、内と外を入れかえます</b>。決まりは1つだけで、面どうしは、すりぬけてもよい。上がへこんで口がひらき、ちょうど半分の所では、赤と青磁が同じだけ外に出ています。つまみで行ったり来たりできます。「内と外」「前の姿と次の姿」を入れかえる場面や、ブランドの形が生まれ変わる映像に使えます。',
  recipe:[['時間', '1周24秒。0.5〜6.2秒 半分まで、6.2〜7秒 半分で止まる、11.6秒で裏返りきる。12.8秒から同じ道をもどる'], ['素材', '粗さ .42 の色の上に、粗さ .13 のつやの層（clearcoat .8）を1枚。つやの面はごく小さく波うたせる。外は濃い所と明るい所のむらがある赤、内は細かいひび（貫入）の入った青磁色。12本の浅いみぞは、底に色がたまって濃く、きわは薄い'], ['光', '左上に大きな四角い灯り（あたたかい白）、右に細長い灯り（青白）、上と奥に1枚ずつ。影の光は左上から1つ'], ['カメラ', '画角23度、少し上から見下ろす。広がりの少ないレンズで、大きな置き物のように見せる'], ['向き', '半分に近づくほど、口をカメラへ53度かたむける'], ['交わる線', '赤と青磁の面がすりぬける所に、生成り #e9dcc4 の細い線を1本。面が重なって通りぬけていることが分かる'], ['背景', '青みの灰色の紙 #5f686c を床から奥の壁へ丸くつなぎ、球のまわりだけ明るくする']],
  reduce:'赤と青磁が同じだけ外に出ている、ちょうど半分の1枚で止めます。',
  prompt:`three.js で、球が「穴も折り目も作らずに」裏返る見本を作ってください。外は深い赤、内は青磁色の、うわぐすりをかけた陶器のような素材です。
・形：面どうしがすりぬけるのは許す。Bednorz & Bednorz「Analytic sphere eversion using ruled surfaces」（arXiv 1711.10466）の n=2 の式を使い、経度 φ・緯度 θ から点の場所を頂点シェーダーで計算する。段階は「球 → ひねりをほどく → 口がひらく → 半分 → 逆順」。法線は、少しずらした2点との差から作る。影の地図にも同じ式を使う。
・大きさと中心は段階ごとに変わるので、粗い点で先に測った表を作り、いつも同じ大きさに見えるようにし、床にちょうど触れるように直す。大きさは、いちばん遠い点だけで決めると、へこんだ時に急に小さく見えるので、点の距離の平均を7割、いちばん遠い点を3割で混ぜて決める。
・面の交わる線：赤い面を描き、次に青磁の面を、カメラへ .0014 だけ近づけた生成り #e9dcc4 で（奥行きは書きこまずに）描き、最後に青磁の面を描く。すりぬける所に、細い明るい線が残る。極の近く（緯度66〜83度）では2枚がほとんど重なり、線がぎざぎざになるので、だんだん消す。暗い太い線にすると、切りぬいた穴に見えるので注意。2枚がふれそうに近い段階では線を消し、中になる面を polygonOffset で少し奥へ送る。
・網の目：経度280×緯度260。極に近い所は式の曲がりが急なので、緯度の目を中央の4分の1まで細かくする（交わる所が、のこぎりの歯のようになるのを防ぐ）。
・素材：MeshPhysicalMaterial、粗さ .42、clearcoat .8、clearcoatRoughness .13。表の面を赤、裏の面を青磁で塗る。陶器に見えるように、ノイズで濃淡のむらを付け、法線をごく小さくゆらす。青磁には細かいひび（貫入）と小さな鉄の点を入れる。経線12本は浅いみぞにし、底は色がたまって濃く、きわは薄く明るくする。模様は、はじめの球の上の場所で決めて、形が変わっても付いていくようにする。口の中は暗くしすぎない（まっ黒にすると、穴に見える）。
・光：左上に大きなあたたかい白の四角い灯り、右に細長い青白い灯り、上と奥に細い灯りを置いた部屋を作り、写り込みに使う。影を落とす光は左上から1つ。影は、物から遠いほどぼかす。
・背景：青みの灰色 #5f686c の紙を床から壁へ丸くつなぎ、球のまわりだけ明るくする。
・カメラ：画角23度、少し見下ろす。球は画面の高さの約7割。半分に近づくほど、口をカメラの方へかたむける。
・動き：0.5秒で動き出し、6.2秒で半分。そこで0.8秒止め、11.6秒で青磁の球になる。1.2秒置いて、同じ道を通って赤へもどる。1周24秒。動き出しと止まりはゆっくり。
・下に「裏返し 0〜100%」のつまみを置き、手で進めたり戻したりできるようにする。左上に、いま起きていることを1行。
・スマホの幅では、球を画面の幅の約7割にし、少し下に置く。動きを減らす設定では、ちょうど半分の1枚で止める。`,
  code:`// 真ん中の段階（n = 2）。t を 1.5 → -1.5 へ動かすと、内と外が入れかわる
vec3 half(float phi, float h, float t){
  return vec3(
    t * cos(phi) + sin(phi) - h * sin(phi),
    t * sin(phi) + cos(phi) + h * cos(phi),
    h * sin(2. * phi) - t * .5 * cos(2. * phi));
}
// 緯度 θ を h = 2 sinθ / cos²θ に置きかえ、最後に遠くを1点へ集めると、閉じた球になる
diffuse = gl_FrontFacing ? red : celadon;   // 表と裏で色を変える`,
  init:(el) => { let man = -99, now = 0, want = 0, inp = null; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, say = caption(S, '#f1ebe0');
    studio(S, ['#6d7478', '#33383b'], [[-6, 5, 3, 5, 7, '#fff6e8', 9], [7, 3, 1, 2, 7, '#dfe9f2', 5], [0, 8, -3, 8, 3, '#ffffff', 4], [2, 2, -8, 9, 1.2, '#ffe9d0', 3]], .015, .75);
    sunAt(S, [-5, 8, 5], .5, 2.6, '#fff1dc', 4); const floor = sweep(S, '#5f686c', { pool:[-.5, .5, nar ? 9 : 7, nar ? .62 : .3], back:-7 });
    if (nar) S.cam.setViewOffset(w, h, 0, -h * clamp((h / w - 1.25) * .2, .03, .12), w, h);
    const U = { t0:{ value:0 }, q0:{ value:0 }, xi0:{ value:1 }, al0:{ value:1 }, be0:{ value:.04 }, la0:{ value:1 }, lw0:{ value:.0014 }, sc:{ value:1 }, ctr:{ value:new T.Vector3() } };
    const NU = nar ? 200 : 280, NV = nar ? 190 : 260, g = new T.PlaneGeometry(1, 1, NU, NV), P = g.attributes.position, TH = [0]; // 極の近くは、式の曲がりが急なので、緯度の目を細かくする（面の交わる所が、のこぎりの歯のようにならない）
    { const F = 2000, den = (x) => 1 + 3 * sm(.9, 1.55, Math.abs(x) * PI / 2), C = [0]; for (let i = 0; i < F; i++) C.push(C[i] + den((i + .5) / F * 2 - 1)); let k = 0; for (let j = 1; j <= NV; j++){ const q = j / NV * C[F]; while (k < F - 1 && C[k + 1] < q) k++; TH.push((k + (q - C[k]) / (C[k + 1] - C[k])) / F); } }
    for (let i = 0; i < P.count; i++) P.setXYZ(i, g.attributes.uv.getX(i) * TAU, (TH[Math.round(g.attributes.uv.getY(i) * NV)] - .5) * (PI - .004), 0);
    const move = `float F = position.x, H = position.y, E = .012; vec3 a0 = ev(F, H), a1 = ev(F + E, H), a2 = ev(F, H + (H > 0. ? -E : E)); vec3 nn = cross(a1 - a0, a2 - a0) * (H > 0. ? -1. : 1.); objectNormal = normalize(nn + 1e-9 * a0); transformed = (a0 - ctr) * sc; vUVv = position.xy; vSt = vec3(cos(H) * cos(F), cos(H) * sin(F), sin(H)); vAo = length(transformed);`;
    const o = { U, vert:'varying vec2 vUVv; varying vec3 vSt; varying float vAo; uniform float sc; uniform vec3 ctr;' + EVERT, move };
    const glaze = (side, c) => hook(T, new T.MeshPhysicalMaterial({ color:'#fff', roughness:.42, clearcoat:.8, clearcoatRoughness:.13, side, shadowSide:T.DoubleSide }), { ...o, frag:GLZ, color:`
      float lx = abs(fract(vUVv.x / 6.2831853 * 12. + .5) - .5), lw = fwidth(vUVv.x) * 1.9098593; float ln = 1. - smoothstep(.012 + lw * .2, .012 + lw * 1.2, lx); ln *= smoothstep(1.5, 1.3, abs(vUVv.y));
      ${c} float pool = 1. - smoothstep(0., .05 + lw * 1.5, lx), rim = smoothstep(.03, .075, lx) * (1. - smoothstep(.075, .15, lx)); float fade = smoothstep(1.5, 1.2, abs(vUVv.y)) * (1. - smoothstep(.02, .12, lw)); cc = mix(cc, deep, max(pool * .55 * fade, ln * .7)); diffuseColor.rgb = mix(cc, thin, rim * .3 * fade);`, normal:'{ float e = .02; vec3 p = vSt * 5.; float a = vns(p); normal = normalize(normal - vec3(vns(p + vec3(e, 0., 0.)) - a, vns(p + vec3(0., e, 0.)) - a, vns(p + vec3(0., 0., e)) - a) / e * .035); nonPerturbedNormal = normal; }', ao:'{ float k = smoothstep(.1, 1., vAo); k = mix(1.9, 1., k); reflectedLight.indirectDiffuse *= k; reflectedLight.indirectSpecular *= mix(k, 1., .3); }' });
    // 赤い面と青磁の面が交わる線：青磁の面を、少しだけ手前に、生成りの色で先に描く。赤い面のすぐ後ろに青磁がある所だけ、細い線が残る
    const RED = 'float n1 = vns(vSt * 2.3) * .65 + vns(vSt * 7. + 3.) * .35, n2 = vns(vSt * vec3(34., 34., 9.)); vec3 deep = vec3(.105, .006, .006), thin = vec3(.62, .17, .08), cc = mix(vec3(.24, .012, .010), vec3(.52, .045, .018), smoothstep(.25, .75, n1)); cc *= .84 + .32 * n2;',
      CEL = 'float n1 = vns(vSt * 2.1 + 7.) * .65 + vns(vSt * 6. + 1.) * .35; vec3 deep = vec3(.10, .24, .20), thin = vec3(.66, .74, .64), cc = mix(vec3(.27, .46, .39), vec3(.45, .62, .53), smoothstep(.25, .75, n1)); cc = mix(cc, vec3(.13, .20, .16), crk(vSt * 7.) * .36); cc = mix(cc, vec3(.20, .13, .07), smoothstep(.80, .86, vns(vSt * 46.)) * .45);';
    const m = glaze(T.FrontSide, RED), m2 = glaze(T.BackSide, CEL); m2.transparent = true; // 線のあとに描くため
    const ink = new T.MeshBasicMaterial({ color:'#e9dcc4', side:T.BackSide, transparent:true, depthWrite:false }); ink.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float lw0;' + o.vert).replace('#include <begin_vertex>', 'vec3 objectNormal; vec3 transformed;' + move).replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 q = projectionMatrix * vec4(mvPosition.xy, mvPosition.z + lw0, 1.); gl_Position.z = q.z / q.w * gl_Position.w; }'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vUVv;').replace('#include <color_fragment>', 'diffuseColor.a *= smoothstep(1.45, 1.15, abs(vUVv.y));'); }; ink.customProgramCacheKey = () => 'mx-d-form-ink';
    const mesh = S.add(g, m); mesh.frustumCulled = false; let line = null; [ink, m2].forEach((q, i) => { const c = S.add(g, q, mesh); line = line || c; c.frustumCulled = false; c.castShadow = false; c.renderOrder = i + 1; }); depthOf(T, mesh, o); const grp = S.group(), tilt = S.group(grp); tilt.add(mesh);
    // 途中の式の値。s は -4（はじめの球）〜 0（ちょうど半分）〜 4（裏返った球）
    const val = (s) => { const a = Math.abs(s), k1 = clamp(a), k2 = clamp(a - 1), k3 = clamp(a - 2), k4 = clamp(a - 3), sg = s < 0 ? -1 : 1; return { t:sg * Math.max(k1 * 1.5, 1e-5), q:k2 * 2 / 3, xi:1 - k3, al:1 - k3, be:lerp(.04, 1, k3 * k3), la:1 - k4 }; };
    // 同じ式を粗い点で計算し、大きさと中心をそろえる表を作る
    const ev = (v, f, th) => { const c = Math.cos(th), s = Math.sin(th), c2 = Math.max(c * c, 2e-6), t = v.t, p = 1 - Math.abs(v.q * t), h2 = 2 * s / c2, cp = Math.cos(f), sp = Math.sin(f), S2 = Math.sin(2 * f), C2 = Math.cos(2 * f); let x = t * cp + p * sp - h2 * sp, y = t * sp + p * cp + h2 * cp, z = h2 * S2 - t * .5 * C2 - v.q * t * h2; const L = v.la; if (L < 1){ const k = t * (1 - L + L * c2); x = (k * cp - L * 2 * s * sp) / c2; y = (k * sp + L * 2 * s * cp) / c2; z = L * (2 * s * (S2 - v.q * t) / c2 - t * .5 * C2) - (1 - L) * t * Math.sqrt(Math.abs(t)) * s / (c2 * c2); }
      const r = x * x + y * y, W = v.xi + r, k = 1 / Math.sqrt(Math.sqrt(W)), X = x * k, Y = y * k, Z = z / W, r2 = X * X + Y * Y, G = 2 * Math.sqrt(v.al * v.be), d = v.al + v.be * r2, e = Math.exp(G * Z), em = G > 1e-3 ? (e - 1) / G : Z; return [X * e / d, Y * e / d, (v.al - v.be * r2) / d * em + Math.sqrt(v.al * v.be) * (1 - r2) / (d * (v.al + v.be))]; };
    const pts = (v) => { const A = []; for (let i = 0; i < 28; i++) for (let j = 0; j <= 22; j++) A.push(ev(v, i / 28 * TAU, (j / 22 - .5) * (PI - .02))); return A; };
    const N = 96, tab = []; for (let i = 0; i <= N; i++){ const A = pts(val(i / N * 8 - 4)), lo = [9, 9, 9], hi = [-9, -9, -9]; for (const a of A) for (let k = 0; k < 3; k++){ lo[k] = Math.min(lo[k], a[k]); hi[k] = Math.max(hi[k], a[k]); } const c = lo.map((q, k) => (q + hi[k]) / 2); let r = 0; for (const a of A) r = Math.max(r, Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2])); let q = 0, n = 0; A.forEach((a, k) => { const w = Math.cos(((k % 23) / 22 - .5) * (PI - .02)); q += w * Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]); n += w; }); tab.push([...c, .3 * r + .7 * q / n]); }
    const at = (s) => { const x = clamp((s + 4) / 8) * N, i = Math.min(N - 1, Math.floor(x)); return tab[i].map((q, k) => lerp(q, tab[i + 1][k], x - i)); };
    // 台本：1周24秒。半分の所をいちばんゆっくり
    const LOOP = 24, way = [[0, 4], [.5, 4], [3.4, 1.9, ease.inOutSine], [6.2, 0, ease.inOutSine], [7, 0], [9.6, -1.9, ease.inOutSine], [11.6, -4, ease.inOutSine], [12.8, -4], [15, -1.9, ease.inOutSine], [18, 0, ease.inOutSine], [18.8, 0], [21.4, 1.9, ease.inOutSine], [23.4, 4, ease.inOutSine], [24, 4]];
    let s = 4, was = 4, dir = 1; const v3 = new T.Vector3();
    S.frame = (dt, t) => { if (t - man > 7) s = track(way, mod(t, LOOP)); else s = lerp(4, -4, want); const v = val(s), b = at(s), A = Math.abs(s); if (inp && t - man > 7){ const q = Math.round((4 - s) / 8 * 100); if (+inp.value !== q){ inp.value = q; inp.nextElementSibling.textContent = q + '%'; } } now = t;
      ink.opacity = sm(1.88, 1.5, A); line.visible = A < 1.88; { const u = 70 * sm(1.98, 2.2, A); m.polygonOffset = s < 0; m2.polygonOffset = s > 0; m.polygonOffsetUnits = m2.polygonOffsetUnits = u; } // 2枚がふれそうに近い間は、中の面を少し奥へ（点々のちらつきを防ぐ）
      U.t0.value = v.t; U.q0.value = v.q; U.xi0.value = v.xi; U.al0.value = v.al; U.be0.value = v.be; U.la0.value = v.la; U.ctr.value.set(b[0], b[1], b[2]); const R = (nar ? 1.7 : 1.29) * (1 - .035 * sm(4, 2.5, A)) * (1 - .1 * sm(3.5, 2.8, A) * sm(2.1, 2.5, A)), k = R / b[3]; U.sc.value = k; 
      const up = s < 0 ? 1 : -1; tilt.rotation.x = -PI / 2 + .5 * sm(4, 2.6, A) + .42 * sm(2.2, .6, A); mesh.rotation.z = -.5 + t * .1; grp.updateMatrixWorld(true);
      let lo = 9; for (let i = 0; i < 28; i++) for (let j = 0; j <= 14; j++){ const a = ev(v, i / 28 * TAU, (j / 14 - .5) * (PI - .02)); v3.set((a[0] - b[0]) * k, (a[1] - b[1]) * k, (a[2] - b[2]) * k).applyMatrix4(mesh.matrixWorld); lo = Math.min(lo, v3.y - grp.position.y); } grp.position.y = -lo;
      floor.userData.U.blob.value.set(0, 0, 1.1, .62);
      const s2 = t - man > 7 ? track(way, mod(t + .03, LOOP)) : 2 * s - was; if (Math.abs(s2 - s) > 1e-4) dir = s2 < s ? 1 : -1; was = s; const go = s * dir;      // dir 1：赤から青磁へ、-1：青磁から赤へ。go は、これから半分へ向かう時が正
      say(A < .12 ? 'ちょうど半分。赤と青磁が、同じだけ外にいる' : A > 3.7 ? (s > 0 ? '外は赤い球。青磁の色は、中にかくれている' : '穴も折り目も作らずに、青磁の球へ裏返った') : A > 1.6 ? (go > 0 ? '球がへこんで、口がひらく' : dir > 0 ? '口がとじて、青磁の球になる' : '口がとじて、赤い球へもどる') : go > 0 ? (dir > 0 ? '中の青磁が、赤い面をすりぬけて外へ' : '中の赤が、青磁の面をすりぬけて外へ') : dir > 0 ? '赤が、内がわへしまわれていく' : '青磁が、内がわへしまわれていく'); };
  }, { cam:[0, 3.7, 8.6], target:[0, 1.3, 0], fov:23, env:1, orbit:true, bg:'#5f686c', still:6.4, label:'赤い陶器の球が、上からへこみ、面どうしをすりぬけて、中の青磁の色を外に出して裏返る' });
    MX.panel(el, [['x', '裏返し', 0, 100, 1, 0, v => v + '%']], (q) => { want = q.x / 100; man = now; }); inp = el.querySelector('.mx-ctl input'); return off; } });
/* ---------- 立方体の輪切り（石） ---------- 対角線に直角な7枚の面で切る。切り口は三角 → 六角 → 三角 */
items.push({ name:'石の立方体の輪切り：三角が六角になり、また三角にもどる', en:'Sliced Cube', h:380, wide:true, tags:['3D', '石', '断面', '分解して見せる'],
  desc:'ざらざらした石の立方体を、<b>角から角へ向かう線に直角</b>に、7か所で切りました。離れた8つは1枚ずつ向きを変え、みがいた切り口を手前に見せて、切った順にならびます。切り口は小さい三角から大きな三角、真ん中では正六角形になり、その先はまた三角へもどります。同じ箱でも、切る向きで形が変わります。中身・層・素材のよさを見せる紹介や、分解図に使えます。',
  recipe:[['切る位置', '角から角までを3とした時の .62、.97、1.27、1.5、1.73、2.03、2.38。1までと2からは三角、その間は六角、1.5が正六角形'], ['見せる面', '三角の板は、細いほうの切り口を手前に向ける。まわりに石の皮がはみ出して、厚みが見える。六角の2枚は、どちらも1.5の切り口'], ['ならべ方', '切った順に、左から1列。六角の2枚をいちばん手前にした、ゆるい弧にする。スマホでは2列4段（左の列を上から下へ、右の列を下から上へ）。見せる間（5〜8.2秒）は、切り口が切った順に1枚ずつ明るくなる。両はしの2つは立方体の角で、皮の面を下にして置く'], ['時間', '1周15秒。0.3〜1.7秒 線にそって離れる、1.6〜4.5秒 1枚ずつ立つ、約4秒見せる、8.9〜12.9秒 同じ道を逆にもどって合わさる（スマホは4.8秒までかけて立つ）'], ['すりぬけない道', '板ごとに、出る時刻（パソコンは最大1.2秒、スマホは1.8秒おくれ）、持ち上げ、手前への逃げを変える。横へ離れる → 上がる → 向きを変えて、自分の場所へおりる。台座は、板が着く直前に出す'], ['みがいた石', 'しまを、奥へ4段かさねて計算する。白いしまは光を止め、青いしまは奥のしまを透かす。真ん中は水晶のつぶ、ふちは茶色の皮と小さな欠け'], ['映り込み', '見る人の後ろに大きな窓があるとして、切り口に映る位置を面の向きから計算する。窓は1周かけて、ゆっくり横切る。日ざしの照り返しは12%まで弱め、明るさに上限をつける（面の向きがそろった瞬間に、全体が真っ白になるのを防ぐ）'], ['光と背景', '灰紫の石の台と壁 #5b5563。左の窓から入る日ざしが、桟（さん）の影といっしょに落ちる'], ['カメラ', '画角34度。はじめは立方体の近く、ひらくのに合わせて少し引き、見せる間は横へゆっくり動く']],
  reduce:'8つがならんで立ち、切り口が全部見える1枚で止めます。',
  prompt:`three.js で、石の立方体を輪切りにして、みがいた切り口を見せる見本を作ってください。鉱物の展示室で撮った写真のような絵にします。
・形：1辺1.84の立方体を、角と角を結ぶ線（対角線）に直角な7枚の平面で切る。角から角までを3とした時の位置は .62、.97、1.27、1.5、1.73、2.03、2.38。凸の多角形を平面で切る計算で、面と切り口を作る。ふちは .013 だけ面取りする。
・見せる面：左から順に、三角（.62の角）、三角（.62）、大きな三角（.97）、正六角形（1.5）、正六角形（1.5）、大きな三角、三角、三角。三角の板は、細いほうの切り口を手前にして、まわりに石の皮と厚みが見えるようにする。
・置き方：低い石の台に、切った順のまま左から1列。真ん中の六角2枚をいちばん手前にし、外へ行くほど少し奥へ下げて内側へ向けた、ゆるい弧にする。両はしの角は、皮の面を下にして寝かせる。画面の幅いっぱいに写す。板は小さな真ちゅうの台座で受ける。
・切り口の模様：もとの立方体の中の場所からノイズで計算し、中心のまわりに、紺・青・水色・白のめのうのしまを作る。目の向きにそって奥へ4段しらべ、白いしまは光を止め、青いしまは奥を透かすように重ねる。真ん中は水晶のつぶ、外のふちは茶色の皮。ふちに小さな欠けを入れる。画像は使わない。
・つや：見る人の後ろの大きな窓を、面の向きから反射を計算して映す。桟（さん）の影まで見えること。窓の位置をゆっくり動かし、映り込みが切り口を横切るようにする。これが無いと、模様を貼った紙に見える。面の向きがそろった瞬間に面全体が真っ白にならないように、日ざしの照り返しは弱くし、明るさに上限をつける。
・外の皮：黄土色と灰色のざらざらした石。粗さ .88、細かい凹凸。
・光：左の手前から、窓を通った日ざし1つ。桟の影が、台・壁・石に同じ形で落ちる。板の下には、短く濃い影を足す。壁は暗い灰紫 #5b5563。
・動き：1周15秒。①台に置いた立方体が、対角線にそって同じ間かくで離れる ②1枚ずつ時間をずらして、横へ離れ、少し上がり、向きを変えて台座に立つ。板どうしも、板と台も、すりぬけないようにする（全部の時刻で重なりの深さを計算し、出る時刻・持ち上げ・手前への逃げを1枚ずつ決める）。台座は、板が着く直前に出す ③約4秒、カメラを少しだけ横へ動かして見せる。その間に、切り口を切った順に1枚ずつ明るくして、三角 → 六角 → 三角の順を目で追えるようにする ④同じ道を逆にもどり、立方体に合わさる。
・スマホの幅では、4段の階段に左右2列で置く。上から、角・三角・大きな三角・六角（切った順は、左の列を下へ、右の列を上へ）。カメラは、板が離れきってから引き、もどる時は、板が合わさるのに合わせて近よる（早く近よると、左右の板が画面から切れる）。動きを減らす設定では、全部が立った1枚で止める。`,
  code:`// 角から角へ向かう線 d に直角な面で、形を2つに分ける
function clip(polygon, d, c){              // d・p <= c の側を残す
  const out = [];
  polygon.forEach((a, i) => {
    const b = polygon[(i + 1) % polygon.length];
    const da = a.dot(d) - c, db = b.dot(d) - c;
    if (da <= 0) out.push(a);
    if (da * db < 0) out.push(a.clone().lerp(b, da / (da - db)));
  });
  return out;
}
// 模様は「もとの石の中の場所」から決めるので、切っても続く
color = stripes(positionInsideTheCube);`,
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, say = caption(S, nar ? '#fff' : '#fff'), N = 8, A = .92, D = new T.Vector3(1, 1, 1).normalize(), V = (x, y, z) => new T.Vector3(x, y, z);
    studio(S, ['#cfd3e6', '#5d5a72'], [[0, 8, 3, 10, 6, '#ffffff', 3.4], [-8, 3, 3, 3, 8, '#fff0d8', 4.5], [8, 2, 4, 2, 7, '#cfe0ff', 3.5]], .02, .72);
    // 窓の光：日ざしは、外の窓わくを通って入る。壁・台・石の、どこにも同じ窓の形で落ちる
    const SUN = [-5.2, 7.2, 8.4], WIN = { slide:{ value:0 }, sunL:{ value:V(...SUN).normalize() } }, TURN = { value:new T.Vector4() }, PANE = `uniform float slide; uniform vec3 sunL;
      float pane(vec2 q, float s){ vec2 a = abs(q); float o = smoothstep(s, -s, a.x - 1.) * smoothstep(s, -s, a.y - 1.); float bx = min(abs(q.x + .34), abs(q.x - .34)), by = abs(q.y - .1); return o * smoothstep(.028 - s, .028 + s, bx) * smoothstep(.022 - s, .022 + s, by); }
      float lit(vec3 p){ vec3 X = normalize(cross(vec3(0., 1., 0.), sunL)), Y = cross(sunL, X); vec2 q = vec2(dot(p, X), dot(p, Y)); return pane((q - vec2(LX + slide * .16, LY)) / vec2(LW, LH), .03); }`.replace('LX', nar ? '.6' : '.9').replace('LY', nar ? '3.2' : '1.7').replace('LW', nar ? '4.6' : '7.6').replace('LH', nar ? '6.6' : '5.2');
    sunAt(S, SUN, .34, 3.1, '#ffe9cc', nar ? 8 : 9.5);
    const sunIn = 'reflectedLight.directDiffuse *= .06 + .94 * lit(vWp);', floor = sweep(S, '#5b5563', { pool:[0, 0, nar ? 16 : 17, .55], back:nar ? -7.5 : -5.5, r:nar ? 4 : 1.2, w:90, U:WIN, frag:PANE, ao:sunIn });
    // 凸の立体を平面で切る。面ごとの頂点の輪（外から見て左回り）を持つ
    const cube = () => { const F = []; for (let k = 0; k < 3; k++) for (const s of [-1, 1]){ const u = (k + 1) % 3, v = (k + 2) % 3, L = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const q = [0, 0, 0]; q[k] = s * A; q[u] = a * A; q[v] = b * A; return V(...q); }); if (s < 0) L.reverse(); F.push({ L, n:V(k === 0 ? s : 0, k === 1 ? s : 0, k === 2 ? s : 0), cut:0 }); } return F; };
    const clip = (F, n, c) => { const out = [], rim = []; for (const f of F){ const L = []; for (let i = 0; i < f.L.length; i++){ const a = f.L[i], b = f.L[(i + 1) % f.L.length], da = a.dot(n) - c, db = b.dot(n) - c; if (da <= 1e-7) L.push(a); if (da * db < -1e-14){ const p = a.clone().lerp(b, da / (da - db)); L.push(p); rim.push(p); } else if (Math.abs(da) <= 1e-7) rim.push(a); } if (L.length > 2) out.push({ ...f, L }); }
      const U = []; for (const p of rim) if (!U.some(q => q.distanceTo(p) < 1e-5)) U.push(p); if (U.length > 2){ const m = U.reduce((a, b) => a.add(b), V(0, 0, 0)).divideScalar(U.length), x = U[0].clone().sub(m).normalize(), y = n.clone().cross(x); U.sort((p, q) => Math.atan2(p.clone().sub(m).dot(y), p.clone().sub(m).dot(x)) - Math.atan2(q.clone().sub(m).dot(y), q.clone().sub(m).dot(x))); out.push({ L:U, n:n.clone(), cut:1 }); } return out; };
    // 角を細く面取りした形にする
    const solid = (F, b) => { const P = [], NN = [], C = [], tri = (a, q, r, n, c) => { const m = q.clone().sub(a).cross(r.clone().sub(a)); if (m.dot(n) < 0) [q, r] = [r, q]; for (const p of [a, q, r]){ P.push(p.x, p.y, p.z); NN.push(n.x, n.y, n.z); C.push(c); } }, key = (p) => p.toArray().map(v => Math.round(v * 1e4)).join(), E = new Map(), W = new Map();
      for (const f of F){ const n = f.L.length, I = f.L.map((p, i) => { const e1 = p.clone().sub(f.L[(i + n - 1) % n]).normalize(), e2 = f.L[(i + 1) % n].clone().sub(p).normalize(), n1 = f.n.clone().cross(e1), n2 = f.n.clone().cross(e2), k = 1 + n1.dot(n2); return p.clone().addScaledVector(n1.add(n2), b / Math.max(k, .3)); });
        for (let i = 1; i < n - 1; i++) tri(I[0], I[i], I[i + 1], f.n, f.cut); f.L.forEach((p, i) => { const q = f.L[(i + 1) % n], k = [key(p), key(q)].sort().join('|'); if (!E.has(k)) E.set(k, []); E.get(k).push([key(p) < key(q) ? [I[i], I[(i + 1) % n]] : [I[(i + 1) % n], I[i]], f.n]); const kv = key(p); if (!W.has(kv)) W.set(kv, []); W.get(kv).push([I[i], f.n]); }); }
      for (const [, e] of E) if (e.length === 2){ const n = e[0][1].clone().add(e[1][1]).normalize(); tri(e[0][0][0], e[0][0][1], e[1][0][1], n, .3); tri(e[0][0][0], e[1][0][1], e[1][0][0], n, .3); }
      for (const [, v] of W) if (v.length > 2){ const n = v.reduce((a, q) => a.add(q[1]), V(0, 0, 0)).normalize(); for (let i = 1; i < v.length - 1; i++) tri(v[0][0], v[i][0], v[i + 1][0], n, .3); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(NN, 3)); g.setAttribute('cut', new T.Float32BufferAttribute(C, 1)); return g; };
    const slope = Math.sqrt(3), CUT = [0, .62, .97, 1.27, 1.5, 1.73, 2.03, 2.38, 3], at = (c) => (c / 3 * 2 - 1) * A * slope;
    const stone = hook(T, new T.MeshPhysicalMaterial({ color:'#fff', roughness:.5 }), { U:{ ...WIN, turn:TURN }, taps:14, vert:'attribute float cut; varying float vCut; varying vec3 vP, vO, vWp;', move:'vCut = cut; vP = position; vO = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; vWp = (modelMatrix * vec4(position, 1.)).xyz;', frag:`varying float vCut; varying vec3 vP, vO, vWp; float chip, crys; uniform vec4 turn; ${PANE}
      float h1(float x){ return fract(sin(x * 127.1) * 43758.5453); }
      float h3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
      float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      float f3(vec3 p){ return n3(p) * .55 + n3(p * 2.03 + 3.) * .27 + n3(p * 4.1 + 7.) * .14; }
      // しま1本の色と、光の通しにくさ（w）
      vec4 band(float d, float fine){ float k = floor(d), b = fract(d), r = h1(k), r2 = h1(k + 1.); vec4 c1 = vec4(.012, .05, .19, .2), c2 = vec4(.03, .16, .42, .3), c3 = vec4(.10, .30, .50, .5), c4 = vec4(.46, .54, .57, .9);
        vec4 a = r < .36 ? c1 : r < .68 ? c2 : r < .87 ? c3 : c4, e = r2 < .36 ? c1 : r2 < .68 ? c2 : r2 < .87 ? c3 : c4; vec4 c = mix(a, e, smoothstep(.62, 1., b)); float l = smoothstep(.6, .97, sin(d * 19. + 3. * sin(d * 2.3)) * .5 + .5); return mix(c, vec4(.40, .52, .60, .8), l * .62 * fine * h1(k + 9.)); }
      // みがいた面：奥へ4段。上のしまが通した光だけ、下のしまを見せる
      vec3 agate(vec3 p, vec3 rd, float e){ vec3 q = p + .5 * vec3(n3(p * 1.7), n3(p * 1.7 + 9.), n3(p * 1.7 + 21.)) + .10 * vec3(n3(p * 5.), n3(p * 5. + 5.), n3(p * 5. + 14.)); vec3 g = (q - vec3(.33, .22, .20)) * vec3(1., 1.18, .9); float L = length(g), d = L * 13. + 5.; g /= L; vec3 c = vec3(0.); float th = 1., fine = smoothstep(.14, .05, fwidth(d));
        for (int i = 0; i < 4; i++){ float z = float(i) * .055; vec4 b = band(d + dot(rd, g) * z * 13., fine); float a = i == 3 ? 1. : b.a; c += th * a * b.rgb * (1. - float(i) * .13); th *= 1. - a; }
        crys = smoothstep(.27, .21, L); vec3 cq = vec3(.52, .60, .70) * (.35 + .9 * n3(p * 19.) * n3(p * 31. + rd * 1.5) * 2.2); c = mix(c, cq, crys);
        float rim = e + .05 * (n3(p * 6.) - .5); c = mix(c, vec3(.22, .085, .032) * (.6 + .8 * n3(p * vec3(30.))), smoothstep(.105, .06, rim) * .85); return mix(c, vec3(.62, .55, .44), smoothstep(.02, .0, abs(rim - .115)) * .5); }`,
      color:`float e = ${A} - max(max(abs(vP.x), abs(vP.y)), abs(vP.z)); vec3 vo = normalize(vP - vO), no = normalize(cross(dFdx(vP), dFdy(vP))); if (dot(no, vo) > 0.) no = -no; float cn = n3(vP * 15.); chip = vCut * smoothstep(.012, .0, e - .055 * cn * cn * cn); float gr = f3(vP * 24.), pit = f3(vP * 8.);
        vec3 skin = mix(vec3(.17, .15, .13), vec3(.40, .36, .31), smoothstep(.25, .7, pit)) * (.6 + .8 * gr); skin = mix(skin, skin * vec3(1.25, .92, .66), smoothstep(.4, .62, f3(vP * 1.9 + 4.))); crys = 0.;
        diffuseColor.rgb = vCut > .5 ? mix(agate(vP, refract(vo, no, .64), e), vec3(.46, .42, .38) * (.6 + .7 * gr), chip) : skin;`,
      rough:'roughnessFactor = mix(.88, .13, vCut * (1. - chip)); roughnessFactor = mix(roughnessFactor, .3, crys);',
      normal:'{ float rg = max(1. - step(.5, vCut), chip); if (rg > .01){ vec3 q = vec3(.014, 0., 0.); float b0 = f3(vP * 12.); vec3 gg = vec3(f3((vP + q.xyy) * 12.) - b0, f3((vP + q.yxy) * 12.) - b0, f3((vP + q.yyx) * 12.) - b0) / .014; normal = normalize(normal - normalize((viewMatrix * vec4(gg, 0.)).xyz + 1e-5) * min(length(gg) * .035, .5) * rg); } }',
      // 切り口は、日ざしと面光源の照り返しを弱める（面の向きがそろった瞬間に、全体が真っ白になるのを防ぐ）。見せる間は、切った順に1枚ずつ明るくする
      ao:'reflectedLight.directDiffuse *= .06 + .94 * lit(vWp); if (vCut > .5 && chip < .5){ reflectedLight.directSpecular *= .12; vec3 hp = vWp - turn.xyz; reflectedLight.directDiffuse *= mix(1., .72 + 1.4 * exp(-dot(hp, hp) * .6), turn.w); reflectedLight.indirectDiffuse *= mix(1., .86 + 1. * exp(-dot(hp, hp) * .6), turn.w); }',
      // 映り込み：見る人の後ろの窓を、面の向きから計算する
      out:`if (vCut > .5){ vec3 Nw = inverseTransformDirection(normal, viewMatrix); Nw = normalize(Nw + .006 * vec3(sin(vP.y * 7. + vP.x * 4.), sin(vP.x * 6. - vP.z * 5.), 0.)); vec3 Iw = normalize(vWp - cameraPosition), Rw = reflect(Iw, Nw); if (Rw.z > .05){ vec2 q = (vWp + Rw * (13. - vWp.z) / Rw.z).xy; q.x = mod(q.x - slide * 3.6 + 5., 10.) - 5.; q.y -= 2.6; q.x -= q.y * .16; float f = min(.05 + .95 * pow(1. - max(dot(-Iw, Nw), 0.), 5.), .2); outgoingLight += vec3(1., .95, .86) * pane(q / vec2(2.5, 3.4), .02) * f * 1.9 * (1. - chip) * (1. - .6 * crys); } float lm = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)); if (lm > .7) outgoingLight *= (.7 + .4 * (1. - exp(-(lm - .7) / .8))) / lm; }` });
    // 台：明るい石灰岩。パソコン幅は丸い台、スマホは3段（＋いちばん上）の階段。板を受ける真ちゅうの台座が、先に待っている
    const FOOT = Array.from({ length:N }, () => new T.Vector4()), lime = hook(T, new T.MeshStandardMaterial({ color:'#6a6170', roughness:.7 }), { U:{ ...WIN, foot:{ value:FOOT } }, vert:'varying vec3 vWp;', move:'vWp = (modelMatrix * vec4(position, 1.)).xyz;', frag:'varying vec3 vWp; uniform vec4 foot[8];' + PANE + 'float gh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }', color:'{ vec3 p = vWp * 34. + vec3(.31, .43, .27); float a = gh(floor(p.xz + p.y)), b = gh(floor(p.xz * .37 + p.y * .37 + 7.)); diffuseColor.rgb *= .93 + .07 * a + .05 * b; }', ao:sunIn + ' { float k = 1.; for (int i = 0; i < 8; i++){ vec3 f = (vWp - foot[i].xyz) * vec3(.85, 1.6, 2.1); k *= 1. - foot[i].w * exp(-dot(f, f)); } reflectedLight.indirectDiffuse *= k; reflectedLight.directDiffuse *= mix(1., k, .75); }' }), brass = S.mat('#c39a58', .26, 1);
    const root = S.group(), slabs = [], ST = 2.5, UPY = nar ? 0 : .55, add = (g, m, x, y, z) => { const q = S.add(g, m, root); q.position.set(x, y, z); q.receiveShadow = true; return q; };
    if (nar) for (let k = 0; k < 4; k++) add(new T.BoxGeometry(12, ST * k + .4, 3), lime, 0, (ST * k + .4) / 2 - .4, (k ? 1.75 - k * 1.5 : 1.75) - 1.5 + (k ? 0 : .6)); else add(new T.BoxGeometry(60, UPY, 7), lime, 0, UPY / 2, -.45);
    // 1枚ずつの、切り口の向き（s）、上（up）、置き場所
    const SPOT = nar ? [[-1.0, 3], [-1.42, 2], [-1.42, 1], [-1.4, 0], [1.4, 0], [1.42, 1], [1.42, 2], [1.0, 3]].map(([x, k]) => [x, ST * k, k === 3 ? -3.35 : k ? 1.1 - k * 1.5 : 1.15, x * -.05]) : [[-6.95, .2, .36], [-5.5, .62, .26], [-3.55, 1.25, .17], [-1.32, 1.95, .06], [1.32, 1.95, -.06], [3.55, 1.25, -.17], [5.5, .62, -.26], [6.95, .2, -.36]].map(([x, z, r]) => [x, UPY, z, r]);
    const FACE = [1, -1, -1, 1, -1, 1, 1, -1], qc = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), PI / 4 + (nar ? -.12 : -.2)), C0 = nar ? V(0, A, 1.62) : V(0, UPY + A, .96), v3 = V(0, 0, 0), M4 = new T.Matrix4();
    for (let i = 0; i < N; i++){ let F = cube(); const a = at(CUT[i]), b = at(CUT[i + 1]); if (i < N - 1) F = clip(F, D, b); if (i > 0) F = clip(F, D.clone().negate(), -a); const g = solid(F, .013), p = new T.Group(), m = S.add(g, stone, p); root.add(p); const mid = D.clone().multiplyScalar((a + b) / 2); m.position.copy(mid).negate();
      const ex = V(i < N / 2 ? 1 : -1, 0, 0), n = D.clone().multiplyScalar(FACE[i]), end = i === 0 || i === N - 1; let Y, Z; if (end){ Y = ex; Z = n.clone().addScaledVector(Y, -n.dot(Y)).normalize(); } else { Z = n; Y = ex.clone().addScaledVector(Z, -ex.dot(Z)).normalize(); }
      const X = Y.clone().cross(Z), q1 = new T.Quaternion().setFromRotationMatrix(M4.makeBasis(X, Y, Z)).invert(), [x, y, z, r] = SPOT[i]; q1.premultiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), r));
      const P = g.attributes.position; let lo = 9; for (let k = 0; k < P.count; k++) lo = Math.min(lo, v3.fromBufferAttribute(P, k).sub(mid).applyQuaternion(q1).y); const lift = 0; let st = null; if (!end){ st = S.box3(.8, .2, .3, brass, .02, root); st.position.set(x, y, z); st.rotation.y = r; }
      slabs.push({ p, q1, st, y0:y, mid:mid.clone().applyQuaternion(qc), to:V(x, y - lo + lift, z) }); }
    const axis = D.clone().applyQuaternion(qc), cam0 = nar ? V(.5, 2.6, 9.4) : V(-.4, 2.5, 7.6), look0 = nar ? V(0, 1.5, .8) : V(0, 1.55, .6), cam1 = nar ? V(0, 5.6, 17.2) : V(0, 2.3, 11.7), look1 = nar ? V(0, 4.3, 0) : V(0, 1.72, 0), look = V(0, 0, 0); S.cam.fov = 34; if (nar) cam0.sub(look0).multiplyScalar(Math.max(1.03, h / w / 1.36)).add(look0); S.cam.updateProjectionMatrix(); const LOOP = 15, E3 = ease.inOutCubic;
    // 板どうし・板と段がすりぬけないように、1枚ずつ決めた道すじ（全時刻の重なりを計算して選んだ値）。D：動く長さ、d：出る時刻、y・z：持ち上げと手前への逃げ、
    // c：横の動きが終わる所、f〜a：上がる区間、b：奥へ入り始める所、r〜e：向きを変える区間（どれも 0〜1）。もどりは同じ道を逆にたどる
    const WAY = nar ? { D:1.4, d:[1.52, 1.07, .59, 1.84, 1.7, 1.2, .51, .06], y:[.34, .02, 1.56, .93, .16, 1.02, 1.07, 1.23], z:[-.15, 2.42, 1.88, .63, .36, 1, 1.52, -.51], c:[.84, .8, .73, .6, .58, .83, .45, .9], f:[0, .13, .21, .38, .3, .01, .12, .26], a:[.63, .75, 1, .62, .55, .68, .58, .87], b:[.46, .1, 0, .04, .1, .27, .05, .29], r:[.24, .21, .38, .22, .47, .01, .39, .5], e:[.66, .58, .74, .58, .67, .65, .93, .67] }
      : { D:1.75, d:[.52, .87, 1.12, .82, 1.22, .74, .75, .4], y:[.54, .75, 1.58, .07, .21, .06, .42, .05], z:[.22, .25, .05, .26, .01, .32, -.03, -.07], c:[.52, .69, .5, .72, .94, .82, .67, .83], f:[.17, .1, .05, .38, .16, .26, .05, .35], a:[.9, .69, .7, .88, .61, .75, .97, .6], b:[.07, .43, .37, .42, .45, .38, .26, .53], r:[.39, .08, .31, .27, .23, .29, .33, .27], e:[.61, .99, .88, .86, .58, .55, .91, .58] };
    S.frame = (dt, t) => { const u = mod(t, LOOP), open = E3(inv(.3, 1.7, u)) - E3(inv(11.6, 12.9, u)); let go = 0; slabs.forEach((q, i) => { const d = WAY.d[i], s = inv(1.55 + d, 1.55 + d + WAY.D, u) - inv(11.75 - d - WAY.D, 11.75 - d, u), g = E3(s), r = E3(inv(WAY.r[i], WAY.e[i], s)); go += g / N;
        v3.copy(C0).add(q.mid).addScaledVector(axis, i * (nar ? .19 : .26) * open); if (nar) v3.x -= axis.x * .72 * open; q.p.position.set(lerp(v3.x, q.to.x, E3(inv(0, WAY.c[i], s))), lerp(v3.y, q.to.y, E3(inv(WAY.f[i], WAY.a[i], s))) + Math.sin(E3(inv(WAY.f[i], 1, s)) * PI) * WAY.y[i], lerp(v3.z, q.to.z, E3(inv(WAY.b[i], 1, s))) + Math.sin(g * PI) * WAY.z[i]); q.p.quaternion.slerpQuaternions(qc, q.q1, r); FOOT[i].set(q.p.position.x, g > .5 ? q.y0 : C0.y - A, q.p.position.z, g > .5 ? .8 * sm(.8, 1, g) : .28 * (1 - open)); if (q.st) q.st.position.y = q.y0 - .11 + .18 * sm(.8, 1, s); });
      const c = E3(inv(nar ? .8 : .7, nar ? 3.1 : 2.75, u)) - E3(inv(nar ? 10.2 : 10.3, nar ? 13 : 12.7, u)); WIN.slide.value = lerp(-1, 1, inv(0, LOOP, u)) * 2.1; S.cam.position.lerpVectors(cam0, cam1, c); S.cam.position.x += (nar ? .5 : .55) * Math.sin((u - 6.4) * .32) * c; S.cam.lookAt(look.lerpVectors(look0, look1, c));
      { const e = clamp((u - 5) / 3.2 * 8 - .5, 0, N - 1), i0 = Math.min(N - 2, Math.floor(e)), f = sm(.25, .75, e - i0), a = slabs[i0].to, b = slabs[i0 + 1].to; TURN.value.set(lerp(a.x, b.x, f), lerp(a.y, b.y, f), lerp(a.z, b.z, f), sm(4.7, 5.1, u) * sm(8.75, 8.35, u)); }
      say(go > .985 ? (nar ? '切った順に光る：三角→六角→三角' : '左から切った順に：三角 → 六角 → また三角') : go > .02 ? (u < 7 ? '1枚ずつ、切り口を見せて立つ' : '1枚ずつ、もとの場所へもどる') : open > .02 ? (u < 7 ? '角から角への線にそって、離れる' : 'もとの立方体に、合わさる') : 'ざらざらした、石の立方体'); };
  }, { cam:[0, 2.5, 7.6], target:[0, 1.5, 0], fov:34, orbit:false, bg:'#5b5563', still:6.4, label:'ざらざらした石の立方体が8つに分かれ、1枚ずつ向きを変えて立ち、みがかれた青いしま模様の、三角と六角の切り口を見せる' }) });
/* ---------- 月と日の彫刻（木の積層） ---------- 高さごとに「正面の字の幅」×「横の字の幅」の四角を置く。光に当たる向きの字が、影になる */
items.push({ name:'月の彫刻：影は「日」、ななめに見ると「明」', en:'Two-Way Letter Sculpture', h:430, wide:true, tags:['3D', '木', '文字', '影', '見る向き'],
  desc:'木の板を42枚重ねた彫刻です。正面から見ると「月」、横から朝の光を当てると、壁に「日」の影が落ちます。ゆっくり回すと、ななめでは、白くぬった2つの面がならんで<b>「明」</b>に。さらに回すと正面が「日」、月明かりの影が「月」になります。<b>木の形は1つも変わっていません</b>。変えているのは、彫刻の向きと、光の色・強さだけです。2つの意味を持つ名前の紹介や、展覧会の入り口、題字の動きに使えます。',
  recipe:[['形の作り方', '高さ2.4を42段に分ける（曲がる足とはねの所は、1段をさらに6つに）。段ごとに「月のその高さの横幅」×「日のその高さの横幅」の四角い板を置く。どちらの字も、同じ高さに必ず線があることが条件'], ['壁', '光にもカメラにも45度の、1枚の大きな壁。鏡のように、横を向いた影を正面へ見せる'], ['時間', '1周14秒。1.8〜3.6秒 ななめ（カメラから見て45度）まで回る、3.6〜5.6秒 「明」で止まる、7.4秒で90度、9.6〜12.8秒 もどる'], ['ぬり分け', '外側の2つの面（月の面と日の面）だけを白くぬり、ほかは木のまま。2つの面が出会う角は .13 ずつぬり残して、字と字のすき間にする'], ['光', '真横（水平）から1つ。朝 #ffb765 → 中間 #ffd9c0 → 月明かり #9dbcff。窓の大きさに切り取る。「明」の間は横の光を消し、正面のやわらかい光で白い面だけを見せる（この間の影は、字にならないため）'], ['素材', '木は粗さ .42＋うすいつや。段ごとに濃さを変え、段の境目を暗くして、重ねた板に見せる。壁は粗さ .95'], ['カメラ', '画角17度、15離れた正面。遠くから望遠で写すと、字の形がゆがまない']],
  reduce:'正面が「月」、影が「日」の1枚で止めます。',
  prompt:`three.js で、正面から見ると「月」、横から光を当てると壁の影が「日」、ななめ45度では「明」に見える、木の彫刻を作ってください。
・形：高さ2.4を42段に分ける。各段の高さで、「月」の線がある横の範囲（x）と、「日」の線がある横の範囲（z）を調べ、その組み合わせ全部に直方体を置く。「月」は左の足は、手前のうすい層（z が .59〜.72）だけを外へ曲げ、その奥はまっすぐにする（ななめから見た「日」の面を、平らに保つため）。右の足のはねも、手前のうすい層だけに付ける（奥まで続けると、窓の中に黒い段々が見える）。曲がる高さ（y＜1）は、板1枚をさらに6つに分けて、ふちをなめらかにする。InstancedMesh で描く。
・素材：重ねた木の板。段ごとに #6d3a1c〜#c98a4e の間で濃さを変え、段の境目を細く暗くし、木目のノイズを足す。粗さ .42、うすいつやの層 .35。
・ぬり分け（いちばん大事）：外側の「月」の面と「日」の面だけを、生成り色 #e6d6b8 にぬる。ほかの面と、窓の中に見える内側は、暗い木のまま。2つの面が出会う角は、両方とも .13 の幅だけぬらずに残し、ななめから見た時の、字と字のすき間にする。
・台：黒っぽい丸い台（半径1.25、高さ .34）。台は影を落とさない（字の下の横棒に見えて、「日」が「旦」と読めるため）。床はこげ茶。
・壁：彫刻の左うしろに、光にもカメラにも45度の、大きな土壁を1枚。影の字が、正面から見て正しい向きと形になる。
・光：右の真横から、水平な光を1つ。画面の外の板で窓の形に切り取る。影のふちは少しだけぼかす。正面からは、弱い大きなやわらかい光。壁の暗い所は、しっかり暗くする。
・動き：1周14秒。1.8秒で回り始め、3.6秒で、カメラから見て左右の面が同じ幅に見える角度（彫刻が右へずれているぶん、45度より少し手前）。「明」で2秒止まる。7.4秒で90度になり、正面が「日」、影が「月」。2.4秒見せて、3.2秒かけてもどる。動き出しと止まりはゆっくり。
・光の色を、回る角度に合わせて朝の #ffb765 から、うすい桃色 #ffd9c0、月明かり #9dbcff へ変える。「明」の間は、横の光を消し、正面のやわらかい光で白い面を見せる。内側の木は、もっと暗くする。
・カメラは動かさない。画角17度で15離れる。左に影、右に彫刻を並べる。左上に、いま何が見えるかを1行。
・スマホの幅では、彫刻と壁を近づけて、2つで横幅いっぱいに写す。台と影の下に、床を余らせない。動きを減らす設定では、「月」と「日」の影の1枚で止める。`,
  code:`// 段ごとに、2つの字の「線がある範囲」を掛け合わせる
for (let i = 0; i < 42; i++){
  const y = (i + .5) / 42 * 2.4;
  for (const [x0, x1] of moonAt(y))      // 正面の字「月」
    for (const [z0, z1] of sunAt(y))     // 横の字「日」
      addBox((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, 2.4 / 42, z1 - z0);
}
// 外側の2つの面だけを白くぬる。角は細くぬり残す
const white = (n.z > .5 && p.z > .7 && p.x > left(p.y) + .13)    // 「月」の面
           || (n.x < -.5 && p.x < -.65 && p.z < .59); // 「日」の面
sun.position.set(10, 1.6, 0);            // 真横から水平に
wall.rotation.y = Math.PI / 4;           // 光にもカメラにも45度`,
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, say = caption(S, '#fff3df'), H = 2.4, N = 42, OX = nar ? 1.12 : 1.95, WX = nar ? -1.1 : -1.75;
    const env = studio(S, ['#6b6470', '#3a2c28'], [[3, 7, 4, 7, 5, '#ffe9d2', 2.2], [-6, 4, 6, 3, 5, '#aebbd6', 1.6], [1, 3, 10, 9, 6, '#ffe6cc', 5.5]], .04, .55);
    // 字の形：高さ y での、横の幅（左端, 右端）のならび
    const moon = (y) => { const k = y < 1 ? (1 - y) : 0, L = -.68 - .2 * k * k, b = (y > 2.12) || (y > 1.44 && y < 1.68) || (y > .8 && y < 1.04); if (b) return [[L, .76]]; const hook = y < .27 ? .76 - .3 - .3 * sm(0, .1, y) * (1 - .3 * sm(.1, .27, y)) : .46; return [[L, L + .27 - .04 * k * k], [hook, y < .05 ? .66 : .76]]; };
    const sun = (y) => (y < .27 || y > 2.12 || (y > 1.06 && y < 1.32)) ? [[-.72, .72]] : [[-.72, -.42], [.42, .72]];
    const B = []; for (let i = 0; i < N; i++) for (let k3 = 0, K = i / N * H < 1 ? 6 : 1; k3 < K; k3++){ const y = (i + (k3 + .5) / K) / N * H; const add = (a, b) => B.push([(a[0] + a[1]) / 2, y, (b[0] + b[1]) / 2, a[1] - a[0], b[1] - b[0], i, K]); // 曲がる足とはねの高さだけ、板1枚を6つに分けて、ふちをなめらかにする
      moon(y).forEach((a, k) => { for (const b of sun(y)) add(k ? [Math.max(a[0], .46), a[1]] : [-.68, a[1]], b); if (k && a[0] < .459) add([a[0], .46], [.59, .72]); if (!k && a[0] < -.681) add([a[0], -.68], [.59, .72]); }); }
    const UF = { key:{ value:0 } }, wood = hook(T, new T.MeshPhysicalMaterial({ color:'#fff', roughness:.42, clearcoat:.35, clearcoatRoughness:.3 }), { taps:32, U:UF, vert:'varying vec3 vP, vO;', move:'vP = (instanceMatrix * vec4(position, 1.)).xyz; vO = normal;', frag:`varying vec3 vP, vO; uniform float key; float pa;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }`,
      color:`float ly = floor(vP.y / ${(H / N).toFixed(5)}), vK = fract(vP.y / ${(H / N).toFixed(5)}) - .5; vec2 g = mod(ly, 2.) < 1. ? vec2(vP.x * 1.6, vP.z * 26.) : vec2(vP.z * 1.6, vP.x * 26.); float gr = n2(g + ly * 7.3) * .6 + n2(g * vec2(2., 3.1) + ly) * .4; diffuseColor.rgb *= .72 + .5 * gr; diffuseColor.rgb *= mix(1., .35, smoothstep(.40, .5, abs(vK)));
      // 外側の2つの面だけを、白くぬる。2つの面が出会う角は、ぬらずに残して、字と字のすき間にする
      { float k = max(0., 1. - vP.y), L = -.68 - .2 * k * k; pa = vO.z > .5 ? step(.7, vP.z) * step(L + .13, vP.x) : vO.x < -.5 ? step(vP.x, -.65) * step(vP.z, .589) * .86 : 0.; diffuseColor.rgb = pa > 0. ? vec3(.90, .84, .72) * (.93 + .1 * gr) * mix(1., mix(.86, 1., key), smoothstep(.42, .5, abs(vK))) : diffuseColor.rgb * mix(1., .16, key); }`, ao:'reflectedLight.indirectDiffuse += vec3(.62, .57, .49) * pa * key; if (pa == 0.) reflectedLight.indirectSpecular *= 1. - .8 * key;', rough:'roughnessFactor += .2 * gr;' });
    const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), wood, B.length), M = new T.Matrix4(), q = new T.Quaternion(), R = rng(5), tone = Array.from({ length:N }, () => R()), c1 = new T.Color('#6d3a1c'), c2 = new T.Color('#c98a4e'), c = new T.Color(); B.forEach((b, i) => { M.compose(new T.Vector3(b[0], b[1], b[2]), q, new T.Vector3(b[3], H / N / b[6], b[4])); mesh.setMatrixAt(i, M); mesh.setColorAt(i, c.copy(c1).lerp(c2, b[5] % 2 ? .25 + .3 * tone[b[5]] : .6 + .4 * tone[b[5]])); }); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
    const PH = .34, grp = S.group(); grp.position.set(OX, PH, 0); grp.add(mesh); const pl = S.cyl(nar ? 1.15 : 1.25, PH - .02, hook(T, new T.MeshStandardMaterial({ color:'#3b3532', roughness:.5 }), {}), 96); pl.position.set(OX, (PH - .02) / 2, 0); pl.castShadow = false; // 台の影は、字の下の横棒に見える（「日」が「旦」になる）ので、落とさない
    // 45度の壁と床。壁は、光から見ると鏡のように向きを変える
    const plaster = hook(T, new T.MeshStandardMaterial({ color:'#cdb79c', roughness:.95 }), { taps:32, even:(OX - WX) * .05 / 23, vert:'varying vec3 vP;', move:'vP = position;', frag:'varying vec3 vP; float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }', color:'{ float a = n2(vP.xy * vec2(1.2, 3.)) * .5 + n2(vP.xy * vec2(5., 11.)) * .3 + n2(vP.xy * 60.) * .2; diffuseColor.rgb *= .9 + .2 * a; }', ao:'{ float zz = abs(vP.x) * .7071; reflectedLight.directDiffuse *= step(zz, 6.8) * step(vP.y, -3.2); float vg = smoothstep(9., 1., length(vec2(vP.x + 1., (vP.y + 6.2) * 1.4))); reflectedLight.indirectDiffuse *= .2 + .34 * vg; reflectedLight.indirectSpecular *= .3; reflectedLight.directSpecular *= 0.; }' });
    const wall = new T.Mesh(new T.PlaneGeometry(40, 16), plaster); wall.rotation.y = PI / 4; wall.position.set(WX, 8, 0); wall.receiveShadow = true; S.scene.add(wall);
    const floor = new T.Mesh(new T.PlaneGeometry(60, 60), hook(T, new T.MeshStandardMaterial({ color:'#6e5a4a', roughness:.55 }), { vert:'varying vec3 vWp;', move:'vWp = vec3(position.x, 0., -position.y);', frag:'varying vec3 vWp;', ao:`{ float d = length(vWp.xz - vec2(${OX.toFixed(3)}, 0.)); float k = 1. - .75 * smoothstep(1.9, 1.2, d); float e = abs((vWp.x - ${WX.toFixed(3)}) + vWp.z) * .7071; k *= .45 + .55 * smoothstep(0., 1.3, e); reflectedLight.indirectDiffuse *= k; reflectedLight.indirectSpecular *= k; }` })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; S.scene.add(floor);
    // 真横からの光。窓の大きさに切り取る
    const s = S.sun; s.position.set(OX + 11, 1.62, 0); s.target.position.set(OX, 1.62, 0); s.shadow.radius = .05; Object.assign(s.shadow.camera, { left:-7, right:7, top:3.6, bottom:-3.6, near:1, far:24 }); s.shadow.bias = -.0008; s.shadow.normalBias = .02;
    const gob = new T.MeshBasicMaterial({ color:0 }), GX = OX + 8, WW = nar ? 1.5 : 1.75, bar = (y, z, a, b) => { const m = new T.Mesh(new T.BoxGeometry(.1, a, b), gob); m.position.set(GX, y, z); m.castShadow = true; S.scene.add(m); }; bar(6.3, 0, 6, 18); bar(0, WW + 4, 14, 8); bar(0, -WW - 4, 14, 8);
    if (nar) S.cam.setViewOffset(w, h, w * .02, -h * .11, w, h);
    const day = new T.Color('#ffb765'), mid = new T.Color('#ffd9c0'), ngt = new T.Color('#9dbcff'), LOOP = 14, MID = .5 - Math.atan(OX / 15) / (PI / 2), way = [[0, 0], [1.8, 0], [3.6, MID, ease.inOutCubic], [5.6, MID], [7.4, 1, ease.inOutCubic], [9.6, 1], [12.8, 0, ease.inOutCubic], [LOOP, 0]];
    S.frame = (dt, t) => { const u = mod(t, LOOP), r = track(way, u); grp.rotation.y = r * PI / 2; r < .5 ? s.color.copy(day).lerp(mid, sm(0, .5, r)) : s.color.copy(mid).lerp(ngt, sm(.5, 1, r)); const mid1 = sm(.1, .36, r) * sm(.88, .55, r); UF.key.value = mid1; s.intensity = lerp(4.2, 3.4, r) * (1 - mid1); S.scene.environmentIntensity = lerp(.9, .5, sm(.3, 1, r)) * lerp(1, .6, mid1);
      say(r < .01 ? '正面は「月」、影は「日」' + (nar ? '' : '。朝の光') : r > .99 ? '正面は「日」、影は「月」' + (nar ? '' : '。月明かり') : Math.abs(r - MID) < .05 ? nar ? 'ななめに見ると「明」' : 'ななめでは「日」と「月」で「明」' : '同じ木の塊を、ゆっくり回す'); };
  }, { cam:[0, 1.75, 15], target:[0, 1.62, 0], fov:17, fit:1.02, bg:'#5b4a40', still:1, orbit:false, label:'木を重ねた「月」の形の彫刻に横から光が当たり、壁に「日」の形の影が落ちる' }) });
/* ---------- 切り込みの板がドームになる（真ちゅう） ---------- 三角の板が、角でつながったまま回る。中心ほど大きく回し、面積を増やす */
items.push({ name:'切り込みの板がドームになる：のばさず、回して広げる', en:'Auxetic Dome', h:440, wide:true, tags:['3D', '真ちゅう', '切り込み', '広がる', '影'],
  desc:'切り込みを入れた真ちゅうの丸い板が、半球のドームにふくらみます。<b>金属は少しものびていません</b>。三角の板が、角でつながったまま回り、間にすき間がひらくので、面積だけが増えます。金色の三角と銅色の三角は、逆向きに回ります。真ん中ほど大きく回り、ふちの三角は回りません。ひらいたすき間を通った日ざしが、床の影の中に散らばります。平らな物から器や屋根を作る説明や、少しの力で大きく広がる仕組みの紹介に使えます。',
  recipe:[['ひらき方', '真ん中は長さが2倍、ふちは1倍（回らない）。その間は 2 ÷（1＋距離²）倍。ふちの輪の大きさは変わらない'], ['三角の回る角度', '真ん中で60度。となり合う三角は、逆向きに回る。向きのちがいが見えるように、金色と銅色に塗り分ける'], ['時間', '1周16秒。0.4〜4.2秒 ふくらむ、その途中の2.2〜3.1秒は少し近よって、三角が回る所を大きく見せる。6.2〜8.6秒 カメラが上へ回る、10.6〜14.2秒 平らにもどる'], ['素材', '真ちゅう #dda74e と銅 #a5552f、金属1、粗さ .30。上のふちだけ細く面取りし、角ごとに小さなびょう'], ['光と影', '左うしろの高さ約40度から、あたたかい日ざし1つ #ffdca8。影のふちはほとんどぼかさない。床 #3e7472 は青緑で、金色を引き立てる'], ['カメラ', '画角25度。ふくらむ途中で約0.85倍の距離まで近より（ふちの輪も、画面の中に残す）、離れながら21度まで下がって盛り上がりを見せ、58度へ上がって真ん中のすき間を見せる']],
  reduce:'ふくらみきって、床の影にすき間の模様が出ている1枚で止めます。',
  prompt:`three.js で、切り込みを入れた真ちゅうの丸い板が、のびずに半球のドームへふくらむ見本を作ってください。
・しくみ：板は同じ大きさの正三角形（中心から外まで6枚ぶん。小さすぎると、回っているのが見えない）。となりどうしは角でつながり、交互に逆向きに回る。回る角度が大きいほど、間に三つまたの星の形のすき間がひらき、面積が増える。三角の大きさは変えない。
・ひらく量：中心からの距離 r（ふちを1とする）の所の長さを (2 ÷ (1 + r²))^s 倍にする。s は 0（平ら）から 1（半球）。回す角度 = 60度 − acos(倍率 ÷ 2)。高さは、この倍率でのびた面がゆがまずに曲がるように、中心から外へ足し算で求める。ふちの大きさは変わらない。
・角どうしのわずかなずれは、2つの角の真ん中へ寄せて必ずつなぐ。つなぎ目に小さな金色のびょうを置く。InstancedMesh で描く。
・色分け：上向きの三角は真ちゅう #dda74e、下向きは銅 #a5552f。逆向きに回るのが、ひと目で分かる。平らな時も、三角の間に細い暗い切れ目が見えるよう、三角を2.5％小さくする。
・素材：金属1、粗さ .30。厚みを付け、上のふちを細く面取り。まわりを、みがいた真ちゅうの輪で押さえる。
・光：左うしろ、高さ約40度からあたたかい日ざしを1つ（#ffdca8）。影のふちははっきりさせ、床の影の中に光の粒が散るのを見せる。写り込みは左上に大きな灯り、右に細い青白い灯り。
・床：青緑 #3e7472。明るい所はドームのまわりだけにし、奥へ行くほど暗く。
・動き：1周16秒。0.4〜4.2秒でゆっくりふくらむ。途中の2.2〜3.1秒は、カメラが約0.85倍の距離まで近よって、三角が回る所を大きく見せる（ふちの輪は、画面の外へ切らない） → 離れて全体を2秒見せる → カメラが上へ回って、真ん中の大きなすき間を見せる → 10.6〜14.2秒で平らにもどる。
・カメラ：画角25度。ふくらむ間は低く、そのあと高く。右に影が入るよう、ドームは少し左に置く。金属の板に灯りがまともに写って白く飛ぶ所は、明るさの上をおさえて、金色を残す。
・スマホの幅では三角を5枚ぶんに減らし、全体を入れる。動きを減らす設定では、ふくらんで影が出ている1枚で止める。`,
  code:`// 中心からの距離 r（0〜1）で、のばす倍率と回す角度が決まる
const scale = Math.pow(2 / (1 + r * r), s);             // s：0 平ら 〜 1 半球
const turn  = Math.PI / 3 - Math.acos(scale / 2);       // 0〜60度
triangles.forEach(t => {
  t.angle = (t.up ? 1 : -1) * turn;                     // となりと逆に回す
  t.position = onDome(t.r * scale, height(t.r, s));     // 大きさは変えない
});`,
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, say = caption(S, '#fff0d6'), RD = 2.05, NA = nar ? 5 : 6, a = RD / NA, R3 = Math.sqrt(3);
    studio(S, ['#d9e0e6', '#b8a890'], [[-6, 5, -3, 5, 4, '#ffe9c4', 12], [6, 4, 4, 3, 6, '#dfeaff', 5], [0, 8, 2, 7, 2, '#ffffff', 5], [-4, 2, 8, 4, 3, '#fff0dc', 4]], .02, .5);
    sunAt(S, [-7.2, 6.6, -3.6], .022, 5.6, '#ffdca8', 4.6); veil(S, 'linear-gradient(180deg, rgba(8,30,28,.58), rgba(8,30,28,0) 27%)'); const floor = sweep(S, '#3e7472', { pool:nar ? [1, .4, 13, .5] : [1, .4, 8, .3], back:-9, r:6, taps:32, env:.55 });
    // 3つの角の板。角を少し落とし、上のふちを面取りする
    const plate = (() => { const P = [], N = [], c = .035, C = [0, 1, 2].map(k => k * TAU / 3 + PI / 2), ring = (sc, y) => { const L = []; for (let k = 0; k < 3; k++){ const p = [Math.cos(C[k]) / R3 * sc, Math.sin(C[k]) / R3 * sc], q = [Math.cos(C[(k + 1) % 3]) / R3 * sc, Math.sin(C[(k + 1) % 3]) / R3 * sc]; L.push([lerp(p[0], q[0], c), y, -lerp(p[1], q[1], c)], [lerp(q[0], p[0], c), y, -lerp(q[1], p[1], c)]); } return L; }, tri = (A, B, D) => { const u = B.map((v, i) => v - A[i]), v = D.map((q, i) => q - A[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n); P.push(...A, ...B, ...D); for (let i = 0; i < 3; i++) N.push(...n.map(q => q / l)); };
      const t = ring(.915, .5), m = ring(.975, .3), b = ring(.975, -.5); for (let i = 1; i < 5; i++){ tri(t[0], t[i], t[i + 1]); tri(b[0], b[i + 1], b[i]); } for (const [U, V] of [[t, m], [m, b]]) for (let i = 0; i < 6; i++){ const j = (i + 1) % 6; tri(U[i], V[i], V[j]); tri(U[i], V[j], U[j]); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g; })();
    // 三角の並び。上向き A と下向き B。A の角と、となりの B の角が、ちょうつがいになる
    const tris = [], id = new Map(), LIM = 1.0; for (let j = -NA * 2; j <= NA * 2; j++) for (let i = -NA * 3; i <= NA * 3; i++) for (let k = 0; k < 2; k++){ const x = (i + j / 2 + (k ? 1 : .5)) * a, y = (j * R3 / 2 + (k ? R3 / 3 : R3 / 6)) * a, r = Math.hypot(x, y) / RD; if (r < LIM){ id.set(i + ',' + j + ',' + k, tris.length); tris.push({ i, j, k, x, y, r, f:Math.atan2(y, x), p:[new T.Vector3(), new T.Vector3(), new T.Vector3()], n:new T.Vector3() }); } }
    // A(i,j) の角0:上(i,j+1) 角1:左下(i,j) 角2:右下(i+1,j)。B(i,j) の角0:下(i+1,j) 角1:右上(i+1,j+1) 角2:左上(i,j+1)
    const link = []; for (const t of tris) if (!t.k){ const L = [[0, t.i - 1, t.j, 1], [1, t.i - 1, t.j - 1 + 0, 1], [2, t.i, t.j, 0]]; t.L = L; }
    const TB = 160, zt = new Float32Array(TB + 1), rt = new Float32Array(TB + 1), lt = new Float32Array(TB + 1);
    const c0 = new T.Vector3(), er = new T.Vector3(), ef = new T.Vector3(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), M = new T.Matrix4();
    const brass = hook(T, new T.MeshPhysicalMaterial({ color:'#ffffff', metalness:1, roughness:.3 }), { taps:20, out:'{ float l = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)); if (l > .8) outgoingLight *= (.8 + .55 * (1. - exp(-(l - .8) / .9))) / l; }' }) /* 灯りがまともに写る板が、白く飛ばないように、明るい所だけおさえる */;
    const mesh = new T.InstancedMesh(plate, brass, tris.length); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; { const cA = new T.Color('#dda74e'), cB = new T.Color('#a5552f'); tris.forEach((t, n) => mesh.setColorAt(n, t.k ? cB : cA)); } const root = S.group(); root.position.y = .16; root.add(mesh);
    let sgn = 1, off = 0; const TH = .044;
    const shape = (s) => { let z = 0; for (let i = 0; i <= TB; i++){ const q = i / TB, l = Math.pow(2 / (1 + q * q), s), g = 1 - 2 * s * q * q / (1 + q * q); lt[i] = l; rt[i] = l * q; if (i){ const qm = (i - .5) / TB, lm = Math.pow(2 / (1 + qm * qm), s), gm = 1 - 2 * s * qm * qm / (1 + qm * qm); z -= lm * Math.sqrt(Math.max(0, 1 - gm * gm)) / TB; } zt[i] = z; } const z0 = -z;
      for (const t of tris){ let l = 1, r = t.r, z = 0, sl = 0; if (r < 1){ const u = r * TB, i = Math.min(TB - 1, Math.floor(u)), f = u - i; l = lerp(lt[i], lt[i + 1], f); z = lerp(zt[i], zt[i + 1], f) + z0; const g = 1 - 2 * s * r * r / (1 + r * r); sl = Math.sqrt(Math.max(0, 1 - g * g)); }
        const cf = Math.cos(t.f), sf = Math.sin(t.f), co = Math.sqrt(Math.max(0, 1 - sl * sl)); c0.set(l * r * cf * RD, z * RD, -l * r * sf * RD); er.set(cf * co, -sl, -sf * co); ef.set(-sf, 0, -cf); t.n.set(cf * sl, co, -sf * sl); X.copy(er).multiplyScalar(cf).addScaledVector(ef, -sf); Y.copy(er).multiplyScalar(sf).addScaledVector(ef, cf);
        const th = (PI / 3 - Math.acos(clamp(l / 2, 0, 1))) * (t.k ? -1 : 1) * sgn; for (let k = 0; k < 3; k++){ const al = PI / 2 + k * TAU / 3 + (t.k ? PI : 0) + th; t.p[k].copy(c0).addScaledVector(X, Math.cos(al) * a / R3).addScaledVector(Y, Math.sin(al) * a / R3); } } };
    // どの角どうしがつながるかを、形から確かめて決める（近い角を探す）
    const pair = []; { shape(.6); let best = 1e9; for (const sg of [1, -1]){ sgn = sg; shape(1); const L = []; let e = 0; for (const t of tris) if (!t.k && t.r < 1.1){ for (let k = 0; k < 3; k++){ let m = 1e9, w2 = null; for (let dj = -1; dj <= 1; dj++) for (let di = -2; di <= 2; di++){ const u = id.get((t.i + di) + ',' + (t.j + dj) + ',1'); if (u === undefined) continue; for (let q = 0; q < 3; q++){ const d = t.p[k].distanceTo(tris[u].p[q]); if (d < m){ m = d; w2 = [t, k, tris[u], q]; } } } if (w2){ L.push(w2); if (t.r < .9) e = Math.max(e, m); } } } if (e < best){ best = e; pair.length = 0; pair.push(...L); off = sg; } } sgn = off; S.err = best / a; }
    const put = (s) => { shape(s); for (const [t, k, u, q] of pair){ if (t.p[k].distanceTo(u.p[q]) > a * .5) continue; t.p[k].add(u.p[q]).multiplyScalar(.5); u.p[q].copy(t.p[k]); }
      tris.forEach((t, n) => { const [p0, p1, p2] = t.p; c0.copy(p0).add(p1).add(p2).divideScalar(3); Y.copy(p0).sub(c0); const ly = Y.length(); Y.divideScalar(ly); X.copy(p2).sub(p1); const lx = X.length(); Z.copy(X).cross(Y).normalize(); X.copy(Y).cross(Z); M.makeBasis(X.multiplyScalar(lx), Z.multiplyScalar(TH), Y.multiplyScalar(-ly * R3)); M.setPosition(c0); mesh.setMatrixAt(n, M); }); mesh.instanceMatrix.needsUpdate = true; pair.forEach(([t, k, u, q], n) => rivet.setMatrixAt(n, M.compose(t.p[k], Q, SV))); rivet.instanceMatrix.needsUpdate = true; };
    // ちょうつがい：角と角が重なる所に、小さなびょうを置く
    const rivet = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), S.mat('#f0c878', .2, 1), pair.length); rivet.castShadow = true; rivet.frustumCulled = false; root.add(rivet); const Q = new T.Quaternion(), SV = new T.Vector3(.034, .034, .034);
    // 板のふちを押さえる輪
    const rg = (() => { const L = [[1.0, -.0], [1.0, .03], [1.008, .042], [1.075, .042], [1.09, .028], [1.09, -.05], [1.0, -.05], [1.0, -.0]].map(q => new T.Vector2(q[0] * RD, q[1])); return new T.LatheGeometry(L, 128); })(); const ring = S.add(rg, hook(T, new T.MeshPhysicalMaterial({ color:'#c98f3f', metalness:1, roughness:.22, side:T.DoubleSide }), {}), root); root.position.y = .06; const lip = new T.Mesh(new T.RingGeometry(.84 * RD, 1.01 * RD, 128), S.mat('#a97a35', .34, 1)); lip.rotation.x = -PI / 2; lip.position.y = -.03; lip.receiveShadow = true; root.add(lip);
    let was = -1; const LOOP = 16, tx = nar ? .46 : .7; if (nar) S.cam.setViewOffset(w, h, 0, -h * clamp((h / w - 1.2) * .2, .03, .085), w, h);
    S.frame = (dt, t) => { const u = mod(t, LOOP), s = track([[0, 0], [.4, 0], [4.2, 1, ease.inOutCubic], [10.6, 1], [14.2, 0, ease.inOutCubic], [LOOP, 0]], u), e = track([[0, .62], [.4, .62], [4.4, .36, ease.inOutSine], [6.2, .36], [8.6, 1.02, ease.inOutSine], [10.6, 1.02], [14.2, .62, ease.inOutSine], [LOOP, .62]], u); z = track([[0, 0], [.5, 0], [2.2, 1, ease.inOutSine], [3.1, 1], [5, 0, ease.inOutSine], [LOOP, 0]], u), D0 = lerp(nar ? 8.5 : 10, nar ? 6.9 : 8.5, z), cx = tx * (1 - z); if (Math.abs(s - was) > 1e-5){ put(s); was = s; }
      S.cam.position.set(cx + Math.sin(.06) * Math.cos(e) * D0, .7 + Math.sin(e) * D0, .25 + Math.cos(e) * D0); S.cam.lookAt(cx, lerp(lerp(.72, .55, sm(.4, 1, e)), .1 + (nar ? .95 : .8) * s, z), lerp(.25, .55, z));
      say(s < .01 ? '切り込みを入れた、平らな板' : s > .99 ? (e > .8 ? '真ん中ほど、すき間は大きい' : 'ふちの輪は、はじめと同じ大きさ') : u < 7 ? '三角が角でつながったまま回り、すき間がひらく' : '三角が逆に回り、すき間がとじる'); };
  }, { cam:[.9, 4.1, 9.6], target:[.75, .72, .25], fov:25, fit:1.5, orbit:false, bg:'#3e7472', still:5.4, label:'切り込みの入った真ちゅうの丸い板がふくらんで半球のドームになり、床の影の中に光の粒が散らばる' }) });
/* ---------- ねじれて縮むちょうちん（和紙） ---------- 1段は、2つの角度でだけ紙が自然な長さになる。その間は約3%のびるので、ぱちんと飛び移る */
items.push({ name:'ねじれて縮むちょうちん：1段ずつ、ぱちんと飛び移る', en:'Kresling Lantern', h:440, wide:true, tags:['3D', '和紙', '折り紙', 'ねじれ', '灯り'],
  desc:'ななめの折り目を入れた和紙の筒です。台に置いて、上のふたをひもで支えています。ひもをゆるめると、おもりの重さがかかり、上から1段ずつ、ねじれながら縮みます。赤い紙の帯が、ねじれの目印です。1段が落ち着くのは、伸びた形と縮んだ形の<b>2つだけ</b>。その間では折り目が約3%のびてしまうので、とどまれずに、ぱちんと飛び移ります。だから、ひもで重さを支え直しても、元にもどりません。開く・閉じるの切り替えや、たためる道具の紹介、和の雰囲気の飾りに使えます。',
  recipe:[['1段の形', '上と下の輪は同じ大きさの八角形（左は六角形）。間を三角の紙でつなぐ。伸びた高さは輪の半径の1.40倍、縮むと0.34倍（六角形は0.48倍）'], ['ねじれ', '1段縮むと、輪が60度回る。4段で240度'], ['飛び移る理由', '長いほうの折り目が、途中で2.7%（六角形は3.3%）のびる。のびた分だけ、もどる力がはたらく'], ['時間', '1周15秒。0秒からひもをゆるめて重さをかけ、大きい物が約1.4・2.0・2.7・3.4秒に1段ずつ縮む。横の小さい物は1〜1.6秒おくれて始まり、約5.3秒で全部が縮む。大きい物は、5.5秒でひもが重さを支え直し、7秒から引き上げ、約8.3・8.7・9.0・9.3秒に1段ずつ伸びる。小さい物も、約11秒までに伸びきる（スマホの小さい物は1.2秒おくれ）'], ['飛び移る瞬間', 'ふたが小さくはね（高さは半径の約6%）、紙の明るさが一瞬だけ約1.5倍になる'], ['目印', '向かい合う2列の紙だけを朱色にする。伸びた時からななめの帯が、縮むとさらに寝て、ねじれが見える'], ['紙', '粗さ .88。中の灯りが透ける明るさを、灯りまでの距離・面の向き・紙の厚みのむら・長いせんいから計算する。縮むほど明るい（灯りの量は減らさない）'], ['まわり', '黒うるしの台（粗さ .28）に映りこみ。壁に、窓から入る青い夕方の光'], ['カメラ', '画角24度。縮むのに合わせて、約半分の距離まで近より、低い目の高さで横から見る']],
  reduce:'真ん中のちょうちんが、上から2段だけ縮んだ1枚で止めます。',
  prompt:`three.js で、灯りの入った和紙のちょうちんが、ねじれながら1段ずつ縮む見本を作ってください。
・形：同じ大きさの正八角形の輪を上下に並べ、間を三角の紙16枚でつなぐ。これを4段重ねる。横に、六角形で3段の物と、小さい八角形で3段の物も置く。輪は細い竹の棒。上下に、輪と同じ多角形のうすい木のふたと台を付け、ふたの上に真ちゅうのおもりを置く。ちょうちんは台に置いたままで、天井からのひもは、ふたとおもりを上から支える。
・目印：向かい合う2列の紙だけを朱色にする。伸びた時はななめの帯で、縮むとさらに寝る。
・ひも：重さをかける間は、ふたのすぐ上で波のようにたるませる。支える時・引き上げる時は、まっすぐに張る。暗い壁にまぎれないように、明るい麻の色にする。
・折り目の長さ：輪の半径を1とする。上の輪が下の輪から θ 回っている時、短い折り目の長さ b はいつも同じとし、高さは √(b² − 4 sin²(θ/2))。伸びた時の高さは 1.40。長い折り目は、θ が 37.5度と 97.5度の2か所でだけ自然な長さになり、その間では最大2.7%のびる（六角形は30度と90度、3.3%）。
・動きの計算：のびた割合の2乗をエネルギーにして、もどる力を出す。おもりの重さを少しずつ増やすと、やわらかい上の段から順に、山を越えて飛び移る。縮んだ側では、97.5度（六角形は90度）で紙が重なって当たることにして、それより先へは潰さない（先まで潰すと、重さを支えた時に伸びて、「縮んだまま」に見えない）。引き上げる時は逆向きの力。アニメーションの時刻を決め打ちにせず、力だけを動かす。
・紙：粗さ .88 の生成り色。中の灯りが透ける明るさを、縦の灯りまでの距離と、面の向きと、紙の厚みのむらから計算する。長い細いせんいを、少し暗く重ねる。折り目も少し暗く。縮むほど、灯りがつまって明るくなる。
・部屋：灰色のしっくいの壁に、ちょうちんの明かりが広がる。左の壁に、窓の形をした青い夕方の光をななめに落とす。台は黒うるしで、上下を返した同じ形を下に置いて映りこみにする。
・動き：1周15秒。まず大きい1つだけ、ひもをゆるめて重さをかけ、約3.4秒までに4段が縮む。横の小さい物は1〜1.6秒おくれて、後を追う。飛び移る瞬間は、ふたが小さくはね、紙が一瞬明るくなる → ひもで重さを支え直しても、縮んだまま止まることを見せる → 大きい物は7秒からひもで引き上げ、約9.6秒までに伸びきる。小さい物も、約11秒までに伸びきる。
・カメラ：画角24度。縮む間に約半分の距離まで近より、横から低く見る（上から見ると、ふたにかくれる）。伸びる前に引く。縮んだ時も、画面の明るさを落とさない。
・スマホの幅では、ちょうちんを2つにして近づき、下の黒い台は画面の3割ほどにとどめ、そこにも映りこみを見せる。動きを減らす設定では、2段だけ縮んだ1枚で止める。`,
  code:`// 1段のねじれ角 q。長い折り目が自然な長さになる角度は2つだけ
const height = q => Math.sqrt(b * b - 4 * Math.sin(q / 2) ** 2);
const crease = q => Math.sqrt(b * b + 4 * Math.sin(a / 2) * Math.sin(q + a / 2));
const energy = q => stiffness * (crease(q) / natural - 1) ** 2 / 2;
// 毎コマ：もどる力と、ふたの重さをつり合わせる
speed += (-slope(energy, q) - weight * slope(height, q) - speed * 6) * dt;
q     += speed * dt;      // 山を越えると、ひとりでに次の形へ落ちる`,
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, say = caption(S, '#ffe9c8'), V3 = T.Vector3, V = (x, y, z) => new V3(x, y, z);
    studio(S, ['#33414f', '#0d0a0a'], [[-9, 6, 3, 3, 6, '#9fc0dd', 2.2], [6, 7, -5, 6, 2, '#8fa9c0', .9]], .03, .55);
    sunAt(S, [-6, 7, 4], .5, .42, '#a9c8e8', 6);
    const L = (nar ? [[-.3, 0, .76, 8, 4, 0], [.92, .5, .36, 6, 3, 1.2]] : [[-2.45, -.5, .72, 6, 3, 1.6], [0, 0, .84, 8, 4, 0], [2.3, .35, .58, 8, 3, 1]]).map(([x, z, R, n, m, late]) => {
      const al = TAU / n, D = PI / 6, t1 = PI / 2 - al / 2 - D, t2 = t1 + 2 * D, h1 = 1.4, b2 = h1 * h1 + 4 * Math.sin(t1 / 2) ** 2, H = (q) => Math.sqrt(Math.max(.02, b2 - 4 * Math.sin(q / 2) ** 2)), c = (q) => Math.sqrt(b2 + 4 * Math.sin(al / 2) * Math.sin(q + al / 2)), c0 = c(t1);
      return { x, z, R, n, m, late, al, t1, t2, H, c, c0, q:new Float64Array(m).fill(t1), v:new Float64Array(m), top:0, F:0, fl:0, hop:9, cnt:0 }; });
    veil(S, 'linear-gradient(180deg, rgba(14,8,7,.6), rgba(14,8,7,0) 27%)');
    // 部屋を照らす灯り：ちょうちんを、たての3つの点として数える
    const U = { lamp:{ value:L.map(() => new T.Vector4()) } }, GLOW = `uniform vec4 lamp[${L.length}]; vec3 glow(vec3 p, vec3 n){ float e = 0.; for (int i = 0; i < ${L.length}; i++) for (int k = 0; k < 3; k++){ vec3 v = vec3(lamp[i].x, .12 + lamp[i].y * (.2 + .3 * float(k)), lamp[i].z) - p; float d = dot(v, v); e += lamp[i].w * max(0., dot(n, v)) / sqrt(d) / (d + .5); } return vec3(1., .56, .31) * e; }`;
    const NOISE = 'float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }';
    // 壁：青ねずみ色のしっくい。左の窓から入る、夕方の青い光
    const wall = S.add(new T.PlaneGeometry(60, 40), hook(T, new T.MeshStandardMaterial({ color:'#7f86a0', roughness:.95 }), { U, vert:'varying vec3 vW;', move:'vW = position;', frag:'varying vec3 vW;' + GLOW + NOISE,
      color:'{ float a = vn(vW.xy * 2.2) * .5 + vn(vW.xy * 6. + 7.) * .3 + vn(vW.xy * 17.) * .2; diffuseColor.rgb *= .86 + .26 * a; }',
      ao:`{ vec3 p = vec3(vW.x, abs(vW.y), -4.6); reflectedLight.directDiffuse *= 0.; reflectedLight.indirectDiffuse *= .5; reflectedLight.directDiffuse += diffuseColor.rgb * glow(p, vec3(0., 0., 1.)) * 9.; vec2 q = vec2(p.x + p.y * .32 + ${nar ? '4.1' : '5.6'}, p.y - 1.1 - p.x * .05); vec2 c = q / vec2(1.05, 1.25); float s = .045; vec2 g = smoothstep(.07 - s, .07 + s, fract(c)) * smoothstep(.07 - s, .07 + s, 1. - fract(c)); float in4 = smoothstep(-.04, .04, c.x) * smoothstep(3.04, 2.96, c.x) * smoothstep(-.04, .04, c.y) * smoothstep(3.04, 2.96, c.y); reflectedLight.directDiffuse += diffuseColor.rgb * vec3(.42, .62, .82) * g.x * g.y * in4 * .42; }` })); wall.position.z = -4.6; wall.receiveShadow = false;
    // 台：みがいた黒うるし。下に、上下を返した同じ形を置いて、映りこみにする
    const table = S.add(new T.PlaneGeometry(40, 16), hook(T, new T.MeshPhysicalMaterial({ color:'#241210', roughness:.28, transparent:true }), { U, taps:10, vert:'varying vec3 vW;', move:'vW = position;', frag:'varying vec3 vW;' + GLOW, ao:'reflectedLight.directDiffuse += diffuseColor.rgb * glow(vec3(vW.x, 0., 5.4 - vW.y), vec3(0., 1., 0.)) * 7.;', out:'diffuseColor.a = mix(.93, .5, pow(1. - abs(dot(normal, normalize(vViewPosition))), 2.5));' })); table.rotation.x = -PI / 2; table.position.z = 5.4; table.receiveShadow = true;
    const edge = S.box3(40, .02, .03, S.mat('#7a3a28', .3), 0); edge.position.set(0, .004, -2.6);
    // 紙：中の灯りが透ける。厚みのむら・長いせんい・折り目を、紙の上の場所から決める
    const paper = (lm) => { const U2 = { ax:{ value:new T.Vector4(0, 1, 1, 1) } }; const m = hook(T, new T.MeshStandardMaterial({ color:'#d9cbb0', roughness:.88, side:T.DoubleSide }), { U:U2, taps:6, vert:'attribute vec3 bar; attribute float red; varying float vR; varying vec3 vB, vP, vN2; varying vec2 vF;', move:'vR = red; vB = bar; vP = position; vN2 = normal; vF = uv;', frag:'varying vec3 vB, vP, vN2; varying vec2 vF; varying float vR; uniform vec4 ax;' + NOISE + 'float fib(vec2 p, float a){ p = mat2(cos(a), -sin(a), sin(a), cos(a)) * p; p.y += .12 * sin(p.x * 3. + a * 5.); vec2 c = vec2(p.x * 1.6 + h2(vec2(floor(p.y * 26.), a)) * 9., p.y * 26.); float on = step(.72, h2(floor(c) + a)); return on * smoothstep(.5, .1, abs(fract(c.y) - .5) * 1.6) * smoothstep(0., .2, fract(c.x)) * smoothstep(1., .8, fract(c.x)); }',
        emit:`{ vec3 v = vec3(0., clamp(vP.y, ax.x + .18 * (ax.y - ax.x), ax.y - .12 * (ax.y - ax.x)), 0.) - vP; float d = length(v), c = abs(dot(normalize(vN2), v / d)); vec2 f = vF * 2.4; float th = .8 + .3 * vn(f * 2.) + .16 * vn(f * 9.); float fb = fib(f, .3) + fib(f + 3.7, 1.4); vec3 g = vB; float cr = min(g.x, min(g.y, g.z)); th *= mix(.62, 1., smoothstep(.004, .03, cr)); float e = ax.z * (.22 + .78 * c) / (d / ax.w + .12) * th * (1. - .2 * min(fb, 1.5)); totalEmissiveRadiance += mix(vec3(1., .33, .07), vec3(1., .62, .27), smoothstep(.1, 1.1, e)) * e * mix(vec3(1.), vec3(1., .30, .17), vR); }`, color:'diffuseColor.rgb *= mix(vec3(1.), vec3(.9, .28, .16), vR);' }); m.userData.U = U2; return m; };
    const wood = S.mat('#7a4630', .4), bam = S.mat('#7d5330', .5), brass = S.mat('#d3a256', .3, 1, { emissive:'#4a2c0c' }), rope = S.mat('#f0d9a8', .8, 0, { emissive:'#a07a44' }), _e = wood.emissive.set('#1c0a04'), M = new T.Matrix4(), Q = new T.Quaternion(), UPV = V(0, 1, 0), A = V(), B = V(), C = V(), E1 = V(), E2 = V(), SC = V();
    const mir = S.group(); mir.scale.y = -1;
    L.forEach((l) => { const n = l.n * l.m * 6, g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3));
      const uv = [], bar = [], red = []; for (let k = 0; k < l.m; k++) for (let i = 0; i < l.n; i++){ const a = 2 * Math.sin(l.al / 2), y = k * 1.6, s = .6; uv.push(i * a, y, i * a + a, y, i * a + s + a, y + 1.5, i * a, y, i * a + s + a, y + 1.5, i * a + s, y + 1.5); for (let q = 0; q < 2; q++) bar.push(1, 0, 0, 0, 1, 0, 0, 0, 1); for (let q = 0; q < 6; q++) red.push(i % (l.n / 2) ? 0 : 1); } g.setAttribute('red', new T.Float32BufferAttribute(red, 1)); g.setAttribute('uv', new T.Float32BufferAttribute(uv.map(u => u * l.R), 2)); g.setAttribute('bar', new T.Float32BufferAttribute(bar, 3));
      l.g = g; l.mat = paper(l); const root = S.group(), rm = S.group(mir); root.position.set(l.x, 0, l.z); rm.position.copy(root.position);
      const p = S.add(g, l.mat, root); p.frustumCulled = false; p.castShadow = true; const p2 = S.add(g, l.mat, rm); p2.frustumCulled = false; p2.castShadow = false;
      const rod = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 6), bam, l.n * (l.m + 1)); rod.frustumCulled = false; rod.castShadow = true; root.add(rod); const rod2 = new T.InstancedMesh(rod.geometry, bam, rod.count); rod2.instanceMatrix = rod.instanceMatrix; rod2.frustumCulled = false; rm.add(rod2); l.rod = rod;
      // ふたと台は、輪と同じ多角形。ふたの上に、真ちゅうのおもり
      const lat = (P, n = l.n) => { const q = new T.LatheGeometry(P.map(q => new T.Vector2(q[0] * l.R, q[1])), n).toNonIndexed(); q.rotateY(PI / 2); if (n < 20) q.computeVertexNormals(); return q; }, base = lat([[0, 0], [1.04, 0], [1.07, .02], [1.07, .07], [1.02, .1], [0, .1]]), lid = lat([[0, 0], [1.0, 0], [1.03, .015], [1.0, .042], [0, .05]]), wgt = lat([[0, .05], [.3, .05], [.32, .065], [.32, .15], [.3, .165], [.07, .175], [.05, .2], [.05, .24], [0, .25]], 40);
      for (const r of [root, rm]){ S.add(base, wood, r); for (const q of [S.add(lid, wood, r), S.add(wgt, brass, r)]) (l.lids = l.lids || []).push(q); }
      const cg = new T.CylinderGeometry(nar ? .017 : .014, nar ? .017 : .014, 1, 5, 44, true); l.cord = S.add(cg, rope, root); l.cord.frustumCulled = false; l.cb = Float32Array.from(cg.attributes.position.array); });
    const shape = (l) => { const P = l.g.attributes.position.array, N = l.g.attributes.normal.array, { R, n, al } = l; let y = .1, a = 0, o = 0, r = 0; const at = (v, a, i, y) => v.set(Math.cos(a + i * al) * R, y, -Math.sin(a + i * al) * R);
      const put = (p, q, s) => { E1.subVectors(q, p); E2.subVectors(s, p); E1.cross(E2).normalize(); for (const v of [p, q, s]){ P[o] = v.x; P[o + 1] = v.y; P[o + 2] = v.z; N[o] = E1.x; N[o + 1] = E1.y; N[o + 2] = E1.z; o += 3; } };
      for (let k = 0; k <= l.m; k++){ for (let i = 0; i < n; i++){ at(A, a, i, y); at(B, a, i + 1, y); C.copy(A).add(B).multiplyScalar(.5); Q.setFromUnitVectors(UPV, E1.subVectors(B, A).normalize()); l.rod.setMatrixAt(r++, M.compose(C, Q, SC.set(.013, A.distanceTo(B), .013))); } if (k === l.m) break;
        const q = l.q[k], y2 = y + l.H(q) * R, a2 = a + q; for (let i = 0; i < n; i++){ at(A, a, i, y); at(B, a, i + 1, y); at(C, a2, i + 1, y2); put(A, B, C); const D = V(); at(D, a2, i, y2); put(A, C, D); } y = y2; a = a2; }
      l.top = y; l.turn = a; l.g.attributes.position.needsUpdate = l.g.attributes.normal.needsUpdate = l.rod.instanceMatrix.needsUpdate = true; const ly = y + .065 * R * Math.exp(-8 * l.hop) * Math.abs(Math.sin(19 * l.hop)); l.lids.forEach(c => { c.position.y = ly; c.rotation.y = a; });
      // ひも：重さをかけている間は、ふたのすぐ上でたるむ
      const cp = l.cord.geometry.attributes.position, A0 = .3 * R * sm(0, .2, l.F), y0 = ly + .24; for (let k = 0; k < cp.count; k++){ const s = l.cb[k * 3 + 1] + .5, q = s * s * 9, e = A0 * sm(0, .25, q) * Math.exp(-q * 1.25); cp.setXYZ(k, l.cb[k * 3] + e * Math.sin(q * 6.2) * 1.5, y0 + q, l.cb[k * 3 + 2] + e * Math.cos(q * 6.2)); } cp.needsUpdate = true; };
    const LOOP = 15; const cam0 = S.cam.position.clone();
    S.sim = (dt, t) => { const sub = 6, d = dt / sub; for (const l of L){ const u = mod(t - l.late, LOOP); l.F = u < 5.5 ? track([[0, 0], [.4, .24], [4.6, .7, ease.linear], [4.9, .7], [5.5, 0]], u) : track([[7, 0], [7.3, -.2], [10.4, -1, ease.linear], [10.8, -1], [11.4, 0]], u);
        for (let s = 0; s < sub; s++) for (let k = 0; k < l.m; k++){ const q = l.q[k], e = 1e-3, K = 4600 * (1 + 1.5 * (l.m - 1 - k) / l.m), dE = K * (((l.c(q + e) / l.c0 - 1) ** 2 - (l.c(q - e) / l.c0 - 1) ** 2) / (4 * e)), dh = (l.H(q + e) - l.H(q - e)) / (2 * e); let a = -dE - l.F * (l.F > 0 ? (l.n < 8 ? 62 : 42) : (l.n < 8 ? 26 : 17)) * dh - l.v[k] * 6; l.v[k] += clamp(a, -900, 900) * d; l.q[k] = q + l.v[k] * d; if (l.q[k] > l.t2){ l.q[k] = l.t2; l.v[k] *= -.3; } } const mv = Math.max(...l.v.map(Math.abs)), c = l.q.filter(q => q > (l.t1 + l.t2) / 2).length; l.fl = Math.max(l.fl * Math.exp(-dt * 5), clamp(mv / 9)); l.hop += dt; if (c !== l.cnt){ l.cnt = c; l.hop = 0; } } };
    S.frame = (dt, t) => { const uu = mod(t, LOOP), z = ease.inOutSine(inv(1.6, 4.4, uu)) * (1 - ease.inOutSine(inv(6.6, 9.2, uu))); S.cam.position.copy(cam0).multiplyScalar(lerp(nar ? .77 : 1.07, nar ? .5 : .57, z)); S.cam.position.y = lerp(nar ? 3 : cam0.y, nar ? 1.9 : 2.1, z); S.cam.lookAt(nar ? .1 : 0, lerp(nar ? 2.3 : 2.3, nar ? .95 : .86, z), 0); L.forEach((l, i) => { shape(l); const full = .1 + l.m * l.H(l.t1) * l.R, k = Math.pow(full / l.top, .45) * (1 + .5 * l.fl); l.mat.userData.U.ax.value.set(.1, l.top, .62 * k, l.R); U.lamp.value[i].set(l.x, l.top, l.z, .62 * l.R * (1 + .4 * l.fl)); });
      const l = L[nar ? 0 : 1], n = l.F >= 0 ? l.q.filter(q => q > l.t2 - .14).length : l.m - l.q.filter(q => q < l.t1 + .14).length; const all = L.every(o => o.q.every(q => q > o.t2 - .05)), up = L.every(o => o.q.every(q => q < o.t1 + .14)); say(l.F > .02 ? (n === l.m ? (all ? 'どの段も、ねじれて縮んだ' : `大きい物は、${l.m}段 縮んだ`) : n ? `上から ${n}段 縮んだ` : 'ひもをゆるめると、重さがかかる') : l.F < -.02 ? (n === l.m ? 'ひもで引き上げる' : n ? `上から ${l.m - n}段 伸びた` : !up ? `大きい物は、${l.m}段 伸びた` : 'どの段も、伸びた') : n === l.m ? 'ひもで支えても、縮んだまま' : 'ひもが、おもりを支えている'); };
  }, { cam:[0, 3.7, 14], target:[0, 2.12, 0], fov:24, fit:1, bg:'#0b0909', still:2.35, orbit:false, label:'灯りの入った和紙のちょうちんが3つ、黒い台の上で、1段ずつねじれながら縮み、また伸びる' }) });
/* ---------- らせんの帯 → つぼ（七宝） ---------- のびも縮みもしない曲げ方。面の向き（法線）は、最初から最後まで変わらない */
items.push({ name:'らせんの帯が花器になる：模様の大きさは、変わらない', en:'Helicoid to Catenoid', h:440, wide:true, tags:['3D', '七宝', 'らせん', '曲げる', 'もよう'],
  desc:'らせんに巻いた七宝の帯が、ほどけながら丸く閉じて、くびれた花器の形になります（底は無い、筒の形です）。台から伸びる3本の真ちゅうの棒が、帯の下のふちをずっと支えます。花器になると、底の輪が台につきます。さらに進むと、逆向きに巻いたらせんへ。<b>面はどこも、のびも縮みもしません</b>。だから、模様の1ますの大きさは最初から最後まで同じです。形は大きく変わるのに、なめらかな動きに見えます。工芸品や器の紹介、「同じ材料から別の形へ」を伝える場面に使えます。',
  recipe:[['形の式', 'らせんの面と、くびれた面（懸垂面）を、角度 θ で混ぜる。θ＝0度 らせん、90度 花器、180度 逆巻きのらせん'], ['大きさ', '帯は1回転ぶん（u は −π〜π）、はばは v が −1.18〜1.18。厚み .034'], ['模様', '1周に16ますの七宝つなぎ。面の上の場所（u, v）から計算する。外は紺と青緑、内は朱と生成り、線は金'], ['素材', 'うわぐすりの面は粗さ .30＋つやの層（粗さ .04）。金の線は金属1、粗さ .26'], ['時間', '1周22秒。0.3〜4秒 花器へ、4.2秒見せる、8.2〜11.6秒 逆巻きへ、12.6〜16秒 花器へ、18〜21.4秒 はじめへ。全体の向きは、左右へゆっくり23度ずつ。輪が閉じる時・ひらく時に、つぎ目がちょうど真後ろを通る'], ['支え', '半径 .02 の真ちゅうの棒を3本。先は、帯の下のふち（v＝−1.18）の点と同じ式で計算するので、θ がどこでも、ふちに触れている。輪が台の近くにある間（|cosθ| が .05 より小さい時）は、棒は手前のふちの真下に立つ。ひらくにつれて、先はふちにそって低い端の方へすべり、根もとは台の真ん中へ集まる（.6 で集まりきる）。帯は、らせんの時は台から .34 浮き、花器になると底の輪が台につき、棒の長さは0になる。帯の真ん中に軸は通さない（らせんの面は中心の線をふくむので、軸が帯の表に出てしまう）'], ['カメラ', '画角21度。形が変わる間は、距離を変えない（模様の大きさをくらべるため）。閉じたら1度だけ近よる'], ['背景', '桃色の紙 #e9b9a8 と、白っぽい丸い台']],
  reduce:'つぎ目が閉じて、花器になった1枚で止めます。',
  prompt:`three.js で、七宝のらせんの帯が、のびも縮みもせずに曲がって、くびれた花器になる見本を作ってください。
・形の式（u は −π〜π、v は −1.18〜1.18、θ は 0〜180度。高さは y）：
  x = cosθ·sinh v·sin u + sinθ·cosh v·cos u
  y = u·cosθ + v·sinθ
  z = cosθ·sinh v·cos u − sinθ·cosh v·sin u
  θ＝0度でらせん、90度でくびれた花器（つぎ目が閉じる）、180度で逆巻きのらせん。頂点シェーダーで計算し、θ だけを動かす。面の向きは (cos u, −sinh v, −sin u) ÷ cosh v で、θ によらず同じ。
・厚み .034 を付け、ふちは丸い金の線にする。
・支え：台から、帯の下のふち v＝−1.18 を受ける、細い真ちゅうの棒（半径 .02、先に小さな玉）を3本。先の場所は、帯と同じ式で毎回計算して、全部の時刻でふちに触れさせる（離れた棒があると、浮いて見える）。k を、|cosθ| が .05 から .6 へ大きくなる間に 0→1 となめらかに変わる値として、先の u は、低い端から 2.75・3.57・4.39（手前側）→ 0・1.2・2.4（低い端の側）へ、根もとは、ふちの真下 → 台の真ん中へ動かす。θ が90度をこえたら、低くなった側の端を基準にする（輪が閉じて棒の長さが0の間に替わる）。らせんの時は台から .34 浮かせ、閉じるにつれて下げ、花器になった時に底の輪を台につける。中心に軸は通さない（らせんの面は中心の線をふくむので、軸が帯を突き抜けて見える）。
・つぎ目：途中では、帯の両はしの面が交わる（式の性質）。つぎ目をカメラの反対側へ向けて、見せない。
・模様：1周に16ますの七宝つなぎ（円を重ねた模様）を、u と v から計算する。外側は紺の花びらと青緑のひし形、内側は朱の花びらと生成りのひし形。線は細い金、ひし形の真ん中に金の点。釉薬の色に少しむらを付け、金の線のきわを少し暗くする。
・素材：釉薬は粗さ .30 の上に、つやの層（clearcoat 1、粗さ .04）。金の線は金属1、粗さ .26。
・光：左上に大きな四角い白い灯り、右に細い縦の灯り、奥に暖かい灯り。影の光は左上から1つで、ふちはやわらかく。
・背景：桃色 #e9b9a8 の紙を床から壁へ丸くつなぐ。白っぽい丸い台を置く。
・動き：1周22秒。0.3〜4秒で花器になる → 4.2秒見せる → 8.2〜11.6秒で逆巻きのらせん → 同じ道をもどる。動き出しと止まりはゆっくり。全体は、つぎ目を奥にしたまま、左右へ23度ずつゆっくり向きを変え、輪が閉じる時とひらく時に、つぎ目がちょうど真後ろを通るようにする。
・閉じる所：両はしの高さがそろってから「閉じた」と見せる。できる形は、上も下もあいた筒で、底は無い。
・カメラ：画角21度。形が変わる間は、カメラの距離を変えない（変えると、模様の大きさが変わって見える）。花器になったら近よって見せ、次に変わる前に元の距離へもどる。
・スマホの幅でも、まん中に全体を入れる。花器になっても、台の左右が切れないように、少しだけ近よる。動きを減らす設定では、花器になった1枚で止める。`,
  code:`// θ を動かすだけ。どの場所も、のび縮みしない
vec3 point(float u, float v){
  float c = cos(theta), s = sin(theta);
  return vec3(c * sinh(v) * sin(u) + s * cosh(v) * cos(u),
              c * u + s * v,
              c * sinh(v) * cos(u) - s * cosh(v) * sin(u));
}
// 模様は面の上の場所（u, v）で決めるので、曲げてもずれない
color = shippo(vec2(u, v) * 8. / PI);`,
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, say = caption(S, '#4a1f1c'), VM = PI / 16 * 6, SC = .5, TH = .017;
    studio(S, ['#f3d9cf', '#b98a7c'], [[-5, 6, 4, 5, 5, '#ffffff', 5], [6.5, 3, 3, 1, 8, '#ffffff', 7], [2, 4, -8, 9, 2, '#fff1e6', 4], [-2.5, 1.5, 9, .8, 5, '#ffffff', 3]], .01, .8);
    sunAt(S, [-4.2, 8, 4.6], .5, 2.1, '#fff2e4', 4.2); const floor = sweep(S, '#e9b9a8', { pool:[0, 0, 8, .55], back:-6, r:5, env:.8 });
    const U = { th:{ value:0 } }, vert = `uniform float th; varying vec4 vS; varying vec2 vE; attribute vec4 at; attribute vec2 ed;
      vec3 pt(float u, float v){ float c = cos(th), s = sin(th); return vec3(c * sinh(v) * sin(u) + s * cosh(v) * cos(u), u * c + v * s, c * sinh(v) * cos(u) - s * cosh(v) * sin(u)) * ${SC}; }`,
      move = `vS = at; vE = ed; float u = at.x, v = at.y; vec3 N = vec3(cos(u), -sinh(v), -sin(u)) / cosh(v); transformed = pt(u, v) + N * at.z * ${TH}; transformed.y += (3.14159265 * abs(cos(th)) + ${VM.toFixed(5)} * sin(th)) * ${SC} + .012;
      vec3 pu = normalize(pt(u + .002, v) - pt(u - .002, v)), pv = normalize(pt(u, v + .002) - pt(u, v - .002)); vec3 E = pu * ed.x + pv * ed.y; float e = at.w; objectNormal = e > .5 ? normalize(E * sqrt(max(0., 1. - at.z * at.z)) + N * at.z) : N * sign(at.z); if (e > .5) transformed += E * sqrt(max(0., 1. - at.z * at.z)) * ${TH};`;
    const NU = nar ? 200 : 288, NV = nar ? 56 : 84, A = [], ED = [], I = [], push = (u, v, s, e, a, b) => { A.push(u, v, s, e); ED.push(a, b); return A.length / 4 - 1; };
    for (const s of [1, -1]){ const o = A.length / 4; for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) push(lerp(-PI, PI, i / NU), lerp(-VM, VM, j / NV), s, 0, 0, 0); for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++){ const a = o + i * (NV + 1) + j, b = a + NV + 1; s > 0 ? I.push(a, b, a + 1, b, b + 1, a + 1) : I.push(a, a + 1, b, b, a + 1, b + 1); } }
    const rim = (n, f, a, b) => { const o = A.length / 4, K = 6; for (let i = 0; i <= n; i++) for (let k = 0; k <= K; k++){ const [u, v] = f(i / n); push(u, v, -Math.cos(k / K * PI), 1, a, b); } for (let i = 0; i < n; i++) for (let k = 0; k < K; k++){ const p = o + i * (K + 1) + k, q = p + K + 1; I.push(p, q, p + 1, q, q + 1, p + 1); } };
    rim(NU, t => [lerp(-PI, PI, t), VM], 0, 1); rim(NU, t => [lerp(-PI, PI, t), -VM], 0, -1); rim(NV, t => [PI, lerp(-VM, VM, t)], 1, 0); rim(NV, t => [-PI, lerp(-VM, VM, t)], -1, 0);
    const g = new T.BufferGeometry(); g.setAttribute('at', new T.Float32BufferAttribute(A, 4)); g.setAttribute('ed', new T.Float32BufferAttribute(ED, 2)); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(A.length / 4 * 3), 3)); g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(A.length / 4 * 3), 3)); g.setIndex(I);
    // 七宝つなぎ：1ますは縦横同じ角度 π/8。面の上の場所（u, v）で決めるので、曲げても、ますの大きさは変わらない
    const frag = `varying vec4 vS; varying vec2 vE; float wire, petal, cell, hit;
      float hs(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + 1.), f.x), f.y); }
      float line(vec2 p){ float d = 9.; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++){ vec2 c = floor(p + .5) + vec2(float(i), float(j)); if (mod(c.x + c.y, 2.) > .5) continue; d = min(d, abs(length(p - c) - 1.)); } return d; }`;
    const m = hook(T, new T.MeshPhysicalMaterial({ color:'#ffffff', roughness:.3, clearcoat:1, clearcoatRoughness:.04, side:T.DoubleSide }), { U, vert, move, frag, taps:22,
      color:`{ vec2 p = vec2(vS.x, vS.y) / .39269908 * 1. ; float n = 0.; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++){ vec2 c = floor(p + .5) + vec2(float(i), float(j)); if (mod(c.x + c.y, 2.) > .5) continue; n += step(length(p - c), 1.); }
        float d = line(p), aa = fwidth(p.y) * .8; wire = 1. - smoothstep(.035, .035 + aa + .012, d); petal = step(1.5, n); vec2 q = floor(p + .5); float dot0 = mod(q.x + q.y, 2.) > .5 ? 9. : length(p - q); wire = max(wire, 1. - smoothstep(.1, .1 + aa + .01, dot0)); wire = max(wire, vS.w);
        float mo = vn(p * 5.) * .6 + vn(p * 13.) * .4; vec3 a = mix(vec3(.004, .028, .19), vec3(.012, .075, .36), mo), b = mix(vec3(.03, .33, .40), vec3(.10, .52, .55), mo), c = mix(vec3(.62, .10, .045), vec3(.78, .17, .07), mo), e = mix(vec3(.82, .72, .60), vec3(.92, .85, .74), mo);
        vec3 k = vS.z > 0. ? mix(b, a, petal) : mix(e, c, petal); k *= mix(1., .62, smoothstep(.16, .03, d)); hit = 0.; diffuseColor.rgb = mix(k, vec3(.93, .62, .24), wire); }`,
      rough:'roughnessFactor = mix(roughnessFactor, .26, wire);', normal:'metalnessFactor = wire; if (vS.w > .5){ normal = normalize(vNormal); nonPerturbedNormal = normal; }' }), depth = { U, vert, move };
    const root = S.group(), body = S.add(g, m, root); body.frustumCulled = false; depthOf(T, body, depth);
    const pl = S.add(new T.LatheGeometry([[0, 0], [1.2, 0], [1.24, .02], [1.24, .2], [1.2, .235], [0, .235]].map(q => new T.Vector2(q[0], q[1])), 96), S.mat('#f0d3c6', .8)); pl.receiveShadow = true; root.position.y = .235; floor.userData.U.blob.value.set(0, 0, 1.6, .5);
    // 支え：台から帯の下のふち（v = −VM）を受ける3本の棒。先は帯と同じ式で計算するので、いつもふちに触れている。
    // 輪が台の近くにある間は手前のふちを受け、らせんになるにつれて、ふちにそってすべり、台の真ん中へ集まる。逆巻きの時は、低くなる側の端へ向ける
    const gold = S.mat('#b98538', .28, 1), foot = S.cyl(.12, .03, gold, 32), V3 = T.Vector3, UP = new V3(0, 1, 0), P0 = new V3(), P1 = new V3(), DR = new V3(), LEG = [0, 1, 2].map(i => ({ i, bar:S.cyl(.02, 1, gold, 16, root), cup:S.add(new T.SphereGeometry(.032, 20, 14), gold, root) })); foot.position.y = .25;
    const LOOP = 22, turn = [[0, -.4], [6.8, .4, ease.inOutSine], [11.5, -.4, ease.inOutSine], [13, -.4], [17, .4, ease.inOutSine], [21, -.4, ease.inOutSine], [LOOP, -.4]];
    S.frame = (dt, t) => { const u = mod(t, LOOP), a = track([[0, 0], [.3, 0], [4, 1, ease.inOutCubic], [8.2, 1], [11.6, 2, ease.inOutCubic], [12.6, 2], [16, 1, ease.inOutCubic], [18, 1], [21.4, 0, ease.inOutCubic], [LOOP, 0]], u), th = a * PI / 2, C = Math.cos(th), c = Math.abs(C), s = Math.sin(th); U.th.value = th; root.rotation.y = PI * 1.5 + track(turn, u);
      const up = .34 * sm(0, .6, c), mid = (PI * c + VM * s) * SC + .012, k = sm(.05, .6, c), v = -VM; root.position.y = .235 + up; { const f = sm(.8, 1, k); foot.scale.set(f + .001, 1, f + .001); foot.visible = f > .01; }
      for (const q of LEG){ const p = (a <= 1 ? 1 : -1) * (lerp(2.75 + q.i * .82, q.i * 1.2, k) - PI); P1.set(C * Math.sinh(v) * Math.sin(p) + s * Math.cosh(v) * Math.cos(p), p * C + v * s, C * Math.sinh(v) * Math.cos(p) - s * Math.cosh(v) * Math.sin(p)).multiplyScalar(SC); P1.y += mid;
        P0.set(Math.cosh(v) * Math.cos(p) * SC * (1 - k), -up - .01, -Math.cosh(v) * Math.sin(p) * SC * (1 - k)); DR.subVectors(P1, P0); q.bar.scale.y = Math.max(.001, DR.length()); q.bar.position.copy(P0).addScaledVector(DR, .5); q.bar.quaternion.setFromUnitVectors(UP, DR.normalize()); q.cup.position.copy(P1); q.cup.scale.setScalar(Math.max(.001, sm(0, .03, c))); q.bar.visible = q.cup.visible = c > .001; } // 輪が閉じている間は、棒の長さが0になる
      const H = mid * 2, z = track([[0, 0], [3.5, 0], [4.8, 1, ease.inOutCubic], [7.1, 1], [8.5, 0, ease.inOutCubic], [LOOP, 0]], u); S.cam.position.set(0, lerp(2.7, 2.75, z), lerp(nar ? 11.2 : 12.2, nar ? 10.4 : 6.5, z)); S.cam.lookAt(0, lerp(nar ? .16 : .06, .16, z) + H * .5 + up * .55, 0);
      say(c > .995 ? (th < 1 ? 'らせんの帯' : '逆向きに巻いた、らせんの帯') : s > .999999 ? '丸く閉じて、花器の形になる' : nar ? 'のばさず、曲げるだけ' : 'のばさず、曲げるだけ。もようの大きさは同じ'); };
  }, { cam:[0, 2.5, 10], target:[0, 1.7, 0], fov:21, fit:.72, bg:'#e9b9a8', still:6.5, orbit:false, label:'紺と青緑と金の七宝の帯が、らせんから、くびれた花器へ形を変え、さらに逆巻きのらせんになる' }) });
/* ---------- 本結びが締まる（組みひも） ---------- 2本のひもを点の列で計算し、締まるまでの道すじを先に求めておく */
// 本結びのはじめの形から、4つの端を引いて締まるまでを計算する（R:ひもの半径、DS:点の間かく、X0:端の場所）。upTo(k) で、k枚目の形ができる所まで計算を進める
const reef = (R, DS, X0, FLOOR) => { const make = (g) => { const P = []; for (let i = 0; i <= 600; i++){ const u = i / 300 - 1, s = Math.sign(u) || 1, a = 1 - Math.abs(u), b = (a - .7) / .3 * PI / 2, x = a < .7 ? lerp(-X0, .3, a / .7) : .3 + Math.sin(b) * 1.5, wd = lerp(.25, 1, sm(-1.6, -.1, x)); P.push([x, a < .7 ? -s * wd : -s * Math.cos(b), g * lerp(-.27, .27, sm(.15, .85, Math.abs(x))) + lerp(FLOOR - g * .27, 0, sm(-X0, -1.7, x))]); } return P; };
  const even = (P) => { const o = [P[0]]; let acc = 0; for (let i = 1; i < P.length; i++){ const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); let at = 0; while (acc + l - at >= DS){ at += DS - acc; acc = 0; const k = at / l; o.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]); } acc += l - at; } return o; };
  const A = even(make(1)), B = even(make(-1)), N = Math.min(A.length, B.length), x = new Float64Array(N * 6), FR = [], D = 2 * R, E = [0, N - 1, N, 2 * N - 1]; for (let i = 0; i < N; i++){ x.set(A[i], i * 3); x.set([-B[i][0], B[i][1], B[i][2]], (N + i) * 3); } const o = Float64Array.from(x), y0 = E.map(i => Math.sign(x[i * 3 + 1]) * .19); let pairs = [], pull = 0, strain = 0, st = 0, held = 0;
  const step = () => { if (st > 30){ if (strain < .009) pull += .004; else if (strain < .022) pull += .0015; else held++; }
    if (st % 6 === 0){ pairs = []; for (let i = 0; i < 2 * N; i++) for (let j = i + 1; j < 2 * N; j++){ if (i < N === j < N && j - i < 6) continue; const dx = x[i * 3] - x[j * 3]; if (dx > .48 || dx < -.48) continue; const dy = x[i * 3 + 1] - x[j * 3 + 1], dz = x[i * 3 + 2] - x[j * 3 + 2]; if (dx * dx + dy * dy + dz * dz < .23) pairs.push(i * 3, j * 3); } }
    for (let i = 0; i < 6 * N; i++){ const v = (x[i] - o[i]) * .5; o[i] = x[i]; x[i] += v - (i % 3 === 2 ? .0006 : 0); }
    for (let it = 0; it < 18; it++){ strain = 0;
      for (let r = 0; r < 2; r++){ for (let k = 0; k < N - 1; k++){ const i = (r * N + (it & 1 ? N - 2 - k : k)) * 3, j = i + 3, dx = x[j] - x[i], dy = x[j + 1] - x[i + 1], dz = x[j + 2] - x[i + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9, f = .5 * (d - DS) / d; strain += d / DS - 1; x[i] += dx * f; x[i + 1] += dy * f; x[i + 2] += dz * f; x[j] -= dx * f; x[j + 1] -= dy * f; x[j + 2] -= dz * f; }
        for (let k = 2; k < N - 2; k++){ const i = (r * N + k - 2) * 3, j = i + 12, dx = x[j] - x[i], dy = x[j + 1] - x[i + 1], dz = x[j + 2] - x[i + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9, m = DS * 3.1; if (d < m){ const f = .22 * (m - d) / d; x[i] -= dx * f; x[i + 1] -= dy * f; x[i + 2] -= dz * f; x[j] += dx * f; x[j + 1] += dy * f; x[j + 2] += dz * f; } } } strain /= 2 * N;
      for (let c = 0; c < pairs.length; c += 2){ const i = pairs[c], j = pairs[c + 1], dx = x[j] - x[i], dy = x[j + 1] - x[i + 1], dz = x[j + 2] - x[i + 2], d2 = dx * dx + dy * dy + dz * dz; if (d2 < D * D){ const d = Math.sqrt(d2) + 1e-9, f = .5 * (D - d) / d; x[i] -= dx * f; x[i + 1] -= dy * f; x[i + 2] -= dz * f; x[j] += dx * f; x[j + 1] += dy * f; x[j + 2] += dz * f; } }
      for (let i = 0; i < 2 * N; i++) if (x[i * 3 + 2] < FLOOR) x[i * 3 + 2] = FLOOR;
      for (let k = 0; k < 4; k++){ const i = E[k] * 3; x[i] = (k < 2 ? -1 : 1) * (X0 + pull); x[i + 1] = y0[k]; x[i + 2] = FLOOR; } }
    if (st >= 24 && st % 10 === 4) FR.push(Float32Array.from(x)); st++; };
  return { FR, N, upTo(k){ while (FR.length <= k && held < 60 && st < 1500) step(); return FR; } }; };
items.push({ name:'本結びが締まる：ひもの太さが、形を決める', en:'Tightening Reef Knot', h:440, wide:true, tags:['3D', '組みひも', '結び目', '締まる', '計算の動き'],
  desc:'赤と生成り、2本の組みひもの<b>本結び</b>が、4本の端を引かれて締まります。結び目の形は手で描かず、「ひもは通りぬけない」「長さは変わらない」という決まりだけで計算しています。だから、引くほど輪がたがいを締め、最後は左右のそろった結び目に落ち着きます。約束・縁・ていねいな包装を伝える場面に使えます。飾りや包みの結び方なので、人や重い荷物を支えるロープの説明には使わないでください。',
  recipe:[['計算', '1本を105個の点の列にする。となりの点との間は .12、ひもの半径は .17。点どうしが半径の2倍より近づいたら、押し離す'], ['交わり', '6か所。上下の重なり方は、締まるまで入れかわらない（全部の形で数えて確かめた）'], ['時間', '1周7.4秒。0.3〜2.7秒 輪がせばまる、2.7〜3.5秒 引っかかって、ひもが約16%細く張り、小さくふるえる、3.5〜3.75秒 一気に締まって太さがもどる、2.4秒見せて、紺に暗くしてからはじめへ'], ['ひも', '12本の糸束を交互にくぐらせた編み目。糸の丸みと細いすじを、面の向きで付ける。12本に1本だけ、真ん中に細い金糸を通す（金属 .7）'], ['素材', 'ひもは粗さ .50 に、絹のような弱い照り。布は紺 #27406b、粗さ .95 の平織り'], ['光', '左の奥から暖かい日ざし1つ。影のふちは少しやわらかい'], ['カメラ', '画角24度、斜め上約50度から。力がたまる間は止め、締まる瞬間に、はじめの約0.6倍の距離まで近よる']],
  reduce:'締まりきった結び目の1枚で止めます。',
  prompt:`three.js で、2本の組みひもの本結びが、端を引かれて締まる見本を作ってください。上から見た、大きく写した絵にします。
・ひもの計算：1本を105個の点の列にする（間かく .12、半径 .17）。1回ごとに、①となりの点との長さをもどす ②折れすぎた所を広げる ③点どうしが .34 より近いと押し離す ④床より下に行かせない、を18回くり返す。4本の端を、少しずつ左右へ動かす。のびが約2%になったら引くのを止める。通りぬけないように、引く速さは、のびが小さい時だけ速くする。
・はじめの形：赤は左から入って右でまがり、左へ帰る。生成りはその鏡の形。赤は、自分の足（左）と自分の輪（右）では上、真ん中の2か所では下を通る。交わりは全部で6か所。
・見せ方：点の列をなめらかな曲線にして、管の形を作る。管の表面に、12本の糸束がななめに交わる編み目を計算で付ける。糸束の丸み、細いすじ、交わりの暗いみぞも入れる。12本に1本は、真ん中に細い金糸を通す（金が太いと、登山用のロープに見える）。赤 #a3120f、生成り #efe3cb、金 #d9a545。
・素材：粗さ .50 に、絹のような弱い照り（sheen）。布は紺 #27406b の平織りで、粗さ .95。まわりへ行くほど暗く。
・光：左の奥から、暖かい日ざしを1つ（#fff0dc）。影は少しだけやわらかく。写り込みは上に大きな灯り、右に細い灯り。
・動き：1周7.4秒。0.3〜2.7秒で輪がせばまる → 2.7〜3.5秒は、輪のせばまりが遅くなり、ひもが約16%細く張って、小さくふるえる（力がたまる） → 0.25秒で一気に締まり、ひもの太さとカメラが、ほんの少しはずむ → カメラをゆっくり横へ動かしながら2.4秒見せる → 画面を紺に暗くし、「もう一度」の一言だけを残して、はじめの形に替えて明るくする。逆再生でほどかない。計算は、締まる場面より先に少しずつ進めておく。
・カメラ：画角24度、斜め上約50度。輪がせばまる間に少し近より、力がたまる間は止めて（ひもが細くなるのが見えるように）、締まる瞬間に、ぐっと近よる。
・スマホの幅では、カメラを約29度かたむけて、ひもを画面のななめに通し、結び目を真ん中に大きく入れる。ひもの端は画面の外へ出す。動きを減らす設定では、締まりきった1枚で止める。`,
  code:`// 1回の計算：長さを保ち、太さのぶんだけ離れる
for (let n = 0; n < 18; n++){
  for (const [a, b] of neighbors) keepDistance(a, b, 0.12);   // のびない
  for (const [a, b] of nearPairs)
    if (distance(a, b) < 0.34) keepDistance(a, b, 0.34);      // 通りぬけない
  ends.forEach(e => e.x = e.side * (3.4 + pull));             // 端を引く
}
if (stretch < 0.009) pull += 0.004;       // ぴんと張るまで引く
else if (stretch < 0.022) pull += 0.0015;`,
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, say = caption(S, '#f3e6cf'), R = .17, DS = .12;
    studio(S, ['#6e7787', '#141a26'], [[-4, 7, -3, 5, 4, '#fff3e0', 6], [6, 5, 4, 1.4, 6, '#ffffff', 5], [0, 3, 9, 7, 1, '#ffe7d0', 2.5]], .012, .75);
    if (nar) S.cam.setViewOffset(w, h, 0, -h * .015, w, h);
    const X0 = 3.4, FLOOR = -.41, LAST = 111, K0 = reef(R, DS, X0, FLOOR), { FR, N } = K0; K0.upTo(1);
    // 描くためのなめらかな線：場所と、ひもの横の向きを、画像の形で頂点シェーダーへわたす
    const EX = 3.2, M = nar ? 420 : 600, K = nar ? 16 : 24, data = new Float32Array(M * 4 * 4), tex = new T.DataTexture(data, M, 4, T.RGBAFormat, T.FloatType); tex.needsUpdate = true; S.offs.push(() => tex.dispose());
    const cur = new Float32Array(N * 6), put = (p) => { const f0 = clamp(p, 0, 1) * LAST; K0.upTo(Math.ceil(f0)); const f = Math.min(f0, FR.length - 1), i = Math.min(FR.length - 2, f | 0), k = f - i, a = FR[i], b = FR[i + 1]; for (let q = 0; q < cur.length; q++) cur[q] = a[q] + (b[q] - a[q]) * k;
      for (let r = 0; r < 2; r++){ let nx = 0, ny = 0, nz = 1; const O = r * N * 3, at = (i, c) => { i = i < 0 ? 0 : i > N - 1 ? N - 1 : i; return cur[O + i * 3 + c]; }, sp = (u, c) => { if (u < 0) return at(0, c) + (c ? 0 : (r ? 1 : -1) * -u * DS); if (u > N - 1) return at(N - 1, c) + (c ? 0 : (r ? 1 : -1) * (u - N + 1) * DS); const i = Math.min(N - 2, u | 0), k = u - i, a = at(i - 1, c), b = at(i, c), d = at(i + 1, c), e = at(i + 2, c), k2 = k * k, k3 = k2 * k; const q = 1 - k; return (q * q * q * a + (3 * k3 - 6 * k2 + 4) * b + (-3 * k3 + 3 * k2 + 3 * k + 1) * d + k3 * e) / 6; };
        const E = EX / DS, W = N - 1 + 2 * E; let X = sp(-E, 0), Y = sp(-E, 1), Z = sp(-E, 2); for (let m = 0; m < M; m++){ const u2 = (m + 1) / (M - 1) * W - E, X2 = sp(u2, 0), Y2 = sp(u2, 1), Z2 = sp(u2, 2); let tx = X2 - X, ty = Y2 - Y, tz = Z2 - Z, l = Math.hypot(tx, ty, tz) + 1e-9; tx /= l; ty /= l; tz /= l; const d = nx * tx + ny * ty + nz * tz; nx -= tx * d; ny -= ty * d; nz -= tz * d; l = Math.hypot(nx, ny, nz) + 1e-9; nx /= l; ny /= l; nz /= l;
          let q = (r * 2 * M + m) * 4; data[q] = X; data[q + 1] = Z; data[q + 2] = -Y; q += M * 4; data[q] = nx; data[q + 1] = nz; data[q + 2] = -ny; X = X2; Y = Y2; Z = Z2; } } tex.needsUpdate = true; };
    const g = new T.BufferGeometry(), AT = [], I = []; for (let m = 0; m < M; m++) for (let k = 0; k <= K; k++) AT.push(m, k / K); for (let m = 0; m < M - 1; m++) for (let k = 0; k < K; k++){ const a = m * (K + 1) + k, b = a + K + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } g.setAttribute('at', new T.Float32BufferAttribute(AT, 2)); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(AT.length / 2 * 3), 3)); g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(AT.length / 2 * 3), 3)); g.setIndex(I);
    const LEN = (N - 1) * DS + 2 * EX, SQ = { value:0 }, SH = { value:0 }, cord = (row, a, b, c) => { const U = { tx:{ value:tex }, sq:SQ, sh:SH }, vert = `uniform sampler2D tx; uniform float sq, sh; attribute vec2 at; varying vec2 vC; varying vec3 vT, vN3, vW;
        float braid(vec2 c){ vec2 p = vec2(c.x * 12., c.y * 9.5), q = vec2(p.x + p.y, p.x - p.y), i = floor(q), f = fract(q) - .5; bool o = mod(i.x + i.y, 2.) < .5; float ac = o ? f.y : f.x, al = o ? f.x : f.y; return (1. - 4. * ac * ac) * .55 + (1. - 4. * al * al) * .45; }`,
        move = `int m = int(at.x); vec3 c0 = texelFetch(tx, ivec2(m, ${row * 2}), 0).xyz, n0 = texelFetch(tx, ivec2(m, ${row * 2 + 1}), 0).xyz, c1 = texelFetch(tx, ivec2(min(m + 1, ${M - 1}), ${row * 2}), 0).xyz, c2 = texelFetch(tx, ivec2(max(m - 1, 0), ${row * 2}), 0).xyz; vec3 t0 = normalize(c1 - c2), b0 = cross(t0, n0); float a = at.y * 6.2831853; vC = vec2(at.y, at.x / ${(M - 1).toFixed(1)} * ${LEN.toFixed(4)}); objectNormal = cos(a) * n0 + sin(a) * b0; transformed = c0 + objectNormal * (${(R - .021).toFixed(3)} + .02 * braid(vC)) * (1. - sq); transformed.z += sh * sin(transformed.x * 2.4 + .6); vT = t0; vN3 = objectNormal; vW = transformed;`;
      const m = hook(T, new T.MeshPhysicalMaterial({ color:'#ffffff', roughness:.5, sheen:.5, sheenRoughness:.4, sheenColor:new T.Color(c) }), { U, vert, move, taps:20, touch:true, frag:`varying vec2 vC; varying vec3 vT, vN3, vW; float gold; float fibre(vec2 c, out vec2 gr, out vec3 id){ vec2 p = vec2(c.x * 12., c.y * 9.5), q = vec2(p.x + p.y, p.x - p.y), i = floor(q), f = fract(q) - .5; bool o = mod(i.x + i.y, 2.) < .5; float ac = o ? f.y : f.x, al = o ? f.x : f.y; float dac = -8. * ac * .55 + .5 * cos(ac * 44.), dal = -8. * al * .3; vec2 dq = o ? vec2(dal, dac) : vec2(dac, dal); gr = vec2(dq.x + dq.y, dq.x - dq.y); id = vec3(mod(o ? i.y : i.x, 12.), o ? 0. : 1., ac); return (1. - 4. * ac * ac) * (1. - 4. * al * al); }`,
          color:`vec2 gr; vec3 fid; float hh = fibre(vC, gr, fid); gold = step(fid.x, .5) * smoothstep(.17, .11, abs(fid.z)); vec3 base = mix(vec3(${new T.Color(a).toArray().map(v => v.toFixed(4))}), vec3(${new T.Color(b).toArray().map(v => v.toFixed(4))}), gold); diffuseColor.rgb = base * (.42 + .62 * smoothstep(0., .5, hh)) * (.93 + .1 * sin(fid.z * 44.));`,
          normal:`{ vec3 A = normalize(vT), B = normalize(cross(vN3, A)); vec3 nw = normalize(normalize(vN3) - (B * gr.x * -.055 + A * gr.y * .055)); normal = normalize((viewMatrix * vec4(nw, 0.)).xyz); metalnessFactor = gold * .7; }`, rough:'roughnessFactor = mix(roughnessFactor, .34, gold);', ao:`reflectedLight.indirectDiffuse *= .5 + .5 * smoothstep(${(FLOOR - .1).toFixed(2)}, .2, vW.y);` });
      const me = S.add(g, m); me.frustumCulled = false; depthOf(T, me, { U, vert, move }); return me; };
    cord(0, '#a3120f', '#d9a545', '#ff6a50'); cord(1, '#efe3cb', '#d9a545', '#fff6e2');
    // 布：紺の木綿。たて糸とよこ糸の織り目
    sunAt(S, [-4.6, 6.6, -3.4],   .3, 3, '#fff0dc', 4.4); const cloth = S.add(new T.PlaneGeometry(40, 30), hook(T, new T.MeshStandardMaterial({ color:'#27406b', roughness:.95 }), { taps:18, vert:'varying vec2 vF;', move:'vF = position.xy;', frag:'varying vec2 vF;', color:'{ vec2 p = vF * 26., i = floor(p), f = fract(p) - .5; float o = mod(i.x + i.y, 2.); float k = o < .5 ? 1. - 3. * f.y * f.y : 1. - 3. * f.x * f.x; float r = fract(sin(dot(o < .5 ? vec2(i.y, 1.) : vec2(i.x, 7.), vec2(12.9, 78.2))) * 43758.); diffuseColor.rgb *= (.62 + .45 * k) * (.86 + .28 * r); diffuseColor.rgb *= mix(1., .32, smoothstep(.9, 5.6, length(vF - vec2(-.5, .4)))); }' })); cloth.rotation.x = -PI / 2; cloth.position.y = FLOOR - R + .012; cloth.receiveShadow = true;
    // ひっかかって、ためて、ぐっと締まる。見せたら、暗くして次の結び目へ替える（逆再生はしない）
    const LOOP = 7.4, dark = veil(S, '#0e1a30'); S.box.querySelector('.mx-d-form-cap').before(dark); dark.style.opacity = 0; let was = -1; S.frame = (dt, t) => { const u = mod(t, LOOP), pre = u < 6.9 ? inv(0, 3.5, u) : 0, hit = Math.max(0, u - 3.72); K0.upTo(Math.ceil(pre * LAST)); const ten = sm(2.7, 3.45, u) * sm(3.72, 3.5, u), p = u > 6.6 ? 0 : track([[0, 0], [.3, 0], [2.7, .45, ease.inOutSine], [3.5, .74], [3.75, 1, ease.inQuad], [LOOP, 1]], u) + ten * .008 * Math.sin(u * 50);
      SH.value = .022 * ten * Math.sin(u * 55); SQ.value = .16 * ten + (u > 3.72 && u < 6.6 ? .05 * Math.exp(-hit * 5) * Math.cos(hit * 24) : 0); dark.style.opacity = (sm(6.15, 6.55, u) * sm(7.2, 6.75, u)).toFixed(3); if (Math.abs(p - was) > 1e-5){ put(p); was = p; } const z = u > 6.6 ? 0 : track([[0, 0], [.5, 0], [2.7, .3, ease.inOutSine], [3.5, .3], [3.85, 1, ease.outCubic], [LOOP, 1]], u), k = lerp(nar ? .94 : .96, nar ? .56 : .6, z) * (u > 3.72 && u < 6.6 ? 1 - .03 * Math.exp(-hit * 6) * Math.cos(hit * 20) - .06 * sm(3.8, 6.6, u) : 1); S.cam.position.set((lerp(-.5, .7, z) + (u < 6.6 ? 1.5 * sm(3.6, 6.6, u) : 0)) * k, 7.4 * k, 6.2 * k); S.cam.lookAt(lerp(0, -.04, z), -.2, lerp(.1, .02, z)); if (nar) S.cam.rotateZ(.5);
      say(u > 6.35 ? 'もう一度、ゆるく組んだ形から' : p < .002 ? 'ゆるく組んだ、本結び' : p > .985 ? '左右がそろって、締まった' : u < 2.7 ? '4本の端を、左右に引く' : '輪が引っかかって、力がたまる'); };
  }, { cam:[0, 7.4, 6.2], target:[0, -.2, .05], fov:24, fit:1.1, bg:'#0d1626', still:4.6, orbit:false, label:'紺の布の上で、赤と生成りの組みひもの本結びが、4本の端を引かれて締まる' }) });
/* ---------- 地図のミウラ折り ---------- 平行四辺形はまがらない。折り目の角度1つで、全部の面の向きが決まる */
items.push({ name:'地図がひらくミウラ折り：全部の折り目が、いっせいに動く', en:'Miura Fold Map', h:440, wide:true, tags:['3D', '紙', '折り紙', 'ひらく', '地図'],
  desc:'えんぴつより短くたたまれた紙の束が、起き上がり、すうっとひらいて1枚の地図になります。宇宙で広げる板のためにも使われた<b>ミウラ折り</b>です。1つ1つの平行四辺形は平らなままで、折り目だけが曲がります。全部の折り目がつながっているので、1か所を動かすと全体がいっせいに動きます。案内図をひらく、一覧から全体へ広げる、といった「たたむ・ひらく」の動きのお手本になります。',
  recipe:[['折り目', '横14×たて6ますの平行四辺形。辺は .56 と .70、角は74度（スマホは横8×たて9ます）'], ['動かす値', '折る角度1つだけ。9度 ほぼ平ら、56度 山と谷が立つ、89.3度 うすい束'], ['広さ', '89.3度までたたみ、横へ倒して寝かせる。机をおおう広さは、ひらいた紙の約4%（横14×たて6ます。スマホの横8×たて9ますは約5%）'], ['時間', '1周15秒。0.3〜1秒 束が起きながら、4秒までにひらく、6秒まで見せる、8秒までに半分たたんで見せる、9.5〜12.5秒 たたむ、11.6〜12.7秒 たたみながら寝かせる（ふちだけが見える向きで止めない）'], ['紙', '粗さ .82 の紙。折り目は、すれて白くなった細い線。地図の色・等高線・赤い道は、ノイズの高さから計算する'], ['光', '左の低い所（高さ約29度）から暖かい日ざし1つ #fff0d4。面の向きごとに明るさが変わる'], ['カメラ', '画角30度。距離はずっと同じ（たたんだ小ささを、そのまま見せる）。見下ろす角度だけ、ひらくと64度、たたむと49度'], ['大きさの手がかり', '赤いえんぴつを、いつも画面の中に置く。机には、ひらいた時の4すみに、うすい印を付ける']],
  reduce:'ひらいて1枚の地図になった形で止めます。',
  prompt:`three.js で、ミウラ折りの紙の地図が、小さくたたんだ形からいっせいにひらく見本を作ってください。
・折り方：平行四辺形（辺 a＝.70、b＝.56、角 γ＝74度）を横14×たて6ますならべる。折る角度 θ 1つから、点の場所を次の式で決める。
  高さ H = a·sinθ·sinγ、横の間かく S = b·cosθ·tanγ ÷ √(1 + cos²θ·tan²γ)、
  たての間かく L = a·√(1 − sin²θ·sin²γ)、ずれ V = b ÷ √(1 + cos²θ·tan²γ)
  点(i, j) = (i·S, jが奇数なら H, j·L ＋ iが奇数なら V)。どの平行四辺形も、平らなまま形が変わらない。
・紙：粗さ .82、両面。面ごとに1つの向きにして、折り目をくっきり見せる。折り目には、すれて白くなった細い線を入れる。谷は少し暗く。
・地図：ノイズで高さを作り、低い所は青い水、その上は緑、黄土色、茶、白と塗り分ける。細い等高線と太い等高線、うすい方眼、赤い道と両はしの丸印を描く。実在の地図は使わない。まわりは白い余白、紙のうらは灰色がかった青（たたんだ束が、机の色にまぎれない）。画像は使わず、紙の上の場所から計算する。
・光：左の低い所から暖かい日ざしを1つ（#fff0d4）。まわりの光は弱めにして、面ごとの明暗を出す。影のふちはやわらかく。
・背景：明るい灰色がかった机 #dcd8cb。右に赤いえんぴつを1本、いつも画面の中に置いて、大きさの手がかりにする。ひらいた時の紙の4すみの場所に、うすいかぎ形の印を付け、たたんだ時にも元の大きさが分かるようにする。
・動き：1周15秒。89.3度までたたんだ束が、机に寝ている → 0.3〜1秒で起き上がりながら、4秒までに9度までひらく → 6秒まで見せる → 56度で1.5秒止めて、山と谷を見せる → 12.5秒までに89.3度までたたみ、その終わりに重ねて、11.6〜12.7秒で横へ90度倒して寝かせる（たたんだ束が、ふちだけを見せて立つ時間を作らない）。動き出しと止まりはゆっくり。
・カメラ：画角30度。距離は変えない（近よると、小さくたためたことが伝わらない）。ひらいた時は64度、たたんだ時は49度から見下ろす。
・スマホの幅では、横8×たて9ますの縦長の地図にし、えんぴつは地図の下に横向きに置く。動きを減らす設定では、ひらいた地図で止める。`,
  code:`// 動かすのは角度 t 1つだけ。全部の点の場所が決まる
const q = Math.sqrt(1 + (Math.cos(t) * tanG) ** 2);
const H = a * Math.sin(t) * sinG;                       // 山の高さ
const S = b * Math.cos(t) * tanG / q;                   // 横の間かく
const L = a * Math.sqrt(1 - (Math.sin(t) * sinG) ** 2); // たての間かく
const V = b / q;                                        // 1列おきのずれ
const point = (i, j) =>
  [i * S, j % 2 ? H : 0, j * L + (i % 2 ? V : 0)];`,
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, say = caption(S, '#2c3532'), GA = 74 * PI / 180, NX = nar ? 8 : 14, NY = nar ? 9 : 6, A = nar ? .66 : .7, B = nar ? .6 : .56, tg = Math.tan(GA), sg = Math.sin(GA), W = NX * B * sg, HH = NY * A;
    studio(S, ['#dfe8ee', '#b9b4a8'], [[-8, 5, 2, 3, 6, '#fff3dc', 4], [5, 8, -3, 6, 4, '#eaf4ff', 2]], .03, .5);
    sunAt(S, [-7.6, 4.4, -2.6], .13, 3.8, '#fff0d4', 6.4); const floor = sweep(S, '#dcd8cb', { pool:[0, 0, nar ? 17 : 9, nar ? .8 : .5], back:-14, r:5, env:.8, rough:.8 });
    const U = { fo:{ value:0 }, hi:{ value:1 } }, cell = 2, n = NX * NY * 6, g = new T.BufferGeometry(), P = new Float32Array(n * 3), N = new Float32Array(n * 3), UV = [], CE = []; g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3));
    const flat = (i, j) => [i * B * sg - W / 2, j * A + (i & 1 ? B * Math.cos(GA) : 0) - HH / 2]; for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]){ UV.push(...flat(i + a, j + b)); CE.push(a, b); } g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setAttribute('ce', new T.Float32BufferAttribute(CE, 2));
    // 地図の絵：高さのノイズから、等高線・林・水・道を計算して描く
    const m = hook(T, new T.MeshStandardMaterial({ color:'#ffffff', roughness:.82, side:T.DoubleSide }), { U, taps:24, vert:'attribute vec2 ce; varying vec2 vF, vCe; varying float vY;', move:'vF = uv; vCe = ce; vY = position.y;', frag:`varying vec2 vF, vCe; varying float vY; uniform float fo, hi;
      float hs(vec2 p){ vec2 q = fract(p * vec2(.1031, .1030)); q += dot(q, q.yx + 33.33); return fract((q.x + q.y) * q.y); } float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + 1.), f.x), f.y); }
      vec2 route(float x){ return vec2(x, .35 * sin(x * 1.1 + .6) + .22 * sin(x * 2.7) - .1); }
      float land(vec2 p){ float g = exp(-pow(p.y - route(p.x).y, 2.) * 9.); p = p * .62 + vec2(3.1, 7.4); float z = vn(p) * .56 + vn(p * 2.1 + 4.) * .27 + vn(p * 4.3 + 9.) * .12 + vn(p * 8.7) * .05; return z + max(0., .47 - z) * g; }
      float ln(float v, float w){ float d = abs(fract(v - .5) - .5) / max(fwidth(v), 1e-4); return 1. - smoothstep(w, w + 1., d); }`,
      color:`{ vec3 pap = vec3(.90, .885, .84), c = pap; if (gl_FrontFacing){ float z = land(vF), sea = .40; vec3 low = vec3(.60, .71, .50), mid = vec3(.83, .80, .60), top = vec3(.78, .60, .44), snow = vec3(.93, .91, .87); c = mix(low, mid, smoothstep(.40, .52, z)); c = mix(c, top, smoothstep(.52, .64, z)); c = mix(c, snow, smoothstep(.66, .74, z)); c = mix(c, vec3(.36, .29, .20), ln(z * 34., .1) * .42); c = mix(c, vec3(.30, .23, .15), ln(z * 6.8, .6) * .5);
          vec3 sw = mix(vec3(.22, .47, .58), vec3(.46, .68, .73), smoothstep(.22, .4, z)); sw = mix(sw, vec3(.86, .93, .93), ln(z * 22., .1) * .4); c = mix(c, sw, 1. - smoothstep(sea - fwidth(z), sea, z)); float sh = abs(z - sea) / fwidth(z); c = mix(c, vec3(.10, .27, .36), 1. - smoothstep(.8, 1.8, sh));
          vec2 q = abs(fract(vF * 1.15 + .5) - .5) / fwidth(vF * 1.15); c = mix(c, vec3(.20, .30, .36), (1. - smoothstep(.2, 1.1, min(q.x, q.y))) * .28);
          float ry = route(vF.x).y, rd = abs(vF.y - ry) / sqrt(1. + pow(.385 * cos(vF.x * 1.1 + .6) + .594 * cos(vF.x * 2.7), 2.)); float in1 = step(abs(vF.x), ${(W / 2 - .7).toFixed(2)}); c = mix(c, vec3(.97, .95, .90), (1. - smoothstep(.040, .048, rd)) * in1); c = mix(c, vec3(.78, .09, .05), (1. - smoothstep(.024, .031, rd)) * in1);
          for (int k = -1; k <= 1; k += 2){ float x = float(k) * ${(W / 2 - .7).toFixed(2)}, d = length(vF - route(x)); c = mix(c, vec3(.97, .95, .9), 1. - smoothstep(.135, .143, d)); c = mix(c, vec3(.78, .09, .05), 1. - smoothstep(.108, .116, d)); c = mix(c, vec3(.97, .95, .9), 1. - smoothstep(.045, .053, d)); }
          vec2 e = vec2(${(W / 2).toFixed(3)}, ${(HH / 2).toFixed(3)}) - abs(vF); c = mix(pap, c, step(.13, e.x) * step(.1, vF.y + ${(HH / 2).toFixed(3)} - .16) * step(.0, ${(HH / 2).toFixed(3)} - .1 - vF.y)); } else c = vec3(.47, .60, .66);
        vec2 k = min(vCe, 1. - vCe) * vec2(${B.toFixed(2)}, ${A.toFixed(2)}); float cr = min(k.x, k.y); c = mix(c, pap * 1.04, (1. - smoothstep(.002, .011, cr)) * .75); c *= .97 + .05 * hs(floor(vF * 190.)); diffuseColor.rgb = c * c * 1.02; }`,
      ao:'reflectedLight.indirectDiffuse *= mix(1., .32 + .68 * smoothstep(-.1, 1.1, vY / max(hi, .02)), fo);' });
    const map = S.add(g, m); map.frustumCulled = false; map.receiveShadow = map.castShadow = true;
    const put = (th) => { const c = Math.cos(th), s = Math.sin(th), q = Math.sqrt(1 + c * c * tg * tg), H = A * s * sg, SX = B * c * tg / q, L = A * Math.sqrt(1 - s * s * sg * sg), V = B / q, at = (i, j) => [i * SX - NX * SX / 2, (j & 1 ? H : 0) + .012, j * L + (i & 1 ? V : 0) - (NY * L + V) / 2]; let o = 0;
      for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++){ const p = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], a = p[0], b = p[1], d = p[3], ux = d[0] - a[0], uy = d[1] - a[1], uz = d[2] - a[2], vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l; for (const k of [0, 2, 1, 0, 3, 2]){ P[o] = p[k][0]; P[o + 1] = p[k][1]; P[o + 2] = p[k][2]; N[o] = nx; N[o + 1] = ny; N[o + 2] = nz; o += 3; } }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; U.fo.value = sm(0, 1, s); U.hi.value = H; S.size = [NX * SX, NY * L + V, H]; };
    // 三角の並び順を、頂点の並びに合わせる
    { const o = [0, 2, 1, 0, 3, 2], c = [[0, 0], [1, 0], [1, 1], [0, 1]], uv = g.attributes.uv, ce = g.attributes.ce; let q = 0; for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (const k of o){ const [a, b] = c[k]; uv.setXY(q, ...flat(i + a, j + b)); ce.setXY(q++, a, b); } }
    // 机の上の、大きさの手がかり：いつも見える赤えんぴつと、ひらいた時の4すみの印
    { const pen = S.group(), py = (m) => { m.rotation.z = PI / 2; return m; }, hexa = S.mat('#a8261b', .38), body = py(S.cyl(.078, 1.9, hexa, 6, pen)); body.material.flatShading = true; const c1 = py(S.cyl(.03, .26, S.mat('#d9b485', .8), 24, pen, .076)); c1.position.x = 1.08; const c2 = py(S.cyl(.002, .1, S.mat('#7d1a12', .6), 16, pen, .03)); c2.position.x = 1.26; const en = py(S.cyl(.079, .07, S.mat('#caa24c', .3, 1), 24, pen)); en.position.x = -.96; nar ? pen.position.set(-.1, .07, 3.85) : pen.position.set(4.7, .07, .5); pen.rotation.y = nar ? .1 : 1.25; pen.traverse(o => { if (o.isMesh) o.castShadow = true; });
      const mark = new T.MeshStandardMaterial({ color:'#8f8a7c', roughness:.95 }), X = W / 2 + .1, Z = HH / 2 + .16, bar = (a, b, x, z) => { const q = S.add(new T.PlaneGeometry(a, b), mark); q.rotation.x = -PI / 2; q.position.set(x, .004, z); q.castShadow = false; q.receiveShadow = true; }; for (const a of [-1, 1]) for (const b of [-1, 1]){ bar(.42, .022, a * (X - .21), b * Z); bar(.022, .42, a * X, b * (Z - .21)); } }
    // 深くたたむと、うすい束になって立つ。最後に横へ倒して、机に寝かせる
    const LOOP = 15, D2 = PI / 180, SG = nar ? 1 : -1, FAR = nar ? 11.4 : 9.4 * Math.max(1, 1.95 / (w / h)); S.frame = (dt, t) => { const u = mod(t, LOOP), d = track([[0, 89.3], [.35, 89.3], [4, 9, ease.inOutSine], [6, 9], [8, 56, ease.inOutCubic], [9.5, 56], [12.5, 89.3, ease.inOutSine], [LOOP, 89.3]], u), lay = track([[0, 1], [.3, 1], [1, 0, ease.inOutSine], [11.6, 0], [12.7, 1, ease.inOutSine], [LOOP, 1]], u); put(d * D2); U.fo.value *= 1 - .85 * lay; map.receiveShadow = lay < .6;
      const sl = Math.sin(lay * PI / 2); map.rotation.z = SG * lay * PI / 2; map.position.set(SG * S.size[2] / 2 * sl, S.size[0] / 2 * sl, 0);
      const z = inv(12, 84, d), e = lerp(1.12, .86, ease.inOutSine(z)); S.cam.position.set(0, Math.sin(e) * FAR, Math.cos(e) * FAR + .1); S.cam.lookAt(0, .1 * z, nar ? .35 : .02); // 距離は変えない（近よると、たたんだ小ささが伝わらない）
      say(d > 89.2 && lay > .99 ? `たたむと、広さは約${nar ? 5 : 4}%` : d > 88.5 ? (u < 5 ? '小さくたたんだ、紙の束' : '小さくたたんで、寝かせる') : d < 9.2 ? 'ひらくと、1枚の地図' : u < 5 ? '全部の折り目が、いっせいにひらく' : Math.abs(d - 56) < .3 ? '1ますずつは、平らなまま' : '全部の折り目が、いっせいに曲がる'); };
  }, { cam:[0, 7.6, 6.4], target:[0, 0, .1], fov:30, fit:1, bg:'#dcd8cb', still:5, orbit:false, label:'小さくたたまれた紙が、ジグザグの折り目からいっせいにひらいて、1枚の色つきの地図になる' }) });
const pickItems = (...k) => k.map(i => items[i]);
TABS.push({ id:'form', label:'形の変化', icon:'◩',
  intro:'形そのものが、別の形へ移っていく動きです。ただとけて入れかわるのではなく、<b>「やぶらない」「のばさない」「通りぬけない」のような決まりを1つ守ったまま</b>変わるので、目が形を追いつづけられます。陶器・石・木・真ちゅう・和紙・七宝・ひも・紙と、素材と光は1件ごとに変えました。',
  sections:[
    { title:'平らな物が、立体になる', layout:'cards lg', items:pickItems(3, 7) },
    { title:'曲げる・ねじる・締める', layout:'cards lg', items:pickItems(5, 4, 6) },
    { title:'裏返す・切る・向きを変える', layout:'cards lg', items:pickItems(0, 1, 2) },
  ] });
const day = '2026年12月23日';
VD.annotate(TABS, {
  '球の裏返し：穴をあけずに、中の色が外へ出る':{ source:[['Analytic sphere eversion using ruled surfaces（Bednorz・Bednorz。裏返しの式と数値の表。英語）', 'https://arxiv.org/abs/1711.10466'], ['Sphere eversion（Wikipedia。歴史と「折り目を作らない」という決まり。英語）', 'https://en.wikipedia.org/wiki/Sphere_eversion']], checked:day, verify:'面のすりぬけは許し、穴と、とがった折り目は作らない、という決まりは資料のとおりです。形は論文の式から計算しました。色と陶器の質感、時間、見る向きは、見やすいように決めた物です。本物の陶器では、面がすりぬけないので、この動きはできません。' },
  '石の立方体の輪切り：三角が六角になり、また三角にもどる':{ source:[['Cube（Wikipedia。対角線に直角な面の、正六角形。英語）', 'https://en.wikipedia.org/wiki/Cube']], checked:day, verify:'真ん中の切り口が正六角形になることは資料のとおりです。左から3枚目と6枚目の大きな三角は、六角に変わる少し手前の切り口です。形はどれも、立方体を面で切る計算から出しています。小さい三角は、同じ切り口を角と板の両方で見せているので、左右に2つずつあります。石の模様はノイズで作った物で、実在の石の種類ではありません。' },
  '月の彫刻：影は「日」、ななめに見ると「明」':{ source:[['Ambigram（Wikipedia。見る向きで別の字に見える立体。英語）', 'https://en.wikipedia.org/wiki/Ambigram']], checked:day, verify:'見る向きで別の字に見える立体があることは資料のとおりです。「月」と「日」を組み合わせて「明」に見せる形は、この見本のために作りました。ななめで読めるように、外側の2つの面だけを白くぬっています。回している途中の影は、字にはなりません。台の影は、字とまぎれるので消しています。実在の作品をまねた物ではありません。字の形は略した形です。ほとんどが直線で、「月」の左の足とはねだけを曲げています。' },
  '切り込みの板がドームになる：のばさず、回して広げる':{ source:[['Beyond Developable（Konaković ほか、2016年。三角の板をつないだ、広がる素材の設計。英語・PDF）', 'https://adg.csail.mit.edu/wp-content/uploads/2022/12/2016SIGGRAPH_RegularAuxetics.pdf']], checked:day, verify:'三角の板が角でつながって回り、長さが1〜2倍に広がること、半球まで作れることは資料のとおりです。見本は、曲面の上で角どうしが少しずれるので、つなぎ目を真ん中へ寄せています（三角の1辺に対して平均で約4〜5％、大きい所で約10％）。本物では、板がわずかに曲がってこのずれを受け持ちます。' },
  'ねじれて縮むちょうちん：1段ずつ、ぱちんと飛び移る':{ source:[['Harnessing the multi-stability of Kresling origami（Kaufmann・Li、2020年。縮みとねじれが同時に起き、落ち着く形が2つある。英語・PDF）', 'https://arxiv.org/pdf/2008.07421'], ['The delicate memory structure of origami switches（Jules ほか、2021年。段を重ねたクレスリング折りの飛び移り方。英語・PDF）', 'https://arxiv.org/pdf/2106.08243']], checked:day, verify:'縮むと同時にねじれること、伸びた形と縮んだ形の2つで落ち着くことは資料のとおりです。折り目が2.7〜3.3％のびるという数字は、見本の寸法から計算した物です。段ごとのかたさ、力の大きさ、紙のゆれは、1段ずつ見えるように決めました。縮んだ段は、落ち着く角度で紙が当たって止まることにしています。実在のちょうちんの作り方ではありません。' },
  'らせんの帯が花器になる：模様の大きさは、変わらない':{ source:[['Catenoid（Wikipedia。らせんの面との間を、のばさずに移る式。英語）', 'https://en.wikipedia.org/wiki/Catenoid'], ['Helicoid（Wikipedia。英語）', 'https://en.wikipedia.org/wiki/Helicoid']], checked:day, verify:'のびも縮みもしないで移れることと、その式は資料のとおりです。見本の式でも、2万か所で長さと角度を調べ、変わらないことを確かめました。動く途中で、帯の端どうしが交わる所があります（つぎ目は奥へ向けています）。帯を支える3本の棒は、先がいつも帯のふちに触れるように、同じ式から場所を決めました。できあがる形は上も下もあいていて、底がありません。本物の七宝は固いので、このようには曲がりません。' },
  '本結びが締まる：ひもの太さが、形を決める':{ source:[['Reef knot（Wikipedia。本結びの形と使い道。英語）', 'https://en.wikipedia.org/wiki/Reef_knot']], checked:day, verify:'左右の向きがちがう半結びを2つ重ねた形であることは資料のとおりです。見本は、締まるまでの112枚の形すべてで、交わりが6か所、上下の順番も変わらないことを数えて確かめました。締まる直前の引っかかりと、太さがはずむ動きは、力が分かるように足した物です。ひもどうしのまさつは計算していません。資料には、2本のロープを本結びでつなぐと、ほどけて事故になることがあるので、支える用途には使わないようにとあります。' },
  '地図がひらくミウラ折り：全部の折り目が、いっせいに動く':{ source:[['Miura fold（Wikipedia。平行四辺形が平らなまま動くことと、宇宙の太陽電池パネルでの利用。英語）', 'https://en.wikipedia.org/wiki/Miura_fold']], checked:day, verify:'1つ1つの平行四辺形が平らなまま、続けて折れることと、日本の人工衛星の太陽電池パネルに使われたことは資料のとおりです。点の場所の式は、辺の長さと角度が変わらないことを1度ごとに計算して確かめました。地図の地形・道は、計算で作った架空の物です。本物の紙には厚みがあるので、見本ほど小さくはたためません。' },
});
})();

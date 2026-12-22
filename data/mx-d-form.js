/* 3Dの動き表現集 — 形の変化
   形そのものが、決まりを守ったまま別の形へ移る見本。折る・ねじる・裏返す・切り分ける・ふくらます・締めるを、1件ずつちがう光と素材で見せる。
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
// 素材に手を入れる。o: U（値）, vert（頂点の関数）, move（transformed と objectNormal を決める文）, frag（画素の関数）, color / rough / emit / ao（それぞれの直後に足す文）
let hid = 0;
const hook = (T, m, o = {}) => { const id = ++hid, U = o.U || {}, taps = o.taps || 24;
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    if (o.vert || o.move) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + (o.vert || '')).replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(normal); vec3 transformed = vec3(position);' + (o.move || '')).replace('#include <begin_vertex>', '');
    let f = s.fragmentShader; if (f.includes('#include <shadowmap_pars_fragment>') && m.isMeshStandardMaterial){ const c = T.ShaderChunk.shadowmap_pars_fragment, i = c.indexOf('float getShadow('), j = c.indexOf('#if NUM_POINT_LIGHT_SHADOWS > 0', i); let k = c.lastIndexOf('}', j > 0 ? j : c.length); f = f.replace('#include <shadowmap_pars_fragment>', c.slice(0, i) + SOFT.replace(/TAPS/g, taps) + '\n' + (j > 0 ? c.slice(j) : '#endif')); }
    f = f.replace('#include <common>', '#include <common>\n' + (o.frag || '')).replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.color || '')).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (o.rough || '')).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.normal || '')).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (o.emit || '')).replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + (o.ao || '')).replace('#include <opaque_fragment>', (o.out || '') + '\n#include <opaque_fragment>');
    s.fragmentShader = f; };
  m.customProgramCacheKey = () => 'mx-d-form-' + id; return m; };
// 影の地図のほうにも、同じ形の式を使う
const depthOf = (T, mesh, o) => { const d = new T.MeshDepthMaterial({ depthPacking:T.RGBADepthPacking }), id = ++hid; d.onBeforeCompile = (s) => { Object.assign(s.uniforms, o.U || {}); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + (o.vert || '')).replace('#include <begin_vertex>', 'vec3 objectNormal = vec3(0., 1., 0.); vec3 transformed = vec3(position);' + o.move); }; d.customProgramCacheKey = () => 'mx-d-form-d' + id; mesh.customDepthMaterial = d; S_free(mesh, d); return d; };
const S_free = (mesh, m) => { mesh.addEventListener('removed', () => m.dispose()); };
// 床と奥の壁を、丸くつないだ1枚の背景紙。明るい所を1か所だけ作り、離れるほど落とす。pool:[x, z, 半径, 端の明るさ]
const sweep = (S, color, o = {}) => { const { T } = S, w = o.w || 60, R = o.r || 5, z0 = o.back ?? -7, P = []; for (let i = 0; i <= 4; i++) P.push([lerp(24, z0 + R, i / 4), 0]); for (let i = 1; i <= 14; i++){ const a = i / 14 * PI / 2; P.push([z0 + R - Math.sin(a) * R, R - Math.cos(a) * R]); } P.push([z0, 40]);
  const g = new T.PlaneGeometry(1, 1, 1, P.length - 1), p = g.attributes.position; for (let i = 0; i < P.length; i++) for (let k = 0; k < 2; k++) p.setXYZ(i * 2 + k, (k - .5) * w, P[P.length - 1 - i][1], P[P.length - 1 - i][0]); g.computeVertexNormals();
  const U = { pool:{ value:new T.Vector4(...(o.pool || [0, 0, 9, .35])) }, blob:{ value:new T.Vector4(0, 0, 1, 0) } };
  const m = hook(T, new T.MeshStandardMaterial({ color, roughness:o.rough ?? .92, side:T.DoubleSide, envMapIntensity:o.env ?? 1 }), { U, taps:o.taps || 28, vert:'varying vec3 vWp;', move:'vWp = position;', frag:'varying vec3 vWp; uniform vec4 pool, blob;',
    color:'{ float d = length(vec3(vWp.xz - pool.xy, vWp.y * .8)) / pool.z; diffuseColor.rgb *= mix(1., pool.w, smoothstep(.15, 1.5, d)); }', ao:'{ float d = length(vWp.xz - blob.xy) / blob.z; float k = 1. - blob.w * exp(-d * d * 1.6) * step(vWp.y, .02); reflectedLight.indirectDiffuse *= k; reflectedLight.directDiffuse *= mix(1., k, .35); }' + (o.ao || '') });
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
items.push({ name:'球の裏返し：穴をあけずに、中の色が外へ出る', en:'Sphere Eversion', h:440, wide:true, tags:['3D', '陶器', '数式の形', '裏返す'],
  desc:'外が赤、中が青磁色の、陶器のような球。<b>穴も、とがった折り目も作らずに、内と外を入れかえます</b>。決まりは1つだけで、面どうしは、すりぬけてもよい。上がへこんで口がひらき、ちょうど半分の所では、赤と青磁が同じだけ外に出ています。つまみで行ったり来たりできます。「内と外」「前の姿と次の姿」を入れかえる場面や、ブランドの形が生まれ変わる映像に使えます。',
  recipe:[['時間', '1周24秒。0.5〜6.2秒 半分まで、6.2〜7秒 半分で止まる、11.6秒で裏返りきる。12.8秒から同じ道をもどる'], ['素材', '粗さ .36 の色の上に、粗さ .06 のつやの層（clearcoat 1）を1枚。外 赤、内 青磁色。12本の細い線を彫って、面のねじれを見せる'], ['光', '左上に大きな四角い灯り（あたたかい白）、右に細長い灯り（青白）、上と奥に1枚ずつ。影の光は左上から1つ'], ['カメラ', '画角23度、少し上から見下ろす。広がりの少ないレンズで、大きな置き物のように見せる'], ['向き', '半分に近づくほど、口をカメラへ53度かたむける'], ['背景', '砂色の紙 #c9b8a3 を床から奥の壁へ丸くつなぎ、球のまわりだけ明るくする']],
  reduce:'赤と青磁が同じだけ外に出ている、ちょうど半分の1枚で止めます。',
  prompt:`three.js で、球が「穴も折り目も作らずに」裏返る見本を作ってください。外は深い赤、内は青磁色の、うわぐすりをかけた陶器のような素材です。
・形：面どうしがすりぬけるのは許す。Bednorz & Bednorz「Analytic sphere eversion using ruled surfaces」（arXiv 1711.10466）の n=2 の式を使い、経度 φ・緯度 θ から点の場所を頂点シェーダーで計算する。段階は「球 → ひねりをほどく → 口がひらく → 半分 → 逆順」。法線は、少しずらした2点との差から作る。影の地図にも同じ式を使う。
・大きさと中心は段階ごとに変わるので、粗い点で先に測った表を作り、いつも同じ大きさで、床にちょうど触れるように直す。
・素材：MeshPhysicalMaterial、粗さ .36、clearcoat 1、clearcoatRoughness .06。表か裏か（gl_FrontFacing）で赤と青磁を塗り分ける。経線12本を細く暗い溝にする。中心に近い所ほど、まわりの光を暗くする。
・光：左上に大きなあたたかい白の四角い灯り、右に細長い青白い灯り、上と奥に細い灯りを置いた部屋を作り、写り込みに使う。影を落とす光は左上から1つ。影は、物から遠いほどぼかす。
・背景：砂色 #c9b8a3 の紙を床から壁へ丸くつなぎ、球のまわりだけ明るくする。
・カメラ：画角23度、少し見下ろす。球は画面の高さの7割。半分に近づくほど、口をカメラの方へかたむける。
・動き：0.5秒で動き出し、6.2秒で半分。そこで0.8秒止め、11.6秒で青磁の球になる。1.2秒置いて、同じ道を通って赤へもどる。1周24秒。動き出しと止まりはゆっくり。
・下に「裏返し 0〜100%」のつまみを置き、手で進めたり戻したりできるようにする。左上に、いま起きていることを1行。
・スマホの幅では、球を画面の幅の7割にする。動きを減らす設定では、ちょうど半分の1枚で止める。`,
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
    const { T, w, h } = S, nar = w < 600, say = caption(S, '#2b211b');
    studio(S, ['#8f8378', '#4a3a30'], [[-6, 5, 3, 5, 7, '#fff6e8', 9], [7, 3, 1, 2, 7, '#dfe9f2', 5], [0, 8, -3, 8, 3, '#ffffff', 4], [2, 2, -8, 9, 1.2, '#ffe9d0', 3]], .015, .75);
    sunAt(S, [-5, 8, 5], .5, 2.6, '#fff1dc', 4); const floor = sweep(S, '#c9b8a3', { pool:[-.5, .5, nar ? 9 : 7, nar ? .62 : .3], back:-7 });
    const U = { t0:{ value:0 }, q0:{ value:0 }, xi0:{ value:1 }, al0:{ value:1 }, be0:{ value:.04 }, la0:{ value:1 }, sc:{ value:1 }, ctr:{ value:new T.Vector3() } };
    const NU = nar ? 240 : 340, NV = nar ? 170 : 230, g = new T.PlaneGeometry(1, 1, NU, NV), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, g.attributes.uv.getX(i) * TAU, (g.attributes.uv.getY(i) - .5) * (PI - .004), 0);
    const move = `float F = position.x, H = position.y, E = .012; vec3 a0 = ev(F, H), a1 = ev(F + E, H), a2 = ev(F, H + (H > 0. ? -E : E)); vec3 nn = cross(a1 - a0, a2 - a0) * (H > 0. ? -1. : 1.); objectNormal = normalize(nn + 1e-9 * a0); transformed = (a0 - ctr) * sc; vUVv = position.xy; vAo = length(transformed);`;
    const o = { U, vert:'varying vec2 vUVv; varying float vAo; uniform float sc; uniform vec3 ctr;' + EVERT, move };
    const m = hook(T, new T.MeshPhysicalMaterial({ color:'#fff', roughness:.36, clearcoat:1, clearcoatRoughness:.06, side:T.DoubleSide, shadowSide:T.DoubleSide }), { ...o, frag:'varying vec2 vUVv; varying float vAo;', color:`
      float lx = abs(fract(vUVv.x / 6.2831853 * 12. + .5) - .5), lw = fwidth(vUVv.x) * 1.9098593; float ln = 1. - smoothstep(.012 + lw * .2, .012 + lw * 1.2, lx); ln *= smoothstep(1.5, 1.3, abs(vUVv.y));
      vec3 cA = vec3(.40, .60, .52), cB = vec3(.50, .035, .015); vec3 cc = gl_FrontFacing ? cB : cA; diffuseColor.rgb = mix(cc, cc * .38, ln);`, ao:'{ float k = smoothstep(.1, 1., vAo); k = mix(.16, 1., k); reflectedLight.indirectDiffuse *= k; reflectedLight.indirectSpecular *= mix(k, 1., .3); }' });
    const mesh = S.add(g, m); mesh.frustumCulled = false; depthOf(T, mesh, o); const grp = S.group(), tilt = S.group(grp); tilt.add(mesh);
    // 途中の式の値。s は -4（はじめの球）〜 0（ちょうど半分）〜 4（裏返った球）
    const val = (s) => { const a = Math.abs(s), k1 = clamp(a), k2 = clamp(a - 1), k3 = clamp(a - 2), k4 = clamp(a - 3), sg = s < 0 ? -1 : 1; return { t:sg * Math.max(k1 * 1.5, 1e-5), q:k2 * 2 / 3, xi:1 - k3, al:1 - k3, be:lerp(.04, 1, k3 * k3), la:1 - k4 }; };
    // 同じ式を粗い点で計算し、大きさと中心をそろえる表を作る
    const ev = (v, f, th) => { const c = Math.cos(th), s = Math.sin(th), c2 = Math.max(c * c, 2e-6), t = v.t, p = 1 - Math.abs(v.q * t), h2 = 2 * s / c2, cp = Math.cos(f), sp = Math.sin(f), S2 = Math.sin(2 * f), C2 = Math.cos(2 * f); let x = t * cp + p * sp - h2 * sp, y = t * sp + p * cp + h2 * cp, z = h2 * S2 - t * .5 * C2 - v.q * t * h2; const L = v.la; if (L < 1){ const k = t * (1 - L + L * c2); x = (k * cp - L * 2 * s * sp) / c2; y = (k * sp + L * 2 * s * cp) / c2; z = L * (2 * s * (S2 - v.q * t) / c2 - t * .5 * C2) - (1 - L) * t * Math.sqrt(Math.abs(t)) * s / (c2 * c2); }
      const r = x * x + y * y, W = v.xi + r, k = 1 / Math.sqrt(Math.sqrt(W)), X = x * k, Y = y * k, Z = z / W, r2 = X * X + Y * Y, G = 2 * Math.sqrt(v.al * v.be), d = v.al + v.be * r2, e = Math.exp(G * Z), em = G > 1e-3 ? (e - 1) / G : Z; return [X * e / d, Y * e / d, (v.al - v.be * r2) / d * em + Math.sqrt(v.al * v.be) * (1 - r2) / (d * (v.al + v.be))]; };
    const pts = (v) => { const A = []; for (let i = 0; i < 28; i++) for (let j = 0; j <= 22; j++) A.push(ev(v, i / 28 * TAU, (j / 22 - .5) * (PI - .02))); return A; };
    const N = 96, tab = []; for (let i = 0; i <= N; i++){ const A = pts(val(i / N * 8 - 4)), lo = [9, 9, 9], hi = [-9, -9, -9]; for (const a of A) for (let k = 0; k < 3; k++){ lo[k] = Math.min(lo[k], a[k]); hi[k] = Math.max(hi[k], a[k]); } const c = lo.map((q, k) => (q + hi[k]) / 2); let r = 0; for (const a of A) r = Math.max(r, Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2])); tab.push([...c, r]); }
    const at = (s) => { const x = clamp((s + 4) / 8) * N, i = Math.min(N - 1, Math.floor(x)); return tab[i].map((q, k) => lerp(q, tab[i + 1][k], x - i)); };
    // 台本：1周24秒。半分の所をいちばんゆっくり
    const LOOP = 24, way = [[0, 4], [.5, 4], [3.4, 1.9, ease.inOutSine], [6.2, 0, ease.inOutSine], [7, 0], [9.6, -1.9, ease.inOutSine], [11.6, -4, ease.inOutSine], [12.8, -4], [15, -1.9, ease.inOutSine], [18, 0, ease.inOutSine], [18.8, 0], [21.4, 1.9, ease.inOutSine], [23.4, 4, ease.inOutSine], [24, 4]];
    let s = 4, was = 4, dir = 1; const v3 = new T.Vector3();
    S.frame = (dt, t) => { if (t - man > 7) s = track(way, mod(t, LOOP)); else s = lerp(4, -4, want); const v = val(s), b = at(s), A = Math.abs(s); if (inp && t - man > 7){ const q = Math.round((4 - s) / 8 * 100); if (+inp.value !== q){ inp.value = q; inp.nextElementSibling.textContent = q + '%'; } } now = t;
      U.t0.value = v.t; U.q0.value = v.q; U.xi0.value = v.xi; U.al0.value = v.al; U.be0.value = v.be; U.la0.value = v.la; U.ctr.value.set(b[0], b[1], b[2]); const R = 1.42 + .12 * sm(4, 2.5, A), k = R / b[3]; U.sc.value = k; 
      const up = s < 0 ? 1 : -1; tilt.rotation.x = -PI / 2 + .5 * sm(4, 2.6, A) + .42 * sm(2.2, .6, A); mesh.rotation.z = -.5 + t * .1; grp.updateMatrixWorld(true);
      let lo = 9; for (let i = 0; i < 28; i++) for (let j = 0; j <= 14; j++){ const a = ev(v, i / 28 * TAU, (j / 14 - .5) * (PI - .02)); v3.set((a[0] - b[0]) * k, (a[1] - b[1]) * k, (a[2] - b[2]) * k).applyMatrix4(mesh.matrixWorld); lo = Math.min(lo, v3.y - grp.position.y); } grp.position.y = -lo;
      floor.userData.U.blob.value.set(0, 0, 1.1, .62);
      const s2 = t - man > 7 ? track(way, mod(t + .03, LOOP)) : 2 * s - was; if (Math.abs(s2 - s) > 1e-4) dir = s2 < s ? 1 : -1; was = s; const go = s * dir;      // dir 1：赤から青磁へ、-1：青磁から赤へ。go は、これから半分へ向かう時が正
      say(A < .12 ? 'ちょうど半分。赤と青磁が、同じだけ外にいる' : A > 3.7 ? (s > 0 ? '外は赤い球。青磁の色は、中にかくれている' : '穴も折り目も作らずに、青磁の球へ裏返った') : A > 1.6 ? (go > 0 ? '球がへこんで、口がひらく' : dir > 0 ? '口がとじて、青磁の球になる' : '口がとじて、赤い球へもどる') : go > 0 ? (dir > 0 ? '中の青磁が、赤い面をすりぬけて外へ' : '中の赤が、青磁の面をすりぬけて外へ') : dir > 0 ? '赤が、内がわへしまわれていく' : '青磁が、内がわへしまわれていく'); };
  }, { cam:[0, 3.7, 8.6], target:[0, 1.3, 0], fov:23, env:1, orbit:true, bg:'#c9b8a3', still:6.4, label:'赤い陶器の球が、上からへこみ、面どうしをすりぬけて、中の青磁の色を外に出して裏返る' });
    MX.panel(el, [['x', '裏返し', 0, 100, 1, 0, v => v + '%']], (q) => { want = q.x / 100; man = now; }); inp = el.querySelector('.mx-ctl input'); return off; } });
/* ---------- 立方体の輪切り（石） ---------- 対角線に直角な7枚の面で切る。切り口は三角 → 六角 → 三角 */
items.push({ name:'石の立方体の輪切り：三角が六角になり、また三角にもどる', en:'Sliced Cube', h:420, wide:true, tags:['3D', '石', '断面', '分解して見せる'],
  desc:'ざらざらした灰色の石の立方体を、<b>角から角へ向かう線に直角</b>に、7か所で切りました。板は端から順にすべって離れ、1枚ずつこちらを向きます。外からは分からない、しま模様の中身が見えます。切り口の形は、三角、六角、また三角。同じ四角い箱でも、切る向きで形が変わります。中身・層・工程を見せる紹介や、分解図に使えます。',
  recipe:[['切り方', '角と角を結ぶ線（対角線）を8等分し、その線に直角な面で切る。ちょうど真ん中の切り口が正六角形'], ['時間', '1周15秒。0.25〜2.8秒 端から順に離れる、2.3〜4.9秒 1枚ずつ65度回る（0.13秒ずつずらす）、8.3秒からもどり、10.6〜12.2秒 真ん中から順にくっつく'], ['素材', '外の皮は粗さ .86 の灰色＋細かい凹凸。切り口は粗さ .10 にみがいた、桃色・クリーム・さび色のしまと白い筋'], ['もようの作り方', '場所（x, y, z）から色を計算する。だから、切っても隣の板と模様がつながる'], ['台', '黒い鋼のレールに、太さ約4cm相当の真ちゅうの棒が8本。板は棒を軸に回る'], ['カメラ', '画角22度。閉じている間は少し上から、ひらくと正面の低い位置へ下がる']],
  reduce:'8枚がひらいて、切り口が全部こちらを向いた1枚で止めます。',
  prompt:`three.js で、石の立方体を輪切りにして中身を見せる、博物館の展示のような見本を作ってください。
・形：1辺1.84の立方体を、角と角を結ぶ線に直角な7枚の平面で切り、厚さの等しい8枚の板にする。凸の多角形を平面で切る計算で、面と切り口を作る。角は0.008だけ面取りする。
・模様：色は、もとの立方体の中の場所（x, y, z）からノイズで計算する。中心を外した点からの距離をゆがめて、桃色・クリーム・さび色のしまにし、白い細い筋を足す。画像は使わない。隣どうしの切り口で模様がつながること。
・素材：外の皮は粗さ .86、くすんだ灰色、細かい凹凸。切り口は粗さ .10 にみがく。
・台：黒い鋼の細長いレール。板は1枚ずつ真ちゅうの細い棒（粗さ .24、金属）で支え、棒はレールの上をすべる。立方体は角を下にして立つ。
・光：上に大きな白い四角い灯り、左右に細長い灯り、奥にあたたかい灯り。影の光は左上から1つ。背景は青みの灰色 #a9b9b8 の紙を、床から壁へ丸くつなぐ。
・動き：1周15秒。①0.25秒から、端の板が先に離れ、内側の板が続く（1枚1.7秒、ゆっくり動き出してゆっくり止まる）②2.3秒から左の板から順に0.13秒ずつずらして、棒を軸に65度回り、切り口をこちらへ向ける ③3.4秒間止めて見せる ④8.3秒から向きをもどし、10.6秒から真ん中の板から順に、加速してくっつく。
・間かくは、真ん中を広く、端をせまくする。六角の切り口がいちばんよく見えるように。
・カメラ：画角22度。閉じている時は少し上から、ひらいたら正面の低い位置へ下がって全体を入れる。
・スマホの幅では、レールを左の壁に立て、板を上下にならべる。動きを減らす設定では、全部がこちらを向いた1枚で止める。`,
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
    const { T, w, h } = S, nar = w < 600, say = caption(S, '#20302f'), N = 8, A = .92, D = new T.Vector3(1, 1, 1).normalize(), V = (x, y, z) => new T.Vector3(x, y, z);
    studio(S, ['#9fb0b1', '#4e5c5c'], [[0, 7, 1, 9, 5, '#ffffff', 5], [-7, 3, 4, 2, 8, '#fff4e2', 5.5], [6, 1.5, 7, 1.2, 6, '#ffffff', 6], [3, 3, -8, 10, 3, '#ffe2c4', 4]], .012, .8);
    sunAt(S, [-3.5, 9, 4.5], .55, 2.2, '#fff6ea', 5); const floor = sweep(S, '#a9b9b8', { pool:[0, 0, nar ? 16 : 11, nar ? .7 : .42], back:-6, r:6 });
    // 凸の立体を平面で切る。面ごとの頂点の輪（外から見て左回り）を持つ
    const cube = () => { const F = []; for (let k = 0; k < 3; k++) for (const s of [-1, 1]){ const u = (k + 1) % 3, v = (k + 2) % 3, L = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const q = [0, 0, 0]; q[k] = s * A; q[u] = a * A; q[v] = b * A; return V(...q); }); if (s < 0) L.reverse(); F.push({ L, n:V(k === 0 ? s : 0, k === 1 ? s : 0, k === 2 ? s : 0), cut:0 }); } return F; };
    const clip = (F, n, c) => { const out = [], rim = []; for (const f of F){ const L = []; for (let i = 0; i < f.L.length; i++){ const a = f.L[i], b = f.L[(i + 1) % f.L.length], da = a.dot(n) - c, db = b.dot(n) - c; if (da <= 1e-7) L.push(a); if (da * db < -1e-14){ const p = a.clone().lerp(b, da / (da - db)); L.push(p); rim.push(p); } else if (Math.abs(da) <= 1e-7) rim.push(a); } if (L.length > 2) out.push({ ...f, L }); }
      const U = []; for (const p of rim) if (!U.some(q => q.distanceTo(p) < 1e-5)) U.push(p); if (U.length > 2){ const m = U.reduce((a, b) => a.add(b), V(0, 0, 0)).divideScalar(U.length), x = U[0].clone().sub(m).normalize(), y = n.clone().cross(x); U.sort((p, q) => Math.atan2(p.clone().sub(m).dot(y), p.clone().sub(m).dot(x)) - Math.atan2(q.clone().sub(m).dot(y), q.clone().sub(m).dot(x))); out.push({ L:U, n:n.clone(), cut:1 }); } return out; };
    // 角を細く面取りした形にする
    const solid = (F, b) => { const P = [], NN = [], C = [], tri = (a, q, r, n, c) => { const m = q.clone().sub(a).cross(r.clone().sub(a)); if (m.dot(n) < 0) [q, r] = [r, q]; for (const p of [a, q, r]){ P.push(p.x, p.y, p.z); NN.push(n.x, n.y, n.z); C.push(c); } }, key = (p) => p.toArray().map(v => Math.round(v * 1e4)).join(), E = new Map(), W = new Map();
      for (const f of F){ const n = f.L.length, I = f.L.map((p, i) => { const e1 = p.clone().sub(f.L[(i + n - 1) % n]).normalize(), e2 = f.L[(i + 1) % n].clone().sub(p).normalize(), n1 = f.n.clone().cross(e1), n2 = f.n.clone().cross(e2), k = 1 + n1.dot(n2); return p.clone().addScaledVector(n1.add(n2), b / Math.max(k, .3)); });
        for (let i = 1; i < n - 1; i++) tri(I[0], I[i], I[i + 1], f.n, f.cut); f.L.forEach((p, i) => { const q = f.L[(i + 1) % n], k = [key(p), key(q)].sort().join('|'); if (!E.has(k)) E.set(k, []); E.get(k).push([key(p) < key(q) ? [I[i], I[(i + 1) % n]] : [I[(i + 1) % n], I[i]], f.n]); const kv = key(p); if (!W.has(kv)) W.set(kv, []); W.get(kv).push([I[i], f.n]); }); }
      for (const [, e] of E) if (e.length === 2){ const n = e[0][1].clone().add(e[1][1]).normalize(); tri(e[0][0][0], e[0][0][1], e[1][0][1], n, 1); tri(e[0][0][0], e[1][0][1], e[1][0][0], n, 1); }
      for (const [, v] of W) if (v.length > 2){ const n = v.reduce((a, q) => a.add(q[1]), V(0, 0, 0)).normalize(); for (let i = 1; i < v.length - 1; i++) tri(v[0][0], v[i][0], v[i + 1][0], n, 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(NN, 3)); g.setAttribute('cut', new T.Float32BufferAttribute(C, 1)); return g; };
    const U = { glow:{ value:0 } };
    const stone = hook(T, new T.MeshPhysicalMaterial({ color:'#fff', roughness:.5, clearcoat:.0 }), { U, vert:'attribute float cut; varying float vCut; varying vec3 vP;', move:'vCut = cut; vP = position;', frag:`varying float vCut; varying vec3 vP; uniform float glow;
      float h3(vec3 p){ p = fract(p * vec3(.3183099, .3678794, .2718282) + vec3(.1, .37, .71)); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      float f3(vec3 p){ return n3(p) * .5 + n3(p * 2.03 + 3.) * .25 + n3(p * 4.1 + 7.) * .125 + n3(p * 8.3) * .0625; }
      vec3 rock(vec3 p, out float vein){ vec3 q = p + 1.1 * vec3(f3(p * 1.1), f3(p * 1.1 + 9.), f3(p * 1.1 + 21.)); float d = length(q - vec3(1.7, .1, -.5)) * 3.1 + .35 * f3(p * 5.); float b = fract(d), k = floor(d), r = h3(vec3(k, 3., 7.));
        vec3 c1 = vec3(.86, .60, .47), c2 = vec3(.93, .84, .73), c3 = vec3(.52, .17, .10), c4 = vec3(.80, .40, .27); vec3 a = r < .3 ? c1 : r < .55 ? c2 : r < .75 ? c4 : c3; float r2 = h3(vec3(k + 1., 3., 7.)); vec3 e = r2 < .3 ? c1 : r2 < .55 ? c2 : r2 < .75 ? c4 : c3;
        vec3 c = mix(a, e, smoothstep(.55, 1., b)); c *= .9 + .2 * sin(d * 34.) * .5 + .12 * (f3(p * 9.) - .5); vein = smoothstep(.035, .0, abs(f3(p * 1.6 + 5.) - .47)); c = mix(c, vec3(.95, .92, .86), vein * .75); return c; }`,
      color:'float vein; vec3 rk = rock(vP, vein); float sp = f3(vP * 26.); float pit = f3(vP * 9.); vec3 skin = mix(vec3(.20, .20, .19), vec3(.34, .33, .30), smoothstep(.3, .62, pit)) * (.72 + .55 * sp); skin = mix(skin, skin * vec3(1.12, .98, .84), smoothstep(.4, .6, f3(vP * 1.7 + 4.))); diffuseColor.rgb = mix(skin, rk, vCut);', rough:'roughnessFactor = mix(.86, .1, vCut);', normal:'if (vCut < .5){ vec3 e = vec3(.012, 0., 0.); float b0 = f3(vP * 14.); vec3 gr = vec3(f3((vP + e.xyy) * 14.) - b0, f3((vP + e.yxy) * 14.) - b0, f3((vP + e.yyx) * 14.) - b0) / .012; normal = normalize(normal - (viewMatrix * vec4(gr, 0.)).xyz * .022); }', emit:'totalEmissiveRadiance += rk * rk * glow * vCut * vec3(1., .82, .62);' });
    // 台：黒っぽい鋼のレールと、板を1枚ずつ支える真ちゅうの細い棒
    const root = S.group(), slabs = [], lim = A * Math.sqrt(3), CY = 2.02, brass = S.mat('#c59a55', .24, 1), XO = [.87, 2.24, 3.2, 3.86], TH = 2 * lim / N;
    const base = S.box3(nar ? 7 : 9, .16, .62, S.mat('#2b2f30', .38, .75), .03, root); base.position.y = .08; const slot = S.box3(nar ? 6.8 : 8.8, .012, .07, S.mat('#0b0c0c', .8, 0), 0, root); slot.position.y = .162; slot.castShadow = false;
    const q0 = new T.Quaternion().setFromUnitVectors(D, V(1, 0, 0)), top = V(0, 1, 0).addScaledVector(D, -D.y).applyQuaternion(q0), q1 = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.atan2(top.z, top.y)).multiply(q0), pinG = new T.CylinderGeometry(.021, .021, CY - .16, 12), collar = new T.CylinderGeometry(.05, .062, .05, 20);
    for (let i = 0; i < N; i++){ let F = cube(); const a = lerp(-lim, lim, i / N), b = lerp(-lim, lim, (i + 1) / N); if (i < N - 1) F = clip(F, D, b); if (i > 0) F = clip(F, D.clone().negate(), -a); const g = solid(F, .008), p = new T.Group(), m = S.add(g, stone, p); m.quaternion.copy(q1); m.position.x = -(a + b) / 2; m.position.y = CY; const pin = S.add(pinG, brass, p); pin.position.y = .16 + (CY - .16) / 2; const co = S.add(collar, brass, p); co.position.y = .185; root.add(p); p.userData.x = (a + b) / 2; slabs.push(p); }
    const cam0 = S.cam.position.clone(), cam1 = nar ? V(0, 4.3, 14) : V(0, 2.5, 11.5), look = nar ? V(0, 4, 0) : V(0, 1.8, 0); if (nar){ root.rotation.z = -PI / 2; root.position.set(-1.72, 4, 0); S.cam.fov = 32; S.cam.setViewOffset(w, h, 0, -h * .055, w, h); cam0.set(1.4, 5.2, 13.4); S.cam.updateProjectionMatrix(); }  const LOOP = 15, E3 = ease.inOutCubic;
    S.frame = (dt, t) => { const u = mod(t, LOOP); let op = 0, turn = 0; slabs.forEach((p, i) => { const k = i - (N - 1) / 2, ord = (N / 2 - Math.abs(k) - .5) / (N / 2 - 1), a = .25 + ord * .8, b = 10.6 + (1 - ord) * .75;      // ひらくのは端から、とじるのは真ん中から
        const o = E3(inv(a, a + 1.7, u)) - ease.inQuad(inv(b, b + .85, u)), r = E3(inv(2.3 + i * .13, 4 + i * .13, u)) - E3(inv(8.3 + i * .13, 10 + i * .13, u)); op += o / N; turn += r / N; p.position.x = lerp(p.userData.x, Math.sign(k) * XO[Math.abs(k) - .5] * (nar ? .8 : 1), o); p.rotation.y = -r * 1.13; });
      U.glow.value = .02 + turn * .13; if (!nar) root.rotation.y = -.3 * (1 - op); S.cam.position.lerpVectors(cam0, cam1, op); S.cam.lookAt(look); floor.userData.U.blob.value.set(0, 0, 1.2 + 2.4 * op, nar ? 0 : .35);
      say(turn > .93 ? '切り口は、三角 → 六角 → 三角' : turn > .02 ? (u < 7 ? '1枚ずつ、こちらを向く' : '1枚ずつ、向きをもどす') : op > .985 ? '7か所で切った、8枚の板' : op > .01 ? (u < 7 ? '端から順に、すべって離れる' : '真ん中から順に、くっつく') : '角で立つ、石の立方体'); };
  }, { cam:[0, 3.7, 10.2], target:[0, 1.8, 0], fov:22, orbit:false, bg:'#a9b9b8', still:5.8, label:'灰色の石の立方体が8枚に分かれ、1枚ずつ向きを変えて、しま模様の切り口を見せる' }) });
/* ---------- 月と日の彫刻（木の積層） ---------- 高さごとに「正面の字の幅」×「横の字の幅」の四角を置く。光に当たる向きの字が、影になる */
items.push({ name:'月の彫刻：影は「日」、ななめに見ると「明」', en:'Two-Way Letter Sculpture', h:430, wide:true, tags:['3D', '木', '文字', '影', '見る向き'],
  desc:'木の板を42枚重ねた彫刻です。正面から見ると「月」、横から朝の光を当てると、壁に「日」の影が落ちます。ゆっくり回すと、ななめでは「日」と「月」がならんで<b>「明」</b>に。さらに回すと正面が「日」、月明かりの影が「月」になります。<b>形は1つも変わっていません</b>。変わるのは見る向きだけです。2つの意味を持つ名前の紹介や、展覧会の入り口、題字の動きに使えます。',
  recipe:[['形の作り方', '高さ2.4を42段に分ける。段ごとに「月のその高さの横幅」×「日のその高さの横幅」の四角い板を置く。どちらの字も、同じ高さに必ず線があることが条件'], ['壁', '光にもカメラにも45度の、1枚の大きな壁。鏡のように、横を向いた影を正面へ見せる'], ['時間', '1周14秒。1.8〜3.6秒 45度まで回る、3.6〜5.4秒 「明」で止まる、7.2秒で90度、9.6〜12.8秒 もどる'], ['光', '真横（水平）から1つ。朝 #ffb765 → 中間 #ffd9c0 → 月明かり #9dbcff。窓の大きさに切り取る。正面からは弱いやわらかい光'], ['素材', '木は粗さ .42＋うすいつや。段ごとに濃さを変え、段の境目を暗くして、重ねた板に見せる。壁は粗さ .95'], ['カメラ', '画角17度、15離れた正面。遠くから望遠で写すと、字の形がゆがまない']],
  reduce:'正面が「月」、影が「日」の1枚で止めます。',
  prompt:`three.js で、正面から見ると「月」、横から光を当てると壁の影が「日」、ななめ45度では「明」に見える、木の彫刻を作ってください。
・形：高さ2.4を42段に分ける。各段の高さで、「月」の線がある横の範囲（x）と、「日」の線がある横の範囲（z）を調べ、その組み合わせ全部に直方体を置く。「月」は左の足を外へ曲げ、右の足にはねを付ける。InstancedMesh で描く。
・素材：重ねた木の板。段ごとに #6d3a1c〜#c98a4e の間で濃さを変え、段の境目を細く暗くし、木目のノイズを足す。粗さ .42、うすいつやの層 .35。
・台：黒っぽい丸い台（半径1.25、高さ .34）。床はこげ茶。
・壁：彫刻の左うしろに、光にもカメラにも45度の、大きな土壁を1枚。影の字が、正面から見て正しい向きと形になる。
・光：右の真横から、水平な光を1つ。画面の外の板で窓の形に切り取る。影のふちは少しだけぼかす。正面からは、弱い大きなやわらかい光。壁の暗い所は、しっかり暗くする。
・動き：1周14秒。1.8秒で回り始め、3.6秒で45度。「明」で1.8秒止まる。7.2秒で90度になり、正面が「日」、影が「月」。2.4秒見せて、3.2秒かけてもどる。動き出しと止まりはゆっくり。
・光の色を、回る角度に合わせて朝の #ffb765 から、うすい桃色 #ffd9c0、月明かり #9dbcff へ変え、部屋も少し暗くする。
・カメラは動かさない。画角17度で15離れる。左に影、右に彫刻を並べる。左上に、いま何が見えるかを1行。
・スマホの幅では、彫刻と壁を近づけて2つとも入れる。動きを減らす設定では、「月」と「日」の影の1枚で止める。`,
  code:`// 段ごとに、2つの字の「線がある範囲」を掛け合わせる
for (let i = 0; i < 42; i++){
  const y = (i + .5) / 42 * 2.4;
  for (const [x0, x1] of moonAt(y))      // 正面の字「月」
    for (const [z0, z1] of sunAt(y))     // 横の字「日」
      addBox((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, 2.4 / 42, z1 - z0);
}
sun.position.set(10, 1.6, 0);            // 真横から水平に
wall.rotation.y = Math.PI / 4;           // 光にもカメラにも45度`,
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, say = caption(S, '#fff3df'), H = 2.4, N = 42, OX = nar ? 1.12 : 1.95, WX = nar ? -1.1 : -1.75;
    const env = studio(S, ['#6b6470', '#3a2c28'], [[3, 7, 4, 7, 5, '#ffe9d2', 2.2], [-6, 4, 6, 3, 5, '#aebbd6', 1.6], [1, 3, 10, 9, 6, '#ffe6cc', 5.5]], .04, .55);
    // 字の形：高さ y での、横の幅（左端, 右端）のならび
    const moon = (y) => { const k = y < 1 ? (1 - y) : 0, L = -.62 - .36 * k * k, b = (y > 2.12) || (y > 1.44 && y < 1.68) || (y > .8 && y < 1.04); if (b) return [[L, .76]]; const hook = y < .27 ? .76 - .3 - .3 * sm(0, .1, y) * (1 - .3 * sm(.1, .27, y)) : .46; return [[L, L + .31 - .1 * k * k], [hook, y < .05 ? .66 : .76]]; };
    const sun = (y) => (y < .27 || y > 2.12 || (y > 1.06 && y < 1.32)) ? [[-.72, .72]] : [[-.72, -.42], [.42, .72]];
    const B = []; for (let i = 0; i < N; i++){ const y = (i + .5) / N * H; for (const a of moon(y)) for (const b of sun(y)) B.push([(a[0] + a[1]) / 2, y, (b[0] + b[1]) / 2, a[1] - a[0], b[1] - b[0], i]); }
    const wood = hook(T, new T.MeshPhysicalMaterial({ color:'#fff', roughness:.42, clearcoat:.35, clearcoatRoughness:.3 }), { taps:32, vert:'varying vec3 vP; varying float vK;', move:'vP = (instanceMatrix * vec4(position, 1.)).xyz; vK = position.y;', frag:`varying vec3 vP; varying float vK;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }`,
      color:`float ly = floor(vP.y / ${(H / N).toFixed(5)}); vec2 g = mod(ly, 2.) < 1. ? vec2(vP.x * 1.6, vP.z * 26.) : vec2(vP.z * 1.6, vP.x * 26.); float gr = n2(g + ly * 7.3) * .6 + n2(g * vec2(2., 3.1) + ly) * .4; diffuseColor.rgb *= .72 + .5 * gr; diffuseColor.rgb *= mix(1., .35, smoothstep(.40, .5, abs(vK)));`, rough:'roughnessFactor += .2 * gr;' });
    const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), wood, B.length), M = new T.Matrix4(), q = new T.Quaternion(), R = rng(5), tone = Array.from({ length:N }, () => R()), c1 = new T.Color('#6d3a1c'), c2 = new T.Color('#c98a4e'), c = new T.Color(); B.forEach((b, i) => { M.compose(new T.Vector3(b[0], b[1], b[2]), q, new T.Vector3(b[3], H / N, b[4])); mesh.setMatrixAt(i, M); mesh.setColorAt(i, c.copy(c1).lerp(c2, b[5] % 2 ? .25 + .3 * tone[b[5]] : .6 + .4 * tone[b[5]])); }); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
    const PH = .34, grp = S.group(); grp.position.set(OX, PH, 0); grp.add(mesh); const pl = S.cyl(1.25, PH - .02, hook(T, new T.MeshStandardMaterial({ color:'#3b3532', roughness:.5 }), {}), 96); pl.position.set(OX, (PH - .02) / 2, 0);
    // 45度の壁と床。壁は、光から見ると鏡のように向きを変える
    const plaster = hook(T, new T.MeshStandardMaterial({ color:'#cdb79c', roughness:.95 }), { taps:32, vert:'varying vec3 vP;', move:'vP = position;', frag:'varying vec3 vP; float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }', color:'{ float a = n2(vP.xy * vec2(1.2, 3.)) * .5 + n2(vP.xy * vec2(5., 11.)) * .3 + n2(vP.xy * 60.) * .2; diffuseColor.rgb *= .9 + .2 * a; }', ao:'{ float zz = abs(vP.x) * .7071; reflectedLight.directDiffuse *= step(zz, 6.8) * step(vP.y, -3.2); float vg = smoothstep(9., 1., length(vec2(vP.x + 1., (vP.y + 6.2) * 1.4))); reflectedLight.indirectDiffuse *= .2 + .34 * vg; reflectedLight.indirectSpecular *= .3; reflectedLight.directSpecular *= 0.; }' });
    const wall = new T.Mesh(new T.PlaneGeometry(40, 16), plaster); wall.rotation.y = PI / 4; wall.position.set(WX, 8, 0); wall.receiveShadow = true; S.scene.add(wall);
    const floor = new T.Mesh(new T.PlaneGeometry(60, 60), hook(T, new T.MeshStandardMaterial({ color:'#6e5a4a', roughness:.55 }), { vert:'varying vec3 vWp;', move:'vWp = vec3(position.x, 0., -position.y);', frag:'varying vec3 vWp;', ao:`{ float d = length(vWp.xz - vec2(${OX.toFixed(3)}, 0.)); float k = 1. - .75 * smoothstep(1.9, 1.2, d); float e = abs((vWp.x - ${WX.toFixed(3)}) + vWp.z) * .7071; k *= .45 + .55 * smoothstep(0., 1.3, e); reflectedLight.indirectDiffuse *= k; reflectedLight.indirectSpecular *= k; }` })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; S.scene.add(floor);
    // 真横からの光。窓の大きさに切り取る
    const s = S.sun; s.position.set(OX + 11, 1.62, 0); s.target.position.set(OX, 1.62, 0); s.shadow.radius = .05; Object.assign(s.shadow.camera, { left:-7, right:7, top:3.6, bottom:-3.6, near:1, far:24 }); s.shadow.bias = -.0008; s.shadow.normalBias = .02;
    const gob = new T.MeshBasicMaterial({ color:0 }), GX = OX + 8, WW = nar ? 1.5 : 1.75, bar = (y, z, a, b) => { const m = new T.Mesh(new T.BoxGeometry(.1, a, b), gob); m.position.set(GX, y, z); m.castShadow = true; S.scene.add(m); }; bar(6.3, 0, 6, 18); bar(0, WW + 4, 14, 8); bar(0, -WW - 4, 14, 8);
    if (nar) S.cam.setViewOffset(w, h, 0, -h * .1, w, h);
    const day = new T.Color('#ffb765'), mid = new T.Color('#ffd9c0'), ngt = new T.Color('#9dbcff'), LOOP = 14, way = [[0, 0], [1.8, 0], [3.6, .5, ease.inOutCubic], [5.4, .5], [7.2, 1, ease.inOutCubic], [9.6, 1], [12.8, 0, ease.inOutCubic], [LOOP, 0]];
    S.frame = (dt, t) => { const u = mod(t, LOOP), r = track(way, u); grp.rotation.y = r * PI / 2; r < .5 ? s.color.copy(day).lerp(mid, sm(0, .5, r)) : s.color.copy(mid).lerp(ngt, sm(.5, 1, r)); s.intensity = lerp(4.2, 3.4, r); S.scene.environmentIntensity = lerp(.9, .5, sm(.3, 1, r));
      say(r < .01 ? '正面は「月」、影は「日」。朝の光' : r > .99 ? '正面は「日」、影は「月」。月明かり' : Math.abs(r - .5) < .06 ? 'ななめでは「日」と「月」で「明」' : '同じ木の塊を、ゆっくり回す'); };
  }, { cam:[0, 1.75, 15], target:[0, 1.62, 0], fov:17, fit:1.38, bg:'#5b4a40', still:1, orbit:false, label:'木を重ねた「月」の形の彫刻に横から光が当たり、壁に「日」の形の影が落ちる' }) });
TABS.push({ id:'form', label:'形の変化', icon:'◩',
  intro:'形そのものが、別の形へ移っていく動きです。',
  sections:[ { title:'形の変化', layout:'cards lg', items } ] });
})();

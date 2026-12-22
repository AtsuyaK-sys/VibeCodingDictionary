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
    sunAt(S, [-5, 8, 5], .5, 2.6, '#fff1dc', 4); const floor = sweep(S, '#c9b8a3', { pool:[-.5, .5, 7, .3], back:-7 });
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
      if (Math.abs(s - was) > 1e-4){ dir = s < was ? 1 : -1; was = s; } const go = s * dir;      // dir 1：赤から青磁へ、-1：青磁から赤へ。go は、これから半分へ向かう時が正
      say(A < .12 ? 'ちょうど半分。赤と青磁が、同じだけ外にいる' : A > 3.7 ? (s > 0 ? '外は赤い球。青磁の色は、中にかくれている' : '穴も折り目も作らずに、青磁の球へ裏返った') : A > 1.6 ? (go > 0 ? '球がへこんで、口がひらく' : dir > 0 ? '口がとじて、青磁の球になる' : '口がとじて、赤い球へもどる') : go > 0 ? (dir > 0 ? '中の青磁が、赤い面をすりぬけて外へ' : '中の赤が、青磁の面をすりぬけて外へ') : dir > 0 ? '赤が、内がわへしまわれていく' : '青磁が、内がわへしまわれていく'); };
  }, { cam:[0, 3.7, 8.6], target:[0, 1.3, 0], fov:23, env:1, orbit:true, bg:'#c9b8a3', still:6.4, label:'赤い陶器の球が、上からへこみ、面どうしをすりぬけて、中の青磁の色を外に出して裏返る' });
    MX.panel(el, [['x', '裏返し', 0, 100, 1, 0, v => v + '%']], (q) => { want = q.x / 100; man = now; }); inp = el.querySelector('.mx-ctl input'); return off; } });
TABS.push({ id:'form', label:'形の変化', icon:'◩',
  intro:'形そのものが、別の形へ移っていく動きです。',
  sections:[ { title:'形の変化', layout:'cards lg', items } ] });
})();

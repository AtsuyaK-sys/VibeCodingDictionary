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
items.push({ name:'球の裏返し：穴をあけずに、中の色が外へ出る', en:'Sphere Eversion', h:440, wide:true, tags:['3D', '陶器', '数式の形', '裏返す'],
  desc:'外が赤、中が青磁色の、陶器のような球。<b>穴も、とがった折り目も作らずに、内と外を入れかえます</b>。決まりは1つだけで、面どうしは、すりぬけてもよい。上がへこんで口がひらき、ちょうど半分の所では、赤と青磁が同じだけ外に出ています。つまみで行ったり来たりできます。「内と外」「前の姿と次の姿」を入れかえる場面や、ブランドの形が生まれ変わる映像に使えます。',
  recipe:[['時間', '1周24秒。0.5〜6.2秒 半分まで、6.2〜7秒 半分で止まる、11.6秒で裏返りきる。12.8秒から同じ道をもどる'], ['素材', '粗さ .36 の色の上に、粗さ .06 のつやの層（clearcoat 1）を1枚。外 赤、内 青磁色。12本の細い線を彫って、面のねじれを見せる'], ['光', '左上に大きな四角い灯り（あたたかい白）、右に細長い灯り（青白）、上と奥に1枚ずつ。影の光は左上から1つ'], ['カメラ', '画角23度、少し上から見下ろす。広がりの少ないレンズで、大きな置き物のように見せる'], ['向き', '半分に近づくほど、口をカメラへ53度かたむける'], ['背景', '砂色の紙 #c9b8a3 を床から奥の壁へ丸くつなぎ、球のまわりだけ明るくする']],
  reduce:'赤と青磁が同じだけ外に出ている、ちょうど半分の1枚で止めます。',
  prompt:`three.js で、球が「穴も折り目も作らずに」裏返る見本を作ってください。外は深い赤、内は青磁色の、うわぐすりをかけた陶器のような素材です。
・形：面どうしがすりぬけるのは許す。Bednorz & Bednorz「Analytic sphere eversion using ruled surfaces」（arXiv 1711.10466）の n=2 の式を使い、経度 φ・緯度 θ から点の場所を頂点シェーダーで計算する。段階は「球 → ひねりをほどく → 口がひらく → 半分 → 逆順」。法線は、少しずらした2点との差から作る。影の地図にも同じ式を使う。
・大きさと中心は段階ごとに変わるので、粗い点で先に測った表を作り、いつも同じ大きさに見えるようにし、床にちょうど触れるように直す。大きさは、いちばん遠い点だけで決めると、へこんだ時に急に小さく見えるので、点の距離の平均を7割、いちばん遠い点を3割で混ぜて決める。
・面の交わる線：赤い面を描き、次に青磁の面を、カメラへ .007 だけ近づけた暗い色で（奥行きは書きこまずに）描き、最後に青磁の面を描く。すりぬける所に、細い暗い線が残る。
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
    const { T, w, h } = S, nar = w < 600, say = caption(S, '#1d1510');
    studio(S, ['#8f8378', '#4a3a30'], [[-6, 5, 3, 5, 7, '#fff6e8', 9], [7, 3, 1, 2, 7, '#dfe9f2', 5], [0, 8, -3, 8, 3, '#ffffff', 4], [2, 2, -8, 9, 1.2, '#ffe9d0', 3]], .015, .75);
    sunAt(S, [-5, 8, 5], .5, 2.6, '#fff1dc', 4); const floor = sweep(S, '#c9b8a3', { pool:[-.5, .5, nar ? 9 : 7, nar ? .62 : .3], back:-7 });
    const U = { t0:{ value:0 }, q0:{ value:0 }, xi0:{ value:1 }, al0:{ value:1 }, be0:{ value:.04 }, la0:{ value:1 }, sc:{ value:1 }, ctr:{ value:new T.Vector3() } };
    const NU = nar ? 200 : 280, NV = nar ? 140 : 180, g = new T.PlaneGeometry(1, 1, NU, NV), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, g.attributes.uv.getX(i) * TAU, (g.attributes.uv.getY(i) - .5) * (PI - .004), 0);
    const move = `float F = position.x, H = position.y, E = .012; vec3 a0 = ev(F, H), a1 = ev(F + E, H), a2 = ev(F, H + (H > 0. ? -E : E)); vec3 nn = cross(a1 - a0, a2 - a0) * (H > 0. ? -1. : 1.); objectNormal = normalize(nn + 1e-9 * a0); transformed = (a0 - ctr) * sc; vUVv = position.xy; vAo = length(transformed);`;
    const o = { U, vert:'varying vec2 vUVv; varying float vAo; uniform float sc; uniform vec3 ctr;' + EVERT, move };
    const glaze = (side, c) => hook(T, new T.MeshPhysicalMaterial({ color:'#fff', roughness:.36, clearcoat:1, clearcoatRoughness:.06, side, shadowSide:T.DoubleSide }), { ...o, frag:'varying vec2 vUVv; varying float vAo;', color:`
      float lx = abs(fract(vUVv.x / 6.2831853 * 12. + .5) - .5), lw = fwidth(vUVv.x) * 1.9098593; float ln = 1. - smoothstep(.012 + lw * .2, .012 + lw * 1.2, lx); ln *= smoothstep(1.5, 1.3, abs(vUVv.y));
      vec3 cc = ${c}; diffuseColor.rgb = mix(cc, cc * .38, ln);`, ao:'{ float k = smoothstep(.1, 1., vAo); k = mix(.16, 1., k); reflectedLight.indirectDiffuse *= k; reflectedLight.indirectSpecular *= mix(k, 1., .3); }' });
    // 赤い面と青磁の面が交わる線：青磁の面を、少しだけ手前に、暗い色で先に描く。赤い面のすぐ後ろに青磁がある所だけ、細い影が残る
    const m = glaze(T.FrontSide, 'vec3(.50, .035, .015)'), m2 = glaze(T.BackSide, 'vec3(.40, .60, .52)');
    const ink = new T.MeshBasicMaterial({ color:'#4a0b05', side:T.BackSide, depthWrite:false }); ink.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + o.vert).replace('#include <begin_vertex>', 'vec3 objectNormal; vec3 transformed;' + move).replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 q = projectionMatrix * vec4(mvPosition.xy, mvPosition.z + .007, 1.); gl_Position.z = q.z / q.w * gl_Position.w; }'); }; ink.customProgramCacheKey = () => 'mx-d-form-ink';
    const mesh = S.add(g, m); mesh.frustumCulled = false; [ink, m2].forEach((q, i) => { const c = S.add(g, q, mesh); c.frustumCulled = false; c.castShadow = false; c.renderOrder = i + 1; }); depthOf(T, mesh, o); const grp = S.group(), tilt = S.group(grp); tilt.add(mesh);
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
      U.t0.value = v.t; U.q0.value = v.q; U.xi0.value = v.xi; U.al0.value = v.al; U.be0.value = v.be; U.la0.value = v.la; U.ctr.value.set(b[0], b[1], b[2]); const R = 1.42 - .05 * sm(4, 2.5, A), k = R / b[3]; U.sc.value = k; 
      const up = s < 0 ? 1 : -1; tilt.rotation.x = -PI / 2 + .5 * sm(4, 2.6, A) + .42 * sm(2.2, .6, A); mesh.rotation.z = -.5 + t * .1; grp.updateMatrixWorld(true);
      let lo = 9; for (let i = 0; i < 28; i++) for (let j = 0; j <= 14; j++){ const a = ev(v, i / 28 * TAU, (j / 14 - .5) * (PI - .02)); v3.set((a[0] - b[0]) * k, (a[1] - b[1]) * k, (a[2] - b[2]) * k).applyMatrix4(mesh.matrixWorld); lo = Math.min(lo, v3.y - grp.position.y); } grp.position.y = -lo;
      floor.userData.U.blob.value.set(0, 0, 1.1, .62);
      const s2 = t - man > 7 ? track(way, mod(t + .03, LOOP)) : 2 * s - was; if (Math.abs(s2 - s) > 1e-4) dir = s2 < s ? 1 : -1; was = s; const go = s * dir;      // dir 1：赤から青磁へ、-1：青磁から赤へ。go は、これから半分へ向かう時が正
      say(A < .12 ? 'ちょうど半分。赤と青磁が、同じだけ外にいる' : A > 3.7 ? (s > 0 ? '外は赤い球。青磁の色は、中にかくれている' : '穴も折り目も作らずに、青磁の球へ裏返った') : A > 1.6 ? (go > 0 ? '球がへこんで、口がひらく' : dir > 0 ? '口がとじて、青磁の球になる' : '口がとじて、赤い球へもどる') : go > 0 ? (dir > 0 ? '中の青磁が、赤い面をすりぬけて外へ' : '中の赤が、青磁の面をすりぬけて外へ') : dir > 0 ? '赤が、内がわへしまわれていく' : '青磁が、内がわへしまわれていく'); };
  }, { cam:[0, 3.7, 8.6], target:[0, 1.3, 0], fov:23, env:1, orbit:true, bg:'#c9b8a3', still:6.4, label:'赤い陶器の球が、上からへこみ、面どうしをすりぬけて、中の青磁の色を外に出して裏返る' });
    MX.panel(el, [['x', '裏返し', 0, 100, 1, 0, v => v + '%']], (q) => { want = q.x / 100; man = now; }); inp = el.querySelector('.mx-ctl input'); return off; } });
/* ---------- 立方体の輪切り（石） ---------- 対角線に直角な7枚の面で切る。切り口は三角 → 六角 → 三角 */
items.push({ name:'石の立方体の輪切り：三角が六角になり、また三角にもどる', en:'Sliced Cube', h:380, wide:true, tags:['3D', '石', '断面', '分解して見せる'],
  desc:'ざらざらした石の立方体を、<b>角から角へ向かう線に直角</b>に、7か所で切りました。離れた8つは1枚ずつ向きを変え、みがいた切り口を手前に見せて立ちます。切り口は小さい三角から大きな三角、真ん中では正六角形になり、その先はまた三角へもどります。同じ箱でも、切る向きで形が変わります。中身・層・素材のよさを見せる紹介や、分解図に使えます。',
  recipe:[['切る位置', '角から角までを3とした時の .62、.97、1.27、1.5、1.73、2.03、2.38。1までと2からは三角、その間は六角、1.5が正六角形'], ['見せる面', '三角の板は、細いほうの切り口を手前に向ける。まわりに石の皮がはみ出して、厚みが見える。六角の2枚は、どちらも1.5の切り口'], ['ならべ方', '六角の2枚をいちばん手前に、三角はその横と、後ろの段に。スマホでは2列4段。両はしの2つは立方体の角で、皮の面を下にして置く'], ['時間', '1周15秒。0.3〜1.7秒 線にそって離れる、1.6〜4.1秒 端から順に立つ、約5秒見せる、9.2〜12.9秒 同じ道を逆にもどって合わさる'], ['すりぬけない道', '板ごとに、出る時刻（0〜.95秒おくれ）、持ち上げ、手前への逃げを変える。先に少し離れてから、向きを変える'], ['みがいた石', 'しまを、奥へ4段かさねて計算する。白いしまは光を止め、青いしまは奥のしまを透かす。真ん中は水晶のつぶ、ふちは茶色の皮と小さな欠け'], ['映り込み', '見る人の後ろに大きな窓があるとして、切り口に映る位置を面の向きから計算する。窓は1周かけて、ゆっくり横切る'], ['光と背景', '灰紫の石の台と壁 #5b5563。左の窓から入る日ざしが、桟（さん）の影といっしょに落ちる'], ['カメラ', '画角34度。はじめは立方体の近く、ひらくのに合わせて少し引き、見せる間は横へゆっくり動く']],
  reduce:'8つがならんで立ち、切り口が全部見える1枚で止めます。',
  prompt:`three.js で、石の立方体を輪切りにして、みがいた切り口を見せる見本を作ってください。鉱物の展示室で撮った写真のような絵にします。
・形：1辺1.84の立方体を、角と角を結ぶ線（対角線）に直角な7枚の平面で切る。角から角までを3とした時の位置は .62、.97、1.27、1.5、1.73、2.03、2.38。凸の多角形を平面で切る計算で、面と切り口を作る。ふちは .013 だけ面取りする。
・見せる面：左から順に、三角（.62の角）、三角（.62）、大きな三角（.97）、正六角形（1.5）、正六角形（1.5）、大きな三角、三角、三角。三角の板は、細いほうの切り口を手前にして、まわりに石の皮と厚みが見えるようにする。
・置き方：低い石の段を2段。六角の2枚をいちばん手前に、大きな三角をその両横に、小さい三角を後ろの段に、両はしの角は手前に寝かせる。全体をゆるい弧にして、画面いっぱいに大きく写す。板は小さな真ちゅうの台座で受ける。
・切り口の模様：もとの立方体の中の場所からノイズで計算し、中心のまわりに、紺・青・水色・白のめのうのしまを作る。目の向きにそって奥へ4段しらべ、白いしまは光を止め、青いしまは奥を透かすように重ねる。真ん中は水晶のつぶ、外のふちは茶色の皮。ふちに小さな欠けを入れる。画像は使わない。
・つや：見る人の後ろの大きな窓を、面の向きから反射を計算して映す。桟（さん）の影まで見えること。窓の位置をゆっくり動かし、映り込みが切り口を横切るようにする。これが無いと、模様を貼った紙に見える。
・外の皮：黄土色と灰色のざらざらした石。粗さ .88、細かい凹凸。
・光：左の手前から、窓を通った日ざし1つ。桟の影が、台・壁・石に同じ形で落ちる。板の下には、短く濃い影を足す。壁は暗い灰紫 #5b5563。
・動き：1周15秒。①台に置いた立方体が、対角線にそって同じ間かくで離れる ②端から順に動き、先に少し離れてから向きを変えて、台座に立つ。板どうしがすりぬけないように、出る時刻・持ち上げ・手前への逃げを1枚ずつ変える ③約5秒、カメラを少しだけ横へ動かして見せる ④真ん中から順に、同じ道を逆にもどり、立方体に合わさる。
・スマホの幅では、4段の階段に左右2列で置く。上から、角・三角・大きな三角・六角。動きを減らす設定では、全部が立った1枚で止める。`,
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
    const SUN = [-5.2, 7.2, 8.4], WIN = { slide:{ value:0 }, sunL:{ value:V(...SUN).normalize() } }, PANE = `uniform float slide; uniform vec3 sunL;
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
    const stone = hook(T, new T.MeshPhysicalMaterial({ color:'#fff', roughness:.5 }), { U:WIN, taps:14, vert:'attribute float cut; varying float vCut; varying vec3 vP, vO, vWp;', move:'vCut = cut; vP = position; vO = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; vWp = (modelMatrix * vec4(position, 1.)).xyz;', frag:`varying float vCut; varying vec3 vP, vO, vWp; float chip, crys; ${PANE}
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
      ao:'reflectedLight.directDiffuse *= .06 + .94 * lit(vWp);',
      // 映り込み：見る人の後ろの窓を、面の向きから計算する
      out:`if (vCut > .5){ vec3 Nw = inverseTransformDirection(normal, viewMatrix); Nw = normalize(Nw + .006 * vec3(sin(vP.y * 7. + vP.x * 4.), sin(vP.x * 6. - vP.z * 5.), 0.)); vec3 Iw = normalize(vWp - cameraPosition), Rw = reflect(Iw, Nw); if (Rw.z > .05){ vec2 q = (vWp + Rw * (13. - vWp.z) / Rw.z).xy; q.x = mod(q.x - slide * 3.6 + 5., 10.) - 5.; q.y -= 2.6; q.x -= q.y * .16; float f = .05 + .95 * pow(1. - max(dot(-Iw, Nw), 0.), 5.); outgoingLight += vec3(1., .95, .86) * pane(q / vec2(2.5, 3.4), .02) * f * 2.7 * (1. - chip) * (1. - .6 * crys); } }` });
    // 台：明るい石灰岩。パソコン幅は丸い台、スマホは3段（＋いちばん上）の階段。板を受ける真ちゅうの台座が、先に待っている
    const FOOT = Array.from({ length:N }, () => new T.Vector4()), lime = hook(T, new T.MeshStandardMaterial({ color:'#6a6170', roughness:.7 }), { U:{ ...WIN, foot:{ value:FOOT } }, vert:'varying vec3 vWp;', move:'vWp = (modelMatrix * vec4(position, 1.)).xyz;', frag:'varying vec3 vWp; uniform vec4 foot[8];' + PANE + 'float gh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }', color:'{ vec3 p = vWp * 34. + vec3(.31, .43, .27); float a = gh(floor(p.xz + p.y)), b = gh(floor(p.xz * .37 + p.y * .37 + 7.)); diffuseColor.rgb *= .93 + .07 * a + .05 * b; }', ao:sunIn + ' { float k = 1.; for (int i = 0; i < 8; i++){ vec3 f = (vWp - foot[i].xyz) * vec3(.85, 1.6, 2.1); k *= 1. - foot[i].w * exp(-dot(f, f)); } reflectedLight.indirectDiffuse *= k; reflectedLight.directDiffuse *= mix(1., k, .75); }' }), brass = S.mat('#c39a58', .26, 1);
    const root = S.group(), slabs = [], ST = 2.5, UPY = nar ? 0 : .55, add = (g, m, x, y, z) => { const q = S.add(g, m, root); q.position.set(x, y, z); q.receiveShadow = true; return q; };
    if (nar) for (let k = 0; k < 4; k++) add(new T.BoxGeometry(12, ST * k + .4, 3), lime, 0, (ST * k + .4) / 2 - .4, (k ? 1.75 - k * 1.5 : 1.75) - 1.5 + (k ? 0 : .6)); else { add(new T.BoxGeometry(60, UPY, 7), lime, 0, UPY / 2, -.45); add(new T.BoxGeometry(60, 1.5, 5), lime, 0, UPY + .75, -2.85); }
    // 1枚ずつの、切り口の向き（s）、上（up）、置き場所
    const SPOT = nar ? [[-1.0, 3], [-1.42, 2], [-1.42, 1], [-1.4, 0], [1.4, 0], [1.42, 1], [1.42, 2], [1.0, 3]].map(([x, k]) => [x, ST * k, k === 3 ? -3.35 : k ? 1.1 - k * 1.5 : 1.15, x * -.05]) : [[-5.42, 1.0, .45], [-5.85, -1.0, .26], [-3.72, 1.2, .2], [-1.31, 1.95, .07]].flatMap(p => [p]).concat([[1.31, 1.95, -.07], [3.72, 1.2, -.2], [5.85, -1.0, -.26], [5.42, 1.0, -.45]]).map(([x, z, r]) => [x, UPY + (z < -.9 ? 1.5 : 0), z, r]);
    const FACE = [1, -1, -1, 1, -1, 1, 1, -1], qc = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), PI / 4 + (nar ? -.12 : -.2)), C0 = nar ? V(0, A, 1.0) : V(0, UPY + A, .9), v3 = V(0, 0, 0), M4 = new T.Matrix4();
    for (let i = 0; i < N; i++){ let F = cube(); const a = at(CUT[i]), b = at(CUT[i + 1]); if (i < N - 1) F = clip(F, D, b); if (i > 0) F = clip(F, D.clone().negate(), -a); const g = solid(F, .013), p = new T.Group(), m = S.add(g, stone, p); root.add(p); const mid = D.clone().multiplyScalar((a + b) / 2); m.position.copy(mid).negate();
      const ex = V(i < N / 2 ? 1 : -1, 0, 0), n = D.clone().multiplyScalar(FACE[i]), end = i === 0 || i === N - 1; let Y, Z; if (end){ Y = ex; Z = n.clone().addScaledVector(Y, -n.dot(Y)).normalize(); } else { Z = n; Y = ex.clone().addScaledVector(Z, -ex.dot(Z)).normalize(); }
      const X = Y.clone().cross(Z), q1 = new T.Quaternion().setFromRotationMatrix(M4.makeBasis(X, Y, Z)).invert(), [x, y, z, r] = SPOT[i]; q1.premultiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), r));
      const P = g.attributes.position; let lo = 9; for (let k = 0; k < P.count; k++) lo = Math.min(lo, v3.fromBufferAttribute(P, k).sub(mid).applyQuaternion(q1).y); const lift = 0; let st = null; if (!end){ st = S.box3(.8, .2, .3, brass, .02, root); st.position.set(x, y, z); st.rotation.y = r; }
      slabs.push({ p, q1, st, y0:y, mid:mid.clone().applyQuaternion(qc), to:V(x, y - lo + lift, z) }); }
    const axis = D.clone().applyQuaternion(qc), cam0 = nar ? V(.5, 2.6, 9.4) : V(-.4, 2.5, 7.6), look0 = nar ? V(0, 1.5, .8) : V(0, 1.55, .6), cam1 = nar ? V(0, 5.6, 17.2) : V(0, 2.8, 9.6), look1 = nar ? V(0, 4.3, 0) : V(0, 1.95, 0), look = V(0, 0, 0); S.cam.fov = 34; S.cam.updateProjectionMatrix(); const LOOP = 15, E3 = ease.inOutCubic;
    // 板どうしがすりぬけないように、出る時刻（d）、持ち上げ（y）、手前への逃げ（z）、向きを変える区間（r）を1枚ずつ決めた道すじ。もどりは同じ道を逆にたどる
    const WAY = nar ? { d:[.12, .7, .61, .75, .8, .95, .7, .44], y:[.08, 0, .06, 1.16, .31, .02, .04, 0], z:[-.8, -.43, 1.7, 2.8, .02, .01, -.06, .17], r:[.46, 1] } : { d:[.1, .46, .57, .82, .95, .65, .51, .06], y:[.21, 0, .42, .04, 0, .02, 0, 0], z:[.02, .01, 0, -.03, .03, -.07, .05, .09], r:[.24, .82] };
    S.frame = (dt, t) => { const u = mod(t, LOOP), open = E3(inv(.3, 1.7, u)) - E3(inv(11.6, 12.9, u)); let go = 0; slabs.forEach((q, i) => { const d = WAY.d[i], s = inv(1.55 + d, 3.15 + d, u) - inv(10.15 - d, 11.75 - d, u), g = E3(s), r = E3(inv(WAY.r[0], WAY.r[1], s)); go += g / N;
        v3.copy(C0).add(q.mid).addScaledVector(axis, i * (nar ? .19 : .26) * open); if (nar) v3.x -= axis.x * .72 * open; q.p.position.lerpVectors(v3, q.to, g); q.p.position.y += Math.sin(g * PI) * WAY.y[i]; q.p.position.z += Math.sin(g * PI) * WAY.z[i]; q.p.quaternion.slerpQuaternions(qc, q.q1, r); FOOT[i].set(q.p.position.x, g > .5 ? q.y0 : C0.y - A, q.p.position.z, g > .5 ? .8 * sm(.8, 1, g) : .28 * (1 - open)); if (q.st) q.st.position.y = q.y0 - .11 + .18 * sm(.1, .6, g); });
      const c = E3(inv(nar ? .4 : .7, nar ? 2.8 : 3.1, u)) - E3(inv(9.9, 12.3, u)); WIN.slide.value = lerp(-1, 1, inv(0, LOOP, u)) * 2.1; S.cam.position.lerpVectors(cam0, cam1, c); S.cam.position.x += (nar ? .5 : .55) * Math.sin((u - 6.4) * .32) * c; S.cam.lookAt(look.lerpVectors(look0, look1, c));
      say(go > .985 ? (nar ? '切り口は三角、六角、三角' : '切り口は、三角から六角になり、また三角へ') : go > .02 ? (u < 7 ? '1枚ずつ、切り口を見せて立つ' : '1枚ずつ、もとの場所へもどる') : open > .02 ? (u < 7 ? '角から角への線にそって、離れる' : 'もとの立方体に、合わさる') : 'ざらざらした、石の立方体'); };
  }, { cam:[0, 2.5, 7.6], target:[0, 1.5, 0], fov:34, orbit:false, bg:'#5b5563', still:6.4, label:'ざらざらした石の立方体が8つに分かれ、1枚ずつ向きを変えて立ち、みがかれた青いしま模様の、三角と六角の切り口を見せる' }) });
/* ---------- 月と日の彫刻（木の積層） ---------- 高さごとに「正面の字の幅」×「横の字の幅」の四角を置く。光に当たる向きの字が、影になる */
items.push({ name:'月の彫刻：影は「日」、ななめに見ると「明」', en:'Two-Way Letter Sculpture', h:430, wide:true, tags:['3D', '木', '文字', '影', '見る向き'],
  desc:'木の板を42枚重ねた彫刻です。正面から見ると「月」、横から朝の光を当てると、壁に「日」の影が落ちます。ゆっくり回すと、ななめでは、白くぬった2つの面がならんで<b>「明」</b>に。さらに回すと正面が「日」、月明かりの影が「月」になります。<b>形は1つも変わっていません</b>。変わるのは見る向きだけです。2つの意味を持つ名前の紹介や、展覧会の入り口、題字の動きに使えます。',
  recipe:[['形の作り方', '高さ2.4を42段に分ける。段ごとに「月のその高さの横幅」×「日のその高さの横幅」の四角い板を置く。どちらの字も、同じ高さに必ず線があることが条件'], ['壁', '光にもカメラにも45度の、1枚の大きな壁。鏡のように、横を向いた影を正面へ見せる'], ['時間', '1周14秒。1.8〜3.6秒 ななめ（カメラから見て45度）まで回る、3.6〜5.6秒 「明」で止まる、7.4秒で90度、9.6〜12.8秒 もどる'], ['ぬり分け', '外側の2つの面（月の面と日の面）だけを白くぬり、ほかは木のまま。2つの面が出会う角は .13 ずつぬり残して、字と字のすき間にする'], ['光', '真横（水平）から1つ。朝 #ffb765 → 中間 #ffd9c0 → 月明かり #9dbcff。窓の大きさに切り取る。「明」の間は横の光を消し、正面のやわらかい光で白い面だけを見せる（この間の影は、字にならないため）'], ['素材', '木は粗さ .42＋うすいつや。段ごとに濃さを変え、段の境目を暗くして、重ねた板に見せる。壁は粗さ .95'], ['カメラ', '画角17度、15離れた正面。遠くから望遠で写すと、字の形がゆがまない']],
  reduce:'正面が「月」、影が「日」の1枚で止めます。',
  prompt:`three.js で、正面から見ると「月」、横から光を当てると壁の影が「日」、ななめ45度では「明」に見える、木の彫刻を作ってください。
・形：高さ2.4を42段に分ける。各段の高さで、「月」の線がある横の範囲（x）と、「日」の線がある横の範囲（z）を調べ、その組み合わせ全部に直方体を置く。「月」は左の足は、手前のうすい層（z が .59〜.72）だけを外へ曲げ、その奥はまっすぐにする（ななめから見た「日」の面を、平らに保つため）。右の足にはねを付ける。InstancedMesh で描く。
・素材：重ねた木の板。段ごとに #6d3a1c〜#c98a4e の間で濃さを変え、段の境目を細く暗くし、木目のノイズを足す。粗さ .42、うすいつやの層 .35。
・ぬり分け（いちばん大事）：外側の「月」の面と「日」の面だけを、生成り色 #e6d6b8 にぬる。ほかの面と、窓の中に見える内側は、暗い木のまま。2つの面が出会う角は、両方とも .13 の幅だけぬらずに残し、ななめから見た時の、字と字のすき間にする。
・台：黒っぽい丸い台（半径1.25、高さ .34）。台は影を落とさない（字の下の横棒に見えて、「日」が「旦」と読めるため）。床はこげ茶。
・壁：彫刻の左うしろに、光にもカメラにも45度の、大きな土壁を1枚。影の字が、正面から見て正しい向きと形になる。
・光：右の真横から、水平な光を1つ。画面の外の板で窓の形に切り取る。影のふちは少しだけぼかす。正面からは、弱い大きなやわらかい光。壁の暗い所は、しっかり暗くする。
・動き：1周14秒。1.8秒で回り始め、3.6秒で、カメラから見て左右の面が同じ幅に見える角度（彫刻が右へずれているぶん、45度より少し手前）。「明」で2秒止まる。7.4秒で90度になり、正面が「日」、影が「月」。2.4秒見せて、3.2秒かけてもどる。動き出しと止まりはゆっくり。
・光の色を、回る角度に合わせて朝の #ffb765 から、うすい桃色 #ffd9c0、月明かり #9dbcff へ変える。「明」の間は、横の光を消し、正面のやわらかい光で白い面を見せる。内側の木は、もっと暗くする。
・カメラは動かさない。画角17度で15離れる。左に影、右に彫刻を並べる。左上に、いま何が見えるかを1行。
・スマホの幅では、彫刻と壁を近づけて2つとも入れる。動きを減らす設定では、「月」と「日」の影の1枚で止める。`,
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
    const B = []; for (let i = 0; i < N; i++){ const y = (i + .5) / N * H; const add = (a, b) => B.push([(a[0] + a[1]) / 2, y, (b[0] + b[1]) / 2, a[1] - a[0], b[1] - b[0], i]); moon(y).forEach((a, k) => { for (const b of sun(y)) add(k ? a : [-.68, a[1]], b); if (!k && a[0] < -.681) add([a[0], -.68], [.59, .72]); }); }
    const UF = { key:{ value:0 } }, wood = hook(T, new T.MeshPhysicalMaterial({ color:'#fff', roughness:.42, clearcoat:.35, clearcoatRoughness:.3 }), { taps:32, U:UF, vert:'varying vec3 vP, vO; varying float vK;', move:'vP = (instanceMatrix * vec4(position, 1.)).xyz; vK = position.y; vO = normal;', frag:`varying vec3 vP, vO; varying float vK; uniform float key; float pa;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }`,
      color:`float ly = floor(vP.y / ${(H / N).toFixed(5)}); vec2 g = mod(ly, 2.) < 1. ? vec2(vP.x * 1.6, vP.z * 26.) : vec2(vP.z * 1.6, vP.x * 26.); float gr = n2(g + ly * 7.3) * .6 + n2(g * vec2(2., 3.1) + ly) * .4; diffuseColor.rgb *= .72 + .5 * gr; diffuseColor.rgb *= mix(1., .35, smoothstep(.40, .5, abs(vK)));
      // 外側の2つの面だけを、白くぬる。2つの面が出会う角は、ぬらずに残して、字と字のすき間にする
      { float k = max(0., 1. - vP.y), L = -.68 - .2 * k * k; pa = vO.z > .5 ? step(.7, vP.z) * step(L + .13, vP.x) : vO.x < -.5 ? step(vP.x, -.65) * step(vP.z, .589) * .86 : 0.; diffuseColor.rgb = pa > 0. ? vec3(.90, .84, .72) * (.93 + .1 * gr) * mix(1., mix(.86, 1., key), smoothstep(.42, .5, abs(vK))) : diffuseColor.rgb * mix(1., .16, key); }`, ao:'reflectedLight.indirectDiffuse += vec3(.62, .57, .49) * pa * key; if (pa == 0.) reflectedLight.indirectSpecular *= 1. - .8 * key;', rough:'roughnessFactor += .2 * gr;' });
    const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), wood, B.length), M = new T.Matrix4(), q = new T.Quaternion(), R = rng(5), tone = Array.from({ length:N }, () => R()), c1 = new T.Color('#6d3a1c'), c2 = new T.Color('#c98a4e'), c = new T.Color(); B.forEach((b, i) => { M.compose(new T.Vector3(b[0], b[1], b[2]), q, new T.Vector3(b[3], H / N, b[4])); mesh.setMatrixAt(i, M); mesh.setColorAt(i, c.copy(c1).lerp(c2, b[5] % 2 ? .25 + .3 * tone[b[5]] : .6 + .4 * tone[b[5]])); }); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
    const PH = .34, grp = S.group(); grp.position.set(OX, PH, 0); grp.add(mesh); const pl = S.cyl(1.25, PH - .02, hook(T, new T.MeshStandardMaterial({ color:'#3b3532', roughness:.5 }), {}), 96); pl.position.set(OX, (PH - .02) / 2, 0); pl.castShadow = false; // 台の影は、字の下の横棒に見える（「日」が「旦」になる）ので、落とさない
    // 45度の壁と床。壁は、光から見ると鏡のように向きを変える
    const plaster = hook(T, new T.MeshStandardMaterial({ color:'#cdb79c', roughness:.95 }), { taps:32, vert:'varying vec3 vP;', move:'vP = position;', frag:'varying vec3 vP; float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }', color:'{ float a = n2(vP.xy * vec2(1.2, 3.)) * .5 + n2(vP.xy * vec2(5., 11.)) * .3 + n2(vP.xy * 60.) * .2; diffuseColor.rgb *= .9 + .2 * a; }', ao:'{ float zz = abs(vP.x) * .7071; reflectedLight.directDiffuse *= step(zz, 6.8) * step(vP.y, -3.2); float vg = smoothstep(9., 1., length(vec2(vP.x + 1., (vP.y + 6.2) * 1.4))); reflectedLight.indirectDiffuse *= .2 + .34 * vg; reflectedLight.indirectSpecular *= .3; reflectedLight.directSpecular *= 0.; }' });
    const wall = new T.Mesh(new T.PlaneGeometry(40, 16), plaster); wall.rotation.y = PI / 4; wall.position.set(WX, 8, 0); wall.receiveShadow = true; S.scene.add(wall);
    const floor = new T.Mesh(new T.PlaneGeometry(60, 60), hook(T, new T.MeshStandardMaterial({ color:'#6e5a4a', roughness:.55 }), { vert:'varying vec3 vWp;', move:'vWp = vec3(position.x, 0., -position.y);', frag:'varying vec3 vWp;', ao:`{ float d = length(vWp.xz - vec2(${OX.toFixed(3)}, 0.)); float k = 1. - .75 * smoothstep(1.9, 1.2, d); float e = abs((vWp.x - ${WX.toFixed(3)}) + vWp.z) * .7071; k *= .45 + .55 * smoothstep(0., 1.3, e); reflectedLight.indirectDiffuse *= k; reflectedLight.indirectSpecular *= k; }` })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; S.scene.add(floor);
    // 真横からの光。窓の大きさに切り取る
    const s = S.sun; s.position.set(OX + 11, 1.62, 0); s.target.position.set(OX, 1.62, 0); s.shadow.radius = .05; Object.assign(s.shadow.camera, { left:-7, right:7, top:3.6, bottom:-3.6, near:1, far:24 }); s.shadow.bias = -.0008; s.shadow.normalBias = .02;
    const gob = new T.MeshBasicMaterial({ color:0 }), GX = OX + 8, WW = nar ? 1.5 : 1.75, bar = (y, z, a, b) => { const m = new T.Mesh(new T.BoxGeometry(.1, a, b), gob); m.position.set(GX, y, z); m.castShadow = true; S.scene.add(m); }; bar(6.3, 0, 6, 18); bar(0, WW + 4, 14, 8); bar(0, -WW - 4, 14, 8);
    if (nar) S.cam.setViewOffset(w, h, 0, h * .02, w, h);
    const day = new T.Color('#ffb765'), mid = new T.Color('#ffd9c0'), ngt = new T.Color('#9dbcff'), LOOP = 14, MID = .5 - Math.atan(OX / 15) / (PI / 2), way = [[0, 0], [1.8, 0], [3.6, MID, ease.inOutCubic], [5.6, MID], [7.4, 1, ease.inOutCubic], [9.6, 1], [12.8, 0, ease.inOutCubic], [LOOP, 0]];
    S.frame = (dt, t) => { const u = mod(t, LOOP), r = track(way, u); grp.rotation.y = r * PI / 2; r < .5 ? s.color.copy(day).lerp(mid, sm(0, .5, r)) : s.color.copy(mid).lerp(ngt, sm(.5, 1, r)); const mid1 = sm(.1, .36, r) * sm(.88, .55, r); UF.key.value = mid1; s.intensity = lerp(4.2, 3.4, r) * (1 - mid1); S.scene.environmentIntensity = lerp(.9, .5, sm(.3, 1, r)) * lerp(1, .6, mid1);
      say(r < .01 ? '正面は「月」、影は「日」' + (nar ? '' : '。朝の光') : r > .99 ? '正面は「日」、影は「月」' + (nar ? '' : '。月明かり') : Math.abs(r - MID) < .05 ? nar ? 'ななめに見ると「明」' : 'ななめでは「日」と「月」で「明」' : '同じ木の塊を、ゆっくり回す'); };
  }, { cam:[0, 1.75, 15], target:[0, 1.62, 0], fov:17, fit:1.38, bg:'#5b4a40', still:1, orbit:false, label:'木を重ねた「月」の形の彫刻に横から光が当たり、壁に「日」の形の影が落ちる' }) });
/* ---------- 切り込みの板がドームになる（真ちゅう） ---------- 三角の板が、角でつながったまま回る。中心ほど大きく回し、面積を増やす */
items.push({ name:'切り込みの板がドームになる：のばさず、回して広げる', en:'Auxetic Dome', h:440, wide:true, tags:['3D', '真ちゅう', '切り込み', '広がる', '影'],
  desc:'切り込みを入れた真ちゅうの丸い板が、半球のドームにふくらみます。<b>金属は少しものびていません</b>。三角の板が、角でつながったまま回り、間にすき間がひらくので、面積だけが増えます。金色の三角と銅色の三角は、逆向きに回ります。真ん中ほど大きく回り、ふちの三角は回りません。ひらいたすき間を通った日ざしが、床の影の中に散らばります。平らな物から器や屋根を作る説明や、少しの力で大きく広がる仕組みの紹介に使えます。',
  recipe:[['ひらき方', '真ん中は長さが2倍、ふちは1倍（回らない）。その間は 2 ÷（1＋距離²）倍。ふちの輪の大きさは変わらない'], ['三角の回る角度', '真ん中で60度。となり合う三角は、逆向きに回る。向きのちがいが見えるように、金色と銅色に塗り分ける'], ['時間', '1周16秒。0.4〜4.2秒 ふくらむ、その途中の2.2〜3.1秒は近よって、三角が回る所を大きく見せる。6.2〜8.6秒 カメラが上へ回る、10.6〜14.2秒 平らにもどる'], ['素材', '真ちゅう #dda74e と銅 #a5552f、金属1、粗さ .30。上のふちだけ細く面取りし、角ごとに小さなびょう'], ['光と影', '左うしろの高さ約40度から、あたたかい日ざし1つ #ffdca8。影のふちはほとんどぼかさない。床 #3e7472 は青緑で、金色を引き立てる'], ['カメラ', '画角25度。ふくらむ途中で約半分の距離まで近より、離れながら21度まで下がって盛り上がりを見せ、58度へ上がって真ん中のすき間を見せる']],
  reduce:'ふくらみきって、床の影にすき間の模様が出ている1枚で止めます。',
  prompt:`three.js で、切り込みを入れた真ちゅうの丸い板が、のびずに半球のドームへふくらむ見本を作ってください。
・しくみ：板は同じ大きさの正三角形（中心から外まで6枚ぶん。小さすぎると、回っているのが見えない）。となりどうしは角でつながり、交互に逆向きに回る。回る角度が大きいほど、間に三つまたの星の形のすき間がひらき、面積が増える。三角の大きさは変えない。
・ひらく量：中心からの距離 r（ふちを1とする）の所の長さを (2 ÷ (1 + r²))^s 倍にする。s は 0（平ら）から 1（半球）。回す角度 = 60度 − acos(倍率 ÷ 2)。高さは、この倍率でのびた面がゆがまずに曲がるように、中心から外へ足し算で求める。ふちの大きさは変わらない。
・角どうしのわずかなずれは、2つの角の真ん中へ寄せて必ずつなぐ。つなぎ目に小さな金色のびょうを置く。InstancedMesh で描く。
・色分け：上向きの三角は真ちゅう #dda74e、下向きは銅 #a5552f。逆向きに回るのが、ひと目で分かる。平らな時も、三角の間に細い暗い切れ目が見えるよう、三角を2.5％小さくする。
・素材：金属1、粗さ .30。厚みを付け、上のふちを細く面取り。まわりを、みがいた真ちゅうの輪で押さえる。
・光：左うしろ、高さ約40度からあたたかい日ざしを1つ（#ffdca8）。影のふちははっきりさせ、床の影の中に光の粒が散るのを見せる。写り込みは左上に大きな灯り、右に細い青白い灯り。
・床：青緑 #3e7472。明るい所はドームのまわりだけにし、奥へ行くほど暗く。
・動き：1周16秒。0.4〜4.2秒でゆっくりふくらむ。途中の2.2〜3.1秒は、カメラが約半分の距離まで近よって、数枚の三角が回る所を大きく見せる → 離れて全体を2秒見せる → カメラが上へ回って、真ん中の大きなすき間を見せる → 10.6〜14.2秒で平らにもどる。
・カメラ：画角25度。ふくらむ間は低く、そのあと高く。右に影が入るよう、ドームは少し左に置く。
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
    const brass = hook(T, new T.MeshPhysicalMaterial({ color:'#ffffff', metalness:1, roughness:.3 }), { taps:20 });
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
    let was = -1; const LOOP = 16, tx = nar ? .3 : .7;
    S.frame = (dt, t) => { const u = mod(t, LOOP), s = track([[0, 0], [.4, 0], [4.2, 1, ease.inOutCubic], [10.6, 1], [14.2, 0, ease.inOutCubic], [LOOP, 0]], u), e = track([[0, .62], [.4, .62], [4.4, .36, ease.inOutSine], [6.2, .36], [8.6, 1.02, ease.inOutSine], [10.6, 1.02], [14.2, .62, ease.inOutSine], [LOOP, .62]], u); z = track([[0, 0], [.5, 0], [2.2, 1, ease.inOutSine], [3.1, 1], [5, 0, ease.inOutSine], [LOOP, 0]], u), D0 = lerp(nar ? 8.2 : 10, nar ? 4.9 : 5.4, z), cx = tx * (1 - z); if (Math.abs(s - was) > 1e-5){ put(s); was = s; }
      S.cam.position.set(cx + Math.sin(.06) * Math.cos(e) * D0, .7 + Math.sin(e) * D0, .25 + Math.cos(e) * D0); S.cam.lookAt(cx, lerp(lerp(.72, .55, sm(.4, 1, e)), .1 + 1.4 * s, z), lerp(.25, .55, z));
      say(s < .01 ? '切り込みを入れた、平らな板' : s > .99 ? (e > .8 ? '真ん中ほど、すき間は大きい' : 'ふちの輪は、はじめと同じ大きさ') : u < 7 ? '三角が角でつながったまま回り、すき間がひらく' : '三角が逆に回り、すき間がとじる'); };
  }, { cam:[.9, 4.1, 9.6], target:[.75, .72, .25], fov:25, fit:1.5, orbit:false, bg:'#3e7472', still:5.4, label:'切り込みの入った真ちゅうの丸い板がふくらんで半球のドームになり、床の影の中に光の粒が散らばる' }) });
/* ---------- 箔の風船（銀） ---------- 平らな2枚の膜のふちを閉じ、空気で押す。膜はのびないので、ふちにしわが寄る */
items.push({ name:'箔の風船の字：のびない膜だから、ふちにしわが寄る', en:'Foil Balloon Letters', h:440, wide:true, tags:['3D', '銀の箔', '布の計算', 'ふくらむ', '文字'],
  desc:'平らな銀の箔でできた「フワ」の字に、空気が入ってふくらみ、起き上がって浮きます。箔はゴムとちがって<b>のびません</b>。丸くふくらむと、曲がりの内側と、字の端で箔があまり、長さも間かくもふぞろいのしわが寄ります。まっすぐな所は、ぴんと張ったままです。このしわの寄り方が、ゴム風船でも金属でもなく「箔の風船」に見える決め手です。お祝い、新発売、入り口の題字など、軽くて明るい場面に使えます。',
  recipe:[['膜の計算', '表と裏の2枚を、ふちで貼り合わせた網（1文字で縦79×横11の点が2枚）。点どうしの長さを保ちながら、面に直角な向きへ空気で押す'], ['しわ', '出やすさを場所ごとに決める：曲がりの内側 ほぼ1、外側 .6、端 1、まっすぐな所 .05。1本ずつ、場所・長さ・かたむき・太さを変え、ふちから中へ向かって消す。太く長い物を、内側の1か所に4本ほど。細い物は弱く'], ['素材', '金属1、粗さ .10 の銀。貼り合わせのふちに、幅 .034 の平らな耳を付ける'], ['写り込み', '上に大きな白、左に太い白、右に細い白。黒い細長い板を2枚置いて、銀に黒い筋を入れる。床の側は黄色。奥の上にもうすい灰色の面と白い帯を置き、平らに寝ている時も銀に見せる'], ['時間', '1周16秒。0.25〜3.2秒 ふくらむ、1.7〜5秒 起き上がる、約10秒から空気がぬけ、やせながら下がる。床に着くまで少し空気を残し、床で平らになる'], ['カメラ', '画角23度。上から38度で見下ろし、字が起き上がるのに合わせて10度まで下がる'], ['背景', '黄色 #eda70a の紙。銀が黄色を拾って、部屋になじむ']],
  reduce:'2つの字がふくらみきって浮いている1枚で止めます。',
  prompt:`three.js で、平らな銀の箔の文字「フワ」に空気が入って、しわの寄った風船になり、起き上がって浮く見本を作ってください。
・字の形：1画で書ける太い線（幅 .7、高さ約2）にして、線に沿った網を作る。表と裏の2枚をふちでつなぐ。画像や外部のモデルは使わない。
・ふくらませ方：1/60秒ごとに、①面に直角な向きへ空気の力を加える ②となりの点との長さを、もとの平らな時の長さへもどす（7回くり返す）。長さは、のびる方は完全に、ちぢむ方は弱く直す。これで、のびない膜がふちからしわになる。③輪切りごとの中心を、もとの字の線へ少しもどして、字の形を守る。
・しわ：同じ間かくの波にしない（蛇腹の管に見える）。字の線の曲がりぐあいから「しわの出やすさ」を決める。曲がりの内側と字の端は多く、外側は中くらい、まっすぐな所はほとんど無し。1本ずつ、場所・長さ・かたむき・太さを乱数で変え、ふちから中へ向かって細く消す。曲がりの内側には、太く長いしわを4本ほど、字の真ん中の線までとどかせる。面の明暗がはっきり割れる強さにする。面の向き（法線）に足し、強さは空気の量に合わせる。貼り合わせのふちに、薄い平らな耳を付け、しわの多い所だけ波打たせる。
・素材：銀 #f1f2f4、金属1、粗さ .10。写り込み用の部屋に、上の大きな白い灯り、左の太い灯り、右の細い灯り、手前の低い所の細い灯り、そして黒い細長い板を2枚置く。銀は、黒い筋が映らないと灰色に見えるので必ず入れる。床の側は黄色。奥の上にも、うすい灰色の面と白い帯を置く（平らに寝た箔は、ここだけを映すので、無いと茶色に見える）。
・背景：黄色 #eda70a の紙を床から壁へ丸くつなぐ。影の光は左上から1つ、ふちはやわらかく。
・動き：1周16秒。はじめは床に平らに寝ている。0.25秒から「フ」、0.45秒遅れて「ワ」がふくらむ。1.7秒から、軽くなって起き上がり、床の黒いおもりに白いひもでつながれたまま、ゆっくりゆれる。約10秒から空気がぬける。やせながら下がり、床に着くまでは少しふくらみを残す（途中で平らにすると、1色の板に見える）。床で平らになる。
・カメラ：画角23度。上から見下ろす位置から始め、字が起き上がるのに合わせて低くなる。
・スマホの幅では、網の点を減らし、2文字とも入れる。動きを減らす設定では、浮いている1枚で止める。`,
  code:`// のびない膜を、空気で押す
for (const p of points) p.addForce(p.normal, air * 900);
for (let n = 0; n < 7; n++) for (const [a, b, rest] of links){
  const d = b.clone().sub(a), len = d.length();
  const k = len > rest ? .5 : .12;          // のびは許さない、ちぢみは少し許す
  d.multiplyScalar(k * (len - rest) / len);
  a.add(d); b.sub(d);
}
// しわの出やすさ：曲がりの内側と端に集める
const amount = .05 + (bend > 0 ? .95 * bend : -.6 * bend) + nearEnd;
material = { metalness: 1, roughness: .1 }; // 黒い板も映して、銀に見せる`,
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, say = caption(S, '#241900'), V3 = T.Vector3;
    studio(S, ['#8d9197', '#c08410'], [[0, 8, 3, 9, 4, '#ffffff', 5], [-7, 3, 5, 2.4, 7, '#ffffff', 6], [7, 2.5, 3, .7, 7, '#ffffff', 8], [3.4, 2.4, 8, 1.6, 6, '#15120c', 1], [-2.6, 2, 9, 1, 6, '#15120c', 1], [0, 5, 9, 8, .5, '#ffffff', 5], [0, -1.5, 9, 15, .55, '#ffffff', 3.2], [0, -3.2, 7, 16, 3.4, '#f0ae1c', 1], [0, -.6, -10, 24, 4, '#f0ae1c', 1.1], [0, 6.2, -8, 18, 6.4, '#b9bec6', 1], [-2.7, 6.1, -7.6, 1.5, 7, '#ffffff', 3], [1.5, 6.1, -7.6, .8, 7, '#ffffff', 2.4], [3.3, 6.1, -7.6, .5, 7, '#2a2620', 1]], .006, 1);
    sunAt(S, [-3.6, 8, 5], .45, 2.5, '#fff6dc', 5); const floor = sweep(S, '#eda70a', { pool:[0, .5, 8, .5], back:-6.6, r:5, env:.8 });
    // 字の中心線。ひと筆で書ける「フ」と「ワ」
    const line = (P) => { const c = new T.CatmullRomCurve3(P.map(p => new V3(p[0], p[1], 0)), false, 'catmullrom', .5); return c; }, W = .35;
    const arc = (x, y, r, a0, a1, n) => Array.from({ length:n }, (_, i) => { const a = lerp(a0, a1, i / (n - 1)); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
    const FU = [[-.92, .82], [-.5, .82], [0, .82], ...arc(.42, .44, .38, PI / 2, -.25, 5), [.62, -.1], [.3, -.62], [-.2, -1]], WA = [[-.82, -.12], [-.82, .2], ...arc(-.44, .44, .38, PI, PI / 2, 5), [0, .82], ...arc(.44, .44, .38, PI / 2, -.2, 5), [.7, -.1], [.38, -.64], [-.1, -1]];
    const UP = { air:{ value:0 } }, NU = nar ? 60 : 78, NV = 10, foil = hook(T, new T.MeshPhysicalMaterial({ color:'#f1f2f4', metalness:1, roughness:.1, side:T.DoubleSide }), { U:UP, taps:20, vert:'varying vec2 vS; varying float vW, vB; attribute float wk, bn;', move:'vS = uv; vW = wk; vB = bn;', frag:`varying vec2 vS; varying float vW, vB; uniform float air; float w1(float x){ return sin(x) + .6 * sin(x * 1.73 + 1.) + .4 * sin(x * 3.1 + 2.); }
      float hs(float a, float b){ return fract(sin(a * 127.1 + b * 311.7) * 43758.5453); }
      // 1本ずつちがう場所・長さ・かたむきのしわ。しわの出やすさ（vW）が大きい所だけに出す
      float crease(float x, float y, float c, float sd){ x /= c; float i0 = floor(x), o = 0.; for (int k = -1; k <= 1; k++){ float i = i0 + float(k), a = hs(i, sd), b = hs(i, sd + 3.1), g = hs(i, sd + 7.7); float d = (x - i - .1 - .8 * a - (b - .5) * 2.2 * (1. - y)) / (.16 + .3 * b); o -= step(hs(i, sd + 5.3), vW) * smoothstep(1. - (.45 + 1.2 * g * vW), .8, y) * d * exp(-d * d) * (.5 + g); } return o; }
      // 曲がりの内側だけの、太く長いしわ（1つの曲がりに4本ほど）
      float fold(float x, float w){ x /= .32; float i = floor(x), d = (x - i - .5 - (hs(i, 5.) - .5) * .3) / .2; return -d * exp(-d * d) * (.8 + .5 * hs(i, 9.)) * smoothstep(-.16, .3, w); }`, normal:`{ vec3 du = dFdx(vViewPosition) * dFdy(vS.y) - dFdy(vViewPosition) * dFdx(vS.y); du = normalize(du + 1e-6); float y = abs(vS.y), sd = vS.y > 0. ? 1. : 21.; float g = crease(vS.x, y, .46, sd) * 2.3 + crease(vS.x + 5., y, .19, sd + 40.) * .2; normal = normalize(normal + du * (g + fold(vS.x, vB) * 1.7) * air * 2.6 + (1. - air) * (.03 * vec3(w1(vS.x * 3.1 + vS.y * 1.7), w1(vS.x * 2.3 - vS.y * 2.6 + 4.), 0.) + .09 * vec3(sin(vS.x * 1.7 + vS.y * .8 + 1.), sin(vS.x * 2.1 - vS.y * 1.1), 0.))); }` });
    const make = (P, seed) => { const c = line(P), R = rng(seed), id = [[], []], X = [], flat = [], UV = [], WK = [], BN = [], us = [0]; for (let i = 1; i <= NU; i++) us.push(us[i - 1] + .5 + R()); us.forEach((q, i) => { us[i] = q / us[NU]; }); c.arcLengthDivisions = 600; const LEN = c.getLength();
      const bend = us.map(u => { const a = c.getTangentAt(clamp(u - .035)), b = c.getTangentAt(clamp(u + .035)); return Math.asin(clamp(a.x * b.y - a.y * b.x, -1, 1)) / (.07 * LEN); }); const crs = (i, v) => { const k = bend[i] * v / 2.4, s = Math.min(us[i], 1 - us[i]) * LEN; return clamp(.05 + (k > 0 ? .95 * k : -.6 * k) + .95 * sm(.5, .08, s)); };
      const at = (i, j) => { const u = us[i], p = c.getPointAt(u), t = c.getTangentAt(u), v = (j / NV * 2 - 1); let e = 1; const s = Math.min(u, 1 - u) * LEN / W; if (s < .8) e = Math.sqrt(1 - Math.pow(1 - s / .8, 2) * .8); return [p.x - t.y * v * W * e, p.y + t.x * v * W * e]; };
      for (let k = 0; k < 2; k++) for (let i = 0; i <= NU; i++){ id[k][i] = []; for (let j = 0; j <= NV; j++){ if (k && (i === 0 || i === NU || j === 0 || j === NV)){ id[1][i][j] = id[0][i][j]; continue; } const q = at(i, j), edge = i === 0 || i === NU || j === 0 || j === NV; id[k][i][j] = X.length / 3; UV.push(us[i] * LEN / .62, j / NV * 2 - 1); WK.push(crs(i, j / NV * 2 - 1)); BN.push(bend[i] * (j / NV * 2 - 1) / 2.4 - .8 * (1 - sm(1.05, 1.6, Math.abs(bend[i])))); X.push(q[0], q[1], edge ? 0 : (k ? -1 : 1) * (.012 + .002 * R())); flat.push(q[0], q[1], edge ? 0 : (k ? -.012 : .012)); } }
      const n = X.length / 3, A = [], L = [], F = [], add = (a, b) => { A.push(a, b); L.push(Math.hypot(flat[a * 3] - flat[b * 3], flat[a * 3 + 1] - flat[b * 3 + 1])); };
      for (let k = 0; k < 2; k++) for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++){ const a = id[k][i][j], onE = k && (i === 0 || i === NU), onJ = k && (j === 0 || j === NV); if (i < NU && !onJ) add(a, id[k][i + 1][j]); if (j < NV && !onE) add(a, id[k][i][j + 1]); if (i < NU && j < NV){ const b = id[k][i + 1][j], d = id[k][i][j + 1], e = id[k][i + 1][j + 1]; const o = (i + j) & 1; o ? add(a, e) : add(b, d); const tr = o ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]]; for (const [x, y, z] of tr) k ? F.push(x, z, y) : F.push(x, y, z); } }
      const g = new T.BufferGeometry(), pos = new T.BufferAttribute(new Float32Array(X), 3); g.setAttribute('position', pos); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setAttribute('wk', new T.Float32BufferAttribute(WK, 1)); g.setAttribute('bn', new T.Float32BufferAttribute(BN, 1)); g.setIndex(F); g.computeVertexNormals(); const nor = g.attributes.normal, m = S.add(g, foil); m.frustumCulled = false;
      // 貼り合わせのふち：外へ少しはみ出した、平らな耳
      const E = []; for (let i = 0; i <= NU; i++) E.push([id[0][i][0], id[0][Math.min(NU - 1, Math.max(1, i))][1], id[1][Math.min(NU - 1, Math.max(1, i))][1]]); for (let j = 1; j <= NV; j++) E.push([id[0][NU][j], id[0][NU - 1][Math.min(NV - 1, j)], id[1][NU - 1][Math.min(NV - 1, j)]]); for (let i = NU - 1; i >= 0; i--) E.push([id[0][i][NV], id[0][Math.max(1, i)][NV - 1], id[1][Math.max(1, i)][NV - 1]]); for (let j = NV - 1; j > 0; j--) E.push([id[0][0][j], id[0][1][j], id[1][1][j]]);
      const eg = new T.BufferGeometry(), ep = new T.BufferAttribute(new Float32Array(E.length * 6), 3), ei = []; E.forEach((_, i) => { const a = i * 2, d = (i + 1) % E.length * 2; ei.push(a, a + 1, d + 1, a, d + 1, d); }); eg.setAttribute('position', ep); eg.setAttribute('uv', new T.BufferAttribute(new Float32Array(E.length * 4), 2)); eg.setAttribute('bn', new T.BufferAttribute(new Float32Array(E.length * 2).fill(-1), 1)); eg.setIndex(ei); eg.computeVertexNormals(); const em = S.add(eg, foil, m); em.frustumCulled = false;
      // 耳の波打ち：しわの出やすい所だけ大きく、間かくは不ぞろい
      const flap = E.map(([a]) => (R() - .5) * (.004 + .024 * WK[a]));
      const seam = () => { const x = pos.array, q = ep.array; E.forEach(([a, f, k], i) => { let d0 = 2 * x[a * 3] - x[f * 3] - x[k * 3], d1 = 2 * x[a * 3 + 1] - x[f * 3 + 1] - x[k * 3 + 1], d2 = 2 * x[a * 3 + 2] - x[f * 3 + 2] - x[k * 3 + 2]; const l = .034 / (Math.hypot(d0, d1, d2) + 1e-6); q[i * 6] = x[a * 3]; q[i * 6 + 1] = x[a * 3 + 1]; q[i * 6 + 2] = x[a * 3 + 2]; q[i * 6 + 3] = x[a * 3] + d0 * l; q[i * 6 + 4] = x[a * 3 + 1] + d1 * l; q[i * 6 + 5] = x[a * 3 + 2] + d2 * l + flap[i]; }); ep.needsUpdate = true; eg.computeVertexNormals(); };
      const ring = []; for (let i = 0; i <= NU; i++){ const q = [...new Set([...id[0][i], ...id[1][i]])]; ring.push({ id:q, x:q.reduce((a, k) => a + flat[k * 3], 0) / q.length, y:q.reduce((a, k) => a + flat[k * 3 + 1], 0) / q.length }); }
      return { seam, ring, nor, n, x:pos.array, o:new Float32Array(X), flat:new Float32Array(flat), A:new Uint16Array(A), L:new Float32Array(L), F:new Uint16Array(F), N:new Float32Array(X.length), g, pos, m, p:0 }; };
    const step = (b, p, dt) => { const { n, x, o, flat, A, L, F, N } = b, h2 = dt * dt; N.fill(0);
      for (let i = 0; i < F.length; i += 3){ const a = F[i] * 3, c = F[i + 1] * 3, d = F[i + 2] * 3, ux = x[c] - x[a], uy = x[c + 1] - x[a + 1], uz = x[c + 2] - x[a + 2], vx = x[d] - x[a], vy = x[d + 1] - x[a + 1], vz = x[d + 2] - x[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; N[a] += nx; N[a + 1] += ny; N[a + 2] += nz; N[c] += nx; N[c + 1] += ny; N[c + 2] += nz; N[d] += nx; N[d + 1] += ny; N[d + 2] += nz; }
      const kf = (1 - p) * 30 + .25, P = p * 900; for (let i = 0; i < n * 3; i++){ const v = (x[i] - o[i]) * .955, q = x[i]; o[i] = q; x[i] = q + v + (N[i] * P + (flat[i] - q) * kf) * h2; }
      for (let it = 0; it < 7; it++) for (let c = 0, k = 0; c < A.length; c += 2, k++){ const a = A[c] * 3, d = A[c + 1] * 3, dx = x[d] - x[a], dy = x[d + 1] - x[a + 1], dz = x[d + 2] - x[a + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9, e = l - L[k], f = (e > 0 ? .5 : .12) * e / l; x[a] += dx * f; x[a + 1] += dy * f; x[a + 2] += dz * f; x[d] -= dx * f; x[d + 1] -= dy * f; x[d + 2] -= dz * f; }
      // 輪切りごとの中心を、もとの字の線へもどす（空気でまっすぐに伸びようとするのを、字の形にとどめる）
      for (const r of b.ring){ let cx = 0, cy = 0, cz = 0; for (const i of r.id){ cx += x[i * 3]; cy += x[i * 3 + 1]; cz += x[i * 3 + 2]; } const n1 = r.id.length; cx = (r.x - cx / n1) * .3; cy = (r.y - cy / n1) * .3; cz = -cz / n1 * .3; for (const i of r.id){ x[i * 3] += cx; x[i * 3 + 1] += cy; x[i * 3 + 2] += cz; o[i * 3] += cx; o[i * 3 + 1] += cy; o[i * 3 + 2] += cz; } } };
    const LT = [make(FU, 3), make(WA, 8)], G = LT.map((b, i) => { const g = S.group(); g.add(b.m); return g; }), SX = nar ? 1.2 : 1.42;
    // ひもと、床のおもり
    const cord = LT.map((b, i) => { const g = new T.CylinderGeometry(.009, .009, 1, 6, 24), m = S.add(g, S.mat('#fbf7ea', .7)), wt = S.add(new T.LatheGeometry([[0, 0], [.15, 0], [.165, .02], [.165, .09], [.15, .11], [.035, .125], [.03, .16], [0, .165]].map(q => new T.Vector2(q[0], q[1])), 48), S.mat('#1f1a12', .35, .3)); m.frustumCulled = false; wt.position.set((i ? 1 : -1) * SX - .02, 0, 1.3); return { g, m, wt, base:new Float32Array(g.attributes.position.array), end:b.ring[NU] }; });
    const LOOP = 16, A = new V3(), B = new V3(), C = new V3(), lift = (i, u) => ease.inOutCubic(inv(1.7 + i * .5, 4.5 + i * .5, u)) * (1 - ease.inOutCubic(inv(11.2 + i * .3, 13.8 + i * .3, u)));
    LT.forEach(b => step(b, 0, 1 / 60)); // 始めの1枚から、面の向きをそろえておく
    // 形が落ち着いている間は、膜の計算を休む
    S.sim = (dt, t) => { const u = mod(t, LOOP); LT.forEach((b, i) => { b.p = sm(.25 + i * .45, 2.7 + i * .45, u) * Math.pow(1 - sm(9.9 + i * .3, 14.3 + i * .3, u), 1.25); if ((u > .2 + i * .45 && u < 5 + i * .45) || (u > 9.8 + i * .3 && u < 15)) step(b, b.p, 1 / 60); }); };
    S.frame = (dt, t) => { const u = mod(t, LOOP); LT.forEach((b, i) => { b.pos.needsUpdate = true; { const N = b.N, q = b.nor.array; for (let k = 0; k < q.length; k += 3){ const x = N[k], y = N[k + 1], z = N[k + 2], l = 1 / (Math.sqrt(x * x + y * y + z * z) + 1e-12); q[k] = x * l; q[k + 1] = y * l; q[k + 2] = z * l; } b.nor.needsUpdate = true; } b.seam(); const l = lift(i, u), g = G[i], sw = l * sm(3.5, 5.5, u); g.position.set((i ? 1 : -1) * SX + sw * .09 * Math.sin(t * .9 + i * 2), lerp(.05 + b.p * .2, 1.72, l) + sw * .07 * Math.sin(t * 1.3 + i * 1.7), lerp(-.25, 0, l)); g.rotation.set(-PI / 2 * (1 - l) + sw * .05 * Math.sin(t * .8 + i), sw * .24 * Math.sin(t * .8 + i * 1.9), sw * .06 * Math.sin(t * 1.1 + i * 2.6)); g.updateMatrixWorld();
        const c = cord[i], q = b.x, id = b.ring[NU].id[0]; A.set(q[id * 3], q[id * 3 + 1], q[id * 3 + 2]).applyMatrix4(g.matrixWorld); B.copy(c.wt.position); B.y = .16; const slack = 1.6 - A.distanceTo(B); C.copy(A).add(B).multiplyScalar(.5); C.y = Math.max(.02, C.y - Math.max(0, slack) * .75); C.x += Math.max(0, slack) * .35; const P = c.g.attributes.position.array, Z = c.base; for (let k = 0; k < P.length; k += 3){ const s = Z[k + 1] + .5, a = (1 - s) * (1 - s), m = 2 * s * (1 - s), d = s * s; P[k] = B.x * a + C.x * m + A.x * d + Z[k]; P[k + 1] = Math.max(.01, B.y * a + C.y * m + A.y * d); P[k + 2] = B.z * a + C.z * m + A.z * d + Z[k + 2]; } c.g.attributes.position.needsUpdate = true; });
      UP.air.value = (LT[0].p + LT[1].p) / 2; const e = lerp(.66, .17, ease.inOutSine(inv(1.4, 5, u))) + .49 * ease.inOutSine(inv(11.4, 14.8, u)); S.cam.position.set(0, 1.2 + Math.sin(e) * 9.6, .3 + Math.cos(e) * 9.6); S.cam.lookAt(0, lerp(1.42, .85, sm(.2, .66, e)), .2);
      const p = LT[0].p, p2 = LT[1].p; say(p < .02 && p2 < .02 && lift(1, u) < .03 ? '2枚を貼り合わせた、平らな箔' : u < 8 ? (p2 < .98 ? '空気が入ると、ふちにしわが寄る' : lift(1, u) < .98 ? '軽くなって、起き上がる' : 'ひもの長さだけ、フワ') : p > .8 ? 'ひもの長さだけ、フワ' : '空気がぬけて、しおれる'); };
  }, { cam:[0, 3.2, 9.6], target:[0, 1.36, 0], fov:23, bg:'#eda70a', still:6.5, orbit:false, label:'平らな銀色の箔でできた「フワ」の字がふくらみ、起き上がって黄色い部屋に浮く' }) });
/* ---------- ねじれて縮むちょうちん（和紙） ---------- 1段は、2つの角度でだけ紙が自然な長さになる。その間は約3%のびるので、ぱちんと飛び移る */
items.push({ name:'ねじれて縮むちょうちん：1段ずつ、ぱちんと飛び移る', en:'Kresling Lantern', h:440, wide:true, tags:['3D', '和紙', '折り紙', 'ねじれ', '灯り'],
  desc:'ななめの折り目を入れた和紙の筒です。つっているひもをゆるめると、ふたのおもりの重さで、上から1段ずつ、ねじれながら縮みます。赤い紙の帯が、ねじれの目印です。1段が落ち着くのは、伸びた形と縮んだ形の<b>2つだけ</b>。その間では折り目が約3%のびてしまうので、とどまれずに、ぱちんと飛び移ります。だから、ひもで重さを支え直しても、元にもどりません。開く・閉じるの切り替えや、たためる道具の紹介、和の雰囲気の飾りに使えます。',
  recipe:[['1段の形', '上と下の輪は同じ大きさの八角形（左は六角形）。間を三角の紙でつなぐ。伸びた高さは輪の半径の1.40倍、縮むと0.34倍（六角形は0.48倍）'], ['ねじれ', '1段縮むと、輪が60度回る。4段で240度'], ['飛び移る理由', '長いほうの折り目が、途中で2.7%（六角形は3.3%）のびる。のびた分だけ、もどる力がはたらく'], ['時間', '1周15秒。0秒からひもをゆるめて重さをかけ、約1.4・2.0・2.7・3.3秒に1段ずつ縮む。5.5秒でひもが重さを支え直し、7秒から引き上げ、9.4秒までに全部伸びる'], ['飛び移る瞬間', 'ふたが小さくはね（高さは半径の約6%）、紙の明るさが一瞬だけ約1.5倍になる'], ['目印', '向かい合う2列の紙だけを朱色にする。伸びた時からななめの帯が、縮むとさらに寝て、ねじれが見える'], ['紙', '粗さ .88。中の灯りが透ける明るさを、灯りまでの距離・面の向き・紙の厚みのむら・長いせんいから計算する。縮むほど明るい（灯りの量は減らさない）'], ['まわり', '黒うるしの台（粗さ .28）に映りこみ。壁に、窓から入る青い夕方の光'], ['カメラ', '画角24度。縮むのに合わせて、約半分の距離まで近より、低い目の高さで横から見る']],
  reduce:'真ん中のちょうちんが、上から2段だけ縮んだ1枚で止めます。',
  prompt:`three.js で、灯りの入った和紙のちょうちんが、ねじれながら1段ずつ縮む見本を作ってください。
・形：同じ大きさの正八角形の輪を上下に並べ、間を三角の紙16枚でつなぐ。これを4段重ねる。横に、六角形で3段の物と、小さい八角形で3段の物も置く。輪は細い竹の棒。上下に、輪と同じ多角形のうすい木のふたと台を付け、ふたの上に真ちゅうのおもりを置き、天井からのひもでつる。
・目印：向かい合う2列の紙だけを朱色にする。伸びた時はななめの帯で、縮むとさらに寝る。
・ひも：重さをかける間は、ふたのすぐ上で波のようにたるませる。支える時・引き上げる時は、まっすぐに張る。
・折り目の長さ：輪の半径を1とする。上の輪が下の輪から θ 回っている時、短い折り目の長さ b はいつも同じとし、高さは √(b² − 4 sin²(θ/2))。伸びた時の高さは 1.40。長い折り目は、θ が 37.5度と 97.5度の2か所でだけ自然な長さになり、その間では最大2.7%のびる（六角形は30度と90度、3.3%）。
・動きの計算：のびた割合の2乗をエネルギーにして、もどる力を出す。おもりの重さを少しずつ増やすと、やわらかい上の段から順に、山を越えて飛び移る。縮んだ側では、97.5度（六角形は90度）で紙が重なって当たることにして、それより先へは潰さない（先まで潰すと、重さを支えた時に伸びて、「縮んだまま」に見えない）。引き上げる時は逆向きの力。アニメーションの時刻を決め打ちにせず、力だけを動かす。
・紙：粗さ .88 の生成り色。中の灯りが透ける明るさを、縦の灯りまでの距離と、面の向きと、紙の厚みのむらから計算する。長い細いせんいを、少し暗く重ねる。折り目も少し暗く。縮むほど、灯りがつまって明るくなる。
・部屋：灰色のしっくいの壁に、ちょうちんの明かりが広がる。左の壁に、窓の形をした青い夕方の光をななめに落とす。台は黒うるしで、上下を返した同じ形を下に置いて映りこみにする。
・動き：1周15秒。ひもをゆるめて重さをかけ、約3.3秒までに4段が縮む。飛び移る瞬間は、ふたが小さくはね、紙が一瞬明るくなる → ひもで重さを支え直しても、縮んだまま止まることを見せる → 7秒からひもで引き上げ、9.4秒までに伸びる。
・カメラ：画角24度。縮む間に約半分の距離まで近より、横から低く見る（上から見ると、ふたにかくれる）。伸びる前に引く。縮んだ時も、画面の明るさを落とさない。
・スマホの幅では、ちょうちんを2つにする。動きを減らす設定では、2段だけ縮んだ1枚で止める。`,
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
    const L = (nar ? [[-.3, 0, .76, 8, 4, 0], [.92, .5, .36, 6, 3, .5]] : [[-2.45, -.5, .72, 6, 3, .6], [0, 0, .84, 8, 4, 0], [2.3, .35, .58, 8, 3, .3]]).map(([x, z, R, n, m, late]) => {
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
    const wood = S.mat('#7a4630', .4), bam = S.mat('#7d5330', .5), brass = S.mat('#d3a256', .3, 1, { emissive:'#4a2c0c' }), rope = S.mat('#e0cda6', .8, 0, { emissive:'#3a2a18' }), _e = wood.emissive.set('#1c0a04'), M = new T.Matrix4(), Q = new T.Quaternion(), UPV = V(0, 1, 0), A = V(), B = V(), C = V(), E1 = V(), E2 = V(), SC = V();
    const mir = S.group(); mir.scale.y = -1;
    L.forEach((l) => { const n = l.n * l.m * 6, g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3));
      const uv = [], bar = [], red = []; for (let k = 0; k < l.m; k++) for (let i = 0; i < l.n; i++){ const a = 2 * Math.sin(l.al / 2), y = k * 1.6, s = .6; uv.push(i * a, y, i * a + a, y, i * a + s + a, y + 1.5, i * a, y, i * a + s + a, y + 1.5, i * a + s, y + 1.5); for (let q = 0; q < 2; q++) bar.push(1, 0, 0, 0, 1, 0, 0, 0, 1); for (let q = 0; q < 6; q++) red.push(i % (l.n / 2) ? 0 : 1); } g.setAttribute('red', new T.Float32BufferAttribute(red, 1)); g.setAttribute('uv', new T.Float32BufferAttribute(uv.map(u => u * l.R), 2)); g.setAttribute('bar', new T.Float32BufferAttribute(bar, 3));
      l.g = g; l.mat = paper(l); const root = S.group(), rm = S.group(mir); root.position.set(l.x, 0, l.z); rm.position.copy(root.position);
      const p = S.add(g, l.mat, root); p.frustumCulled = false; p.castShadow = true; const p2 = S.add(g, l.mat, rm); p2.frustumCulled = false; p2.castShadow = false;
      const rod = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 6), bam, l.n * (l.m + 1)); rod.frustumCulled = false; rod.castShadow = true; root.add(rod); const rod2 = new T.InstancedMesh(rod.geometry, bam, rod.count); rod2.instanceMatrix = rod.instanceMatrix; rod2.frustumCulled = false; rm.add(rod2); l.rod = rod;
      // ふたと台は、輪と同じ多角形。ふたの上に、真ちゅうのおもり
      const lat = (P, n = l.n) => { const q = new T.LatheGeometry(P.map(q => new T.Vector2(q[0] * l.R, q[1])), n).toNonIndexed(); q.rotateY(PI / 2); if (n < 20) q.computeVertexNormals(); return q; }, base = lat([[0, 0], [1.04, 0], [1.07, .02], [1.07, .07], [1.02, .1], [0, .1]]), lid = lat([[0, 0], [1.0, 0], [1.03, .015], [1.0, .042], [0, .05]]), wgt = lat([[0, .05], [.3, .05], [.32, .065], [.32, .15], [.3, .165], [.07, .175], [.05, .2], [.05, .24], [0, .25]], 40);
      for (const r of [root, rm]){ S.add(base, wood, r); for (const q of [S.add(lid, wood, r), S.add(wgt, brass, r)]) (l.lids = l.lids || []).push(q); }
      const cg = new T.CylinderGeometry(.013, .013, 1, 5, 44, true); l.cord = S.add(cg, rope, root); l.cord.frustumCulled = false; l.cb = Float32Array.from(cg.attributes.position.array); });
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
    S.frame = (dt, t) => { const uu = mod(t, LOOP), z = ease.inOutSine(inv(1.6, 4.4, uu)) * (1 - ease.inOutSine(inv(6.6, 9.2, uu))); S.cam.position.copy(cam0).multiplyScalar(lerp(nar ? 1 : 1.07, nar ? .7 : .57, z)); S.cam.position.y = lerp(cam0.y, nar ? 2.2 : 2.1, z); S.cam.lookAt(0, lerp(nar ? 2.12 : 2.3, nar ? .5 : .86, z), 0); L.forEach((l, i) => { shape(l); const full = .1 + l.m * l.H(l.t1) * l.R, k = Math.pow(full / l.top, .45) * (1 + .5 * l.fl); l.mat.userData.U.ax.value.set(.1, l.top, .62 * k, l.R); U.lamp.value[i].set(l.x, l.top, l.z, .62 * l.R * (1 + .4 * l.fl)); });
      const l = L[nar ? 0 : 1], n = l.F >= 0 ? l.q.filter(q => q > l.t2 - .14).length : l.m - l.q.filter(q => q < l.t1 + .14).length; const all = L.every(o => o.q.every(q => q > o.t2 - .05)), up = L.every(o => o.q.every(q => q < o.t1 + .14)); say(l.F > .02 ? (n === l.m ? (all ? 'どの段も、ねじれて縮んだ' : `大きい物は、${l.m}段 縮んだ`) : n ? `上から ${n}段 縮んだ` : 'ひもをゆるめると、重さがかかる') : l.F < -.02 ? (n === l.m ? 'ひもで引き上げる' : n ? `上から ${l.m - n}段 伸びた` : !up ? `大きい物は、${l.m}段 伸びた` : 'どの段も、伸びた') : n === l.m ? 'ひもで支えても、縮んだまま' : 'ひもが、おもりを支えている'); };
  }, { cam:[0, 3.7, 14], target:[0, 2.12, 0], fov:24, fit:1, bg:'#0b0909', still:2.35, orbit:false, label:'灯りの入った和紙のちょうちんが3つ、黒い台の上で、1段ずつねじれながら縮み、また伸びる' }) });
/* ---------- らせんの帯 → つぼ（七宝） ---------- のびも縮みもしない曲げ方。面の向き（法線）は、最初から最後まで変わらない */
items.push({ name:'らせんの帯が花器になる：模様の大きさは、変わらない', en:'Helicoid to Catenoid', h:440, wide:true, tags:['3D', '七宝', 'らせん', '曲げる', 'もよう'],
  desc:'らせんに巻いた七宝の帯が、ほどけながら丸く閉じて、くびれた花器の形になります（底は無い、筒の形です）。らせんの間は、真ん中の細い真ちゅうの軸が支えます。さらに進むと、逆向きに巻いたらせんへ。<b>面はどこも、のびも縮みもしません</b>。だから、模様の1ますの大きさは最初から最後まで同じです。形は大きく変わるのに、なめらかで無理のない動きに見えます。工芸品や器の紹介、「同じ材料から別の形へ」を伝える場面に使えます。',
  recipe:[['形の式', 'らせんの面と、くびれた面（懸垂面）を、角度 θ で混ぜる。θ＝0度 らせん、90度 花器、180度 逆巻きのらせん'], ['大きさ', '帯は1回転ぶん（u は −π〜π）、はばは v が −1.18〜1.18。厚み .034'], ['模様', '1周に16ますの七宝つなぎ。面の上の場所（u, v）から計算する。外は紺と青緑、内は朱と生成り、線は金'], ['素材', 'うわぐすりの面は粗さ .30＋つやの層（粗さ .04）。金の線は金属1、粗さ .26'], ['時間', '1周22秒。0.3〜4秒 花器へ、4.2秒見せる、8.2〜11.6秒 逆巻きへ、12.6〜16秒 花器へ、18〜21.4秒 はじめへ。体の向きは、左右へゆっくり30度ずつ'], ['支え', 'らせんの中心の線に沿って、半径 .024 の真ちゅうの軸を立て、帯を台から .34 浮かせて持つ。形が変わり始めると、軸は台の中へ下がり、帯のいちばん低い角が台につく。そのあとは、ずっと台についたまま'], ['カメラ', '画角21度。形が変わる間は、距離を変えない（模様の大きさをくらべるため）。閉じたあとに1度だけ近よる'], ['背景', '桃色の紙 #e9b9a8 と、白っぽい丸い台']],
  reduce:'つぎ目が閉じて、花器になった1枚で止めます。',
  prompt:`three.js で、七宝のらせんの帯が、のびも縮みもせずに曲がって、くびれた花器になる見本を作ってください。
・形の式（u は −π〜π、v は −1.18〜1.18、θ は 0〜180度。高さは y）：
  x = cosθ·sinh v·sin u + sinθ·cosh v·cos u
  y = u·cosθ + v·sinθ
  z = cosθ·sinh v·cos u − sinθ·cosh v·sin u
  θ＝0度でらせん、90度でくびれた花器（つぎ目が閉じる）、180度で逆巻きのらせん。頂点シェーダーで計算し、θ だけを動かす。面の向きは (cos u, −sinh v, −sin u) ÷ cosh v で、θ によらず同じ。
・厚み .034 を付け、ふちは丸い金の線にする。らせんの間は、中心の線に沿った細い真ちゅうの軸（半径 .024）で、台から .34 浮かせて支える。形が変わる間も軸で支え続け、帯の高さに合わせて軸を短くする。ほとんど丸く閉じてから（θ が約70度をこえてから）軸を台の中へ下げ、輪になった底を台につける。角の1点だけで立つ場面を作らない。
・つぎ目：途中では、帯の両はしの面が交わる（式の性質）。つぎ目をカメラの反対側へ向けて、見せない。
・模様：1周に16ますの七宝つなぎ（円を重ねた模様）を、u と v から計算する。外側は紺の花びらと青緑のひし形、内側は朱の花びらと生成りのひし形。線は細い金、ひし形の真ん中に金の点。釉薬の色に少しむらを付け、金の線のきわを少し暗くする。
・素材：釉薬は粗さ .30 の上に、つやの層（clearcoat 1、粗さ .04）。金の線は金属1、粗さ .26。
・光：左上に大きな四角い白い灯り、右に細い縦の灯り、奥に暖かい灯り。影の光は左上から1つで、ふちはやわらかく。
・背景：桃色 #e9b9a8 の紙を床から壁へ丸くつなぐ。白っぽい丸い台を置く。
・動き：1周22秒。0.3〜4秒で花器になる → 4.2秒見せる → 8.2〜11.6秒で逆巻きのらせん → 同じ道をもどる。動き出しと止まりはゆっくり。全体は、つぎ目を奥にしたまま、左右へ30度ずつゆっくり向きを変える。
・閉じる所：両はしの高さがそろってから「閉じた」と見せる。できる形は、上も下もあいた筒で、底は無い。
・カメラ：画角21度。形が変わる間は、カメラの距離を変えない（変えると、模様の大きさが変わって見える）。花器になって1秒たってから近よって見せ、次に変わる前に元の距離へもどる。
・スマホの幅でも、まん中に全体を入れる。動きを減らす設定では、花器になった1枚で止める。`,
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
    const root = S.group(), body = S.add(g, m, root); body.frustumCulled = false; depthOf(T, body, depth); S.U = U;
    const pl = S.add(new T.LatheGeometry([[0, 0], [1.2, 0], [1.24, .02], [1.24, .2], [1.2, .235], [0, .235]].map(q => new T.Vector2(q[0], q[1])), 96), S.mat('#f0d3c6', .8)); pl.receiveShadow = true; root.position.y = .235; floor.userData.U.blob.value.set(0, 0, 1.6, .5);
    // らせんの時の支え：中心の線に沿った、細い軸
    const gold = S.mat('#b98538', .28, 1), rod = S.cyl(.024, 1, gold, 16), foot = S.cyl(.12, .03, gold, 32); const LOOP = 22; S.frame = (dt, t) => { const u = mod(t, LOOP), a = track([[0, 0], [.3, 0], [4, 1, ease.inOutCubic], [8.2, 1], [11.6, 2, ease.inOutCubic], [12.6, 2], [16, 1, ease.inOutCubic], [18, 1], [21.4, 0, ease.inOutCubic], [LOOP, 0]], u), th = a * PI / 2; U.th.value = th; root.rotation.y = PI * 1.5 + .52 * Math.sin(t / LOOP * TAU); const ac = Math.abs(Math.cos(th)), up = .34 * sm(.06, .5, ac), rl = Math.max(.01, (up + (PI * ac + VM * Math.sin(th)) * 2 * SC * sm(0, .5, ac) + .1) * sm(.04, .3, ac)); rod.scale.y = rl; rod.position.set(0, .235 + rl / 2 - .005, 0); foot.position.y = .235 + lerp(-.02, .015, up / .34); root.position.y = .235 + up; const c = Math.abs(Math.cos(th)), s = Math.sin(th), H = (PI * c + VM * s) * 2 * SC, z = track([[0, 0], [4.9, 0], [6.1, 1, ease.inOutCubic], [7, 1], [8.1, 0, ease.inOutCubic], [LOOP, 0]], u); S.cam.position.set(0, lerp(2.7, 2.75, z), lerp(11.2, nar ? 8.1 : 6.5, z)); S.cam.lookAt(0, .16 + H * .5 + up * .55, 0);
      say(c > .995 ? (th < 1 ? 'らせんの帯' : '逆向きに巻いた、らせんの帯') : s > .999999 ? '丸く閉じて、花器の形になる' : nar ? 'のばさず、曲げるだけ' : 'のばさず、曲げるだけ。もようの大きさは同じ'); };
  }, { cam:[0, 2.5, 10], target:[0, 1.7, 0], fov:21, fit:.72, bg:'#e9b9a8', still:6.5, orbit:false, label:'紺と青緑と金の七宝の帯が、らせんから、くびれた花器へ形を変え、さらに逆巻きのらせんになる' }) });
/* ---------- 本結びが締まる（組みひも） ---------- 2本のひもを点の列で計算し、締まるまでの道すじを先に求めておく */
// 本結びのはじめの形から、4つの端を引いて締まるまでを計算する（R:ひもの半径、DS:点の間かく、X0:端の場所）。upTo(k) で、k枚目の形ができる所まで計算を進める
const reef = (R, DS, X0, FLOOR) => { const make = (g) => { const P = []; for (let i = 0; i <= 600; i++){ const u = i / 300 - 1, s = Math.sign(u) || 1, a = 1 - Math.abs(u), b = (a - .7) / .3 * PI / 2, x = a < .7 ? lerp(-X0, .3, a / .7) : .3 + Math.sin(b) * 1.2, wd = lerp(.25, .8, sm(-1.6, -.1, x)); P.push([x, a < .7 ? -s * wd : -s * .8 * Math.cos(b), g * lerp(-.27, .27, sm(.15, .85, Math.abs(x))) + lerp(FLOOR - g * .27, 0, sm(-X0, -1.7, x))]); } return P; };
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
  recipe:[['計算', '1本を97個の点の列にする。となりの点との間は .12、ひもの半径は .17。点どうしが半径の2倍より近づいたら、押し離す'], ['交わり', '6か所。上下の重なり方は、締まるまで入れかわらない（全部の形で数えて確かめた）'], ['時間', '1周7.4秒。0.3〜2.7秒 輪がせばまる、2.7〜3.45秒 引っかかって、ひもが約3%細くなる、3.45〜3.75秒 一気に締まる、2.3秒見せて、暗くしてからはじめへ'], ['ひも', '12本の糸束を交互にくぐらせた編み目。糸の丸みと細いすじを、面の向きで付ける。12本に1本だけ、真ん中に細い金糸を通す（金属 .7）'], ['素材', 'ひもは粗さ .50 に、絹のような弱い照り。布は紺 #27406b、粗さ .95 の平織り'], ['光', '左の奥から暖かい日ざし1つ。影のふちは少しやわらかい'], ['カメラ', '画角24度、斜め上約50度から。締まるにつれて、約0.6倍の距離まで近よる']],
  reduce:'締まりきった結び目の1枚で止めます。',
  prompt:`three.js で、2本の組みひもの本結びが、端を引かれて締まる見本を作ってください。上から見た、大きく写した絵にします。
・ひもの計算：1本を97個の点の列にする（間かく .12、半径 .17）。1回ごとに、①となりの点との長さをもどす ②折れすぎた所を広げる ③点どうしが .34 より近いと押し離す ④床より下に行かせない、を18回くり返す。4本の端を、少しずつ左右へ動かす。のびが約2%になったら引くのを止める。通りぬけないように、引く速さは、のびが小さい時だけ速くする。
・はじめの形：赤は左から入って右でまがり、左へ帰る。生成りはその鏡の形。赤は、自分の足（左）と自分の輪（右）では上、真ん中の2か所では下を通る。交わりは全部で6か所。
・見せ方：点の列をなめらかな曲線にして、管の形を作る。管の表面に、12本の糸束がななめに交わる編み目を計算で付ける。糸束の丸み、細いすじ、交わりの暗いみぞも入れる。12本に1本は、真ん中に細い金糸を通す（金が太いと、登山用のロープに見える）。赤 #a3120f、生成り #efe3cb、金 #d9a545。
・素材：粗さ .50 に、絹のような弱い照り（sheen）。布は紺 #27406b の平織りで、粗さ .95。まわりへ行くほど暗く。
・光：左の奥から、暖かい日ざしを1つ（#fff0dc）。影は少しだけやわらかく。写り込みは上に大きな灯り、右に細い灯り。
・動き：1周7.4秒。0.3〜2.7秒で輪がせばまる → 2.7〜3.45秒は、引いてもほとんど動かず、ひもが少し細く張って、力がたまる → 0.3秒で一気に締まり、ひもの太さとカメラが、ほんの少しはずむ → カメラをゆっくり横へ動かしながら2.3秒見せる → 画面を暗くし、はじめの形に替えて明るくする。逆再生でほどかない。計算は、締まる場面より先に少しずつ進めておく。
・カメラ：画角24度、斜め上約50度。締まるにつれて近よる。
・スマホの幅では、結び目を中心に大きく入れ、ひもの端は画面の外へ出す。動きを減らす設定では、締まりきった1枚で止める。`,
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
    const X0 = 3.4, FLOOR = -.41, LAST = 83, K0 = reef(R, DS, X0, FLOOR), { FR, N } = K0; K0.upTo(1);
    // 描くためのなめらかな線：場所と、ひもの横の向きを、画像の形で頂点シェーダーへわたす
    const EX = 3.2, M = nar ? 420 : 600, K = nar ? 16 : 24, data = new Float32Array(M * 4 * 4), tex = new T.DataTexture(data, M, 4, T.RGBAFormat, T.FloatType); tex.needsUpdate = true; S.offs.push(() => tex.dispose());
    const cur = new Float32Array(N * 6), put = (p) => { const f0 = clamp(p, 0, 1) * LAST; K0.upTo(Math.ceil(f0)); const f = Math.min(f0, FR.length - 1), i = Math.min(FR.length - 2, f | 0), k = f - i, a = FR[i], b = FR[i + 1]; for (let q = 0; q < cur.length; q++) cur[q] = a[q] + (b[q] - a[q]) * k;
      for (let r = 0; r < 2; r++){ let nx = 0, ny = 0, nz = 1; const O = r * N * 3, at = (i, c) => { i = i < 0 ? 0 : i > N - 1 ? N - 1 : i; return cur[O + i * 3 + c]; }, sp = (u, c) => { if (u < 0) return at(0, c) + (c ? 0 : (r ? 1 : -1) * -u * DS); if (u > N - 1) return at(N - 1, c) + (c ? 0 : (r ? 1 : -1) * (u - N + 1) * DS); const i = Math.min(N - 2, u | 0), k = u - i, a = at(i - 1, c), b = at(i, c), d = at(i + 1, c), e = at(i + 2, c), k2 = k * k, k3 = k2 * k; const q = 1 - k; return (q * q * q * a + (3 * k3 - 6 * k2 + 4) * b + (-3 * k3 + 3 * k2 + 3 * k + 1) * d + k3 * e) / 6; };
        const E = EX / DS, W = N - 1 + 2 * E; let X = sp(-E, 0), Y = sp(-E, 1), Z = sp(-E, 2); for (let m = 0; m < M; m++){ const u2 = (m + 1) / (M - 1) * W - E, X2 = sp(u2, 0), Y2 = sp(u2, 1), Z2 = sp(u2, 2); let tx = X2 - X, ty = Y2 - Y, tz = Z2 - Z, l = Math.hypot(tx, ty, tz) + 1e-9; tx /= l; ty /= l; tz /= l; const d = nx * tx + ny * ty + nz * tz; nx -= tx * d; ny -= ty * d; nz -= tz * d; l = Math.hypot(nx, ny, nz) + 1e-9; nx /= l; ny /= l; nz /= l;
          let q = (r * 2 * M + m) * 4; data[q] = X; data[q + 1] = Z; data[q + 2] = -Y; q += M * 4; data[q] = nx; data[q + 1] = nz; data[q + 2] = -ny; X = X2; Y = Y2; Z = Z2; } } tex.needsUpdate = true; };
    const g = new T.BufferGeometry(), AT = [], I = []; for (let m = 0; m < M; m++) for (let k = 0; k <= K; k++) AT.push(m, k / K); for (let m = 0; m < M - 1; m++) for (let k = 0; k < K; k++){ const a = m * (K + 1) + k, b = a + K + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } g.setAttribute('at', new T.Float32BufferAttribute(AT, 2)); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(AT.length / 2 * 3), 3)); g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(AT.length / 2 * 3), 3)); g.setIndex(I);
    const LEN = (N - 1) * DS + 2 * EX, SQ = { value:0 }, cord = (row, a, b, c) => { const U = { tx:{ value:tex }, sq:SQ }, vert = `uniform sampler2D tx; uniform float sq; attribute vec2 at; varying vec2 vC; varying vec3 vT, vN3, vW;
        float braid(vec2 c){ vec2 p = vec2(c.x * 12., c.y * 9.5), q = vec2(p.x + p.y, p.x - p.y), i = floor(q), f = fract(q) - .5; bool o = mod(i.x + i.y, 2.) < .5; float ac = o ? f.y : f.x, al = o ? f.x : f.y; return (1. - 4. * ac * ac) * .55 + (1. - 4. * al * al) * .45; }`,
        move = `int m = int(at.x); vec3 c0 = texelFetch(tx, ivec2(m, ${row * 2}), 0).xyz, n0 = texelFetch(tx, ivec2(m, ${row * 2 + 1}), 0).xyz, c1 = texelFetch(tx, ivec2(min(m + 1, ${M - 1}), ${row * 2}), 0).xyz, c2 = texelFetch(tx, ivec2(max(m - 1, 0), ${row * 2}), 0).xyz; vec3 t0 = normalize(c1 - c2), b0 = cross(t0, n0); float a = at.y * 6.2831853; vC = vec2(at.y, at.x / ${(M - 1).toFixed(1)} * ${LEN.toFixed(4)}); objectNormal = cos(a) * n0 + sin(a) * b0; transformed = c0 + objectNormal * (${(R - .012).toFixed(3)} + .02 * braid(vC)) * (1. - sq); vT = t0; vN3 = objectNormal; vW = transformed;`;
      const m = hook(T, new T.MeshPhysicalMaterial({ color:'#ffffff', roughness:.5, sheen:.5, sheenRoughness:.4, sheenColor:new T.Color(c) }), { U, vert, move, taps:14, frag:`varying vec2 vC; varying vec3 vT, vN3, vW; float gold; float fibre(vec2 c, out vec2 gr, out vec3 id){ vec2 p = vec2(c.x * 12., c.y * 9.5), q = vec2(p.x + p.y, p.x - p.y), i = floor(q), f = fract(q) - .5; bool o = mod(i.x + i.y, 2.) < .5; float ac = o ? f.y : f.x, al = o ? f.x : f.y; float dac = -8. * ac * .55 + .5 * cos(ac * 44.), dal = -8. * al * .3; vec2 dq = o ? vec2(dal, dac) : vec2(dac, dal); gr = vec2(dq.x + dq.y, dq.x - dq.y); id = vec3(mod(o ? i.y : i.x, 12.), o ? 0. : 1., ac); return (1. - 4. * ac * ac) * (1. - 4. * al * al); }`,
          color:`vec2 gr; vec3 fid; float hh = fibre(vC, gr, fid); gold = step(fid.x, .5) * smoothstep(.17, .11, abs(fid.z)); vec3 base = mix(vec3(${new T.Color(a).toArray().map(v => v.toFixed(4))}), vec3(${new T.Color(b).toArray().map(v => v.toFixed(4))}), gold); diffuseColor.rgb = base * (.42 + .62 * smoothstep(0., .5, hh)) * (.93 + .1 * sin(fid.z * 44.));`,
          normal:`{ vec3 A = normalize(vT), B = normalize(cross(vN3, A)); vec3 nw = normalize(normalize(vN3) - (B * gr.x * -.055 + A * gr.y * .055)); normal = normalize((viewMatrix * vec4(nw, 0.)).xyz); metalnessFactor = gold * .7; }`, rough:'roughnessFactor = mix(roughnessFactor, .34, gold);', ao:`reflectedLight.indirectDiffuse *= .5 + .5 * smoothstep(${(FLOOR - .1).toFixed(2)}, .2, vW.y);` });
      const me = S.add(g, m); me.frustumCulled = false; depthOf(T, me, { U, vert, move }); return me; };
    cord(0, '#a3120f', '#d9a545', '#ff6a50'); cord(1, '#efe3cb', '#d9a545', '#fff6e2');
    // 布：紺の木綿。たて糸とよこ糸の織り目
    sunAt(S, [-4.6, 6.6, -3.4],   .3, 3, '#fff0dc', 4.4); const cloth = S.add(new T.PlaneGeometry(40, 30), hook(T, new T.MeshStandardMaterial({ color:'#27406b', roughness:.95 }), { taps:18, vert:'varying vec2 vF;', move:'vF = position.xy;', frag:'varying vec2 vF;', color:'{ vec2 p = vF * 26., i = floor(p), f = fract(p) - .5; float o = mod(i.x + i.y, 2.); float k = o < .5 ? 1. - 3. * f.y * f.y : 1. - 3. * f.x * f.x; float r = fract(sin(dot(o < .5 ? vec2(i.y, 1.) : vec2(i.x, 7.), vec2(12.9, 78.2))) * 43758.); diffuseColor.rgb *= (.62 + .45 * k) * (.86 + .28 * r); diffuseColor.rgb *= mix(1., .32, smoothstep(.9, 5.6, length(vF - vec2(-.5, .4)))); }' })); cloth.rotation.x = -PI / 2; cloth.position.y = FLOOR - R + .012; cloth.receiveShadow = true;
    // ひっかかって、ためて、ぐっと締まる。見せたら、暗くして次の結び目へ替える（逆再生はしない）
    const LOOP = 7.4, dark = veil(S, '#070c16'); dark.style.opacity = 0; let was = -1; S.frame = (dt, t) => { const u = mod(t, LOOP), pre = u < 6.9 ? inv(0, 3.5, u) : 0, hit = Math.max(0, u - 3.72); K0.upTo(Math.ceil(pre * LAST)); const ten = sm(2.7, 3.45, u) * sm(3.72, 3.5, u), p = u > 6.6 ? 0 : track([[0, 0], [.3, 0], [2.7, .56, ease.inOutSine], [3.45, .6], [3.75, 1, ease.inQuad], [LOOP, 1]], u) + ten * .003 * Math.sin(u * 60);
      SQ.value = .035 * ten + (u > 3.72 && u < 6.6 ? .05 * Math.exp(-hit * 5) * Math.cos(hit * 24) : 0); dark.style.opacity = (sm(6, 6.55, u) * sm(LOOP, 6.75, u)).toFixed(3); if (Math.abs(p - was) > 1e-5){ put(p); was = p; } const z = ease.inOutSine(inv(.15, 1, p)), k = lerp(nar ? 1.02 : .96, nar ? .72 : .6, z) * (u > 3.72 && u < 6.6 ? 1 - .03 * Math.exp(-hit * 6) * Math.cos(hit * 20) - .06 * sm(3.8, 6.6, u) : 1); S.cam.position.set((lerp(-.5, .7, z) + (u < 6.6 ? 1.5 * sm(3.6, 6.6, u) : 0)) * k, 7.4 * k, 6.2 * k); S.cam.lookAt(lerp(0, -.04, z), -.2, lerp(.1, .02, z));
      say(p < .002 ? 'ゆるく組んだ、本結び' : p > .985 ? '左右がそろって、締まった' : u < 2.7 ? '4本の端を、左右に引く' : '輪が引っかかって、力がたまる'); };
  }, { cam:[0, 7.4, 6.2], target:[0, -.2, .05], fov:24, fit:1.1, bg:'#0d1626', still:4.6, orbit:false, label:'紺の布の上で、赤と生成りの組みひもの本結びが、4本の端を引かれて締まる' }) });
/* ---------- 地図のミウラ折り ---------- 平行四辺形はまがらない。折り目の角度1つで、全部の面の向きが決まる */
items.push({ name:'地図がひらくミウラ折り：全部の折り目が、いっせいに動く', en:'Miura Fold Map', h:440, wide:true, tags:['3D', '紙', '折り紙', 'ひらく', '地図'],
  desc:'小さくたたまれた紙が、すうっとひらいて1枚の地図になります。宇宙で広げる板のためにも使われた<b>ミウラ折り</b>です。1つ1つの平行四辺形は平らなままで、折り目だけが曲がります。全部の折り目がつながっているので、1か所を動かすと全体がいっせいに動きます。案内図をひらく、一覧から全体へ広げる、といった「たたむ・ひらく」の動きのお手本になります。',
  recipe:[['折り目', '横14×たて6ますの平行四辺形。辺は .56 と .70、角は74度（スマホは横8×たて9ます）'], ['動かす値', '折る角度1つだけ。9度 ほぼ平ら、56度 山と谷が立つ、86度 たたんだ形'], ['広さ', '86度で、ひらいた時の約1割（横14×たて6ます 10%、スマホの横8×たて9ます 9%）'], ['時間', '1周15秒。0.3〜3.6秒 ひらく、5.6秒まで見せる、7.8秒までに半分たたんで見せる、9.6〜12.8秒 たたむ'], ['紙', '粗さ .82 の紙。折り目は、すれて白くなった細い線。地図の色・等高線・赤い道は、ノイズの高さから計算する'], ['光', '左の低い所（高さ約29度）から暖かい日ざし1つ #fff0d4。面の向きごとに明るさが変わる'], ['カメラ', '画角30度。ひらくと真上に近い64度、たたむと41度へ下がって近よる']],
  reduce:'ひらいて1枚の地図になった形で止めます。',
  prompt:`three.js で、ミウラ折りの紙の地図が、小さくたたんだ形からいっせいにひらく見本を作ってください。
・折り方：平行四辺形（辺 a＝.70、b＝.56、角 γ＝74度）を横14×たて6ますならべる。折る角度 θ 1つから、点の場所を次の式で決める。
  高さ H = a·sinθ·sinγ、横の間かく S = b·cosθ·tanγ ÷ √(1 + cos²θ·tan²γ)、
  たての間かく L = a·√(1 − sin²θ·sin²γ)、ずれ V = b ÷ √(1 + cos²θ·tan²γ)
  点(i, j) = (i·S, jが奇数なら H, j·L ＋ iが奇数なら V)。どの平行四辺形も、平らなまま形が変わらない。
・紙：粗さ .82、両面。面ごとに1つの向きにして、折り目をくっきり見せる。折り目には、すれて白くなった細い線を入れる。谷は少し暗く。
・地図：ノイズで高さを作り、低い所は青い水、その上は緑、黄土色、茶、白と塗り分ける。細い等高線と太い等高線、うすい方眼、赤い道と両はしの丸印を描く。実在の地図は使わない。まわりは白い余白。画像は使わず、紙の上の場所から計算する。
・光：左の低い所から暖かい日ざしを1つ（#fff0d4）。まわりの光は弱めにして、面ごとの明暗を出す。影のふちはやわらかく。
・背景：明るい灰色がかった机 #dcd8cb。右に赤いえんぴつを1本置いて、大きさの手がかりにする。
・動き：1周15秒。86度（たたんだ形）→ 0.3〜3.6秒で9度までひらく → 5.6秒まで見せる → 56度で1.8秒止めて、山と谷を見せる → 86度へもどる。動き出しと止まりはゆっくり。
・カメラ：画角30度。ひらいた時は真上に近く、たたむと低く近よる。
・スマホの幅では、横8×たて9ますの縦長の地図にし、えんぴつは置かない。動きを減らす設定では、ひらいた地図で止める。`,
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
    sunAt(S, [-7.6, 4.4, -2.6],   .3, 3.8, '#fff0d4', 6.4); const floor = sweep(S, '#dcd8cb', { pool:[0, 0, nar ? 17 : 9, nar ? .8 : .5], back:-14, r:5, env:.8, rough:.8 });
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
          vec2 e = vec2(${(W / 2).toFixed(3)}, ${(HH / 2).toFixed(3)}) - abs(vF); c = mix(pap, c, step(.13, e.x) * step(.1, vF.y + ${(HH / 2).toFixed(3)} - .16) * step(.0, ${(HH / 2).toFixed(3)} - .1 - vF.y)); }
        vec2 k = min(vCe, 1. - vCe) * vec2(${B.toFixed(2)}, ${A.toFixed(2)}); float cr = min(k.x, k.y); c = mix(c, pap * 1.04, (1. - smoothstep(.002, .011, cr)) * .75); c *= .97 + .05 * hs(floor(vF * 190.)); diffuseColor.rgb = c * c * 1.02; }`,
      ao:'reflectedLight.indirectDiffuse *= mix(1., .32 + .68 * smoothstep(-.1, 1.1, vY / max(hi, .02)), fo);' });
    const map = S.add(g, m); map.frustumCulled = false; map.receiveShadow = map.castShadow = true;
    const put = (th) => { const c = Math.cos(th), s = Math.sin(th), q = Math.sqrt(1 + c * c * tg * tg), H = A * s * sg, SX = B * c * tg / q, L = A * Math.sqrt(1 - s * s * sg * sg), V = B / q, at = (i, j) => [i * SX - NX * SX / 2, (j & 1 ? H : 0) + .012, j * L + (i & 1 ? V : 0) - (NY * L + V) / 2]; let o = 0;
      for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++){ const p = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], a = p[0], b = p[1], d = p[3], ux = d[0] - a[0], uy = d[1] - a[1], uz = d[2] - a[2], vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l; for (const k of [0, 2, 1, 0, 3, 2]){ P[o] = p[k][0]; P[o + 1] = p[k][1]; P[o + 2] = p[k][2]; N[o] = nx; N[o + 1] = ny; N[o + 2] = nz; o += 3; } }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; U.fo.value = sm(0, 1, s); U.hi.value = H; S.size = [NX * SX, NY * L + V, H]; };
    // 三角の並び順を、頂点の並びに合わせる
    { const o = [0, 2, 1, 0, 3, 2], c = [[0, 0], [1, 0], [1, 1], [0, 1]], uv = g.attributes.uv, ce = g.attributes.ce; let q = 0; for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (const k of o){ const [a, b] = c[k]; uv.setXY(q, ...flat(i + a, j + b)); ce.setXY(q++, a, b); } }
    // 机の上の赤えんぴつ（大きさの手がかり）
    if (!nar){ const pen = S.group(), py = (m) => { m.rotation.z = PI / 2; return m; }, hexa = S.mat('#a8261b', .38), body = py(S.cyl(.078, 1.9, hexa, 6, pen)); body.material.flatShading = true; const c1 = py(S.cyl(.03, .26, S.mat('#d9b485', .8), 24, pen, .076)); c1.position.x = 1.08; const c2 = py(S.cyl(.002, .1, S.mat('#7d1a12', .6), 16, pen, .03)); c2.position.x = 1.26; const en = py(S.cyl(.079, .07, S.mat('#caa24c', .3, 1), 24, pen)); en.position.x = -.96; pen.position.set(4.7, .07, .5); pen.rotation.y = 1.25; pen.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
    const LOOP = 15, D2 = PI / 180; S.frame = (dt, t) => { const u = mod(t, LOOP), d = track([[0, 86], [.3, 86], [3.6, 9, ease.inOutCubic], [5.6, 9], [7.8, 56, ease.inOutCubic], [9.6, 56], [12.8, 86, ease.inOutCubic], [LOOP, 86]], u); put(d * D2); const z = inv(12, 84, d), e = lerp(1.12, .72, ease.inOutSine(z)), D = lerp(nar ? 11.4 : 9.4, nar ? 4.9 : 4.1, ease.inQuad(z)); S.cam.position.set(0, Math.sin(e) * D, Math.cos(e) * D + .1); S.cam.lookAt(0, .3 * z, lerp(.02, .12, z));
      say(d > 85.8 ? 'たたむと、広さは約1割' : d < 9.2 ? 'ひらくと、1枚の地図' : u < 5 ? '全部の折り目が、いっせいにひらく' : Math.abs(d - 56) < .3 ? '1ますずつは、平らなまま' : '全部の折り目が、いっせいに曲がる'); };
  }, { cam:[0, 7.6, 6.4], target:[0, 0, .1], fov:30, fit:1, bg:'#dcd8cb', still:5, orbit:false, label:'小さくたたまれた紙が、ジグザグの折り目からいっせいにひらいて、1枚の色つきの地図になる' }) });
const pickItems = (...k) => k.map(i => items[i]);
TABS.push({ id:'form', label:'形の変化', icon:'◩',
  intro:'形そのものが、別の形へ移っていく動きです。ただとけて入れかわるのではなく、<b>「やぶらない」「のばさない」「通りぬけない」のような決まりを1つ守ったまま</b>変わるので、目が形を追いつづけられます。陶器・石・木・真ちゅう・箔・和紙・七宝・ひも・紙と、素材と光は1件ごとに変えました。',
  sections:[
    { title:'平らな物が、立体になる', layout:'cards lg', items:pickItems(4, 3, 8) },
    { title:'曲げる・ねじる・締める', layout:'cards lg', items:pickItems(6, 5, 7) },
    { title:'裏返す・切る・向きを変える', layout:'cards lg', items:pickItems(0, 1, 2) },
  ] });
const day = '2026年12月23日';
VD.annotate(TABS, {
  '球の裏返し：穴をあけずに、中の色が外へ出る':{ source:[['Analytic sphere eversion using ruled surfaces（Bednorz・Bednorz。裏返しの式と数値の表。英語）', 'https://arxiv.org/abs/1711.10466'], ['Sphere eversion（Wikipedia。歴史と「折り目を作らない」という決まり。英語）', 'https://en.wikipedia.org/wiki/Sphere_eversion']], checked:day, verify:'面のすりぬけは許し、穴と、とがった折り目は作らない、という決まりは資料のとおりです。形は論文の式から計算しました。色と陶器の質感、時間、見る向きは、見やすいように決めた物です。本物の陶器では、面がすりぬけないので、この動きはできません。' },
  '石の立方体の輪切り：三角が六角になり、また三角にもどる':{ source:[['Cube（Wikipedia。対角線に直角な面の、正六角形。英語）', 'https://en.wikipedia.org/wiki/Cube']], checked:day, verify:'真ん中の切り口が正六角形になることは資料のとおりです。左から3枚目と6枚目の大きな三角は、六角に変わる少し手前の切り口です。形はどれも、立方体を面で切る計算から出しています。小さい三角は、同じ切り口を角と板の両方で見せているので、左右に2つずつあります。石の模様はノイズで作った物で、実在の石の種類ではありません。' },
  '月の彫刻：影は「日」、ななめに見ると「明」':{ source:[['Ambigram（Wikipedia。見る向きで別の字に見える立体。英語）', 'https://en.wikipedia.org/wiki/Ambigram']], checked:day, verify:'見る向きで別の字に見える立体があることは資料のとおりです。「月」と「日」を組み合わせて「明」に見せる形は、この見本のために作りました。ななめで読めるように、外側の2つの面だけを白くぬっています。回している途中の影は、字にはなりません。台の影は、字とまぎれるので消しています。実在の作品をまねた物ではありません。字の形は、直線だけでできた略した形です。' },
  '切り込みの板がドームになる：のばさず、回して広げる':{ source:[['Beyond Developable（Konaković ほか、2016年。三角の板をつないだ、広がる素材の設計。英語・PDF）', 'https://adg.csail.mit.edu/wp-content/uploads/2022/12/2016SIGGRAPH_RegularAuxetics.pdf']], checked:day, verify:'三角の板が角でつながって回り、長さが1〜2倍に広がること、半球まで作れることは資料のとおりです。見本は、曲面の上で角どうしが少しずれるので、つなぎ目を真ん中へ寄せています（三角の1辺に対して平均で約4〜5％、大きい所で約10％）。本物では、板がわずかに曲がってこのずれを受け持ちます。' },
  '箔の風船の字：のびない膜だから、ふちにしわが寄る':{ source:[['Mylar balloon（Wikipedia。のびない2枚の膜をふくらませた形と、ふちのしわ。英語）', 'https://en.wikipedia.org/wiki/Mylar_balloon_(geometry)']], checked:day, verify:'のびない膜をふくらませると、ふちに近いほどしわが強くなることは資料のとおりです。形は点と点の長さを保つ計算で、計算を軽くした誤差で、平均2〜4％のびています。細かいしわは、曲がりの内側と端に集まるように場所を決めて、面の向きに足して描いた物です。字が起き上がる動きと、ゆれは、決めた動きです。' },
  'ねじれて縮むちょうちん：1段ずつ、ぱちんと飛び移る':{ source:[['Harnessing the multi-stability of Kresling origami（Kaufmann・Li、2020年。縮みとねじれが同時に起き、落ち着く形が2つある。英語・PDF）', 'https://arxiv.org/pdf/2008.07421'], ['The delicate memory structure of origami switches（Jules ほか、2021年。段を重ねたクレスリング折りの飛び移り方。英語・PDF）', 'https://arxiv.org/pdf/2106.08243']], checked:day, verify:'縮むと同時にねじれること、伸びた形と縮んだ形の2つで落ち着くことは資料のとおりです。折り目が2.7〜3.3％のびるという数字は、見本の寸法から計算した物です。段ごとのかたさ、力の大きさ、紙のゆれは、1段ずつ見えるように決めました。縮んだ段は、落ち着く角度で紙が当たって止まることにしています。実在のちょうちんの作り方ではありません。' },
  'らせんの帯が花器になる：模様の大きさは、変わらない':{ source:[['Catenoid（Wikipedia。らせんの面との間を、のばさずに移る式。英語）', 'https://en.wikipedia.org/wiki/Catenoid'], ['Helicoid（Wikipedia。英語）', 'https://en.wikipedia.org/wiki/Helicoid']], checked:day, verify:'のびも縮みもしないで移れることと、その式は資料のとおりです。見本の式でも、2万か所で長さと角度を調べ、変わらないことを確かめました。動く途中で、帯の端どうしがすれちがう所があります。できあがる形は上も下もあいていて、底がありません。本物の七宝は固いので、このようには曲がりません。' },
  '本結びが締まる：ひもの太さが、形を決める':{ source:[['Reef knot（Wikipedia。本結びの形と使い道。英語）', 'https://en.wikipedia.org/wiki/Reef_knot']], checked:day, verify:'左右の向きがちがう半結びを2つ重ねた形であることは資料のとおりです。見本は、締まるまでの84枚の形すべてで、交わりが6か所、上下の順番も変わらないことを数えて確かめました。締まる直前の引っかかりと、太さがはずむ動きは、力が分かるように足した物です。ひもどうしのまさつは計算していません。資料には、2本のロープを本結びでつなぐと、ほどけて事故になることがあるので、支える用途には使わないようにとあります。' },
  '地図がひらくミウラ折り：全部の折り目が、いっせいに動く':{ source:[['Miura fold（Wikipedia。平行四辺形が平らなまま動くことと、宇宙の太陽電池パネルでの利用。英語）', 'https://en.wikipedia.org/wiki/Miura_fold']], checked:day, verify:'1つ1つの平行四辺形が平らなまま、続けて折れることと、日本の人工衛星の太陽電池パネルに使われたことは資料のとおりです。点の場所の式は、辺の長さと角度が変わらないことを1度ごとに計算して確かめました。地図の地形・道は、計算で作った架空の物です。本物の紙には厚みがあるので、見本ほど小さくはたためません。' },
});
})();

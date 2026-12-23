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


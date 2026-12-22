/* 3Dの動き表現集 — 空間とカメラ
   空間の美しさは「回りこむ光」で決まる。この見本では、部屋ごとに次の順で絵を作る：
   (1) 箱で組んだ部屋を細かい点に分け、点ごとに光の通り道を追って、壁や床から返る光をはじめに計算しておく（物が止まっていれば、カメラはどこへでも動ける）
   (2) 太陽だけは、影の地図で毎回くっきり落とす
   (3) 明るさの幅を残したまま描き、接する所の影・ぼけ・にじむ光・フィルムの色を後からかける */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm, Spring } = MX, PI = Math.PI;
const items = [];
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const smoother = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
// 左上の一言。時刻ではなく、計算した状態（位置・画角・開き）から決めて出す
const caption = (S, color) => { const p = document.createElement('p'); p.className = 'mx-d-space-cap' + (/^#[ef]/.test(color) ? ' mx-d-space-lt' : ' mx-d-space-dk'); p.style.color = color; p.setAttribute('aria-hidden', 'true'); S.box.append(p); let was = null; return (s) => { if (s !== was){ was = s; p.textContent = s; } }; };
const NOISE = `
float h1(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float h2(vec2 p){ return h1(vec3(p, 7.)); }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fb(vec3 p){ return vn(p) * .5 + vn(p * 2.03 + 7.1) * .27 + vn(p * 4.1 + 3.7) * .15 + vn(p * 8.3 + 1.3) * .08; }
`;
const PACK = 'gl_FragColor.rgb = max(gl_FragColor.rgb, 0.); gl_FragColor.rgb /= 1. + max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));';   // 明るさの幅を0〜1にたたむ（ふちのギザギザを防ぐ）
const QV = 'varying vec2 v; void main(){ v = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
// 影のふちを、さえぎる物までの距離でぼかす。uPen＝光の大きさ
const SOFT = `
uniform float uPen, uOut;
float spShadow(sampler2D m, vec2 ms, float inten, float bias, float rad, vec4 c){
  c.xyz /= c.w; if (c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1. || c.z > 1.) return uOut; c.z += bias;
  float a = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, bl = 0., n = 0., R = max(uPen * .25, 1.5 / ms.x);
  for (int i = 0; i < 10; i++){ float r = sqrt((float(i) + .5) / 10.) * R, th = float(i) * 2.39996 + a; float d = unpackRGBAToDepth(texture2D(m, c.xy + vec2(cos(th), sin(th)) * r)); if (d < c.z){ bl += d; n++; } }
  if (n < .5) return 1.; float w = clamp((c.z - bl / n) * uPen, 1.1 / ms.x, R), s = 0.;
  for (int i = 0; i < 18; i++){ float r = sqrt((float(i) + .5) / 18.) * w, th = float(i) * 2.39996 + a * 1.7; s += step(c.z, unpackRGBAToDepth(texture2D(m, c.xy + vec2(cos(th), sin(th)) * r))); }
  return s / 18.;
}
`;
const AGX = `
vec3 agx(vec3 c){ c = mat3(.856627153315983, .137318972929847, .11189821299995, .0951212405381588, .761241990602591, .0767994186031903, .0482516061458583, .101439036467562, .811302368396859) * c; c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0., 1.);
  vec3 x2 = c * c, x4 = x2 * x2; c = 15.5 * x4 * x2 - 40.14 * x4 * c + 31.96 * x4 - 6.868 * x2 * c + .4298 * x2 + .1191 * c - .00232; return c; }
vec3 agxOut(vec3 c){ c = mat3(1.1271005818144368, -.1413297634984383, -.14132976349843826, -.11060664309660323, 1.157823702216272, -.11060664309660294, -.016493938717834573, -.016493938717834257, 1.2519364065950405) * c; return pow(max(c, 0.), vec3(2.2)); }
`;
/* 舞台：S（MX.view3）の上に、別の世界 F.world を持つ。o: px（描く画素の上限）, ao, bloom, look（色の仕上げ）, air（遠くの空気。vec3 air(vec3 c, vec3 p, float d) の本体）, dof（true でぼけを使う）, u（足す値） */
function film(S, o = {}){
  const { T, G, cv } = S, r = G.r, k = Math.min(1, Math.sqrt((o.px || 1.0e6) / (cv.width * cv.height))), W = Math.round(cv.width * k), H = Math.round(cv.height * k), hf = { type:T.HalfFloatType, format:T.RGBAFormat }, trash = [], keep = (x) => (trash.push(x), x);
  const F = { T, W, H, world:new T.Scene(), cam:S.cam, trash, keep, boxes:[], lights:[], P:[], N:[], parts:new Map(), dyn:[] };
  S.F = F; S.tone = T.NoToneMapping; S.exposure = 1; S.offs.push(() => { F.world.traverse(x => { if (x.geometry) x.geometry.dispose(); [].concat(x.material || []).forEach(m => m.dispose()); if (x.isLight && x.dispose) x.dispose(); }); trash.forEach(x => x.dispose()); });
  // 全部の素材で共通の値
  const C = F.common = { uLa:{ value:null }, uLb:{ value:null }, uLm:{ value:new T.Vector4(1, 1, 0, 1) }, uProbe:{ value:-1 }, uGi:{ value:1 }, uSpo:{ value:o.spo ?? 1.6 }, uPen:{ value:o.pen ?? .02 }, uTime:{ value:0 }, uOut:{ value:o.out ?? 1 } };
  // 素材。p は MeshPhysicalMaterial の値。x: col・rough（色と粗さを変える式）, bump（高さの関数の本体）, amp, eps, emit（光る色の式）, cookie（太陽に掛ける式）, vert（点を動かす式）, pars, u, dyn（動く物）
  F.mat = (p, x = {}) => { const m = new T.MeshPhysicalMaterial({ envMapIntensity:1, ...p }), src = [x.pars, x.col, x.rough, x.bump, x.amp, x.eps, x.emit, x.cookie, x.vert, x.vpars, x.dyn, x.end].join('¦');
    m.customProgramCacheKey = () => 'sp' + src; m.userData.dyn = !!x.dyn; m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, C, x.u || {}); if (x.dyn) sh.uniforms.uProbe = m.userData.probe = { value:x.dyn === true ? 0 : x.dyn };
      sh.vertexShader = `varying vec3 vWp, vWn, vIr; varying vec3 vTi; varying vec4 vLo; uniform highp sampler2D uLa, uLb; uniform vec4 uLm; uniform float uProbe, uTime; ${x.dyn ? '' : 'attribute float lm; attribute vec3 tint; attribute vec4 loc;'}
        vec3 lmAt(float i){ i = floor(i + .5); ivec2 q = ivec2(int(mod(i, 512.)), int(floor(i / 512.))); vec3 a = texelFetch(uLa, q, 0).rgb * uLm.x; if (uLm.z > 0.) a = mix(a, texelFetch(uLb, q, 0).rgb * uLm.y, uLm.z); return a; }
        vec3 cube(float i, vec3 n){ vec3 w = n * n; return w.x * lmAt(i + (n.x > 0. ? 0. : 1.)) + w.y * lmAt(i + (n.y > 0. ? 2. : 3.)) + w.z * lmAt(i + (n.z > 0. ? 4. : 5.)); }
        ${x.vpars || ''}\n` + sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (x.nvert || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (x.vert || '')).replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 q = vec4(transformed, 1.); vec3 nn = objectNormal;
        #ifdef USE_INSTANCING
          q = instanceMatrix * q; nn = mat3(instanceMatrix) * nn;
        #endif
        vWp = (modelMatrix * q).xyz; vWn = normalize(mat3(modelMatrix) * nn);
        ${x.dyn ? 'vLo = vec4(position, 0.); vTi = vec3(1.); float pf = fract(uProbe), pi = floor(uProbe) * 6.; vIr = mix(cube(pi, vWn), cube(pi + 6., vWn), pf);' : 'vLo = loc; vTi = tint; vIr = lmAt(lm);'} }`);
      let f = sh.fragmentShader;
      f = f.replace('#include <common>', '#include <common>\nvarying vec3 vWp, vWn, vIr; varying vec3 vTi; varying vec4 vLo; uniform float uGi, uSpo, uTime;' + NOISE + (x.pars || '') + (x.bump ? `\nfloat bump(vec3 p, vec3 q){ ${x.bump} }` : ''));
      f = f.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#ifdef USE_SHADOWMAP\n' + SOFT + '\n#define getShadow spShadow\n#endif');
      f = f.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= vTi;\n' + (x.col || '')); if (x.rough) f = f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + x.rough);
      if (x.bump) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 bp = vWp, bq = vLo.xyz; float e = ${(x.eps || .004).toFixed(5)}, b0 = bump(bp, bq); vec3 ex = dFdx(vWp), ey = dFdy(vWp), qx = dFdx(vLo.xyz), qy = dFdy(vLo.xyz); float lx = max(length(ex), 1e-5), ly = max(length(ey), 1e-5), sx = max(e, lx), sy = max(e, ly);
          float dx = (bump(bp + ex / lx * sx, bq + qx / lx * sx) - b0) / sx, dy = (bump(bp + ey / ly * sy, bq + qy / ly * sy) - b0) / sy; vec3 vx = normalize(ex), vy = normalize(ey), n0 = normalize(vWn), r1 = cross(vy, n0), r2 = cross(n0, vx); float det = dot(vx, r1); vec3 g = sign(det) * (dx * r1 + dy * r2) / max(abs(det), .2);
          float fade = clamp(${(x.fade || 6).toFixed(2)} * e / max(lx, ly), 0., 1.); normal = normalize(normal - (viewMatrix * vec4(g, 0.)).xyz * ${(x.amp || .02).toFixed(5)} * fade * faceDirection); }`);
      if (x.emit) f = f.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += ' + x.emit + ';');
      if (x.cookie) f = f.replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace(/RE_Direct\( directLight, geometryPosition/g, `directLight.color *= ${x.cookie}; RE_Direct( directLight, geometryPosition`));
      f = f.replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        iblIrradiance *= 0.; irradiance += vIr * uGi; { float oc = clamp(dot(vIr * uGi, vec3(.333)) * uSpo, 0., 1.); radiance *= oc;
        #ifdef USE_CLEARCOAT
          clearcoatRadiance *= oc;
        #endif
        }`);
      f = f.replace('#include <opaque_fragment>', (x.end || '') + '\n#include <opaque_fragment>').replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + PACK); sh.fragmentShader = f; };
    return m; };
  // 光る面や空など、光の計算をしない素材。body で vec3 c を決める
  F.flat = (body, x = {}) => new T.ShaderMaterial({ uniforms:{ ...(x.u || {}), uTime:C.uTime }, side:x.side ?? T.DoubleSide, transparent:!!x.transparent, depthWrite:x.depthWrite ?? !x.transparent, vertexShader:'varying vec3 vWp, vO; varying vec2 vUv; uniform float uTime; ' + (x.vpars || '') + ' void main(){ vO = position; vUv = uv; vec4 q = vec4(position, 1.);\n#ifdef USE_INSTANCING\nq = instanceMatrix * q;\n#endif\n' + (x.vert || '') + ' q = modelMatrix * q; vWp = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }', fragmentShader:'varying vec3 vWp, vO; varying vec2 vUv; uniform float uTime;' + NOISE + (x.pars || '') + `void main(){ vec3 c = vec3(0.); float al = 1.; ${body} gl_FragColor = vec4(c, al); ${PACK} }` });
  // 形を足す。同じ素材は1つにまとめる。m は置き場所の行列
  const M = new T.Matrix4(), nm = new T.Matrix3(), va = new T.Vector3();
  let uid = 1;
  F.put = (mat, geo, m, x = {}) => { const key = mat.uuid + (x.grp || ''); let b = F.parts.get(key); if (!b) F.parts.set(key, b = { mat, grp:x.grp, p:[], n:[], t:[], l:[], m:[], i:[], cast:x.cast !== false }); const g = geo, P = g.attributes.position, N = g.attributes.normal, L = g.attributes.loc || P, o0 = b.p.length / 3, id = x.id ?? (uid++ * .61803) % 1, t = x.tint || [1, 1, 1], ix = g.index; nm.getNormalMatrix(m || M.identity()); const mm = m || M;
    const lm0 = F.P.length / 4; for (let i = 0; i < P.count; i++){ va.fromBufferAttribute(P, i).applyMatrix4(mm); b.p.push(va.x, va.y, va.z); const w = [va.x, va.y, va.z]; va.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); b.n.push(va.x, va.y, va.z); const e = x.off ?? .012; F.P.push(w[0] + va.x * e, w[1] + va.y * e, w[2] + va.z * e, 1); F.N.push(va.x, va.y, va.z, 0); b.t.push(t[0], t[1], t[2]); b.l.push(L.getX(i), L.getY(i), L.getZ(i), id); b.m.push(lm0 + i); }
    if (ix) for (let i = 0; i < ix.count; i++) b.i.push(o0 + ix.getX(i)); else for (let i = 0; i < P.count; i++) b.i.push(o0 + i); return id; };
  // 角をわずかに丸めた箱。広い面は step ごとに点を足す（回りこむ光をなめらかに受けるため）。x: yaw, bevel, step, solid（光をさえぎる箱として数えるか）, alb, em
  const grid = (h, b, st) => { if (!b){ const n = Math.max(1, Math.ceil(2 * h / st)); return Array.from({ length:n + 1 }, (_, i) => -h + 2 * h * i / n); } const a = [-h, -h + b], n = Math.max(1, Math.ceil((2 * h - 2 * b) / st)); for (let i = 1; i <= n; i++) a.push(-h + b + (2 * h - 2 * b) * i / n); a.push(h); return a; };
  F.boxGeo = (w, h, d, b, st) => { const H = [w / 2, h / 2, d / 2], P = [], N = [], I = []; b = Math.min(b, w * .45, h * .45, d * .45); const G3 = H.map(q => grid(q, b, st));
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]){ const u = (a + 1) % 3, v2 = (a + 2) % 3, U = G3[u], V = G3[v2], o0 = P.length / 3; for (const y of V) for (const x of U){ const p = [0, 0, 0]; p[a] = s * H[a]; p[u] = x; p[v2] = y; const c = p.map((q, i) => clamp(q, -(H[i] - b), H[i] - b)), e = b ? p.map((q, i) => q - c[i]) : [0, 0, 0].map((_, i) => i === a ? s : 0), l = Math.hypot(...e) || 1; P.push(...c.map((q, i) => q + e[i] / l * b)); N.push(...e.map(q => q / l)); }
      const n = U.length; for (let j = 0; j < V.length - 1; j++) for (let i = 0; i < n - 1; i++){ const q = o0 + j * n + i; s > 0 ? I.push(q, q + 1, q + n + 1, q, q + n + 1, q + n) : I.push(q, q + n + 1, q + 1, q, q + n, q + n + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; };
  F.solid = (x, y, z, w, h, d, yaw = 0, alb = [.6, .6, .6], em = [0, 0, 0]) => { const b = { c:[x, y, z], h:[w / 2, h / 2, d / 2], yaw, alb, em, on:true }; F.boxes.push(b); return b; };
  const mb = new T.Matrix4(), e0 = new T.Euler(), qa = new T.Quaternion(), one = new T.Vector3(1, 1, 1), at = new T.Vector3();
  F.box = (mat, w, h, d, x, y, z, k = {}) => { const g = F.boxGeo(w, h, d, k.bevel ?? .008, k.step ?? .28); mb.compose(at.set(x, y, z), qa.setFromEuler(e0.set(k.rx || 0, k.yaw || 0, k.rz || 0, 'YXZ')), one); F.put(mat, g, mb, k); g.dispose(); return k.solid === false ? null : F.solid(x, y, z, w, h, d, k.yaw || 0, k.alb, k.em); };
  F.at = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));
  F.probe = (x, y, z) => { const i = F.probes = (F.probes || 0) + 1; (F.pr = F.pr || []).push([x, y, z]); return i - 1; };
  // 太陽（影の地図）
  F.sun = (at, to, color, I, R, near = .5, far = 60, map = 2048) => { const s = F.sunL = new T.DirectionalLight(color, I); s.position.set(...at); s.target.position.set(...to); s.castShadow = true; s.shadow.mapSize.set(map, map); Object.assign(s.shadow.camera, { left:-R, right:R, top:R, bottom:-R, near, far }); s.shadow.bias = -.0006; s.shadow.normalBias = .02; s.shadow.autoUpdate = false; s.shadow.needsUpdate = true; F.world.add(s, s.target); return s; };
  // まとめて形にする。動く物の明るさを知るための点（probe）は、ばんごうの前に置く
  F.build = () => { const np = (F.pr || []).length * 6, tp = [], tn = []; (F.pr || []).forEach(p => [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(n => { tp.push(...p, 1); tn.push(...n, 0); })); const P = tp.concat(F.P), N = tn.concat(F.N), n = P.length / 4;
    // 箱の中に埋まった点は、となりの見えている点の明るさを借りる（すき間の黒い線を防ぐ）
    const bad = new Uint8Array(n); for (const b of F.boxes){ if (b.ghost) continue; const c = Math.cos(b.yaw), s = Math.sin(b.yaw), R = Math.hypot(...b.h) + .01; for (let i = np; i < n; i++){ const x = P[i * 4] - b.c[0], y = P[i * 4 + 1] - b.c[1], z = P[i * 4 + 2] - b.c[2]; if (x > R || x < -R || z > R || z < -R || y > b.h[1] + .004 || y < -b.h[1] - .004) continue; const u = c * x - s * z, w = s * x + c * z; if (Math.abs(u) < b.h[0] + .004 && Math.abs(w) < b.h[2] + .004) bad[i] = 1; } }
    const map = new Int32Array(n); for (let i = 0; i < n; i++) map[i] = i;
    F.grp = {}; for (const b of F.parts.values()){ const mat = b.mat; for (let q = 0; q < 8; q++){ let ch = 0; for (let i = 0; i < b.i.length; i += 3){ const t = [b.i[i], b.i[i + 1], b.i[i + 2]].map(j => b.m[j] + np); for (let a = 0; a < 3; a++) if (bad[t[a]] === 1) for (let c = 0; c < 3; c++) if (!bad[t[c]]){ map[t[a]] = map[t[c]]; bad[t[a]] = 2; ch = 1; break; } } for (let i = 0; i < n; i++) if (bad[i] === 2) bad[i] = 0; if (!ch) break; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); g.setAttribute('tint', new T.Float32BufferAttribute(b.t, 3)); g.setAttribute('loc', new T.Float32BufferAttribute(b.l, 4)); g.setAttribute('lm', new T.Float32BufferAttribute(b.m.map(j => map[j + np]), 1)); g.setIndex(b.i); const me = b.mesh = new T.Mesh(g, mat); me.castShadow = b.cast; me.receiveShadow = true; me.frustumCulled = false; if (b.grp) (F.grp[b.grp] || F.world.add(F.grp[b.grp] = new T.Group()) && F.grp[b.grp]).add(me); else F.world.add(me); }
    const TH = Math.ceil(n / 512), tex = (a) => { const d = new Float32Array(512 * TH * 4); d.set(a); const t = keep(new T.DataTexture(d, 512, TH, T.RGBAFormat, T.FloatType)); t.needsUpdate = true; return t; }; F.TH = TH; F.count = n; F.tp = tex(P); F.tn = tex(N); F.P = F.N = null; F.tris = [...F.parts.values()].reduce((a, b) => a + b.i.length / 3, 0); };
  // 光の通り道を追う（最大3回はね返る）。全部の点で同じ向きの組を使うので、ざらつきが出ない。返り値は明るさの絵
  F.bake = (k = {}) => { const bx = F.boxes.filter(b => b.on && !b.ghost), nb = bx.length, d = new Float32Array(4 * 4 * nb); bx.forEach((b, i) => { d.set([...b.c, Math.cos(b.yaw), ...b.h, Math.sin(b.yaw), ...b.alb, 0, ...b.em, 0], i * 16); }); const tb = new T.DataTexture(d, 4, nb, T.RGBAFormat, T.FloatType); tb.needsUpdate = true;
    const mk = () => new T.WebGLRenderTarget(512, F.TH, { type:T.FloatType, format:T.RGBAFormat, depthBuffer:false, minFilter:T.NearestFilter, magFilter:T.NearestFilter }); let A = mk(), B = mk(); const L = F.lights, nl = L.length, s = F.sunL, sd = s ? s.position.clone().sub(s.target.position).normalize() : new T.Vector3(0, 1, 0), sc = s ? s.color.clone().multiplyScalar(s.intensity) : new T.Color(0, 0, 0);
    const m = new T.ShaderMaterial({ depthTest:false, depthWrite:false, uniforms:{ tP:{ value:F.tp }, tN:{ value:F.tn }, tB:{ value:tb }, tA:{ value:null }, uI:{ value:0 }, uSd:{ value:sd }, uSc:{ value:new T.Vector3(sc.r, sc.g, sc.b) }, uL:{ value:nl ? L.map(l => new T.Vector4(...l.at, l.r || .05)) : [new T.Vector4()] }, uLc:{ value:nl ? L.map(l => new T.Vector3(...l.col)) : [new T.Vector3()] }, ...(k.u || {}) }, vertexShader:'void main(){ gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader:`precision highp float; precision highp int; uniform highp sampler2D tP, tN, tB, tA; uniform float uI; uniform vec3 uSd, uSc; uniform vec4 uL[${nl || 1}]; uniform vec3 uLc[${nl || 1}];
        ${NOISE} ${k.pars || ''} vec3 sky(vec3 d){ ${k.sky || 'return vec3(0.);'} }
        float hit(vec3 o, vec3 d, float mx, out vec3 n, out int id){ float t = mx; id = -1; n = vec3(0.); for (int i = 0; i < ${nb}; i++){ vec4 a = texelFetch(tB, ivec2(0, i), 0), b = texelFetch(tB, ivec2(1, i), 0); vec3 p = o - a.xyz, q = d; p.xz = vec2(a.w * p.x - b.w * p.z, b.w * p.x + a.w * p.z); q.xz = vec2(a.w * q.x - b.w * q.z, b.w * q.x + a.w * q.z); q += vec3(lessThan(abs(q), vec3(1e-7))) * 1e-6; vec3 iv = 1. / q, k = abs(iv) * b.xyz, c = -iv * p, t1 = c - k, t2 = c + k; float tn = max(max(t1.x, t1.y), t1.z), tf = min(min(t2.x, t2.y), t2.z); if (tn < tf && tn > 1e-4 && tn < t){ t = tn; id = i; vec3 e = -sign(q) * step(t1.yzx, t1.xyz) * step(t1.zxy, t1.xyz); n = vec3(a.w * e.x + b.w * e.z, e.y, -b.w * e.x + a.w * e.z); } } return t; }
        bool clear(vec3 o, vec3 d, float mx){ for (int i = 0; i < ${nb}; i++){ vec4 a = texelFetch(tB, ivec2(0, i), 0), b = texelFetch(tB, ivec2(1, i), 0); vec3 p = o - a.xyz, q = d; p.xz = vec2(a.w * p.x - b.w * p.z, b.w * p.x + a.w * p.z); q.xz = vec2(a.w * q.x - b.w * q.z, b.w * q.x + a.w * q.z); q += vec3(lessThan(abs(q), vec3(1e-7))) * 1e-6; vec3 iv = 1. / q, k = abs(iv) * b.xyz, c = -iv * p, t1 = c - k, t2 = c + k; float tn = max(max(t1.x, t1.y), t1.z), tf = min(min(t2.x, t2.y), t2.z); if (tn < tf && tf > 1e-3 && tn < mx) return false; } return true; }
        vec3 cosd(vec3 n, vec2 u){ float a = u.x * 6.2831853, r = sqrt(u.y); vec3 t = normalize(abs(n.y) > .9 ? cross(n, vec3(1., 0., 0.)) : cross(n, vec3(0., 1., 0.))), b = cross(n, t); return normalize(t * cos(a) * r + b * sin(a) * r + n * sqrt(max(0., 1. - u.y))); }
        vec2 sq(float i, vec2 g){ return fract(.5 + i * g); }
        vec3 lit(vec3 p, vec3 n, float i, bool first){ vec3 e = vec3(0.); float c = dot(n, uSd); if (!first && c > 0. && uSc.x + uSc.y + uSc.z > 0. && clear(p, uSd, 1e4)) e += uSc * c * SUNK;
          ${nl ? `for (int j = 0; j < ${nl}; j++){ vec2 u = sq(i + float(j) * 17., vec2(.8191725134, .6710436067)); float z = u.x * 2. - 1., a = u.y * 6.2832; vec3 q = uL[j].xyz + uL[j].w * vec3(sqrt(1. - z * z) * cos(a), z, sqrt(1. - z * z) * sin(a)), l = q - p; float D = length(l); l /= D; float w = dot(n, l); if (w > 0. && clear(p, l, D)) e += uLc[j] * w / max(D * D, .02); }` : ''} return e; }
        void main(){ ivec2 px = ivec2(gl_FragCoord.xy); vec4 P = texelFetch(tP, px, 0); vec3 n = texelFetch(tN, px, 0).xyz, sum = vec3(0.); if (P.w < .5){ gl_FragColor = vec4(0.); return; }
          for (int s = 0; s < 4; s++){ float i = uI + float(s); vec3 p = P.xyz, m = n, th = vec3(3.14159265), c = lit(p, m, i, true); vec3 thE = vec3(1.);
            for (int b = 0; b < ${k.bounce || 3}; b++){ vec2 g = b == 0 ? vec2(.7548776662, .5698402910) : b == 1 ? vec2(.3819660113, .7236067977) : vec2(.2360679775, .8541019662); vec3 d = cosd(m, sq(i * (b == 0 ? 1. : 1. + float(b)) , g)), hn; int id; float t = hit(p, d, 1e4, hn, id); if (id < 0){ c += th * sky(d); break; } vec3 al = texelFetch(tB, ivec2(2, id), 0).rgb, em = texelFetch(tB, ivec2(3, id), 0).rgb; c += th * em; th *= al; p += d * t + hn * .004; m = hn; c += th * lit(p, m, i, false) / 3.14159265; }
            sum += c; } gl_FragColor = texelFetch(tA, px, 0) + vec4(sum, 1.); }`.replace('SUNK', k.sunk || '1.') });
    const q = new T.Mesh(new T.PlaneGeometry(2, 2), m); q.frustumCulled = false; const sc2 = new T.Scene(), cc = new T.Camera(); sc2.add(q); const n = k.spp || 192, st = r.getScissorTest(), c0 = r.getClearColor(new T.Color()), a0 = r.getClearAlpha(); r.setScissorTest(false); r.setClearColor(0, 0); r.setRenderTarget(A); r.clear();
    for (let i = 0; i < n; i += 4){ m.uniforms.tA.value = A.texture; m.uniforms.uI.value = i; r.setRenderTarget(B); r.render(sc2, cc); [A, B] = [B, A]; }
    r.setRenderTarget(null); r.setClearColor(c0, a0); r.setScissorTest(st); B.dispose(); m.dispose(); q.geometry.dispose(); tb.dispose(); keep(A); A.k = 1 / n; if (!C.uLa.value) F.useLight(A); return A; };
  F.useLight = (a, b, mix = 0) => { C.uLa.value = a.texture; C.uLb.value = (b || a).texture; C.uLm.value.set(a.k, (b || a).k, mix, 1); };
  // その場所から見たまわりを写し、つやのある物の映りこみに使う
  F.reflect = (x, y, z, res = 128) => { const rt = new T.WebGLCubeRenderTarget(res, { type:T.HalfFloatType }), cc = new T.CubeCamera(.05, 200, rt); cc.position.set(x, y, z); F.world.add(cc); const st = r.getScissorTest(); r.setScissorTest(false); const c0 = r.getClearColor(new T.Color()), a0 = r.getClearAlpha(); r.setClearColor(0, 1); if (F.sunL) F.sunL.shadow.needsUpdate = true;
    const un = new T.ShaderMaterial({ side:T.BackSide, depthTest:false, uniforms:{ t:{ value:rt.texture } }, vertexShader:'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader:'uniform samplerCube t; varying vec3 d; void main(){ vec3 c = textureCube(t, vec3(-d.x, d.y, d.z)).rgb; c /= max(1. - max(c.r, max(c.g, c.b)), .02); gl_FragColor = vec4(min(c, 24.), 1.); }' });
    cc.update(r, F.world); F.world.remove(cc); const s2 = new T.Scene(), bm = new T.Mesh(new T.SphereGeometry(5, 32, 24), un); s2.add(bm); const pm = new T.PMREMGenerator(r), e = keep(pm.fromScene(s2, 0)); pm.dispose(); rt.dispose(); un.dispose(); bm.geometry.dispose(); r.setClearColor(c0, a0); r.setScissorTest(st); r.setRenderTarget(null); F.world.environment = e.texture; return e.texture; };

  /* ---- 描く順番：世界 → 接する所の影 → 空気 → ぼけ → にじむ光 → 色の仕上げ ---- */
  const main = F._main = keep(new T.WebGLRenderTarget(W, H, { ...hf, samples:4 })); main.depthTexture = keep(new T.DepthTexture(W, H, T.UnsignedIntType));
  const rt = (w, h) => keep(new T.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { ...hf, depthBuffer:false })), aoT = rt(W / 2, H / 2), hdr = rt(W, H), dofT = o.dof ? rt(W, H) : null;
  const qs = new T.Scene(), qc = new T.Camera(), qg = keep(new T.PlaneGeometry(2, 2)), qm = new T.Mesh(qg); qm.frustumCulled = false; qs.add(qm);
  const cu = { uInv:{ value:new T.Vector4() }, uNF:{ value:new T.Vector2() }, uRes:{ value:new T.Vector2(W, H) }, uCm:{ value:new T.Matrix4() }, uCp:{ value:new T.Vector3() } };
  const DEP = `uniform highp sampler2D tD; uniform vec4 uInv; uniform vec2 uNF, uRes; float lz(float d){ return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); } vec3 vp(vec2 u){ float z = lz(texture2D(tD, u).r); return vec3((u * 2. - 1.) * uInv.xy * z, -z); } vec3 vpl(vec2 u){ ivec2 q = ivec2(clamp(u, 0., .9999) * uRes); float z = lz(texelFetch(tD, q, 0).r); return vec3(((vec2(q) + .5) / uRes * 2. - 1.) * uInv.xy * z, -z); }`;
  const pass = (fs, u, x) => { const m = keep(new T.ShaderMaterial({ depthTest:false, depthWrite:false, uniforms:{ ...cu, ...u }, vertexShader:QV, fragmentShader:'varying vec2 v;' + fs, ...x })); return m; };
  const run = (m, target) => { qm.material = m; r.setRenderTarget(target); r.render(qs, qc); };
  const aoM = pass(DEP + `uniform float uR; void main(){ vec2 e = 1. / uRes; vec3 p = vpl(v); if (-p.z > uNF.y * .9){ gl_FragColor = vec4(1.); return; } vec3 a = vpl(v + vec2(e.x, 0.)) - p, b = p - vpl(v - vec2(e.x, 0.)), c = vpl(v + vec2(0., e.y)) - p, d = p - vpl(v - vec2(0., e.y)); vec3 n = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(d.z) ? c : d));
    float ph = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, s = 0., R = uR, sr = min(R / (-p.z * uInv.y) * .5, .22); for (int i = 0; i < 14; i++){ float r = (float(i) + .5) / 14., th = float(i) * 2.39996 * 1.7 + ph; vec2 o = vec2(cos(th) * uRes.y / uRes.x, sin(th)) * r * sr; vec3 q = vpl(v + o) - p; float l2 = dot(q, q), f = max(0., 1. - l2 / (R * R)); s += f * max(0., dot(q, n) - .006 * -p.z * .25 - .002) / (l2 + .0004) * sqrt(l2 + .0004); } gl_FragColor = vec4(clamp(1. - s / 14. * 2.2, 0., 1.), 0., 0., 1.); }`, { tD:{ value:main.depthTexture }, uR:{ value:o.aoR ?? .35 } });
  const resM = pass(DEP + `uniform sampler2D tC, tAo; uniform mat4 uCm; uniform vec3 uCp; uniform float uAo; ${Object.entries(o.u || {}).map(([n, q]) => `uniform ${q.value.isVector4 ? 'vec4' : q.value.isVector3 ? 'vec3' : q.value.isColor ? 'vec3' : q.value.isVector2 ? 'vec2' : 'float'} ${n};`).join('')} ${NOISE} vec3 air(vec3 c, vec3 p, float d){ ${o.air || 'return c;'} } void main(){ vec3 c = texture2D(tC, v).rgb; c /= max(1. - max(c.r, max(c.g, c.b)), .004); vec3 p = vpl(v); float z = -p.z, a = 0., w = 0.; vec2 e = 2. / uRes; for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++){ vec2 u = v + (vec2(x, y) + .5) * e; float k = max(.0001, 1. - abs(lz(texture2D(tD, u).r) - z) / (z * .04 + .02)); a += texture2D(tAo, u).r * k; w += k; } a /= w; a = mix(1., a, uAo); c *= mix(vec3(a), pow(vec3(a), vec3(.75, .95, 1.1)), .5); vec3 wp = (uCm * vec4(p, 1.)).xyz; c = air(c, wp, length(wp - uCp)); gl_FragColor = vec4(min(c, 60.), z); }`, { tD:aoM.uniforms.tD, tC:{ value:main.texture }, tAo:{ value:aoT.texture }, uAo:{ value:o.ao ?? .8 }, ...(o.u || {}) });
  // ぼけ：uDof = ピントの距離, 口径（ぼけの強さ。画面の高さに対する比）, 上限
  const dofU = F.dof = { uDof:{ value:new T.Vector3(5, 0, .03) } }, dofM = o.dof && pass(`uniform sampler2D tC; uniform vec2 uRes; uniform vec3 uDof; float coc(float z){ return clamp(uDof.y * abs(z - uDof.x) / max(z, .01), 0., uDof.z); } void main(){ vec4 c = texture2D(tC, v); float c0 = coc(c.a), a = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, asp = uRes.y / uRes.x; vec3 s = c.rgb; float w = 1.; for (int i = 0; i < 56; i++){ float r = sqrt((float(i) + .5) / 56.), th = float(i) * 2.39996 + a; float R = r * uDof.z; vec4 q = texture2D(tC, v + vec2(cos(th) * asp, sin(th)) * R); float k = coc(q.a); if (q.a > c.a) k = min(k, max(c0, .0006)); float m = smoothstep(R - .0016, R + .0016, k) / max(k * k, 4e-6); s += q.rgb * m * 4e-6; w += m * 4e-6; } gl_FragColor = vec4(s / w, c.a); }`, { tC:{ value:hdr.texture }, ...dofU });
  const nM = 5, mips = Array.from({ length:nM }, (_, i) => rt(W >> (i + 1), H >> (i + 1))), ups = Array.from({ length:nM - 1 }, (_, i) => rt(W >> (i + 1), H >> (i + 1)));
  const dnM = pass('uniform sampler2D t; uniform vec2 e; uniform float uCl; void main(){ vec3 s = vec3(0.); for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++){ vec2 o = (vec2(x, y) - .5) * 2.; s += min(texture2D(t, v + o * e).rgb, uCl) * .2; } s += min(texture2D(t, v).rgb, uCl) * .2; gl_FragColor = vec4(s, 1.); }', { t:{ value:null }, e:{ value:new T.Vector2() }, uCl:{ value:30 } });
  const upM = pass('uniform sampler2D t, t2; uniform vec2 e; void main(){ vec3 s = texture2D(t, v).rgb * 4.; s += (texture2D(t, v + vec2(e.x, 0.)).rgb + texture2D(t, v - vec2(e.x, 0.)).rgb + texture2D(t, v + vec2(0., e.y)).rgb + texture2D(t, v - vec2(0., e.y)).rgb) * 2. + texture2D(t, v + e).rgb + texture2D(t, v - e).rgb + texture2D(t, v + vec2(e.x, -e.y)).rgb + texture2D(t, v + vec2(-e.x, e.y)).rgb; gl_FragColor = vec4(texture2D(t2, v).rgb + s / 16. * 1.1, 1.); }', { t:{ value:null }, t2:{ value:null }, e:{ value:new T.Vector2() } });
  // 色の仕上げ。uGr = 彩度, 明暗差, 色温度（+で暖かい）, 周辺の暗さ
  F.ex = { value:o.exposure ?? 1 }; F.grade = { value:new T.Vector4(...(o.grade || [1.1, 1.12, 0, .3])) }; F.blm = { value:o.bloom ?? .06 };
  const outM = pass(AGX + `uniform sampler2D tC, tBl; uniform float uEx, uBl, uT; uniform vec4 uGr; uniform vec2 uRes; ${o.finU || ''} float hh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ vec2 e = 1. / uRes; vec3 c0 = texture2D(tC, v).rgb; vec3 c = mix(c0, texture2D(tBl, v).rgb * .3, uBl) * uEx; ${o.fin0 || ''} c = agx(c); float l = dot(c, vec3(.2126, .7152, .0722)); c = l + (c - l) * uGr.x; c = (c - .45) * uGr.y + .45; c = agxOut(max(c, 0.)); c *= vec3(1. + uGr.z, 1., 1. - uGr.z); vec2 q = v - .5; c *= 1. - uGr.w * smoothstep(.12, .62, dot(q, q) * 1.35); ${o.fin || ''} c = clamp(c, 0., 1.); c = mix(c * 12.92, 1.055 * pow(c, vec3(.41666)) - .055, step(.0031308, c)); c += (hh(gl_FragCoord.xy + fract(uT) * 91.) - .5) * ${(o.grain ?? .022).toFixed(4)}; gl_FragColor = vec4(c, 1.); }`, { tC:{ value:(dofT || hdr).texture }, tBl:{ value:ups[0].texture }, uEx:F.ex, uBl:F.blm, uGr:F.grade, uT:C.uTime, ...(o.finV || {}) });
  { const q = new T.Mesh(keep(new T.PlaneGeometry(2, 2)), outM); q.frustumCulled = false; S.scene.add(q); }
  F.render = (t = 0) => { const cam = S.cam; cam.updateMatrixWorld(); C.uTime.value = t; const ty = Math.tan(cam.fov * PI / 360) / cam.zoom; cu.uInv.value.set(ty * cam.aspect, ty, 0, 0); cu.uNF.value.set(cam.near, cam.far); cu.uCm.value.copy(cam.matrixWorld); cu.uCp.value.copy(cam.position);
    const st = r.getScissorTest(), tm = r.toneMapping; r.setScissorTest(false); r.toneMapping = T.NoToneMapping; r.setClearColor(0, 1); r.setRenderTarget(main); r.render(F.world, cam); if (F.after) F.after(main); F.info = { calls:r.info.render.calls, tris:r.info.render.triangles };
    run(aoM, aoT); run(resM, hdr); if (dofM) run(dofM, dofT); let src = dofT || hdr; mips.forEach((m, i) => { dnM.uniforms.t.value = src.texture; dnM.uniforms.e.value.set(1 / src.width, 1 / src.height); dnM.uniforms.uCl.value = i ? 1e4 : 30; run(dnM, m); src = m; }); for (let i = nM - 2; i >= 0; i--){ upM.uniforms.t.value = (i === nM - 2 ? mips[nM - 1] : ups[i + 1]).texture; upM.uniforms.t2.value = mips[i].texture; const s = i === nM - 2 ? mips[nM - 1] : ups[i + 1]; upM.uniforms.e.value.set(1 / s.width, 1 / s.height); run(upM, ups[i]); }
    r.setRenderTarget(null); r.setScissorTest(st); r.toneMapping = tm; };
  F.vfov = (f, fit = 1.35) => { const a = S.w / S.h; return a < fit ? 2 * Math.atan(Math.tan(f * PI / 360) * fit / a) * 180 / PI : f; };
  F.lens = (f) => { S.cam.fov = f; S.cam.updateProjectionMatrix(); };
  return F;
}
// 旋盤の形。pts = [[半径, 高さ], …]
const lathe = (T, pts, seg = 48, div = 5, sharp) => { const v = pts.map(p => new T.Vector2(p[0], p[1])); return new T.LatheGeometry(sharp ? v : new T.SplineCurve(v).getPoints(pts.length * div), seg); };
// 太さの変わる枝・管を1つの形にまとめる。list = [{ p:[[x, y, z], …], r:[半径, …] }, …]
function tubes(T, list, seg = 8){
  const P = [], N = [], I = [], a = new T.Vector3(), t = new T.Vector3(), u = new T.Vector3(), w = new T.Vector3();
  for (const { p, r } of list){ const b0 = P.length / 3, n = p.length; let pu = null; const R = (i) => Array.isArray(r) ? r[i] : r;
    for (let i = 0; i < n; i++){ const A = p[Math.max(0, i - 1)], B = p[Math.min(n - 1, i + 1)]; t.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize(); if (!pu) u.set(Math.abs(t.y) > .9 ? 1 : 0, Math.abs(t.y) > .9 ? 0 : 1, 0); else u.copy(pu); u.addScaledVector(t, -u.dot(t)).normalize(); pu = u.clone(); w.crossVectors(t, u);
      for (let k = 0; k <= seg; k++){ const q = k / seg * TAU, c = Math.cos(q), s = Math.sin(q); a.set(u.x * c + w.x * s, u.y * c + w.y * s, u.z * c + w.z * s); P.push(p[i][0] + a.x * R(i), p[i][1] + a.y * R(i), p[i][2] + a.z * R(i)); N.push(a.x, a.y, a.z); } }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++){ const q = b0 + i * (seg + 1) + k, e = q + seg + 1; I.push(q, q + 1, e, e, q + 1, e + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
// 枝ぶり：根元から、曲がりながら分かれる。tips には枝先の場所
function branch(R, at, dir, len, rad, depth, o = {}, out = [], tips = []){
  const p = [at.slice()], r = [rad], n = 7; let d = dir.slice(); const kids = [];
  for (let i = 1; i <= n; i++){ d = d.map((v, k) => v + (R() - .5) * (o.wild ?? .42) + (k === 1 ? (o.up ?? .05) : 0)); const L = Math.hypot(...d); d = d.map(v => v / L); const q = p[i - 1]; p.push(q.map((v, k) => v + d[k] * len / n)); r.push(rad * (1 - i / n * .5)); if (depth > 0 && i > 1 && i < n && R() < (o.fork ?? .5)) kids.push([p[i], d.slice(), i / n]); if (depth <= 1) tips.push(p[i]); }
  out.push({ p, r }); if (depth > 0) for (const [q, e, k] of [...kids, [p[n], d, 1]]){ const s = o.spread ?? .8, f = e.map(v => v + (R() - .5) * 2 * s), L = Math.hypot(...f); branch(R, q, f.map(v => v / L), len * (.5 + .25 * R()), rad * (1 - k * .5) * .62, depth - 1, o, out, tips); }
  return { out, tips };
}
const V0 = { sun:false, orbit:false, env:0 };   // view3 の光・回転は使わず、自分の世界だけを描く

/* ---------- 続き間 ---------- 4組のふすまが手前から順に開き、庭の光が奥から走ってくる */
items.push({ id:'rooms', name:'続き間：ふすまが順に開き、庭の光が走ってくる', en:'Four Rooms to a Garden', h:460, wide:true, tags:['3D', '和室', '通り抜け', '枠の重なり'],
  desc:'うす暗い和室で、ふすまが<b>手前から順に</b>4組開きます。最後の1組が開くと、庭の光が奥の部屋の畳へ差しこみ、部屋ぜんたいが明るくなります。カメラは枠を1つずつくぐり、最後の枠が庭だけを囲む所で止まります。帰りは、下がりながら奥から閉めます。宿・住まい・美術館の紹介や、ページの始まりに向きます。',
  recipe:[['時間', '1周19秒。0.3秒から0.62秒おきに1組ずつ開く（1組1.2秒）／1.6〜10.2秒 進む／12.2秒まで止まる／12.2〜18.6秒 下がりながら奥から閉まる'], ['部屋', '畳1.91×0.955mを8枚ずつ、4部屋。ふすまは高さ1.79m。中の2枚だけが左右へ約0.94mすべる'], ['カメラ', '目の高さ0.82m（座った人）。画角40度。約12.6m進む'], ['光', '庭の太陽は右の奥から（#ffdcae）。左の障子は弱く光る。壁や畳から返る光は、約11万個の点ごとに3回はね返るまで計算しておく'], ['2つの明るさ', '「全部閉じた時」と「全部開いた時」の光を先に計算し、最後のふすまの開きに合わせて混ぜる'], ['色', '柱 #5a3a24、畳 #b8b176、もみじの赤だけを強くする']],
  reduce:'4組が開き、庭まで枠が重なって見える5.2秒の1枚で止めます。',
  prompt:`three.js で、和室の続き間を通り抜けて庭へ近づく場面を作ってください。1周19秒。
・部屋：4つの部屋を、奥へまっすぐ並べる。1部屋は畳（1.91×0.955m、い草の細い筋、黒いへり）8枚。右は土の壁、左は弱く光る障子、天井は板。柱と鴨居はこげ茶（#5a3a24、粗さ0.5）。境目ごとに、高さ1.79mのふすまを4枚。ふすまには山なみの絵を、4枚に続けて描く。1組目は青い山と月、2組目は金、3組目は緑、4組目は白。
・庭：苔の丘、白い砂、石、低い竹の垣根、赤いもみじを1本だけ。赤はここだけに使う。
・動きの順番：①0.3秒から、中の2枚が左右へすべって開く（1.2秒、ゆっくり動き出してゆっくり止まる）。0.62秒おきに奥の組へ続ける ②1.6〜10.2秒、カメラがまっすぐ進み、枠を1つずつくぐる ③庭の手前で2秒止まる ④下がりながら、通った後のふすまを奥から閉める。
・カメラ：座った人の目の高さ0.82m、画角40度。左右にゆらさない。進み始めと止まり際だけ、ゆっくりにする。
・光（いちばん大事）：明るいのは庭だけ。太陽は右の奥から1つ、影をくっきり落とす。壁・畳・天井ではね返る光は、部屋を細かい点に分けて先に計算し、点ごとの明るさとして持つ。「閉じた時」と「開いた時」の2組を作り、最後のふすまの開きに合わせて混ぜる。床と壁の境目には細い影を足す。
・目の慣れ：暗い部屋では少し明るめに写し、庭に近づくほど、少しずつ暗めにする。急に変えない。
・スマホ：縦長の画面では画角46度にし、ふすまの中の2枚を画面いっぱいに置く。
・動きを減らす設定：4組が開いて庭まで見通せる1枚で止める。`,
  code:`// 奥のふすまほど、遅れて開く
const open = (k, t) => ease(clamp((t - .3 - k * .62) / 1.2, 0, 1));
doors.forEach((pair, k) => {
  pair.left.position.x  = -.94 * open(k, t);
  pair.right.position.x =  .94 * open(k, t);
});
// 部屋の明るさ：先に計算した2組を、最後のふすまの開きで混ぜる
irradiance = mix(lightClosed, lightOpen, open(3, t));`,
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
    const F = film(S, { exposure:1.05, bloom:.07, grade:[1.22, 1.10, .01, .30], aoR:.3, ao:.7, pen:.012, spo:1.6, out:0 }), { T } = F, say = caption(S, '#f6efe0'), JO = .955, W = JO * 4, D = 4.02, n = 4, cz = (k) => -(k + .5) * D, pz = (k) => -(k + 1) * D;
    const wood = F.mat({ color:'#5a3a24', roughness:.55 }, { col:'{ float g = vn(vec3(vLo.x * 60., vLo.y * 60., vLo.z * 60.) * vec3(1., .06, 1.) + vLo.w * 40.); float r = fb(vec3(vWp.x * 7., vWp.y * .9, vWp.z * 7.) + vLo.w * 9.); diffuseColor.rgb *= .62 + .5 * r + .28 * g; }', rough:'roughnessFactor = .42 + .3 * vn(vWp * 30.);' });
    const deck = F.mat({ color:'#6b4a30', roughness:.32, clearcoat:.35, clearcoatRoughness:.25 }, { col:'{ float b = floor(vWp.z / .115); float s = fb(vec3(vWp.x * 1.4, b * 5., vWp.z * 26.)); diffuseColor.rgb *= (.6 + .7 * s) * (.85 + .3 * h1(vec3(b, 1., 2.))) * smoothstep(.0, .025, abs(fract(vWp.z / .115) - .5) * -1. + .5); }' });
    const wall = F.mat({ color:'#b39a72', roughness:.95 }, { col:'diffuseColor.rgb *= .86 + .28 * fb(vWp * 6.); diffuseColor.rgb *= .94 + .12 * vn(vWp * 160.);', bump:'return vn(p * 90.) * .6 + vn(p * 210.) * .4;', amp:.0035, eps:.004 });
    const ceil = F.mat({ color:'#7a5a3c', roughness:.7 }, { col:'{ float b = floor(vWp.x / .45); float g = fb(vec3(vWp.x * 16., b * 3., vWp.z * .8)); diffuseColor.rgb *= (.55 + .8 * g) * smoothstep(0., .012, .5 - abs(fract(vWp.x / .45) - .5)); }' });
    const mat = F.mat({ color:'#b8b176', roughness:.72, sheen:.35, sheenRoughness:.5, sheenColor:'#e8e0a8' }, { pars:'float heri(vec3 q){ return smoothstep(.443, .446, abs(q.z)); }', col:'{ float e = heri(vLo.xyz); float w = .5 + .5 * sin(vLo.x * 390.); vec3 c = diffuseColor.rgb * (.80 + .26 * vn(vec3(vLo.x * 5., vLo.z * 260., vLo.w * 30.)) + .14 * vn(vec3(vWp.xz * 3., 1.))) * (.92 + .1 * w); c = mix(c, vec3(.055, .06, .075) * (.8 + .5 * vn(vLo.xyz * 400.)), e); c *= smoothstep(.4775, .474, abs(vLo.z)) * .6 + .4; diffuseColor.rgb = c; }', rough:'roughnessFactor = mix(.62, .85, heri(vLo.xyz));', bump:'return (.5 + .5 * sin(q.x * 390.)) * (1. - heri(q)) + heri(q) * .8;', amp:.0022, eps:.003, fade:2 });
    const paper = F.mat({ color:'#ffffff', roughness:.86 }, { col:`{ vec3 q = vLo.xyz; float k = floor(-q.z / ${D.toFixed(3)}); vec3 a = k < .5 ? vec3(.80, .77, .68) : k < 1.5 ? vec3(.74, .60, .33) : k < 2.5 ? vec3(.80, .78, .72) : vec3(.93, .90, .82), b = k < .5 ? vec3(.10, .17, .25) : k < 1.5 ? vec3(.42, .27, .10) : k < 2.5 ? vec3(.17, .25, .20) : vec3(.58, .56, .50);
      vec3 c = a * (.93 + .14 * fb(vec3(q.xy * 5., k))); for (int i = 0; i < 4; i++){ float f = float(i), h = 1.18 - f * .27 + .34 * (fb(vec3(q.x * (.62 + f * .24) + k * 7.3 + f * 3.1, f, k)) - .5) * 2.2 + .035 * vn(vec3(q.x * 9., f, k)); float m = smoothstep(.006, -.006, q.y - h), fd = smoothstep(h - .62, h, q.y); c = mix(c, mix(a, b, (.28 + .2 * f) * mix(.12, 1., fd)), m); }
      if (k > .5 && k < 1.5){ vec2 gq = q.xy * 80.; vec3 gi = vec3(floor(gq), 3.); float g = step(.72, h1(gi)) * smoothstep(.44, .3, length(fract(gq) - .5 + (vec2(h1(gi + 5.), h1(gi + 9.)) - .5) * .3) + .22 * h1(gi + 2.)) * smoothstep(.46, .66, fb(vec3(q.xy * vec2(.8, 2.4), 5.))); c = mix(c, vec3(.95, .78, .38), g); } if (k < .5){ float r = length(q.xy - vec2(.52, 1.36)); c = mix(c, vec3(.93, .90, .80), smoothstep(.235, .228, r)); } diffuseColor.rgb = c * c; }`, bump:'return vn(p * vec3(70., 260., 70.));', amp:.0009 });
    const lac = F.mat({ color:'#0d0a09', roughness:.22, clearcoat:.6, clearcoatRoughness:.12 }), pull = F.mat({ color:'#8a6a3a', roughness:.38, metalness:1 }), shoji = F.mat({ color:'#e9e0cc', roughness:.9 }, { emit:'vec3(1., .90, .74) * uSh * (.86 + .2 * fb(vWp * vec3(4., 4., 4.)))', pars:'uniform float uSh;', u:{ uSh:{ value:.85 } } });
    const wA = [.24, .15, .09], mA = [.42, .41, .22], pA = [.5, .47, .38], eA = [.42, .33, .2], sh = [.95, .86, .70];
    for (let k = 0; k < n; k++){ const z = cz(k), id = [];
      // 畳8枚
      const u = JO, L = [[-1, -1.5, 0], [1, -1.5, 0], [-1, 1.5, 0], [1, 1.5, 0], [0, -.5, 0], [0, .5, 0], [-1.5, 0, 1], [1.5, 0, 1]]; for (const [a, b, r] of L) F.box(mat, 1.91, .05, .955, a * u, -.025, z + b * u, { yaw:r ? PI / 2 : 0, bevel:.006, step:.32, alb:mA, solid:false }); F.solid(0, -.05, z, W, .1, D, 0, mA);
      for (const s of [-1, 1]) F.box(wood, W, .05, .1, 0, -.026, z + s * (D / 2 - .05), { solid:false, bevel:.003 });
      F.box(ceil, W + .3, .06, D, 0, 2.63, z, { alb:[.22, .15, .09], step:.3 }); for (let i = 0; i < 5; i++) F.box(wood, W, .034, .04, 0, 2.585, z + (i - 2) * .8, { solid:false, step:.4 });
      // 右は土の壁、左は障子
      F.box(wall, .4, 2.8, D + .02, W / 2 + .24, 1.3, z, { alb:eA, step:.26 }); F.box(wood, .05, .09, D, W / 2 + .03, 1.86, z, { solid:false }); F.box(wood, .05, .07, D, W / 2 + .03, .03, z, { solid:false });
      F.box(shoji, .02, 1.78, D - .14, -W / 2 - .05, .9, z, { alb:pA, em:sh, step:.3 }); F.box(wall, .3, .86, D, -W / 2 - .15, 2.25, z, { alb:eA }); F.box(wood, .07, .10, D, -W / 2 - .0, 1.85, z, { solid:false }); F.box(wood, .08, .05, D, -W / 2 - .02, .0, z, { solid:false });
      for (let i = 0; i < 4; i++){ const zc = z + (i - 1.5) * .97; for (const s of [-1, 1]) F.box(wood, .035, 1.78, .035, -W / 2 - .025, .9, zc + s * .466, { solid:false, step:.45, bevel:0 }); for (let j = 1; j < 4; j++) F.box(wood, .016, 1.4, .01, -W / 2 - .03, 1.06, zc + (j / 4 - .5) * .93, { solid:false, step:.7, bevel:0 }); for (let j = 0; j < 6; j++) F.box(wood, .016, .01, .93, -W / 2 - .03, .4 + j * .26, zc, { solid:false, step:.5, bevel:0 }); F.box(wood, .02, .32, .93, -W / 2 - .03, .18, zc, { solid:false }); } }
    F.box(wall, W + .4, 2.8, .1, 0, 1.3, .05, { alb:eA });
    // 境目：柱・敷居・鴨居・らん間、そしてふすま4枚
    const doors = [];
    for (let k = 0; k < n; k++){ const z = pz(k); for (const s of [-1, 1]) F.box(wood, .12, 2.7, .12, s * (W / 2 + .02), 1.3, z, { alb:wA, bevel:.012 }); F.box(wood, W, .04, .13, 0, -.012, z, { solid:false, bevel:.004 }); F.box(wood, W, .05, .13, 0, 1.815, z, { alb:wA }); F.box(wood, W, .11, .16, 0, 1.895, z, { alb:wA, bevel:.014 }); F.box(wood, W, .05, .12, 0, 2.4, z, { alb:wA }); F.box(wall, W, .2, .08, 0, 2.52, z, { alb:eA });
      if (k < 3) for (let i = 0; i < 58; i++) F.box(wood, .012, .43, .022, (i - 28.5) * .064, 2.165, z, { solid:false, step:.5, bevel:0 }); if (k < 3) for (const y of [2.04, 2.17, 2.30]) F.box(wood, W, .012, .012, 0, y, z, { solid:false, bevel:0, step:.6 }); if (k === 3) F.box(shoji, W, .43, .012, 0, 2.165, z, { solid:false }); 
      const set = []; for (let i = 0; i < 4; i++){ const x = (i - 1.5) * JO, mid = i === 1 || i === 2, zz = z + (mid ? .022 : -.022), g = 'd' + k + i, bx = (mt, w, h, d, X, Y, Z, bv = 0) => { const q = F.boxGeo(w, h, d, bv, .3), P = q.attributes.position, L = new Float32Array(P.count * 3); for (let j = 0; j < P.count; j++) L.set([P.getX(j) + X, P.getY(j) + Y, z + .5], j * 3); q.setAttribute('loc', new T.BufferAttribute(L, 3)); F.put(mt, q, F.at(X, Y, Z), { grp:g }); };
        bx(paper, .93, 1.75, .018, x, .89, zz); for (const s of [-1, 1]){ bx(lac, .022, 1.785, .03, x + s * .466, .893, zz); bx(lac, .954, .022, .03, x, .893 + s * .882, zz); }
        const hx = mid ? (i === 1 ? .40 : -.40) : (i === 0 ? .40 : -.40); for (const s of [-1, 1]){ const c = new T.CylinderGeometry(.034, .034, .006, 28); F.put(pull, c, F.at(x + hx, .82, zz + s * .011, PI / 2), { grp:g }); const c2 = new T.CylinderGeometry(.026, .026, .007, 28); F.put(lac, c2, F.at(x + hx, .82, zz + s * .0112, PI / 2), { grp:g }); }
        const b = F.solid(x, .89, zz, .955, 1.785, .03, 0, k === 1 ? [.45, .34, .16] : pA); set.push({ g, b, x, dx:mid ? (i === 1 ? -JO : JO) * .985 : 0 }); }
      doors.push(set); }
    // 縁側と軒
    const zE = pz(3); F.box(deck, W + 3, .06, 1.25, 0, -.03, zE - .7, { alb:[.24, .15, .09], step:.22, bevel:.012 }); F.box(wood, W + 5, .06, 1.9, 0, 2.5, zE - 1.0, { alb:wA, step:.4 }); for (let i = 0; i < 9; i++) F.box(wood, .06, .08, 1.9, (i - 4) * .6, 2.43, zE - 1.0, { solid:false }); for (const s of [-1, 1]) F.box(wood, .12, 2.6, .12, s * 2.35, 1.2, zE - 1.28, { alb:wA, bevel:.012 });
    // 庭：苔の丘・白い砂・石・もみじ
    const moss = F.mat({ color:'#5d7a2c', roughness:1 }, { col:'{ float d = smoothstep(.35, .62, fb(vec3(vWp.xz * 1.3, 2.))); diffuseColor.rgb = mix(vec3(.045, .072, .016), vec3(.125, .150, .03), d) * (.7 + .6 * vn(vWp * 38.)); }', bump:'return vn(p * 34.) + .5 * vn(p * 80.);', amp:.02, eps:.008 });
    const gravel = F.mat({ color:'#cfc8b8', roughness:.95 }, { col:'diffuseColor.rgb *= .72 + .4 * vn(vWp * 90.);', bump:'return .5 + .5 * sin((p.z + .12 * sin(p.x * .8)) * 62.);', amp:.012, eps:.006, fade:3 }), stone = F.mat({ color:'#77736a', roughness:.92 }, { col:'diffuseColor.rgb *= .55 + .8 * fb(vWp * 5.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.12, .17, .05), smoothstep(.45, .7, fb(vWp * 3. + 4.)) * smoothstep(-.1, .8, vWn.y));', bump:'return fb(p * 9.);', amp:.05, eps:.01 });
    const gz = zE - 1.4; { const g = new T.PlaneGeometry(26, 16, 80, 50); g.rotateX(-PI / 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++){ const x = P.getX(i), z = P.getZ(i); P.setY(i, .75 * Math.exp(-((x - 1.9) ** 2 / 3.2 + (z + 1.2) ** 2 / 3)) + .55 * Math.exp(-((x + 2.6) ** 2 / 5 + (z + 2.6) ** 2 / 3)) + sm(-3, -8, z) * 1.1 - .32 + .05 * noise(x * 1.7, z * 1.7)); } g.computeVertexNormals(); F.put(moss, g, F.at(0, -.1, gz - 6.5)); F.box(gravel, 26, .1, 5, 0, -.42, gz - 1.2, { alb:[.5, .48, .42], step:.5 }); F.solid(0, -.6, gz - 6.5, 26, .5, 16, 0, [.12, .17, .04]); }
    { const R = rng(4); for (const [x, y, z, a, b, c] of [[-1.15, -.3, gz - 2.7, .55, .42, .4], [-.55, -.36, gz - 2.45, .26, .2, .24], [1.05, -.3, gz - 3.1, .36, .5, .32], [0, -.42, zE - 1.75, .5, .2, .3]]){ const g = new T.IcosahedronGeometry(1, 9), P = g.attributes.position; for (let i = 0; i < P.count; i++){ const v = new T.Vector3().fromBufferAttribute(P, i), k = 1 + .28 * noise(v.x * 1.3 + x * 9, v.y * 1.3, v.z * 1.3) + .1 * noise(v.x * 4, v.y * 4 + x, v.z * 4); P.setXYZ(i, v.x * k * a, Math.min(v.y * k * b, b * .72 + .03 * noise(v.x * 5, v.z * 5)), v.z * k * c); } g.computeVertexNormals(); F.put(stone, g, F.at(x, y, z)); } }
    const bark = F.mat({ color:'#2a211b', roughness:.95 }, { col:'diffuseColor.rgb *= .6 + .8 * fb(vWp * vec3(14., 5., 14.));' }), R = rng(23), tr = branch(R, [1.5, -.1, gz - 4.6], [-.36, 1, .12], 1.75, .15, 4, { wild:.5, up:.03, spread:.95, fork:.55 }); F.put(bark, tubes(T, tr.out, 7), null, { off:.03 });
    // もみじの葉（5つに裂けた形）。日を透かして明るくなる
    { const sh2 = [], add = (a, r) => sh2.push([Math.sin(a) * r, Math.cos(a) * r]); for (let i = -2; i <= 2; i++){ add(i * .82, i ? 1 - Math.abs(i) * .17 : 1.08); if (i < 2) add((i + .5) * .82, .36); } add(2.3, .22); add(PI, .3); add(-2.3, .22); const P = [0, 0, 0], I = []; sh2.forEach(q => P.push(q[0], q[1], -.16 * (q[0] * q[0] + q[1] * q[1]))); for (let i = 0; i < sh2.length; i++) I.push(0, 1 + (i + 1) % sh2.length, 1 + i); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I);
      const N = nar ? 2600 : 3700, me = new T.InstancedMesh(g, F.flat(`vec3 sd = normalize(vec3(.42, .62, -.66)); float h = vR; vec3 a = mix(vec3(.50, .018, .006), vec3(.80, .14, .008), h * h); float th = .45 + .55 * smoothstep(1.2, 3.6, vWp.y + vR * .6); c = a * (.30 + 1.9 * th * (.45 + .55 * abs(dot(vNn, sd)))); c *= .8 + .4 * vn(vWp * 3.); `, { pars:'varying float vR; varying vec3 vNn;', vpars:'varying float vR; varying vec3 vNn;', vert:'vR = fract(sin(dot(instanceMatrix[3].xyz, vec3(12.98, 78.23, 37.7))) * 4375.5); vNn = normalize(mat3(instanceMatrix) * vec3(0., 0., 1.)); q.xyz += .02 * vec3(sin(uTime * 1.3 + q.x * 3.), .6 * sin(uTime * 1.7 + q.z * 4.), 0.);' }), N), q = new T.Object3D(); for (let i = 0; i < N; i++){ const t = tr.tips[(R() * tr.tips.length) | 0], r = .36; q.position.set(t[0] + (R() - .5) * r * 2, t[1] + (R() - .5) * r * .7, t[2] + (R() - .5) * r * 2); q.rotation.set(-1.2 + (R() - .5) * 1.3, R() * TAU, (R() - .5) * 1.2); q.scale.setScalar(.052 + R() * .038); if (i > N * .955){ q.position.set((R() - .5) * 5, -.36 + .012 * R(), gz - .4 - R() * 2.6); q.rotation.set(-PI / 2 + (R() - .5) * .5, 0, R() * TAU); } q.updateMatrix(); me.setMatrixAt(i, q.matrix); } me.castShadow = false; me.frustumCulled = false; F.world.add(me); }
    // 奥：竹のかきねと、暗い木立
    const bamb = F.mat({ color:'#8a7a4c', roughness:.7 }, { col:'{ float b = fract(vWp.x / .055); diffuseColor.rgb *= (.35 + .8 * sqrt(max(0., 1. - pow(b * 2. - 1., 2.)))) * (.7 + .5 * h1(vec3(floor(vWp.x / .055), 1., 2.))); }' }); F.box(bamb, 16, 1.5, .06, 0, .85, gz - 9.4, { alb:[.2, .17, .1], step:.5 }); for (const y of [.35, 1.0, 1.56]) F.box(wood, 16, .06, .09, 0, y, gz - 9.36, { solid:false, step:1 });
    { const m = new T.Mesh(new T.PlaneGeometry(46, 18), F.flat('vec2 q = vWp.xy; float n = fb(vec3(q * .9, 1.)) * .7 + .3 * fb(vec3(q * 3.1 + 5., 2.)); float k = smoothstep(.36, .72, n + (q.y - 3.) * .035); c = mix(vec3(.012, .028, .012), vec3(.16, .26, .07), k) * (.5 + .12 * q.y); float t = smoothstep(.1, .02, abs(fract(q.x * .42 + .2 * vn(vec3(q.y * .3, floor(q.x * .42), 1.))) - .5)); c = mix(c, vec3(.02, .017, .012), t * .7 * step(q.y, 6.)); c = mix(c, vec3(1.6, 1.8, 1.7), smoothstep(.68, .76, n + (q.y - 5.) * .03) * .5);')); m.position.set(0, 7, gz - 12); F.world.add(m); }
    F.sun([6.4, 8.6, zE - 1 - 12.6], [0, 0, zE + 1.4], '#ffdcae', 15, 6.5, 1, 30); F.build();
    const SKY = 'return d.y > 0. ? mix(vec3(1.5, 1.7, 1.6), vec3(2.0, 2.5, 3.2), d.y) : vec3(.2, .24, .1);', openAll = (m) => doors.forEach((s, k) => s.forEach(d => { d.b.c[0] = d.x + (m[k] ? d.dx : 0); }));
    openAll([0, 0, 0, 0]); const A = F.bake({ sky:SKY, spp:160 }); openAll([1, 1, 1, 1]); const B = F.bake({ sky:SKY, spp:256 }); F.useLight(A, B, 1); doors.forEach(s => s.forEach(d => { F.grp[d.g].position.x = d.dx; })); F.reflect(0, .5, cz(3));
    // 0.3秒から0.55秒おきに開く → 進む → 庭の前で止まる → 下がりながら、奥から閉まる
    const LOOP = 19, open = (k, t) => ease.inOutCubic(inv(.3 + k * .62, 1.5 + k * .62, t)) - ease.inOutCubic(inv(13.1 + (3 - k) * 1.0, 14.6 + (3 - k) * 1.0, t));
    const z0 = nar ? -.55 : -.35, z1 = pz(2) - (nar ? 1.2 : .9); let was = -1;
    S.frame = (dt, tt) => { const t = tt % LOOP, o = doors.map((_, k) => open(k, t)), go = smoother(1.6, 10.2, t) - smoother(12.2, 18.6, t); doors.forEach((s, k) => s.forEach(d => { F.grp[d.g].position.x = d.dx * o[k]; }));
      const lt = o[3]; F.useLight(A, B, lt); const sg = o.reduce((a, b) => a + b, 0); if (sg !== was){ F.sunL.shadow.needsUpdate = true; was = sg; } F.ex.value = lerp(1.5, .72, sm(0, 1, lt) * .35 + go * .65);
      const c = S.cam; c.position.set(.22 * (1 - go), .82 + .1 * go, lerp(z0, z1, go)); c.lookAt(.05 * go, .92 + .1 * go, c.position.z - 5); F.render(tt);
      say(t < 13 ? (o[3] > .55 ? (go > .985 ? '最後の枠は、庭だけを囲む' : go > .04 ? '枠を1つくぐるたび、庭が近づく' : '4組が開き、光がここまで届く') : 'ふすまが、手前から順に開く') : (sg > .02 ? '下がりながら、奥から閉める' : 'はじめの部屋にもどる')); };
  }, { ...V0, fov:nar ? 46 : 40, fit:.1, cam:[0, .8, 0], target:[0, .9, -5], still:5.2, bg:'#2a1d14', cls:'mx-d-space-rooms', label:'うす暗い和室のふすまが手前から順に4組開き、奥に赤いもみじの庭が現れる。カメラは枠をくぐって庭へ近づく' }); },
});

/* ---------- らせん階段 ---------- 赤いボールが段を1つずつ下り、カメラは同じ速さで真下へ下りる。1階ぶんで元の絵にもどる */
items.push({ id:'stair', name:'らせん階段：はずむボールを、真上から追いかける', en:'Down the Stairwell', h:460, wide:true, tags:['3D', '階段', '見下ろす', '終わりのないくり返し'],
  desc:'白いらせん階段を真上から見下ろし、赤いボールが段を1つずつはずんで下りるのを追いかけます。カメラは<b>ボールと同じ速さ</b>で真下へ下りるので、ボールの大きさはほぼ変わらず、まわりの階段だけが広がって流れていきます。24段でちょうど1周、1階ぶん下りると元の絵と重なり、つなぎ目なく続きます。待ち時間、手順の紹介、終わりのない背景に向きます。',
  recipe:[['時間', '1段0.5秒×24段＝1周12秒。カメラは1周で3.6m（1階ぶん）下りる'], ['はずみ方', '重力9.8、段の高さ0.15m、間かく0.5秒から計算すると、はね上がりは約0.24m。段に着く0.045秒前から、少しつぶれる'], ['階段', '内がわの半径1.16m、外がわ2.62m。まん中に柱はない。段の角度は15度ずつ'], ['くり返し方', '1階ぶんの形と光を1回だけ作り、上下に7つ並べる。カメラが3.6m下りたら、時刻を0にもどす'], ['光', '1階ごとに、窓の白い光（#eaf2ff寄り）と、壁のあたたかい灯りを1つずつ。遠くは、うすい茶色の空気に溶ける'], ['素材', '石の段 #efe8dc 粗さ0.38＋小さな石の粒、手すり #5b2f1a 粗さ0.28＋上塗り、ボール #e0140a 粗さ0.3'], ['カメラ', '画角62度で真下を向く。回さない（回すと酔いやすい）']],
  reduce:'ボールが手前の段の上にある、3.2秒の1枚で止めます。',
  prompt:`three.js で、らせん階段を真上から見下ろし、赤いボールを追いかける見本を作ってください。1周12秒で、つなぎ目なく続けます。
・階段：まん中が空いた丸い階段。内がわの半径1.16m、外がわ2.62m、1周24段、段の高さ0.15m（1階3.6m）。段は石の粒が入った明るいベージュ（#efe8dc、粗さ0.38）、内がわの帯と壁は白いしっくい、細い鉄の柵、丸い木の手すり（#5b2f1a、つやあり）。
・ボール：直径0.31m、赤（#e0140a、粗さ0.3）。1段を0.5秒で下りる。高さは「初めの速さ×時間 − 9.8×時間×時間÷2」で計算し、0.5秒後にちょうど0.15m下に着くよう、初めの速さを決める。着く瞬間だけ、たてに2割つぶす。段の上に、近づくほど濃くなる影を付ける。
・カメラ：階段の中心の、ボールより約4.3m上から真下を向く。画角62度。ボールと同じ速さ（12秒で3.6m）で、まっすぐ下りる。左右のゆれと回転は付けない。
・くり返し：1階ぶんの形だけを作り、上下に7つ並べる。3.6m下りた時の絵は、0秒の絵とまったく同じになる。
・光：1階に1つずつ、白い窓の光と、反対側にあたたかい壁の灯り。白い面どうしではね返る光を先に計算して、段の奥をやわらかく暗くする。深い所は、うすい茶色の空気に溶かす。
・色：白・木の茶・鉄の黒。赤はボールだけ。
・スマホ：縦長の画面では画角63度にし、ボールの通り道を内がわ（半径1.56m）へ寄せて、画面の外へ出さない。
・動きを減らす設定：ボールが手前の段にある1枚で止める。`,
  code:`// 1段（T秒）で、ちょうど段の高さ RISE だけ下がる跳ね方
const T = .5, G = 9.8, RISE = .15;
const v0 = (G * T * T / 2 - RISE) / T;           // 跳ね上がる速さ
const n = Math.floor(t / T), u = t - n * T;       // 何段目か・その段での時間
const angle = (n + u / T) * TAU / 24;
ball.position.set(cos(angle) * R, -n * RISE + v0 * u - G * u * u / 2 + r, sin(angle) * R);
camera.position.y = -t / 12 * 3.6 + 4.35;         // ボールと同じ速さで下りる`,
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
    const NS = 24, RISE = .15, HT = NS * RISE, DA = TAU / NS, R0 = 1.16, R1 = 2.62, F = film(S, { exposure:1.36, bloom:.05, grade:[1.2, 1.16, 0, .34], aoR:.22, ao:.75, spo:1.3, air:'float k = 1. - exp(-max(0., d - 5.) * .075); return mix(c, vec3(.52, .33, .19), k * .8);' }), { T } = F, say = caption(S, '#2a221c');
    const uB = { uBall:{ value:new T.Vector4(0, 0, 0, .155) }, uL1:{ value:new T.Vector3() } }, BALL = 'uniform vec4 uBall; uniform vec3 uL1; float shade(vec3 p, vec3 n){ vec3 v = uBall.xyz - p; float d = length(v), a = max(0., dot(n, v / d)) * uBall.w * uBall.w / (d * d); vec3 l = uL1 - p; l = normalize(l); float t = max(dot(v, l), 0.), m = length(v - l * t), s = smoothstep(uBall.w * .35 - t * .10, uBall.w * 1.1 + t * .16, m); return (1. - min(1., a * 1.5)) * mix(1., s, .62 * smoothstep(0., .08, t)); }', SH = 'diffuseColor.rgb *= shade(vWp, normalize(vWn));';
    const stone = F.mat({ color:'#efe8dc', roughness:.38 }, { pars:BALL + 'float chip(vec2 p){ vec2 i = floor(p), f = fract(p) - .5; float r = h2(i), an = r * 6.28; f += (vec2(h2(i + 3.), h2(i + 7.)) - .5) * .5; f = mat2(cos(an), -sin(an), sin(an), cos(an)) * f; f.x *= 1. + r; float d = max(abs(f.x) + f.y * .5, abs(f.y) * (1. + h2(i + 5.))) , w = .5 * (fwidth(p.x) + fwidth(p.y)); return smoothstep(w, -w, d - .05 - .15 * h2(i + 9.)) * step(.35, h2(i + 1.)); }', u:uB, col:'{ vec3 q = vec3(vWp.xz, vLo.y) + vLo.w * 20.; float a = chip(q.xy * 13. + vLo.w * 9.), b = chip(q.xy * 21. + 40.); diffuseColor.rgb *= .94 + .10 * fb(q * 6.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.60, .47, .36), a * .5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .43, .43), b * .4); } ' + SH, rough:'roughnessFactor = .3 + .16 * vn(vWp * 20.);' });
    const plaster = F.mat({ color:'#f4f0e8', roughness:.9 }, { pars:BALL, u:uB, col:'diffuseColor.rgb *= .95 + .08 * fb(vWp * 3.); ' + SH, bump:'return vn(p * 26.) + .5 * vn(p * 70.);', amp:.0007 });
    const iron = F.mat({ color:'#17181a', roughness:.42, metalness:.6 }), wal = F.mat({ color:'#5b2f1a', roughness:.28, clearcoat:.6, clearcoatRoughness:.12 }, { col:'diffuseColor.rgb *= .6 + .7 * fb(vec3(atan(vWp.z, vWp.x) * 6., length(vWp.xz) * 90., vWp.y * 20.));' }), brass = F.mat({ color:'#b98a44', roughness:.26, metalness:1 });
    const pane = F.flat('float g = max(smoothstep(.47, .485, abs(fract(vUv.x * 2.) - .5)), smoothstep(.475, .485, abs(fract(vUv.y * 5.) - .5))); c = mix(vec3(2.2, 2.7, 3.3), vec3(.5, .5, .48), g);'), bulb = F.flat('c = vec3(5.2, 3.1, 1.35);');
    // 平らな箱を、階段の円に沿って曲げる。x = 角度（ラジアン）, z = 半径, up = 1周で上下する量
    const bend = (g, a0, up = 0) => { const P = g.attributes.position, N = g.attributes.normal, L = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++){ const a = P.getX(i) + a0, r = P.getZ(i), y = P.getY(i) + up * (a / TAU), c = Math.cos(a), s = Math.sin(a), nx = N.getX(i), nz = N.getZ(i), ny = N.getY(i), k = up ? up / TAU / r : 0; L.set([a * r, P.getY(i), r], i * 3); P.setXYZ(i, c * r, y, s * r); const n = new T.Vector3(-s * nx + c * nz, ny - 0, c * nx + s * nz); if (up){ n.x += s * k * ny; n.z -= c * k * ny; n.normalize(); } N.setXYZ(i, n.x, n.y, n.z); } const I = g.index.array; for (let i = 0; i < I.length; i += 3){ const q = I[i]; I[i] = I[i + 1]; I[i + 1] = q; } g.setAttribute('loc', new T.BufferAttribute(L, 3)); return g; };
    const bar = (mat, da, h, dr, a, y, r, up, k = {}) => { const b = k.bevel ?? .01, H = [da / 2, h / 2, dr / 2], g = F.boxGeo(da * r, h, dr, b, k.step ?? .2), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) / r, P.getY(i) + y, P.getZ(i) + r); F.put(mat, bend(g, a, up), null, k); };
    // 段は時計と反対まわりに下りる。角度 a の時の床の高さは -a / TAU * HT
    for (let i = 0; i < NS; i++){ const a = (i + .5) * DA, y = -i * RISE, rm = (R0 + R1) / 2;
      bar(stone, DA + .022, .045, R1 - R0 - .02, a, y - .0225, rm, 0, { bevel:.014, step:.36 }); bar(plaster, .014, RISE, R1 - R0 - .06, a + DA / 2 - .022, y - .1, rm, 0, { bevel:0, step:.4 });
      for (const q of [-.25, .25]){ const b = a + q * DA, c = Math.cos(b) * (R0 + .06), s = Math.sin(b) * (R0 + .06), top = -b / TAU * HT + .98; const g = new T.CylinderGeometry(.0085, .0085, top - y + .02, 6, 2); F.put(iron, g, F.at(c, (top + y) / 2, s)); if (q > 0){ const k = new T.SphereGeometry(.021, 9, 6); F.put(brass, k, F.at(c, y + .5, s, 0, 0, 0, [1, 1.5, 1])); } } }
    // 内がわの厚い帯・壁ぎわの帯・下の面・外の丸い壁
    bar(plaster, TAU, .42, .06, PI, -.02, R0, -HT, { bevel:.012, step:.2 }); bar(plaster, TAU, .22, .03, PI, .17, R1 - .012, -HT, { bevel:0, step:.3 }); bar(plaster, TAU, .03, R1 - R0, PI, -.24, (R0 + R1) / 2, -HT, { bevel:0, step:.48 }); bar(plaster, TAU, HT, .02, PI, -HT / 2, R1 + .01, 0, { bevel:0, step:.36 });
    { const p = [], n = 96; for (let i = 0; i <= n; i++){ const a = i / n * TAU; p.push([Math.cos(a) * (R0 + .06), -a / TAU * HT + .99, Math.sin(a) * (R0 + .06)]); } F.put(wal, tubes(T, [{ p, r:.03 }], 10)); const q = p.map(v => [v[0] / (R0 + .06) * (R1 - .09), v[1] - .06, v[2] / (R0 + .06) * (R1 - .09)]); F.put(wal, tubes(T, [{ p:q, r:.024 }], 7)); }
    // 窓と壁の灯り（1階に1つずつ）
    const WA = 3.75, LA = .72, wy = -WA / TAU * HT + 1.55, ly = -LA / TAU * HT + 1.75; bar(plaster, .50, 1.75, .09, WA, wy, R1 - .03, 0, { bevel:.02, step:.3 }); bar(iron, .425, 1.6, .02, WA, wy, R1 - .085, 0, { bevel:0, step:.4 });
    const pg = new T.PlaneGeometry(.41, 1.54, 14, 2), pp = pg.attributes.position; for (let i = 0; i < pp.count; i++){ const a = pp.getX(i) + WA; pp.setXYZ(i, Math.cos(a) * (R1 - .115), pp.getY(i) + wy, Math.sin(a) * (R1 - .115)); }
    const bx = Math.cos(LA), bz = Math.sin(LA); F.put(brass, lathe(T, [[0, -.05], [.05, -.045], [.055, 0], [.012, .02], [.012, .09]], 24), F.at(bx * (R1 - .16), ly - .13, bz * (R1 - .16))); F.put(brass, new T.CylinderGeometry(.012, .012, .16, 8), F.at(bx * (R1 - .09), ly - .13, bz * (R1 - .09), 0, -LA, PI / 2));
    // 光をさえぎる箱（上下2階ぶん）。段は箱、壁は24枚の板で代わりにする
    for (let f = -2; f <= 2; f++){ for (let i = 0; i < NS; i++){ const a = (i + .5) * DA, r = (R0 + R1) / 2, y = -i * RISE - f * HT; F.solid(Math.cos(a) * r, y - .12, Math.sin(a) * r, r * DA * 1.04, .24, R1 - R0, PI / 2 - a, [.76, .73, .68]); }
      F.lights.push({ at:[Math.cos(WA) * (R1 - .5), wy - f * HT, Math.sin(WA) * (R1 - .5)], r:.34, col:[4.0, 4.4, 4.8] }, { at:[bx * (R1 - .2), ly - f * HT, bz * (R1 - .2)], r:.2, col:[1.7, 1.12, .60] }); }
    for (let i = 0; i < 20; i++){ const a = (i + .5) / 20 * TAU; F.solid(Math.cos(a) * (R1 + .16), -HT / 2, Math.sin(a) * (R1 + .16), .92, HT * 5, .2, PI / 2 - a, [.82, .80, .76]).ghost = false; }
    const wallB = F.boxes.slice(-20); for (let i = 0; i <= NS; i++){ const a = (i + .5) * DA; F.probe(Math.cos(a) * (nar ? 1.56 : 1.86), -i * RISE + .3, Math.sin(a) * (nar ? 1.56 : 1.86)); } F.build(); F.bake({ spp:320, sky:'return vec3(.17, .17, .18) * (d.y > 0. ? 1.6 : .7);' }); F.reflect(0, 0, 0);
    // 1階ぶんの形を、上下に並べて使い回す
    const FL = 7, mm = new T.Matrix4(), rep = (geo, mat) => { const m = new T.InstancedMesh(geo, mat, FL); for (let i = 0; i < FL; i++) m.setMatrixAt(i, mm.makeTranslation(0, (1 - i) * HT, 0)); m.frustumCulled = false; F.world.add(m); return m; };
    for (const b of F.parts.values()){ F.world.remove(b.mesh); rep(b.mesh.geometry, b.mat); } rep(pg, pane); const bg = new T.SphereGeometry(.062, 24, 16); bg.scale(1, 1.15, 1); bg.translate(bx * (R1 - .16), ly - .0, bz * (R1 - .16)); rep(bg, bulb);
    // ボール：1段に0.5秒。はずむ高さは、重力 9.8 から決まる
    const rub = F.mat({ color:'#e0140a', roughness:.3, clearcoat:.5, clearcoatRoughness:.2 }, { dyn:.0001, pars:'uniform vec3 uL1;', u:uB, end:'{ vec3 l = normalize(uL1 - vWp), e = normalize(cameraPosition - vWp), n = normalize(vWn); float k = max(dot(n, l), 0.); outgoingLight = outgoingLight * (.4 + .8 * k) + vec3(1., .97, .92) * pow(max(dot(n, normalize(l + e)), 0.), 90.) * 1.6; }' }), ball = new T.Mesh(new T.SphereGeometry(.155, 48, 32), rub); F.world.add(ball);
    const TS = .5, G = 9.8, v0 = (G * TS * TS / 2 - RISE) / TS, LOOP = NS * TS, RB = nar ? 1.56 : 1.86, ax = new T.Vector3(), rq = new T.Quaternion(); const L1 = [Math.cos(WA) * (R1 - .5), wy, Math.sin(WA) * (R1 - .5)], cx = nar ? .0 : -.26, cz = nar ? .12 : .1;
    S.frame = (dt, tt) => { const t = tt % LOOP, n = Math.floor(t / TS), u = t - n * TS, a = (n + .5 + u / TS) * DA, h = v0 * u - G * u * u / 2, sq = Math.max(0, 1 - Math.min(u, TS - u) / .045), y = -n * RISE + h + .155 - sq * .022;
      ball.position.set(Math.cos(a) * RB, y, Math.sin(a) * RB); ball.scale.set(1 + sq * .1, 1 - sq * .2, 1 + sq * .1); ax.set(-Math.cos(a), .0, -Math.sin(a)); rq.setFromAxisAngle(ax, dt * 3.4); ball.quaternion.premultiply(rq); ball.updateMatrix();
      uB.uBall.value.set(ball.position.x, y, ball.position.z, .155); uB.uL1.value.set(L1[0], y + 2.9, L1[2]);
      const cy = -t / LOOP * HT + (nar ? 5.2 : 4.35), c = S.cam; c.position.set(cx, cy, cz); c.up.set(0, 0, -1); c.lookAt(cx + .13, cy - 5, cz - .06); rub.userData.probe && (rub.userData.probe.value = n + u / TS); F.render(tt);
      say(n < 6 ? '1段に0.5秒。24段で、ちょうど1周' : n < 17 ? 'カメラも、ボールと同じ速さで下りる' : '1階ぶん下りると、同じ景色にもどる'); };
  }, { ...V0, fov:nar ? 63 : 62, fit:.1, cam:[0, 4, 0], target:[0, 0, 0], still:3.18, bg:'#d9cfbf', cls:'mx-d-space-stair', label:'白いらせん階段を真上から見下ろす。赤いボールが段を1つずつはずんで下り、カメラも同じ速さで下りていく' }); },
});

const pick = (...k) => k.map(n => items.find(x => x.id === n)).filter(Boolean).map(x => { delete x.id; return x; });
TABS.push({ id:'space', label:'空間とカメラ', icon:'⌂',
  intro:'カメラにも演技をさせる見本です。進む・下りる・引く・ピントを移す。どの動きにも<b>そう動く理由</b>があります。頼むときは「カメラはどこから・何度の画角で・何秒かけて・何を見せるために動くか」を言葉にします。',
  sections:[
    { title:'通り抜ける・下りる', layout:'cards lg', items:pick('rooms', 'stair', 'tunnel', 'frame') },
    { title:'レンズで、遠さと大きさを変える', layout:'cards lg', items:pick('dolly', 'mini', 'rain') },
    { title:'見る向き・切る向きで、分かる', layout:'cards lg', items:pick('ring', 'house') },
  ] });
})();

/* 3Dの動き表現集 — 空間とカメラ
   空間の美しさは「回りこむ光」で決まる。この見本では、部屋ごとに次の順で絵を作る：
   (1) 箱で組んだ部屋を細かい点に分け、点ごとに光の通り道を追って、壁や床から返る光をはじめに計算しておく（物が止まっていれば、カメラはどこへでも動ける）
   (2) 太陽だけは、影の地図で毎回くっきり落とす
   (3) 明るさの幅を残したまま描き、接する所の影・ぼけ・にじむ光・フィルムの色を後からかける */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm, Spring } = MX, PI = Math.PI;
const items = [];
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const vnoise = (x, z) => .5 + .5 * noise(x * .7, z * .7);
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
  const C = F.common = { uLa:{ value:null }, uLb:{ value:null }, uLm:{ value:new T.Vector4(1, 1, 0, 1) }, uProbe:{ value:-1 }, uGi:{ value:1 }, uSpo:{ value:o.spo ?? 1.6 }, uPen:{ value:o.pen ?? .02 }, uTime:{ value:0 }, uOut:{ value:o.out ?? 1 }, ...(o.roomU || {}) };
  // 素材。p は MeshPhysicalMaterial の値。x: col・rough（色と粗さを変える式）, bump（高さの関数の本体）, amp, eps, emit（光る色の式）, cookie（太陽に掛ける式）, vert（点を動かす式）, pars, u, dyn（動く物）
  F.mat = (p, x = {}) => { const m = new T.MeshPhysicalMaterial({ envMapIntensity:1, ...p }), src = [x.pars, x.col, x.rough, x.bump, x.amp, x.eps, x.emit, x.cookie, x.vert, x.vpars, x.dyn, x.end, x.irr, x.po, x.shK].join('¦');
    m.customProgramCacheKey = () => 'sp' + (o.room || '') + src; m.userData.dyn = !!x.dyn; m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, C, x.u || {}); if (x.dyn) sh.uniforms.uProbe = m.userData.probe = { value:x.dyn === true ? 0 : x.dyn };
      sh.vertexShader = `varying vec3 vWp, vWn, vIr, vPo; varying vec3 vTi; varying vec4 vLo; uniform highp sampler2D uLa, uLb; uniform vec4 uLm; uniform float uProbe, uTime; ${x.dyn ? '' : 'attribute float lm; attribute vec3 tint; attribute vec4 loc;'}
        vec3 lmAt(float i){ i = floor(i + .5); ivec2 q = ivec2(int(mod(i, 512.)), int(floor(i / 512.))); vec3 a = texelFetch(uLa, q, 0).rgb * uLm.x; if (uLm.z > 0.) a = mix(a, texelFetch(uLb, q, 0).rgb * uLm.y, uLm.z); return a; }
        vec3 cube(float i, vec3 n){ vec3 w = n * n; return w.x * lmAt(i + (n.x > 0. ? 0. : 1.)) + w.y * lmAt(i + (n.y > 0. ? 2. : 3.)) + w.z * lmAt(i + (n.z > 0. ? 4. : 5.)); }
        ${o.room && !x.dyn ? o.room + ' vec3 lmR(float i, vec3 p){ i = floor(i + .5); ivec2 q = ivec2(int(mod(i, 512.)), int(floor(i / 512.))); return mix(texelFetch(uLa, q, 0).rgb * uLm.x, texelFetch(uLb, q, 0).rgb * uLm.y, room(p)); }' : ''} ${x.vpars || ''}\n` + sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (x.nvert || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (x.vert || '')).replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 q = vec4(transformed, 1.); vec3 nn = objectNormal;
        #ifdef USE_INSTANCING
          q = instanceMatrix * q; nn = mat3(instanceMatrix) * nn;
        #endif
        vWp = (modelMatrix * q).xyz; vWn = normalize(mat3(modelMatrix) * nn); vPo = position;
        ${x.dyn ? 'vLo = vec4(position, 0.); vTi = vec3(1.); float pf = fract(uProbe), pi = floor(uProbe) * 6.; vIr = mix(cube(pi, vWn), cube(pi + 6., vWn), pf);' : `vLo = loc; vTi = tint; vIr = ${o.room ? 'lmR(lm, position)' : 'lmAt(lm)'};`} }`);
      let f = sh.fragmentShader;
      f = f.replace('#include <common>', '#include <common>\nvarying vec3 vWp, vWn, vIr, vPo; varying vec3 vTi; varying vec4 vLo; uniform float uGi, uSpo, uTime;' + NOISE + (x.pars || '') + (x.bump ? `\nfloat bump(vec3 p, vec3 q){ ${x.bump} }` : ''));
      f = f.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#ifdef USE_SHADOWMAP\n' + SOFT + (x.shK ? `\n#define getShadow(a, b, c, d, e, f) mix(1., spShadow(a, b, c, d, e, f), ${x.shK})` : '\n#define getShadow spShadow') + '\n#endif');
      f = f.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= vTi;\n' + (x.col || '')); if (x.rough) f = f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + x.rough);
      if (x.bump) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 bp = ${x.po ? 'vPo' : 'vWp'}, bq = vLo.xyz; float e = ${(x.eps || .004).toFixed(5)}, b0 = bump(bp, bq); vec3 ex = dFdx(bp), ey = dFdy(bp), qx = dFdx(vLo.xyz), qy = dFdy(vLo.xyz); float lx = max(length(ex), 1e-5), ly = max(length(ey), 1e-5), sx = max(e, lx), sy = max(e, ly);
          float dx = (bump(bp + ex / lx * sx, bq + qx / lx * sx) - b0) / sx, dy = (bump(bp + ey / ly * sy, bq + qy / ly * sy) - b0) / sy; vec3 vx = normalize(ex), vy = normalize(ey), n0 = normalize(vWn), r1 = cross(vy, n0), r2 = cross(n0, vx); float det = dot(vx, r1); vec3 g = sign(det) * (dx * r1 + dy * r2) / max(abs(det), .2);
          float fade = clamp(${(x.fade || 6).toFixed(2)} * e / max(lx, ly), 0., 1.); normal = normalize(normal - (viewMatrix * vec4(g, 0.)).xyz * ${(x.amp || .02).toFixed(5)} * fade * faceDirection); }`);
      if (x.emit) f = f.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += ' + x.emit + ';');
      if (x.cookie) f = f.replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace(/RE_Direct\( directLight, geometryPosition/g, `directLight.color *= ${x.cookie}; RE_Direct( directLight, geometryPosition`));
      f = f.replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        iblIrradiance *= 0.; irradiance += vIr * uGi; ${x.irr || ''} { float oc = clamp(dot(vIr * uGi, vec3(.333)) * uSpo, 0., 1.); radiance *= oc;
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
  const main = F._main = keep(new T.WebGLRenderTarget(W, H, { ...hf, samples:o.msaa || 4 })); main.depthTexture = keep(new T.DepthTexture(W, H, T.UnsignedIntType));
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
  const dofU = F.dof = { uDof:{ value:new T.Vector3(5, 0, .03) } }, dofM = o.dof && pass(`uniform sampler2D tC; uniform vec2 uRes; uniform vec3 uDof; float coc(float z){ return clamp(uDof.y * abs(z - uDof.x) / max(z, .01), 0., uDof.z); } void main(){ vec4 c = texture2D(tC, v); if (uDof.y < 1e-5){ gl_FragColor = c; return; } float c0 = coc(c.a), a = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, asp = uRes.y / uRes.x; float w = 4e-6 / max(c0 * c0, 4e-6); vec3 s = c.rgb * w; for (int i = 0; i < ${o.taps || 56}; i++){ float ${o.fine ? `u0 = (float(i) + .5) / ${o.taps || 56}., r = pow(u0, 1.3), ar = 2.6 * pow(u0, 1.6)` : `r = sqrt((float(i) + .5) / ${o.taps || 56}.)`}, th = float(i) * 2.39996 + a; float R = r * uDof.z; vec4 q = texture2D(tC, v + vec2(cos(th) * asp, sin(th)) * R); float k = coc(q.a); if (q.a > c.a) k = min(k, max(c0, .0006)); float m = smoothstep(R - .0016, R + .0016, k) / max(k * k, 4e-6)${o.fine ? ' * ar' : ''}; s += q.rgb * m * 4e-6; w += m * 4e-6; } gl_FragColor = vec4(s / w, c.a); }`, { tC:{ value:hdr.texture }, ...dofU });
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
    run(aoM, aoT); run(resM, hdr); if (dofM) run(dofM, dofT); if (F.over){ const ac = r.autoClear; r.autoClear = false; F.over(dofT || hdr); r.autoClear = ac; } let src = dofT || hdr; mips.forEach((m, i) => { dnM.uniforms.t.value = src.texture; dnM.uniforms.e.value.set(1 / src.width, 1 / src.height); dnM.uniforms.uCl.value = i ? 1e4 : 30; run(dnM, m); src = m; }); for (let i = nM - 2; i >= 0; i--){ upM.uniforms.t.value = (i === nM - 2 ? mips[nM - 1] : ups[i + 1]).texture; upM.uniforms.t2.value = mips[i].texture; const s = i === nM - 2 ? mips[nM - 1] : ups[i + 1]; upM.uniforms.e.value.set(1 / s.width, 1 / s.height); run(upM, ups[i]); }
    r.setRenderTarget(null); r.setScissorTest(st); r.toneMapping = tm; };
  Object.assign(F, { hdr, pass, run, rt, r, W, H });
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

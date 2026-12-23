/* 波・弦・信号の動き表現集 — 模様と場
   線・点・しまが作る絵。どれも「1つの決まり」を全部の線や点に当てはめ、模様は計算の結果として出てくるようにする。
   力線・敷きつめ・台風は2D、しまの重なり・切り紙はシェーダー、雲の渦・化学の波は「前のコマを使って次を計算する」シェーダー、砂の板・とげは3D。 */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm, Spring } = MX, PI = Math.PI;
const FONT = '"Noto Sans JP", system-ui, sans-serif';
const items = [];
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const sprite = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * d)); c.height = Math.max(1, Math.ceil(h * d)); const g = c.getContext('2d'); g.scale(d, d); draw(g, c); return c; };
// 左上の一言（「いま何が起きたか」を、計算した状態から決めて出す）
const caption = (S, color) => { const p = document.createElement('p'); p.className = 'mx-s-field-cap'; p.style.color = color; p.setAttribute('aria-hidden', 'true'); S.box.append(p); let was = null; return (s) => { if (s !== was){ was = s; p.textContent = s; } }; };
// 「前のコマの絵を使って、次のコマを計算する」シェーダーの舞台。S.prog で式、S.buf で計算用の画面、S.run で計算、S.show で見せる
const fieldView = (el, setup, o) => MX.view3(el, (S) => {
  const { T, G } = S, r = G.r, cam = new T.Camera(), geo = new T.PlaneGeometry(2, 2), quad = new T.Mesh(geo), sc = new T.Scene(), trash = [geo]; quad.frustumCulled = false; sc.add(quad); S.tone = T.NoToneMapping;
  S.prog = (frag, U) => { const m = new T.ShaderMaterial({ uniforms:U, depthTest:false, depthWrite:false, vertexShader:'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader:'precision highp float; varying vec2 vUv;' + frag }); trash.push(m); return m; };
  S.buf = (w, h, near) => { const f = near ? T.NearestFilter : T.LinearFilter, b = new T.WebGLRenderTarget(w, h, { type:T.HalfFloatType, format:T.RGBAFormat, minFilter:f, magFilter:f, depthBuffer:false }); trash.push(b); return b; };
  S.run = (m, target) => { quad.material = m; r.setRenderTarget(target); r.render(sc, cam); r.setRenderTarget(null); };
  S.show = (m) => { const q = new T.Mesh(geo, m); q.frustumCulled = false; S.scene.add(q); };
  S.offs.push(() => trash.forEach(x => x.dispose())); setup(S);
}, { orbit:false, sun:false, ...o });

/* 波・弦・信号の動き表現集 — 波と干渉
   広がる波・重なる波。どれも、模様を描くのではなく「波を足す・解く」計算から絵を作る。
   背景と描き方は1件ごとに変える：2色刷り／空からの写真／水のかたまり／水銀の皿／絣の布／影の写真／シャボン膜／切り紙／石こう。 */
(function(){
const { TAU, clamp, lerp, inv, damp, mod, ease, track, rng, noise, fbm } = MX, PI = Math.PI;
const FONT = '"Noto Sans JP", system-ui, sans-serif';
const items = [];
const sprite = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * d)); c.height = Math.max(1, Math.ceil(h * d)); const g = c.getContext('2d'); g.scale(d, d); draw(g, c); return c; };
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
// 見出し1行。文は時刻ではなく、計算した状態から決めて say() に渡す
const caption = (box, cls = '') => { const p = document.createElement('p'); p.className = 'mx-s-wave-cap ' + cls; box.append(p); let old = ''; return (s) => { if (s !== old) p.innerHTML = old = s; }; };
// 自動で動いている間、つまみの位置と数字を今の値に合わせる（さわった後は、つまみが主）
const follow = (el, i, v, txt) => { const r = el.querySelectorAll('.mx-sl')[i]; if (!r) return; const a = r.children[1], b = r.children[2]; if (Math.abs(a.value - v) >= +a.step * .5) a.value = v; if (b.textContent !== txt) b.textContent = txt; };
// シェーダーで使う共通の関数
const NS = `float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }
`;
// 数の表を、なめらかに読める絵（テクスチャ）にする。a は RGBA の並び
const halfTex = (T, w, h, wrap) => { const d = new Uint16Array(w * h * 4), t = new T.DataTexture(d, w, h, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = wrap || T.ClampToEdgeWrapping; const H = T.DataUtils.toHalfFloat; return { t, d, put(i, a, b, c, e){ d[i * 4] = H(a); d[i * 4 + 1] = H(b); d[i * 4 + 2] = H(c); d[i * 4 + 3] = H(e); } }; };
// MX.shade に、終わる時の片付け（S.offs）を足したもの
const shade = (el, frag, o) => { const offs = [], set = o.setup, stop = MX.shade(el, frag, { ...o, setup:(S) => { S.offs = offs; set(S); } }); return () => { stop(); offs.forEach(f => f()); }; };

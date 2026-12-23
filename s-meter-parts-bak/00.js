/* 波・弦・信号の動き表現集 — 計器
   どれも「目に見えない物を、針・線・光に置きかえる道具」。動きは、道具のしくみから計算する。
   描き方は1件ごとに変える：光線の計算・3D・残光・製図・写実の2D・紙の帯・2色刷り・平らな色面。 */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, Spring, rng, noise, fbm } = MX, PI = Math.PI, RAD = PI / 180;
const FONT = '"Noto Sans JP", system-ui, sans-serif';
const items = [];
const sprite = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * d)); c.height = Math.max(1, Math.ceil(h * d)); const g = c.getContext('2d'); g.scale(d, d); draw(g, c); return c; };
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const clock = (h) => { const m = Math.round(h * 60 / 10) * 10, H = Math.floor(m / 60), M = m % 60; return `${H < 12 ? '午前' : '午後'}${H < 13 ? H : H - 12}時${M ? M + '分' : ''}`; };
// 幅に入るまで文字を小さくする（room は使える幅）
const fitF = (g, s, px, room, wt = 900) => { g.font = `${wt} ${px}px ${FONT}`; const m = g.measureText(s).width; if (m > room) g.font = `${wt} ${Math.max(12, Math.floor(px * room / m * 10) / 10)}px ${FONT}`; };
// 動かない部品を、素材ごとに1つの形へまとめる（描く回数を減らす）。skip：動かす部品
const bake = (T, grp, skip = []) => { const by = new Map(); for (const m of [...grp.children]) if (m.isMesh && !Array.isArray(m.material) && !skip.includes(m) && !m.children.length){ if (!by.has(m.material)) by.set(m.material, []); by.get(m.material).push(m); }
  for (const [mat, ms] of by){ if (ms.length < 2) continue; const P = [], N = [], U = []; for (const m of ms){ m.updateMatrix(); const q = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix); for (const [k, A] of [['position', P], ['normal', N], ['uv', U]]) for (const v of q.attributes[k].array) A.push(v); q.dispose(); m.geometry.dispose(); grp.remove(m); }
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(P, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); b.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); const m = new T.Mesh(b, mat); m.castShadow = m.receiveShadow = true; grp.add(m); } };

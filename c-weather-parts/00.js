/* 生き物と自然の動き表現集 — 天気・水・火
   形をなぞるのではなく、「何が先に起きて、何が遅れて付いてくるか」を計算で作る。
   雨粒の冠・くだける波は3D、稲妻・砂丘・雪の結晶・入道雲は2D、たき火は流れの計算、オーロラはシェーダー、竜巻はSVG。 */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm } = MX, PI = Math.PI;
const FONT = '"Noto Sans JP", system-ui, sans-serif';
const items = [];
const sprite = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * d)); c.height = Math.max(1, Math.ceil(h * d)); const g = c.getContext('2d'); g.scale(d, d); draw(g, c); return c; };
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const poly = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); };
const hex = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));


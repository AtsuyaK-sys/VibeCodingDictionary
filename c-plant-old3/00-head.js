/* 生き物と自然の動き表現集 — 植物と成長 */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, Spring, rng, noise, fbm, view2, view3, panel } = MX;
const { sin, cos, PI, abs, sqrt, exp, min, max, pow, tanh, atan2, hypot, floor } = Math;
const items = {}, def = {}, note = {}, D2R = PI / 180, sm = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const hex = (c) => [c >> 16 & 255, c >> 8 & 255, c & 255], mixc = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',')})`; };
// 舞台の左上に出す短い説明。変わったときだけ書きかえる
function caption(S, color, sub){ const p = document.createElement('p'); p.className = 'mx-c-plant-cap'; p.style.color = color; S.box.append(p); let last = ''; return (a, b = '') => { const k = a + '|' + b; if (k === last) return; last = k; p.textContent = a; if (b){ const s = document.createElement('small'); s.textContent = b; p.append(s); } }; }

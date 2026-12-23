// 水：並べ方の合計が本数と合うか、残りの本数・半分の1本が正しいかを、見本の式そのもので確かめる
const s = require('fs').readFileSync(__dirname + '/70-water.js', 'utf8'), { ceil, floor, min } = Math;
const pick = (n) => s.match(new RegExp('^const ' + n + ' = .*$', 'm'))[0];
const { wNeed, wDay } = new Function('ceil', pick('wNeed') + pick('wDay') + 'return { wNeed, wDay }')(ceil);
const a = [...s.matchAll(/type="range"[^>]*/g)].map(m => m[0]); console.log(a.join('\n'));
let n = 0, bad = 0, mx = 0;
for (let p = 1; p <= 6; p++) for (let d = 1; d <= 7; d++) for (let u = 0; u <= d; u++){ n++;
  const need = wNeed(p, d).n; let sum = 0, left = 0, half = 0;
  for (let k = 0; k < d; k++){ const m = wDay(p, k), sh = 3 * floor((m - 1) / 3), open = k === u - 1 && p * u % 2 === 1; sum += m; mx = Math.max(mx, m); for (let j = 0; j < 9; j++){ const h = open && j === sh; if ((k >= u && j < m) || h) left++; if (h) half++; } }
  const litres = need * 2 - p * u * 3; if (sum !== need || left !== ceil(litres / 2) || half !== (litres % 2 !== 0 ? 1 : 0)){ bad++; if (bad < 6) console.log('ちがい', { p, d, u, need, sum, left, litres, half }); } }
console.log(n + '通り、ちがい', bad, '1日の最大', mx, '本');

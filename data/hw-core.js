/* ハードウェア・IoT辞典 — 判定と計算のしくみ（画面に依存しない。node でも試せる）
   HWC.ledR      … LED に付ける抵抗（オームの法則）と、E12 系列の近い値
   HWC.colorCode … 抵抗の色の帯 → 抵抗値
   HWC.divider   … 分圧（2本の抵抗で電圧を下げる）
   HWC.adc       … アナログの電圧 → 読み取った数（分解能）
   HWC.bounce    … ボタンのチャタリングと、待って確かめる（デバウンス）
   HWC.i2c       … I2C の住所（アドレス）のぶつかり
   HWC.mqttMatch … MQTT のトピックとワイルドカード（+ と #）
   HWC.battery   … 電池でどのくらい動くか（眠らせる時間の効果）
   HWC.serial    … 通信速度（ボーレート）が合わないと文字化けする
   HWC.movAvg    … 移動平均でセンサーの値をならす */
(function(root){
const HWC = {};

/* ---------- ボード ---------- */
HWC.BOARDS = {
  unoR4:{ name:'Arduino UNO R4 WiFi', v:5, ma:8, adc:14, radio:'Wi-Fi・Bluetooth（ESP32-S3）', lang:'Arduino（C++）', kind:'マイコン' },
  esp32:{ name:'ESP32 の開発ボード', v:3.3, ma:20, adc:12, radio:'Wi-Fi・Bluetooth', lang:'Arduino（C++）・MicroPython', kind:'マイコン' },
  pico2w:{ name:'Raspberry Pi Pico 2 W', v:3.3, ma:null, adc:12, radio:'Wi-Fi（2.4GHz）・Bluetooth 5.2', lang:'MicroPython・C・C++', kind:'マイコン' },
  microbit:{ name:'micro:bit V2', v:3.3, ma:null, adc:10, radio:'Bluetooth 5.1', lang:'MakeCode（ブロック）・MicroPython', kind:'マイコン' },
  pi5:{ name:'Raspberry Pi 5', v:3.3, ma:null, adc:0, radio:'Wi-Fi・Bluetooth', lang:'Linux 上の Python など', kind:'小さなパソコン' },
};

/* ---------- 抵抗 ---------- */
const E12 = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
HWC.e12Up = function(r){ if (!(r > 0)) return 0; let d = Math.pow(10, Math.floor(Math.log10(r))); for (;;){ for (const m of E12){ const v = +(m * d).toPrecision(3); if (v >= r - 1e-9) return v; } d *= 10; } };
HWC.fmtR = function(r){ return r >= 1e6 ? +(r / 1e6).toPrecision(3) + ' MΩ' : r >= 1e3 ? +(r / 1e3).toPrecision(3) + ' kΩ' : +r.toPrecision(3) + ' Ω'; };
// vs:電源の電圧(V)  vf:LED の順方向電圧(V)  ma:流したい電流(mA)  pinMa:ピンの上限の目安(mA)
HWC.ledR = function(vs, vf, ma, pinMa){
  const warn = [];
  if (vs <= vf) return { r:0, std:0, ma:0, mw:0, warn:['電源の電圧が LED の電圧より低いので、光りません。'], bad:true };
  const r = (vs - vf) / (ma / 1000), std = HWC.e12Up(r), real = (vs - vf) / std * 1000, mw = (vs - vf) * real;
  if (pinMa && real > pinMa) warn.push(`流れる電流 ${real.toFixed(1)} mA が、ピンの上限の目安 ${pinMa} mA を超えます。抵抗を大きくするか、トランジスタを通します。`);
  if (mw > 250) warn.push(`抵抗で ${mw.toFixed(0)} mW の熱が出ます。ふつうの抵抗（1/4 W＝250 mW）では足りません。`);
  return { r, std, ma:real, mw, warn, bad:warn.length > 0 };
};
// 4本帯の色コード
HWC.COLORS = ['黒', '茶', '赤', '橙', '黄', '緑', '青', '紫', '灰', '白'];
HWC.colorCode = function(a, b, mul){ return (a * 10 + b) * Math.pow(10, mul); };
HWC.divider = function(vin, r1, r2){ const vout = vin * r2 / (r1 + r2); return { vout, ma:vin / (r1 + r2) * 1000 }; };

/* ---------- アナログ ---------- */
HWC.adc = function(v, bits, vref){ const max = Math.pow(2, bits) - 1; const n = Math.round(Math.max(0, Math.min(v, vref)) / vref * max); return { n, max, step:vref / max, back:n / max * vref, over:v > vref }; };

/* ---------- ボタン ---------- */
// 押した瞬間の 0/1 の列（1ms ごと）。ばたつき(bounce)を含む。決まった並びで作る（毎回同じ結果）
HWC.pressSignal = function(len){ const s = []; for (let i = 0; i < len; i++){ let v = i < 10 ? 0 : 1; if (i >= 10 && i < 18) v = [1, 0, 1, 1, 0, 1, 0, 1][i - 10]; if (i >= 60 && i < 66) v = [0, 1, 0, 0, 1, 0][i - 60]; if (i >= 66) v = 0; s.push(v); } return s; };
// 生の信号で「押された」を数える回数と、wait ms 同じ値が続いたら確定する方式での回数
HWC.bounce = function(sig, wait){
  let raw = 0; for (let i = 1; i < sig.length; i++) if (sig[i - 1] === 0 && sig[i] === 1) raw++;
  let st = sig[0], cand = sig[0], since = 0, presses = 0; const out = [];
  for (let i = 0; i < sig.length; i++){
    if (sig[i] !== cand){ cand = sig[i]; since = 0; } else since++;
    if (wait === 0 || since >= wait){ if (cand !== st){ st = cand; if (st === 1) presses++; } }
    out.push(st);
  }
  return { raw, presses, out };
};

/* ---------- I2C ---------- */
HWC.I2C = [
  { id:'bme280', name:'温湿度・気圧 BME280', addr:[0x76, 0x77] },
  { id:'sht31', name:'温湿度 SHT31', addr:[0x44, 0x45] },
  { id:'oled', name:'小さな画面 SSD1306', addr:[0x3C, 0x3D] },
  { id:'mpu6050', name:'加速度・ジャイロ MPU-6050', addr:[0x68, 0x69] },
  { id:'rtc', name:'時計 DS3231', addr:[0x68] },
];
// list:[{id, pick(0|1)}] → 使う住所とぶつかり
HWC.i2c = function(list){
  const used = list.map(x => { const d = HWC.I2C.find(y => y.id === x.id); return { id:x.id, name:d.name, addr:d.addr[Math.min(x.pick || 0, d.addr.length - 1)], alt:d.addr.length > 1 }; });
  const by = {}; used.forEach(u => (by[u.addr] = by[u.addr] || []).push(u));
  const clash = Object.keys(by).filter(k => by[k].length > 1).map(k => ({ addr:+k, who:by[k] }));
  return { used, clash, hex:(a) => '0x' + a.toString(16).toUpperCase().padStart(2, '0') };
};

/* ---------- MQTT ---------- */
// フィルタの書き方が正しいか
HWC.mqttFilterOk = function(f){
  if (!f) return '空のフィルタは使えません。';
  const lv = f.split('/');
  for (let i = 0; i < lv.length; i++){
    if (lv[i].includes('#') && (lv[i] !== '#' || i !== lv.length - 1)) return '# は最後の段に、それだけで書きます（例：home/#）。';
    if (lv[i].includes('+') && lv[i] !== '+') return '+ は1つの段にそれだけで書きます（例：home/+/temp）。';
  }
  return '';
};
HWC.mqttMatch = function(filter, topic){
  if (HWC.mqttFilterOk(filter)) return false;
  const f = filter.split('/'), t = topic.split('/');
  if (topic.startsWith('$') && (f[0] === '+' || f[0] === '#')) return false;
  for (let i = 0; i < f.length; i++){
    if (f[i] === '#') return true;           // 親の段そのもの（home/# は home にも合う）も含む
    if (i >= t.length) return false;
    if (f[i] !== '+' && f[i] !== t[i]) return false;
  }
  return f.length === t.length;
};

/* ---------- 電池 ---------- */
// mah:電池の容量  act:起きている間の電流(mA)  actSec:1回起きている秒数  sleepUa:眠っている間の電流(µA)  every:何秒ごとに起きるか  eff:使える割合(0-1)
HWC.battery = function(mah, act, actSec, sleepUa, every, eff){
  const a = Math.min(actSec, every), avg = (act * a + (sleepUa / 1000) * (every - a)) / every;
  const h = mah * (eff == null ? 0.8 : eff) / avg;
  return { avg, hours:h, days:h / 24 };
};

/* ---------- シリアル ---------- */
HWC.BAUDS = [9600, 19200, 38400, 57600, 115200];
// 速度が合わないときの、それらしい文字化け（同じ入力なら同じ結果）
HWC.serial = function(text, tx, rx){
  if (tx === rx) return { ok:true, text };
  const junk = '�ÿþ⸮¿ðÆ×øÞ#~`|¬';
  let h = tx * 7 + rx * 13, out = '';
  const n = Math.max(3, Math.round(text.length * (rx > tx ? 1.4 : 0.6)));
  for (let i = 0; i < n; i++){ h = (h * 1103515245 + 12345 + text.charCodeAt(i % text.length)) >>> 0; out += junk[h % junk.length]; }
  return { ok:false, text:out };
};

/* ---------- 値をならす ---------- */
HWC.movAvg = function(arr, n){ const out = []; let s = 0; for (let i = 0; i < arr.length; i++){ s += arr[i]; if (i >= n) s -= arr[i - n]; out.push(s / Math.min(i + 1, n)); } return out; };
// 見本のセンサーの値（作った値。毎回同じ）
HWC.sample = function(len){ const out = []; let h = 7; for (let i = 0; i < len; i++){ h = (h * 1103515245 + 12345) >>> 0; const noise = ((h % 1000) / 1000 - 0.5) * 1.6; const spike = i === 23 ? 4.2 : 0; out.push(+(24 + i * 0.12 + Math.sin(i / 5) * 0.6 + noise + spike).toFixed(1)); } return out; };
// しきい値を何回続けて超えたら知らせるか
HWC.alert = function(arr, th, need){ let run = 0; for (let i = 0; i < arr.length; i++){ run = arr[i] > th ? run + 1 : 0; if (run >= need) return i; } return -1; };

root.HWC = HWC;
if (typeof module !== 'undefined') module.exports = HWC;
})(typeof window !== 'undefined' ? window : globalThis);

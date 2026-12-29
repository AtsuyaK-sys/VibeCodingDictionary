/* sound — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭
   見本の音は、押した時だけ鳴る。音のファイルは使わず、Web Audio で作る。ほかの見本を鳴らすと、前の見本は止まる。片づけ（kill）で、発振器・タイマー・AudioContext を止める */
(function(){
const $ = (el, s) => el.querySelector(s), $$ = (el, s) => [...el.querySelectorAll(s)];
const DAY = '2026年12月29日', TAU = Math.PI * 2, N = (n) => 440 * Math.pow(2, (n - 69) / 12), cl = (x, a, b) => Math.max(a, Math.min(b, x));
const MDN = (t, p) => ['MDN：' + t, 'https://developer.mozilla.org/en-US/docs/Web/' + p];

/* ---------- 音の土台 ---------- */
let ac = null, lim = null, cur = null, live = 0;
function actx(){
  if (!ac){ ac = new (window.AudioContext || window.webkitAudioContext)(); lim = ac.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 20; lim.connect(ac.destination); }
  if (ac.state !== 'running') ac.resume();
  return ac;
}
// ノイズの入れ物（白・ピンク・ブラウン）。大きさをそろえ、終わりと始めを重ねて、つなぎ目の音を消す
const BUF = {};
function noiseBuf(a, color){
  const key = color + a.sampleRate; if (BUF[key]) return BUF[key];
  const n = a.sampleRate * 3, x = a.sampleRate >> 2, d = new Float32Array(n + x), row = new Float32Array(12); let b = 0, sq = 0;
  for (let i = 0; i < d.length; i++){ const w = Math.random() * 2 - 1;
    if (color === 'pink'){ let s = w; for (let k = 0; k < 12; k++){ if (i % (1 << k) === 0) row[k] = Math.random() * 2 - 1; s += row[k]; } d[i] = s; }
    else if (color === 'brown'){ b = (b + .02 * w) / 1.02; d[i] = b; } else d[i] = w; }
  for (let i = 0; i < n; i++) sq += d[i] * d[i];
  const k = .22 / Math.sqrt(sq / n), buf = a.createBuffer(1, n, a.sampleRate), o = buf.getChannelData(0);
  for (let i = 0; i < n; i++) o[i] = k * (i < x ? d[i] * Math.sqrt(i / x) + d[n + i] * Math.sqrt(1 - i / x) : d[i]);
  return BUF[key] = buf;
}
// 1つの見本の音のまとまり。start で鳴らし始め、stop でなめらかに消して全部止める
function rig(el, opt = {}){
  const go = $(el, '.go'), label = go ? go.textContent : ''; let out = null, id = 0; const ns = new Set(), ts = new Set(), mos = []; live++;
  const hid = () => { if (document.hidden) R.stop(); };
  const keep = (n) => { ns.add(n); n.onended = () => ns.delete(n); return n; };
  const R = { on:false, t0:0,
    start(fn, ms){ if (cur && cur !== R) cur.stop(); R.stop(); const a = actx(), now = a.currentTime; R.t0 = now + .05; out = a.createGain(); R.out = out;
      out.gain.setValueAtTime(.0001, now); out.gain.exponentialRampToValueAtTime(opt.vol || .4, now + .04); out.connect(lim); R.on = true; cur = R;
      if (go){ go.textContent = '■ 止める'; go.setAttribute('aria-pressed', 'true'); } document.addEventListener('visibilitychange', hid);
      fn(a, out, R.t0); R.later(R.stop, ms || 60000); const see = () => { if (!el.isConnected || el.offsetParent === null) R.stop(); else R.later(see, 700); }; R.later(see, 700); },
    stop(){ if (!R.on) return; R.on = false; if (cur === R) cur = null; ts.forEach(clearTimeout); ts.clear(); cancelAnimationFrame(id); document.removeEventListener('visibilitychange', hid);
      const t = ac.currentTime, g = out; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(.0001, g.gain.value), t); g.gain.exponentialRampToValueAtTime(.0001, t + .08);
      ns.forEach((n) => { try{ n.stop(t + .12); }catch(e){} }); ns.clear(); setTimeout(() => g.disconnect(), 260);
      if (go){ go.textContent = label; go.setAttribute('aria-pressed', 'false'); } if (R.off) R.off(); },
    kill(){ R.stop(); mos.forEach((m) => m.disconnect()); if (--live <= 0 && ac){ const a = ac; ac = null; live = 0; setTimeout(() => a.close(), 300); } },
    toggle(fn, ms){ go.onclick = () => R.on ? R.stop() : R.start(fn, typeof ms === 'function' ? ms() : ms); },
    later(fn, ms){ const i = setTimeout(() => { ts.delete(i); fn(); }, ms); ts.add(i); },
    at(t, fn){ R.later(fn, Math.max(0, (t - ac.currentTime) * 1000)); },
    draw(fn){ const f = () => { if (!R.on) return; fn(ac.currentTime - R.t0); id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); },
    seq(gap, fn){ let k = 0, t = R.t0; const tick = () => { while (t < ac.currentTime + .15){ fn(k, t); t += gap(k); k++; } R.later(tick, 40); }; tick(); },
    theme(fn){ const m = new MutationObserver(fn); m.observe(document.documentElement, { attributes:true, attributeFilter:['data-theme'] }); mos.push(m); fn(); },
    gain(v, to){ const g = ac.createGain(); g.gain.value = v; g.connect(to || out); return g; },
    filt(type, f, q, to){ const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q == null ? .7 : q; b.connect(to || out); return b; },
    osc(type, f, to, t){ const o = keep(ac.createOscillator()); o.type = type; o.frequency.value = f; o.connect(to || out); o.start(t || 0); return o; },
    hiss(color, to){ const s = keep(ac.createBufferSource()); s.buffer = noiseBuf(ac, color); s.loop = true; s.connect(to || out); s.start(0, Math.random() * 2); return s; },
    buf(b, to, loop, t){ const s = keep(ac.createBufferSource()); s.buffer = b; s.loop = !!loop; s.connect(to || out); s.start(t || R.t0); return s; },
    tone(p){ const t = p.t == null ? R.t0 : p.t, D = p.dur || .3, o = keep(ac.createOscillator()), g = ac.createGain(), v = p.vol || .25, A = p.a || .006; o.type = p.type || 'sine'; o.frequency.setValueAtTime(p.f, t); if (p.f2) o.frequency.exponentialRampToValueAtTime(p.f2, t + (p.slide || D));
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + A); if (p.hold) g.gain.setValueAtTime(v, t + Math.max(A, D - .04)); g.gain.exponentialRampToValueAtTime(.0001, t + D); o.connect(g).connect(p.to || out); o.start(t); o.stop(t + D + .03); return o; },
    hit(p){ const t = p.t == null ? R.t0 : p.t, D = p.dur || .1, s = keep(ac.createBufferSource()), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf(ac, p.color || 'white'); s.loop = true; b.type = p.filter || 'bandpass'; b.frequency.setValueAtTime(p.f, t); if (p.f2) b.frequency.exponentialRampToValueAtTime(p.f2, t + D); b.Q.value = p.q || .8;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(p.vol || .5, t + (p.a || .003)); g.gain.exponentialRampToValueAtTime(.0001, t + D); s.connect(b).connect(g).connect(p.to || out); s.start(t, Math.random() * 2.5); s.stop(t + D + .03); },
    kick(t, to, v = .8){ R.tone({ t, f:140, f2:42, slide:.11, dur:.3, vol:v, to }); }, snare(t, to){ R.hit({ t, filter:'highpass', f:1400, dur:.16, vol:.9, to }); R.tone({ t, f:210, f2:150, dur:.09, vol:.25, to }); }, hat(t, to, v = .5){ R.hit({ t, filter:'highpass', f:7000, dur:.05, vol:v, to }); },
  };
  return R;
}
/* ---------- 見本の部品 ---------- */
const CSS = `<style>
.nx-sound-w{ gap:12px; }
.nx-sound-w p{ margin:0; }
.nx-sound-cv{ position:relative; height:130px; background:var(--surface); border-radius:4px; overflow:hidden; }
.nx-sound-row{ display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
.nx-sound-row > span{ font-size:13px; font-weight:700; margin-right:4px; }
.nx-sound-w button{ min-height:44px; padding:6px 14px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font:700 13.5px/1.35 var(--font); cursor:pointer; }
.nx-sound-w button:hover{ border-color:var(--accent); }
.nx-sound-w button[aria-pressed="true"], .nx-sound-w button.go{ background:var(--accent); border-color:var(--accent); color:var(--accent-ink); }
.nx-sound-w button.go{ padding:6px 20px; font-size:14px; }
.nx-sound-w button:disabled{ opacity:.55; cursor:default; }
.nx-sound-w button.hot{ box-shadow:inset 0 0 0 3px var(--accent); }
.nx-sound-r{ display:grid; grid-template-columns:8.5em minmax(0, 1fr) 5.6em; gap:4px 12px; align-items:center; min-height:44px; font-size:13.5px; }
.nx-sound-r input{ width:100%; min-width:0; height:32px; margin:0; accent-color:var(--accent); }
.nx-sound-r output{ font-weight:700; font-variant-numeric:tabular-nums; text-align:right; }
.nx-sound-say{ font-size:13.5px; line-height:1.7; min-height:3.4em; }
@media (max-width:640px){ .nx-sound-r{ grid-template-columns:minmax(0, 1fr) auto; } .nx-sound-r input{ grid-column:1 / -1; grid-row:2; } .nx-sound-say{ min-height:5.1em; } }
</style>`;
const W = (...x) => CSS + `<div class="sb nx-sound-w">${x.join('')}</div>`;
const CV = (label, h = 130) => `<div class="nx-sound-cv" style="height:${h}px" role="img" aria-label="${label}"></div>`;
const GO = (t = '▶ 鳴らす', more = '') => `<div class="nx-sound-row"><button type="button" class="go" aria-pressed="false">${t}</button>${more}</div>`;
const RG = (k, label, min, max, step, val, fmt = '') => `<label class="nx-sound-r"><span>${label}</span><input type="range" data-k="${k}" data-f="${fmt}" min="${min}" max="${max}" step="${step}" value="${val}"><output></output></label>`;
const SG = (k, label, opts, at = 0) => `<div class="nx-sound-row" role="group" aria-label="${label}"><span>${label}</span>${opts.map((o, i) => `<button type="button" data-g="${k}" data-v="${o[0]}" aria-pressed="${i === at}">${o[1]}</button>`).join('')}</div>`;
const SAY = '<p class="nx-sound-say" aria-live="polite"></p>';
const hz = (f) => Math.round(f).toLocaleString('ja-JP') + 'Hz', cutoff = (x) => 80 * Math.pow(150, x / 100);
const FMT = { hz, cut:(x) => hz(cutoff(x)), pct:(x) => x + '%', ms:(x) => x + 'ミリ秒', m:(x) => x + 'm', n:(x) => String(x), perSec:(x) => '1秒に' + x + '回', kmh:(x) => '時速' + x + 'km', deg:(x) => x + '度', db:(x) => (x > 0 ? '+' : '') + x + 'dB', lufs:(x) => x + 'LUFS', rpm:(x) => x.toLocaleString('ja-JP') + '回転', bit:(x) => x + 'ビット', side:(x) => x === 0 ? '真ん中' : (x < 0 ? '左 ' : '右 ') + Math.abs(x) };
// つまみと選ぶボタンの今の値を v にまとめる。変わるたびに on を呼ぶ
function ui(el, on = () => {}){
  const v = {}, R = {};
  $$(el, 'input[data-k]').forEach((i) => { const o = i.nextElementSibling, f = FMT[i.dataset.f] || String; R[i.dataset.k] = () => { v[i.dataset.k] = +i.value; o.textContent = f(+i.value); }; R[i.dataset.k](); i.addEventListener('input', () => { R[i.dataset.k](); on(i.dataset.k); }); });
  $$(el, 'button[data-g]').forEach((b) => { if (b.getAttribute('aria-pressed') === 'true') v[b.dataset.g] = b.dataset.v; b.addEventListener('click', () => { v[b.dataset.g] = b.dataset.v; $$(el, `button[data-g="${b.dataset.g}"]`).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); on(b.dataset.g); }); });
  v.set = (k, x) => { const i = $(el, `input[data-k="${k}"]`); i.value = x; R[k](); };
  return v;
}
function pad(el){
  const box = $(el, '.nx-sound-cv'), { ctx:g, w, h } = VD.canvas(box), css = (k) => getComputedStyle(box).getPropertyValue(k).trim() || '#808080';
  const p = { g, w, h, box,
    clear(){ p.ink = css('--text'); p.sub = css('--muted'); p.acc = css('--accent'); p.line = css('--border-strong'); p.bad = css('--bad'); g.clearRect(0, 0, w, h); },
    text(t, x, y, col, al = 'left', s = 12.5){ g.font = `700 ${s}px "Zen Kaku Gothic New", sans-serif`; g.textAlign = al; g.fillStyle = col || p.sub; g.fillText(t, x, y); g.textAlign = 'left'; },
    path(n, fx, fy, col, lw = 2.5){ g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(fx(i / n), fy(i / n)); g.stroke(); },
    rect(x, y, ww, hh, col, al = 1){ g.globalAlpha = al; g.fillStyle = col; g.fillRect(x, y, ww, hh); g.globalAlpha = 1; },
    dot(x, y, r, col, al = 1){ g.globalAlpha = al; g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1; },
    rule(x1, y1, x2, y2, col, dash){ g.strokeStyle = col || p.line; g.lineWidth = 1; g.setLineDash(dash || []); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.setLineDash([]); } };
  return p;
}
const D = (name, en, tags, desc, prompt, demo, init, more) => Object.assign({ name, en, tags, desc, prompt, h:0, stage:'free', replay:false, demo:W(...demo), init }, more || {});
const X = (name, en, desc, prompt, source, more) => Object.assign({ name, en, desc, prompt }, source ? { source, checked:DAY } : {}, more || {});
const glide = (param, x, s = .03) => param.setTargetAtTime(x, ac.currentTime, s);
// 種の数字から、いつも同じ並びになる乱数を作る
const rng = (s) => () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ========== 自分で作る：音を変える部品 ========== */
NX.add('make', { before:'実装のコツ', title:'音を変える部品をさわる', layout:'cards lg', note:'鳴らしながらつまみを動かすと、その場で音が変わります。ほかの見本を鳴らすと、前の音は止まります。イヤホンでは、小さい音量から始めてください。', items:[
  D('フィルターを動かして聞く', 'Filter: cutoff & resonance', ['Web Audio', '体験', '最重要'],
    '決めた高さを境に、音の一部をけずる部品です。<b>ローパス</b>は高い音をけずってこもらせ、<b>ハイパス</b>は低い音をけずって細くし、<b>バンドパス</b>は真ん中だけを残します。クセ（Q）を上げると、境目の音が強く出ます。',
    'Web Audio API の BiquadFilterNode で、BGMにかけるローパスフィルターを作って。ポーズ画面を開いたら、0.3秒かけて境目を 20000Hz から 600Hz まで下げ、閉じたら元に戻して。急に変えず、setTargetAtTime でなめらかに動かす。',
    [CV('フィルターを通る音の量。横が音の高さ、縦が通る量'), SG('t', '種類', [['lowpass', 'ローパス'], ['highpass', 'ハイパス'], ['bandpass', 'バンドパス']]), RG('f', '境目の高さ', 0, 100, 1, 52, 'cut'), RG('q', 'クセ（Q）', .5, 12, .5, 2, 'n'), GO(), SAY],
    (el) => { const R = rig(el), p = pad(el), B = new OfflineAudioContext(1, 1, 44100).createBiquadFilter(), n = 120, F = Float32Array.from({ length:n + 1 }, (_, i) => 40 * Math.pow(400, i / n)), M = new Float32Array(n + 1), P = new Float32Array(n + 1); let f = null;
      const draw = () => { p.clear(); B.type = v.t; B.frequency.value = cutoff(v.f); B.Q.value = v.q; B.getFrequencyResponse(F, M, P); const Y = (db) => cl(p.h * .3 - db / 48 * p.h * .62, 4, p.h - 20), X = (i) => i * p.w;
        p.g.beginPath(); p.g.moveTo(0, p.h - 20); for (let i = 0; i <= n; i++) p.g.lineTo(X(i / n), Y(20 * Math.log10(Math.max(1e-5, M[i])))); p.g.lineTo(p.w, p.h - 20); p.g.closePath(); p.g.globalAlpha = .22; p.g.fillStyle = p.acc; p.g.fill(); p.g.globalAlpha = 1;
        p.path(n, X, (i) => Y(20 * Math.log10(Math.max(1e-5, M[Math.round(i * n)]))), p.acc, 3); p.text('低い音', 8, p.h - 6); p.text('高い音', p.w - 8, p.h - 6, null, 'right');
        $(el, '.nx-sound-say').textContent = { lowpass:`${hz(cutoff(v.f))}より高い音をけずる。壁の向こう、水の中、ポーズ中のBGMに。`, highpass:`${hz(cutoff(v.f))}より低い音をけずる。電話、ラジオ、声の「ボソボソ」を消す時に。`, bandpass:`${hz(cutoff(v.f))}のまわりだけを残す。トランシーバー、風切り音に。` }[v.t]; };
      const v = ui(el, () => { draw(); if (f && R.on){ f.type = v.t; glide(f.frequency, cutoff(v.f)); glide(f.Q, v.q); } }); R.theme(draw);
      R.toggle(() => { f = R.filt(v.t, cutoff(v.f), v.q); [48, 55, 60, 64].forEach((x) => R.osc('sawtooth', N(x), R.gain(.12, f))); });
      return R.kill; }),
  D('部屋の響き（リバーブ）をくらべる', 'Reverb: room size', ['Web Audio', '体験'],
    '音が壁に当たって返ってくる、細かい響きの集まりです。<b>響きの長さ</b>で部屋の広さが、<b>混ぜる量</b>で遠さが伝わります。Web Audio では ConvolverNode に「その場所で手をたたいた音」を渡します。見本は、その音も計算で作っています。',
    'Web Audio API の ConvolverNode で残響を付けて。音のファイルは使わず、減っていくノイズを計算して響きの元（インパルス応答）を作る。「部屋 0.4秒」「ホール 2.2秒」「洞窟 3.5秒」を切り替えられ、混ぜる量を0〜60%で変えられるようにして。',
    [CV('響きが消えるまでの長さ'), SG('r', '場所', [['room', '小さな部屋'], ['bath', 'お風呂'], ['hall', 'ホール'], ['cave', '洞窟']], 2), RG('w', '混ぜる量', 0, 60, 5, 35, 'pct'), GO('▶ 手をたたく')],
    (el) => { const K = { room:[.4, .35], bath:[1.2, .9], hall:[2.2, .4], cave:[3.5, .18] }, R = rig(el), p = pad(el);
      const draw = () => { p.clear(); const T = K[v.r][0], n = 70; for (let i = 0; i < n; i++){ const t = i / n * 3.6, a = i === 0 ? 1 : (v.w / 60) * Math.pow(10, -2.2 * t / T) * (.72 + .28 * Math.sin(i * 12.9)), hh = Math.max(1, a * (p.h - 40)); p.rect(8 + i * (p.w - 16) / n, p.h - 24 - hh, Math.max(1.5, (p.w - 16) / n - 1.5), hh, i ? p.acc : p.ink); } p.text(`${T}秒ほどで消える`, p.w - 8, 20, p.ink, 'right', 13); p.text('はじめの音', 8, p.h - 7); p.text('3.6秒', p.w - 8, p.h - 7, null, 'right'); };
      const v = ui(el, () => { draw(); }); R.theme(draw);
      R.toggle((a, out, t) => { const [T, k] = K[v.r], n = Math.ceil(a.sampleRate * (T + .1)), b = a.createBuffer(2, n, a.sampleRate); for (let c = 0; c < 2; c++){ const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++){ const s = i / a.sampleRate; let e = Math.pow(10, -3 * s / T); if (v.r === 'cave') e *= 1 + 2.5 * Math.exp(-Math.pow((s % .42 - .21) / .02, 2)); y += k * ((Math.random() * 2 - 1) - y); d[i] = y * e; } }
        const c = a.createConvolver(), dry = R.gain(1 - v.w / 100), wet = R.gain(v.w / 100 * 2.2), bus = a.createGain(); c.buffer = b; bus.connect(dry); bus.connect(c).connect(wet);
        R.hit({ t, f:1500, q:1.2, dur:.09, vol:.9, to:bus }); [60, 67, 72].forEach((x, i) => R.tone({ t:t + .5 + i * .22, f:N(x), type:'triangle', dur:.25, vol:.3, to:bus })); }, () => 1500 + K[v.r][0] * 1000);
      return R.kill; }, { source:[MDN('ConvolverNode', 'API/ConvolverNode')], checked:DAY }),
  D('やまびこ（ディレイ）を作る', 'Delay: time & feedback', ['Web Audio', '体験'],
    '同じ音を、少し遅らせてもう一度鳴らす部品です。遅らせた音をまた入口に戻すと、だんだん小さくなりながらくり返します。<b>戻す量（フィードバック）を100%以上にすると、音が大きくなり続ける</b>ので、80%までに止めます。',
    'Web Audio API の DelayNode とゲインで、やまびこの効果を作って。遅れは BPM に合わせて8分音符の長さ（60÷BPM÷2 秒）、戻す量は45%、混ぜる量は30%。戻す量は、どんな操作をしても0.8を超えないように止めて。',
    [CV('くり返す音の大きさと時間'), RG('t', '遅れ', 60, 600, 10, 280, 'ms'), RG('f', '戻す量', 0, 80, 5, 50, 'pct'), GO('▶ 1回鳴らす'), SAY],
    (el) => { const R = rig(el), p = pad(el), cnt = () => v.f ? Math.min(24, Math.ceil(Math.log(.03) / Math.log(v.f / 100))) : 1;
      const draw = () => { p.clear(); const X = (s) => 10 + s / 2.6 * (p.w - 20); p.rule(8, p.h - 24, p.w - 8, p.h - 24); for (let k = 0; k <= cnt(); k++){ const s = k * v.t / 1000; if (s > 2.6) break; const a = k ? .7 * Math.pow(v.f / 100, k - 1) : 1, hh = a * (p.h - 44); p.rect(X(s), p.h - 24 - hh, 7, hh, k ? p.acc : p.ink); } p.text('元の音', 8, p.h - 7); p.text('2.6秒', p.w - 8, p.h - 7, null, 'right');
        $(el, '.nx-sound-say').textContent = v.f === 0 ? '戻す量が0なので、返ってくるのは1回だけ。' : v.t < 110 ? '遅れが短いと、別の音には聞こえず、せまい筒の中のような響きになる。' : `約${cnt()}回くり返して消える。遅れが長いほど、広い谷のように聞こえる。`; };
      const v = ui(el, draw); R.theme(draw);
      R.toggle((a, out, t) => { const d = a.createDelay(1), fb = a.createGain(), wet = R.gain(.7), bus = R.gain(1); d.delayTime.value = v.t / 1000; fb.gain.value = v.f / 100; bus.connect(d); d.connect(fb).connect(d); d.connect(wet); R.tone({ t, f:N(72), type:'triangle', dur:.16, vol:.45, to:bus }); R.tone({ t:t + .05, f:N(79), type:'triangle', dur:.16, vol:.35, to:bus }); }, () => 700 + v.t * (cnt() + 1));
      return R.kill; }),
  D('ゆっくりした波で音をゆらす（LFO）', 'LFO: vibrato / tremolo / wah', ['Web Audio', '体験'],
    '耳には聞こえないほど遅い波を、別のつまみにつなぐ方法です。<b>高さ</b>につなぐとビブラート、<b>音量</b>ならトレモロ、<b>フィルター</b>ならワウワウ、<b>左右</b>なら音が動き回ります。同じ波でも、つなぐ先で別の効果になります。',
    'Web Audio API で、LFO（ゆらし用の発振器）を1つ作り、つなぐ先を「音の高さ・音量・フィルターの境目・左右」から選べるようにして。速さは0.5〜12Hz、深さは0〜100%。切り替えた時にプチッと鳴らないようにして。',
    [CV('ゆらす波の形。横は2秒', 100), SG('to', 'つなぐ先', [['pitch', '高さ'], ['vol', '音量'], ['cut', 'こもり具合'], ['pan', '左右']]), RG('s', '速さ', .5, 12, .5, 5, 'perSec'), RG('d', '深さ', 0, 100, 5, 50, 'pct'), GO(), SAY],
    (el) => { const R = rig(el), p = pad(el); let L = null, G = null, note = null, amp = null, flt = null, pan = null;
      const SAYS = { pitch:'ビブラート：歌や笛のように、高さが上下する。', vol:'トレモロ：音が強く、弱く、とゆれる。', cut:'ワウ：「ワウワウ」と口を開け閉めするような音になる。', pan:'オートパン：左右の耳の間を行き来する。イヤホンでよく分かる。' };
      const draw = () => { p.clear(); p.rule(0, p.h / 2, p.w, p.h / 2, null, [4, 4]); p.path(300, (x) => x * p.w, (x) => p.h / 2 - Math.sin(x * 2 * v.s * TAU) * v.d / 100 * (p.h / 2 - 12), p.acc, 3); $(el, '.nx-sound-say').textContent = SAYS[v.to]; };
      const wire = () => { if (G) G.disconnect(); G = ac.createGain(); G.gain.value = 0; L.connect(G); amp.gain.setTargetAtTime(v.to === 'vol' ? 1 - v.d / 200 : 1, ac.currentTime, .02); const k = v.d / 100; G.gain.setTargetAtTime({ pitch:k * 24, vol:k * .5, cut:k * 1500, pan:k }[v.to], ac.currentTime, .02); G.connect({ pitch:note.frequency, vol:amp.gain, cut:flt.frequency, pan:pan.pan }[v.to]); flt.frequency.setTargetAtTime(v.to === 'cut' ? 1700 : 5000, ac.currentTime, .02); };
      const v = ui(el, () => { draw(); if (R.on){ glide(L.frequency, v.s); wire(); } }); R.theme(draw);
      R.toggle((a, out) => { pan = a.createStereoPanner(); pan.connect(out); amp = R.gain(1, pan); flt = R.filt('lowpass', 5000, 3, amp); note = R.osc('sawtooth', N(60), R.gain(.22, flt)); L = keepLfo(R, v.s); G = null; wire(); });
      return R.kill; }),
  D('左右と、遠さを動かす', 'Panning & distance', ['Web Audio', '体験'],
    '音の場所は、<b>左右の音量の差</b>と、<b>遠いほど小さく・こもる</b>の2つで伝わります。左右だけなら StereoPannerNode（−1が左、1が右）、上下や後ろまで作るなら PannerNode を使います。大事な合図は、片方のイヤホンだけで聞く人のために画面にも出します。',
    '見下ろし型ゲームで、敵の足音の場所が分かるようにして。プレイヤーから見た横のずれを StereoPannerNode の −1〜1 に、距離を音量（1÷距離）とローパスの境目に当てはめる。設定に「モノラルで聞く」を付け、画面の端にも音の来る向きを印で出して。',
    [CV('自分と、音の出る場所', 150), RG('x', '左右', -100, 100, 5, 60, 'side'), RG('d', '距離', 1, 20, 1, 3, 'm'), GO('▶ 音を出し続ける'), SAY],
    (el) => { const R = rig(el), p = pad(el); let P = null, G = null, F = null;
      const pos = () => [p.w / 2 + v.x / 100 * (p.w / 2 - 22), p.h - 30 - (v.d - 1) / 19 * (p.h - 62)];
      const draw = () => { p.clear(); const cx = p.w / 2, cy = p.h - 22, [x, y] = pos(); p.rule(cx, cy, x, y, p.acc, [4, 4]); p.dot(cx, cy, 11, p.ink); p.dot(cx - 11, cy, 4, p.ink); p.dot(cx + 11, cy, 4, p.ink); p.text('自分', cx + 20, cy + 5, p.sub); [16, 24, 32].forEach((r) => { p.g.strokeStyle = p.acc; p.g.globalAlpha = .35; p.g.lineWidth = 2; p.g.beginPath(); p.g.arc(x, y, r, 0, TAU); p.g.stroke(); }); p.g.globalAlpha = 1; p.dot(x, y, 9, p.acc);
        const vol = Math.round(100 / Math.max(1, v.d * .7)); $(el, '.nx-sound-say').textContent = `左 ${Math.round(50 - v.x / 2)}：右 ${Math.round(50 + v.x / 2)}。音量は約${Math.min(100, vol)}%、${hz(12000 / Math.pow(v.d, .9))}より上はけずる。`; };
      const apply = () => { glide(P.pan, v.x / 100); glide(G.gain, 1 / Math.max(1, v.d * .7)); glide(F.frequency, 12000 / Math.pow(v.d, .9)); };
      const v = ui(el, () => { draw(); if (R.on) apply(); }); R.theme(draw);
      const move = (e) => { if (!e.buttons && e.type !== 'pointerdown') return; const r = p.box.getBoundingClientRect(); v.set('x', cl(Math.round((e.clientX - r.left - p.w / 2) / (p.w / 2 - 22) * 20) * 5, -100, 100)); v.set('d', cl(Math.round((p.h - 30 - (e.clientY - r.top)) / (p.h - 62) * 19) + 1, 1, 20)); draw(); if (R.on) apply(); };
      p.box.style.cursor = 'pointer'; p.box.addEventListener('pointerdown', move); p.box.addEventListener('pointermove', move);
      R.toggle((a, out) => { P = a.createStereoPanner(); P.connect(out); G = R.gain(1, P); F = R.filt('lowpass', 8000, .5, G); apply(); R.seq(() => .34, (k, t) => { R.tone({ t, f:N(k % 2 ? 76 : 81), type:'triangle', dur:.22, vol:.5, to:F }); R.hit({ t, filter:'highpass', f:4000, dur:.03, vol:.4, to:F }); }); });
      return R.kill; }, { source:[MDN('StereoPannerNode.pan', 'API/StereoPannerNode/pan'), MDN('PannerNode', 'API/PannerNode')], checked:DAY, hint:'絵の中を押しても動かせる' }),
  D('キックに合わせて沈ませる（サイドチェイン）', 'Sidechain pumping', ['BGM', '体験'],
    '低いドラム（キック）が鳴る瞬間だけ、ほかの音を下げる作り方です。低い音どうしがぶつからず、キックがはっきり聞こえます。強くかけると「ンワッ、ンワッ」と<b>波打つノリ</b>が出て、ダンス音楽の定番の聞こえ方になります。',
    'Web Audio API で、120BPMの4つ打ちのキックと、伸ばした和音を鳴らして。キックが鳴るたびに、和音のゲインを0.01秒で30%まで下げ、0.3秒かけて100%に戻す（サイドチェイン）。かける・かけないを切り替えて聞きくらべられるボタンも付けて。',
    [CV('和音の音量の変化とキックの場所'), SG('on', 'サイドチェイン', [['1', 'かける'], ['0', 'かけない']]), RG('d', '沈む深さ', 10, 95, 5, 75, 'pct'), RG('r', '戻る時間', 60, 440, 20, 300, 'ms'), GO()],
    (el) => { const R = rig(el), p = pad(el), B = .5; const lv = (s) => { if (v.on === '0') return 1; const q = s % B, r = v.r / 1000; return 1 - v.d / 100 * Math.max(0, 1 - q / r); };
      const draw = (s) => { p.clear(); const X = (x) => x * p.w, Y = (y) => p.h - 26 - y * (p.h - 44); for (let k = 0; k < 4; k++){ p.rect(X(k / 4), 8, 4, p.h - 34, p.ink, .8); } p.path(320, X, (x) => Y(lv(x * 4 * B)), p.acc, 3); p.text('太い線＝キック　波＝和音の音量', 8, p.h - 8); if (s != null) p.rect(X((s % (4 * B)) / (4 * B)), 0, 2, p.h - 22, p.bad); };
      const v = ui(el, () => { if (!R.on) draw(); }); R.theme(() => draw()); R.off = () => draw();
      R.toggle((a, out) => { const g = R.gain(1), f = R.filt('lowpass', 2200, 1, g); [45, 52, 60, 64].forEach((x) => R.osc('sawtooth', N(x), R.gain(.11, f)));
        R.seq(() => B / 2, (k, t) => { if (k % 2) return R.hat(t, null, .35); R.kick(t); if (v.on === '1'){ g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(1, t); g.gain.linearRampToValueAtTime(1 - v.d / 100, t + .01); g.gain.linearRampToValueAtTime(1, t + .01 + v.r / 1000); } }); R.draw((s) => draw(Math.max(0, s))); });
      return R.kill; }),
  D('話し声の間だけBGMを下げる（ダッキング）', 'Ducking', ['動画', 'ゲーム', '体験'],
    '声やセリフが始まったらBGMを下げ、終わったらゆっくり戻します。<b>下げるのは早く、戻すのは遅く</b>が自然です。早く戻すと、言葉の切れ目ごとにBGMが暴れて聞こえます。動画編集ソフトでは「オートダッキング」と呼ばれます。',
    'ゲームの会話イベントで、セリフの音声が鳴っている間だけBGMを -12dB 下げて。下げる時は0.1秒、戻す時は0.8秒かけて、なめらかに変える。次のセリフが0.5秒以内に始まる時は、戻さずに下げたままにして。',
    [CV('BGMと声の大きさ。横は6秒'), SG('d', '下げる量', [['0', '下げない'], ['-6', '-6dB'], ['-12', '-12dB'], ['-20', '-20dB']], 2), GO('▶ 6秒聞く'), SAY],
    (el) => { const R = rig(el), p = pad(el), A = 1.6, Z = 4.4; const g = (s) => { const lo = Math.pow(10, v.d / 20); return s < A ? 1 : s < Z ? lo + (1 - lo) * Math.exp(-(s - A) / .06) : 1 - (1 - lo) * Math.exp(-(s - Z) / .35); };
      const draw = (s) => { p.clear(); const X = (x) => x / 6 * p.w, m = p.h * .34; for (let i = 0; i < p.w; i += 5){ const t = i / p.w * 6, a = (.55 + .45 * Math.abs(Math.sin(i * .37))) * g(t) * (p.h * .26); p.rect(i, m - a, 3, a * 2, p.acc); if (t > A && t < Z){ const b = (.3 + .7 * Math.abs(Math.sin(i * .21) * Math.cos(i * .13))) * p.h * .15; p.rect(i, p.h * .8 - b, 3, b * 2, p.ink); } } p.text('BGM', 6, 16, p.ink); p.text('声', X(A) - 22, p.h * .8 + 5, p.ink); if (s != null) p.rect(X(cl(s, 0, 6)), 0, 2, p.h, p.bad); };
      const v = ui(el, () => { draw(); say(); }), say = () => { $(el, '.nx-sound-say').textContent = { 0:'声とBGMがぶつかって、聞き取りにくい。', '-6':'少し下がる。BGMも聞かせたい時に。', '-12':'声がはっきりする。動画やゲームの会話で試しやすい量。', '-20':'BGMがほとんど消える。ニュースや説明に。' }[v.d]; }; R.theme(() => draw()); say(); R.off = () => draw();
      R.toggle((a, out, t) => { const b = R.gain(1), lo = Math.pow(10, v.d / 20); b.gain.setTargetAtTime(lo, t + A, .06); b.gain.setTargetAtTime(1, t + Z, .35);
        for (let i = 0; i < 24; i++){ const ch = [[60, 64, 67, 72], [57, 60, 64, 69], [65, 69, 72, 77]][Math.floor(i / 8)]; R.tone({ t:t + i * .25, f:N(ch[i % 4]), type:'triangle', dur:.45, vol:.42, to:b }); if (i % 4 === 0) R.tone({ t:t + i * .25, f:N(ch[0] - 12), dur:.95, vol:.4, to:b }); }
        babble(R, t + A, Z - A, out); R.draw((s) => draw(s)); }, 6300);
      return R.kill; }),
  D('音を重ねると割れる（クリッピング）', 'Clipping & compressor', ['よくハマる', '体験'],
    '音の大きさには上限があり、重ねた合計が上限を超えると、波の山が平らに切られて「バリッ」と割れます。直し方は、<b>1つ1つを小さくする</b>か、最後に<b>コンプレッサー</b>を1つ通して山をおさえるかです。見本は、割れた波を小さい音量で鳴らします。',
    'たくさんの効果音が同時に鳴ると音が割れます。直して。①効果音のゲインを0.25にする、②同じ種類は同時に6つまで、③全部の音を DynamicsCompressorNode に通してから出力する、の順に入れ、それぞれの効き目を波形のピーク値で確かめて。',
    [CV('重ねた音の波。赤い所は上限で切られた所'), RG('n', '重ねる数', 1, 12, 1, 7, 'n'), SG('c', '出口', [['0', 'そのまま'], ['1', 'コンプレッサーを通す']]), GO(), SAY],
    (el) => { const R = rig(el), p = pad(el), sr = 22050; let data = null, buf = null, tok = 0;
      const make = async () => { const my = ++tok, o = new OfflineAudioContext(1, sr * .9, sr), bus = o.createGain(); if (v.c === '1'){ const c = o.createDynamicsCompressor(), g = o.createGain(); c.threshold.value = -18; c.ratio.value = 16; c.attack.value = .001; c.release.value = .12; g.gain.value = .55; bus.connect(c).connect(g).connect(o.destination); } else bus.connect(o.destination);
          for (let i = 0; i < v.n; i++){ const s = o.createOscillator(), g = o.createGain(), t = .02 + i * .035; s.type = 'triangle'; s.frequency.value = N(60 + [0, 4, 7, 12, 16, 19][i % 6]); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.34, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .6); s.connect(g).connect(bus); s.start(t); s.stop(t + .62); }
          const b = await o.startRendering(); if (my !== tok) return; data = b.getChannelData(0); let pk = 0, cut = 0; for (let i = 0; i < data.length; i++){ pk = Math.max(pk, Math.abs(data[i])); if (Math.abs(data[i]) > 1) cut++; } raw = Float32Array.from(data); for (let i = 0; i < data.length; i++) data[i] = cl(data[i], -1, 1); buf = b; draw();
          $(el, '.nx-sound-say').textContent = `いちばん大きい所は上限の${Math.round(pk * 100)}%。` + (cut ? '赤い所が切られて、音が割れている。' : pk > .85 ? '上限ぎりぎり。まだ割れていない。' : '余裕があり、割れていない。'); };
      let raw = null; const draw = () => { p.clear(); if (!raw) return; const m = p.h / 2, S = (p.h / 2 - 14) / 1.6; for (let x = 0; x < p.w; x += 2){ const a = Math.floor(x / p.w * raw.length), b = Math.floor((x + 2) / p.w * raw.length); let hi = 0, lo = 0; for (let i = a; i < b; i++){ hi = Math.max(hi, raw[i]); lo = Math.min(lo, raw[i]); } hi = Math.min(hi, 1.75); lo = Math.max(lo, -1.75); p.rect(x, m - Math.min(1, hi) * S, 1.6, (Math.min(1, hi) - Math.max(-1, lo)) * S + 1, p.acc); if (hi > 1) p.rect(x, m - hi * S, 1.6, (hi - 1) * S, p.bad); if (lo < -1) p.rect(x, m + S, 1.6, (-1 - lo) * S, p.bad); } p.rule(0, m - S, p.w, m - S, p.ink, [5, 4]); p.rule(0, m + S, p.w, m + S, p.ink, [5, 4]); p.text('上限', p.w - 6, m - S - 5, p.ink, 'right'); };
      const v = ui(el, () => make()); R.theme(draw); make();
      R.toggle(() => { if (buf) R.buf(buf, R.gain(.6)); }, 1100);
      return () => { tok++; R.kill(); }; }, { source:[MDN('DynamicsCompressorNode', 'API/DynamicsCompressorNode')], checked:DAY }),
  D('音をわざと粗くする（ビットクラッシュ）', 'Bitcrusher: bit depth & sample rate', ['レトロ', '体験'],
    '音の記録を粗くすると、古いゲーム機やラジオのような手ざわりが出ます。<b>ビット数</b>を下げると段が粗くなってザラザラし、<b>サンプルレート</b>を下げると高い音が別の音に化けます。曲全体でなく、一部の音にだけかけると聞きやすくなります。',
    'Web Audio API で、効果音を8bit風に粗くする関数を作って。AudioBuffer の値を4ビットに丸め、サンプルレートを11025Hz相当に間引く（同じ値を4つ続ける）。元の音と切り替えて聞きくらべられるボタンも付けて。',
    [CV('細い線が元の波、太い線が粗くした波', 120), RG('b', 'ビット数', 2, 12, 1, 4, 'bit'), SG('r', 'サンプルレート', [['1', '44,100Hz'], ['4', '11,025Hz'], ['16', '2,756Hz']], 1), GO('▶ 粗い音'), SAY],
    (el) => { const R = rig(el), p = pad(el), sr = 44100, src = new Float32Array(sr * 1.5); [60, 64, 67, 72, 67].forEach((x, k) => { const f = N(x), s0 = Math.floor(k * .24 * sr); for (let i = 0; i < sr * .5 && s0 + i < src.length; i++){ const t = i / sr; src[s0 + i] += (Math.sin(TAU * f * t) + .35 * Math.sin(TAU * f * 2 * t)) * .36 * Math.exp(-t * 7) * Math.min(1, t * 300); } });
      const crush = () => { const q = Math.pow(2, v.b - 1), s = +v.r, o = new Float32Array(src.length); for (let i = 0; i < o.length; i++) o[i] = Math.round(src[i - i % s] * q) / q; return o; };
      const draw = () => { p.clear(); const a = 420, n = 420, o = crush(), Y = (y) => p.h / 2 - y * p.h * .85; p.path(n, (x) => x * p.w, (x) => Y(src[a + Math.round(x * n)]), p.sub, 1.5); p.path(n * 2, (x) => x * p.w, (x) => Y(o[a + Math.floor(x * n)]), p.acc, 3); $(el, '.nx-sound-say').textContent = `縦は${Math.pow(2, v.b).toLocaleString('ja-JP')}段、横は1秒に${Math.round(sr / v.r).toLocaleString('ja-JP')}回だけ記録した波。` + (v.b <= 3 ? '小さい音は、段に届かず消える。' : ''); };
      const v = ui(el, draw); R.theme(draw);
      R.toggle((a) => { const o = crush(), b = a.createBuffer(1, o.length, sr); b.getChannelData(0).set(o); R.buf(b, R.gain(.6)); }, 1700);
      return R.kill; }),
  D('逆向きの波で音を消す（位相）', 'Phase cancellation', ['しくみ', '体験'],
    '同じ高さの2つの音は、波の山と山が重なると大きくなり、<b>山と谷が重なると打ち消し合って</b>小さくなります。ノイズキャンセリングのイヤホンはこの考え方です。マイクを2本使った録音で声が細くなるのも、同じことが起きています。',
    '2本のマイクで録った声を混ぜたら、音が細くなりました。位相の打ち消しが原因か確かめる手順を教えて。片方の波を上下反転して聞きくらべる方法と、ずれをサンプル単位でそろえる JavaScript の例も書いて。',
    [CV('2つの波と、足した波', 150), RG('d', 'ずれ', 0, 360, 5, 120, 'deg'), GO(), SAY],
    (el) => { const R = rig(el), p = pad(el), f = 220; let dl = null;
      const draw = () => { p.clear(); const q = v.d / 360 * TAU, a = 13, y1 = 24, y2 = 58, y3 = p.h - 38; const X = (x) => 62 + x * (p.w - 70); p.path(200, X, (x) => y1 - Math.sin(x * 4 * TAU) * a, p.sub, 2); p.path(200, X, (x) => y2 - Math.sin(x * 4 * TAU - q) * a, p.sub, 2); p.path(200, X, (x) => y3 - (Math.sin(x * 4 * TAU) + Math.sin(x * 4 * TAU - q)) * a, p.acc, 3.5); p.text('音1', 8, y1 + 4); p.text('音2', 8, y2 + 4); p.text('合計', 8, y3 + 4, p.ink, 'left', 13);
        const k = Math.round(Math.abs(Math.cos(q / 2)) * 200); $(el, '.nx-sound-say').textContent = `足した音は、1つの時の${k}%。` + (k < 12 ? '山と谷がぴったり重なり、ほとんど消える。' : k > 185 ? '山どうしが重なり、2倍近くになる。' : k < 100 ? '打ち消し合って、1つの時より小さい。' : ''); };
      const v = ui(el, () => { draw(); if (R.on) glide(dl.delayTime, v.d / 360 / f, .02); }); R.theme(draw);
      R.toggle((a) => { dl = a.createDelay(.1); dl.delayTime.value = v.d / 360 / f; const o = R.osc('sine', f, R.gain(.3)); o.connect(dl); dl.connect(R.gain(.3)); });
      return R.kill; }),
] });

function keepLfo(R, f){ const o = R.osc('sine', f, R.gain(0)); return o; }
// 声のような音：ギザギザの波を、母音の高さのフィルターに通す（言葉ではない）
const VOWEL = { あ:[750, 1250, 2600], い:[300, 2200, 3000], う:[340, 1250, 2300], え:[500, 1850, 2600], お:[480, 850, 2500] };
function babble(R, t, dur, to){ const K = Object.values(VOWEL); for (let s = 0, i = 0; s < dur - .2; i++){ const d = .13 + (i * 7 % 5) * .02; if (i % 9 !== 8) vowel(R, K[(i * 3 + (i >> 2)) % 5], t + s, d + .03, 150 + 26 * Math.sin(i * .9), to, .9); s += d; } }
function vowel(R, fm, t, dur, f, to, vol){ const g = R.gain(1, to); fm.forEach((c, i) => R.tone({ t, f:f * 1.06, f2:f, type:'sawtooth', dur, vol:vol * [1, .6, .25][i], a:.02, hold:true, to:R.filt('bandpass', c, 9, g) })); }

/* ========== 自分で作る：音のひな形 ========== */
NX.add('make', { before:'実装のコツ', title:'音の作り方のひな形', layout:'cards lg', note:'録音を使わずに、しくみから作る音の見本です。どの見本も、つまみの数字をそのままAIに伝えられます。', items:[
  D('ノイズの色のちがい', 'White / pink / brown noise', ['環境音', '体験'],
    '「サー」という音にも種類があります。<b>ホワイト</b>はどの高さも同じ強さで、耳には高い音が目立ちます。<b>ピンク</b>は高い音ほど弱く、雨や滝に近い音。<b>ブラウン</b>はもっと低音寄りで、遠くの波や低い風のように聞こえます。集中用の音や、効果音の材料に使います。',
    '作業用の環境音アプリを作って。Web Audio API でホワイト・ピンク・ブラウンの3つのノイズを計算で作り、音量とタイマー（15・30・60分）を付ける。止まる時は10秒かけてゆっくり消す。ノイズのつなぎ目でプチッと鳴らないようにして。',
    [CV('高さごとの強さ。右ほど高い音'), SG('c', '色', [['white', 'ホワイト'], ['pink', 'ピンク'], ['brown', 'ブラウン']], 1), GO(), SAY],
    (el) => { const R = rig(el, { vol:.3 }), p = pad(el), S = { white:0, pink:3, brown:6 }; let g = null, old = null;
      const draw = () => { p.clear(); Object.keys(S).forEach((k) => { const on = k === v.c, y = (x) => 26 + x * 9 * S[k] / 54 * (p.h - 60); p.path(2, (x) => 10 + x * (p.w - 20), y, on ? p.acc : p.line, on ? 5 : 2); }); p.text('低い音', 8, p.h - 8); p.text('高い音', p.w - 8, p.h - 8, null, 'right'); $(el, '.nx-sound-say').textContent = { white:'平ら：どの高さも同じ強さ。明るく「シャー」と聞こえる。', pink:'1オクターブ高くなるごとに3dBずつ弱くなる。自然な「ザー」。', brown:'1オクターブ高くなるごとに6dBずつ弱くなる。低く「ゴー」。' }[v.c]; };
      const run = () => { const n = R.gain(.0001); n.gain.setTargetAtTime(1, ac.currentTime, .08); if (g){ const o = old; g.gain.setTargetAtTime(0, ac.currentTime, .08); R.later(() => o.stop(), 700); } g = n; old = R.hiss(v.c, n); };
      const v = ui(el, () => { draw(); if (R.on) run(); }); R.theme(draw); R.off = () => { g = null; }; R.toggle(run);
      return R.kill; }, { source:[['Audacity マニュアル：Noise', 'https://manual.audacityteam.org/man/noise.html']], checked:DAY }),
  D('ベルや金属の音を作る（FM合成）', 'FM synthesis', ['Web Audio', '体験'],
    '1つの波で、もう1つの波の高さを速くゆらすと、まったく別の音色が生まれます。<b>比率</b>が整数なら楽器らしく、半端な数なら鐘や金属のように濁ります。<b>強さ</b>を上げるほどギラギラします。少ない部品で、録音した音に近い複雑さを出せる方法です。',
    'Web Audio API で、FM合成のベルの音を作って。元の高さは880Hz、ゆらす波の比率は3.5、強さは5から始めて1.5秒で0へ、音量は2秒で消える。比率と強さを変えられるつまみを付け、「ベル・エレピ・金管」のひな形も選べるようにして。',
    [CV('できた波の形', 110), SG('p', 'ひな形', [['bell', 'ベル'], ['ep', 'エレピ'], ['brass', '金管'], ['metal', '金属']]), RG('r', '比率', .5, 7, .05, 3.5, 'n'), RG('i', '強さ', 0, 10, .5, 5, 'n'), GO()],
    (el) => { const R = rig(el), p = pad(el), P = { bell:[3.5, 5, 2.2, .005, 84], ep:[2, 1.5, 1.4, .005, 60], brass:[1, 4, .8, .08, 55], metal:[1.4, 8, 1.2, .003, 62] };
      const draw = () => { p.clear(); p.path(500, (x) => x * p.w, (x) => p.h / 2 - Math.sin(x * 4 * TAU + v.i * Math.sin(x * 4 * v.r * TAU)) * (p.h / 2 - 14), p.acc, 2.5); };
      const v = ui(el, (k) => { if (k === 'p'){ v.set('r', P[v.p][0]); v.set('i', P[v.p][1]); } draw(); if (k === 'p') play(); }); R.theme(draw);
      const build = (a, out, t) => { const [, , D, A, n] = P[v.p], f = N(n), g = R.gain(.0001), c = R.osc('sine', f, g), mg = a.createGain(), m = R.osc('sine', f * v.r, R.gain(0)); m.connect(mg).connect(c.frequency); const dv = Math.max(.01, v.i * f * v.r); if (v.p === 'brass'){ mg.gain.setValueAtTime(dv * .1, t); mg.gain.linearRampToValueAtTime(dv, t + .1); } else mg.gain.setValueAtTime(dv, t); mg.gain.exponentialRampToValueAtTime(Math.max(.01, dv * .05), t + D); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + A); if (v.p === 'brass') g.gain.setValueAtTime(.5, t + D - .2); g.gain.exponentialRampToValueAtTime(.0001, t + D); };
      const play = () => R.start(build, P[v.p][2] * 1000 + 200); $(el, '.go').onclick = play;
      return R.kill; }),
  D('うなり（少しちがう高さを重ねる）', 'Beating & detune', ['しくみ', '体験'],
    '高さがほんの少しちがう2つの音を重ねると、<b>差の数だけ1秒間に強弱がくり返します</b>。これがうなりです。楽器の音合わせでは、うなりが消えるまで直します。シンセでは逆に、わざとずらして（デチューン）厚みを出します。',
    'Web Audio API で、のこぎり波を3本重ねた厚みのあるシンセの音を作って。3本の detune を −8・0・+8 セントにずらし、合計の音量が1本の時と同じくらいになるようゲインを下げる。ずらす量をつまみで0〜30セントに変えられるようにして。',
    [CV('1秒間の音の強弱', 110), RG('d', '高さの差', 0, 20, .5, 3, 'perSec'), GO(), SAY],
    (el) => { const R = rig(el), p = pad(el); let o = null; const f = 220;
      const draw = () => { p.clear(); const e = (x) => Math.abs(Math.cos(Math.PI * v.d * x)), m = p.h / 2; for (let x = 0; x < p.w; x += 3){ const a = e(x / p.w) * (m - 10) * (.6 + .4 * Math.abs(Math.sin(x * .55))); p.rect(x, m - a, 2, a * 2 + 1, p.acc); } $(el, '.nx-sound-say').textContent = v.d === 0 ? '差が0：2つの音がぴったり合い、うなりが消えた。' : `${f}Hzと${f + v.d}Hz。1秒に${v.d}回、強くなったり弱くなったりする。` + (v.d > 12 ? '速すぎて、数えられず濁って聞こえる。' : ''); };
      const v = ui(el, () => { draw(); if (R.on) glide(o.frequency, f + v.d); }); R.theme(draw);
      R.toggle(() => { R.osc('sine', f, R.gain(.3)); o = R.osc('sine', f + v.d, R.gain(.3)); });
      return R.kill; }),
  D('足音を地面で変える', 'Footsteps by surface', ['ゲーム', '体験'],
    '足音は「重さの低い音」と「地面の細かい音」の2つでできています。<b>毎回、高さ・大きさ・間隔を少し変える</b>と、歩いている感じが出ます。同じ音のくり返しは、機械のように聞こえます。切り替えて聞きくらべてください。',
    '見下ろし型ゲームの足音を作って。地面は「石・木・砂利・雪・水」の5種類で、足もとのタイルから選ぶ。音は Web Audio で合成し、1歩ごとに高さ±10%・音量±20%・タイミング±15ミリ秒をランダムに変える。走ると間隔を0.42秒から0.28秒へ縮めて。',
    [CV('8歩の足あと', 90), SG('s', '地面', [['stone', '石'], ['wood', '木'], ['gravel', '砂利'], ['snow', '雪'], ['water', '水たまり']]), SG('v', 'ゆらぎ', [['1', '毎回変える'], ['0', '全部同じ']]), GO('▶ 8歩あるく')],
    (el) => { const R = rig(el, { vol:.5 }), p = pad(el); let at = -1;
      const draw = () => { p.clear(); for (let i = 0; i < 8; i++){ const x = (i + .5) / 8 * p.w, y = p.h / 2 + (i % 2 ? 16 : -16), on = i === at; p.g.save(); p.g.translate(x, y); p.g.globalAlpha = i <= at ? 1 : .35; p.g.fillStyle = on ? p.acc : p.ink; p.g.beginPath(); p.g.ellipse(3, 0, 9, 6, 0, 0, TAU); p.g.fill(); p.g.beginPath(); p.g.ellipse(-10, 0, 5, 4.5, 0, 0, TAU); p.g.fill(); p.g.restore(); } p.g.globalAlpha = 1; };
      const v = ui(el); R.theme(draw); R.off = () => { at = -1; draw(); };
      const step = (t) => { const w = v.v === '1', r = (a) => w ? 1 + (Math.random() * 2 - 1) * a : 1, k = r(.12), g = r(.25);
        if (v.s === 'stone'){ R.tone({ t, f:120 * k, f2:60, dur:.07, vol:.5 * g }); R.hit({ t, f:2600 * k, q:1.2, dur:.035, vol:.7 * g }); }
        if (v.s === 'wood'){ R.tone({ t, f:190 * k, f2:95, dur:.1, vol:.6 * g }); R.hit({ t, f:650 * k, q:3, dur:.08, vol:.9 * g }); }
        if (v.s === 'gravel') for (let i = 0; i < 7; i++) R.hit({ t:t + i * .02 + (w ? Math.random() * .012 : 0), f:(2400 + i * 330 % 1700) * k, q:3, dur:.03, vol:(.9 - i * .09) * g });
        if (v.s === 'snow'){ R.hit({ t, f:900 * k, f2:500, q:1.4, dur:.2, a:.04, vol:.7 * g, color:'pink' }); for (let i = 0; i < 5; i++) R.hit({ t:t + .03 + i * .028, f:3200 * k, q:4, dur:.02, vol:.35 * g }); }
        if (v.s === 'water'){ R.hit({ t, f:700 * k, f2:2400 * k, q:1, dur:.2, a:.015, vol:.7 * g }); [0, .07, .12].forEach((s, i) => R.tone({ t:t + .04 + s, f:(520 + i * 170) * k, f2:(980 + i * 200) * k, dur:.06, vol:.22 * g })); } };
      R.toggle((a, out, t) => { for (let i = 0; i < 8; i++){ const s = t + i * .42 + (v.v === '1' && i ? (Math.random() - .5) * .04 : 0); step(s); R.at(s, () => { at = i; draw(); }); } }, 3700);
      return R.kill; }),
  D('雨を3つの層で作る', 'Layered rain ambience', ['環境音', '体験'],
    '環境音は、1つの音でなく<b>層の重ね方</b>で作ります。遠くの「ザー」、近くの「パラパラ」、屋根に当たる「ポツポツ」を別々に動かすと、小雨から土砂降りまで作れます。建物に入ったら、遠くの層を弱めて屋根の層を強める、という変え方もできます。',
    '雨の環境音を Web Audio で作って。①遠くの雨＝フィルターをかけたノイズを流し続ける、②近くの粒＝短い高い音をランダムに、③屋根＝低めの短い音をランダムに、の3層。天気の強さ0〜1の値1つで3層の音量と粒の数が変わるようにして。',
    [CV('雨の強さの絵', 100), RG('a', '遠くの雨', 0, 100, 5, 50, 'pct'), RG('b', '近くの粒', 0, 100, 5, 40, 'pct'), RG('c', '屋根の音', 0, 100, 5, 30, 'pct'), GO('▶ 雨を降らせる')],
    (el) => { const R = rig(el), p = pad(el); let far = null; const drops = Array.from({ length:70 }, (_, i) => [(i * 61 % 97) / 97, (i * 37 % 89) / 89, .6 + (i % 5) * .12]);
      const draw = (s = 0) => { p.clear(); const n = Math.round((v.a + v.b) / 200 * 70); p.g.lineWidth = 2; drops.slice(0, n).forEach(([x, y, k], i) => { const yy = ((y + s * k * 1.4) % 1) * (p.h - 16), near = i < n * v.b / Math.max(1, v.a + v.b); p.g.globalAlpha = near ? .95 : .4; p.g.strokeStyle = near ? p.acc : p.sub; p.g.beginPath(); p.g.moveTo(x * p.w, yy); p.g.lineTo(x * p.w - 2, yy + (near ? 13 : 7)); p.g.stroke(); }); p.g.globalAlpha = 1; p.rect(0, p.h - 5, p.w, 5, p.ink, .2 + v.c / 125); };
      const v = ui(el, () => { if (!R.on) draw(); else glide(far.gain, v.a / 100 * .9, .1); }); R.theme(() => draw()); R.off = () => draw();
      R.toggle(() => { far = R.gain(v.a / 100 * .9); R.hiss('pink', R.filt('highpass', 500, .5, R.filt('lowpass', 5200, .5, far)));
        R.seq(() => .03, (k, t) => { if (Math.random() < v.b / 100 * .9) R.hit({ t:t + Math.random() * .03, filter:'bandpass', f:3000 + Math.random() * 4500, q:4, dur:.012 + Math.random() * .02, vol:.15 + Math.random() * .45 }); if (Math.random() < v.c / 100 * .4){ const f = 260 + Math.random() * 500; R.tone({ t:t + Math.random() * .03, f:f * 1.5, f2:f, dur:.05 + Math.random() * .04, vol:.05 + Math.random() * .16 }); } }); R.draw((s) => draw(Math.max(0, s))); });
      return R.kill; }),
  D('風の音（ゆっくり動くフィルター）', 'Wind: moving band-pass', ['環境音', '体験'],
    'ノイズをバンドパスに通し、<b>通す高さをゆっくり、不規則に動かす</b>と風になります。同じ速さでくり返すと機械の音に聞こえるので、次に動く高さと時間を毎回ばらばらに決めます。細く鋭いフィルターを足すと、すき間風の「ヒュー」が出ます。',
    '雪山ステージの風の音を Web Audio で作って。ピンクノイズをバンドパスに通し、0.4〜1.2秒ごとに次の高さをランダムに決めて、なめらかに動かす。風の強さ（0〜1）で、音量・高さの範囲・ヒューという音の量が変わる。雪の粒の速さにも同じ値を使って。',
    [CV('風の強さの移り変わり', 90), RG('s', '風の強さ', 5, 100, 5, 45, 'pct'), GO('▶ 風をふかせる')],
    (el) => { const R = rig(el), p = pad(el); let hist = [], F = null, H = null, G = null, tg = .4, now = .4;
      const draw = () => { p.clear(); const h = hist.length > 1 ? hist : Array.from({ length:60 }, (_, i) => (.3 + .25 * Math.sin(i * .23) + .15 * Math.sin(i * .61)) * v.s / 60), n = h.length - 1; p.path(n, (x) => x * p.w, (x) => p.h - 12 - cl(h[Math.round(x * n)], 0, 1.1) * (p.h - 28), p.acc, 3.5); };
      const v = ui(el, () => { if (!R.on) draw(); }); R.theme(draw); R.off = () => { hist = []; draw(); };
      R.toggle(() => { G = R.gain(.1); F = R.filt('bandpass', 400, 1.1, G); H = R.gain(0); const w = R.filt('bandpass', 900, 26, H); R.hiss('pink', F); R.hiss('pink', w); hist = [];
        const go = () => { const s = v.s / 100, d = .4 + Math.random() * .8; tg = s * (.35 + Math.random() * .75); glide(F.frequency, 180 + tg * 900, d * .4); glide(G.gain, .15 + tg * 2, d * .4); glide(w.frequency, 500 + tg * 900, d * .5); glide(H.gain, Math.max(0, tg - .3) * 5, d * .5); R.later(go, d * 1000); }; go(); R.draw(() => { now += (tg - now) * .03; hist.push(now); if (hist.length > 220) hist.shift(); draw(); }); });
      return R.kill; }),
  D('エンジンの回転に合わせて音を変える', 'Engine sound by RPM', ['ゲーム', '体験'],
    '機械の音は、<b>回転の速さをそのまま音の高さに</b>します。4つの筒を持つエンジンは1回転に2回爆発するので、毎分3,000回転なら1秒に100回、つまり約100Hzが土台です。半分の高さの音と、少しのノイズを足すと機械らしくなります。',
    'レースゲームのエンジン音を Web Audio で作って。土台の高さは「回転数÷30」Hz ののこぎり波、半分の高さの矩形波を少し、ローパスで丸める。回転数は 800〜7000。アクセルで上がり、ギアを上げると下がる。急に変えず0.08秒でなめらかに追いかけて。',
    [CV('回転計', 130), RG('r', '回転数', 800, 7000, 100, 1500, 'rpm'), GO('▶ エンジンをかける', '<button type="button" class="rev">ふかす</button>'), SAY],
    (el) => { const R = rig(el, { vol:.34 }), p = pad(el); let q = null, timer = 0;
      const draw = () => { p.clear(); const cx = p.w / 2, cy = p.h - 18, r = Math.min(p.w / 2 - 20, p.h - 36), A = (x) => Math.PI * (1 + x), arc = (a, b, col, lw) => { p.g.strokeStyle = col; p.g.lineWidth = lw; p.g.beginPath(); p.g.arc(cx, cy, r, A(a), A(b)); p.g.stroke(); }, k = (v.r - 0) / 7500; arc(0, .84, p.line, 8); arc(.84, 1, p.bad, 8); arc(0, k, p.acc, 8); p.g.strokeStyle = p.ink; p.g.lineWidth = 3; p.g.beginPath(); p.g.moveTo(cx, cy); p.g.lineTo(cx + Math.cos(A(k)) * (r - 14), cy + Math.sin(A(k)) * (r - 14)); p.g.stroke(); p.dot(cx, cy, 6, p.ink); $(el, '.nx-sound-say').textContent = `土台の音は ${v.r.toLocaleString('ja-JP')}÷30＝約${Math.round(v.r / 30)}Hz。` + (v.r > 6300 ? '回しすぎの赤い所。' : v.r < 1100 ? '止まっている時の、低くゆれる音。' : ''); };
      const set = () => { const f = v.r / 30; glide(q.a.frequency, f, .06); glide(q.b.frequency, f / 2, .06); glide(q.c.frequency, f * 1.01, .06); glide(q.f.frequency, 260 + v.r * .42, .06); glide(q.n.gain, .1 + v.r / 7000 * .5, .06); };
      const v = ui(el, () => { draw(); if (R.on) set(); }); R.theme(draw);
      const build = () => { const f = R.filt('lowpass', 600, 2); q = { f, a:R.osc('sawtooth', 50, R.gain(.45, f)), b:R.osc('square', 25, R.gain(.3, f)), c:R.osc('sawtooth', 50, R.gain(.25, f)), n:R.gain(.1, f) }; R.hiss('brown', q.n); set(); };
      R.toggle(build);
      $(el, '.rev').onclick = () => { clearTimeout(timer); if (!R.on) R.start(build); let i = 0; const st = () => { v.set('r', Math.round(cl(i < 9 ? 1500 + i * 560 : 6540 - (i - 9) * 330, 900, 7000) / 100) * 100); draw(); if (R.on) set(); if (i++ < 25 && R.on) timer = setTimeout(st, 60); }; st(); };
      return () => { clearTimeout(timer); R.kill(); }; }),
  D('通りすぎる車の音（ドップラー効果）', 'Doppler effect', ['ゲーム', '体験'],
    '近づいてくる物の音は高く、遠ざかる物の音は低く聞こえます。速いほど差が大きくなります。計算は<b>「音速÷（音速−近づく速さ）」を元の高さに掛ける</b>だけです。音速は1秒に約340mとしています。音量と左右も同時に動かすと、目の前を通ります。',
    'レースゲームで、横を通りすぎる車の音にドップラー効果を付けて。近づく速さは「前のフレームとの距離の差÷時間」で求め、音の高さに 340÷(340−近づく速さ) を掛ける。値は0.5〜2.0に収め、急に変わらないように少しならして。',
    [CV('聞こえる音の高さの変化'), RG('v', '車の速さ', 20, 300, 10, 120, 'kmh'), GO('▶ 目の前を通る'), SAY],
    (el) => { const R = rig(el), p = pad(el), T = 4, base = 330, off = 9; const at = (s) => { const u = v.v / 3.6, x = (s - T / 2) * u, r = Math.hypot(x, off), near = -x / r * u; return { k:340 / (340 - near), r, x }; };
      const draw = (s) => { p.clear(); const Y = (k) => p.h * .52 - Math.log2(k) * p.h * .62; p.rule(0, Y(1), p.w, Y(1), null, [4, 4]); p.path(200, (x) => x * p.w, (x) => Y(at(x * T).k), p.acc, 3.5); p.text('元の高さ', 6, Y(1) - 6); p.text('目の前', p.w / 2, p.h - 8, null, 'center'); if (s != null){ const x = cl(s / T, 0, 1); p.dot(x * p.w, Y(at(x * T).k), 7, p.ink); }
        const a = at(0).k, b = at(T).k; $(el, '.nx-sound-say').textContent = `近づく時は${a.toFixed(2)}倍、遠ざかる時は${b.toFixed(2)}倍。ピアノの鍵盤で約${(12 * Math.log2(a / b)).toFixed(1)}個ぶん下がる。`; };
      const v = ui(el, () => draw()); R.theme(() => draw()); R.off = () => draw();
      R.toggle((a, out, t) => { const n = 160, c = (f) => Float32Array.from({ length:n }, (_, i) => f(at(i / (n - 1) * T))), pn = a.createStereoPanner(), g = a.createGain(), f = R.filt('lowpass', 1500, 1, g); g.connect(pn); pn.connect(out); g.gain.value = .0001; g.gain.setValueCurveAtTime(c((o) => Math.min(1, off / o.r)), t, T); pn.pan.setValueCurveAtTime(c((o) => cl(o.x / 40, -.95, .95)), t, T); [[1, .5, 'sawtooth'], [.5, .4, 'square'], [1.51, .2, 'sawtooth']].forEach(([m, vol, ty]) => { const o = R.osc(ty, base * m * at(0).k, R.gain(vol, f)); o.frequency.setValueCurveAtTime(c((q) => base * m * q.k), t, T); }); R.hiss('pink', R.gain(.5, f)); R.draw((s) => draw(s)); }, T * 1000 + 60);
      return R.kill; }),
  D('どこまでも上がり続ける音', 'Shepard tone', ['錯覚', '体験'],
    '1オクターブずつ離れた音を何本も重ね、<b>高い端と低い端を小さくしながら</b>全部を同じ速さで上げます。上に消えた音は下から入り直すので、ずっと上がり続けるように聞こえます。終わりのない階段、近づく危険、溜めの演出に向きます。',
    'Web Audio API で「上がり続けるように聞こえる音」を作って。1オクターブずつ離れたサイン波を8本、音量は真ん中が大きく両端が0になる山形。全部を12秒で1オクターブ上げ、上の端に着いた音は下の端へ戻す。上がる・下がるを選べるようにして。',
    [CV('8本の音の高さと大きさ', 120), SG('d', '向き', [['1', '上がり続ける'], ['-1', '下がり続ける']]), GO()],
    (el) => { const R = rig(el), p = pad(el), n = 8; let L = [], s0 = 0; const amp = (x) => Math.exp(-Math.pow((x - n / 2) / 1.5, 2)), pos = (i) => ((i + s0) % n + n) % n;
      const draw = () => { p.clear(); for (let i = 0; i < n; i++){ const x = pos(i), a = amp(x), hh = a * (p.h - 40); p.rect(14 + x / n * (p.w - 40), p.h - 24 - hh, 10, Math.max(2, hh), p.acc, .35 + .65 * a); } p.text('低い', 8, p.h - 7); p.text('高い', p.w - 8, p.h - 7, null, 'right'); };
      const v = ui(el); R.theme(draw);
      R.toggle(() => { L = Array.from({ length:n }, (_, i) => { const g = R.gain(0); return [R.osc('sine', 40 * Math.pow(2, pos(i)), g), g]; }); const st = () => { s0 += +v.d * .05 / 7; L.forEach(([o, g], i) => { const x = pos(i); glide(o.frequency, 40 * Math.pow(2, x), amp(x) < .01 ? .001 : .03); glide(g.gain, amp(x) * .34, .03); }); R.later(st, 50); }; st(); R.draw(draw); });
      return R.kill; }),
  D('はじいた弦の音を計算で作る', 'Plucked string (Karplus–Strong)', ['しくみ', '体験'],
    '短いノイズを、弦の長さぶんだけ遅らせて何度も回し、<b>回るたびにとなりの値と平均する</b>と、ギターや琴のような音になります。高い成分から先に消えるので、本物の弦に似ます。数十行のコードで書ける、計算で作る楽器の代表です。',
    'JavaScript で、はじいた弦の音（Karplus–Strong）を AudioBuffer に書き込む関数 pluck(高さHz, 長さ秒, 余韻0〜1) を作って。最初の1周分だけノイズを入れ、あとは「1周前の値と、その1つ前の値の平均×減り方」。6つの高さのボタンで鳴らせるようにして。',
    [CV('弦の音が消えていく波', 100), RG('d', '余韻', 0, 100, 5, 70, 'pct'), RG('b', '明るさ', 5, 100, 5, 60, 'pct'), '<div class="nx-sound-row ks" role="group" aria-label="弦"></div>', GO('▶ 順番に鳴らす')],
    (el) => { const R = rig(el), p = pad(el), sr = 22050, NS = [[60, 'ド'], [62, 'レ'], [64, 'ミ'], [67, 'ソ'], [69, 'ラ'], [72, 'ド↑']];
      const make = (f) => { const q = Math.round(sr / f), d = new Float32Array(sr * 2), k = .97 + v.d / 100 * .0295; let y = 0; for (let i = 0; i < d.length; i++){ if (i < q){ y += (v.b / 100) * ((Math.random() * 2 - 1) - y); d[i] = y; } else d[i] = k * .5 * (d[i - q] + (i > q ? d[i - q - 1] : 0)); } let m = 0; d.forEach((x) => { m = Math.max(m, Math.abs(x)); }); const n = d.length, z = sr * .1; for (let i = 0; i < n; i++) d[i] *= .7 / (m || 1) * (i > n - z ? (n - i) / z : 1); return d; };
      const draw = () => { p.clear(); const d = make(N(60)), m = p.h / 2; for (let x = 0; x < p.w; x += 2){ let a = 0; const s = Math.floor(x / p.w * d.length); for (let i = s; i < s + d.length / p.w * 2 && i < d.length; i++) a = Math.max(a, Math.abs(d[i])); p.rect(x, m - a * m, 1.5, a * m * 2 + 1, p.acc); } p.text('2秒', p.w - 6, p.h - 6, null, 'right'); };
      const v = ui(el, draw); R.theme(draw); const play = (a, n, t) => { const d = make(N(n)), b = a.createBuffer(1, d.length, sr); b.getChannelData(0).set(d); R.buf(b, R.gain(.7), false, t); };
      const box = $(el, '.ks'); box.innerHTML = NS.map(([, l]) => `<button type="button">${l}</button>`).join(''); $$(box, 'button').forEach((b, i) => { b.onclick = () => { if (R.on && R.free) play(ac, NS[i][0], ac.currentTime + .01); else { R.start((a, o, t) => play(a, NS[i][0], t), 9000); R.free = true; } }; }); R.off = () => { R.free = false; };
      R.toggle((a, o, t) => NS.forEach(([n], i) => play(a, n, t + i * .26)), 3700);
      return R.kill; }),
  D('母音のような音を作る（フォルマント）', 'Formant / vowel filter', ['しくみ', '体験'],
    '「あ」と「い」のちがいは、高さではなく<b>口の形で強くなる高さ（フォルマント）</b>のちがいです。ブザーのような音を、2〜3本のバンドパスに通すだけで母音らしく聞こえます。ロボットの声、架空の生き物の声、会話の「ポポポ」という音に使えます。',
    'ゲームの会話で、文字が出るたびに鳴る「話し声のような音」を作って。のこぎり波を2本のバンドパスに通し、ひらがなの母音（あ・い・う・え・お）で通す高さを変える。キャラクターごとに土台の高さ（110〜320Hz）を変え、1文字60ミリ秒で鳴らして。',
    [CV('母音ごとの、強く出る高さ', 110), '<div class="nx-sound-row vw" role="group" aria-label="母音"></div>', RG('f', '声の高さ', 80, 340, 10, 150, 'hz'), GO('▶ あいうえお')],
    (el) => { const R = rig(el), p = pad(el), K = Object.keys(VOWEL); let at = 'あ';
      const draw = () => { p.clear(); const X = (f) => Math.log2(f / 200) / 4 * p.w; p.path(200, (x) => x * p.w, (x) => { const f = 200 * Math.pow(2, x * 4); let a = 0; VOWEL[at].forEach((c, i) => { a += [1, .7, .4][i] * Math.exp(-Math.pow(Math.log2(f / c) * 5, 2)); }); return p.h - 24 - Math.min(1, a) * (p.h - 50); }, p.acc, 3); VOWEL[at].slice(0, 2).forEach((c) => p.text(hz(c), cl(X(c), 28, p.w - 34), 16, p.ink, 'center')); p.text('低い', 6, p.h - 7); p.text('高い', p.w - 6, p.h - 7, null, 'right'); $$(el, '.vw button').forEach((b) => b.classList.toggle('hot', b.textContent === at)); };
      $(el, '.vw').innerHTML = K.map((k) => `<button type="button">${k}</button>`).join(''); const v = ui(el); R.theme(draw); const one = (k, t, d) => vowel(R, VOWEL[k], t, d, v.f, null, 1.1);
      $$(el, '.vw button').forEach((b) => { b.onclick = () => { at = b.textContent; draw(); R.start((a, o, t) => one(at, t, .55), 800); }; });
      R.toggle((a, o, t) => K.forEach((k, i) => { one(k, t + i * .5, .46); R.at(t + i * .5, () => { at = k; draw(); }); }), 2800);
      return R.kill; }),
] });

/* ========== 自分で作る：つなぎ目と切りかえ ========== */
const SONG = { a:[[60, 64, 67, 72], [57, 60, 64, 69]], b:[[53, 57, 60, 65], [55, 59, 62, 67]] };
NX.add('make', { before:'実装のコツ', title:'つなぎ目と、音量の変え方', layout:'cards lg', note:'「なんとなく安っぽい」「プチッと鳴る」の多くは、音そのものでなく、始まり・終わり・つなぎ目に原因があります。', items:[
  D('止めた時の「プチッ」を消す', 'De-click: fade out before stop', ['よくハマる', '体験'],
    '波の途中で急に音を止めると、波が一気に0へ落ちて「プチッ」と鳴ります。止める前に<b>5〜20ミリ秒だけ音量を下げる</b>と消えます。耳には一瞬で止まったように聞こえます。始まりも同じで、2〜5ミリ秒かけて上げます。',
    '効果音の終わりにプチッという音が入ります。全部の音で、止める前に gain を今の値から15ミリ秒で0.0001まで下げ、そのあとに osc.stop() を呼ぶように直して。音の始まりにも3ミリ秒の立ち上がりを付けて。',
    [CV('音の終わりの波', 120), SG('k', '止め方', [['0', 'いきなり止める'], ['12', '12ミリ秒で消す'], ['120', '120ミリ秒で消す']]), GO('▶ 4回鳴らす'), SAY],
    (el) => { const R = rig(el), p = pad(el), f = 165, D = 40.25 / f;
      const draw = () => { p.clear(); const m = p.h / 2, F = +v.k / 1000, w = .07; p.path(500, (x) => x * p.w, (x) => { const s = x * w - .03, e = s < 0 ? 1 : F ? Math.max(0, 1 - s / F) : 0; return m - Math.cos(TAU * f * s) * e * (m - 16); }, p.acc, 3); p.rule(p.w * .03 / w, 6, p.w * .03 / w, p.h - 6, p.ink, [4, 4]); p.text('止める合図', p.w * .03 / w + 6, 18, p.ink); $(el, '.nx-sound-say').textContent = { 0:'波が山から0へ飛び、「プチッ」と鳴る。', 12:'短く下げただけで、プチッが消える。歯切れも残る。', 120:'余韻が付いて、やわらかく終わる。' }[v.k]; };
      const v = ui(el, draw); R.theme(draw);
      R.toggle((a, out, t) => { for (let i = 0; i < 4; i++){ const s = t + i * .5, g = R.gain(0); R.osc('sine', f, g, s); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.5, s + .02); g.gain.setValueAtTime(.5, s + D); if (+v.k) g.gain.linearRampToValueAtTime(0, s + D + v.k / 1000); else g.gain.setValueAtTime(0, s + D + .0005); } }, 2300);
      return R.kill; }),
  D('ループの継ぎ目を直す', 'Seamless loop', ['BGM', 'よくハマる', '体験'],
    'くり返す音は、<b>終わりの波と始めの波がつながっていないと</b>、1周ごとに「プツッ」と鳴ります。波が0になる所で切るか、終わりを始めに少し重ねて混ぜる（クロスフェード）と消えます。Web Audio では loopStart と loopEnd で、くり返す範囲も選べます。',
    'ループする環境音の継ぎ目を直す関数を作って。AudioBuffer を受け取り、最後の0.2秒を先頭の0.2秒に、合計の強さが変わらない曲線（平方根）で混ぜ、長さを0.2秒短くした新しい AudioBuffer を返す。元と聞きくらべるボタンも付けて。',
    [CV('継ぎ目の前後の波。真ん中の線が継ぎ目', 120), SG('k', 'つなぎ方', [['cut', '切っただけ'], ['zero', '0の所で切る'], ['fade', '重ねて混ぜる']]), GO('▶ くり返す'), SAY],
    (el) => { const R = rig(el), p = pad(el), sr = 44100, L = Math.round(sr * .8), Q = Math.round(sr * .2), src = new Float32Array(L + Q); for (let i = 0; i < src.length; i++){ const t = i / sr; src[i] = (Math.sin(TAU * 146.3 * t + 1.1) + .7 * Math.sin(TAU * 220.9 * t + .4) + .5 * Math.sin(TAU * 293.1 * t)) * .22; }
      const make = () => { if (v.k === 'cut') return src.slice(0, L); if (v.k === 'zero'){ const z = (i) => { while (!(src[i - 1] <= 0 && src[i] > 0)) i++; return i; }; return src.slice(z(1), z(L - 900)); } const o = src.slice(0, L); for (let i = 0; i < Q; i++) o[i] = src[i] * Math.sqrt(i / Q) + src[L + i] * Math.sqrt(1 - i / Q); return o; };
      const draw = () => { p.clear(); const d = make(), n = 900, m = p.h / 2, y = (i) => m - d[((i - n / 2) % d.length + d.length) % d.length] * p.h * .85; p.path(n, (x) => x * p.w, (x) => y(Math.round(x * n)), p.acc, 3); p.rule(p.w / 2, 4, p.w / 2, p.h - 4, p.ink, [4, 4]); $(el, '.nx-sound-say').textContent = { cut:'継ぎ目で波が飛んでいる。1周ごとに「プツッ」と鳴る。', zero:'波の位置は0でそろったが、波の進み方が変わるので、音色が少し折れる。', fade:'波がなめらかにつながり、どこで1周したか分からない。' }[v.k]; };
      const v = ui(el, () => { draw(); if (R.on) R.start(play); }), play = (a) => { const d = make(), b = a.createBuffer(1, d.length, sr); b.getChannelData(0).set(d); R.buf(b, R.gain(.7), true); }; R.theme(draw); R.toggle(play);
      return R.kill; }, { source:[MDN('AudioBufferSourceNode.loopStart', 'API/AudioBufferSourceNode/loopStart')], checked:DAY }),
  D('2つの曲をなめらかに入れかえる', 'Crossfade: linear vs equal power', ['BGM', '体験'],
    '片方を下げながら、もう片方を上げます。まっすぐに変えると、<b>真ん中で全体が小さくへこみます</b>。別々の曲をつなぐ時は、2つの強さの合計が変わらない曲線（等パワー。サインとコサイン）を使います。同じ曲の別の録音なら、まっすぐが合います。',
    'BGM を切り替える crossfade(今の曲, 次の曲, 秒数) を作って。GainNode を2つ使い、cos と sin の曲線を setValueCurveAtTime で当てて、合計の強さを一定に保つ。切り替え中に次の切り替えが来たら、今の音量から続けて。終わった曲は止めて片づけて。',
    [CV('2つの曲の音量'), SG('k', '変え方', [['eq', '等パワー'], ['lin', 'まっすぐ']]), RG('x', '曲Aから曲Bへ', 0, 100, 1, 0, 'pct'), GO('▶ 鳴らす', '<button type="button" class="mv">3秒でつなぐ</button>'), SAY],
    (el) => { const R = rig(el), p = pad(el); let A = null, B = null, tm = 0; const g = (x) => v.k === 'eq' ? [Math.cos(x * Math.PI / 2), Math.sin(x * Math.PI / 2)] : [1 - x, x];
      const draw = () => { p.clear(); const X = (x) => 8 + x * (p.w - 16), Y = (y) => p.h - 22 - y * (p.h - 44); p.path(60, X, (x) => Y(g(x)[0]), p.ink, 2.5); p.path(60, X, (x) => Y(g(x)[1]), p.acc, 2.5); p.g.setLineDash([5, 4]); p.path(60, X, (x) => Y(Math.hypot(...g(x))), p.sub, 2); p.g.setLineDash([]); const x = v.x / 100; p.rect(X(x) - 1, 8, 2, p.h - 30, p.bad); p.text('曲A', 12, p.h - 6, p.ink); p.text('点線＝合計', p.w / 2, p.h - 6, null, 'center'); p.text('曲B', p.w - 12, p.h - 6, p.acc, 'right'); $(el, '.nx-sound-say').textContent = `合計の強さは${Math.round(Math.hypot(...g(x)) * 100)}%。` + (v.k === 'lin' ? '真ん中では71%まで下がり、一度さびしくなる。' : 'どこでも100%のまま変わらない。'); };
      const set = () => { const [a, b] = g(v.x / 100); glide(A.gain, a, .02); glide(B.gain, b, .02); }, v = ui(el, () => { draw(); if (R.on) set(); }); R.theme(draw);
      const build = () => { A = R.gain(0); B = R.gain(0); set(); R.seq(() => .2, (k, t) => { const a = SONG.a[(k >> 3) % 2], b = SONG.b[(k >> 3) % 2]; R.tone({ t, f:N(a[k % 4]), type:'triangle', dur:.4, vol:.4, to:A }); if (k % 8 === 0) b.forEach((n) => R.tone({ t, f:N(n), type:'sawtooth', dur:1.6, a:.08, vol:.12, hold:true, to:R.filt('lowpass', 1400, .7, B) })); }); };
      R.toggle(build); $(el, '.mv').onclick = () => { clearTimeout(tm); if (!R.on) R.start(build); const s = v.x < 50 ? 1 : -1; const st = () => { v.set('x', cl(v.x + s * 2, 0, 100)); draw(); if (!R.on) return; set(); if (v.x > 0 && v.x < 100) tm = setTimeout(st, 60); }; st(); };
      return () => { clearTimeout(tm); R.kill(); }; }),
  D('場面で楽器を足し引きする', 'Vertical layering (adaptive music)', ['ゲーム', 'BGM', '体験'],
    '曲を切り替えずに、<b>同時に流している層の音量だけを変える</b>方法です。探検中は和音だけ、敵に見つかったら低音、戦闘でドラム、ボスで主旋律を足します。全部の層を最初から同じ時計で流すので、足した瞬間もリズムがずれません。',
    'ゲームのBGMを4つの層（和音・低音・ドラム・主旋律）に分けて、危険度0〜3で足し引きできるようにして。4つは同じ時刻に再生を始め、音量0のまま流し続ける。変える時は0.4秒かける。小節の頭まで待ってから変える設定も付けて。',
    [CV('4つの層のうち、鳴っている物', 120), SG('n', '場面', [['1', '探検'], ['2', '見つかった'], ['3', '戦闘'], ['4', 'ボス']]), GO()],
    (el) => { const R = rig(el), p = pad(el), NM = ['和音', '低音', 'ドラム', '主旋律']; let G = [], st = -1;
      const draw = () => { p.clear(); const hh = p.h / 4; NM.forEach((n, r) => { const on = r < +v.n; p.text(n, 8, hh * r + hh / 2 + 5, on ? p.ink : p.sub); for (let k = 0; k < 16; k++){ const fill = [k % 8 === 0 || k % 8 < 7, k % 4 !== 3, k % 2 === 0, [0, 3, 4, 6, 8, 11, 12, 14].includes(k)][r]; if (fill) p.rect(62 + k * (p.w - 70) / 16, hh * r + 6, (p.w - 70) / 16 - 2, hh - 12, on ? (k === st ? p.ink : p.acc) : p.line, on ? 1 : .5); } }); };
      const v = ui(el, () => { draw(); if (R.on) G.forEach((g, i) => glide(g.gain, i < +v.n ? 1 : 0, .13)); }); R.theme(draw); R.off = () => { st = -1; draw(); };
      R.toggle(() => { G = NM.map((_, i) => R.gain(i < +v.n ? 1 : 0)); R.seq(() => .15, (k, t) => { const s = k % 16, c = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]][(k >> 4) % 4]; if (s === 0) c.forEach((n) => R.tone({ t, f:N(n), type:'triangle', dur:2.35, a:.06, vol:.16, hold:true, to:G[0] })); if (s % 4 !== 3) R.tone({ t, f:N(c[0] - 24), type:'sawtooth', dur:.13, vol:.3, to:R.filt('lowpass', 500, 2, G[1]) }); if (s % 8 === 0) R.kick(t, G[2], .7); if (s % 8 === 4) R.snare(t, G[2]); if (s % 2 === 0) R.hat(t, G[2], .3); const i = [0, 3, 4, 6, 8, 11, 12, 14].indexOf(s); if (i >= 0) R.tone({ t, f:N(c[i % 3] + 12 + (i > 4 ? 12 : 0)), type:'square', dur:.2, vol:.09, to:G[3] }); R.at(t, () => { st = s; draw(); }); }); });
      return R.kill; }),
  D('音量つまみは、まっすぐだと使いにくい', 'Perceptual volume curve', ['UI', '体験'],
    'つまみの値をそのまま音量にすると、<b>左の方で急に大きくなり、右半分はほとんど変わらなく</b>聞こえます。耳は倍率で大きさを感じるためです。つまみの値を2乗してから渡すだけで、動かした分だけ変わる感じに近づきます。',
    '設定画面の音量つまみ（0〜100）を直して。GainNode に渡す値は (つまみ÷100) の2乗にし、0の時は完全に消す。変える時は setTargetAtTime でなめらかに。動かしている間は小さな確認音を鳴らし、値は localStorage に保存して。',
    [CV('つまみの位置と、実際の音量'), SG('k', '当てはめ方', [['1', 'まっすぐ'], ['2', '2乗']]), RG('x', 'つまみ', 0, 100, 1, 50, 'pct'), GO('▶ 鳴らしたまま動かす'), SAY],
    (el) => { const R = rig(el), p = pad(el); let g = null; const f = (x) => Math.pow(x, +v.k);
      const draw = () => { p.clear(); const X = (x) => 10 + x * (p.w - 20), Y = (y) => p.h - 12 - y * (p.h - 28); ['1', '2'].forEach((k) => p.path(60, X, (x) => Y(Math.pow(x, +k)), k === v.k ? p.acc : p.line, k === v.k ? 3.5 : 2)); const x = v.x / 100; p.rule(X(x), Y(0), X(x), Y(f(x)), p.ink, [3, 3]); p.dot(X(x), Y(f(x)), 7, p.ink); $(el, '.nx-sound-say').textContent = v.x === 0 ? '0：無音。' : `つまみ${v.x}% → 波の大きさ${Math.round(f(x) * 100)}%（${(20 * Math.log10(f(x))).toFixed(1)}dB）`; };
      const v = ui(el, () => { draw(); if (R.on) glide(g.gain, f(v.x / 100)); }); R.theme(draw);
      R.toggle(() => { g = R.gain(f(v.x / 100)); R.seq(() => .22, (k, t) => R.tone({ t, f:N([60, 64, 67, 72, 67, 64][k % 6]), type:'triangle', dur:.3, vol:.6, to:g })); });
      return R.kill; }),
] });

/* ========== 音・音楽の仕組み：並べ方で曲にする ========== */
const CH = { C:[60, 64, 67], G:[55, 59, 62, 67], Am:[57, 60, 64], F:[53, 57, 60, 65], Em:[52, 55, 59, 64], Dm7:[50, 57, 60, 65], G7:[55, 59, 62, 65], Cmaj7:[48, 59, 64, 67], E7:[52, 56, 59, 62] };
NX.add('music', { before:'音の高さ', title:'並べ方で曲にする', layout:'cards lg', note:'音や和音を1つずつ覚えたら、次は並べ方です。ここの見本は、選んで鳴らすだけで曲の形になります。', items:[
  D('コード進行（和音の並び）を聞く', 'Chord progression', ['作曲', '体験', '最重要'],
    '和音を並べる順番には、よく使われる型があります。<b>型の名前と和音の並び</b>をそのまま伝えると、AIが作る曲の雰囲気がそろいます。和音の並び自体はとても多くの曲で共通に使われていて、同じ並びの上に別のメロディを乗せられます。',
    'Cメジャーで「F→G→Em→Am」の進行をくり返す、テンポ84BPMのBGMを Web Audio で作って。1小節に1和音、エレピ風のやわらかい音、低音は和音の根っこの音。8小節で1周し、継ぎ目なくループさせて。',
    ['<div class="nx-sound-row cp" role="group" aria-label="進行の型"></div>', '<div class="nx-sound-row ch" aria-label="和音の並び"></div>', GO(), SAY],
    (el) => { const P = [['明るい定番', ['C', 'G', 'Am', 'F'], '前向きで、どこから始めても回り続ける。'], ['切なく前へ', ['F', 'G', 'Em', 'Am'], '始まりが浮いていて、最後に暗い和音へ着く。日本のポップスで耳になじんだ形。'], ['大きく一周', ['C', 'G', 'Am', 'Em', 'F', 'C', 'F', 'G'], '8つの和音でゆったり回る。卒業や結婚の場面に合う。'], ['おしゃれ', ['Dm7', 'G7', 'Cmaj7'], 'ジャズの基本の「2・5・1」。落ち着いて終わる。'], ['暗く回る', ['Am', 'F', 'C', 'E7'], '最後の和音が、強く最初へ引き戻す。']], R = rig(el); let i = 0;
      const show = () => { $(el, '.ch').innerHTML = P[i][1].map((c) => `<button type="button">${c}</button>`).join(''); $(el, '.nx-sound-say').textContent = P[i][2]; $$(el, '.ch button').forEach((b, k) => { b.setAttribute('aria-label', b.textContent + ' を鳴らす'); b.onclick = () => R.start((a, o, t) => chord(P[i][1][k], t, 1.2), 1500); }); $$(el, '.cp button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); };
      const chord = (c, t, d) => { CH[c].forEach((n, k) => R.tone({ t:t + k * .015, f:N(n), type:'triangle', dur:d, vol:.24 })); R.tone({ t, f:N(CH[c][0] - 12), dur:d, vol:.3 }); };
      $(el, '.cp').innerHTML = P.map((x) => `<button type="button" aria-pressed="false">${x[0]}</button>`).join(''); $$(el, '.cp button').forEach((b, k) => { b.onclick = () => { R.stop(); i = k; show(); }; }); show(); R.off = () => $$(el, '.ch button').forEach((b) => b.classList.remove('hot'));
      R.toggle((a, o, t) => { const L = P[i][1]; L.concat(L.length < 5 ? L : []).forEach((c, k) => { chord(c, t + k * .9, 1.1); R.at(t + k * .9, () => $$(el, '.ch button').forEach((b, j) => b.classList.toggle('hot', j === k % L.length))); }); }, () => (P[i][1].length < 5 ? 2 : 1) * P[i][1].length * 900 + 500);
      return R.kill; }),
  D('和音をばらして鳴らす（アルペジオ）', 'Arpeggiator', ['作曲', '体験'],
    '和音の音を同時でなく1つずつ順に鳴らすと、同じ和音でも<b>動きと明るさ</b>が出ます。音の少ない昔のゲーム機では、速いアルペジオで和音に見せる工夫が使われました。上り・下り・往復・でたらめで、印象が変わります。',
    'Web Audio API でアルペジエーターを作って。押した和音（3〜4音）を「上り・下り・往復・ランダム」で順に鳴らす。速さは16分音符、BPMは80〜160で変えられ、音域は1〜3オクターブ。時計は AudioContext の currentTime に合わせて、ずれないように。',
    [CV('鳴る順番と高さ', 110), SG('p', '順番', [['up', '上り'], ['down', '下り'], ['ud', '往復'], ['rnd', 'でたらめ']]), RG('s', '速さ', 3, 16, 1, 8, 'perSec'), GO()],
    (el) => { const R = rig(el), p = pad(el), C = [[60, 64, 67, 72, 76, 79], [57, 60, 64, 69, 72, 76], [53, 57, 60, 65, 69, 72], [55, 59, 62, 67, 71, 74]]; let at = -1, r = rng(3); const ord = () => ({ up:[0, 1, 2, 3, 4, 5], down:[5, 4, 3, 2, 1, 0], ud:[0, 1, 2, 3, 4, 5, 4, 3, 2, 1], rnd:[2, 5, 0, 3, 1, 4, 2, 0, 5, 3] }[v.p]);
      const draw = () => { p.clear(); const o = ord(), w = (p.w - 16) / o.length; o.forEach((k, i) => p.rect(8 + i * w, p.h - 24 - k * (p.h - 44) / 5, w - 4, 10, i === at ? p.ink : p.acc)); };
      const v = ui(el, () => { at = -1; draw(); }); R.theme(draw); R.off = () => { at = -1; draw(); };
      R.toggle(() => R.seq(() => 1 / v.s, (k, t) => { const o = ord(), i = k % o.length, c = C[Math.floor(k / 20) % 4]; R.tone({ t, f:N(c[v.p === 'rnd' ? Math.floor(r() * 6) : o[i]]), type:'triangle', dur:Math.min(.5, 2.4 / v.s), vol:.4 }); R.at(t, () => { at = i; draw(); }); }));
      return R.kill; }),
  D('等間隔に近いリズムを作る（ユークリッド）', 'Euclidean rhythm', ['作曲', '体験'],
    '「16個のマスに、5回をできるだけ均等に入れる」と決めるだけで、手拍子の民族音楽のようなリズムが生まれます。<b>数字2つでリズムを決められる</b>ので、自動で曲を作るゲームやアプリに向きます。割り切れない組み合わせほど、面白いノリになります。',
    'JavaScript で、n マスに k 回をできるだけ均等に並べる関数 euclid(k, n) を作って（i番目は (i×k)を n で割った余りが k より小さい時に鳴らす）。3種類の音にそれぞれ k と n を割り当て、円の形で見せながらくり返し再生して。',
    [CV('円に並べたリズム', 190), RG('k', '鳴らす回数', 1, 12, 1, 5, 'n'), RG('n', 'マスの数', 4, 16, 1, 16, 'n'), GO()],
    (el) => { const R = rig(el), p = pad(el); let at = -1; const hitAt = (i) => i * Math.min(v.k, v.n) % v.n < Math.min(v.k, v.n);
      const draw = () => { p.clear(); const cx = p.w / 2, cy = p.h / 2, r = p.h / 2 - 20; p.g.strokeStyle = p.line; p.g.lineWidth = 2; p.g.beginPath(); p.g.arc(cx, cy, r, 0, TAU); p.g.stroke(); const pt = (i) => [cx + Math.sin(i / v.n * TAU) * r, cy - Math.cos(i / v.n * TAU) * r]; p.g.beginPath(); for (let i = 0; i < v.n; i++) if (hitAt(i)) p.g.lineTo(...pt(i)); p.g.closePath(); p.g.globalAlpha = .2; p.g.fillStyle = p.acc; p.g.fill(); p.g.globalAlpha = 1; for (let i = 0; i < v.n; i++){ const [x, y] = pt(i), h = hitAt(i); p.dot(x, y, (h ? 8 : 4) + (i === at ? 4 : 0), i === at ? p.ink : h ? p.acc : p.sub); } p.text(`${v.n}マスに${Math.min(v.k, v.n)}回`, cx, cy + 5, p.ink, 'center', 13); };
      const v = ui(el, draw); R.theme(draw); R.off = () => { at = -1; draw(); };
      R.toggle(() => R.seq(() => .14, (k, t) => { const i = k % v.n; if (hitAt(i)) R.tone({ t, f:i ? 330 : 440, f2:i ? 210 : 280, dur:.14, vol:.6 }); if (k % 4 === 0) R.hat(t, null, .25); if (i === 0) R.kick(t, null, .5); R.at(t, () => { at = i; draw(); }); }));
      return R.kill; }),
  D('スウィングの強さを変えて聞く', 'Swing amount', ['リズム', '体験'],
    '2つ目の音を少し後ろへずらすと、まっすぐなリズムが跳ねます。50%がまっすぐ、約67%が3連符のノリです。<b>54〜60%くらいの弱いずれ</b>は、跳ねているとは感じにくいのに、機械らしさが減って心地よくなります。',
    'ドラムマシンに、スウィングのつまみ（50〜75%）を付けて。偶数番目の16分音符だけを「(スウィング−50)÷50×16分音符の長さ」だけ遅らせる。キックとスネアの表拍は動かさない。値はパターンごとに保存できるように。',
    [CV('1拍の中の、音の場所', 90), RG('s', 'スウィング', 50, 75, 1, 50, 'pct'), GO(), SAY],
    (el) => { const R = rig(el), p = pad(el), B = .56; let at = -1; const draw = () => { p.clear(); const X = (x) => 12 + x / 4 * (p.w - 24); p.rule(8, p.h - 28, p.w - 8, p.h - 28); for (let i = 0; i < 8; i++){ const x = X((i >> 1) + (i % 2 ? v.s / 100 : 0)); if (i % 2) p.rule(X((i >> 1) + .5), 14, X((i >> 1) + .5), p.h - 28, p.line, [3, 3]); p.rect(x - 4, i % 2 ? 34 : 18, 8, p.h - 28 - (i % 2 ? 34 : 18), i === at ? p.ink : p.acc); } p.text('点線＝まっすぐの時の場所', 8, p.h - 9); $(el, '.nx-sound-say').textContent = v.s <= 51 ? 'まっすぐ。きっちりした、機械のようなリズム。' : v.s < 61 ? '少しだけ後ろ。ゆったりした、人がたたいたようなノリ。' : v.s < 70 ? '3連符に近い跳ね。ジャズやブルースのノリ。' : '強く跳ねる。行進やおどけた場面に。'; };
      const v = ui(el, draw); R.theme(draw); R.off = () => { at = -1; draw(); };
      R.toggle(() => R.seq((k) => B * (k % 2 ? 1 - v.s / 100 : v.s / 100), (k, t) => { const i = k % 8; R.hat(t, null, i % 2 ? .35 : .55); if (i === 0 || i === 5) R.kick(t, null, .7); if (i === 2 || i === 6) R.snare(t); R.at(t, () => { at = i; draw(); }); }));
      return R.kill; }),
  D('でたらめでも濁らないメロディ', 'Generative melody from a scale', ['自動生成', '体験'],
    '使う音をヨナ抜き音階（ペンタトニック）の5つに限ると、<b>でたらめに選んでもだいたいメロディに聞こえます</b>。12個全部から選ぶと、同じ動きでも濁ります。種の数字を保存しておけば、気に入った曲をあとで同じに鳴らせます。',
    'Web Audio API で、毎回ちがう短いメロディを作るボタンを作って。使う音はCのペンタトニック2オクターブ、16マス、次の音は今の音から2つ以内に動く、4マスに1回は休み、最後は必ずドで終わる。種（シード）を表示し、入れ直すと同じ曲になるように。',
    [CV('できたメロディ。縦が高さ', 120), SG('s', '使う音', [['p', '5つの音'], ['a', '12個全部']]), GO('▶ 鳴らす', '<button type="button" class="nw">別のメロディ</button>'), SAY],
    (el) => { const R = rig(el), p = pad(el), S = { p:[60, 62, 64, 67, 69, 72, 74, 76, 79, 81], a:[60, 61, 62, 63, 64, 65, 66, 67, 68, 69] }; let seed = 7, at = -1;
      const make = () => { const r = rng(seed * 7919), s = S[v.s]; let i = 4; return Array.from({ length:16 }, (_, k) => { if (k === 15) return 60 + (v.s === 'p' ? 12 : 0); i = cl(i + Math.floor(r() * 5) - 2, 0, s.length - 1); return k % 4 && r() < .24 ? null : s[i]; }); };
      const draw = () => { p.clear(); const w = (p.w - 16) / 16; make().forEach((n, i) => { if (n == null) return; p.rect(8 + i * w, p.h - 22 - (n - 60) / 21 * (p.h - 40), w - 3, 11, i === at ? p.ink : p.acc); }); $(el, '.nx-sound-say').textContent = `種の数字：${seed}。` + (v.s === 'p' ? '5つの音だけなので、どう並んでもぶつかりにくい。' : '半音がとなり合い、落ち着かない響きになる。'); };
      const v = ui(el, () => { R.stop(); draw(); }); R.theme(draw); R.off = () => { at = -1; draw(); };
      const play = (a, o, t) => { [48, 55].forEach((n) => R.tone({ t, f:N(n), type:'triangle', dur:3.6, a:.1, vol:.16, hold:true })); make().forEach((n, i) => { if (n) R.tone({ t:t + i * .21, f:N(n), type:'triangle', dur:i === 15 ? .8 : .32, vol:.42 }); R.at(t + i * .21, () => { at = i; draw(); }); }); };
      R.toggle(play, 4200); $(el, '.nw').onclick = () => { R.stop(); seed = seed % 999 + 1; draw(); R.start(play, 4200); };
      return R.kill; }),
  D('どちらが高いか当てる', 'Pitch ear training', ['ゲーム', '体験'],
    '2つの音を聞いて、高い方を選ぶ耳の練習です。当たるたびに差が小さくなります。<b>半音が100セント</b>で、差が小さくなるほど聞き分けにくくなります。音を使うゲームでは、10セントのような小さな差を合図にしない、という目安作りにも使えます。',
    '耳の練習アプリを作って。2つの音を0.5秒ずつ鳴らし、どちらが高いかを選ぶ。3回続けて当たると差を半分に、1回まちがえると2倍にする。20問で「聞き分けられた差」をセントで出す。音は鳴らし直せるようにし、正解は色だけでなく文字と記号でも出して。',
    [GO('▶ 2つの音を聞く'), '<div class="nx-sound-row an" role="group" aria-label="答え"><button type="button" data-a="1" disabled>1つ目が高い</button><button type="button" data-a="2" disabled>2つ目が高い</button></div>', SAY],
    (el) => { const R = rig(el), DF = [400, 200, 100, 60, 35, 20, 12, 7]; let lv = 0, q = null; const say = (t) => { $(el, '.nx-sound-say').textContent = t; }, bs = $$(el, '.an button'); say('差は400セント（鍵盤4つぶん）から始まる。まちがえたら、そこで終わり。');
      R.toggle((a, o, t) => { if (!q){ const f = 260 + Math.random() * 260, up = Math.random() < .5; q = { f:[f, f * Math.pow(2, (up ? 1 : -1) * DF[lv] / 1200)], ans:up ? 2 : 1 }; } q.f.forEach((f, i) => R.tone({ t:t + i * .75, f, type:'triangle', dur:.55, vol:.5, hold:true })); bs.forEach((b) => { b.disabled = false; }); }, 1500);
      bs.forEach((b) => { b.onclick = () => { const ok = +b.dataset.a === q.ans; bs.forEach((x) => { x.disabled = true; }); q = null; if (!ok){ say(`✕ 逆だった。聞き分けられたのは${lv ? DF[lv - 1] + 'セントの差まで' : 'まだ無い'}。もう一度、400セントから。`); lv = 0; } else if (lv === DF.length - 1){ say('○ 7セントの差まで全部当たった。もう一度、400セントから。'); lv = 0; } else { lv++; say(`○ 正解。次の差は${DF[lv]}セント。`); } }; });
      return R.kill; }),
] });

/* ========== 効果音：役割で選ぶ ========== */
NX.add('sfx', { before:'実装のポイント', title:'役割で選ぶ、音の決め方', layout:'cards lg', items:[
  D('通知音の役割を聞き分ける', 'Notification roles quiz', ['UI', '体験', '最重要'],
    '画面を見なくても意味が分かるように、音には役割を付けます。<b>上がれば「良い・始まり」、下がれば「終わり・失敗」、同じ音のくり返しは「急ぎ」</b>と受け取られやすくなります。1つのアプリでは、同じ音色で5種類くらいに絞るとまとまります。',
    '業務アプリの通知音を5つ作って。役割は「完了・新着・注意・失敗・終了」。音色は三角波にそろえ、長さは0.5秒以内。完了は上がる2音、失敗は下がる2音、注意は同じ高さを2回。種類ごとにオン・オフでき、画面にも必ず同じ内容の文字を出して。',
    [GO('▶ 問題の音を聞く'), '<div class="nx-sound-row an" role="group" aria-label="役割"></div>', SAY],
    (el) => { const K = [['完了', '上がる3つの音。明るく終わる', (t, R) => [67, 72, 76].forEach((n, i) => R.tone({ t:t + i * .09, f:N(n), type:'triangle', dur:.3, vol:.4 }))], ['新着', '高めの、やさしい2つの音', (t, R) => [79, 84].forEach((n, i) => R.tone({ t:t + i * .13, f:N(n), type:'triangle', dur:.45, vol:.35 }))], ['注意', '同じ高さを、続けて3回', (t, R) => [0, .16, .32].forEach((s) => R.tone({ t:t + s, f:N(76), type:'triangle', dur:.11, vol:.45, hold:true }))], ['失敗', '低く下がる2つの音', (t, R) => [55, 50].forEach((n, i) => R.tone({ t:t + i * .17, f:N(n), type:'square', dur:.17, vol:.2, hold:true }))], ['終了', 'ゆっくり下がって消える', (t, R) => [72, 67, 60].forEach((n, i) => R.tone({ t:t + i * .14, f:N(n), type:'triangle', dur:.4, vol:.32 }))]];
      const R = rig(el); let q = -1, ok = 0, all = 0; const say = (t) => { $(el, '.nx-sound-say').textContent = t; }; say('まず聞いて、どの役割の音かを選ぶ。答える前にボタンを押すと、その音をためし聞きできる。');
      $(el, '.an').innerHTML = K.map((k) => `<button type="button">${k[0]}</button>`).join('');
      R.toggle((a, o, t) => { if (q < 0) q = Math.floor(Math.random() * K.length); K[q][2](t, R); say('この音の役割は？'); }, 900);
      $$(el, '.an button').forEach((b, i) => { b.onclick = () => { if (q >= 0){ const hit = i === q; all++; if (hit) ok++; say(`${hit ? '○ 正解' : '✕ 答えは「' + K[q][0] + '」'}：${K[q][1]}。（${all}問中${ok}問）`); q = -1; return; } R.start((a, o, t) => K[i][2](t, R), 900); say(`「${K[i][0]}」：${K[i][1]}。`); }; });
      return R.kill; }),
  X('効果音の一覧表を先に作る', 'Sound list / audio spec', '作り始める前に、<b>場面・役割・長さ・鳴る回数・優先度</b>を1行ずつ並べた表を作ります。よく鳴る音ほど短く小さく、めったに鳴らない音ほど派手にできます。足りない音と、似すぎている音も表で見つかります。', 'このアプリの操作を全部挙げて、効果音の一覧表を作って。列は「場面／役割／音の説明／長さ（ミリ秒）／1分間に鳴る回数の見込み／優先度（必須・あると良い・いらない）」。1分に10回以上鳴る物は、100ミリ秒以下の小さな音にして。', null, { tags:['まずはこれ'] }),
  X('鳴らさない場面を決める', 'When to stay silent', '音を付けない所を先に決めると、残した音の意味がはっきりします。文字の入力、スクロール、自動で更新される表示には付けません。<b>同じ音が続けて何度も鳴る場面</b>では、1回にまとめるか、2回目からは小さくします。', '効果音を付ける場面を見直して。入力・スクロール・自動更新の音は消し、通知が1秒以内に3件以上届いた時は音を1回だけにして。設定に「操作の音」「通知の音」を別々に切れるスイッチを置き、はじめは操作の音を切っておいて。'),
  X('音の家族をそろえる', 'Sonic palette', '1つのアプリの音は、<b>音色・響き・音階</b>をそろえると、別々の音でも同じ仲間に聞こえます。例えば「三角波・短い響き・ハ長調の5つの音だけ」と決めます。ばらばらの素材を集めた時も、同じ残響を軽くかけるとまとまります。', '今ある効果音12個の雰囲気がばらばらです。音色は三角波、使う音はド・レ・ミ・ソ・ラだけ、長さは80〜400ミリ秒、響きは0.3秒、という決まりにそろえて作り直して。役割ごとのちがいは、高さの動きだけで付けて。'),
] });

/* ========== 音響用語：大きさの目安・権利 ========== */
NX.add('terms', { before:'ライブラリ・ツール', title:'大きさの目安（ラウドネス）', note:'数字は、各社の公式の説明で2026年12月29日に確かめた物です。変わることがあるので、公開の前に出典を開いてください。', layout:'cards lg', items:[
  D('目標の大きさに合わせる計算', 'Loudness normalization calculator', ['計算', '体験'],
    '書き出した音を測った数字を入れると、<b>何dB動かせば目標に届くか</b>と、動かしたあとの一番高い山が分かります。山が−1dBを超えるなら、そのまま上げずに、リミッターで山をおさえるか、上げる量をへらします。',
    '音声ファイルのラウドネスをそろえて。ffmpeg の loudnorm を2回かけ、1回目で測り、2回目で目標 -16 LUFS・トゥルーピーク -1 dBTP に合わせる。直す前と後の数字を表で出し、元のファイルは上書きしないで。',
    [CV('今の大きさと目標', 110), SG('t', '目標', [['-14', '音楽配信 -14'], ['-16', 'ポッドキャスト -16'], ['-23', 'ヨーロッパの放送 -23']], 1), RG('l', '測った大きさ', -36, -6, 1, -24, 'lufs'), RG('p', '一番高い山', -18, 0, .5, -5, 'db'), SAY],
    (el) => { const p = pad(el); const draw = () => { p.clear(); const t = +v.t, g = t - v.l, X = (x) => 10 + (x + 40) / 41 * (p.w - 20), pk = v.p + g; p.rule(X(-1), 10, X(-1), p.h - 22, p.bad, [4, 4]); [[24, v.l, v.p, '今', p.sub], [56, t, pk, '後', p.acc]].forEach(([y, l, k, n, c]) => { p.rect(X(-40), y, X(l) - X(-40), 18, c); p.rect(X(l), y + 6, Math.max(0, X(Math.min(1, k)) - X(l)), 6, k > -1 ? p.bad : c, .55); }); p.text('今', 14, 18, p.ink); p.text('動かした後', 14, 53, p.ink); p.text('-40', 8, p.h - 6); p.text('0', X(0), p.h - 6, null, 'center');
        const room = -1 - v.p; $(el, '.nx-sound-say').textContent = g === 0 ? '目標ぴったり。' : `${g > 0 ? '+' : ''}${g}dB 動かす。一番高い山は${pk.toFixed(1)}dBになる。` + (g > 0 && pk > -1 ? `−1dBを超えるので、そのまま上げられるのは+${Math.max(0, room).toFixed(1)}dBまで。残りはリミッターで。` : g < 0 ? '下げるだけなので、割れる心配は無い。' : '割れずに届く。'); };
      const v = ui(el, draw), m = new MutationObserver(draw); m.observe(document.documentElement, { attributes:true, attributeFilter:['data-theme'] }); draw(); return () => m.disconnect(); },
    { source:[['Spotify：ラウドネスの調整', 'https://support.spotify.com/us/artists/article/loudness-normalization/'], ['Apple Podcasts：Audio requirements', 'https://podcasters.apple.com/support/893-audio-requirements'], ['EBU R 128（PDF）', 'https://tech.ebu.ch/docs/r/r128.pdf']], checked:DAY }),
  X('LUFS（人の耳に近い大きさの単位）', 'LUFS / LKFS', '波の高さでなく、<b>人が感じる大きさ</b>を表す単位です。0に近いほど大きく、数字が1ちがうと1dBぶんちがいます。LKFS と書かれることもありますが、同じ物です。曲や番組の全体を測った値を「統合ラウドネス」と呼びます。', '動画に入れるBGM・声・効果音の大きさをそろえたい。それぞれを LUFS で測り、声を基準にして、BGMは声より約15LU小さく、効果音は声より大きくしない、という表を作って。測るコマンドも書いて。', [['EBU R 128（PDF）', 'https://tech.ebu.ch/docs/r/r128.pdf']]),
  X('配信サービスは、勝手に音量をそろえる', 'Playback normalization', 'Spotify は、再生する時に −14 LUFS を目安に音量をそろえます。大きすぎる曲は下げられ、小さい曲は、山が割れない範囲で上げられます。<b>無理に大きく作っても、有利にはなりません</b>。ファイル自体は書き換えられず、再生する時だけ変わります。', '自作の曲を音楽配信に出す前の点検表を作って。統合ラウドネス、トゥルーピーク、始まりと終わりの無音の長さ、左右のかたより、モノラルにした時に消える音が無いか、を並べ、それぞれの測り方と直し方も書いて。', [['Spotify：ラウドネスの調整', 'https://support.spotify.com/us/artists/article/loudness-normalization/']]),
  X('ポッドキャストの目安', 'Podcast loudness', 'Apple Podcasts は、全体の大きさを <b>−16 LKFS 前後（±1dB）</b>、一番高い山（トゥルーピーク）を −1dB 以下にするようすすめています。話し手が2人いる時は、混ぜる前に1人ずつの大きさをそろえると、聞きながら音量を直さずに済みます。', '2人で話したポッドキャストの音声を整えて。①1人ずつノイズを下げる、②声の大きさを -19 LUFS 前後にそろえる、③混ぜて全体を -16 LUFS、山を -1 dBTP 以下にする。使う ffmpeg のコマンドを、やる順番に説明つきで書いて。', [['Apple Podcasts：Audio requirements', 'https://podcasters.apple.com/support/893-audio-requirements']]),
  X('トゥルーピーク', 'True peak (dBTP)', '記録された点の高さではなく、<b>点と点の間でふくらむ本当の山</b>の高さです。普通のメーターで0dBを超えていなくても、再生や圧縮の時に割れることがあります。書き出す時は、一番高い山を −1dB くらいまでに止めておくと安全です。', '書き出した mp3 だけ音が割れます。元の wav のトゥルーピークを測り、-1 dBTP を超えていたらリミッターでおさえてから、もう一度 mp3 と aac にして。直す前と後の一番高い山を並べて見せて。', [['Apple Podcasts：Audio requirements', 'https://podcasters.apple.com/support/893-audio-requirements'], ['Spotify：ラウドネスの調整', 'https://support.spotify.com/us/artists/article/loudness-normalization/']]),
] });
NX.add('terms', { before:'無料の音素材サイト', title:'使う前に見る、音の権利', layout:'rows', note:'素材の札（ライセンス）の読み方と、動画やアプリで気をつける所です。くわしくは <a href="licenses.html#assets">著作権・ライセンス辞典</a> も見てください。迷う時は、使う前に権利を持つ所へ確かめます。', items:[
  X('市販の曲には3つの権利', 'Rights in a commercial recording', 'CDや配信で売られている音源には、<b>①作詞・作曲した人の著作権、②歌や演奏をした人の権利、③音源を作った会社の権利</b>の3つが入っています。使うには、3者それぞれへの手続きが必要です。自分で演奏し直せば②③は自分の物ですが、①は残ります。', '自分のアプリで曲を使う前の確認表を作って。「市販の音源を使う」「自分で演奏する」「素材サイトの曲」「AIで作った曲」の4つについて、だれの権利が関わるか、どこに確かめるか、記録に残す物を並べて。', [['JASRAC：著作権について', 'https://www.jasrac.or.jp/aboutus/copyright/']], { tags:['注意'] }),
  X('動画サイトで、管理された曲を演奏する時', 'Covers on UGC services', 'JASRAC と契約しているサービスなら、投稿する人が個別に手続きをしなくても、JASRACが管理する曲を使った動画を上げられます。サービスの一覧は公式ページにあります。<b>CDなどの音源をそのまま使えるという意味ではありません</b>。音源の権利は別です。', '「弾いてみた」動画を投稿する前の点検表を作って。曲がJASRACなどの管理曲か、投稿先が契約しているサービスか、伴奏の音源はだれが作った物か、の3つを順番に確かめ、分からない時に見る公式ページも書いて。', [['JASRAC：利用許諾契約を締結しているUGCサービスの一覧', 'https://www.jasrac.or.jp/information/topics/20/ugc.html'], ['JASRAC：著作権について', 'https://www.jasrac.or.jp/aboutus/copyright/']]),
  X('YouTube の Content ID', 'Content ID claim', '投稿された動画を自動で調べ、登録された音や映像と一致する所を見つける仕組みです。一致すると申し立てが付き、権利を持つ人の設定で、<b>見られなくなる・広告の収益が相手に入る・再生の記録を見られる</b>のどれかになります。素材サイトの曲でも付くことがあるので、利用の証明を残しておきます。', '動画に使った音の記録表を作って。列は「曲名／入手先のURL／ライセンスの名前／入手した日／使った動画／証明（領収書や画面の写し）の場所」。申し立てが来た時に、この表から異議の文章を下書きするプロンプトも作って。', [['YouTube ヘルプ：Content ID の仕組み', 'https://support.google.com/youtube/answer/2797370?hl=ja']]),
  X('CC0・CC BY・CC BY-NC の音素材', 'Creative Commons for sounds', '<b>CC0</b>は、作った人が権利を手放した素材。<b>CC BY</b>は、作った人の名前などを示せば、商用でも加工しても使えます。<b>CC BY-NC</b>は、営利の目的では使えません。同じサイトの中でも音ごとにちがうので、1つずつ札を見ます。', '集めた効果音のライセンスを整理して。各ファイルの札（CC0・CC BY・CC BY-NC・独自の規約）を表にし、商用アプリに入れられない物に印を付け、CC BY の物はクレジットの文を「曲名／作者／出典URL／ライセンス／変更の有無」の形で作って。', [['CC0 1.0', 'https://creativecommons.org/publicdomain/zero/1.0/deed.ja'], ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/deed.ja'], ['CC BY-NC 4.0', 'https://creativecommons.org/licenses/by-nc/4.0/deed.ja']]),
  X('AIで作った曲を仕事で使えるか', 'Commercial use of AI music', 'サービスと料金プランで変わります。例えば Suno は、<b>有料の Pro・Premier の間に作った曲は作った人の物で、商用でも使えます</b>。無料プランの曲は Suno の物で、商用でない使い方だけです。あとで有料にしても、無料の時に作った曲がどうなるかは、規約で確かめます。', 'AI音楽サービスを選ぶ表を作って。列は「無料プランで商用に使えるか／有料で使えるか／解約した後も使えるか／ダウンロードできる形式／確かめた公式ページと日付」。分からない欄は推測で埋めず「要確認」と書いて。', [['Suno ヘルプ：Does Suno own the music I make?', 'https://help.suno.com/en/articles/2416769']], { tags:['注意'] }),
] });

/* ========== 自分で作る：ブラウザの決まりと設定 ========== */
NX.add('make', { title:'ブラウザの決まりと、一歩進んだ設定', layout:'rows', note:'「音が出ない」「遅れる」「別の音楽が止まる」の原因になりやすい所です。名前を知っていると、AIに直してもらいやすくなります。', items:[
  X('止められているかを、状態で確かめる', 'AudioContext.state', '自動再生の決まりで止められた AudioContext は、<code>state</code> が <code>suspended</code> になります。許されていれば <code>running</code> です。Chrome では、Web Audio もこの決まりの対象です。<b>止まっている時だけ「音を出す」ボタンを見せる</b>と、迷わせません。', 'ページを開いた時に AudioContext の state を調べ、suspended なら「音を出す」ボタンを出して。押したら resume() を呼び、running になったのを確かめてからボタンを消す。戻らない時は「端末の消音も確かめてください」と出して。', [['Chrome for Developers：自動再生ポリシー', 'https://developer.chrome.com/blog/autoplay'], MDN('Autoplay guide', 'Media/Guides/Autoplay')], { code:"const ctx = new AudioContext();\nif (ctx.state === 'suspended') button.hidden = false;\nbutton.onclick = async () => { await ctx.resume(); button.hidden = ctx.state === 'running'; };", codeLabel:'JavaScript', tags:['よくハマる'] }),
  X('3秒より長く自動で鳴る音には、止める手段を', 'WCAG 1.4.2 Audio Control', 'アクセシビリティの国際的な基準 WCAG は、<b>自動で鳴る音が3秒を超えるなら</b>、止める・一時停止する手段か、端末とは別に音量を変える手段を用意するよう求めています。画面を読み上げる人は、鳴っている音で読み上げが聞こえなくなります。押してから鳴らすのが一番確実です。', 'このサイトで、自動で鳴る音を全部探して。見つけた物は、押した時だけ鳴る形に変える。どうしても自動で鳴らす物は3秒以内にするか、ページの一番上に「音を止める」ボタンを置き、キーボードでも押せるようにして。', [['WCAG 2.2 の解説：1.4.2 音声の制御', 'https://www.w3.org/WAI/WCAG22/Understanding/audio-control.html']]),
  X('音量は、なめらかに目標へ近づける', 'setTargetAtTime', '<code>gain.value = 0</code> のように急に変えると、プチッと鳴ります。<code>setTargetAtTime(目標, 始める時刻, 速さ)</code> は、目標へ向かって少しずつ近づく変え方です。3つ目の数字が大きいほど、ゆっくり変わります。つまみを動かす時に向きます。', '音量やフィルターの値を直接書き換えている所を全部探して、setTargetAtTime を使う形に直して。速さは、つまみの操作なら0.02、場面の切り替えなら0.3。直した所の一覧も出して。', [MDN('AudioParam.setTargetAtTime', 'API/AudioParam/setTargetAtTime')], { code:'gain.gain.setTargetAtTime(0.5, ctx.currentTime, 0.02);', codeLabel:'JavaScript' }),
  X('遅れを小さくするか、電池を大事にするか', 'latencyHint', 'AudioContext を作る時に、使い道を伝えられます。<code>interactive</code> はゲームや楽器向けで、遅れをできるだけ小さくします。<code>playback</code> は音楽を聞くだけの時に向き、電池の減りをおさえます。ブラウザが必ず従うとは限らないので、<code>baseLatency</code> で実際の値を見ます。', 'リズムゲームの音の遅れを調べて。AudioContext を latencyHint: "interactive" で作り、baseLatency と outputLatency をミリ秒で画面に出す。Bluetoothのイヤホンにした時の変化も分かるよう、1秒ごとに更新して。', [MDN('AudioContext()', 'API/AudioContext/AudioContext')], { code:"const ctx = new AudioContext({ latencyHint: 'interactive' });\nconsole.log(ctx.baseLatency * 1000, 'ミリ秒');", codeLabel:'JavaScript' }),
  X('出てくるまでの遅れを知る', 'outputLatency', '音を渡してから、実際に出てくるまでの遅れの見積もりを秒で返します。<b>音に絵を合わせる時は、この分だけ絵を遅らせます</b>。2025年3月から主なブラウザの新しい版でそろって使えます。古い版のために、無い時は0として扱います。', '音楽に合わせて光る演出が、音より早く見えます。AudioContext の outputLatency を読み、その秒数だけ絵の表示を遅らせて。値が無いブラウザでは0とし、手で−200〜+200ミリ秒を足せる調整つまみも付けて。', [MDN('AudioContext.outputLatency', 'API/AudioContext/outputLatency')]),
  X('自分で音を計算する部品は AudioWorklet', 'AudioWorklet', '1つ1つの音の値を JavaScript で計算したい時に使います。前からあった ScriptProcessorNode は、今は使わないようにと書かれていて、AudioWorklet に置き換わりました。画面の処理とは別の場所で動くので、<b>画面が重い時も音が途切れにくく</b>なります。', 'ScriptProcessorNode で書かれたビットクラッシュの処理を、AudioWorklet に書き直して。processor は別のファイルに分け、ビット数は AudioParam で外から変えられるようにする。読み込めなかった時は、効果なしで鳴らし続けて。', [MDN('ScriptProcessorNode（非推奨）', 'API/ScriptProcessorNode'), MDN('AudioWorklet', 'API/AudioWorklet')], { tags:['発展'] }),
  X('音を、鳴らさずに計算する', 'OfflineAudioContext', '音をスピーカーに出さず、<b>できるだけ速く計算して AudioBuffer に書き出す</b>部品です。重い効果をかけた音を先に作っておく、ファイルに保存する、一番高い山を調べる、といった時に使います。この辞典の「音を重ねると割れる」の波も、これで計算しています。', '効果音12個を起動時に OfflineAudioContext で作り、AudioBuffer として取っておいて。鳴らす時は計算せずに、取っておいた物を使う。作るのにかかった時間を測り、100ミリ秒を超えたら画面が出た後に回して。', [MDN('OfflineAudioContext', 'API/OfflineAudioContext')]),
  X('速さを変えても、高さを保つ', 'preservesPitch', '動画や音声の <code>playbackRate</code> を変えると、ふつうは高さが保たれます。<code>preservesPitch = false</code> にすると、速くした分だけ高くなります。一方、Web Audio の AudioBufferSourceNode では、<b>速さを変えると高さも一緒に変わります</b>。効果音の高さ変えには、こちらが手軽です。', '学習用の音声プレーヤーを作って。速さは0.75・1・1.25・1.5倍で、声の高さは変えない。選んだ速さは覚えておく。5秒戻る・5秒進むと、キーボード（左右の矢印、スペース）でも操作できるようにして。', [MDN('HTMLMediaElement.preservesPitch', 'API/HTMLMediaElement/preservesPitch')]),
  X('ロック画面に曲名と操作を出す', 'Media Session API', '音楽やポッドキャストの再生中に、端末の通知やロック画面へ、曲名・絵・再生ボタンを出すための仕組みです。<b>使えないブラウザもある</b>ので、あるかどうかを調べてから使い、無くてもページの中のボタンだけで困らないようにします。', '音声プレーヤーに Media Session API を付けて。曲名・番組名・絵を渡し、再生・一時停止・10秒送りの操作を受け取る。navigator.mediaSession が無い時は何もしない。確かめる手順を、スマホとPCに分けて書いて。', [MDN('Media Session API', 'API/Media_Session_API')]),
  X('楽器をつなぐ時は許可がいる', 'Web MIDI API', '鍵盤やパッドをブラウザにつなぐ仕組みです。HTTPS のページでだけ動き、使えないブラウザもあります。Chrome は 124 から、<b>つなぐ前に許可を聞くようになりました</b>。ページを開いてすぐでなく、「楽器をつなぐ」ボタンを押した時に頼みます。', 'Web MIDI API で、つないだ鍵盤を弾くと音が鳴るページを作って。「楽器をつなぐ」を押した時に許可を求め、断られた時・使えないブラウザの時は、パソコンのキーボードで弾ける形に切り替える。弾いた強さを音量に反映して。', [['Chrome for Developers：Web MIDI の許可', 'https://developer.chrome.com/blog/web-midi-permission-prompt'], MDN('Web MIDI API', 'API/Web_MIDI_API')], { tags:['制限あり'] }),
  X('楽器を録る時は、声向けの加工を切る', 'echoCancellation: false', 'マイクの音には、はじめから通話向けの加工（反響消しなど）がかかることがあります。話し声には役立ちますが、<b>楽器や歌では音が途切れたり、こもったりします</b>。録る物に合わせて、getUserMedia の設定で切ります。イヤホンを使えば、反響の心配もへります。', 'ブラウザで楽器を録音する機能を作って。getUserMedia は echoCancellation・noiseSuppression・autoGainControl を全部 false で頼み、実際に切れたかを getSettings() で確かめて表示する。録音の前に、イヤホンを使うよう案内を出して。', [MDN('echoCancellation', 'API/MediaTrackConstraints/echoCancellation')], { code:'const stream = await navigator.mediaDevices.getUserMedia({\n  audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },\n});', codeLabel:'JavaScript' }),
] });
})();

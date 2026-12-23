/* 波・弦・信号の動き表現集 — 音を見せる
   音・声・響き・電波を、目で見える形にする。形も字幕も音も、同じ計算の値から決める（時刻では決めない）。
   音は「音を鳴らす」を押した時だけ、小さく鳴る。止めるボタン・画面の外・別のタブ・やり直しで止まり、AudioContext も閉じる。 */
(function(){
const { TAU, clamp, lerp, inv, damp, mod, ease, track, rng, noise, fbm } = MX, PI = Math.PI;
const FONT = '"Noto Sans JP", system-ui, sans-serif';
const items = [];
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const sprite = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * d)); c.height = Math.max(1, Math.ceil(h * d)); const g = c.getContext('2d'); g.scale(d, d); draw(g, c); return c; };
// 見出し1行。文は、計算した状態から決めて say() に渡す
const caption = (box, cls = '') => { const p = document.createElement('p'); p.className = 'mx-s-sound-cap ' + cls; box.append(p); let old = ''; return (s) => { if (s !== old) p.innerHTML = old = s; }; };
// 自動で動いている間、つまみの位置と数字を今の値に合わせる
const follow = (el, i, v, txt) => { const r = el.querySelectorAll('.mx-sl')[i]; if (!r) return; const a = r.children[1], b = r.children[2]; if (Math.abs(a.value - v) >= +a.step * .5) a.value = v; if (b.textContent !== txt) b.textContent = txt; };
/* 音のボタン。make(ac, out) で音を組み立て、毎コマ呼ぶ関数（なくてもよい）を返す。out の音量は小さく決めてある。
   返り値 A.tick() を S.frame から呼ぶ。A.end() は片付け。30秒たつと自分で止まる */
function sound(el, make, o = {}){
  let bar = el.querySelector('.mx-ctl'); if (!bar){ bar = document.createElement('div'); bar.className = 'mx-ctl'; el.append(bar); }
  const b = document.createElement('button'); b.type = 'button'; b.className = 'mx-s-sound-btn'; b.textContent = '音を鳴らす'; b.setAttribute('aria-pressed', 'false'); bar.prepend(b);
  let ac = null, out = null, run = null, tm = 0;
  const off = () => { clearTimeout(tm); if (!ac) return; const c = ac, g = out; ac = run = null; try{ g.gain.setTargetAtTime(0, c.currentTime, .03); }catch(e){} setTimeout(() => c.close().catch(() => {}), 180); b.textContent = '音を鳴らす'; b.setAttribute('aria-pressed', 'false'); };
  const on = () => { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); ac.resume().catch(() => {}); out = ac.createGain(); out.gain.value = 0; out.gain.setTargetAtTime(o.vol ?? .1, ac.currentTime, .05); const lim = ac.createDynamicsCompressor(); lim.threshold.value = -20; lim.ratio.value = 12; out.connect(lim).connect(ac.destination); run = make(ac, out) || null; b.textContent = '音を止める'; b.setAttribute('aria-pressed', 'true'); tm = setTimeout(off, 30000); };
  b.onclick = () => ac ? off() : on();
  const io = new IntersectionObserver(es => { if (!es[es.length - 1].isIntersecting) off(); }); io.observe(el); const hid = () => { if (document.hidden) off(); }; document.addEventListener('visibilitychange', hid);
  return { tick(){ if (run) run(ac.currentTime); }, on:() => !!ac, off, end(){ off(); io.disconnect(); document.removeEventListener('visibilitychange', hid); } };
}
// 近づけたい値へ、なめらかに動かす（プツッという音を防ぐ）
const to = (p, v, t, k = .02) => p.setTargetAtTime(v, t, k);
const osc = (ac, type, f, dest) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; const g = ac.createGain(); g.gain.value = 0; o.connect(g).connect(dest); o.start(); return { o, g }; };

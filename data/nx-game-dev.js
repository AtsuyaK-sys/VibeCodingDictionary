/* game-dev — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭
   遊べる見本は「始める」かスペースキーで動き出す（それまでは止まった1枚）。キーは、見本の画面にフォーカスがある時だけ受ける。画面の外に出ると止まる */
(function(){
const $ = (el, s) => el.querySelector(s), $$ = (el, s) => [...el.querySelectorAll(s)];
const DAY = '2026年12月29日', BG = '#17203f', FG = '#eef1f6', DIM = '#51609a', LOW = '#2a3763', HERO = '#a9cf4b', FOE = '#f2644a', GOLD = '#efbb35', SKY = '#93c9e8';
const cl = (x, a, b) => Math.max(a, Math.min(b, x)), rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)], TAU = Math.PI * 2;
const rng = (s) => () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const txt = (c, t, x, y, col = FG, al = 'left', s = 13) => { c.font = `700 ${s}px "Zen Kaku Gothic New", sans-serif`; c.textAlign = al; c.fillStyle = col; c.fillText(t, x, y); c.textAlign = 'left'; };
const box = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const ring = (c, x, y, r, col, lw = 2) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); };
const line = (c, x1, y1, x2, y2, col, lw = 2, dash = []) => { c.strokeStyle = col; c.lineWidth = lw; c.setLineDash(dash); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]); };
const man = (c, x, y, w, h, col) => { box(c, x, y, w, h, col); const e = Math.max(2, w * .16); box(c, x + w * .3, y + h * .24, e, h * .26, BG); box(c, x + w * .66, y + h * .24, e, h * .26, BG); };

/* ---------- 見本の部品 ---------- */
const CSS = `<style>
.nx-game-dev-w p{ margin:0; }
.nx-game-dev-cv{ position:relative; border-radius:2px; overflow:hidden; background:#17203f; touch-action:manipulation; }
.nx-game-dev-cv:focus-visible{ outline:3px solid var(--accent); outline-offset:2px; }
.nx-game-dev-row{ display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
.nx-game-dev-row > span{ font-size:13px; font-weight:700; }
.nx-game-dev-w button{ min-width:44px; min-height:44px; padding:6px 14px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font:700 13.5px/1.35 var(--font); cursor:pointer; }
.nx-game-dev-w button:hover{ border-color:var(--accent); }
.nx-game-dev-w button.go, .nx-game-dev-w button[aria-pressed="true"]{ background:var(--accent); border-color:var(--accent); color:var(--accent-ink); }
.nx-game-dev-w button:disabled{ opacity:.55; cursor:default; }
.nx-game-dev-w button[data-key]{ touch-action:none; user-select:none; -webkit-user-select:none; font-size:16px; }
.nx-game-dev-w button.wide{ min-width:104px; font-size:14px; }
.nx-game-dev-r{ display:grid; grid-template-columns:8.5em minmax(0, 1fr) 5.6em; gap:4px 12px; align-items:center; min-height:44px; font-size:13.5px; }
.nx-game-dev-r input{ width:100%; min-width:0; height:32px; margin:0; accent-color:var(--accent); }
.nx-game-dev-r output{ font-weight:700; font-variant-numeric:tabular-nums; text-align:right; }
.nx-game-dev-say{ font-size:13.5px; line-height:1.7; min-height:3.4em; }
.nx-game-dev-b3{ display:grid; grid-template-columns:repeat(3, 64px); gap:6px; justify-content:center; }
.nx-game-dev-b3 button{ height:64px; font-size:26px; padding:0; }
.nx-game-dev-hand{ display:flex; flex-wrap:wrap; gap:8px; min-height:92px; }
.nx-game-dev-hand b{ width:62px; height:88px; padding:8px 4px; border-radius:4px; background:var(--surface); border:2px solid var(--border-strong); font-size:13px; line-height:1.4; text-align:center; display:grid; align-content:space-between; }
.nx-game-dev-hand b i{ font-style:normal; font-size:22px; }
.nx-game-dev-hand b.sp{ border-color:var(--accent); background:var(--accent); color:var(--accent-ink); }
.nx-game-dev-talk{ background:#17203f; color:#eef1f6; border-radius:4px; padding:14px 16px; min-height:8.4em; font-size:15px; line-height:1.9; }
.nx-game-dev-talk em{ display:block; font-style:normal; font-weight:700; font-size:13px; color:#efbb35; }
@media (max-width:640px){ .nx-game-dev-r{ grid-template-columns:minmax(0, 1fr) auto; } .nx-game-dev-r input{ grid-column:1 / -1; grid-row:2; } .nx-game-dev-say{ min-height:5.1em; } }
</style>`;
const ARROW = { left:['←', '左'], right:['→', '右'], up:['↑', '上'], down:['↓', '下'] };
const W = (...x) => CSS + `<div class="gb nx-game-dev-w">${x.join('')}</div>`;
const CV = (label, h = 240) => `<div class="nx-game-dev-cv" style="height:${h}px" tabindex="0" role="application" aria-label="${label}"></div>`;
const PIC = (label, h = 150) => `<div class="nx-game-dev-cv" style="height:${h}px" role="img" aria-label="${label}"></div>`;
const PAD = (keys, more = '') => `<div class="nx-game-dev-row"><button type="button" class="go">▶ 始める</button>${keys.map((k) => ARROW[k] ? `<button type="button" data-key="${k}" aria-label="${ARROW[k][1]}">${ARROW[k][0]}</button>` : `<button type="button" class="wide" data-key="a">${k}</button>`).join('')}${more}</div>`;
const RG = (k, label, min, max, step, val, fmt = '') => `<label class="nx-game-dev-r"><span>${label}</span><input type="range" data-k="${k}" data-f="${fmt}" min="${min}" max="${max}" step="${step}" value="${val}"><output></output></label>`;
const SG = (k, label, opts, at = 0) => `<div class="nx-game-dev-row" role="group" aria-label="${label}"><span>${label}</span>${opts.map((o, i) => `<button type="button" data-g="${k}" data-v="${o[0]}" aria-pressed="${i === at}">${o[1]}</button>`).join('')}</div>`;
const SAY = '<p class="nx-game-dev-say" aria-live="polite"></p>';
const FMT = { pct:(x) => x + '%', ms:(x) => x + 'ミリ秒', pm:(x) => '±' + x + 'ミリ秒', sg:(x) => (x > 0 ? '+' : '') + x + 'ミリ秒', kai:(x) => x ? x + '回' : 'なし', cps:(x) => '1秒に' + x + '文字', bai:(x) => x + '倍', room:(x) => x + '部屋' };
function ui(el, on = () => {}){
  const v = {};
  $$(el, 'input[data-k]').forEach((i) => { const o = i.nextElementSibling, f = FMT[i.dataset.f] || String, r = () => { v[i.dataset.k] = +i.value; o.textContent = f(+i.value); }; r(); i.addEventListener('input', () => { r(); on(i.dataset.k); }); });
  $$(el, 'button[data-g]').forEach((b) => { if (b.getAttribute('aria-pressed') === 'true') v[b.dataset.g] = b.dataset.v; b.addEventListener('click', () => { v[b.dataset.g] = b.dataset.v; $$(el, `button[data-g="${b.dataset.g}"]`).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); on(b.dataset.g); }); });
  return v;
}
const KEY = { ArrowLeft:'left', ArrowRight:'right', ArrowUp:'up', ArrowDown:'down', ' ':'a', Enter:'a', z:'a', Z:'a' };
// 画面のボタンと、フォーカスがある時のキーを、同じ名前（left・right・up・down・a）にまとめる
function keys(el, cv, press, release){
  cv.addEventListener('keydown', (e) => { const k = KEY[e.key]; if (!k || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); press(k, e.repeat); });
  cv.addEventListener('keyup', (e) => { const k = KEY[e.key]; if (k) release(k); });
  cv.addEventListener('blur', () => ['left', 'right', 'up', 'down', 'a'].forEach(release));
  $$(el, 'button[data-key]').forEach((b) => { const k = b.dataset.key; b.addEventListener('pointerdown', (e) => { press(k, false); if (b.setPointerCapture) try{ b.setPointerCapture(e.pointerId); }catch(x){} }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => b.addEventListener(t, () => release(k)));
    b.addEventListener('contextmenu', (e) => e.preventDefault()); b.addEventListener('click', (e) => { if (e.detail === 0){ press(k, false); release(k, 160); } }); });   // キーボードでボタンを押した時
}
// 遊べる見本の土台：始める・やめる・終わり・描き直し
function game(el, o){
  const cv = $(el, '.nx-game-dev-cv'), { ctx, w, h } = VD.canvas(cv), go = $(el, '.go'), out = $(el, '.nx-game-dev-say'); let seen = true, endAt = -1e9;
  const g = { el, cv, ctx, w, h, K:{}, on:false, t:0, note:'', say:(t) => { if (out && out.textContent !== t) out.textContent = t; } };
  g.paint = () => { box(ctx, 0, 0, w, h, BG); o.draw(ctx, g); if (!g.on){ box(ctx, 0, h / 2 - 34, w, 68, 'rgba(12,17,36,.86)'); txt(ctx, g.note || o.title, w / 2, h / 2 - 4, FG, 'center', w < 330 ? 14 : 16); txt(ctx, g.note ? '「もう一度」かスペースキー' : '「始める」かスペースキー', w / 2, h / 2 + 20, SKY, 'center', 12.5); } };
  g.start = () => { g.K = {}; g.t = 0; g.note = ''; o.reset(g); g.on = true; go.textContent = '■ やめる'; g.paint(); };
  g.end = (note) => { g.on = false; endAt = performance.now(); g.K = {}; g.note = note; go.textContent = '▶ もう一度'; g.paint(); };
  go.onclick = () => { if (g.on){ g.end('やめました'); return; } g.start(); cv.focus({ preventScroll:true }); };
  const timers = new Set();
  keys(el, cv, (k, rep) => { if (!g.on){ if (!rep && performance.now() - endAt > 800 && (k === 'a' || document.activeElement !== cv)) g.start(); return; } if (rep) return; g.K[k] = true; if (o.press) o.press(k, g); }, (k, ms) => { const f = () => { if (g.K[k]){ g.K[k] = false; if (o.release && g.on) o.release(k, g); } }; if (ms){ const i = setTimeout(() => { timers.delete(i); f(); }, ms); timers.add(i); } else f(); });
  o.reset(g); g.paint();
  const io = new IntersectionObserver((L) => { seen = L[L.length - 1].isIntersecting; }); io.observe(cv);
  const stop = VD.loop(cv, (dt) => { if (!g.on || !seen) return; g.t += dt; o.step(dt, g); if (g.on) g.paint(); });
  g.kill = () => { g.on = false; stop(); io.disconnect(); timers.forEach(clearTimeout); };
  return g;
}
const D = (name, en, tags, desc, prompt, demo, init, more) => Object.assign({ name, en, tags, desc, prompt, h:0, demo:W(...demo), init }, more || {});
const X = (name, en, desc, prompt, source, more) => Object.assign({ name, en, desc, prompt }, source ? { source, checked:DAY } : {}, more || {});
const calm = { replay:false };

/* ========== メカニクス：操作と判定 ========== */
NX.add('mech', { before:'ゲームの土台', title:'遊んで分かる、操作と判定', layout:'cards lg', note:'画面を押すか Tab キーで選ぶと、矢印キーとスペースで遊べます。スマホでは下のボタンを使います。右下の「速さ」を0.5倍にすると、しくみがゆっくり見えます。', items:[
  D('ジャンプの甘さを切り替えて走る', 'Coyote time & jump buffer', ['遊べる', '操作', '最重要'],
    '足場を離れた直後でも飛べる<b>コヨーテタイム</b>と、着地の少し前に押した入力を覚えておく<b>先行入力</b>を、切り替えて遊べます。どちらも切ると、押したのに飛べない事が増えます。上手な人には気づかれず、遊びやすさだけが上がる工夫です。',
    '横スクロールのジャンプに、コヨーテタイム0.1秒と先行入力0.13秒を入れて。どちらも定数にして、画面の開発用メニューで切り替えられるようにする。助けた回数を数えて、難しい場所を探せるようにして。',
    [CV('自動で走るゲーム。スペースキーで飛ぶ', 220), PAD(['ジャンプ']), SG('c', 'コヨーテタイム', [['1', 'あり'], ['0', 'なし']]), SG('b', '先行入力', [['1', 'あり'], ['0', 'なし']]), SAY],
    (el) => { const v = ui(el, () => g.paint()), top = (g) => g.h - 52, S = 22; let q = {};
      const add = (g) => { let e = q.P[q.P.length - 1]; while (e.x + e.w < g.w + 80){ e = { x:e.x + e.w + rnd(52, 84), w:rnd(84, 160) }; q.P.push(e); } };
      const jump = () => { q.vy = -470; q.on = false; q.jd = true; q.buf = 0; };
      const g = game(el, { title:'すき間を飛びこえる',
        reset(g){ q = { P:[{ x:-10, w:g.w * .8 }], y:top(g) - S, vy:0, on:true, jd:false, air:0, buf:0, d:0, life:3, sv:0 }; add(g); g.say('足場の端ぎりぎりで飛んでみる。3回落ちると終わり。'); },
        press(k){ if (k !== 'a') return; if (q.on) return jump(); if (!q.jd && q.air < .1){ if (v.c === '1'){ g.say(`足場から離れて${q.air.toFixed(2)}秒。コヨーテタイムで飛べた。`); q.sv++; return jump(); } g.say(`${q.air.toFixed(2)}秒おそかった。コヨーテタイムがあれば飛べていた。`); } q.buf = .13; },
        step(dt, g){ const sp = 160 + Math.min(50, q.d * .25), px = g.w * .28, py = q.y; q.d += sp * dt / 20; q.P.forEach((p) => { p.x -= sp * dt; }); q.P = q.P.filter((p) => p.x + p.w > -20); add(g); q.vy += 1500 * dt; q.y += q.vy * dt; const was = q.on; q.on = false;
          if (q.vy >= 0 && py + S <= top(g) + 2 && q.y + S >= top(g) && q.P.some((p) => p.x < px + 15 && p.x + p.w > px + 3)){ q.y = top(g) - S; q.vy = 0; q.on = true; q.jd = false; if (q.buf > 0 && !was){ if (v.b === '1'){ g.say(`着地の${(.13 - q.buf).toFixed(2)}秒前の入力を覚えていて、すぐ飛んだ。`); q.sv++; jump(); } else { g.say('着地の直前に押していた。先行入力があれば飛べていた。'); q.buf = 0; } } }
          q.air = q.on ? 0 : q.air + dt; q.buf = Math.max(0, q.buf - dt); if (q.y > g.h + 40){ if (--q.life <= 0) return g.end(`${Math.round(q.d)}m 走った（助け ${q.sv}回）`); q.P = [{ x:-10, w:g.w }]; add(g); q.y = top(g) - S - 60; q.vy = 0; q.jd = false; q.air = 9; } },
        draw(c, g){ q.P.forEach((p) => { box(c, p.x, top(g), p.w, 60, LOW); box(c, p.x, top(g), p.w, 4, '#7f9a38'); }); man(c, g.w * .28, q.y, 18, S, !q.on && !q.jd && q.air < .1 && v.c === '1' ? GOLD : HERO); txt(c, `${Math.round(q.d)}m`, 12, 24, FG, 'left', 15); txt(c, '残り ' + q.life, g.w - 12, 24, FG, 'right'); } });
      return g.kill; }),
  D('押す長さで、飛ぶ高さを変える', 'Variable jump height', ['遊べる', '操作'],
    'ボタンを早く離すと、上がる速さを弱めて低く飛びます。<b>離した瞬間に上向きの速さを0.4倍くらいにする</b>だけで作れます。狙った高さに合わせられると、同じ操作のくり返しでも「自分で動かしている」感じが強くなります。',
    'ジャンプを、押している長さで高さが変わるようにして。離した時に上向きの速さを0.4倍にし、上がりきった後の重力は1.4倍にして、落ちる時間を短くする。一番低いジャンプと一番高いジャンプの高さを、マス目の数で教えて。',
    [CV('光る線の高さに合わせて飛ぶ。スペースキーを押す長さで高さが変わる', 240), PAD(['ジャンプ（長押し）']), SG('m', '高さの調整', [['1', 'あり'], ['0', 'なし']]), SAY],
    (el) => { const v = ui(el), S = 24; let q = {}; const gr = (g) => g.h - 26, next = (g) => { q.goal = rnd(92, 170); };
      const g = game(el, { title:'線の高さに合わせて飛ぶ', reset(g){ q = { y:0, vy:0, up:0, max:0, n:0, ok:0, last:[] }; next(g); g.say('光る線に、頭のてっぺんを合わせる。10回で終わり。'); },
        press(k){ if (k === 'a' && q.y === 0 && q.vy === 0){ q.vy = 620; q.max = 0; q.up = 1; } }, release(k){ if (k === 'a' && q.vy > 0 && v.m === '1' && q.up){ q.vy *= .4; q.up = 0; } },
        step(dt, g){ if (q.y > 0 || q.vy > 0){ q.vy -= (q.vy > 0 ? 1250 : 1750) * dt; q.y = Math.max(0, q.y + q.vy * dt); q.max = Math.max(q.max, q.y); if (q.y === 0){ q.vy = 0; q.n++; const d = q.max - q.goal + S, hit = Math.abs(d) < 16; if (hit) q.ok++; q.last.push([q.max, hit]); g.say(hit ? '○ ぴったり。' : d > 0 ? `高すぎた。${v.m === '1' ? 'もう少し早く離す。' : '離しても高さが変わらない。'}` : '低すぎた。もう少し長く押す。'); if (q.n >= 10) return g.end(`10回中 ${q.ok}回 合った`); next(g); } } },
        draw(c, g){ const b = gr(g), x = g.w * .3; box(c, 0, b, g.w, 40, LOW); box(c, 0, b, g.w, 4, '#7f9a38'); line(c, 0, b - q.goal, g.w, b - q.goal, GOLD, 3, [8, 6]); box(c, 0, b - q.goal - 16, g.w, 32, 'rgba(239,187,53,.14)'); man(c, x, b - S - q.y, 20, S, HERO); q.last.slice(-8).forEach(([m, o], i) => { const xx = g.w * .52 + i * (g.w * .44 / 8); box(c, xx, b - m - S, g.w * .04, m + S, o ? HERO : DIM); }); txt(c, `${q.n} / 10　当たり ${q.ok}`, 12, 24, FG, 'left', 14); } });
      return g.kill; }),
  D('当たり判定の大きさを変えて、弾をよける', 'Hitbox vs sprite size', ['遊べる', '判定', '体験'],
    '見た目の大きさと、実際に当たる大きさは別に決められます。<b>やられる判定を見た目の3〜6割にする</b>と、ぎりぎりでよけた気持ちよさが生まれます。白い円が本当の判定です。見た目どおりの大きさだと、理不尽に感じる回数が増えます。',
    '弾よけゲームの当たり判定を、見た目と別に持たせて。自分の判定は半径4px（見た目は14px）、敵の判定は見た目どおり。開発用に、判定の円を重ねて見せるキーを付ける。見た目では重なったのに当たらなかった回数も数えて。',
    [CV('矢印キーで動いて弾をよける', 260), PAD(['left', 'up', 'down', 'right']), SG('z', '判定の大きさ', [['.3', '見た目の3割'], ['.6', '6割'], ['1', '見た目どおり']]), SAY],
    (el) => { const v = ui(el, () => g.paint()), R = 14; let q = {};
      const g = game(el, { title:'弾をよけ続ける', reset(g){ q = { x:g.w / 2, y:g.h * .7, B:[], cd:.4, near:0 }; g.say('はじめは判定3割。慣れたら「見た目どおり」で遊んで、記録をくらべる。'); },
        step(dt, g){ const k = g.K, dx = (k.right ? 1 : 0) - (k.left ? 1 : 0), dy = (k.down ? 1 : 0) - (k.up ? 1 : 0), n = Math.hypot(dx, dy) || 1; q.x = cl(q.x + dx / n * 170 * dt, R, g.w - R); q.y = cl(q.y + dy / n * 170 * dt, R, g.h - R); q.cd -= dt;
          if (q.cd <= 0){ q.cd = Math.max(.1, .42 - g.t * .012); const a = Math.random() * TAU, bx = g.w / 2 + Math.cos(a) * g.w * .62, by = g.h / 2 + Math.sin(a) * g.h * .72, t = Math.atan2(q.y - by, q.x - bx) + rnd(-.35, .35), s = 80 + Math.min(80, g.t * 2.5); q.B.push({ x:bx, y:by, vx:Math.cos(t) * s, vy:Math.sin(t) * s, n:0 }); }
          for (const b of q.B){ b.x += b.vx * dt; b.y += b.vy * dt; const d = Math.hypot(b.x - q.x, b.y - q.y); if (d < R + 5 && !b.n){ b.n = 1; q.near++; } if (d < R * v.z + 5) return g.end(`${g.t.toFixed(1)}秒 よけた`); } q.B = q.B.filter((b) => b.x > -g.w * .3 && b.x < g.w * 1.3 && b.y > -g.h * .4 && b.y < g.h * 1.4); g.say(`見た目では当たっていたのに、助かった弾：${q.near}個`); },
        draw(c, g){ q.B.forEach((b) => dot(c, b.x, b.y, 5, FOE)); man(c, q.x - R, q.y - R, R * 2, R * 2, HERO); dot(c, q.x, q.y, Math.max(3, R * v.z), 'rgba(238,241,246,.78)'); ring(c, q.x, q.y, Math.max(3, R * v.z), BG, 1.5); txt(c, g.t.toFixed(1) + '秒', 12, 24, FG, 'left', 15); } });
      return g.kill; }),
  D('連続攻撃の受け付け時間', 'Combo window & cancel', ['遊べる', '操作'],
    '1発目の途中で次を押すと、2発目につながる仕組みです。<b>受け付ける時間（帯の明るい所）が長いほど、つながりやすく</b>なります。短いと、上手な人だけがつなげられます。早く押しすぎた入力も覚えておくと、連打でもつながります。',
    '3段の連続攻撃を作って。1段の長さは0.42秒、次の入力を受け付けるのは始まりから0.18〜0.5秒、段が進むほど威力を10・15・30に。受け付け時間は定数にまとめ、開発用に帯で見えるようにする。入力が遅れたら1段目に戻して。',
    [CV('スペースキーで攻撃。帯の明るい所で押すとつながる', 220), PAD(['攻撃']), RG('w', '受け付け時間', 80, 400, 20, 240, 'ms'), SAY],
    (el) => { const v = ui(el), DMG = [10, 15, 30], L = .42; let q = {};
      const hit = (n, g) => { q.n = n; q.s = 0; q.next = false; q.dmg += DMG[n]; q.sh = .16; q.best = Math.max(q.best, n + 1); g.say(['1段目。明るい所で、もう一度押す。', '2段目につながった。', '3段目まで決まった。'][n]); };
      const g = game(el, { title:'15秒で、どれだけ与えられるか', reset(g){ q = { n:-1, s:9, next:false, dmg:0, sh:0, best:0, m:'' }; g.say('帯の明るい所が、次の攻撃を受け付ける時間。'); },
        press(k, g){ if (k !== 'a') return; if (q.n < 0 || q.n === 2 && q.s > L) return hit(0, g); if (q.n === 2) return; if (q.s < .18){ g.say('早すぎた。前の攻撃がまだ途中。'); return; } if (q.s <= .18 + v.w / 1000) q.next = true; },
        step(dt, g){ q.s += dt; q.sh = Math.max(0, q.sh - dt); if (q.next && q.s >= Math.min(L, .3)) hit(q.n + 1, g); else if (q.n >= 0 && q.s > Math.max(L, .18 + v.w / 1000)) { if (q.n < 2) g.say('間があいて、1段目に戻った。'); q.n = -1; } if (g.t >= 15) g.end(`合計 ${q.dmg} ダメージ`); },
        draw(c, g){ const b = g.h - 70, ex = g.w * .66 + Math.sin(q.sh * 90) * q.sh * 40, act = q.n >= 0 && q.s < .16; box(c, 0, b, g.w, 3, DIM); man(c, g.w * .3 + (act ? 16 : 0), b - 34, 28, 34, HERO); if (act){ c.save(); c.strokeStyle = GOLD; c.lineWidth = 5 + q.n * 3; c.beginPath(); c.arc(g.w * .3 + 40, b - 18, 26 + q.n * 7, -1.1, 1.1); c.stroke(); c.restore(); } man(c, ex, b - 40, 32, 40, q.sh > .08 ? FG : FOE); const x0 = 14, ww = g.w - 28, T = .7; box(c, x0, g.h - 40, ww, 14, LOW); box(c, x0 + ww * .18 / T, g.h - 40, ww * v.w / 1000 / T, 14, HERO); if (q.n >= 0 && q.s < T) box(c, x0 + ww * q.s / T - 2, g.h - 46, 4, 26, FG); txt(c, '攻撃の始まり', x0, g.h - 10, SKY, 'left', 12); txt(c, '0.7秒', g.w - 14, g.h - 10, SKY, 'right', 12); txt(c, `ダメージ ${q.dmg}`, 12, 24, FG, 'left', 15); txt(c, `残り ${Math.max(0, 15 - g.t).toFixed(0)}秒`, g.w - 12, 24, FG, 'right'); } });
      return g.kill; }),
  D('リズムの判定の幅と、ずれの直し', 'Timing windows & calibration', ['遊べる', '判定'],
    '「ぴったり」と認める時間の幅で、難しさが決まります。端末やイヤホンによって音と絵が遅れるので、<b>自分のずれを測って差し引く調整</b>が必ず要ります。遊んだあとに出る平均のずれを、そのまま調整のつまみに入れてみてください。',
    'リズムゲームの判定を作って。ぴったり±45ミリ秒、良い±90、できた±135、それより外は失敗。1回ごとに早い・遅いも出す。曲の時刻は AudioContext の currentTime から計算し、最初にタップ10回で平均のずれを測って保存する調整画面も付けて。',
    [CV('光る輪に重なった時にスペースキーを押す', 200), PAD(['たたく']), RG('w', 'ぴったりの幅', 20, 90, 5, 45, 'pm'), RG('o', 'ずれの調整', -150, 150, 5, 0, 'sg'), SAY],
    (el) => { const v = ui(el), N = 20; let q = {};
      const g = game(el, { title:'輪に重なったら、たたく', reset(g){ q = { L:Array.from({ length:N }, (_, i) => ({ t:1.4 + i * .62 + (i % 4 === 3 ? .31 : 0), d:0 })), D:[], n:[0, 0, 0, 0], m:'', mt:0 }; g.say('20個の印が流れてくる。早い・遅いも出る。'); },
        press(k, g){ if (k !== 'a') return; const t = g.t - v.o / 1000, c = q.L.filter((n) => !n.d).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0]; if (!c) return; const ms = (t - c.t) * 1000, a = Math.abs(ms); if (a > v.w * 3) return; c.d = 1; const r = a <= v.w ? 0 : a <= v.w * 2 ? 1 : 2; q.n[r]++; q.D.push((g.t - c.t) * 1000); q.m = ['ぴったり', '良い', 'できた'][r] + (r ? (ms < 0 ? '（早い）' : '（遅い）') : ''); q.mt = .5; q.r = r; },
        step(dt, g){ q.mt -= dt; q.L.forEach((n) => { if (!n.d && g.t - v.o / 1000 - n.t > v.w * 3 / 1000){ n.d = 2; q.n[3]++; q.m = '見のがし'; q.r = 3; q.mt = .5; } }); if (g.t > q.L[N - 1].t + 1){ const av = q.D.length ? Math.round(q.D.reduce((a, b) => a + b, 0) / q.D.length) : 0; g.end(`ぴったり ${q.n[0]}　良い ${q.n[1]}　失敗 ${q.n[3]}`); g.say(q.D.length ? `平均のずれは${av > 0 ? '+' : ''}${av}ミリ秒（${Math.abs(av) < 10 ? 'ほとんど無い' : av > 0 ? '遅め' : '早め'}）。「ずれの調整」を${cl(Math.round(av / 5) * 5, -150, 150)}にして、もう一度。` : '1つも合わなかった。輪に重なった時に押す。'); } },
        draw(c, g){ const x = 58, y = g.h / 2 + 6, sp = Math.min(230, g.w * .5); line(c, 0, y, g.w, y, DIM, 3); const ww = v.w / 1000 * sp; box(c, x - ww * 2, y - 34, ww * 4, 68, 'rgba(147,201,232,.16)'); box(c, x - ww, y - 34, ww * 2, 68, 'rgba(169,207,75,.36)'); ring(c, x, y, 20, FG, 3); q.L.forEach((n) => { if (n.d) return; const nx = x + (n.t - g.t) * sp; if (nx > -20 && nx < g.w + 20) dot(c, nx, y, 13, GOLD); }); if (q.mt > 0) txt(c, q.m, g.w / 2, 32, [HERO, SKY, GOLD, '#ffb3a3'][q.r], 'center', 18); txt(c, '緑の帯＝ぴったり', 12, g.h - 12, FG, 'left', 12); } });
      return g.kill; }),
  D('スティックの遊び（デッドゾーン）', 'Gamepad dead zone', ['操作', '体験'],
    'スティックは、指を離しても真ん中に戻りきらない物があります。そのまま使うと、触っていないのに動き続けます。<b>真ん中近くの入力を無視する範囲</b>がデッドゾーンです。外側を0〜1に伸ばし直すと、動き始めがなめらかになります。パッドをつなげば、本物でも試せます。',
    'ゲームパッドのスティック入力を整える関数を作って。デッドゾーンは15%、丸い範囲で判定し、外側は0〜1に伸ばし直して、最後に1.5乗して小さな動きを細かくする。設定で0〜40%に変えられ、今の生の値と直した値を円で見せて。',
    [CV('矢印キーか、左の円の中を指で動かす', 220), PAD(['left', 'up', 'down', 'right']), RG('d', 'デッドゾーン', 0, 40, 5, 0, 'pct'), SG('m', '外側の値', [['1', '0から伸ばし直す'], ['0', 'そのまま']]), SAY],
    (el) => { const v = ui(el, () => g.paint()); let q = {}, drag = null; const DR = [.07, -.05]; const fix = (x, y) => { const m = Math.min(1, Math.hypot(x, y)), d = v.d / 100; if (m <= d || m === 0) return [0, 0]; const k = v.m === '1' ? (m - d) / (1 - d) : m; return [x / Math.hypot(x, y) * k, y / Math.hypot(x, y) * k]; };
      const g = game(el, { title:'古いスティックで船を動かす', reset(g){ q = { x:0, y:0, sx:g.w * .74, sy:g.h / 2, idle:0 }; g.say('指を離しても、船が右上へ流れていく。デッドゾーンを15%にすると止まる。'); },
        step(dt, g){ let tx = (g.K.right ? 1 : 0) - (g.K.left ? 1 : 0), ty = (g.K.down ? 1 : 0) - (g.K.up ? 1 : 0); if (drag) [tx, ty] = drag; const p = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null; if (p && Math.hypot(p.axes[0], p.axes[1]) > .1){ tx = p.axes[0]; ty = p.axes[1]; } const n = Math.max(1, Math.hypot(tx, ty)); q.x += (tx / n + DR[0] - q.x) * Math.min(1, dt * 14); q.y += (ty / n + DR[1] - q.y) * Math.min(1, dt * 14); const [ox, oy] = fix(q.x, q.y), a = g.w * .5 + 14, b = g.w - 14; q.sx += ox * 130 * dt; q.sy += oy * 130 * dt; if (q.sx < a) q.sx = b; if (q.sx > b) q.sx = a; if (q.sy < 14) q.sy = g.h - 14; if (q.sy > g.h - 14) q.sy = 14; },
        draw(c, g){ const r = Math.min(g.w * .2, g.h * .34), cx = g.w * .25, cy = g.h / 2 + 6, [ox, oy] = fix(q.x, q.y); dot(c, cx, cy, r, LOW); if (v.d) dot(c, cx, cy, r * v.d / 100, 'rgba(242,100,74,.5)'); ring(c, cx, cy, r, DIM, 2); dot(c, cx + q.x * r, cy + q.y * r, 9, FG); ring(c, cx + ox * r, cy + oy * r, 13, HERO, 3); txt(c, '白＝生の値　緑＝直した値', 10, 20, FG, 'left', 12); line(c, g.w / 2, 0, g.w / 2, g.h, DIM, 2); c.save(); c.translate(q.sx, q.sy); c.rotate(Math.hypot(ox, oy) > .01 ? Math.atan2(oy, ox) : -.6); c.fillStyle = HERO; c.beginPath(); c.moveTo(14, 0); c.lineTo(-10, -9); c.lineTo(-5, 0); c.lineTo(-10, 9); c.closePath(); c.fill(); c.restore(); txt(c, `速さ ${Math.round(Math.hypot(ox, oy) * 100)}%`, g.w - 10, g.h - 10, FG, 'right', 12.5); } });
      const mv = (e) => { const b = g.cv.getBoundingClientRect(), r = Math.min(g.w * .2, g.h * .34), x = (e.clientX - b.left - g.w * .25) / r, y = (e.clientY - b.top - g.h / 2 - 6) / r, n = Math.max(1, Math.hypot(x, y)); drag = [x / n, y / n]; };
      g.cv.style.touchAction = 'none'; g.cv.addEventListener('pointerdown', (e) => { if (!g.on) g.start(); mv(e); try{ g.cv.setPointerCapture(e.pointerId); }catch(x){} }); g.cv.addEventListener('pointermove', (e) => { if (drag) mv(e); }); ['pointerup', 'pointercancel'].forEach((t) => g.cv.addEventListener(t, () => { drag = null; }));
      return g.kill; }, { source:[['MDN：Using the Gamepad API', 'https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API']], checked:DAY }),
  D('壁で視線がさえぎられる見張り', 'Line of sight (raycast)', ['遊べる', '敵'],
    '見張りの視野は扇形ですが、<b>壁の向こうは見えない</b>ようにしないと理不尽です。見張りから細い線を何本も飛ばし、壁に当たった所で止めると、見える範囲の形になります。見つかるまでに0.5秒の余裕を置くと、かくれる遊びになります。',
    '見下ろし型のかくれんぼを作って。見張りは決まった道を回り、視野は前方60度・4マス。壁にさえぎられた所は見えない（線を飛ばして判定）。見つかるゲージは0.5秒でいっぱいになり、かくれると減る。見える範囲を薄い黄色で塗って。',
    [CV('矢印キーで動き、見つからずに旗へ行く', 230), PAD(['left', 'up', 'down', 'right']), SG('b', '壁の扱い', [['1', 'さえぎる'], ['0', 'すける（悪い例）']]), SAY],
    (el) => { const M = ['............', '..##....#...', '..##....#...', '......#.#.##', '.##...#.....', '.##...#..##.', '............'], v = ui(el, () => g.paint()); let q = {}; const wall = (x, y) => x < 0 || y < 0 || x >= 12 || y >= 7 || M[Math.floor(y)][Math.floor(x)] === '#';
      const far = (e, a) => { let d = 0; while (d < 4){ d += .08; if (v.b === '1' && wall(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d)) break; } return d; };
      const sees = (e) => { const dx = q.x - e.x, dy = q.y - e.y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), df = Math.atan2(Math.sin(a - e.a), Math.cos(a - e.a)); return d < 4 && Math.abs(df) < .52 && far(e, a) >= d - .1; };
      const g = game(el, { title:'見つからずに旗へ', reset(g){ q = { x:.5, y:6.5, al:0, lv:(q.next || 1), E:[{ P:[[5.5, .5], [5.5, 6.5]], i:0, x:5.5, y:3.5, a:-1.57 }, { P:[[9.5, .5], [9.5, 2.5], [11.5, 2.5], [11.5, .5]], i:1, x:9.5, y:.5, a:1.57 }] }; g.say('左下から、右上の旗へ。壁のかげにかくれながら進む。'); },
        step(dt, g){ const k = g.K, dx = (k.right ? 1 : 0) - (k.left ? 1 : 0), dy = (k.down ? 1 : 0) - (k.up ? 1 : 0), n = Math.hypot(dx, dy) || 1, s = 2.7 * dt, r = .27, ok = (x, y) => ![[-r, -r], [r, -r], [-r, r], [r, r]].some(([a, b]) => wall(x + a, y + b)); if (ok(q.x + dx / n * s, q.y)) q.x += dx / n * s; if (ok(q.x, q.y + dy / n * s)) q.y += dy / n * s;
          q.E.forEach((e) => { const [tx, ty] = e.P[e.i], ex = tx - e.x, ey = ty - e.y, d = Math.hypot(ex, ey), ta = Math.atan2(ey, ex), df = Math.atan2(Math.sin(ta - e.a), Math.cos(ta - e.a)); if (Math.abs(df) > .06) e.a += Math.sign(df) * Math.min(Math.abs(df), dt * 3.4); else { const m = Math.min(d, (1 + q.lv * .15) * dt); e.x += Math.cos(ta) * m; e.y += Math.sin(ta) * m; } if (d < .06) e.i = (e.i + 1) % e.P.length; });
          q.al = cl(q.al + (q.E.some(sees) ? dt / .5 : -dt), 0, 1); if (q.al >= 1){ q.next = 1; return g.end('見つかった！'); } if (Math.hypot(q.x - 11.5, q.y - .5) < .5){ q.next = Math.min(6, q.lv + 1); g.end('着いた！ 次は見張りが速くなる'); } },
        draw(c, g){ const s = Math.min(g.w / 12, g.h / 7), ox = (g.w - s * 12) / 2, oy = (g.h - s * 7) / 2, X = (x) => ox + x * s, Y = (y) => oy + y * s; box(c, ox, oy, s * 12, s * 7, '#1d284e'); q.E.forEach((e) => { c.fillStyle = q.al > 0 ? 'rgba(242,100,74,.4)' : 'rgba(239,187,53,.3)'; c.beginPath(); c.moveTo(X(e.x), Y(e.y)); for (let i = -13; i <= 13; i++){ const a = e.a + i * .04, d = far(e, a); c.lineTo(X(e.x + Math.cos(a) * d), Y(e.y + Math.sin(a) * d)); } c.closePath(); c.fill(); }); M.forEach((r, y) => [...r].forEach((t, x) => { if (t === '#') box(c, X(x), Y(y), s + .5, s + .5, DIM); })); line(c, X(11.4), Y(.15), X(11.4), Y(.9), FG, 2); c.fillStyle = GOLD; c.beginPath(); c.moveTo(X(11.4), Y(.15)); c.lineTo(X(11.9), Y(.32)); c.lineTo(X(11.4), Y(.5)); c.fill(); q.E.forEach((e) => { dot(c, X(e.x), Y(e.y), s * .32, FOE); line(c, X(e.x), Y(e.y), X(e.x + Math.cos(e.a) * .5), Y(e.y + Math.sin(e.a) * .5), FG, 2); }); man(c, X(q.x) - s * .27, Y(q.y) - s * .27, s * .54, s * .54, HERO); if (q.al > 0){ box(c, X(q.x) - 16, Y(q.y) - s * .6 - 4, 32, 5, BG); box(c, X(q.x) - 16, Y(q.y) - s * .6 - 4, 32 * q.al, 5, FOE); } } });
      return g.kill; }),
] });

/* ---------- 止まった盤面（描き直しだけの見本）の土台 ---------- */
function board(el, draw, key){ const cv = $(el, '.nx-game-dev-cv'), { ctx, w, h } = VD.canvas(cv), b = { cv, ctx, w, h, paint(){ box(ctx, 0, 0, w, h, BG); draw(ctx, b); } }; if (key) keys(el, cv, key, () => {}); return b; }

/* ========== メカニクス：盤面とステージ ========== */
NX.add('mech', { before:'ゲームの土台', title:'盤面とステージを作る', layout:'cards lg', note:'マス目・部屋・山札・手番のように、1手ずつ進む遊びの作り方です。', items:[
  D('部屋と通路のダンジョンを自動で作る', 'Rooms and corridors', ['遊べる', '自動生成'],
    '入るたびに形が変わるダンジョンの、基本の作り方です。①重ならない部屋をいくつか置き、②となりの番号の部屋を<b>L字の通路でつなぐ</b>だけで、どの部屋にも必ず行けます。種の数字が同じなら、いつも同じ形になるので、不具合の再現や「今日の迷宮」に使えます。',
    '40×24マスのダンジョンを作る関数 makeDungeon(seed, roomCount) を書いて。部屋は横4〜9・縦3〜6マスで1マス以上はなし、順番にL字の通路でつなぐ。階段は入口から一番遠い部屋に置く。全部の部屋に歩いて行けることを、塗りつぶしの方法で100個の種で確かめて。',
    [CV('矢印キーで歩き、階段をさがす', 250), PAD(['left', 'up', 'down', 'right']), RG('n', '部屋の数', 3, 12, 1, 8, 'room'), SG('f', '霧', [['1', 'あり'], ['0', 'なし（全部見る）']]), SAY],
    (el) => { const v = ui(el, (k) => { if (k === 'n'){ make(); g.paint(); } else g.paint(); }), CW = 40, CH = 24; let q = { fl:1, seed:Math.floor(rnd(1, 9999)) };
      const make = () => { const r = rng(q.seed * 31 + 7), T = Array.from({ length:CH }, () => Array(CW).fill(0)), R = []; for (let i = 0; i < 400 && R.length < v.n; i++){ const a = { w:4 + Math.floor(r() * 6), h:3 + Math.floor(r() * 4) }; a.x = 1 + Math.floor(r() * (CW - a.w - 2)); a.y = 1 + Math.floor(r() * (CH - a.h - 2)); if (R.every((b) => a.x > b.x + b.w || b.x > a.x + a.w || a.y > b.y + b.h || b.y > a.y + a.h)) R.push(a); }
          R.forEach((a) => { for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) T[a.y + y][a.x + x] = 1; }); const C = R.map((a) => [a.x + (a.w >> 1), a.y + (a.h >> 1)]); for (let i = 1; i < C.length; i++){ let [x, y] = C[i - 1]; const [tx, ty] = C[i], hor = r() < .5; const go = (f) => { while (f ? x !== tx : y !== ty){ if (f) x += Math.sign(tx - x); else y += Math.sign(ty - y); if (!T[y][x]) T[y][x] = 2; } }; go(hor); go(!hor); }
          const far = C.slice(1).sort((a, b) => Math.hypot(b[0] - C[0][0], b[1] - C[0][1]) - Math.hypot(a[0] - C[0][0], a[1] - C[0][1]))[0]; Object.assign(q, { T, C, x:C[0][0], y:C[0][1], ex:far[0], ey:far[1], S:new Set(), cd:0, step:0 }); look(); };
      const look = () => { for (let y = -4; y <= 4; y++) for (let x = -5; x <= 5; x++) if (x * x + y * y * 1.5 < 26) q.S.add((q.y + y) * CW + q.x + x); };
      const g = game(el, { title:'階段をさがす', reset(g){ q.fl = 1; q.seed = q.seed % 9999 + 1; make(); g.say(`種の数字 ${q.seed}。部屋の数を変えると、作り直す。`); },
        step(dt, g){ q.cd -= dt; const k = g.K, dx = k.right ? 1 : k.left ? -1 : 0, dy = dx ? 0 : k.down ? 1 : k.up ? -1 : 0; if ((dx || dy) && q.cd <= 0){ q.cd = .11; if (q.T[q.y + dy] && q.T[q.y + dy][q.x + dx]){ q.x += dx; q.y += dy; q.step++; look(); } if (q.x === q.ex && q.y === q.ey){ if (q.fl >= 3) return g.end('3階まで下りた'); q.fl++; q.seed = q.seed % 9999 + 1; make(); g.say(`地下${q.fl}階。種の数字 ${q.seed}。`); } } }, press(k){ q.cd = 0; },
        draw(c, g){ const s = Math.min(g.w / CW, g.h / CH), ox = (g.w - s * CW) / 2, oy = (g.h - s * CH) / 2, on = (x, y) => v.f === '0' || q.S.has(y * CW + x); q.T.forEach((r, y) => r.forEach((t, x) => { if (t && on(x, y)) box(c, ox + x * s, oy + y * s, s - .6, s - .6, t === 1 ? DIM : '#3b4a80'); })); if (on(q.ex, q.ey)) box(c, ox + q.ex * s - 1, oy + q.ey * s - 1, s + 2, s + 2, GOLD); box(c, ox + q.x * s - 1.5, oy + q.y * s - 1.5, s + 3, s + 3, HERO); txt(c, `地下${q.fl}階`, 10, 20, FG, 'left', 13); } });
      return g.kill; }),
  D('つながりを見て絵を選ぶ（オートタイル）', 'Autotiling (bitmask)', ['ステージ', '体験'],
    '草や道のタイルを置くと、<b>となりに同じ物があるか</b>を見て、ふちの絵を自動で選ぶ仕組みです。上1・右2・下4・左8を足した0〜15の番号で、16枚の絵から選びます。人が端の絵を1つずつ選ばなくて済み、ステージ作りがとても速くなります。',
    'タイルマップのオートタイルを作って。上=1・右=2・下=4・左=8 を足した番号（0〜15）で、16枚の画像から選ぶ。1マス変えたら、そのマスと上下左右の4マスだけを計算し直す。番号を重ねて見せる開発用の表示も付けて。',
    [CV('押したマスの草を、置いたり消したりする。矢印キーで選び、スペースキーで置く', 240), '<div class="nx-game-dev-row"><button type="button" class="cl">全部消す</button><button type="button" class="rn">島を作る</button></div>', SG('n', '番号', [['0', 'かくす'], ['1', '見せる']]), SAY],
    (el) => { const v = ui(el, () => b.paint()), NX_ = 10, NY = 6; let T = Array.from({ length:NY }, (_, y) => Array.from({ length:NX_ }, (_, x) => (x > 1 && x < 7 && y > 0 && y < 4) || (y === 3 && x > 5 && x < 9) ? 1 : 0)), cur = [4, 4], drag = null, foc = false;
      const at = (x, y) => T[y] && T[y][x] ? 1 : 0, mask = (x, y) => at(x, y - 1) + at(x + 1, y) * 2 + at(x, y + 1) * 4 + at(x - 1, y) * 8;
      const say = ([x, y]) => { $(el, '.nx-game-dev-say').textContent = at(x, y) ? `このマスの番号は${mask(x, y)}（${[['上', 1], ['右', 2], ['下', 4], ['左', 8]].filter(([, k]) => mask(x, y) & k).map(([t]) => t).join('・') || 'となりに草は無い'}）。` : '水のマス。押すと草になる。'; };
      const b = board(el, (c, b) => { const s = Math.min(b.w / NX_, b.h / NY), ox = (b.w - s * NX_) / 2, oy = (b.h - s * NY) / 2; b.s = s; b.ox = ox; b.oy = oy; box(c, ox, oy, s * NX_, s * NY, '#2c5f8a'); for (let y = 0; y < NY; y++) for (let x = 0; x < NX_; x++){ const X = ox + x * s, Y = oy + y * s; if (!at(x, y)){ line(c, X + s * .3, Y + s * .5, X + s * .6, Y + s * .5, 'rgba(238,241,246,.2)', 2); continue; } const m = mask(x, y), e = s * .16, r = s * .3; box(c, X, Y, s + .5, s + .5, '#7f9a38'); const sand = '#e2c98a'; if (!(m & 1)) box(c, X, Y, s, e, sand); if (!(m & 2)) box(c, X + s - e, Y, e, s, sand); if (!(m & 4)) box(c, X, Y + s - e, s, e, sand); if (!(m & 8)) box(c, X, Y, e, s, sand); [[1, 8, 0, 0], [1, 2, 1, 0], [4, 2, 1, 1], [4, 8, 0, 1]].forEach(([p, q, cx, cy]) => { if (m & p || m & q) return; const x0 = X + cx * s, y0 = Y + cy * s, dx = cx ? -1 : 1, dy = cy ? -1 : 1; c.fillStyle = '#2c5f8a'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + dx * r, y0); c.quadraticCurveTo(x0, y0, x0, y0 + dy * r); c.closePath(); c.fill(); }); if (v.n === '1') txt(c, String(m), X + s / 2, Y + s / 2 + 5, '#17203f', 'center', Math.max(12, s * .36)); } if (foc){ c.strokeStyle = FG; c.lineWidth = 3; c.strokeRect(ox + cur[0] * s + 1.5, oy + cur[1] * s + 1.5, s - 3, s - 3); } },
        (k) => { foc = true; if (k === 'a') T[cur[1]][cur[0]] ^= 1; else { cur = [cl(cur[0] + (k === 'right') - (k === 'left'), 0, NX_ - 1), cl(cur[1] + (k === 'down') - (k === 'up'), 0, NY - 1)]; } say(cur); b.paint(); });
      const cell = (e) => { const r = b.cv.getBoundingClientRect(); return [Math.floor((e.clientX - r.left - b.ox) / b.s), Math.floor((e.clientY - r.top - b.oy) / b.s)]; };
      b.cv.addEventListener('pointerdown', (e) => { const [x, y] = cell(e); if (!T[y] || T[y][x] == null) return; foc = false; drag = T[y][x] ? 0 : 1; T[y][x] = drag; cur = [x, y]; say(cur); b.paint(); }); b.cv.addEventListener('pointermove', (e) => { if (drag == null || !e.buttons){ drag = null; return; } const [x, y] = cell(e); if (T[y] && T[y][x] != null && T[y][x] !== drag){ T[y][x] = drag; cur = [x, y]; say(cur); b.paint(); } }); b.cv.addEventListener('pointerup', () => { drag = null; });
      $(el, '.cl').onclick = () => { T = T.map((r) => r.map(() => 0)); say(cur); b.paint(); }; $(el, '.rn').onclick = () => { const cx = rnd(3, 6.5), cy = rnd(2, 3.5); T = T.map((r, y) => r.map((_, x) => Math.hypot((x - cx) * .8, y - cy) + Math.random() * 1.1 < 2.7 ? 1 : 0)); say(cur); b.paint(); }; b.paint(); say(cur); return () => { drag = null; }; }, calm),
  D('1手戻せる、箱を押すパズル', 'Undo stack', ['遊べる', 'パズル'],
    '動く前の盤面を<b>積み重ねて取っておく</b>と、何手でも元に戻せます。まちがえても最初からやり直さなくてよいので、考えることに集中できます。箱が角に入って動かせなくなっても、1手戻せば続きができます。1手分は、箱と自分の場所だけ覚えれば足ります。',
    '箱を押して印の上に運ぶパズルを作って。動く前の「自分の場所と全部の箱の場所」を配列に積み、Zキーと画面のボタンで1手ずつ戻す。はじめからやり直すも1手として積み、戻せるように。手数を出し、全部の箱が乗ったらクリア。',
    [CV('矢印キーで動き、箱を2つとも丸い印に運ぶ', 250), '<div class="nx-game-dev-row"><button type="button" data-key="left" aria-label="左">←</button><button type="button" data-key="up" aria-label="上">↑</button><button type="button" data-key="down" aria-label="下">↓</button><button type="button" data-key="right" aria-label="右">→</button><button type="button" class="un wide">1手戻す</button><button type="button" class="re">はじめから</button></div>', SAY],
    (el) => { const M = ['########', '#...#..#', '#.$..o.#', '#..@#..#', '#.o.$..#', '#......#', '########']; let st = null, H = []; const init = () => { const B = []; let P; M.forEach((r, y) => [...r].forEach((c, x) => { if (c === '$') B.push([x, y]); if (c === '@') P = [x, y]; })); return { P, B, n:0 }; }; const G = []; M.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'o') G.push([x, y]); })); st = init();
      const on = (B, x, y) => B.findIndex((q) => q[0] === x && q[1] === y), done = () => G.every(([x, y]) => on(st.B, x, y) >= 0), wall = (x, y) => M[y][x] === '#', copy = (s) => ({ P:[...s.P], B:s.B.map((q) => [...q]), n:s.n });
      const say = () => { $(el, '.nx-game-dev-say').textContent = done() ? `できた！ ${st.n}手。次は、もっと少ない手数をねらう。` : `${st.n}手。戻せる手：${H.length}。` + (st.B.some(([x, y]) => on(G, x, y) < 0 && (wall(x - 1, y) || wall(x + 1, y)) && (wall(x, y - 1) || wall(x, y + 1))) ? '箱が角に入った。戻すと取り出せる。' : ''); $(el, '.un').disabled = !H.length; };
      const go = (k) => { const dx = (k === 'right') - (k === 'left'), dy = (k === 'down') - (k === 'up'); if ((!dx && !dy) || done()) return; const x = st.P[0] + dx, y = st.P[1] + dy; if (wall(x, y)) return; const i = on(st.B, x, y); if (i >= 0 && (wall(x + dx, y + dy) || on(st.B, x + dx, y + dy) >= 0)) return; H.push(copy(st)); if (i >= 0) st.B[i] = [x + dx, y + dy]; st.P = [x, y]; st.n++; say(); b.paint(); };
      const b = board(el, (c, b) => { const s = Math.min(b.w / 8, b.h / 7), ox = (b.w - s * 8) / 2, oy = (b.h - s * 7) / 2; M.forEach((r, y) => [...r].forEach((t, x) => { box(c, ox + x * s, oy + y * s, s + .5, s + .5, t === '#' ? DIM : (x + y) % 2 ? '#1d284e' : '#212d57'); })); G.forEach(([x, y]) => ring(c, ox + (x + .5) * s, oy + (y + .5) * s, s * .24, GOLD, 3)); st.B.forEach(([x, y]) => { const ok = on(G, x, y) >= 0; box(c, ox + x * s + s * .1, oy + y * s + s * .1, s * .8, s * .8, ok ? HERO : '#c98a4b'); line(c, ox + (x + .22) * s, oy + (y + .22) * s, ox + (x + .78) * s, oy + (y + .78) * s, BG, 2); line(c, ox + (x + .78) * s, oy + (y + .22) * s, ox + (x + .22) * s, oy + (y + .78) * s, BG, 2); }); man(c, ox + (st.P[0] + .2) * s, oy + (st.P[1] + .15) * s, s * .6, s * .7, SKY); }, go);
      const undo = () => { if (H.length){ st = H.pop(); say(); b.paint(); } }; $(el, '.un').onclick = undo; b.cv.addEventListener('keydown', (e) => { if (/^[zu]$/i.test(e.key)){ e.preventDefault(); undo(); } }); $(el, '.re').onclick = () => { H.push(copy(st)); st = init(); say(); b.paint(); }; b.paint(); say(); return () => { H = []; }; }, calm),
  D('山札を引いて、捨て札を切り直す', 'Deck, hand, discard', ['遊べる', 'カード'],
    'カードゲームは「山札・手札・捨て札」の3つの箱を札が回る仕組みです。<b>山札が空になったら捨て札を切り直す</b>ので、強い札も必ずまた来ます。札を足すほど、狙った札が来る割合は下がります。10枚の山に1枚足して、出方の変化を見てください。',
    'カードゲームの山札を作って。draw・hand・discard の3つの配列で持ち、5枚引く時に足りなければ捨て札を切り直して山札にする。切り方は、後ろから順に入れ替えるフィッシャー・イェーツ。残りの枚数と、次の1枚で「特別」が出る割合を画面に出して。',
    ['<div class="nx-game-dev-hand" aria-live="polite"></div>', '<div class="nx-game-dev-row"><button type="button" class="go">捨てて5枚引く</button><button type="button" class="ad">攻撃の札を1枚足す</button><button type="button" class="sp">特別な札を1枚足す</button><button type="button" class="re">はじめから</button></div>', SAY],
    (el) => { let d, h, t, turn, note; const sh = (a) => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      const show = () => { const P = { 攻:['攻撃', '✕'], 守:['守り', '□'], 特:['特別', '★'] }; $(el, '.nx-game-dev-hand').innerHTML = h.map((c) => `<b class="${c === '特' ? 'sp' : ''}"><i>${P[c][1]}</i>${P[c][0]}</b>`).join(''); const s = d.filter((c) => c === '特').length, all = [d, h, t].flat(); $(el, '.nx-game-dev-say').textContent = `${turn}回目。${note}山札 ${d.length}枚・捨て札 ${t.length}枚（全部で${all.length}枚）。` + (d.length ? `次の1枚が「特別」の割合は${Math.round(s / d.length * 100)}%。` : '山札は空。次に引く時、捨て札を切り直す。'); };
      const draw = () => { t.push(...h); h = []; note = ''; turn++; for (let i = 0; i < 5; i++){ if (!d.length){ d = sh(t); t = []; note = '捨て札を切り直した。'; } if (d.length) h.push(d.pop()); } show(); };
      const init = () => { d = sh([...'攻攻攻攻攻守守守守特']); h = []; t = []; turn = 0; draw(); };
      $(el, '.go').onclick = draw; $(el, '.ad').onclick = () => { t.push('攻'); note = '攻撃を捨て札に足した。'; show(); }; $(el, '.sp').onclick = () => { t.push('特'); note = '特別を捨て札に足した。'; show(); }; $(el, '.re').onclick = init; init(); }, calm),
  D('先を読む相手と、三目並べ', 'Minimax opponent', ['遊べる', 'AI'],
    '自分の手と相手の手を交互に、終わりまで全部ためして、<b>一番悪くない手を選ぶ</b>のがミニマックスです。三目並べなら、負けない相手が作れます。強すぎる相手はつまらないので、読む深さを変えて「弱い・ふつう・強い」にします。見本は、調べた盤面の数も出します。',
    '三目並べの相手を作って。強さは3段階：弱い＝でたらめ、ふつう＝1手で勝てる・防げる時だけ考える、強い＝ミニマックスで最後まで読む。強い時も、同じ点の手からはランダムに選ぶ。考えている間に画面が止まらないようにし、0.3秒待ってから打って。',
    [SG('l', '強さ', [['0', '弱い'], ['1', 'ふつう'], ['2', '強い']], 1), '<div class="nx-game-dev-b3" role="group" aria-label="盤面"></div>', '<div class="nx-game-dev-row"><button type="button" class="re">もう一度</button></div>', SAY],
    (el) => { let B, end, cnt, tm = 0; const L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], win = (b) => { for (const [x, y, z] of L) if (b[x] && b[x] === b[y] && b[x] === b[z]) return b[x]; return b.every(Boolean) ? '−' : ''; }, free = (b) => b.map((c, i) => c ? -1 : i).filter((i) => i >= 0);
      const mm = (b, me, dp) => { cnt++; const w = win(b); if (w) return w === '✕' ? 10 - dp : w === '○' ? dp - 10 : 0; const S = free(b).map((i) => { b[i] = me; const s = mm(b, me === '✕' ? '○' : '✕', dp + 1); b[i] = ''; return s; }); return me === '✕' ? Math.max(...S) : Math.min(...S); };
      const v = ui(el, () => init()), bx = $(el, '.nx-game-dev-b3'), say = (t) => { $(el, '.nx-game-dev-say').textContent = t; }; bx.innerHTML = Array.from({ length:9 }, () => '<button type="button"></button>').join('');
      const show = () => $$(bx, 'button').forEach((b, i) => { b.textContent = B[i]; b.disabled = !!B[i] || end || !!tm; b.setAttribute('aria-label', `${Math.floor(i / 3) + 1}段目の${i % 3 + 1}番目：${B[i] || '空き'}`); });
      const fin = () => { const w = win(B); if (!w) return false; end = true; say({ '○':'あなたの勝ち。', '✕':'相手の勝ち。', '−':'引き分け。' }[w] + (v.l === '2' ? ' 強い相手には、引き分けまで持ちこめれば上出来。' : '')); return true; };
      const cpu = () => { tm = 0; cnt = 0; const f = free(B); let m = pick(f); if (v.l === '1'){ const t = (c) => f.find((i) => { B[i] = c; const w = win(B) === c; B[i] = ''; return w; }); const a = t('✕'), d = t('○'); m = a ?? d ?? m; } if (v.l === '2'){ const S = f.map((i) => { B[i] = '✕'; const s = mm(B, '○', 1); B[i] = ''; return s; }), mx = Math.max(...S); m = pick(f.filter((_, i) => S[i] === mx)); } B[m] = '✕'; if (!fin()) say(v.l === '2' ? `${cnt.toLocaleString('ja-JP')}通りの盤面を調べて決めた。あなたの番。` : 'あなたの番。'); show(); };
      $$(bx, 'button').forEach((b, i) => { b.onclick = () => { if (B[i] || end || tm) return; B[i] = '○'; if (!fin()){ say('相手が考えている。'); tm = setTimeout(cpu, 350); } show(); }; }); const init = () => { clearTimeout(tm); tm = 0; B = Array(9).fill(''); end = false; say('あなたは○。好きな所から。'); show(); }; $(el, '.re').onclick = init; init(); return () => clearTimeout(tm); }, calm),
] });

/* ========== ゲームデザイン：数字で決める ========== */
NX.add('design', { before:'画面・システム', title:'数字で決める、遊びごたえ', layout:'cards lg', note:'難しさ・成長・当たりやすさは、数字で決まります。グラフを見ながら決めると、AIへの頼み方も具体的になります。', items:[
  D('難しさを自動で合わせる', 'Dynamic difficulty adjustment', ['遊べる', '難しさ'],
    '成功が続けば少し難しく、失敗したら少しやさしくする仕組みです。見本は、<b>成功が3回に2回くらい</b>に落ち着く数字にしています。上手な人にも、初めての人にも、近い手ごたえになります。気づかれると手加減に感じるので、変える量は1回に1〜2割までに。順位を競う遊びには向きません。',
    'タイミングゲームに、難しさの自動調整を入れて。成功したら当たりの幅を0.9倍、失敗したら1.25倍。幅は20〜160pxの間に収める。設定で「自動・固定」を選べるようにし、直近10回の成功率と幅の変化をグラフで見られる開発用画面を作って。',
    [CV('印が明るい所に来たらスペースキー', 210), PAD(['止める']), SG('a', '難しさ', [['1', '自動で合わせる'], ['0', '固定']]), SAY],
    (el) => { const v = ui(el), N = 16; let q = {}; const g = game(el, { title:'明るい所で止める', reset(g){ q = { zw:g.w * .22, zx:g.w * .5, x:0, d:1, n:0, ok:0, H:[], fl:0, sp:g.w * .8 }; g.say('16回で終わり。下のグラフは、当たりの幅の変化。'); },
        press(k, g){ if (k !== 'a') return; const hit = Math.abs(q.x - q.zx) < q.zw / 2; q.n++; if (hit) q.ok++; q.H.push([q.zw, hit]); q.fl = hit ? 1 : -1; q.ft = .25; if (v.a === '1') q.zw = cl(q.zw * (hit ? .88 : 1.25), 14, g.w * .5); q.zx = rnd(q.zw / 2 + 8, g.w - q.zw / 2 - 8); g.say(`${q.n}回中 ${q.ok}回 成功（${Math.round(q.ok / q.n * 100)}%）。`); if (q.n >= N) g.end(`成功 ${Math.round(q.ok / N * 100)}%`); },
        step(dt, g){ q.x += q.d * q.sp * dt; if (q.x > g.w){ q.x = g.w; q.d = -1; } if (q.x < 0){ q.x = 0; q.d = 1; } q.ft = Math.max(0, (q.ft || 0) - dt); },
        draw(c, g){ box(c, 0, 48, g.w, 34, LOW); box(c, q.zx - q.zw / 2, 48, q.zw, 34, q.ft > 0 ? (q.fl > 0 ? HERO : FOE) : GOLD); box(c, q.x - 2, 40, 4, 50, FG); txt(c, `${q.n} / ${N}`, 12, 26, FG, 'left', 14); const b = g.h - 14, hh = 76, st = (g.w - 24) / N; line(c, 12, b, g.w - 12, b, DIM, 2); q.H.forEach(([w, o], i) => box(c, 13 + i * st, b - w / (g.w * .5) * hh, st - 3, w / (g.w * .5) * hh, o ? HERO : FOE)); txt(c, '当たりの幅（緑＝成功、赤＝失敗）', 12, b - hh - 8, FG, 'left', 12); } });
      return g.kill; }),
  D('抽選の「1%」は、何回で当たるか', 'Drop rate & pity', ['確率', '体験', '最重要'],
    '当たりが1%でも、100回引けば必ず当たるわけではありません。<b>100回引いて1度も当たらない人は約37%</b>います。何回目かで必ず当たる「天井」を付けると、とても運の悪い人がいなくなります。割合と天井は、引く前に見える所へ書きます。',
    'アイテムの抽選を作って。当たり1%、90回目までに当たらなければ90回目で必ず当たる。確率の表と、あと何回で必ず当たるかを抽選の画面に出す。10万人分を計算して、当たるまでの回数の「半分の人・10人に1人の運の悪い人」の値を表で見せて。',
    [PIC('当たるまでの回数の広がり', 170), RG('p', '当たりの割合', .5, 10, .5, 1, 'pct'), RG('c', '天井', 0, 200, 10, 0, 'kai'), '<div class="nx-game-dev-row"><button type="button" class="go">10回引く</button><button type="button" class="re">数え直す</button></div>', SAY],
    (el) => { let my = 0, hits = [], ls = 0; const cdf = (n) => v.c && n >= v.c ? 1 : 1 - Math.pow(1 - v.p / 100, n), qn = (x) => { let n = 1; while (cdf(n) < x && n < 5000) n++; return n; };
      const b = board(el, (c, b) => { const mx = Math.max(60, Math.min(700, Math.ceil(qn(.95) * 1.12))), X = (n) => 14 + n / mx * (b.w - 28), Y = (y) => b.h - 26 - y * (b.h - 52); c.beginPath(); c.moveTo(X(0), Y(0)); for (let i = 0; i <= 200; i++) c.lineTo(X(i / 200 * mx), Y(cdf(i / 200 * mx))); c.lineTo(X(mx), Y(0)); c.closePath(); c.fillStyle = 'rgba(169,207,75,.28)'; c.fill(); c.strokeStyle = HERO; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 200; i++) c.lineTo(X(i / 200 * mx), Y(cdf(i / 200 * mx))); c.stroke(); [[.5, '半分の人'], [.9, '9割の人']].forEach(([p, t]) => { const n = qn(p); line(c, X(n), Y(0), X(n), Y(p), GOLD, 2, [4, 4]); txt(c, `${t} ${n}回`, cl(X(n), 60, b.w - 60), Y(p) - 8, FG, 'center', 12); }); if (ls && ls <= mx) dot(c, X(ls), Y(cdf(ls)), 6, FOE); txt(c, '0回', 14, b.h - 8, SKY, 'left', 12); txt(c, `${mx}回`, b.w - 14, b.h - 8, SKY, 'right', 12); });
      const say = () => { $(el, '.nx-game-dev-say').textContent = `100回引いて1度も当たらない人：${v.c && v.c <= 100 ? 0 : Math.round(Math.pow(1 - v.p / 100, 100) * 100)}%。` + (my ? ` あなたは${my}回引いて、当たり${hits.length}回${hits.length ? `（${hits.slice(-4).join('・')}回目${hits.length > 4 ? 'など' : ''}）` : ''}。続けて外れ ${ls}回。` : ' 「10回引く」で、自分の運を試す。'); };
      const v = ui(el, () => { my = ls = 0; hits = []; b.paint(); say(); }); $(el, '.go').onclick = () => { for (let i = 0; i < 10; i++){ my++; ls++; if (Math.random() < v.p / 100 || (v.c && ls >= v.c)){ hits.push(ls); ls = 0; } } b.paint(); say(); }; $(el, '.re').onclick = () => { my = ls = 0; hits = []; b.paint(); say(); }; b.paint(); say(); }, calm),
  D('レベルアップに必要な数の曲線', 'XP curve', ['成長', '計算'],
    '次のレベルまでに必要な経験値の増え方で、成長の速さが決まります。<b>まっすぐ</b>だと後半が早く終わり、<b>倍々</b>だと急に進まなくなります。間を取った「2乗」から始めると調整が楽です。1回の戦いでもらえる数も一緒に増やすのを忘れずに。',
    'レベル1〜50の経験値の表を作って。必要な数は「20×レベルの2乗」、もらえる数は「15×敵のレベル」。同じレベルの敵と戦う時、次のレベルまで何回かかるかも並べる。10回を超える所に印を付け、超えないように直した案も出して。',
    [PIC('レベルごとの、必要な数', 170), SG('f', '増え方', [['1', 'まっすぐ'], ['2', '2乗'], ['r', '倍々']], 1), RG('b', '土台の数', 5, 50, 5, 20, ''), RG('g', '1回でもらえる数', 5, 100, 5, 30, ''), SAY],
    (el) => { const need = (l) => v.f === 'r' ? v.b * Math.pow(1.22, l - 1) : v.b * Math.pow(l, +v.f), b = board(el, (c, b) => { const n = 30, mx = need(n), X = (l) => 12 + (l - 1) * (b.w - 24) / n; for (let l = 1; l <= n; l++){ const hh = need(l) / mx * (b.h - 58); box(c, X(l), b.h - 26 - hh, (b.w - 24) / n - 2, Math.max(1, hh), l % 10 === 0 ? GOLD : HERO); } txt(c, 'レベル1', 12, b.h - 8, SKY, 'left', 12); txt(c, '30', b.w - 12, b.h - 8, SKY, 'right', 12); txt(c, `30で ${Math.round(mx).toLocaleString('ja-JP')}`, b.w - 12, 20, FG, 'right', 13); });
      const say = () => { $(el, '.nx-game-dev-say').textContent = '次のレベルまでの戦い：' + [5, 10, 20, 30].map((l) => `レベル${l}で${Math.ceil(need(l) / v.g).toLocaleString('ja-JP')}回`).join('、') + '。'; }, v = ui(el, () => { b.paint(); say(); }); b.paint(); say(); }, calm),
  D('ダメージの計算式をくらべる', 'Damage formula', ['戦闘', '計算'],
    '同じ攻撃力と守りでも、式で遊びが変わります。<b>引き算</b>は分かりやすい反面、守りが上回ると0になります。<b>割り算</b>（攻撃×100÷(100＋守り)）は0にならず、守りを上げるほど効きが弱くなるので、長く遊ぶゲームで調整しやすい形です。',
    'ターン制バトルのダメージ計算を作って。式は「攻撃力×100÷(100＋守り)」に、0.9〜1.1の乱数と、5%で1.5倍の会心。最低でも1は与える。攻撃10〜200・守り0〜200の表を出し、倒すまでの回数が3〜6回に収まるよう敵の体力を決めて。',
    [PIC('守りを上げた時のダメージ', 170), RG('a', '攻撃力', 10, 200, 5, 60, ''), RG('d', '相手の守り', 0, 200, 5, 40, ''), RG('h', '相手の体力', 50, 1000, 10, 200, ''), SAY],
    (el) => { const F = [['引き算', (a, d) => Math.max(0, a - d), FOE], ['割り算', (a, d) => a * 100 / (100 + d), HERO], ['半分ずつ', (a, d) => Math.max(0, a / 2 - d / 4), SKY]], b = board(el, (c, b) => { const X = (d) => 14 + d / 200 * (b.w - 28), Y = (y) => b.h - 26 - y / v.a * (b.h - 62); line(c, 14, b.h - 26, b.w - 14, b.h - 26, DIM, 2); F.forEach(([n, f, col], i) => { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); for (let d = 0; d <= 200; d += 4) c.lineTo(X(d), Y(f(v.a, d))); c.stroke(); dot(c, X(v.d), Y(f(v.a, v.d)), 6, col); txt(c, n, b.w - 14 - (2 - i) * 74, 20, col, 'right', 13); }); line(c, X(v.d), 30, X(v.d), b.h - 26, FG, 1, [3, 3]); txt(c, '守り 0', 14, b.h - 8, SKY, 'left', 12); txt(c, '200', b.w - 14, b.h - 8, SKY, 'right', 12); });
      const say = () => { $(el, '.nx-game-dev-say').textContent = F.map(([n, f]) => { const x = Math.round(f(v.a, v.d)); return `${n}：${x}（${x > 0 ? Math.ceil(v.h / x) + '回で倒す' : '倒せない'}）`; }).join('　'); }, v = ui(el, () => { b.paint(); say(); }); b.paint(); say(); }, calm),
] });

/* ========== ゲームデザイン：だれでも遊べる ========== */
NX.add('design', { title:'だれでも遊べるようにする', layout:'cards lg', note:'設定を足すと、今まで遊べなかった人も遊べるようになります。全部のゲームに要る物ではなく、難しさの面白さを残しながら選びます。', items:[
  D('設定で遊びやすさを変える', 'Accessibility options', ['遊べる', '設定'],
    '集める物とよける物を<b>色だけで分けると、見分けられない人がいます</b>。「灰色で見る」にして遊ぶと、体験できます。形も変えると、色が見えなくても分かります。速さをゆっくりにできる設定は、手を動かしにくい人にも、小さな子にも役立ちます。',
    'アクションゲームに「遊びやすさ」の設定を付けて。ゲームの速さ50〜100%、画面のゆれのオン・オフ、敵と味方を色と形の両方で分ける、文字の大きさ3段階、長押しを「押すたびに切り替え」に変える。設定は最初の画面から開け、保存されるように。',
    [CV('左右キーで動き、良い物だけを取る', 250), PAD(['left', 'right']), SG('s', '形', [['0', '全部まる'], ['1', '形も変える']]), SG('g', '見え方', [['0', 'ふつう'], ['1', '灰色で見る']]), RG('v', '速さ', 50, 100, 10, 100, 'pct'), SAY],
    (el) => { const v = ui(el, () => g.paint()); let q = {}; const item = (c, o, x, y) => { const col = v.g === '1' ? (o ? '#a6a8ad' : '#9b9da2') : o ? HERO : FOE; if (v.s === '0') return dot(c, x, y, 11, col); c.fillStyle = col; c.beginPath(); if (o){ for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 14; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fill(); } else { line(c, x - 9, y - 9, x + 9, y + 9, col, 7); line(c, x + 9, y - 9, x - 9, y + 9, col, 7); } };
      const g = game(el, { title:'良い物（緑）だけを取る', reset(g){ q = { x:g.w / 2, I:[], cd:.3, n:0, ok:0, bad:0 }; g.say('まずは「ふつう」で、次に「灰色で見る」で遊ぶ。そのあと「形も変える」にする。'); },
        step(dt, g){ dt *= v.v / 100; q.x = cl(q.x + ((g.K.right ? 1 : 0) - (g.K.left ? 1 : 0)) * 260 * dt, 26, g.w - 26); q.cd -= dt; if (q.cd <= 0 && q.n < 24){ q.cd = .62; q.n++; q.I.push({ x:rnd(20, g.w - 20), y:-14, o:Math.random() < .55 }); } q.I = q.I.filter((i) => { i.y += 135 * dt; if (i.y > g.h - 32 && i.y < g.h - 8 && Math.abs(i.x - q.x) < 34){ i.o ? q.ok++ : q.bad++; g.say(`良い物 ${q.ok}個、まちがえて取った物 ${q.bad}個。`); return false; } return i.y < g.h + 16; }); if (q.n >= 24 && !q.I.length) g.end(`良い物 ${q.ok}　まちがい ${q.bad}`); },
        draw(c, g){ if (!q.I.length && !g.on){ item(c, true, g.w * .3, 40); item(c, false, g.w * .7, 40); txt(c, '取る', g.w * .3, 74, FG, 'center', 12.5); txt(c, 'よける', g.w * .7, 74, FG, 'center', 12.5); } q.I.forEach((i) => item(c, i.o, i.x, i.y)); box(c, q.x - 26, g.h - 22, 52, 12, FG); txt(c, `${q.ok}`, 12, 24, FG, 'left', 16); } });
      return g.kill; }, { source:[['Game accessibility guidelines：Basic', 'https://gameaccessibilityguidelines.com/basic/'], ['Xbox Accessibility Guidelines', 'https://learn.microsoft.com/en-us/xbox/accessibility/guidelines']], checked:DAY }),
  D('会話の文字送り', 'Dialogue typewriter', ['会話', '体験'],
    '1文字ずつ出すと、話している感じが出ます。句点で少し止めると自然です。<b>途中で押したら全部出し、もう一度押すと次へ</b>が決まりです。速さは設定で変えられ、「一度に全部」も選べるように。読む速さは人によって大きくちがいます。',
    'ノベルゲームの会話の窓を作って。1秒に30文字、「。」で0.25秒・「、」で0.12秒止まる。出ている途中で押したら全文を出し、出終わってから押すと次へ。速さは「遅い・ふつう・速い・一度に全部」。過去の会話を読み返す画面と、自動で進む設定も付けて。',
    ['<div class="nx-game-dev-talk"><em></em><span aria-hidden="true"></span></div>', '<p class="sr-only" aria-live="polite"></p>', '<div class="nx-game-dev-row"><button type="button" class="go">▶ 話す</button></div>', RG('s', '速さ', 10, 60, 5, 30, 'cps'), SG('a', '出し方', [['1', '1文字ずつ'], ['0', '一度に全部']]), SG('p', '句読点', [['1', '少し止まる'], ['0', '止まらない']])],
    (el) => { const L = [['見習いのハル', 'おはよう。きょうは、灯台の明かりを直す日だね。'], ['灯台守', 'そうだ。油は足りているが、窓がくもっている。先に、そちらを頼めるか。'], ['見習いのハル', 'もちろん。……でも、あの階段、また一段こわれていたよ。']], T = $(el, '.nx-game-dev-talk span'), go = $(el, '.go'); let i = -1, n = 0, tm = 0; const v = ui(el);
      const full = () => { clearTimeout(tm); tm = 0; T.textContent = L[i][1]; go.textContent = i === L.length - 1 ? '▶ はじめから' : '▶ 次へ'; };
      const tick = () => { const s = L[i][1]; n++; T.textContent = s.slice(0, n); if (n >= s.length) return full(); const c = s[n - 1]; tm = setTimeout(tick, 1000 / v.s + (v.p === '1' ? (/[。…]/.test(c) ? 250 : c === '、' ? 120 : 0) : 0)); };
      const show = () => { $(el, '.nx-game-dev-talk em').textContent = L[Math.max(0, i)][0]; }; show(); T.textContent = '（「話す」を押すと始まる）';
      go.onclick = () => { if (tm) return full(); i = (i + 1) % L.length; n = 0; show(); $(el, '.sr-only').textContent = L[i][0] + '：' + L[i][1]; if (v.a === '0') return full(); go.textContent = '▶▶ 全部出す'; tick(); }; return () => clearTimeout(tm); }, calm),
  X('ボタンの割り当てを変えられるように', 'Input remapping', 'どのキー・どのボタンで動くかを、遊ぶ人が選べるようにします。片手で遊ぶ人、左利きの人、別の機器を使う人に欠かせません。<b>コードの中で「スペースキーなら」と書かず、「ジャンプ」という名前で受け取る</b>作りにしておくと、後から足せます。', 'キーの割り当てを変えられる設定画面を作って。操作は「左・右・ジャンプ・攻撃・ポーズ」の名前で管理し、キーボードとゲームパッドを別々に割り当てる。同じキーが重なったら知らせ、「はじめの設定に戻す」も付ける。保存先は localStorage。', [['Game accessibility guidelines：Basic', 'https://gameaccessibilityguidelines.com/basic/']], { code:"const bind = { jump: ['Space', 'KeyZ'], left: ['ArrowLeft', 'KeyA'] };\nconst isDown = (action) => bind[action].some((k) => keys.has(k));", codeLabel:'JavaScript', tags:['最重要'] }),
  X('強い光の点滅をさける', 'Flashing & photosensitivity', '画面全体の点滅は、発作のきっかけになることがあります。WCAG は、<b>1秒に3回を超えて光る物を使わない</b>よう求めています。爆発や必殺技の白い光は、1回だけ光らせて、ゆっくり消します。設定で弱められるようにすると、さらに安心です。', 'ゲームの中の点滅を全部調べて。画面の4分の1より広い範囲で、1秒に3回を超えて明るさが大きく変わる演出を一覧にし、「1回光って0.4秒で消える」形に直して。設定に「光の演出を弱める」を足して。', [['WCAG 2.2 の解説：3回の閃光', 'https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html']], { tags:['注意'] }),
] });

/* ========== 実装パターン ========== */
NX.add('patterns', { title:'対戦・入力・確かめ方', layout:'cards lg', items:[
  D('通信の遅れを、先に動かしてかくす', 'Client-side prediction', ['遊べる', '対戦'],
    '対戦ゲームでは、押した操作がサーバーに届いて返るまで遅れます。返事を待たずに<b>自分の画面だけ先に動かす</b>のが予測です。赤い輪がサーバーの知っている場所。予測を切って遅れを大きくすると、氷の上のように動かしにくくなります。',
    '2人で遊ぶ見下ろし型ゲームに、遅れの対策を入れて。自分は入力してすぐ動かし（予測）、サーバーの返事とずれたら0.1秒かけて直す。相手は0.1秒前の場所を、2つの位置の間をなめらかにつないで見せる。開発用に、遅れを0〜300ミリ秒足せるようにして。',
    [CV('矢印キーで動き、星を8個取る', 240), PAD(['left', 'up', 'down', 'right']), RG('l', '往復の遅れ', 0, 500, 50, 250, 'ms'), SG('p', '予測', [['1', 'あり'], ['0', 'なし']], 1), SAY],
    (el) => { const v = ui(el), rec = {}; let q = {}; const past = (t) => { let a = q.H[0]; for (const x of q.H){ if (x[0] > t) break; a = x; } return a; };
      const g = game(el, { title:'星を8個取る', reset(g){ q = { x:g.w / 2, y:g.h / 2, vx:0, vy:0, H:[[0, g.w / 2, g.h / 2]], n:0, s:[g.w * .2, g.h * .3] }; g.say('はじめは予測なし。取り終わったら「予測あり」でもう一度遊び、時間をくらべる。'); },
        step(dt, g){ const k = g.K, dx = (k.right ? 1 : 0) - (k.left ? 1 : 0), dy = (k.down ? 1 : 0) - (k.up ? 1 : 0), n = Math.hypot(dx, dy) || 1; q.x = cl(q.x + dx / n * 190 * dt, 12, g.w - 12); q.y = cl(q.y + dy / n * 190 * dt, 12, g.h - 12); q.H.push([g.t, q.x, q.y]); while (q.H.length > 2 && q.H[1][0] < g.t - .6) q.H.shift(); const [, sx, sy] = v.p === '1' ? [0, q.x, q.y] : past(g.t - v.l / 1000); if (Math.hypot(sx - q.s[0], sy - q.s[1]) < 20){ q.n++; const R = rng(q.n * 77); q.s = [30 + R() * (g.w - 60), 40 + R() * (g.h - 70)]; if (q.n >= 8){ rec[v.p] = g.t; g.end(`${g.t.toFixed(1)}秒で8個`); g.say(rec[0] && rec[1] ? `予測なし ${rec[0].toFixed(1)}秒、予測あり ${rec[1].toFixed(1)}秒。` : '「予測」を切り替えて、もう一度。'); } } },
        draw(c, g){ for (let i = 1; i < 8; i++) line(c, g.w * i / 8, 0, g.w * i / 8, g.h, LOW, 1); for (let i = 1; i < 5; i++) line(c, 0, g.h * i / 5, g.w, g.h * i / 5, LOW, 1); const [x, y] = q.s; c.fillStyle = GOLD; c.beginPath(); for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 5 : 12; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fill(); const s = past(g.t - v.l / 1000), m = v.p === '1' ? [0, q.x, q.y] : s; ring(c, s[1], s[2], 15, FOE, 2); man(c, m[1] - 10, m[2] - 10, 20, 20, HERO); txt(c, `${q.n} / 8　${g.t.toFixed(1)}秒`, 12, 22, FG, 'left', 14); } });
      return g.kill; }),
  X('パッドは、ボタンを押すまで見えない', 'Gamepad API', 'ブラウザは、つないだパッドを<b>何かボタンが押されるまで知らせない</b>ことがあります。だから「ボタンを押してください」と画面に出します。つながった合図は <code>gamepadconnected</code> で受け、押された状態は <code>navigator.getGamepads()</code> を毎フレーム読んで調べます。', 'ゲームパッドに対応して。最初の画面に「パッドのボタンを押すと使えます」と出し、つながったら表示を変える。毎フレーム getGamepads() で新しい状態を読み、前のフレームとくらべて「押した瞬間」を作る。外れたら自動でポーズして。', [['MDN：Using the Gamepad API', 'https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API']], { code:"const now = navigator.getGamepads()[0]?.buttons[0].pressed;\nif (now && !before) jump();   // 押した瞬間だけ\nbefore = now;", codeLabel:'JavaScript' }),
  X('やられた後の無敵時間', 'Invincibility frames', '1回当たったら、<b>0.8〜1.5秒は続けて当たらない</b>ようにします。無いと、敵に重なった一瞬で体力が全部なくなります。その間は体を半透明にするか、ゆっくり点滅（1秒に3回まで）させて、今は安全だと伝えます。逃げる方向へ少し押し出すと、さらに親切です。', '被弾した後の無敵時間を1.2秒入れて。その間は敵をすり抜け、体は不透明度60%にする（点滅はしない）。当たった方向と反対へ0.15秒押し出す。穴に落ちた時は無敵でもやられる。残り時間が分かる開発用の表示も付けて。'),
  X('開発用メニューを最初に作る', 'Debug menu', '好きな場面へ飛ぶ、無敵にする、速さを変える、当たり判定を見せる。この4つがあるだけで、<b>最初から遊び直さずに確かめられます</b>。最初の週に作り、公開する版では開けないようにします。AIに直しを頼む時も、同じ状態をすぐ再現できます。', 'ゲームに開発用メニューを付けて。F1キーで開き、①ステージを選んで飛ぶ、②無敵、③速さ0.25〜2倍、④当たり判定の表示、⑤乱数の種を入れる、を並べる。URLに ?debug=1 が付いた時だけ動き、公開用に書き出す時は消えるようにして。', null, { tags:['おすすめ'] }),
  X('灰色の箱で先に遊ぶ', 'Greyboxing', '絵を作る前に、<b>四角だけでステージを組んで遊びます</b>。面白くない所は、絵を付けても面白くなりません。ジャンプで届く距離、敵の置き方、道の迷いやすさを先に決め、最後に絵を入れます。直すのに時間がかからないので、何度も試せます。', '横スクロールの最初のステージを、色の付いた四角だけで作って。地形・敵・取る物・ゴールを、2次元の文字の表で書けるようにする。長さは初めての人で60秒くらい。届くジャンプの限界に対して、すき間は7割までにして。'),
  X('1ページの企画書', 'One-page design doc', 'AIに頼む前に、<b>①何をくり返す遊びか、②勝ちと負け、③操作、④1回の長さ、⑤まねしない所</b>を1ページに書きます。これがあると、機能を足すたびに「この遊びに要るか」を確かめられます。長い企画書より、短くて毎回読まれる物が役に立ちます。', 'これから作るゲームの1ページ企画書を、私に質問しながら書いて。聞くのは「10秒の遊び・勝ち負け・操作・1回の長さ・やらない事」の5つだけ。答えがあいまいな時は、具体的な案を3つ出して選ばせて。最後に、最初の3日で作る物の一覧にして。', null, { tags:['まずはこれ'] }),
] });

/* ========== エンジン・ツール：公開と決まり ========== */
NX.add('engine', { title:'公開する所と、お金・決まり', layout:'rows', note:'数字と条件は、2026年12月29日に公式のページで確かめた物です。変わることがあるので、公開の前に出典を開いてください。', items:[
  X('itch.io にブラウザのゲームを置く', 'itch.io HTML5', '<code>index.html</code> を入れた ZIP を上げるだけで、ページの中で遊べる形になります。1つの HTML だけなら、そのまま上げられます。ファイル名の大文字と小文字は区別され、<b>ほかのファイルは「相対パス」で読む</b>必要があります。手元で動いたのに真っ白な時は、ここを見ます。', 'このゲームを itch.io に上げる ZIP にまとめて。index.html を一番上に置き、画像や JS の読み込みを全部「./」から始まる相対パスに直す。大文字・小文字がファイル名と合っているか調べ、上げる前に手元で確かめる手順も書いて。', [['itch.io：Uploading HTML5 games', 'https://itch.io/docs/creators/html5']]),
  X('itch.io に置ける大きさと、取り分', 'itch.io limits & revenue share', 'ブラウザで遊ぶ形は、ZIP を開いた後で<b>ファイル1,000個・合計500MB・1つ200MBまで</b>です。売上のうち itch.io に渡す割合は、自分で決められます。何も変えなければ10%です。', '書き出したゲームのフォルダを調べて。ファイルの数、合計の大きさ、一番大きい5つを出し、1,000個・500MB・1つ200MBを超えていないか確かめる。超えそうなら、画像をまとめる・音を軽い形式にする、のどちらが効くかを数字で見せて。', [['itch.io：Uploading HTML5 games', 'https://itch.io/docs/creators/html5'], ['itch.io：Open revenue sharing', 'https://itch.io/updates/introducing-open-revenue-sharing']]),
  X('Steam に出す時の登録料', 'Steam Direct fee', '1つの作品ごとに <b>100ドル</b> の登録料が要ります。返金はされませんが、作品の調整後の総収益が1,000ドルに達すると、その後の支払いで戻ります。店のページや審査の準備もあるので、完成の直前でなく、早めに手続きの順番を確かめておきます。', 'Steam で公開するまでの予定表を作って。登録・支払い・店のページ・審査・発売日の順に、必要な画像の大きさと文章、待つ日数を並べる。日数や大きさは Steamworks の公式の説明を開いて確かめ、確かめたページの住所も書いて。', [['Steamworks：Steam Direct', 'https://partner.steamgames.com/steamdirect']]),
  X('Steam では、AIで作った中身を申告する', 'Steam AI content disclosure', 'Steam の申し込みには、AI の使い方を書く欄があります。対象は、<b>絵・音・物語・翻訳など、遊ぶ人に届く中身</b>です。作る途中で作った物と、遊んでいる間に作られる物を分けて書きます。コードを書く手助けのような、作業を楽にするための利用は、この欄の中心ではないと説明されています。', 'このゲームで AI を使った所を一覧にして。「絵・音・文章・翻訳・声」に分け、使った道具、人が直した所、遊んでいる間に作られる物があるかを書く。Steam の申し込み欄にそのまま写せる、短い説明文も日本語と英語で作って。', [['Steamworks：Content Survey', 'https://partner.steamgames.com/doc/gettingstarted/contentsurvey?l=english']], { tags:['注意'] }),
  X('App Store の手数料が下がる条件', 'App Store Small Business Program', 'Apple には、小さな開発者の手数料を <b>15%</b> にする仕組みがあります。対象は、新しく始める人と、前の年の収益が全アプリの合計で100万ドル以内の人です。自動では始まらないので、参加の手続きをします。途中で100万ドルを超えると、その後は標準の率に戻ります。', 'iPhone向けゲームの収支の表を作って。売上・手数料15%・税・広告費・素材代を並べ、月に何本売れれば費用をまかなえるかを計算する。手数料の率は1つのセルにまとめ、変わった時にそこだけ直せばよい形にして。', [['Apple：App Store Small Business Program', 'https://developer.apple.com/jp/app-store/small-business-program/']]),
  X('そろえると貰える抽選（コンプガチャ）は禁止', 'Complete gacha ban (Japan)', 'お金を払う抽選で出る物のうち、<b>決まった2種類以上をそろえた人に、別の物をあげる</b>仕組みは「カード合わせ」に当たり、景品表示法の決まりで、金額にかかわらず全面的に禁止されています。オンラインゲームの「コンプガチャ」も、消費者庁の説明で取り上げられています。形が少し違っても、始める前に確かめます。', 'ゲームの中の、お金がからむ仕組みを全部書き出して。抽選・そろえると貰える物・期間限定の売り方を並べ、消費者庁の「カード合わせ」の説明のどの問いに関係するかを横に書く。法律の判断はせず、専門家に聞く質問の一覧にまとめて。', [['消費者庁：「カード合わせ」に関するQ&A', 'https://www.caa.go.jp/policies/policy/representation/fair_labeling/faq/card/']], { tags:['注意','法律'] }),
  X('Unity Personal を使える条件', 'Unity Personal eligibility', '無料の Unity Personal は、<b>直近12か月の売上や集めた資金の合計が20万ドル以下</b>の人・会社が使えます。超えると、試作や社内だけの利用でも Personal は使えません。会社で使う時は、ゲームの売上だけでなく会社全体の金額で見るので、先に規約を確かめます。', 'ゲームエンジンを選ぶ表を作って。Unity・Godot・Phaser について、無料で使える条件、売上が増えた時の費用、書き出せる先、使う言語を並べる。数字は公式の規約を開いて確かめ、確かめた日と住所を書き、分からない所は「要確認」にして。', [['Unity：Editor Software Terms', 'https://unity.com/legal/terms-of-service/software']], { tags:['注意'] }),
  X('Godot は、商用でも無料', 'Godot MIT License', 'Godot は MIT ライセンスで、<b>商用のゲームでも利用料はかかりません</b>。売上に応じた支払いもありません。使ったことが分かるライセンスの文を、クレジット画面などに入れます。2026年12月の新しい安定版は 4.8 です。AIに頼む時は、版の番号を必ず伝えます。', 'Godot 4.8 で2Dアクションの土台を作って。GDScript で、左右の移動・ジャンプ（コヨーテタイム0.1秒）・カメラの追いかけ・コイン・ゴールまで。場面（シーン）の分け方を先に一覧で見せ、クレジット画面に Godot のライセンスの文を入れて。', [['Godot：License', 'https://godotengine.org/license/'], ['Godot：Download', 'https://godotengine.org/download/windows/']]),
  X('Godot 4 の C# は、Web に書き出せない', 'Godot web export & C#', 'ブラウザで遊べる形にしたいなら、<b>Godot 4 では GDScript で作ります</b>。公式の説明では、C# で作った Godot 4 のゲームは、今は Web に書き出せません。途中で気づくと、全部書き直しになります。動かすには WebGL 2.0 が使えるブラウザも必要です。', 'Godot 4 で作るゲームを、ブラウザでも遊べるようにしたい。言語は GDScript に決め、最初の日に「四角が動くだけの版」を Web に書き出して、公開する場所で動くことを確かめる手順を書いて。動かない時に見る所（ブラウザの開発者ツール）も入れて。', [['Godot：Exporting for the Web', 'https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html']], { tags:['よくハマる'] }),
  X('Phaser は 4 が新しい', 'Phaser 3 vs 4', 'Phaser は 4 の系統が続いていて、2026年12月10日に 4.3.0 が出ました。ネットの説明や、AIが覚えているコードは <b>3 の時の物が多い</b>ので、混ざると動かないことがあります。新しく作る時も、続きを作る時も、最初に版の番号を書いて伝えます。', 'このプロジェクトの package.json を見て、Phaser の版を確かめて。4 なら、4 の公式の資料に合わせて書き、3 だけの書き方が混ざっていたら直す。どこが変わるのか分からない時は、推測で書かず、公式の移行の説明を開いて確かめて。', [['Phaser：v4.3.0', 'https://phaser.io/download/release/v4.3.0']], { tags:['よくハマる'] }),
] });
})();

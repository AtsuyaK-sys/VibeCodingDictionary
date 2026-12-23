
/* ================= 1. ハエトリソウ → 二度目で閉じる取り消し =================
   予約票の左右が、1枚ずつの葉。蝶番（まん中）からの向き φ(v) = φ0 + κv を積分して、横の位置 x と手前への出 z を決める。κ が負なら外へ反り、正なら内へくぼむ */
const TRAP = `
<canvas aria-hidden="true"></canvas>
<div class="side">
  <p class="org">山あいの宿　さわらび荘</p>
  <p class="ttl">予約の取り消し</p>
  <dl><div><dt>泊まる日</dt><dd>10月24日（土）</dd></div><div><dt>部屋</dt><dd>ききょうの間・2名</dd></div><div><dt>取り消し料</dt><dd>22日まで 0円</dd></div></dl>
  <p class="msg"></p>
  <button type="button" class="go"></button>
  <button type="button" class="no"></button>
</div>`;
function trap(el){ return app(el, 'trap', '宿の予約を取り消す画面', 'ボタンを2回押すと閉じます。1回だけなら、20秒で元に戻ります。', TRAP, (S) => {
  const cv = $(S.box, 'canvas'), W = cv.clientWidth, H = cv.clientHeight, g = canvas(cv, W, H), small = W < 420, go = $(S.box, '.go'), no = $(S.box, '.no'), GAP = 600, msg = $(S.box, '.msg'), dl = $(S.box, 'dl'), ttl = $(S.box, '.ttl'); S.size(cv);
  const L = Math.min(W * .4, 262), HH = Math.min(H * .74, L * (small ? 1.62 : 1.24)), cx = W / 2, cy = H * (small ? .53 : .53), D = 1100 * L / 262, NT = 13, HOLD = 20, R = L * .5;
  const st = { f0:9, k:-30, prim:0, left:0, state:'open', hair:0, hv:0, jolt:0, tag:0 };   // f0・k は度。prim：1回目を覚えている強さ
  const edge = (y) => { const a = Math.abs(y) - (HH / 2 - R); return a <= 0 ? L : L - R + Math.sqrt(Math.max(0, R * R - a * a)); };   // 高さ y での葉の幅（角は大きな丸み）
  const half = (x) => x < L - R ? HH / 2 : HH / 2 - R + Math.sqrt(Math.max(0, R * R - (x - L + R) ** 2));
  const shape = (q, s) => { q.beginPath(); q.moveTo(0, -HH / 2); q.lineTo(s * (L - R), -HH / 2); q.arc(s * (L - R), -HH / 2 + R, R, -Math.PI / 2, s > 0 ? 0 : Math.PI, s < 0); q.lineTo(s * L, HH / 2 - R); q.arc(s * (L - R), HH / 2 - R, R, s > 0 ? 0 : Math.PI, Math.PI / 2, s < 0); q.lineTo(0, HH / 2); q.closePath(); };
  let tex, tag, sig = '';
  const f = (px) => small ? Math.round(px < 40 ? Math.max(12, px * .62) : px * .46 * Math.min(1, L / 126)) : Math.round(px * L / 262);
  S.refont = () => { sig = ''; tex = [-1, 1].map(s => ({ in:layer(L, HH, (q) => { if (s < 0) q.translate(L, 0); q.translate(0, HH / 2); shape(q, s); q.clip();
      const G = q.createLinearGradient(0, 0, s * L, 0); G.addColorStop(0, '#8f1734'); G.addColorStop(.55, '#b3213f'); G.addColorStop(.86, '#c8433f'); G.addColorStop(1, '#a9a23f'); q.fillStyle = G; q.fillRect(-L, -HH, L * 2, HH * 2);
      const r = rng(s + 5); for (let i = 0; i < 620; i++){ const x = r() * L, y = (r() - .5) * HH; q.fillStyle = r() < .5 ? 'rgba(255,190,170,.17)' : 'rgba(70,0,20,.2)'; q.beginPath(); q.arc(s * x, y, .8 + r() * 1.1, 0, TAU); q.fill(); }
      q.strokeStyle = 'rgba(255,205,190,.13)'; q.lineWidth = 1.2; for (let i = -7; i <= 7; i++){ q.beginPath(); q.moveTo(0, i * HH * .062); q.quadraticCurveTo(s * L * .5, i * HH * .066, s * L, i * HH * .094); q.stroke(); }
      q.fillStyle = '#fff6ea'; q.textBaseline = 'alphabetic'; const T = (t, x, y, w, px) => { q.font = `${w} ${f(px)}px "Noto Sans JP",sans-serif`; q.fillText(t, x, y); };
      if (s < 0){ q.textAlign = 'left'; const x = -L * .86; T('泊まる日', x, -HH * .2, 700, 17); T('10/24', x, HH * .06, 900, 74); T('土曜　1泊2日', x, HH * .19, 700, 19); }
      else { q.textAlign = 'left'; const x = L * .15; T('ききょうの間', x, -HH * .2, 700, 17); T('2名', x, HH * .06, 900, 74); T('夕食 18:30', x, HH * .2, 700, 20); }
    }), out:layer(L, HH, (q) => { s = -s; if (s < 0) q.translate(L, 0); q.translate(0, HH / 2); shape(q, s); q.clip(); const G = q.createLinearGradient(0, 0, s * L, 0); G.addColorStop(0, '#54702c'); G.addColorStop(.6, '#7c9a3a'); G.addColorStop(1, '#b5bf55'); q.fillStyle = G; q.fillRect(-L, -HH, L * 2, HH * 2);
      q.strokeStyle = 'rgba(48,74,20,.32)'; q.lineWidth = 1.4; for (let i = -8; i <= 8; i++){ q.beginPath(); q.moveTo(0, i * HH * .056); q.quadraticCurveTo(s * L * .5, i * HH * .062, s * L, i * HH * .09); q.stroke(); } }) }));
    const w = L * .3, h = HH * .66; tag = layer(w + 8, h + 8, (q) => { q.translate(4, 4); q.shadowColor = 'rgba(30,20,0,.45)'; q.shadowBlur = 6; q.shadowOffsetY = 2; q.fillStyle = '#fffaf0'; q.fillRect(0, 0, w, h); q.shadowColor = 'transparent'; q.strokeStyle = '#a3142f'; q.lineWidth = 1.5; q.strokeRect(4, 4, w - 8, h - 8); q.fillStyle = '#a3142f'; q.textAlign = 'center'; q.textBaseline = 'middle'; const n = Math.min(w * .56, h / 7.2); q.font = `900 ${n}px "Noto Sans JP",sans-serif`; [...'取り消し済み'].forEach((c, i) => q.fillText(c, w / 2, h / 2 + (i - 2.5) * n * 1.1)); }); };
  S.refont();
  const bg = layer(W, H, (q) => { const G = q.createRadialGradient(cx, cy + HH * .56, 4, cx, cy + HH * .56, L * 1.15); G.addColorStop(0, 'rgba(60,50,20,.3)'); G.addColorStop(1, 'rgba(60,50,20,0)'); q.save(); q.translate(0, cy + HH * .56); q.scale(1, .1); q.translate(0, -(cy + HH * .56)); q.fillStyle = G; q.fillRect(0, -H * 4, W, H * 12); q.restore(); });
  // 葉の面の1点。v は蝶番からの長さ
  const prof = () => { const n = small ? 72 : 84, a = [], h = L / n; let x = 0, z = 0; for (let i = 0; i <= n; i++){ const ph = (st.f0 + st.k * i / n) * RAD; a.push([x, z, ph]); const pm = (st.f0 + st.k * (i + .5) / n) * RAD; x += Math.cos(pm) * h; z += Math.sin(pm) * h; } return a; };
  const pj = (x, y, z) => { const s = D / (D - z); return [cx + x * s, cy + y * s - z * .1, s]; };
  const at = (A, v) => { const u = clamp(v / L) * (A.length - 1), i = Math.min(A.length - 2, u | 0), k = u - i; return [lerp(A[i][0], A[i + 1][0], k), lerp(A[i][1], A[i + 1][1], k), lerp(A[i][2], A[i + 1][2], k)]; };
  function leaf(A, s, T){
    const n = A.length - 1, w = T.in.width / n, idx = [...Array(n).keys()].sort((a, b) => A[a][1] - A[b][1]);
    for (const i of idx){ const [x0, z0, ph] = A[i], [x1, z1] = A[i + 1], a = pj(s * x0, 0, z0), b = pj(s * x1, 0, z1), sc = (a[2] + b[2]) / 2, back = ph > Math.PI / 2, X = Math.min(a[0], b[0]), wd = Math.abs(b[0] - a[0]) + .8, Y = (a[1] + b[1]) / 2, sx = (s > 0) !== back ? i * w : T.in.width - (i + 1) * w;
      g.drawImage(back ? T.out : T.in, sx, 0, w, T.in.height, X - .4, Y - HH / 2 * sc, wd, HH * sc);
      const nx = -Math.sin(ph) * s, nz = Math.cos(ph), li = back ? .5 - .5 * (-nx * -.55 + -nz * .8) : .5 + .5 * (nx * -.45 + nz * .85), dk = back ? .3 * (1 - li) + .5 * Math.pow(inv(140, 92, ph / RAD), 2) : .62 * (1 - li) + .3 * inv(40, 88, ph / RAD), hh = half(L * (i + .5) / n) * sc; if (dk > .01){ g.fillStyle = `rgba(38,8,18,${dk})`; g.fillRect(X - .4, Y - hh, wd, hh * 2); } }
  }
  function teeth(A, s, n0){   // 縁の歯。1回目を覚えている間は赤くなり、残り時間の分だけ残る
    for (let i = 0; i < NT; i++){ const y = ((i + .5 + (s > 0 ? .25 : -.25)) / NT - .5) * HH * .93, v = edge(y) - 1, [x, z, ph] = at(A, v), len = L * .25 * (1 - .36 * Math.abs(y) / HH * 2), q = ph + .1, fl = y / HH * .5 * (1 - inv(60, 120, ph / RAD)), P3 = (k, c) => pj(s * (x + Math.cos(q + c) * len * k), y + fl * len * k, z + Math.sin(q + c) * len * k), a = pj(s * x, y - L * .021, z), b = pj(s * x, y + L * .021, z), m = P3(.55, .02), e = P3(1, .34), on = st.prim > 0 && (i + (s > 0 ? .5 : 0)) / NT >= 1 - st.left / HOLD;
      g.fillStyle = on ? mix('#93a243', '#d3213f', st.prim) : (ph > Math.PI / 2 ? '#a5b04c' : '#8a9a3d'); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(m[0], m[1] - L * .017, e[0], e[1] - 1); g.lineTo(e[0], e[1] + 1); g.quadraticCurveTo(m[0], m[1] + L * .009, b[0], b[1]); g.closePath(); g.fill(); if (ph > Math.PI / 2){ g.strokeStyle = 'rgba(40,56,14,.55)'; g.lineWidth = 1; g.stroke(); } }
  }
  function hairs(A, s){ const [x, z] = at(A, L * .66), len = L * .13; for (const y of [-.36, .32]){ const p = pj(s * x, y * HH, z), b = st.hair * (y < 0 ? 1 : .55) * s, e = [p[0] + s * len * .16 + b * len * .9, p[1] - len * (1 - Math.abs(b) * .35)]; g.strokeStyle = 'rgba(50,0,16,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(p[0] + 2, p[1] + 1); g.quadraticCurveTo(p[0] + 4, p[1] - len * .5, e[0] + 5, e[1] + 4); g.stroke(); g.strokeStyle = '#ffe9c9'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[0] + s * 1, p[1] - len * .55, e[0], e[1]); g.stroke(); } }
  let wait = 0, timer = 0; const hold = (user) => { wait = GAP; clearTimeout(timer); timer = 0; if (user) timer = setTimeout(free, GAP); }, free = () => { clearTimeout(timer); timer = 0; if (wait){ wait = 0; say(); } };   // 続けて2度押しても、0.6秒の間は受け付けない。人が押した時は、本物の時計で0.6秒
  function say(){ const o = st.state; msg.textContent = o === 'open' ? 'まちがえて押しても、1回では取り消しません。' : o === 'prim' ? wait ? '1回目を受け取りました。まだ取り消していません。' : `1回目を受け取りました。あと${Math.ceil(st.left)}秒の間に、もう一度押してください。` : '宿へも知らせました。まちがいなら、元に戻せます。'; msg.dataset.s = o;
    if (wait) go.setAttribute('aria-disabled', 'true'); else go.removeAttribute('aria-disabled'); go.textContent = wait ? (o === 'prim' ? '1回目を受け取りました' : o === 'shut' ? '取り消しました' : '元に戻しました') : o === 'open' ? 'この予約を取り消す' : o === 'prim' ? 'もう一度押して、取り消す' : '元に戻す'; go.dataset.s = o; dl.dataset.s = o; ttl.textContent = o === 'shut' ? '取り消しました' : '予約の取り消し'; no.textContent = o === 'prim' ? 'やめる' : '予約の一覧へ'; }
  let shown = -1;
  const calm = () => { st.state = 'open'; S.go('pr', 500, (k) => { st.prim = Math.min(st.prim, 1 - k); }); const a = st.f0, b = st.k; S.go('leaf', 700, (k) => { st.f0 = lerp(a, 9, k); st.k = lerp(b, -30, k); }); say(); };
  function touch(user){ hold(user === true);
    if (st.state === 'open'){ st.state = 'prim'; st.left = HOLD; st.hv = 26; S.go('pr', 260, (k) => { st.prim = k; }, { ease:ease.outCubic }); const a = st.f0, b = st.k; S.go('leaf', 420, (k) => { st.f0 = lerp(a, 17, k); st.k = lerp(b, -36, k); }, { ease:(t) => ease.outBack(t, 2.4) }); say(); S.say('1回目を受け取りました。20秒の間に、もう一度押すと取り消します。'); }
    else if (st.state === 'prim'){ st.state = 'shut'; st.hv = 30; say(); S.say('予約を取り消しました。元に戻すボタンがあります。'); const a = st.f0, b = st.k;
      S.go('leaf', 300, (k) => { st.f0 = lerp(a, 43, k); st.k = lerp(b, -16, k); }, { ease:ease.inQuad, done(){ S.go('leaf', 110, (k) => { st.f0 = lerp(43, 14, k); st.k = lerp(-16, 152, k); }, { ease:ease.inQuad, done(){ st.jolt = 1; S.go('jolt', 420, (k, u) => { st.jolt = Math.exp(-u * 5) * Math.cos(u * 26); }, { ease:ease.linear, done(){ st.jolt = 0; } }); S.go('leaf', 1500, (k) => { st.f0 = lerp(14, 21, k); st.k = lerp(152, 138, k); }, { delay:260 }); S.go('pr', 700, (k) => { st.prim = 1 - k; }, { delay:200 }); S.go('tag', 360, (k) => { st.tag = k; }, { delay:420, ease:(t) => ease.outBack(t, 1.2) }); } }); } }); }
    else { say.back = 1; st.state = 'open'; st.left = 0; say(); S.say('予約を元に戻しました。'); const t0 = st.tag; S.go('tag', 220, (k) => { st.tag = t0 * (1 - k); }); const a = st.f0, b = st.k; S.go('leaf', 1900, (k) => { st.f0 = lerp(a, 9, k); st.k = lerp(b, -30, k); }); S.go('pr', 200, (k) => { st.prim = Math.min(st.prim, 1 - k); }); }
    S.kick();
  }
  go.onclick = () => { if (!wait) touch(true); }; go.addEventListener('keydown', (e) => { if (e.repeat) e.preventDefault(); });   // Enter を押しっぱなしにしても、1回と数える
  no.onclick = () => { if (st.state === 'prim'){ clearTimeout(timer); timer = wait = 0; calm(); S.say('取り消しをやめました。'); S.kick(); } else { msg.textContent = '見本のため、一覧の画面はありません。'; S.say(msg.textContent); } };
  const tick = (dt) => { if (st.state !== 'prim') return; st.left = Math.max(0, st.left - dt); const n = Math.ceil(st.left); if (n !== shown){ shown = n; say(); } if (st.left <= 0){ calm(); S.say('時間が過ぎたので、取り消しませんでした。'); } };
  S.rmTick = () => tick(1);
  S.sim = (dt) => { if (!S.rm) tick(dt); if (wait && !timer && (wait -= dt * 1000) <= 0){ wait = 0; say(); } st.hv += (-520 * st.hair - 9 * st.hv) * dt; st.hair += st.hv * dt; return Math.abs(st.hair) + Math.abs(st.hv) * .05 > .01 || wait > 0; };
  S.draw = () => { const s0 = [st.f0, st.k, st.prim, st.hair, st.jolt, st.tag].map(v => v.toFixed(3)).join() + (st.prim > 0 ? Math.ceil(st.left / HOLD * NT * 4) : ''); if (s0 === sig) return; sig = s0;   // 形が変わった時だけ描き直す
    g.clearRect(0, 0, W, H); const A = prof(), sh = st.jolt * L * .018; g.save(); g.translate(0, sh); g.drawImage(bg, 0, 0, W, H);
    // 茎と、葉のつなぎ目
    g.fillStyle = '#6d8a34'; g.beginPath(); g.moveTo(cx - 6, cy + HH / 2 - 8); g.quadraticCurveTo(cx - 15, cy + HH * .56, cx - 11, H + 6); g.lineTo(cx + 11, H + 6); g.quadraticCurveTo(cx + 15, cy + HH * .56, cx + 6, cy + HH / 2 - 8); g.fill();
    const shut = st.f0 + st.k > 90; if (!shut){ teeth(A, -1); teeth(A, 1); } leaf(A, -1, tex[0]); leaf(A, 1, tex[1]); if (shut){ teeth(A, -1); teeth(A, 1); } else { hairs(A, -1); hairs(A, 1); }
    if (st.tag > .01){ const w = tag.width / DPR(), h = tag.height / DPR(), s = lerp(1.35, 1, st.tag); g.save(); g.globalAlpha = clamp(st.tag * 1.6); g.translate(cx, cy - L * .05); g.scale(s, s); g.drawImage(tag, -w / 2, -h / 2, w, h); g.restore(); }
    if (st.f0 + st.k * .5 < 80){ g.fillStyle = '#6a1028'; g.fillRect(cx - 1.5, cy - HH / 2, 3, HH); } g.restore(); };
  say(); S.reset = () => { Object.assign(st, { state:'open', left:0, tag:0 }); S.stop('tag'); clearTimeout(timer); timer = wait = 0; calm(); };
  S.auto = [[.7, () => S.tap(go, touch)], [4.4, () => S.tap(go, touch)], [9.4, () => S.tap(go, touch)]]; S.period = 13;
}); }
IT.trap = { name:'二度目で閉じる取り消しカード', en:'Two-touch snap confirm', wide:true, h:430, init:trap, tags:['確認', '取り消し', '元に戻す', 'ハエトリソウ'],
  desc:'1回目では閉じず、縁の歯が赤くなって「あと何秒覚えているか」を示します。続けて2度押してしまった時のために、1回目のあと0.6秒は次を受け付けません。そのあと、20秒のうちにもう一度押すと、外へ反っていた2枚の葉が一気に内へくぼみ、歯がかみ合って閉じます。もとはハエトリソウで、葉の中の毛に続けて2回ふれた時だけ閉じ、むだな動きをしません。押しまちがいと本気を分けたい、取り消し・削除・退会のような場面に合います。閉じた後も「元に戻す」を残します。',
  recipe:[['1回目', '葉が0.42秒でぴくりと起き、毛がゆれる。縁の歯26本が赤くなる'], ['受け付けない間', '押すたびに0.6秒。ボタンは灰茶 #655c50 になり、文も「1回目を受け取りました」に替わる。押しっぱなしも1回と数える'], ['覚えている時間', '20秒。赤い歯が上から1本ずつ緑に戻り、0になると何もせず元へ'], ['2回目', '0.3秒で起き上がり、そのあと0.11秒で反りが裏返る（−16度 → ＋152度）'], ['閉じた後', '小さくゆれ、0.42秒後に「取り消し済み」の札が付く。1.5秒かけて、もう少し締まる'], ['元に戻す', '1.9秒。閉じる時よりずっと遅い'], ['色', '生成り #f2eedd・赤桃 #b3213f・葉の緑 #7c9a3a']],
  reduce:'葉は動かず、開いた形・閉じた形にすぐ替わります。残り時間は1秒ごとに数字と歯の数で示します。',
  prompt:'宿の予約を取り消す確認の画面を作ってください。左に、予約票を兼ねた大きな葉（幅520×高さ320px、角の丸みは葉の幅の半分）、右に見出し・泊まる日・部屋・取り消し料の表と、丸いボタンを置きます。色は生成り #f2eedd、葉の内側は赤桃 #b3213f（縁へ向かって黄緑）、外側は緑 #7c9a3a、文字は太いゴシック。葉はまん中の縦線を蝶番にした左右2枚で、左に「10/24」、右に「2名」を大きく書きます。縁には左右13本ずつの細い歯を、互いちがいに生やします。葉の断面は、蝶番からの長さ v での向きを φ(v)=φ0+κv とし、x=∫cosφ、手前への出 z=∫sinφ で求め、縦の細い帯84本に分けて、遠近を付けて描きます。開いている時は φ0=9度・κ=−30度（少し外へ反る）。順番：①ボタンの1回目では閉じません。葉が0.42秒でぴくりと起き、歯が全部赤くなり、20秒かけて1本ずつ緑に戻ります。ダブルクリックで取り消しが決まらないように、押してから0.6秒は次の押しを受け付けません。その間はボタンを灰茶 #655c50 にして「1回目を受け取りました」と書き、aria-disabled を付けます（Enter の押しっぱなしも1回と数える）。0.6秒たったら、ボタンの文字を「もう一度押して、取り消す」に替え、文でも残り秒数を出し、「やめる」も置きます。②20秒のうちに2回目を押すと、0.3秒で φ0=43度まで起き上がり、続く0.11秒で φ0=14度・κ=+152度へ一気に裏返して、歯がかみ合って閉じます。③少しゆれて止まり、朱の枠の白い札「取り消し済み」が付きます。右の表は取り消し線にし、ボタンは緑の「元に戻す」に替えます。④元に戻す時は1.9秒かけてゆっくり開きます。時間切れなら何も起こさず元に戻します。どの段階も aria-live で読み上げ、動きを減らす設定では形だけをすぐ替えてください。',
  code:`// 葉の断面：向き φ(v) = f0 + k·v を足し合わせて、横 x と手前 z を出す
function profile(f0, k, L, n = 84){
  const out = []; let x = 0, z = 0;
  for (let i = 0; i <= n; i++){
    const phi = (f0 + k * i / n) * Math.PI / 180;
    out.push({ x, z, back: phi > Math.PI / 2 });   // 90度を越えたら外側（緑）が見える
    x += Math.cos(phi) * L / n; z += Math.sin(phi) * L / n;
  }
  return out;
}
let ready = true;
button.onclick = () => {
  if (!ready) return;                              // 0.6秒の間は、次を受け付けない
  ready = false; setTimeout(() => { ready = true; }, 600);
  if (state === 'open'){ state = 'primed'; left = 20; twitch(); }      // 1回目は覚えるだけ
  else if (state === 'primed'){ state = 'shut'; rise(300).then(() => snap(110)); }
};` };
NOTE.trap = { source:[['How the Venus flytrap snaps（Nature 2005 の要旨）：反った葉が裏返って閉じる', 'https://ideas.repec.org/a/nat/nature/v433y2005i7024d10.1038_nature03185.html'], ['ハエトリソウが閉じるまでの刺激と時間（PMC3115172）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3115172']], checked:CK, verify:'2回ふれると閉じること、反りが裏返ることを借りました。閉じる速さは画面用に決めた値です。本物が開き直すには、約1日かかります。宿と予約は架空です。' };

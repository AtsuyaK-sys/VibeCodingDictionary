
/* ================= 3. 雪の結晶 → 接続コードの見比べ =================
   1文字 = 結晶が通りぬける空気の1つ分。6本の枝は同じ空気の中にいるので、同時に同じ形へ育つ。左半分は機械のコード、右半分は入力したコード */
const FCH = 'ACDEFGHJKLMNPQRTUVWXY2346789';
const FLAKE = `
<div class="lens"><canvas aria-hidden="true"></canvas><span class="la">中継機</span><span class="lb">入力</span></div>
<div class="side">
  <p class="ttl">2台をつなぐ</p>
  <p class="k">中継機の画面に出ているコード</p>
  <p class="code"></p>
  <label class="k" for="ID">同じコードを入れてください</label>
  <input id="ID" type="text" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="IDm">
  <div class="cells" aria-hidden="true">${'<i></i>'.repeat(8)}</div>
  <p class="msg" id="IDm"></p>
  <div class="row"><button type="button" class="go">つなぐ</button><button type="button" class="new">コードを出し直す</button></div>
</div>`;
let fid = 0;
function flake(el){ const id = 'mx-c-ui-f' + (++fid); return app(el, 'flake', '接続コードを確かめる画面', '入力欄に8文字を入れると、右半分の結晶が育ちます。', FLAKE.replace(/ID/g, id), (S) => {
  const box = $(S.box, '.lens'), cv = $(box, 'canvas'), W = Math.min(box.clientWidth, box.clientHeight), g = canvas(cv, W, W), dp = DPR(), Rd = W / 2 - 3, R = Rd * .9, inp = $(S.box, 'input'), msg = $(S.box, '.msg'), cells = $$(S.box, '.cells i'), go = $(S.box, '.go'), codeP = $(S.box, '.code'), la = $(S.box, '.la'), lb = $(S.box, '.lb'); S.size(box);
  const CODES = ['K7QM2XFD', 'H4RWC9TE', 'P2GX6NJV']; let ci = 0, code = CODES[0], val = '', miss = '', bad = -1, linked = false;
  const st = { A:Array(8).fill(1), B:Array(8).fill(0), one:0, rot:0, red:0 }, show = Array(8).fill('');   // show：右半分にいま育っている文字
  const rk = (k) => .15 + .098 * k, hex = (q, x, y, r, a = 0) => { q.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); for (let i = 1; i < 7; i++) q.lineTo(x + Math.cos(a + i * TAU / 6) * r, y + Math.sin(a + i * TAU / 6) * r); };
  // 1文字分の形。枝は上（−y）へ伸びる。28字を、横の枝 7種 × 付け方 4種 で、1字ずつちがう組にする
  // ty：0 まっすぐ・1 先に板・2 羽・3 広い板・4 輪・5 二また・6 かぎ／tr：0 外へ長く・1 外へ短く・2 長くて、軸に六角の板・3 内へ向ける
  function part(q, c, k, u, pass){
    const n = FCH.indexOf(c); if (!c || n < 0 || u <= 0) return; const ty = n % 7, tr = n / 7 | 0, m = [1, .52, 1, .74][tr], r0 = rk(k), s = 60 * RAD, full = Math.min(.8 * r0, .98 - .8 * r0, .2), ln = full * m, w = lerp(.034, .024, k / 7), a = ease.outCubic(clamp(u * 1.7)), b = ease.outCubic(clamp(u * 1.7 - .7));
    const line = (x0, y0, x1, y1, w) => { q.lineWidth = Math.max(.6 / R, pass === 0 ? w + 5 / R : pass === 1 ? w + 1.2 / R : w * .3); q.beginPath(); q.moveTo(x0, y0); q.lineTo(x1, y1); q.stroke(); }, plate = (x, y, r, a = 0) => { if (r < .004) return; q.beginPath(); hex(q, x, y, r + (pass === 0 ? 2.2 / R : 0), a); if (pass === 2){ q.lineWidth = 1.1 / R; q.stroke(); q.beginPath(); hex(q, x, y, r * .5, a); q.stroke(); } else q.fill(); };
    line(0, -r0 + .004, 0, -r0 - .1 * a, w); if (!b) return;
    q.save(); if (tr === 3 && ty !== 4){ q.translate(0, -2 * r0 - .078); q.scale(1, -1); }   // 内へ向ける：枝の付け根を外がわに置き、上下を返す
    for (const d of [-1, 1]){ const P = (t, g = s) => [d * Math.sin(g) * ln * t, -r0 - Math.cos(g) * ln * t], [ex, ey] = P(b);
      if (ty === 3){ const h = tr === 2 ? .42 : 0; if (h) line(0, -r0, ex, ey, w); q.beginPath(); q.moveTo(ex * h, -r0 + w + (ey + r0) * h); q.lineTo(ex, ey + w); q.lineTo(ex * .86, ey - ln * .34 * b); q.lineTo(ex * h, -r0 - ln * (.5 + .34 * h) * b); q.closePath(); if (pass === 0){ q.lineWidth = 4.4 / R; q.stroke(); } else if (pass === 1) q.fill(); else { q.lineWidth = 1.1 / R; q.stroke(); } continue; }
      if (ty === 4){ line(0, -r0, d * r0 * .5 * b, -r0 + r0 * .134 * b, .032); if (tr === 0 || tr === 2) line(d * r0 * .27, -r0 + r0 * .07, d * r0 * .27 + d * .045 * b, -r0 + r0 * .07 - .09 * b, .032); if (tr === 3) line(0, -r0 - .056, d * (r0 + .056) * .3 * b, -r0 - .056 + (r0 + .056) * .08 * b, .03); continue; }
      if (ty === 5){ const [mx, my] = P(.5 * Math.min(1, b * 2)); line(0, -r0, mx, my, w); if (b > .5){ const v = Math.max(ln * .62, full * .5) * (b * 2 - 1); line(mx, my, mx, my - v, w * .8); line(mx, my, mx + d * v, my + v * .12, w * .8); } continue; }
      line(0, -r0, ex, ey, w * (ty === 0 ? 1.15 : .95));
      if (ty === 1) plate(ex, ey, Math.max(.03, full * .27) * b, 30 * RAD);
      if (ty === 2) for (const t of [.42, .74]) if (b > t){ const v = full * .42 * (1 - t * .4) * clamp((b - t) * 4), [x, y] = P(t); line(x, y, x, y - v, w * .62); line(x, y, x + d * Math.sin(2 * s) * v, y - Math.cos(2 * s) * v, w * .62); }
      if (ty === 6 && b > .4){ const v = Math.max(.05, full * .5) * (b - .4) / .6; line(ex - d * .008, ey, ex + d * v * .1, ey + v, w * 1.1); } }
    q.restore(); if (tr === 2) plate(0, -r0 - .074, .05 * b); }
  const N = Math.ceil(R * dp), offs = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = N * 1.3; c.height = N * 1.1; return c; }), keys = ['', ''];   // 枝1本の絵。育っていない間は描き直さない
  function crystal(cs, us, from, half, turn, al){   // half：-1 左だけ・1 右だけ・0 全部
    const id = half > 0 ? 1 : 0, off = offs[id], key = cs + '|' + us.map(x => x.toFixed(3)) + from + (from >= 0 ? st.red.toFixed(2) : ''); const q = off.getContext('2d'), cool = [['#eef8ff', '#5d87a6', '#d9eefb'], ['#ffd9bf', '#b2491c', '#ffc39c']];
    if (key !== keys[id]){ keys[id] = key; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, off.width, off.height); q.setTransform(N, 0, 0, N, off.width / 2, N * 1.05); q.lineCap = 'butt'; q.lineJoin = 'round';
    for (let pass = 0; pass < 3; pass++){ const c0 = cool[0][pass]; q.strokeStyle = q.fillStyle = c0; q.lineWidth = pass === 0 ? .05 + 4 / R : pass === 1 ? .05 : .01; q.beginPath(); q.moveTo(0, 0); q.lineTo(0, -rk(0) - .004); q.stroke(); for (let k = 0; k < 8; k++){ const h = from >= 0 && cs[k] !== code[k] ? 1 : 0; q.strokeStyle = q.fillStyle = h ? mixA(cool[0][pass], cool[1][pass], st.red) : c0; if (pass === 1) q.globalAlpha = .96; part(q, cs[k], k, us[k], pass); q.globalAlpha = 1; } } }
    g.save(); g.globalAlpha = al; g.translate(W / 2, W / 2); if (half){ g.beginPath(); g.rect(half < 0 ? -W : 0, -W, W, W * 2); g.clip(); } g.rotate(turn);
    for (let i = 0; i < 6; i++){ g.save(); g.rotate(i * TAU / 6); g.drawImage(off, -off.width / 2 / dp, -N * 1.05 / dp, off.width / dp, off.height / dp); g.restore(); }
    // まん中の六角の板
    const r = R * .15; for (const [f, c] of [[1.12, '#eef8ff'], [1, '#6d97b4'], [.62, '#a9cbe0'], [.52, '#5d87a6']]){ g.fillStyle = c; g.beginPath(); hex(g, 0, 0, r * f, Math.PI / 6); g.fill(); } g.restore(); }
  const mixA = (a, b, t) => t <= 0 ? a : t >= 1 ? b : mix(a, b, t);
  const field = layer(W, W, (q) => { q.beginPath(); q.arc(W / 2, W / 2, Rd, 0, TAU); q.clip(); const G = q.createRadialGradient(W * .42, W * .36, W * .05, W / 2, W / 2, Rd); G.addColorStop(0, '#2d4a62'); G.addColorStop(.6, '#1a3044'); G.addColorStop(1, '#0c1824'); q.fillStyle = G; q.fillRect(0, 0, W, W); const r = rng(4); for (let i = 0; i < 46; i++){ const x = r() * W, y = r() * W, a = 1 + r() ** 3 * 13; q.fillStyle = `rgba(190,220,240,${.03 + r() * .06})`; q.beginPath(); q.arc(x, y, a, 0, TAU); q.fill(); } });
  const fmt = (s) => s.slice(0, 4) + (s.length > 4 ? ' ' + s.slice(4) : '');
  function set(v){ v = v.normalize('NFKC').toUpperCase().replace(/[\s-]/g, ''); const no = [...new Set(v)].filter(c => !FCH.includes(c)).join('・'); v = [...v].filter(c => FCH.includes(c)).join('').slice(0, 8);   // 使わない文字は、入れずに知らせる
    const old = val; val = v; if (inp.value !== fmt(v)) inp.value = fmt(v); linked = false;
    for (let k = 0; k < 8; k++){ const c = v[k] || '', q = 'b' + k; if (c === show[k] && c) continue; if (c){ show[k] = c; st.B[k] = 0; S.go(q, 620, (e, u) => { st.B[k] = u; }, { ease:ease.linear }); } else if (show[k]){ const b = st.B[k]; S.go(q, 200, (e, u) => { st.B[k] = b * (1 - u); }, { ease:ease.linear, done(){ show[k] = ''; } }); } }
    const b0 = bad; bad = -1; for (let k = 0; k < v.length; k++) if (v[k] !== code[k]){ bad = k; break; }
    if (bad >= 0) S.go('red', b0 >= 0 ? 1 : 420, (k) => { st.red = Math.max(st.red, k); }, { delay:b0 >= 0 ? 0 : 160 }); else { const r = st.red; S.go('red', 200, (k) => { st.red = r * (1 - k); }); }
    const ok = v === code; if (ok) S.go('one', 700, (k) => { st.one = k; }, { delay:620 }); else { const o = st.one; S.go('one', 200, (k) => { st.one = o * (1 - k); }); }
    miss = no; face(); if (v !== old || no) S.say(msg.textContent); S.kick(); }
  function face(){ const n = val.length, ok = val === code; cells.forEach((e, k) => { e.dataset.s = k >= n ? '' : val[k] === code[k] ? 'ok' : 'ng'; e.textContent = k >= n ? '' : val[k] === code[k] ? '○' : '×'; });
    msg.dataset.s = bad >= 0 ? 'ng' : ok ? 'ok' : ''; if (miss) msg.dataset.s = 'ng'; msg.textContent = miss ? `「${miss}」は、このコードには使わない文字です。${/[BIOSZ015]/.test(miss) ? '似た文字と見くらべてください。' : ''}` : linked ? 'つながりました。' : bad >= 0 ? `${[...val].map((c, k) => c !== code[k] ? k + 1 : 0).filter(Boolean).join('・')}文字目がちがいます。だいだい色の枝が、左とそろいません。` : ok ? '8文字とも同じです。1つの結晶になりました。' : n ? `${n}文字目まで合っています。` : '1文字ごとに、右半分の枝が育ちます。';
    inp.setAttribute('aria-invalid', bad >= 0 || !!miss); go.setAttribute('aria-disabled', !ok); go.textContent = linked ? 'つながりました' : 'つなぐ'; la.style.opacity = lb.style.opacity = ok ? 0 : 1; }
  function fresh(){ ci = (ci + 1) % CODES.length; S.go('mA', 380, (k) => { st.A.fill(1 - k); }, { done(){ code = CODES[ci]; codeP.textContent = fmt(code); set(''); for (let k = 0; k < 8; k++) S.go('a' + k, 420, (e, u) => { st.A[k] = u; }, { delay:k * 130, ease:ease.linear }); S.say('新しいコードは ' + [...code].join(' ') + ' です。'); } }); S.kick(); }
  inp.oninput = (e) => { if (!e.isComposing) set(inp.value); }; inp.addEventListener('compositionend', () => set(inp.value)); $(S.box, '.new').onclick = fresh;
  go.onclick = () => { if (val !== code){ S.say(msg.textContent); inp.focus(); return; } linked = true; face(); S.say('つながりました。'); S.go('rot', 1400, (k) => { st.rot = k * TAU / 6; }, { ease:ease.inOutCubic, done(){ st.rot = 0; } }); S.kick(); };
  S.draw = () => { g.clearRect(0, 0, W, W); g.drawImage(field, 0, 0, W, W); const whole = st.one >= 1;
    if (whole) crystal(code, st.A, -1, 0, st.rot, 1); else { crystal(code, st.A, -1, -1, 0, 1); crystal(show, st.B, bad, 1, 0, 1); }
    const a = 1 - st.one; if (a > 0){ g.strokeStyle = `rgba(255,255,255,${.75 * a})`; g.lineWidth = 1.2; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(W / 2, W / 2 - Rd); g.lineTo(W / 2, W / 2 + Rd); g.stroke(); g.setLineDash([]); }
    if (st.red > .02) for (let k = 0; k < val.length; k++) if (val[k] !== code[k]){ g.strokeStyle = `rgba(255,150,90,${st.red})`; g.lineWidth = 2; g.beginPath(); g.arc(W / 2, W / 2, R * (rk(k) + .02), 0, TAU); g.stroke(); }
    if (st.one > 0 && st.one < 1){ g.strokeStyle = `rgba(238,248,255,${1 - st.one})`; g.lineWidth = 3; g.beginPath(); g.arc(W / 2, W / 2, R * (.2 + st.one * .85), 0, TAU); g.stroke(); }
    g.strokeStyle = '#13202d'; g.lineWidth = 5; g.beginPath(); g.arc(W / 2, W / 2, Rd - .5, 0, TAU); g.stroke(); };
  codeP.textContent = fmt(code); face();
  const ty = (s) => () => set(s), W1 = 'K7QN2X'; S.reset = () => { set(''); };
  S.auto = [...[1, 2, 3, 4, 5, 6].map((n, i) => [.8 + i * .5, ty(W1.slice(0, n))]), [6.2, ty('K7QN2')], [6.4, ty('K7QN')], [6.6, ty('K7Q')], ...[4, 5, 6, 7, 8].map((n, i) => [7.2 + i * .5, ty(code.slice(0, n))]), [11, () => S.tap(go, () => go.onclick())], [15, () => set('')]]; S.period = 16; if (S.rm) set('K7QN2X');
}); }
IT.flake = { name:'雪の結晶で見比べる接続コード', en:'Snow crystal code check', wide:true, h:430, init:flake, tags:['入力', '見比べ', '接続コード', '雪の結晶'],
  desc:'円い窓の左半分は中継機のコード、右半分は入力したコードから育つ雪の結晶です。1文字入れるたびに、枝が1段ずつ同時に伸びます。文字がちがうと、その段だけ形が左とそろわず、だいだい色になります。雪の結晶の6本の枝は、同じ空気の中を通るので、同時に同じ形へ育ちます。長い文字列を「形」で見比べさせたい、機器の接続や受付番号の確認に合います。',
  recipe:[['1文字', '枝の1段（内から外へ8段）。0.62秒で、先に軸、あとから横の枝が育つ'], ['形の決め方', '28種の文字を、横の枝7種（まっすぐ・先に板・羽・広い板・輪・二また・かぎ）× 付け方4種（外へ長く・外へ短く・長くて軸に六角の板・内向き）で、1字ずつちがう形にする'], ['使わない文字', '似た文字とまちがえやすい B・I・O・S・Z・0・1・5。打っても入れず、「使わない文字です」と出す'], ['ちがう文字', '0.42秒でだいだい #b2491c に変わり、細い輪で段を示す。欄の下にも ○ と ×、文でも「4文字目」と出す'], ['8文字そろう', '0.62秒待って、まん中の点線が消え、輪が1回広がる'], ['つなぐ', '1.4秒で60度回る。六角形なので、止まると元と同じ絵']],
  reduce:'育つところを見せず、入れた文字の分の形がすぐ出ます。',
  prompt:'2台の機器をつなぐ時の、コード確認の画面を作ってください。地は青みの灰 #d9e2e7、文字は紺 #13202d、まちがいだけ、だいだい。左に直径370pxの円い顕微鏡の窓（中は濃紺 #1a3044 から黒に近い紺）、右に「中継機の画面に出ているコード」K7QM 2XFD（等幅34px）、その下に本物の入力欄（label 付き）、○×の印、文、「つなぐ」ボタン、「コードを出し直す」を置きます。窓の中は雪の結晶で、まん中の縦の点線から左半分が機械のコード、右半分が入力です。結晶は6回対称で、枝1本を描いて60度ずつ回して写します。枝は8段に分け、1文字が内側から1段を受け持ちます。使う文字は ACDEFGHJKLMNPQRTUVWXY2346789 の28字だけです。文字の番号 n から、横の枝の形を n÷7 の余りで選び（0 まっすぐ、1 先に六角の板、2 小枝の付いた羽、3 広い板、4 となりの枝とつながる輪、5 二また、6 先が内側へ曲がったかぎ）、付け方を n÷7 の商で選びます（0 外へ長く、1 長さ52％、2 長くて、軸に六角の板、3 上下を返して内へ向ける・長さ74％。輪の時は二重の輪）。これで28字が全部ちがう形になります。横の枝は60度の向きに出し、となりの枝にぶつからない長さまでにします。使わない文字（B I O S Z 0 1 5）を打ったら、欄には入れず、「「0」は、このコードには使わない文字です。」と出します。氷らしく見せるため、同じ線を「太い白 #eef8ff → 少し細い青灰 #5d87a6 → 細い白」の3回重ねます。1文字入れると0.62秒で、先に軸、少し遅れて横の枝が育ちます。ちがう文字の段は、だいだい（線 #ffd9bf・面 #b2491c）にし、その段の半径に細い輪を出し、「4文字目がちがいます」と文でも知らせ、読み上げにも伝えます（aria-invalid、aria-live）。8文字がそろったら点線を消して1つの結晶にし、「つなぐ」を押せるようにします。押すと1.4秒で60度だけ回って止まります。パスワードには使わず、画面に見えてよいコードだけに使ってください。',
  code:`// 枝1本だけを描き、60度ずつ回して6本にする（6本は必ず同時に、同じ形になる）
function crystal(chars, grow, clipSide){
  drawArm(arm, chars, grow);                      // 1文字 = 内側から1段
  g.save(); g.translate(cx, cy);
  g.beginPath(); g.rect(clipSide < 0 ? -W : 0, -W, W, 2 * W); g.clip();
  for (let i = 0; i < 6; i++){ g.rotate(Math.PI / 3); g.drawImage(arm, -aw / 2, -ah); }
  g.restore();
}
crystal(code,  full,  -1);    // 左半分：機械のコード
crystal(typed, grown, +1);    // 右半分：入力した文字
// 氷の線は、同じ形を3回：太い白 → 細めの青灰 → 細い白` };
NOTE.flake = { source:[['雪の結晶の育ち方（6本が同じ条件を通る）', 'https://physicstoday.aip.org/quick-study/snow-and-ice-crystals']], checked:CK, verify:'6本が同じ空気を通って同じ形に育つ、という考え方を借りました。文字と形の対応・秒数は、見本のために決めた物で、本物の温度や湿り気との関係ではありません。暗号の強さを確かめる物でもありません。' };

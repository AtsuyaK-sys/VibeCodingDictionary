
/* ================= 4. ヤスデの足の波 → 送信の進み具合 =================
   足先は、着いている間だけ箱と同じ速さで動き（すべらない）、戻る間は下がって速く引き返す。となりの足は少しずつ遅れて動くので、波が走って見える。
   箱の長さ = 容量、箱の位置 = 送れた量、波の山の数 = 速さ（山1つで毎秒5MB）。切れたら山は0になり、足をたたんで箱を下ろす */
const FILES = [['海_朝_01', 24], ['海_朝_02', 16], ['市場_手もと', 31], ['市場_音', 14], ['船_引き', 27], ['夕景_長回し', 36]], LINE = [['速い', 20], ['おそい', 5], ['切れた', 0]];
const LEGS = `
<div class="top"><p class="ttl"></p><p class="pc"><b>0</b><span>%</span></p><p class="st"></p></div>
<div class="road" role="progressbar" aria-label="編集室への送信" aria-valuemin="0" aria-valuemax="100"><canvas aria-hidden="true"></canvas><p class="ga"><span>この端末</span><b></b></p><p class="gb"><span>編集室</span><b></b></p><p class="wv"><b></b><span>山1つ＝毎秒5MB</span></p></div>
<ol class="list" aria-label="送る動画">${FILES.map((f, i) => `<li><i>${i + 1}</i><b>${f[0]}</b><span>${f[1]}MB</span></li>`).join('')}</ol>
<div class="ctl"><button type="button" class="go"></button><div class="line" role="radiogroup" aria-label="回線のようす（見本用）"><span>回線</span>${LINE.map(l => `<button type="button" role="radio">${l[0]}</button>`).join('')}</div></div>`;
function legs(el){ return app(el, 'legs', '動画を編集室へ送る画面', '一時停止のボタンと、矢印キーで変えられる回線の切り替えがあります。', LEGS, (S) => {
  const road = $(S.box, '.road'), cv = $(road, 'canvas'), W = road.clientWidth, H = road.clientHeight, g = canvas(cv, W, H), small = W < 500, go = $(S.box, '.go'), ttl = $(S.box, '.ttl'), pc = $(S.box, '.pc b'), stx = $(S.box, '.st'), ga = $(S.box, '.ga b'), gb = $(S.box, '.gb b'), wv = $(S.box, '.wv b'), rowsL = $$(S.box, '.list li'); S.size(road);
  const INK = '#1f3a4d', RED = '#dc3d20', PINK = '#f7d8cd', GW = small ? 14 : 118, X0 = GW, X1 = W - GW, SP = small ? 14.5 : 23, NL = Math.floor((X1 - X0 - 6) / SP), BH = small ? clamp(H - 122, 56, 92) : 92, YB = H - (small ? 44 : 46), LG = small ? 58 : 72, YT = YB - LG, STR = small ? 24 : 40, K = small ? 5 : 8, UNIT = 5;
  const tot = FILES.reduce((a, f) => a + f[1], 0), len = FILES.map(f => f[1] * K), pos = []; { let x = 0; FILES.forEach((f, i) => { pos.push(x); x += len[i]; }); } const TRAIN = tot * K, LEAD = (small ? 60 : 96);   // 箱は、すき間なくつなぐ。長さがそのまま容量なので、同じ速さなら同じ割合で数字が進む
  const st = { off:0, v:LINE[0][1], line:0, pause:false, ph:0, sit:0, n:0, k:4, duty:.62, bump:new MX.Spring(0, 3, .35), done:false }, leg = Array.from({ length:NL }, (_, i) => ({ p:-i / NL * 4, s:0 }));
  const front = () => st.off - LEAD, sent = () => clamp(front() / K, 0, tot), rate = () => st.pause || st.done ? 0 : LINE[st.line][1];
  const box = FILES.map((f, i) => layer(len[i], BH, (q, w, h) => { q.translate(1.5, 0); w -= 3; q.fillStyle = '#fffaf3'; q.fillRect(0, 0, w, h); q.fillStyle = i % 3 === 2 ? 'rgba(220,61,32,.85)' : 'rgba(31,58,77,.9)'; const dh = small ? 18 : 28; for (let y = 0, r = 0; y < dh; y += 4, r++) for (let x = (r % 2) * 2; x < w; x += 4){ q.beginPath(); q.arc(x, h - y, 1.9 * (1 - y / dh), 0, TAU); q.fill(); } q.strokeStyle = INK; q.lineWidth = 3; q.strokeRect(1.5, 1.5, w - 3, h - 3); }));
  // 名前は、箱の見えている所の左はしに書く（門に半分かくれても読める）
  const label = (i, x) => { const f = FILES[i], a = Math.max(x, X0), w = Math.min(x + len[i], X1) - a, y = YT - BH + st.sit * LG * .5; g.fillStyle = INK; if (small){ if (w < 34) return; g.font = '900 26px "Noto Sans JP",sans-serif'; g.fillText(i + 1, a + 10, y + 34); if (w < 80) return; g.font = '700 13px "JetBrains Mono",monospace'; g.fillText(f[1] + 'MB', a + 32, y + 32); } else { g.font = '900 17px "Noto Sans JP",sans-serif'; const m = g.measureText(f[0]).width; if (w < Math.min(m, len[i] - 24) + 20) return; g.fillText(f[0], a + 12, y + 29, len[i] - 24); g.font = '700 15px "JetBrains Mono",monospace'; g.fillText(f[1] + 'MB', a + 12, y + 52); } };
  const body = layer(W, H, (q) => { q.fillStyle = PINK; q.fillRect(0, 0, W, H); q.fillStyle = INK; for (let i = 0; i < NL; i++){ q.beginPath(); q.roundRect(X0 + 4 + i * SP, YB - 2, SP - 2, small ? 17 : 20, [7, 7, 3, 3]); q.fill(); } });
  const mark = rove($$(S.box, '[role=radio]'), 'aria-checked', (i) => setLine(i));
  function setLine(i){ st.line = i; mark(i); words(); S.say(stx.textContent); S.kick(); }
  function words(){ const p = Math.floor(sent() / tot * 100 + .001), v = rate(), n = st.n, w = v / UNIT; pc.textContent = p; road.setAttribute('aria-valuenow', p); ttl.textContent = st.done ? '編集室へ届きました' : '編集室へ送っています';
    const rest = v ? Math.ceil((TRAIN - front()) / K / v) : 0; stx.textContent = st.done ? '6本とも届きました。' : st.pause ? '止めています。続きから送れます。' : st.line === 2 ? '回線が切れました。つながると、続きから送ります。' : `あと約${rest}秒${st.line === 1 ? '。回線がおそくなっています。' : ''}`; stx.dataset.s = !st.done && (st.line === 2 && !st.pause) ? 'ng' : ''; wv.textContent = `毎秒${v}MB（山${w}つ）`.replace('山0つ', '山なし');
    road.setAttribute('aria-valuetext', `${p}パーセント、${n}本届きました。毎秒${v}メガバイト`); ga.textContent = `残り${6 - n}本`; gb.textContent = `${n}本`; go.textContent = st.done ? 'もう一度送る' : st.pause ? '続きから送る' : '一時停止';
    rowsL.forEach((e, i) => { const f = clamp((front() - pos[i]) / len[i]); e.style.setProperty('--f', (f * 100).toFixed(1) + '%'); e.dataset.s = f >= 1 ? 'ok' : f > 0 ? 'now' : ''; }); }
  go.onclick = () => { if (st.done){ Object.assign(st, { off:0, n:0, done:false, pause:false }); } else st.pause = !st.pause; words(); S.say(st.pause ? '一時停止しました。' : '送っています。'); if (!S.rm) return; S.paint(); };
  const under = (x) => { const a = X1 + front() - TRAIN, b = X1 + front(); return clamp((x - a) / 20 + .5) * clamp((b - x) / 20 + .5); };   // 足の上に、箱があるか
  const advance = (dt) => { const v = rate(); st.v = MX.damp(st.v, v, v > st.v ? 3 : 5, dt); if (v === 0 && st.v < .1) st.v = 0; st.sit = MX.damp(st.sit, v === 0 ? 1 : 0, v === 0 ? 5 : 7, dt); st.off += st.v * K * dt; st.bump.step(dt);
    st.k = v ? v / UNIT : st.k; st.duty = MX.damp(st.duty, st.k < 2 ? .8 : .62, 3, dt); const dp = st.v * K * dt / (STR / st.duty); st.ph += dp;
    leg.forEach((l, i) => { l.s = MX.damp(l.s, under(X0 + 4 + (i + .5) * SP), 9, dt); l.p += dp; const e = MX.mod(st.ph - i / NL * st.k - l.p + .5, 1) - .5; if (S.rm || st.sit > .7 || l.s < .3) l.p += e; else if (MX.mod(l.p, 1) > st.duty) l.p += Math.max(e * 5 * dt, -dp * .8); });   // 山の数を変える時は、浮いている足だけで合わせる（着いている足はすべらない）
    const n = FILES.filter((f, i) => front() - pos[i] >= len[i] - .01).length; if (n !== st.n){ st.n = n; st.bump.v = 90; if (n >= 6) st.done = true; words(); S.say(n >= 6 ? '6本とも届きました。' : `${FILES[n - 1][0]}が届きました。残り${6 - n}本です。`); } };
  let sec = 0;
  S.sim = (dt) => { if (S.rm) return false; advance(dt); if ((sec += dt) > .2){ sec = 0; words(); } return false; };
  S.rmTick = () => { for (let i = 0; i < 60; i++){ st.v = rate(); st.sit = st.v ? 0 : 1; advance(1 / 60); } words(); };
  S.draw = () => { g.drawImage(body, 0, 0, W, H); const low = LG * .5, sink = st.sit * low;
    g.save(); g.beginPath(); g.rect(X0, 0, X1 - X0, H); g.clip();
    FILES.forEach((f, i) => { const x = X1 + front() - pos[i] - len[i]; if (x < X1 && x + len[i] > X0) { g.drawImage(box[i], x, YT - BH + sink, len[i], BH); label(i, x); } });
    const lift = small ? 20 : 25, L1 = LG * .56, L2 = LG * .58; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < NL; i++){ const p = MX.mod(leg[i].p, 1), up = p < st.duty ? 0 : Math.sin(Math.PI * (p - st.duty) / (1 - st.duty)), q = (p - st.duty) / (1 - st.duty), dx = STR * (p < st.duty ? p / st.duty - .5 : .5 - (q - Math.sin(TAU * q) / TAU * .55)), act = leg[i].s * (1 - st.sit), bx = X0 + 4 + (i + .5) * SP, x = bx + dx * act, y = YT + 3 + up * lift * act + Math.max(sink, low * (1 - leg[i].s)), k = MX.ik2(bx, YB + 2, x, y, L1, L2, 1), c = mix(INK, RED, clamp(up * 2.4) * act);
      g.strokeStyle = c; g.lineWidth = small ? 5 : 7.5; g.beginPath(); g.moveTo(bx, YB + 2); g.lineTo(k.ax, k.ay); g.stroke(); g.lineWidth = small ? 3.4 : 5; g.beginPath(); g.moveTo(k.ax, k.ay); g.lineTo(x, y); g.stroke(); g.fillStyle = PINK; g.beginPath(); g.arc(k.ax, k.ay, small ? 1.3 : 2, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, small ? 4.6 : 7, 3, 0, 0, TAU); g.fill(); } g.restore();
    // 両はしの門
    const b = st.bump.x * (small ? .3 : 1), y0 = small ? YT - BH - 12 : 0, y1 = small ? YB + 15 : H; g.fillStyle = INK; g.fillRect(0, y0, X0, y1 - y0); g.fillRect(X1 + b, y0, GW + 20, y1 - y0); g.fillStyle = RED; g.fillRect(X0 - 4, YT - BH - 8, 4, BH + low + 8); g.fillRect(X1 + b, YT - BH - 8, 4, BH + low + 8); };
  leg.forEach((l, i) => { l.s = under(X0 + 4 + (i + .5) * SP); }); mark(0); words();
  S.reset = () => { Object.assign(st, { off:0, n:0, done:false, pause:false, line:0 }); mark(0); words(); };
  const rb = $$(S.box, '[role=radio]'); S.auto = [[.01, () => S.reset()], [3.4, () => S.tap(rb[1], () => setLine(1))], [8.4, () => S.tap(rb[2], () => setLine(2))], [11.6, () => S.tap(rb[0], () => setLine(0))]]; S.period = 21;
}); }
IT.legs = { name:'足の波が箱を運ぶ送信の画面', en:'Leg-wave upload progress', wide:true, h:430, init:legs, tags:['進み具合', '待つ', 'アップロード', 'ヤスデ'],
  desc:'ずらりと並んだ足が、順に少しずつ遅れて動き、動画の入った箱を右へ運びます。箱が門に入った分だけ数字が増えるので、「どこまで進んだか」は箱で分かります。足の波は、いまの速さを表します。波の山1つが毎秒5MBで、速い時は4つ、おそい時は1つ、切れると0になって、足をたたみ、箱を下ろします。もとはヤスデの足並みです。くるくる回るだけの印とちがい、止まっていることを隠さないので、長い送信や書き出しに合います。',
  recipe:[['足', '1000px幅で31本（23px間隔）。箱の下に来た足だけが起き上がる。着いている時間は62％（おそい時は80％）'], ['着いている足', '箱と同じ速さで40px右へ動く。すべらない'], ['戻る足', '最大25px下がりながら左へ戻る。下がるほど朱色 #dc3d20 になる'], ['波の山の数', '毎秒のMB ÷ 5。速い＝4つ、おそい＝1つ、切れた＝0。数字と文でも書く'], ['速さ', '速い 毎秒20MB（160px）／おそい 5MB（40px）／切れた 0。箱の長さは1MB＝8px'], ['止まった時', '0.5秒ほどで止まり、足をたたんで、箱が36px下がる'], ['数字', '門を通った箱の長さ ÷ 全部の長さ。せまい画面では、箱に番号と容量だけを書き、名前は下の一覧で全部見せる']],
  reduce:'足は止まったままで、箱の位置・数字・残り時間だけが1秒ごとに変わります。',
  prompt:'動画6本を編集室へ送る、アップロードの画面を作ってください。桃色の紙 #f7d8cd に、墨青 #1f3a4d と朱 #dc3d20 の二色刷り風。上に「編集室へ送っています」と残り時間、右上に大きな％。中央は幅いっぱいの帯で、左はしに「この端末」、右はしに「編集室」の墨青の門（幅118px、残りの件数・届いた件数）、その間を、ファイル名と容量を書いた箱（高さ92px、長さは1MB＝8px。すき間なくつなぐ）が右へ進みます。箱の下には、23px間隔で31本の足を並べ、箱を下から支えて運びます。足1本の1周：62％の時間は足先が箱の底に着き、箱と同じ速さで右へ40px動く（すべらせない）。残り38％は、25px下がりながら左へ戻る。着いている足は墨青、戻る足は下げた量に合わせて朱色にします。箱のない所の足は、たたんで休ませます。波には意味を持たせます。足の列の中に見える波の山の数＝毎秒のMB÷5（毎秒20MBなら4つ、5MBなら1つ、切れたら0）。となりの足は、山の数÷31 周ずつ遅らせます。足の下に「毎秒20MB（山4つ）」「山1つ＝毎秒5MB」と文字でも書きます。足は2本の骨の逆運動学で曲げ、ひざに小さな点を打ち、付け根を太く、先を細く。％は、右の門を通った箱の長さから出します。速さが変わったら、箱と足の両方を同じ値から計算し、波だけが元気に動き続けることがないようにします。回線が切れたら0.5秒ほどで両方止め、足を全部たたんで箱を36px下ろし、「回線が切れました。つながると、続きから送ります。」と文でも出します。「一時停止／続きから送る」のボタンと、見本用の回線の切り替え（速い・おそい・切れた。ラジオボタン）を付け、帯には role=progressbar と aria-valuenow を付け、1件届くたびに読み上げてください。せまい画面では、門を14pxの細い柱にし、箱には番号と容量だけを書いて、番号・ファイル名・容量の一覧（届いた物は墨青で塗る）を下に置きます。動きを減らす設定では、足を止めて、箱の位置と数字を1秒ごとに替えてください。',
  code:`// 足先：p は 0〜1 の1周。着いている間は箱と同じ速さで動く
const STRIDE = 40, DUTY = .62, LEGS = 31, MB_PER_CREST = 5;
function toe(p){
  if (p < DUTY) return { x: STRIDE * (p / DUTY - .5), down: 0 };
  const u = (p - DUTY) / (1 - DUTY);
  return { x: STRIDE * (.5 - u), down: 25 * Math.sin(Math.PI * u) };
}
// 箱と足を、同じ速さから動かす。0 なら両方止まる
const v = mbPerSec * 8;                      // 1MB = 8px
const crests = mbPerSec / MB_PER_CREST;      // 波の山の数 = 速さ
offset += v * dt;
phase  += v * dt / (STRIDE / DUTY);
legs.forEach((leg, i) => {
  const t = toe((((phase - i / LEGS * crests) % 1) + 1) % 1);   // となりは少し遅れる
  leg.reach(leg.baseX + t.x, boxBottom + t.down);             // 2本の骨の逆運動学
});` };
NOTE.legs = { source:[['ヤスデの足並みの波（キシャヤスデの実測。体の中に波が約3つ）', 'https://arxiv.org/pdf/2504.04173']], checked:CK, verify:'足が少しずつ遅れて動き、体の中に波が約3つできることを借りました。本物は、足が地面を後ろへ押して体が進み、波は尾から頭へ走ります。見本では足を上へ向け、波を箱の進む向きに合わせました。波の山の数で速さを表すのは、見本のために決めた約束です。ファイルと回線の速さは架空です。' };

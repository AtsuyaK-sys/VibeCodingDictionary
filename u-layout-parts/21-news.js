/* ---------- 折りたたみ新聞 ---------- 紙面は3枚の本物の面。右の1面から左へ開く。下の絵は3面を通して1本につながっている */
const PRESS = { body:['道を広げる工事で、駅舎は取りこわされる予定だった。「どかせばいい」。3年前、駅前のパン屋のひと言が始まりだ。', '床下に鉄のはりを入れ、24台のジャッキで持ち上げる。重さは62トン。1分に16センチ、歩くよりずっとおそい。', '正午、駅舎は新しい土台に下りた。改札の時計は止まらずに、12時を指していた。'] };
// 駅舎は、矢印と「48m」の下を通れる高さにする
const pressSt = (x) => `translate(${x.toFixed(1)} 0) translate(100 116) scale(.82) translate(-100 -116)`;
const pressArt = (u) => { let s = ''; const I = '#1b1918', R = '#d8391f'; for (let x = -10; x < 880; x += 17) s += `<path d="M${x} 126h9v5h-9z" fill="${I}"/>`; let win = ''; for (const x of [18, 46, 128, 156]) win += `<path d="M${x} 56h22v26h-22z" fill="#dedacd"/><path d="M${x + 11} 56v26M${x} 69h22" stroke="${I}" stroke-width="2"/>`; let bd = ''; for (let y = 88; y < 104; y += 5) bd += `<path d="M10 ${y}H190" stroke="#dedacd" stroke-width="1" opacity=".5"/>`;
  return `<svg viewBox="0 0 870 140" aria-hidden="true"><defs><pattern id="${u}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="2.5" cy="2.5" r="1.25" fill="${I}"/></pattern></defs><g class="far"><path d="M0 116V-20C50 -44 84 -96 128 -84C176 -70 196 -24 250 -30C318 -40 350 -128 408 -118C462 -108 480 -40 540 -34C610 -28 640 -98 700 -92C760 -84 800 -36 870 -52V116Z" fill="url(#${u})" opacity=".3"/><path d="M40 -140H190M80 -128H236M640 -150H800M690 -138H846" stroke="${I}" stroke-width="5" opacity=".55"/></g><circle class="sun" cx="626" cy="40" r="19" fill="${R}"/>
  <path d="M0 116V74C60 40 120 52 176 72C240 30 330 14 420 58C480 40 520 44 566 66C640 22 730 20 790 52C830 40 850 44 870 50V116Z" fill="url(#${u})" opacity=".55"/><path d="M0 120H870M0 125H870" stroke="${I}" stroke-width="2.4"/>${s}
  <path transform="${pressSt(43)}" d="M3 116V54H-7L19 24H181L207 54H197V116Z" fill="#dedacd" fill-opacity=".72" stroke="${R}" stroke-width="3" stroke-dasharray="9 6"/><path transform="${pressSt(657)}" d="M3 116V54H-7L19 24H181L207 54H197V116Z" class="old" fill="none" stroke="${I}" stroke-width="2" stroke-dasharray="3 6"/>
  <path d="M576 17H286M286 17l14-8M286 17l14 8" stroke="${R}" stroke-width="4.5" fill="none"/><g class="km"><path d="M404 5h68v24h-68z" fill="#dedacd"/><text x="438" y="26" text-anchor="middle" font-size="25" font-weight="900" fill="${I}">48m</text></g>
  <g class="st"><path d="M-4 109H204V116H-4z" fill="${R}"/><path d="M4 48H196V110H4z" fill="${I}"/><path d="M-10 52L18 18H182L210 52Z" fill="${I}"/><path d="M26 24H174M18 33H182M10 42H190" stroke="#dedacd" stroke-width="1.4" opacity=".7"/><path d="M70 50L100 12L130 50Z" fill="${I}" stroke="#dedacd" stroke-width="2.5"/><circle cx="100" cy="37" r="9" fill="#dedacd"/><path d="M100 31V37" stroke="${R}" stroke-width="2.4"/>${win}<path d="M78 62h44v48h-44z" fill="#dedacd"/><path d="M100 62v48M78 80h44" stroke="${I}" stroke-width="2"/>${bd.replace(/M10/g, 'M10').replace(/H190/g, 'H74')}</g></svg>`; };
IT.news = { name:'たたんだ新聞を開くたび、3秒・30秒・3分の紙面になる', en:'Newspaper That Unfolds in Three Depths', h:580, wide:true, tags:['新聞', '縦書き', '折りたたみ', '立体の動き'],
  desc:'木造の駅舎を、こわさずに48メートル動かした日の新聞。1面だけなら見出し、2面まで開くと何が起きたか、ぜんぶ開くとくわしい話が読めます。どこで止めても、1つの紙面として読み終われます。下の絵は折り目を越えてつながっていて、ぜんぶ開くと、駅舎が線路の上を新しい場所まで動きます。スマホでは、絵を1面の下の帯1本にまとめ、開くたびに引いて見せます。長い記事の入口、特集ページ、報告書のまとめに。',
  init:(el) => { const id = 'nw' + Math.random().toString(36).slice(2, 8); return lay(el, 'news', `
    <p class="mx-u-layout-sr" aria-live="polite"></p>
    <div class="big" aria-hidden="true"><b>3</b><b>0</b><i>秒</i><i>分</i></div><p class="cap"></p>
    <div class="pp"><section class="pg a"><p class="mast"><b>谷の新聞</b><span>11月9日　号外</span></p><p class="hl">駅舎、<br>歩く。</p><div class="art">${pressArt(id + 'a')}</div><u class="sh"></u></section>
      <div class="hb"><section class="pg b"><p class="mast"><span>2面　できごと</span></p><div class="vt"><p class="sub">築<s>96</s>年の駅舎を、<br><s>48</s>メートル動かした</p><p class="lead">水野原駅の木造駅舎が9日、線路ぞいの広場へ引っこした。建物を持ち上げ、レールにのせて押す「曳家（ひきや）」で、朝7時から5時間かけて動かした。</p></div><div class="art">${pressArt(id + 'b')}</div><u class="sh"></u></section>
        <div class="hc"><section class="pg c"><p class="mast"><span>3面　くわしい話</span></p><div class="vt"><p class="kick">パン屋の、ひと言から</p>${PRESS.body.map(t => `<p class="body">${t.replace(/(\d\d)/g, '<s>$1</s>')}</p>`).join('')}</div><div class="art">${pressArt(id + 'c')}</div><u class="sh"></u></section></div></div></div>
    ${seg('新聞の開き方', ['1面だけ', '2面まで', 'ぜんぶ開く'])}`, (S) => {
    const { g, w, h, nar, dpr } = S, hb = S.$('.hb'), hc = S.$('.hc'), sB = S.$('.b .sh'), sC = S.$('.c .sh'), st = S.$$('.st'), cap = S.$('.cap'), [d3, d0] = S.$$('.big b'), [sec, min_] = S.$$('.big i'), sr = S.$('[aria-live]'), AX = nar ? 'X' : 'Y', SG = nar ? 1 : -1;
    const desk = sheet(w, h, dpr, (q) => { const l = q.createRadialGradient(w * .5, h * .3, 20, w * .5, h * .4, max(w, h) * .8); l.addColorStop(0, '#312c29'); l.addColorStop(1, '#171413'); q.fillStyle = l; q.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < w * h / 60; i++){ q.fillStyle = `rgba(255,230,210,${r() * .035})`; q.fillRect(r() * w, r() * h, 1.2, 1.2); } });
    const AN = [[178, 178], [0, 178], [0, 0]], hinge = new Mv(AN[0]);
    /* 時間の数字：[3のx, 上, 大きさ, 0のx, 単位のx, 単位の上, 単位の大きさ]。大きさは100pxの何倍か */
    const yA = nar ? 10 + S.$('.pp').offsetHeight : 0, yB = yA + (nar ? hb.offsetHeight : 0);
    const q = min(1, w / 286), N = nar ? [[14, yA + 56, 2.5 * q, 150 * q, 170 * q, yA + 56 + 112 * q, .96 * q], [14, yB + 52, 1.5 * q, 104 * q, 200 * q, yB + 52 + 68 * q, .62 * q], [w - 66, h - 86, .3, w - 66, w - 46, h - 81, .21]] : [[52, 88, 4.3, 300, 332, 316, 1.7], [40, 150, 2.15, 168, 42, 372, .84], [w - 192, h - 58, .5, w - 192, w - 158, h - 45, .34]], num = new Mv(N[0]);
    const CAP = ['見出しを読む', '何が起きたか、分かる', 'ぜんぶ、くわしく読む'], CP = nar ? [[16, yA + 26], [16, yB + 24], [12, h - 88]] : [[58, 62], [44, 116], [w - 118, h - 41]];
    // スマホ：絵は1面の下の帯1本だけ。開くたびに引いて、駅舎 → 矢印 → 新しい場所まで見せる
    const sv = S.$('.a .art svg'), km = S.$('.a .km'), AW = S.$('.a .art').offsetWidth, AH = S.$('.a .art').offsetHeight, VW = [286, 580, 870], view = new Mv([VW[0]]);
    let p = 99, ze = 0, zf = 0, trav = 0, held = 0;
    const setCap = (i) => { cap.textContent = CAP[i]; cap.style.left = CP[i][0] + 'px'; cap.style.top = CP[i][1] + 'px'; cap.dataset.s = i; }; setCap(0);
    S.go = (i, prev) => { p = 0; zf = ze; hinge.go(AN[i], prev === 2 && i === 0 ? 0 : 0, abs(i - prev) > 1 ? 2.2 : 1.5, ease.inOutCubic); num.go(N[i], 0, 1.1, ease.inOutCubic); view.go([VW[i]], .15, 1.5, ease.inOutCubic); held = 0; };
    S.say = (i) => { sr.textContent = ['1面。駅舎、歩く。', '2面まで開きました。', '3面まで、ぜんぶ開きました。'][i]; };
    S.tick = (dt) => { p += dt; hinge.step(dt); num.step(dt); view.step(dt); ze = lerp(zf, S.cur === 1 ? 1 : 0, clamp(p / .5)); held += dt; const to = S.cur === 2 ? clamp((held - 2.1) / 5) : 0; trav = S.cur === 2 ? to : max(0, trav - dt * 1.6); };
    S.draw = () => {
      g.drawImage(desk, 0, 0, w, h);
      let [b, c] = hinge.v; if (hinge.k < 1 && abs(hinge.a[0] - hinge.b[0]) > 9 && abs(hinge.a[1] - hinge.b[1]) > 9){ const k = hinge.k, open = hinge.b[1] < 9; const f = (x) => ease.inOutCubic(clamp(x)); b = 178 * (open ? 1 - f(k * 1.8) : f(k * 1.8 - .8)); c = 178 * (open ? 1 - f(k * 1.8 - .8) : f(k * 1.8)); }
      hb.style.visibility = b > 91 ? 'hidden' : 'visible'; hc.style.visibility = b > 91 || c > 91 ? 'hidden' : 'visible';
      hb.style.transform = `rotate${AX}(${(SG * b).toFixed(2)}deg)`; hc.style.transform = `rotate${AX}(${(SG * c).toFixed(2)}deg)`; sB.style.opacity = (sin(min(90, b) * PI / 180) * .72).toFixed(3); sC.style.opacity = (sin(min(90, b + c) * PI / 180) * .72).toFixed(3);
      const v = num.v, put = (e, x, y, s) => { e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(4)})`; }; put(d3, v[0], v[1], v[2]); put(d0, v[3], v[1], v[2]); put(sec, v[4], v[5], v[6]); put(min_, v[4], v[5], v[6]); d0.style.opacity = ze; const m = S.cur === 2 ? clamp(p / .7 - .5) : 1 - clamp(p / .5); min_.style.opacity = p > 9 ? +(S.cur === 2) : m; sec.style.opacity = p > 9 ? +(S.cur !== 2) : S.cur === 2 ? ze : (1 - m) * abs(cos(PI * num.k));
      if (nar){ const vw = view.v[0], vh = vw * AH / AW, ls = max(1, .6 * vw / AW); sv.setAttribute('viewBox', `${(870 - vw).toFixed(1)} ${(140 - vh).toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`); km.setAttribute('transform', `translate(438 28) scale(${ls.toFixed(3)}) translate(-438 -28)`); }
      if (+cap.dataset.s !== S.cur && p > .45) setCap(S.cur); cap.style.opacity = p < .45 ? 1 - clamp(p / .3) : clamp((p - .9) / .4);
      // 駅舎：少し押しては、少し止まる
      const n = 22, a = trav * n, i = floor(a), k = min(1, (i + ease.inOutSine(a - i)) / n), x = lerp(657, 44, trav >= 1 ? 1 : S.cur === 2 ? k : ease.inOutSine(trav)); for (const e of st) e.setAttribute('transform', pressSt(x));
    };
  }, { seq:[[2.6, 1], [6.8, 2]], still:18 }); },
};

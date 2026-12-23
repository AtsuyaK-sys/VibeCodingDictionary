/* ---------- 人が来ると字が変わる ---------- 「人」の2画を、「にんべん」の2画へ動かす。となりの字は、細くなって場所をゆずる */
IT.hito = { name:'「人」がとなりに立つと、木は「休」、言は「信」、動は「働」になる', en:'When Someone Stands Beside', h:560, wide:true, tags:['漢字', '切り紙', '部首', '募集の画面'],
  desc:'紙を切りぬいたような「木・言・動」が3つ並んでいます。白い「人」が2本の足で歩いて来て、となりで背すじをのばすと「にんべん」に変わり、字が場所をゆずって「休む・信じる・働く」になります。1人目が通りすぎると字は元へもどり、おしまいに3人が来て、3つともそろいます。ボランティアの募集、福祉や地域の活動、人を迎える会社の画面に。',
  init:(el) => type(el, 'hito', 12.4, `
    <p class="mx-u-type-sr">木に人がよりそうと「休」、言に人がよりそうと「信」、動に人がよりそうと「働」になります。</p>
    ${[['木', '一本で、立っている', '休む', '腰をおろして、話を聞く'], ['言う', 'ことばだけが、残る', '信じる', '約束の時間に、かならず行く'], ['動く', 'ひとりで、いそがしい', '働く', '買い物の荷物を、半分持つ']].map(a => a.map((v, i) => i % 2 ? v.replace(/(.+、)(.+)/, '<i>$1</i><i>$2</i>') : v)).map(a => `<div class="lab"><b>${a[0]}</b><span>${a[1]}</span></div><div class="lab"><b>${a[2]}</b><span>${a[3]}</span></div>`).join('')}
    <div class="bar"><b>となりに、ひとり。</b><span>ひばり町「となりの手」　<i>見守りの仲間を募集</i><br>月2回から　<i>説明会　5月15日（土）10時</i></span></div>`, (S) => {
    const { g, w, h, nar, dpr } = S, NAVY = '#1f2c5a', PINK = '#f3b3a6', WHITE = '#fffaf0', D = max(1, dpr);
    const G = nar ? min(w * .5, h * .215) : min(w * .3, h * .53), CELL = nar ? [0, 1, 2].map(i => [w * .3, h * (.125 + i * .245)]) : [.185, .5, .815].map(x => [w * x, h * .345]), lab = S.$$('.lab');
    lab.forEach((e, i) => { const [x, y] = CELL[i >> 1]; e.style.left = (nar ? w * .575 : x - w * .15) + 'px'; e.style.width = (nar ? w * .425 : w * .3) + 'px'; e.style.top = (nar ? y - 36 : y + G * .5 + 14) + 'px'; });
    const grain = (c, W, H, k, seed) => { const r = rng(seed); c.save(); c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < W * H / 22; i++){ c.fillStyle = r() < .5 ? `rgba(255,255,255,${k * r()})` : `rgba(10,0,20,${k * r()})`; c.fillRect(r() * W, r() * H, 1 + r() * 2.4, .8); } c.restore(); };
    const bg = sheet(w, h, D, (c) => { c.fillStyle = PINK; c.fillRect(0, 0, w, h); grain(c, w, h, .1, 3); });
    const M = 22, FONT = `900 ${G}px ${GO}`, SH = (c) => { c.shadowColor = 'rgba(90,20,20,.42)'; c.shadowBlur = 7 * D; c.shadowOffsetX = 3 * D; c.shadowOffsetY = 5 * D; };
    /* 字を紙から切り出し、墨のある左右の端を測る */
    let part = [];
    const cutOut = (ch) => { const c0 = sheet(G + M * 2, G + M * 2, D, (c) => { c.font = FONT; c.fillStyle = NAVY; c.fillText(ch, M, M + G * .88); grain(c, G + M * 2, G + M * 2, .1, 7); }), n = c0.width, e = c0.getContext('2d').getImageData(0, 0, n, n).data; let a = n, b = 0; for (let i = 3; i < e.length; i += 4) if (e[i] > 60){ const x = (i >> 2) % n; if (x < a) a = x; if (x > b) b = x; } return { c:c0, l:a / D - M, r:b / D - M }; };
    const make = () => { part = [...'木言動'].map(cutOut); }; make(); S.fonts(FONT, '木言動', make);
    /* 人 ⇄ にんべん。画＝[始点, まがりの点, 終点, 太さ, 太さ]（1＝1字の大きさ） */
    const HITO = [[[.525, .04], [.52, .60], [.06, .90], .15, .125], [[.512, .29], [.60, .68], [.945, .895], .10, .15]], NIN = [[[.275, .035], [.20, .34], [.035, .54], .125, .10], [[.215, .36], [.215, .66], [.215, .965], .13, .13]];
    const stroke = (s, ox, oy) => { const L = [], R = [], n = 16, [a, c, b, w0, w1] = s; for (let i = 0; i <= n; i++){ const t = i / n, u = 1 - t, x = u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], y = u * u * a[1] + 2 * u * t * c[1] + t * t * b[1], dx = 2 * u * (c[0] - a[0]) + 2 * t * (b[0] - c[0]), dy = 2 * u * (c[1] - a[1]) + 2 * t * (b[1] - c[1]), l = hypot(dx, dy) || 1, q = lerp(w0, w1, t) / 2; L.push([x - dy / l * q, y + dx / l * q]); R.unshift([x + dy / l * q, y - dx / l * q]); } const P2 = [...L, ...R]; P2.forEach((p, i) => { const X = ox + p[0] * G, Y = oy + p[1] * G; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
    const mix = (a, b, k) => a.map((v, i) => Array.isArray(v) ? v.map((q, j) => lerp(q, b[i][j], k)) : lerp(v, b[i], k));
    /* k：0＝人、1＝にんべん。ph：歩く足の進み */
    const person = (x, y, k, ph) => { const go = 1 - k, open = 1 - go * .68 * (.5 - .5 * cos(ph)), body = mix2(open), up = go * .03 * (.5 - .5 * cos(ph)); g.save(); SH(g); g.fillStyle = WHITE; const st = body.map((s, i) => mix(s, NIN[i], k)), oy = y - G * .5 - up * G; g.beginPath(); stroke(st[0], x, oy); stroke(st[1], x, oy); g.fill('nonzero'); g.restore(); };
    const mix2 = (o) => HITO.map((s, i) => { const f = s[2], m = .53; return [s[0], [lerp(m, s[1][0], .4 + .6 * o), s[1][1]], [lerp(m, f[0], o), f[1] + (1 - o) * .045], s[3], s[4]]; });
    /* だれが・いつ・どこへ。[着く秒, 去る秒] を字ごとに */
    const WK = 1.35, PLAN = [{ from:[-G * 1.1, null], stops:[[0, 2.0, 3.7], [1, 5.05, 6.75], [2, 8.1, 99]] }, { stops:[[1, 10.55, 99]] }, { stops:[[0, 10.95, 99]] }];
    const ok = (c, t) => { let k = 0; for (const p of PLAN) for (const [i, a, b] of p.stops) if (i === c) k = max(k, pr(t, a, .5, (q) => ease.outBack(q, .7)) * (1 - pr(t, b, .3, ease.inOutCubic))); return k; };
    S.draw = (T) => {
      g.drawImage(bg, 0, 0, w, h);
      // 人は、字の紙の下をくぐって歩く。だから、通っている間も、字の形はくずれない
      PLAN.forEach((p, n) => { let i = p.stops.findIndex(([, a]) => T < a); if (i < 0) i = p.stops.length; const cur = p.stops[i - 1], nx = p.stops[i]; let x, y, k = 0, ph = 0; const org = (c) => [CELL[c][0] - G / 2, CELL[c][1]];
        if (cur && T < cur[2]){ [x, y] = org(cur[0]); k = pr(T, cur[1], .5, (q) => ease.outBack(q, .7)); }
        else { const t1 = nx[1], to = org(nx[0]), A = cur ? org(cur[0]) : [-G * 1.15, to[1]], t0 = cur ? cur[2] : t1 - WK - (nar ? 0 : nx[0] * .75), q = pr(T, t0 + (cur ? .12 : 0), t1 - t0 - (cur ? .12 : 0), (v) => lerp(v, ease.inOutQuad(v), .5)); if (T < t0) return; x = lerp(A[0], to[0], q); y = lerp(A[1], to[1], q); k = cur ? 1 - pr(T, cur[2], .25) : 0; ph = q * TAU * max(2, round((t1 - t0) * 2.1)); }
        person(x, y, k, ph); });
      CELL.forEach(([cx, cy], i) => { const p = part[i], k = ok(i, T), sc = lerp(1, G * .645 / (p.r - p.l), k), x = cx + G * .175 * k, W = p.c.width / D;
        g.save(); SH(g); g.translate(x, cy); g.scale(sc, 1); g.drawImage(p.c, -(p.l + p.r) / 2 - M, -G * .5 - M, W, W); g.restore();
        const v = clamp(k * 1.4 - .3); lab[i * 2].style.opacity = 1 - clamp(k * 2.5); lab[i * 2 + 1].style.opacity = v; });
    };
  }),
  recipe:[['画面', '同じ大きさの漢字3つを、左右のまん中が18.5%・50%・81.5%になるように並べる。1字は画面の幅の30%（高さの53%まで）。下に言葉23px・説明14.5px、いちばん下に見出し30pxと案内14px'], ['書体', '漢字はゴシックのいちばん太い字（Noto Sans JP 900）。「人」と「にんべん」は、画2本を自分で描く。1本＝始点・まがりの点・終点・太さ2つ'], ['色', '桃 #f3b3a6 の紙、紺 #1f2c5a の字、人だけ白 #fffaf0。影は右へ3px・下へ5px・ぼかし7pxで、紙を1枚のせた厚み'], ['歩く', '「人」の2画の先を開いたり閉じたりして、1.35秒でとなりへ。閉じた時に体が1字の3%だけ上がる。字を通りすぎる時は、紺の紙の下をくぐる'], ['よりそう', '着いてから0.5秒（少し行き過ぎてもどる）。右の画が立って「にんべん」になり、同時に、となりの字が横幅を縮めて（できあがりの字の64.5%）右へ寄る'], ['順番', '2.0秒 休む → 5.05秒 信じる → 8.1秒 働く。人が去ると0.3秒で元の字へもどる。10.55秒と10.95秒に2人目・3人目が着き、3つともそろう'], ['スマホ', '3字を縦に並べ、言葉は右に置く。人は上から下へ進む']],
  reduce:'「休・信・働」の3つがそろった、12.4秒の1枚で止めます。',
  prompt:`見守りボランティアの募集画面を、漢字だけで作ってください。「木・言・動」の3字のとなりに「人」が歩いて来て、「休・信・働」に変わります。Canvas と HTML の文字だけで作ります。
・主役：画面いっぱいの漢字3つ。1字は画面の幅の30%。左右の中心は18.5%・50%・81.5%。
・書体：ゴシックのいちばん太い字（900）。
・見た目：紙を切りぬいて置いた感じ。桃色 #f3b3a6 の紙、紺 #1f2c5a の字、人だけ白 #fffaf0。どの字にも、右へ3px・下へ5px・ぼかし7pxの影を付け、紙のざらつきをごく弱くのせる。使う色はこの3色だけ。
・字の下：23pxの太字で「木」「言う」「動く」、その下に14.5pxの短い説明。人が来たら「休む：腰をおろして、話を聞く」「信じる：約束の時間に、かならず行く」「働く：買い物の荷物を、半分持つ」に替える。
・いちばん下：左に30pxの「となりに、ひとり。」、右に募集の案内を14pxで2行。
・「人」の作り方：2本の画を、始点・まがりの点・終点・太さで描く。歩く時は、2つの足先を開いたり閉じたりする。別の字を通りすぎる時は、紺の字の紙の下をくぐらせ、字の形をかくさない。
・よりそう動き（いちばん大事）：となりに着いたら、0.5秒で2本の画の数値を「にんべん」の形へ動かす。左の画は短く、右の画はまっすぐ立つ。同じ0.5秒で、となりの字が横幅を約64%に縮めながら右へ寄り、場所をゆずる。正しい1つの漢字に見える所で止める。
・順番：1人目が左から来て、2秒で「休」。1.7秒とどまって次へ歩き、5.05秒で「信」、8.1秒で「働」。人が去った字は0.3秒で元の形へもどる。そのあと左から2人が来て、10.55秒と10.95秒に着き、3つの字が全部そろって終わる。
・スマホ：3字を縦に並べ、言葉は字の右に置く。人は上から下へ歩く。
・読み上げ：「木に人がよりそうと休」のように、3つの変化を文で伝える。動きを減らす設定では、3つそろった画面で止める。
・入れない物：人の絵、顔、ハートや握手の絵。`,
  code:`// 画1本＝[始点, まがりの点, 終点, 太さ, 太さ]（1＝1字の大きさ）
const 人       = [[[.525,.04],[.52,.60],[.06,.90],.15,.125], [[.512,.29],[.60,.68],[.945,.895],.10,.15]];
const にんべん = [[[.275,.035],[.20,.34],[.035,.54],.125,.10], [[.215,.36],[.215,.66],[.215,.965],.13,.13]];
const k = easeOutBack(clamp((t - 着いた時刻) / 0.5));
画 = 人.map((s, i) => まぜる(s, にんべん[i], k));     // 全部の数を同じ割合で動かす
// となりの字は、横だけ縮めて右へ寄る
ctx.translate(中心x + 字 * 0.175 * k, 中心y);
ctx.scale(lerp(1, 字 * 0.645 / 元の幅, k), 1);`,
};

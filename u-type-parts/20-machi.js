/* ---------- 歩いて書く「町」 ---------- 1000の長さ＝1km。「町」の7画を、町じゅうの道の一部にまぎれさせておき、筆順どおりに歩く */
IT.machi = { name:'筆順どおりに歩くと、地図に「町」の字が残る', en:'Writing a Kanji on Foot', h:580, wide:true, tags:['漢字', '地図', '筆順', '引きのカメラ'],
  desc:'赤い点が、町の道を歩いていきます。近くで見ると、ただの散歩です。地図が引いていくと、歩いた跡が、筆順どおりに書いた大きな「町」の1字だったと分かります。どの道も本物の道の続きなので、赤い線がなければ字は見つかりません。街歩きや地域の催しの案内、道順そのものを題名にしたい画面に。',
  init:(el) => type(el, 'machi', 11.8, `
    <p class="mx-u-type-sr">地図の上に、赤い線で「町」の字が書かれています。</p>
    <div class="pan"><h3>町を、<br>書く。</h3><p class="d">第12回 まちあるき<br>5月9日（日）9時　駅前に集合</p>
      <ol>${['とうふ屋の角から', '柿の木坂へ', '床屋のうらを抜け', '銭湯の前を東へ', '川ぞいの土手', '朝顔商店街', '公園で、はねる'].map((t, i) => `<li><b>${i + 1}</b>${t}</li>`).join('')}</ol>
      <p class="km">歩いた長さ（点線はバス）<br><b>0.0</b> km</p></div>`, (S) => {
    const { g, w, h, nar } = S, INK = '#22302b', RED = '#e0342a', LAND = '#d7dcc8', HOUSE = '#bfc7ae', ROAD = '#fcfbf5', li = S.$$('li'), km = S.$('.km b');
    const MX0 = nar ? 0 : w * .31, MW = w - MX0, MH = nar ? h - 250 : h, r = rng(77);
    const wp = (x, y) => [x + 24 * noise(x / 330, y / 330, 3) + 5 * noise(x / 90, y / 90, 9), y + 24 * noise(x / 330, y / 330, 14) + 5 * noise(x / 90, y / 90, 21)];     // 道をわずかに曲げる
    const line = (P0, st = 24) => { const o = []; for (let i = 0; i < P0.length - 1; i++){ const [a, b] = [P0[i], P0[i + 1]], n = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / st)); for (let k = i ? 1 : 0; k <= n; k++) o.push(wp(lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n))); } return o; };
    /* 「町」の7画（筆順どおり）。横折れとはねは、折れ線にする */
    const ST = [[[112, 252], [122, 752]], [[112, 252], [420, 240], [416, 744]], [[266, 246], [268, 746]], [[118, 498], [418, 488]], [[122, 750], [416, 742]], [[505, 214], [965, 204]], [[742, 210], [744, 800], [727, 838], [648, 806]]].map(s => line(s, 12));
    const XS = [-820, -690, -560, -410, -250, -70, 117, 267, 418, 580, 743, 890, 1040, 1210, 1390, 1560, 1700], YS = [-760, -620, -480, -330, -180, -40, 90, 252, 360, 493, 615, 747, 880, 1010, 1160, 1320, 1470, 1620];
    const yAt = (j, x) => j === 7 ? lerp(252, 200, inv(100, 1000, x)) : YS[j];                 // 上の横の道は、右上がり
    /* 道と家。字の画がのる道も、ほかの道と同じ太さ・色で町のはしまで続ける */
    const roads = [[], [], []], houses = new Path2D(), parks = new Path2D(); const poly = (P2, q) => { q.forEach((p, i) => i ? P2.lineTo(...p) : P2.moveTo(...p)); P2.closePath(); };
    XS.forEach((x, i) => { for (let j = 0; j < YS.length - 1; j++){ const maj = [6, 7, 8, 10].includes(i); if (!maj && r() < .2)continue; roads[maj ? 1 : r() < .3 ? 0 : 2].push(line([[x, yAt(j, x)], [x, yAt(j + 1, x)]])); } });
    YS.forEach((_, j) => { for (let i = 0; i < XS.length - 1; i++){ const maj = [7, 9, 11].includes(j); if (!maj && r() < .2) continue; roads[maj ? 1 : r() < .3 ? 0 : 2].push(line([[XS[i], yAt(j, XS[i])], [XS[i + 1], yAt(j, XS[i + 1])]])); } });
    const PARK = ['10,12', '9,12', '3,8', '12,4', '1,12', '13,14'], river = line([[-900, 1010], [-560, 930], [-250, 950], [60, 850], [420, 838], [600, 950], [900, 990], [1210, 900], [1500, 960], [1800, 880]], 30);
    for (let i = 0; i < XS.length - 1; i++) for (let j = 0; j < YS.length - 1; j++){ const x0 = XS[i], x1 = XS[i + 1], y0 = max(yAt(j, x0), yAt(j, x1)), y1 = min(yAt(j + 1, x0), yAt(j + 1, x1)), m = 17; if (PARK.includes(i + ',' + j)){ poly(parks, [[x0 + m, y0 + m], [x1 - m, y0 + m], [x1 - m, y1 - m], [x0 + m, y1 - m]].map(p => wp(...p))); continue; }
      const nx = max(2, round((x1 - x0) / 36)), ny = max(2, round((y1 - y0) / 40)); for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++){ if (r() < .13 || (nx > 2 && ny > 2 && a && b && a < nx - 1 && b < ny - 1 && r() < .7)) continue; const cw = (x1 - x0 - m * 2) / nx, ch = (y1 - y0 - m * 2) / ny, X = x0 + m + a * cw + 2 + r() * 5, Y = y0 + m + b * ch + 2 + r() * 5, W = cw - 7 - r() * cw * .3, H = ch - 7 - r() * ch * .3, c = wp(X + W / 2, Y + H / 2), dx = c[0] - X - W / 2, dy = c[1] - Y - H / 2; if (river.some(p => hypot(p[0] - c[0], p[1] - c[1]) < 46)) continue; const L = r() < .3 ? .55 : 1; poly(houses, L < 1 ? [[X, Y], [X + W, Y], [X + W, Y + H * L], [X + W * .55, Y + H * L], [X + W * .55, Y + H], [X, Y + H]].map(p => [p[0] + dx, p[1] + dy]) : [[X, Y], [X + W, Y], [X + W, Y + H], [X, Y + H]].map(p => [p[0] + dx, p[1] + dy])); } }
    const pth = (L) => { const q = new Path2D(); L.forEach(o => o.forEach((p, i) => i ? q.lineTo(...p) : q.moveTo(...p))); return q; }, RP = roads.map(pth), RV = pth([river]), RAIL = pth([line([[-900, 60], [-300, 20], [200, -120], [800, -130], [1200, -30], [1800, 40]], 30)]);
    /* 近くで見えている時だけ出す、店と道の名前 */
    const TAG = [[150, 300, 'とうふ さいとう'], [150, 420, 'ポストの角'], [150, 610, 'うどん 丸や'], [300, 205, '柿の木坂'], [448, 330, 'かなもの店'], [448, 560, '井戸'], [300, 380, 'とこや'], [155, 535, 'たばこ'], [300, 455, '銭湯 つるの湯'], [230, 795, '土手の道'], [600, 170, '朝顔商店街'], [800, 245, 'パン'], [775, 420, '古本 二階堂'], [775, 610, '第二小学校'], [610, 880, 'けやき公園'], [0, 420, '畑'], [-30, 640, '車庫']].map(([x, y, s]) => [...wp(x, y), s]);
    /* 歩く時間割：1画は長さに比例、画と画の間（バス）は短く */
    const LEN = ST.map(s => { let d = 0; const a = [0]; for (let i = 1; i < s.length; i++){ d += hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); a.push(d); } return a; }), SUM = LEN.reduce((a, b) => a + b[b.length - 1], 0), T0 = .5, HOP = .42, WALK = 7.2, TM = []; { let t = T0; ST.forEach((s, i) => { const d = LEN[i][s.length - 1] / SUM * WALK; TM.push([t, t + d]); t += d + HOP; }); } const TE = TM[6][1];
    const upto = (i, k) => { const s = ST[i], a = LEN[i], d = a[a.length - 1] * k, o = [s[0]]; for (let n = 1; n < s.length; n++){ if (a[n] <= d) o.push(s[n]); else { const q = (d - a[n - 1]) / (a[n] - a[n - 1]); o.push([lerp(s[n - 1][0], s[n][0], q), lerp(s[n - 1][1], s[n][1], q)]); break; } } return o; };
    const where = (T) => { for (let i = 0; i < 7; i++){ if (T < TM[i][1]) { if (T >= TM[i][0] || !i) return [i, clamp((T - TM[i][0]) / (TM[i][1] - TM[i][0])), 0]; return [i - 1, 1, clamp((T - TM[i - 1][1]) / HOP)]; } } return [6, 1, 0]; };
    const K1 = nar ? min(MW / 1010, MH / 850) : min(MW / 1060, MH / 760), K0 = nar ? 1.9 : 2.7, CC = wp(538, 526);
    S.draw = (T) => {
      const [i, k, hop] = where(T), pts = upto(i, k), tip = pts[pts.length - 1], pos = hop && i < 6 ? [lerp(tip[0], ST[i + 1][0][0], ease.inOutSine(hop)), lerp(tip[1], ST[i + 1][0][1], ease.inOutSine(hop))] : tip;
      // カメラ：はじめは歩く人を追い、だんだん引く。引くほど、「町」のまん中へ寄せる
      const z = pr(T, 1.6, TE - 1.6 + .5, ease.inOutSine), sc = K0 * pow(K1 / K0, z), f = pow(z, 2.2), c = [lerp(pos[0], CC[0], f), lerp(pos[1], CC[1], f)]; S.cam = S.cam && T > .05 && S.camT < T ? [damp(S.cam[0], c[0], 9, min(.1, T - S.camT)), damp(S.cam[1], c[1], 9, min(.1, T - S.camT))] : c; S.camT = T;
      { const mx = (MW / 2 - 34) / sc, my = (MH / 2 - 40) / sc; S.cam[0] = clamp(S.cam[0], pos[0] - mx, pos[0] + mx); S.cam[1] = clamp(S.cam[1], pos[1] - (MH / 2 - 84) / sc, pos[1] + my); }   // 歩く人（バスの間も）を、いつも画面の中に。下は、ものさしの箱に重ならない高さまで
      const [cx, cy] = z >= 1 ? [lerp(S.cam[0], CC[0], pr(T, TE, 1)), lerp(S.cam[1], CC[1], pr(T, TE, 1))] : S.cam;
      const ox = MX0 + MW / 2, oy = MH / 2, X = (p) => ox + (p[0] - cx) * sc, Y = (p) => oy + (p[1] - cy) * sc;
      g.save(); g.beginPath(); g.rect(MX0, 0, MW, MH); g.clip(); g.fillStyle = LAND; g.fillRect(MX0, 0, MW, MH); g.save(); g.translate(ox, oy); g.scale(sc, sc); g.translate(-cx, -cy); g.lineJoin = g.lineCap = 'round';
      g.fillStyle = '#a5c391'; g.fill(parks); g.fillStyle = HOUSE; g.fill(houses);
      g.strokeStyle = '#8dbacb'; g.lineWidth = 58; g.stroke(RV); g.strokeStyle = ROAD; g.lineWidth = 11; g.stroke(RP[2]); g.lineWidth = 16; g.stroke(RP[0]); g.lineWidth = 21; g.stroke(RP[1]);
      g.strokeStyle = '#5d6a62'; g.lineWidth = 7; g.stroke(RAIL); g.strokeStyle = ROAD; g.lineWidth = 4; g.setLineDash([16, 16]); g.lineCap = 'butt'; g.stroke(RAIL); g.setLineDash([]); g.lineCap = 'round'; g.restore();
      // 店と道の名前
      const la = sm(1.0, 1.45, sc); if (la > .01){ g.globalAlpha = la; g.font = `700 13px ${GO}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = LAND; g.fillStyle = INK; for (const [x, y, s] of TAG){ const a = X([x, y]), b = Y([x, y]); const e = clamp(min(a - MX0 - 4, w - 6 - a - g.measureText(s).width, b - 8, MH - 46 - b) / 18); if (e <= 0) continue; g.globalAlpha = la * e; g.strokeText(s, a, b); g.fillText(s, a, b); } g.globalAlpha = 1; }
      // 歩いた道。書き終わると太くなり、字として読める
      const ink = pr(T, TE + .1, .9, ease.inOutCubic), lw = lerp(nar ? 7 : 9, nar ? 15 : 28, ink), draw = (P2) => { g.beginPath(); P2.forEach((p, n) => n ? g.lineTo(X(p), Y(p)) : g.moveTo(X(p), Y(p))); g.stroke(); }; g.lineJoin = 'round'; g.lineCap = 'round';
      for (let n = 0; n < i + (hop > 0 && i < 6 ? 1 : 0); n++){ g.strokeStyle = RED; g.lineWidth = 1.6; g.setLineDash([2, 6]); g.globalAlpha = .75 * (1 - ink); const a = ST[n][ST[n].length - 1], b = n === i ? pos : ST[n + 1][0]; g.beginPath(); g.moveTo(X(a), Y(a)); g.lineTo(X(b), Y(b)); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
      for (const [c1, d] of [[ROAD, 5 * (1 - ink)], [RED, 0]]){ if (c1 === ROAD && ink >= 1) continue; g.strokeStyle = c1; g.lineWidth = lw + d; for (let n = 0; n < i; n++) draw(ST[n]); if (T > T0) draw(pts); }
      if (ink < 1){ g.globalAlpha = 1 - ink; g.fillStyle = ROAD; g.beginPath(); g.arc(X(pos), Y(pos), 13, 0, TAU); g.fill(); g.fillStyle = RED; g.beginPath(); g.arc(X(pos), Y(pos), 9, 0, TAU); g.fill(); g.globalAlpha = 1; }
      // 画の番号と、ものさし
      const nu = pr(T, TE + .9, .5); if (nu > 0){ g.globalAlpha = nu; g.font = `700 ${nar ? 12 : 14}px "JetBrains Mono", monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; [[0, .3], [1, .28], [2, .42], [3, .72], [4, .5], [5, .28], [6, .45]].forEach(([n, q]) => { const P2 = upto(n, q), p = P2[P2.length - 1]; g.fillStyle = ROAD; g.fillText(n + 1, X(p), Y(p) + 1); }); g.globalAlpha = 1; }
      const u = [2000, 1000, 500, 200, 100, 50, 20].find(v => v * sc < (nar ? 70 : 110)) || 20, bx = w - 18 - u * sc, by = MH - 18; g.fillStyle = LAND; g.globalAlpha = .9; g.fillRect(bx - 8, by - 24, u * sc + 26, 42); g.globalAlpha = 1; g.strokeStyle = g.fillStyle = INK; g.lineWidth = 2; g.lineCap = 'butt'; g.beginPath(); g.moveTo(bx, by - 5); g.lineTo(bx, by); g.lineTo(bx + u * sc, by); g.lineTo(bx + u * sc, by - 5); g.stroke(); g.font = `700 12px ${GO}`; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.fillText(u + 'm', bx + u * sc, by - 9); g.restore();
      let d = LEN[i][LEN[i].length - 1] * k; for (let n = 0; n < i; n++) d += LEN[n][LEN[n].length - 1]; km.textContent = (T < T0 ? 0 : d / 1000).toFixed(1); li.forEach((e, n) => e.classList.toggle('on', T >= TM[n][0]));
    };
    S.reset = () => { S.cam = null; };
  }),
  recipe:[['画面', '左の31%が案内（題42px、集合、7つの道順、歩いた長さ）。右の69%が地図。スマホは上が地図、下250pxが案内'], ['町', '道は縦17本・横18本を、ゆるく曲げて引く。「町」の画になる道は、画の先も町のはしまで続ける。家はすき間を残してびっしり、川と線路が1本ずつ、公園が6つ'], ['色', '土地 #d7dcc8、家 #bfc7ae、道 #fcfbf5、字と線路 #22302b。歩いた線だけ赤 #e0342a。川と公園は、くすんだ青と緑'], ['歩く', '0.5〜10.2秒で7画。1画の時間は、長さに比例させる。画から次の画への移動は0.42秒で、細い点線（バス）'], ['引き', 'はじめは道1本が大きく見える近さ。1.6〜10.7秒で、約4分の1まで引く。はじめは歩く人をまん中に置き、引くほど「町」のまん中へ寄せる。歩く人は、バスの間も画面の外へ出さない'], ['仕上げ', '10.3〜11.2秒で、赤い線を9pxから28pxへ太くして、筆順の数字1〜7を出す'], ['長さ', '線の長さを足した値を、そのまま出す（全部で3.6km）']],
  reduce:'7画を歩き終わり、「町」の字が読める、11.8秒の1枚で止めます。',
  prompt:`街歩きの会の案内画面を作ってください。地図の上を歩いた赤い線が、筆順どおりに進んで、最後に大きな「町」の1字になります。地図は Canvas で、自分で作った架空の町を描きます。
・主役：赤い線で書く「町」。はじめは近くだけを見せて、字を書いているとは分からないようにする。
・組み方：左の31%が案内のわく、右の69%が地図。わくには、42pxの題「町を、書く。」、集合の日時、番号つきの道順を7行、「歩いた長さ」。歩き始めた画の行から順に、濃く太い字に変える（歩き終わった行も、濃いまま残す）。
・町：道は縦横に17本ほどずつ。まっすぐにせず、ゆるく曲げる。家は小さな四角と L 字。川、線路、公園も入れる。
・いちばん大事：「町」の画が通る道を、画の先でも町のはしまで続ける。道の太さも色も、ほかの大通りと同じにする。赤い線がない時に、字の形が見えてはいけない。
・筆順：「田」は、左の縦 → 上の横から右の縦へ折れる → 中の縦 → 中の横 → 下の横。「丁」は、横 → 縦から左上へはねる。全部で7画。
・歩く：0.5〜10.2秒。先頭に赤い丸。1画の時間は長さに比例。画と画の間は0.42秒で、細い点線（バスに乗った所）。
・カメラ：1.6〜10.7秒で、約4分の1まで休まずゆっくり引く。はじめは歩く人を追い、引くにつれて字のまん中へ寄せる。歩く点は、いつも画面のはしから30px以上内側に置く。下のはしからは80px以上はなし、右下のものさしに重ねない。店の名前は、近い時だけ見せ、はしで切れそうな名前は消す。右下のものさし（20m〜）も、引きに合わせて変える。
・仕上げ：歩き終わったら0.9秒で線を28pxまで太くし、1〜7の筆順の数字を白で置く。
・長さ：線の長さから計算した km を出す。見た目だけの数字にしない。
・色：土地 #d7dcc8、家 #bfc7ae、道 #fcfbf5、文字 #22302b。赤 #e0342a は、歩いた線と、進んだ番号だけ。
・スマホ：上に地図、下に案内。はじめの近さは弱めにする。
・読み上げ：地図に「町」と書かれることを文で伝える。動きを減らす設定では、書き終わった地図で止める。
・入れない物：本物の地図の写し、赤いピン、地図の3D表示。`,
  code:`// 道も字も、同じ「ゆがみ」を通す。だから、赤い線は必ず道の上にのる
const wp = (x, y) => [x + 24 * noise(x / 330, y / 330, 3), y + 24 * noise(x / 330, y / 330, 14)];
const 画 = [
  [[112,252],[122,752]], [[112,252],[420,240],[416,744]], [[266,246],[268,746]],
  [[118,498],[418,488]], [[122,750],[416,742]],                       // 田
  [[505,214],[965,204]], [[742,210],[744,800],[727,838],[648,806]],   // 丁
];
// 引き：倍率は「かけ算」で変えると、速さが一定に見える
const 倍率 = 近い * Math.pow(遠い / 近い, z);
const 寄せ = Math.pow(z, 2.2);                    // 引くほど、字のまん中へ
const 中心 = lerp(歩く人, 字のまん中, 寄せ);`,
};
NOTE.machi = { source:[['KanjiVG：「町」の筆順のデータ', 'https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/0753a.svg']], checked:CK, verify:'「町」が7画で、「田」「丁」の順に書くことと、各画の種類は、出典の筆順データで確かめました。線の形は、この見本のために引き直した物です。町・店・距離は架空で、道の1000の長さを1kmとして計算しています。' };

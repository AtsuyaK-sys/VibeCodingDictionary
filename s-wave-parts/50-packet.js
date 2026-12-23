
/* ---------- 波の束と山の速さ（2D・絣の布） ---------- よこ糸1本が、その時刻の波の形。布のたてが時間になる */
items.push({ name:'波の束を織る：山は束の2倍の速さで抜ける', en:'Group and Phase Velocity', h:460, wide:true, tags:['2D', '波の束', '布', '時間の図'],
  desc:'いちばん上の糸が「今の波」です。1本ずつ押し下げて布に織ると、<b>たてが時間の、動きの記録</b>になります。太い帯は波の束の道、細かいしまは1つずつの山の道。しまの方がねているのは、山が束の2倍の速さで進むからです。赤く染めた山を追うと、束のうしろのはしで生まれ、真ん中で高くなり、前のはしで消えます。山の線が、束の帯をななめに横切っているのが、その証拠です。時間を形にして残す見せ方は、記録の画面や、音楽・心拍の見せ方の手本になります。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, CW = 4, RH = 4, CG = nar ? 24 : 34, CP = CG * 2, LAM = nar ? 40 : 50, SIG = nar ? 46 : 74, GAP = nar ? 262 : 430, K = TAU / LAM, OM = K * CP, RATE = 12, EV = 6, FELL = nar ? 158 : 150, YB = nar ? 100 : 84, AMP = nar ? 26 : 34, NC = Math.ceil(w / CW) + 1, NR = Math.ceil((h - FELL) / RH) + 3, say = caption(S.box, 'mx-s-wave-tag');
    const env = (x, t) => { const d = mod(x - CG * t - w * .46 + GAP / 2, GAP) - GAP / 2; return Math.exp(-d * d / (2 * SIG * SIG)); }, ph = (x, t) => K * x - OM * t, wave = (x, t) => env(x, t) * Math.cos(ph(x, t)), red = (x, t) => mod(Math.round(ph(x, t) / TAU), EV) === 2;
    const COL = { base:[34, 56, 98], pale:[238, 229, 207], deep:[15, 27, 54], red:[205, 63, 40], gold:[219, 168, 66] }, mix = (a, b, k) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k), R = rng(5);
    // 1本の糸の染め。山は白、谷は濃い藍。境目は、糸1本ごとにずらしてかすれさせる
    const dye = (x, t, j) => { const u = wave(x + j, t); let c = u > 0 ? mix(COL.base, red(x + j, t) && u > .1 ? COL.red : COL.pale, sm(.1, .5, u)) : mix(COL.base, COL.deep, sm(.1, .6, -u)); const d = mod(x - CG * t - w * .46 + GAP / 2, GAP) - GAP / 2; if (Math.abs(d + j * .5) < 3.4) c = mix(c, COL.gold, .85); return c; };
    // 布：織った1本を、織り目ごと「できあがりの絵」へ1回だけ書く。毎回はそれを下へずらして置くだけ
    const cl = document.createElement('canvas'), rw = document.createElement('canvas'), DR = Math.round(RH * dpr); cl.width = Math.round(w * dpr); cl.height = NR * DR; rw.width = NC; rw.height = 1; const cg = cl.getContext('2d'), rg = rw.getContext('2d'), row = rg.createImageData(NC, 1); let head = 0, count = 0, tm = 0, done = 0, cur = null;
    const weave = (t) => { const jr = (R() - .5) * 5; for (let i = 0; i < NC; i++){ const c = dye(i * CW, t, jr + (R() - .5) * 3), n = (R() - .5) * 16; row.data[i * 4] = c[0] + n; row.data[i * 4 + 1] = c[1] + n; row.data[i * 4 + 2] = c[2] + n; row.data[i * 4 + 3] = 255; } head = mod(head - 1, NR); rg.putImageData(row, 0, 0); cg.setTransform(1, 0, 0, 1, 0, 0); cg.imageSmoothingEnabled = false; cg.drawImage(rw, 0, 0, NC, 1, 0, head * DR, NC * CW * dpr, DR); cg.save(); cg.beginPath(); cg.rect(0, head * DR, cl.width, DR); cg.clip(); cg.setTransform(dpr, 0, 0, dpr, 0, head * DR - (count % 2) * RH * dpr); cg.fillStyle = pat; cg.fillRect(0, 0, w + CW, RH * 2); cg.restore(); cg.setTransform(1, 0, 0, 1, 0, 0); cg.fillStyle = side; cg.fillRect(0, head * DR, cl.width, DR); count++; };
    // 織り目：たて糸が上に出る所と、よこ糸が上に出る所が、市松に入れかわる
    const wv = sprite(CW * 2, RH * 2, dpr, (c) => { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++){ const x = a * CW, y = b * RH; if ((a + b) % 2){ c.fillStyle = 'rgba(20,34,64,.62)'; c.fillRect(x + .4, y, CW - .8, RH); c.fillStyle = 'rgba(150,175,215,.22)'; c.fillRect(x + 1, y + .4, 1, RH - .8); } else { c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(x, y + .5, CW, 1); c.fillStyle = 'rgba(0,6,24,.3)'; c.fillRect(x, y + RH - 1, CW, 1); } } });
    const pat = cg.createPattern(wv, 'repeat'), side = cg.createLinearGradient(0, 0, cl.width, 0); pat.setTransform(new DOMMatrix([1 / dpr, 0, 0, 1 / dpr, 0, 0])); side.addColorStop(0, 'rgba(4,8,22,.2)'); side.addColorStop(.3, 'rgba(4,8,22,0)'); side.addColorStop(1, 'rgba(4,8,22,.16)');
    const YN = 9; for (let i = NR; i > 0; i--) weave(-(i - 1 + YN) / RATE);
    // 明るさ：下のはしは、木の棒に巻き取られて向こうへ回りこむ
    const light = sprite(w, h, 1, (c) => { let q = c.createLinearGradient(0, FELL, 0, h); q.addColorStop(0, 'rgba(6,12,30,.34)'); q.addColorStop(.07, 'rgba(6,12,30,0)'); q.addColorStop(.62, 'rgba(255,250,235,0)'); q.addColorStop(.74, 'rgba(255,250,235,.04)'); q.addColorStop(.84, 'rgba(255,250,235,.12)'); q.addColorStop(1, 'rgba(4,8,22,.78)'); c.fillStyle = q; c.fillRect(0, FELL, w, h - FELL); });
    const warp = sprite(w, FELL + 2, dpr, (c) => { c.fillStyle = '#e4dac4'; c.fillRect(0, 0, w, FELL + 2); const q = c.createLinearGradient(0, 0, 0, FELL); q.addColorStop(0, 'rgba(90,70,40,.3)'); q.addColorStop(.4, 'rgba(90,70,40,0)'); q.addColorStop(1, 'rgba(50,40,30,.3)'); c.fillStyle = q; c.fillRect(0, 0, w, FELL + 2); const r = rng(3); for (let i = 0; i < NC; i++){ const x = i * CW + 1; c.strokeStyle = i % 2 ? 'rgba(33,54,96,.92)' : 'rgba(58,84,132,.85)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + (r() - .5) * .6, 0); c.lineTo(x, FELL + 2); c.stroke(); } });
    const up = sprite(w, FELL + 2, dpr, (c) => { for (let i = 0; i < NC; i += 2){ c.fillStyle = 'rgba(33,54,96,.52)'; c.fillRect(i * CW + .2, 0, 1.6, FELL + 2); } });
    // 押し下げられていく糸。k=0 が今の波、k=1 で平らになって布に入る
    const keys = ['base', 'pale', 'deep', 'red'];
    const ST = 6, NP = Math.ceil((w + 8) / ST) + 1, memo = new Map(), shape = (t) => { const u = new Float32Array(NP), c = new Uint8Array(NP); for (let i = 0; i < NP; i++){ const x = i * ST - 4; u[i] = wave(x, t); c[i] = u[i] > .26 ? (red(x, t) ? 3 : 1) : u[i] < -.3 ? 2 : 0; } return { u, c }; };
    // 糸1本：影 → 地の色 → 色のちがう所だけ重ねる → 明るいすじ
    const line = (o, y, a, dy, only) => { g.beginPath(); let on = false; for (let i = 0; i < NP; i++){ if (only && o.c[i] !== only){ on = false; continue; } const x = i * ST - 4, yy = y - o.u[i] * a + dy; if (on) g.lineTo(x, yy); else if (only && i){ g.moveTo(x - ST, y - o.u[i - 1] * a + dy); g.lineTo(x, yy); } else g.moveTo(x, yy); on = true; } g.stroke(); };
    const yarn = (o, k, wd) => { const a = AMP * Math.pow(1 - k, 1.6), y = lerp(YB, FELL, Math.pow(k, .8)); g.lineCap = 'round'; g.lineJoin = 'round';
      g.lineWidth = wd; g.strokeStyle = 'rgba(20,18,30,.28)'; g.lineCap = 'butt'; g.lineJoin = 'bevel'; line(o, y, a, wd * .45); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = `rgb(${COL.base})`; line(o, y, a, 0); if (a > 1.5) for (let q = 1; q < 4; q++){ g.strokeStyle = `rgb(${COL[keys[q]]})`; line(o, y, a, 0, q); } g.lineCap = 'butt'; g.lineJoin = 'bevel'; g.lineWidth = wd * .28; g.strokeStyle = 'rgba(255,255,255,.3)'; line(o, y, a, -wd * .22); };
    // 押し下げられていく糸：線を引かず、画素のたて1列ごとに「糸の太さぶん」を直接ぬる。本数が多くても軽い
    const PW = Math.round(w * dpr), PY = Math.floor((YB - AMP - 5) * dpr), PH = Math.ceil((FELL + 2) * dpr) - PY, TOP = (() => { const c = warp.getContext('2d'); c.drawImage(up, 0, 0, w, FELL + 2); return c.getImageData(0, PY, PW, PH); })(), pix = g.createImageData(PW, PH), px = new Uint32Array(pix.data.buffer), bg = new Uint32Array(TOP.data.buffer);
    // たて糸が上に重なる列は、色を少し藍に寄せておく。[列の種類][色]
    const TINT = [0, 1].map(m => keys.map(k => { const c = m ? mix(COL[k], [33, 54, 96], .52) : COL[k]; return (255 << 24 | Math.round(c[2]) << 16 | Math.round(c[1]) << 8 | Math.round(c[0])) >>> 0; })), over = Uint8Array.from({ length:PW }, (_, i) => { const x = (i + .5) / dpr; return x % (CW * 2) > .2 && x % (CW * 2) < 1.8 ? 1 : 0; });
    const blend = (a, b, k) => { const q = Math.round(k * 256), r = 256 - q; return ((((a & 0xff00ff) * r + (b & 0xff00ff) * q) >>> 8 & 0xff00ff) | (((a >>> 8 & 0xff) * r + (b >>> 8 & 0xff) * q) & 0xff00) | 0xff000000) >>> 0; };
    const past = (n) => { let o = memo.get(n); if (o) return o; o = memo.get(n - YN) || { u:new Float32Array(PW), c:new Uint8Array(PW) }; for (const q of memo.keys()) if (q <= n - YN) memo.delete(q); const t = n / RATE; for (let i = 0; i < PW; i++){ const x = (i + .5) / dpr, u = o.u[i] = wave(x, t); o.c[i] = u > .26 ? (red(x, t) ? 3 : 1) : u < -.3 ? 2 : 0; } memo.set(n, o); return o; };
    const thread = (o, k) => { const a = AMP * Math.pow(1 - k, 1.6) * dpr, y = lerp(YB, FELL, Math.pow(k, .8)) * dpr - PY, u = o.u; for (let i = 0; i < PW; i++){ const s = (u[Math.min(PW - 1, i + 1)] - u[Math.max(0, i - 1)]) * a * .5, half = 1.7 * dpr * Math.sqrt(1 + s * s), c = y - u[i] * a, p = Math.max(0, c - half), e = Math.min(PH - .01, c + half), col = TINT[over[i]][a > 1.5 ? o.c[i] : 0]; let j = Math.ceil(p), m = Math.floor(e), q = (j - 1) * PW + i; if (j > 0 && j - p > .02) px[q] = blend(px[q], col, j - p); for (q = j * PW + i; j < m; j++, q += PW) px[q] = col; if (e - m > .02) px[q] = blend(px[q], col, e - m); } };
    S.sim = (dt) => { tm += dt; const n = Math.floor(tm * RATE); while (done < n){ done++; weave(done / RATE - YN / RATE); } };
    S.frame = () => { const f = tm * RATE - done, t0 = tm;
      g.imageSmoothingEnabled = false; const y0 = Math.round((FELL - RH + f * RH) * dpr) / dpr, a = NR - head, u = RH; g.drawImage(cl, 0, head * DR, cl.width, a * DR, 0, y0, w, a * u); if (head) g.drawImage(cl, 0, 0, cl.width, head * DR, 0, y0 + a * u, w, head * u); g.imageSmoothingEnabled = true;
      for (const [p, q] of [[FELL, FELL + (h - FELL) * .07], [FELL + (h - FELL) * .62, h]]){ const s = Math.floor(p), e = Math.ceil(q); g.drawImage(light, 0, s, w, e - s, 0, s, w, e - s); }
      g.drawImage(warp, 0, 0, w, FELL + 2); px.set(bg); for (let i = YN - 1; i > 0; i--) thread(past(done - i), Math.min(1, (i + f) / YN)); g.putImageData(pix, 0, PY); yarn(shape(t0), 0, 7);
      // 赤い山のうち、画面の真ん中に近い1つに しるしを付け、束の中のどこにいるかで文を決める
      let best = null; const n0 = Math.floor(ph(0, t0) / TAU), n1 = Math.ceil(ph(w, t0) / TAU); for (let n = n0; n <= n1; n++) if (mod(n, EV) === 2){ const x = (n * TAU + OM * t0) / K, e = env(x, t0); if (e > .22 && x > (nar ? 20 : 340) && x < w - 20){ const sc = n === cur ? -999 : Math.abs(x - w * .5) + (x - CG * t0 > 0 && mod(x - CG * t0 - w * .46 + GAP / 2, GAP) > GAP / 2 ? 260 : 0); if (!best || sc < best.sc) best = { n, x, e, sc }; } }
      cur = best ? best.n : null; if (!best) say('山は、束の2倍の速さで進む'); if (best){ const d = mod(best.x - CG * t0 - w * .46 + GAP / 2, GAP) - GAP / 2, y = YB - best.e * AMP - 13; g.globalAlpha = sm(.22, .5, best.e); g.fillStyle = '#b5311d'; g.beginPath(); g.moveTo(best.x, y + 5); g.lineTo(best.x - 7, y - 7); g.lineTo(best.x + 7, y - 7); g.fill(); g.globalAlpha = 1; say(d < -SIG * .55 ? '赤い山が、束のうしろで生まれる' : d < SIG * .55 ? '真ん中で高くなり、前へ追いこす' : '束の前のはしで、消えていく'); } };
  }, { still:4, cls:'mx-s-wave-cloth', bg:'#22385f', label:'波の形の糸が上から1本ずつ織られ、太い帯と細かいしまがななめに走る藍色の布になる' }),
  recipe:[['速さ', '束は毎秒34px、山は毎秒68px（ちょうど2倍）'], ['波', '山の間隔50px。束の太さは74px（釣り鐘の形）。束は430pxおき'], ['織る速さ', '1秒に12本。糸1本は4px。布に見えているのは、約6秒前まで'], ['染め', '山は白 #eee5cf、谷は濃い藍 #0f1b36、地は藍 #223862。6つに1つの山を赤 #cd3f28 に染める'], ['金の線', '束の真ん中の道'], ['かすれ', '糸ごとに、染める場所を±4pxずらす']],
  reduce:'帯としまが見える布の1枚で止めます。',
  prompt:`波の「束」と「山」の速さのちがいを、藍色の絣（かすり）の布が織られていく絵で見せてください。Canvas 2D で作ります。
・波は、山の間隔50px、束の太さ74px（釣り鐘の形）。高さは 釣り鐘(x − 34t) × cos(2π(x − 68t)/50)。束は毎秒34px、山はその2倍の毎秒68pxで右へ進む。束を430pxおきに並べる。
・いちばん上に、今の波の形をした太さ7pxの糸を1本置く。1秒に12回、その時刻の波を1本のよこ糸に染めて、下へ押しつけ、平らにしながら布に足す。布は下へ送られ、下のはしで棒に巻き取られて暗くなる。
・染めの色：波の高い所は生成り #eee5cf、低い所は濃い藍 #0f1b36、波のない所は藍 #223862。境目は糸ごとに±4pxずらして、絣のようにかすれさせる。糸1本は4pxで、たて糸とよこ糸が市松に上へ出る織り目を重ねる。
・6つに1つの山だけを赤 #cd3f28 に染める。赤い線は、束の帯のうしろから入り、真ん中を通って、前へ抜ける。束の真ん中の道は、細い金色の線で織る。
・今の糸の上で、赤い山に小さな三角のしるしを付ける。左上の文は、その山が束のどこにいるか（うしろ・真ん中・前）で変える。
・グラフの軸や数字は出さない。布の美しさを主役にする。`,
  code:`const packet = (x, t) => Math.exp(-((x - 34 * t) ** 2) / (2 * 74 ** 2));
const height = (x, t) => packet(x, t) * Math.cos(2 * PI * (x - 68 * t) / 50);
// 1秒に12回、今の波を1本の糸にして織りこむ
function weave(t){
  for (let i = 0; i < threads; i++) row[i] = dye(height(i * 4 + fray(), t));
  top = (top - 1 + rows) % rows;      // いちばん古い糸の場所へ上書きする
  cloth.putImageData(row, 0, top);
}` });

/* ---------- 磁石で裏返る円板の表示板（3D） ---------- 円板は、斜めの軸で半回転する。変わる所だけに短い電流を流し、列ごとに順番に送る。 */
items.push({ name:'磁石で裏返る円板：変わる所だけが動く', en:'Flip-Disc Display', h:460, wide:true, tags:['three.js', '表示板', '1列ずつ', 'さわれる'],
  desc:'駅やバスの行き先に使われてきた、円板が裏返る表示板です。円板は片面が黄色、もう片面が黒。中に小さな磁石があり、短い電流で裏返ります。<b>裏返る時だけ電気を使い、止まっている間は何も使いません</b>。月が満ちていく間、動くのは明るい所のふちだけ。雨の場面では、かさの円板は1枚も動かず、雨つぶの所だけが裏返ります。場面が変わる時は、左から1列ずつ、波のように裏返っていきます。指やマウスでなでると、その場所の円板も裏返ります。静かな画面で「ここが変わった」と伝えたい時の手本になります。',
  init:(el) => { let st = null; const nar0 = el.clientWidth < 600, V = MX.view3(el, (S) => {
      const { T, box, scene, w, cam } = S, nar = w < 600, say = caption(box, 'mx-s-video-fd'), CX = nar ? 17 : 47, CY = nar ? 27 : 21, N = CX * CY, P = 1, R = .455;
      const cell = sprite(128, 128, 1, (g) => { g.fillStyle = '#26282d'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#1a1b1f'; g.beginPath(); g.arc(64, 64, 61, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = 2; g.beginPath(); g.arc(64, 64, 61, .3, 2.2); g.stroke(); g.fillStyle = '#0d0e10'; g.fillRect(40, 40, 48, 48); g.fillStyle = '#7d5a3a'; g.beginPath(); g.arc(64, 64, 15, 0, TAU); g.fill(); g.fillStyle = '#383b42'; g.fillRect(0, 0, 128, 2); g.fillRect(0, 0, 2, 128); });
      const bt = new T.CanvasTexture(cell); bt.wrapS = bt.wrapT = T.RepeatWrapping; bt.repeat.set(CX + 4, CY + 4); bt.colorSpace = T.SRGBColorSpace; bt.anisotropy = 8; const board = S.add(new T.PlaneGeometry((CX + 4) * P, (CY + 4) * P), new T.MeshStandardMaterial({ map:bt, roughness:.7 })); board.position.z = -.42; board.castShadow = false;
      const geo = new T.CylinderGeometry(R, R, .07, 22); geo.rotateX(PI / 2); const mats = [new T.MeshStandardMaterial({ color:'#5c5a35', roughness:.5 }), new T.MeshStandardMaterial({ color:'#ffbe00', roughness:.62 }), new T.MeshStandardMaterial({ color:'#141518', roughness:.55 })], im = new T.InstancedMesh(geo, mats, N); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; scene.add(im);
      const X = (i) => (i % CX - (CX >> 1)) * P, Y = (i) => ((CY - 1) / 2 - Math.floor(i / CX)) * P, ax = new T.Vector3(1, 1, 0).normalize(), Qn = new T.Quaternion(), m4 = new T.Matrix4(), one = new T.Vector3(1, 1, 1), pos = new T.Vector3(), FL = .3;
      const on = new Uint8Array(N), at = new Float32Array(N).fill(1), hold = new Float32Array(N), dirn = new Int8Array(N).fill(1); const Rn = rng(6), tilt = Float32Array.from({ length:N }, () => (Rn() - .5) * .09);
      // 半回転。はじめは重く、当たって小さくはねる
      const turn = (k) => k < .62 ? Math.pow(k / .62, 2) : 1 - .1 * Math.abs(Math.sin((k - .62) / .38 * PI * 2)) * (1 - (k - .62) / .38);
      const put = (i) => { const a = (on[i] ? 0 : PI) + (at[i] < 1 ? (turn(at[i]) - 1) * PI * dirn[i] : 0) + tilt[i]; Qn.setFromAxisAngle(ax, a); im.setMatrixAt(i, m4.compose(pos.set(X(i), Y(i), at[i] < 1 ? Math.sin(PI * turn(at[i])) * .06 : 0), Qn, one)); };
      // 絵：月（満ちる）と、雨のかさ。0か1だけ。x は右、y は上へ1枚ずつ
      const ox = nar ? 0 : 4, mr = nar ? 7.3 : 7.5, mcy = nar ? -1 : 1, SEA = [[-3, 4], [-1, 3], [-4, 1], [-2, 1], [3, -2], [1, -4]].map(q => q.join()), STAR = nar ? [[-7, 7], [6, -11], [7, -9], [0, 9]] : [[-18, -5], [-11, -5], [-19, 2], [15, 6], [20, 3], [14, -5], [19, 8], [-7, 7]], BIG = nar ? [[6, 8], [-6, -10]] : [[-14, 0], [18, -2]];
      const moon = (p) => (x, y) => { const u = (x - ox) / mr, v = (y - mcy) / mr, r = u * u + v * v; if (r <= 1){ const e = Math.cos(p * PI) * Math.sqrt(1 - v * v); return u < e || SEA.includes((x - ox) + ',' + (y - mcy)) ? 0 : 1; } return BIG.some(q => Math.abs(x - q[0]) + Math.abs(y - q[1]) <= 1) || STAR.some(q => x === q[0] && y === q[1]) ? 1 : 0; };
      const UW = nar ? 6 : 12, UH = 6, uy = nar ? -1 : 1, PN = nar ? 3 : 6, SL = nar ? 6 : 6;   // かさの半分の幅・高さ、すその高さ、骨と骨の間、柄の長さ
      const roof = (x) => Math.abs(x) > UW + .4 ? -99 : uy + UH * Math.sqrt(Math.max(0, 1 - x * x / (UW + .4) / (UW + .4)));
      const umb = (X, y) => { const x = X - ox, Y = y - uy; if (x === 0 && Y > 0 && y <= uy + UH + 1) return 1; if (y <= roof(x) + .3 && Y >= (nar ? 1 : 2) * Math.abs(Math.sin(PI * x / PN)) - .2) return 1; return Y < 0 && (x === 0 && Y >= -SL || Y === -SL - 1 && (x === 1 || x === 2) || x === 3 && (Y === -SL || Y === -SL + 1)) ? 1 : 0; };
      const RG = nar ? 2 : 3, RL = nar ? 3 : 4, rain = (q) => (x, y) => { if (umb(x, y)) return 1; const c = Math.round(x / RG); if (c * RG !== x) return 0; const PR = nar ? 8 : 10, k = mod(y + q + mod(c, 2) * PR / 2 + 90, PR); return k < RL && !(Math.abs(x - ox) <= UW + 1 && y - k < Math.max(roof(x - ox), uy) + 1.4) ? 1 : 0;   /* かさに当たる雨すじは、まるごと消す */ };
      const want = new Uint8Array(N); let scn = 0, sw = -9, phase = .2, wq = 0, tick = 0, clock = 0, cnt = 0, quiet = 0, last = -1, moved = 0; const SW = nar ? .05 : .034;   // 1列ごとの待ち
      const flip = (i, v, d = 1) => { if (on[i] === v || at[i] < .5) return; on[i] = v; at[i] = 0; dirn[i] = d; moved++; }, target = (f) => { for (let i = 0; i < N; i++) want[i] = f(X(i), Y(i)); };
      const scene2 = (n) => { scn = n; sw = 0; phase = .22; wq = 0; tick = 0; clock = 0; };
      target(rain(0)); on.set(want); for (let i = 0; i < N; i++) put(i); scene2(0);
      const ray = new T.Raycaster(), pl = new T.Plane(new T.Vector3(0, 0, 1), 0), hit = new T.Vector3(), v2 = new T.Vector2(); let recent = 0;
      S.sim = (dt) => { moved = 0; const pick = st ? st.m : 0; if (pick && scn !== pick - 1) scene2(pick - 1); clock += dt; if (!pick && clock > (scn ? 7 : 8.6)) scene2(1 - scn);
        const full = CX * SW + .4; if (clock > full){ tick -= dt; if (tick <= 0){ if (scn === 0){ if (phase < 1) phase = Math.min(1, phase + .056); else if (pick) phase = 0; tick = .36; } else { wq += 1; tick = .3; } } }
        target(scn ? rain(wq) : moon(phase)); sw += dt; const col = clock > full ? CX : sw / SW; for (let i = 0; i < N; i++){ if (hold[i] > 0){ hold[i] -= dt; continue; } if (i % CX <= col && want[i] !== on[i]) flip(i, want[i]); }
        if (S.ptr.over){ v2.set(S.ptr.x, S.ptr.y); ray.setFromCamera(v2, cam); if (ray.ray.intersectPlane(pl, hit)){ const cx = Math.round(hit.x + (CX >> 1)), cy = Math.round((CY - 1) / 2 - hit.y); for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) if (x >= 0 && y >= 0 && x < CX && y < CY && Math.hypot(x - cx, y - cy) < 1.3){ const i = y * CX + x; if (hold[i] <= 0) flip(i, 1 - on[i], -1); hold[i] = 1.6; } } }
        for (let i = 0; i < N; i++) if (at[i] < 1){ at[i] = Math.min(1, at[i] + dt / FL); put(i); } if (moved){ recent += moved; quiet = 0; } else quiet += dt; cnt = moved ? damp(cnt, recent, 60, dt) : cnt; if (quiet > .12) { if (recent) last = recent; recent = 0; } };
      S.frame = () => { im.instanceMatrix.needsUpdate = true; const sweep = clock < CX * SW + .1, still = at.every(k => k >= 1), full = !scn && phase >= 1 && still; say((sweep ? '左から1列ずつ、裏返る' : scn ? 'かさは止まり、雨だけが裏返る' : full ? '満月。いまは電気ゼロ' : last > 60 ? '細い月から、始まる' : 'ふちの円板だけが裏返る') + `<small>${full ? `止まっている円板 ${N}枚` : sweep || !scn && last > 60 ? '黄の面と、黒の面' : `いま裏返った円板 ${last < 0 ? 0 : last}枚`}</small>`); };
    }, { cam:nar0 ? [-4, -5.5, 41] : [-6.5, -7, 34], target:nar0 ? [0, .6, 0] : [0, 0, 0], fov:nar0 ? 34 : 27, fit:nar0 ? .7 : 2.1, orbit:false, env:.55, sun:3, sunAt:[-9, 13, 13], sunColor:0xfff3df, shadow:26, exposure:.92, bg:'#26282d', still:7.9, cls:'mx-s-video-tall', label:'黒と黄色の円板が並ぶ表示板。雨のかさの絵が1列ずつ裏返って月になり、ふちの円板だけが裏返って満月に近づく' });
    st = MX.panel(el, [['m', '絵', ['自動', '月', 'かさ'], 0]]); return V; },
  recipe:[['円板', '横47 × 縦21枚で987枚（スマホ17 × 27枚）。直径0.91、間1、厚さ0.07'], ['裏返り方', '左下から右上への斜めの軸で半回転、0.3秒。はじめの6割で速くなって着き、2回小さくはねる'], ['1列ずつ', '左から1列ごとに0.034秒ずつ遅らせる（スマホ0.05秒）。変わらない円板には何もしない'], ['月', '0.36秒ごとに、明るい所のふちを約5.6%ずつ左へ。1回に裏返るのは10〜20枚くらい'], ['月の海', '黒い円板を、となり合わせずに6枚だけ。左上に4枚、右下に2枚。丸い形が先に読める'], ['雨', '縦4枚（スマホ3枚）の雨すじが、0.3秒ごとに1段ずつ落ちる。長さと間をそろえ、1列おきに半分ずらす。かさの上と両わきだけに降り、かさの下には降らない'], ['なでた所', '指の下の5枚が裏返り、1.6秒後に元の絵へ戻る'], ['色', '黄 #ffbe00、黒 #141518、板 #26282d。左上から暖かい光']], reduce:'月が満ちた1枚で止めます。', prompt:`磁石で裏返る円板を並べた表示板（駅やバスの行き先表示に使われてきた物）を、three.js で作ってください。
・黒っぽい板 #26282d に、直径0.91の円板を、間1で横47×縦21枚（スマホは17×27枚）並べる。片面は黄 #ffbe00、もう片面は黒 #141518。どちらもつやを抑える。InstancedMesh で描く。
・カメラは少し左下から見上げ、板を画面いっぱいに見せる。左上から暖かい光を1つ当て、裏返る途中の円板の影が板に落ちるようにする。
・円板は、左下から右上への斜めの軸で半回転する。0.3秒。はじめの6割の時間でだんだん速くなって着き、2回小さくはね返って止まる。着く角度を、1枚ずつほんの少し変える。
・新しい絵と今の絵をくらべ、変わる円板だけを裏返す。場面が変わる時は、左から1列ごとに0.034秒ずつ遅らせ、裏返る波を右へ走らせる。
・絵は2つ。①月：細い月から始め、0.36秒ごとに、明るい所のふちを左へ約5.6%ずつ動かして満月にする。黒いまだら（月の海）は、となり合わせずに、左上に4枚、右下に2枚だけ置き、うすい影に見せる（かたまりにすると、かじった跡や文字に見える）。まわりに、十字の星と点の星を数個。②雨のかさ：すそが波形のかさを真ん中に大きく、柄の先はJの形。縦4枚（スマホ3枚）の長さにそろえた雨すじを、10段（スマホ8段）おきに並べ、1列おきに半分ずらして、0.3秒ごとに1段ずつ落とす。点の飾りは置かず、星と区別する。かさの下には降らせない。
・時間：0秒にかさから月へ1列ずつ変わり、月が満ちて、満月で止まる。8.6秒でかさへ変わり、7秒後に月へ戻る。
・主役は「変わる所だけが動く」こと。左上に、いま裏返った枚数を出し、全部の円板が止まった時だけ「電気ゼロ」と出す。
・マウスや指でなでると、その下の5枚が裏返り、1.6秒後に戻る。「自動・月・かさ」のボタンを付ける。`, code:`// 変わる円板だけを、左の列から順番に裏返す
const column = elapsed / .034;
discs.forEach((d, i) => {
  if (i % columns > column || d.on === next[i]) return;
  d.on = next[i]; d.k = 0;                       // ここで短い電流を1回だけ流す
});
// k は0→1（0.3秒）。だんだん速くなって着き、小さくはねる
const turn = k => k < .62 ? (k / .62) ** 2
  : 1 - .1 * Math.abs(Math.sin((k - .62) / .38 * Math.PI * 2)) * (1 - (k - .62) / .38);
q.setFromAxisAngle(diagonal, (d.on ? 0 : Math.PI) + (turn(d.k) - 1) * Math.PI);` });
SRC['磁石で裏返る円板：変わる所だけが動く'] = { source:[['Flip-disc display（Wikipedia。片面が黒、片面が明るい色の円板。電気は裏返す時だけ。駅・バス・証券取引所で使用。英語）', 'https://en.wikipedia.org/wiki/Flip-disc_display'], ['A Close Look At How Flip-Dot Displays Really Work（Hackaday。約0.5〜1ミリ秒の電流で、60〜70ミリ秒かけて裏返る。英語）', 'https://hackaday.com/tag/wd6208/']], checked:'2026年12月23日', verify:'短い電流で裏返り、電気を切っても止まったままなことは資料のとおりです。本物は約0.06〜0.07秒で裏返ります。見本は、動きが見えるように0.3秒と、4倍ほど遅くしました。1つ目の資料では、ふつうは上から1行ずつ書きかえるとあります。見本では、左から1列ずつにしました。月の満ち方は、北半球での見え方です。' };

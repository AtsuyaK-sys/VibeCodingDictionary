/* ---------- 活字と込め物 ---------- 字は上下さかさの活字。何も刷らない低い駒（込め物）を1本はさむと、紙に空きが生まれる */
IT.lead = { name:'字のない駒を1本はさんで刷ると、「この　も活字です」の空きが生まれる', en:'Setting Type with a Blank', h:570, wide:true, tags:['明朝', '立体', '活版印刷', '余白'],
  desc:'さかさの活字が1本ずつ並び、最後に、字のない低い駒が「この」のあとへ割りこみます。インクをぬって紙をかぶせ、めくると、正しい向きの1行が現れます。割りこんだ駒の所だけは、何も刷られず、空きになります。印刷・文具・本の仕事、ものづくりの教室、手順そのものを見せたい画面に。',
  init:(el) => { const rm = MX.still(), END = 8.9; return MX.view3(el, (S) => {
    const { T, scene, cam, w, h } = S, nar = w < 600, BLANK = 2, CH = [...'この', '', ...'も活字です'], N = 8, COL = nar ? 4 : 8, HB = 1.5; S.tone = T.NoToneMapping;
    const ui = document.createElement('div'); ui.className = 'mx-u-type-ui'; ui.innerHTML = `<div class="top"><span>さんかく堂　活版教室</span><span>6月12日（土）13時から</span></div><p class="mx-u-type-sr" aria-live="polite">紙に「この（空き）も活字です」と刷られています。</p><button type="button" class="go">空きをぬいて、刷る</button>`; S.box.append(ui); const btn = ui.querySelector('.go'), top = ui.querySelector('.top'), sr = ui.querySelector('.mx-u-type-sr');
    const FX = 256, glyph = (c, flip) => { const v = document.createElement('canvas'); v.width = v.height = FX; const g = v.getContext('2d'); if (flip){ g.translate(0, FX); g.scale(1, -1); } g.fillStyle = '#fff'; g.font = `700 ${FX * .93}px ${MIN}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c, FX / 2, FX * .53); return v; };
    const ctex = (v) => { const t = new T.CanvasTexture(v); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    /* 活字：四角い金属の棒の上に、字の形を7枚重ねて、浮き彫りに見せる */
    const lead = S.mat('#858b92', .4, .8), low = S.mat('#6c7278', .5, .75), side = '#474c52', PL = new T.PlaneGeometry(1, 1), piece = CH.map((c, i) => { const p = S.group(), hb = c ? HB : HB - .42; S.box3(.985, hb, .985, c ? lead : low, .02, p).position.y = hb / 2; S.box3(.99, .07, .03, S.mat('#4b5056', .6, .5), 0, p).position.set(0, .42, .49);
      if (c){ const map = ctex(glyph(c, true)); for (let k = 0; k < 7; k++){ const m = new T.Mesh(PL, new T.MeshBasicMaterial({ map, color:k < 6 ? side : '#eef0f1', alphaTest:.45 })); m.rotation.x = -PI / 2; m.position.y = hb + .012 + k * .014; p.add(m); if (k === 6) p.face = m.material; } } return p; });
    /* 台：木の枠 */
    const RZ = nar ? 2 : 1, wood = S.mat('#7a4a24', .75), wd2 = S.mat('#5f371a', .8); S.box3(COL + 1.1, .3, RZ + 1.1, wd2, .03).position.y = -.16; for (const s of [-1, 1]) S.box3(.42, .95, RZ + 1.1, wood, .04).position.set(s * (COL / 2 + .33), .4, 0); S.box3(COL + 1.08, .62, .4, wood, .04).position.set(0, .22, RZ / 2 + .34); S.box3(COL + 1.08, .95, .4, wood, .04).position.set(0, .4, -RZ / 2 - .34);
    const desk = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity:.26 })); desk.rotation.x = -PI / 2; desk.position.y = -.32; desk.receiveShadow = true; scene.add(desk); scene.background = new T.Color('#dfa424');
    /* 紙：奥の辺がちょうつがい。a=0で立ち、a=90度で活字の上にかぶさる。めくる時は、しなる */
    const PW = COL + (nar ? .8 : 1), PLN = nar ? 5.1 : 3.9, HZ = -RZ / 2 - .5, HY = HB + .13, SG = 24, mk = (mat) => { const g = new T.PlaneGeometry(PW, PLN, 1, SG), m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
    const TW = 1400, TH = round(TW * PLN / PW), U = TW / PW, pc = document.createElement('canvas'); pc.width = TW; pc.height = TH; const pg = pc.getContext('2d'), ptx = ctex(pc), PM = { roughness:.95, side:T.FrontSide }, front = mk(new T.MeshStandardMaterial({ map:ptx, color:'#c9c9c9', ...PM })), bc = document.createElement('canvas'), bg = (bc.width = TW / 2, bc.height = TH / 2, bc.getContext('2d')), btx = ctex(bc), back = mk(new T.MeshStandardMaterial({ map:btx, color:'#cfc6b2', roughness:.95, side:T.BackSide }));
    const at = (i, gap) => { if (!gap && i > BLANK) i--; return [i % COL - (COL - 1) / 2, nar ? (i < 4 ? .5 : -.5) : 0]; }, SH = nar ? 0 : .5;     // i 番目の駒の場所。空きなしの時は、まん中へ寄せる
    const spot = (i, gap) => { const p = at(i, gap); return [p[0] + (gap ? 0 : SH), p[1]]; };
    let printed = null; const paper = (gap) => { if (printed === gap) return; printed = gap; pg.fillStyle = '#f8f0dc'; pg.fillRect(0, 0, TW, TH); const r = rng(8); for (let i = 0; i < 9000; i++){ pg.fillStyle = r() < .5 ? `rgba(150,120,70,${.10 * r()})` : `rgba(255,255,255,${.35 * r()})`; pg.fillRect(r() * TW, r() * TH, 1 + r() * 5, 1); }
      if (gap !== 'none') CH.forEach((c, i) => { if (!c) return; const [x, z] = spot(i, gap), v = glyph(c), q = v.getContext('2d'); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#080706'; q.fillRect(0, 0, FX, FX); q.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 500; k++){ q.fillStyle = `rgba(0,0,0,${.35 * r()})`; q.fillRect(r() * FX, r() * FX, 1.5, 1.5); } pg.drawImage(v, (x + PW / 2 - .5) * U, TH - (z - HZ + .5) * U, U, U); }); ptx.needsUpdate = true; bg.globalAlpha = 1; bg.fillStyle = '#fff'; bg.fillRect(0, 0, bc.width, bc.height); if (gap !== 'none'){ bg.globalAlpha = .3; bg.globalCompositeOperation = 'multiply'; bg.drawImage(pc, 0, 0, bc.width, bc.height); bg.globalCompositeOperation = 'source-over'; } btx.needsUpdate = true; };
    const bend = (a, curl) => { for (const m of [front, back]){ const p = m.geometry.attributes.position, ds = PLN / SG, P0 = [[HY, HZ]]; let y = HY, z = HZ; for (let j = 1; j <= SG; j++){ const q = clamp(a + curl * (j / SG - .5), -1.1, PI / 2); y += cos(q) * ds; z += sin(q) * ds; P0.push([y, z]); } for (let j = 0; j <= SG; j++) for (let i = 0; i < 2; i++){ const [yy, zz] = P0[SG - j]; p.setXYZ(j * 2 + i, (i - .5) * PW, yy, zz); } p.needsUpdate = true; m.geometry.computeVertexNormals(); } };
    /* ローラー */
    const rol = S.group(), rb = new T.Mesh(new T.CylinderGeometry(.42, .42, RZ + .5, 36), S.mat('#1a1816', .28)); rb.rotation.x = PI / 2; rb.castShadow = true; rol.add(rb); for (const s of [-1, 1]){ const m = new T.Mesh(new T.CylinderGeometry(.09, .09, .7, 12), S.mat('#b9bdc1', .3, .9)); m.rotation.x = PI / 2; m.position.z = s * (RZ / 2 + .4); rol.add(m); }
    /* カメラ */
    cam.position.set(0, nar ? 13.2 : 10.6, nar ? 11.2 : 9.4); cam.lookAt(0, nar ? 1.7 : 1.24, nar ? -1.05 : -.8); cam.updateMatrixWorld(true);
    const A0 = -.72, BARE = new T.Color('#eef0f1'), INKC = new T.Color('#141210'); let Tm = 0, go = rm, gap = true, from = 0;                                          // from：ボタンで始めた時は、並べ終わった所（2.4秒）から
    const run = () => { gap = !gap; btn.textContent = gap ? '空きをぬいて、刷る' : '空きを入れて、刷る'; from = 1; if (rm){ Tm = END; S.frame(); for (const m of MX._live) if (m.box === S.box) m.adv(0); } else Tm = 2.4; }; btn.onclick = run;
    S.sim = (dt) => { if (!go){ const b = S.box.getBoundingClientRect(); if (min(b.bottom, innerHeight) - max(b.top, 0) < min(b.height, innerHeight) * .5) return; go = true; } Tm += dt; };
    S.frame = () => { const t = Tm, X0 = -COL / 2 - 1.6, X1 = COL / 2 + 1.6, rk = pr(t, 4.3, 1.3, ease.inOutSine), rx = lerp(X0, X1, rk), down = pr(t, 5.7, .6, ease.inOutCubic), up = pr(t, 6.6, 1.15, ease.inOutCubic), press = sm(6.25, 6.38, t) * (1 - sm(6.5, 6.62, t));
      const mv = pr(t, 2.65, .5, ease.inOutCubic), mix = gap ? mv : from ? 1 - mv : 0;                    // 空きを作る（または、つめる）
      piece.forEach((p, i) => { const a = spot(i, false), b = spot(i, true); let y = 0, x = lerp(a[0], b[0], mix), z = lerp(a[1], b[1], mix); if (a[1] !== b[1]) y = 1.5 * sin(PI * mix);
        if (i === BLANK){ [x, z] = b; const k = gap ? 1 - pr(t, 3.15, .42, ease.inCubic) : pr(t, 2.45, .35, ease.inCubic); y = k * 5; p.visible = y < 4.9; }
        else if (!from){ const n = i > BLANK ? i - 1 : i, t1 = .25 + n * .27, k = clamp((t - t1) / .3); y += 4.6 * (1 - k * k); p.visible = k > 0; } else p.visible = true;
        // 落ちた時に、ほんの少しはねる
        const hit = i === BLANK ? 3.57 : from ? -1 : .55 + (i > BLANK ? i - 1 : i) * .27, u = t - hit; if (hit > 0 && u > 0 && u < .16) y += .07 * sin(PI * u / .16);
        p.position.set(x, y, z); if (p.face) p.face.color.copy(BARE).lerp(INKC, t > 4.3 ? sm(x - .5, x + .5, rx) : 0); });
      rol.visible = rk > 0 && rk < 1; rol.position.set(rx, HB + .09 + .42, 0); rol.rotation.z = -(rx - X0) / .42;
      paper(t > 6.36 ? gap : 'none'); const a = lerp(lerp(A0, PI / 2, down), A0, up); bend(a, down < 1 ? -.7 * sin(PI * down) : .95 * sin(PI * up)); front.position.y = back.position.y = .05 * sm(.6, 1, down) * (1 - press) * (1 - up);
      const say = 1 - pr(t, 5.5, .2) + pr(t, 7.75, .4), late = pr(t, 7.75, .4); top.style.opacity = say; btn.style.opacity = from ? 1 : late; btn.style.visibility = from || late > 0 ? 'visible' : 'hidden'; const s = gap ? '紙に「この（空き）も活字です」と刷られています。' : '紙に「このも活字です」と、空きなしで刷られています。'; if (t > 7.7 && sr.textContent !== s) sr.textContent = s; };
    { const a = -.72, q = new T.Vector3(-PW / 2, HY + cos(a) * (PLN - 1.1), HZ + sin(a) * (PLN - 1.1)).project(cam), x = (q.x + 1) / 2 * w + (nar ? 20 : 26); top.style.left = top.style.right = max(14, x) + 'px'; const e = new T.Vector3(0, HY + cos(a) * PLN, HZ + sin(a) * PLN).project(cam), y = (1 - e.y) / 2 * h + 12; if (nar && y > top.offsetTop) top.style.top = y + 'px'; }      // 案内の文を、紙のはしにそろえる
    S.box.addEventListener('click', (e) => { const b = e.target.closest('.mx-play'); if (b && /止/.test(b.textContent) && Tm >= END && !from) Tm = 0; });
  }, { cls:'mx-u-type mx-u-type-lead', still:END, orbit:false, fit:nar0() ? .477 : .01, fov:nar0() ? 34 : 25, env:.55, sun:1.7, sunAt:[-5, 9, 5], shadow:8 }); },
  recipe:[['画面', '手前に活字の1行（8本）、奥に同じ幅の紙。下半分が道具、上半分が刷り上がり。紙の字は、活字の真上に出す'], ['言葉', '「この　も活字です」。空きがないと「このも活字です」になり、意味が通らない文にする'], ['書体と色', '明朝の太字。台の色はからし色 #dfa424、活字は鉛の灰、枠は茶の木、紙は生成り、字は黒'], ['活字の向き', '手前から見て上下さかさ。左から右への順番は変えない。紙を奥へめくると、正しい向きになる'], ['並べる', '0.25秒から0.27秒おきに、高さ4.6から7本を落とす。着いた時に0.07だけはねる'], ['空き', '2.65〜3.15秒で右の5本をずらし、3.6秒に低い駒を落とす。高さは活字より0.42低い'], ['刷る', 'ローラー 4.3〜5.6秒（通った字から黒くなる）→ 紙をかぶせる 5.7〜6.3秒 → 押して、紙の裏に字がうすく透ける → 6.6〜7.75秒でめくる。紙だけの画面は、0.5秒より長くしない。めくる間は、紙がしなる'], ['スマホ', '4本ずつ2行。「この　も／活字です」']],
  reduce:'「この　も活字です」と刷り上がった、8.9秒の1枚で止めます。ボタンを押すと、空きのない刷り上がりに切りかわります。',
  prompt:`活版印刷の教室の案内画面を、3D（three.js）で作ってください。金属の活字を1本ずつ並べ、インクをぬって紙に刷ると「この　も活字です」と読めます。空きの所にも、字のない駒が1本入っています。
・主役：活字の1行と、刷り上がった明朝の1行。手前に木の枠に入った活字8本、奥に同じ幅の紙を立てる。紙の字は、活字の真上に同じ大きさで出す。
・向き（いちばん大事）：活字の字は、手前から見て上下をさかさにする。左から右への順番は変えない。紙は奥の辺を軸にして手前へかぶせ、奥へめくりもどす。そうすると、紙の字は正しい向きになる。左右だけを裏返すのはまちがい。
・並べる（0.2〜2.2秒）：「この も活字です」の7本を、左から0.27秒おきに落とす。はじめは空きがない。
・空きを入れる（2.6〜3.6秒）：「も」から右をいっせいに1本ぶんずらし、そこへ字のない駒を落とす。この駒は、ほかの活字より低くして、インクも紙もふれないようにする。
・刷る：黒いローラーを左から右へ1.3秒で転がし、通った字だけを黒くする → 紙を0.6秒でかぶせる → 少し押しこみ、紙の裏に字をうすく透けさせる（紙だけの画面を0.5秒より長くしない）→ 1.15秒でめくる。めくる途中は、紙を曲げてしならせる。
・色：台は平らなからし色 #dfa424、活字は鉛の灰色、枠は茶色の木、紙は生成り、字は黒。金属は光らせすぎない。
・カメラ：ななめ上から見下ろして動かさない。活字の上の面と、紙の両方が見える角度にする。
・文字：紙の上のはしに14pxで教室の名前と日時。右下に「空きをぬいて、刷る」のボタン。押すと駒をぬいて刷り直し、「このも活字です」という、意味の通らない文を見せる。
・スマホ：4本ずつ2行に組み、「この　も／活字です」にする。
・読み上げ：紙に何と刷られたかを文で伝える。動きを減らす設定では、刷り上がりで止める。
・入れない物：職人の手、古い紙のしみ、飛びちるインク、セピア色。`,
  code:`// 活字の字の絵は、上下だけをさかさにして描く
g.translate(0, 256); g.scale(1, -1); g.fillText('活', 128, 136);
// 浮き彫り：同じ字の板を、少しずつ高くして7枚重ねる
for (let k = 0; k < 7; k++) 板(k).position.y = 駒の高さ + 0.012 + k * 0.014;
// 紙：奥の辺から順に角度をたして、しなった形を作る（a＝0で立ち、90度でかぶさる）
let y = 軸の高さ, z = 軸の奥行き;
for (let j = 1; j <= 24; j++){
  const q = a + しなり * (j / 24 - 0.5);
  y += Math.cos(q) * 紙の長さ / 24;
  z += Math.sin(q) * 紙の長さ / 24;
  点[j] = [y, z];
}`,
};
function nar0(){ return innerWidth < 680; }
NOTE.lead = { source:[['Wikipedia：空きを作る駒（クワタ）の説明（英語）', 'https://en.wikipedia.org/wiki/Quad_(typography)'], ['Wikipedia：活字を並べる道具と、並べる向き（英語）', 'https://en.wikipedia.org/wiki/Composing_stick']], checked:CK, verify:'空きを作る駒が活字より低く、紙に何も残さないことと、活字を左から右へ、上下さかさに並べることは、出典で確かめました。駒の大きさ・高さの差・印刷の手順は、見やすいように簡単にしています。教室の名前と日時は架空です。' };

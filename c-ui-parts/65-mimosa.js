
/* ================= 8. おじぎ草 → 知らせをまとめて片づける・元に戻す =================
   弱くふれると、その小葉だけが閉じる。強くふれると、合図が葉の軸を伝わり、届いた所から対の小葉が立ち上がって閉じ、最後に柄が垂れる。戻る時はゆっくり */
const MEMO = [['月', '図工', '牛乳パックを二つ持ってくる'], ['月', '給食', 'あすはカレーに変わります'], ['火', '体育', 'なわとびに名前を書く'], ['火', '図書', '借りた本は金曜まで'], ['水', '音楽', '笛を持ち帰ります'], ['水', '遠足', 'はきなれたくつで来る'],
  ['木', '理科', 'へちまの種をまきました'], ['木', '保健', '歯の検査は九時からです'], ['金', '算数', '三角定規を使います'], ['金', '当番', '白衣を洗って返す'], ['土', '校庭', '朝十時から開きます'], ['土', '町内', '古紙は門の右へ出す']];
const MIMOSA = `
<div class="side"><p class="ttl">5年2組の連絡帳</p><p class="cnt"><span>まだ読んでいない</span><b>12</b><i>件</i></p><div class="act"><button type="button" class="all">全部読んだ</button><button type="button" class="undo">元に戻す</button></div><p class="nt">1枚だけなら、その紙を押します。</p></div>
<div class="leafbox"><p class="done" aria-hidden="true">今週の連絡は、<br>これで全部です。</p><div class="leaf"><i class="stem" aria-hidden="true"></i><i class="sig" aria-hidden="true"></i><i class="sig" aria-hidden="true"></i><ul>${MEMO.map(([d, t, s], i) => `<li data-u="${i % 2}" style="--p:${i >> 1}"><button type="button" aria-pressed="false" aria-label="${d}曜、${t}。${s}。読んだ"><em>${d}・${t}</em><span class="card"><b>${d}・${t}</b><span>${s}</span><i></i></span></button></li>`).join('')}</ul></div></div>`;
function mimosa(el){ return app(el, 'mimosa', '5年2組の連絡帳', '紙を押すと1枚だけ読んだことになり、もう一度押すと戻ります。', MIMOSA, (S) => {
  const lb = $(S.box, '.leafbox'), leaf = $(S.box, '.leaf'), sig = $$(S.box, '.sig'), li = $$(S.box, 'li'), bt = li.map(x => $(x, 'button')), cd = li.map(x => $(x, '.card')), sh = cd.map(x => $(x, 'i')), em = li.map(x => $(x, 'em')), cnt = $(S.box, '.cnt b'), allB = $(S.box, '.all'), undoB = $(S.box, '.undo'), done = $(S.box, '.done'), small = S.box.clientWidth < 640; S.size(lb);
  const N = li.length, NP = N / 2, k = Array(N).fill(0), read = Array(N).fill(false), droop = new MX.Spring(0, 1.1, .5), len = small ? leaf.clientHeight : leaf.clientWidth, pit = len / NP, at = (p) => (p + .5) * pit; let last = 0, batch = [], fin = 0;
  const HOP = .15;
  const left = () => read.filter(x => !x).length;
  function words(){ const n = left(); cnt.textContent = n; allB.disabled = !n; undoB.disabled = !batch.length; }
  function fold(i, on, d = 0, ms){ const a = k[i]; S.go('c' + i, ms || (on ? 440 : 1300), (u) => { k[i] = lerp(a, on ? 1 : 0, u); }, { delay:d, ease:on ? ease.inOutCubic : ease.inOutSine || ease.inOutCubic }); }
  const settle = () => { const z = !left(); droop.hz = z ? 1.1 : .45; droop.to = z ? 1 : 0; S.stop('fin'); const f = fin; S.go('fin', z ? 500 : 200, (u) => { fin = lerp(f, z ? 1 : 0, u); }, { delay:z ? 250 : 0 }); };
  function one(i){ const on = !read[i]; read[i] = on; bt[i].setAttribute('aria-pressed', on); if (on) last = i >> 1; batch = batch.filter(x => x !== i); fold(i, on); if (on) droop.v += .5; words(); S.stop('set'); if (on && !left()) S.after('set', 460, settle); else settle(); S.say(on ? `${MEMO[i][1]}の連絡を読みました。まだの物は${left()}件です。` : `${MEMO[i][1]}の連絡を、まだ読んでいない物に戻しました。`); S.kick(); }
  // 合図は、最後にふれた対から、軸の両側へ同じ速さで走る
  function all(){ batch = []; const s = last, far = Math.max(s, NP - 1 - s); for (let i = 0; i < N; i++) if (!read[i]){ read[i] = true; batch.push(i); bt[i].setAttribute('aria-pressed', 'true'); fold(i, true, 120 + Math.abs((i >> 1) - s) * HOP * 1000); }
    const move = (e, dir) => { const n = dir < 0 ? s + .5 : NP - s - .5, x0 = at(s); S.go('sig' + dir, n * HOP * 1000 + 60, (u) => { const x = x0 + dir * n * pit * u; e.style.transform = small ? `translateY(${x}px)` : `translateX(${x}px)`; e.style.opacity = u >= 1 ? 0 : Math.min(1, (1 - u) * 6); }, { ease:ease.linear }); }; move(sig[0], -1); move(sig[1], 1);
    words(); S.after('set', 120 + far * HOP * 1000 + 440, settle); S.say(`${batch.length}件を、読んだことにしました。元に戻せます。`); if (S.byUser && document.activeElement === allB) undoB.focus(); S.kick(); }
  function undo(){ if (!batch.length) return; const n = batch.length; batch.forEach(i => { read[i] = false; bt[i].setAttribute('aria-pressed', 'false'); fold(i, false, 200 + (i >> 1) * 90, 1700); }); batch = []; words(); S.stop('set'); settle(); S.say(`${n}件を、まだ読んでいない物に戻しました。`); if (S.byUser && document.activeElement === undoB) allB.focus(); S.kick(); }
  bt.forEach((b, i) => { b.onclick = () => one(i); }); allB.onclick = all; undoB.onclick = undo;
  S.sim = (dt) => { droop.step(dt); return Math.abs(droop.v) + Math.abs(droop.x - droop.to) > .004; };
  S.draw = () => { const dr = droop.x; leaf.style.transform = small ? `rotate(${dr * 2.2}deg)` : `rotate(${dr * 5.5}deg)`; done.style.opacity = fin;
    k.forEach((v, i) => { const up = !(i % 2), a = v * 84, z = v * 9; cd[i].style.transform = small ? `perspective(620px) rotateY(${up ? a : -a}deg) rotateZ(${up ? -z : z}deg)` : `perspective(760px) rotateX(${up ? -a : a}deg) rotateZ(${up ? z : -z}deg)`; sh[i].style.opacity = v * .82; em[i].style.opacity = clamp(v * 3 - 2); }); };
  words(); S.reset = () => { li.forEach((_, i) => { S.stop('c' + i); k[i] = 0; read[i] = false; bt[i].setAttribute('aria-pressed', 'false'); }); batch = []; last = 0; S.stop('set'); S.stop('fin'); fin = 0; droop.x = droop.v = droop.to = 0; sig.forEach(e => { e.style.opacity = 0; }); S.stop('sig-1'); S.stop('sig1'); words(); };
  S.auto = [[.01, S.reset], [.8, () => S.tap(bt[4], () => one(4))], [3, () => S.tap(allB, all)], [8, () => S.tap(undoB, undo)]]; S.period = 12.5;
}); }
IT.mimosa = { name:'軸から順に閉じる連絡帳', en:'Mimosa mark-all-read', wide:true, h:430, init:mimosa, tags:['まとめて操作', '既読', '元に戻す', 'おじぎ草'],
  desc:'紙を1枚押すと、その1枚だけが閉じます。「全部読んだ」を押すと、だいだい色の合図が軸の両側へ走り、届いた所から左右の紙が対で立ち上がって閉じ、最後に葉ぜんたいが少し垂れます。もとは、弱くふれるとその小葉だけ、強くふれると合図が伝わって次々に閉じるおじぎ草です。何がまとめて片づいたのかを順番で見せられるので、知らせの既読・一覧のまとめて処理に合います。「元に戻す」は、草と同じように、ゆっくり開きます。',
  recipe:[['合図', '最後に押した紙の所から、1組を0.15秒の速さで軸の両側へ'], ['紙が閉じる', '軸の側のはしを軸にして84度起きながら、先へ9度かたむく。0.44秒'], ['葉が垂れる', '全部閉じてから、付け根を中心に5.5度（せまい画面は2.2度）。1回だけ少しゆれる'], ['元に戻す', '付け根の組から0.09秒ずつおくれて、1枚1.7秒。閉じる時の約4倍の時間'], ['閉じた後', '曜日と教科だけが、元の場所に残る。そこを押すと、また開く']],
  reduce:'合図・立ち上がり・ゆれは見せず、閉じた後の形にすぐ替わります。',
  prompt:'小学校の連絡帳の画面で、「全部読んだ」をまとめて処理する動きを作ってください。地はうす水色 #e6eff4、文字は濃い青緑の墨 #17313a、強調は #0f6156。左に見出し、まだ読んでいない件数（64pxの数字）、「全部読んだ」「元に戻す」のボタン。右に、横にのびる深緑 #1f7a6d の細い軸を1本おき、その上と下に縦書きの白い紙を6枚ずつ、葉の小葉のように対で並べます。紙は外がわの角だけを26pxの丸にし、教科名の横に朱色の細いたて線を引きます。紙は1枚ずつ本物のボタンで、押すとその1枚だけが閉じます（aria-pressed）。閉じ方：軸に近いはしを回転の軸にして、CSS 3D（perspective 760px）で手前へ84度起こし、同時に先のほうへ9度かたむけ、深緑を82%まで重ねます。0.44秒。「全部読んだ」を押したら、最後に押した紙の位置から、だいだい #ffb31a の短い光を軸の両側へ、1組あたり0.15秒で走らせ、光が着いた組から上下の紙を同時に閉じます。全部閉じたら、葉ぜんたいを付け根を中心に5.5度下げ（ばね、1秒1.1回、減衰0.5）、空いた所に「今週の連絡は、これで全部です。」と出します。閉じた所には、曜日と教科だけを小さく残し、押すとまた開くようにします。「元に戻す」は、まとめて閉じた分だけを、付け根から順に1枚1.7秒でゆっくり開きます。件数の変化は aria-live でも伝え、押せなくなったボタンに残った選択の枠は、もう一方のボタンへ移してください。',
  code:`.paper { transform-origin: 50% calc(100% + 5px); }   /* 軸に近いはしで回る */
li:nth-child(even) .paper { transform-origin: 50% -5px; }

const HOP = 150;                                      // 合図が1組進む時間（ミリ秒）
function closeAll(from){                              // from = 最後に押した組の番号
  papers.forEach((p, i) => {
    const pair = i >> 1, up = i % 2 === 0;
    p.animate([
      { transform: 'perspective(760px) rotateX(0) rotateZ(0)' },
      { transform: \`perspective(760px) rotateX(\${up ? -84 : 84}deg) rotateZ(\${up ? 9 : -9}deg)\` }
    ], { duration: 440, delay: 120 + Math.abs(pair - from) * HOP,
         easing: 'cubic-bezier(.65,0,.35,1)', fill: 'both' });
  });
}`};
NOTE.mimosa = { source:[['おじぎ草の合図と動きの研究（2022）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9663552'], ['ふれると動く植物（Wikipedia 英語版 Thigmonasty）', 'https://en.wikipedia.org/wiki/Thigmonasty']], checked:CK, verify:'その場だけ閉じる／合図が伝わって順に閉じる／ゆっくり戻る、の3つを借りました。本物の草が元へ戻るには15〜30分ほどかかります。見本では、待たせないように1.7秒にしています。連絡の内容は架空です。' };

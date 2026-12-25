/* モーション・インタラクション辞典 — H: ゲームUIの演出（ごほうび・成長・警告・誘う動き） */
(function(){
const { $, $$ } = window.MO;
const EZ = 'cubic-bezier(.2,.8,.2,1)', EIN = 'cubic-bezier(.4,0,1,1)', BACK = 'cubic-bezier(.34,1.56,.64,1)', IO = 'cubic-bezier(.4,0,.2,1)';
const RM = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
// 動きが終わるのを待つ（途中で取り消されても止まらないように）
const done = (a) => a.finished.catch(() => {});
// VD.loop で 0 → 1 を進める（見本の速さの切り替えが効く）。数を数え上げるときに使う
function tween(el, ms, fn){
  return new Promise(res => { let t = 0, stop = null;
    stop = VD.loop(el, (dt) => { t = Math.min(1, t + dt * 1000 / ms); fn(t); if (t >= 1){ stop && stop(); res(); } }); });
}
const out3 = (t) => 1 - Math.pow(1 - t, 3);
// 1文字ずつの span にする（文字が順番に跳ねる見出し用）
const chars = (s) => [...s].map(c => `<span>${c}</span>`).join('');

/* ---------- 報酬を受け取る（ふえる → ためる → はじける） ---------- */
function reward(el){
  const card = $(el, '.gu-rw'), num = $(el, '.n'), btn = $(el, 'button'), sp = $(el, '.sp');
  let total = 0, busy = false;
  btn.onclick = async () => {
    if (busy) return; busy = true; btn.disabled = true;
    const from = total; total += 150;
    // ① ふえる：数を数え上げる
    await tween(el, 800, (t) => { num.textContent = Math.round(from + (total - from) * out3(t)).toLocaleString(); });
    // ② ためる：少し縮んで力をためる
    await done(card.animate([{ transform:'scale(1)' }, { transform:'scale(.92)' }], { duration:220, easing:EIN, fill:'forwards' }));
    // ③ はじける：行き過ぎて戻る・輪が広がる・火花が飛ぶ
    const pop = card.animate([{ transform:'scale(.92)' }, { transform:'scale(1.12)', offset:.45 }, { transform:'scale(1)' }], { duration:420, easing:BACK, fill:'forwards' });
    card.animate([{ boxShadow:'0 0 0 0 color-mix(in srgb, var(--accent) 55%, transparent)' }, { boxShadow:'0 0 0 24px transparent' }], { duration:500, easing:'ease-out' });
    $$(sp, 'i').forEach((s, i) => { const a = i * 45 * Math.PI / 180;
      s.animate([{ transform:'translate(-50%, -50%) scale(1)', opacity:1 }, { transform:`translate(calc(-50% + ${Math.cos(a) * 44}px), calc(-50% + ${Math.sin(a) * 44}px)) scale(.3)`, opacity:0 }], { duration:500, easing:'ease-out' }); });
    await done(pop);
    busy = false; btn.disabled = false;
  };
}

/* ---------- 数字が飛び出す（得点・ダメージ） ---------- */
function floatNum(el){
  const host = $(el, '.gu-fl'), rest = $(host, '.rest'); let k = 0;
  const pop = (x, y) => {
    rest.hidden = true; k++; const big = k % 5 === 0, n = document.createElement('b');
    n.className = 'gu-num' + (big ? ' big' : ''); n.textContent = big ? '+50' : '+10';
    n.style.left = (x + (Math.random() - .5) * 20) + 'px'; n.style.top = y + 'px';
    host.append(n);
    const s = big ? 1.5 : 1;
    n.animate([
      { transform:`translate(-50%, -50%) scale(${.6 * s})`, opacity:0 },
      { transform:`translate(-50%, -50%) scale(${1.25 * s})`, opacity:1, offset:.15 },
      { transform:`translate(-50%, -50%) scale(${s})`, opacity:1, offset:.3 },
      { transform:`translate(-50%, calc(-50% - 22px)) scale(${s})`, opacity:1, offset:.6 },
      { transform:`translate(-50%, calc(-50% - 36px)) scale(${s})`, opacity:0 },
    ], { duration:900, easing:EZ }).onfinish = () => n.remove();
  };
  host.onpointerdown = (e) => { const r = host.getBoundingClientRect(); pop(e.clientX - r.left, e.clientY - r.top); };
}

/* ---------- レベルアップ（ゲージがあふれる） ---------- */
function levelUp(el){
  const ghost = $(el, '.gh'), fill = $(el, '.fl'), flash = $(el, '.fx'), lv = $(el, '.lv b'), msg = $(el, '.msg'), btn = $(el, 'button');
  let xp = 0, level = 3, busy = false, fade = null;
  const sx = (v) => `scaleX(${v / 100})`;
  // 影のバーが先に伸び、本体のバーが少し遅れて追いつく
  const grow = async (a, b) => {
    ghost.style.transform = sx(b); fill.style.transform = sx(b);
    ghost.animate([{ transform:sx(a) }, { transform:sx(b) }], { duration:150, easing:'ease-out' });
    await done(fill.animate([{ transform:sx(a) }, { transform:sx(b) }], { duration:500, delay:250, easing:IO, fill:'backwards' }));
  };
  btn.onclick = async () => {
    if (busy) return; busy = true; btn.disabled = true;
    const a = xp; xp += 40;
    if (xp < 100){ await grow(a, xp); }
    else {
      await grow(a, 100); xp -= 100; level++;
      flash.animate([{ opacity:0 }, { opacity:.9, offset:.3 }, { opacity:0 }], { duration:300, easing:'ease-out' });
      lv.textContent = level;
      lv.animate([{ transform:'scale(1.6)' }, { transform:'scale(1)' }], { duration:360, easing:BACK });
      if (fade) fade.cancel();
      msg.innerHTML = chars('レベルアップ！');
      $$(msg, 'span').forEach((s, i) => s.animate([{ transform:'translateY(14px)', opacity:0 }, { transform:'none', opacity:1 }], { duration:300, delay:i * 40, easing:BACK, fill:'backwards' }));
      fade = msg.animate([{ opacity:1 }, { opacity:0 }], { duration:300, delay:1500, fill:'forwards' });
      ghost.style.transform = sx(0); fill.style.transform = sx(0);
      await grow(0, xp);
    }
    busy = false; btn.disabled = false;
  };
}

/* ---------- 実績のお知らせ ---------- */
function achieve(el){
  const card = $(el, '.gu-ach'), ic = $(card, '.ic'), sh = $(card, '.sh'), btn = $(el, 'button');
  let anims = [];
  btn.onclick = () => {
    anims.forEach(a => a.cancel());
    anims = [
      card.animate([{ transform:'translateY(-120%)', opacity:0 }, { transform:'none', opacity:1 }], { duration:420, easing:EZ, fill:'both' }),
      ic.animate([{ transform:'scale(0) rotate(-30deg)' }, { transform:'scale(1.2) rotate(4deg)', offset:.6 }, { transform:'none' }], { duration:450, delay:200, easing:BACK, fill:'backwards' }),
      sh.animate([{ transform:'translateX(-100%)' }, { transform:'translateX(100%)' }], { duration:700, delay:400, easing:'ease-in-out' }),
      card.animate([{ transform:'none', opacity:1 }, { transform:'translateY(-120%)', opacity:0 }], { duration:260, delay:420 + 3000, easing:EIN, fill:'forwards' }),
    ];
  };
}

/* ---------- 連続記録（コンボ） ---------- */
function combo(el){
  const num = $(el, '.cn b'), wrap = $(el, '.cn'), bar = $(el, '.tm i'), btn = $(el, 'button');
  let n = 0, timer = null, fade = null;
  const reset = () => { n = 0; num.textContent = 0; wrap.style.opacity = .35; wrap.style.setProperty('--h', 0); };
  btn.onclick = () => {
    if (fade){ fade.cancel(); fade = null; }
    n++; num.textContent = n; wrap.style.opacity = 1;
    wrap.style.setProperty('--h', Math.min(n, 10) * 12);
    const s = Math.min(1.4, 1 + n * .04);
    wrap.animate([{ transform:`scale(${s})` }, { transform:'scale(1)' }], { duration:200, easing:BACK });
    if (timer) timer.cancel();
    timer = bar.animate([{ transform:'scaleX(1)' }, { transform:'scaleX(0)' }], { duration:1200, easing:'linear', fill:'forwards' });
    timer.onfinish = () => { timer = null;
      fade = wrap.animate([{ transform:'scale(1)', opacity:1 }, { transform:'scale(.6)', opacity:0 }], { duration:300, easing:EIN, fill:'forwards' });
      fade.onfinish = () => { fade.cancel(); fade = null; reset(); }; };
  };
}

/* ---------- 警告の点滅（1秒に1回・3回で止める） ---------- */
function warn(el){
  const box = $(el, '.gu-warn'), bar = $(el, '.hp i'), val = $(el, '.v'), [hit, heal] = $$(el, 'button');
  let hp = 100, blink = null;
  const set = () => {
    bar.style.transform = `scaleX(${hp / 100})`; val.textContent = hp;
    const low = hp <= 30, was = box.classList.contains('low');
    box.classList.toggle('low', low);
    if (low && !was && !RM()){
      // 1000ms で1往復＝1秒に1回。3回（3秒）で止め、赤い枠と文字は残す
      blink = $(box, '.alert-area').animate([{ opacity:1 }, { opacity:.35 }, { opacity:1 }], { duration:1000, iterations:3, easing:'ease-in-out' });
    }
    if (!low && blink){ blink.cancel(); blink = null; }
  };
  hit.onclick = () => { hp = Math.max(0, hp - 25); set(); };
  heal.onclick = () => { hp = 100; set(); };
  set();
}

/* ---------- 押せると分かる待機の動き ---------- */
function idleHint(el){
  const host = $(el, '.gu-idle'), btn = $(el, '.go'), lbl = $(el, '.st');
  let a = null;
  const start = () => {
    if (RM()){ host.classList.add('still'); return; }
    if (a){ a.cancel(); a.play(); return; }
    // 2.5秒なにもしなければ、2秒ごとに2回だけ跳ねる（動くのは最初の 700ms）
    a = btn.animate([
      { transform:'translateY(0)', offset:0 }, { transform:'translateY(-6px)', offset:.09 }, { transform:'translateY(0)', offset:.18 },
      { transform:'translateY(-3px)', offset:.26 }, { transform:'translateY(0)', offset:.35 }, { transform:'translateY(0)', offset:1 },
    ], { duration:2000, delay:2500, iterations:2, easing:'ease-in-out' });
  };
  const again = () => start();
  host.addEventListener('pointermove', again); host.addEventListener('pointerdown', again);
  btn.onclick = () => { lbl.textContent = 'スタート！'; btn.animate([{ transform:'scale(.94)' }, { transform:'scale(1)' }], { duration:160, easing:'ease-out' }); };
  start();
  return () => { if (a) a.cancel(); host.removeEventListener('pointermove', again); host.removeEventListener('pointerdown', again); };
}

const SPARKS = '<span class="sp">' + '<i></i>'.repeat(8) + '</span>';
const TROPHY = '<svg viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/></svg>';

TABS.push({
  id:'game-ui', label:'ゲームUIの演出', icon:'🏆',
  intro:'ゲームでよく見る<b>ごほうび・成長・警告</b>の見せ方を、数字・バー・ボタンの動きとして集めました。ポイントがたまる・実績を解除する・目標を達成する、など <b>Web のアプリでもそのまま使えます</b>。攻撃が当たったときの手触り（画面のゆれ・ヒットストップなど）は <a href="game-dev.html#juice">ゲーム制作辞典</a> へ。',
  sections:[
    { title:'ごほうびと成長', note:'ごほうびは一度に見せず、<b>「ふえる → ためる → はじける」のように順番に見せる</b>と、受け取った実感が強くなります。ただし、何度も見る画面では短くします。', items:[
      { name:'報酬を受け取る（ふえる → ためる → はじける）', en:'Reward collect', h:190, tags:['基本','WAAPI'],
        demo:'<div class="mo-col"><div class="gu-rw">' + SPARKS + '<small>ポイント</small><b class="n">0</b></div><button class="mo-btn sm">受け取る</button></div>',
        init:(el) => reward(el),
        desc:'「受け取る」を押すと、①<b>数が数え上がり</b>、②カードが<b>少し縮んで力をため</b>、③<b>大きく弾んで火花が飛ぶ</b>。3つを続けて見せると「もらえた」感じが強まる。ログインボーナス・ポイント付与・ミッション達成に。数字だけの変わり方は「状態が変わる」タブの <a href="motion.html#state">数字が流れるように変わる</a> も参考に。',
        prompt:'ポイントを受け取るボタンを作って。押したら、①数字を800msかけて +150 まで数え上げ（ease-out）、②カードを220msで scale .92 に縮めてため、③420msで scale 1.12 まで弾ませて 1 に戻し（cubic-bezier(.34,1.56,.64,1)）、同時に8方向へ小さな火花を44px飛ばして消して。動きを減らす設定では、数をすぐ最終の値にして「+150」と出すだけにして。',
        recipe:[['ふえる','800ms・ease-out（3乗）・数を +150'], ['ためる','220ms・cubic-bezier(.4,0,1,1)・scale 1 → .92'], ['はじける','420ms・cubic-bezier(.34,1.56,.64,1)・scale .92 → 1.12 → 1'], ['火花','8個・500ms・ease-out・外へ 44px']],
        reduce:'数はすぐ最終の値にし、ためる・はじける動きをやめて「+150」の文字を出すだけにする。' },
      { name:'数字が飛び出す（得点・ダメージ）', en:'Floating numbers', h:190, stage:'free', tags:['WAAPI','クリック'],
        demo:'<div class="gu-fl"><b class="gu-num rest" aria-hidden="true">+10</b><span class="pl-hint">枠の中をクリック（5回ごとに大きな数字）</span></div>',
        init:(el) => floatNum(el),
        desc:'押した場所から「+10」が<b>ポンと大きくなって、上へ浮かびながら消える</b>。5回に1回は大きく、色も変える。続けて押しても重ならないよう、横に少しずらす。ゲームでの使い方（クリティカルの見せ方など）は <a href="game-dev.html#juice">ゲーム制作辞典の「ダメージ数字」</a> へ。',
        prompt:'クリックした場所に「+10」を出して、0.9秒で消えるアニメーションを付けて。最初の15%で scale .6 → 1.25、30%で 1 に戻し、そのあと36px上へ浮かびながら最後に透明にして（cubic-bezier(.2,.8,.2,1)）。5回に1回は「+50」を1.5倍の大きさ・別の色で出して。出る位置は左右に±10pxずらして重ならないように。',
        recipe:[['時間','900ms'], ['イージング','cubic-bezier(.2,.8,.2,1)'], ['動く量','scale .6 → 1.25 → 1・translateY 0 → -36px・最後の 40% で消える'], ['大きい数字','5回ごとに 1.5倍・色を変える'], ['ずらす','左右に ±10px']],
        reduce:'数字を浮かばせず、その場にフェードで出して消す。' },
      { name:'レベルアップ（ゲージがあふれる）', en:'Level up', h:190, tags:['WAAPI','バー'],
        demo:'<div class="gu-lv"><div class="top"><span class="lv">Lv <b>3</b></span><span class="msg"></span></div><div class="xp"><i class="gh"></i><i class="fl"></i><i class="fx"></i></div><button class="mo-btn sm">+40 経験値</button></div>',
        init:(el) => levelUp(el),
        desc:'経験値が増えると、<b>薄い影のバーが先に伸び、本体のバーが少し遅れて追いつく</b>。いっぱいになったら、バーが<b>1回だけ白く光り</b>、レベルの数字が弾み、「レベルアップ！」の文字が1文字ずつ跳ねて出る。増えるときは「影が先・本体があと」、減るときは逆に「本体がすぐ減り、影があとから追いつく」（<a href="game-dev.html#juice">ゲーム制作辞典の「遅れて減るHPバー」</a>）。学習アプリの進み具合・会員ランクにも。',
        prompt:'経験値バーを作って。増えるときは、後ろの薄いバーが150msで先に伸び、前の本体のバーが250ms待ってから500msで追いつくように（transform: scaleX で、cubic-bezier(.4,0,.2,1)）。100%を超えたら、バーを300msで1回だけ白く光らせ、レベルの数字を scale 1.6 → 1（360ms・cubic-bezier(.34,1.56,.64,1)）で弾ませ、「レベルアップ！」を1文字ずつ40msずらして下から跳ねさせて。あふれた分は0から伸ばし直して。',
        recipe:[['影のバー','150ms・ease-out で先に伸びる'], ['本体のバー','250ms 待ってから 500ms・cubic-bezier(.4,0,.2,1)'], ['あふれたとき','白く 1回だけ光る 300ms・文字は 40ms ずつずれて translateY 14px → 0'], ['レベルの数字','360ms・cubic-bezier(.34,1.56,.64,1)・scale 1.6 → 1']],
        reduce:'バーは伸ばさずに新しい長さにし、光る・跳ねる動きをやめて「レベルアップ！」の文字を出すだけにする。' },
      { name:'実績のお知らせ', en:'Achievement unlocked', h:190, tags:['WAAPI','お知らせ'],
        demo:'<div class="gu-achw"><div class="gu-ach"><span class="ic">' + TROPHY + '</span><span class="tx"><small>実績を解除しました</small>はじめてのメモ</span><span class="sh"></span></div><button class="mo-btn sm">実績を解除</button></div>',
        init:(el) => achieve(el),
        desc:'上から<b>カードが滑り込み</b>、少し遅れて<b>しるしが回りながら弾み</b>、表面を<b>光が1回だけ走る</b>。3秒見せたら上へ戻る。「はじめて〇〇した」「10日続けた」など、Webのアプリの実績・バッジにも使える。いくつも重なるときの出し方は <a href="motion.html#enter">積み重なるトースト</a> へ。',
        prompt:'「実績を解除しました」のお知らせカードを作って。上から translateY(-120%) → 0 で420ms（cubic-bezier(.2,.8,.2,1)）で入れ、200ms遅れてトロフィーのアイコンを scale 0 → 1.2 → 1・rotate -30deg → 0 で450ms弾ませ、400ms遅れて表面に白い光を左から右へ700msで1回走らせて。3秒見せたら260msで上へ戻して。',
        recipe:[['入る','420ms・cubic-bezier(.2,.8,.2,1)・translateY -120% → 0'], ['しるし','200ms 遅れて 450ms・scale 0 → 1.2 → 1・rotate -30deg → 0'], ['光が走る','400ms 遅れて 700ms・ease-in-out・左から右へ1回'], ['出る','3s 見せてから 260ms・cubic-bezier(.4,0,1,1)']],
        reduce:'滑り込み・弾み・光をやめ、フェードで出して、同じ時間だけ見せてから消す。' },
      { name:'連続記録（コンボ）が積み上がる', en:'Combo / streak counter', h:190, tags:['WAAPI','クリック'],
        demo:'<div class="mo-col"><div class="gu-cb"><div class="cn" style="opacity:.35">×<b>0</b><small>コンボ</small></div><div class="tm"><i></i></div></div><button class="mo-btn sm">タップ</button></div>',
        init:(el) => combo(el),
        desc:'続けて押すたびに数が増え、<b>回数が多いほど大きく弾み、色も変わる</b>。下の細いバーは「次を押すまでの残り時間」。1.2秒押さないとバーが尽きて、数が縮んで消える。連続ログイン・連続正解・毎日の記録などに。',
        prompt:'コンボの数を表示して。押すたびに数を1増やし、scale(1 + 0.04×回数、最大1.4) → 1 を200ms（cubic-bezier(.34,1.56,.64,1)）で弾ませ、回数に合わせて色相を少しずつ変えて。下に残り時間のバーを置き、押すたびに1.2秒で scaleX 1 → 0 を linear で縮め直して。バーが尽きたら、数を300msで scale .6・透明にして0に戻して。',
        recipe:[['弾む','200ms・cubic-bezier(.34,1.56,.64,1)・scale 1 + 0.04×回数（最大 1.4）→ 1'], ['残り時間のバー','1.2s・linear・scaleX 1 → 0'], ['途切れる','300ms・cubic-bezier(.4,0,1,1)・scale 1 → .6・opacity 1 → 0']],
        reduce:'数字を弾ませずに数だけ替える。残り時間のバーは時間を表すので残す。' },
    ]},
    { title:'知らせる・誘う', note:'目を引く動きは強い分、<b>使いすぎると疲れさせます</b>。速さ・回数・広さを決めて、決まった回数で止めます。', items:[
      { name:'警告の点滅（1秒に3回まで）', en:'Safe warning blink', h:190, tags:['アクセシビリティ','WAAPI'],
        demo:'<div class="gu-warn"><div class="alert-area"><div class="row"><span>HP <b class="v">100</b></span><em>！ 残りわずか</em></div><div class="hp"><i></i></div></div><div class="mo-row"><button class="mo-btn sm">ダメージ</button><button class="mo-btn sm ghost">回復</button></div></div>',
        init:(el) => warn(el),
        desc:'HPが3割を切ると、バーのまわりが赤くなり、<b>1秒に1回ゆっくり薄くなる</b>。3回（3秒）で点滅をやめ、赤い枠と文字は残す。<b>1秒に3回より多く光らせない</b>（WCAG 2.3.1）、<b>5秒より長く点滅させ続けない</b>（WCAG 2.2.2）、<b>光る範囲を小さく</b>、の3つを守る。白と黒を急に切り替えず、濃さをなめらかに変える。くわしくは <a href="accessibility.html#media">アクセシビリティ辞典</a> へ。',
        prompt:'HPが30%以下になったら、HPバーと「！ 残りわずか」の文字のまわりだけを赤い枠にして、opacity 1 → .35 → 1 を1000msで1往復（ease-in-out）、3回だけくり返して止めて。点滅は1秒に3回を超えないこと（WCAG 2.3.1）。点滅が止まっても赤い枠と文字は残し、prefers-reduced-motion: reduce のときは点滅させずに枠と文字だけ出して。',
        recipe:[['速さ','1秒に1回（1000ms で1往復）'], ['回数','3回（3秒）で止め、赤い枠は残す'], ['変わり方','opacity 1 → .35 → 1・ease-in-out'], ['広さ','バーと文字のまわりだけ']],
        reduce:'点滅をやめ、赤い枠と「！ 残りわずか」の文字を出したままにする。',
        links:[['WCAG 2.3.1 の解説（W3C）', 'https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html'], ['WCAG 2.2.2 の解説（W3C）', 'https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html']] },
      { name:'「押せる」と分かる待機の動き', en:'Idle affordance hint', h:180, tags:['WAAPI','誘う'],
        demo:'<div class="gu-idle"><button class="mo-btn go"><span class="st">スタート</span></button><span class="pl-hint">2.5秒さわらずに待つ</span></div>',
        init:(el) => idleHint(el),
        desc:'しばらく何も操作がないと、ボタンが<b>小さく2回跳ねて</b>「ここを押す」と知らせる。跳ねるのは<b>2回まで</b>で、カーソルを動かしたり押したりすると、最初から待ち直す。ずっと動かし続けると読むじゃまになるので、決まった回数で止める（自動で動くものは5秒まで：WCAG 2.2.2）。ゲームのタイトル画面の「スタート」、はじめて使う人への案内に。',
        prompt:'スタートボタンに、2.5秒なにも操作がなければ小さく跳ねる動きを付けて。動きは translateY 0 → -6px → 0 → -3px → 0 を700ms、2秒ごとに2回だけ（Web Animations API の delay と iterations で）。カーソルが動いた・押したときは取り消して最初から待ち直して。prefers-reduced-motion: reduce のときは跳ねさせず、ボタンのまわりに線を出して。',
        recipe:[['待つ','2.5s 何も操作がないとき'], ['動き','700ms・ease-in-out・translateY 0 → -6px → 0 → -3px → 0'], ['くり返し','2s ごとに 2回まで（そのあとは止まる）'], ['やめる','カーソルが動いた・押したら、最初から待ち直す']],
        reduce:'跳ねさせず、ボタンのまわりに線を出して押せることを示す。' },
    ]},
    { title:'ほかの辞典・タブで見る', layout:'rows', note:'ここにない演出は、次の場所にくわしい見本があります。', items:[
      { name:'遅れて減るHPバー', en:'Delayed damage bar', desc:'ダメージで本体がすぐ減り、白い部分があとから追いつくバー。触れる見本があります。', links:[['ゲーム制作辞典 › 手触り演出へ', 'game-dev.html#juice']] },
      { name:'画面のゆれ・ヒットストップ・ヒットフラッシュ', en:'Screen shake / Hit stop / Hit flash', desc:'攻撃が当たった瞬間の手応え。演出を1つずつ切り替えて比べられます。', links:[['ゲーム制作辞典 › 手触り演出へ', 'game-dev.html#juice']] },
      { name:'スコアが弾む', en:'Score pop', desc:'スコアや所持金が増えたとき、数字を一瞬大きくして戻す。', links:[['ゲーム制作辞典 › 手触り演出へ', 'game-dev.html#juice']] },
      { name:'報酬と成長・実績（考え方）', en:'Rewards / Progression / Achievements', desc:'なぜごほうびで続けたくなるのか、どう設計するのか。', links:[['ゲーム制作辞典 › ゲームデザイン用語へ', 'game-dev.html#design']] },
      { name:'くじ・ガチャ・紙吹雪', en:'Slot / Dice / Confetti', desc:'「待たせる → 発表 → お祝い」の流れの見本。', links:[['遊び心・JS タブへ', 'motion.html#play-js']] },
    ]},
  ],
});
})();

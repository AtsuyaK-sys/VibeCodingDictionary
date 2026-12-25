/* 生き物と自然の動き表現集 — 実務のUI
   間をあける・息をする・引っこむ・寄ってくる、という生き物の性格を、どの仕事の画面にもある部品へ移した見本。
   型の使い方は data/mx-use-core.js の先頭。 */
(function(){
const IT = {};

IT.toast = US.item({
  cls:'uc-toast', name:'お知らせが重なるトースト', en:'Stacked toast notifications', tags:['お知らせ', '取り消し', '失敗'],
  desc:'花屋の「母の日の配達」の画面です。<b>ボタンを押すと、伝票の下の控えが切れて、下のひもにかかります。これがお知らせです。</b>3枚まで重なり、触るとひもをすべって横に並びます。並んでいる間は、消えるまでの時間も止まります。できた知らせは6秒で外れ、失敗の知らせだけは、直すか閉じるまで残ります。ひもの帯は画面の下にとまるので、どの伝票を押しても、控えと「取り消す」が見えます。',
  html:`
    <div class="app">
      <header>
        <h3>母の日の配達</h3>
        <p>5月9日（日）　<span class="many">4件</span></p>
        <button type="button" class="print">伝票をまとめて印刷</button>
      </header>
      <ul class="jobs"></ul>
      <div class="band">
        <ol class="stack" aria-label="お知らせ" aria-live="polite"></ol>
        <p class="hint">動かした配達の控えが、6秒だけここにかかります。</p>
      </div>
    </div>`,
  css:`
    .uc-toast{
      --main:#1f5d42;        /* 店の色。ひもをかける帯 */
      --ink:#18261f; --soft:#57655d; --line:#9fb0a6;
      --bad:#a3271b;         /* 失敗の控え */
      --focus:#1a5fb4;
      --w:264px;             /* 控えの幅 */
      --life:6s;             /* できた知らせが外れるまで */
      --move:420ms;          /* ひもをすべる動き */
      --next:40ms;           /* となりが動いてから、次が動くまで */
      --spring:linear(0, .3 10%, .72 23%, .95 35%, 1.03 47%, 1.04 57%, 1.01 75%, 1);
      color:var(--ink); background:#fff;
    }
    .uc-toast .app{ overflow-x:clip; }                       /* 飛んでいる控えで、ページが横に広がらないように */
    .uc-toast header{ display:flex; flex-wrap:wrap; align-items:center; gap:4px 16px; padding:20px 32px 16px; }
    .uc-toast h3{ margin:0; font-size:26px; font-weight:900; line-height:1.3; }
    .uc-toast header p{ margin:4px 0 0; font-size:15px; }
    .uc-toast button{ min-height:44px; border-radius:0; font-size:15px; font-weight:700; cursor:pointer; }
    .uc-toast :is(button, li):focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    .uc-toast .print{ min-width:176px; margin-left:auto; padding:0 16px; border:2px solid var(--main); background:#fff; color:var(--main); }

    /* 伝票。下の1段は、点線で切り取る控え */
    .uc-toast .jobs{ display:grid; grid-template-columns:repeat(4, 1fr); gap:16px; margin:0; padding:0 32px 24px; list-style:none; }
    .uc-toast .jobs li{ display:grid; grid-template-rows:112px 1fr auto; min-width:0; }
    .uc-toast .jobs :is(li, button){ scroll-margin-bottom:172px; }   /* キーボードで移った時に、下の帯にかくれない */
    .uc-toast .pic{ position:relative; background:#17452f; }
    .uc-toast .pic svg{ position:absolute; inset:0; width:100%; height:100%; }
    .uc-toast .now{ position:absolute; left:0; bottom:0; padding:2px 10px; background:#fff; font-size:13px; font-weight:700; line-height:22px; }
    .uc-toast .go .now{ background:var(--ink); color:#fff; }
    .uc-toast .to{ padding:12px 14px; border:solid var(--ink); border-width:0 1px; }
    .uc-toast .to p{ margin:0; }
    .uc-toast .to span{ display:block; font-size:14px; line-height:1.55; word-break:keep-all; overflow-wrap:anywhere; }
    .uc-toast .to b{ display:block; font-size:21px; line-height:1.5; overflow-wrap:anywhere; }      /* 空白の無い長い名前でも、伝票の中で折る */
    .uc-toast .stub{ padding:12px 14px 14px; border:1px solid var(--ink); border-top:2px dashed var(--line); }
    .uc-toast .stub button{ display:block; width:100%; border:2px solid var(--main); background:var(--main); color:#fff; }
    .uc-toast .go .stub button{ background:#fff; color:var(--main); }
    .uc-toast .end .stub{ visibility:hidden; }               /* 届け終えたら、控えは残らない */
    .uc-toast .end .to{ border-bottom:2px dashed var(--line); }

    /* ひもの帯。画面の下にとめるので、上の伝票を押した時も、控えがいつも見える。何もかかっていない間は、ひもの所の40pxだけを見せて、伝票をかくさない。
       高さは変えずに上下へ動かすだけなので、ページの長さは変わらない。いちばん下まで送ると、元の場所におさまる */
    .uc-toast .band{ position:sticky; bottom:-116px; z-index:2; height:156px; background:linear-gradient(#d5e6dc 0 0) 0 22px / 100% 2px no-repeat var(--main); transition:bottom 240ms cubic-bezier(.2, .8, .2, 1); }
    .uc-toast .band:has(.slip){ bottom:0; }
    .uc-toast .band.open{ overflow:auto hidden; scrollbar-width:none; }   /* 入りきらない時は、ひもにそって送る */
    .uc-toast .hint{ position:absolute; left:32px; top:64px; margin:0; color:#e3efe8; font-size:15px; word-break:auto-phrase; }
    .uc-toast .stack:not(:empty) + .hint{ display:none; }
    .uc-toast .stack{ position:absolute; left:32px; top:23px; height:110px; margin:0; padding:0; list-style:none; }
    .uc-toast .slip{ position:absolute; left:0; top:0; z-index:calc(9 - var(--i)); width:var(--w); transform:translateX(var(--x, 0px)); transition:transform var(--move) var(--spring) calc(var(--i) * var(--next)); }   /* 手前から順に、となりを見て動く */
    .uc-toast .paper{ position:relative; display:grid; grid-template-columns:1fr 44px; height:110px; padding:0 0 0 16px; border-top:2px dashed var(--line); background:#fff; box-shadow:0 0 0 1px var(--main); transform-origin:50% 0; }
    .uc-toast .paper::before{ content:''; position:absolute; left:calc(50% - 6px); top:-12px; width:12px; height:28px; border-radius:2px; background:linear-gradient(#8a5f22 0 0) 0 12px / 100% 2px no-repeat #e3b566; }   /* とめているクリップ */
    .uc-toast .fly{ pointer-events:none; }
    .uc-toast .bad .paper{ background:var(--bad); color:#fff; }
    .uc-toast .paper > *{ transition:opacity 160ms; }
    .uc-toast .back .paper > *{ opacity:0; }                 /* 後ろの控えは、ふちだけ見せる */
    .uc-toast .paper p{ display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; align-self:center; margin:12px 0 0; font-size:15px; font-weight:700; line-height:1.55; word-break:auto-phrase; }
    .uc-toast .paper svg{ width:20px; height:20px; margin-right:6px; vertical-align:-4px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; }
    .uc-toast .paper button{ padding:0; border:0; background:none; color:inherit; }
    .uc-toast .paper button:focus-visible{ outline-offset:-4px; }
    .uc-toast .bad{ --focus:#fff; }
    .uc-toast .act{ justify-self:start; padding:0 8px !important; margin-left:-8px; text-decoration:underline; text-underline-offset:4px; }
    .uc-toast .close{ grid-area:1 / 2; } .uc-toast .close svg{ margin:0; }
    /* 残り時間の線。この線の動きが終わった時に外すので、止めれば時間も止まる */
    .uc-toast .life{ position:absolute; inset:auto 0 0; height:4px; background:#b9721a; transform-origin:left; animation:uc-toast-life var(--life) linear forwards; }
    .uc-toast .open .life{ animation-play-state:paused; }
    @keyframes uc-toast-life{ to{ transform:scaleX(0); } }

    @container (max-width:840px){                            /* 伝票を横長にして、控えを右に付ける */
      .uc-toast .jobs{ grid-template-columns:1fr 1fr; gap:12px; }
      .uc-toast .jobs li{ grid-template:auto auto / 64px 1fr 100px; border:1px solid var(--ink); }
      .uc-toast .pic{ grid-row:1 / 3; } .uc-toast .now{ right:0; padding:2px 0; font-size:12px; text-align:center; }
      .uc-toast .to{ display:contents; }
      .uc-toast .to p{ padding:8px 0 0 10px; white-space:nowrap; }
      .uc-toast .to .what{ grid-area:2 / 2 / 3 / 4; padding:4px 0 8px 10px; }
      .uc-toast .stub{ grid-area:1 / 3; padding:8px; border:2px dashed var(--line); border-width:0 0 2px 2px; }
      .uc-toast .stub button{ padding:0; }
      .uc-toast .to b{ font-size:18px; white-space:normal; overflow-wrap:anywhere; }
    }
    @container (max-width:600px){
      .uc-toast header{ padding:16px 16px 12px; }
      .uc-toast h3{ font-size:23px; }
      .uc-toast .print{ width:100%; margin:4px 0 0; }
      .uc-toast .jobs{ grid-template-columns:1fr; gap:8px; padding:0 16px 16px; }
      .uc-toast .stack, .uc-toast .hint{ left:16px; }
      .uc-toast .slip{ width:min(var(--w), 100cqw - 56px); }  /* となりの控えの、はしが見える幅 */
      .uc-toast .paper p{ font-size:14px; }
    }
    @media (prefers-reduced-motion:reduce){
      .uc-toast :is(.band, .slip), .uc-toast .paper > *{ transition:none; }
      .uc-toast .life{ opacity:0; }                         /* 線は見せず、時間だけ数える */
    }`,
  js:(root) => {
    const band = root.querySelector('.band'), box = root.querySelector('.stack'), print = root.querySelector('.print');
    const calm = matchMedia('(prefers-reduced-motion:reduce)');
    const MAX = 3, GAP = 8, PEEK = 14;
    const JOBS = [
      ['10時〜12時', '水野さま', 'カーネーションの花束、<wbr>赤15本', 'red'], ['10時〜12時', '高橋さま', 'あじさいの鉢植え、<wbr>青', 'blue'],
      ['14時〜16時', '大野さま', '季節の花かご、<wbr>カード付き', 'mix'], ['14時〜16時', '平井さま', 'カーネーションの花束、<wbr>桃20本', 'pink'],
    ];
    const STEP = [['準備ずみ', '出発にする', '出発にしました'], ['配達中', '届いた', '届きました'], ['届け終えた', '']];
    const ICON = { bad:'M10 2a8 8 0 1 0 0 16a8 8 0 0 0 0-16zM10 6v5M10 14v.2', close:'M5 5l10 10M15 5L5 15' };
    const icon = (k) => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
    let timer = 0, tried = false, fell = -1e3, via = null;    // fell は、時間で控えが外れた時。via は、Tabで伝票から移って来た控え

    // 花の絵。ふちがぎざぎざの花びらを5段重ねるとカーネーション、4まいの花びらを集めるとあじさいになる
    const TONE = { red:['#7f0f22', '#a5152c', '#c62439', '#dd4152', '#ef6b75'], pink:['#c4476f', '#dc6a8e', '#ec8fab', '#f6b3c6', '#fcd5df'], cream:['#d9a441', '#ecc060', '#f6d684', '#fbe7ad', '#fff4d4'], blue:['#3a55a5', '#4a6cc0', '#6787d6', '#88a4e6', '#abc0f2'] };
    const num = (n) => n.toFixed(1), around = (n, f) => Array.from({ length:n }, (_, i) => f(i)).join('');
    const ruffle = (x, y, r, t) => around(5, (k) => around(9 - k, (i) => `<path fill="${TONE[t][k]}" stroke="${TONE[t][Math.max(0, k - 1)]}" d="M${x} ${y}L${around(13, (j) => {
      const s = j / 6 - 1, a = (i + k * .4 + s * .7) * Math.PI * 2 / (9 - k), d = r * (1 - k * .19) * (1 - .12 * s * s - (j % 2 ? 0 : .06));
      return `${num(x + d * Math.cos(a))} ${num(y + d * Math.sin(a))} `;
    })}z"/>`));
    const ball = (x, y, r) => around(38, (n) => { const i = 37 - n, a = i * 2.4, d = r * Math.sqrt(i / 38);
      return `<g transform="translate(${num(x + d * Math.cos(a))} ${num(y + d * Math.sin(a))}) rotate(${i * 37 % 90})" fill="${TONE.blue[1 + i % 4]}" stroke="#3a55a5" stroke-width=".6">${around(4, (q) => `<ellipse cx="5" rx="5.6" ry="5" transform="rotate(${q * 90})"/>`)}<circle r="1.5" fill="#fff" stroke="none"/></g>`; });
    const leaf = (x, y, a, s) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path fill="#3f8258" d="M0 0C14-20 44-20 62 0 44 20 14 20 0 0z"/><path stroke="#8fc09c" d="M4 0H56M18 0l8-9M18 0l8 9M32 0l8-8M32 0l8 8" fill="none"/></g>`;
    const PIC = {
      red:() => leaf(20, 96, -40, 1.2) + leaf(196, 20, 130, 1.1) + ruffle(56, 44, 42, 'red') + ruffle(168, 74, 44, 'red') + ruffle(112, 62, 48, 'red'),
      pink:() => leaf(196, 100, 215, 1.2) + leaf(10, 14, 30, 1.1) + ruffle(52, 74, 44, 'pink') + ruffle(166, 38, 42, 'pink') + ruffle(110, 54, 48, 'pink'),
      blue:() => leaf(14, 30, 10, 1.4) + leaf(210, 88, 190, 1.4) + leaf(150, 4, 30, 1.1) + ball(110, 58, 58),
      mix:() => leaf(16, 84, -20, 1.2) + leaf(204, 18, 150, 1.2) + ball(168, 78, 42) + ruffle(58, 40, 40, 'cream') + ruffle(112, 70, 40, 'red') + ruffle(126, 22, 26, 'pink'),
    };

    // 控えを並べる。ふだんは14pxずつのぞかせ、触ったら、ひもをすべらせて8pxずつ間をあける
    const live = () => [...box.children].filter((t) => !t.dataset.out);
    const sway = (t, wait, far) => { if (!calm.matches) t.firstChild.animate({ rotate:['0deg', `${far}deg`, `${far * -.6}deg`, `${far * .25}deg`, '0deg'] }, { duration:800, delay:wait, easing:'ease-out' }); };
    function layout(){
      const list = live(), w = list.length && list[0].offsetWidth, step = band.classList.contains('open') ? w + GAP : PEEK;
      list.forEach((t, i) => {
        const x = `${i * step}px`, old = t.style.getPropertyValue('--x');
        if (old && old !== x) sway(t, i * 40, parseFloat(old) < i * step ? 4 : -4);        // 動いた向きと反対へ、少しゆれる
        t.style.setProperty('--i', i); t.style.setProperty('--x', x);
        t.classList.toggle('back', step === PEEK && i > 0);
      });
      box.style.width = `${w + step * Math.max(0, list.length - 1)}px`;
    }
    function setOpen(on){ band.classList.toggle('open', on && live().length > 0); if (!on) band.scrollLeft = 0; layout(); }

    // from は、控えが切れた所。そこから、ひもまで動かす。home は、知らせを出したボタン（を返す関数）
    function toast(text, { bad = false, act, from, home = () => print } = {}){
      const t = document.createElement('li');
      t.className = bad ? 'slip bad' : 'slip';
      t.innerHTML = `<div class="paper"><p>${bad ? icon('bad') : ''}<span></span></p>${act ? '<button type="button" class="act"></button>' : ''}<button type="button" class="close" aria-label="この知らせを閉じる">${icon('close')}</button>${bad ? '' : '<i class="life"></i>'}</div>`;
      t.querySelector('span').textContent = text; t.home = home;
      if (act){ t.querySelector('.act').textContent = act[0]; t.querySelector('.act').addEventListener('click', () => { leave(t, from); act[1](); }); }
      t.querySelector('.close').addEventListener('click', () => leave(t));
      t.addEventListener('animationend', () => { fell = performance.now(); leave(t); });    // 残り時間の線が無くなった
      box.prepend(t);
      const list = live();
      if (list.length > MAX) leave(list.filter((x) => !x.matches('.bad')).pop());   // 4件目が来たら、いちばん古い「できた」を外す
      layout();
      if (!calm.matches){
        t.classList.add('fly');                               // 動いている間は、押せなくする（二度押しの2回目を受け止めない）
        t.firstChild.animate({ transform:[way(t, from), 'none'], opacity:[from ? 1 : 0, 1] }, { duration:420, easing:'cubic-bezier(.45, 0, .3, 1)' }).finished.then(() => t.classList.remove('fly'));
        sway(t, 360, 6);
      }
      return t;
    }
    // ひもの場所から見た、伝票の控えの場所。せまい画面では、右のはしからはみ出さない所まで寄せる
    const way = (t, to) => {
      if (!to) return 'translateY(-24px)';
      const a = to.getBoundingClientRect(), b = t.getBoundingClientRect();
      return `translate(${Math.min(a.left, root.getBoundingClientRect().right - b.width - 8) - b.left}px, ${a.top - b.top}px) rotate(-5deg)`;
    };
    async function leave(t, back){                            // back があれば、伝票へ戻す。無ければ、下へ落とす
      if (!t || t.dataset.out) return;
      const focused = t.contains(document.activeElement), keys = !!t.querySelector(':focus-visible');      // keys は、キーボードで使っている印
      t.dataset.out = '1';
      setOpen(band.classList.contains('open'));
      if (focused) (box.querySelector('.slip:not([data-out]) .close') || t.home()).focus({ preventScroll:!keys });       // キーボードの時だけ、焦点の移った先まで画面を送る
      const to = calm.matches ? 'none' : back ? way(t, back) : 'translateY(36px) rotate(4deg)';
      await t.firstChild.animate({ opacity:[1, 0], transform:['none', to] }, { duration:back ? 260 : 180, easing:'ease-in', fill:'forwards' }).finished;
      t.remove();
    }

    // 時間で外れると、となりがその場所へすべって来る。ちょうど押した時に、となりの「取り消す」に当たらないようにする
    box.addEventListener('click', (e) => { if (e.detail && performance.now() - fell < TWICE) e.stopImmediatePropagation(); }, true);

    // Tabの順では、知らせを、それを出したボタンのすぐ次に置く。遠くまで移る間に、6秒がすぎないように
    root.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const slip = e.target.closest('.slip'), acts = (t) => [...t.querySelectorAll('button')];
      const stops = [print, ...root.querySelectorAll('.jobs li:not(.end) button')];
      let to = null;
      if (!slip && !e.shiftKey){ via = live().find((t) => t.home() === e.target); to = via && acts(via)[0]; }
      if (slip && slip === via){
        const all = acts(slip), i = all.indexOf(e.target) + (e.shiftKey ? -1 : 1), home = slip.home();
        to = all[i] || (e.shiftKey ? home : stops.find((b) => b !== home && home.compareDocumentPosition(b) & 4));     // 4 は「後ろにある」
      }
      if (to){ e.preventDefault(); to.focus(); }
    });

    // 触っている間だけ、横に並べる。マウス・指・キーボードのどれでも同じ
    box.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') setOpen(true); });
    box.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') setOpen(false); });
    box.addEventListener('click', (e) => { if (!e.target.closest('button')) setOpen(true); });
    root.addEventListener('pointerdown', (e) => { if (!band.contains(e.target)) setOpen(false); });
    box.addEventListener('focusin', () => setOpen(true));
    box.addEventListener('focusout', (e) => { if (!box.contains(e.relatedTarget)) setOpen(false); });
    box.addEventListener('keydown', (e) => { if (e.key === 'Escape') leave(e.target.closest('.slip')); });

    root.querySelector('.many').textContent = `${JOBS.length}件`;
    root.querySelector('.jobs').append(...JOBS.map(([time, name, what, pic]) => {
      const row = document.createElement('li');
      row.tabIndex = -1;
      row.innerHTML = `<div class="pic"><svg viewBox="0 0 220 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${PIC[pic]()}</svg><span class="now"></span></div>
        <div class="to"><p><span>${time}</span><b>${name}</b></p><span class="what">${what}</span></div><div class="stub"><button type="button"></button></div>`;
      const btn = row.querySelector('button'), stub = row.querySelector('.stub'), home = () => STEP[step][1] ? btn : row;
      const who = name.length > 14 ? `${name.slice(0, 13)}…` : name;           // 長い名前でも、何をしたかまで読めるように
      let step = 0, mine = null;
      const show = (n) => {
        step = n;
        row.querySelector('.now').textContent = STEP[n][0];
        row.classList.toggle('go', n > 0); row.classList.toggle('end', !STEP[n][1]);
        btn.textContent = STEP[n][1]; btn.setAttribute('aria-label', `${name}を「${STEP[n][1]}」`);
      };
      btn.addEventListener('click', () => {
        const before = step, focused = document.activeElement === btn;
        leave(mine);                                          // 同じ配達の古い知らせは、入れかえる
        show(before + 1);
        if (focused && !STEP[step][1]) row.focus({ preventScroll:true });                  // ボタンが無くなったら、伝票へ
        mine = toast(`${who}${before ? 'に' : 'を'}${STEP[before][2]}`, { from:stub, home, act:['取り消す', () => { show(before); btn.focus({ preventScroll:true }); }] });
      });
      show(0);
      return row;
    }));

    // 印刷：1回目は用紙が切れている、という場面
    print.addEventListener('click', () => {
      if (print.getAttribute('aria-busy') === 'true') return;
      print.setAttribute('aria-busy', 'true');
      print.textContent = '印刷しています';
      timer = setTimeout(() => {
        print.removeAttribute('aria-busy');
        print.textContent = '伝票をまとめて印刷';
        leave(box.querySelector('.bad'));
        if (tried) toast(`伝票${JOBS.length}枚を印刷しました`);
        else toast('印刷できません。A5の紙を入れてください。', { bad:true, act:['もう一度印刷', () => print.click()] });
        tried = true;
      }, 1000);
    });
    // 同じ所を0.5秒より早く押した2回目は、受けない。1回目で画面が変わり、別の物に当たることがあるため。焦点も動かさない
    const TWICE = 500;
    let hit = { t:-1e3 };                                     // 最後に押した時と所。push は、はじめの1回がボタンだった印
    root.addEventListener('mousedown', (e) => {
      const near = !hit.key && e.timeStamp - hit.t < TWICE && Math.hypot(e.clientX - hit.x, e.clientY - hit.y) < 8;
      hit = { t:e.timeStamp, x:e.clientX, y:e.clientY, push:near ? hit.push : !!e.target.closest('button, a, [role=option]') };
      hit.skip = near && hit.push;
      if (hit.skip) e.preventDefault();
    }, true);
    root.addEventListener('click', (e) => {
      if (!e.isTrusted) return;
      if (!e.detail) hit = { key:true, t:e.timeStamp, skip:!!hit.key && e.timeStamp - hit.t < TWICE };       // EnterかSpaceで押した時
      if (hit.skip){ e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    root.addEventListener('keydown', (e) => { if (hit.key && e.key !== 'Enter' && e.key !== ' ') hit = { t:-1e3 }; }, true);   // Tabなどで移った後は、別のボタンと見る
    return () => clearTimeout(timer);
  },
  states:[
    { t:'ふつう', note:'「出発にする」を続けて押すと、控えが重なります。二度押ししても、2つは進みません。' },
    { t:'1件', note:'下の線は、外れるまでの6秒です。「取り消す」で、控えが伝票へ戻ります。', do:async (u) => { u.click('.jobs li:nth-child(2) button'); await u.wait(1300); } },
    { t:'3件が重なる', note:'いちばん新しい控えが手前です。後ろは、ふちだけ14pxずつのぞきます。', do:async (u) => { for (const n of [1, 2, 3]){ u.click(`.jobs li:nth-child(${n}) button`); await u.wait(260); } await u.wait(900); } },
    { t:'触って並べた', note:'触っている間は並んだままで、残り時間の線も止まります。せまい画面では、横へ送れます。', do:async (u) => { for (const n of [1, 2, 3]){ u.click(`.jobs li:nth-child(${n}) button`); await u.wait(120); } u.$('.stack').dispatchEvent(new PointerEvent('pointerenter', { pointerType:'mouse' })); await u.wait(1300); } },
    { t:'届け終えた', note:'「出発にする」「届いた」の順に押した所。控えが無くなり、伝票だけが残ります。', do:async (u) => { u.click('.jobs li:nth-child(1) button'); await u.wait(600); u.click('.jobs li:nth-child(1) button'); await u.wait(1300); } },
    { t:'失敗（外れない）', note:'「伝票をまとめて印刷」の1回目は、紙が切れています。「もう一度印刷」を押すと、できた知らせに替わります。', do:async (u) => { u.click('.jobs li:nth-child(1) button'); u.click('.print'); await u.wait(2200); } },
  ],
  from:[['motion-creatures/fly', 'ムクドリの群れを走る暗い帯', 'となりが動いたのを見てから、0.04秒おくれて次が動く']],
  recipe:[['控えがひもへ動く', '420ミリ秒。着いてから、クリップを中心に6度ゆれて止まる'], ['横に並ぶ・重なる', '420ミリ秒のばね。手前から40ミリ秒ずつおくれて動く'], ['重なり', '後ろの控えは14pxずつ右。並べた時の間は8px'], ['外れるまで', 'できた知らせは6秒。失敗は外れない'], ['二度押し', '同じ所を0.5秒より早く押した2回目は、受けない'], ['帯の場所', 'position:sticky。何も無い間は40pxだけ見せ、知らせが来たら156px全部を上げる（240ミリ秒）'], ['Tabの順', '知らせは、それを出したボタンのすぐ次'], ['重ねる数', '3件。4件目が来たら、いちばん古い「できた」を外す'], ['色', '帯 #1f5d42／失敗 #a3271b／文字 #18261f']],
  reduce:'控えは動かさず、ゆらさずに出します。残り時間の線は見せず、外れるまでの6秒だけ数えます。',
  prompt:`花屋の「母の日の配達」の画面に、重なるお知らせ（トースト）を作ってください。HTML・CSS・JavaScriptだけで作ります。上に伝票を4枚（花の絵・時間・名前・品物）。伝票の下は点線で切り取る控えで、押すと「出発にする」「届いた」「届け終えた」と進みます。画面の下に緑の帯とひもを position:sticky でとめ、知らせはそこにかけます。何も無い間は、帯の上の40pxだけを見せて、伝票をかくしません。
【出る】押した伝票の控えの所から、ひもまで420ミリ秒で動かし、着いたらクリップを中心に6度ゆらす。
【重なり方】新しい物を手前に3件まで。後ろは14pxずつ右へずらす。4件目が来たら、いちばん古い「できた」を外す。マウス・指・キーボードで触ると、横へ8pxの間で並べる。420ミリ秒のばねで、手前から40ミリ秒ずつおくらせる。入りきらない幅では横に送る。
【時間】できた知らせは6秒で外す。残り時間を細い線で見せ、線のCSSアニメーションが終わった時に外す。並べている間は止める。
【失敗】「伝票をまとめて印刷」は1秒かかり、1回目は紙切れで失敗する。赤い控えに「印刷できません。A5の紙を入れてください。」と「もう一度印刷」。これは自動で外さない。
【使いやすさ】「取り消す」で控えを伝票へ戻し、1つ前の状態にする。同じ所を0.5秒より早く押した2回目は受けない。Tabの順では、知らせを、それを出したボタンのすぐ次に置く。aria-live="polite"、Escで閉じる。
【中身】見出し「母の日の配達」、5月9日（日）、4件。
・10時〜12時：水野さま「カーネーションの花束、赤15本」、高橋さま「あじさいの鉢植え、青」
・14時〜16時：大野さま「季節の花かご、カード付き」、平井さま「カーネーションの花束、桃20本」
・絵の札は「準備ずみ」「配達中」「届け終えた」。知らせは「水野さまを出発にしました」「水野さまに届きました」「伝票4枚を印刷しました」。待つ間は「印刷しています」
・何も無い帯には「動かした配達の控えが、6秒だけここにかかります。」
【色】帯とボタン #1f5d42、失敗 #a3271b、残り時間の線 #b9721a、地は白。長い名前は、伝票の中で折る。
【動きを減らす設定】動かさずに出し、線は見せない。`,
});
IT.chat = US.item({
  cls:'uc-chat', name:'チャットの送信・既読・入力中', en:'Chat message status and typing indicator', tags:['チャット', '送信', '失敗'],
  desc:'部屋の困りごとを、賃貸の管理会社に相談する画面です。左の間取り図に、直す所の印が付きます。<b>送った言葉は、押したその時に並び、「送信中・送信ずみ・既読」は部屋番号の札の下で変わります。</b>相手が入力している間の3つの点は、動いた後に同じ長さだけ休むので、急かされません。送れなかった言葉は消えず、もう一度送るか、書き直せます。',
  html:`
    <div class="app">
      <section class="about">
        <h3>台所の水もれ</h3>
        <p class="room">さくら荘 203号室</p>
        <svg class="plan" viewBox="0 0 252 208" preserveAspectRatio="xMidYMin slice" role="img" aria-label="203号室の間取り図。台所の流しに、水もれの印"><g class="all">
          <path fill="#f1e0c4" d="M6 26h240v90H6z"/><path fill="#f7efe1" d="M6 116h172v86H6z"/><path fill="#cde5ec" d="M178 116h68v86h-68z"/><path fill="#d9dcdc" d="M122 174h56v28h-56z"/>
          <path stroke="#dcc49c" d="M6 44H200M6 62H200M6 80H200M6 98H200M60 26v18M130 44v18M36 62v18M100 80v18M160 62v18M50 98v18M150 98v18" fill="none"/>
          <g fill="none" stroke="#12292b"><path d="M6 26V6h240v20" stroke-width="1.5"/><path stroke-width="6" d="M6 26h50M186 26h60v176h-78M124 202H6V26M6 116h88M126 116h120M178 116v10M178 152v16M178 194v8M178 160h68"/>
            <path stroke-width="1.5" d="M56 24h130M56 28h130M94 116v32a32 32 0 0 0 32-32M178 126h-26a26 26 0 0 0 26 26M178 194h-26a26 26 0 0 1 26-26M124 200h44M124 204h44M200 56l8 10-8 10 8 10-8 10 8 10-8 8M186 126"/>
            <path stroke-width="1.5" fill="#fff" d="M9 119h28v80H9z"/><rect stroke-width="1.5" x="13" y="124" width="20" height="30" rx="4"/><circle stroke-width="1.5" cx="23" cy="172" r="7"/><circle stroke-width="1.5" cx="23" cy="189" r="6"/>
            <path stroke-width="1.5" fill="#fff" d="M212 122h28v32h-28zM218 176h22v14h-22z"/></g>
          <g class="names"><text x="104" y="76">洋室 8帖</text><text x="126" y="20">バルコニー</text><text x="226" y="90">収納</text><text x="74" y="184">台所</text><text x="226" y="142">浴室</text><text x="138" y="193">玄関</text></g>
          <g class="spot"><circle cx="23" cy="139" r="13"/><path fill="#fff" d="M23 130c4 6 6 8 6 11a6 6 0 0 1-12 0c0-3 2-5 6-11z"/></g>
          <g class="flag"><path d="M36 139l8-7v-5h48v24H44v-5z"/><text x="69" y="144">水もれ</text></g></g>
        </svg>
        <p class="visit"><b>1月21日（木）</b><b>10時〜12時</b><span>設備係の木原がうかがいます</span></p>
      </section>
      <section class="talk">
        <ol class="log" role="log" aria-label="木原さんとのやりとり" tabindex="0"></ol>
        <button type="button" class="fresh" hidden><b>新しい返事を見る</b><span></span></button>
        <form>
          <label for="uc-chat-text">木原さんに送る</label>
          <textarea id="uc-chat-text" rows="1" placeholder="木原さんに送る"></textarea>
          <button type="submit" disabled>送る</button>
          <p class="keys">Enterで送る、Shift＋Enterで改行</p>
        </form>
      </section>
    </div>`,
  css:`
    .uc-chat{
      --main:#0f6b74;        /* 会社の色。間取り図の印と、押す所 */
      --mine:#d3ecea;        /* 自分の言葉 */
      --ink:#12292b; --soft:#56676a; --line:#93a5a7; --bad:#b3261e; --focus:#1a5fb4;
      --breath:1.6s;         /* 3つの点の、1回の息。半分は休む */
      color:var(--ink); background:#fff;
    }
    .uc-chat .app{ display:grid; grid-template-columns:340px minmax(0, 1fr); height:520px; }
    .uc-chat .about{ display:grid; grid-template-rows:auto auto 1fr auto; border-right:2px solid var(--ink); }
    .uc-chat h3{ margin:0; padding:20px 20px 0; font-size:26px; font-weight:900; line-height:1.4; }
    .uc-chat .room{ margin:0; padding:0 20px; font-size:15px; }
    .uc-chat .plan{ display:block; align-self:center; width:100%; padding:8px 20px; }
    .uc-chat .plan text{ font-size:12px; text-anchor:middle; fill:var(--ink); }
    .uc-chat .plan .spot circle{ fill:var(--main); }
    .uc-chat .plan .flag path{ fill:#fff; stroke:var(--main); stroke-width:2; }
    .uc-chat .plan .flag text{ fill:var(--main); font-weight:700; }
    .uc-chat .visit{ margin:0; padding:14px 20px 16px; background:var(--main); color:#fff; font-size:22px; line-height:1.5; }
    .uc-chat .visit b{ display:inline-block; }
    .uc-chat .visit span{ display:block; font-size:14px; font-weight:400; }

    .uc-chat .talk{ display:grid; grid-template-rows:minmax(0, 1fr) auto auto; min-width:0; min-height:0; }
    .uc-chat .log{ display:flex; flex-direction:column; gap:14px; margin:0; padding:20px 24px; list-style:none; overflow:auto; overscroll-behavior:contain; }
    .uc-chat .log:focus-visible{ outline:3px solid var(--focus); outline-offset:-3px; }
    .uc-chat .day{ margin:auto auto 0; font-size:13px; color:var(--soft); }
    .uc-chat .today{ margin:0 auto; }
    /* 1つの言葉。横に札（だれが）を付け、自分の札の下に、送信中・既読を出す */
    .uc-chat .log li:not(.day){ display:grid; grid-template-columns:48px minmax(0, 1fr); align-items:start; gap:0 10px; }
    .uc-chat .log li.me:not(.day){ grid-template-columns:minmax(0, 1fr) 48px; }
    .uc-chat .log p{ box-sizing:border-box; justify-self:start; max-width:min(440px, 100%); margin:0; padding:8px 14px; border:1px solid var(--line); font-size:15px; line-height:1.65; white-space:pre-wrap; overflow-wrap:anywhere; word-break:auto-phrase; text-wrap:pretty; }
    .uc-chat .log .me p{ grid-area:1 / 1; justify-self:end; border-color:transparent; background:var(--mine); }
    .uc-chat .who{ display:block; width:48px; border:1px solid var(--line); font-size:14px; font-weight:700; line-height:22px; text-align:center; }
    .uc-chat .me .who{ border-color:var(--ink); border-radius:3px; background:radial-gradient(circle at 5px 50%, #9fb4b6 1.5px, transparent 2px), radial-gradient(circle at calc(100% - 5px) 50%, #9fb4b6 1.5px, transparent 2px), var(--ink); color:#fff; }   /* 部屋番号の札 */
    .uc-chat .mark{ display:block; height:17px; font-size:12px; line-height:19px; color:var(--soft); text-align:center; white-space:nowrap; }
    .uc-chat .me:not(.day) > div:first-child{ display:flex; flex-direction:column; justify-content:space-between; align-self:stretch; }   /* 印は、言葉の下のはしにそろえる。長い言葉を送っても、下はしを見ていれば読める */

    /* 送れなかった言葉。色だけでなく、線と文でも分かるように */
    .uc-chat .log .ng p{ border:2px solid var(--bad); background:#fff; }
    .uc-chat .acts{ grid-column:1 / -1; display:flex; flex-wrap:wrap; align-items:center; justify-content:flex-end; gap:0 8px; padding-right:50px; color:var(--bad); font-size:14px; font-weight:700; }
    .uc-chat .acts button{ min-height:44px; padding:0 8px; border:0; background:none; color:var(--ink); font-size:14px; font-weight:700; text-decoration:underline; text-underline-offset:4px; cursor:pointer; }

    /* 入力中。縮む・ゆるむ・休む の3つに分けた、ゆっくりした息 */
    .uc-chat .typing p{ display:flex; align-items:center; gap:6px; height:43px; }
    .uc-chat .typing i{ width:8px; height:8px; border-radius:50%; background:var(--ink); opacity:.35; transform:scale(.7); animation:uc-chat-breath var(--breath) ease-in-out infinite; }
    .uc-chat .typing i:nth-child(2){ animation-delay:160ms; }
    .uc-chat .typing i:nth-child(3){ animation-delay:320ms; }
    @keyframes uc-chat-breath{
      0%, 50%, 100%{ opacity:.35; transform:scale(.7); }
      17%{ opacity:1; transform:scale(1); }
    }

    /* 新しい返事の知らせ。会話の上に重ねず、間に1段あける */
    .uc-chat .fresh{ display:flex; align-items:center; gap:16px; min-width:0; min-height:44px; padding:0 24px; border:0; background:var(--ink); color:#fff; font-size:14px; text-align:left; cursor:pointer; }
    .uc-chat .fresh b{ flex:none; text-decoration:underline; text-underline-offset:4px; }
    .uc-chat .fresh span{ overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .uc-chat form{ display:grid; grid-template-columns:1fr 88px; gap:4px 8px; padding:12px 24px; border-top:2px solid var(--ink); }
    .uc-chat label{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .uc-chat textarea{ field-sizing:content; min-height:48px; max-height:104px; padding:10px 14px; border:1px solid #6d7f81; border-radius:0; background:#fff; font-family:inherit; font-size:16px; line-height:1.6; resize:none; }
    .uc-chat textarea::placeholder{ color:#66757a; }
    .uc-chat form button{ align-self:end; min-height:48px; border:0; border-radius:0; background:var(--main); color:#fff; font-weight:700; cursor:pointer; }
    .uc-chat form button:disabled{ background:#e3e8e8; color:#5f6d6f; pointer-events:none; }
    .uc-chat .keys{ margin:0; font-size:13px; color:var(--soft); }
    @media (pointer:coarse){ .uc-chat .keys{ display:none; } }     /* 指で使う端末のEnterは改行なので、案内を出さない */
    .uc-chat button:focus-visible, .uc-chat textarea:focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    .uc-chat .fresh:focus-visible{ outline-color:#fff; outline-offset:-5px; }
    .uc-chat [hidden]{ display:none; }

    @container (max-width:820px){ .uc-chat .app{ grid-template-columns:268px minmax(0, 1fr); } }
    @container (max-width:640px){
      .uc-chat .app{ grid-template:auto minmax(0, 1fr) / minmax(0, 1fr); height:620px; }
      .uc-chat .about{ grid-template:auto auto auto / 124px 1fr; align-items:center; gap:0 12px; padding:12px 16px; border:0; border-bottom:2px solid var(--ink); }
      /* 小さい図では、直す所がある台所だけを、壁から壁まで見せる。字と札は、その分だけ大きくする */
      .uc-chat .plan{ grid-area:1 / 1 / 4 / 2; height:65px; padding:0; }
      .uc-chat .plan .all{ transform:scale(1.4157) translate(-3px, -113px); }
      .uc-chat .plan text{ font-size:17.5px; } .uc-chat .plan .flag text{ font-size:12px; }
      .uc-chat .plan .flag{ transform:translate(-16.6px, -63.9px) scale(1.46); }
      .uc-chat h3{ padding:0; font-size:19px; }
      .uc-chat .room{ padding:0; font-size:14px; }
      .uc-chat .visit{ padding:4px 0 0; background:none; color:var(--main); font-size:15px; line-height:1.4; }
      .uc-chat .visit span{ display:none; }
      .uc-chat .log{ padding:16px; }
      .uc-chat .acts{ padding:6px 0 0; } .uc-chat .acts span{ flex-basis:100%; text-align:right; }
      .uc-chat form{ grid-template-columns:1fr 72px; padding:12px 16px; }
      .uc-chat .keys{ display:none; }
      .uc-chat .fresh{ padding:0 16px; }
    }
    @media (prefers-reduced-motion:reduce){
      .uc-chat .typing i{ animation:none; opacity:.8; transform:none; }
    }`,
  js:(root) => {
    const log = root.querySelector('.log'), form = root.querySelector('form'), text = form.querySelector('textarea');
    const button = form.querySelector('button'), fresh = root.querySelector('.fresh');
    const calm = matchMedia('(prefers-reduced-motion:reduce)'), touch = matchMedia('(pointer:coarse)');
    const MOVE = { duration:260, easing:'cubic-bezier(.2, .8, .2, 1)' };
    const TALK = [
      ['me', '台所の水道の下から、水がたれています。'], ['you', '設備係の木原です。いつからですか。'], ['me', '昨日の夜からです。'],
      ['you', '水の量は、1時間でどのくらいですか。'], ['me', 'コップに半分くらいです。'],
      ['you', '21日（木）の10時〜12時にうかがいます。それまでは、流しの下の止水栓を右に回して、閉めておいてください。'],
    ];
    const ANSWERS = ['ありがとうございます。当日は、木原がうかがいます。', 'わかりました。ほかに困っていることがあれば、ここに書いてください。'];
    const timers = new Set();
    const later = (f, ms) => { const t = setTimeout(f, ms); timers.add(t); return t; };
    let next = 0, turn = 0, typing = null;

    // ここを、本物の送信（fetch など）に替える。試す時は data-fail で次の1回が失敗し、data-post・data-answer で待つ長さが変わる
    const post = () => new Promise((ok, ng) => later(() => {
      if (root.dataset.fail) { delete root.dataset.fail; ng(); } else ok();
    }, +root.dataset.post || 700));

    function line(who, words){
      const li = document.createElement('li');
      li.className = who;
      li.innerHTML = who === 'me' ? '<div><span class="who">203</span><span class="mark"></span></div><p></p>' : '<span class="who">木原</span><p></p>';
      li.querySelector('p').textContent = words;
      return li;
    }
    const atEnd = () => log.scrollHeight - log.scrollTop - log.clientHeight < 48;

    // 言葉を、いちばん下に置く。送り直した言葉も、元の所からここへ移す。下はしを見ている時だけ、ほかの行がよけて場所をあける
    function add(li, old){
      const follow = atEnd() || li.matches('.me'), top = (x) => x.getBoundingClientRect().top, was = new Map([...log.children].map((x) => [x, top(x)]));
      li.classList.remove('ng'); li.querySelector('.acts')?.remove();
      if (li.matches('.me') && !root.querySelector('.today')) log.insertAdjacentHTML('beforeend', '<li class="day today">今日</li>');
      if (old) old.replaceWith(li); else if (typing) typing.before(li); else log.append(li);
      if (!follow){
        if (!li.matches('.typing')){ fresh.hidden = false; fresh.querySelector('span').textContent = li.querySelector('p').textContent.match(/[^。\n]*。?/)[0]; }   // はじめの1文だけ
        return;
      }
      log.scrollTop = log.scrollHeight;
      // 送った時と、欄に焦点がある時は、低い画面でも、足した言葉が見える所までページを送る。よそを読んでいる時は動かさない
      if (li.matches('.me') || document.activeElement === text) li.scrollIntoView({ block:'nearest', behavior:calm.matches ? 'instant' : 'smooth' });
      if (calm.matches) return;
      for (const x of log.children){
        const gap = was.get(x) - top(x);                      // どれだけずれたか。新しく足した行は、数にならない
        if (gap && x !== typing) x.animate({ transform:[`translateY(${gap}px)`, 'none'], zIndex:x === li ? [1, 1] : [0, 0] }, MOVE);
      }
      if (!was.has(li)) li.animate({ opacity:[0, 1], transform:['translateY(28px)', 'none'] }, MOVE);
    }
    // 続けて送った時も、「送信中」はそれぞれの言葉に残す。「送信ずみ」と「既読」は、届いた中でいちばん新しい言葉だけに付ける
    const sent = () => [...log.querySelectorAll('.me .mark')].filter((m) => m.textContent && m.textContent !== '送信中');
    function mark(li, words){
      li.querySelector('.mark').textContent = words;
      sent().slice(0, -1).forEach((m) => { m.textContent = ''; });
    }

    async function deliver(li){
      mark(li, '送信中');
      try{ await post(); }catch(e){ return failed(li); }
      mark(li, '送信ずみ');
      const me = ++turn;                       // 続けて送った時は、最後の言葉のあとに1回だけ返事が来る
      later(() => { if (me === turn) seen(me); }, 900);
    }
    function seen(me){
      sent().at(-1).textContent = '既読';                    // 先に送った言葉が後から届いた時も、いちばん下の言葉に付ける
      if (!typing){
        const t = line('you typing', '');
        t.querySelector('p').innerHTML = '<i></i><i></i><i></i>';
        t.querySelector('p').setAttribute('aria-label', '木原さんが入力しています');
        add(t); typing = t;
      }
      later(() => {
        if (me !== turn) return;
        const t = typing; typing = null;
        add(line('you', ANSWERS[next++ % ANSWERS.length]), t);
      }, +root.dataset.answer || 2400);
    }
    function failed(li){
      const end = atEnd();
      li.classList.add('ng');
      li.querySelector('.mark').textContent = '';
      li.insertAdjacentHTML('beforeend', '<div class="acts"><span>送れませんでした</span><button type="button">もう一度送る</button><button type="button">書き直す</button></div>');
      const [again, edit] = li.querySelectorAll('.acts button');
      again.addEventListener('click', () => { add(li); deliver(li); text.focus({ preventScroll:true }); });      // 後の言葉がもう届いていても、いま送った言葉として、いちばん下に並べる
      edit.addEventListener('click', () => {                 // 書きかけの文があれば、消さずに、その後ろへ足す
        text.value = [text.value.trimEnd(), li.querySelector('p').textContent].filter(Boolean).join('\n');
        button.disabled = false; li.remove();
        text.focus({ preventScroll:true }); text.scrollTop = text.scrollHeight;
      });
      if (end) log.scrollTop = log.scrollHeight;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const words = text.value.trim();
      if (!words) return;
      const li = line('me', words);
      add(li); deliver(li);
      text.value = ''; button.disabled = true; text.focus({ preventScroll:true });
    });
    text.addEventListener('input', () => { button.disabled = !text.value.trim(); });
    text.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.shiftKey || touch.matches) return;
      if (e.isComposing || e.keyCode === 229) return;       // 漢字に変えるためのEnterでは送らない
      e.preventDefault(); form.requestSubmit();
    });
    log.addEventListener('scroll', () => { if (atEnd()) fresh.hidden = true; });
    fresh.addEventListener('click', () => { log.scrollTo({ top:log.scrollHeight, behavior:calm.matches ? 'auto' : 'smooth' }); log.focus({ preventScroll:true }); });
    log.innerHTML = '<li class="day">1月18日（月）</li>';
    log.append(...TALK.map(([who, words]) => line(who, words)));
    log.scrollTop = log.scrollHeight;
    // 同じ所を0.5秒より早く押した2回目は、受けない。1回目で画面が変わり、別の物に当たることがあるため。焦点も動かさない
    const TWICE = 500;
    let hit = { t:-1e3 };                                     // 最後に押した時と所。push は、はじめの1回がボタンだった印
    root.addEventListener('mousedown', (e) => {
      const near = !hit.key && e.timeStamp - hit.t < TWICE && Math.hypot(e.clientX - hit.x, e.clientY - hit.y) < 8;
      hit = { t:e.timeStamp, x:e.clientX, y:e.clientY, push:near ? hit.push : !!e.target.closest('button, a, [role=option]') };
      hit.skip = near && hit.push;
      if (hit.skip) e.preventDefault();
    }, true);
    root.addEventListener('click', (e) => {
      if (!e.isTrusted) return;
      if (!e.detail) hit = { key:true, t:e.timeStamp, skip:!!hit.key && e.timeStamp - hit.t < TWICE };       // EnterかSpaceで押した時
      if (hit.skip){ e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    root.addEventListener('keydown', (e) => { if (hit.key && e.key !== 'Enter' && e.key !== ' ') hit = { t:-1e3 }; }, true);   // Tabなどで移った後は、別のボタンと見る
    return () => timers.forEach(clearTimeout);
  },
  states:[
    { t:'ふつう', note:'何か書いて送ってください。Enterで送れますが、漢字に変えるためのEnterでは送りません。' },
    { t:'送っている', note:'返事を待たずに並べ、部屋番号の下に「送信中」と出します。', do:async (u) => { u.root.dataset.post = 5000; u.set('textarea', '止水栓を閉めました。水は止まりました。'); u.click('form button'); await u.wait(400); } },
    { t:'続けて2つ送った', note:'先の言葉が届いても、後の言葉の「送信中」は消えません。', do:async (u) => { u.root.dataset.post = 900; u.set('textarea', '止水栓を閉めました。'); u.click('form button'); await u.wait(400); u.root.dataset.post = 600000; u.set('textarea', '床もふいておきました。'); u.click('form button'); await u.wait(900); delete u.root.dataset.post; } },
    { t:'相手が入力中', note:'点は0.8秒で3つ動き、0.8秒休みます。返事が来たら、同じ場所で言葉に替わります。', do:async (u) => { u.root.dataset.answer = 9000; u.set('textarea', '止水栓を閉めました。水は止まりました。'); u.click('form button'); await u.wait(2000); } },
    { t:'返事が来た', do:async (u) => { u.root.dataset.answer = 900; u.set('textarea', '止水栓を閉めました。水は止まりました。'); u.click('form button'); await u.wait(3000); } },
    { t:'送れなかった', note:'言葉は消さずに残します。「もう一度送る」を押すと、いちばん下へ移して送ります。「書き直す」を押すと、下の欄へ戻ります。', do:async (u) => { u.root.dataset.fail = 1; u.set('textarea', '止水栓を閉めました。水は止まりました。'); u.click('form button'); await u.wait(900); } },
    { t:'上を読んでいる時の返事', note:'前の話を読んでいる間は、勝手に下へ動かしません。返事のはじめの言葉を、会話の下の段に出します。', do:async (u) => { u.root.dataset.answer = 700; u.set('textarea', '止水栓を閉めました。水は止まりました。'); u.click('form button'); await u.wait(1000); u.scroll('.log', 0); await u.wait(1700); } },
  ],
  from:[['motion-creatures/swim', 'クラゲの拍動と、二度目のひと押し', '縮む・ゆるむ・待つ、の3つに分け、1周の半分を休みにする']],
  recipe:[['3つの点', '1周1.6秒。明るくなる0.27秒・戻る0.53秒・休む0.8秒。となりとは0.16秒ずらす'], ['新しい言葉が場所をあける', '260ミリ秒、cubic-bezier(.2, .8, .2, 1)'], ['印の順', '送信中、送信ずみ、既読。送信中はどの言葉にも付け、送信ずみと既読は、届いた中でいちばん新しい言葉だけに付ける'], ['印の場所', '自分の札の下。言葉が長い時は、言葉の下のはしにそろえる'], ['もう一度送る時', 'いちばん下へ移してから送る（260ミリ秒）'], ['二度押し', '同じ所を0.5秒より早く押した2回目は、受けない'], ['返事を追いかける条件', '下はしから48px以内を見ている時だけ'], ['大きさ', '言葉は440pxまで、角0。札は幅48px'], ['色', '会社の色 #0f6b74／自分の言葉 #d3ecea／失敗 #b3261e／文字 #12292b']],
  reduce:'言葉は動かさずに並べ、入力中の3つの点も止めて見せます。',
  prompt:`賃貸の管理会社に、部屋の困りごとを相談するチャット画面を作ってください。HTML・CSS・JavaScriptだけで作ります。広い画面では左に、部屋の間取り図（SVG）と直す所の印、うかがう日。右に会話と入力欄。せまい画面では、直す所がある台所だけを、壁から壁まで上に置きます。言葉は角のある四角で、横に「203」「木原」の札を付けます。
【送る】押したらすぐ右側に並べ、ほかの行は260ミリ秒でよける。言葉の下のはしの横に「送信中」「送信ずみ」「既読」を順に出す。「送信中」はそれぞれの言葉に、「送信ずみ」と「既読」は、届いた中でいちばん新しい言葉だけに付ける。
【入力中】相手の側に3つの点。1.6秒で1周し、前の半分だけ順に明るくして、後の半分は休む。返事が来たら、同じ場所で言葉に替える。
【失敗】言葉は消さず、赤い枠と「送れませんでした」「もう一度送る」「書き直す」を出す。もう一度送る時は、いちばん下へ移す。書き直す時は入力欄へ戻し、書きかけの文は消さない。
【追いかけ方】下はしを見ている時だけ自動で下へ送る。上を読んでいる時は動かさず、会話と入力欄の間に1段あけて「新しい返事を見る」と返事のはじめを出す。会話の上には重ねない。鍵盤が出て画面が低い時は、足した言葉が見える所までページも送る。
【使いやすさ】同じ所を0.5秒より早く押した2回目は受けず、焦点は欄に残す。Enterで送り、Shift＋Enterで改行。漢字の変換中のEnterでは送らない（isComposing）。指で使う端末ではEnterを改行にし、案内も出さない。会話は role="log" にする。
【中身】「台所の水もれ」、さくら荘 203号室。1月21日（木）10時〜12時「設備係の木原がうかがいます」。間取りは洋室 8帖・台所・浴室・玄関・収納・バルコニーで、流しに「水もれ」の札。1月18日（月）の会話は、
203「台所の水道の下から、水がたれています。」
木原「設備係の木原です。いつからですか。」
203「昨日の夜からです。」
木原「水の量は、1時間でどのくらいですか。」
203「コップに半分くらいです。」
木原「21日（木）の10時〜12時にうかがいます。それまでは、流しの下の止水栓を右に回して、閉めておいてください。」
欄には「木原さんに送る」、下に「Enterで送る、Shift＋Enterで改行」。送った言葉の上に「今日」と出す。返事は、1回目が「ありがとうございます。当日は、木原がうかがいます。」、次からは「わかりました。ほかに困っていることがあれば、ここに書いてください。」。色は #0f6b74、自分の言葉は #d3ecea。
【動きを減らす設定】言葉も点も動かさない。`,
});
IT.form = US.item({
  cls:'uc-form', name:'書き終えてから確かめるフォーム', en:'Inline form validation', tags:['フォーム', '入力', '失敗'],
  desc:'市の、粗大ごみの申し込みです。<b>書いている間は何も言わず、次の欄へ移った時にだけ確かめます。まちがいの文は、直したその1文字で引っこみ、欄の名前に「直った」印が付きます。</b>文は「あと2けたです」のように、何をすればよいかを書きます。長さを書けば、料金もその場で出ます。そのまま申し込んだ時は、直す所を上にまとめ、押すとその欄へ移ります。文の場所は先にとってあるので、画面がずれません。',
  html:`
    <div class="app">
      <header><h3>粗大ごみを申し込む</h3><span>汐見市 環境課</span></header>
      <form novalidate>
        <div class="fix" tabindex="-1" hidden><h4></h4><ul></ul></div>
        <fieldset>
          <legend>申し込む人と、出す物</legend>
          <div class="field s">
            <label for="uc-form-name">お名前</label>
            <input id="uc-form-name" name="name" autocomplete="name" aria-describedby="uc-form-name-t">
            <p class="tell" id="uc-form-name-t"><span class="how">例：青木 はる</span><span class="ng"></span></p>
          </div>
          <div class="field s">
            <label for="uc-form-zip">郵便番号</label>
            <input id="uc-form-zip" name="zip" inputmode="numeric" autocomplete="postal-code" class="short" aria-describedby="uc-form-zip-t">
            <p class="tell" id="uc-form-zip-t"><span class="how">7けた。例：123-4567</span><span class="ng"></span></p>
          </div>
          <div class="field wide">
            <label for="uc-form-place">住所</label>
            <input id="uc-form-place" name="place" autocomplete="street-address" aria-describedby="uc-form-place-t">
            <p class="tell" id="uc-form-place-t"><span class="how">部屋の番号まで。ここへ取りにうかがいます</span><span class="ng"></span></p>
          </div>
          <div class="field">
            <label for="uc-form-mail">メールアドレス</label>
            <input id="uc-form-mail" name="mail" type="email" autocomplete="email" aria-describedby="uc-form-mail-t">
            <p class="tell" id="uc-form-mail-t"><span class="how">受付番号と、出し方を送ります</span><span class="ng"></span></p>
          </div>
          <div class="field">
            <label for="uc-form-item">出す物</label>
            <input id="uc-form-item" name="goods" autocomplete="off" aria-describedby="uc-form-item-t">
            <p class="tell" id="uc-form-item-t"><span class="how">1回に1つ、30字まで。例：ソファ</span><span class="ng"></span></p>
          </div>
          <div class="field">
            <label for="uc-form-size">いちばん長い辺（cm）</label>
            <input id="uc-form-size" name="size" inputmode="numeric" autocomplete="off" class="short" aria-describedby="uc-form-size-t">
            <p class="tell" id="uc-form-size-t"><span class="how">30cmから200cmまで</span><span class="ng"></span></p>
          </div>
          <div class="field s fee">
            <label for="uc-form-fee">料金</label>
            <output id="uc-form-fee" name="fee" for="uc-form-size"></output>
          </div>
          <div class="field s">
            <label for="uc-form-day">集める日</label>
            <select id="uc-form-day" name="day" aria-describedby="uc-form-day-t">
              <option value="">選んでください</option>
              <option>2月2日（火）</option><option>2月5日（金）</option><option>2月9日（火）</option>
            </select>
            <p class="tell" id="uc-form-day-t"><span class="how">朝8時までに出してください</span><span class="ng"></span></p>
          </div>
        </fieldset>
        <button type="submit" class="go">申し込む</button>
      </form>
      <section class="ok" tabindex="-1" hidden>
        <h4>受け付けました</h4>
        <dl>
          <div><dt>受付番号</dt><dd>27-0418</dd></div>
          <div><dt>集める日</dt><dd data-v="day"></dd></div>
          <div><dt>料金</dt><dd data-v="fee"></dd></div>
          <div><dt>出す物</dt><dd data-v="goods"></dd></div>
          <div><dt>お名前</dt><dd data-v="name"></dd></div>
          <div class="to"><dt>取りにうかがう所</dt><dd data-v="place"></dd></div>
        </dl>
        <p><span data-v="mail"></span> に、出し方を送りました。料金と同じ額の券をお店で買って、当日までに貼ってください。</p>
        <button type="button" class="more">もう1つ申し込む</button>
      </section>
    </div>`,
  css:`
    .uc-form{
      --main:#00509d;        /* 市の色 */
      --ink:#1a1a1a; --soft:#525252; --bad:#b80d0d; --good:#0a6b3d; --focus:#00509d;
      --show:240ms;          /* まちがいの文が出る速さ */
      --hide:120ms;          /* 直した時に引っこむ速さ。出る時の半分 */
      --next:60ms;           /* まとめて出す時の、上の欄から下の欄への遅れ */
      color:var(--ink); background:#fff;
    }
    .uc-form header{ display:flex; flex-wrap:wrap; align-items:baseline; justify-content:space-between; gap:0 16px; padding:16px 32px; background:var(--main); color:#fff; }
    .uc-form h3{ margin:0; font-size:22px; line-height:1.4; }
    .uc-form header span{ font-size:14px; }
    .uc-form form, .uc-form .ok{ padding:24px 32px 32px; }
    .uc-form fieldset{ display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:16px 24px; min-width:0; margin:0; padding:0; border:0; }
    .uc-form .field{ grid-column:span 2; }
    .uc-form .field.s{ grid-column:span 1; }
    .uc-form legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .uc-form label{ display:flex; align-items:center; gap:8px; margin-bottom:4px; font-size:16px; font-weight:700; }
    /* 直った印。おじぎ草の葉がおきるように、線が左からのびる */
    .uc-form .yes{ flex:none; width:20px; height:20px; fill:none; stroke:var(--good); stroke-width:3; stroke-dasharray:22; stroke-dashoffset:22; }
    .uc-form .fixed .yes{ stroke-dashoffset:0; transition:stroke-dashoffset var(--show) ease-out var(--hide); }
    .uc-form input, .uc-form select{ display:block; width:100%; height:48px; padding:0 12px; border:2px solid var(--ink); border-radius:0; background:#fff; font-family:inherit; font-size:17px; transition:box-shadow var(--hide); }
    .uc-form .short{ width:min(160px, 100%); font-variant-numeric:tabular-nums; }
    .uc-form output{ display:flex; align-items:center; height:48px; border-bottom:2px solid var(--ink); font-size:14px; color:var(--soft); white-space:nowrap; }
    .uc-form output.on{ font-size:26px; font-weight:700; color:var(--main); font-variant-numeric:tabular-nums; }
    .uc-form :is(input, select, button, .fix, .ok):focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }

    /* 説明とまちがいの文は、同じ場所に重ねる。入れかわっても、下の欄は動かない */
    .uc-form .tell{ display:grid; min-height:24px; margin:4px 0 0; font-size:14px; line-height:24px; }
    .uc-form .tell span{ grid-area:1 / 1; }
    .uc-form .how{ color:var(--soft); transition:opacity var(--show); }
    .uc-form .ng{ color:var(--bad); font-weight:700; clip-path:inset(0 100% 0 0); transition:clip-path var(--hide) ease-in; }
    .uc-form .bad .ng{ clip-path:inset(0); transition:clip-path var(--show) ease-out calc(var(--i, 0) * var(--next)); }
    .uc-form .bad .how{ opacity:0; transition-duration:0s; }
    .uc-form .bad :is(input, select){ border-color:var(--bad); box-shadow:inset 0 0 0 1px var(--bad); }
    .uc-form :disabled :is(input, select){ border-color:#8a8a8a; background:#f0f0f0; color:var(--soft); opacity:1; }   /* 送っている間 */

    /* 直す所のまとめ */
    .uc-form :is(.fix, .ok h4, input, select){ scroll-margin:56px 0 40px; }      /* 焦点が移った時に、欄の名前と説明も見えるように */
    .uc-form .fix{ margin:0 0 20px; padding:12px 20px; border:3px solid var(--bad); }
    .uc-form .fix.clear{ border-color:var(--main); }
    .uc-form h4{ margin:0; font-size:18px; line-height:1.6; }
    .uc-form .fix ul{ display:flex; flex-wrap:wrap; gap:0 24px; margin:0; padding:0; list-style:none; }
    .uc-form .fix button{ min-width:44px; min-height:44px; padding:0; text-align:left; border:0; background:none; color:var(--main); font-size:16px; text-decoration:underline; text-underline-offset:4px; cursor:pointer; }
    .uc-form .fix .done button{ color:var(--soft); text-decoration:line-through; }

    .uc-form .go, .uc-form .more{ min-width:240px; min-height:52px; margin-top:16px; padding:0 24px; border:2px solid var(--main); border-radius:0; background:var(--main); color:#fff; font-size:17px; font-weight:700; cursor:pointer; }
    .uc-form .go:hover{ background:#003f7d; }
    .uc-form .go[aria-busy=true]{ background:#fff; color:var(--main); cursor:default; }
    .uc-form .more{ background:#fff; color:var(--main); }
    .uc-form .ok h4{ font-size:28px; }
    .uc-form .ok dl{ display:grid; grid-template-columns:repeat(3, fit-content(200px)) minmax(0, 1fr); gap:12px 48px; margin:20px 0; padding:16px 0; border-block:2px solid var(--ink); }
    .uc-form .ok .to{ grid-column:span 3; }
    .uc-form dt{ font-size:14px; color:var(--soft); }
    .uc-form dd{ margin:0; font-size:20px; font-weight:700; overflow-wrap:anywhere; }
    .uc-form .ok p{ margin:0; word-break:auto-phrase; overflow-wrap:anywhere; }
    .uc-form [hidden]{ display:none; }

    @container (max-width:860px){
      .uc-form fieldset{ grid-template-columns:repeat(2, minmax(0, 1fr)); }
      .uc-form .field{ grid-column:span 1; }
      .uc-form .wide{ grid-column:span 2; }
    }
    @container (max-width:640px){
      .uc-form header{ padding:12px 16px; }
      .uc-form form, .uc-form .ok{ padding:16px 16px 24px; }
      .uc-form fieldset{ grid-template-columns:minmax(0, 1fr); }
      .uc-form .field:is(.wide, .s, *){ grid-column:auto; }
      .uc-form .fee{ display:grid; grid-template-columns:auto 1fr; align-items:center; gap:16px; border-bottom:2px solid var(--ink); }
      .uc-form .fee label{ margin:0; }
      .uc-form output{ justify-content:flex-end; border:0; }
      .uc-form :is(.fix, .ok h4){ scroll-margin-top:120px; }       /* 上に付いてくる帯があるページでも、見出しがかくれない */
      .uc-form .fix{ padding:12px 14px; }
      .uc-form .fix ul{ display:block; }
      .uc-form .ok dl{ grid-template-columns:auto minmax(0, 1fr); gap:12px 32px; }
      .uc-form .ok div:nth-child(n + 4){ grid-column:1 / -1; }   /* 長くなる物は、1行ずつ */
      .uc-form .go, .uc-form .more{ width:100%; }
      .uc-form :is(label, output){ scroll-margin:12px 0 20px; }
    }
    @media (prefers-reduced-motion:reduce){
      .uc-form :is(.ng, .how, .yes), .uc-form .bad .ng, .uc-form .fixed .yes{ transition:none; }
    }`,
  js:(root) => {
    const form = root.querySelector('form'), set = root.querySelector('fieldset'), go = root.querySelector('.go');
    const fix = root.querySelector('.fix'), ok = root.querySelector('.ok');
    const half = (s) => s.normalize('NFKC').trim();                                  // 全角の数字と記号を、半角にそろえる
    const digits = (s) => half(s).replace(/[〒\-ー−‐–\s]/g, '');                       // 「〒123-4567」も「1234567」と読む
    // 長さ。「150」「150.5」「１５０ｃｍ」「150センチ」は読み、「1e2」や「-5」は数字と見ない
    const cm = (s) => { const v = half(s).replace(/\s*(cm|センチ(メートル)?)$/i, ''); return /^\d+(\.\d+)?$/.test(v) ? Number(v) : NaN; };
    const calm = matchMedia('(prefers-reduced-motion:reduce)');

    const over = (v, max) => { const n = [...v].length - max; return n > 0 ? `${n}字多いです。${max}字までにしてください` : ''; };
    // 番地があるか。「3-12」「十二番」「三の五」は番地。「八王子」「四日市」「三番町」のように、名前の中の漢数字は数えない
    const HOUSE = /\d|番地|[〇一二三四五六七八九十百]+(丁目|番(?!町)|号(?!線)|[のノー−‐–-][〇一二三四五六七八九十])/;

    // 欄ごとの決まり。よければ空の文字、だめなら「何をすればよいか」を返す
    const RULES = {
      name:(v) => v ? over(v, 40) : 'お名前を書いてください',
      zip:(v) => {
        const d = digits(v);
        if (!d) return '郵便番号を書いてください';
        if (/\D/.test(d)) return '数字だけで書いてください';
        return d.length < 7 ? `あと${7 - d.length}けたです` : d.length > 7 ? `${d.length - 7}けた多いです` : '';
      },
      place:(v) => !v ? '住所を書いてください' : !HOUSE.test(half(v)) ? '番地まで書いてください' : over(v, 100),
      mail:(v) => {
        if (!half(v)) return 'メールアドレスを書いてください';
        if (!half(v).includes('@')) return '@がありません。例：haru@example.com';
        return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(half(v)) ? '' : '@の後ろが足りません。例：example.com';
      },
      goods:(v) => v ? over(v, 30) : '出す物を書いてください',
      size:(v) => {
        const n = cm(v);
        if (!half(v)) return '長さを書いてください';
        if (Number.isNaN(n)) return '数字だけで書いてください';
        if (n < 30) return '30cm未満は、もえないごみに出せます';
        return n > 200 ? '200cmをこえる時は、処理場へ直接どうぞ' : '';
      },
      day:(v) => v ? '' : '集める日を選んでください',
    };
    // 書き終えたら、読みやすい形にそろえる
    const NEAT = { zip:(v) => digits(v).replace(/^(\d{3})(\d{4})$/, '$1-$2'), size:(v) => cm(v) < 1e6 && !/e/.test(cm(v)) ? String(cm(v)) : half(v), mail:half };      // 0.0000001 が 1e-7 になるような時は、書いたまま残す

    // 長さから料金を出す
    const out = form.elements.fee;
    function fee(){
      const n = cm(form.elements.size.value), old = out.textContent;
      out.classList.toggle('on', !RULES.size(form.elements.size.value));
      out.textContent = !out.matches('.on') ? '長さを書くと出ます' : `${(n <= 100 ? 500 : n <= 150 ? 1000 : 1500).toLocaleString()}円`;
      if (old && old !== out.textContent && !calm.matches) out.animate({ clipPath:['inset(0 100% 0 0)', 'inset(0)'] }, { duration:240, easing:'ease-out' });
    }
    // 書いている欄の結果（料金と、直った印）が画面の外にある時は、見える所まで送る。スマホで鍵盤が出ている時のため
    const near = (e) => { if (form.contains(document.activeElement)) e.scrollIntoView({ block:'nearest', behavior:calm.matches ? 'instant' : 'smooth' }); };
    form.elements.size.addEventListener('input', () => { const was = out.matches('.on'); fee(); if (!was && out.matches('.on')) near(out); });

    const fields = Object.keys(RULES).map((key) => {
      const input = form.elements[key], box = input.closest('.field'), ng = box.querySelector('.ng'), name = box.querySelector('label');
      const f = { key, input, label:name.textContent };
      name.insertAdjacentHTML('beforeend', '<svg class="yes" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 11l5 5 9-11"/></svg>');
      f.check = () => RULES[key](input.value.trim());
      f.show = (words, i = 0) => {
        box.style.setProperty('--i', i);
        box.classList.toggle('fixed', !words && (f.bad || box.matches('.fixed')));       // まちがいから直った時だけ、印を付ける
        box.classList.toggle('bad', !!words);
        input.setAttribute('aria-invalid', String(!!words));
        if (words) ng.textContent = words;                   // 消す時は、引っこむ間だけ文を残す
        ng.setAttribute('aria-hidden', String(!words));
        f.bad = !!words;
        tidy();
      };
      input.addEventListener('blur', () => {
        if (!input.value.trim() && !f.bad) return;           // 書かずに通りすぎただけなら、まだ言わない
        if (NEAT[key]) input.value = NEAT[key](input.value);
        f.show(f.check());
      });
      input.addEventListener('input', () => {                // まちがいがある欄だけ、1文字ごとに見る
        if (f.bad){ f.show(f.check()); if (!f.bad) near(name); }
        else if (f.check()) box.classList.remove('fixed');
      });
      return f;
    });
    form.elements.day.addEventListener('change', () => fields.at(-1).show(fields.at(-1).check()));

    // まとめは、直した所に線を引くだけ。消すと、書いている欄が動いてしまう
    function tidy(){
      if (fix.hidden) return;
      const rest = fields.filter((f) => f.bad).length;
      fix.classList.toggle('clear', !rest);
      fix.querySelector('h4').textContent = rest ? `あと${rest}か所、直してください` : '全部直りました。下の「申し込む」を押してください';
      fix.querySelectorAll('li').forEach((li) => li.classList.toggle('done', !fields.find((f) => f.key === li.dataset.key).bad));
    }

    // 同じ所を0.5秒より早く押した2回目は、受けない。1回目で画面が変わり、別の物に当たることがあるため。焦点も動かさない
    // 「もう1つ申し込む」の後は画面が短くなり、2回目がフォームの外に当たることもある。それで、押した事はページ全体で見る
    const TWICE = 500, off = new AbortController(), all = { capture:true, signal:off.signal };
    let hit = { t:-1e3 };                                     // 最後に押した時と所。push は、はじめの1回が、このフォームのボタンだった印
    document.addEventListener('mousedown', (e) => {
      const near = !hit.key && e.timeStamp - hit.t < TWICE && Math.hypot(e.clientX - hit.x, e.clientY - hit.y) < 8;
      hit = { t:e.timeStamp, x:e.clientX, y:e.clientY, push:near ? hit.push : root.contains(e.target) && !!e.target.closest('button, a, [role=option]') };
      hit.skip = near && hit.push;
      if (hit.skip) e.preventDefault();
    }, all);
    document.addEventListener('click', (e) => {
      if (!e.isTrusted || (!e.detail && !root.contains(e.target))) return;
      if (!e.detail) hit = { key:true, t:e.timeStamp, skip:!!hit.key && e.timeStamp - hit.t < TWICE };       // EnterかSpaceで押した時
      if (hit.skip){ e.preventDefault(); e.stopImmediatePropagation(); }
    }, all);
    root.addEventListener('keydown', (e) => { if (hit.key && e.key !== 'Enter' && e.key !== ' ') hit = { t:-1e3 }; }, true);   // Tabなどで移った後は、別のボタンと見る
    let timer = 0;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (go.getAttribute('aria-busy') === 'true') return;
      for (const f of fields) if (NEAT[f.key]) f.input.value = NEAT[f.key](f.input.value);      // 欄を出ずにEnterで申し込んだ時も、そろえる
      const wrong = fields.filter((f) => f.check());
      fields.forEach((f) => f.show(f.check(), wrong.indexOf(f)));
      fix.hidden = !wrong.length;
      if (wrong.length){
        fix.querySelector('ul').replaceChildren(...wrong.map((f) => {
          const li = document.createElement('li'), b = document.createElement('button');
          li.dataset.key = f.key; b.type = 'button'; b.textContent = f.label;
          b.addEventListener('click', () => f.input.focus());
          li.append(b);
          return li;
        }));
        tidy();
        fix.focus();
        return;
      }
      go.setAttribute('aria-busy', 'true'); go.textContent = '申し込んでいます';
      go.focus({ preventScroll:true });                      // 欄を使えなくする前に、焦点をボタンへ移す
      set.disabled = true;
      timer = setTimeout(() => {                             // ここを、本物の送信に替える
        for (const v of ok.querySelectorAll('[data-v]')) v.textContent = form.elements[v.dataset.v].value;
        form.hidden = true; ok.hidden = false; ok.focus({ preventScroll:true }); ok.querySelector('h4').scrollIntoView({ block:'nearest' });
        go.removeAttribute('aria-busy'); go.textContent = '申し込む'; set.disabled = false;
      }, 1200);
    });
    root.querySelector('.more').addEventListener('click', () => {
      form.elements.goods.value = ''; form.elements.size.value = ''; fee();           // 名前や住所は、残しておく
      root.querySelectorAll('.fixed').forEach((b) => b.classList.remove('fixed'));
      ok.hidden = true; form.hidden = false; form.elements.goods.focus();
    });
    fee();
    return () => { off.abort(); clearTimeout(timer); };
  },
  states:[
    { t:'ふつう', note:'何か書いて、次の欄へ移ってください。書かずに通りすぎた欄には、何も言いません。長さを書くと、料金が出ます。' },
    { t:'書いている途中', note:'まだ3けたですが、書いている間は何も言いません。', do:async (u) => { u.focus('[name=zip]'); await u.type('[name=zip]', '123', 60); } },
    { t:'まちがい', note:'次の欄へ移った時に、説明と同じ場所へ、することを書きます。', do:async (u) => { for (const [k, v] of [['zip', '12345'], ['size', '24'], ['mail', 'haru.example.com']]){ u.focus(`[name=${k}]`); u.set(`[name=${k}]`, v); u.$(`[name=${k}]`).blur(); } } },
    { t:'直った', note:'足りない2けたを書いたところ。最後の1文字で文がすぐ引っこみ、欄の名前に印が付きます。', do:async (u) => { u.focus('[name=zip]'); u.set('[name=zip]', '12345'); u.$('[name=zip]').blur(); await u.wait(500); u.focus('[name=zip]'); await u.type('[name=zip]', '67', 250); } },
    { t:'申し込む時のまとめ', note:'まとめの言葉を押すと、その欄へ移ります。直した所には線が引かれます。', do:async (u) => { u.set('[name=name]', '青木 はる'); u.set('[name=place]', '汐見市 川辺町'); u.set('[name=goods]', '2人がけのソファ'); u.set('[name=zip]', '12345'); u.set('[name=size]', '150'); u.click('.go'); await u.wait(500); } },
    { t:'受け付けた', note:'番号と日のほかに、だれの所へ、どこへ取りに行くかも出し、書きまちがいに気づけるようにします。', do:async (u) => { for (const [k, v] of [['name', '青木 はる'], ['goods', '2人がけのソファ'], ['zip', '１２３４５６７'], ['place', '汐見市 川辺町3-12 203'], ['size', '150'], ['mail', 'haru@example.com'], ['day', '2月5日（金）']]) u.set(`[name=${k}]`, v); u.click('.go'); await u.wait(1300); } },
  ],
  from:[['motion-creatures/plant', 'おじぎ草の合図と葉のたたみ', '触れたらすぐたたみ、戻る時はゆっくり。合図は、手前から奥へ順に伝わる']],
  recipe:[['まちがいの文が出る', '240ミリ秒。左から右へ'], ['直した時に引っこむ', '120ミリ秒。出る時の半分。続けて、直った印の線が240ミリ秒でのびる'], ['料金が出る', '240ミリ秒。左から右へ'], ['まとめて出す時', '上の欄から60ミリ秒ずつおくらせる'], ['確かめる時', '欄を出た時と、申し込む時。まちがいがある欄だけ、1文字ごとに見る'], ['文の場所', '高さ24pxを先にとり、説明と入れかえる'], ['読める長さ', '150、150.5、１５０ｃｍ、150センチ。「1e2」「-5」は数字と見ない'], ['番地と見る字', '数字と、後ろに「丁目・番・号」が続く漢数字。「八王子市」「三番町」の漢数字は数えない'], ['字数', 'お名前40字、出す物30字、住所100字まで'], ['二度押し', '同じ所を0.5秒より早く押した2回目は、受けない'], ['欄', '高さ48px、線2px、角0'], ['色', '市の色 #00509d／まちがい #b80d0d／直った #0a6b3d／文字 #1a1a1a']],
  reduce:'文も、直った印も、料金も、動かさずにすぐ入れかえます。出る時と消える時の決まりは同じです。',
  prompt:`市の粗大ごみの申し込みフォームを作ってください。HTML・CSS・JavaScriptだけで作ります。書く欄は、お名前・郵便番号・住所・メール・出す物・いちばん長い辺・集める日の7つ。長い辺を書くと、料金がその場で出ます（100cmまで500円、150cmまで1,000円、200cmまで1,500円）。広い画面は3段、せまい画面は1列。
【確かめる時】書いている間は何も言わない。欄を出た時に確かめる。何も書かずに通りすぎた欄には言わない。まちがいがある欄だけ、1文字ごとに見直し、直ったらすぐ消す。
【文】「あと2けたです」のように、することを書く。欄の下に高さ24pxの場所を先にとり、説明と入れかえる。住所は、数字か「丁目・番・号」の付く漢数字が無ければ「番地まで書いてください」（八王子市は数えない）。
【動き】文は左から右へ240ミリ秒で出し、消す時は120ミリ秒。直ったら、欄の名前の横に緑の印を240ミリ秒でのばす。印と料金が画面の外なら、見える所まで送る。まとめて出す時は、上から60ミリ秒ずつおくらせる。
【申し込む時】直す所があれば、上に「あと3か所、直してください」と欄の名前を並べ、焦点を移す。名前を押すとその欄へ移る。直した所は線を引くだけにする。よければ1.2秒後に、受付番号・日・料金・出す物・名前・住所を出す。
【使いやすさ】全角の数字は半角にそろえ、「〒」や「cm」も読む。出す物は30字まで。0.5秒より早い2回目の押しは、画面が短くなってフォームの外に当たっても受けない。送っている間は欄を使えなくする。aria-invalid・aria-describedby・autocomplete を付ける。
【中身】題は「粗大ごみを申し込む」、横に「汐見市 環境課」。欄の下の説明は、お名前「例：青木 はる」、郵便番号「7けた。例：123-4567」、住所「部屋の番号まで。ここへ取りにうかがいます」、メールアドレス「受付番号と、出し方を送ります」、出す物「1回に1つ、30字まで。例：ソファ」、いちばん長い辺（cm）「30cmから200cmまで」、集める日「朝8時までに出してください」。日は2月2日（火）・5日（金）・9日（火）。長さは「30cm未満は、もえないごみに出せます」「200cmをこえる時は、処理場へ直接どうぞ」と断る。ほかの文は「お名前を書いてください」（ほかの欄も同じ形）「集める日を選んでください」「数字だけで書いてください」「1けた多いです」「3字多いです。30字までにしてください」「@がありません。例：haru@example.com」「@の後ろが足りません。例：example.com」。全部直ったら「全部直りました。下の「申し込む」を押してください」、送る間は「申し込んでいます」。料金の欄は、はじめ「長さを書くと出ます」。受付の画面は「受け付けました」、受付番号27-0418、住所の上に「取りにうかがう所」、「（メール）に、出し方を送りました。料金と同じ額の券をお店で買って、当日までに貼ってください。」、「もう1つ申し込む」。色は #00509d、まちがい #b80d0d、直った印 #0a6b3d。
【動きを減らす設定】文をすぐ入れかえる。`,
});

IT.tags = US.item({
  cls:'uc-tags', name:'タグの入力欄', en:'Tag input', tags:['入力', 'タグ', '候補'],
  desc:'料理の作り方を投稿する画面で、見つけてもらうための言葉（タグ）を付けます。<b>候補を押すと、その場所から欄へ寄ってきて、もうあるタグの後ろに付きます。</b>同じ言葉をもう1度足そうとすると、新しく増やさずに、もうある方がゆれて「ここにある」と知らせます。5つで止まり、消した物は「元に戻す」で同じ場所に戻ります。',
  html:`
    <div class="app">
      <div class="write">
        <h3>大根と手羽元の煮物</h3>
        <div class="line"><label for="uc-tags-new">タグ</label><span class="left"></span></div>
        <p class="rule" id="uc-tags-rule">材料・作り方・食べる時を、5つまで。1つは20字まで。Enterか、読点（、）やカンマで区切ります。</p>
        <div class="box">
          <ul class="picked" aria-label="付けたタグ"></ul>
          <input id="uc-tags-new" autocomplete="off" enterkeyhint="done" aria-describedby="uc-tags-rule uc-tags-say">
        </div>
        <p class="say" id="uc-tags-say" role="status"><span></span><button type="button" hidden>元に戻す</button></p>
        <h4>よく探される言葉</h4>
        <ul class="ideas"></ul>
      </div>
      <div class="seen">
        <h4>一覧での見え方</h4>
        <svg class="dish" viewBox="0 0 264 184" role="img" aria-label="大根と手羽元の煮物を、うつわの上から見た絵">
          <defs>
            <radialGradient id="uc-tags-a"><stop stop-color="#f8e6bd"/><stop offset=".55" stop-color="#eccb8c"/><stop offset=".86" stop-color="#d59a4b"/><stop offset="1" stop-color="#a9692a"/></radialGradient>
            <radialGradient id="uc-tags-b" cx=".36" cy=".26" r=".85"><stop stop-color="#e8a45a"/><stop offset=".45" stop-color="#b9632a"/><stop offset="1" stop-color="#6a2c10"/></radialGradient>
            <radialGradient id="uc-tags-c"><stop stop-color="#b86f2a"/><stop offset=".8" stop-color="#8f4c19"/><stop offset="1" stop-color="#5b2a0c"/></radialGradient>
            <filter id="uc-tags-d" x="-40%" y="-40%" width="180%" height="190%"><feDropShadow dx="2" dy="5" stdDeviation="3.5" flood-color="#2b0f04" flood-opacity=".6"/></filter>
            <g id="uc-tags-e"><circle r="29" fill="url(#uc-tags-a)"/><circle r="24.5" fill="none" stroke="#fbeed0" stroke-opacity=".7" stroke-width="1.6"/>
              <path d="M-9 3c5 5 13 5 18-1M-5-7c5-3 10-2 13 1" fill="none" stroke="#d9ad66" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round"/><path d="M-20-13A24 24 0 0 1 1-24" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="3" stroke-linecap="round"/></g>
            <g id="uc-tags-f"><path fill="#f2e2c2" d="M34-7c4-6 12-6 13 0 6 1 6 9 0 10 0 6-9 7-12 2z"/><path fill="url(#uc-tags-b)" d="M-38 4C-40-16-18-27 6-20 20-16 27-9 39-8L38 5C26 7 19 17 3 21-20 26-36 21-38 4z"/>
              <path d="M-27-5C-22-16-6-18 8-13" fill="none" stroke="#ffe6bf" stroke-opacity=".8" stroke-width="4" stroke-linecap="round"/><path d="M-20 13C-8 17 6 14 16 8" fill="none" stroke="#4c1d09" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/></g>
            <g id="uc-tags-g"><path fill="#5d8f2f" d="M-30 0C-16-11 14-11 31-2 15 10-15 12-30 0z"/><path d="M-29 0C-10-3 12-4 30-2" fill="none" stroke="#a9cf6d" stroke-width="1.6"/><path d="M-16-1h.1M-5-2h.1M6-2h.1M16-2h.1" stroke="#86b44c" stroke-width="7" stroke-linecap="round"/></g>
          </defs>
          <rect width="264" height="184" fill="#b8321a"/><path d="M0 22H264M0 28H264M0 160H264M0 166H264" stroke="#e9b9a6" stroke-width="2"/>
          <g filter="url(#uc-tags-d)"><circle cx="132" cy="94" r="108" fill="#24334f"/></g><circle cx="132" cy="94" r="103" fill="none" stroke="#6d80a6" stroke-width="2"/><circle cx="132" cy="94" r="93" fill="#141d33"/><circle cx="132" cy="96" r="89" fill="url(#uc-tags-c)"/>
          <g fill="#e4a452" fill-opacity=".35"><circle cx="68" cy="66" r="5"/><circle cx="196" cy="132" r="6"/><circle cx="183" cy="40" r="4"/><circle cx="87" cy="150" r="5"/><circle cx="58" cy="104" r="3"/></g>
          <g filter="url(#uc-tags-d)"><use href="#uc-tags-e" x="168" y="58"/></g><g filter="url(#uc-tags-d)"><use href="#uc-tags-f" transform="translate(104 52) rotate(-24)"/></g>
          <g filter="url(#uc-tags-d)"><use href="#uc-tags-f" transform="translate(176 126) rotate(152)"/></g><g filter="url(#uc-tags-d)"><use href="#uc-tags-e" x="86" y="106"/></g>
          <g filter="url(#uc-tags-d)"><use href="#uc-tags-e" x="128" y="142"/></g><g filter="url(#uc-tags-d)"><use href="#uc-tags-g" transform="translate(140 92) rotate(-32)"/><use href="#uc-tags-g" transform="translate(152 102) rotate(14)"/></g>
          <path d="M118 88l22-9M121 95l24-3M126 82l17 10M119 91l20 9" stroke="#f7dd8c" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <p class="name">大根と手羽元の煮物</p>
        <p class="facts">40分　4人分</p>
        <p class="words"></p>
      </div>
    </div>`,
  css:`
    .uc-tags{
      --main:#b8321a;        /* 店の色（トマト） */
      --chip:#fbe5dd;        /* 付けたタグ */
      --ink:#2a2320; --soft:#6a5f5a; --line:#ded6d2; --focus:#1a5fb4;
      --r:8px;
      --come:420ms;          /* 候補が欄へ寄ってくる速さ */
      --shift:260ms;         /* 残ったタグが、すき間をつめる速さ */
      color:var(--ink); background:#fff;
    }
    .uc-tags .app{ display:grid; grid-template-columns:1fr 280px; }
    .uc-tags .write{ padding:32px; }
    .uc-tags h3{ margin:0 0 24px; font-size:26px; line-height:1.35; }
    .uc-tags .line{ display:flex; align-items:baseline; justify-content:space-between; }
    .uc-tags label{ font-size:16px; font-weight:700; }
    .uc-tags .rule{ margin:0 0 8px; font-size:14px; color:var(--soft); word-break:auto-phrase; }
    .uc-tags ul{ display:flex; flex-wrap:wrap; gap:8px; margin:0; padding:0; list-style:none; }

    .uc-tags .box{ display:flex; flex-wrap:wrap; align-items:center; gap:8px; min-height:64px; padding:8px; border:2px solid var(--ink); border-radius:var(--r); cursor:text; }
    .uc-tags .box:has(input:focus){ outline:3px solid var(--focus); outline-offset:2px; }
    .uc-tags .picked{ display:contents; }
    /* 長い言葉は、欄の幅で折り返す。×は、いつも見える所に残る */
    .uc-tags .picked li{ display:flex; align-items:center; max-width:100%; min-height:44px; padding-left:14px; border-radius:4px; background:var(--chip); font-weight:700; line-height:1.4; }
    .uc-tags .picked span{ min-width:0; padding:6px 0; overflow-wrap:anywhere; }
    .uc-tags .picked button{ flex:none; display:grid; place-items:center; width:44px; height:44px; padding:0; border:0; border-radius:4px; background:none; color:var(--main); cursor:pointer; }
    .uc-tags .picked button:hover{ color:var(--ink); }
    .uc-tags .picked svg{ width:14px; height:14px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; }
    .uc-tags input{ flex:1 1 120px; min-width:0; height:44px; padding:0 8px; border:0; background:none; font-family:inherit; font-size:16px; }
    .uc-tags .box input:focus-visible{ outline:0 !important; }   /* 枠は、外の箱に出す */
    .uc-tags .left{ font-size:14px; color:var(--soft); font-variant-numeric:tabular-nums; }
    .uc-tags .left.full{ color:var(--main); font-weight:700; }

    .uc-tags .say{ scroll-margin-bottom:12px; display:flex; flex-wrap:wrap; align-items:center; gap:0 12px; min-height:48px; margin:0; font-size:14px; line-height:1.5; word-break:auto-phrase; }
    .uc-tags .say span{ padding:6px 0; }
    .uc-tags .say.no{ color:var(--main); font-weight:700; }
    .uc-tags .say button{ min-height:44px; padding:0; border:0; background:none; color:var(--ink); font-weight:700; text-decoration:underline; text-underline-offset:4px; white-space:nowrap; cursor:pointer; }
    .uc-tags h4{ margin:8px 0 8px; font-size:14px; }
    .uc-tags .ideas{ min-height:96px; align-content:flex-start; word-break:auto-phrase; }
    .uc-tags .ideas button{ min-height:44px; padding:0 14px; border:1px solid #a99d97; border-radius:4px; background:#fff; font-size:15px; cursor:pointer; }
    .uc-tags .ideas button:hover{ border-color:var(--main); color:var(--main); }
    .uc-tags .ideas small{ margin-left:8px; font-size:13px; color:var(--soft); font-variant-numeric:tabular-nums; }
    .uc-tags .ideas button:disabled{ border-color:var(--line); color:#8b807b; pointer-events:none; }
    .uc-tags .ideas button:disabled small{ color:inherit; }
    .uc-tags :is(li, .say) button:focus-visible{ outline:3px solid var(--focus); outline-offset:1px; }
    .uc-tags .picked button:focus-visible{ outline-offset:-4px; }

    .uc-tags .seen{ padding:32px 24px; border-left:1px solid var(--line); }
    .uc-tags .seen h4{ margin:0 0 16px; color:var(--soft); }
    .uc-tags .seen p{ margin:0; }
    .uc-tags .name{ font-size:17px; font-weight:700; line-height:1.5; }
    .uc-tags .facts{ font-size:14px; color:var(--soft); }
    .uc-tags .dish{ display:block; width:100%; height:auto; margin-bottom:12px; border-radius:var(--r); }
    .uc-tags .words{ margin-top:8px; font-size:15px; line-height:1.8; color:var(--main); }
    .uc-tags .words span{ display:inline-block; margin-right:12px; overflow-wrap:anywhere; }
    .uc-tags [hidden]{ display:none; }

    @container (max-width:720px){
      .uc-tags .app{ grid-template-columns:1fr; }
      .uc-tags .write{ padding:20px 16px; }
      .uc-tags .box{ scroll-margin:120px 0 72px; }            /* 上に付いてくる帯にかくれず、下の知らせも見えるように */
      .uc-tags h3{ margin-bottom:16px; font-size:22px; }
      .uc-tags .seen{ display:grid; grid-template-columns:112px 1fr; gap:0 12px; align-content:start; padding:16px; border-left:0; border-top:1px solid var(--line); }
      .uc-tags .seen > *{ grid-column:2; }
      .uc-tags .name{ font-size:16px; word-break:auto-phrase; }
      .uc-tags .seen h4{ grid-column:1 / -1; margin-bottom:8px; }
      .uc-tags .seen .dish{ grid-area:2 / 1 / 6 / 2; align-self:start; margin:4px 0 0; }
    }`,
  js:(root) => {
    const box = root.querySelector('.box'), list = root.querySelector('.picked'), input = root.querySelector('input');
    const left = root.querySelector('.left'), ideas = root.querySelector('.ideas'), say = root.querySelector('.say'), undo = say.querySelector('button');
    const calm = matchMedia('(prefers-reduced-motion:reduce)');
    const MAX = 5, LONG = 20;                                 // いくつまで、1つは何字まで
    const IDEAS = [['作りおき', 1204], ['圧力なべ', 318], ['冬', 962], ['煮物', 2210], ['お弁当', 1587], ['大根', 845], ['しょうが', 402], ['節約', 1130]];
    const CROSS = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg>';
    const css = (name) => parseFloat(getComputedStyle(root).getPropertyValue(name));
    let picked = ['煮物', '大根'], gone = [];                   // gone は、消した言葉と、その場所。後から消した物から順に戻せる

    const clean = (s) => s.normalize('NFKC').replace(/^[#\s]+|\s+$/g, '');          // 「＃大根」「 大根 」も「大根」にそろえる
    const cut = (s) => s.normalize('NFKC').split(/[、,\r\n\t]+|\s+(?=#)/);            // 読点・カンマ・改行・タブ・次の#で分ける（全角の「，」も同じ）
    const short = (w) => [...w].length > 9 ? `${[...w].slice(0, 8).join('')}…` : w;
    const chip = (word) => [...list.children].find((li) => li.dataset.word === word);

    // 「元に戻す」は、書いたり足したりしても、戻し終わるまで残す
    function message(words, bad = false){
      say.classList.toggle('no', bad);
      say.querySelector('span').textContent = words;
      gone = gone.filter((x) => !picked.includes(x.word));    // もう1度足した言葉は、戻さなくてよい
      undo.hidden = !gone.length;
      if (gone.length) undo.textContent = words.endsWith('消しました') ? '元に戻す' : `「${short(gone.at(-1).word)}」を元に戻す`;
    }

    // 並べ直す。前にあった場所から今の場所へ、すべらせてつなぐ（fresh は新しく付いた言葉、from はその出発点）
    function draw(fresh = [], from){
      const old = new Map([...list.children].map((li) => [li.dataset.word, li.getBoundingClientRect()]));
      for (const li of [...list.children]) if (!picked.includes(li.dataset.word)) li.remove();
      picked.forEach((w, i) => {
        let li = chip(w);
        if (!li){
          li = document.createElement('li');
          li.dataset.word = w;
          li.innerHTML = `<span></span><button type="button">${CROSS}</button>`;
          li.querySelector('span').textContent = w;
          li.querySelector('button').setAttribute('aria-label', `${w}を消す`);
          li.querySelector('button').addEventListener('click', () => remove(w));
        }
        if (list.children[i] !== li) list.insertBefore(li, list.children[i] || null);
      });
      if (!calm.matches) for (const li of list.children){
        const come = fresh.includes(li.dataset.word), a = come ? from : old.get(li.dataset.word), b = li.getBoundingClientRect();
        if (!a) { li.animate({ opacity:[0, 1], transform:['scale(.8)', 'none'] }, 160); continue; }
        const x = a.left - b.left, y = a.top - b.top;
        if (!x && !y) continue;
        li.animate({ transform:[`translate(${x}px, ${y}px)`, 'none'] }, come
          ? { duration:css('--come'), easing:'cubic-bezier(.3, 1.35, .5, 1)' }     // 少しだけ行きすぎて、となりに付く
          : { duration:css('--shift'), easing:'cubic-bezier(.2, .8, .2, 1)' });
      }
      left.textContent = `${picked.length} / ${MAX}`;
      left.classList.toggle('full', picked.length >= MAX);
      root.querySelector('.words').replaceChildren(...picked.map((w) => Object.assign(document.createElement('span'), { textContent:`#${w}` })));
      suggest();
    }

    // 候補：書いた文字をふくむ物だけにする。もう付けた物は、押せない形で残す
    function suggest(){
      input.style.flexBasis = '';                             // 書いた言葉が欄に入りきらない時は、1行まるごと使って見せる
      if (input.scrollWidth > input.clientWidth) input.style.flexBasis = '100%';
      const key = clean(input.value);
      const hit = IDEAS.filter(([w]) => w.includes(key));
      ideas.replaceChildren(...hit.map(([w, n]) => {
        const li = document.createElement('li');
        li.innerHTML = '<button type="button"><span></span><small></small></button>';
        const b = li.firstChild;
        b.querySelector('span').textContent = w;
        b.querySelector('small').textContent = picked.includes(w) ? '付けた' : `${n.toLocaleString()}件`;
        b.disabled = picked.includes(w);
        b.addEventListener('click', () => { if (add(w, b.getBoundingClientRect())) input.focus({ preventScroll:true }); look(); });
        return li;
      }));
      if (!hit.length) ideas.innerHTML = `<li>この候補にはありません。${picked.length < MAX && [...key].length <= LONG ? 'Enterでそのまま足せます。' : ''}</li>`;
    }

    // 下の方で押した時も、付いた言葉と知らせが見えるように、欄がかくれていれば、そこまで送る
    const look = () => box.scrollIntoView({ block:'nearest', behavior:calm.matches ? 'instant' : 'smooth' });

    // 書いた物も、貼った物も、押した候補（from がある）も、ここを通る。分けて1つずつ足し、足せない物は欄に残して、わけを書く
    function add(text, from){
      const words = [...new Set(cut(text).map(clean).filter(Boolean))], fresh = [], over = [];
      const start = from || input.getBoundingClientRect();
      let twin = '', long = '';
      const rest = words.filter((w) => {
        if (picked.includes(w)) twin = w;
        else if ([...w].length > LONG) long = w;
        else if (picked.length >= MAX) over.push(w);
        else { picked.push(w); fresh.push(w); }
        return w === long || over.includes(w);
      });
      const same = twin && words.length === 1;                // 同じ言葉を1つだけ書いた時は、消さずに選んでおく
      if (!same && (!from || fresh.length) && input.value !== rest.join('、')) input.value = rest.join('、');
      if (over.length) message(`${MAX}つまでです。${over.length > 1 ? `入らない${over.length}つは、欄に残しました` : `「${short(over[0])}」を足すなら、どれか1つを消してください`}`, true);
      else if (long) message(`「${[...long].length > 50 ? short(long) : long}」は、${[...long].length - LONG}字多いです。${LONG}字までに短くしてください`, true);    // 欄では後ろがかくれることがあるので、全部をここに書く
      else if (twin) message(`「${short(twin)}」は、もう付いています`, true);
      else message(picked.length === MAX && fresh.length ? `${MAX}つ付きました` : fresh.length > 1 ? `${fresh.length}つ足しました` : '');
      draw(fresh, start);
      if (twin && !calm.matches) chip(twin).animate({ transform:['none', 'translateX(-5px)', 'translateX(5px)', 'translateX(-3px)', 'none'] }, 300);
      if (same) input.select();
      if (say.matches('.no')) say.scrollIntoView({ block:'nearest', behavior:calm.matches ? 'instant' : 'smooth' });      // 足せなかったわけが、画面の下に切れないように
      return fresh.length > 0;
    }
    function remove(word){
      const at = picked.indexOf(word);
      picked.splice(at, 1);
      gone.push({ word, at });
      message(`「${short(word)}」を消しました`);
      draw();
      const next = chip(picked[Math.min(at, picked.length - 1)]);
      (next ? next.querySelector('button') : input).focus({ preventScroll:true });
    }

    undo.addEventListener('click', () => {
      const { word, at } = gone.pop();
      if (picked.length < MAX){ picked.splice(at, 0, word); message(''); draw(); }
      else {                                                  // 消した後に別の物を足して、もう空きが無い時
        input.value = [input.value.trim(), word].filter(Boolean).join('、');
        message(`${MAX}つまでです。「${short(word)}」は欄に入れました。どれか1つを消すと、Enterで足せます`, true); suggest();
      }
      input.focus({ preventScroll:true }); look();
    });
    const split = () => { if (cut(input.value).length > 1) add(input.value); else { message(''); suggest(); } };
    input.addEventListener('input', (e) => { if (e.isComposing) suggest(); else split(); });     // 漢字に変えている間は、分けない
    input.addEventListener('compositionend', split);
    input.addEventListener('paste', (e) => {                  // 1行の欄に貼ると改行が消えるので、消える前に分ける
      const text = e.clipboardData.getData('text');
      if (cut(text).length < 2) return;
      e.preventDefault();
      add(input.value.slice(0, input.selectionStart) + text + input.value.slice(input.selectionEnd));
    });
    input.addEventListener('keydown', (e) => {
      if (e.isComposing || e.keyCode === 229) return;        // 漢字に変えるためのEnterでは足さない
      if (e.key === 'Enter'){ e.preventDefault(); add(input.value); }
      if (e.key === 'Backspace' && !input.value && picked.length) chip(picked.at(-1)).querySelector('button').focus();   // 1回目は選ぶだけ
    });
    list.addEventListener('keydown', (e) => {
      const li = e.target.closest('li');
      if (e.key === 'Backspace' || e.key === 'Delete'){ e.preventDefault(); if (!e.repeat) remove(li.dataset.word); }   // 押したままで、全部は消さない
      if (e.key === 'ArrowLeft') li.previousElementSibling?.querySelector('button').focus();
      if (e.key === 'ArrowRight') (li.nextElementSibling?.querySelector('button') || input).focus();
    });
    box.addEventListener('click', (e) => { if (e.target === box) input.focus(); });
    draw();
    // 同じ所を0.5秒より早く押した2回目は、受けない。1回目で画面が変わり、別の物に当たることがあるため。焦点も動かさない
    const TWICE = 500;
    let hit = { t:-1e3 };                                     // 最後に押した時と所。push は、はじめの1回がボタンだった印
    root.addEventListener('mousedown', (e) => {
      const near = !hit.key && e.timeStamp - hit.t < TWICE && Math.hypot(e.clientX - hit.x, e.clientY - hit.y) < 8;
      hit = { t:e.timeStamp, x:e.clientX, y:e.clientY, push:near ? hit.push : !!e.target.closest('button, a, [role=option]') };
      hit.skip = near && hit.push;
      if (hit.skip) e.preventDefault();
    }, true);
    root.addEventListener('click', (e) => {
      if (!e.isTrusted) return;
      if (!e.detail) hit = { key:true, t:e.timeStamp, skip:!!hit.key && e.timeStamp - hit.t < TWICE };       // EnterかSpaceで押した時
      if (hit.skip){ e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    root.addEventListener('keydown', (e) => { if (hit.key && e.key !== 'Enter' && e.key !== ' ') hit = { t:-1e3 }; }, true);   // Tabなどで移った後は、別のボタンと見る
  },
  states:[
    { t:'ふつう', note:'下の言葉を押すか、書いてEnterを押してください。' },
    { t:'書いている', note:'書いた文字をふくむ言葉だけが残ります。', do:async (u) => { u.focus('input'); await u.type('input', '作り', 80); } },
    { t:'足した', note:'押した場所から欄へ動き、少しだけ行きすぎて止まります。', do:async (u) => { u.click('.ideas li:nth-child(1) button'); await u.wait(500); } },
    { t:'同じ言葉', note:'増やさずに、もうある方をゆらします。書いた言葉は選ばれたままなので、すぐ書き直せます。', do:async (u) => { u.focus('input'); u.set('input', '＃大根'); u.key('input', 'Enter'); await u.wait(400); } },
    { t:'5つで止まる', do:async (u) => { for (const w of ['作りおき', '冬', '手羽元']){ u.set('input', w); u.key('input', 'Enter'); await u.wait(120); } u.set('input', '圧力なべ'); u.key('input', 'Enter'); await u.wait(400); } },
    { t:'まとめて貼った', note:'読点・カンマ・改行・タブで分けて、1つずつ足します。', do:async (u) => { u.focus('input'); await u.wait(300); u.set('input', 'しょうが、冬、節約'); await u.wait(500); } },
    { t:'長すぎる', note:'20字をこえた言葉は、足さずに欄へ残します。何字けずればよいかと、書いた言葉の全部を下に出します。', do:async (u) => { u.focus('input'); u.set('input', '寒い日に家族みんなで食べたいやさしい味の煮物'); u.key('input', 'Enter'); await u.wait(200); } },
    { t:'消した', note:'「元に戻す」は、戻し終わるまで残り、同じ場所に戻します。2つ消した時は、後から消した物から順に戻ります。空の欄でBackspaceを押すと、最後のタグを選べます。', do:async (u) => { u.click('.ideas li:nth-child(3) button'); await u.wait(450); u.click('.picked li:nth-child(2) button'); await u.wait(300); } },
  ],
  from:[['motion-creatures/plant', '巻きひげのばね（まん中で逆に巻く）', '離れた所からつかまり、縮みながら相手のとなりへ引き寄せる']],
  recipe:[['候補が欄へ寄る', '420ミリ秒、cubic-bezier(.3, 1.35, .5, 1)。少し行きすぎて止まる'], ['すき間をつめる', '260ミリ秒、cubic-bezier(.2, .8, .2, 1)'], ['同じ言葉の時', '300ミリ秒で、左右に5px・3pxゆれる'], ['数', '5つまで、1つは20字まで。いまの数を欄の右上に出す'], ['分ける字', '読点・カンマ（全角と半角）・改行・タブ・次の#'], ['元に戻す', '消した分だけ、後から消した物から順に戻せる'], ['下の候補を押した時', '欄が画面の外なら、見える所まで送る'], ['二度押し', '同じ所を0.5秒より早く押した2回目は、受けない'], ['大きさ', 'タグの高さ44px、角4px。欄の線2px、角8px'], ['色', '店の色 #b8321a／タグ #fbe5dd／文字 #2a2320']],
  reduce:'寄ってくる動きとゆれを止め、すぐに並べます。同じ言葉の時は、文で知らせます。',
  prompt:`料理の投稿画面に、タグの入力欄を作ってください。HTML・CSS・JavaScriptだけで作ります。題、タグの欄、下に「よく探される言葉」（件数つきのボタン）、右に「一覧での見え方」を置き、付けたタグがすぐ映るようにします。せまい画面では縦に並べます。
【足す】Enterで足す。読点・カンマ・改行・タブがあれば分けて、1つずつ足す（貼った時も）。候補を押した時は、その場所から欄まで420ミリ秒で動かし、少し行きすぎて止める。書いている間は、その文字をふくむ候補だけにする。
【断る】同じ言葉は増やさず、もうあるタグを300ミリ秒ゆらし、「もう付いています」と出す。先頭の#や前後の空白、全角と半角は、そろえて比べる。5つまで、1つ20字まで。入らない言葉は欄に残し、「2字多いです」のようにわけを書く。長いタグは折り返し、×をはみ出させない。
【消す】タグごとの×で消し、残りは260ミリ秒ですき間をつめる。「元に戻す」は、消した分だけ、後から消した物から順に同じ場所へ戻す。同じ所を0.5秒より早く押した2回目は受けない。
【キーボード】空の欄でBackspaceを押すと最後のタグを選び、もう1度で消す。左右の矢印でタグの間を移る。漢字の変換中のEnterでは足さない。
【使いやすさ】×の読み上げ名は「大根を消す」。知らせは role="status"。押す所の高さは44px。
【中身】題は「大根と手羽元の煮物」、40分・4人分。はじめのタグは「煮物」「大根」。欄の上に「材料・作り方・食べる時を、5つまで。1つは20字まで。Enterか、読点（、）やカンマで区切ります。」。候補は、作りおき1,204件・圧力なべ318件・冬962件・煮物2,210件・お弁当1,587件・大根845件・しょうが402件・節約1,130件で、付けた物は件数を「付けた」に替えて押せなくする。知らせは「「大根」は、もう付いています」「5つまでです。「圧力なべ」を足すなら、どれか1つを消してください」「5つ付きました」「「大根」を消しました」。合う候補が無い時は「この候補にはありません。Enterでそのまま足せます。」。見え方の絵は、上から見たうつわの煮物をSVGで描く。色は #b8321a、タグは #fbe5dd。
【動きを減らす設定】動かさずにすぐ並べる。`,
});

IT.sheet = US.item({
  cls:'uc-sheet', name:'下から出る板（ボトムシート）', en:'Draggable bottom sheet', tags:['地図', '指で動かす', '重さ'],
  desc:'貸し自転車の地図です。乗り場を押すと、下から板が出ます。<b>板は「小さく・半分・全部」の3つの高さで止まり、引っぱると指に付いてきます。</b>軽くはじくと、その向きの次の高さへ進みます。端では重くなって、これ以上は動かないと分かります。半分の時も中の一覧を送れて、続きがあれば「あと3台を見る」と出ます。地図も少しおくれて動くので、選んだ乗り場が板にかくれません。',
  html:`
    <div class="app">
      <div class="map">
        <svg viewBox="0 0 1000 800" preserveAspectRatio="none" aria-hidden="true">
          <path d="M-20 560C200 530 340 590 520 560S800 430 1020 450V540C820 520 700 610 520 640S200 620 -20 660z" fill="#b9d2dc"/>
          <path d="M100 580C260 566 360 600 500 586M640 560C760 520 860 484 980 492M260 616C360 622 440 622 520 612" fill="none" stroke="#dcebf0" stroke-width="2"/>
          <path d="M770 330h110v118l-110 26z" fill="#c3d6ae"/><path d="M340 230h60v70h-60z" fill="#c3d6ae"/>
          <path fill="none" stroke="#8fae76" stroke-width="18" stroke-linecap="round" d="M790 352h.1M818 356h.1M850 350h.1M862 384h.1M794 440h.1M824 432h.1M856 424h.1M356 250h.1M384 270h.1M360 286h.1"/>
          <path fill="none" stroke="#a7c18f" stroke-width="10" stroke-linecap="round" d="M804 378h.1M838 384h.1M800 414h.1M840 408h.1M384 244h.1"/>
          <path fill="#b9b3a5" d="M600 344h50v52h-50zM516 184h112v14H516zM516 220h112v14H516z"/>
          <path fill="#dfdcd4" d="M20 30h50v50H20zM100 40h80v80h-80zM220 30h90v44h-90zM350 40h110v36H350zM500 30h56v90h-56zM590 40h56v60h-56zM780 24h80v60h-80z
            M900 40h70v50h-70zM100 236h40v60h-40zM220 236h90v64h-90zM500 236h60v60h-60zM590 232h56v40h-56zM680 220h64v76h-64zM900 210h80v86h-80z
            M20 350h46v76H20zM100 344h80v40h-80zM220 344h90v84h-90zM350 344h110v50H350zM500 344h56v70h-56zM680 344h64v36h-64z
            M900 340h70v50h-70zM100 470h80v36h-80zM220 470h90v44h-90zM350 470h60v56h-60zM100 690h80v16h-80zM350 740h110v50H350zM500 740h230v44H500z
            M790 640h80v60h-80zM910 620h70v80h-70z"/>
          <g class="roads" fill="none" stroke="#fff"><path stroke-width="16" d="M-20 320H1020M480 -20V820M760 -20V820"/><path stroke-width="7" d="M-20 150H1020M-20 448H480L760 400H1020M-20 720H1020M330 -20V820M200 -20V820M570 -20V540M660 -20V500M880 -20V430M80 -20V820"/></g>
          <g class="rail" fill="none"><path stroke="#6b6861" stroke-width="6" d="M-20 170C300 200 450 212 570 208S860 170 1020 120"/><path stroke="#fff" stroke-width="3" d="M-20 170C300 200 450 212 570 208S860 170 1020 120"/></g>
        </svg>
        <span class="river" style="right:calc(24% + 14px); top:67.1%">汐見川</span>
        <button type="button" class="pin" data-spot="park" style="left:76%; top:40%"></button>
        <button type="button" class="pin" data-spot="station" style="left:57%; top:26%"></button>
        <button type="button" class="pin" data-spot="library" style="left:66%; top:52.4%"></button>
      </div>
      <div class="news" role="status"><span></span><button type="button" hidden></button></div>
      <section class="board" aria-label="乗り場" hidden>
        <div class="grab">
          <button type="button" class="size"><i></i></button>
          <div class="top"><h3></h3><p class="near"></p></div>
          <button type="button" class="shut" aria-label="閉じる"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg></button>
        </div>
        <div class="inside">
          <dl><div><dt>乗れる</dt><dd class="bikes"></dd></div><div><dt>返せる</dt><dd class="docks"></dd></div><div><dt>料金</dt><dd>30分 165円</dd></div></dl>
          <div class="told" role="status"><span></span><button type="button" hidden></button></div>
          <ul class="list"></ul>
          <button type="button" class="more off"></button>
        </div>
      </section>
    </div>`,
  css:`
    .uc-sheet{
      --main:#ffd21f;        /* 会社の色。押す所と、選んだ乗り場 */
      --ink:#1b1b1b; --soft:#5a5a57; --line:#dddbd5; --focus:#1a5fb4;
      --r:16px;
      --go:440ms;            /* 止まる高さまで動く長さ */
      --slow:620ms;          /* 地図は、板より少しおくれて止まる */
      --heavy:linear(0, .18 8%, .52 22%, .8 38%, .95 55%, 1.008 72%, 1.004 86%, 1);
      color:var(--ink); background:#eceae4;
    }
    .uc-sheet .app{ position:relative; height:560px; overflow:clip; }   /* clip は、焦点が動いても中がずれない */
    .uc-sheet .map{ position:absolute; inset:-80px -40px -160px -240px; transform:translate(var(--mx, 0px), var(--my, 0px)); transition:transform var(--slow) var(--heavy); }
    .uc-sheet .map > svg{ display:block; width:100%; height:100%; }
    .uc-sheet .map path{ vector-effect:non-scaling-stroke; }    /* 地図がのびても、道の太さは同じ */
    .uc-sheet .rail path + path{ stroke-dasharray:12 12; }
    .uc-sheet .river{ position:absolute; font-size:13px; font-weight:700; color:#29566a; letter-spacing:.3em; white-space:nowrap; }
    /* 乗り場の印は、道に立つ看板の形。柱の下が、乗り場のある所 */
    .uc-sheet .pin{ position:absolute; display:grid; grid-template-columns:auto auto; align-content:center; justify-content:center; align-items:center; gap:0 6px; width:80px; height:54px; margin:-68px 0 0 -40px; padding:0; border:2px solid var(--ink); border-radius:6px; background:#fff; cursor:pointer; }
    .uc-sheet .pin::after{ content:''; position:absolute; left:calc(50% - 2px); top:100%; width:4px; height:14px; background:var(--ink); }
    .uc-sheet .bike{ width:30px; height:19px; fill:none; stroke:currentColor; stroke-width:2; stroke-linejoin:round; stroke-linecap:round; }
    .uc-sheet .pin b{ font-size:20px; line-height:1.2; font-variant-numeric:tabular-nums; }
    .uc-sheet .pin small{ grid-column:1 / -1; font-size:12px; font-weight:700; line-height:1.4; }
    .uc-sheet .pin[aria-pressed=true]{ background:var(--main); }
    .uc-sheet .pin.zero:not([aria-pressed=true]) :is(b, .bike){ opacity:.55; }
    .uc-sheet .pin.mine{ background:var(--ink); color:var(--main); }
    .uc-sheet :is(.pin, .board button):focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }

    /* 板を閉じている間に、予約が決まった時の知らせ */
    .uc-sheet .news{ position:absolute; left:16px; bottom:16px; display:flex; flex-wrap:wrap; align-items:center; gap:0 16px; max-width:min(420px, 100% - 32px); padding:4px 16px; background:var(--ink); color:#fff; font-size:15px; font-weight:700; line-height:1.5; }
    .uc-sheet .news span{ padding:8px 0; word-break:auto-phrase; }
    .uc-sheet .news:has(span:empty){ padding:0; background:none; }
    .uc-sheet .news span:empty{ padding:0; }
    .uc-sheet .news button{ min-height:44px; padding:0; border:0; background:none; color:var(--main); font-size:15px; font-weight:700; text-decoration:underline; text-underline-offset:4px; cursor:pointer; }
    .uc-sheet .news button:focus-visible{ outline:3px solid #fff; outline-offset:2px; }

    /* 板は、いちばん高い時の大きさで置き、下へずらして低く見せる */
    .uc-sheet .board{ position:absolute; left:32px; bottom:0; display:grid; grid-template-rows:auto 1fr; width:400px; height:var(--full, 500px); border:1px solid var(--ink); border-bottom:0; border-radius:var(--r) var(--r) 0 0; background:#fff; transform:translateY(var(--y, 100%)); transition:transform var(--go) var(--heavy); }
    .uc-sheet .held .board, .uc-sheet .held .map{ transition-duration:0s; }
    .uc-sheet .grab{ position:relative; display:grid; grid-template-columns:1fr 48px; align-items:center; padding:20px 8px 8px 20px; border-radius:15px 15px 0 0; background:var(--main); cursor:grab; touch-action:none; user-select:none; -webkit-user-select:none; }
    .uc-sheet .held .grab{ cursor:grabbing; }
    .uc-sheet .size{ position:absolute; left:50%; top:-20px; width:64px; height:44px; margin-left:-32px; padding:0; border:0; background:none; cursor:inherit; }   /* 押せる所は、板の上へ20pxはみ出させて44pxにする */
    .uc-sheet .size i{ display:block; width:40px; height:4px; margin:10px auto 0; border-radius:2px; background:var(--ink); }
    .uc-sheet .size:focus-visible{ outline:0 !important; }
    .uc-sheet .size:focus-visible i{ outline:3px solid var(--focus); outline-offset:3px; }
    .uc-sheet h3{ margin:0; font-size:20px; line-height:1.4; }
    .uc-sheet .board p{ margin:0; }
    .uc-sheet .near{ font-size:14px; }
    .uc-sheet .shut{ display:grid; place-items:center; width:48px; height:48px; border:0; border-radius:8px; background:none; cursor:pointer; }
    .uc-sheet .shut svg{ width:20px; height:20px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; }

    .uc-sheet .inside{ position:relative; padding:0 20px; overflow-y:auto; overscroll-behavior:contain; }   /* 高さは、見えている分だけにする（JavaScript）。だから半分の時も送れる */
    .uc-sheet dl{ display:grid; grid-template-columns:auto auto 1fr; gap:0 28px; margin:0; padding:8px 0; }
    .uc-sheet dt{ font-size:13px; color:var(--soft); }
    .uc-sheet dd{ margin:0; font-size:24px; font-weight:700; line-height:1.3; font-variant-numeric:tabular-nums; }
    .uc-sheet dl div:last-child dd{ font-size:17px; line-height:31px; }
    .uc-sheet .told{ padding:8px 12px; margin-bottom:8px; background:#f1efe9; font-size:14px; font-weight:700; line-height:1.6; word-break:auto-phrase; }
    .uc-sheet .told:has(span:empty){ padding:0; margin:0; }
    .uc-sheet .told button{ display:block; min-height:44px; padding:0; border:0; background:none; font-size:15px; font-weight:700; text-decoration:underline; text-underline-offset:4px; cursor:pointer; }
    .uc-sheet .told.slim{ display:flex; align-items:center; justify-content:space-between; gap:12px; min-height:32px; padding-block:0; line-height:1.5; }    /* 板が半分の時も一覧が見えるように、低く作る */
    .uc-sheet .told.slim button{ flex:none; min-width:44px; }
    .uc-sheet .list{ margin:0; padding:0; list-style:none; }
    .uc-sheet .list li{ display:grid; grid-template-columns:56px 1fr 96px; align-items:center; gap:0 8px; min-height:56px; border-top:1px solid var(--line); }
    .uc-sheet .list b{ justify-self:start; width:40px; border:2px solid var(--ink); border-radius:4px; font-size:16px; line-height:26px; text-align:center; font-variant-numeric:tabular-nums; }   /* 自転車の番号札 */
    .uc-sheet .power{ font-size:14px; line-height:1.4; }
    .uc-sheet .power i{ display:block; width:min(88px, 100%); height:6px; margin-top:4px; background:linear-gradient(90deg, var(--ink) var(--p), #d3d1ca 0); }
    .uc-sheet .list button{ min-height:44px; padding:0; border:2px solid var(--ink); border-radius:8px; background:var(--main); font-size:15px; font-weight:700; cursor:pointer; }
    .uc-sheet .list .mine button{ background:#fff; }
    .uc-sheet .list button:disabled{ border-color:transparent; background:none; color:var(--soft); font-size:13px; white-space:nowrap; pointer-events:none; }
    .uc-sheet .more{ position:sticky; bottom:0; display:block; width:100%; height:44px; padding:0; border:0; border-top:2px solid var(--ink); background:#fff; font-size:15px; font-weight:700; text-decoration:underline; text-underline-offset:4px; cursor:pointer; }
    .uc-sheet .more:focus-visible{ outline-offset:-4px; }
    .uc-sheet .more.off{ visibility:hidden; }                /* 場所は残す。消すと、送れる長さが変わってがたつく */
    .uc-sheet [hidden]{ display:none !important; }

    @container (max-width:560px){
      .uc-sheet .app{ height:clamp(400px, 100svh - 128px, 560px); }        /* 低い画面でも、小さくした板の名前が下に切れない */
      .uc-sheet .map{ inset-inline:-340px -60px; }
      .uc-sheet .board{ left:0; width:100%; border-inline:0; }
      .uc-sheet dl{ gap:0 20px; }
      .uc-sheet .list li{ grid-template-columns:44px 1fr 92px; gap:0 12px; }
    }
    @media (prefers-reduced-motion:reduce){
      .uc-sheet .board, .uc-sheet .map{ transition:none; }
    }`,
  js:(root) => {
    const app = root.querySelector('.app'), board = root.querySelector('.board'), grab = root.querySelector('.grab'), size = root.querySelector('.size');
    const inside = root.querySelector('.inside'), more = root.querySelector('.more');
    const told = root.querySelector('.told'), news = root.querySelector('.news'), list = root.querySelector('.list'), pins = [...root.querySelectorAll('.pin')];
    const SPOTS = {
      park:{ name:'かわべ公園 南口', short:'かわべ公園', near:'歩いて3分', docks:6, bikes:[['07', 92], ['12', 78], ['21', 64], ['35', 41], ['38', 25]] },
      station:{ name:'汐見駅 東口', short:'汐見駅', near:'歩いて8分', docks:2, bikes:[['03', 88], ['09', 52]] },
      library:{ name:'図書館前', short:'図書館前', near:'歩いて6分', docks:12, bikes:[] },
    };
    const NAMES = ['小さく', '半分', '全部'], BIKE = '<svg class="bike" viewBox="0 0 32 20" aria-hidden="true"><path d="M7 13L12 5H21L25 13M12 5L16 13H7M16 13L21 5M10 2.5H14M21 5L20 1.5H24M1.5 13a5.5 5.5 0 0 0 11 0a5.5 5.5 0 0 0-11 0M19.5 13a5.5 5.5 0 0 0 11 0a5.5 5.5 0 0 0-11 0"/></svg>';
    // mine は予約した物、asking は確かめている物。どちらも、自転車の番号と乗り場を組にして持つ
    let spot = '', level = -1, y = 0, mine = null, asking = null, timer = 0, trim = 0;

    // 高さは「見えている分」で決める：小さく＝名前まで、半分、全部
    // 半分は55%。低い画面では、知らせが出ていても自転車の1行目が切れないように、308px（62%まで）を保つ
    const heights = () => { const h = app.clientHeight; return [grab.offsetHeight, Math.round(Math.min(Math.max(h * .55, 308), h * .62)), h - 48]; };
    const full = () => heights()[2];
    const place = (px) => { y = px; board.style.setProperty('--y', `${px}px`); };

    function go(n){
      level = n;
      place(n < 0 ? full() + 8 : full() - heights()[n]);
      const next = n === 2 ? 1 : n + 1;
      size.setAttribute('aria-label', `板の高さ：${NAMES[n] || '閉じた'}。押すと${NAMES[next]}になる`);
      board.inert = n < 0;                                     // 見えていない所には、キーボードでも入れない
      inside.inert = n < 1;
      clearTimeout(trim);
      if (n > 0){                                             // 中の高さは、開く時は先に広げ、閉じる時は動き終わってから縮める
        const room = heights()[n] - grab.offsetHeight - 1;
        inside.style.height = `${Math.max(room, inside.offsetHeight)}px`;
        trim = setTimeout(() => { inside.style.height = `${room}px`; }, 460);
      }
      rest();
      follow();
    }
    // 半分の時に、まだ見えていない自転車の数を出す
    function rest(){
      const edge = inside.scrollTop + heights()[1] - grab.offsetHeight - 45;
      const n = [...list.children].filter((li) => li.offsetTop + li.offsetHeight / 2 > edge).length;
      more.classList.toggle('off', level !== 1 || !n); more.textContent = `あと${n}台を見る`;
    }
    // 選んだ乗り場（キーボードで看板を移っている間は、いまの看板）を、板にかくれない所の真ん中へ
    function follow(id = spot){
      const pin = pins.find((p) => p.dataset.spot === id), map = root.querySelector('.map');
      if (!pin || level < 0){ map.style.setProperty('--mx', '0px'); map.style.setProperty('--my', '0px'); return; }
      const wide = board.offsetWidth < app.clientWidth, x = pin.offsetLeft + map.offsetLeft, y = pin.offsetTop + map.offsetTop + 34;
      const free = app.clientHeight - (wide ? 0 : Math.min(heights()[level], heights()[1]));       // 板にかくれない高さ
      map.style.setProperty('--my', `${Math.max(-160, Math.min(80, free * .5 - y))}px`);
      map.style.setProperty('--mx', wide ? `${Math.max(0, Math.min(240, 480 - x))}px` : '0px');
    }

    // 知らせ。板の中（told）と、板を閉じている時の地図の上（news）。slim は、一覧をかくさない低い形
    function tell(words, act, f, box = told, slim = false){
      const b = box.querySelector('button');
      box.classList.toggle('slim', slim);
      box.querySelector('span').textContent = words;
      b.hidden = !act; b.textContent = act || ''; b.onclick = f || null;
    }
    const back = (at) => ['戻る', () => { open(at); size.focus({ preventScroll:true }); }, told, true];
    const is = (x, no) => !!x && x.at === spot && x.no === no;
    const left = (at) => SPOTS[at].bikes.length - (mine && mine.at === at ? 1 : 0);     // 自分が予約した1台は、乗れる台数に入れない
    function fill(){
      const s = SPOTS[spot];
      root.querySelector('h3').textContent = s.name;
      root.querySelector('.near').textContent = mine && mine.at === spot ? `${mine.no}番を予約中（10時42分まで）` : s.near;
      root.querySelector('.bikes').textContent = `${left(spot)}台`;
      root.querySelector('.docks').textContent = `${s.docks}台`;
      list.replaceChildren(...s.bikes.map(([no, power]) => {
        const li = document.createElement('li'), own = is(mine, no), words = own ? '取り消す' : is(asking, no) ? '確かめ中' : mine ? '予約は1台まで' : '予約する';   // 押せない時は、わけをその場所に書く
        li.className = own ? 'mine' : '';
        li.innerHTML = `<b>${no}</b><span class="power">電池 ${power}%<i style="--p:${power}%"></i></span><button type="button">${words}</button>`;
        const b = li.querySelector('button');
        b.setAttribute('aria-label', `${no}番${mine && !own ? '。' : 'を'}${words}`);
        b.disabled = !!asking || (!!mine && !own);
        b.addEventListener('click', () => { own ? cancel() : reserve(no); });
        return li;
      }));
      marks();
    }
    function marks(){
      for (const p of pins){
        const at = p.dataset.spot, it = SPOTS[at], own = !!mine && mine.at === at;
        p.innerHTML = `${BIKE}<b>${left(at)}</b><small>${own ? `${mine.no}番予約中` : it.short}</small>`;
        p.classList.toggle('zero', !left(at)); p.classList.toggle('mine', own);
        p.setAttribute('aria-label', `${it.name}、${left(at)}台${own ? `、${mine.no}番を予約中` : ''}`);
        p.setAttribute('aria-pressed', String(at === spot && level >= 0));
      }
    }
    function open(id, n = 1){
      const s = SPOTS[id], other = asking || mine, to = SPOTS.station;
      spot = id; level = n; inside.scrollTop = 0;
      tell('', '', null, news);
      if (board.hidden){ board.hidden = false; board.style.setProperty('--full', `${full()}px`); place(full() + 8); board.getBoundingClientRect(); }
      if (other && other.at !== id) tell(`${SPOTS[other.at].short}の${other.no}番を${asking ? '確かめています' : '予約中です'}`, ...back(other.at));
      else if (!s.bikes.length) tell('いまは0台です。', `${to.name}の${to.bikes.length}台を見る`, () => { open('station'); size.focus({ preventScroll:true }); });
      else tell('');
      fill(); go(n);
    }
    function close(){
      if (level < 0) return;
      const pin = pins.find((p) => p.dataset.spot === spot);
      go(-1); pin.setAttribute('aria-pressed', 'false'); pin.focus({ preventScroll:true });
      if (asking) tell(`${asking.no}番の予約を確かめています`, '', null, news);
    }

    // 予約。ここを、本物の通信に替える。試す時は data-taken に番号を入れると、その自転車だけ先に取られる
    function reserve(no){
      asking = { no, at:spot };
      fill(); size.focus({ preventScroll:true });
      timer = setTimeout(() => {
        const { at } = asking, s = SPOTS[at], lost = root.dataset.taken === no, inBoard = board.contains(document.activeElement);
        asking = null;
        if (lost) s.bikes = s.bikes.filter(([n]) => n !== no); else mine = { no, at };
        // 待つ間に板を閉じたか、別の乗り場を見ている時は、画面を動かさず、焦点も移さず、知らせだけを出す
        if (level < 0 || spot !== at){
          fill();
          if (level < 0) tell(`${s.name}の${no}番${lost ? 'は、先に取られました' : 'を予約しました（10時42分まで）'}`, lost ? 'ほかの自転車を見る' : '予約を見る', back(at)[1], news);
          else tell(`${s.short}の${no}番${lost ? 'は、先に取られました' : 'を予約しました'}`, ...back(at));
          return rest();
        }
        if (lost){ open(at); tell(`${no}番は先に取られました。ほかを選んでください`); rest(); }
        else open(at, 0);
        if (inBoard) (lost ? list.querySelector('button') || size : size).focus({ preventScroll:true });
      }, 900);
    }
    function cancel(){
      const { no } = mine;
      mine = null; fill(); tell(`${no}番の予約を取り消しました`); rest();
      list.querySelector('button').focus({ preventScroll:true });
    }

    // 引っぱる。指についてくる間だけ、動きの長さを0にする
    const FLICK = .4;                                           // 1ミリ秒に0.4pxより速ければ、はじいたと見る
    let from = null, hold = new AbortController();
    grab.addEventListener('pointerdown', (e) => {
      if (e.button || e.target.closest('.shut')) return;
      const now = new DOMMatrix(getComputedStyle(board).transform).m42;       // 動いている途中でも、いまの場所からつかむ
      from = { id:e.pointerId, y:e.clientY, start:now, last:e.clientY, at:e.timeStamp, v:0, moved:false };
      // 速くはじくと、最初の1コマで板の外へ出るので、引いている間は画面全体で受け取る
      hold.abort(); hold = new AbortController();
      window.addEventListener('pointermove', pull, { signal:hold.signal });
      window.addEventListener('pointerup', drop, { signal:hold.signal });
      window.addEventListener('pointercancel', drop, { signal:hold.signal });
      window.addEventListener('keydown', (k) => {                              // 引いている途中のEscは、引くのをやめて、元の高さへ戻す
        if (k.key !== 'Escape' || !from.moved) return;
        k.stopPropagation(); from = null; hold.abort(); app.classList.remove('held'); go(level);
      }, { signal:hold.signal, capture:true });
    });
    function pull(e){
      if (!from || e.pointerId !== from.id) return;
      if (!from.moved){
        if (Math.abs(e.clientY - from.y) < 4) return;                          // 押しただけの時は、引いたことにしない
        from.moved = true; app.classList.add('held');
        clearTimeout(trim); inside.style.height = `${full() - grab.offsetHeight - 1}px`;   // 引き上げた分だけ、続きが見えるように
        if (e.isTrusted) grab.setPointerCapture(e.pointerId);                  // 離した所にあるボタンを、押したことにしない
      }
      const dt = Math.max(1, e.timeStamp - from.at);
      from.v = from.v * .6 + (e.clientY - from.last) / dt * .4; from.last = e.clientY; from.at = e.timeStamp;
      const to = from.start + e.clientY - from.y;
      place(to < 0 ? to * .2 : to);                                          // 全部より上は、5倍重くする
    }
    function drop(e){
      if (!from || e.pointerId !== from.id) return;
      const drawn = from.moved, v = e.timeStamp - from.at > 80 ? 0 : from.v;     // 止めてから離した時は、はじいたことにしない
      from = null; hold.abort();
      if (!drawn) return;
      app.classList.remove('held');
      const seen = full() - y, hs = [0, ...heights()];
      // はじいた時は、その向きの次の高さ。ゆっくり離した時は、いちばん近い高さ
      const near = v < -FLICK ? hs.findIndex((h) => h > seen + 1) : v > FLICK ? Math.max(0, hs.findLastIndex((h) => h < seen - 1))
        : hs.reduce((a, h, i) => Math.abs(h - seen) < Math.abs(hs[a] - seen) ? i : a, 0);
      if (near) go(near < 0 ? 2 : near - 1); else close();
    }

    size.addEventListener('click', () => go(level === 2 ? 1 : level + 1));
    size.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp'){ e.preventDefault(); go(Math.min(2, level + 1)); }
      if (e.key === 'ArrowDown'){ e.preventDefault(); if (level) go(level - 1); else close(); }
    });
    inside.addEventListener('scroll', rest, { passive:true });
    more.addEventListener('click', () => { go(2); list.querySelector('li:nth-child(3) button').focus({ preventScroll:true }); });
    list.addEventListener('focusin', (e) => { if (level === 1 && e.target.matches(':focus-visible')) go(2); });   // キーボードで一覧に入ったら、全部見せる
    root.querySelector('.shut').addEventListener('click', close);
    app.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    pins.forEach((p) => {
      p.addEventListener('click', () => open(p.dataset.spot));
      p.addEventListener('focus', () => {                       // キーボードで看板へ戻ったら、板を半分まで下げて、看板を見せる
        if (level < 0 || !p.matches(':focus-visible')) return;
        if (level === 2 && board.offsetWidth === app.clientWidth) go(1);
        follow(p.dataset.spot);
      });
      p.addEventListener('blur', () => follow());
    });
    const fit = new ResizeObserver(() => { if (level >= 0 && !from){ board.style.setProperty('--full', `${full()}px`); go(level); } });
    fit.observe(app);
    marks();
    // 同じ所を0.5秒より早く押した2回目は、受けない。1回目で画面が変わり、別の物に当たることがあるため。焦点も動かさない
    const TWICE = 500;
    let hit = { t:-1e3 };                                     // 最後に押した時と所。push は、はじめの1回がボタンだった印
    root.addEventListener('mousedown', (e) => {
      const near = !hit.key && e.timeStamp - hit.t < TWICE && Math.hypot(e.clientX - hit.x, e.clientY - hit.y) < 8;
      hit = { t:e.timeStamp, x:e.clientX, y:e.clientY, push:near ? hit.push : !!e.target.closest('button, a, [role=option]') };
      hit.skip = near && hit.push;
      if (hit.skip) e.preventDefault();
    }, true);
    root.addEventListener('click', (e) => {
      if (!e.isTrusted) return;
      if (!e.detail) hit = { key:true, t:e.timeStamp, skip:!!hit.key && e.timeStamp - hit.t < TWICE };       // EnterかSpaceで押した時
      if (hit.skip){ e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    root.addEventListener('keydown', (e) => { if (hit.key && e.key !== 'Enter' && e.key !== ' ') hit = { t:-1e3 }; }, true);   // Tabなどで移った後は、別のボタンと見る
    return () => { fit.disconnect(); hold.abort(); clearTimeout(timer); clearTimeout(trim); };
  },
  states:[
    { t:'半分', note:'板の黄色い所を持って、上や下へ引いてください。一覧は、半分のままでも送れます。', do:async (u) => { u.click('[data-spot=park]'); await u.wait(600); } },
    { t:'全部', note:'「あと3台を見る」を押すか、つまみを押すか、上へはじくと開きます。', do:async (u) => { u.click('[data-spot=park]'); await u.wait(500); u.click('.size'); await u.wait(600); } },
    { t:'引いている途中', note:'指に付いてきている所。ゆっくり離すと近い高さで、はじくと、その向きの次の高さで止まります。', do:async (u) => { u.click('[data-spot=park]'); await u.wait(600); await u.drag('.top', 0, -96, 400, false); } },
    { t:'予約した（小さく）', note:'用がすんだら小さくなり、地図が見えるようにします。予約した乗り場の看板は、黒くなり「07番予約中」と出ます。', do:async (u) => { u.click('[data-spot=park]'); await u.wait(500); u.click('.list li:nth-child(1) button'); await u.wait(1500); } },
    { t:'別の乗り場を見ている時', note:'返事を待つ間に別の乗り場を開いた所。知らせは低い1段にして、半分の高さでも自転車が見えるようにします。予約は1台までなので、「予約する」の所に、そのわけを書きます。', do:async (u) => { u.click('[data-spot=park]'); await u.wait(500); u.click('.list li:nth-child(1) button'); await u.wait(200); u.click('[data-spot=station]'); await u.wait(1400); } },
    { t:'閉じた後に決まった', note:'確かめている間に×で閉じた時は、板を開き直さず、左下に小さく知らせます。', do:async (u) => { u.click('[data-spot=park]'); await u.wait(500); u.click('.list li:nth-child(1) button'); await u.wait(200); u.click('.shut'); await u.wait(1300); } },
    { t:'先に取られた', note:'何が起きたかを書き、残りの自転車からすぐ選べるようにします。', do:async (u) => { u.root.dataset.taken = '07'; u.click('[data-spot=park]'); await u.wait(500); u.click('.list li:nth-child(1) button'); await u.wait(1300); } },
    { t:'0台の乗り場', note:'行き止まりにせず、自転車のある乗り場へ、押して進めるようにします。', do:async (u) => { u.click('[data-spot=library]'); await u.wait(600); } },
    { t:'閉じた', note:'看板の数字は、いま乗れる台数です。押すと、また板が出ます。', do:async (u) => { u.click('[data-spot=park]'); await u.wait(500); u.click('.shut'); await u.wait(500); } },
  ],
  from:[['motion-creatures/walk', 'ゾウの重さ', '重い物ほど、止まる時に大きくは跳ねない。押し返しの強さで重さを伝える']],
  recipe:[['止まる高さ', '名前まで・55%（低い画面では308px、62%まで）・上に48px残す、の3つと、閉じる'], ['板の動き', '440ミリ秒。行きすぎは1%より小さく'], ['地図の動き', '620ミリ秒。板より0.18秒おくれて止まる'], ['離した時', '1ミリ秒に0.4pxより速ければ、その向きの次の高さ。遅ければ、いちばん近い高さ'], ['いちばん上より引いた時', '指の動きの5分の1だけ動く'], ['引いている途中のEsc', '引くのをやめて、元の高さへ戻す'], ['二度押し', '同じ所を0.5秒より早く押した2回目は、受けない'], ['色', '黄 #ffd21f／文字と線 #1b1b1b／地図 #eceae4']],
  reduce:'指に付いてくる所は同じです。離した後と、押した後は、動かさずに次の高さへ替えます。',
  prompt:`貸し自転車の地図の上に、下から出る板（ボトムシート）を作ってください。HTML・CSS・JavaScriptだけで作ります。地図はSVGの絵で、乗り場の印は道に立つ看板の形。乗れる台数と名前を書きます。押すと、板に名前・台数・自転車の一覧（番号・電池・予約する）を出します。板の上は黄色（#ffd21f）。広い画面では左に幅400px、せまい画面では横いっぱい。
【高さ】部品は560px。幅も高さも小さい画面では、画面より128px低くする（400pxまで）。板は、小さく（名前まで）・半分（55%。低い画面では308px、ただし62%まで）・全部（上に48px残す）の3つで止まる。さらに下へ引くと閉じる。半分の時も一覧を送れ、下に「あと3台を見る」を出す。
【引っぱる】板の上の方を持つと、指に付いてくる。はじいて離した時（1ミリ秒に0.4pxより速い）は、その向きの次の高さへ、ゆっくりなら近い高さへ、440ミリ秒で動かす。行きすぎは1%より小さく。いちばん上より引いた分は5分の1だけ動かす。
【地図】選んだ印が板にかくれないように、620ミリ秒でおくれて動かす。
【状態】予約は1台までで、押せない所にもそう書く。予約したら小さくして地図を見せる。返事を待つ間に板を閉じるか別の乗り場を開いた時は、板も焦点も動かさず、低い1段の知らせで伝え、一覧をかくさない。先に取られた時は、残りから選べるようにする。0台の時は「汐見駅 東口の2台を見る」を押せるようにする。
【使いやすさ】つまみは本物のbuttonにし、押すと次の高さ、上下の矢印でも変えられる。キーボードで一覧に入ったら全部開く。Escと×で閉じ、焦点を元の印へ戻す。0.5秒より早い2回目の押しは受けない。
【中身】料金は30分 165円。地図に道・線路・汐見川を描く。
・かわべ公園 南口：歩いて3分、返せる6台。自転車は07番92%・12番78%・21番64%・35番41%・38番25%
・汐見駅 東口：歩いて8分、返せる2台。03番88%・09番52%
・図書館前：歩いて6分、返せる12台。自転車は0台
・知らせは「07番を予約中（10時42分まで）」「かわべ公園の07番を予約しました」「07番は先に取られました。ほかを選んでください」「07番の予約を取り消しました」「いまは0台です。」。ボタンは「予約する」「確かめ中」「取り消す」「予約は1台まで」。閉じた後の知らせには「予約を見る」「ほかの自転車を見る」、別の乗り場には「戻る」を付ける
【動きを減らす設定】離した後はすぐ次の高さへ替える。`,
});

IT.filter = US.item({
  cls:'uc-filter', name:'絞りこむと並び直る一覧', en:'Filterable grid with animated reordering', tags:['一覧', '絞りこみ', '並べかえ'],
  desc:'布の切り売り店の一覧です。<b>条件を選ぶと、合わない物はその場で消え、残った物だけが新しい場所へ動きます。</b>動いた道すじが見えるので、さっき見ていた布を見失いません。1つも残らない時は、どの条件を外せば何点出るかを書いて、押せるようにします。',
  html:`
    <div class="app">
      <header><h3>切り売りの布</h3><p class="count" role="status"></p></header>
      <form>
        <fieldset>
          <legend>柄</legend>
          <label><input type="radio" name="look" value="" checked><span>すべて</span></label>
          <label><input type="radio" name="look" value="しま"><span>しま</span></label>
          <label><input type="radio" name="look" value="格子"><span>格子</span></label>
          <label><input type="radio" name="look" value="水玉"><span>水玉</span></label>
          <label><input type="radio" name="look" value="無地"><span>無地</span></label>
        </fieldset>
        <fieldset>
          <legend>素材</legend>
          <label><input type="radio" name="made" value="" checked><span>すべて</span></label>
          <label><input type="radio" name="made" value="綿"><span>綿</span></label>
          <label><input type="radio" name="made" value="麻"><span>麻</span></label>
          <label><input type="radio" name="made" value="毛"><span>毛</span></label>
        </fieldset>
        <div class="sort">
          <label for="uc-filter-sort">並び</label>
          <select id="uc-filter-sort" name="sort"><option value="new">入荷が新しい</option><option value="cheap">安い</option><option value="wide">幅が広い</option></select>
        </div>
      </form>
      <div class="none" hidden><p></p><button type="button"></button></div>
      <ul class="shelf"></ul>
      <dialog class="big" aria-labelledby="uc-filter-big">
        <div class="cut"></div>
        <h4 id="uc-filter-big"></h4><p></p>
        <button type="button">閉じる</button>
      </dialog>
    </div>`,
  css:`
    .uc-filter{
      --ink:#161616;         /* 文字と線。色は布だけに付ける */
      --soft:#5e5e5e; --line:#c9c9c9; --focus:#1a5fb4;
      --move:460ms;          /* 残った布が動く速さ */
      --sort:260ms;          /* 並べかえの時。布どうしがすれちがうので、短くする */
      --gone:90ms;           /* 消える布。残った布が動き出す前に、ほとんど消える */
      --hold:60ms;           /* 残った布が動き出すまで */
      --next:18ms;           /* となりより、少しずつ遅れて動き出す */
      color:var(--ink); background:#fff;
    }
    .uc-filter .app{ padding:24px 32px 32px; }
    .uc-filter header{ display:flex; align-items:baseline; gap:16px; }
    .uc-filter h3{ margin:0; font-size:24px; font-weight:400; line-height:1.4; letter-spacing:.06em; }
    .uc-filter .count{ margin:0; font-size:14px; }
    .uc-filter form{ display:flex; flex-wrap:wrap; gap:8px 40px; margin:8px 0 20px; padding-bottom:8px; border-bottom:1px solid var(--ink); }
    .uc-filter fieldset{ display:flex; align-items:center; gap:0 4px; min-width:0; margin:0; padding:0; border:0; }
    .uc-filter legend{ float:left; padding:0 12px 0 0; }
    .uc-filter legend, .uc-filter .sort label{ font-size:13px; line-height:44px; color:var(--soft); }
    .uc-filter fieldset label{ position:relative; cursor:pointer; }
    .uc-filter fieldset input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .uc-filter fieldset span{ display:grid; place-items:center; min-width:44px; height:44px; padding:0 8px; font-size:15px; white-space:nowrap; }
    .uc-filter fieldset :checked + span{ font-weight:700; box-shadow:inset 0 -3px 0 var(--ink); }
    .uc-filter fieldset :focus-visible + span, .uc-filter :is(select, button):focus-visible{ outline:3px solid var(--focus); outline-offset:1px; }
    .uc-filter .sort{ display:flex; align-items:center; gap:12px; margin-left:auto; }
    .uc-filter select{ height:44px; padding:0 8px; border:1px solid var(--ink); border-radius:0; background:#fff; font-family:inherit; font-size:15px; }

    .uc-filter .shelf{ position:relative; display:grid; grid-template-columns:repeat(4, 1fr); gap:20px 16px; min-height:348px; align-content:start; margin:0; padding:0; list-style:none; }
    .uc-filter .shelf li{ background:#fff; }
    .uc-filter .shelf button{ display:block; width:100%; padding:0; border:0; background:none; color:inherit; text-align:left; cursor:pointer; }
    .uc-filter .shelf button:hover b{ text-decoration:underline; text-underline-offset:4px; }
    .uc-filter .cloth{ display:block; height:112px; margin-bottom:8px; background-color:var(--a); }
    .uc-filter .shelf b, .uc-filter .shelf small{ transition:opacity 120ms; }
    .uc-filter .shelf .cross :is(b, small){ opacity:0; transition:none; }     /* すれちがう間は、字が重ならないようにかくす */
    .uc-filter .shelf b{ display:block; font-size:15px; line-height:1.5; }
    .uc-filter .shelf small{ display:flex; justify-content:space-between; gap:8px; font-size:13px; line-height:1.6; color:var(--soft); font-variant-numeric:tabular-nums; }
    .uc-filter .shelf small span:last-child{ color:var(--ink); }

    /* 布の柄。小さなますに2色（--a と --b）で線を引き、くり返す */
    .uc-filter .stripe{ background-image:linear-gradient(90deg, var(--b) 50%, transparent 50%); background-size:18px 18px; }
    .uc-filter .pin{ background-image:linear-gradient(90deg, var(--b) 2px, transparent 2px); background-size:14px 14px; }
    .uc-filter .gingham{ --m:color-mix(in srgb, var(--b) 55%, transparent); background-image:linear-gradient(90deg, var(--m) 50%, transparent 50%), linear-gradient(var(--m) 50%, transparent 50%); background-size:24px 24px; }
    .uc-filter .tartan{ --m:color-mix(in srgb, var(--b) 60%, transparent); background-image:linear-gradient(90deg, transparent 8px, var(--c) 8px 10px, transparent 10px 22px, var(--m) 22px), linear-gradient(transparent 8px, var(--c) 8px 10px, transparent 10px 22px, var(--m) 22px); background-size:44px 44px; }
    .uc-filter .dot{ background-image:radial-gradient(circle, var(--b) 4.5px, transparent 5px), radial-gradient(circle, var(--b) 4.5px, transparent 5px); background-size:28px 28px; background-position:0 0, 14px 14px; }
    .uc-filter .weave{ --m:color-mix(in srgb, var(--b) 24%, transparent); background-image:linear-gradient(90deg, var(--m) 1px, transparent 1px), linear-gradient(var(--m) 1px, transparent 1px); background-size:3px 3px; }

    .uc-filter .none{ position:absolute; z-index:1; margin-top:24px; }
    .uc-filter .none p{ margin:0 0 12px; font-size:18px; font-weight:700; }
    .uc-filter .none button{ min-height:48px; padding:0 20px; border:1px solid var(--ink); border-radius:0; background:var(--ink); color:#fff; font-size:15px; font-weight:700; cursor:pointer; }
    .uc-filter [hidden]{ display:none; }

    /* 布を押すと開く、大きな見本。柄は、布の絵を2倍にのばす */
    .uc-filter .big{ box-sizing:border-box; width:min(560px, 100vw - 32px); margin:auto; padding:0 0 20px; border:1px solid var(--ink); border-radius:0; background:#fff; color:var(--ink); }
    .uc-filter .big::backdrop{ background:rgb(0 0 0 / .55); }
    .uc-filter .cut{ height:min(280px, 45vh); overflow:hidden; }
    .uc-filter .cut .cloth{ width:50%; height:50%; margin:0; transform:scale(2); transform-origin:0 0; }
    .uc-filter .big h4{ margin:16px 20px 0; font-size:20px; line-height:1.5; }
    .uc-filter .big p{ margin:0 20px 16px; font-size:15px; }
    .uc-filter .big button{ min-width:120px; min-height:48px; margin:0 20px; border:1px solid var(--ink); border-radius:0; background:#fff; color:var(--ink); font-size:15px; font-weight:700; cursor:pointer; }

    @container (max-width:760px){
      .uc-filter .sort{ margin-left:0; }
      .uc-filter .shelf{ grid-template-columns:repeat(3, 1fr); }
    }
    @container (max-width:520px){
      .uc-filter .app{ padding:12px 16px 24px; }
      .uc-filter form{ gap:0; }
      .uc-filter fieldset{ gap:0; width:100%; }
      .uc-filter legend{ width:36px; padding:0; }
      .uc-filter fieldset span{ padding:0 6px; }
      .uc-filter .sort{ margin-top:8px; }
      .uc-filter .shelf{ grid-template-columns:repeat(2, 1fr); gap:16px 12px; }
      .uc-filter .cloth{ height:104px; }
      .uc-filter .shelf small{ display:block; }
      .uc-filter .shelf small span{ display:block; }
    }`,
  js:(root) => {
    const form = root.querySelector('form'), shelf = root.querySelector('.shelf'), count = root.querySelector('.count'), none = root.querySelector('.none');
    const calm = matchMedia('(prefers-reduced-motion:reduce)');
    const ms = (name) => parseFloat(getComputedStyle(root).getPropertyValue(name));
    // 名前、柄、素材、幅（cm）、1mの値段、布の見た目
    const CLOTH = [
      ['ストライプ 藍', 'しま', '綿', 110, 1180, 'stripe', '--a:#f7f7f4; --b:#2b4a7d'],
      ['ギンガム 赤', '格子', '綿', 108, 980, 'gingham', '--a:#fbfaf6; --b:#b93a32'],
      ['麻 からし', '無地', '麻', 135, 1980, 'weave', '--a:#c99a2e; --b:#5c420a'],
      ['水玉 紺', '水玉', '綿', 112, 880, 'dot', '--a:#23304d; --b:#f6f4ec'],
      ['タータン 緑', '格子', '毛', 148, 2680, 'tartan', '--a:#2f5b48; --b:#16283c; --c:#e0c25a'],
      ['帆布 墨', '無地', '綿', 114, 1340, 'weave', '--a:#3a3b3c; --b:#c8c8c8'],
      ['細じま 若草', 'しま', '麻', 140, 2140, 'pin', '--a:#dfe5c8; --b:#5f7a35'],
      ['フラノ 灰', '無地', '毛', 150, 2450, 'weave', '--a:#a9aaab; --b:#4e5052'],
    ].map(([name, look, made, wide, yen, cls, colors], i) => {
      const li = document.createElement('li');
      li.innerHTML = `<button type="button"><i class="cloth ${cls}" style="${colors}"></i><b>${name}</b><small><span>${made}・幅${wide}cm</span><span>${yen.toLocaleString()}円／m</span></small></button>`;
      return { li, name, look, made, wide, yen, i };
    });
    const ORDER = { new:(a, b) => a.i - b.i, cheap:(a, b) => a.yen - b.yen, wide:(a, b) => b.wide - a.wide };
    const match = (look, made) => CLOTH.filter((c) => (!look || c.look === look) && (!made || c.made === made));

    let order = 'new';
    function show(first){
      const { look, made, sort } = form.elements, sorted = order !== (order = sort.value), hit = match(look.value, made.value).sort(ORDER[sort.value]);
      const box = shelf.getBoundingClientRect(), old = new Map();
      for (const li of shelf.children) if (!li.dataset.out) old.set(li, li.getBoundingClientRect());      // 動いている途中なら、その途中の場所
      const keep = new Set(hit.map((c) => c.li));

      // 合わない布は、その場に置いたまま消す。並びからは先に外れるので、残った布がすぐ動ける
      for (const [li, r] of old) if (!keep.has(li)){
        if (calm.matches || first){ li.remove(); continue; }
        const ghost = li.cloneNode(true);
        ghost.dataset.out = '1'; ghost.inert = true;
        ghost.style.cssText = `position:absolute; left:${r.left - box.left}px; top:${r.top - box.top}px; width:${r.width}px`;
        li.replaceWith(ghost);
        ghost.animate({ opacity:[1, 0], transform:['none', 'scale(.94)'] }, { duration:ms('--gone'), fill:'forwards' }).finished.then(() => ghost.remove());
      }
      hit.forEach((c) => shelf.append(c.li));

      // 残った布は、前の場所から今の場所へ。並べかえの時はすれちがうので、いっせいに短く動かし、着くまで字をかくす
      if (!first && !calm.matches) hit.forEach(({ li }, n) => {
        li.getAnimations().forEach((a) => a.cancel());
        const a = old.get(li), b = li.getBoundingClientRect(), delay = sorted ? 0 : ms('--hold') + Math.min(n, 12) * ms('--next');      // 枚数が多くても、待たせない
        li.classList.remove('cross');
        if (!a) li.animate({ opacity:[0, 1], transform:['scale(.94)', 'none'] }, { duration:240, delay:ms('--hold') + delay, easing:'ease-out', fill:'backwards' });
        else if (a.left !== b.left || a.top !== b.top){
          li.classList.toggle('cross', sorted || a.top !== b.top);              // となりへつめるだけの布は、字を見せたまま
          li.animate({ transform:[`translate(${a.left - b.left}px, ${a.top - b.top}px)`, 'none'] }, { duration:ms(sorted ? '--sort' : '--move'), delay, easing:'cubic-bezier(.3, .9, .3, 1)', fill:'backwards' })
            .finished.then(() => li.classList.remove('cross'), () => {});       // 途中で別の条件に替わった時は、次の動きにまかせる
        }
      });

      count.textContent = hit.length === CLOTH.length ? `全${CLOTH.length}点` : `${CLOTH.length}点のうち${hit.length}点`;
      none.hidden = !!hit.length;
      if (!hit.length) offer(look.value, made.value);
      if (!hit.length && !first && !calm.matches) none.animate({ opacity:[0, 1] }, { duration:120, delay:ms('--gone'), fill:'backwards' });      // 布が消えてから、文を出す
    }

    // 0点の時：柄か素材のどちらかを外して、多く残る方をすすめる
    function offer(look, made){
      const onlyLook = match(look, '').length, onlyMade = match('', made).length, dropMade = onlyLook >= onlyMade;
      none.querySelector('p').textContent = `${made}の${look}は、いま店にありません`;
      const b = none.querySelector('button');
      b.textContent = dropMade ? `素材を選ばずに、${look}を${onlyLook}点見る` : `柄を選ばずに、${made}を${onlyMade}点見る`;
      b.onclick = () => {
        const all = form.querySelector(`[name=${dropMade ? 'made' : 'look'}][value=""]`);
        const keys = b.matches(':focus-visible');              // キーボードで押した時だけ、焦点の移った先まで画面を送る
        all.checked = true; show(); all.focus({ preventScroll:!keys });
      };
    }
    // 布を押すと、柄を大きくして見せる。品物のページがある店では、ここをそのページへのリンクに替える
    const big = root.querySelector('.big');
    shelf.addEventListener('click', (e) => {
      const c = CLOTH.find((x) => x.li.contains(e.target.closest('button')));
      if (!c) return;
      big.querySelector('.cut').replaceChildren(c.li.querySelector('.cloth').cloneNode());
      big.querySelector('h4').textContent = c.name;
      big.querySelector('p').textContent = `${c.made}・幅${c.wide}cm　${c.yen.toLocaleString()}円／m`;
      big.showModal();
    });
    big.addEventListener('click', (e) => { if (e.target === big || e.target.closest('button')) big.close(); });      // まわりを押しても閉じる
    form.addEventListener('change', () => show());
    form.addEventListener('submit', (e) => e.preventDefault());
    show(true);
    // 同じ所を0.5秒より早く押した2回目は、受けない。1回目で画面が変わり、別の物に当たることがあるため。焦点も動かさない
    const TWICE = 500;
    let hit = { t:-1e3 };                                     // 最後に押した時と所。push は、はじめの1回がボタンだった印
    root.addEventListener('mousedown', (e) => {
      const near = !hit.key && e.timeStamp - hit.t < TWICE && Math.hypot(e.clientX - hit.x, e.clientY - hit.y) < 8;
      hit = { t:e.timeStamp, x:e.clientX, y:e.clientY, push:near ? hit.push : !!e.target.closest('button, a, [role=option]') };
      hit.skip = near && hit.push;
      if (hit.skip) e.preventDefault();
    }, true);
    root.addEventListener('click', (e) => {
      if (!e.isTrusted) return;
      if (!e.detail) hit = { key:true, t:e.timeStamp, skip:!!hit.key && e.timeStamp - hit.t < TWICE };       // EnterかSpaceで押した時
      if (hit.skip){ e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    root.addEventListener('keydown', (e) => { if (hit.key && e.key !== 'Enter' && e.key !== ' ') hit = { t:-1e3 }; }, true);   // Tabなどで移った後は、別のボタンと見る
  },
  states:[
    { t:'ふつう', note:'柄か素材を選んでください。動いている途中で別の条件に変えても、その場所から動き直します。' },
    { t:'しまだけ', do:async (u) => { await u.wait(300); u.click('[value=しま]'); await u.wait(400); } },
    { t:'麻だけ', note:'残った2枚が左へつめ、ほかはその場で消えます。', do:async (u) => { await u.wait(300); u.click('[value=麻]'); await u.wait(400); } },
    { t:'安い順', note:'8枚とも残して、場所だけを0.26秒で入れかえます。すれちがう間は字をかくし、着いてから出します。', do:async (u) => { await u.wait(300); u.set('select', 'cheap'); await u.wait(400); } },
    { t:'0点', note:'柄と素材のうち、外すと多く残る方をすすめます。水玉は1点、麻は2点なので、柄を外します。', do:async (u) => { u.click('[value=水玉]'); u.click('[value=麻]'); await u.wait(300); } },
  ],
  from:[['motion-creatures/swim', '群れが裂けて、後ろで閉じる', '抜けた所を、残った物がとなりどうしの並びを保ったまま、つめて閉じる']],
  recipe:[['残った布が動く', '460ミリ秒、cubic-bezier(.3, .9, .3, 1)'], ['動き出し', '合わない布が消えかけるのを60ミリ秒待ち、前から18ミリ秒ずつずらす'], ['並べかえの時', '260ミリ秒で、いっせいに。行をまたぐ布は、着くまで字をかくす'], ['合わない布が消える', '90ミリ秒。その場で、大きさを94%にしながら'], ['新しく出る布', '120ミリ秒待ってから、240ミリ秒'], ['布を押した時', '柄を2倍にした見本を、dialogで開く'], ['二度押し', '同じ所を0.5秒より早く押した2回目は、受けない'], ['並び', '広い画面4列・760pxより下で3列・520pxより下で2列'], ['色', '画面は黒 #161616 と白だけ。色は布に付ける']],
  reduce:'動かさずに、すぐ並べかえます。何点残ったかは、文でも出します。',
  prompt:`布の切り売り店の一覧に、絞りこみと並べかえを付けてください。HTML・CSS・JavaScriptだけで作ります。柄（すべて・しま・格子・水玉・無地）と素材（すべて・綿・麻・毛）をラジオボタンで、並び（入荷が新しい・安い・幅が広い）を選択欄で。布は8枚で、写真の代わりにCSSの線と点の重なりで柄を描きます。画面は黒と白だけにし、色は布にだけ付けます。
【動き】変える前の場所をおぼえ、並べ直した後の場所との差を translate で入れて、0へ戻す（FLIP）。残った布は、60ミリ秒待ってから460ミリ秒で、前から18ミリ秒ずつ（12枚まで）ずらす。並べかえの時は布どうしがすれちがうので、260ミリ秒でいっせいに動かし、着くまで名前と値段の字をかくす。合わない布は、その場で90ミリ秒で消す。新しく出る布は、120ミリ秒待ってから240ミリ秒で出す。動いている途中で条件を変えても、その場所から動き直す。
【0点の時】「麻の水玉は、いま店にありません」と書き、柄を外した時と素材を外した時の点数をくらべて、多く残る方をボタンにする。文は、布が消えてから出す。水玉は1点、麻は2点なので「柄を選ばずに、麻を2点見る」。同じ数なら、柄を残す。
【使いやすさ】何点残ったかを role="status" で出す。選んだ条件は、太い字と下の線で示す。一覧の高さは、数が減っても急に縮めない。布はボタンにし、押すと柄を2倍にした見本を dialog で開く。
【中身】見出し「切り売りの布」、横に「全8点」「8点のうち2点」。布は、入荷の新しい順に、
・ストライプ 藍：しま・綿・幅110cm・1,180円／m
・ギンガム 赤：格子・綿・108cm・980円
・麻 からし：無地・麻・135cm・1,980円
・水玉 紺：水玉・綿・112cm・880円
・タータン 緑：格子・毛・148cm・2,680円
・帆布 墨：無地・綿・114cm・1,340円
・細じま 若草：しま・麻・140cm・2,140円
・フラノ 灰：無地・毛・150cm・2,450円
【動きを減らす設定】動かさずに並べかえる。`,
});

IT.save = US.item({
  cls:'uc-save', name:'あとで読むボタンと、保存した数', en:'Save for later button with count', tags:['ボタン', '保存', '取り消し'],
  desc:'町の新聞の、くらしの面です。<b>しおりを押すと、中心から色が開き、小さなしおりが右上の「あとで読む」まで動いて、数が1つ増えます。</b>どこに入ったかが、見れば分かります。通信の返事は待たずに変え、保存できなかった時は元に戻して、理由をボタンのすぐ下に出します。ログインが要る時も、押した記事はおぼえておきます。',
  html:`
    <div class="app">
      <header>
        <h3>くらし</h3>
        <p>3月28日（日）</p>
        <div class="keep">
          <button type="button" class="toggle" aria-expanded="false" aria-controls="uc-save-later">あとで読む<span class="num"><b>1</b></span></button>
        </div>
      </header>
      <section class="later" id="uc-save-later" aria-label="あとで読む記事" hidden></section>
      <div class="news">
        <article data-id="market">
          <h4>朝市の日曜開催、<wbr>4月から<wbr>月2回に</h4>
          <p>港の朝市は、いまの第2日曜に加えて、第4日曜にも開かれます。出店はおよそ60店の見込みで、車は小学校の校庭にも止められます。雨の日は、市場の中で開きます。</p>
          <footer><span>読むのに4分</span><button type="button" class="mark"></button></footer>
        </article>
        <article data-id="library">
          <h4>図書館の返却ポスト、駅の改札横にも</h4>
          <footer><span>読むのに2分</span><button type="button" class="mark"></button></footer>
        </article>
        <article data-id="inn">
          <h4>空き家を直して小さな宿に　高校生が設計</h4>
          <footer><span>読むのに6分</span><button type="button" class="mark"></button></footer>
        </article>
        <article data-id="lunch">
          <h4>給食の米粉パン、月1回から3回へ</h4>
          <footer><span>読むのに3分</span><button type="button" class="mark"></button></footer>
        </article>
      </div>
      <p class="voice" role="status"></p>
    </div>`,
  css:`
    .uc-save{
      --main:#8e1f4b;        /* 保存した印の色。ここだけに使う */
      --ink:#111; --soft:#555; --line:#bdbdbd; --focus:#1a5fb4;
      --open:380ms;          /* しおりが開く */
      --fly:520ms;           /* 右上まで動く */
      --roll:240ms;          /* 数が入れかわる */
      --bar:0px;             /* ページの上に、ほかの帯がとまっている時は、その高さ */
      --bloom:linear(0, .34 14%, .82 32%, 1.08 50%, 1.05 66%, .99 84%, 1);
      color:var(--ink); background:#fff;
    }
    .uc-save .app{ position:relative; padding:20px 32px 32px; }
    .uc-save.us-root{ --bar:var(--topbar-h, 0px); }          /* この辞典の見本では、上の帯の下（せまい画面では、分類の列の下）にとめる */
    @media (max-width:1099px){ .uc-save.us-root{ --bar:calc(var(--topbar-h, 0px) + 57px); } }
    .uc-save header{ display:flex; flex-wrap:wrap; align-items:center; gap:16px; padding-bottom:12px; border-bottom:5px solid var(--ink); }
    .uc-save h3{ margin:0; font-size:36px; font-weight:900; line-height:1.2; letter-spacing:.04em; }
    .uc-save header p{ margin:10px 0 0; font-size:14px; }
    .uc-save .keep{ position:relative; margin-left:auto; }
    .uc-save button{ min-height:44px; border:0; border-radius:0; background:none; font-size:15px; font-weight:700; cursor:pointer; }
    .uc-save button:focus-visible{ outline:3px solid var(--focus); outline-offset:1px; }
    .uc-save .toggle{ display:flex; align-items:center; gap:8px; padding:0 0 0 8px; white-space:nowrap; }
    /* 数。古い数が上へ、新しい数が下から入る */
    .uc-save .num{ display:grid; place-items:center; min-width:32px; height:32px; padding:0 8px; overflow:hidden; background:var(--main); color:#fff; font-size:17px; line-height:32px; font-variant-numeric:tabular-nums; }
    .uc-save .num b{ grid-area:1 / 1; }
    .uc-save .num.none{ background:#fff; color:var(--ink); box-shadow:inset 0 0 0 2px var(--ink); }

    .uc-save .news{ display:grid; grid-template-columns:1.35fr 1fr; grid-template-rows:auto auto 1fr; gap:0 48px; background:linear-gradient(var(--line) 0 0) calc((100% - 48px) * .5745 + 24px) 20px / 1px 100% no-repeat; }   /* 段の間の、縦の線 */
    .uc-save article{ display:grid; align-content:space-between; gap:4px; padding:14px 0 8px; border-top:1px solid var(--line); }
    .uc-save article:last-child{ align-content:start; }
    .uc-save article:nth-child(-n+2){ border-top:0; }
    .uc-save article:first-child{ grid-row:1 / 4; align-content:start; padding-top:20px; }
    .uc-save h4{ margin:0; font-size:19px; font-weight:700; line-height:1.5; word-break:keep-all; overflow-wrap:anywhere; }   /* 折れるのは、読点と <wbr> の所だけ */
    .uc-save article:first-child h4{ font-size:36px; font-weight:900; line-height:1.35; }
    .uc-save article p{ margin:12px 0 8px; font-size:16px; line-height:1.9; }
    .uc-save footer{ position:relative; display:flex; align-items:center; justify-content:space-between; font-size:14px; color:var(--soft); }

    /* しおり。線の絵の上に、同じ形の色を重ね、まん中から丸く開く */
    .uc-save .mark{ display:flex; align-items:center; gap:8px; width:108px; padding:0 0 0 8px; color:var(--ink); white-space:nowrap; }
    .uc-save svg{ width:20px; height:24px; overflow:visible; }
    .uc-save svg path{ fill:none; stroke:currentColor; stroke-width:2; stroke-linejoin:round; }
    .uc-save svg .fill{ fill:var(--main); stroke:var(--main); clip-path:circle(0 at 50% 45%); transition:clip-path 160ms ease-in; }
    .uc-save .mark svg{ transform:rotate(0) scale(1); }
    .uc-save .on svg .fill{ clip-path:circle(90% at 50% 45%); transition:clip-path var(--open) cubic-bezier(.2, .7, .3, 1); }
    .uc-save .on.now svg{ animation:uc-save-bloom var(--open) var(--bloom); }     /* 少しねじれて閉じた所から、ほどけて開く */
    @keyframes uc-save-bloom{ from{ transform:rotate(-24deg) scale(.7); } }
    .uc-save .seed{ position:absolute; left:0; top:0; z-index:4; width:20px; height:24px; pointer-events:none; }
    .uc-save .seed path{ fill:var(--main); stroke:#fff; stroke-width:1.5; }     /* 字の上を通っても、形が見えるように */

    /* 押した所のすぐ下に出す、知らせ。下の記事にかぶせず、間をあけて入れる */
    .uc-save .say{ box-sizing:border-box; margin-bottom:8px; padding:12px 16px 4px; scroll-margin:80px 0 16px; border:2px solid var(--ink); background:#fff; font-size:15px; line-height:1.6; }
    .uc-save .say p{ margin:0; font-size:15px; line-height:1.6; word-break:keep-all; overflow-wrap:anywhere; }
    .uc-save .say button, .uc-save .later button{ min-width:44px; padding:0; text-align:left; text-decoration:underline; text-underline-offset:4px; white-space:nowrap; }
    .uc-save .say button + button{ margin-left:24px; }
    .uc-save .later .say{ grid-column:1 / -1; margin:0; padding:0; border:0; }   /* 一覧の中では、その行の下に入れる */
    .uc-save header .say{ flex:1 0 100%; grid-column:1 / -1; margin:0; }          /* 一覧を閉じた後は、見出しの中に入れる */
    .uc-save .later{ position:absolute; right:32px; top:85px; z-index:2; scroll-margin-top:80px; width:400px; padding:8px 20px; border:2px solid var(--ink); background:#fff; font-size:15px; }
    .uc-save .later ul{ margin:0; padding:0; list-style:none; }
    .uc-save .later li{ display:grid; grid-template-columns:1fr auto; align-items:center; gap:16px; padding:6px 0; line-height:1.5; }
    .uc-save .later li span{ word-break:auto-phrase; }
    .uc-save .later button{ text-align:right; }
    .uc-save .later li + li{ border-top:1px solid var(--line); }
    .uc-save .later .off span{ color:var(--soft); text-decoration:line-through; }
    .uc-save .later p{ margin:8px 0; font-size:15px; line-height:1.7; word-break:auto-phrase; }
    .uc-save .voice{ position:absolute; width:1px; height:1px; margin:0; overflow:hidden; clip-path:inset(50%); }
    .uc-save [hidden]{ display:none; }

    @container (max-width:680px){
      .uc-save .app{ padding:4px 16px 24px; }
      /* 下の記事を保存した時も数が見えるように、見出しを画面の上にとめる */
      .uc-save header{ position:sticky; top:var(--bar); z-index:3; }
      .uc-save :is(.mark, .say, .later){ scroll-margin-top:96px; }      /* とめた見出しに、かくれない */
      .uc-save header .say{ margin-top:8px; }
      .uc-save header{ display:grid; grid-template-columns:1fr auto; gap:0 12px; padding-top:8px; background:#fff; }
      .uc-save h3{ font-size:28px; }
      .uc-save header p{ grid-row:2; margin:0; font-size:13px; }
      .uc-save .keep{ grid-area:1 / 2 / 3 / 3; }
      .uc-save .later{ position:static; width:auto; margin-top:12px; padding:4px 14px; }   /* 記事にかぶせず、間をあけて入れる */
      .uc-save .news{ grid-template-columns:1fr; background:none; }
      .uc-save article:nth-child(2){ border-top:1px solid var(--line); }
      .uc-save article:first-child{ grid-row:auto; padding-top:16px; }
      .uc-save article:first-child h4{ font-size:25px; }
      .uc-save article p{ font-size:15px; line-height:1.8; }
    }
    @media (prefers-reduced-motion:reduce){
      .uc-save svg .fill, .uc-save .on svg .fill{ transition:none; }
      .uc-save .on.now svg{ animation:none; }
    }`,
  js:(root) => {
    const app = root.querySelector('.app'), toggle = root.querySelector('.toggle'), later = root.querySelector('.later');
    const num = root.querySelector('.num'), voice = root.querySelector('.voice');
    const calm = matchMedia('(prefers-reduced-motion:reduce)');
    const SHAPE = 'M3 2h14v19l-7-5-7 5z';
    const ms = (name) => parseFloat(getComputedStyle(root).getPropertyValue(name));
    // saved は、いま見せている形。sure は、相手に届いたと分かっている形。失敗したら、sure に戻す
    const saved = new Set(['library']), sure = new Set(saved), turn = {}, timers = new Set();
    const wait = (t) => new Promise((ok) => timers.add(setTimeout(ok, t)));
    const buttons = [...root.querySelectorAll('.mark')], idOf = (b) => b.closest('article').dataset.id;
    const title = (id) => root.querySelector(`[data-id=${id}] h4`).textContent;

    // ここを、本物の通信に替える（id は記事、on は保存か、外すか）。試す時は data-fail で次の1回が失敗し、data-guest でログイン前になる
    async function send(id, on){
      await wait(700);
      if (root.dataset.fail){ delete root.dataset.fail; throw new Error('fail'); }
    }

    buttons.forEach((b) => {
      b.innerHTML = `<svg viewBox="0 0 20 24" aria-hidden="true"><path d="${SHAPE}"/><path class="fill" d="${SHAPE}"/></svg><span></span>`;
      b.dataset.time = b.previousElementSibling.textContent;
      paint(b);
      b.addEventListener('click', () => press(idOf(b), b));
    });
    function paint(b, now = false){
      const on = saved.has(idOf(b));
      b.classList.toggle('on', on);
      b.classList.toggle('now', on && now);
      const words = on ? '保存ずみ' : 'あとで読む';           // 言葉で状態を伝えるので、aria-pressed は付けない
      b.querySelector('span').textContent = words;
      b.setAttribute('aria-label', `${words}：${title(idOf(b))}`);
      b.previousElementSibling.textContent = b.dataset.time;
    }
    // 右上の数が画面の外にある時は、「読むのに4分」の所に、入った先を4秒だけ書く
    function where(b){
      const z = num.getBoundingClientRect();
      if (num.contains(document.elementFromPoint(z.left + z.width / 2, z.top + z.height / 2))) return;
      b.previousElementSibling.textContent = `上の「あとで読む」に${saved.size}件`;
      wait(4000).then(() => { b.previousElementSibling.textContent = b.dataset.time; });
    }
    // 数を入れかえる。増えた時は下から、減った時は上から
    function count(){
      const old = num.querySelector('b:last-child'), n = saved.size, up = n > +old.textContent ? 1 : -1;
      if (n === +old.textContent) return;
      const b = document.createElement('b');
      b.textContent = n; num.append(b); num.classList.toggle('none', !n);
      if (calm.matches) return old.remove();
      const move = { duration:ms('--roll'), easing:'cubic-bezier(.3, .8, .3, 1)', fill:'both' };
      b.animate({ transform:[`translateY(${up * 32}px)`, 'none'] }, move);
      old.animate({ transform:['none', `translateY(${up * -32}px)`] }, move).finished.then(() => old.remove());
    }
    // 小さなしおりを、押した所から右上の数まで動かす
    async function fly(b){
      if (calm.matches) return;
      const o = app.getBoundingClientRect(), a = b.querySelector('svg').getBoundingClientRect(), z = num.getBoundingClientRect();
      const seed = document.createElement('div');
      seed.className = 'seed';
      seed.innerHTML = `<svg viewBox="0 0 20 24"><path d="${SHAPE}"/></svg>`;
      app.append(seed);
      const x0 = a.left - o.left, y0 = a.top - o.top, x1 = z.left - o.left + z.width / 2 - 10, y1 = z.top - o.top + 4;
      await seed.animate([
        { transform:`translate(${x0}px, ${y0}px)`, easing:'cubic-bezier(.4, 0, .7, .6)' },
        { transform:`translate(${x0 + (x1 - x0) * .3}px, ${y0 + (y1 - y0) * .55 - 12}px) scale(2)`, offset:.45, easing:'cubic-bezier(.3, .4, .3, 1)' },
        { transform:`translate(${x1}px, ${y1}px) scale(.8)` },
      ], { duration:ms('--fly') }).finished;
      seed.remove();
    }

    async function set(id, on, b){
      on ? saved.add(id) : saved.delete(id);
      buttons.filter((x) => idOf(x) === id).forEach((x) => paint(x, true));
      later.querySelectorAll('li').forEach(row);
      if (on && b){ await fly(b); if (saved.has(id)) where(b); }
      count();
    }
    // 記事のしおりも、一覧の「外す」「戻す」も、ここを通る
    async function press(id, b){
      const on = !saved.has(id);
      hush();
      if (root.dataset.guest) return askLogin(id, b, on);
      const me = turn[id] = (turn[id] || 0) + 1;            // 続けて替えた時は、最後の1回だけを見る
      set(id, on, b.matches('.mark') && b);
      voice.textContent = on ? `保存しました。あとで読むは${saved.size}件です` : `外しました。あとで読むは${saved.size}件です`;
      try{ await send(id, on); on ? sure.add(id) : sure.delete(id); }
      catch(e){
        if (me !== turn[id]) return;
        set(id, sure.has(id));
        const at = [b, later.querySelector(`[data-row=${id}] button`)].find((x) => x?.offsetParent) || toggle;      // 一覧を閉じた後に分かった時は、右上のすぐ下に、記事の名前つきで出す
        say(at, `${at === toggle ? `「${title(id)}」は、` : ''}${on ? '保存' : '外すことが'}できませんでした。通信を確かめて、${at === toggle ? '一覧から' : ''}もう一度押してください。`, [['閉じる', hush]]);
      }
    }

    function hush(){
      const s = root.querySelector('.say');
      if (!s) return;
      const inside = s.contains(document.activeElement);
      s.remove();
      if (inside) s.own.focus({ preventScroll:true });       // 使っていた知らせが消えるので、焦点を元のボタンへ戻す
    }
    function say(b, words, acts){                             // b は、もとになったボタン。そのすぐ下に出す
      hush();
      const s = document.createElement('div');
      s.className = 'say'; s.setAttribute('role', 'alert');
      s.innerHTML = '<p></p>'; s.firstChild.textContent = words;
      for (const [t, f] of acts){
        const x = document.createElement('button');
        x.type = 'button'; x.textContent = t;
        x.addEventListener('click', () => { f(x); if (!x.isConnected) b.focus({ preventScroll:true }); });
        s.append(x);
      }
      s.own = b; b === toggle ? b.closest('header').append(s) : (b.closest('footer') || b).after(s);
      const r = b.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) s.scrollIntoView({ block:'nearest', behavior:calm.matches ? 'instant' : 'smooth' });     // 押した所が見えているなら、知らせも見える所まで送る
    }
    function askLogin(id, b, on){
      say(b, on ? '保存するには、ログインが要ります。この記事は、おぼえておきます。' : '外すには、ログインが要ります。', [
        ['ログインする', async (x) => {
          x.textContent = 'ログインしています';
          await wait(900);
          if (!x.isConnected) return;                       // 待つ間にやめた時は、何もしない
          delete root.dataset.guest; hush();
          if (saved.has(id) !== on) press(id, b);           // 押した記事を、そのまま保存する
        }],
        ['やめる', hush],
      ]);
    }

    // 保存した一覧。外しても、閉じるまでは行を残し、すぐ戻せる
    function list(){
      const ids = [...saved];
      later.innerHTML = ids.length ? '<ul></ul>' : '<p>まだありません。記事のしおりを押すと、ここに入ります。</p>';
      ids.forEach((id) => {
        const li = document.createElement('li');
        li.innerHTML = '<span></span><button type="button"></button>';
        li.dataset.row = id; li.firstChild.textContent = title(id);
        li.lastChild.addEventListener('click', (e) => press(id, e.currentTarget));
        row(li); later.querySelector('ul').append(li);
      });
    }
    function row(li){
      const on = saved.has(li.dataset.row), b = li.querySelector('button');
      li.className = on ? '' : 'off';
      b.textContent = on ? '外す' : '戻す'; b.setAttribute('aria-label', `${title(li.dataset.row)}を${b.textContent}`);
    }
    function show(on){
      if (on) list();
      later.hidden = !on; toggle.setAttribute('aria-expanded', String(on));
      if (on) later.scrollIntoView({ block:'nearest' });     // 下の方で開いた時は、一覧が見える所まで戻る
    }
    toggle.addEventListener('click', () => { hush(); show(later.hidden); });
    root.addEventListener('click', (e) => { if (!e.composedPath().some((x) => x.matches?.('.keep, .later'))) show(false); });
    root.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      hush();
      if (!later.hidden){ show(false); toggle.focus({ preventScroll:true }); }
    });
    // 同じ所を0.5秒より早く押した2回目は、受けない。1回目で画面が変わり、別の物に当たることがあるため。焦点も動かさない
    const TWICE = 500;
    let hit = { t:-1e3 };                                     // 最後に押した時と所。push は、はじめの1回がボタンだった印
    root.addEventListener('mousedown', (e) => {
      const near = !hit.key && e.timeStamp - hit.t < TWICE && Math.hypot(e.clientX - hit.x, e.clientY - hit.y) < 8;
      hit = { t:e.timeStamp, x:e.clientX, y:e.clientY, push:near ? hit.push : !!e.target.closest('button, a, [role=option]') };
      hit.skip = near && hit.push;
      if (hit.skip) e.preventDefault();
    }, true);
    root.addEventListener('click', (e) => {
      if (!e.isTrusted) return;
      if (!e.detail) hit = { key:true, t:e.timeStamp, skip:!!hit.key && e.timeStamp - hit.t < TWICE };       // EnterかSpaceで押した時
      if (hit.skip){ e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    root.addEventListener('keydown', (e) => { if (hit.key && e.key !== 'Enter' && e.key !== ' ') hit = { t:-1e3 }; }, true);   // Tabなどで移った後は、別のボタンと見る
    return () => timers.forEach(clearTimeout);
  },
  states:[
    { t:'ふつう', note:'しおりを押すと保存、もう一度押すと外れます。' },
    { t:'保存した', do:async (u) => { await u.wait(300); u.click('[data-id=market] .mark'); await u.wait(900); } },
    { t:'保存した一覧', note:'「外す」を押しても、閉じるまでは行が残り、すぐ戻せます。', do:async (u) => { u.click('[data-id=market] .mark'); u.click('[data-id=inn] .mark'); await u.wait(900); u.click('.toggle'); u.click('.later li:nth-child(2) button'); await u.wait(400); } },
    { t:'一覧で外せなかった', note:'「外す」も同じ通信を通ります。失敗したら元に戻し、理由をその行の下に出します。', do:async (u) => { u.click('.toggle'); u.root.dataset.fail = 1; u.click('.later li button'); await u.wait(1000); } },
    { t:'一覧が空', do:async (u) => { u.click('[data-id=library] .mark'); await u.wait(300); u.click('.toggle'); await u.wait(200); } },
    { t:'ログインが要る', note:'ログインすると、押した記事をそのまま保存します。押し直さなくてすみます。', do:async (u) => { u.root.dataset.guest = 1; u.click('[data-id=market] .mark'); await u.wait(200); } },
    { t:'保存できなかった', note:'先に変えた色と数を元に戻し、理由を押した所の下に出します。下の記事にはかぶせません。', do:async (u) => { u.root.dataset.fail = 1; u.click('[data-id=market] .mark'); await u.wait(1300); } },
  ],
  from:[['motion-creatures/plant', '朝顔のつぼみがほどけて開く', 'ねじれて閉じた形から、ほどけながら中心を開く']],
  recipe:[['しおりが開く', '380ミリ秒。-24度・70%の大きさから、少し大きくなりすぎて戻る'], ['閉じる', '160ミリ秒'], ['右上まで動く', '520ミリ秒。はじめの45%で、2倍の大きさになりながらゆっくり持ち上がり、小さくなって数に入る'], ['数が入れかわる', '240ミリ秒。増えた時は下から、減った時は上から'], ['返事を待つ前に変える', '失敗した時は、色と数を元に戻す。一覧の「外す」「戻す」も同じ'], ['二度押し', '同じ所を0.5秒より早く押した2回目は、受けない'], ['せまい画面', '見出しを上にとめて、数をいつも見せる（この見本の中では、とめない）。数が見えない時は「上の「あとで読む」に2件」と4秒書く'], ['ボタンの幅', '言葉が変わっても108pxのまま'], ['色', '印 #8e1f4b／文字と線 #111']],
  reduce:'しおりの色と数を、動かさずにすぐ替えます。右上へ動く小さなしおりは出しません。',
  prompt:`町の新聞の記事一覧に、「あとで読む」のしおりボタンと、保存した数を付けてください。HTML・CSS・JavaScriptだけで作ります。白地に黒い太い見出し、上に太い線。色はしおりと数だけに使います（#8e1f4b）。
【押した時】返事を待たずに変える。しおりの中心から色が丸く開く（380ミリ秒。-24度ねじれた70%の大きさから、少し行きすぎて止まる）。同時に、小さなしおりが右上の「あとで読む」の数まで520ミリ秒で動き（途中で2倍に）、着いたら数が下から入れかわる（240ミリ秒）。文字は「あとで読む」から「保存ずみ」に替え、幅は変えない。
【失敗】色と数を元に戻し、「保存できませんでした。通信を確かめて、もう一度押してください。」を、押したボタンの下に、次の記事にかぶせず出す。0.5秒より早い2回目は受けず、続けて替えた時は、最後の1回だけを見る。
【ログインが要る時】押した記事をおぼえ、「ログインする」「やめる」を出す。ログインしたら、そのまま保存する。
【一覧】右上を押すと、保存した記事が開く。「外す」を押しても閉じるまで行を残し、「戻す」に替える。これも同じ通信を通し、失敗したら戻して、行の下に理由を出す（一覧を閉じた後なら、右上のすぐ下に、記事の名前つきで）。せまい画面では、見出しを上にとめて、数をいつも見せる。
【使いやすさ】読み上げ名は「保存ずみ：記事の見出し」。aria-pressed は付けない。数は role="status" で読み上げる。Escで閉じ、焦点を元のボタンへ戻す。
【中身】題は「くらし」、3月28日（日）。記事は4つ。
・「朝市の日曜開催、4月から月2回に」読むのに4分。いちばん大きく出し、「港の朝市は、いまの第2日曜に加えて、第4日曜にも開かれます。出店はおよそ60店の見込みで、車は小学校の校庭にも止められます。雨の日は、市場の中で開きます。」を付ける
・「図書館の返却ポスト、駅の改札横にも」2分。はじめから保存ずみで、数は1
・「空き家を直して小さな宿に　高校生が設計」6分
・「給食の米粉パン、月1回から3回へ」3分
0件の一覧は「まだありません。記事のしおりを押すと、ここに入ります。」、ログインの文は「保存するには、ログインが要ります。この記事は、おぼえておきます。」「外すには、ログインが要ります。」「ログインしています」。外せない時は「外すことができませんでした。通信を確かめて、もう一度押してください。」。
【動きを減らす設定】色と数をすぐ替え、飛ぶしおりは出さない。`,
});

IT.skel = US.item({
  cls:'uc-skel', name:'読み込み中の骨組み（スケルトン）', en:'Skeleton screen', tags:['読み込み中', '失敗', '一覧'],
  desc:'高速バスの空席を調べる画面です。<b>待っている間は、便の行と同じ大きさの灰色の帯を4行並べ、2秒に1回、そろってゆっくり明るくします。</b>帯は、本物の行の字を色に替えただけなので、読み込みが終わっても1pxもずれません。遅い時は、待つか、やめるかを選べるようにし、読み込めない時も同じ高さの中で知らせます。',
  html:`
    <div class="app">
      <header>
        <h3>東京から長野</h3>
        <p>3月　大人1人</p>
        <fieldset>
          <legend>乗る日</legend>
          <label><input type="radio" name="uc-skel-day" value="12"><span><b>12</b>金</span></label>
          <label><input type="radio" name="uc-skel-day" value="13" checked><span><b>13</b>土</span></label>
          <label><input type="radio" name="uc-skel-day" value="14"><span><b>14</b>日</span></label>
          <label><input type="radio" name="uc-skel-day" value="15"><span><b>15</b>月</span></label>
        </fieldset>
      </header>
      <div class="say"><p role="status"></p><button type="button" hidden>やめる</button></div>
      <ul class="runs"></ul>
      <div class="end" hidden>
        <h4 tabindex="-1"></h4><p></p><button type="button"></button>
        <svg class="coach" viewBox="0 0 330 112" aria-hidden="true">
          <path class="body" d="M4 98V42C5 22 15 10 34 10H314c8 0 12 4 12 12V98z"/>
          <path class="glass" d="M11 58V43C12 28 19 19 33 19H48V58zM56 19H318V58H56z"/>
          <g class="who"></g>
          <path class="post" d="M89 19V58M122 19V58M155 19V58M188 19V58M221 19V58M254 19V58M287 19V58"/>
          <path class="line" d="M4 66H326M24 66V98M50 66V98M118 74H232V90H118zM175 74V90"/><path class="lamp" d="M4 84h9v7H4z"/>
          <g class="wheel"><circle cx="84" cy="97" r="14"/><circle cx="268" cy="97" r="14"/></g>
        </svg>
      </div>
      <div class="pick"><p>乗る便を1つ選んでください</p><button type="button" disabled>次へ進む</button></div>
    </div>`,
  css:`
    .uc-skel{
      --main:#1b2a5c;        /* 会社の色 */
      --act:#1b2a5c; --bone:#c8cfde;   /* 押す所／骨組みの帯 */
      --ink:#161b2b; --soft:#586077; --line:#ccd1dd; --focus:#0b63ce;
      --row:68px;            /* 1行の高さ */
      --breath:2s;           /* 骨組みの、1回の息 */
      --late:200ms;          /* これより早く届いた時は、骨組みを出さない */
      color:var(--ink); background:#fff;
    }
    .uc-skel header{ display:grid; grid-template-columns:auto 1fr auto; align-items:center; gap:0 20px; padding:16px 32px; background:var(--main); color:#fff; }
    .uc-skel h3{ margin:0; font-size:26px; font-weight:700; line-height:1.4; }
    .uc-skel header p{ margin:6px 0 0; font-size:15px; }
    .uc-skel fieldset{ display:flex; gap:4px; min-width:0; margin:0; padding:0; border:0; }
    .uc-skel legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .uc-skel label{ position:relative; cursor:pointer; }
    .uc-skel input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .uc-skel label span{ display:flex; align-items:baseline; justify-content:center; gap:4px; min-width:68px; height:44px; border:1px solid #7c87ac; border-radius:3px; font-size:14px; line-height:42px; }
    .uc-skel label b{ font-size:19px; font-variant-numeric:tabular-nums; }
    .uc-skel :checked + span{ border-color:#fff; background:#fff; color:var(--main); font-weight:700; }
    .uc-skel :focus-visible + span{ outline:3px solid #ffd76b; outline-offset:2px; }

    .uc-skel .say{ display:flex; align-items:center; gap:16px; min-height:52px; padding:0 32px; font-size:15px; }
    .uc-skel .say p{ margin:0; line-height:1.5; word-break:auto-phrase; }
    .uc-skel .say button{ min-width:44px; min-height:44px; padding:0; border:0; background:none; color:var(--act); font-weight:700; text-decoration:underline; text-underline-offset:4px; white-space:nowrap; cursor:pointer; }
    .uc-skel button:focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }

    /* 場所は、いつも4行分とっておく */
    .uc-skel .runs{ min-height:calc(var(--row) * 4 + 1px); margin:0 32px; padding:0; border-top:1px solid var(--line); list-style:none; }
    .uc-skel .runs li{ display:grid; grid-template-columns:80px 1.1fr 1fr 80px 84px 128px; align-items:center; gap:0 16px; height:var(--row); border-bottom:1px solid var(--line); font-size:15px; font-variant-numeric:tabular-nums; }
    .uc-skel .from{ justify-self:start; font-size:24px; font-weight:700; line-height:1.3; }
    .uc-skel .runs span, .uc-skel .runs b{ justify-self:start; }
    .uc-skel .to, .uc-skel .bus{ color:var(--soft); font-size:14px; }
    .uc-skel .runs .yen{ justify-self:end; font-size:18px; white-space:nowrap; }
    .uc-skel .few{ font-weight:700; }
    .uc-skel .runs button{ justify-self:end; width:104px; min-height:44px; padding:0; border:2px solid var(--act); border-radius:3px; background:#fff; color:var(--act); font-size:15px; font-weight:700; cursor:pointer; }
    .uc-skel .runs button[aria-pressed=true]{ background:var(--act); color:#fff; }
    .uc-skel .runs button:disabled{ border-color:var(--line); color:var(--soft); cursor:default; }

    /* 骨組み。行のHTMLは同じまま、字を透明にして、帯の色だけを見せる。行の高さは変えず、上下を切って細く見せる */
    .uc-skel .wait{ animation:uc-skel-in 160ms var(--late) both; }
    .uc-skel .wait li{ animation:uc-skel-breath var(--breath) ease-in-out infinite; }   /* 4行とも同じ時に始めて、そろえる */
    .uc-skel .wait :is(b, span){ background:var(--bone); clip-path:inset(calc(50% - .58em) 0 round 3px); color:transparent; user-select:none; }
    .uc-skel .wait button:disabled{ border-color:transparent; background:var(--bone); color:transparent; }
    @keyframes uc-skel-in{ from{ opacity:0; } }
    @keyframes uc-skel-breath{ 50%{ opacity:.5; } }

    .uc-skel .end{ position:relative; min-height:calc(var(--row) * 4 + 1px); margin:0 32px; padding-top:40px; border-top:1px solid var(--line); }
    /* 余った所に止めておくバス。下の段の線が、道になる。満席の時は全部の窓に、次へ進む時は1つの窓に、人が見える */
    .uc-skel .coach{ position:absolute; right:0; bottom:0; display:block; width:330px; height:112px; }
    .uc-skel .coach .body{ fill:var(--main); }
    .uc-skel .coach .glass{ fill:#dfe5f3; }
    .uc-skel .coach :is(.line, .post){ fill:none; stroke:#7c87ac; stroke-width:2; }
    .uc-skel .coach .post{ stroke:var(--main); stroke-width:4; }
    .uc-skel .coach .lamp{ fill:#ffd76b; }
    .uc-skel .wheel{ fill:#fff; stroke:var(--ink); stroke-width:8; }
    .uc-skel .who path{ display:none; fill:#4b5a8c; }
    .uc-skel .end[data-who=all] .who path, .uc-skel .end[data-who=one] .who path:nth-child(3){ display:inline; }
    .uc-skel h4{ margin:0; font-size:22px; line-height:1.5; word-break:keep-all; overflow-wrap:anywhere; }
    .uc-skel .end h4{ scroll-margin-top:64px; }
    .uc-skel .end p{ margin:4px 0 20px; font-size:15px; word-break:auto-phrase; }
    .uc-skel h4:focus{ outline:0; }
    /* 選んだ便。日を替えても、ここと一覧の両方に残る */
    .uc-skel .pick{ display:flex; align-items:center; justify-content:space-between; gap:8px 16px; min-height:76px; padding:12px 32px; border-top:2px solid var(--main); }
    .uc-skel .pick p{ margin:0; font-size:15px; line-height:1.5; word-break:auto-phrase; }
    .uc-skel .pick b{ font-size:18px; }
    .uc-skel .pick button:disabled{ background:#e6e9f1; color:var(--soft); pointer-events:none; }
    .uc-skel :is(.end, .pick) button{ flex:none; min-height:48px; padding:0 24px; border:0; border-radius:3px; background:var(--act); color:#fff; font-size:16px; font-weight:700; cursor:pointer; }
    .uc-skel [hidden]{ display:none; }

    @container (max-width:760px){
      .uc-skel{ --row:104px; }
      .uc-skel .app{ --row:104px; }
      .uc-skel header{ grid-template-columns:1fr auto; gap:8px 12px; padding:12px 16px; }
      .uc-skel .say{ scroll-margin-top:120px; }                 /* 上に付いてくる帯があるページでも、かくれない */
      .uc-skel h3{ font-size:21px; }
      .uc-skel header p{ margin-top:4px; font-size:14px; }
      .uc-skel fieldset{ grid-column:1 / -1; }
      .uc-skel label{ flex:1; }
      .uc-skel label span{ min-width:0; }
      .uc-skel .say{ padding:0 16px; }
      .uc-skel .runs, .uc-skel .end{ margin:0 16px; }
      .uc-skel .end{ padding-bottom:128px; } .uc-skel .coach{ width:min(330px, 100%); height:auto; }
      .uc-skel .pick{ min-height:88px; padding:12px 16px; }
      .uc-skel .pick b{ display:block; }
      /* 1段目：出る時刻・残り・値段。2段目と3段目：着く時刻と会社、右に押す所 */
      .uc-skel .runs li{ grid-template-columns:auto 1fr 104px; grid-template-rows:32px 24px 24px; align-content:center; gap:0 12px; }
      .uc-skel .from{ grid-area:1 / 1; }
      .uc-skel .left{ grid-area:1 / 2; }
      .uc-skel .yen{ grid-area:1 / 3; }
      .uc-skel .to{ grid-area:2 / 1 / 3 / 3; }
      .uc-skel .bus{ grid-area:3 / 1 / 4 / 3; max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .uc-skel .runs button{ grid-area:2 / 3 / 4 / 4; }
    }
    @media (prefers-reduced-motion:reduce){
      .uc-skel .wait li{ animation:none; }
    }`,
  js:(root) => {
    const runs = root.querySelector('.runs'), end = root.querySelector('.end'), say = root.querySelector('.say p'), stop = root.querySelector('.say button');
    const days = [...root.querySelectorAll('input')], calm = matchMedia('(prefers-reduced-motion:reduce)');
    // 出る時刻、着く時刻、会社と座席、残り、値段
    const BUS = {
      12:[
        ['7:10', '10:52着　3時間42分', '北信バス　3列', 14, 4200],
        ['9:30', '13:15着　3時間45分', 'みすず観光　4列', 22, 3300],
        ['14:00', '17:40着　3時間40分', '北信バス　3列', 9, 4200],
        ['18:20', '22:05着　3時間45分', 'みすず観光　4列', 17, 3300],
      ],
      13:[
        ['7:10', '10:52着　3時間42分', '北信バス　3列', 3, 4800],
        ['8:40', '12:30着　3時間50分', 'みすず観光　4列', 11, 3900],
        ['13:05', '16:50着　3時間45分', '北信バス　3列', 0, 4800],
        ['17:30', '21:20着　3時間50分', 'みすず観光　4列', 8, 3900],
      ],
      14:[
        ['7:10', '10:52着　3時間42分', '北信バス　3列', 5, 4800],
        ['8:40', '12:30着　3時間50分', 'みすず観光　4列', 2, 3900],
        ['13:05', '16:50着　3時間45分', '北信バス　3列', 6, 4800],
        ['17:30', '21:20着　3時間50分', 'みすず観光　4列', 19, 3900],
      ],
      15:[
        ['7:10', '10:52着　3時間42分', '北信バス　3列', 0, 4200],
        ['9:30', '13:15着　3時間45分', 'みすず観光　4列', 0, 3300],
        ['14:00', '17:40着　3時間40分', '北信バス　3列', 0, 4200],
      ],
    };
    const NAME = { 12:'12日（金）', 13:'13日（土）', 14:'14日（日）', 15:'15日（月）' };
    // pick は選んだ便（日・時刻・会社と座席・値段）。日を替えても残す
    const next = root.querySelector('.pick button'), shown = root.querySelector('.pick p');
    let turn = 0, day = '13', arrive = 0, slow = 0, pick = null;
    const free = (d) => (BUS[d] || []).filter((x) => x[3]).length;
    const chosen = (from, bus) => !!pick && pick.day === day && pick.from === from && pick.bus === bus;      // 同じ時刻に、別の会社の便があってもよいように
    root.querySelector('.who').innerHTML = [72, 105, 138, 171, 204, 237, 270, 303].map((x) => `<path d="M${x} 25a7 7 0 0 1 0 14a7 7 0 0 1 0-14zM${x - 12} 58c0-11 5-16 12-16s12 5 12 16z"/>`).join('');

    // 1行のHTML。骨組みにも、本物にも、同じ物を使う
    const row = ([from, to, bus, left, yen], bone, on = !bone && chosen(from, bus)) => `<li><b class="from">${from}</b><span class="to">${to}</span><span class="bus">${bus}</span>` +
      `<span class="left${left < 5 ? ' few' : ''}">${left ? `残り${left}席` : '満席'}</span><b class="yen">${yen.toLocaleString()}円</b>` +
      `<button type="button" aria-pressed="${on}" aria-label="${from}発を選ぶ"${bone || !left ? ' disabled' : ''}>${on ? '選んだ便' : '選ぶ'}</button></li>`;

    // ここを、本物の通信に替える。list は便、near は空席のあるいちばん近い日。試す時は data-wait で待つ長さ、data-fail で次の1回の失敗を決める
    const ask = (d) => new Promise((ok, ng) => {
      arrive = setTimeout(() => {
        if (root.dataset.fail){ delete root.dataset.fail; ng(new Error('fail')); }
        else ok({ list:BUS[d], near:Object.keys(BUS).filter((x) => x !== d && free(x)).sort((a, b) => Math.abs(a - d) - Math.abs(b - d))[0] });
      }, +root.dataset.wait || 1500);
    });

    async function load(d){
      const me = ++turn;
      day = d;
      clearTimeout(arrive); clearTimeout(slow);
      runs.innerHTML = row(['00:00', '00:00着　3時間00分', '〇〇バス　3列', 10, 4000], true).repeat(4);
      runs.className = 'runs wait'; runs.setAttribute('aria-busy', 'true'); runs.inert = true;
      runs.hidden = false; end.hidden = true; stop.hidden = true; sum();
      say.textContent = `${NAME[d]}の空席を調べています`;
      slow = setTimeout(() => {
        say.textContent = '時間がかかっています。待つか、別の日も選べます';
        stop.hidden = false;
      }, +root.dataset.slow || 4000);
      let list, near;
      try{ ({ list, near } = await ask(d)); }
      catch(e){
        if (me === turn) finish('空席を読み込めませんでした', '通信を確かめて、もう一度調べてください。日と人数は、そのままです。', 'もう一度調べる', d, `${NAME[d]}の空席は、まだ分かりません`);
        return;
      }
      if (me !== turn) return;                               // 待っている間に別の日を選んだら、前の答えは捨てる
      const open = list.filter((x) => x[3]).length, short = `${NAME[d]}は${list.length}便。空席は${open}便です`;
      if (!open){
        const full = `${NAME[d]}は、${list.length}便とも満席です`, rel = { '-1':'前の日の', 1:'次の日の' }[near - d] || '';
        return near ? finish(full, `${rel}${NAME[near]}には、空席が${free(near)}便あります。`, `${NAME[near]}を見る`, near, short, 'all')
          : finish(full, 'ほかの日にも、空席がありません。取り消しが出ることがあります。', 'もう一度調べる', d, short, 'all');
      }
      settle();
      say.textContent = short;
      runs.innerHTML = list.map((x) => row(x)).join('');
      if (!calm.matches) [...runs.children].forEach((li, i) => li.animate({ opacity:[.2, 1] }, { duration:220, delay:Math.min(i, 8) * 50, fill:'backwards' }));
    }
    function settle(){
      clearTimeout(slow); clearTimeout(arrive);
      runs.className = 'runs'; runs.removeAttribute('aria-busy'); runs.inert = false;
      stop.hidden = true;
    }
    function finish(head, words, act, to, short, who = ''){    // who は、バスの窓に見せる人。all（満席）か one（自分だけ）
      const focused = who === 'one' || [stop, next].includes(document.activeElement);
      settle();
      runs.hidden = true; end.hidden = false; end.dataset.who = who; say.textContent = short;
      end.querySelector('h4').textContent = head;
      end.querySelector('p').textContent = words;
      const b = end.querySelector('button');
      b.textContent = act;
      b.onclick = () => {
        const r = days.find((x) => x.value === to);
        r.checked = true; r.focus({ preventScroll:true }); load(to);
        if (who !== 'one') say.parentNode.scrollIntoView({ block:'nearest', behavior:calm.matches ? 'instant' : 'smooth' });      // 日と便の数が、画面の外なら、そこまで送る
      };
      if (!focused) return;
      const h = end.querySelector('h4');                     // ボタンでなく見出しへ。続けて押したEnterで、次のボタンまで押さないように
      h.focus({ preventScroll:true });
      h.scrollIntoView({ block:'nearest', behavior:calm.matches ? 'instant' : 'smooth' });      // 下の「次へ進む」を押した時に、見出しが画面の上へかくれていれば、そこまで送る
    }

    // 選んだ便を下に出し、次へ進めるようにする
    function sum(){
      next.disabled = !pick;
      shown.innerHTML = pick ? '<span></span>　<b></b>' : '乗る便を1つ選んでください';
      if (pick){ shown.querySelector('span').textContent = `${NAME[pick.day]} ${pick.from}発`; shown.querySelector('b').textContent = pick.yen; }
    }
    next.addEventListener('click', () => {
      turn++;
      const { day:d, from, bus, yen } = pick;
      finish(`${from}発の便で進みます`, `${NAME[d]}　${bus}　${yen}。この次が、座席を選ぶ画面です。`, '便を選び直す', d, `${NAME[d]} ${from}発を選びました`, 'one');
      next.disabled = true;
    });

    days.forEach((r) => r.addEventListener('change', () => load(r.value)));
    stop.addEventListener('click', () => { turn++; finish('調べるのをやめました', '日を選び直すか、もう一度調べてください。', 'もう一度調べる', day, `${NAME[day]}の空席は、まだ分かりません`); });
    runs.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const li = b.closest('li'), at = (q) => li.querySelector(q).textContent;
      pick = chosen(at('.from'), at('.bus')) ? null : { day, from:at('.from'), bus:at('.bus'), yen:at('.yen') };
      for (const x of runs.children){
        const on = chosen(x.querySelector('.from').textContent, x.querySelector('.bus').textContent), y = x.querySelector('button');
        y.setAttribute('aria-pressed', String(on)); y.textContent = on ? '選んだ便' : '選ぶ';
      }
      say.textContent = pick ? `${NAME[day]} ${pick.from}発を選びました。${pick.yen}` : '選ぶのをやめました';
      sum();
    });
    load(day);
    // 同じ所を0.5秒より早く押した2回目は、受けない。1回目で画面が変わり、別の物に当たることがあるため。焦点も動かさない
    const TWICE = 500;
    let hit = { t:-1e3 };                                     // 最後に押した時と所。push は、はじめの1回がボタンだった印
    root.addEventListener('mousedown', (e) => {
      const near = !hit.key && e.timeStamp - hit.t < TWICE && Math.hypot(e.clientX - hit.x, e.clientY - hit.y) < 8;
      hit = { t:e.timeStamp, x:e.clientX, y:e.clientY, push:near ? hit.push : !!e.target.closest('button, a, [role=option]') };
      hit.skip = near && hit.push;
      if (hit.skip) e.preventDefault();
    }, true);
    root.addEventListener('click', (e) => {
      if (!e.isTrusted) return;
      if (!e.detail) hit = { key:true, t:e.timeStamp, skip:!!hit.key && e.timeStamp - hit.t < TWICE };       // EnterかSpaceで押した時
      if (hit.skip){ e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    root.addEventListener('keydown', (e) => { if (hit.key && e.key !== 'Enter' && e.key !== ' ') hit = { t:-1e3 }; }, true);   // Tabなどで移った後は、別のボタンと見る
    return () => { turn++; clearTimeout(arrive); clearTimeout(slow); };
  },
  states:[
    { t:'ふつう', note:'日を押すと、骨組みを見せてから、同じ場所に便が出ます。早く続けて押しても、最後に選んだ日だけが出ます。', do:async (u) => { await u.wait(2000); } },
    { t:'読み込み中', note:'骨組みの所で止めて見せています。日を替えると、また調べ直して、便が出ます。', do:async (u) => { u.root.dataset.wait = 600000; u.root.dataset.slow = 600000; u.set('[value="13"]', '13'); await u.wait(500); delete u.root.dataset.wait; delete u.root.dataset.slow; } },
    { t:'便を選んだ', note:'選んだ便は下にも出し、日を替えて戻っても残ります。ここから次へ進みます。', do:async (u) => { u.root.dataset.wait = 500; u.set('[value="13"]', '13'); await u.wait(900); u.click('.runs li:nth-child(2) button'); await u.wait(200); } },
    { t:'遅い時', note:'見本では4秒で出します。本物では、いつもの速さの2〜3倍を目安に決めます。', do:async (u) => { u.root.dataset.wait = 600000; u.root.dataset.slow = 900; u.set('[value="13"]', '13'); await u.wait(1100); delete u.root.dataset.wait; delete u.root.dataset.slow; } },
    { t:'読み込めない', do:async (u) => { u.root.dataset.fail = 1; u.root.dataset.wait = 700; u.set('[value="13"]', '13'); await u.wait(1000); } },
    { t:'満席', note:'行き止まりにせず、いちばん近い日へ進めるようにします。余った所のバスは、窓が全部うまっています。', do:async (u) => { u.root.dataset.wait = 500; u.click('[value="15"]'); await u.wait(900); } },
  ],
  from:[['motion-creatures/small', 'ばらばらの光がそろうホタル', '2秒に1回、みんなで同時に明るくなると、1つの物に見える']],
  recipe:[['骨組みの息', '2秒で1回。濃さは100%から50%まで'], ['そろえ方', '4行とも同じ時に始める。右へ流れる光は使わない'], ['骨組みを出すまで', '200ミリ秒。それより早く届いた時は、出さない'], ['本物が出る', '220ミリ秒。上の行から50ミリ秒ずつおくれる'], ['遅い時の知らせ', '見本では4秒'], ['高さ', '1行68px（せまい画面は104px）で、いつも4行分'], ['色', '会社の色 #1b2a5c／帯 #c8cfde'], ['選んだ便', '下の段（高さ76px）に出し、日を替えても残す'], ['二度押し', '同じ所を0.5秒より早く押した2回目は、受けない']],
  reduce:'骨組みは、明るさを変えずに止めて見せます。本物の行も、すぐに出します。',
  prompt:`高速バスの空席を調べる画面に、読み込み中の骨組み（スケルトン）を付けてください。HTML・CSS・JavaScriptだけで作ります。上に「東京から長野」と、乗る日を4つのラジオボタンで。下に便の一覧。
【骨組み】本物の行と同じHTMLを4行使い、文字を透明にして、灰色の帯の背景だけを見せる。別の形を作らないので、読み込みが終わっても高さがずれない。4行そろえて、2秒に1回、濃さを100%から50%まで変える。右へ流れる光は使わない。200ミリ秒より早く届いた時は、骨組みを出さない。
【できた時】同じ場所に、上の行から50ミリ秒ずつおくらせて220ミリ秒で出す。
【遅い時】4秒たったら「時間がかかっています。待つか、別の日も選べます」と出し、「やめる」を付ける。
【読み込めない・満席】同じ高さの中に、起きたことと、次にすることをボタンで出す。全便が満席の時は「15日（月）は、3便とも満席です」と書き、空席のあるいちばん近い日を、調べた結果からすすめる。余った所には、バスの絵を置く。
【選んだ便】下の段に日・時刻・値段と「次へ進む」を出す。日を替えて戻っても、選んだ便を残す。
【使いやすさ】待っている間は aria-busy と inert を付け、結果は role="status" で「4便。空席は3便です」と読み上げる。待っている間に別の日を選んだら、前の答えは捨てる。同じ所を0.5秒より早く押した2回目は受けない。
【中身】3月、大人1人。日は12（金）・13（土）・14（日）・15（月）で、はじめは13。
・北信バス 3列：7:10発10:52着。ほかに12・15日は14:00発17:40着、13・14日は13:05発16:50着。12・15日は4,200円、13・14日は4,800円
・みすず観光 4列：12・15日は9:30発13:15着、12日は18:20発22:05着、13・14日は8:40発12:30着と17:30発21:20着。12・15日は3,300円、13・14日は3,900円
・着く時刻の横に、かかる時間を「3時間42分」のように書く
・残りの席は早い便から、12日が14・22・9・17、13日が3・11・満席・8、14日が5・2・6・19、15日は3便とも満席
・一覧の上には「13日（土）の空席を調べています」「13日（土） 8:40発を選びました。3,900円」、下の段には「乗る便を1つ選んでください」。満席の時は「前の日の14日（日）には、空席が4便あります。」と「14日（日）を見る」。ほかの日も無ければ「ほかの日にも、空席がありません。取り消しが出ることがあります。」
・読み込めない時は「空席を読み込めませんでした」「通信を確かめて、もう一度調べてください。日と人数は、そのままです。」と「もう一度調べる」。やめた時は「調べるのをやめました」「日を選び直すか、もう一度調べてください。」
・進む時は「9:30発の便で進みます」「この次が、座席を選ぶ画面です。」と「便を選び直す」。せまい画面では、この見出しが見える所まで送る
【動きを減らす設定】明るさを変えずに止める。`,
});

IT.bar = US.item({
  cls:'uc-bar', name:'読むと縮む、上の帯（ヘッダー）', en:'Collapsing sticky header', tags:['ヘッダー', 'スクロール', '目次'],
  desc:'楽器店の読み物です。<b>読み進めると上の帯が半分の高さに縮み、本文を広く見せます。はっきり戻すと、また出ます。</b>指が少しぶれたくらいでは、出たり消えたりしません。縮んだ帯にも、いまの章と、読み終わるまでの分数と、目次が残ります。下の線は、読んだ割合です。',
  html:`
    <div class="app">
      <div class="page">
        <header>
          <p class="shop"><b>つぐみ楽器</b>お手入れの読み物</p>
          <button type="button" class="mark" aria-label="はじめに戻る"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 29C11 26 3 14 4 8 5 4 11 3 16 3s11 1 12 5c1 6-7 18-12 21z"/></svg></button>
          <div class="now">
            <button type="button" class="toc" aria-expanded="false" aria-controls="uc-bar-list"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg><span></span></button>
            <span class="left"></span>
          </div>
          <i class="line"></i>
          <nav id="uc-bar-list" aria-label="目次" hidden><p role="status"></p><ol></ol></nav>
        </header>
        <article>
          <h3>アコースティックギターの<wbr>弦を<wbr>張り替える</h3>
          <p>音がこもってきたり、弦がざらついてきたら、替えどきです。はじめての人でも、40分あればできます。最後の<a href="#tune">音を合わせる</a>まで、机の上で続けて作業します。</p>
          <svg class="figure" viewBox="0 0 720 230" role="img" aria-label="ギターの弦をとめる所。6本の弦が、丸いピンで1本ずつとめてある" preserveAspectRatio="xMinYMid slice">
            <rect width="720" height="230" fill="#c98f4e"/>
            <path d="M0 28H720M0 74H720M0 118H720M0 166H720M0 206H720" stroke="#bd8242" stroke-width="3"/>
            <circle cx="690" cy="115" r="150" fill="#6d3f1c"/><circle cx="690" cy="115" r="132" fill="#1d120b"/>
            <path d="M120 20c30-10 90-10 120 0v190c-30 10-90 10-120 0z" fill="#3a2114"/><rect x="214" y="24" width="8" height="182" rx="3" fill="#f3ead8"/>
            <g class="strings"></g>
          </svg>
          <section id="tools"><h4 tabindex="-1">用意する物</h4><p>新しい弦を1組、弦を切るニッパー、音を合わせるチューナー。弦を巻く小さなハンドルがあると、手が疲れません。机にはタオルを広げ、ギターの裏と机のへりが当たらないようにします。</p><p>弦の太さは、いま張ってある物と同じにしておくと、弾いた感じが変わりません。袋に書いてある数字を見くらべてください。</p></section>
          <section id="off"><h4 tabindex="-1">古い弦をはずす</h4><p>つまみを回して、弦がだらりとするまでゆるめます。張ったまま切ると、はねて手や顔に当たることがあるので、必ず先にゆるめてください。</p><p>ゆるんだら、弦のまん中を切ります。手前のピンは、ハンドルの切り欠きにはめて、まっすぐ上へ引くと抜けます。ペンチではさむと傷になります。</p></section>
          <section id="pin"><h4 tabindex="-1">ピンでとめる</h4><p>弦の、輪の付いた方を穴に入れ、ピンの溝を弦に合わせて差しこみます。差したら弦を軽く上へ引き、輪がギターの表板の裏に引っかかる手ごたえを確かめてください。</p><p>ピンが浮いてくる時は、輪が表板ではなく、ピンの先に乗っています。いちど抜いて、輪の近くの弦を少し曲げてからやり直します。</p></section>
          <section id="wind"><h4 tabindex="-1">弦を巻く</h4><p>つまみの穴に弦を通し、少したるませてから巻きはじめます。巻いた弦は、上から下へ、重ならないように並べます。</p><p>張りすぎると切れます。6本を少しずつ、同じくらいの強さまで順に上げていくと、ギターにかかる力がかたよりません。</p></section>
          <section id="tune"><h4 tabindex="-1">音を合わせる</h4><p>チューナーを見ながら、低い音から順に合わせます。新しい弦はのびるので、合わせても、すぐに下がります。弦を指で軽く持ち上げてなじませ、2回か3回くり返してください。</p><p>次の日にもう一度合わせると、落ち着きます。余った先は、つまみから少し残して切ります。</p></section>
          <p class="done">これで終わりです。切った弦は、紙に包んで捨ててください。</p>
        </article>
      </div>
    </div>`,
  css:`
    .uc-bar{
      --main:#e0a458;        /* あめ色。読んだ線と、いまの章だけ */
      --bar:#1b1b1b; --ink:#1f1c19; --soft:#5f5952;
      --row:48px;            /* 帯の1段。2段あり、縮むと1段になる */
      --snap:280ms;
      /* はじめはほとんど動かず、途中から一気に裏返る */
      --flip:linear(0, .02 10%, .07 20%, .2 30%, .62 44%, .86 56%, .96 70%, 1);
      color:var(--ink); background:#fff;
    }
    /* このままで、ふつうのページの上にとまる帯になる。ページの一部の枠の中で使う時だけ、いちばん外の div に box を足す（.us-root は、この辞典の見本の枠） */
    .uc-bar .page{ position:relative; }
    .uc-bar:is(.box, .us-root) .page{ height:500px; overflow-y:auto; overscroll-behavior:contain; }
    .uc-bar .page:focus-visible, .uc-bar a:focus-visible{ outline:3px solid #a86a1c; outline-offset:2px; }
    .uc-bar .page:focus-visible{ outline-offset:-4px; }

    .uc-bar header{ position:sticky; top:0; z-index:2; height:calc(var(--row) * 2); background:var(--bar); color:#fff; transition:transform var(--snap) var(--flip); }
    .uc-bar .shop{ display:flex; align-items:baseline; gap:16px; margin:0; padding:12px 24px 0 76px; font-size:14px; line-height:28px; color:#cfcac3; transition:opacity 140ms; }
    .uc-bar .shop b{ font-size:21px; color:#fff; letter-spacing:.06em; }
    .uc-bar .now{ display:flex; align-items:center; justify-content:space-between; gap:12px; height:var(--row); margin-top:8px; padding:0 24px; transition:padding-left 0s; }
    .uc-bar header button{ min-height:44px; border:0; background:none; color:inherit; cursor:pointer; }
    .uc-bar header button:focus-visible{ outline:3px solid var(--main); outline-offset:-3px; }
    .uc-bar .toc{ display:flex; align-items:center; gap:10px; min-width:0; margin-right:44px; padding:0 8px 0 4px; font-size:16px; font-weight:700; text-align:left; transition:transform var(--snap) var(--flip); }
    .uc-bar .toc span{ overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .uc-bar .toc svg{ flex:none; width:14px; height:14px; fill:none; stroke:var(--main); stroke-width:2; transition:transform 160ms; }
    .uc-bar .toc[aria-expanded=true] svg{ transform:rotate(180deg); }
    .uc-bar .left{ flex:none; font-size:14px; font-variant-numeric:tabular-nums; }
    .uc-bar .mark{ position:absolute; left:20px; top:4px; width:44px; padding:0; transition:transform var(--snap) var(--flip); }
    .uc-bar .mark svg{ display:block; width:32px; height:32px; margin:auto; fill:var(--main); transition:transform var(--snap) var(--flip); }
    .uc-bar .line{ position:absolute; inset:auto 0 0; height:3px; background:var(--main); transform:scaleX(var(--read, 0)); transform-origin:0 50%; }

    /* 縮んだ時。帯を1段ぶん上へ送り、店の印だけは、その場に残す */
    .uc-bar .small header{ transform:translateY(calc(var(--row) * -1)); }
    .uc-bar .small .shop{ opacity:0; }
    .uc-bar .small .mark{ transform:translateY(calc(var(--row) - 1px)); }
    .uc-bar .small .mark svg{ transform:scale(.75); }
    .uc-bar .small .toc{ transform:translateX(44px); }

    .uc-bar nav{ overflow-y:auto; overscroll-behavior:contain; position:absolute; left:16px; top:calc(100% + 4px); width:min(360px, 100cqw - 32px); padding:8px 0; background:#fff; color:var(--ink); border:2px solid var(--bar); }
    .uc-bar nav ol{ margin:0; padding:0; list-style:none; }
    .uc-bar nav p{ margin:0; padding:8px 16px 12px; font-size:15px; font-weight:700; line-height:1.6; word-break:auto-phrase; }
    .uc-bar nav p:empty{ display:none; }
    .uc-bar nav li button{ display:flex; justify-content:space-between; align-items:center; gap:16px; width:100%; padding:0 16px; font-size:16px; text-align:left; }
    .uc-bar nav li button:hover{ background:#f3eee6; }
    .uc-bar nav [aria-current]{ font-weight:700; box-shadow:inset 0 0 0 2px var(--main); }
    .uc-bar nav small{ font-size:13px; font-weight:400; color:var(--soft); }
    .uc-bar [hidden]{ display:none; }

    .uc-bar article{ max-width:680px; margin:0 auto; padding:32px 24px 40px; }
    .uc-bar h3{ margin:0 0 16px; font-size:32px; line-height:1.4; word-break:keep-all; overflow-wrap:anywhere; }
    .uc-bar article p{ margin:0 0 16px; font-size:16px; line-height:1.95; }
    .uc-bar a{ padding:12px 0; color:inherit; font-weight:700; text-decoration:underline; text-decoration-color:#a86a1c; text-decoration-thickness:2px; text-underline-offset:5px; }
    .uc-bar .figure{ display:block; width:100%; height:210px; margin:8px 0 32px; }
    .uc-bar h4{ margin:40px 0 8px; font-size:22px; line-height:1.5; scroll-margin-top:68px; }
    .uc-bar h4:focus{ outline:0; }
    .uc-bar .done{ padding-top:20px; border-top:1px solid #cfc8be; }

    @container (max-width:520px){
      .uc-bar .shop{ gap:10px; padding-left:64px; font-size:13px; }
      .uc-bar .shop b{ font-size:18px; }
      .uc-bar .now{ padding:0 16px; }
      .uc-bar .mark{ left:10px; }
      .uc-bar article{ padding:24px 16px 32px; }
      .uc-bar h3{ font-size:25px; }
      .uc-bar .figure{ height:150px; }
    }
    @media (prefers-reduced-motion:reduce){
      .uc-bar header, .uc-bar header *{ transition:none; }
    }`,
  js:(root) => {
    const app = root.querySelector('.app'), page = root.querySelector('.page'), toc = root.querySelector('.toc'), nav = root.querySelector('nav');
    const parts = [...root.querySelectorAll('section')], told = nav.querySelector('p');
    const DOWN = 56, UP = 28, MINUTES = 5;                    // 縮むまでに下へ動かす量、出るまでに戻す量、読むのにかかる分
    let last = 0, sum = 0, jump = 0, chosen = null;

    // 送っている物。枠（.box）が無ければページ全体、あればその枠
    const box = getComputedStyle(page).overflowY === 'auto', view = box ? page : document.scrollingElement, scroller = box ? page : window;
    const topOf = (e) => e.getBoundingClientRect().top - (box ? page.getBoundingClientRect().top : 0);      // 見えている所の上はしからの高さ
    if (box){ page.tabIndex = 0; page.setAttribute('role', 'region'); page.setAttribute('aria-label', '読み物'); }

    // 弦と、とめるピン
    root.querySelector('.strings').innerHTML = [0, 1, 2, 3, 4, 5].map((i) => {
      const y = 45 + i * 28, thick = 5 - i * .6, color = i < 4 ? '#e3b877' : '#eceae6';
      return `<path d="M168 ${y + 5}H720" stroke="#2a1a10" stroke-opacity=".35" stroke-width="${thick + 1}"/>
        <path d="M168 ${y}H720" stroke="${color}" stroke-width="${thick}"/>
        <circle cx="164" cy="${y}" r="9" fill="#f3ead8"/><circle cx="164" cy="${y}" r="3.5" fill="#1d120b"/>`;
    }).join('');

    const small = (on) => app.classList.toggle('small', on);
    const nameOf = (s) => s.querySelector('h4').textContent;
    const art = root.querySelector('article'), rest = () => topOf(art) + art.offsetHeight - view.clientHeight - 8;      // 読み終わりまで、あと何px送るか
    // いまの章。見出しが、画面の上から4割まで来たら替える（高い画面でも260pxまで）
    // 目次で選んだ章は、自分で送るまで、その名前のままにする。最後の章は短く、上まで来ないことがある
    const line = () => Math.min(260, Math.max(140, view.clientHeight * .4));
    const current = () => chosen || (rest() <= 0 && view.scrollTop > 16 ? parts.at(-1) : parts.findLast((s) => topOf(s.firstChild) <= line()));
    function draw(){
      const read = view.scrollTop > 0 ? Math.min(1, view.scrollTop / Math.max(1, view.scrollTop + rest())) : 0;
      const now = current(), left = Math.ceil(MINUTES * (1 - read));
      root.querySelector('header').style.setProperty('--read', read.toFixed(4));
      toc.querySelector('span').textContent = now ? nameOf(now) : '目次';
      toc.setAttribute('aria-label', now ? `目次。いまは「${nameOf(now)}」` : '目次');
      root.querySelector('.left').textContent = left ? `あと${left}分` : '読み終わり';
      nav.querySelectorAll('li button').forEach((b, i) => { if (parts[i] === now) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    }

    // 同じ向きに動いた量をためて、はっきり動かしたと分かってから変える
    function move(){
      const y = view.scrollTop, d = y - last;
      last = y;
      if (!jump && Math.abs(d) > 1) chosen = null;
      draw();
      if (jump) return;                                       // 目次で移っている間は、変えない（いちばん上から動き始める時も）
      if (y < 16){ sum = 0; return small(false); }             // いちばん上では、必ず出す
      sum = Math.sign(d) === Math.sign(sum) ? sum + d : d;
      if (sum > DOWN) small(true);
      if (sum < -UP) small(false);
    }
    scroller.addEventListener('scroll', move, { passive:true });

    function list(on, words = ''){
      told.textContent = words;
      nav.style.maxHeight = `${view.clientHeight - 112}px`;    // 章が多くて画面に入りきらない時は、目次の中を送る
      nav.hidden = !on; toc.setAttribute('aria-expanded', String(on));
    }
    function go(id){
      const s = parts.find((x) => x.id === id);
      if (!s){ list(true, 'その章は、いまはありません。下から選んでください。'); nav.querySelector('li button').focus({ preventScroll:true }); return; }
      list(false); small(true);
      clearTimeout(jump);
      jump = setTimeout(land, 1200); chosen = s;
      const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
      view.scrollTo({ top:view.scrollTop + topOf(s.querySelector('h4')) - 68, behavior:calm ? 'instant' : 'smooth' });
      s.querySelector('h4').focus({ preventScroll:true });
      draw();
    }
    function land(){ clearTimeout(jump); jump = 0; sum = 0; last = view.scrollTop; small(last >= 16); draw(); }
    const ended = () => { if (jump) land(); };
    scroller.addEventListener('scrollend', ended);

    parts.forEach((s) => {
      const li = document.createElement('li');
      li.innerHTML = '<button type="button"></button>';
      li.firstChild.textContent = nameOf(s);
      li.firstChild.addEventListener('click', () => go(s.id));
      nav.querySelector('ol').append(li);
    });
    toc.addEventListener('click', () => list(nav.hidden));
    root.querySelector('header').addEventListener('focusout', (e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) list(false); });
    root.querySelector('.mark').addEventListener('click', () => {
      list(false); clearTimeout(jump); jump = 0; chosen = null;
      view.scrollTo({ top:0, behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' });
    });
    root.querySelector('article').addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (a) e.preventDefault();
      if (jump) return;                                       // 目次を続けて押した2回目が、下にあった文中のリンクに当たらないように
      if (a) go(a.hash.slice(1)); else list(false);
    });
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !nav.hidden){ list(false); toc.focus({ preventScroll:true }); } });
    draw();
    // 同じ所を0.5秒より早く押した2回目は、受けない。1回目で画面が変わり、別の物に当たることがあるため。焦点も動かさない
    const TWICE = 500;
    let hit = { t:-1e3 };                                     // 最後に押した時と所。push は、はじめの1回がボタンだった印
    root.addEventListener('mousedown', (e) => {
      const near = !hit.key && e.timeStamp - hit.t < TWICE && Math.hypot(e.clientX - hit.x, e.clientY - hit.y) < 8;
      hit = { t:e.timeStamp, x:e.clientX, y:e.clientY, push:near ? hit.push : !!e.target.closest('button, a, [role=option]') };
      hit.skip = near && hit.push;
      if (hit.skip) e.preventDefault();
    }, true);
    root.addEventListener('click', (e) => {
      if (!e.isTrusted) return;
      if (!e.detail) hit = { key:true, t:e.timeStamp, skip:!!hit.key && e.timeStamp - hit.t < TWICE };       // EnterかSpaceで押した時
      if (hit.skip){ e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    root.addEventListener('keydown', (e) => { if (hit.key && e.key !== 'Enter' && e.key !== ' ') hit = { t:-1e3 }; }, true);   // Tabなどで移った後は、別のボタンと見る
    return () => { clearTimeout(jump); scroller.removeEventListener('scroll', move); scroller.removeEventListener('scrollend', ended); };
  },
  states:[
    { t:'はじめ', note:'中を下へ送ってください。56px動かした所で縮みます。見本は枠の中ですが、コピーするコードは、そのままページ全体の上にとまる帯になります。' },
    { t:'読み進めた', do:async (u) => { for (const y of [120, 280, 440, 560]){ u.scroll('.page', y); await u.wait(60); } await u.wait(400); } },
    { t:'指が少しぶれた', note:'20px戻しただけなので、まだ出しません。ここで出すと、文字を追う目のじゃまになります。', do:async (u) => { for (const y of [280, 560, 550, 540]){ u.scroll('.page', y); await u.wait(60); } await u.wait(400); } },
    { t:'はっきり戻した', do:async (u) => { for (const y of [280, 560, 530, 490]){ u.scroll('.page', y); await u.wait(60); } await u.wait(400); } },
    { t:'目次', note:'選ぶとその章へ移り、帯は縮んだままにして見出しをかくしません。', do:async (u) => { for (const y of [280, 560]){ u.scroll('.page', y); await u.wait(60); } await u.wait(350); u.click('.toc'); await u.wait(200); } },
    { t:'章が無い', note:'文中のリンクの先が消えていた時。目次を開いて、代わりに選べるようにします。', do:async (u) => { await u.wait(100); u.$('article a').setAttribute('href', '#capo'); u.click('article a'); await u.wait(300); } },
    { t:'読み終わり', do:async (u) => { for (const y of [400, 900, 5000]){ u.scroll('.page', y); await u.wait(60); } await u.wait(400); } },
  ],
  from:[['motion-creatures/plant', 'ハエトリソウの反りが裏返る', '小さな合図では動かず、はっきりした合図がたまったら、一気に裏返る']],
  recipe:[['縮むまで', '同じ向きに56px'], ['また出るまで', '戻す向きに28px。いちばん上では必ず出す'], ['縮む動き', '280ミリ秒。はじめの3割で2割だけ動き、そこから一気に進む'], ['帯の高さ', '96pxから48px。場所は変えずに、上へ48px送るだけ'], ['いまの章', '見出しが、画面の上から4割（260pxまで）に来たら替える'], ['二度押し', '同じ所を0.5秒より早く押した2回目は、受けない'], ['送る所', 'コードはページ全体。枠の中で使う時は、いちばん外に box を1つ足す'], ['読んだ線', '太さ3px。指の動きにそのまま付いてくる'], ['色', '帯 #1b1b1b／あめ色 #e0a458／文字 #1f1c19']],
  reduce:'帯は、動かさずにすぐ高さを替えます。読んだ線と、縮む・出るの決まりは同じです。',
  prompt:`楽器店の読み物のページに、読み進めると縮む上の帯（ヘッダー）を付けてください。HTML・CSS・JavaScriptだけで作ります。帯は黒、強い色はあめ色（#e0a458）だけにします。
【帯の中身】1段目に店の印と店の名前。2段目に、いまの章の名前（押すと目次が開く）と「あと3分」。章の名前は、見出しが画面の上から4割に来たら替える。いちばん下に、読んだ割合の細い線（3px）。
【縮む・出る】ページを送った量（window.scrollY）を見て、同じ向きに動いた量をためて決める。下へ56px動いたら1段目をかくし、上へ28px戻したら、また出す。それより小さいぶれでは変えない。いちばん上では必ず出す。
【動き】280ミリ秒。はじめはほとんど動かず、途中から一気に変わる。帯の高さは変えず、transformで上へ48px送る。店の印だけはその場に残し、75%の大きさにする。本文は、がたつかせない。
【目次】章を選ぶと、その見出しまで動き、見出しに焦点を移す。動いている間は、帯を縮めたままにし、いちばん上から動き始めても開かない。無い章へのリンクを押した時は、目次を開いて「その章は、いまはありません。下から選んでください。」と出す。
【使いやすさ】目次のボタンは aria-expanded、いまの章は aria-current。Escで閉じ、ボタンに焦点を戻す。Tabで外へ出た時も閉じる。押す所の高さは44px以上。
【中身】店は「つぐみ楽器」、横に「お手入れの読み物」。題は「アコースティックギターの弦を張り替える」。はじめに「音がこもってきたり、弦がざらついてきたら、替えどきです。はじめての人でも、40分あればできます。」と、6本の弦を丸いピンでとめた所の絵（SVG）。章は5つで、2段落ずつ書く。
・用意する物：新しい弦を1組、ニッパー、チューナー、弦を巻くハンドル、机にタオル
・古い弦をはずす：必ず先にゆるめてから、まん中を切る
・ピンでとめる：輪を、表板の裏に引っかける
・弦を巻く：上から下へ、重ならないように。6本を少しずつ
・音を合わせる：低い音から順に、2回か3回くり返す
終わりは「これで終わりです。切った弦は、紙に包んで捨ててください。」。全部で5分とし、終わりでは「読み終わり」と出す。
【動きを減らす設定】帯はすぐ替え、章へもすぐ移る。`,
});

IT.find = US.item({
  cls:'uc-find', name:'検索の候補（コンボボックス）', en:'Search suggestions combobox', tags:['検索', '入力', 'キーボード'],
  desc:'ホームセンターで、品物の売り場をさがします。<b>1文字足すたびに、合う品物だけが上へ集まり、合った所が太くなります。</b>同じ品物の行は消さずに動かすので、目で追えます。ひらがなでも、カタカナでも、別の呼び方でも見つかり、選ぶと通路の番号と、入口からの道が出ます。',
  html:`
    <div class="app">
      <form class="top" role="search">
        <label for="uc-find-q">売り場をさがす</label>
        <p class="where">1階の地図　通路は1番から16番</p>
        <div class="field">
          <input id="uc-find-q" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="例：ぼんど" role="combobox" aria-expanded="false" aria-controls="uc-find-list" aria-autocomplete="list">
          <button type="button" class="wipe" aria-label="入力を消す" hidden><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg></button>
          <div class="drop" hidden>
            <i class="busy" hidden></i>
            <div class="about"><p role="status"></p><button type="button"></button></div>
            <ul id="uc-find-list" role="listbox" aria-label="品物の候補"></ul>
          </div>
        </div>
      </form>
      <div class="under">
        <section class="answer" role="status"></section>
        <div class="floor" aria-hidden="true"><svg><path/><circle r="7"/></svg><span class="door">入口</span></div>
      </div>
    </div>`,
  css:`
    .uc-find{
      --main:#f26a1b;        /* 会社の色。上の面と、行き先の通路 */
      --ink:#161616; --soft:#5b5b5b; --line:#d6d6d6; --pick:#ffe6d6; --focus:#0a4fb0;
      --r:6px;
      --gather:220ms;        /* 合う品物が、上へ集まる */
      --route:460ms;         /* 入口からの道が、のびる */
      color:var(--ink); background:#fff;
    }

    /* 左に欄と答え、右に地図。候補は左の列に開くので、地図をかくさない */
    .uc-find .top, .uc-find .under{ display:grid; grid-template-columns:minmax(290px, 42%) minmax(0, 1fr); gap:4px 32px; }
    .uc-find .top{ align-items:end; margin:0; padding:20px 32px 24px; background:var(--main); }
    .uc-find label{ font-size:28px; font-weight:900; line-height:1.4; }
    .uc-find .where{ grid-area:2 / 2; margin:0; font-size:15px; font-weight:700; line-height:1.4; }
    .uc-find .field{ position:relative; grid-area:2 / 1; }
    .uc-find input{ box-sizing:border-box; width:100%; height:56px; padding:0 56px 0 16px; border:3px solid var(--ink); border-radius:var(--r); background:#fff; color:var(--ink); font-family:inherit; font-size:20px; font-weight:700; }
    .uc-find input::placeholder{ color:#6b6b6b; font-weight:400; }
    .uc-find input:focus-visible{ outline:3px solid #fff; outline-offset:0; }
    .uc-find button{ border:0; background:none; color:inherit; cursor:pointer; }
    .uc-find .wipe{ position:absolute; right:6px; top:6px; display:grid; place-items:center; width:44px; height:44px; padding:0; }
    .uc-find .wipe svg{ width:18px; height:18px; fill:none; stroke:currentColor; stroke-width:2.5; stroke-linecap:round; }
    .uc-find button:focus-visible{ outline:3px solid var(--focus); outline-offset:-3px; }

    .uc-find .drop{ box-sizing:border-box; position:absolute; inset:calc(100% + 4px) 0 auto; z-index:2; overflow:clip; border:3px solid var(--ink); border-radius:var(--r); background:#fff; }
    .uc-find .about{ display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0 16px; min-height:44px; padding:0 13px; font-size:14px; line-height:1.5; }
    .uc-find .about p{ margin:0; padding:8px 0; word-break:auto-phrase; }
    .uc-find .about button{ flex:none; min-width:44px; min-height:44px; padding:0; font-size:14px; font-weight:700; text-decoration:underline; text-underline-offset:4px; }
    .uc-find .busy{ position:absolute; left:0; top:0; width:30%; height:3px; background:var(--main); animation:uc-find-busy 1.2s ease-in-out infinite alternate; }
    @keyframes uc-find-busy{ to{ transform:translateX(233%); } }
    .uc-find ul{ margin:0; padding:0; list-style:none; }
    .uc-find li{ display:grid; grid-template-columns:1fr auto; align-items:center; gap:0 16px; min-height:48px; padding:4px 13px; border-top:1px solid var(--line); background:#fff; font-size:17px; line-height:1.35; word-break:keep-all; overflow-wrap:anywhere; cursor:pointer; }
    .uc-find li:hover{ background:#f4f4f4; }
    .uc-find li[aria-selected=true]{ background:var(--pick); box-shadow:inset 0 0 0 2px var(--ink); }
    .uc-find li b{ font-weight:900; text-decoration:underline 3px var(--main); text-underline-offset:4px; }
    .uc-find li small{ display:block; font-size:12px; color:var(--soft); }
    .uc-find li small b{ text-decoration-thickness:2px; text-underline-offset:2px; }
    .uc-find li em{ font-style:normal; font-size:15px; font-variant-numeric:tabular-nums; }

    .uc-find .under{ padding:28px 32px 32px; }
    .uc-find .answer p{ margin:0; font-size:16px; line-height:1.8; word-break:auto-phrase; }
    .uc-find .answer strong{ display:block; margin-bottom:12px; font-size:30px; font-weight:900; line-height:1.2; white-space:nowrap; }
    .uc-find .answer strong span{ font-size:84px; line-height:1; letter-spacing:-.03em; font-variant-numeric:tabular-nums; }
    .uc-find .answer .goods{ font-size:20px; font-weight:700; line-height:1.5; }

    .uc-find:has(.drop:not([hidden])) .answer{ visibility:hidden; }      /* 候補の下から、字が半分だけ見えないように */

    /* 店の地図。通路は8本ずつ、2列 */
    .uc-find .floor{ position:relative; display:grid; grid-template-columns:28px repeat(8, 1fr); grid-template-rows:112px 40px 112px 28px; gap:0 6px; }
    .uc-find .floor b{ display:grid; place-items:center; border:2px solid #b4b4b4; border-radius:3px; background:#f3f3f3; font-size:20px; font-variant-numeric:tabular-nums; }
    .uc-find .floor .here{ border-color:var(--ink); background:var(--main); font-size:26px; font-weight:900; }
    .uc-find .floor svg{ position:absolute; inset:0; width:100%; height:100%; }
    .uc-find .floor path{ fill:none; stroke:var(--ink); stroke-width:4; stroke-linejoin:round; }
    .uc-find .door{ grid-area:4 / 1 / 5 / 4; align-self:end; padding-left:28px; font-size:14px; font-weight:700; line-height:1.4; }
    .uc-find [hidden]{ display:none; }

    @container (max-width:640px){
      .uc-find .top{ grid-template-columns:minmax(0, 1fr); padding:12px 16px 16px; }
      .uc-find .where{ display:none; }
      .uc-find label{ font-size:22px; }
      .uc-find .under{ grid-template-columns:minmax(0, 1fr); gap:20px; padding:20px 16px 24px; }
      .uc-find .answer{ min-height:124px; }                 /* 選んだ後に、地図の場所がずれないように */
      .uc-find .answer strong{ margin-bottom:4px; font-size:22px; }
      .uc-find .answer strong span{ font-size:60px; }
      .uc-find .floor{ grid-template-columns:20px repeat(8, 1fr); grid-template-rows:84px 36px 84px 28px; gap:0 3px; }
      .uc-find .floor b{ font-size:15px; }
      .uc-find .floor .here{ font-size:18px; }
      .uc-find .door{ padding-left:22px; }
    }
    @media (prefers-reduced-motion:reduce){
      .uc-find .busy{ width:100%; animation:none; }
    }`,
  js:(root) => {
    const input = root.querySelector('input'), drop = root.querySelector('.drop'), list = root.querySelector('ul'), busy = root.querySelector('.busy');
    const about = root.querySelector('.about p'), act = root.querySelector('.about button'), wipe = root.querySelector('.wipe');
    const answer = root.querySelector('.answer'), floor = root.querySelector('.floor'), line = floor.querySelector('path'), dot = floor.querySelector('circle');
    const calm = matchMedia('(prefers-reduced-motion:reduce)');
    // 名前、読み（別の呼び方も）、通路、値段、棚に残っている数
    const GOODS = [
      ['木工用ボンド 50g', 'もっこうようぼんど のり せっちゃくざい', 12, 198, 48],
      ['すき間用ボンド 白', 'すきまようぼんど こーきんぐ', 12, 548, 15],
      ['瞬間接着剤 3本入り', 'しゅんかんせっちゃくざい ぼんど', 12, 398, 31],
      ['養生テープ 緑 50mm', 'ようじょうてーぷ', 11, 278, 120],
      ['両面テープ 強力', 'りょうめんてーぷ', 11, 498, 26],
      ['防水テープ 黒', 'ぼうすいてーぷ', 11, 698, 9],
      ['すべり止めテープ 階段用', 'すべりどめてーぷ', 5, 880, 14],
      ['プラスドライバー 2番', 'ぷらすどらいばー ねじまわし', 9, 680, 22],
      ['六角レンチ 9本組', 'ろっかくれんち', 9, 1280, 7],
      ['軍手 12組', 'ぐんて てぶくろ さぎょうようてぶくろ', 14, 598, 64],
      ['防草シート 1×10m', 'ぼうそうしーと ざっそう', 16, 1980, 11],
      ['蛇口用パッキン 13mm', 'じゃぐちようぱっきん みずもれ', 7, 128, 0],
      ['単3電池 20本', 'たんさんでんち', 3, 980, 85],
      ['突っぱり棒 75〜120cm', 'つっぱりぼう', 5, 780, 18],
    ].map(([name, yomi, aisle, yen, left], id) => ({ id, name, yomi, aisle, yen, left }));
    // ready は、いま出ている候補が、どの言葉の答えか。asked は、さがしている言葉。hurry は、答えを待つ間にEnterを押した印。done は、選び終えた品物の名前
    let past = [9, 10, 3], shown = [], at = -1, turn = 0, aisle = 0, wait = 0, slow = 0, ready = null, asked = null, hurry = false, done = null;
    const timers = new Set();

    // ひらがな・カタカナ、全角・半角、大文字・小文字をそろえる。「ﾄﾞ」は2文字で1つなので、1文字ずつでなく、全体をそろえてから比べる
    const flat = (s) => s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, (k) => String.fromCharCode(k.charCodeAt(0) - 96)).replace(/\s+/g, ' ').trim();
    const now = () => flat(input.value);
    // 空白で分けた言葉を、全部ふくむ品物だけ。前の方で合う物ほど、上に出す
    function search(q){
      const rank = (g, k) => { const n = flat(g.name), y = g.yomi; return n.startsWith(k) || y.startsWith(k) ? 0 : n.includes(k) || y.includes(` ${k}`) ? 1 : y.includes(k) || n.replaceAll(' ', '').includes(k) ? 2 : 99; };
      return GOODS.map((g) => [q.split(' ').reduce((sum, k) => sum + rank(g, k), 0), g]).filter(([r]) => r < 99).sort((a, b) => a[0] - b[0]).map(([, g]) => g).slice(0, 6);
    }
    const cut = (s) => [...s].length > 12 ? `${[...s].slice(0, 10).join('')}…` : s;       // 長い言葉は、はじめの10字だけ書く
    // 見つからない時に、1〜2文字ちがいの品物をさがす
    function near(q){
      if (q.length < 2) return [];
      const best = (g) => {
        let min = Infinity;                                   // 読みより長い言葉には、近い名前が無い
        for (let i = 0; i + q.length <= g.yomi.length; i++) min = Math.min(min, gap(q, g.yomi.slice(i, i + q.length)));
        return min;
      };
      return GOODS.map((g) => [best(g), g]).filter(([n]) => n <= Math.max(1, q.length / 4))
        .sort((a, b) => a[0] - b[0]).map(([, g]) => g).slice(0, 3);
    }
    // 2つの言葉が、何文字ちがうか（足す・消す・替えるを1回ずつ数える）
    function gap(a, b){
      let row = [...Array(b.length + 1).keys()];
      for (let i = 1; i <= a.length; i++){
        const next = [i];
        for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
        row = next;
      }
      return row.at(-1);
    }
    // ここを、本物の通信に替える。試す時は data-wait で待つ長さ、data-fail で次の1回の失敗を決める
    const ask = (q) => new Promise((ok, ng) => timers.add(setTimeout(() => {
      if (root.dataset.fail){ delete root.dataset.fail; ng(new Error('fail')); } else ok(search(q));
    }, +root.dataset.wait || 180)));

    async function look(){
      const q = now(), me = ++turn;
      clearTimeout(wait); clearTimeout(slow); busy.hidden = true; wipe.hidden = !input.value; asked = q;
      if (!q && past.length) return draw(past.map((i) => GOODS[i]), '', '前にさがした物', ['消す', () => { past = []; look(); input.focus(); }]);
      if (!q) return draw([0, 3, 12].map((i) => GOODS[i]), '', 'よくさがされる物');
      slow = setTimeout(() => { busy.hidden = false; about.textContent = 'さがしています'; act.hidden = true; open(true); }, 300);   // 早く届く時は、何も出さない
      let found;
      try{ found = await ask(q); }
      catch(e){
        if (me === turn){ clearTimeout(slow); busy.hidden = true; asked = null; hurry = false; draw([], '', 'つながりませんでした。電波を確かめてください。', ['もう一度さがす', () => { input.focus(); look(); }]); }
        return;
      }
      if (me !== turn) return;                                // 先に書いた言葉の答えが、後から届いても捨てる
      clearTimeout(slow); busy.hidden = true;
      if (hurry && found.length === 1) return choose(found[0]);  // 候補が出る前にEnterを押していて、1件だけなら、そのまま選ぶ
      hurry = false;
      if (found.length) return draw(found, q, `${found.length}件`);
      const like = near(q.replaceAll(' ', ''));
      draw(like, '', `「${cut(input.value.trim())}」は見つかりません。${like.length ? '近い名前はこちらです。' : '「ねじまわし」のような、別の呼び方でもさがせます。'}`);
    }

    // 合った所を太くする。読みだけが合った言葉は、合った読みを下に添える
    function words(g, q){
      const keys = q.split(' ').filter(Boolean), left = keys.filter((k) => !flat(g.name).includes(k));
      const box = bold('span', g.name, keys), read = g.yomi.split(' ').filter((w) => left.some((k) => w.includes(k)));
      if (read.length) box.append(bold('small', read.join('・'), left));
      return box;
    }
    function bold(tag, text, keys){
      const out = document.createElement(tag), t = flat(text), on = Array(text.length).fill(false);
      for (const k of keys){ const i = t.indexOf(k); if (i >= 0) on.fill(true, i, i + k.length); }
      for (let i = 0, j; i < text.length; i = j){
        for (j = i + 1; j < text.length && on[j] === on[i];) j++;
        out.append(on[i] ? Object.assign(document.createElement('b'), { textContent:text.slice(i, j) }) : text.slice(i, j));
      }
      return out;
    }
    function draw(goods, q, head, button){
      const old = new Map([...list.children].map((li) => [+li.dataset.id, li])), was = new Map([...old].map(([id, li]) => [id, li.getBoundingClientRect().top]));
      const moving = !drop.hidden && !calm.matches, tall = drop.offsetHeight;
      about.textContent = head;
      act.hidden = !button; if (button){ act.textContent = button[0]; act.onclick = button[1]; }
      shown = goods; ready = q || null; at = -1; input.removeAttribute('aria-activedescendant');
      list.replaceChildren(...goods.map((g) => {
        const li = old.get(g.id) || Object.assign(document.createElement('li'), { id:`uc-find-o${g.id}` });
        li.dataset.id = g.id; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', 'false');
        const em = document.createElement('em'); em.textContent = `${g.aisle}番通路`;
        li.replaceChildren(words(g, q), em);
        return li;
      }));
      open(true);
      if (!moving) return;
      const ms = parseFloat(getComputedStyle(root).getPropertyValue('--gather'));
      drop.getAnimations().forEach((a) => a.cancel());
      if (drop.offsetHeight < tall) drop.animate({ height:[`${tall}px`, `${drop.offsetHeight}px`] }, { duration:ms, easing:'cubic-bezier(.2, .8, .2, 1)' });      // 枠も一緒に縮める。先に縮むと、上がってくる行が見えない
      for (const li of list.children){
        const d = was.get(+li.dataset.id) - li.getBoundingClientRect().top;
        li.getAnimations().forEach((a) => a.cancel());
        if (d) li.animate({ transform:[`translateY(${d}px)`, 'none'], zIndex:[1, 1] }, { duration:ms, easing:'cubic-bezier(.2, .8, .2, 1)' });
        else if (Number.isNaN(d)) li.animate({ opacity:[0, 1] }, { duration:140 });
      }
    }
    function open(on){ if (!on) asked = null; drop.hidden = !on; input.setAttribute('aria-expanded', String(on && !!list.children.length)); }
    function point(n){
      at = n;
      [...list.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === at)));
      if (at < 0) input.removeAttribute('aria-activedescendant'); else input.setAttribute('aria-activedescendant', list.children[at].id);
    }

    function choose(g){
      turn++; clearTimeout(wait); clearTimeout(slow); busy.hidden = true; hurry = false;
      input.value = g.name; done = now(); wipe.hidden = false; open(false); point(-1);
      past = [g.id, ...past.filter((i) => i !== g.id)].slice(0, 3);
      answer.innerHTML = '<strong><span></span>番通路</strong><p class="goods"></p><p></p>';
      answer.querySelector('span').textContent = g.aisle;
      answer.querySelector('.goods').textContent = g.name;
      answer.lastChild.textContent = g.left ? `${g.yen.toLocaleString()}円　棚に${g.left}個` : `${g.yen.toLocaleString()}円　いまは品切れです。3月20日（土）に入ります。`;
      aisle = g.aisle; route(true);
      if (matchMedia('(pointer:coarse)').matches) input.blur();      // 指で使う端末では、鍵盤をしまって、下の道を見せる
    }
    // 入口から、行き先の通路の口まで
    function route(grow){
      floor.querySelectorAll('b').forEach((b, i) => b.classList.toggle('here', i + 1 === aisle));
      const b = floor.querySelector('.here');
      line.style.display = dot.style.display = b ? '' : 'none';
      if (!b) return;
      const first = floor.querySelector('b'), mid = (first.offsetTop + first.offsetHeight + floor.querySelectorAll('b')[8].offsetTop) / 2, x = b.offsetLeft + b.offsetWidth / 2;
      line.setAttribute('d', `M12 ${floor.clientHeight - 4}V${mid}H${x}`);
      dot.setAttribute('cx', x); dot.setAttribute('cy', mid);
      if (!grow || calm.matches) return;
      const long = line.getTotalLength(), ms = parseFloat(getComputedStyle(root).getPropertyValue('--route'));
      line.animate({ strokeDasharray:[`${long} ${long}`, `${long} ${long}`], strokeDashoffset:[long, 0] }, { duration:ms, easing:'cubic-bezier(.3, .1, .2, 1)' });
      dot.animate({ opacity:[0, 0, 1] }, { duration:ms });
    }

    for (let i = 0; i < 16; i++){
      const b = document.createElement('b');
      b.textContent = i + 1; b.style.gridArea = `${i < 8 ? 1 : 3} / ${i % 8 + 2}`;
      floor.append(b);
    }
    answer.innerHTML = '<p>品物の名前を入れると、通路の番号と、棚に残っている数が分かります。</p>';

    input.addEventListener('input', () => { wipe.hidden = !input.value; hurry = false; point(-1); clearTimeout(wait); wait = setTimeout(look, input.value ? 100 : 0); });
    input.addEventListener('focus', () => { if (drop.hidden && !input.value) look(); });
    input.addEventListener('click', () => { if (drop.hidden) look(); });
    input.addEventListener('keydown', (e) => {
      if (e.isComposing || e.keyCode === 229) return;         // 漢字に変えている間のEnterや矢印は、じゃましない
      const n = shown.length;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){
        e.preventDefault();
        if (drop.hidden) look();
        else if (n) point(e.key === 'ArrowDown' ? (at + 1) % n : (at < 1 ? n : at) - 1);
      }
      if (e.key === 'Escape'){ if (!drop.hidden){ e.preventDefault(); turn++; clearTimeout(slow); open(false); point(-1); } else if (input.value){ input.value = ''; look(); } }
    });
    // Enter。矢印で選んだ物か、いま書いてある言葉の候補の1番目だけを選ぶ。前の言葉の候補や、近い名前は、かってに選ばない
    root.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = now(), on = !drop.hidden;
      if (on && at >= 0) return choose(shown[at]);
      if (on && q && ready === q) return choose(shown[0]);
      if (!q) return look();
      if (!on && q === done) return;                          // 選び終えた後のEnterでは、答えをかくさない
      hurry = true;
      if (asked !== q) look();
    });
    drop.addEventListener('mousedown', (e) => e.preventDefault());          // 候補を押しても、入力欄から焦点を外さない
    list.addEventListener('click', (e) => { const li = e.target.closest('li'); if (li) choose(GOODS[li.dataset.id]); });
    wipe.addEventListener('click', () => { input.value = ''; input.focus(); look(); });
    root.querySelector('.field').addEventListener('focusout', (e) => { if (!e.currentTarget.contains(e.relatedTarget)){ turn++; clearTimeout(slow); open(false); } });
    const fit = new ResizeObserver(() => route(false));
    fit.observe(floor);
    // 同じ所を0.5秒より早く押した2回目は、受けない。1回目で画面が変わり、別の物に当たることがあるため。焦点も動かさない
    const TWICE = 500;
    let hit = { t:-1e3 };                                     // 最後に押した時と所。push は、はじめの1回がボタンだった印
    root.addEventListener('mousedown', (e) => {
      const near = !hit.key && e.timeStamp - hit.t < TWICE && Math.hypot(e.clientX - hit.x, e.clientY - hit.y) < 8;
      hit = { t:e.timeStamp, x:e.clientX, y:e.clientY, push:near ? hit.push : !!e.target.closest('button, a, [role=option]') };
      hit.skip = near && hit.push;
      if (hit.skip) e.preventDefault();
    }, true);
    root.addEventListener('click', (e) => {
      if (!e.isTrusted) return;
      if (!e.detail) hit = { key:true, t:e.timeStamp, skip:!!hit.key && e.timeStamp - hit.t < TWICE };       // EnterかSpaceで押した時
      if (hit.skip){ e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    root.addEventListener('keydown', (e) => { if (hit.key && e.key !== 'Enter' && e.key !== ' ') hit = { t:-1e3 }; }, true);   // Tabなどで移った後は、別のボタンと見る
    return () => { fit.disconnect(); clearTimeout(wait); clearTimeout(slow); timers.forEach(clearTimeout); };
  },
  states:[
    { t:'ふつう', note:'欄を押して、「ぼんど」や「てーぷ」と書いてください。' },
    { t:'前にさがした物', note:'欄を押しただけで、前にさがした物が出ます。右の「消す」で、まとめて消せます。', do:async (u) => { u.focus('input'); await u.wait(200); } },
    { t:'書いている途中', note:'「てーぷ」と書いた所。カタカナの品物も見つかります。上下の矢印とEnterでも選べます。', do:async (u) => { u.focus('input'); await u.type('input', 'てーぷ', 90); await u.wait(450); u.key('input', 'ArrowDown'); u.key('input', 'ArrowDown'); await u.wait(50); } },
    { t:'さがしている', note:'0.3秒より長くかかる時だけ、上に線を出します。前の候補は消さずに残します。', do:async (u) => { u.focus('input'); u.set('input', 'ぼん'); await u.wait(500); u.root.dataset.wait = 600000; u.set('input', 'ぼんど'); await u.wait(700); delete u.root.dataset.wait; } },
    { t:'選んだ', do:async (u) => { u.focus('input'); u.set('input', 'ぼんど'); await u.wait(450); u.click('li:first-child'); await u.wait(700); } },
    { t:'見つからない', note:'「ぼんと」と書きまちがえた所。1〜2文字ちがいの品物を出します。', do:async (u) => { u.focus('input'); u.set('input', 'ぼんと'); await u.wait(500); } },
    { t:'2つの言葉', note:'空白で分けると、両方をふくむ品物だけになります。半角カナの「ﾃｰﾌﾟ」でも見つかります。', do:async (u) => { u.focus('input'); u.set('input', 'ﾃｰﾌﾟ 緑'); await u.wait(500); } },
    { t:'つながらない', note:'書いた言葉は、そのまま残します。', do:async (u) => { u.focus('input'); u.root.dataset.fail = 1; u.set('input', 'ぐんて'); await u.wait(500); } },
  ],
  from:[['motion-creatures/ui', '合う色が中心へ集まる糸の見本帳', '条件を変えるたびに、合う物だけが、見る所へ集まってくる']],
  recipe:[['合う品物が集まる', '220ミリ秒、cubic-bezier(.2, .8, .2, 1)。残る行だけを動かす'], ['新しく出る行', '140ミリ秒で、うすい所から'], ['さがし始めるまで', '書き終えてから100ミリ秒'], ['「さがしています」を出すまで', '300ミリ秒'], ['入口からの道', '460ミリ秒でのびる'], ['候補の数', '6件まで。1行48px'], ['近い名前', '1〜2文字ちがいまで。品物の読みより長い言葉には出さない'], ['二度押し', '同じ所を0.5秒より早く押した2回目は、受けない'], ['Enterで選ぶ物', '矢印で選んだ物か、いま書いてある言葉の候補の1番目。候補が出る前に押した時は、1件だけなら選び、2件からは候補を出す'], ['色', 'オレンジ #f26a1b／文字と線 #161616']],
  reduce:'候補は動かさずに並べ替え、道もすぐに出します。さがしている線は、動かさずに上いっぱいに出します。',
  prompt:`ホームセンターの売り場をさがす検索欄に、候補の一覧（コンボボックス）を付けてください。HTML・CSS・JavaScriptだけで作ります。上はオレンジ（#f26a1b）の面に黒い字。その下は、左に答え、右に通路16本の店の地図。候補は左の列に開き、地図をかくしません。
【候補】書き終えて100ミリ秒でさがし、6件まで出す。行には品物と通路の番号。合った所を太字と下線で示し、読みだけが合えば、読みを添える。ひらがなとカタカナ、全角と半角は、文字列全体をNFKCでそろえて比べる（半角カナの「ﾎﾞﾝﾄﾞ」も）。「ねじまわし」のような別の呼び方でも見つける。空白で分けた言葉は、全部をふくむ品物だけ出す。
【動き】同じ品物の行は作り直さず、新しい場所まで220ミリ秒で動かす。一覧の枠も、同じ速さで縮める。新しい行は140ミリ秒で出す。
【選んだ後】通路の番号を大きく、値段と残りの数、入口からの道（460ミリ秒でのびる線）を出す。指で使う端末では、鍵盤をしまって道を見せる。
【そのほかの状態】何も書いていない時は、前にさがした3件と「消す」。300ミリ秒より長い時だけ「さがしています」と細い線。0件の時は「「〇〇」は見つかりません。近い名前はこちらです。」と、1〜2文字ちがいの品物（読みより長い言葉には出さない）。つながらない時は「つながりませんでした。電波を確かめてください。」と「もう一度さがす」。後から届いた古い答えは捨てる。
【使いやすさ】role="combobox" と listbox、aria-activedescendant を使う。上下の矢印・Enter・Escで動かす。Enterは、いま書いてある言葉の候補が出ている時だけ選び、前の言葉の候補なら、さがし直す。漢字の変換中のEnterでは選ばない。
【中身】名前（別の呼び方）・通路・値段・残り。
木工用ボンド 50g（のり）12番198円48個、すき間用ボンド 白（コーキング）12番548円15、瞬間接着剤 3本入り（ボンド）12番398円31、養生テープ 緑 50mm 11番278円120、両面テープ 強力 11番498円26、防水テープ 黒 11番698円9、すべり止めテープ 階段用 5番880円14、プラスドライバー 2番（ねじまわし）9番680円22、六角レンチ 9本組 9番1,280円7、軍手 12組（手袋）14番598円64、防草シート 1×10m（雑草）16番1,980円11、蛇口用パッキン 13mm（水もれ）7番128円0、単3電池 20本 3番980円85、突っぱり棒 75〜120cm 5番780円18。
前にさがした物は、軍手・防草シート・養生テープ。消した後は「よくさがされる物」として、木工用ボンド・養生テープ・単3電池を出す。近い名前も無い時は「「ねじまわし」のような、別の呼び方でもさがせます。」。題は「売り場をさがす」「1階の地図　通路は1番から16番」、欄の例は「例：ぼんど」。答えの所には、はじめ「品物の名前を入れると、通路の番号と、棚に残っている数が分かります。」と書く。0個は「いまは品切れです。3月20日（土）に入ります。」。
【動きを減らす設定】並べ替えも道も、すぐに出す。`,
});

TABS.push(US.tab({
  intro:'どのサイトやアプリにもある部品に、生き物の動きを1つずつ移しました。上のボタンで<b>途中・失敗・空などの状態</b>を見比べ、コードはそのまま1つのファイルとして使えます。',
  sections:[
    { title:'返事をすぐ返す', items:[IT.toast, IT.chat, IT.save] },
    { title:'書く人をじゃましない', items:[IT.form, IT.tags, IT.find] },
    { title:'待つ間も、場所を動かさない', items:[IT.skel, IT.filter] },
    { title:'画面の場所をゆずる', items:[IT.sheet, IT.bar] },
  ],
}));

const APG = 'https://www.w3.org/WAI/ARIA/apg/patterns/';
VD.annotate(TABS, {
  'あとで読むボタンと、保存した数':{ source:[['Button Pattern（W3C）：言葉が変わるボタンには aria-pressed を付けない', `${APG}button/`]], checked:'2026年12月25日' },
  '検索の候補（コンボボックス）':{ source:[['Combobox Pattern（W3C）：役割と、矢印・Enter・Escの決まり', `${APG}combobox/`]], checked:'2026年12月25日' },
  '下から出る板（ボトムシート）':{ source:[['Understanding 2.5.7 Dragging Movements（W3C）：引く操作には、押すだけの方法も用意する', 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html']], checked:'2026年12月25日' },
});
})();

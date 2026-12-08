/* スマホUI・レスポンシブ辞典 — B: 指で押す / 指の動き / 入力とキーボード / 画面の端と固定 / 確かめ方 */
(function(){
const { $, $$, esc, seg } = KIT;
const M = MBC;
const { S, C, T, verdict, opts, watch } = MBX;

/* ================= 5. 指で押す ================= */
TABS.push({ id:'touch', label:'指で押す', icon:'👆',
  intro:'指はマウスの矢印より太く、押している間は<b>押す場所が指で隠れます</b>。押せる大きさ、すき間、押した手ごたえ、そして「マウスを乗せる」がないことへの対応です。よりくわしい基準は <a href="accessibility.html">アクセシビリティ辞典</a> へ。',
  sections:[
    C('触って理解する', [
      { name:'押せる大きさの判定', en:'Target size (WCAG 2.5.8)', h:430, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="mb-ctl"><b>大きさ</b><input type="range" data-k="s" min="12" max="56" value="18" aria-label="ボタンの大きさ"><em></em><b>すき間</b><input type="range" data-k="g" min="0" max="24" value="2" aria-label="ボタンのすき間"><em></em></div><div class="mb-tgt"></div><div class="mb-list ls"></div></div>',
        init:(el) => { const box = $(el, '.mb-tgt'); const draw = () => { const s = +$(el, '[data-k=s]').value, g = +$(el, '[data-k=g]').value; $$(el, 'em').forEach((e, i) => e.textContent = [s, g][i] + 'px'); const w = box.clientWidth || 300, h = box.clientHeight || 150, n = Math.min(4, Math.floor((w + g) / (s + g))), x0 = (w - (n * s + (n - 1) * g)) / 2, y0 = (h - s) / 2; const list = Array.from({ length:n }, (_, i) => ({ x:x0 + i * (s + g), y:y0, w:s, h:s })); const res = M.targets(list);
            box.innerHTML = list.map((t, i) => `<i class="${res[i].ok ? '' : 'ng'}" style="left:${t.x}px;top:${t.y}px;width:${s}px;height:${s}px">${s >= 18 ? '✎⧉⇪✕'[i] : ''}</i>` + (s < 24 ? `<u style="left:${t.x + s / 2 - 12}px;top:${t.y + s / 2 - 12}px"></u>` : '')).join('');
            const ok = res.every(r => r.ok); $(el, '.ls').innerHTML = [[ok, 'WCAG 2.2 の最低（AA）：24×24px 以上、または間隔をとる', s >= 24 ? '大きさで合格' : ok ? '小さいが、直径24px の円が隣に触れないので合格' : '小さく、円が隣にかかるので不合格'], [s >= 44, 'Apple の目安：44×44pt 以上', s >= 44 ? '満たす' : `あと ${44 - s}`], [s >= 48, 'Android の目安：48×48dp 以上、8dp 以上の間隔', s >= 48 ? (g >= 8 ? '満たす' : '大きさは満たすが、間隔が足りない') : `あと ${48 - s}`]].map(([o, a, b], i) => `<div class="${o && !(i === 2 && g < 8) ? 'ok' : 'ng'}"><b>${a}</b><br>${b}</div>`).join(''); };
          $$(el, 'input').forEach(i => i.oninput = draw); draw(); return watch(box, draw); },
        desc:'点線の円は、小さいボタンの判定に使う直径 24px の円です。<b>見た目が小さくても、押せる範囲（padding）を広げれば合格</b>できます。文章の中のリンクなどは例外です。pt・dp は、Web では CSS の px とほぼ同じ感覚で使えます。',
        prompt:'アイコンだけのボタンとリンクを全部調べ、押せる範囲が 44×44px に満たないものを一覧にして。見た目の大きさは変えずに padding か疑似要素で範囲を広げ、隣の範囲と重ならないようにして。' },
      { name:'押しまちがいを数える', en:'Tap accuracy', h:400, tags:['体験','計測'],
        demo:'<div class="kt"><div class="kt-row a"></div><div class="mb-tap"></div><div class="kt-row"><button type="button" class="kt-btn sm rs">やり直す</button><span class="kt-lbl st"></span></div></div>',
        init:(el) => { const box = $(el, '.mb-tap'), SZ = [16, 28, 44]; let s = 44, hit = 0, miss = 0, times = [], t0 = 0; const move = () => { const w = box.clientWidth || 300, h = box.clientHeight || 180, b = $(box, 'button'); b.style.width = b.style.height = s + 'px'; b.style.left = Math.random() * (w - s) + 'px'; b.style.top = Math.random() * (h - s) + 'px'; t0 = performance.now(); };
          const show = () => { const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0; $(el, '.st').textContent = `当たり ${hit}・はずれ ${miss}${avg ? `・平均 ${avg}ms` : ''}`; };
          const reset = () => { hit = miss = 0; times = []; box.innerHTML = '<button type="button" aria-label="的"></button>'; $(box, 'button').onclick = (e) => { e.stopPropagation(); hit++; times.push(performance.now() - t0); move(); show(); }; move(); show(); };
          box.onclick = () => { miss++; show(); }; $(el, '.rs').onclick = reset; $(el, '.a').append(seg(['16px', '28px', '44px'], i => { s = SZ[i]; reset(); }, 2).el); },
        desc:'四角を 10 回ほど押してみてください。スマホの指で試すと、<b>16px と 44px の差</b>がよく分かります。',
        prompt:'この画面で押しまちがいが起きそうな場所を挙げて。小さいボタン、近すぎるボタン、「削除」と「保存」が隣り合う場所を優先して直して。' },
      { name:'いま使っている入力を調べる', en:'Pointer inspector', h:360, tags:['LIVE'],
        demo:'<div class="kt"><div class="mb-pad"><span>ここを押す・動かす</span></div><div class="mb-kv kv"></div></div>',
        init:(el) => { const p = $(el, '.mb-pad'), kv = $(el, '.kv'); const row = (o) => { kv.innerHTML = Object.entries(o).map(([a, b]) => `<b>${a}</b><span>${b}</span>`).join(''); }; row({ '種類':'まだ触っていません', 'ホバー':matchMedia('(any-hover: hover)').matches ? 'できる入力がある' : 'できる入力がない', '主な入力':matchMedia('(pointer: coarse)').matches ? '指（粗い）' : matchMedia('(pointer: fine)').matches ? 'マウス・ペン（細かい）' : 'なし' });
          const ev = (e) => row({ '種類':{ mouse:'マウス', touch:'指', pen:'ペン' }[e.pointerType] || '不明', '出来事':e.type, '場所':`${Math.round(e.offsetX)}, ${Math.round(e.offsetY)}`, '触れた広さ':`${Math.round(e.width)} × ${Math.round(e.height)} px`, '強さ':e.pressure.toFixed(2) }); ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach(n => p.addEventListener(n, ev)); },
        desc:'マウス・指・ペンは<b>Pointer Events でまとめて扱えます</b>。パソコンでもタッチ画面があり、スマホにもマウスをつなげるので、「スマホ＝指」と決めつけません。',
        prompt:'マウス用とタッチ用に分かれているイベント処理（mousedown / touchstart など）を、Pointer Events（pointerdown / pointermove / pointerup / pointercancel）にまとめて。pointercancel でも必ず元の状態に戻して。' },
    ], null, true),
    { title:'入力の種類を調べる条件', table:{ head:['条件', '意味', '使いどころ'], rows:[
      ['<code>(hover: hover)</code>', '主な入力が、乗せるだけの操作をできる', 'ホバーの飾りはこの中に書く'],
      ['<code>(hover: none)</code>', '主な入力がホバーできない', '説明を最初から出す'],
      ['<code>(pointer: coarse)</code>', '主な入力が粗い（指など）', 'ボタンを大きく、間隔を広く'],
      ['<code>(pointer: fine)</code>', '主な入力が細かい（マウス・ペン）', 'ぎっしりした表でもよい'],
      ['<code>(any-pointer: coarse)</code>', '使える入力のどれかが粗い', '指でも使うかもしれないと考える'],
    ] } },
    S('押したときの決まり', [
      T('ホバーを条件の中に入れる', 'hover guard', 'タッチ画面では、押したあとに<b>ホバーの見た目が残る</b>ことがあります。<code>@media (hover: hover)</code> の中に書くと防げます。押した手ごたえは <code>:active</code> で出します。', ':hover の指定を全部 @media (hover: hover) の中に移し、:active と :focus-visible の見た目を足して。ホバーでしか出ない説明やボタンは、押しても出るようにして。', ['最頻出'], { code:'@media (hover: hover) { .card:hover { transform: translateY(-2px); } }\n.card:active { transform: scale(.98); }' }),
      T('押せる範囲だけ広げる', 'Hit area', '見た目 24px のアイコンでも、<code>::after</code> を広げれば 44px で押せます。', null, ['コード'], { code:'.icon-btn { position: relative; width: 24px; height: 24px; }\n.icon-btn::after { content: ""; position: absolute; inset: -10px; }' }),
      T('文字の行全体を押せるように', 'Row target', '一覧は「›」だけでなく<b>行全体</b>を押せるように。行の中に別のボタンがあるときは、重ならない大きさを確保します。', null, ['一覧']),
      T('touch-action', 'touch-action', '<code>manipulation</code> は、スクロールと指での拡大は残し、<b>2回続けて押したときの拡大</b>などを止めます。自前のスワイプは <code>pan-y</code>（縦のスクロールだけブラウザに任せる）にします。', '連打するボタンには touch-action: manipulation、横スワイプする行には touch-action: pan-y を付けて。ページ全体に none は付けないで。', ['コード']),
      T('離したときに決まる', 'Up-event', '押した瞬間に実行せず、<b>離したときに</b>実行します。指をずらして離せば取り消せます。普通の <code>click</code> はそうなっています。', null, ['アクセシビリティ']),
      T('削除は遠くに、取り消せるように', 'Destructive', '指は隣を押しがちです。危ない操作は離し、<b>「元に戻す」</b>を出します。言葉の選び方は <a href="ux-writing.html">UXライティング辞典</a> へ。', null, ['操作']),
      T('長押しの選択を止めるとき', 'user-select', '長押しを使うボタンでは、文字の選択が出ないよう <code>user-select: none</code> を<b>そのボタンだけ</b>に付けます。本文には付けません。', null, ['スマホの罠']),
    ]),
  ] });

/* ================= 6. 指の動き ================= */
TABS.push({ id:'gesture', label:'指の動き', icon:'👋',
  intro:'スワイプ、長押し、引っぱる。指の動きは便利ですが、<b>見ただけでは気づけません</b>。動きは「近道」として足し、<b>同じことがボタンでもできる</b>ようにします。動きそのものの作り方は <a href="motion.html">モーション・インタラクション辞典</a> へ。',
  sections:[
    C('触って理解する', [
      { name:'その動きは、どう判定される？', en:'Gesture recognition', h:430, tags:['体験','しくみ'],
        demo:'<div class="kt"><div class="mb-ctl"><b>横の動き</b><input type="range" data-k="x" min="-240" max="240" value="-60" aria-label="横の動き"><em></em><b>縦の動き</b><input type="range" data-k="y" min="-240" max="240" value="10" aria-label="縦の動き"><em></em><b>時間</b><input type="range" data-k="t" min="50" max="1200" step="10" value="120" aria-label="かかった時間"><em></em></div><svg class="kt-grow" viewBox="-130 -80 260 160" style="width:100%" role="img" aria-label="指の動きの図"><circle r="10" fill="none" stroke="var(--border-strong)" stroke-dasharray="3 3"/><line class="l" stroke="var(--accent)" stroke-width="4" stroke-linecap="round"/><circle class="p" r="8" fill="var(--accent)"/></svg><div class="kt-verdict nt"></div></div>',
        init:(el) => { const g = (k) => +$(el, `[data-k=${k}]`).value; const draw = () => { const x = g('x'), y = g('y'), t = g('t'); [['x', 'px'], ['y', 'px'], ['t', 'ms']].forEach(([k, u]) => $(el, `[data-k=${k}]`).nextElementSibling.textContent = g(k) + u); const l = $(el, '.l'), p = $(el, '.p'); [['x1', 0], ['y1', 0], ['x2', x / 2], ['y2', y / 3.2]].forEach(([a, v]) => l.setAttribute(a, v)); p.setAttribute('cx', x / 2); p.setAttribute('cy', y / 3.2); const r = M.swipe(x, y, t, 300);
            const N = { tap:'タップ（ほとんど動いていない）', long:'長押し（動かずに 500ms 以上）', scroll:'縦のスクロール（縦の動きの方が大きい）', back:'スワイプ不成立。元の位置に戻す' }; verdict($(el, '.nt'), r.type === 'swipe' ? 'ok' : r.type === 'back' ? 'warn' : '', r.type === 'swipe' ? `<b>${r.dir === 'left' ? '左' : '右'}へスワイプ成立</b>（${r.by === 'distance' ? '部品の幅 300px の 40% を超えて動いた' : `速い：${r.v.toFixed(2)}px/ms`}）` : `<b>${N[r.type]}</b>`); }; $$(el, 'input').forEach(i => i.oninput = draw); draw(); },
        desc:'判定は「<b>距離</b>」と「<b>速さ</b>」の両方を見ます。短くても速ければ成立、長くてもゆっくり戻せば取り消せる、が自然です。しきい値はよくある例です。',
        prompt:'一覧の行に左スワイプを付けて。最初の 10px は判定を待ち、縦の動きの方が大きければスクロールに任せる。幅の 40% を超えるか、速さが 0.5px/ms 以上なら成立、そうでなければ元に戻す。pointercancel でも元に戻して。' },
      { name:'スワイプとボタンを両方', en:'Swipe with button', h:380, tags:['体験','本物の操作'],
        demo:'<div class="kt"><div class="ls" style="display:flex;flex-direction:column;gap:6px"></div><div class="kt-row"><button type="button" class="kt-btn sm un" disabled>元に戻す</button><button type="button" class="kt-btn sm rs">最初から</button></div><div class="kt-verdict nt" aria-live="polite">行を左へ引っぱるか、「削除」を押してください。</div></div>',
        init:(el) => { const ls = $(el, '.ls'), un = $(el, '.un'), nt = $(el, '.nt'); let items = ['朝ごはん', '買い物', '読書'], last = null; const ALL = [...items];
          const del = (t, how) => { last = { t, i:items.indexOf(t) }; items = items.filter(x => x !== t); draw(); nt.innerHTML = `「${t}」を${how}で削除しました。`; };
          const draw = () => { un.disabled = !last; ls.innerHTML = items.map(t => `<div class="mb-swrow">削除<div class="fg" data-t="${t}"><span>${t}</span><button type="button" class="kt-btn sm">削除</button></div></div>`).join('') || '<div class="kt-note">全部なくなりました。</div>';
            $$(ls, '.fg').forEach(f => { let x0 = 0, y0 = 0, t0 = 0, on = false, lock = ''; const W = () => f.offsetWidth; $(f, 'button').onclick = () => del(f.dataset.t, 'ボタン');
              const end = (e, ok) => { if (!on) return; on = false; f.classList.remove('drag'); f.style.transform = ''; if (ok && lock === 'x'){ const r = M.swipe(e.clientX - x0, e.clientY - y0, performance.now() - t0, W()); if (r.type === 'swipe' && r.dir === 'left') del(f.dataset.t, 'スワイプ'); else nt.innerHTML = '動きが足りないので、元に戻しました。'; } };
              f.onpointerdown = (e) => { if (e.target.closest('button')) return; on = true; lock = ''; x0 = e.clientX; y0 = e.clientY; t0 = performance.now(); f.setPointerCapture(e.pointerId); };
              f.onpointermove = (e) => { if (!on) return; const dx = e.clientX - x0, dy = e.clientY - y0; if (!lock && Math.hypot(dx, dy) > 10) lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; if (lock === 'x'){ f.classList.add('drag'); f.style.transform = `translateX(${Math.min(0, dx)}px)`; } };
              f.onpointerup = (e) => end(e, true); f.onpointercancel = (e) => end(e, false); }); };
          un.onclick = () => { if (!last) return; items.splice(last.i, 0, last.t); nt.innerHTML = `「${last.t}」を元に戻しました。`; last = null; draw(); }; $(el, '.rs').onclick = () => { items = [...ALL]; last = null; draw(); nt.textContent = '最初の状態です。'; }; draw(); },
        desc:'左の見本と同じ判定で、実際に動きます。<b>スワイプに気づかない人も、動かせない人も、ボタンで同じことができます</b>（WCAG 2.2 の 2.5.7 は、ドラッグの代わりの操作を求めています）。',
        prompt:'メモの一覧で、左スワイプでも「削除」ボタンでも消せるようにして。消したら5秒間「元に戻す」を出し、何を消したか読み上げにも伝わるように aria-live で知らせて。' },
      { name:'横に流す（スナップ）', en:'Scroll snap carousel', h:330, tags:['体験','JSいらず'],
        demo:'<div class="kt"><div class="kt-row a"></div><div class="mb-snap" tabindex="0" role="region" aria-label="おすすめのパン"></div><div class="kt-row"><button type="button" class="kt-btn sm pv">◀ 前</button><button type="button" class="kt-btn sm nx">次 ▶</button><span class="kt-lbl st"></span></div></div>',
        init:(el) => { const b = $(el, '.mb-snap'), N = ['食パン', 'クロワッサン', 'あんぱん', 'バゲット', 'カレーパン'], COL = ['#9a3412', '#a16207', '#be123c', '#4d7c0f', '#1d4ed8']; b.innerHTML = N.map((n, i) => `<div style="background:${COL[i]}">${n}</div>`).join(''); const at = () => { const c = b.scrollLeft + b.clientWidth / 2; let k = 0, best = 1e9; [...b.children].forEach((x, i) => { const d = Math.abs(x.offsetLeft - b.offsetLeft + x.offsetWidth / 2 - c); if (d < best){ best = d; k = i; } }); return k; }; const st = () => { $(el, '.st').textContent = `${at() + 1} / ${N.length}`; }; const go = (d) => { const k = Math.max(0, Math.min(N.length - 1, at() + d)), x = b.children[k]; b.scrollTo({ left:x.offsetLeft - b.offsetLeft - (b.clientWidth - x.offsetWidth) / 2, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }; b.onscroll = st; $(el, '.pv').onclick = () => go(-1); $(el, '.nx').onclick = () => go(1); $(el, '.a').append(seg(['吸い付く', '吸い付かない'], i => b.classList.toggle('sn', i === 0)).el); st(); },
        desc:'指で流す動きは<b>ブラウザのスクロールに任せる</b>のが、いちばん軽くて自然です。CSS だけで吸い付き、前後のボタンを足せば指以外でも使えます。',
        prompt:'おすすめ商品を横に流せる一覧にして。JavaScript のライブラリは使わず scroll-snap で吸い付かせ、次の商品が少し見える幅に。前後のボタンと「2 / 5」の表示を付け、Tab キーでも使えるようにして。',
        code:'.row { display:flex; gap:10px; overflow-x:auto; scroll-snap-type:x mandatory; }\n.row > * { flex:0 0 72%; scroll-snap-align:center; }' },
    ], null, true),
    { title:'動きと、代わりの操作', table:{ head:['動き', 'よくある役割', 'ボタンでの代わり', '注意'], rows:[
      ['タップ', '決める・開く', '（これが基本）', '押せる大きさ'],
      ['左右のスワイプ', '行の操作、タブの移動', '「⋯」メニュー、タブを押す', '画面の端は「戻る」の動きと重なる'],
      ['下へ引っぱる', '更新', '更新ボタン', 'ブラウザ自身の更新と重なる'],
      ['長押し', 'メニュー、選択', '「⋯」や「選択」ボタン', 'リンクや画像では、ブラウザのメニューが出る'],
      ['ドラッグ', '並べ替え', '上へ・下へボタン', '取っ手だけを動かせるようにする'],
      ['2本指で広げる', '地図・写真の拡大', '＋／− ボタン', 'ページの拡大は止めない'],
      ['振る・傾ける', 'あまり使わない', '必ずボタンを用意', '許可が要ることがある'],
    ] } },
    S('ぶつからないために', [
      T('画面の端は空けておく', 'Edge gestures', '左右の端からのスワイプは「戻る」、下の端は「ホームに戻る」に使われます。<b>端から始まる動きを自分の操作に割り当てない</b>ようにします。', null, ['スマホの罠']),
      T('引っぱって更新を止める', 'overscroll-behavior', '<code>overscroll-behavior: contain</code> は、中のスクロールが終わったときに<b>後ろのページまで動く</b>のを止めます。ブラウザの「引っぱって更新」も止めたいときは、ページ全体（<code>html</code>）の <code>overscroll-behavior-y</code> に付けます。', 'モーダルと横のメニューの中をスクロールしきっても、後ろのページが動かないように overscroll-behavior: contain を付けて。', ['コード']),
      T('縦横を先に決める', 'Axis lock', '動き始めの 10px ほどで縦か横かを決め、<b>途中で変えない</b>と、スクロールとスワイプが混ざりません。', null, ['しくみ']),
      T('止められたときの片づけ', 'pointercancel', '電話がかかる、ブラウザがスクロールを始める、などで操作は途中で切られます。<code>pointercancel</code> で必ず元に戻します。', null, ['バグの元']),
      T('動きを減らす設定', 'prefers-reduced-motion', '「視差効果を減らす」などの設定の人には、<b>大きく動く見た目をやめて</b>すぐ切り替えます。', null, ['アクセシビリティ']),
      T('使い方を一度だけ見せる', 'Hint', '初回だけ、行を少し動かして見せる方法があります。<b>毎回出したり、画面を覆ったりしない</b>ようにします。', null, ['案内']),
    ]),
  ] });

/* ================= 7. 入力とキーボード ================= */
const KB = {
  text:['ふつうの文字', [['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], ['z', 'x', 'c', 'v', 'b', 'n', 'm'], ['123', '空白|w', '確定|hl']], '名前、本文など'],
  numeric:['数字だけ', [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['', '0', '⌫']], '郵便番号、確認コード、暗証番号'],
  decimal:['小数つき', [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['.|hl', '0', '⌫']], '重さ、金額（小数あり）'],
  tel:['電話', [['1', '2 ABC', '3 DEF'], ['4 GHI', '5 JKL', '6 MNO'], ['7 PQR', '8 TUV', '9 WXY'], ['＊#|hl', '0', '⌫']], '電話番号'],
  email:['メール', [['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], ['z', 'x', 'c', 'v', 'b', 'n', 'm'], ['123', '@|hl', '空白|w', '.|hl', '確定']], 'メールアドレス'],
  url:['URL', [['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], ['z', 'x', 'c', 'v', 'b', 'n', 'm'], ['123', '/|hl', '.com|hl|w', '移動']], 'サイトの住所'],
  search:['検索', [['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], ['z', 'x', 'c', 'v', 'b', 'n', 'm'], ['123', '空白|w', '検索|hl']], '検索欄'],
};
TABS.push({ id:'input', label:'入力とキーボード', icon:'⌨',
  intro:'スマホの入力は、<b>文字を打つ回数を減らす</b>ほど楽になります。出るキーボードの種類、自動入力、そして「キーボードが出るとボタンが隠れる」問題を扱います。言葉づかいは <a href="ux-writing.html">UXライティング辞典</a> へ。',
  sections:[
    C('触って理解する', [
      { name:'出るキーボードを選ぶ', en:'inputmode', h:400, tags:['体験','最頻出'],
        demo:'<div class="kt"><div class="mb-ctl"><b>inputmode</b><select aria-label="inputmode"></select></div><div class="mb-form" style="flex:none"><label>試す欄（スマホで押すと本物が出ます）<input type="text" autocomplete="off"></label></div><div class="mb-kb"></div><div class="kt-note nt" style="margin-top:auto"></div></div>',
        init:(el) => { const se = $(el, 'select'), inp = $(el, 'input'); se.innerHTML = opts(Object.keys(KB).map(k => [k, `${k}（${KB[k][0]}）`])); const draw = () => { const k = KB[se.value]; inp.inputMode = se.value; $(el, '.mb-kb').innerHTML = k[1].map(r => '<div>' + r.map(c => { const p = c.split('|'); return `<span class="${p.slice(1).join(' ')}">${esc(p[0]) || '&nbsp;'}</span>`; }).join('') + '</div>').join(''); $(el, '.nt').innerHTML = `向いている入力：<b>${k[2]}</b>`; }; se.onchange = draw; draw(); },
        desc:'絵は見本で、<b>実際の配列は機種で変わります</b>。<code>inputmode</code> はキーボードの見た目だけを変え、入力の検査はしません。<code>none</code> は、自前のキーを画面に出すとき用です。',
        prompt:'入力欄ごとに、スマホで合うキーボードが出るようにして。郵便番号と確認コードは inputmode="numeric"、電話は type="tel"、メールは type="email"。番号には type="number" を使わず、autocomplete も正しい値を付けて。' },
      { name:'打ちにくいフォームを直す', en:'Mobile form', h:490, tags:['比較'],
        demo:'<div class="kt"><div class="kt-row a"></div><div class="mb-form kt-grow"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const f = $(el, '.mb-form'); const BAD = '<label>姓 <input></label><label>名 <input></label><label>電話番号 <input></label><label>郵便番号 <input></label><label>メール <input></label><label>メール（確認） <input></label><button type="button" class="kt-btn sm">送信</button>';
          const GOOD = '<label>お名前<input autocomplete="name"></label><label>電話番号<input type="tel" autocomplete="tel"></label><label>郵便番号（ハイフンなし）<input inputmode="numeric" autocomplete="postal-code"></label><label>メール<input type="email" autocomplete="email"></label><button type="button" class="kt-btn pri" style="padding:12px">予約を送る</button>';
          $(el, '.a').append(seg(['打ちにくい', '打ちやすい'], i => { f.classList.toggle('bad', i === 0); f.innerHTML = i ? GOOD : BAD; verdict($(el, '.nt'), i ? 'ok' : 'bad', i ? '欄は4つ、ラベルは上、文字は 16px。自動入力とキーボードの種類を指定し、ボタンは横いっぱい。' : '欄が6つ、ラベルが横で欄がせまい、文字が 12px（<b>iPhone では押すたびに拡大されます</b>）、メールを2回打たせる。'); }, 0).el); },
        desc:'入力欄の文字が 16px より小さいと、iPhone の Safari は<b>見やすくしようと画面を拡大</b>します。拡大を禁止するのではなく、文字を 16px にして防ぎます。',
        prompt:'この申し込みフォームをスマホで打ちやすくして。欄は本当に必要なものだけ、1列で、ラベルは欄の上、文字は 16px。autocomplete と type を全部付け、メールの確認欄はなくして、送信前の確認画面で見せて。' },
      { name:'キーボードが出るとボタンが隠れる', en:'interactive-widget', h:500, tags:['体験','スマホの罠'],
        demo:'<div class="kt"><div class="kt-row a"></div><div class="mb-chk"><label><input type="checkbox" class="op" checked> キーボードを出す</label></div><div class="mb-phwrap"><div class="mb-ph"><div class="page">並べる範囲</div><div class="btn">送信（bottom: 0）</div><div class="kb">キーボード</div></div><div class="mb-side"><div class="mb-kv kv"></div><div class="kt-verdict nt"></div></div></div></div>',
        init:(el) => { const MD = ['resizes-visual', 'resizes-content', 'overlays-content']; let m = MD[0]; const H = 780, ph = $(el, '.mb-ph'), P = (n) => n / H * 100 + '%'; const put = (q, t, h) => { const e = $(ph, q); e.style.top = P(t); e.style.height = P(h); };
          const draw = () => { const on = $(el, '.op').checked, kb = on ? 320 : 0, r = M.keyboard(H, kb, m); put('.page', 0, r.layout); put('.btn', r.layout - 60, 60); put('.kb', H - kb, kb); $(el, '.kv').innerHTML = `<b>並べる高さ</b><span>${r.layout}px</span><b>見える高さ</b><span>${r.visual}px${m === MD[2] && on ? '（と伝わる）' : ''}</span>`; verdict($(el, '.nt'), !on || !r.hidden ? 'ok' : 'bad', !on ? 'ボタンは見えています。' : r.hidden ? '下に固定したボタンが<b>キーボードの裏</b>に隠れます。' : 'キーボードの分だけ並べる高さが縮み、<b>ボタンが上に来ます</b>。'); };
          $(el, '.op').onchange = draw; $(el, '.a').append(seg(MD, i => { m = MD[i]; draw(); }).el); },
        desc:'高さは見本です。何も書かないと <code>resizes-visual</code> の動きです（Android の Chrome は 108 から）。<b>iPhone の Safari は、この設定に対応していません</b>（確認できた 26.5 まで）。iPhone も含めるなら、ボタンを固定せず欄のすぐ下に置くのが確実です。',
        prompt:'スマホでキーボードが出ると、下に固定した送信ボタンが隠れます。フォームの画面では固定をやめて入力欄のすぐ下に置いて。チャット画面のように固定が必要な所だけ、viewport に interactive-widget=resizes-content を付け、iPhone では window.visualViewport の resize を見て位置を合わせて。',
        code:'<meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content">', codeLabel:'HTML' },
    ], null, true),
    { title:'欄ごとの指定', table:{ head:['入力するもの', 'type・inputmode', 'autocomplete'], rows:[
      ['名前', '<code>type="text"</code>', '<code>name</code>'],
      ['メール', '<code>type="email"</code>', '<code>email</code>'],
      ['電話', '<code>type="tel"</code>', '<code>tel</code>'],
      ['郵便番号', '<code>inputmode="numeric"</code>', '<code>postal-code</code>'],
      ['届いた確認コード', '<code>inputmode="numeric"</code>', '<code>one-time-code</code>'],
      ['ログイン', '<code>type="password"</code>', '<code>username</code>／<code>current-password</code>'],
      ['新しいパスワード', '<code>type="password"</code>', '<code>new-password</code>'],
      ['日付', '<code>type="date"</code>（誕生日は手入力も）', '<code>bday</code>'],
      ['検索', '<code>type="search"</code>', '<code>off</code>'],
    ] } },
    S('入力の工夫', [
      T('確定キーの言葉', 'enterkeyhint', 'キーボード右下のキーの表示を、<code>search</code>・<code>send</code>・<code>next</code>・<code>done</code>・<code>go</code> などから選べます。', '検索欄は enterkeyhint="search"、チャットは "send"、途中の欄は "next"、最後の欄は "done" にして。', ['コード']),
      T('番号に type="number" を使わない', 'Not number', '郵便番号や会員番号は「数」ではなく「数字の並び」です。<code>number</code> だと<b>先頭の 0 が消える、e が打てる</b>などの問題が出ます。', null, ['スマホの罠']),
      T('選ぶ方が速いもの', 'Choose', '選択肢が5つくらいまでは、開くメニューよりも<b>並んだボタン</b>の方が速く選べます。', null, ['部品']),
      T('大文字化・自動修正', 'autocapitalize', 'ID やコードの欄では <code>autocapitalize="none"</code>、<code>autocorrect="off"</code>、<code>spellcheck="false"</code>。', null, ['コード']),
      T('貼り付けを禁止しない', 'Allow paste', 'パスワードや確認コードの貼り付けを止めると、パスワード管理アプリが使えず、安全性も下がります。', 'パスワードと確認コードの欄で、貼り付けを止めている処理を探して外して。', ['安全']),
      T('途中で消えないように', 'Draft', 'スマホでは、別のアプリを見て戻ると<b>ページが読み直される</b>ことがあります。長い入力は下書きを保存します。', '長い入力フォームの内容を、入力が止まって1秒後に端末へ下書き保存し、開き直したら「続きから」を出して。パスワードやカード番号は保存しないで。', ['体験']),
      T('エラーは欄のすぐ下に', 'Inline error', '画面の上にまとめて出すと、スマホでは見えません。<b>欄の下に出し、最初のエラーの欄まで移動</b>します。', null, ['フォーム']),
    ]),
  ] });

/* ================= 8. 画面の端と固定 ================= */
TABS.push({ id:'edge', label:'画面の端と固定', icon:'▭',
  intro:'画面の上と下には、カメラの切り欠き、アドレスバー、ホームに戻るバーがあります。<b>固定した部品がそこに重なる</b>と、押せなくなったり見えなくなったりします。基本の見本は <a href="app-distribution.html">スマホアプリ・配布形態辞典「画面の切り欠き」</a> にもあります。',
  sections:[
    C('触って理解する', [
      { name:'下に固定したボタンの余白', en:'safe-area-inset-bottom', h:480, tags:['体験','最頻出'],
        demo:'<div class="kt"><div class="kt-row a"></div><div class="kt-row b"></div><div class="mb-phwrap"><div class="mb-ph"><div class="page" style="top:0;height:100%;border:0">中身</div><div class="btn">購入する</div><div class="bar hm" style="background:none"><span style="width:40%;height:4px;border-radius:3px;background:var(--text)"></span></div></div><div class="mb-side"><div class="mb-code cd"></div><div class="kt-verdict nt"></div></div></div></div>',
        init:(el) => { const CSS = ['.buy {\n  position: fixed; bottom: 0;\n}', '.buy {\n  position: fixed; bottom: 0;\n  padding-bottom: env(safe-area-inset-bottom);\n}', '.buy {\n  position: fixed;\n  bottom: calc(12px + env(safe-area-inset-bottom));\n}']; let k = 0, inset = 34; const H = 780, ph = $(el, '.mb-ph'), b = $(ph, '.btn');
          const draw = () => { const pad = k === 1 ? inset : 0, h = 56 + pad, bottom = k === 2 ? 12 + inset : 0; b.style.top = (H - bottom - h) / H * 100 + '%'; b.style.height = h / H * 100 + '%'; b.style.paddingBottom = pad ? `${pad / h * 100 * .12}%` : 0; b.style.left = b.style.right = k === 2 ? '6%' : 0; b.style.borderRadius = k === 2 ? '10px' : 0; const hm = $(ph, '.hm'); hm.style.top = (H - inset) / H * 100 + '%'; hm.style.height = inset / H * 100 + '%'; $(el, '.cd').textContent = CSS[k]; verdict($(el, '.nt'), k || !inset ? 'ok' : 'bad', !inset ? '下のバーがない端末では <code>env()</code> が 0 になり、余計な余白は付きません。' : k === 0 ? 'ボタンの下 34px がホームバーと重なり、<b>押すと閉じてしまう</b>ことがあります。' : k === 1 ? '背景は端まで、文字はバーを避けます。' : '角丸のボタンを、バーの上に浮かせます。'); };
          $(el, '.a').append(seg(['何もしない', '背景を伸ばす', '浮かせる'], i => { k = i; draw(); }).el); $(el, '.b').append(seg(['下のバーあり', '下のバーなし'], i => { inset = i ? 0 : 34; draw(); }).el); },
        desc:'<code>env()</code> の値が入るのは、viewport に <code>viewport-fit=cover</code> を書いたときです。<b>Android の Chrome（135 から）では、スクロールで値が変わる</b>ため、<code>padding</code> より <code>bottom</code> に使う方がなめらかだと案内されています。',
        prompt:'下に固定した購入ボタンが、iPhone のホームバーや Android のジェスチャーバーと重ならないようにして。viewport に viewport-fit=cover を付け、bottom に calc(12px + env(safe-area-inset-bottom)) を使い、本文の下にも同じだけの余白を付けて。',
        code:'<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">', codeLabel:'HTML' },
      { name:'固定ヘッダーで見出しが隠れる', en:'scroll-padding-top', h:400, tags:['体験','スマホの罠'],
        demo:'<div class="kt"><div class="mb-chk"><label><input type="checkbox" class="sp"> scroll-padding-top を付ける</label></div><div class="kt-row bt"></div><div class="sc kt-grow" style="overflow:auto;border:1.5px solid var(--border-strong);border-radius:10px;background:var(--surface);color:var(--text);position:relative"></div><div class="kt-verdict nt">下のボタンで見出しへ移動します。</div></div>',
        init:(el) => { const sc = $(el, '.sc'), N = ['商品', 'お店', '予約']; sc.innerHTML = '<div style="position:sticky;top:0;background:var(--accent);color:var(--accent-ink);font-weight:800;padding:10px 12px;font-size:12px">こむぎ（固定ヘッダー 38px）</div>' + N.map(n => `<h4 style="margin:0;padding:8px 12px 0;font-size:15px">${n}</h4><p style="margin:0;padding:4px 12px 14px;font-size:12px;line-height:1.9">${'毎朝7時から焼きたてを並べています。売り切れ次第おしまいです。'.repeat(4)}</p>`).join('') + '<div style="height:260px"></div>';
          const go = (i) => { const h = $$(sc, 'h4')[i]; const hd = sc.firstElementChild.offsetHeight; sc.scrollTop = h.offsetTop - (parseFloat(getComputedStyle(sc).scrollPaddingTop) || 0); const hid = h.getBoundingClientRect().top - sc.getBoundingClientRect().top < hd - 2; verdict($(el, '.nt'), hid ? 'bad' : 'ok', hid ? `「${N[i]}」の見出しが<b>ヘッダーの裏</b>に隠れました。` : `「${N[i]}」の見出しが、ヘッダーのすぐ下に見えます。`); };
          let cur = 1; $(el, '.bt').innerHTML = N.map((n, i) => `<button type="button" class="kt-btn sm" data-i="${i}">#${n} へ</button>`).join(''); $$(el, '[data-i]').forEach(b => b.onclick = () => { cur = +b.dataset.i; go(cur); }); $(el, '.sp').onchange = (e) => { sc.style.scrollPaddingTop = e.target.checked ? '46px' : ''; go(cur); }; },
        desc:'ページ内リンクや Tab キーの移動は、<b>固定ヘッダーの高さを知りません</b>。<code>html</code> に <code>scroll-padding-top</code> を付けると、その分だけ手前で止まります。',
        prompt:'ページ内リンクで移動すると、見出しが固定ヘッダーに隠れます。html に scroll-padding-top をヘッダーの高さ分付けて。Tab キーで移動したときも、フォーカスした部品がヘッダーや下の固定バーに隠れないようにして。',
        code:'html { scroll-padding-top: 64px; scroll-padding-bottom: 80px; }' },
      { name:'固定しすぎの割合', en:'Sticky budget', h:380, tags:['計算'],
        demo:'<div class="kt"><div class="mb-chk ck"></div><div class="kt-row a"></div><div class="mb-phwrap"><div class="mb-ph"></div><div class="mb-side"><div><span class="mb-big pc"></span></div><div class="kt-verdict nt"></div></div></div></div>',
        init:(el) => { const B = [['ヘッダー', 56, 't'], ['お知らせの帯', 44, 't'], ['Cookie の案内', 120, 'b'], ['下のタブ', 64, 'b'], ['購入ボタン', 72, 'b']]; $(el, '.ck').innerHTML = B.map((b, i) => `<label><input type="checkbox" data-i="${i}" ${i % 2 ? '' : 'checked'}> ${b[0]}</label>`).join(''); let H = 669; const ph = $(el, '.mb-ph');
          const draw = () => { const on = B.filter((_, i) => $(el, `[data-i="${i}"]`).checked); ph.style.aspectRatio = H > 400 ? '390 / 669' : '390 / 330'; let t = 0, b = H; const h = []; on.forEach(x => { let y; if (x[2] === 't'){ y = t; t += x[1]; } else { b -= x[1]; y = b; } h.push(`<div class="bar" style="top:${y / H * 100}%;height:${x[1] / H * 100}%;border:1px solid var(--border-strong)">${x[0]}</div>`); }); ph.innerHTML = `<div class="page" style="top:${Math.min(t, H) / H * 100}%;height:${Math.max(0, b - t) / H * 100}%">中身</div>` + h.join(''); const used = on.reduce((a, x) => a + x[1], 0), p = Math.round(used / H * 100); $(el, '.pc').textContent = p + '%'; verdict($(el, '.nt'), p > 30 ? 'bad' : p > 20 ? 'warn' : 'ok', `固定した部品が ${used}px / ${H}px。` + (p > 30 ? '中身を読む場所が足りません。' : p > 20 ? '多めです。スクロール中は隠すなど、減らせないか考えます。' : '中身が広く見えます。')); };
          $$(el, '.ck input').forEach(i => i.onchange = draw); $(el, '.a').append(seg(['縦向き', '横向き'], i => { H = i ? 330 : 669; draw(); }).el); },
        desc:'高さは見本、20%・30% の区切りは目安です。<b>横向きにすると、同じ部品でも割合が倍ほどになります</b>。',
        prompt:'スマホで固定表示している部品を全部挙げ、高さの合計が画面の何割かを縦向きと横向きで計算して。2割を超えるなら、下にスクロール中はヘッダーを隠す、案内を1行にするなどで減らして。' },
    ], null, true),
    S('端と固定の決まり', [
      T('上の色', 'theme-color', 'ブラウザの上の帯の色は <code>&lt;meta name="theme-color"&gt;</code> で指定できますが、<b>対応はブラウザと版で変わります</b>。iPhone の Safari 26 では、タブの中ではページの背景色から決まるという報告が多くあります。<code>body</code> の背景色も合わせておきます。', 'スマホのブラウザの上の帯が、ヘッダーの色と合うようにして。theme-color を明るい配色と暗い配色で分け、html と body の背景色もヘッダーにつながる色にして。', ['見た目']),
      T('背景を端まで伸ばす', 'Full bleed', '写真や色は画面の端まで、<b>文字とボタンは安全な範囲の内側</b>に置きます。', null, ['見た目'], { code:'.hero { padding: 16px max(16px, env(safe-area-inset-right)) 16px max(16px, env(safe-area-inset-left)); }' }),
      T('横向きの切り欠き', 'Landscape insets', '横向きでは、左右にも <code>safe-area-inset-left / right</code> が入ります。', null, ['横向き']),
      T('背景のスクロールを止める', 'Scroll lock', 'モーダルを開いている間、後ろのページが動かないようにします。<code>&lt;dialog&gt;</code> の <code>showModal()</code> を使うと後ろは操作できなくなりますが、<b>スクロールは別に止める</b>必要があることがあります。', 'モーダルを開いている間だけ、後ろのページがスクロールしないようにして。iPhone の Safari でも確かめ、閉じたら元の位置に戻って。', ['モーダル'], { code:'html:has(dialog[open]) { overflow: hidden; }' }),
      T('position: fixed が効かない', 'Containing block', '親に <code>transform</code> や <code>filter</code> があると、<code>fixed</code> が画面ではなく<b>その親を基準</b>にします。', null, ['スマホの罠']),
      T('スクロールで隠れるヘッダー', 'Hide on scroll', '下へ動かすと隠れ、上へ動かすと出る。<b>フォーカスが中にあるときは隠しません</b>。', null, ['ナビ']),
      T('ホーム画面から開いたとき', 'Standalone', 'ブラウザのバーがなくなるので、<b>「戻る」ボタンを自分で用意</b>します。<code>@media (display-mode: standalone)</code> で分けられます。', null, ['PWA']),
    ]),
  ] });

/* ================= 9. 確かめ方 ================= */
const SYM = [
  ['文字が豆つぶのように小さい', ['viewport の meta があるか（「画面のしくみ」）', 'DevTools で幅を 375px にして、<code>innerWidth</code> が 980 になっていないか'], '「viewport の meta を全ページに入れて」'],
  ['横にスクロールしてしまう', ['はみ出している要素を探す（「並べ方を変える」の1行）', '固定の幅、長い URL、<code>100vw</code>、表を順に疑う', 'flex・grid の子に <code>min-width: 0</code>'], '「はみ出している要素を特定して、隠さずに直して」'],
  ['下のボタンが切れる・押せない', ['<code>100vh</code> を使っていないか', 'ホームバーと重なっていないか（<code>env()</code>）', 'キーボードを出したときも見えるか'], '「100svh と safe-area に直して」'],
  ['入力すると画面が拡大する', ['入力欄の文字が 16px 以上か', '拡大禁止で直していないか'], '「入力欄の文字を 16px にして。拡大は禁止しないで」'],
  ['押しても反応がにぶい', ['長い処理が画面を止めていないか（下の見本）', '押した瞬間に見た目が変わるか'], '「重い処理を分けて、押したらすぐ見た目を変えて」'],
  ['ホバーの色が残る', ['<code>:hover</code> を <code>@media (hover: hover)</code> に入れたか'], '「ホバーの指定を hover できる端末だけにして」'],
  ['固定した部品がずれる', ['親に <code>transform</code>・<code>filter</code> がないか', 'スクロールする箱の中に入っていないか'], '「fixed の基準になっている親を探して」'],
  ['パソコンでは動くのに実機で動かない', ['https で開いているか（カメラ・位置情報などに必要）', '古いキャッシュが残っていないか', '実機のコンソールを見る（下の表）'], '「実機のコンソールのエラーを見て原因を調べて」'],
];
const CK = ['幅 320px で横スクロールが出ない', '幅 375px・768px・1280px で崩れない', '文字を 200% にしても切れない', '横向きで、読む場所が十分ある', '押せる場所が 44px ほどあり、間隔がある', 'ホバーなしでも全部の情報と操作に届く', 'スワイプなどに、ボタンでの代わりがある', '入力欄は 16px 以上で、合うキーボードが出る', 'キーボードが出ても、送信まで進める', '下の固定部品がホームバーと重ならない', '遅い回線でも、先に読める所が出る', 'iPhone と Android の実機で1回ずつ通した'];
TABS.push({ id:'check', label:'確かめ方', icon:'🔍',
  intro:'パソコンの画面を細くするだけでは、<b>指・キーボード・バー・遅い回線</b>は確かめられません。まず開発者ツールで幅を、次に実機で操作を確かめます。',
  sections:[
    C('触って理解する', [
      { name:'症状から調べる', en:'Symptom finder', h:340, tags:['診断'],
        demo:'<div class="kt"><div class="mb-ctl"><b>症状</b><select aria-label="症状"></select></div><div class="mb-list ls kt-grow"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const se = $(el, 'select'); se.innerHTML = opts(SYM.map((s, i) => [i, s[0]])); const draw = () => { const s = SYM[+se.value]; $(el, '.ls').innerHTML = s[1].map((x, i) => `<div><b>${i + 1}.</b> ${x}</div>`).join(''); $(el, '.nt').innerHTML = '指示の例：<b>' + s[2] + '</b>'; }; se.onchange = draw; draw(); },
        desc:'上から順に確かめます。<b>いちばん多い原因を先に</b>並べました。',
        prompt:'スマホで表示が崩れています。症状は「（ここに書く）」。幅 375px と 320px、キーボードを出した状態、横向きの4つを確かめ、原因の行を示してから直して。' },
      { name:'押してから反応するまで', en:'Input delay', h:390, tags:['体験','計測'],
        demo:'<div class="kt"><div class="kt-row"><button type="button" class="kt-btn pri a">一気に処理</button><button type="button" class="kt-btn pri b">分けて処理</button></div><div class="kt-row"><span class="kt-lbl">動き続ける目印</span><span class="sp" style="display:inline-block;width:18px;height:18px;border-radius:5px;background:var(--accent)"></span></div><div class="mb-kv kv"><b>結果</b><span>まだ押していません</span></div><div class="kt-verdict nt" style="margin-top:auto">どちらも、合計 400ms ほどの計算をします。</div></div>',
        init:(el) => { let raf = 0, a = 0, alive = true; const sp = $(el, '.sp'); const spin = () => { a += 5; sp.style.transform = `rotate(${a}deg)`; raf = requestAnimationFrame(spin); }; spin(); const busy = (ms) => { const t = performance.now(); while (performance.now() - t < ms); }; const btns = [$(el, '.a'), $(el, '.b')];
          const run = async (split) => { btns.forEach(b => b.disabled = true); const t = performance.now(); const paint = new Promise(r => requestAnimationFrame(() => setTimeout(() => r(performance.now() - t)))); $(el, '.kv').innerHTML = '<b>結果</b><span>計算中…</span>'; if (split) for (let i = 0; i < 20; i++){ await new Promise(r => setTimeout(r)); busy(20); } else busy(400); const total = performance.now() - t; const first = await Promise.race([paint, new Promise(r => setTimeout(r, 1500, null))]); if (!alive) return; btns.forEach(b => b.disabled = false); if (first === null){ $(el, '.kv').innerHTML = '<b>結果</b><span>—</span>'; verdict($(el, '.nt'), 'warn', '画面が表示されていないため、測れませんでした。'); return; }
            const n = Math.round(first); $(el, '.kv').innerHTML = `<b>画面の反応</b><span>約 ${n}ms</span><b>終わるまで</b><span>約 ${Math.round(total)}ms</span>`; verdict($(el, '.nt'), n <= 200 ? 'ok' : n <= 500 ? 'warn' : 'bad', n <= 200 ? '押してすぐ「計算中…」が出て、目印も止まりません。' : '計算が終わるまで<b>画面が固まり</b>、「計算中…」も出ません。'); };
          btns[0].onclick = () => run(false); btns[1].onclick = () => run(true); return () => { alive = false; cancelAnimationFrame(raf); }; },
        desc:'スマホはパソコンより計算が遅いので、<b>同じ処理でも長く固まります</b>。押してから次に画面が変わるまでの長さを見る指標が INP で、200ms 以下が「良い」、500ms を超えると「悪い」とされます。この見本の数字は INP そのものではありません。',
        prompt:'ボタンを押したあと画面が固まります。押したらすぐに「処理中」を表示し、重い計算は小さく分けるか Web Worker に移して。開発者ツールの Performance で、CPU を 4 倍遅くして確かめる手順も書いて。' },
      { name:'スマホ対応のチェックリスト', en:'Mobile checklist', h:470, tags:['そのまま使える'],
        demo:'<div class="kt"><div class="mb-list ls kt-grow"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { $(el, '.ls').innerHTML = CK.map(c => `<label><input type="checkbox"> <span>${c}</span></label>`).join(''); const draw = () => { const n = $$(el, 'input:checked').length; verdict($(el, '.nt'), n === CK.length ? 'ok' : '', `<b>${n} / ${CK.length}</b>` + (n === CK.length ? ' すべて確かめました。' : '')); }; $$(el, 'input').forEach(i => i.onchange = draw); draw(); },
        desc:'上の5つだけでも、見つかる問題が大きく減ります。',
        prompt:'次の項目を1つずつ確かめ、合格・不合格・確かめられないの3つに分けて報告して。不合格は場所と直し方も書いて：' + CK.join('、') + '。実機でしか分からないものは、確かめられないと書いて。' },
    ], null, true),
    { title:'確かめる場所と、分かること', table:{ head:['方法', '分かること', '分からないこと'], rows:[
      ['ウィンドウを細くする', '並びの切り替え、はみ出し', '指、キーボード、バー'],
      ['開発者ツールの端末モード', '幅、DPR、タッチの動き、遅い回線・CPU の再現', '本物のキーボード、Safari の動き、手の持ち方'],
      ['iPhone・Android のシミュレーター', 'キーボード、バー、切り欠き、Safari の動き', '速さ、指の押しやすさ'],
      ['手元の実機', 'ほぼ全部', '持っていない機種'],
      ['実機のサービス（オンライン）', 'いろいろな機種と版', '指で押す感覚'],
      ['使う人に渡す', '本当に迷う所', '（見ているだけで口は出さない）'],
    ] } },
    S('実機で見る', [
      T('同じ Wi-Fi で開く', 'LAN preview', '開発用のサーバーを <code>--host</code> 付きで起動し、パソコンの IP アドレス（例 <code>http://192.168.1.10:5173</code>）をスマホで開きます。<b>学校や会社の Wi-Fi では、端末どうしの通信が止められている</b>ことがあります。', 'この開発サーバーを、同じ Wi-Fi のスマホから開けるように起動する方法を教えて。Windows での IP アドレスの調べ方も書いて。終わったら元に戻す手順も。', ['手順']),
      T('仮の URL に公開して開く', 'Preview URL', 'Vercel や Netlify などの確認用 URL なら、https で開けるので、カメラや位置情報も試せます。くわしくは <a href="deploy.html">公開のしかた辞典</a> へ。', null, ['手順']),
      T('Android の中身を見る', 'Remote debugging', 'USB でつなぎ、パソコンの Chrome で <code>chrome://inspect</code> を開くと、スマホの画面の HTML・エラー・通信を見られます。', null, ['調べ方']),
      T('iPhone の中身を見る', 'Web Inspector', 'iPhone の設定で Safari の「Web インスペクタ」を入れ、<b>Mac の Safari</b> の「開発」メニューから見ます。Windows だけの場合は、画面内にエラーを出す方法などで補います。', 'iPhone でだけ起きる不具合を、Mac なしで調べたいです。開発中だけ、エラーと console の内容を画面の下に出す仕組みを付けて。公開版には絶対に入らないようにして。', ['調べ方']),
      T('遅い回線で見る', 'Throttling', '開発者ツールの Network で「Slow 4G」などを選びます。<b>文字が先に出るか、押せるまで何秒か</b>を見ます。', null, ['速さ']),
      T('片手で使ってみる', 'One hand', '親指だけで、よく使う操作を最後まで通します。<b>届かない、隠れる、押しまちがえる</b>所が見つかります。', null, ['体験']),
      T('画面の写真で比べる', 'Screenshots', '幅ごとに画面の写真を自動で撮り、直す前後を比べます。くわしくは <a href="testing.html">テスト辞典</a> へ。', 'Playwright で、トップ・一覧・詳細・フォームの4画面を、幅 320・375・768・1280px で撮影し、前回と比べるテストを作って。', ['自動化']),
    ]),
  ] });
// 出典・確認日・確認の程度
VD.annotate(TABS, {"押せる大きさの判定": {"source": [["W3C（WCAG 2.2 の 2.5.8）", "https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum"], ["Android の目安", "https://support.google.com/accessibility/android/answer/7101858"]], "checked": "2026年12月2日", "verify": "Apple の 44pt は、公開されている目安を検索結果で確認しました。"}, "キーボードが出るとボタンが隠れる": {"source": [["Chrome for Developers", "https://developer.chrome.com/blog/viewport-resize-behavior"], ["Can I use", "https://caniuse.com/mdn-html_elements_meta_name_viewport_interactive-widget"]], "checked": "2026年12月2日", "verify": "iPhone の Safari が対応していないのは 26.5 までの情報です。実機では確かめていません。"}, "下に固定したボタンの余白": {"source": [["Chrome for Developers", "https://developer.chrome.com/docs/css-ui/edge-to-edge"]], "checked": "2026年12月2日", "verify": "実機では確かめていません。"}});
})();

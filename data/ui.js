/* UIコンポーネント辞典 */
(function(){
const $ = (el, s) => el.querySelector(s), $$ = (el, s) => [...el.querySelectorAll(s)];
const AVC = ['#0b6e70', '#b3401a', '#2b57a7', '#8a5a00', '#3f6b2f'];
/* 見本の中の線のアイコン（太さをそろえる。絵文字は端末で絵が変わるので使わない） */
const IC = { pen:'M4 20l1-4.5L16.5 4 20 7.5 8.5 19zM14 6.5l3.5 3.5', share:'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8', more:'M5 12h.01M12 12h.01M19 12h.01', plus:'M12 5v14M5 12h14', eye:'M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12zM12 9a3 3 0 1 1 0 6a3 3 0 0 1 0-6z', eyeoff:'M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12zM12 9a3 3 0 1 1 0 6a3 3 0 0 1 0-6zM4 3l16 18', search:'M10.5 4a6.5 6.5 0 1 1 0 13a6.5 6.5 0 0 1 0-13zM15.5 15.5L21 21', upload:'M12 16V5M7.5 9.5L12 5l4.5 4.5M4 16v4h16v-4', download:'M12 4v11M7.5 10.5L12 15l4.5-4.5M4 20h16', user:'M12 4a4 4 0 1 1 0 8a4 4 0 0 1 0-8zM4 21c0-4 3.5-6 8-6s8 2 8 6', gear:'M4 7h9M17 7h3M4 17h3M11 17h9M13 7a2 2 0 1 0 4 0a2 2 0 0 0-4 0M7 17a2 2 0 1 0 4 0a2 2 0 0 0-4 0', logout:'M13 4H5v16h8M10 12h11M17 8l4 4-4 4', doc:'M6 3h8l4 4v14H6zM14 3v4h4', moon:'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z', home:'M3 11l9-7 9 7v9h-6v-6H9v6H3z', folder:'M3 5h6l2 3h10v11H3z', mail:'M3 5h18v14H3zM3 6.5l9 7 9-7', fold:'M11 6l-6 6 6 6M18 6l-6 6 6 6', unfold:'M6 6l6 6-6 6M13 6l6 6-6 6', heart:'M12 20S4 15 4 9a4.2 4.2 0 0 1 8-2a4.2 4.2 0 0 1 8 2c0 6-8 11-8 11z', bell:'M6 17v-6a6 6 0 1 1 12 0v6l2 2H4zM10 22h4', copy:'M9 9h11v11H9zM5 15H4V4h11v1', inbox:'M3 13l3-8h12l3 8v6H3zM3 13h5l1.5 3h5L16 13h5', cut:'M8 8l12 12M20 4L8 16M6 4a2.5 2.5 0 1 1 0 5a2.5 2.5 0 0 1 0-5zM6 15a2.5 2.5 0 1 1 0 5a2.5 2.5 0 0 1 0-5z', paste:'M8 5H5v16h14V5h-3M9 3h6v4H9z', trash:'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6', menu:'M4 7h16M4 12h16M4 17h16', reload:'M20 12a8 8 0 1 1-2.5-5.8M20 3v5h-5', check:'M5 12.5l4.5 4.5L19 7.5', warn:'M12 4l9 16H3zM12 10v4M12 17h.01' };
const I = (n) => `<svg class="uc-ic" viewBox="0 0 24 24" aria-hidden="true"${n === 'more' ? ' style="stroke-width:3"' : ''}><path d="${IC[n]}"/></svg>`;
window.UCI = I;

TABS.push({
  id:'input', label:'ボタン・入力', icon:'⌨',
  intro:'ユーザーが<b>押す・選ぶ・入力する</b>ための部品。正式名称で頼むと、AIは状態（ホバー・無効・エラー）やアクセシビリティまで含めて作ってくれます。見本はすべて操作できます。 ボタンやラベルの言葉の選び方は <a href="ux-writing.html#buttons">UXライティング辞典</a> へ。',
  sections:[
    { title:'ボタン', items:[
      { name:'ボタンの種類', en:'Primary / Secondary / Outline / Ghost / Link / Danger', h:176, demo:'<div class="uc uc-row"><button class="uc-btn">Primary</button><button class="uc-btn sec">Secondary</button><button class="uc-btn out">Outline</button><button class="uc-btn ghost">Ghost</button><button class="uc-btn link">Link</button><button class="uc-btn danger">削除</button></div>', tags:['基本'],
        desc:'重要度で見た目を変える。<b>1画面にPrimary（最も押してほしいボタン）は1つ</b>が原則。破壊的な操作（削除）は赤のDangerにする。', prompt:'ボタンを primary / secondary / outline / ghost / link / danger の6種類のバリアントと sm / md / lg の3サイズで作れる共通コンポーネントにして。' },
      { name:'ボタンの状態', en:'States: hover / active / focus / disabled / loading', h:140, demo:'<div class="uc uc-row"><button class="uc-btn">通常</button><button class="uc-btn" disabled>無効（disabled）</button><button class="uc-btn"><span class="uc-spin"></span>送信中…</button></div>', tags:['必須'],
        desc:'通常・ホバー・押下・フォーカス（キーボード操作時の枠）・無効・読み込み中。<b>送信中は無効化して二重送信を防ぐ</b>。', prompt:'送信ボタンを押したら、ボタン内にスピナーと「送信中…」を表示して無効化し、完了したら元に戻して。キーボード操作時のフォーカスリングも付けて。',
        code:'button:focus-visible { outline: 3px solid #0f8b8d66; outline-offset: 2px; }\nbutton:disabled { opacity: .45; cursor: not-allowed; }' },
      { name:'アイコンボタン／FAB', en:'Icon Button / Floating Action Button', h:140, demo:'<div class="uc uc-row"><button class="uc-btn out uc-icon" aria-label="編集">' + I('pen') + '</button><button class="uc-btn out uc-icon" aria-label="共有">' + I('share') + '</button><button class="uc-btn ghost uc-icon" aria-label="その他">' + I('more') + '</button><button class="uc-btn uc-fab" aria-label="新規作成">' + I('plus') + '</button></div>', tags:['aria-label'],
        desc:'アイコンだけのボタン。<b>意味が伝わるよう aria-label（読み上げ用の名前）やツールチップ</b>を付ける。FABは画面右下に浮かぶ主要操作ボタン（新規作成など）。', prompt:'右下に固定の丸いFAB（＋）を置いて、押すと新規作成のモーダルを開いて。アイコンボタンにはaria-labelとツールチップを付けて。' },
      { name:'セグメンテッドコントロール', en:'Segmented Control / Button Group', h:130, demo:'<div class="uc uc-seg"><button class="on">日</button><button>週</button><button>月</button><button>年</button></div>', tags:['切替'],
        init:(el) => $$(el, '.uc-seg button').forEach(b => b.onclick = () => { $$(el, '.uc-seg button').forEach(x => x.classList.toggle('on', x === b)); }),
        desc:'2〜5個の選択肢から1つを選ぶ、ボタンが連結した切替。表示期間の切替、リスト/グリッド表示の切替に。', prompt:'グラフの期間を「日・週・月・年」で切り替えるセグメンテッドコントロールを作って。選択中は白い背景が滑らかに移動するように。' },
    ]},
    { title:'選択する', items:[
      { name:'トグルスイッチ', en:'Toggle Switch', h:130, demo:'<div class="uc uc-col" style="width:auto"><label class="uc-label"><span class="uc-switch"><input type="checkbox" checked role="switch"><span></span></span>通知を受け取る</label><label class="uc-label"><span class="uc-switch"><input type="checkbox" role="switch"><span></span></span>ダークモード</label></div>', tags:['ON/OFF'],
        desc:'ON/OFFを<b>即座に反映</b>する設定に使う。「保存」ボタンが必要な場面ではチェックボックスの方が適切。', prompt:'設定画面のON/OFFはトグルスイッチにして、切り替えた瞬間に保存して「保存しました」とトーストを出して。role="switch"も付けて。',
        code:'<label><input type="checkbox" role="switch"> 通知を受け取る</label>' },
      { name:'チェックボックス／ラジオボタン', en:'Checkbox / Radio Button', h:150, demo:'<div class="uc uc-col" style="width:auto;gap:10px"><label class="uc-label"><input type="checkbox" class="uc-check" checked>利用規約に同意する</label><label class="uc-label"><input type="checkbox" class="uc-check">メールを受け取る</label><div class="uc-row" style="justify-content:flex-start"><label class="uc-label"><input type="radio" name="ucr" class="uc-radio" checked>月払い</label><label class="uc-label"><input type="radio" name="ucr" class="uc-radio">年払い</label></div></div>', tags:['複数選択','単一選択'],
        desc:'<b>チェックボックス＝複数選べる</b>、<b>ラジオボタン＝1つだけ選ぶ</b>。ラベル部分をクリックしても反応するよう label で囲む。', prompt:'チェックボックスとラジオボタンをブランドカラーのカスタムデザインにして。ラベルクリックでも切り替わり、キーボードでも操作できるようにして。' },
      { name:'スライダー', en:'Range Slider', h:130, demo:'<div class="uc uc-col"><div style="display:flex;justify-content:space-between"><span>音量</span><b class="v">60</b></div><input type="range" class="uc-range" value="60"></div>', tags:['連続値'],
        init:(el) => { const r = $(el, 'input'), v = $(el, '.v'); r.oninput = () => v.textContent = r.value; },
        desc:'範囲の中から値を選ぶ。音量・明るさ・価格帯（2つのつまみの範囲スライダー）に。正確な数値入力が必要な場合は数値欄も併設する。', prompt:'価格帯を選ぶ「最小〜最大」の2つのつまみがある範囲スライダーを作って。現在値を上に表示して。' },
      { name:'数量ステッパー', en:'Number Stepper / Quantity Input', h:130, demo:'<div class="uc uc-num"><button aria-label="減らす">−</button><output>1</output><button aria-label="増やす">＋</button></div>', tags:['カート'],
        init:(el) => { const o = $(el, 'output'); const [m, p] = $$(el, 'button'); m.onclick = () => o.textContent = Math.max(0, +o.textContent - 1); p.onclick = () => o.textContent = Math.min(99, +o.textContent + 1); },
        desc:'＋／−で数を増減。ECサイトのカートの数量、人数選択に。最小・最大値を決めておく。', prompt:'カートの数量を−/＋ボタンで1〜99の範囲で変更できるステッパーにして、変更したら小計を自動で再計算して。' },
      { name:'セレクト（プルダウン）', en:'Select / Dropdown', h:130, demo:'<div class="uc uc-col"><select class="uc-select"><option>都道府県を選択</option><option>東京都</option><option>大阪府</option><option>福岡県</option></select></div>', tags:['標準部品'],
        desc:'多くの選択肢から1つを選ぶ。選択肢が少ない（5個以下）ならラジオボタンの方が一目で分かる。', prompt:'都道府県をセレクトボックスで選べるようにして、47都道府県を地方ごとに optgroup で分けて。' },
      { name:'オートコンプリート（コンボボックス）', en:'Autocomplete / Combobox', h:210, stage:'free', demo:'<div class="uc" style="position:absolute;inset:0;display:grid;place-items:start center;padding-top:30px"><div class="uc-combo"><input class="uc-input" aria-label="駅名" placeholder="駅名を入力（例：し）" ><ul class="uc-list" hidden></ul></div></div>', tags:['検索補完'],
        init:(el) => { const data = ['新宿','渋谷','品川','新橋','池袋','上野','東京','秋葉原','四ツ谷','新大久保','下北沢','汐留']; const inp = $(el, 'input'), ul = $(el, 'ul'); inp.oninput = () => { const q = inp.value.trim(); const hits = q ? data.filter(d => d.includes(q) || toHira(d).includes(q)) : []; ul.hidden = !hits.length; ul.innerHTML = hits.map(h => `<li>${h.replace(q, '<mark>' + q + '</mark>')}</li>`).join(''); $$(ul, 'li').forEach(li => li.onclick = () => { inp.value = li.textContent; ul.hidden = true; }); }; function toHira(s){ return ({'新宿':'しんじゅく','渋谷':'しぶや','品川':'しながわ','新橋':'しんばし','池袋':'いけぶくろ','上野':'うえの','東京':'とうきょう','秋葉原':'あきはばら','四ツ谷':'よつや','新大久保':'しんおおくぼ','下北沢':'しもきたざわ','汐留':'しおどめ'})[s] || s; } },
        desc:'入力に合わせて候補を絞り込んで表示する。駅名・住所・タグ・ユーザー名の入力に。キーボードの↑↓とEnterで選べるようにするのが親切。', prompt:'駅名入力欄に、入力に応じて候補をドロップダウン表示するオートコンプリートを付けて。ひらがなでも漢字にヒットし、↑↓キーとEnterで選択できるように。' },
      { name:'星評価', en:'Star Rating', h:130, demo:'<div class="uc uc-col" style="width:auto;align-items:center"><div class="uc-stars"><span>★</span><span>★</span><span>★</span><span>★</span><span>★</span></div><small class="v" style="color:var(--muted)">クリックで評価</small></div>', tags:['レビュー'],
        init:(el) => { const ss = $$(el, '.uc-stars span'), v = $(el, '.v'); ss.forEach((s, i) => { s.onclick = () => { ss.forEach((x, j) => x.classList.toggle('on', j <= i)); v.textContent = (i + 1) + ' / 5'; }; s.onmouseenter = () => ss.forEach((x, j) => x.style.color = j <= i ? '#d98a00' : ''); }); $(el, '.uc-stars').onmouseleave = () => ss.forEach(x => x.style.color = ''); },
        desc:'5段階の星で評価する。ホバーで仮表示、クリックで確定。表示用（平均3.5など）は半分の星も使う。', prompt:'レビュー投稿フォームに5段階の星評価を付けて。ホバーで仮表示、クリックで確定、キーボードの←→でも変更できるように。' },
    ]},
    { title:'入力する', items:[
      { name:'テキストフィールド（フローティングラベル）', en:'Text Field / Floating Label', h:150, demo:'<div class="uc uc-field"><input class="uc-input" placeholder=" " id="ucf1"><label for="ucf1">メールアドレス</label><div class="help">ログインに使います</div></div>', tags:['フォーム'],
        desc:'入力すると<b>ラベルが枠の上に移動</b>する入力欄。省スペースでラベルが消えない。補足（ヘルプテキスト）やエラーは下に表示する。', prompt:'フォームの入力欄をフローティングラベル付きにして、フォーカス時にブランドカラーの枠とリングを表示して。',
        code:'.field input:focus + label,\n.field input:not(:placeholder-shown) + label { top:-8px; font-size:11px; }' },
      { name:'入力チェック（バリデーション）', en:'Inline Validation', h:150, demo:'<div class="uc uc-field"><input class="uc-input" placeholder=" " id="ucf2" type="email"><label for="ucf2">メールアドレス</label><div class="help">入力するとその場でチェックします</div></div>', tags:['エラー表示'],
        init:(el) => { const f = $(el, '.uc-field'), i = $(el, 'input'), h = $(el, '.help'); i.oninput = () => { const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value); f.classList.toggle('ok', ok); f.classList.toggle('err', !ok && i.value.length > 0); h.textContent = !i.value ? '入力するとその場でチェックします' : ok ? '✓ 正しい形式です' : '「@」と「.」を含む形式で入力してください'; }; },
        desc:'入力中・入力後にその場で正誤を表示する。<b>何が間違っていて、どう直せばいいか</b>を具体的に書く（「無効な値」ではなく「8文字以上で入力してください」）。', prompt:'会員登録フォームに入力チェックを付けて。メール形式・パスワード8文字以上・確認用パスワードの一致を、入力欄から離れたタイミングで判定し、エラーは欄の下に赤字で具体的に表示して（Zod使用）。' },
      { name:'パスワード表示切替', en:'Password Visibility Toggle', h:130, demo:'<div class="uc uc-field"><input class="uc-input" placeholder=" " id="ucf3" type="password" value="vibecoding"><label for="ucf3">パスワード</label><button class="uc-eye" aria-label="パスワードを表示">' + I('eye') + '</button></div>', tags:['ログイン'],
        init:(el) => { const i = $(el, 'input'), b = $(el, '.uc-eye'); b.onclick = () => { const s = i.type === 'password'; i.type = s ? 'text' : 'password'; b.innerHTML = I(s ? 'eyeoff' : 'eye'); }; },
        desc:'目のアイコンでパスワードの表示・非表示を切り替える。入力ミスを減らせる。', prompt:'パスワード欄に目のアイコンを付けて、押すと表示・非表示を切り替えられるようにして。' },
      { name:'検索ボックス', en:'Search Input', h:130, demo:'<div class="uc uc-search">' + I('search') + '<input class="uc-input" placeholder="キーワードで検索"><button class="clr" aria-label="クリア">×</button></div>', tags:['クリアボタン'],
        init:(el) => { const s = $(el, '.uc-search'), i = $(el, 'input'); i.oninput = () => s.classList.toggle('has', !!i.value); $(el, '.clr').onclick = () => { i.value = ''; s.classList.remove('has'); i.focus(); }; },
        desc:'虫眼鏡アイコンと、入力があるときだけ出る×（クリア）ボタン。入力のたびに検索するなら、少し待ってから実行（デバウンス）する。', prompt:'検索ボックスに入力したら300ms待ってから（デバウンス）一覧を絞り込んで。×ボタンでクリア、Escキーでもクリアできるように。' },
      { name:'自動で伸びるテキストエリア＋文字数', en:'Auto-resize Textarea / Character Counter', h:160, demo:'<div class="uc uc-col"><textarea class="uc-ta" rows="1" placeholder="いまどうしてる？（最大60文字）"></textarea><div class="uc-count">0 / 60</div></div>', tags:['SNS投稿'],
        init:(el) => { const t = $(el, 'textarea'), c = $(el, '.uc-count'); t.oninput = () => { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 100) + 'px'; c.textContent = t.value.length + ' / 60'; c.classList.toggle('over', t.value.length > 60); }; },
        desc:'入力量に合わせて高さが伸びる入力欄と、残り文字数の表示。投稿フォームやチャットの入力欄に。CSSの <code>field-sizing: content</code> なら、JSなしの1行で書ける。2026年6月に、主なブラウザの全部がそろった。', source:[['Web Platform Status（field-sizing）', 'https://webstatus.dev/features/field-sizing']], checked:'2026年12月29日', prompt:'投稿欄を入力に合わせて自動で高さが伸びるテキストエリアにして、右下に「12 / 140」の文字数カウンターを表示し、超えたら赤字にして投稿ボタンを無効化して。',
        code:'textarea { field-sizing: content; min-height: 2.5em; max-height: 10em; } /* この1行で、書いた分だけ伸びる */' },
      { name:'タグ入力', en:'Tag Input / Chips Input', h:150, demo:'<div class="uc uc-tags"><span class="uc-chip">React<button aria-label="削除">×</button></span><span class="uc-chip">デザイン<button aria-label="削除">×</button></span><input placeholder="入力してEnter"></div>', tags:['複数の値'],
        init:(el) => { const box = $(el, '.uc-tags'), i = $(el, 'input'); const bind = (c) => $(c, 'button').onclick = () => c.remove(); $$(el, '.uc-chip').forEach(bind); i.onkeydown = (e) => { if (e.key === 'Enter' && i.value.trim()){ e.preventDefault(); const c = document.createElement('span'); c.className = 'uc-chip'; c.innerHTML = `${i.value.trim().replace(/</g, '&lt;')}<button aria-label="削除">×</button>`; bind(c); box.insertBefore(c, i); i.value = ''; } else if (e.key === 'Backspace' && !i.value){ const last = i.previousElementSibling; if (last) last.remove(); } }; },
        desc:'Enterで値がチップ（タグ）になり、×で削除。記事のタグ、スキル、宛先メールアドレスの入力に。', prompt:'記事のタグを入力してEnterでチップとして追加、×やBackspaceで削除できるタグ入力欄を作って。重複は追加しないで。' },
      { name:'認証コード入力（OTP）', en:'OTP / Verification Code Input', h:140, demo:'<div class="uc uc-otp">' + '<input maxlength="1" inputmode="numeric">'.repeat(6) + '</div>', tags:['2段階認証'],
        init:(el) => { const ins = $$(el, 'input'); ins.forEach((i, k) => { i.oninput = () => { i.value = i.value.replace(/\D/g, ''); if (i.value && ins[k + 1]) ins[k + 1].focus(); }; i.onkeydown = (e) => { if (e.key === 'Backspace' && !i.value && ins[k - 1]) ins[k - 1].focus(); }; i.onpaste = (e) => { const t = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6); if (t){ e.preventDefault(); [...t].forEach((ch, j) => ins[j] && (ins[j].value = ch)); ins[Math.min(t.length, 5)].focus(); } }; }); },
        desc:'6桁などの確認コードを1文字ずつの枠で入力。入力すると次の枠へ自動移動、貼り付けで全部埋まるようにする。', prompt:'6桁の認証コード入力欄を作って。数字のみ、入力で次の枠へ自動移動、Backspaceで前へ戻る、6桁を貼り付けたら全部の枠に入るように。autocomplete="one-time-code"も付けて。' },
      { name:'ファイルアップロード（ドロップゾーン）', en:'File Upload / Dropzone', h:150, demo:'<label class="uc uc-drop">' + I('upload') + ' ファイルをドラッグ＆ドロップ<br><small>またはクリックして選択</small><input type="file" hidden></label>', tags:['ドラッグ&ドロップ'],
        init:(el) => { const d = $(el, '.uc-drop'), i = $(el, 'input'); const show = (f) => { if (f) d.innerHTML = `✓ ${f.name}<br><small>${Math.round(f.size / 1024)}KB（送信はされません）</small>`; }; i.onchange = () => show(i.files[0]); d.ondragover = (e) => { e.preventDefault(); d.classList.add('on'); }; d.ondragleave = () => d.classList.remove('on'); d.ondrop = (e) => { e.preventDefault(); d.classList.remove('on'); show(e.dataTransfer.files[0]); }; },
        desc:'ファイルをドラッグして置くか、クリックして選ぶ領域。画像ならプレビュー、複数ファイル、進捗バー、サイズ・形式の制限表示も。', prompt:'画像のアップロード欄をドロップゾーンにして、ドロップした画像のサムネイルをプレビュー表示、5MB超えやjpg/png以外はエラー表示にして。' },
      { name:'日付・時刻・色の入力', en:'Date / Time / Color Picker', h:160, demo:'<div class="uc uc-col" style="width:auto"><input type="date" class="uc-input" aria-label="日付"><div class="uc-row" style="justify-content:flex-start"><input type="time" class="uc-input" style="width:auto" aria-label="時刻"><input type="color" value="#0f8b8d" class="uc-color" aria-label="色"></div></div>', tags:['標準部品'],
        desc:'<code>type="date"</code> などのHTML標準部品なら、スマホではOSのピッカーが開き、JSなしで使える。デザインを統一したい・範囲選択したい場合はライブラリ（react-day-picker 等）。', prompt:'予約フォームの日付は input type="date" で、今日より前は選べない（min属性）ようにして。時間は30分刻みのセレクトで。' },
    ]},
  ]
});

TABS.push({
  id:'nav', label:'ナビゲーション', icon:'☰',
  intro:'サイトやアプリの中を<b>移動するための部品</b>。「今どこにいるか」「次にどこへ行けるか」が分かることが大切です。',
  sections:[
    { title:'ヘッダー・メニュー', items:[
      { name:'ナビゲーションバー（ヘッダー）', en:'Navbar / Header', h:120, demo:'<div class="uc uc-nav"><b>◆ Logo</b><div class="links"><span class="on">ホーム</span><span>機能</span><span>料金</span></div><button class="uc-btn sm">ログイン</button></div>', tags:['全ページ共通'],
        desc:'左にロゴ、中央または右にメニュー、右端に主要ボタン（ログイン・CTA）。現在のページは太字や下線で示す。', prompt:'ヘッダーを作って。左にロゴ、中央にメニュー（現在ページを強調）、右にログインボタン。スクロールで背景が半透明白＋ぼかしになり、スマホではハンバーガーメニューに切り替えて。' },
      { name:'ハンバーガーメニュー', en:'Hamburger Menu', h:130, demo:'<button class="uc-burger" aria-label="メニュー" aria-expanded="false"><i></i><i></i><i></i></button>', tags:['スマホ'], hint:'クリックしてみて',
        init:(el) => { const b = $(el, '.uc-burger'); b.onclick = () => { const o = b.classList.toggle('open'); b.setAttribute('aria-expanded', o); }; },
        desc:'3本線のアイコン。押すとメニューが開き、アイコンは×に変形するのが定番。<code>aria-expanded</code> で開閉状態を読み上げに伝える。', prompt:'スマホ表示ではハンバーガーボタンにして、押すと×に変形しながら全画面メニューがフェードインするようにして。メニューを開いている間は背景のスクロールを止めて。' },
      { name:'ドロップダウンメニュー', en:'Dropdown Menu', h:214, stage:'free', demo:'<div class="uc" style="position:absolute;inset:0;display:flex;justify-content:center;align-items:flex-start;padding-top:24px"><div class="uc-menuwrap"><button class="uc-btn out">アカウント ▾</button></div></div>', tags:['外側クリックで閉じる'], hint:'クリックしてみて',
        init:(el) => { const w = $(el, '.uc-menuwrap'), b = $(w, 'button'); let m = null; const close = () => { if (m){ m.remove(); m = null; } }; b.onclick = (e) => { e.stopPropagation(); if (m) return close(); m = document.createElement('div'); m.className = 'uc-menu'; m.innerHTML = `<button>${I('user')} プロフィール<kbd>⌘P</kbd></button><button>${I('gear')} 設定</button><hr><button class="danger">${I('logout')} ログアウト</button>`; w.append(m); $$(m, 'button').forEach(x => x.onclick = close); }; el.addEventListener('click', (e) => { if (m && !w.contains(e.target)) close(); }); },
        desc:'ボタンを押すと下に選択肢の一覧が開く。<b>外側クリック・Escキーで閉じる</b>、↑↓キーで選べると使いやすい。Radix UIやshadcn/uiのDropdownMenuを使うと全部入り。', prompt:'右上のアバターを押すと「プロフィール・設定・ログアウト」のドロップダウンメニューが開くようにして。外側クリックとEscで閉じ、キーボードの↑↓で選択できるように（shadcn/uiのDropdownMenuを使用）。' },
      { name:'コマンドパレット', en:'Command Palette (⌘K)', h:200, stage:'free', demo:'<div class="uc" style="position:absolute;inset:0;display:grid;place-items:center"><div class="uc-cmd"><input placeholder="コマンドを検索…（↑↓で選択）"><ul></ul></div></div>', tags:['上級者向け','ショートカット'],
        init:(el) => { const cmds = [['doc','新規ドキュメント','⌘N'],['search','ファイルを検索','⌘P'],['moon','ダークモード切替','⌘D'],['gear','設定を開く','⌘,'],['logout','ログアウト','']]; const i = $(el, 'input'), ul = $(el, 'ul'); let k = 0; const draw = () => { const q = i.value; const hits = cmds.filter(c => c[1].includes(q)); k = Math.min(k, Math.max(0, hits.length - 1)); ul.innerHTML = hits.map((c, j) => `<li class="${j === k ? 'on' : ''}">${I(c[0])} ${c[1]}<kbd>${c[2]}</kbd></li>`).join('') || '<li>見つかりません</li>'; }; i.oninput = () => { k = 0; draw(); }; i.onkeydown = (e) => { if (e.key === 'ArrowDown'){ k++; draw(); e.preventDefault(); } if (e.key === 'ArrowUp'){ k = Math.max(0, k - 1); draw(); e.preventDefault(); } }; draw(); },
        desc:'<kbd>⌘</kbd>+<kbd>K</kbd>（Ctrl+K）で開く検索窓から、あらゆる操作を文字で呼び出す。VS Code、Notion、Linearなどで定番。cmdkライブラリで簡単に作れる。', prompt:'Ctrl+K / ⌘+K でコマンドパレットを開き、ページ移動や操作（新規作成・テーマ切替）を検索して実行できるようにして（cmdk使用）。' },
    ]},
    { title:'ページ内・階層の移動', items:[
      { name:'タブ', en:'Tabs', h:150, demo:'<div class="uc uc-tabs"><div class="bar" role="tablist"><button class="on" role="tab">概要</button><button role="tab">レビュー</button><button role="tab">仕様</button><i class="ind"></i></div><div class="pane">商品の概要が表示されます。</div></div>', tags:['切替'],
        init:(el) => { const bs = $$(el, '.bar button'), ind = $(el, '.ind'), p = $(el, '.pane'); const txt = ['商品の概要が表示されます。', '★4.6（128件のレビュー）', 'サイズ：W30×H20cm / 重さ：450g']; const go = (i) => { bs.forEach((b, j) => b.classList.toggle('on', i === j)); ind.style.left = bs[i].offsetLeft + 'px'; ind.style.width = bs[i].offsetWidth + 'px'; p.textContent = txt[i]; }; bs.forEach((b, i) => b.onclick = () => go(i)); requestAnimationFrame(() => go(0)); },
        desc:'同じ場所で表示内容を切り替える。下線（インジケーター）が滑らかに移動すると今どこを見ているかが分かりやすい。この辞典のカテゴリ切替もタブ。', prompt:'商品詳細ページに「概要・レビュー・仕様」のタブを作って。下線が選択中のタブへ滑らかに移動し、←→キーでもタブを移動できるようにして（role="tablist"等のARIA属性も）。' },
      { name:'パンくずリスト', en:'Breadcrumb', h:110, demo:'<nav class="uc uc-crumb" aria-label="パンくず"><a>ホーム</a>›<a>家電</a>›<a>キッチン家電</a>›<b>電気ケトル</b></nav>', tags:['SEOにも効く'],
        desc:'今いるページまでの階層を表示し、上の階層へ戻れるようにする。構造化データ（BreadcrumbList）を付けると検索結果にも表示される。', prompt:'商品ページの上部にパンくずリストを付けて、JSON-LDの BreadcrumbList 構造化データも出力して。' },
      { name:'ページネーション', en:'Pagination', h:120, demo:'<div class="uc uc-pager"></div>', tags:['一覧'],
        init:(el) => { const box = $(el, '.uc-pager'); let cur = 4; const N = 12; const draw = () => { const pages = [1, cur - 1, cur, cur + 1, N].filter((p, i, a) => p >= 1 && p <= N && a.indexOf(p) === i).sort((a, b) => a - b); let h = `<button ${cur === 1 ? 'disabled' : ''} data-p="${cur - 1}">‹</button>`; let last = 0; pages.forEach(p => { if (p - last > 1) h += '<span>…</span>'; h += `<button class="${p === cur ? 'on' : ''}" data-p="${p}">${p}</button>`; last = p; }); h += `<button ${cur === N ? 'disabled' : ''} data-p="${cur + 1}">›</button>`; box.innerHTML = h; $$(box, 'button').forEach(b => b.onclick = () => { cur = +b.dataset.p; draw(); }); }; draw(); },
        desc:'長い一覧をページに分けて移動する。数が多いときは「…」で省略。最近は「もっと見る」ボタンや無限スクロールも多い。', prompt:'記事一覧を1ページ20件のページネーションにして、ページ番号はURLの ?page= に反映して。前後・最初・最後のボタンと「…」の省略も。' },
      { name:'ステッパー（進捗ステップ）', en:'Stepper / Progress Steps', h:150, demo:'<div class="uc uc-col" style="width:94%;align-items:center"><div class="uc-steps"><div class="st done"><i>✓</i>カート</div><div class="st cur"><i>2</i>お届け先</div><div class="st"><i>3</i>支払い</div><div class="st"><i>4</i>確認</div></div><div class="uc-row"><button class="uc-btn out sm">戻る</button><button class="uc-btn sm">次へ</button></div></div>', tags:['手続き'],
        init:(el) => { const st = $$(el, '.st'); let k = 1; const draw = () => st.forEach((s, i) => { s.className = 'st' + (i < k ? ' done' : i === k ? ' cur' : ''); $(s, 'i').textContent = i < k ? '✓' : i + 1; }); const [b, n] = $$(el, '.uc-btn'); b.onclick = () => { k = Math.max(0, k - 1); draw(); }; n.onclick = () => { k = Math.min(st.length, k + 1); draw(); }; },
        desc:'複数の手順のうち、今どこまで進んだかを示す。購入手続き、会員登録、初期設定（オンボーディング）に。', prompt:'会員登録を「アカウント・プロフィール・確認」の3ステップのウィザードにして、上部にステッパーを表示し、各ステップで入力チェックしてから次へ進めるようにして。' },
      { name:'サイドバー（折りたたみ）', en:'Collapsible Sidebar', h:214, stage:'free', demo:'<div class="uc uc-side"><nav><a class="on"><i>' + I('home') + '</i><span>ダッシュボード</span></a><a><i>' + I('folder') + '</i><span>プロジェクト</span></a><a><i>' + I('mail') + '</i><span>メッセージ</span></a><a><i>' + I('gear') + '</i><span>設定</span></a><a class="tg" style="margin-top:auto"><i>' + I('fold') + '</i><span>折りたたむ</span></a></nav><main>メイン領域。サイドバーを折りたたむとアイコンだけになり、作業スペースが広がります。</main></div>', tags:['管理画面'],
        init:(el) => { const s = $(el, '.uc-side'); $(el, '.tg').onclick = () => { const m = s.classList.toggle('mini'); $(el, '.tg i').innerHTML = I(m ? 'unfold' : 'fold'); }; $$(el, 'nav a:not(.tg)').forEach(a => a.onclick = () => $$(el, 'nav a').forEach(x => x.classList.toggle('on', x === a))); },
        desc:'左側の縦メニュー。折りたたむとアイコンだけになる。管理画面・SaaS・ドキュメントで定番。状態はlocalStorageに保存しておくと親切。', prompt:'管理画面の左サイドバーを折りたたみ可能にして、折りたたみ時はアイコンだけ＋ホバーでツールチップ。状態はlocalStorageに保存して。' },
      { name:'ボトムタブバー', en:'Bottom Tab Bar', h:220, stage:'free', demo:'<div class="uc uc-bottom"><div class="scr">ホーム</div><div class="tb"><button class="on"><b>' + I('home') + '</b>ホーム</button><button><b>' + I('search') + '</b>検索</button><button><b>' + I('heart') + '</b>お気に入り</button><button><b>' + I('user') + '</b>マイページ</button></div></div>', tags:['スマホアプリ'],
        init:(el) => { const bs = $$(el, '.tb button'), sc = $(el, '.scr'); bs.forEach(b => b.onclick = () => { bs.forEach(x => x.classList.toggle('on', x === b)); sc.textContent = b.textContent.trim(); }); },
        desc:'スマホ画面の下部に固定するメインメニュー（3〜5個）。<b>親指で届きやすい</b>。iPhoneのホームバーに重ならないよう余白を取る。', prompt:'スマホ表示のときだけ画面下部に固定のタブバー（ホーム・検索・お気に入り・マイページ）を表示して、env(safe-area-inset-bottom)で余白を確保して。' },
    ]},
  ]
});

TABS.push({
  id:'display', label:'表示・コンテンツ', icon:'▤',
  intro:'情報を<b>見せる・整理する</b>ための部品。同じ情報でも、適した部品を選ぶと格段に読みやすくなります。',
  sections:[
    { title:'まとまりを見せる', items:[
      { name:'カード', en:'Card', h:234, demo:'<div class="uc uc-card"><svg class="img" viewBox="0 0 240 92" preserveAspectRatio="xMidYMid slice" role="img" aria-label="ドリッパーとガラスの器の絵"><path fill="#cfdde6" d="M0 0h240v92H0z"/><path fill="#8a5a3c" d="M0 76h240v16H0z"/><path fill="#fff" d="M84 14h72l-22 34h-28z"/><path fill="none" stroke="#fff" stroke-width="6" d="M154 20h14v14h-20"/><path fill="#1f2328" d="M98 48h44v4H98z"/><path fill="#eef3f6" d="M102 52h36l8 28H94z"/><path fill="#6b3f22" d="M98 66h44l4 14H94z"/></svg><div class="bd"><b>ハンドドリップセット</b><small>コーヒー器具 ・ 在庫あり</small><div class="ft"><span class="price">¥3,980</span><button class="uc-btn sm">カートへ</button></div></div></div>', tags:['最頻出'],
        desc:'画像・タイトル・説明・操作をひとまとまりにした箱。商品・記事・プロフィールの一覧に。カード全体をクリック可能にするなら中のボタンとの関係に注意。', prompt:'商品カードを作って。上に16:9の画像、下に商品名（2行で省略）・カテゴリ・価格・「カートへ」ボタン。ホバーで少し浮き上がるように。' },
      { name:'アコーディオン', en:'Accordion / Disclosure', h:236, demo:'<div class="uc uc-acc"><details open><summary>送料はいくらですか？</summary><p>5,000円以上のご注文で送料無料です。</p></details><details><summary>返品はできますか？</summary><p>到着後14日以内なら返品できます。</p></details><details><summary>支払い方法は？</summary><p>カード・コンビニ・銀行振込に対応しています。</p></details></div>', tags:['FAQ','HTMLだけで可'],
        desc:'見出しを押すと中身が開閉する。FAQ・詳細情報の折りたたみに。HTMLの <code>&lt;details&gt;&lt;summary&gt;</code> ならJSなしで作れる。', prompt:'よくある質問をアコーディオンにして、開閉時に高さがなめらかにアニメーションするようにして。1つ開くと他が閉じるモードも選べるように。',
        code:'<details>\n  <summary>送料はいくらですか？</summary>\n  <p>5,000円以上で送料無料です。</p>\n</details>' },
      { name:'リスト', en:'List / List Item', h:206, demo:`<div class="uc uc-list2">${[['山田 花子','新しいデザイン案を共有しました','2分前'],['佐藤 健','コメントしました','1時間前'],['鈴木 一郎','タスクを完了しました','昨日']].map((r, i) => `<div><span class="uc-av" style="background:${AVC[i]}">${r[0][0]}</span><div><b>${r[0]}</b><small>${r[1]}</small></div><span class="r">${r[2]}</span></div>`).join('')}</div>`, tags:['一覧'],
        desc:'同じ形の項目を縦に並べる。左にアイコン・アバター、中央に主・副の文字、右に補足（時間・矢印・操作）が基本形。', prompt:'通知一覧を、左にアバター・中央に名前と内容・右に相対時刻のリストで作って。未読は背景色を変えて。' },
      { name:'統計カード（KPI）', en:'Stat / KPI Card', h:150, demo:'<div class="uc uc-kpi"><div><small>今月の売上</small><b>¥1.28M</b><span class="up">▲ 12.4%</span></div><div><small>解約率</small><b>2.1%</b><span class="down">▲ 0.3pt</span></div></div>', tags:['ダッシュボード'],
        desc:'重要な数字を大きく、前期比の増減を色と矢印で。<b>良い変化＝緑、悪い変化＝赤</b>（増えると悪い指標もあるので注意）。', prompt:'ダッシュボードの上部に4つのKPIカード（売上・新規会員・解約率・平均単価）を並べて、前月比を緑/赤の矢印で表示して。小さなスパークラインも付けて。' },
      { name:'テーブル（並べ替え）', en:'Data Table / Sortable', h:210, demo:'<table class="uc uc-table"><thead><tr><th data-k="0">商品 ↕</th><th data-k="1">在庫 ↕</th><th data-k="2">価格 ↕</th></tr></thead><tbody></tbody></table>', tags:['管理画面'],
        init:(el) => { let rows = [['ケトル', 12, 3980], ['マグカップ', 48, 1200], ['豆 200g', 5, 1680], ['ドリッパー', 21, 2200]]; let key = -1, asc = true; const tb = $(el, 'tbody'); const draw = () => tb.innerHTML = rows.map(r => `<tr><td>${r[0]}</td><td class="n">${r[1]}</td><td class="n">¥${r[2].toLocaleString()}</td></tr>`).join(''); $$(el, 'th').forEach(th => th.onclick = () => { const k = +th.dataset.k; asc = key === k ? !asc : true; key = k; rows.sort((a, b) => (a[k] > b[k] ? 1 : -1) * (asc ? 1 : -1)); $$(el, 'th').forEach(t => t.textContent = t.textContent.replace(/ [↕↑↓]$/, '') + (t === th ? (asc ? ' ↑' : ' ↓') : ' ↕')); draw(); }); draw(); },
        desc:'行と列でデータを並べる。見出しクリックで並べ替え、検索、ページ送り、行の選択が定番機能。数値は右揃え。大量データならTanStack Tableなどを使う。', prompt:'注文一覧テーブルを作って。列見出しクリックで昇順/降順の並べ替え、上部に検索、チェックボックスで複数選択して一括削除できるように（TanStack Table使用）。' },
      { name:'タイムライン（アクティビティ）', en:'Activity Feed / Timeline', h:180, demo:'<div class="uc uc-feed"><div><i style="background:#1e9e5a"></i><span><b>注文が発送されました</b><br><small>10月22日 14:20</small></span></div><div><i style="background:var(--accent)"></i><span><b>支払いが完了しました</b><br><small>10月21日 09:12</small></span></div><div><i style="background:var(--border-strong)"></i><span><b>注文を受け付けました</b><br><small>10月21日 09:10</small></span></div></div>', tags:['履歴'],
        desc:'出来事を時系列に縦に並べる。配送状況、変更履歴、操作ログに。', prompt:'注文詳細ページに、受付→支払い→発送→配達完了の配送状況を縦のタイムラインで表示して。完了したステップは緑、未完了はグレーで。' },
    ]},
    { title:'小さな表示部品', items:[
      { name:'アバター', en:'Avatar / Avatar Group', h:130, demo:`<div class="uc uc-row" style="gap:18px"><span class="uc-av" style="background:${AVC[0]}">山<i class="dot"></i></span><div class="uc-avg">${AVC.slice(1, 5).map((c, i) => `<span class="uc-av" style="background:${c}">${'佐鈴高田'[i]}</span>`).join('')}<span class="uc-av" style="background:var(--surface-2);color:var(--muted)">+5</span></div></div>`, tags:['ユーザー'],
        desc:'ユーザーの顔写真や頭文字を丸で表示。オンライン状態の緑のドット、複数人を重ねて表示するグループも定番。画像がないときは頭文字＋色で代替。', prompt:'アバターコンポーネントを作って。画像があれば画像、なければ名前の頭文字と名前から決まる背景色。オンライン状態のドットと、複数人を重ねて「+5」と表示するグループ表示も。' },
      { name:'バッジ・通知ドット', en:'Badge / Notification Count', h:130, demo:'<div class="uc uc-row" style="gap:16px"><span class="uc-badge" style="background:#dcfce7;color:#166534">公開中</span><span class="uc-badge" style="background:#fef3c7;color:#92400e">下書き</span><span class="uc-badge" style="background:#fee2e2;color:#991b1b">期限切れ</span><span class="uc-bell">' + I('bell') + '<b>3</b></span></div>', tags:['状態表示'],
        desc:'状態（公開・下書き）を色付きの小さなラベルで、未読数をアイコンの右上の赤い数字で示す。', prompt:'記事のステータスを「公開中=緑・下書き=黄・期限切れ=赤」のバッジで表示して。ベルアイコンには未読数のバッジ（99以上は99+）を付けて。' },
      { name:'チップ（フィルター）', en:'Chips / Filter Chips', h:130, demo:'<div class="uc uc-filter"><button class="on">すべて</button><button>カフェ</button><button>ラーメン</button><button>居酒屋</button><button>和食</button></div>', tags:['絞り込み'],
        init:(el) => $$(el, 'button').forEach(b => b.onclick = () => b.classList.toggle('on')),
        desc:'押すとON/OFFが切り替わる小さなボタン。検索結果のカテゴリ絞り込みに。複数選択可が一般的。', prompt:'お店一覧の上にジャンルのフィルターチップを横スクロールで並べて、複数選択で絞り込めるようにして。選択状態はURLのクエリにも反映して。' },
      { name:'ツールチップ', en:'Tooltip', h:130, demo:'<div class="uc uc-row" style="gap:20px"><span class="uc-tip" tabindex="0"><button class="uc-btn out uc-icon" aria-label="リンクをコピー">' + I('copy') + '</button><span class="t">リンクをコピー</span></span><span class="uc-tip" tabindex="0"><button class="uc-btn out uc-icon" aria-label="ダウンロード">' + I('download') + '</button><span class="t">ダウンロード</span></span></div>', tags:['補足説明'], hint:'ホバーしてみて',
        desc:'ホバー（またはフォーカス）で小さな説明を表示。アイコンボタンの意味を補う。<b>スマホではホバーできない</b>ので重要な情報は入れない。', prompt:'アイコンボタンにホバー・フォーカスで表示されるツールチップを付けて。画面端ではみ出さないよう自動で位置を調整して（Floating UI使用）。' },
      { name:'プログレスバー・メーター', en:'Progress Bar / Meter', h:150, demo:'<div class="uc uc-meter"><div><div class="lbl"><span>プロフィール完成度</span><b>70%</b></div><div class="bar"><i style="width:70%"></i></div></div><div><div class="lbl"><span>ストレージ</span><b>8.2 / 10GB</b></div><div class="bar"><i style="width:82%;background:#d98a00"></i></div></div></div>', tags:['進捗'],
        desc:'進み具合や容量を横棒で示す。しきい値を超えたら色を変える（80%で黄、95%で赤など）。', prompt:'ストレージ使用量をプログレスバーで表示して、80%を超えたら黄色、95%を超えたら赤にして「容量を増やす」リンクを出して。' },
      { name:'空の状態', en:'Empty State', h:184, demo:'<div class="uc uc-empty"><div class="ill">' + I('inbox') + '</div><b>まだメモがありません</b><span style="font-size:13px">最初のメモを作成してみましょう</span><button class="uc-btn sm">＋ メモを作成</button></div>', tags:['見落としがち'],
        desc:'データが0件のときの画面。<b>真っ白にせず、イラスト・説明・最初の行動ボタン</b>を置く。初回体験の質を大きく左右する。', prompt:'一覧が0件のときは、イラストと「まだ〇〇がありません」の説明、「作成する」ボタンを表示する空の状態を作って。検索で0件のときは別の文言にして。' },
    ]},
    { title:'メディア・その他', items:[
      { name:'カルーセル（スライダー）', en:'Carousel / Slider', h:190, stage:'free', demo:'<div class="uc uc-carousel"><div class="track"><div style="background:#0b6e70">SLIDE 1</div><div style="background:#b3401a">SLIDE 2</div><div style="background:#2b57a7">SLIDE 3</div></div><button class="nav prev" aria-label="前へ">‹</button><button class="nav next" aria-label="次へ">›</button><div class="dots"><i class="on"></i><i></i><i></i></div></div>', tags:['画像'],
        init:(el) => { let k = 0; const tr = $(el, '.track'), ds = $$(el, '.dots i'); const go = (i) => { k = (i + 3) % 3; tr.style.transform = `translateX(-${k * 100}%)`; ds.forEach((d, j) => d.classList.toggle('on', j === k)); }; $(el, '.prev').onclick = () => go(k - 1); $(el, '.next').onclick = () => go(k + 1); ds.forEach((d, j) => d.onclick = () => go(j)); },
        desc:'複数の画像やカードを横にスライドして見せる。前後ボタン・ドット・スワイプ・自動再生。<b>大事な情報を2枚目以降に置くと見られにくい</b>点に注意。', prompt:'トップのメインビジュアルを3枚のカルーセルにして。前後ボタン・ドット・スワイプ対応、5秒ごとの自動再生（ホバー中は停止）で（Embla Carousel使用）。' },
      { name:'ライトボックス（画像拡大）', en:'Lightbox / Image Viewer', h:170, stage:'free', demo:'<div class="uc" style="position:absolute;inset:0;display:grid;place-items:center"><div class="uc-gal"><div style="background:radial-gradient(circle at 74% 30%,#fff 0 9%,transparent 9.5%),linear-gradient(#a9d3e8 0 62%,#1f6f8f 62%)"></div><div style="background:radial-gradient(circle at 32% 58%,#fbe3a2 0 14%,transparent 14.5%),linear-gradient(#e8915a 0 66%,#5b3226 66%)"></div><div style="background:radial-gradient(circle at 70% 26%,#f4efd8 0 8%,transparent 8.5%),linear-gradient(#1f2f52 0 70%,#0f1a30 70%)"></div><div style="background:radial-gradient(circle at 26% 28%,#f7c948 0 10%,transparent 10.5%),linear-gradient(#cfe6ee 0 54%,#5f8f3e 54%)"></div></div></div>', tags:['ギャラリー'], hint:'画像をクリック',
        init:(el) => $$(el, '.uc-gal div').forEach(d => d.onclick = () => { const lb = document.createElement('div'); lb.className = 'uc-lb'; lb.innerHTML = `<div style="background:${d.style.background}"></div>`; lb.onclick = () => lb.remove(); el.append(lb); }),
        desc:'サムネイルをクリックすると、背景を暗くして大きく表示。←→で次の画像、Escで閉じる、スワイプ、ピンチズームなど。', prompt:'作品ギャラリーのサムネイルをクリックしたら、暗い背景で拡大表示するライトボックスを作って。←→キーとスワイプで前後の画像、Escで閉じる。' },
      { name:'コードブロック（コピー付き）', en:'Code Block', h:150, demo:'<div class="uc uc-code"><button>コピー</button><span class="k">const</span> <span class="f">greet</span> = (name) =&gt; <span class="s">`Hello, ${name}`</span>;</div>', tags:['技術ブログ'],
        init:(el) => { const b = $(el, 'button'); b.onclick = () => { VD.copyText('const greet = (name) => `Hello, ${name}`;'); b.textContent = '✓ コピー済み'; setTimeout(() => b.textContent = 'コピー', 1500); }; },
        desc:'プログラムを色分け（シンタックスハイライト）して表示し、コピーボタンを付ける。Shiki・Prism・highlight.jsで色分けできる。', prompt:'ブログ記事のコードブロックを Shiki でシンタックスハイライトして、右上にコピーボタン（押すと「コピー済み」に変わる）とファイル名ラベルを付けて。' },
    ]},
  ]
});

TABS.push({
  id:'overlay', label:'フィードバック・重なり', icon:'❏',
  intro:'操作の結果を知らせたり、画面の上に重ねて表示したりする部品。<b>どれを使うかは「どれくらい重要か」「ユーザーの作業を止めてよいか」</b>で決めます。 トースト・確認ダイアログ・エラーの<b>文言</b>は <a href="ux-writing.html#errors">UXライティング辞典</a> へ。',
  sections:[
    { title:'画面に重なるもの（オーバーレイ）', items:[
      { name:'モーダル（ダイアログ）', en:'Modal / Dialog', h:226, stage:'free', demo:'<div class="uc" style="position:absolute;inset:0;display:grid;place-items:center"><button class="uc-btn">モーダルを開く</button></div>', tags:['作業を止める'],
        init:(el) => { $(el, 'button').onclick = () => { const o = document.createElement('div'); o.className = 'uc-overlay'; o.innerHTML = '<div class="uc-dialog" role="dialog" aria-modal="true"><h5>プロフィールを編集</h5><p>名前と自己紹介を変更できます。背景をクリックするかキャンセルで閉じます。</p><div class="act"><button class="uc-btn out sm">キャンセル</button><button class="uc-btn sm">保存</button></div></div>'; o.onclick = (e) => { if (e.target === o || e.target.tagName === 'BUTTON') o.remove(); }; el.append(o); }; },
        desc:'画面の上に重ねて表示し、<b>閉じるまで他の操作をできなくする</b>。本当に集中してほしい入力や確認だけに使う。HTMLの <code>&lt;dialog&gt;</code> を使うとフォーカス管理やEscで閉じる動作が標準で付く。', prompt:'編集フォームをモーダルで開くようにして。<dialog>要素を使い、開くときにフェード＋少し拡大、Esc・背景クリック・キャンセルで閉じ、閉じたら開いたボタンにフォーカスを戻して。',
        code:"<dialog id=\"dlg\"><form method=\"dialog\">…<button>閉じる</button></form></dialog>\n<script> document.querySelector('#open').onclick = () => dlg.showModal(); </script>" },
      { name:'確認ダイアログ', en:'Confirm Dialog / Destructive Action', h:240, stage:'free', demo:'<div class="uc" style="position:absolute;inset:0;display:grid;place-items:center"><button class="uc-btn danger">プロジェクトを削除</button></div>', tags:['削除の前に'],
        init:(el) => { $(el, 'button').onclick = () => { const o = document.createElement('div'); o.className = 'uc-overlay'; o.innerHTML = '<div class="uc-dialog" role="alertdialog"><h5>本当に削除しますか？</h5><p>「Webサイト改修」とその中の32件のタスクが完全に削除されます。この操作は取り消せません。</p><div class="act"><button class="uc-btn out sm">キャンセル</button><button class="uc-btn danger sm">削除する</button></div></div>'; o.onclick = (e) => { if (e.target === o || e.target.tagName === 'BUTTON') o.remove(); }; el.append(o); }; },
        desc:'取り消せない操作の前に確認する。<b>何が消えるのかを具体的に書き、ボタンは「OK」ではなく「削除する」</b>のように動詞にする。重要度が高ければ名前の入力を求める。', prompt:'削除ボタンを押したら確認ダイアログを出して。削除される内容と件数を具体的に表示し、ボタンは「キャンセル」と赤い「削除する」に。可能なら削除後に「元に戻す」付きのトーストも出して。' },
      { name:'ドロワー（サイドパネル）', en:'Drawer / Sheet', h:210, stage:'free', demo:'<div class="uc" style="position:absolute;inset:0;display:grid;place-items:center;overflow:hidden"><button class="uc-btn out">フィルターを開く</button></div>', tags:['詳細・設定'],
        init:(el) => { const host = $(el, '.uc'); $(el, 'button').onclick = () => { const o = document.createElement('div'); o.className = 'uc-overlay'; o.style.display = 'block'; const d = document.createElement('div'); d.className = 'uc-drawer'; d.innerHTML = '<b>絞り込み</b><label class="uc-label"><input type="checkbox" class="uc-check" checked>在庫あり</label><label class="uc-label"><input type="checkbox" class="uc-check">送料無料</label><button class="uc-btn sm" style="margin-top:auto">適用する</button>'; o.onclick = () => { o.remove(); d.remove(); }; $(d, 'button').onclick = () => { o.remove(); d.remove(); }; host.append(o, d); }; },
        desc:'画面の端からスライドして出てくるパネル。フィルター、詳細表示、カート、スマホのメニューに。shadcn/uiでは Sheet と呼ぶ。', prompt:'検索結果ページで「フィルター」ボタンを押すと右からドロワーが出てきて、条件を選んで「適用」で閉じるようにして。スマホでは下から出るボトムシートにして。' },
      { name:'ポップオーバー', en:'Popover', h:216, stage:'free', demo:'<div class="uc" style="position:absolute;inset:0;display:flex;justify-content:center;align-items:flex-start;padding-top:30px"><div style="position:relative"><button class="uc-btn out">ⓘ 詳細</button></div></div>', tags:['小さな補足パネル'], hint:'クリックしてみて',
        init:(el) => { const w = $(el, '.uc > div'), b = $(w, 'button'); let p = null; b.onclick = (e) => { e.stopPropagation(); if (p){ p.remove(); p = null; return; } p = document.createElement('div'); p.className = 'uc-pop'; p.innerHTML = '<b>無料プランの上限</b><br>プロジェクト3件・メンバー5人まで。超えるとプロプランへのアップグレードが必要です。'; w.append(p); }; el.addEventListener('click', () => { if (p){ p.remove(); p = null; } }); },
        desc:'クリックで要素の近くに出る小さなパネル。ツールチップより情報量が多く、中にボタンやフォームも置ける。HTMLの <code>popover</code> 属性で標準でも作れる。', prompt:'料金表の「ⓘ」アイコンをクリックすると、その近くに詳しい説明のポップオーバーを表示して。外側クリックとEscで閉じるように（popover属性を使用）。',
        code:'<button popovertarget="info">ⓘ 詳細</button>\n<div id="info" popover>無料プランの上限は…</div>' },
      { name:'コンテキストメニュー（右クリック）', en:'Context Menu', h:204, stage:'free', demo:'<div class="uc uc-ctxarea">この枠の中で右クリック（長押し）</div>', tags:['上級者向け'], hint:'右クリックしてみて',
        init:(el) => { const a = $(el, '.uc-ctxarea'); let m = null; const close = () => { if (m){ m.remove(); m = null; } }; a.oncontextmenu = (e) => { e.preventDefault(); close(); const r = a.getBoundingClientRect(); m = document.createElement('div'); m.className = 'uc-menu'; m.style.left = Math.min(e.clientX - r.left, Math.max(0, r.width - 205)) + 'px'; m.style.top = Math.min(e.clientY - r.top, Math.max(0, r.height - 158)) + 'px'; m.innerHTML = `<button>${I('cut')} 切り取り<kbd>⌘X</kbd></button><button>${I('copy')} コピー<kbd>⌘C</kbd></button><button>${I('paste')} 貼り付け<kbd>⌘V</kbd></button><hr><button class="danger">${I('trash')} 削除</button>`; a.append(m); $$(m, 'button').forEach(b => b.onclick = close); }; el.addEventListener('click', close); },
        desc:'右クリック（スマホは長押し）で出る操作メニュー。ファイル管理・エディタ系アプリに。ここにしかない機能を作らないようにする（見つけにくいため）。', prompt:'ファイル一覧の各行で右クリックしたら、名前変更・複製・削除のコンテキストメニューを表示して。画面端ではみ出さないように位置調整して。' },
    ]},
    { title:'お知らせ・フィードバック', items:[
      { name:'トースト（スナックバー）', en:'Toast / Snackbar', h:200, stage:'free', demo:'<div class="uc" style="position:absolute;inset:0;display:grid;place-items:center"><div class="uc-row"><button class="uc-btn sm" data-t="ok">保存</button><button class="uc-btn danger sm" data-t="del">削除</button><button class="uc-btn out sm" data-t="err">エラー</button></div><div class="uc-toasts"></div></div>', tags:['作業を止めない'],
        init:(el) => { const box = $(el, '.uc-toasts'); const msgs = { ok:[I('check'), '保存しました'], del:[I('trash'), '1件削除しました　<u style="cursor:pointer;color:#a9d3f5;white-space:nowrap">元に戻す</u>'], err:[I('warn'), '通信エラー。もう一度お試しください'] }; $$(el, '[data-t]').forEach(b => b.onclick = () => { const m = msgs[b.dataset.t]; const t = document.createElement('div'); t.className = 'uc-toast'; t.innerHTML = `<i>${m[0]}</i><span>${m[1]}</span>`; box.append(t); setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 260); }, 2600); }); },
        desc:'画面の端に数秒だけ出て自動で消える通知。<b>作業を邪魔しない</b>ので「保存しました」などの結果報告に最適。削除時は「元に戻す」ボタンを付けると親切。sonner、react-hot-toast などのライブラリで簡単に。', prompt:'保存・削除・エラー時に右下にトーストを表示して（sonner使用）。成功は3秒で自動で消え、削除時は「元に戻す」ボタン付き、エラーは閉じるまで残すように。' },
      { name:'アラート（インライン通知）', en:'Alert / Callout', h:214, demo:'<div class="uc uc-alerts"><div class="uc-alert info">ℹ 新しいバージョンが利用できます。</div><div class="uc-alert ok">✓ 支払い方法を登録しました。</div><div class="uc-alert warn">⚠ 無料期間は残り3日です。</div><div class="uc-alert err">✕ カードの有効期限が切れています。</div></div>', tags:['4種類の色'],
        desc:'ページの中に埋め込んで表示する重要なお知らせ。<b>情報（青）・成功（緑）・警告（黄）・エラー（赤）</b>の4種類が基本。色だけでなくアイコンと文言でも区別する（色覚多様性への配慮）。', prompt:'フォームの上に、送信結果を表示するアラートを作って。info/success/warning/error の4種類、アイコン付き、閉じるボタン付きで、role="alert"も設定して。' },
      { name:'お知らせバナー', en:'Announcement Banner', h:130, stage:'free', demo:'<div class="uc"><div class="uc-banner">期間限定：年払いプランが20%オフ <u>詳しく</u><button aria-label="閉じる">×</button></div></div>', tags:['キャンペーン'],
        init:(el) => { const b = $(el, '.uc-banner'); $(b, 'button').onclick = () => { b.style.display = 'none'; setTimeout(() => b.style.display = '', 1500); }; },
        desc:'ページ最上部の細い帯で、キャンペーンや重要なお知らせを出す。×で閉じたら次回から表示しない（localStorageに記録）。', prompt:'サイト最上部にキャンペーンのお知らせバナーを表示して、×で閉じたらlocalStorageに記録して、同じキャンペーンIDの間は再表示しないで。' },
      { name:'Cookie同意バナー', en:'Cookie Consent Banner', h:160, stage:'free', demo:'<div class="uc"><div class="uc-cookie"><p>当サイトはサービス向上のためCookieを使用します。</p><button class="uc-btn out sm">拒否</button><button class="uc-btn sm">同意する</button></div></div>', tags:['法対応'],
        init:(el) => $$(el, '.uc-cookie button').forEach(b => b.onclick = () => { const c = $(el, '.uc-cookie'); c.style.display = 'none'; setTimeout(() => c.style.display = '', 1500); }),
        desc:'アクセス解析・広告のCookieを使う場合に同意を求めるバナー。海外向け（GDPR）では「拒否」も同じくらい押しやすくする必要がある。同意するまで解析タグを読み込まない。', prompt:'Cookie同意バナーを作って。「同意する」「拒否」「設定」の3ボタン、選択はlocalStorageに保存し、同意した場合のみGoogle Analyticsを読み込むようにして。' },
    ]},
    { title:'どれを使う？ 早見表', table:{ head:['状況','おすすめ','理由'], rows:[
      ['保存した・送信した','トースト','作業を止めずに結果だけ伝える'],
      ['入力内容にエラーがある','インラインのエラー表示＋アラート','どこをどう直すかを、その場で示す'],
      ['取り消せない操作の前','確認ダイアログ','誤操作を防ぐ（本当に必要なときだけ）'],
      ['集中して入力してほしい','モーダル','他の操作をできなくする'],
      ['一覧を見ながら詳細や設定を見たい','ドロワー','元の画面の文脈を保てる'],
      ['ちょっとした補足説明','ツールチップ／ポップオーバー','必要な人だけが見る'],
      ['サイト全体のお知らせ','バナー','全ページの上部で目に入る'],
      ['読み込み中','スケルトン／スピナー','Webデザイン辞典の「ローディング」参照'],
    ]} },
  ]
});

TABS.push({
  id:'lib', label:'UIライブラリ', icon:'⧉',
  intro:'ここまでの部品を<b>まとめて提供してくれるライブラリ</b>。自作より、実績のあるライブラリを指定した方がアクセシビリティ（キーボード操作・読み上げ）も含めて品質が安定します。',
  sections:[
    { title:'よく使われるUIライブラリ', layout:'rows', items:[
      { name:'shadcn/ui', en:'React + Tailwind + Radix', tags:['定番','AIとの相性◎'], url:'https://ui.shadcn.com/', desc:'コンポーネントのコードを<b>自分のプロジェクトにコピーして使う</b>方式。自由に改造できる。v0・Claude・Cursorなど多くのAIツールが標準で使う。', prompt:'UIはshadcn/uiで組んで。必要なコンポーネント（button, card, dialog, dropdown-menu, tabs, sonner）をCLIで追加して。', code:'npx shadcn@latest init\nnpx shadcn@latest add button dialog tabs' },
      { name:'Radix UI / Base UI / React Aria', en:'ヘッドレスUI', tags:['見た目なし・機能だけ'], url:'https://www.radix-ui.com/', desc:'見た目を持たず、<b>キーボード操作・フォーカス管理・ARIA</b>などの難しい部分だけを提供する。自分のデザインで高品質な部品を作れる。' },
      { name:'MUI（Material UI）', en:'React', tags:['Material Design','部品数が多い'], url:'https://mui.com/', desc:'GoogleのMaterial Designに沿った豊富な部品。データグリッドや日付ピッカーなど業務向けも充実。' },
      { name:'Mantine', en:'React', tags:['フック充実'], url:'https://mantine.dev/', desc:'部品と便利なフック（useDisclosure等）が豊富で、ドキュメントが分かりやすい。' },
      { name:'Chakra UI / HeroUI', en:'React', url:'https://chakra-ui.com/', desc:'書きやすさとアクセシビリティを重視したライブラリ。HeroUI（旧NextUI）は見た目がモダン。' },
      { name:'daisyUI', en:'Tailwind CSS プラグイン', tags:['HTMLだけで使える'], url:'https://daisyui.com/', desc:'<code>class="btn btn-primary"</code> のようなクラス名だけで部品になる。Reactを使わない素のHTMLでも使える。テーマ切替も簡単。' },
      { name:'Bootstrap', en:'CSS + JS', tags:['老舗','CDNで即使える'], url:'https://getbootstrap.com/', desc:'最も歴史のあるCSSフレームワーク。CDNを読み込むだけで、モーダル・ドロップダウン等もすぐ動く。管理画面の試作に。' },
      { name:'Pico.css', en:'クラスレスCSS', tags:['超軽量'], url:'https://picocss.com/', desc:'クラスを付けなくても、素のHTMLタグがきれいに見えるCSS。プロトタイプや小さなツールに最適。' },
      { name:'Vuetify / PrimeVue / Element Plus', en:'Vue向け', url:'https://vuetifyjs.com/', desc:'Vue.jsで使う代表的なUIライブラリ。' },
      { name:'Flutter Material / Cupertino', en:'Flutter向け', url:'https://docs.flutter.dev/ui/widgets', desc:'Flutterに標準で入っている、Android風（Material）とiOS風（Cupertino）の部品。' },
    ]},
  ]
});
})();

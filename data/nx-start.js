/* start — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc, seg, stepper } = KIT;
const DAY = '2026年12月29日';
const WIN = ['Windows のキーボード ショートカット（Microsoft）', 'https://support.microsoft.com/ja-jp/accessibility/windows/keyboard-shortcuts-in-windows'];
const MACKEY = ['Mac のキーボードショートカット（Apple）', 'https://support.apple.com/ja-jp/102650'];
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
const yen = (n) => Math.round(n).toLocaleString('ja-JP') + '円';

/* 見本で使う見た目。色は assets/dict.css の変数だけ */
const STY = `<style>
.nx-start-k{ font-size:14px; }
.nx-start-k .kt-btn, .nx-start-k .kt-seg button{ min-height:44px; font-size:14px; white-space:normal; }
.nx-start-chks{ display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap:6px; }
.nx-start-chk{ display:flex; gap:10px; align-items:center; min-height:44px; padding:8px 12px; border-radius:4px; background:var(--surface); color:var(--text); font-size:14px; line-height:1.5; cursor:pointer; }
.nx-start-chk input{ width:20px; height:20px; flex:none; margin:0; }
.nx-start-f{ display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 190px), 1fr)); gap:10px 14px; }
.nx-start-f label{ display:grid; gap:4px; font-size:13px; font-weight:700; line-height:1.5; align-content:end; }
.nx-start-f input, .nx-start-f select{ width:100%; min-width:0; min-height:44px; border:1px solid var(--border-strong); background:var(--surface); color:var(--text); border-radius:4px; padding:5px 10px; font:500 14px var(--font); }
.nx-start-out{ background:var(--surface); color:var(--text); border-radius:4px; padding:12px 14px; font-size:14px; line-height:1.75; white-space:pre-wrap; overflow-wrap:anywhere; }
.nx-start-ul{ margin:6px 0 0; padding-left:1.3em; line-height:1.7; }
</style>`;

/* ================= 1. バイブコーディングとは：始める前の心配 ================= */
NX.add('what', { before:'用意するもの', title:'始める前によくある心配', layout:'rows', note:'同じ心配をする人は、たくさんいます。先に答えを読んでおくと、気が楽になります。', items:[
  { name:'先にプログラミングを勉強しないとだめ？', en:'Do I need to learn to code first?', tags:['最重要'],
    desc:'先に勉強しなくても始められます。<b>小さな物を1つ作り、出てきた言葉をその場で聞く</b>順番で大丈夫です。作った物の中身を少しずつ読めるようになると、直してほしい所をくわしく伝えられます。',
    prompt:'プログラミングは初めてです。【作りたい物】を1つのHTMLファイルで作って。そのあと、コードを上から順に3つの部分に分けて、それぞれが何をしているかを1行ずつ、中学生にも分かる言葉で説明して。' },
  { name:'スマホだけでも始められる？', en:'Can I start with only a phone?',
    desc:'試すだけなら始められます。ブラウザで使えるAIツールを開き、画面の中で動く物を作ってもらいます。<b>ファイルをいくつも扱うようになったら、パソコンの方が楽</b>です。画面が広く、写す・くらべる・保存する操作がしやすいからです。',
    prompt:'今はスマホしか使えない。スマホのブラウザだけで【作りたい物】を試す方法を、番号付きの手順で教えて。パソコンが必要になるのはどの段階からかも、最後に1行で書いて。' },
  { name:'パソコンを壊しそうで怖い', en:'I am afraid of breaking something',
    desc:'心配なら、<b>練習用のフォルダを1つ作り、その中だけで作業</b>します。1つのHTMLファイルをブラウザで開くだけなら、ほかのファイルは変わりません。気をつけるのは、「削除」や「インストール」をAIに頼む時です。何をするのかを先に聞きます。',
    prompt:'これから【作業の内容】を頼む。始める前に、変えるファイル・消すファイル・新しく入れる物を一覧にして見せて。私が「進めて」と書くまで、何も変えないで。' },
  { name:'アイデアが思いつかない', en:'I have no idea what to make',
    desc:'新しい発明でなくてかまいません。<b>毎日くり返している、少し面倒なこと</b>が一番よいお題です。買う物を書く、時間を計る、点数を足す、当番を決める。自分が使う物なら、良くなったかどうかもすぐ分かります。',
    prompt:'私の毎日は【朝・昼・夜にすることを書く】です。この中の「少し面倒なこと」から、1時間で作れる小さな道具の案を5つ出して。それぞれ、使う場面と、最初に作る機能を1つだけ書いて。' },
] });

NX.add('what', { before:'用意するもの', title:'始める前に試す', layout:'cards lg', items:[
  { name:'最初の作品にちょうどよい大きさか', en:'Is my idea the right size?', tags:['体験','最重要'], wide:true, h:340,
    demo:STY + '<div class="kt nx-start-k"><div class="kt-lbl">作りたい物に当てはまる所へ、チェックを入れる</div><div class="nx-start-chks ck"></div><div class="kt-verdict res" aria-live="polite"></div></div>',
    init:(el) => {
      const Q = [['画面が4つ以上ある', 1, 'まず画面を1つにする'], ['会員登録やログインがある', 3, 'ログインなしで、自分だけが使う形にする'], ['お金の支払いがある', 5, '支払いは入れず、値段を表示するだけにする'], ['ほかの人の名前や連絡先を集める', 4, '架空の名前で動かす'], ['大勢が同じデータを書きかえる', 3, 'データは、自分のブラウザの中だけに残す'], ['地図・天気・AIなど、外のサービスとつなぐ', 2, '最初は、決めた文や数字を表示しておく'], ['決まった時刻に、自動で動く', 2, 'ボタンを押した時だけ動く形にする'], ['「だれが何をする物か」を、まだ一文で言えない', 2, '「だれが・何をするための物」を一文で書く']];
      $(el, '.ck').innerHTML = Q.map((q, i) => `<label class="nx-start-chk"><input type="checkbox" data-i="${i}"${i === 0 || i === 1 ? ' checked' : ''}><span>${q[0]}</span></label>`).join('');
      const boxes = $$(el, '.ck input'), res = $(el, '.res');
      const draw = () => {
        const on = Q.filter((q, i) => boxes[i].checked).sort((a, b) => b[1] - a[1]), n = on.reduce((s, q) => s + q[1], 0);
        const tip = on.length ? `<ul class="nx-start-ul">${on.map((q) => `<li>${q[2]}</li>`).join('')}</ul>` : '';
        if (n <= 1) verdict(res, 'ok', `<b>大きさ ${n}：最初の作品にちょうどよい</b><br>このまま頼めます。${tip}`);
        else if (n <= 4) verdict(res, 'warn', `<b>大きさ ${n}：少し大きい</b><br>最初の版では、次のように小さくします。${tip}`);
        else verdict(res, 'bad', `<b>大きさ ${n}：最初の作品には大きい</b><br>上から順に減らして、もう一度チェックします。残りは2つ目の作品で足します。${tip}`);
      };
      boxes.forEach((b) => { b.onchange = draw; }); draw();
    },
    desc:'最初の作品は、小さいほど最後まで作れます。<b>ログイン・お金・ほかの人の情報</b>の3つが入ると、作る量も確かめる事も一気に増えます。夢をあきらめるのではなく、「最初の版に入れない」と決めるだけです。点数は、この見本で決めた目安です。',
    prompt:'【作りたい物】を最初の作品として作りたい。ログイン・支払い・ほかの人の個人情報・外のサービスを使わない形に小さくして。「最初の版に入れる物（3つまで）」と「あとで足す物」の表にして見せて。' },
  { name:'かかるお金を4つに分けて足す', en:'Four kinds of cost', tags:['体験','計算'], wide:true, h:340,
    demo:STY + `<style>
.nx-start-bar{ display:flex; height:22px; border-radius:4px; overflow:hidden; background:var(--surface); }
.nx-start-bar i{ display:block; height:100%; transition:width .25s; }
.nx-start-key{ display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 170px), 1fr)); gap:4px 14px; font-size:13px; line-height:1.6; }
.nx-start-key span::before{ content:""; display:inline-block; width:12px; height:12px; margin-right:6px; border-radius:2px; background:var(--c); vertical-align:-1px; }
@media (prefers-reduced-motion:reduce){ .nx-start-bar i{ transition:none; } }
</style><div class="kt nx-start-k"><div class="nx-start-f">
<label>AIの道具（1か月・円）<input type="number" min="0" step="100" value="0" class="a" inputmode="numeric"></label>
<label>置き場所（1か月・円）<input type="number" min="0" step="100" value="0" class="b" inputmode="numeric"></label>
<label>自分の名前のURL（1年・円）<input type="number" min="0" step="100" value="1800" class="c" inputmode="numeric"></label>
<label>外のサービス（1回・円）<input type="number" min="0" step="0.1" value="2" class="d" inputmode="decimal"></label>
<label>それを使う回数（1か月）<input type="number" min="0" step="10" value="300" class="e" inputmode="numeric"></label>
<label>出してよい上限（1か月・円）<input type="number" min="0" step="100" value="1000" class="f" inputmode="numeric"></label></div>
<div class="nx-start-bar bar" aria-hidden="true"></div><div class="nx-start-key key"></div><div class="kt-verdict res" aria-live="polite"></div></div>`,
    init:(el) => {
      const v = (k) => Math.max(0, parseFloat($(el, '.' + k).value) || 0), COL = ['var(--accent)', 'var(--ok)', 'var(--warn)', 'var(--bad)'], LB = ['AIの道具', '置き場所', '自分の名前のURL', '外のサービス'];
      const draw = () => {
        const p = [v('a'), v('b'), v('c') / 12, v('d') * v('e')], sum = p.reduce((x, y) => x + y, 0), lim = v('f');
        $(el, '.bar').innerHTML = p.map((x, i) => `<i style="width:${sum ? x / sum * 100 : 0}%;background:${COL[i]}"></i>`).join('');
        $(el, '.key').innerHTML = p.map((x, i) => `<span style="--c:${COL[i]}">${LB[i]}：${yen(x)}</span>`).join('');
        const top = LB[p.indexOf(Math.max(...p))], unit = v('d'), left = lim - (p[0] + p[1] + p[2]);
        const room = unit > 0 ? (left > 0 ? `上限まで使うとしても、外のサービスは1か月に ${Math.floor(left / unit).toLocaleString('ja-JP')} 回までです。` : '毎月決まって出るお金だけで、上限に届いています。') : '';
        if (!sum) verdict($(el, '.res'), 'ok', '<b>1か月 0円</b>　お金をかけずに試す形です。');
        else if (sum <= lim) verdict($(el, '.res'), 'ok', `<b>1か月 ${yen(sum)}（1年 ${yen(sum * 12)}）</b>　上限の中です。いちばん大きいのは「${top}」。${room}`);
        else verdict($(el, '.res'), 'bad', `<b>1か月 ${yen(sum)}：上限を ${yen(sum - lim)} こえます</b>　いちばん大きい「${top}」から見直します。${room}`);
      };
      $$(el, 'input').forEach((x) => { x.oninput = draw; }); draw();
    },
    desc:'お金の心配は、<b>①AIの道具 ②作った物の置き場所 ③自分の名前のURL（ドメイン）④使った分だけかかる外のサービス</b>に分けると、はっきりします。①〜③は毎月ほぼ同じ、④は使う人が増えると増えます。最初に入っている数字は例えです。本当の値段は、使う前に公式の料金ページで見ます。',
    prompt:'この作品にかかるお金を「AIの道具・置き場所・ドメイン・使った分だけかかるサービス」の4つに分けて、表にして。分からない値段は「公式で確認」と書いて、数字を作らないで。1か月【1,000】円をこえないための、上限の設定のしかたも教えて。' },
] });

/* ================= 2. 目的別の読む順番：お題を決める ================= */
NX.add('route', { before:'目的ごとの「最初の一言」', title:'お題が決まっていない時', layout:'cards lg', items:[
  { name:'時間と場面から、お題を選ぶ', en:'Pick a starter project', tags:['体験'], wide:true, h:320,
    demo:STY + '<div class="kt nx-start-k"><div class="kt-lbl">使える時間</div><span class="s1"></span><div class="kt-lbl">使う場面</div><span class="s2"></span><div class="kt-verdict res" aria-live="polite"></div><div class="nx-start-out out"></div><div class="kt-row"><button type="button" class="kt-btn pri cpy">最初の一言をコピー</button></div></div>',
    init:(el) => {
      const D = [
        [['買い物メモ', '品物を足す・買ったら消す、の2つだけ。', '買い物メモを、1つのHTMLファイルで作って。できることは「品物を足す」「押すと消える」の2つだけ。スマホの画面で押しやすい大きさにして。'],
          ['割りかん計算', '合計と人数を入れると、1人分が出る。', '割りかんの計算を、1つのHTMLファイルで作って。合計と人数を入れると、1人分と、余りの円を出して。人数が0の時は計算せず、理由を表示して。'],
          ['漢字の1問クイズ', '1問出して、答えを見るボタンを押す。', '漢字の読みのクイズを、1つのHTMLファイルで作って。問題は10問をコードの中に書いて、「答えを見る」「次へ」の2つのボタンだけにして。'],
          ['おみくじ', '押すと、5つの結果から1つ出る。', 'おみくじを、1つのHTMLファイルで作って。ボタンを押すと、5つの結果から1つを出して。結果の文は私があとで直すので、コードの一番上にまとめて書いて。']],
        [['家の当番表', '名前と仕事を入れると、週ごとに順番が回る。', '家の当番表を、1つのHTMLファイルで作って。名前3人と仕事3つを入れると、週ごとに1つずつずれた表を出して。印刷しても読める白い画面にして。'],
          ['作業タイマー', '仕事の時間と休む時間をくり返す。', '作業タイマーを、1つのHTMLファイルで作って。作業25分・休み5分をくり返す。残り時間を大きく出し、開始・止める・最初から、の3つのボタンを付けて。'],
          ['単語カード', '表と裏をめくり、覚えた物を外す。', '単語カードを、1つのHTMLファイルで作って。押すと裏が見え、「覚えた」を押した物は出なくなる。覚えた数は、画面を閉じても残るようにして。'],
          ['よけるゲーム', '落ちてくる物を、左右によける。', 'よけるゲームを、1つのHTMLファイルで作って。左右の矢印キーと画面のタッチで動く。上から落ちる物に当たると終わりで、よけた秒数を点数にして。']],
        [['冷蔵庫の中身の一覧', '入れた日と期限を書き、近い順に並べる。', '冷蔵庫の中身の一覧を作りたい。まず、入れる項目（品物・入れた日・期限）と画面の案を文で見せて。私が確認してから、1つのHTMLファイルで作って。期限が近い順に並べて。'],
          ['かかった時間の記録', '仕事ごとに時間を足し、週の合計を出す。', '仕事ごとの時間の記録を作りたい。まず、入れる項目と画面の案を文で見せて。確認のあと、1つのHTMLファイルで作って。1週間の合計と、CSVで書き出すボタンを付けて。'],
          ['学習の記録と復習の日', '学んだ日から、次に見直す日を出す。', '学習の記録を作りたい。学んだ事と日付を入れると、1日後・3日後・7日後に見直す一覧を出して。まず画面の案を文で見せて、確認のあとに1つのHTMLファイルで作って。'],
          ['みんなで遊ぶ得点板', '人数分の点を足し、順位を並べる。', 'みんなで使う得点板を作りたい。2〜6人の名前を入れ、点を足すと順位が入れかわる。まちがえた時の「1つ戻す」を付けて。まず画面の案を文で見せて。']],
      ];
      let t = 0, p = 0, text = '';
      const draw = () => { const x = D[t][p]; text = x[2]; verdict($(el, '.res'), 'ok', `<b>お題：${x[0]}</b><br>${x[1]}`); $(el, '.out').textContent = text; };
      const s1 = seg(['30分', '1時間', '週末'], (i) => { t = i; if (text) draw(); }), s2 = seg(['家', '仕事', '学び', '遊び'], (i) => { p = i; if (text) draw(); });
      $(el, '.s1').replaceWith(s1.el); $(el, '.s2').replaceWith(s2.el);
      $(el, '.cpy').onclick = () => VD.copyText(text); draw();
    },
    desc:'<b>使える時間</b>を先に決めると、お題の大きさが決まります。30分なら操作は1つか2つ、1時間なら動きを3つ、週末なら記録を残す物まで作れます。12のお題は、どれも1つのファイルで動く形です。時間は目安です。',
    prompt:'今日使える時間は【1時間】、使う場面は【家・仕事・学び・遊び】です。この条件で、1つのHTMLファイルで作れるお題を5つ出して。それぞれ、できる操作を3つまで、作らない物を1つ書いて。' },
] });

/* ================= 3. 最初の1時間 ================= */
NX.add('first', { before:'うまく進めるコツ', title:'返事と伝え方の練習', layout:'cards lg', note:'AIとのやり取りでは、聞かれた時の返し方と、気になる所の伝え方をよく使います。', items:[
  { name:'AIの質問に、番号で答える', en:'Answer questions by number', tags:['体験','最重要'], h:340,
    demo:STY + '<div class="kt nx-start-k"><div class="kt-lbl">AIからの質問（花屋のページを作る場面）</div><div class="nx-start-f fs"></div><div class="nx-start-out out" aria-live="polite"></div><div class="kt-row"><button type="button" class="kt-btn pri cpy">返事をコピー</button></div></div>',
    init:(el) => {
      const Q = [['1. 色はどうしますか', ['緑を1色と、白と黒だけにしてください。', 'おまかせします。ただし、色は3つまでにしてください。', '決められないので、色の組み合わせを3つ見せてください。']],
        ['2. スマホでも見ますか', ['見る人の多くがスマホです。スマホを先に作ってください。', 'おまかせします。ただし、どちらでも読める文字の大きさにしてください。', 'スマホを先に作ると、何が変わるかを1行で教えてください。']],
        ['3. 注文を受け付けますか', ['受け付けません。電話番号と営業時間だけ載せます。', '最初の版には入れません。あとで足せる作りにしてください。', '受け付ける時に必要になる物を、先に教えてください。']],
        ['4. 使う技術の希望はありますか', ['1つのHTMLファイルだけで作ってください。', 'おまかせします。ただし、選んだ理由を1行で書いてください。', '意味が分かりません。初心者向けに2つにしぼって説明してください。']]];
      const KIND = ['決める', 'おまかせ＋条件', '聞き返す'];
      $(el, '.fs').innerHTML = Q.map((q, i) => `<label>${q[0]}<select data-i="${i}">${KIND.map((k, j) => `<option value="${j}"${j === [0, 0, 1, 2][i] ? ' selected' : ''}>${k}</option>`).join('')}</select></label>`).join('');
      let text = ''; const ss = $$(el, 'select');
      const draw = () => { text = Q.map((q, i) => `${i + 1}. ${q[1][+ss[i].value]}`).join('\n') + (ss.some((s) => s.value === '2') ? '\n\n聞き返した所の答えを読んでから、作り始めてください。' : '\n\nこの内容で、作り始めてください。'); $(el, '.out').textContent = text; };
      ss.forEach((s) => { s.onchange = draw; }); $(el, '.cpy').onclick = () => VD.copyText(text); draw();
    },
    desc:'質問がいくつも来たら、<b>同じ番号を付けて</b>短く返します。返し方は3つです。<b>決める・条件を付けてまかせる・聞き返す</b>。「全部おまかせ」だけだと、AIが想像で決めてしまいます。条件を1つ足すだけで、ずれが減ります。',
    prompt:'作り始める前に、私に質問して。質問は【5】つまで、番号を付けて、それぞれに選べる答えを2〜3個書いて。私が「おまかせ」と答えた所は、選んだ内容と理由を1行ずつ書いてから進めて。' },
  { name:'「いまいち」を言いかえる練習', en:'Turn vague into specific', tags:['体験','最重要'], h:340,
    demo:STY + `<style>
.nx-start-mock{ padding:14px; border-radius:4px; background:var(--surface); color:var(--text); display:grid; gap:8px; }
.nx-start-mock b{ font-size:17px; line-height:1.4; } .nx-start-mock p{ margin:0; font-size:15px; line-height:1.7; }
.nx-start-mock .bs{ display:flex; flex-wrap:wrap; gap:8px; } .nx-start-mock .bs span{ padding:8px 14px; border-radius:4px; font-size:14px; font-weight:700; line-height:1.4; border:1px solid var(--border-strong); }
.nx-start-mock.k0 b{ color:var(--bad); } .nx-start-mock.k0 p{ color:var(--ok); } .nx-start-mock.k0 .bs span:nth-child(1){ background:var(--warn); color:var(--surface); } .nx-start-mock.k0 .bs span:nth-child(2){ background:var(--bad); color:var(--surface); }
.nx-start-mock.k0{ border:3px double var(--warn); gap:0; } .nx-start-mock.k0 p{ border:1px dashed var(--ok); line-height:1.3; } .nx-start-mock.k0 b{ border-bottom:2px solid var(--bad); }
.nx-start-mock.k0.f0 b, .nx-start-mock.k0.f0 p{ color:var(--text); } .nx-start-mock.k0.f0 .bs span:nth-child(1){ background:var(--accent); color:var(--accent-ink); } .nx-start-mock.k0.f0 .bs span:nth-child(2){ background:none; color:var(--text); }
.nx-start-mock.k0.f1, .nx-start-mock.k0.f1 p, .nx-start-mock.k0.f1 b{ border-color:transparent; } .nx-start-mock.k0.f2{ gap:14px; } .nx-start-mock.k0.f2 p{ line-height:1.8; }
.nx-start-mock.k1 p{ font-size:12px; line-height:1.25; color:var(--faint); } .nx-start-mock.k1.f0 p{ font-size:16px; } .nx-start-mock.k1.f1 p{ line-height:1.8; } .nx-start-mock.k1.f2 p{ color:var(--text); }
.nx-start-mock.k2.f0 .bs span:nth-child(1){ background:var(--accent); color:var(--accent-ink); border-color:var(--accent); } .nx-start-mock.k2.f2 .bs span:nth-child(2){ border-color:transparent; text-decoration:underline; padding-left:4px; }
</style><div class="kt nx-start-k"><span class="sw"></span><div class="nx-start-mock mk"><b>花だん教室</b><p>土曜の午前に、小さな寄せ植えを作ります。道具はこちらで用意します。</p><div class="bs"><span class="b1"></span><span>くわしく見る</span></div></div><div class="nx-start-chks ck"></div><div class="nx-start-out out" aria-live="polite"></div></div>`,
    init:(el) => {
      const K = [['ごちゃごちゃして見える', ['文字は黒、色はボタンの1色だけにする', '枠の線を全部消す', '見出し・文・ボタンの間を14px空ける']], ['読みにくい', ['説明の文字を16pxにする', '行の高さを1.8にする', '文字の色を濃くする']], ['どこを押せばよいか分からない', ['いちばん押してほしいボタンだけ、色で塗る', 'ボタンの言葉を「席を予約する」にする', 'もう1つのボタンは、下線の付いた文字だけにする']]];
      let k = 0; const mk = $(el, '.mk'), ck = $(el, '.ck');
      const draw = () => { const on = $$(ck, 'input').map((x) => x.checked); mk.className = `nx-start-mock mk k${k}` + on.map((x, i) => (x ? ` f${i}` : '')).join(''); $(el, '.b1').textContent = k === 2 && !on[1] ? '送信' : '席を予約する';
        const pick = K[k][1].filter((x, i) => on[i]); $(el, '.out').textContent = pick.length ? `${K[k][0]}。次のように直して。\n${pick.map((x) => '・' + x).join('\n')}\nほかの所は変えないで。` : `「${K[k][0]}。いい感じにして」だけでは、どこを直すかが伝わりません。上の言葉を選びます。`; };
      const s = seg(['ごちゃごちゃ', '読みにくい', '押す所が不明'], (i) => { k = i; ck.innerHTML = K[i][1].map((x) => `<label class="nx-start-chk"><input type="checkbox"><span>${x}</span></label>`).join(''); $$(ck, 'input').forEach((x) => { x.onchange = draw; }); draw(); });
      $(el, '.sw').replaceWith(s.el);
    },
    desc:'気になる所を見つけたら、<b>どこを・何を・どのくらい</b>の3つに言いかえます。「読みにくい」は、文字の大きさ・行の高さ・色の濃さに分けられます。チェックを入れると、上の見本と、AIに送る文が変わります。',
    prompt:'この画面が【ごちゃごちゃして】見える。原因を、色の数・線・すき間・文字の大きさの4つに分けて調べて。直す案を、効き目が大きい順に3つ、「どこを・何を・どのくらい」の形で書いて。私が選んでから直して。' },
] });

NX.add('first', { before:'うまく進めるコツ', title:'画面を見せる・ファイルを扱う', layout:'cards lg', items:[
  { name:'見せる前に、隠す所をさがす', en:'What to hide in a screenshot', tags:['体験','最重要'], h:360,
    demo:STY + `<style>
.nx-start-win{ border-radius:4px; background:var(--surface); color:var(--text); padding:6px; display:grid; gap:4px; }
.nx-start-win button{ display:grid; gap:0; min-height:44px; padding:7px 10px; border:0; border-radius:3px; background:var(--surface-2); color:var(--text); text-align:left; font:500 14px/1.5 var(--font); cursor:pointer; overflow-wrap:anywhere; }
.nx-start-win button small{ font-size:12px; color:var(--muted); }
.nx-start-win button[aria-pressed="true"]{ background:var(--text); color:var(--surface); } .nx-start-win button[aria-pressed="true"] small{ color:var(--surface); } .nx-start-win button[aria-pressed="true"] span{ text-decoration:line-through; }
</style><div class="kt nx-start-k"><div class="kt-lbl">人に見せる前の写真。隠す所を押す</div><div class="nx-start-win w"></div><div class="kt-row"><button type="button" class="kt-btn pri go">答え合わせ</button></div><div class="kt-verdict res" aria-live="polite"></div></div>`,
    init:(el) => {
      const R = [['ページの題名', '花だん教室｜予約', 0, ''], ['ログイン中の人', 'aoi@example.com', 1, 'メールアドレス'], ['直したい所', '「予約する」ボタンが右にずれている', 0, ''], ['設定の画面', 'APIキー：（長い英数字）', 1, 'APIキー'], ['右下の通知', '母：駅に着いたよ', 1, '関係のない通知'], ['エラーの文', '404 (Not Found)', 0, '']];
      const w = $(el, '.w'), res = $(el, '.res');
      w.innerHTML = R.map((r) => `<button type="button" aria-pressed="false"><small>${r[0]}</small><span>${r[1]}</span></button>`).join('');
      const bs = $$(w, 'button'); bs.forEach((b) => { b.onclick = () => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); verdict(res, '', '隠す所を選んだら、「答え合わせ」を押します。'); }; });
      $(el, '.go').onclick = () => { const on = bs.map((b) => b.getAttribute('aria-pressed') === 'true'), miss = R.filter((r, i) => r[2] && !on[i]).map((r) => r[3]), over = R.filter((r, i) => !r[2] && on[i]).map((r) => r[0]);
        if (!miss.length && !over.length) verdict(res, 'ok', '<b>そのとおりです。</b>人に関する事とキーを隠し、直したい所とエラーは残しました。');
        else verdict(res, miss.length ? 'bad' : 'warn', (miss.length ? `<b>まだ見えています：</b>${miss.join('・')}<br>` : '') + (over.length ? `<b>隠すと伝わりません：</b>${over.join('・')}` : '')); };
      verdict(res, '', '隠す所を選んだら、「答え合わせ」を押します。');
    },
    desc:'写真には、見せたい所の周りも写ります。<b>名前・メールアドレス・キー・通知</b>は、塗りつぶすか、写らない範囲で撮り直します。反対に、エラーの文と、直したい所の周りは残します。うすいぼかしは読めることがあるので、黒で塗ります。',
    prompt:'スクリーンショットを貼る。直したい所は【右下のボタン】だけです。写っている名前・連絡先・ほかの人の情報は、返事に書き写さないで。見て分かった事と、分からない事を分けて書いてから、直す案を出して。' },
  { name:'画像が出ない理由は、置き場所', en:'Files, folders and paths', tags:['体験'], h:360,
    demo:STY + `<style>
.nx-start-two{ display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap:10px; }
.nx-start-tree{ margin:0; padding:12px; border-radius:4px; background:var(--surface); color:var(--text); font:500 13px/1.8 var(--mono); white-space:pre-wrap; overflow-wrap:anywhere; } .nx-start-tree mark{ background:var(--accent); color:var(--accent-ink); padding:0 4px; border-radius:2px; }
.nx-start-page{ min-height:120px; border-radius:4px; background:var(--surface); color:var(--text); display:grid; place-items:center; padding:12px; text-align:center; font-size:13px; line-height:1.6; } .nx-start-page svg{ width:72px; height:72px; display:block; margin:0 auto 4px; } .nx-start-page .no{ border:1px dashed var(--border-strong); padding:16px 12px; border-radius:3px; color:var(--muted); }
</style><div class="kt nx-start-k"><div class="kt-lbl">画像を置いた場所</div><span class="s1"></span><div class="kt-lbl">コードに書いた場所</div><span class="s2"></span><div class="nx-start-two"><pre class="nx-start-tree tr"></pre><div class="nx-start-page pg"></div></div><div class="kt-verdict res" aria-live="polite"></div></div>`,
    init:(el) => {
      const F = '<mark>hana.png</mark>', TREE = [`花屋/\n├ index.html\n└ ${F}`, `花屋/\n├ index.html\n└ images/\n　 └ ${F}`, `デスクトップ/\n├ ${F}\n└ 花屋/\n　 └ index.html`], CODE = ['hana.png', 'images/hana.png'];
      const FLOWER = '<svg viewBox="0 0 72 72" aria-hidden="true"><path d="M36 38v28M36 56c-8-1-13-6-14-12 8 0 13 5 14 12zM36 60c7-1 11-5 12-10-7 0-11 4-12 10z" fill="none" stroke="var(--ok)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 8c5 4 7 9 5 14 5-3 11-2 15 3-4 5-10 6-15 4 1 5-1 9-5 12-4-3-6-7-5-12-5 2-11 1-15-4 4-5 10-6 15-3-2-5 0-10 5-14z" fill="var(--bad)"/><circle cx="36" cy="26" r="5" fill="var(--warn)"/></svg>';
      let a = 1, b = 0, ready = false;
      const draw = () => { if (!ready) return; $(el, '.tr').innerHTML = TREE[a]; const ok = a === b;
        $(el, '.pg').innerHTML = ok ? `<div>${FLOWER}花の写真</div>` : '<div class="no">画像が出ない<br>（代わりの文字：花の写真）</div>';
        const code = `<code>${esc(`<img src="${CODE[b]}" alt="花の写真">`)}</code>`;
        if (ok) verdict($(el, '.res'), 'ok', `<b>つながりました。</b>index.html から見た場所と、${code} の場所が同じです。`);
        else if (a === 2) verdict($(el, '.res'), 'bad', `<b>花屋フォルダの外にあります。</b>画像を「花屋」の中へ移します。公開する時も、フォルダの外の画像は一緒に送られません。`);
        else verdict($(el, '.res'), 'bad', a === 1 ? `<b>画像は images の中です。</b>${code} を <code>images/hana.png</code> に直すか、画像を外へ出します。` : `<b>images というフォルダがありません。</b>${code} を <code>hana.png</code> に直すか、フォルダを作って画像を入れます。`); };
      const s1 = seg(['同じフォルダ', 'images の中', 'デスクトップ'], (i) => { a = i; draw(); }, 1), s2 = seg(CODE, (i) => { b = i; draw(); }, 0);
      $(el, '.s1').replaceWith(s1.el); $(el, '.s2').replaceWith(s2.el); ready = true; draw();
    },
    desc:'Webページは、画像を中にしまっているのではなく、<b>「どこにあるか」という場所（パス）</b>を書いて呼び出します。書いた場所と、本当の置き場所がずれると、画像は出ません。作品ごとにフォルダを1つ作り、使う物を全部その中に入れます。',
    prompt:'画像が表示されない。私のフォルダの中身は次のとおり。\n【index.html、images フォルダ、その中に hana.png】\nコードの中で画像を呼んでいる行を全部さがして、書いてある場所と、本当の置き場所のずれを表にして。そのあと直して。' },
] });

NX.add('first', { before:'うまく進めるコツ', title:'パソコンの基本操作', layout:'rows', note:'AIの説明には、当たり前のように出てきます。知っているだけで、手が止まらなくなります。', items:[
  { name:'スクリーンショットの撮り方', en:'Taking a screenshot', tags:['最重要'],
    desc:'画面の写真のこと。Windows は <kbd>Windows</kbd>＋<kbd>Shift</kbd>＋<kbd>S</kbd> で範囲を選ぶと、クリップボードに入ります。そのままAIの入力欄に貼り付けます。Mac は <kbd>shift</kbd>＋<kbd>command</kbd>＋<kbd>4</kbd> で範囲を選ぶと、デスクトップに保存されます。',
    prompt:'スクリーンショットを貼る。1枚目は画面の全体、2枚目は気になる所を大きくした物です。【気になる所】が【どうなっている】のを、【どうしたい】。まず、写真から読み取れた事を3つ書いて。',
    source:[WIN, ['Mac でスクリーンショットを撮る方法（Apple）', 'https://support.apple.com/ja-jp/102646']], checked:DAY },
  { name:'文字はコピー、見た目は写真', en:'Copy text, capture looks',
    desc:'エラーの文やコードは、写真でなく<b>文字のままコピー</b>して渡します。1文字ずつ正しく伝わり、AIが探しやすくなります。色・ずれ・重なりは写真で渡します。両方ある時は、文字と写真を一緒に送ります。',
    prompt:'エラーの文を文字で、画面を写真で渡す。\n【エラーの全文】\nエラーの文から分かる原因と、写真から分かる見た目の問題を、分けて書いて。別々の問題なら、直す順番も決めて。' },
  { name:'コピー・貼り付け・元に戻す', en:'Copy, paste, undo', tags:['基本'],
    desc:'一番よく使う3つです。Windows は <kbd>Ctrl</kbd>＋<kbd>C</kbd>（コピー）・<kbd>V</kbd>（貼り付け）・<kbd>Z</kbd>（元に戻す）。Mac は <kbd>command</kbd> と同じ文字です。<b>まちがえて消しても、あわてずに「元に戻す」</b>を押します。<kbd>A</kbd> なら全部を選びます。',
    prompt:'パソコンの操作に慣れていない。今の手順を、「押すキー」「クリックする所」「そうすると画面がどうなるか」の3列の表に書き直して。使っているのは【Windows／Mac】です。',
    source:[WIN, MACKEY], checked:DAY },
  { name:'前にコピーした物を出す', en:'Clipboard history',
    desc:'次の物をコピーすると、前の物は消えます。Windows では <kbd>Windows</kbd>＋<kbd>V</kbd> でクリップボードの<b>履歴</b>を開けます。はじめは切ってあるので、最初に開いた時に入れます。履歴にはパスワードも残ることがあるので、共用のパソコンでは使いません。',
    prompt:'これから、3つの文を順番にコピーして渡す。「1つ目」「2つ目」「3つ目」と書いて送るので、3つそろうまで作業を始めないで。そろったら、受け取った文の題名を一覧にして確認して。',
    source:[WIN], checked:DAY },
  { name:'拡張子を見えるようにする', en:'Show file name extensions',
    desc:'拡張子は、<code>index.html</code> の「.html」のような、名前の最後の部分です。Windows では隠れていることがあり、<code>index.html.txt</code> になっていても気づけません。エクスプローラーの<b>「表示」から「ファイル名拡張子」</b>を選ぶと見えます。名前だけ変えても、中身の形式は変わりません。',
    prompt:'保存したファイルを開くと、ページでなく文字がそのまま出る。拡張子が .txt になっていないか確かめたい。【Windows／Mac】で拡張子を見る方法と、直し方を番号付きで教えて。',
    source:[['Windows の一般的なファイル名拡張子（Microsoft）', 'https://support.microsoft.com/ja-jp/windows/experience/storage-filemanagement/common-file-name-extensions-in-windows']], checked:DAY },
  { name:'ZIPを受け取ったら、先に全部取り出す', en:'Extract the ZIP first',
    desc:'ZIPは、たくさんのファイルを1つにまとめた物です。中をのぞいただけの状態でHTMLを開くと、画像や見た目が付いてこないことがあります。Windows では右クリックして<b>「すべて抽出」</b>（「すべて展開」）を選び、できたフォルダの方を開きます。',
    prompt:'AIツールから作品をZIPで受け取った。取り出してから画面を見るまでの手順を、【Windows／Mac】向けに番号付きで教えて。どのファイルを最初に開けばよいかも、中身の一覧から決めて。\n【中身の一覧】',
    source:[['ファイルを圧縮および展開する（Microsoft）', 'https://support.microsoft.com/ja-jp/windows/experience/storage-filemanagement/zip-and-unzip-files']], checked:DAY },
  { name:'開くだけで動く物と、動かない物', en:'file:// and a local server',
    desc:'住所の欄が <code>file://</code> で始まる時は、パソコンの中のファイルを直接開いています。1つのHTMLなら動くことが多く、<b>別のファイルやデータを読みこむ物は、安全のための制限で止まる</b>ことがあります。その時は、練習用の小さなサーバーで開きます。',
    prompt:'このページは、ファイルを直接開く（file://）だけで動く作りにして。別のファイルを読みこむ必要がある時は、作る前に理由を説明して。もしサーバーが必要なら、一番かんたんな起動のしかたを1つだけ教えて。',
    source:[['ローカルテストサーバーを用意するには（MDN）', 'https://developer.mozilla.org/ja/docs/Learn_web_development/Howto/Tools_and_setup/set_up_a_local_testing_server']], checked:DAY },
  { name:'日付と番号で、控えを残す', en:'Dated copies',
    desc:'Git を覚える前は、うまく動いた所で<b>フォルダごとコピー</b>します。名前は「花屋_12-29_1_予約ボタンまで」のように、日付・番号・できた事を入れます。「最新」「最終」という名前は、次の日には分からなくなるので使いません。',
    prompt:'今の状態を控えとして残したい。フォルダの名前の付け方（日付・番号・できた事）を1つ決めて、今回の名前の例を書いて。あわせて、控えの一覧に書く1行（動いた事・まだの事）も作って。' },
] });

NX.add('first', { before:'うまく進めるコツ', title:'続け方と、人への見せ方', layout:'cards lg', items:[
  { name:'最初の1週間の進め方', en:'Your first week', tags:['基本'], wide:true, h:400, demo:'<div class="stp"></div>',
    init:(el) => stepper($(el, '.stp'), [
      '<b>1日目：1つ作る</b>　30分のお題を選び、動くところまで。見た目は直しません。',
      '<b>2日目：3か所だけ直す</b>　気になる所を書き出し、上から3つだけ頼みます。1つずつです。',
      '<b>3日目：控えを残して、戻してみる</b>　フォルダをコピーします。わざと1か所こわして、控えに戻します。',
      '<b>4日目：中身を聞く</b>　「どの部分が何をしているか」をAIに聞き、色か言葉を自分の手で1つ変えます。',
      '<b>5日目：スマホで見る</b>　はみ出し・小さい文字・押しにくいボタンを直します。',
      '<b>6日目：1人に見せる</b>　説明しないで使ってもらい、手が止まった所を書きます。',
      '<b>7日目：ふり返って、次を決める</b>　続ける・作り直す・別の物にする、から1つ選びます。',
    ], { title:'1日30分。毎日ちがう事を1つだけ覚える' }),
    desc:'毎日大きく進めるより、<b>作る・直す・戻す・読む・見せる</b>を1回ずつやってみる週にします。3日目の「戻してみる」が大事です。戻せると分かると、思い切って頼めるようになります。休んだ日は、次の日にずらすだけで大丈夫です。',
    prompt:'バイブコーディングを始めて1週間の計画を作って。使える時間は1日【30】分、作りたい物は【作りたい物】です。1日に1つだけ、新しい事を入れて。各日の「終わりの目印」も1行で書いて。' },
] });
NX.add('first', { before:'うまく進めるコツ', title:'区切り方と、見せ方のコツ', layout:'rows', items:[
  { name:'今日のやめ時を、先に決める', en:'Decide when to stop', tags:['最重要'],
    desc:'直したい所は、いくらでも見つかります。始める前に<b>「ここまでできたら終わり」と「何時になったら終わり」</b>の2つを決めます。時間が来たら、直しかけの物を元に戻し、動く状態で終えます。',
    prompt:'今日は【21時】で終わる。残り【40】分で、動く状態のまま区切りよく終わるように、やる事を2つまでに絞って。時間が足りなくなりそうな時は、新しい変更を始めずに教えて。' },
  { name:'終わる前の3行メモ', en:'Three-line note',
    desc:'次に開いた時の自分は、今日の事をほとんど忘れています。<b>①できた事 ②困っている事 ③次に最初にやる事</b>を、1行ずつ書いて終わります。次の日は、このメモをAIに貼るところから始めます。',
    prompt:'今日の作業を3行にまとめて。1行目は動く事を確かめた物、2行目はまだ困っている事、3行目は次に最初にやる事。確かめていない事は「まだ見ていない」と書いて。' },
  { name:'同じ所を3回直しても進まない時', en:'After three failed tries',
    desc:'3回頼んでも直らなければ、<b>4回目を頼む前に止まります</b>。動いていた控えに戻し、頼む大きさを半分にするか、別のやり方を2つ出してもらいます。疲れている時は、そこで終わりにします。次の日に気づくことも多いです。',
    prompt:'【直したい事】を3回試したが直らない。もうコードを変えないで。試した事と結果を表にして、まだ確かめていない事を3つ挙げて。そのうえで、今とは別のやり方を2つ、良い点と困る点を付けて出して。' },
  { name:'作り直しは、失敗ではない', en:'Starting over is fine',
    desc:'2回目は、1回目より早く、きれいにできます。何が必要かが分かったからです。作り直す時は、古い物を消さずに残し、<b>「残したい所」と「やめる所」</b>を書いてから新しい会話で頼みます。',
    prompt:'この作品を最初から作り直したい。今の版を見て、「残したい動き」「やめる物」「1回目に決めていなかった事」の3つに分けて書き出して。それをもとに、新しい会話の最初に貼る依頼文を作って。' },
  { name:'友だちに見せる3つの方法', en:'Three ways to show it',
    desc:'<b>①画面を見せる</b>（となりで、または画面共有）<b>②ファイルを送る</b>（1つのHTMLなら、開くだけ）<b>③URLを送る</b>（公開が必要）。最初は①で十分です。相手の手が止まる所を、その場で見られるからです。③は、だれでも見られる事を確かめてから選びます。',
    prompt:'作った物を、1人の友だちに見せたい。相手は【スマホ】で見る。画面を見せる・ファイルを送る・URLで公開する、の3つをくらべて、手間・相手の操作・見られる範囲の表にして。私に合う方法を1つすすめて。' },
  { name:'感想は「どこで迷った？」と聞く', en:'Ask where they got stuck',
    desc:'「どう？」と聞くと、「いいね」で終わります。<b>何をしたいかだけ伝えて、だまって見て</b>、手が止まった所を書きます。そのあと「どこで迷った？」「何が起きると思った？」と聞くと、直す所が分かります。',
    prompt:'作った物を友だちに試してもらう。頼む事を1つ（例：予約してみて）と、終わったあとに聞く質問を3つ作って。「はい・いいえ」で終わらない質問にして。答えを書きこむ短いメモの形も付けて。' },
  { name:'URLを人に送る前に見る所', en:'Before you share the link',
    desc:'URLを人に送る前に、<b>本名・住所・電話番号・キー・ほかの人の写真</b>が入っていないかを見ます。URLを知っている人だけ、と思っていても、広がることがあります。消しても、だれかの手元に残ることもあります。',
    prompt:'この作品を公開する前に、名前・連絡先・住所・キー・人の写真・まだ仮の文章が残っていないか、全部のファイルを調べて。見つけた場所を表にして。直すのは、私が見てからにして。' },
] });

/* ================= 4. つまずいたら ================= */
NX.add('stuck', { before:'よくある場面と、最初にやること', title:'エラーの文を、こわがらない練習', layout:'cards lg', items:[
  { name:'エラーの文から、3つだけ拾う', en:'Find three things in an error', tags:['体験','最重要'], wide:true, h:320,
    demo:STY + `<style>
.nx-start-err{ padding:12px; border-radius:4px; background:var(--surface); color:var(--text); font:500 14px/2 var(--mono); overflow-wrap:anywhere; display:flex; flex-wrap:wrap; gap:6px; }
.nx-start-err button{ min-height:44px; max-width:100%; padding:4px 10px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface-2); color:var(--text); font:inherit; line-height:1.5; text-align:left; overflow-wrap:anywhere; cursor:pointer; } .nx-start-err button:hover{ border-color:var(--accent); }
.nx-start-err button.ok{ background:var(--ok); border-color:var(--ok); color:var(--surface); }
</style><div class="kt nx-start-k"><span class="sw"></span><div class="kt-lbl ask" aria-live="polite"></div><div class="nx-start-err er"></div><div class="kt-verdict res" aria-live="polite"></div></div>`,
    init:(el) => {
      const E = [
        { p:['Uncaught', 'TypeError', 'Cannot read properties of null', "(reading 'addEventListener')", 'at index.html:42'], a:[2, 1, 4], t:['中身が無い物（null）を使おうとした、という意味です。', '型のまちがいを表す名前です。この名前で検索できます。', 'index.html の42行目です。'], end:'まとめると「index.html の42行目で、中身の無い物を使おうとして止まった」。ボタンの名前のまちがいなどで起きます。' },
        { p:['GET', 'https://example.com/images/hana.png', '404', '(Not Found)'], a:[3, 2, 1], t:['「見つからない」という意味です。', '見つからない時の番号です。この番号で検索できます。', '取りに行った場所です。画像の名前と置き場所をくらべます。'], end:'まとめると「images の中の hana.png を取りに行ったが、無かった」。名前か置き場所のずれです。' },
        { p:['File "main.py", line 3', 'import openpyxl', 'ModuleNotFoundError', "No module named 'openpyxl'"], a:[3, 2, 0], t:['openpyxl という部品が入っていない、という意味です。', '部品が見つからない時の名前です。この名前で検索できます。', 'main.py の3行目です。'], end:'まとめると「main.py の3行目で使う部品が、まだ入っていない」。部品を入れると進みます。' },
      ], ASK = ['何が起きた？', '何という種類？', 'どこで起きた？'];
      let k = 0, q = 0; const er = $(el, '.er'), ask = $(el, '.ask'), res = $(el, '.res');
      const show = () => { ask.textContent = q < 3 ? `${q + 1} / 3　「${ASK[q]}」に当たる所を押す` : '3つとも見つけました'; };
      const load = (i) => { k = i; q = 0; er.innerHTML = E[i].p.map((x) => `<button type="button">${esc(x)}</button>`).join(''); verdict(res, '', '意味が分からない言葉があっても大丈夫です。当てはまりそうな所を押します。'); show();
        $$(er, 'button').forEach((b, j) => { b.onclick = () => { if (q > 2) return; if (E[k].a[q] === j){ b.classList.add('ok'); const t = E[k].t[q]; q++; verdict(res, 'ok', q > 2 ? `<b>${t}</b><br>${E[k].end}` : `<b>そこです。</b>${t}`); show(); } else verdict(res, 'warn', `そこではありません。「${ASK[q]}」の答えを、もう一度さがします。`); }; }); };
      $(el, '.sw').replaceWith(seg(['ブラウザの赤い文字', '画像が無い', 'Python'], load).el);
    },
    desc:'エラーの文は、怒られているのではなく、<b>何が・どんな種類で・どこで</b>起きたかの報告です。全部は読まなくて大丈夫。3つ拾えれば、AIにも、検索にも使えます。行の番号は、直す場所そのものではなく「気づいた場所」のこともあります。',
    prompt:'次のエラーを、「何が起きた」「種類の名前」「どのファイルの何行目」の3つに分けて。そのあと、考えられる原因を確からしい順に3つ、確かめ方と一緒に書いて。直すのは私が選んでから。\n【エラーの全文】' },
] });

NX.into('stuck', 'よくある場面と、最初にやること', [
  { name:'直したはずなのに、画面が変わらない', en:'My change does not show up',
    desc:'まず、ファイルを<b>保存したか</b>、<b>同じファイルを開いているか</b>を見ます。次に、前の画面の控え（キャッシュ）を使わない読み直しをします。Chrome は、Windows なら <kbd>Ctrl</kbd>＋<kbd>Shift</kbd>＋<kbd>R</kbd>、Mac なら <kbd>command</kbd>＋<kbd>shift</kbd>＋<kbd>R</kbd> です。',
    prompt:'直してもらったのに、画面が変わらない。保存・開いているファイル・キャッシュ・公開先への反映の4つを、上から順に確かめる手順を教えて。直した事が届いているか分かるように、画面のすみに版の番号も表示して。',
    source:[['Chrome のキーボード ショートカット（Google）', 'https://support.google.com/chrome/answer/157179?hl=ja']], checked:DAY },
  { name:'もらったコードを、どこに貼るか分からない', en:'Where do I paste this code?',
    desc:'AIには、<b>ファイルの名前と、貼る場所</b>を書いてもらいます。一部だけを貼るのが難しい時は、「ファイル全体を書いて」と頼むと、丸ごと入れかえるだけで済みます。入れかえる前に、元のファイルを控えておきます。',
    prompt:'このコードを、どのファイルのどこに貼ればよいか教えて。「この行の下」「この行と入れかえ」のように、目印の行を書いて。3か所以上あるなら、ファイル全体を最後まで省略せずに書き直して。' },
  { name:'「実行してもよいですか」と聞かれた', en:'The tool asks for permission', tags:['最重要'],
    desc:'AIの道具は、コマンドを動かす前やファイルを変える前に、許可を求めることがあります。意味が分からないまま押さず、<b>「何が変わるか」「元に戻せるか」</b>を聞きます。削除・公開・お金・キーが関わる物は、分かるまで許可しません。',
    prompt:'今、許可を求められている操作を説明して。①何をするか ②変わるファイルや設定 ③元に戻せるか ④許可しない時の別の方法、を1行ずつ書いて。私が返事をするまで進めないで。' },
  { name:'「できました」と言うのに、できていない', en:'It says done, but it is not',
    desc:'AIは、動かして確かめずに「できました」と書くことがあります。言い合いをせず、<b>見えている事をそのまま</b>伝えます。「何をして、何が出たか」を書き、確かめた方法を聞きます。',
    prompt:'「できました」と書いてあるが、私の画面では【予約ボタンを押しても何も出ない】。どうやって確かめたかを教えて。確かめていないなら、そう書いて。私が見る所を順番に3つ挙げて、結果を聞いてから直して。' },
  { name:'返事が途中で切れた', en:'The reply was cut off',
    desc:'長いコードは、途中で止まることがあります。<b>「続きから」</b>と頼み、つなぎ目の行が重なったり抜けたりしていないかを見ます。何度も切れるなら、1回に作る量が多すぎます。画面や機能ごとに分けて頼みます。',
    prompt:'返事が途中で切れた。最後に出た行は「【最後の行】」です。その次の行から続きを書いて。前の部分はくり返さないで。全部書き終わったら「ここまで」と書いて。' },
  { name:'何を直したのか分からなくなった', en:'I lost track of the changes',
    desc:'続けて頼むと、どの直しで何が変わったのか分からなくなります。いったん新しい頼み事を止め、<b>今の状態の一覧</b>を作ってもらいます。動く・動かない・見ていない、の3つに分けると、次にやる事が見えます。',
    prompt:'ここまでに変えた事を、古い順に一覧にして。それぞれ「動くことを確かめた」「動かない」「まだ見ていない」のどれかを付けて。まだコードは変えないで。次に確かめる順番も書いて。' },
]);
})();

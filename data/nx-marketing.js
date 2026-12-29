/* marketing — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc } = KIT, { verdict, fmt, sliders, readS } = MKX, D = '2026年12月29日';
const SRC = {
  ai:['Google 検索セントラル：生成 AI 機能の最適化ガイド', 'https://developers.google.com/search/docs/fundamentals/ai-optimization-guide?hl=ja'],
  ch:['アナリティクス ヘルプ：デフォルト チャネル グループ', 'https://support.google.com/analytics/answer/9756891?hl=ja'],
  spam:['Google 検索セントラル：スパムに関するポリシー', 'https://developers.google.com/search/docs/essentials/spam-policies?hl=ja'],
};

/* ================= 集客の全体像 ================= */
const PAY = [['p', '1人の月の売上（税抜）', 300, 5000, 980, 20, '円', fmt], ['g', '費用を引いて残る率', 10, 95, 70, 5, '%'], ['m', '続けてくれる月数', 1, 36, 8, 1, 'か月'], ['r', '登録した人のうち払う人', 1, 30, 5, 1, '%']];
NX.add('map', { before:'集客の考え方', title:'公開の前と直後にやる事', note:'人を集める前に、<b>受け皿</b>と<b>使ってよいお金の上限</b>を決めておきます。', items:[
  { name:'1人の登録に、いくらまで払えるか', en:'Allowable acquisition cost', tags:['体験', '広告の前に'],
    desc:'広告を出す前に、<b>1人の登録に払える上限</b>を計算します。1人が払ってくれる合計から費用を引き、登録した人のうち実際に払う人の割合をかけます。全部使うと利益が残らないので、ここでは3分の1を目安に出しています。続く月数が短い時は、広告より先に続けてもらう工夫をします。',
    prompt:'月額980円のアプリで、広告1件の登録にいくらまで払えるかを計算する表を作って。入力は月額・費用の割合・続く月数・登録から有料になる率。上限と、その3分の1の目安を出し、今の数字（登録の率と広告のクリック単価）と並べて、出してよいかを見られるように。',
    h:430, demo:`<div class="kt">${sliders(PAY)}<div class="mk-fn fn"></div><div class="kt-verdict res"></div></div>`,
    init:(el) => { const run = () => { const v = readS(el, PAY), pay = v.p * v.g / 100 * v.m, lim = pay * v.r / 100, aim = lim / 3;
        $(el, '.fn').innerHTML = [['払う1人が残す額', pay], ['登録1件の上限', lim], ['目安（3分の1）', aim]].map(([n, x]) => `<div class="r"><span>${n}</span><div class="tk"><i style="width:${Math.max(.6, Math.sqrt(x / pay) * 100)}%"></i></div><em>${fmt(x)} 円</em></div>`).join('');
        verdict($(el, '.res'), aim < 50 ? 'warn' : '', aim < 50 ? `目安は1件 <b>${fmt(aim)}円</b>。広告では届きにくい額です。検索・紹介・SNSを先に試し、続く月数を伸ばします。` : `1件の登録を <b>${fmt(aim)}円</b> までで取れるなら、広告を小さく試せます。続く月数を1か月動かして、変わり方も見てください。`); };
      $$(el, '.mk-ctl input').forEach((x) => { x.oninput = run; }); run(); } },
  { name:'待機リスト（公開前の登録）', en:'Waitlist', tags:['公開前'],
    desc:'まだ使えない間に、<b>「できたら知らせます」とメールだけ預かる</b>ページです。作る前に関心の数が分かり、公開の日に知らせる相手もできます。聞くのはメールと「今どうやって困りごとをしのいでいるか」の2つまで。何を何回送るかを書き、公開の知らせのほかに使わないと約束します。',
    prompt:'開発中のアプリの待機リストのページを作って。1画面に、だれの何を楽にするかの一文・画面の絵・メールの欄・「送るのは公開のお知らせ1通だけ」の説明。登録の後の画面で「今はどうしていますか？」を1問だけ聞く。登録した人の数と、答えの一覧を見る画面も。' },
  { name:'「どこで知りましたか？」と聞く', en:'Self-reported attribution', tags:['測る'],
    desc:'友だちの話や、チャットに貼られたURLから来た人は、解析の数字では道が分からない事が多いです。登録の後に<b>「どこで知りましたか？」を1問だけ</b>聞くと、見えない道が見えます。選ぶ答えは5つまでにし、「その他」に自由に書ける欄を付けます。必ず答えさせる形にはしません。',
    prompt:'登録が終わった画面に「どこで知りましたか？」を足して。答えは、検索・SNS・友だちや同僚・記事や動画・AIに聞いて・その他（自由に書ける）の6つ。とばせるようにし、答えは流入元（UTM）と並べて保存して。月に1回見る集計の画面も。' },
  { name:'公開の日を、何回かに分ける', en:'Multiple launches', tags:['順番'],
    desc:'公開は1回きりの行事ではありません。<b>知り合い → 小さな集まり → 広い場所</b>の順に出すと、早い段階で不具合とわかりにくい所を直せます。大きな機能を足した時や、使い方の例がたまった時も、もう一度知らせてよい時です。1回ごとに「だれに・何を・見る数字」を1行で決めます。',
    prompt:'個人で作ったアプリの公開を3回に分ける計画を作って。1回目は知り合い20人、2回目は同じ趣味の集まり、3回目はSNSと紹介サイト。回ごとに、だれに・伝える一文・用意する物・見る数字・次へ進む条件を表にして。1回目で聞く質問も5つ。' },
] });

/* ================= SEO ================= */
const SC = [['imp', '見られた回数（28日）', 10, 20000, 4000, 10, '回', fmt], ['ctr', 'クリックされた率', 0.1, 20, 1.2, 0.1, '%'], ['pos', '平均の順位', 1, 60, 8, 1, '位']];
NX.add('seo', { before:'見つけて読んでもらう', title:'検索結果の見え方を整える', note:'順位を動かす技より、<b>見え方と行き先のまちがい</b>を直す方が確かです。どれも Google の公式の説明で確かめました。', items:[
  { name:'検索の数字から、次の一手を選ぶ', en:'Search Console triage', tags:['体験', '最重要'],
    desc:'Search Console の<b>見られた回数・クリックの率・順位</b>の3つを組み合わせると、直す所がしぼれます。見られているのに押されないなら題名と説明文、順位が10位より下なら中身、見られていないなら見つけてもらう所からです。境目の数字は、この辞典が置いた目安です。',
    prompt:'Search Console から書き出したCSV（検索語・クリック・表示回数・CTR・掲載順位）を読み、検索語を「題名を直す」「中身を足す」「見つけてもらう」「守る」の4つに分けて。分けた理由と数字を付け、上から5つだけ直す案を出して。境目の数字は初めに書いて。',
    h:430, demo:`<div class="kt">${sliders(SC)}<div class="kt-verdict res"></div></div>`,
    init:(el) => { const run = () => { const v = readS(el, SC), low = v.pos <= 3 ? 8 : v.pos <= 10 ? 2 : .5, c = v.imp * v.ctr / 100;
        const r = v.imp < 200 ? ['', '見つけてもらう', '数が少なく、まだ判断できません。サイトマップとページどうしのリンクを見直し、その言葉で探す人がいるかも確かめます。'] : v.pos > 10 ? ['warn', '中身を足す', '検索結果の2ページ目より後ろです。上に出ているページと見くらべ、足りない答え・例・写真を足します。'] : v.ctr < low ? ['warn', '題名と説明文を直す', '前の方に出ているのに、押されていません。探している言葉と答えを、題名の前の方へ置きます。'] : ['ok', '守る', 'よく押されています。題名は変えず、情報が古くなっていないかだけ見ます。次に近い言葉のページを作ります。'];
        verdict($(el, '.res'), r[0], `<b>${r[1]}</b>（28日でおよそ ${fmt(c)} 回押された）<br>${r[2]}`); };
      $$(el, '.mk-ctl input').forEach((x) => { x.oninput = run; }); run(); },
    source:[['Search Console ヘルプ：検索パフォーマンス レポート', 'https://support.google.com/webmasters/answer/7576553?hl=ja']], checked:D },
  { name:'検索結果のサイト名を伝える', en:'Site name', tags:['SEO'],
    desc:'検索結果の題名の上に出る<b>サイトの名前</b>は、自動で決まります。望む名前があるなら、トップページに <code>WebSite</code> の構造化データを1つ入れます。使えるのはドメインかサブドメインのトップだけで、<code>example.com/news</code> のような途中のページには付けられません。短い別名も書いておけます。',
    prompt:'検索結果に出るサイト名を「まめ帳」にしたい。トップページだけに WebSite の構造化データ（name・alternateName・url）を入れて。title・og:site_name・見出しの名前もそろえ、名前が食いちがっている所を一覧で出して。',
    code:'<script type="application/ld+json">\n{\n  "@context": "https://schema.org",\n  "@type": "WebSite",\n  "name": "まめ帳",\n  "alternateName": "Mamecho",\n  "url": "https://mamecho.example/"\n}\n</script>', codeLabel:'トップページの head',
    source:[['Google 検索セントラル：サイト名', 'https://developers.google.com/search/docs/appearance/site-names?hl=ja']], checked:D },
  { name:'検索結果に出る小さなマーク', en:'Favicon in Search', tags:['SEO', '見た目'],
    desc:'サイト名の横に出る小さな絵は、ファビコンから作られます。形は<b>正方形</b>で、8×8が最小ですが、<b>48×48より大きい物</b>がすすめられています。細かい文字を入れるとつぶれるので、一番小さくしても形が分かる1文字か1つの図形にします。',
    prompt:'このサイトのファビコンを点検して。正方形か、48×48より大きいか、トップページの head に link rel="icon" があるか、robots.txt で止めていないかを順に見て、直す所だけ教えて。16×16に縮めた時と、暗い背景に置いた時の見え方も並べて見せて。',
    source:[['Google 検索セントラル：ファビコン', 'https://developers.google.com/search/docs/appearance/favicon-in-search?hl=ja']], checked:D },
  { name:'公開日と更新日を、読む人にも見せる', en:'Publication & update dates', tags:['記事'],
    desc:'Google は、検索結果に出す日付をいくつかの手がかりから決めます。ページの目立つ所に<b>「公開日」「最終更新日」</b>と言葉を付けて書き、構造化データの日付と同じにします。未来の日付や、記事に出てくる行事の日付を入れるのはまちがいです。直していないのに日付だけ新しくしない事も大切です。',
    prompt:'記事のページに、公開日と最終更新日を出して。見出しの下に「公開日」「最終更新日」と書き、Article の構造化データの datePublished と dateModified と同じ値を使う。中身が変わった時だけ更新日を変える仕組みにし、何を直したかを記事の終わりに1行で残して。',
    source:[['Google 検索セントラル：署名日', 'https://developers.google.com/search/docs/appearance/publication-dates?hl=ja']], checked:D },
  { name:'「誰が・どう作ったか」を書く', en:'Who, How, Why', tags:['記事', 'AI'],
    desc:'Google は、中身を見直す時に<b>「誰が」「どのように」「なぜ」</b>の3つで考えるようすすめています。書いた人の名前と経験、試した数や方法、AIを使ったならその使い方を示します。いない人の名前や、AIで作った顔写真で書き手をよそおうのは、避けるべき例に挙げられています。',
    prompt:'この記事に「書いた人」と「調べ方」の欄を足して。書いた人は本当の経歴だけ、調べ方は試した物の数・期間・条件・撮った写真。AIに手伝わせた所があれば、どこをどう使ったかを1文で書く。分からない所は作らず、私への質問にして並べて。',
    source:[['Google 検索セントラル：有用で信頼性の高いコンテンツ', 'https://developers.google.com/search/docs/fundamentals/creating-helpful-content?hl=ja']], checked:D },
  { name:'お店を地図と検索に出す', en:'Google Business Profile', tags:['お店'],
    desc:'場所のある仕事なら、サイトより先に <b>Google ビジネス プロフィール</b>を整えます。地図や近くの検索での出方は、主に<b>関連性・距離・知名度</b>で決まります。距離は変えられないので、営業時間・サービスの内容・写真を正しく細かく書く事が、自分でできる対策です。',
    prompt:'小さな店のビジネス プロフィールに入れる内容を下書きして。店の説明（短く）・主なカテゴリの候補・サービスの一覧・よく聞かれる事・撮る写真10枚の一覧。サイトとプロフィールで、店名・住所・電話・営業時間が同じかを確かめる表も。',
    source:[['ビジネス プロフィール ヘルプ：ローカル検索結果', 'https://support.google.com/business/answer/7091?hl=ja']], checked:D },
  { name:'URLを変える時の引っ越し', en:'Site move', tags:['注意'],
    desc:'ドメインやURLの形を変えると、前のURLに付いた評価とリンクを失いかねません。前のURLから新しいURLへ、<b>1つずつ対応させて永続的な転送（301など）</b>をかけます。全部をトップページへ送るのはやめます。転送は、できるだけ長く、ふつうは1年以上残します。',
    prompt:'ブログのURLを /?p=123 から /posts/題名 に変えたい。前のURLと新しいURLの対応表を作り、1対1で301の転送をかけて。サイトの中のリンク・canonical・サイトマップも新しいURLに直す。転送の輪・二重の転送・行き先の404が無いかを調べるスクリプトも作って。',
    source:[['Google 検索セントラル：URL の変更を伴うサイト移転', 'https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes?hl=ja']], checked:D },
  { name:'広告のリンクとコメント欄のリンクの印', en:'rel="sponsored" / "ugc"', tags:['リンク'],
    desc:'お金や品物をもらって貼るリンクには <code>rel="sponsored"</code>、読んだ人が書きこむ欄のリンクには <code>rel="ugc"</code> を付けます。検索エンジンに「自分がすすめたリンクではない」と伝える印です。読む人への<b>「広告」の表示は、これとは別に</b>要ります。',
    prompt:'このサイトの外へのリンクを全部調べて、アフィリエイト・広告・コメント欄の3つに分けて。アフィリエイトと広告は rel="sponsored"、コメント欄は rel="ugc" を付ける。広告のある記事は、読む人に見える所に「広告」の表示があるかも確かめて。',
    source:[['Google 検索セントラル：外部リンクの rel 属性', 'https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links?hl=ja']], checked:D },
  { name:'「戻る」を効かなくする作りに注意', en:'Back button hijacking', tags:['注意', 'よくある失敗'],
    desc:'履歴を書きかえて、<b>「戻る」を押しても前のページへ戻れない</b>作りは、Google のスパムのポリシー違反です。自分で書かなくても、入れた広告のプログラムがそうする事があります。画面の中の移動で履歴を足す作りも、1回の「戻る」で1つ前に戻れるかを確かめます。',
    prompt:'このサイトで history.pushState・replaceState・popstate を使っている所と、外から読みこむ広告やタグを一覧にして。検索結果から入って「戻る」を1回押した時に、元のページへ戻れるかを手順にして確かめ、戻れない原因があれば直して。',
    source:[SRC.spam], checked:D },
] });

/* ================= 構造化データ ================= */
NX.into('rich', '確かめ方と注意', [
  { name:'画像からも来てもらう', en:'Image search basics', tags:['画像'],
    desc:'Google は、<code>&lt;img&gt;</code> の <code>src</code> にある画像を見つけます。CSSの背景に置いた画像は対象になりません。ファイル名は <code>IMG0023.jpg</code> でなく中身が分かる短い名前に、<b>alt は写っている物を文で</b>書きます。探される言葉を並べるだけの alt は逆効果です。',
    prompt:'このサイトの画像を点検して。背景画像で出している大事な写真を img に替え、ファイル名を中身の分かる英語に、alt を写っている物の文に直して。飾りの画像は alt を空に。直す前と後の一覧を見せて、私が確かめてから書きかえて。',
    source:[['Google 検索セントラル：Google 画像検索', 'https://developers.google.com/search/docs/appearance/google-images?hl=ja']], checked:D },
  { name:'検索結果に出す文の長さを決める', en:'nosnippet / max-snippet', tags:['設定'],
    desc:'検索結果の説明の文に使ってよい長さは、<code>max-snippet</code> で決められます。数字は使ってよい文字の数で、0なら出しません。ページの一部だけ出したくない時は、その要素に <code>data-nosnippet</code> を付けます。会員向けの答えなどに使いますが、しぼるほど<b>読む前の手がかりが減ります</b>。',
    prompt:'有料記事のページで、検索結果に答えが全部出ないようにしたい。無料で見せる段落はそのまま、有料の要約の部分にだけ data-nosnippet を付けて。ページ全体の robots の meta が今どうなっているかも調べ、しぼりすぎていれば教えて。',
    code:'<meta name="robots" content="max-snippet:80">\n<p data-nosnippet>ここは検索結果の説明に使われない</p>', codeLabel:'HTML',
    source:[['Google 検索セントラル：robots meta タグ', 'https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag?hl=ja']], checked:D },
] );

/* ================= アクセス解析 ================= */
const WK = [['a', '先週の登録', 1, 400, 40, 1, '人'], ['b', '今週の登録', 1, 400, 52, 1, '人']];
NX.add('measure', { before:'入れるときと見るときに', title:'数字を読みまちがえない', note:'小さなサイトの数字はよくゆれます。<b>変わった理由をさがす前に、本当に変わったのか</b>を見ます。', items:[
  { name:'増えたのか、ゆれなのか', en:'Signal or noise', tags:['体験'],
    desc:'先週40人・今週52人。3割も増えたように見えますが、このくらいは<b>何もしなくても起きるゆれ</b>の中です。人数が少ないほど、ゆれの割合は大きくなります。見本は、2つの週のちがいがたまたまの幅（およそ95%）を出ているかを見る、簡単な計算です。曜日や連休のちがいは入っていません。',
    prompt:'週ごとの登録の数の表に、「ゆれの範囲か、変化か」の列を足して。前の週との差を、2つの週の合計の平方根の約2倍とくらべる簡単な方法で。範囲の中なら灰色、外なら色を付ける。連休や不具合があった週にはメモを付けられるようにして。',
    h:370, demo:`<div class="kt">${sliders(WK)}<div class="mk-fn fn"></div><div class="kt-verdict res"></div></div>`,
    init:(el) => { const run = () => { const v = readS(el, WK), d = v.b - v.a, w = 1.96 * Math.sqrt(v.a + v.b), mx = Math.max(v.a, v.b), out = Math.abs(d) > w;
        $(el, '.fn').innerHTML = [['先週', v.a], ['今週', v.b]].map(([n, x]) => `<div class="r"><span>${n}</span><div class="tk"><i style="width:${x / mx * 100}%"></i></div><em>${x} 人</em></div>`).join('');
        verdict($(el, '.res'), out ? 'ok' : '', `差は <b>${d > 0 ? '＋' : ''}${d}人</b>（${d > 0 ? '＋' : ''}${Math.round(d / v.a * 100)}%）、たまたまで起きる幅は <b>±${Math.round(w)}人</b> くらい。${out ? '幅の外なので、<b>何かが変わった</b>と考えて理由をさがします。' : 'まだ<b>ゆれの中</b>です。喜ぶのもあわてるのも早いので、もう数週ならべて見ます。'}`); };
      $$(el, '.mk-ctl input').forEach((x) => { x.oninput = run; }); run(); } },
  { name:'「直接」が多い時に疑う事', en:'Direct traffic', tags:['GA4'],
    desc:'GA4 の「直接（Direct）」は、URLを打ちこんだ人や、保存したリンクから来た人の道です。来た元の情報が付いていない訪問も、<code>(direct) / (none)</code> として数えられます。<b>急に増えた時</b>は、UTM の付け忘れ・メールやアプリからのリンク・転送の途中で情報が落ちていないかを見ます。',
    prompt:'GA4 で「直接」が先月より増えた。原因を調べる順番を作って。増えた日・入口のページ・端末ごとに分けて見て、その日に送ったメールや投稿と並べる。UTM の付け忘れがありそうなリンクの一覧と、次から忘れないための確認の表も作って。',
    source:[SRC.ch], checked:D },
  { name:'AIアシスタントから来た人を見る', en:'AI assistant channel', tags:['GA4', 'AI'],
    desc:'GA4 には<b>「AI アシスタント」</b>という道の分け方があります。ChatGPT・Gemini・Copilot などの答えのリンクから来た人が入ります。Google 検索の AI による概要と AI モードは、ここには入りません。数がまだ少なくても、どのページが選ばれているかは、次に書く物の手がかりになります。',
    prompt:'GA4 で「AI アシスタント」から来た人の、入口のページ・見た時間・登録の率を、検索から来た人と並べて見る手順を教えて。多く選ばれているページの共通点を3つ挙げ、同じ形で書き直せそうなページの候補も出して。数が少ない時の注意も付けて。',
    source:[SRC.ch], checked:D },
  { name:'大事な行動に、印を付ける', en:'Marking key events', tags:['GA4'],
    desc:'GA4 は、記録したイベントのうち<b>「成果」と見る物に、自分で印を付ける</b>作りです。印が付くとキーイベントになり、どの道から来た人が成果につながったかを見られます。何でも印を付けると大事な物がうもれるので、登録・購入・問い合わせなど3つまでから始めます。',
    prompt:'このサイトのGA4で、キーイベントにする行動を3つにしぼりたい。今送っているイベントの一覧を出し、「お金や登録に直接つながるか」で候補を並べて。選んだ3つについて、イベントの名前・送る場所・値・確かめ方を表にし、コードも直して。',
    source:[['アナリティクス ヘルプ：キーイベント', 'https://support.google.com/analytics/answer/9267568?hl=ja']], checked:D },
] });

/* ================= 改善 ================= */
const ICE = [['i', '効き目の大きさ', 1, 10, 7, 1, ''], ['c', '効くと思う確かさ', 1, 10, 5, 1, ''], ['e', 'やりやすさ', 1, 10, 8, 1, '']];
NX.add('test', { before:'テストの落とし穴', title:'少ない人数でもできる改善', note:'A/Bテストの人数が集まらない間は、<b>見て・聞いて・順番を決めて</b>直します。', items:[
  { name:'何人に使ってもらえば、問題が見つかるか', en:'Testing with 5 users', tags:['体験'],
    desc:'目の前で使ってもらうテストは、<b>5人で問題の約85%</b>が見つかるという有名な計算があります。1人が見つける割合を31%とした時の式です。15人に1回より、5人・直す・5人・直す、の方が製品はよくなります。使う人の種類がはっきり分かれる時は、種類ごとに人を集めます。',
    prompt:'5人に使ってもらうテストの台本を作って。1人30分。初めの説明（あなたでなくアプリのテストです）・やってもらう3つの事・口をはさまない時の言葉・終わりの質問3つ。見つかった問題を「何人が困ったか・どのくらい重いか」で並べる表も付けて。',
    h:360, demo:`<div class="kt">${sliders([['n', '使ってもらう人', 1, 15, 5, 1, '人'], ['l', '1人が見つける割合', 10, 60, 31, 1, '%']])}<div class="mk-fn fn"></div><div class="kt-verdict res"></div></div>`,
    init:(el) => { const DF = [['n', '', 1, 15, 5, 1, '人'], ['l', '', 10, 60, 31, 1, '%']], run = () => { const v = readS(el, DF), f = (n) => (1 - Math.pow(1 - v.l / 100, n)) * 100, now = f(v.n), nx = f(v.n + 1) - now;
        $(el, '.fn').innerHTML = [['見つかる', now], ['残っている', 100 - now]].map(([n, x]) => `<div class="r"><span>${n}</span><div class="tk"><i style="width:${x}%"></i></div><em>${Math.round(x)}%</em></div>`).join('');
        verdict($(el, '.res'), now >= 80 ? 'ok' : '', `あと1人ふやすと、<b>＋${nx.toFixed(1)}%</b>。${nx < 5 ? '同じ画面を見せ続けても、新しい発見は少なくなります。ここで直して、次の人たちに見せます。' : 'まだ新しい発見がふえる段階です。'}`); };
      $$(el, '.mk-ctl input').forEach((x) => { x.oninput = run; }); run(); },
    source:[['Nielsen Norman Group：Why You Only Need to Test with 5 Users', 'https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/']], checked:D },
  { name:'直す順番を、点で決める（ICE）', en:'ICE score', tags:['体験', '順番'],
    desc:'直したい所がたくさんある時は、<b>効き目・確かさ・やりやすさ</b>を10点満点で付けてかけ算し、点の高い順に手を付けます。点は正しさでなく、理由を話すための物です。見本の「300点」などの境目は、ここで置いた目安です。「確かさ」が低いなら、作る前に5人へ聞く、数字を見る、など点を上げる調べ物を先にします。',
    prompt:'このサイトの改善の案を10個出して、効き目・確かさ・やりやすさを10点満点で付け、かけ算の高い順に並べて。点を付けた理由を1行ずつ。確かさが4点より低い案は、作る前に何を調べれば点が上がるかも書いて。上の2つだけ、今週の作業に分けて。',
    h:360, demo:`<div class="kt">${sliders(ICE)}<div class="kt-verdict res"></div></div>`,
    init:(el) => { const run = () => { const v = readS(el, ICE), s = v.i * v.c * v.e, low = v.c < 4;
        verdict($(el, '.res'), low ? 'warn' : s >= 300 ? 'ok' : '', `点は <b>${s} / 1000</b>。${low ? '確かさが低いので、作る前に<b>5人に聞くか、今の数字を見ます</b>。' : s >= 300 ? '先にやる候補です。終わった後の数字で、付けた点が合っていたかを見直します。' : v.e < 4 ? '手間が大きい案です。<b>半分の大きさ</b>で試せないかを考えます。' : '後回しでよい案です。ほかの案とくらべてから決めます。'}`); };
      $$(el, '.mk-ctl input').forEach((x) => { x.oninput = run; }); run(); } },
  { name:'ボタンの言葉を、結果で書く', en:'Outcome-based CTA', tags:['言葉'],
    desc:'「送信」「登録」だけのボタンは、押すと何が起きるかが分かりません。<b>押した後に手に入る物</b>で書きます。「無料で3枚ためしてみる」「見積もりをメールで受け取る」のように、名詞でなく動きで。すぐ下に、心配をへらす一言（カードは要りません・1分で終わります）を小さく添えます。本当の事だけを書きます。',
    prompt:'このサイトのボタンの文字を全部一覧にして、「押すと何が起きるか」が分かるかを見て。分からない物は、手に入る物で書き直した案を2つずつ出し、いちばん大事なボタンには下に添える一言も付けて。スマホの幅でも2行にならない長さで。' },
  { name:'変えた日を、書き残す', en:'Change log for metrics', tags:['記録'],
    desc:'数字が動いた時に「先月、何か変えたっけ？」と困らないよう、<b>変えた日・変えた所・ねらい・見る数字</b>を1行で残します。題名を変えた、広告を止めた、値段を変えた、休みの日があった、も書きます。Gitの記録には、サイトの外の出来事が残らないからです。',
    prompt:'改善の記録をつける表を作って。列は、日付・変えた所・ねらい・見る数字・変える前の値・2週間後の値・分かった事。サイトの外の出来事（広告・メール・連休）も同じ表に入れる。週の登録の数のグラフに、この日付を縦の線で重ねて見せて。' },
] });

/* ================= メール・口コミ ================= */
NX.add('mail', { before:'SNS と口コミ', title:'メールと口コミの、決まりと作法', note:'届く相手がいる物ほど、<b>許しをもらう・すぐやめられる</b>事が先です。法律の細かい扱いは、総務省・消費者庁の窓口や弁護士で確かめます。', items:[
  { name:'1回押すだけの配信停止を、ヘッダーに入れる', en:'One-click unsubscribe', tags:['実装'],
    desc:'Gmail は、1日に5,000件を超えて宣伝のメールを送る人に、<b>ワンクリックの配信停止</b>を求めています。メールのヘッダーに2行を足すと、受信の画面に停止のボタンが出ます。押すと自分のサーバーへ POST が届くので、ログインや確認なしで止めます。数が少なくても、入れておくと迷惑メールの報告がへります。',
    prompt:'お知らせのメールに、ワンクリックの配信停止を付けて。List-Unsubscribe と List-Unsubscribe-Post の2つのヘッダーを足し、POST を受けたらログインなしで止める入口を作る。URLは人ごとに推測できない文字にし、GET で開いただけでは止まらないように。本文にも停止のリンクを置いて。',
    code:'List-Unsubscribe-Post: List-Unsubscribe=One-Click\nList-Unsubscribe: <https://mamecho.example/unsub/xxxx>', codeLabel:'メールのヘッダー',
    source:[['Gmail ヘルプ：メール送信者のガイドライン', 'https://support.google.com/mail/answer/81126?hl=ja'], ['RFC 8058', 'https://www.rfc-editor.org/rfc/rfc8058.txt']], checked:D },
  { name:'同意の記録を残す', en:'Proof of consent', tags:['法律', '記録'],
    desc:'宣伝のメールは、前もって送ってよいと答えた人などに限られ、<b>同意があった事を示す記録の保存</b>も法律で求められています（特定電子メール法 第3条）。いつ・どの画面で・どんな説明に同意したかを、登録の時に自動で残します。残す期間など細かい条件は、総務省や消費者庁の資料で確かめます。',
    prompt:'メールの登録に、同意の記録を足して。日時・画面のURL・その時に見せていた説明文の版・同意のチェックの値を保存する。チェックの初めは空にし、利用規約の同意とは別の欄にする。停止した日時も同じ表に残し、1人分をすぐ取り出せるようにして。',
    source:[['e-Gov：特定電子メールの送信の適正化等に関する法律', 'https://laws.e-gov.go.jp/law/414AC0100000026']], checked:D },
  { name:'開封率を、当てにしすぎない', en:'Open rate limits', tags:['測る'],
    desc:'開いたかどうかは、メールの中の小さな画像が読まれたかで数えます。iPhone などの「メールプライバシー保護」が入っていると、<b>本当に開いたかを送る側は確かめにくく</b>なります。題名のよしあしは開封率だけで決めず、<b>リンクを押した率</b>と、その後の登録や返信で見ます。',
    prompt:'メールの結果の画面を直して。大きく出す数字を、開封率から「リンクを押した率」「その後に登録した数」「配信停止した率」に替える。開封率は小さく残し、正しく数えられない場合がある事を一言添える。題名を2つ試す時の勝ち負けも、押した率で決めて。',
    source:[['Apple サポート：メールプライバシー保護', 'https://support.apple.com/ja-jp/guide/iphone/iphf084865c7/ios']], checked:D },
  { name:'登録した人への、最初の3通', en:'Onboarding emails', tags:['続ける'],
    desc:'登録の直後は、一番読んでもらえる時です。<b>1通目（すぐ）は最初の一歩だけ、2通目（2日後）はよくある使い方を1つ、3通目（1週間後）は困っていないかを聞く</b>、の形から始めます。もう使っている人に「始めましょう」と送らないよう、行動を見て止めます。1通にボタンは1つです。',
    prompt:'家計簿アプリに登録した人へ送る3通のメールを書いて。すぐ・2日後・7日後。1通に伝える事は1つ、ボタンも1つ、本文は200字まで。最初のレシートを撮った人には2通目を別の内容に替える条件も書いて。どのメールにも配信停止のリンクを入れて。' },
  { name:'口コミのお願いに、特典を付けない', en:'No incentives for reviews', tags:['注意', 'お店'],
    desc:'Google の地図の口コミは、<b>割引や品物と引きかえに書いてもらう事が禁止</b>です。悪い口コミを消してもらうためのお礼も同じです。お願いするのはかまいません。「よければ感想を」と、よい評価だけを求めない言い方で、使った後のメールやレシートに短く書きます。',
    prompt:'店を使った人に口コミをお願いする文を3つ作って。レシートの下・翌日のメール・店内のカード。よい評価だけを求めない、割引やおまけを付けない、書かなくても困らないと分かる言い方で。届いた口コミへの返事の例も、よい時・悪い時・まちがいの時の3つ。',
    source:[['Google マップ：禁止および制限されているコンテンツ', 'https://support.google.com/contributionpolicy/answer/7400114?hl=ja']], checked:D },
] });

/* ================= AIと集客 ================= */
const BOT = [['GPTBot', 'OpenAI のモデルの学習に使われるかもしれない巡回'], ['OAI-SearchBot', 'ChatGPT の検索に、サイトを出すための巡回'], ['Google-Extended', 'Google の AI での使われ方を決めるための印']];
NX.add('ai', { before:'AI に頼める集客の作業', title:'AIの検索と、AIの巡回', note:'2026年は「AI向けのSEO」を売る話が増えました。<b>公式が要らないと書いている物</b>から先に外します。', items:[
  { name:'llms.txt は、Google 検索には要らない', en:'llms.txt and Google Search', tags:['よくある誤解'],
    desc:'AI向けの案内のファイル <code>llms.txt</code> について、Google は<b>検索では使わないので作らなくてよい</b>と書いています。文章を細かく切り分ける、AI向けに書き直す、も要らない物に挙げています。ほかの道具のために置くのは自由で、検索の順位にも影響しません。先にやるのは、ほかに無い中身を読める形で出す事です。',
    prompt:'「AI検索の対策」としてすすめられた次の作業を、Google の公式の説明と照らして「要る・要らない・分からない」に分けて。（作業の一覧を貼る）根拠のページと文の場所を付け、要らない物に使うはずだった時間で、中身をよくする作業を3つ提案して。',
    source:[SRC.ai, ['llms.txt の提案のページ', 'https://llmstxt.org/']], checked:D },
  { name:'AIの巡回を、目的ごとに決める', en:'AI crawlers in robots.txt', tags:['体験', '設定'],
    desc:'AIの会社の巡回は、<b>学習のため・検索に出すため</b>など、目的ごとに名前が分かれています。学習は断って検索には出る、という決め方もできます。robots.txt はお願いの札なので、見せたくない物はログインの内側に置きます。名前と役割は変わるので、各社の公式のページで確かめます。',
    prompt:'robots.txt に、AIの巡回の決まりを書きたい。学習に使われるのは断り、AIの検索の答えには出たい。各社の公式のページで今の巡回の名前と目的を確かめ、URLと確認した日をコメントに入れて。ふつうの検索の巡回を止めていないかも確かめて。',
    h:430, demo:'<div class="kt"><div class="mk-chk col ck"></div><pre class="mk-code out"></pre><div class="kt-verdict res"></div></div>',
    init:(el) => { $(el, '.ck').innerHTML = BOT.map(([k, t], i) => `<label><input type="checkbox" value="${k}"${i === 1 ? ' checked' : ''}><span><b>${k}</b> を許す<br><small>${t}</small></span></label>`).join('');
      const run = () => { const on = $$(el, '.ck input').map((x) => x.checked); $(el, '.out').textContent = BOT.map(([k], i) => `User-agent: ${k}\n${on[i] ? 'Allow' : 'Disallow'}: /`).join('\n\n') + '\n\nUser-agent: *\nAllow: /';
        verdict($(el, '.res'), on[1] ? '' : 'warn', on[1] ? (on[0] ? 'OpenAI には、学習も検索も許す形です。' : '学習は断り、<b>ChatGPT の検索には出る</b>形です。') : 'OAI-SearchBot を断ると、<b>ChatGPT の検索の答えに出なくなります</b>（行き先だけのリンクは出る事があります）。'); };
      $$(el, '.ck input').forEach((x) => { x.onchange = run; }); run(); },
    source:[['OpenAI：クローラーの概要', 'https://developers.openai.com/api/docs/bots'], ['Google：一般的なクローラー', 'https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers?hl=ja']], checked:D },
  { name:'検索のAIに、自分のページが出ているか', en:'AI features in Search Console', tags:['測る'],
    desc:'Search Console で、AI による概要や AI モードを通じて<b>どう見つけられているか</b>を確かめられます。伸びている言葉を見つける、出ていない大事な話題の中身を見直す、の2つに使います。まずは月に1回、同じ条件で見て書き残します。1日ごとの上下で書き直すのはやめましょう。',
    prompt:'Search Console で、AI による概要と AI モードでの出方を見る手順を、今の画面の名前で教えて。毎月同じ条件で書きとめる表（話題・見られた回数・押された回数・気付いた事）を作り、「出ているのに押されない」時に見直す所を3つ挙げて。',
    source:[SRC.ai], checked:D },
  { name:'AIエージェントにも使いやすい画面', en:'Agent-friendly pages', tags:['これから'],
    desc:'人の代わりに、予約や商品の比較をするAIが、サイトを開く事が増えています。画面の写真・HTMLの作り・<b>アクセシビリティの情報</b>を読んで動きます。ボタンに正しい名前を付ける、値段や条件を文字で書く、という読み上げの人への工夫が、そのまま役に立ちます。',
    prompt:'このサイトの申し込みの流れを、画面を読み上げる人とAIのどちらにも分かる形にして。ボタンは button で中に名前、入力欄は label、値段・期間・条件は画像でなく文字で。マウスを乗せないと出ない大事な情報も探して、初めから見えるように直して。',
    source:[SRC.ai], checked:D },
] });
})();

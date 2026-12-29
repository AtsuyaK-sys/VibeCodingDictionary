/* database — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc, tbl, seg, seq, hlSQL } = KIT;
const D = '2026年12月29日', PG = (p, t) => [`PostgreSQL ドキュメント（${t}）`, `https://www.postgresql.org/docs/current/${p}.html`], SL = (p, t) => [`SQLite ドキュメント（${t}）`, `https://www.sqlite.org/${p}.html`];
const by = (...source) => ({ source, checked:D });
// 押す所は44px以上。ほかは、前からある部品（assets/kit.css・data/db.css）のまま
const CSS = `<style>
.nx-database-w .kt-btn, .nx-database-w .kt-seg button{ min-height:44px; padding:6px 14px; font-size:13px; }
.nx-database-w .kt-in{ min-height:44px; }
.nx-database-w .kt-in:focus-visible, .nx-database-w .kt-btn:focus-visible, .nx-database-w .kt-seg button:focus-visible, .nx-database-w input:focus-visible{ outline:2px solid var(--focus); outline-offset:2px; }
.nx-database-f{ display:flex; flex-wrap:wrap; gap:10px 14px; }
.nx-database-f label{ flex:1 1 120px; min-width:0; display:flex; flex-direction:column; gap:4px; font-size:13px; font-weight:700; }
.nx-database-f input[type=range]{ width:100%; height:44px; margin:0; accent-color:var(--accent); }
.nx-database-f output{ font:700 14px/1.5 var(--mono); }
.nx-database-x{ overflow-x:auto; max-width:100%; }
.nx-database-plan{ display:flex; flex-direction:column; border-radius:4px; background:var(--surface); overflow-x:auto; }
.nx-database-plan button{ min-height:44px; padding:6px 14px; border:0; border-left:3px solid transparent; background:transparent; color:var(--text); font:12.5px/1.6 var(--mono); text-align:left; white-space:pre; cursor:pointer; }
.nx-database-plan button[aria-pressed=true]{ border-left-color:var(--accent); background:var(--accent-soft); }
.nx-database-plan button:focus-visible{ outline:2px solid var(--focus); outline-offset:-2px; }
.nx-database-line{ position:relative; height:96px; border-radius:4px; background:var(--surface); overflow:hidden; }
.nx-database-line i{ position:absolute; top:0; bottom:0; width:1px; background:var(--border); }
.nx-database-line small{ position:absolute; bottom:3px; padding-left:4px; color:var(--muted); font:500 12px/1.3 var(--mono); }
.nx-database-line b{ position:absolute; height:26px; padding:0; text-align:center; border-radius:3px; overflow:hidden; font:700 12px/26px var(--font); white-space:nowrap; background:var(--accent); color:var(--accent-ink); }
.nx-database-line b.b{ top:42px; background:var(--ok); color:var(--surface); } .nx-database-line b.a{ top:8px; } .nx-database-line b.ng{ background:var(--bad); }
.nx-database-ord{ margin:0; padding:0; list-style:none; border-radius:4px; background:var(--surface); color:var(--text); }
.nx-database-ord li{ display:flex; align-items:center; gap:10px; padding:4px 8px 4px 14px; font-size:13px; }
.nx-database-ord li + li{ border-top:1px solid var(--border); }
.nx-database-ord li span{ flex:1; min-width:0; } .nx-database-ord li code{ font:700 13px var(--mono); }
.nx-database-ord li.on{ background:color-mix(in srgb, var(--warn) 14%, var(--surface)); }
.nx-database-id{ display:flex; flex-wrap:wrap; gap:4px; padding:12px 14px; border-radius:4px; background:var(--surface); font:700 14px/1.7 var(--mono); overflow-wrap:anywhere; }
.nx-database-id span{ padding:1px 5px; border-radius:3px; background:var(--surface-2); color:var(--text); }
.nx-database-id .t{ background:var(--accent); color:var(--accent-ink); } .nx-database-id .v{ background:color-mix(in srgb, var(--warn) 22%, var(--surface)); }
</style>`;
// SQLを書き換えて実行できる見本（db-a.js の sqlBox を使う）
const Q = (name, en, sql, desc, prompt, opts = {}) => Object.assign({ name, en, desc, prompt, tags:['実行できる'], h:opts.h || 340, search:sql,
  init:(el) => { const end = DBH.sqlBox(el, sql, opts); el.firstElementChild.classList.add('nx-database-w'); el.insertAdjacentHTML('beforeend', CSS); return end; } }, opts.by || {});
const box = (el, html) => { el.innerHTML = `<div class="kt nx-database-w">${html}</div>${CSS}`; };
const yen = (n) => n.toLocaleString('ja-JP') + '円';

/* ================= SQL：よくある「これを出したい」 ================= */
NX.add('sql', { title:'「これを出したい」から選ぶSQL', layout:'cards lg', note:'累計・最新の1件・抜けた日・重なった行など、仕事でよく頼むSQLです。書き換えて実行できます。', items:[
  Q('累計を付ける（SUM … OVER）', 'Running total with a window function', `SELECT o.ordered_at AS 日付, p.price * o.qty AS 売上,
  SUM(p.price * o.qty) OVER (ORDER BY o.ordered_at, o.id) AS 累計
FROM orders o
JOIN products p ON p.id = o.product_id
ORDER BY o.ordered_at, o.id;`,
    '1行ずつの売上に、<b>そこまでの合計</b>を並べて出します。<code>GROUP BY</code> と違って、行はまとまりません。<code>OVER</code> の中の並び順に <b>id も入れます</b>。日付だけだと、同じ日の行がまとめて足され、同じ累計が並びます。',
    '注文の表から、日付・その注文の売上・そこまでの累計を出すSQLを書いて。ウィンドウ関数 SUM … OVER を使って。同じ日に注文が2件ある時も、累計が1件ずつ増えるように、並び順に id を足して。最後の行の累計が全体の合計と同じになるか、確かめるSQLも付けて。', { by:by(SL('windowfunctions', 'ウィンドウ関数')) }),
  Q('前の行とくらべる（LAG）', 'Compare with the previous row', `WITH d AS (
  SELECT ordered_at, SUM(p.price * o.qty) AS uriage
  FROM orders o JOIN products p ON p.id = o.product_id
  GROUP BY ordered_at
)
SELECT ordered_at AS 日付, uriage AS 売上,
  LAG(uriage) OVER (ORDER BY ordered_at) AS 前回,
  uriage - LAG(uriage) OVER (ORDER BY ordered_at) AS 差
FROM d;`,
    '1つ前の行の値を、今の行の横に持ってきます。<b>前回との差</b>や<b>前の月とくらべた割合</b>に使います。いちばん初めの行には前が無いので、NULL になります。次の行を見る時は <code>LEAD</code> です。',
    '日ごとの売上を集計して、前の日との差と、前の日とくらべた割合（%・小数1けた）を付けるSQLを書いて。LAG を使って。前の日が無い行と、前の日が0円の行は、割合を空にして。0で割るエラーが出ないか確かめて。', { by:by(SL('windowfunctions', 'ウィンドウ関数')) }),
  Q('人ごとに、最新の1件だけ取る', 'Latest row per group (ROW_NUMBER)', `WITH n AS (
  SELECT user_id, title, created_at,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC, id DESC) AS no
  FROM posts
)
SELECT u.name AS 書いた人, n.title AS 最新の記事, n.created_at AS 日付
FROM n JOIN users u ON u.id = n.user_id
WHERE n.no = 1
ORDER BY n.created_at DESC;`,
    '「お客さんごとの最後の注文」「人ごとの最新の記事」の形です。<code>PARTITION BY</code> で分け、<b>新しい順に番号を振り、1番だけ残します</b>。<code>GROUP BY</code> と <code>MAX</code> だけだと、題名など別の列が正しく付いてこない事があります。',
    'ユーザーごとに最新の投稿を1件ずつ取るSQLを書いて。ROW_NUMBER を使い、同じ日時の投稿が2件ある時は id の大きい方にして。投稿が0件のユーザーも、題名を空にして一覧に出して。', { by:by(SL('windowfunctions', 'ウィンドウ関数')) }),
  Q('親子の階層をたどる（再帰CTE）', 'Recursive CTE (WITH RECURSIVE)', `WITH RECURSIVE tree AS (
  SELECT id, name, 0 AS depth, name AS path
  FROM categories WHERE parent_id IS NULL
  UNION ALL
  SELECT c.id, c.name, t.depth + 1, t.path || ' > ' || c.name
  FROM categories c JOIN tree t ON c.parent_id = t.id
  WHERE t.depth < 10
)
SELECT depth AS 深さ, path AS 道すじ FROM tree ORDER BY path;`,
    '「親の番号」を持つ表を、上から下まで<b>くり返したどります</b>。カテゴリ・部署・返信の返信に使います。深さが何段でも、SQLは1つで済みます。親子が輪になっているデータだと終わらないので、<b>深さの上限</b>を付けます。',
    'categories（id, name, parent_id）を、WITH RECURSIVE で上から順にたどるSQLを書いて。深さと「食品 > 飲み物 > お茶」のような道すじの列を付けて。親子が輪になっていても止まるように、深さは10までにして。',
    { pre:"CREATE TABLE categories (id INTEGER PRIMARY KEY, name TEXT NOT NULL, parent_id INTEGER REFERENCES categories(id)); INSERT INTO categories VALUES (1,'食品',NULL),(2,'飲み物',1),(3,'お茶',2),(4,'コーヒー',2),(5,'お菓子',1),(6,'道具',NULL),(7,'カップ',6);", by:by(PG('queries-with', 'WITH'), SL('lang_with', 'WITH')) }),
  Q('1行に、条件ごとの数を並べる（FILTER）', 'Conditional aggregation', `SELECT u.name AS 名前,
  COUNT(p.id) AS 全部,
  COUNT(*) FILTER (WHERE p.published = 1) AS 公開,
  COUNT(*) FILTER (WHERE p.published = 0) AS 下書き,
  COALESCE(SUM(p.likes) FILTER (WHERE p.likes >= 50), 0) AS 人気記事のいいね
FROM users u LEFT JOIN posts p ON p.user_id = u.id
GROUP BY u.id, u.name
ORDER BY 全部 DESC, u.id;`,
    '条件ごとの数を、<b>1回のSQLで横に並べます</b>。同じ表を条件の数だけ読み直さずに済みます。<code>FILTER</code> が無いDBでは <code>SUM(CASE WHEN 条件 THEN 1 ELSE 0 END)</code> と書きます。使っているDBの名前をAIに伝えます。',
    'ユーザーごとに、投稿の全部の数・公開の数・下書きの数を1行に並べるSQLを書いて。使っているDBは PostgreSQL。FILTER を使って、表を1回だけ読むようにして。投稿が0件の人も0で出して。', { by:by(PG('sql-expressions', '集計の書き方'), SL('lang_aggfunc', '集計関数')) }),
  Q('売上の無い日も、0で出す', 'Fill missing dates', `WITH RECURSIVE days(day) AS (
  SELECT '2026-07-01'
  UNION ALL
  SELECT date(day, '+1 day') FROM days WHERE day < '2026-07-10'
)
SELECT days.day AS 日付, COALESCE(SUM(p.price * o.qty), 0) AS 売上
FROM days
LEFT JOIN orders o ON o.ordered_at = days.day
LEFT JOIN products p ON p.id = o.product_id
GROUP BY days.day
ORDER BY days.day;`,
    '注文が無い日は、表に行がありません。そのままグラフにすると、<b>その日が消えて線がつながります</b>。先に日付の一覧を作り、<code>LEFT JOIN</code> で売上をくっつけます。PostgreSQL なら <code>generate_series</code> で日付の一覧を作れます。',
    '直近30日の日ごとの売上を出すSQLを書いて（DBは PostgreSQL）。注文が無い日も0円で出して。generate_series で日付の一覧を作り、LEFT JOIN して。日付の区切りは日本時間にして。必ず30行になるか確かめて。', { by:by(PG('functions-srf', 'generate_series'), SL('lang_with', 'WITH')) }),
  Q('2つの結果を縦につなぐ（UNION ALL）', 'UNION ALL vs UNION', `SELECT '記事' AS 種類, title AS 内容, created_at AS 日付 FROM posts WHERE user_id = 1
UNION ALL
SELECT '注文', p.name, o.ordered_at FROM orders o JOIN products p ON p.id = o.product_id WHERE o.user_id = 1
ORDER BY 日付 DESC;`,
    '列の数と型がそろった結果を、<b>縦につなぎます</b>。「活動の履歴」のように、別の表を1つの一覧にする時に使います。<code>UNION</code> は<b>同じ行を1つにまとめます</b>。消えてはいけない時は <code>UNION ALL</code> にします。',
    'マイページに、自分の投稿・コメント・注文を1つの一覧で、新しい順に20件出したい。UNION ALL でまとめるSQLを書いて。種類・題名・日時・元のIDの4列にそろえて。同じ内容の行も消えないようにして。', { by:by(PG('queries-union', 'UNION')) }),
  Q('片方にだけある物を探す（EXCEPT）', 'Set difference (EXCEPT)', `SELECT '先月だけ' AS どちら, email FROM (SELECT email FROM last_month EXCEPT SELECT email FROM this_month)
UNION ALL
SELECT '今月だけ', email FROM (SELECT email FROM this_month EXCEPT SELECT email FROM last_month)
ORDER BY 1, 2;`,
    '2つの一覧をくらべて、<b>片方にしか無い行</b>を出します。先月と今月の会員、移行の前と後のデータの確かめに向いています。両方にある行は <code>INTERSECT</code> です。両方の向きで調べると、増えた物と減った物が分かります。',
    '古い表 users_old と新しい表 users_new の中身が同じか確かめたい。id・email・name の3列で、古い方だけにある行と、新しい方だけにある行を出すSQLを書いて。どちらも0行なら移行は成功、と分かる形にして。',
    { pre:"CREATE TABLE last_month (email TEXT); INSERT INTO last_month VALUES ('sato@example.com'),('suzuki@example.com'),('takahashi@example.com'); CREATE TABLE this_month (email TEXT); INSERT INTO this_month VALUES ('sato@example.com'),('takahashi@example.com'),('tanaka@example.com');", by:by(PG('queries-union', 'UNION・INTERSECT・EXCEPT')) }),
] });

NX.add('sql', { title:'まちがえやすいSQL・便利な書き方', layout:'cards lg', note:'静かにまちがえるSQLと、問い合わせを1回減らせる書き方です。', items:[
  Q('NOT IN と NULL の落とし穴', 'NOT IN with NULL returns nothing', `SELECT 'NOT IN' AS 書き方, COUNT(*) AS 見つかった人数
FROM users WHERE id NOT IN (SELECT user_id FROM invites)
UNION ALL
SELECT 'NOT EXISTS', COUNT(*)
FROM users u WHERE NOT EXISTS (SELECT 1 FROM invites i WHERE i.user_id = u.id);`,
    '「まだ招待していない人」を探す例です。中の結果に <b>NULL が1つでもあると、<code>NOT IN</code> は0件になります</b>。エラーは出ないので気づけません。<code>NOT EXISTS</code> なら正しく5人が出ます。',
    'このプロジェクトのSQLから NOT IN (SELECT …) を全部探して。中の列に NULL が入り得る所は NOT EXISTS に直して。直す前と後で件数をくらべた表も出して。',
    { pre:'CREATE TABLE invites (id INTEGER PRIMARY KEY, user_id INTEGER REFERENCES users(id)); INSERT INTO invites VALUES (1, 1), (2, NULL);', by:by(PG('functions-subquery', 'NOT IN')) }),
  Q('重なった行を見つけて、1つ残して消す', 'Find and remove duplicates', `SELECT email, COUNT(*) AS 件数, MIN(id) AS 残すid
FROM contacts GROUP BY email HAVING COUNT(*) > 1;

DELETE FROM contacts
WHERE id NOT IN (SELECT MIN(id) FROM contacts GROUP BY email);

SELECT * FROM contacts;`,
    'まず <code>HAVING COUNT(*) &gt; 1</code> で<b>重なりを見ます</b>。次に、残す行（いちばん小さい id）を決めて、ほかを消します。消した後に <code>UNIQUE</code> を付けないと、また重なります。本番では、先にバックアップを取ります。',
    'contacts の email が重なっている行を片づけたい。①重なりの一覧と件数を出す ②いちばん新しい行を残して消すSQL ③UNIQUE 制約を付けるSQL の順に書いて。②は BEGIN で始めて、消える件数を見てから COMMIT する形にして。ほかの表が contacts.id を指していないかも確かめて。',
    { h:420, pre:"CREATE TABLE contacts (id INTEGER PRIMARY KEY, email TEXT NOT NULL, memo TEXT); INSERT INTO contacts VALUES (1,'sato@example.com','はじめ'),(2,'ito@example.com',''),(3,'sato@example.com','2回目'),(4,'sato@example.com','3回目'),(5,'mori@example.com','');" }),
  Q('変えた行を、そのまま受け取る（RETURNING）', 'RETURNING clause', `INSERT INTO posts (user_id, title) VALUES (3, '返ってくる記事')
RETURNING id, title, likes;

UPDATE products SET stock = stock - 1
WHERE id = 1 AND stock > 0
RETURNING id, name, stock AS 残り;`,
    '追加・更新・削除と同時に、<b>変わった後の行を返します</b>。自動で付いた id を知るために、もう1回読みに行かずに済みます。在庫を減らすSQLで<b>0行が返れば「売り切れ」</b>と分かります。PostgreSQL と SQLite（3.35から）で使えます。',
    '在庫を1つ減らす処理を、UPDATE … WHERE stock > 0 RETURNING の1文にして（DBは PostgreSQL）。1行返れば残りの数を画面に出し、0行なら「売り切れ」と出して。先に SELECT で読む処理は消して。', { h:400, by:by(PG('dml-returning', 'RETURNING'), SL('lang_returning', 'RETURNING')) }),
  Q('別の表の値で、まとめて更新する', 'UPDATE … FROM', `UPDATE products
SET price = n.new_price
FROM new_prices n
WHERE n.product_id = products.id
  AND n.new_price <> products.price;

SELECT id, name, price FROM products;`,
    '新しい値段の表を取り込み、<b>同じ番号の行だけ</b>を一度に直します。1件ずつループで更新するより速く、途中で止まる心配も減ります。<code>WHERE</code> のつなぎ条件を忘れると、全部の行が変わります。書き方はDBごとに違います。',
    'CSVから取り込んだ new_prices（product_id, new_price）で、products の price をまとめて更新するSQLを書いて（DBは PostgreSQL）。先に「変わる行・前の値段・新しい値段」を一覧で出すSELECTを作って。相手の無い product_id が何件あるかも出して。',
    { h:420, pre:'CREATE TABLE new_prices (product_id INTEGER PRIMARY KEY, new_price INTEGER NOT NULL); INSERT INTO new_prices VALUES (1, 1350), (2, 2400), (5, 3000);', by:by(SL('lang_update', 'UPDATE FROM')) }),
  Q('えらんだタグを、全部持つ記事を探す', 'Match all tags', `SELECT p.title AS 記事, COUNT(*) AS 合ったタグの数
FROM posts p
JOIN post_tags pt ON pt.post_id = p.id
JOIN tags t ON t.id = pt.tag_id
WHERE t.name IN ('DB', '個人開発')
GROUP BY p.id, p.title
HAVING COUNT(DISTINCT t.id) = 2;`,
    '<code>IN</code> だけだと「どれか1つでも持つ」記事が出ます。<b>合ったタグの数が、えらんだ数と同じ</b>物だけを <code>HAVING</code> で残すと、「全部持つ」になります。最後の行を消して、結果のちがいを見てください。',
    '絞り込みで、えらんだタグを「どれか持つ」と「全部持つ」で切り替えられるようにして。全部の方は GROUP BY と HAVING COUNT(DISTINCT tag_id) = えらんだ数 で書いて。タグを0個えらんだ時は全部の記事を出して。'),
  Q('JSONの配列を、行に広げる', 'Expand a JSON array into rows', `SELECT f.id, j.value AS 色
FROM forms f, json_each(f.answers, '$.colors') AS j;

SELECT j.value AS 色, COUNT(*) AS 人数
FROM forms f, json_each(f.answers, '$.colors') AS j
GROUP BY j.value ORDER BY 人数 DESC, 色;`,
    'アンケートの「いくつでも選べる」答えのように、1つのマスに並んで入ったデータを、<b>1つ1行</b>にします。行になれば、いつものSQLで数えられます。PostgreSQL では <code>jsonb_array_elements_text</code> を使います。',
    'answers 列（JSON）に入った colors の配列を1つ1行に広げて、色ごとの人数を数えるSQLを書いて。DBは SQLite。colors が無い行や空の配列の行があってもエラーにならないか、見本の行を足して確かめて。',
    { h:400, pre:`CREATE TABLE forms (id INTEGER PRIMARY KEY, answers TEXT); INSERT INTO forms VALUES (1,'{"colors":["青","緑"]}'),(2,'{"colors":["青"]}'),(3,'{"colors":["赤","青","緑"]}'),(4,'{"colors":[]}');`, by:by(SL('json1', 'JSON'), PG('functions-json', 'JSON')) }),
  Q('自動で計算される列（生成列）', 'Generated column', `CREATE TABLE lines (
  id INTEGER PRIMARY KEY,
  price INTEGER NOT NULL,
  qty INTEGER NOT NULL,
  amount INTEGER GENERATED ALWAYS AS (price * qty) STORED
);
INSERT INTO lines (price, qty) VALUES (1200, 2), (9800, 1);
UPDATE lines SET qty = 3 WHERE id = 1;
SELECT * FROM lines;`,
    '同じ行のほかの列から、<b>DBがいつも計算してくれる列</b>です。直接書きこめないので、元の値とずれません。小計や、姓と名をつないだ名前に向いています。別の表の値や、今の時刻は使えません。PostgreSQL 18 からは、書かなければ読む時に計算する形（VIRTUAL）になります。',
    '注文の明細 order_items に、unit_price × quantity を計算する amount 列を、生成列で足すマイグレーションを書いて（DBは PostgreSQL）。保存する形（STORED）にして。アプリの側で amount を書きこんでいる所があれば消して。', { h:400, by:by(PG('ddl-generated-columns', '生成列'), SL('gencol', '生成列')) }),
  Q('退会した人を除いて、重複を禁じる', 'Partial unique index', `CREATE UNIQUE INDEX members_email_active
  ON members (email) WHERE deleted_at IS NULL;

INSERT INTO members (email) VALUES ('sato@example.com');  -- 退会後の再入会：入る
-- INSERT INTO members (email) VALUES ('sato@example.com');  -- 2つ目：はじかれる

SELECT id, email, deleted_at FROM members;`,
    '<b>条件に合う行だけ</b>に付けるインデックスです。論理削除（消した印）を使う表で <code>UNIQUE</code> をそのまま付けると、退会した人が同じアドレスで入り直せません。3つ目のSQLの先頭の <code>--</code> を消して、はじかれる所も見てください。',
    'users は論理削除（deleted_at）を使っている。退会していない人の中だけで email の重複を禁じる部分一意インデックスを、マイグレーションで作って。先に、今のデータに重なりが無いか調べるSQLも出して。',
    { h:400, pre:"CREATE TABLE members (id INTEGER PRIMARY KEY, email TEXT NOT NULL, deleted_at TEXT); INSERT INTO members VALUES (1, 'sato@example.com', '2026-06-01');", by:by(PG('indexes-partial', '部分インデックス'), SL('partialindex', '部分インデックス')) }),
] });

/* ================= 速さ：インデックスと実行計画を、もう一歩 ================= */
const LOGS = `CREATE TABLE logs (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, created_at TEXT NOT NULL, action TEXT NOT NULL);
INSERT INTO logs (user_id, created_at, action) WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 3000) SELECT i % 50, date('2026-01-01', '+' || (i % 200) || ' days'), 'view' FROM n;`;
const IX = [['(user_id, created_at)', 'user_id, created_at'], ['(created_at, user_id)', 'created_at, user_id'], ['なし', '']];
const ASK = [['1人の記録を新しい順に', "SELECT id, action FROM logs\nWHERE user_id = 7\nORDER BY created_at DESC;"], ['1日分だけ', "SELECT id, action FROM logs\nWHERE created_at = '2026-03-01';"], ['1人の、ある日から後', "SELECT id, action FROM logs\nWHERE user_id = 7 AND created_at >= '2026-03-01';"]];
const PLAN = [
  ['Limit  (cost=2291.05..2291.10 rows=20 width=72) (actual time=41.80..41.81 rows=20.00 loops=1)', '<b>いちばん外側（最後の仕事）</b>です。20行だけ返しています。<code>actual time</code> の後ろの数（41.81）が、ここまでにかかったミリ秒です。'],
  ['  ->  Sort  (cost=2291.05..2291.17 rows=50 width=72) (actual time=41.79..41.80 rows=20.00 loops=1)', '並べ替えです。読んだ行を <code>created_at</code> の順にそろえています。並び順も入ったインデックスがあれば、この1段は消えます。'],
  ['        Sort Key: created_at DESC', '何の順に並べたかです。<code>ORDER BY</code> に書いた列が出ます。'],
  ['        ->  Seq Scan on posts  (cost=0.00..2289.00 rows=50 width=72) (actual time=0.02..38.10 rows=4800.00 loops=1)', '<b>ここが遅い所です。</b><code>Seq Scan</code> は、表を初めから終わりまで全部読む事です。予想（rows=50）と実際（rows=4800）が大きくずれています。ずれが大きい時は <code>ANALYZE</code> で統計を新しくします。'],
  ['              Filter: (user_id = 42)', '読んだ後に、この条件で絞りました。<code>Index Cond</code> と出ていれば、インデックスで先に絞れています。'],
  ['              Rows Removed by Filter: 95200', '<b>読んだのに捨てた行の数</b>です。大きいほどむだが多く、<code>(user_id, created_at)</code> のインデックスで減らせます。'],
  ['Execution Time: 41.95 ms', '全部にかかった時間です。直す前と後で、この数をくらべます。'],
];
NX.add('perf', { title:'インデックスと実行計画を、もう一歩', layout:'cards lg', note:'「インデックスを作ったのに速くならない」時に見る所です。', items:[
  Object.assign({ name:'インデックスの列の順番を試す', en:'Leftmost prefix of a composite index', tags:['体験', '本物のSQL'], h:400,
    init:(el) => { box(el, '<div class="kt-lbl">作るインデックス</div><div class="ix"></div><div class="kt-lbl">知りたい事</div><div class="ask"></div><div class="kt-code q"></div><div class="kt-verdict out" role="status">SQLエンジンを読み込み中…</div>');
      let db = null, a = 0, b = 0; const out = $(el, '.out');
      const run = () => { $(el, '.q').innerHTML = (IX[a][1] ? hlSQL(`CREATE INDEX ix ON logs (${IX[a][1]});`) + '\n\n' : '') + hlSQL(ASK[b][1]); if (!db) return;
        db.run('DROP INDEX IF EXISTS ix;' + (IX[a][1] ? `CREATE INDEX ix ON logs (${IX[a][1]});` : '')); const p = db.exec('EXPLAIN QUERY PLAN ' + ASK[b][1])[0].values.map((r) => r[r.length - 1]), s = p.some((x) => /^SEARCH/.test(x)), t = p.some((x) => /TEMP B-TREE/.test(x));
        const wide = s && /user_id = 7/.test(ASK[b][1]) && !p.some((x) => /user_id=\?/.test(x)), ord = !s && p.some((x) => /USING INDEX/.test(x)); out.className = 'kt-verdict out ' + (s && !t && !wide ? 'ok' : 'bad'); out.innerHTML = `<b>${wide ? '△ 日付だけで絞った。ほかの人の記録も読んでいる' : s ? (t ? '△ 絞れたが、並べ替えが残った' : '✓ インデックスで、必要な所だけ読めた') : ord ? '✗ 並び順には使えたが、全部の行を見た' : t ? '✗ 表を全部読み、並べ替えもした' : '✗ 表を全部読んだ'}</b><br><span class="kt-mono">${p.map(esc).join('<br>')}</span>`; };
      $(el, '.ix').append(seg(IX.map((x) => x[0]), (i) => { a = i; run(); }).el); $(el, '.ask').append(seg(ASK.map((x) => x[0]), (i) => { b = i; run(); }).el);
      let gone = false; DBH.newDB('', LOGS).then((d) => { if (gone) return d.close(); db = d; run(); }, () => { out.className = 'kt-verdict out bad'; out.textContent = 'SQLエンジンを読み込めませんでした。インターネットにつないでから、読み込み直してください。'; });
      return () => { gone = true; db && db.close(); db = null; }; },
    desc:'2つの列のインデックスは、電話帳の「名字、名前」の順と同じです。<b>左の列が決まっていないと、うまく引けません</b>。「＝で絞る列」を先に、「範囲や並び順の列」を後にします。下の実行計画は、本物のSQLiteが答えています。PostgreSQL 18 からは、左の列が無くても使える場合が増えました（スキップスキャン）。',
    prompt:'logs の遅いSQLを3つ貼るので、必要なインデックスを考えて。＝で絞る列を先、範囲と並び順の列を後にして。1つのインデックスで2つ以上のSQLに効く案を先に出して。作る前と後の EXPLAIN ANALYZE をくらべる手順も付けて：（SQLを貼る）' }, by(PG('indexes-multicolumn', '複数列のインデックス'), PG('release-18', '18の変更点'), SL('eqp', 'EXPLAIN QUERY PLAN'))),
  Object.assign({ name:'PostgreSQLの実行計画を、1行ずつ読む', en:'Reading EXPLAIN ANALYZE', tags:['体験'], h:420, wide:true,
    init:(el) => { box(el, `<div class="kt-lbl">行を押すと、意味が出ます（数字は例です）</div><div class="nx-database-plan" role="group" aria-label="実行計画の例">${PLAN.map((p) => `<button type="button">${esc(p[0])}</button>`).join('')}</div><div class="kt-verdict nt" role="status"></div>`);
      const bs = $$(el, '.nx-database-plan button'), set = (i) => { bs.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); $(el, '.nt').innerHTML = PLAN[i][1]; }; bs.forEach((b, i) => { b.onclick = () => set(i); }); set(3); },
    desc:'<code>EXPLAIN ANALYZE</code> の結果は、<b>内側（字下げの深い方）から外側へ</b>読みます。見る所は3つです。①<code>Seq Scan</code> で大きな表を読んでいないか ②予想の行数と実際の行数がずれていないか ③<code>Rows Removed by Filter</code> が大きくないか。<code>loops</code> が2以上なら、時間は1回あたりの平均です。',
    prompt:'この EXPLAIN ANALYZE の結果を、内側から順に1行ずつ説明して。時間がいちばんかかっている段、予想と実際の行数が10倍以上ずれている段、捨てた行が多い段に印を付けて。直し方を、効きそうな順に3つ出して：（結果を貼る）' }, by(PG('using-explain', 'EXPLAIN の使い方'))),
  Q('インデックスだけで答える（カバリング）', 'Covering index / index-only scan', `CREATE INDEX a ON posts (user_id);
EXPLAIN QUERY PLAN SELECT likes FROM posts WHERE user_id = 1;

DROP INDEX a;
CREATE INDEX b ON posts (user_id, likes);
EXPLAIN QUERY PLAN SELECT likes FROM posts WHERE user_id = 1;`,
    '欲しい列まで全部インデックスに入っていると、<b>元の表を開かずに答えられます</b>。2つ目の計画に <code>COVERING INDEX</code> と出ます。PostgreSQL では <code>INCLUDE</code> で「運ぶだけの列」を足せて、計画には <code>Index Only Scan</code> と出ます。列を増やすほど、書きこみは重くなります。',
    '一覧画面で毎回動くこのSQLを、インデックスだけで答えられるようにして（DBは PostgreSQL）。絞る列をキーに、返すだけの列を INCLUDE に入れて。計画が Index Only Scan になるかと、インデックスの大きさを確かめるSQLも付けて：（SQLを貼る）', { h:420, by:by(PG('indexes-index-only-scans', 'カバリングインデックス'), SL('eqp', 'EXPLAIN QUERY PLAN')) }),
  Q('計算した形で探す時のインデックス', 'Expression index', `CREATE INDEX plain ON users (email);
EXPLAIN QUERY PLAN SELECT * FROM users WHERE lower(email) = 'sato@example.com';

CREATE INDEX lowered ON users (lower(email));
EXPLAIN QUERY PLAN SELECT * FROM users WHERE lower(email) = 'sato@example.com';`,
    '列を <code>lower()</code> などで変えて探すと、ふつうのインデックスは使えません（1つ目は <code>SCAN</code>）。<b>同じ計算をインデックスにも書く</b>と使えるようになります（2つ目は <code>SEARCH</code>）。<code>UNIQUE</code> にすると、大文字と小文字だけがちがうアドレスの重複も防げます。',
    'メールアドレスを大文字小文字を区別せずに探したい。lower(email) の UNIQUE インデックスを作るマイグレーションを書いて。先に、lower(email) で重なっている行が無いか調べて。検索のSQLも lower(email) = lower($1) にそろえて。', { h:420, by:by(PG('indexes-expressional', '式のインデックス')) }),
  Object.assign({ name:'接続の数が足りるか、計算する', en:'Connection budget', tags:['体験', '計算'], h:330,
    init:(el) => { box(el, '<div class="nx-database-f"><label>同時に動くアプリの数<input class="a" type="range" min="1" max="100" value="30"><output></output></label><label>1つが持つ接続の数<input class="b" type="range" min="1" max="20" value="5"><output></output></label></div><div class="db-bars"><div class="r"><span>使う接続（上限100のうち）</span><div class="bar"><i></i></div><b class="n"></b></div></div><div class="kt-verdict nt" role="status"></div>');
      const run = () => { const a = +$(el, '.a').value, b = +$(el, '.b').value, n = a * b, i = $(el, '.bar i'), v = $(el, '.nt'); $$(el, 'output').forEach((o, k) => { o.textContent = k ? `${b}本` : `${a}個`; }); $(el, '.n').textContent = `${n}本`; i.style.width = Math.min(100, n) + '%'; i.className = n > 100 ? 'bad' : n > 80 ? '' : 'ok'; v.className = 'kt-verdict nt ' + (n > 100 ? 'bad' : 'ok');
        v.innerHTML = n > 100 ? `<b>✗ ${n - 100}本足りません。</b>あふれた分は「too many connections」で失敗します。間にプーラーを置くか、1つが持つ数を <b>${Math.max(1, Math.floor(100 / a))}本</b>まで減らします。` : n > 80 ? '<b>△ 残りが少ないです。</b>管理画面・定期の処理・人の操作も、同じ上限を使います。' : '<b>✓ 足りています。</b>管理画面・定期の処理の分も残しておきます。'; };
      $$(el, 'input').forEach((x) => { x.oninput = run; }); run(); },
    desc:'使う接続の数は、<b>同時に動くアプリの数 × 1つが持つ数</b>です。PostgreSQL の上限（<code>max_connections</code>）は、ふつう100です。サーバーレスは、来た人の分だけアプリが増えます。手元では足りても、公開後にあふれます。サービスやプランで上限はちがうので、管理画面で確かめます。',
    prompt:'このアプリのDBの接続を点検して。①1つのプロセスが持つ接続の数（プールの設定）②同時に動く最大の数 ③DBの上限（SHOW max_connections の結果）を調べて、足りるか計算して。足りない時は、プーラー経由のURLに変える手順を出して。' }, by(PG('runtime-config-connection', 'max_connections'))),
] });

NX.into('perf', '速くするための知識', [
  Object.assign({ name:'インデックスの種類（B-tree・GIN・BRIN）', en:'Index types', desc:'何も書かなければ <b>B-tree</b> になり、＝・範囲・並べ替えに使えます。<b>GIN</b> は、配列やJSONのように、1マスに値がいくつも入る列向けです。<b>BRIN</b> は、日時のように、表に並んだ順と値の順がほぼ同じ大きな表向けです。迷ったら B-tree にします。',
    prompt:'この表とよく使うSQLを見て、インデックスの種類（B-tree・GIN・BRIN）をどれにするか、理由を付けて提案して。まず B-tree で足りるかを考えて。jsonb の列を中の値で探している所があれば GIN を検討して。' }, by(PG('indexes-types', 'インデックスの種類'))),
  Object.assign({ name:'表を月ごとに分ける（パーティション）', en:'Table partitioning', desc:'1つの大きな表を、中で<b>月や地域ごとに分けて</b>持つ仕組みです。古い月を消す時、1行ずつ消さずに<b>その月の表ごと外せます</b>。PostgreSQL の説明では、表がサーバーのメモリより大きくなる頃が目安です。小さいうちは要りません。',
    prompt:'access_logs が毎月増え続けている。今の大きさ（pg_total_relation_size）と増え方を調べて、月ごとのパーティションに分けるべきか判断して。分けるなら、次の月の表を先に作る処理と、13か月より古い月を外す処理も書いて。' }, by(PG('ddl-partitioning', 'パーティション'))),
  Object.assign({ name:'DBの掃除と統計（VACUUM・ANALYZE）', en:'VACUUM / ANALYZE', desc:'PostgreSQL は、更新や削除で要らなくなった行をすぐには片づけません。<b>VACUUM</b> がその場所を使い直せるようにし、<b>ANALYZE</b> が実行計画に使う統計を新しくします。ふつうは自動で動きます。大量に入れた直後だけ、<code>ANALYZE 表の名前;</code> を手で動かすと、計画が正しくなります。',
    prompt:'大量の取り込みの後、急にSQLが遅くなった。最後に自動の掃除と統計の更新が動いた日時（pg_stat_user_tables）を調べて。古ければ ANALYZE を動かし、前と後で EXPLAIN ANALYZE をくらべて。' }, by(PG('routine-vacuuming', '日々の掃除'))),
  Object.assign({ name:'ふくらんだ表を詰め直す（REPACK）', en:'REPACK (PostgreSQL 19)', desc:'大量に消した後も、表のファイルはなかなか小さくなりません。2026年11月に出た PostgreSQL 19 には、表を作り直して詰める <code>REPACK</code> が入りました。<b><code>CONCURRENTLY</code> を付けると、ほとんどの間、読み書きを止めずに動きます</b>。表とインデックスを合わせた大きさの空きが要ります。',
    prompt:'使っている PostgreSQL の版を調べて。19以上なら、大量に削除した表を REPACK (CONCURRENTLY) で詰め直す手順を書いて。始める前に、表とインデックスの大きさと、ディスクの空きを確かめて。18以前なら、ほかの方法を、止まる時間と一緒に教えて。' }, by(PG('release-19', '19の変更点'), PG('sql-repack', 'REPACK'))),
]);

/* ================= 設計：予約・並び順・階層 ================= */
const hm = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
NX.add('design', { before:'設計のコツ', title:'つまずきやすい設計を、さわって知る', layout:'cards lg', note:'予約の重なりと、並べ替えの保存です。どちらも、あとから直すと大変な所です。', items:[
  Object.assign({ name:'予約の時間が重なるか、判定する', en:'Overlapping time ranges', tags:['体験', '判定'], h:400,
    init:(el) => { box(el, '<div class="nx-database-line" aria-hidden="true"></div><div class="nx-database-f"><label>新しい予約の始まり<input class="s" type="range" min="540" max="720" step="15" value="630"><output></output></label><label>長さ<input class="l" type="range" min="15" max="120" step="15" value="60"><output></output></label></div><div class="nx-database-x cond"></div><div class="kt-verdict nt" role="status"></div>');
      const A = [600, 660], X = (m) => (m - 540) / 300 * 100, line = $(el, '.nx-database-line');
      const run = () => { const s = +$(el, '.s').value, e = s + +$(el, '.l').value, c1 = A[0] < e, c2 = s < A[1], hit = c1 && c2, o = $$(el, 'output'); o[0].textContent = hm(s); o[1].textContent = `${e - s}分（${hm(e)}まで）`;
        line.innerHTML = [540, 600, 660, 720, 780].map((m) => `<i style="left:${X(m)}%"></i><small style="left:${X(m)}%">${hm(m)}</small>`).join('') + `<b class="a" style="left:${X(A[0])}%;width:${X(A[1]) - X(A[0])}%">先</b><b class="b${hit ? ' ng' : ''}" style="left:${X(s)}%;width:${X(e) - X(s)}%">新</b>`;
        $(el, '.cond').innerHTML = tbl(['条件', '今の値', '答え'], [['先の始まり < 新しい終わり', `${hm(A[0])} < ${hm(e)}`, c1 ? 'はい' : 'いいえ'], ['新しい始まり < 先の終わり', `${hm(s)} < ${hm(A[1])}`, c2 ? 'はい' : 'いいえ']]);
        const v = $(el, '.nt'); v.className = 'kt-verdict nt ' + (hit ? 'bad' : 'ok'); v.innerHTML = hit ? '<b>✗ 重なっています。</b>両方とも「はい」なので、この予約は入れられません。' : `<b>✓ 重なっていません。</b>${s === A[1] || e === A[0] ? 'ちょうど入れ替わる時刻です。「&lt;」なら重なりになりません。「&lt;=」にすると、ここがはじかれます。' : '片方が「いいえ」なので、入れられます。'}`; };
      $$(el, 'input').forEach((x) => { x.oninput = run; }); run(); },
    desc:'2つの時間が重なるのは、<b>「先の始まり &lt; 新しい終わり」と「新しい始まり &lt; 先の終わり」の両方</b>が正しい時だけです。場合分けはこれで足ります。終わりの時刻は「ふくまない」と決めると、11時終わりと11時始まりを続けて入れられます。PostgreSQL では <code>EXCLUDE</code> 制約で、DBに重なりを断らせる事もできます。',
    prompt:'会議室の予約で、同じ部屋の時間の重なりを防いで（DBは PostgreSQL）。終わりの時刻はふくまない形（tstzrange の [ ) ）にして、room_id と時間の EXCLUDE 制約をDBに付けて。重なった時は「その時間はうまっています」と出して。11時終わりと11時始まりが両方入るか、テストも書いて。',
    code:"create extension if not exists btree_gist;\nalter table bookings add constraint no_overlap\n  exclude using gist (\n    room_id with =,\n    tstzrange(starts_at, ends_at) with &&\n  );", codeLabel:'PostgreSQL' }, by(PG('rangetypes', '範囲型と制約'), PG('btree-gist', 'btree_gist'))),
  Object.assign({ name:'並べ替えの保存で、何行書きかえるか', en:'Ordering column with gaps', tags:['体験'], h:420,
    init:(el) => { const T0 = ['企画を書く', '画面を作る', '文を直す', '公開する', 'お知らせを出す']; let mode = 0, rows, total, moved;
      box(el, '<div class="sw"></div><ol class="nx-database-ord"></ol><div class="kt-verdict nt" role="status"></div><div class="kt-row"><button type="button" class="kt-btn rs">最初に戻す</button></div>');
      const reset = () => { rows = T0.map((t, i) => ({ t, p:mode ? (i + 1) * 1000 : i + 1 })); total = 0; moved = null; draw(); };
      const top = (i) => { const r = rows[i], old = new Map(rows.map((x) => [x, x.p])); rows.splice(i, 1); rows.unshift(r); let again = false;
        if (!mode) rows.forEach((x, k) => { x.p = k + 1; }); else { const n = Math.floor(rows[1].p / 2); if (n >= 1) r.p = n; else { again = true; rows.forEach((x, k) => { x.p = (k + 1) * 1000; }); } }
        moved = rows.filter((x) => old.get(x) !== x.p); total += moved.length; draw(again); };
      const draw = (again) => { $(el, '.nx-database-ord').innerHTML = rows.map((r, i) => `<li class="${moved && moved.includes(r) ? 'on' : ''}"><code>${r.p}</code><span>${r.t}</span><button type="button" class="kt-btn"${i ? '' : ' disabled'} aria-label="「${r.t}」をいちばん上へ">上へ</button></li>`).join('');
        $$(el, 'li button').forEach((b, i) => { b.onclick = () => { top(i); const f = $(el, 'li:nth-child(2) button'); f && f.focus({ preventScroll:true }); }; });
        $(el, '.nt').innerHTML = moved ? `今の1回で <b>${moved.length}行</b>を書きかえました（合計 ${total}行）。${again ? 'すき間が無くなったので、全部の番号を振り直しました。' : ''}` : '「上へ」を押すと、その行がいちばん上に行きます。色が付いた行が、書きかえた行です。'; };
      $(el, '.sw').append(seg(['1, 2, 3 …と詰める', '1000ずつ空ける'], (i) => { mode = i; reset(); }).el); $(el, '.rs').onclick = reset; },
    desc:'並び順の列を1、2、3と詰めて持つと、上に動かすたびに<b>間の行を全部書きかえます</b>。1000、2000と空けておくと、<b>動かした1行だけ</b>で済みます。すき間が無くなった時だけ、全部を振り直します。行が多い表や、何人かで同時に並べ替える画面で効きます。',
    prompt:'タスクをドラッグで並べ替えられるようにして、順番をDBに保存して。position 列は1000ずつ空けた整数にして、動かした行だけを、前と後ろの間の値で更新して。間が1より小さくなったら、その一覧だけ振り直して。振り直しは1つのトランザクションにして。' }),
] });

NX.into('design', '設計のコツ', [
  { name:'階層の持ち方をくらべる', en:'Adjacency list / materialized path / closure table', desc:'カテゴリや部署の持ち方は、おもに3つです。①<b>親の番号を持つ</b>：作るのが楽で、動かすのも1行。たどるには再帰のSQLを使います。②<b>道すじを持つ</b>（1/4/9）：下を全部探すのが楽。動かすと下の行も書きかえます。③<b>先祖と子孫の組を全部持つ</b>：探すのが速い代わりに、行が増えます。迷ったら①にします。',
    prompt:'カテゴリ（最大4段・500件くらい・たまに移動する）の持ち方を、親の番号・道すじ・先祖と子孫の組の3つでくらべて。「下を全部出す」「1つ動かす」「親を消す」の時のSQLを、それぞれ書いて見せて。おすすめを1つ、理由と一緒に決めて。' },
  { name:'会社ごとにデータを分ける3つの形', en:'Shared table / schema per tenant / database per tenant', desc:'会社ごとに使うサービスでは、分け方を先に決めます。①<b>同じ表に org_id を付ける</b>：安くて楽。付け忘れが事故になるので、行レベルセキュリティと組みます。②<b>会社ごとにスキーマを分ける</b>：会社の数だけ変更を流します。③<b>会社ごとにDBを分ける</b>：いちばん離せて、いちばん手がかかります。小さく始めるなら①です。',
    prompt:'会社ごとに使う予約サービスを作る。最初は会社20社、1社1万件くらい。同じ表に org_id を付ける形で設計して。全部の表に org_id を入れ、外部キーにも org_id をふくめて、別の会社の行を指せないようにして。行レベルセキュリティのポリシーと、A社の人にB社の行が1件も見えない事のテストも書いて。' },
  { name:'値段の移り変わりを残す表', en:'Effective dating / history rows', desc:'値段を上書きすると、「先月はいくらだったか」が分からなくなります。<b>始まりの日と終わりの日</b>を持つ行を足していくと、いつの値段でも引けます。今の値段は、終わりの日が空の行です。同じ商品で期間が重ならないように、制約も付けます。税率・送料・契約の内容にも使えます。',
    prompt:'商品の値段の履歴を残したい。product_prices（product_id, price, valid_from, valid_to）を作って。値段を変える時は、今の行の valid_to を閉じて新しい行を足す処理を、1つのトランザクションにして。期間の重なりはDBの制約で防いで。「2026年4月1日の値段」を引くSQLも書いて。' },
  Object.assign({ name:'連番には、抜けが出る', en:'Gaps in sequences', desc:'自動の連番は、<b>1つ飛ぶ事があります</b>。PostgreSQL では、とちゅうで取り消した追加の分も、番号は戻りません。だから「id の最大＝件数」とは考えません。請求書のように抜けてはいけない番号は、id と分けて、<b>確定した時に振る</b>別の列にします。',
    prompt:'請求書の番号を「2026-0001」の形で、年ごとに抜けなく振りたい。id とは別の invoice_no 列にして、下書きの間は空、確定した時だけ振って。2人が同時に確定しても同じ番号にならないように、番号の表の行をロックして。UNIQUE 制約も付けて。' }, by(PG('functions-sequence', '連番の関数'))),
]);

/* ================= 守る：同時の更新と、止めない変更 ================= */
const LOCK = [
  [['A', '口座1をロック', { 1:'A' }, ''], ['B', '口座2をロック', { 1:'A', 2:'B' }, ''], ['A', '口座2がほしい → 待つ', { 1:'A', 2:'B' }, 'A'], ['B', '口座1がほしい → 待つ。<b>おたがいに待って、動けません</b>', { 1:'A', 2:'B' }, 'AB'], ['DB', 'DBが気づいて、Bを失敗させます（deadlock detected）', { 1:'A' }, 'A'], ['A', '口座2をロックして、終わり。<b>Bは、はじめからやり直します</b>', { 1:'A', 2:'A' }, '']],
  [['A', '口座1をロック', { 1:'A' }, ''], ['B', '口座1がほしい → 待つ（まだ何も持っていない）', { 1:'A' }, 'B'], ['A', '口座2もロックして、送金する', { 1:'A', 2:'A' }, 'B'], ['A', '確定（COMMIT）。両方のロックが外れます', {}, 'B'], ['B', '口座1、口座2の順にロックして、送金する', { 1:'B', 2:'B' }, ''], ['B', '確定（COMMIT）。<b>2人とも、やり直さずに終わりました</b>', {}, '']],
];
NX.add('safety', { before:'データを守る知識', title:'2人が同時に使うと、何が起きるか', layout:'cards lg', note:'1人でためしている間は出ない不具合です。押して、起きる順番を見ます。', items:[
  Object.assign({ name:'版の番号で、上書きを防ぐ', en:'Optimistic locking with a version column', tags:['体験'], h:420,
    init:(el) => { let guard = 0, row, me; box(el, '<div class="sw"></div><div class="nx-database-x t"></div><div class="kt-row"><button type="button" class="kt-btn pri a">Aさんが 1,500円で保存</button><button type="button" class="kt-btn b"></button><button type="button" class="kt-btn rs">最初に戻す</button></div><div class="kt-code q"></div><div class="kt-verdict nt" role="status"></div>');
      const reset = () => { row = { price:1200, version:1 }; me = { a:{ v:1, done:false }, b:{ v:1, done:false, seen:1200 } }; $(el, '.q').innerHTML = '<span class="c">-- 2人とも、1,200円・版1の画面を開いています</span>'; $(el, '.nt').className = 'kt-verdict nt'; $(el, '.nt').textContent = 'どちらかの「保存」を押してください。'; draw(); };
      const draw = () => { $(el, '.t').innerHTML = tbl(['id', 'name', 'price', 'version'], [[1, 'コーヒー豆', row.price, row.version]]); $(el, '.a').disabled = me.a.done; $(el, '.b').disabled = me.b.done; $(el, '.a').textContent = me.a.stale ? 'Aさんが 読み直す' : 'Aさんが 1,500円で保存'; $(el, '.b').textContent = me.b.stale ? 'Bさんが 読み直す' : 'Bさんが 980円で保存'; };
      const go = (k, name, price, other) => { const m = me[k], v = $(el, '.nt'); if (m.stale){ m.stale = false; m.v = row.version; v.className = 'kt-verdict nt'; v.innerHTML = `${name}の画面に、今の <b>${yen(row.price)}・版${row.version}</b> が出ました。見てから、もう一度保存できます。`; $(el, '.q').innerHTML = hlSQL('SELECT price, version FROM products WHERE id = 1;'); return draw(); }
        const ok = !guard || m.v === row.version; $(el, '.q').innerHTML = hlSQL(guard ? `UPDATE products SET price = ${price}, version = version + 1\nWHERE id = 1 AND version = ${m.v};` : `UPDATE products SET price = ${price} WHERE id = 1;`);
        if (ok){ const lost = !guard && me[other].done; row.price = price; if (guard) row.version++; m.done = true; v.className = 'kt-verdict nt ' + (lost ? 'bad' : 'ok'); v.innerHTML = lost ? `<b>✗ 先に保存した人の変更が、消えました。</b>${name}は、ほかの人が直した事を知らないままです。` : `<b>✓ 1行が更新されました。</b>`; }
        else { m.stale = true; v.className = 'kt-verdict nt bad'; v.innerHTML = `<b>0行でした。</b>版が ${m.v} から ${row.version} に進んでいます。画面には「ほかの人が先に直しました」と出します。`; } draw(); };
      $(el, '.a').onclick = () => go('a', 'Aさん', 1500, 'b'); $(el, '.b').onclick = () => go('b', 'Bさん', 980, 'a'); $(el, '.rs').onclick = reset; $(el, '.sw').append(seg(['守りなし', '版の番号で守る'], (i) => { guard = i; reset(); }).el); },
    desc:'2人が同じ商品の画面を開き、順番に保存する場面です。守りが無いと、<b>後の人が、前の人の変更をだまって消します</b>。行に <code>version</code> を持たせ、「読んだ時と同じ版の時だけ更新」にすると、後の人は0行になります。0行なら、読み直しをうながします。',
    prompt:'商品の編集画面で、2人が同時に直しても片方の変更が消えないようにして。products に version 列（初めは1）を足し、更新は WHERE id = ? AND version = ? にして version を1増やして。0行だった時は「ほかの人が先に直しました」と出し、今の値と自分の入力を並べて見せて。2人分の保存を続けて行うテストも書いて。' }),
  Object.assign({ name:'同じ質問を2回した時の答え（分離レベル）', en:'Read Committed vs Repeatable Read', tags:['仕組み'], h:460,
    init:(el) => { box(el, '<div class="sw"></div><div class="host kt-grow"></div>'); let stop = null; const host = $(el, '.host'), A = [{ label:'Aの処理' }, { label:'DB' }, { label:'Bの処理' }], H = [{ f:0, t:1, label:'BEGIN', note:'Aが、トランザクションを始めます。' }, { f:0, t:1, label:'在庫は？', note:'1回目の質問です。' }, { f:1, t:0, label:'10個', dash:true, note:'在庫は10個でした。' }, { f:2, t:1, label:'在庫を7にして確定', note:'Aの途中で、Bが在庫を7に変えて <code>COMMIT</code> しました。' }, { f:0, t:1, label:'在庫は？（2回目）', note:'Aが、同じ質問をもう一度します。' }];
      const S = [[...H, { f:1, t:0, label:'7個', dash:true, bad:true, note:'<b>Read Committed（PostgreSQLの標準）</b>：質問のたびに、確定した最新の値を見ます。<b>1回目と答えが変わりました。</b>' }, { f:0, t:1, label:'在庫を1減らす', good:true, note:'<code>stock = stock - 1</code> は、最新の7から計算されて6になります。読んだ10を使って9を書くと、Bの変更が消えます。' }],
        [...H, { f:1, t:0, label:'10個', dash:true, good:true, note:'<b>Repeatable Read</b>：始めの質問の時点の景色を、最後まで見ます。<b>答えは変わりません。</b>集計や書き出しに向いています。' }, { f:0, t:1, label:'在庫を1減らす', note:'見ている値が古いまま、更新しようとします。' }, { f:1, t:0, label:'エラー', dash:true, bad:true, note:'<code>could not serialize access due to concurrent update</code>。古い景色では書けません。<b>取り消して、はじめからやり直します。</b>' }]];
      $(el, '.sw').append(seg(['Read Committed', 'Repeatable Read'], (i) => { stop && stop(); stop = seq(host, { actors:A, steps:S[i] }); }).el); return () => stop && stop(); },
    desc:'トランザクションの途中で、ほかの人の確定がどう見えるかを決めるのが<b>分離レベル</b>です。PostgreSQL の標準は Read Committed で、<b>同じ質問でも答えが変わる事があります</b>。きびしくすると景色は固まりますが、更新が失敗する事があるので、やり直しの処理が要ります。',
    prompt:'月の締めの集計は、途中でほかの更新が入っても、同じ時点の数字でそろえたい（DBは PostgreSQL）。集計を REPEATABLE READ の読み取り専用トランザクションにまとめて。更新もある処理では、SQLSTATE 40001 の時に、間を空けて3回までやり直すようにして。' }, by(PG('transaction-iso', '分離レベル'))),
  Object.assign({ name:'デッドロックを、起こして直す', en:'Deadlock and lock ordering', tags:['体験'], h:420,
    init:(el) => { let m = 0, k = 1; box(el, '<div class="sw"></div><div class="nx-database-x t"></div><ol class="db-log" style="list-style:none;margin:0"></ol><div class="kt-row"><button type="button" class="kt-btn pri nx">次へ進める</button><button type="button" class="kt-btn rs">最初に戻す</button></div>');
      const draw = () => { const S = LOCK[m], s = S[k - 1], w = s[3]; $(el, '.t').innerHTML = tbl(['行', 'ロックしている人'], [['口座1', s[2][1] || 'なし'], ['口座2', s[2][2] || 'なし']]) + `<div class="kt-lbl" style="margin-top:6px">待っている人：${w ? w.split('').join('と') : 'なし'}</div>`;
        $(el, '.db-log').innerHTML = S.slice(0, k).map((x, i) => `<li class="${w === 'AB' && i === k - 1 || x[0] === 'DB' ? 'bad' : ''}">${i + 1}. <b>${x[0]}</b>：${x[1]}</li>`).join(''); $(el, '.nx').disabled = k >= S.length; const lg = $(el, '.db-log'); lg.scrollTop = lg.scrollHeight; };
      $(el, '.nx').onclick = () => { if (k < LOCK[m].length) k++; draw(); }; $(el, '.rs').onclick = () => { k = 1; draw(); }; $(el, '.sw').append(seg(['ばらばらの順で取る', '小さい番号から取る'], (i) => { m = i; k = 1; draw(); }).el); },
    desc:'Aは口座1から2へ、Bは口座2から1へ送金します。それぞれが片方を持ったまま相手を待つと、<b>どちらも進めません</b>。DBが気づいて、片方を失敗させます。<b>いつも同じ順（小さい番号から）でロックを取る</b>と、起きなくなります。失敗した側のやり直しも用意します。',
    prompt:'送金の処理で deadlock detected が時々出る。2つの口座を更新する前に、id の小さい順に SELECT … FOR UPDATE でロックする形に直して。トランザクションの中で外のAPIを呼んでいたら、外に出して。SQLSTATE 40P01 の時は、少し待って3回までやり直して。逆向きの送金を同時に100回流すテストも書いて。' }, by(PG('explicit-locking', 'ロックとデッドロック'))),
] });

NX.add('safety', { title:'本番を止めずに変える・さばく', layout:'rows', note:'おもに PostgreSQL（Supabase・Neon も同じ）の書き方です。', items:[
  Object.assign({ name:'書きこみを止めずにインデックスを作る', en:'CREATE INDEX CONCURRENTLY', desc:'ふつうの <code>CREATE INDEX</code> は、終わるまで<b>その表への書きこみを待たせます</b>。大きな表では <code>CONCURRENTLY</code> を付けます。時間は長くかかり、トランザクションの中では使えません。失敗すると使えないインデックス（INVALID）が残るので、消してから作り直します。',
    prompt:'本番の orders（300万行）に (user_id, created_at) のインデックスを足したい。CONCURRENTLY で作るマイグレーションにして。この道具がファイルごとにトランザクションで包む場合は、包まない設定も書いて。終わった後に INVALID が残っていないか調べるSQLも付けて。',
    code:'create index concurrently if not exists\n  orders_user_created on orders (user_id, created_at);', codeLabel:'PostgreSQL' }, by(PG('sql-createindex', 'CREATE INDEX'))),
  Object.assign({ name:'制約を、2回に分けて足す', en:'ADD CONSTRAINT … NOT VALID', desc:'大きな表に制約を足すと、今ある行を全部調べる間、強いロックがかかります。<code>NOT VALID</code> を付けると、<b>まず新しい行だけに効かせられます</b>。あとで <code>VALIDATE CONSTRAINT</code> を動かし、昔の行を調べます。外部キー・CHECK などで使えます。',
    prompt:'orders.user_id に外部キーを足したい。本番を止めないように、①NOT VALID で足す ②相手の無い行を探して直す ③VALIDATE CONSTRAINT の3つのマイグレーションに分けて。②で見つかった行をどうするかは、消さずに一覧を出して私に聞いて。' }, by(PG('sql-altertable', 'ALTER TABLE'))),
  Object.assign({ name:'待ちすぎたら、あきらめる設定', en:'lock_timeout / statement_timeout', desc:'表の変更がロックを待つと、<b>後から来た読み書きも、その後ろに並びます</b>。<code>lock_timeout</code> は、ロックを待つ時間の上限です。<code>statement_timeout</code> は、1つのSQL全体の上限です。変更の前に短く決めておくと、サイト全体が固まる前にやめられます。',
    prompt:'本番に流すマイグレーションの先頭に、lock_timeout を3秒、statement_timeout を60秒にする設定を入れて。ロックが取れずに失敗した時は、30秒空けて5回までやり直すスクリプトにして。',
    code:"set lock_timeout = '3s';\nset statement_timeout = '60s';\nalter table orders add column note text;", codeLabel:'PostgreSQL' }, by(PG('runtime-config-client', '時間の上限'))),
  Object.assign({ name:'DBを仕事の順番待ちに使う', en:'Job queue with SKIP LOCKED', desc:'メール送信や画像の変換を、あとで順に片づける表です。<code>FOR UPDATE SKIP LOCKED</code> で取ると、<b>ほかの係が取っている行を飛ばして、次の行</b>をもらえます。係を増やしても、同じ仕事を2回しません。小さいうちは、専用のサービスが無くても足ります。',
    prompt:'メール送信の順番待ちを jobs テーブルで作って（DBは PostgreSQL）。FOR UPDATE SKIP LOCKED で1件ずつ取り、失敗したら回数を増やして、時間を空けて最大5回までやり直して。取ったまま止まった仕事を、10分後に戻す処理も入れて。係を3つ動かして100件流し、二重に送られない事をテストして。',
    code:"update jobs set status = 'running', started_at = now()\nwhere id = (\n  select id from jobs where status = 'waiting'\n  order by id limit 1\n  for update skip locked\n) returning *;", codeLabel:'PostgreSQL' }, by(PG('sql-select', 'SKIP LOCKED'))),
  Object.assign({ name:'同じ処理を1つだけ動かす合言葉', en:'Advisory lock', desc:'表の行ではなく、<b>自分で決めた番号</b>に付けるロックです。「毎朝の集計を、2台で同時に動かさない」のような時に使います。<code>pg_try_advisory_xact_lock</code> は、取れなければすぐ false を返します。決まりを守らない処理は止められないので、同じ番号を使うように全部をそろえます。',
    prompt:'毎時の集計が、サーバー2台で同時に動く事がある。PostgreSQL の pg_try_advisory_xact_lock を使い、先に始めた方だけが動いて、もう片方は「動作中なので終わり」と記録してやめるようにして。使う番号は1か所の定数にまとめて。' }, by(PG('explicit-locking', 'アドバイザリロック'))),
  Object.assign({ name:'あれば読む、無ければ作る（1文で）', en:'Get-or-create (ON CONFLICT DO SELECT)', desc:'「先に探して、無ければ追加」を2文で書くと、同時に来た時に片方がエラーになります。PostgreSQL 19 では <code>ON CONFLICT … DO SELECT</code> で、<b>前からある行を返す</b>形を1文で書けます。それより前の版では、<code>DO NOTHING</code> の後にもう一度読みます。',
    prompt:'タグの名前を受け取り、あればその id、無ければ作って id を返す処理にして。PostgreSQL の版を調べて、19以上なら ON CONFLICT (name) DO SELECT … RETURNING id、それより前なら DO NOTHING の後に SELECT する形にして。同じ名前を同時に20回送っても、1行だけになるテストを書いて。',
    code:"insert into tags (name) values ('AI')\non conflict (name) do select\nreturning id, name;", codeLabel:'PostgreSQL 19' }, by(PG('sql-insert', 'INSERT'))),
  Object.assign({ name:'行レベルセキュリティが効かない人', en:'RLS bypass: owner / BYPASSRLS', desc:'RLS を有効にして、ポリシーを1つも書かないと、ふつうの人には<b>1行も見えません</b>。その一方で、<b>表の持ち主・スーパーユーザー・BYPASSRLS を持つ役割には効きません</b>。管理画面のSQLで見えても、利用者にどう見えるかは分かりません。利用者の役割に切り替えて確かめます。',
    prompt:'RLS の確かめ方を直して。今は管理者の接続で試していて、ポリシーが効いていない。anon と authenticated の役割で、自分の行・他人の行・ログインなしの3つについて、読む・足す・直す・消すを試すテストを書いて。結果を表にして。' }, by(PG('ddl-rowsecurity', '行レベルセキュリティ'))),
  { name:'DBの保存と、外への通知をそろえる', en:'Transactional outbox', desc:'注文を保存した直後にメールの送信で失敗すると、<b>注文はあるのに通知が無い</b>状態になります。通知の中身を、注文と<b>同じトランザクションで</b>「送る物の表」に書いておきます。別の係がその表を見て送り、送れたら印を付けます。2回届く事もあるので、受け取る側は同じ番号を無視します。',
    prompt:'注文の確定と確認メールを、片方だけ成功しない形にして。注文の保存と同じトランザクションで outbox テーブル（id, 種類, 中身, 送った日時）に1行足して。別の処理が、まだ送っていない行を古い順に送って印を付けて。送信に失敗しても注文は消えず、あとで必ず送り直される事をテストして。' },
  Object.assign({ name:'書き出したファイルから、一部だけ戻す', en:'pg_dump -Fc / pg_restore', desc:'<code>pg_dump</code> は、使っている間でも、<b>同じ時点でそろったデータ</b>を書き出せます。<code>-Fc</code> の形で出すと、<code>pg_restore</code> で<b>1つの表だけを選んで戻せます</b>。PostgreSQL の説明では、ふつうの本番のバックアップには向かないとされています。手元への写しや、変更の前の控えに使います。',
    prompt:'マイグレーションの前に、本番の PostgreSQL の控えを pg_dump -Fc で取る手順を書いて。別の空のDBに products だけを pg_restore で戻し、行数が同じか確かめる所まで入れて。接続のURLは環境変数から読んで、画面やログに出さないで。',
    code:'pg_dump -Fc "$DATABASE_URL" -f before.dump\npg_restore --list before.dump\npg_restore -d "$TEST_DATABASE_URL" -t products before.dump', codeLabel:'ターミナル' }, by(PG('app-pgdump', 'pg_dump'))),
] });

/* ================= 型：UUIDと、割り切れないお金 ================= */
NX.add('types', { before:'よく使うデータ型', title:'値の中身を、さわって知る', layout:'cards lg', note:'IDに入った時刻と、1円の合わない割り算です。', items:[
  Object.assign({ name:'UUIDの中身を読む（v7の時刻）', en:'Decode a UUIDv7 timestamp', tags:['体験', '計算'], h:380,
    init:(el) => { box(el, '<label class="kt-lbl">調べるUUID<input class="kt-in mono u" spellcheck="false" autocomplete="off" value="017F22E2-79B0-7CC3-98C4-DC0C0C07398F" style="margin-top:4px"></label><div class="kt-row"><button type="button" class="kt-btn pri n7">今の時刻でv7を作る</button><button type="button" class="kt-btn n4">v4を作る</button></div><div class="nx-database-id"></div><div class="kt-verdict nt" role="status"></div>');
      const u = $(el, '.u'), hex = (a) => [...a].map((x) => x.toString(16).padStart(2, '0')).join(''), fmt = (h) => [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join('-');
      const make = (v) => { const a = crypto.getRandomValues(new Uint8Array(16)); if (v === 7){ let t = Date.now(); for (let i = 5; i >= 0; i--){ a[i] = t % 256; t = Math.floor(t / 256); } } a[6] = a[6] & 15 | v << 4; a[8] = a[8] & 63 | 128; u.value = fmt(hex(a)); run(); };
      const run = () => { const h = u.value.trim().toLowerCase().replace(/-/g, ''), v = $(el, '.nt'), o = $(el, '.nx-database-id'); if (!/^[0-9a-f]{32}$/.test(h)){ o.textContent = '—'; v.className = 'kt-verdict nt bad'; v.textContent = '0〜9とa〜fの32文字（区切りの「-」は別）で入れてください。'; return; }
        const ver = h[12], ok = /[89ab]/.test(h[16]), t = parseInt(h.slice(0, 12), 16), is7 = ver === '7' && ok; o.innerHTML = `<span class="${is7 ? 't' : ''}">${h.slice(0, 8)}-${h.slice(8, 12)}</span><span class="v">${ver}</span><span>${h.slice(13, 16)}-${h.slice(16, 20)}-${h.slice(20)}</span>`; v.className = 'kt-verdict nt ' + (ok ? 'ok' : 'bad');
        v.innerHTML = is7 ? `<b>v7です。</b>作られた時刻は <b>${new Date(t).toLocaleString('ja-JP', { timeZone:'Asia/Tokyo' })}</b>（日本時間）です。色の付いた前の12文字が、1970年からのミリ秒です。` : ok ? `<b>v${esc(ver)}です。</b>${ver === '4' ? '全部がばらばらの値で、時刻は入っていません。並べても、作った順になりません。' : 'この見本は、v7だけ時刻を読みます。'}` : 'UUIDの決まった形（17文字目が 8・9・a・b）になっていません。'; };
      u.oninput = run; $(el, '.n7').onclick = () => make(7); $(el, '.n4').onclick = () => make(4); run(); },
    desc:'13文字目の数字が、UUIDの種類です。<b>v7は、前の12文字が作った時刻</b>なので、作った順に並びます。インデックスの同じ場所にまとまって入り、v4より書きこみがそろいます。その代わり、<b>IDを見た人に、作った時刻が分かります</b>。PostgreSQL 18 からは <code>uuidv7()</code> で作れます。',
    prompt:'新しく作る表の主キーを UUIDv7 にして。PostgreSQL が18以上なら default uuidv7()、それより前ならアプリの側で作って。作った時刻を知られて困る表（招待・パスワードの作り直しなど）は、v4 か別の乱数にして。前からある v4 の列は変えないで。' }, by(['RFC 9562（UUID）', 'https://www.rfc-editor.org/rfc/rfc9562.html'], PG('functions-uuid', 'UUIDの関数'))),
  { name:'割り切れないお金を、1円も余らせず分ける', en:'Split an amount without losing a yen', tags:['体験', '計算'], h:400,
    init:(el) => { box(el, '<div class="nx-database-f"><label>金額（円）<input class="kt-in y" type="number" inputmode="numeric" min="1" max="9999999" value="1000"></label><label>人数<input class="kt-in p" type="number" inputmode="numeric" min="1" max="12" value="3"></label></div><div class="sw"></div><div class="nx-database-x t"></div><div class="kt-verdict nt" role="status"></div>'); let mode = 0;
      const run = () => { const y = Math.floor(+$(el, '.y').value), p = Math.floor(+$(el, '.p').value), v = $(el, '.nt'); if (!(y >= 1 && y <= 9999999 && p >= 1 && p <= 12)){ $(el, '.t').innerHTML = ''; v.className = 'kt-verdict nt bad'; v.textContent = '金額は1〜9,999,999円、人数は1〜12人で入れてください。'; return; }
        const base = Math.floor(y / p), r = y - base * p, a = Array.from({ length:p }, (_, i) => mode ? base + (i < r ? 1 : 0) : Math.round(y / p)), s = a.reduce((x, z) => x + z, 0); $(el, '.t').innerHTML = tbl(a.map((_, i) => `${i + 1}人目`), [a.map((x) => x.toLocaleString('ja-JP'))]); v.className = 'kt-verdict nt ' + (s === y ? 'ok' : 'bad');
        v.innerHTML = s === y ? `<b>✓ 合計 ${yen(s)}。</b>元の金額とぴったりです。${mode && r ? `余った ${r}円を、前の${r}人に1円ずつ足しました。` : ''}` : `<b>✗ 合計 ${yen(s)}。</b>元の金額と ${yen(Math.abs(s - y))}ずれました。`; };
      $$(el, 'input').forEach((x) => { x.oninput = run; }); $(el, '.sw').append(seg(['それぞれ四捨五入', '余りを1円ずつ配る'], (i) => { mode = i; run(); }).el); },
    desc:'1人分を四捨五入してから人数分足すと、<b>合計が元の金額とずれます</b>。まず切り捨てで配り、<b>余った円を1円ずつ足す</b>と、必ず合います。割り勘・割引の割りふり・税の割りふりで使います。誰に1円を足すかを決めて、いつ計算しても同じ答えにします。',
    prompt:'1,000円引きを、注文の明細3行に金額の割合で割りふって。切り捨てで配った後、余りの円を、小数の部分が大きい順に1円ずつ足して。同じ大きさの時は明細の番号が小さい方から。割りふりの合計が必ず1,000円になる事を、いろいろな金額のテスト20件で確かめて。' },
] });
NX.into('types', '型と形式の注意点', [
  Object.assign({ name:'NULL の並び順', en:'NULLS FIRST / NULLS LAST', desc:'並べ替えで NULL がどこに来るかは、<b>DBごとにちがいます</b>。PostgreSQL は NULL をいちばん大きい値とみなすので、小さい順では最後、<b>大きい順（DESC）では先頭</b>に出ます。SQLite は逆で、小さい順の先頭です。<code>NULLS LAST</code> と書くと、どちらでも最後にできます。',
    prompt:'締め切り（due_date）の新しい順に並べたら、締め切りが無い物が先に出てしまう。ORDER BY due_date DESC NULLS LAST にして、締め切りが無い物は最後に、その中は作った順にして。',
    code:'select title, due_date from tasks\norder by due_date desc nulls last, id;', codeLabel:'SQL' }, by(PG('queries-order', '並べ替え'), SL('lang_select', 'SELECT'))),
]);
})();

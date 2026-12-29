/* stories — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc, seg } = KIT;
const { verdict } = SYX;
const DAY = '2026年12月29日';
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const int = (v, d) => { const n = parseInt(String(v).normalize('NFKC'), 10); return Number.isFinite(n) ? n : d; };
const lim = (n, a, b) => Math.min(b, Math.max(a, n));

/* 見本の見た目。.kt・.kt-in・.sy-vc は、前からある見本と同じ物を使う */
const CSS = `<style>
.nx-stories button{ min-height:44px; } .nx-stories .kt-seg button{ padding:4px 14px; font-size:13px; } .nx-stories .kt-btn{ padding:4px 16px; font-size:13px; }
.nx-stories .kt-in{ min-height:44px; } .nx-stories textarea.kt-in{ min-height:150px; }
.nx-stories .kt-verdict{ line-height:1.7; }
.nx-stories label{ min-width:0; font-size:13px; font-weight:700; } .nx-stories label > .kt-in{ display:block; margin-top:4px; }
.nx-stories-2{ display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:12px 20px; align-items:start; } .nx-stories-2 > *{ min-width:0; }
.nx-stories-4{ display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:10px 14px; align-items:end; } .nx-stories-4 > *{ min-width:0; }
.nx-stories-p{ border-radius:4px; background:var(--surface); color:var(--text); font-size:14px; line-height:1.65; } .nx-stories-p > *{ padding:9px 14px; } .nx-stories-p > * + *{ border-top:1px solid var(--border); }
.nx-stories-p small{ display:block; font-size:13px; color:var(--muted); } .nx-stories-p .ng{ color:var(--bad); font-weight:700; } .nx-stories-p .ok{ color:var(--ok); font-weight:700; }
.nx-stories-big{ font-size:22px; font-weight:700; line-height:1.5; }
/* 原稿用紙のマス */
.nx-stories-gk{ display:grid; grid-template-columns:repeat(20, minmax(0, 1fr)); max-width:520px; padding:6px; border-radius:4px; background:var(--surface); color:var(--text); }
.nx-stories-gk i{ display:grid; place-items:center; aspect-ratio:1; min-width:0; border:1px solid var(--border); margin:0 0 3px -1px; font:500 clamp(12px, 2.4cqi, 16px)/1 var(--font); }
/* 音のマス */
.nx-stories-on{ display:grid; gap:8px; } .nx-stories-on > div{ display:grid; grid-template-columns:minmax(0, 1fr) auto; gap:2px 12px; align-items:center; }
.nx-stories-on span{ display:flex; flex-wrap:wrap; gap:4px; } .nx-stories-on i{ display:grid; place-items:center; width:28px; height:28px; border-radius:4px; background:var(--accent); color:var(--accent-ink); font:700 13px var(--font); }
.nx-stories-on i.no{ background:none; box-shadow:inset 0 0 0 2px var(--border-strong); } .nx-stories-on i.ov{ background:var(--bad); color:var(--surface); } .nx-stories-on b{ font-size:14px; }
/* 文の長さの棒 */
.nx-stories-st{ display:grid; gap:0; border-radius:4px; background:var(--surface); color:var(--text); } .nx-stories-st > div{ padding:8px 14px; font-size:14px; line-height:1.6; } .nx-stories-st > div + div{ border-top:1px solid var(--border); }
.nx-stories-st i{ display:block; height:8px; margin-top:4px; border-radius:2px; background:var(--accent); } .nx-stories-st .lg i{ background:var(--bad); } .nx-stories-st mark{ padding:0 2px; border-radius:2px; background:color-mix(in srgb, var(--warn) 24%, var(--surface)); color:var(--text); } .nx-stories-st small{ font-size:12px; font-weight:700; color:var(--muted); }
/* 伏線の帯 */
.nx-stories-tl{ display:grid; gap:10px; padding:12px 14px; border-radius:4px; background:var(--surface); color:var(--text); } .nx-stories-tl > div{ font-size:13px; font-weight:700; line-height:1.5; } .nx-stories-tl .bar{ display:grid; gap:2px; margin-top:4px; } .nx-stories-tl .bar i{ height:22px; border-radius:2px; background:var(--surface-2); } .nx-stories-tl .bar .in{ background:color-mix(in srgb, var(--accent) 30%, var(--surface)); } .nx-stories-tl .bar .pt{ background:var(--accent); } .nx-stories-tl .ng .pt, .nx-stories-tl .ng .in{ background:var(--bad); }
/* 出る目の割合 */
.nx-stories-ds{ display:flex; align-items:flex-end; gap:2px; height:150px; padding:8px 8px 0; border-radius:4px; background:var(--surface); color:var(--text); } .nx-stories-ds div{ flex:1; min-width:0; display:flex; flex-direction:column; justify-content:flex-end; align-items:center; height:100%; font:700 12px/20px var(--font); } .nx-stories-ds i{ display:block; width:100%; background:var(--border-strong); border-radius:2px 2px 0 0; } .nx-stories-ds .hit i{ background:var(--ok); }
@container (max-width:640px){ .nx-stories-2{ grid-template-columns:minmax(0, 1fr); } }
@container (max-width:480px){ .nx-stories-4{ grid-template-columns:repeat(2, minmax(0, 1fr)); } }
</style>`;
const box = (html) => CSS + `<div class="kt nx-stories">${html}<div class="kt-verdict res" aria-live="polite"></div></div>`;
const off = (el) => () => { $$(el, 'button, input, textarea, select').forEach((x) => { x.onclick = x.oninput = x.onchange = x.onkeydown = null; }); };
const demo = (name, en, html, init, desc, prompt, more) => Object.assign({ name, en, wide:true, h:0, tags:['体験'], demo:box(html), init:(el) => { init(el); return off(el); }, desc, prompt }, more || {});
const sents = (t) => (String(t).replace(/\n+/g, '\n').match(/[^。！？\n]+[。！？]?[」』]?/g) || []).map((s) => s.trim()).filter(Boolean);

/* ================= はじめる ================= */
NX.add('start', { title:'自分の文章を守りながら頼む', note:'AI に渡した原稿は、頼んでいない所まで書きかわりがちです。頼み方で防ぎます。', layout:'rows', items:[
  T('直さずに、指摘だけもらう', 'Comments, not rewrites', '「直して」と頼むと、文の癖まで、よくある文に整えられます。<b>「本文は書きかえず、場所と理由だけ」</b>と頼むと、直し方を自分で選べます。気になる所を3つまでにしてもらうと、直しきれずに止まることが減ります。',
    '次の場面（貼る）を読んで、気になる所を3つだけ教えて。本文は書きかえず、「その文・なぜ気になるか・私への質問」の形で。わざとそうしていそうな所は、その見立ても書いて。', ['最重要']),
  T('表記の決まりを、1枚の表にする', 'Style sheet', '「子ども／子供」「一人／ひとり」「……／…」のような<b>書き方の決まり</b>を表にして、毎回渡します。長い話では、自分でも前の章の書き方を忘れます。せりふの中だけ変える物（人物の癖）は、別の欄に分けます。',
    '次の原稿（貼る）で、同じ言葉の書き方がゆれている物を探して表にして。列は「言葉・書き方A（回数）・書き方B（回数）」。どちらにそろえるかは私が決めるので、本文は直さないで。'),
  T('書き出しだけ、5通りもらう', 'Five openings', '同じ場面を、<b>動き・声・音・場所・ひとりごと</b>のどれから始めるかで、読み手の入り方が変わります。3文ずつなら、くらべるのもすぐです。そのまま使わず、「2番の入り方で、自分の言葉で」と書くと、文の調子がそろいます。',
    '次の場面のあらすじ（貼る）の書き出しを、3文ずつ5通り。動きから・声から・音から・場所から・ひとりごとから。あらすじに無い出来事は足さないで。それぞれ、読み手がまず知りたくなる事を1行で添えて。'),
  T('AI を使った所を、控えておく', 'Log of AI use', 'あとから「どこで AI を使ったか」を聞かれることがあります。<b>日付・頼んだ事・本文に入れたか</b>を1行ずつ残します。案だけもらった日と、文をそのまま入れた日を分けるのが大事です。投稿先やコンテストの決まりは、この区別で変わることがあります。',
    'この会話で、私の作品のためにした事を控えにまとめて。「案を出した・下調べ・指摘・文を書いた」に分け、文を書いた物は、その文を引いて。私が本文に入れたかどうかの欄は、空けておいて。'),
] });

/* ================= 骨組み ================= */
const SEEDS = [['鳴らない鈴', 2, 11], ['母の古い地図', 3, 4], ['左手の傷', 5, 0], ['店長の口ぐせ', 9, 8]];
NX.add('plot', { title:'伏線をならべて見る', note:'伏線は、頭の中だけで管理すると、明かし忘れます。置いた回と、明かす回を並べます。', layout:'cards lg', items:[
  demo('置いた伏線と、明かす回をくらべる', 'Setup and payoff tracker',
    `<div class="nx-stories-4"><label>全部で何話<input class="kt-in tot" type="number" min="4" max="60" value="12"></label></div><div class="nx-stories-p rows">${SEEDS.map(([n, a, b], i) => `<div class="nx-stories-4" style="grid-template-columns:minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr)"><label>伏線${i + 1}<input class="kt-in n" value="${n}"></label><label>置く回<input class="kt-in a" type="number" min="1" max="60" value="${a}"></label><label>明かす回<input class="kt-in b" type="number" min="0" max="60" value="${b || ''}" placeholder="まだ"></label></div>`).join('')}</div><div class="nx-stories-tl tl"></div>`,
    (el) => { const run = () => { const N = lim(int($(el, '.tot').value, 12), 4, 60), cl = SYC.beats(N)[4].at, ns = $$(el, '.n'), as = $$(el, '.a'), bs = $$(el, '.b'), bad = [];
        $(el, '.tl').innerHTML = ns.map((x, i) => { const n = esc(x.value.trim() || `伏線${i + 1}`), a = lim(int(as[i].value, 1), 1, N), b = int(bs[i].value, 0) > 0 ? lim(int(bs[i].value, 0), 1, N) : 0; let m = '', ng = true;
            if (!b) m = '明かす回が決まっていない'; else if (b < a) m = '置く前に明かしている'; else if (b === a) m = '同じ回で終わる。伏線というより説明'; else if (b > cl && b === N && a >= N - 1) m = '終わりぎわに集まりすぎ'; else { ng = false; m = b - a > N / 2 ? `${b - a} 話あく。間に1回、思い出させる` : b - a === 1 ? 'すぐ次の回で明かす。気づかれやすい' : `${b - a} 話あけて明かす`; }
            if (ng) bad.push(n); return `<div class="${ng ? 'ng' : ''}">${n}：<span style="font-weight:500">${m}</span><div class="bar" style="grid-template-columns:repeat(${N}, minmax(0, 1fr))">${Array.from({ length:N }, (_, k) => { const p = k + 1; return `<i class="${p === a || p === b ? 'pt' : b && p > a && p < b ? 'in' : ''}"></i>`; }).join('')}</div></div>`; }).join('');
        verdict($(el, '.res'), bad.length ? 'warn' : 'ok', (bad.length ? `見直すのは <b>${bad.join('・')}</b>。` : 'どの伏線も、置いた後に明かされています。') + ` ${N} 話なら、クライマックスの目安は <b>${cl} 話目</b>あたりです。大事な伏線は、その前後で明かすと効きます。`); };
      $$(el, 'input').forEach((x) => { x.oninput = run; }); run(); },
    '伏線は、<b>置く・忘れてもらう・明かす</b>の3つで1組です。横の帯が話数、色のこいマスが「置く回」と「明かす回」です。回を動かすと、明かし忘れや順番のまちがいが赤くなります。間が長い物は、途中で1度だけ、別の用事のついでに見せます。',
    '原稿（貼る）から、あとで意味を持ちそうな物・言葉・しぐさを全部拾って表にして。列は「何・出てきた場所・もう明かされたか」。明かされていない物には「忘れていないか」と書いて。新しい伏線は足さないで。', { tags:['体験', '最重要'] }),
] });
const POV = 'ハルは駅の時計を見上げた。もう十分も過ぎている、と思った。\nサワは手をふりながら走ってきた。\n遅れて悪かったと、サワは心の中で思った。\n「待った？」とサワは聞いた。\nハルは首をふった。本当は少しうれしかった。\n店長は二人を見て、昔の自分を思い出していた。\nサワはほっとしたようだった。';
const INNER = /(と思った|と考えた|感じた|感じていた|うれしかった|悲しかった|くやしかった|こわかった|不安だった|はずかしかった|さびしかった|ほっとした|気づいた|思い出した|思い出していた|知っていた|覚えていた|信じていた|心の中)/;
const SOFT = /(ようだ|ようだった|らしい|らしかった|みたい|に見えた|そうだった|と言った|と聞いた|と話した)/;
NX.add('plot', { title:'語り手と視点', note:'だれの目で書くかを決めると、書いてよい事と、書けない事がはっきりします。', layout:'cards lg', items:[
  demo('視点のずれを見つける', 'Point-of-view check',
    '<div class="nx-stories-2"><label>出てくる人（「、」で区切る）<input class="kt-in nm" value="ハル、サワ、店長"></label><div><div style="font-size:13px;font-weight:700;margin-bottom:4px">だれの目で書く？</div><div class="s1"></div></div></div><div class="nx-stories-2"><textarea class="kt-in tx" spellcheck="false" aria-label="場面の文" style="min-height:300px"></textarea><ul class="sy-vc out"></ul></div>',
    (el) => { let v = 0; const names = () => $(el, '.nm').value.split(/[、,\s]+/).filter(Boolean).slice(0, 5);
      const run = () => { const ns = names(), me = ns[v] || ns[0] || ''; let bad = 0;
        $(el, '.out').innerHTML = sents($(el, '.tx').value).slice(0, 40).map((s) => { const plain = s.replace(/「[^」]*」/g, ''), who = ns.filter((n) => new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(は|も|が)').test(plain)), other = who.find((n) => n !== me); const ng = other && !who.includes(me) && INNER.test(plain) && !SOFT.test(plain); if (ng) bad++;
          return `<li class="${ng ? 'bad' : ''}"><span>${esc(s)}</span>${ng ? `<small>${esc(me)}には見えない、${esc(other)}の心の中</small>` : ''}</li>`; }).join('');
        verdict($(el, '.res'), !me ? 'warn' : bad ? 'warn' : 'ok', !me ? '出てくる人を書きます。' : bad ? `<b>${esc(me)}</b>の目で書くなら、<b>${bad} 文</b>が気になります。顔・声・手の動きに直すか、「〜ようだった」と、${esc(me)}が受け取った形にします。` : `<b>${esc(me)}</b>の目から外れた文は、見つかりませんでした。`); };
      const pick = () => { $(el, '.s1').innerHTML = ''; const ns = names(); if (v >= ns.length) v = 0; if (ns.length) $(el, '.s1').append(seg(ns.map(esc), (i) => { v = i; run(); }, v).el); else run(); };
      $(el, '.tx').value = POV; $(el, '.tx').oninput = run; $(el, '.nm').oninput = pick; pick(); },
    '1人の目で書く場面に、<b>ほかの人の心の中</b>が混ざると、読み手は「今だれの話？」と迷います。視点の人を切りかえると、×の付く文が変わります。見本は「〇〇は」と、気持ちの言葉だけを見る小さな再現です。何人もの心を行き来する書き方を、わざと選ぶ作品もあります。',
    'この場面（貼る）は（名前）の目だけで書いています。ほかの人の心の中や、（名前）が知らないはずの事を書いた文を抜き出して。本文は直さず、「見える形にするなら」の案を1文ずつ添えて。', { tags:['体験', '最重要'] }),
] });
NX.add('plot', { title:'場面を組み立てる言葉', note:'AI に場面を頼む時に、名前を知っていると細かく伝えられます。', layout:'rows', items:[
  T('一人称と三人称、どちらで語るか', 'First person / third person', '「ぼくは走った」が<b>一人称</b>、「ハルは走った」が<b>三人称</b>です。三人称には、1人の目に寄りそう書き方と、全員の心を知る書き方があります。AI には「三人称、ハルの目だけ、過去形」のように3つ決めて伝えると、途中でぶれにくくなります。',
    '次の場面（貼る）の最初の5文を、「一人称・三人称でハルの目だけ・三人称で全員の心が分かる」の3通りで書いて。出来事は変えないで。それぞれ、読み手に見えなくなる事を1行で書いて。', ['最重要']),
  T('場面の役目を1行で書く', 'Purpose of a scene', '場面ごとに、<b>始めと終わりで何が変わったか</b>を1行で書きます。「仲直りした」「うそがばれた」など、変わった事が書けない場面は、削るか、前後とまとめる候補です。会話だけが続いて進まない所も、これで見つかります。',
    '次の章（貼る）を場面に分け、「だれが・どこで・始めの状態・終わりの状態」の表にして。始めと終わりが同じ場面に印を付けて。削るかどうかは私が決めます。'),
  T('説明せずに、見せる', "Show, don't tell", '「サワは怒っていた」と書くかわりに、<b>皿を置く音・短い返事</b>で伝えます。全部を見せると長くなるので、大事な気持ちだけにします。移動や時間の流れは「三日たった」と、説明ですませるほうが読みやすいです。',
    '次の文章（貼る）で、気持ちを言葉で説明している文を抜き出して。それぞれ「しぐさ・物・音・せりふ」のどれかで見せる案を2つずつ。ただし、説明のままのほうがよい文は、理由を添えて「そのまま」として。'),
  T('題名の案は、型を決めて出す', 'Title patterns', '「題名を考えて」だけだと、似た題が並びます。<b>物の名前・せりふの一部・場所と時間・矛盾する2語・問い</b>の型ごとに出してもらうと、向きが広がります。決める前に、同じ題の作品が無いかを検索します。',
    'この話のあらすじ（貼る）の題名を、型ごとに4つずつ。型は、物の名前／作中のせりふの一部／場所と時間／合わない2つの言葉／問い。12字以内で。結末が分かってしまう物には印を付けて。'),
] });
NX.add('plot', { title:'小説のほかの形', note:'同じ話でも、何に向けて書くかで、書く物が変わります。AI には「〇〇の形で」と伝えます。', layout:'rows', items:[
  T('脚本：柱・ト書き・せりふ', 'Screenplay format', '<b>柱</b>は場所と時間、<b>ト書き</b>は動き、<b>せりふ</b>は話す言葉です。映るもの・聞こえるものだけを書くので、「悲しく思う」は書けません。演じる人がどう動くかに直します。応募する時は、募集のページに書かれた書き方に合わせます。',
    '次の小説の場面（貼る）を、脚本の形に直して。柱・ト書き・せりふに分け、心の中の文は、見える動きか音に変えて。変えた所は、元の文と並べて表で見せて。', ['形'],
    { code:'○ 駅前・時計の下（夕方）\n\n　　ハル、時計を見上げる。\n　　もう一度、見上げる。\n\nサワ「（息を切らして）待った？」\nハル「……今、来た」\n\n　　ハルの足もとに、飲み終えた缶が二つ。', codeLabel:'脚本の形（例）' }),
  T('漫画のネーム：1ページに何を入れるか', 'Manga layout draft', 'ネームは、<b>コマ割り・せりふ・人の位置</b>を大まかに描いた下書きです。文だけの AI には、ページごとの表（コマの数・だれが・せりふ・次のページへの引き）を頼みます。1つのふきだしに入る字は少ないので、せりふは短くします。',
    'この場面（貼る）を、漫画4ページのネームの表にして。列は「ページ・コマ・見える物・せりふ（20字まで）」。1ページ5コマまで。各ページの最後のコマは、次をめくりたくなる終わり方にして。', ['形']),
  T('絵本の文：めくる所で変わる', 'Picture book pages', '絵本は、<b>ページをめくる瞬間</b>に、びっくりや答えを置けます。絵を見れば分かる事は、文に書きません。声に出して読む物なので、書いたら読み、言いにくい所を直します。文が先か絵が先かは、組む人と話して決めます。',
    'このあらすじ（貼る）を、見開き12回の絵本の文にして。1回2文まで、ひらがなで。めくった次のページで分かる事を、前のページに問いとして置いて。絵で見せる事は（　）で書いて。', ['形']),
  T('音だけの物語：見えない事を音で伝える', 'Audio drama', '音声の物語では、<b>場所・人数・動き</b>が見えません。足音・ドア・声のひびきで伝え、名前はせりふの中で早めに呼びます。「赤い箱を持って」のような見た目は、だれかに言わせるか、あきらめます。',
    'この場面（貼る）を、音だけの物語の台本に直して。効果音・せりふ・間の秒数を分けて書いて。目で見ないと分からない所を先に一覧にし、音かせりふで伝える案を付けて。', ['形']),
  T('短い話は、場所1つ・人2人・1日で', 'Keep a short story small', '短い話がまとまらない時は、たいてい入れすぎです。<b>場所を1つ、人を2人、時間を1日</b>にしぼり、変わる事も1つにします。昔の事情は、今の場面の小物やせりふに少しだけ混ぜます。残った設定は、次の話に取っておきます。',
    'この話の案（貼る）を4,000字の短編にします。場所1つ・人2人・1日におさまるよう、残す物と捨てる物に分けて。捨てる物は「次の話へ」として、理由と一緒に一覧にして。', ['形']),
] });

/* ================= 登場人物 ================= */
const TALK = '僕、もう少し待ってみるよ\n私は先に行きます\nその傘、だれのかな\n見覚えがありません\nたぶん、店長のだね\nそうかもしれません\nうん\n明日、聞いてみよう';
NX.add('chara', { title:'書き分けと、食いちがいの点検', note:'人が増えるほど、声と年れいがずれます。名前を消して読む・表で計算する、の2つで見つけます。', layout:'cards lg', items:[
  demo('名前を消しても、だれか分かる？', 'Can you tell who is speaking?',
    `<div class="nx-stories-2">${[['ハル', '僕', 'よ、かな、だね'], ['サワ', '私', 'です、ます、ません']].map(([n, f, e], i) => `<div class="nx-stories-4" style="grid-template-columns:1fr 1fr 2fr"><label>名前<input class="kt-in nm" value="${n}"></label><label>一人称<input class="kt-in fs" value="${f}"></label><label>語尾<input class="kt-in ed" value="${e}"></label></div>`).join('')}</div><div class="nx-stories-2"><textarea class="kt-in tx" spellcheck="false" aria-label="名前を消したせりふ（1行に1つ）" style="min-height:290px"></textarea><ul class="sy-vc out"></ul></div>`,
    (el) => { const run = () => { const ps = [0, 1].map((i) => ({ n:$$(el, '.nm')[i].value.trim() || '人物' + (i + 1), s:{ first:$$(el, '.fs')[i].value, end:$$(el, '.ed')[i].value } })), t = $(el, '.tx').value, r = ps.map((p) => SYC.voice(p.s, t)); let hit = 0;
        const L = r[0].map((x, k) => { const me = ps.map((p, i) => p.s.first.trim() && x.line.includes(p.s.first.trim()) ? i : -1).filter((i) => i >= 0), fit = me.length === 1 ? me : [0, 1].filter((i) => r[i][k].ok); if (fit.length === 1) hit++;
          return `<li class="${fit.length === 1 ? '' : 'bad'}"><span>${esc(x.line)}</span><small${fit.length === 1 ? ' style="color:var(--ok)"' : ''}>${fit.length === 1 ? `${esc(ps[fit[0]].n)}だと分かる` : fit.length ? 'どちらの声にも聞こえる' : 'どちらの癖も出ていない'}</small></li>`; });
        $(el, '.out').innerHTML = L.join(''); const n = L.length;
        verdict($(el, '.res'), !n ? 'warn' : hit === n ? 'ok' : hit / n >= 0.6 ? 'ok' : 'warn', !n ? 'せりふを1行に1つ書きます。' : `${n} 行のうち <b>${hit} 行</b>は、名前が無くてもだれか分かります。` + (hit === n ? '' : ' 残りは全部直さなくても大丈夫です。分からない行が2つ続く所だけ、しぐさの文か、呼びかけを足します。')); };
      $(el, '.tx').value = TALK; $$(el, 'input, textarea').forEach((x) => { x.oninput = run; }); run(); },
    'せりふから「ハルは言った」を消しても、だれの声か分かるかを見ます。前からある口調の判定を、<b>2人分いっぺんに</b>使っています。語尾だけでなく、<b>短く切る人・聞き返す人・話をそらす人</b>のような、話し方の癖でも書き分けます。語尾を強くしすぎると、わざとらしくなります。',
    '次の会話（名前を消した物を貼る）を読み、1行ずつ、AとBのどちらの声だと思うかを当てて。迷った行には「迷う」と理由を書いて。そのあと、2人の話し方のちがいを3つ挙げて。せりふは直さないで。', { tags:['体験', '最重要'] }),
  demo('年表から、年れいを計算する', 'Ages from a timeline',
    `<div class="nx-stories-4" style="grid-template-columns:repeat(3, minmax(0, 1fr))">${[['ハル', 2010], ['サワ', 2008], ['祖母', 1952]].map(([n, y]) => `<label>${n}の生まれ年<input class="kt-in by" type="number" min="1000" max="2999" data-n="${n}" value="${y}"></label>`).join('')}</div><div class="nx-stories-p ev">${[['祖母が店を開く', 1968, 2, 20], ['ハルとサワが出会う', 2019, 0, 9], ['祖母が地図をかくす', 2009, 1, 1]].map(([t, y, w, a], i) => `<div class="nx-stories-2"><div><label>${t}（年）<input class="kt-in ey" type="number" min="1000" max="2999" value="${y}"></label></div><label>本文に書いた${['ハル', 'サワ', '祖母'][w]}の年れい<input class="kt-in ag" type="number" min="0" max="130" data-w="${w}" value="${a}"></label><div class="msg" style="grid-column:1 / -1"></div></div>`).join('')}</div>`,
    (el) => { const run = () => { const by = $$(el, '.by').map((x) => ({ n:x.dataset.n, y:int(x.value, 0) })), ey = $$(el, '.ey'), ag = $$(el, '.ag'), ms = $$(el, '.msg'); let ng = 0;
        ey.forEach((x, i) => { const y = int(x.value, 0), w = +ag[i].dataset.w, real = y - by[w].y, wrote = int(ag[i].value, -1), bad = real < 0 || (wrote !== real && wrote !== real - 1); if (bad) ng++;
          ms[i].innerHTML = `${by.map((p) => `${p.n} ${y - p.y < 0 ? '<b>まだ生まれていない</b>' : `<b>${y - p.y}歳</b>`}`).join('・')}<small class="${bad ? 'ng' : 'ok'}">${bad ? (real < 0 ? `${by[w].n}は、この年には生まれていません` : `本文の ${wrote < 0 ? '（空）' : wrote + '歳'}と合いません。${real}歳か、誕生日の前なら${real - 1}歳`) : '本文と合っています'}</small>`; });
        verdict($(el, '.res'), ng ? 'bad' : 'ok', ng ? `年表と本文が <b>${ng} か所</b>で合いません。生まれ年・出来事の年・本文の、どれを直すと話がいちばん変わらないかを選びます。` : '3つの出来事とも、年表と本文が合っています。'); };
      $$(el, 'input').forEach((x) => { x.oninput = run; }); run(); },
    '年れいのまちがいは、読み手がいちばん気づきやすい食いちがいです。<b>生まれ年と、出来事の年</b>から計算し、本文に書いた年れいとくらべます。誕生日の前なら1つ少なくなります。見本は西暦だけですが、学年・季節・曜日も、同じように表で確かめます。',
    '次の原稿（貼る）から、年・日付・季節・年れい・「三年前」のような言葉を全部抜き出し、出来事の年表にして。計算が合わない所を、根拠の文と一緒に挙げて。合わせ方は決めないで、選べる直し方を2つずつ書いて。'),
] });
NX.add('chara', { title:'名前・関係・言葉づかい', note:'人物の表に足しておくと、続きを頼む時に効きます。', layout:'rows', items:[
  T('名前は、形と音をばらけさせる', 'Distinct names', '「美咲・美月・美緒」のように<b>字や頭の音が似た名前</b>が並ぶと、読み手は取りちがえます。頭の音・字数・漢字の数をずらします。珍しい名前は、最初にふりがなを付けます。決める前に、実在の人と重ならないかを検索します。',
    '登場人物の一覧（役・年れい・性格を貼る）に、名前の案を5つずつ。全員の頭の音がちがい、字数もそろいすぎないように。読みをひらがなで付けて。有名な人と同じ名前にならないかは、私が検索します。', ['最重要']),
  T('関係は、両側から書く', 'Two-way relationships', '「ハルとサワは友だち」では足りません。<b>ハルから見たサワ</b>と、<b>サワから見たハル</b>を1行ずつ書くと、ずれが出ます。片方だけが秘密を知っている、片方だけが頼っている、というずれが、会話の間を作ります。',
    '人物A・B・C（設定を貼る）の関係を、「だれから見て・相手をどう思う・言えずにいる事」の表にして。A→BとB→Aは別の行に。設定から読めない事は作らず、「未定」にして私に質問して。'),
  T('物語の中の、今いる場所と持ち物の表', 'Continuity sheet', '前の場面で置いてきた傘を、次の場面で差している。こういうまちがいは、<b>場面ごとの「いる人・時刻・天気・持ち物・けが」の表</b>で防げます。続きを頼む時は、最後の行だけを渡せばよいので、文も短くなります。',
    '次の章（貼る）の各場面の終わりで、「いる人・場所・時刻・天気・持っている物・けがや服のよごれ」がどうなっているかを表にして。前の場面と合わない所に印を付け、その2つの文を並べて見せて。'),
  T('方言と昔の言葉は、知っている人に見てもらう', 'Dialect and period speech', 'AI の書く方言は、<b>土地や年代がまざる</b>ことがあります。少なめに入れ、その土地で育った人に読んでもらいます。昔の時代を書く時は、その頃に無かった言葉や道具が混ざらないかも見ます。辞書や自治体の資料で確かめると安心です。',
    '次のせりふ（貼る）は（土地・年代・性別）の人の言葉のつもりです。あやしい言い方を挙げ、「自信がある・ない」を付けて。直した形は案として2つずつ。私が土地の人に聞く質問の一覧も作って。'),
] });

/* ================= 歌詞 ================= */
const VERSE = { 0:['ゆきどけや', 'ポストのうえの', 'てぶくろが'], 1:['ゆきどけや', 'ポストのうえの', 'てぶくろが', 'だれかをまって', 'ふたつならんで'] }, FORM = [[5, 7, 5], [5, 7, 5, 7, 7]];
const splitMora = (s) => { const out = []; for (const c of String(s).normalize('NFKC').replace(/[\s、。，．,.!?！？「」『』（）()・…〜~]/g, '')){ if (/[ぁぃぅぇぉゃゅょゎァィゥェォャュョヮ]/.test(c) && out.length) out[out.length - 1] += c; else if (/[ぁ-ゖァ-ヺー]/.test(c)) out.push(c); } return out; };
NX.add('lyrics', { title:'俳句・短歌の形', note:'歌詞と同じ「音の数」で数えます。数がそろうと、少ない言葉でも形が出ます。', layout:'cards lg', items:[
  demo('五七五・五七五七七に合わせる', 'Haiku and tanka count',
    '<div class="s1"></div><div class="nx-stories-2"><textarea class="kt-in tx" spellcheck="false" aria-label="ひらがなで、1行に1句" style="line-height:36px;min-height:200px"></textarea><div class="nx-stories-p"><div class="nx-stories-on out"></div></div></div>',
    (el) => { let f = 0; const run = () => { const form = FORM[f], ls = $(el, '.tx').value.split('\n').map((s) => s.trim()).filter(Boolean); let d = 0, kan = false;
        $(el, '.out').innerHTML = form.map((t, i) => { const m = SYC.mora(ls[i] || ''), cs = splitMora(ls[i] || ''); d += Math.abs(m.n - t); if (m.other) kan = true; const cells = Array.from({ length:Math.max(t, Math.min(cs.length, 16)) }, (_, k) => `<i class="${k >= cs.length ? 'no' : k >= t ? 'ov' : ''}">${esc(cs[k] || '')}</i>`).join(''); return `<div><span>${cells}</span><b>${m.n} / ${t}</b></div>`; }).join('');
        const more = ls.length - form.length; verdict($(el, '.res'), kan ? 'warn' : d ? 'warn' : 'ok', kan ? '漢字などが混ざっています。読みが決まらないので、ひらがなで書きます。' : d ? `数え方では、合わせて <b>${d} 音</b>ずれています。多い物は<b>字余り</b>、少ない物は<b>字足らず</b>と呼びます。わざとなら、声に出して気にならないかで決めます。` : `${form.join('・')} にぴったり合いました。${more > 0 ? `（${more} 行は、数えていません）` : '次は、3回声に出して読みます。'}`); };
      $(el, '.tx').oninput = run; $(el, '.s1').append(seg(['俳句（五七五）', '短歌（五七五七七）'], (i) => { f = i; $(el, '.tx').value = VERSE[i].join('\n'); run(); }).el); },
    '1マスが1音です。小さい「ゃゅょ」は前の字と同じマス、「っ」「ん」「ー」は1マスになります。赤いマスは多い音、枠だけのマスは足りない音です。AI の作る句は<b>数を1つ2つまちがえる</b>ことがよくあるので、ここで数えてから直します。例の句は、この辞典で作った物です。',
    '（季節と見た物）で、俳句の案を5つ。全部ひらがなの行と、漢字まじりの行を並べて。それぞれの音の数を「5・7・5」のように書き、数え直して合わない物は出さないで。どこかで見た句に似ている物は外して。', { tags:['体験'] }),
] });
NX.add('lyrics', { title:'短い言葉で作る時の要点', note:'字数の少ない作品ほど、1語の重さが大きくなります。', layout:'rows', items:[
  T('季語は、歳時記で確かめる', 'Season words', '俳句の季節の言葉（季語）は、<b>今の感覚とずれる</b>ことがあります。AI の「これは春の季語です」は、歳時記（季語の辞書）や図書館の本で確かめます。1句に季語が2つ入っていないかも見ます。季語を入れない作り方もあるので、応募先の決まりを読みます。',
    'この句（貼る）に入っている季節の言葉を抜き出し、どの季節だと思うかを書いて。私が歳時記で確かめるので、自信の度合いも付けて。句は直さないで。'),
  T('サビから先に作る', 'Write the chorus first', '曲でいちばん伝えたい所（<b>サビ</b>）を先に作り、その前の部分では、サビの言葉をまだ使わずに待ちます。1番と2番で場面を変え、サビは同じ言葉で受けると、2回目の意味が変わって聞こえます。',
    'サビの歌詞（貼る）に向かう1番と2番を、場面を変えて書いて。各行の音の数は（例：7・5・7・5）。サビで使う言葉は、前の部分では使わないで。ひらがなの行と、音の数も並べて。'),
  T('言葉の上がり下がりと、メロディー', 'Pitch accent and melody', '「あめ」は、雨と飴で声の上がり下がりがちがいます。メロディーが逆に動くと、<b>別の言葉に聞こえる</b>ことがあります。AI には音が聞こえていないことが多いので、歌って録音し、歌詞を見ていない人に書き取ってもらうと確かです。',
    'この歌詞（貼る）で、同じかなでも上がり下がりで意味が変わる言葉を拾って表にして。聞きまちがえると困る順に並べ、言いかえを2つずつ。音の数は変えないで。'),
  T('作中に、ほかの歌の歌詞を入れない', 'Quoting lyrics', '歌詞も<b>音楽の著作物</b>です。人物が口ずさむ場面に、実際の歌詞をそのまま書くと、許可が要ることがあります。自分で作った短い歌にするか、「古い歌を口ずさんだ」と書きます。どうしても使いたい時は、投稿先や出版社に手続きを聞きます。',
    'この場面（貼る）で、人物が口ずさむ歌を、私の話のために新しく作って。2行、各行7音と5音。人物が子どもの頃に聞いた設定で。実際にある歌の言葉やメロディーを思わせる物は使わないで。', ['権利'], { source:[['文化庁：著作権テキスト（令和7年度版）', 'https://www.bunka.go.jp/seisaku/chosakuken/seidokaisetsu/pdf/94283401_01.pdf']], checked:DAY }),
] });

/* ================= TRPG ================= */
const dist = (k, sides) => { let d = [1]; for (let i = 0; i < k; i++){ const n = Array(d.length + sides).fill(0); d.forEach((p, s) => { for (let f = 1; f <= sides; f++) n[s + f] += p / sides; }); d = n; } return d; };
const MAP = '1: 2, 3\n2: 4\n3: 4, 5\n4: 6\n5: 3\n6: 終わり\n7: 6';
NX.add('trpg', { title:'数と道すじを、先に確かめる', note:'遊び始めてから「成功しない」「行き止まり」に気づくと、直しにくいです。', layout:'cards lg', items:[
  demo('成功する見込みを計算する', 'Chance of success',
    '<div class="nx-stories-4"><label>サイコロの式<input class="kt-in ex" value="2d6+1"></label><label>いくつ以上で成功<input class="kt-in tg" type="number" min="1" max="200" value="9"></label><button type="button" class="kt-btn pri go">100回振る</button></div><div class="nx-stories-ds ds" role="img" aria-label="合計の目ごとの出やすさ"></div>',
    (el) => { let last = ''; const run = (roll) => { const e = $(el, '.ex').value, r = SYC.dice(e), t = int($(el, '.tg').value, 0); if (!r){ $(el, '.ds').innerHTML = ''; verdict($(el, '.res'), 'bad', '「2d6+1」のように、<b>個数 d 面の数 + 足す数</b>で書きます。'); return; }
        const d = dist(r.rolls.length, (r.max - r.add) / r.rolls.length), p = d.reduce((s, x, i) => s + (i + r.add >= t ? x : 0), 0);
        const items = d.map((x, i) => [i + r.add, x]).filter((x) => x[0] >= r.min), step = Math.max(1, Math.ceil(items.length / 20)), g = []; for (let i = 0; i < items.length; i += step){ const c = items.slice(i, i + step); g.push([c[0][0], c.reduce((s, x) => s + x[1], 0), c[c.length - 1][0]]); } const mx = Math.max(...g.map((x) => x[1]));
        $(el, '.ds').innerHTML = g.map((x, i) => `<div class="${x[0] >= t ? 'hit' : ''}"><i style="height:${(x[1] / mx * 82).toFixed(1)}%"></i>${g.length > 12 && i % 3 ? '&nbsp;' : x[0]}</div>`).join('');
        if (roll){ let n = 0; for (let i = 0; i < 100; i++) if (SYC.dice(e).total >= t) n++; last = ` 実際に100回振ると <b>${n} 回</b>成功しました。`; } else last = '';
        const pc = Math.round(p * 100); verdict($(el, '.res'), pc >= 40 && pc <= 90 ? 'ok' : 'warn', `成功するのは <b>${p > 0 && pc === 0 ? '1%より小さい' : `約 ${pc}%`}</b>。${pc === 0 ? 'これでは進めません。目標を下げるか、別の道を用意します。' : pc < 40 ? '失敗のほうが多い判定です。失敗しても話が進む形にします。' : pc > 90 ? 'ほぼ成功します。振らずに進めてもよい場面です。' : '振る楽しみのある高さです。'}${last}`); };
      $(el, '.ex').oninput = $(el, '.tg').oninput = () => run(); $(el, '.go').onclick = () => run(true); run(); },
    '緑の棒が成功する目です。<b>式や目標を1つ変える</b>だけで、見込みは大きく動きます。「物語が止まる判定」には低い見込みを使わず、失敗した時に別の事が起きるようにします。計算の値と、100回振った結果のずれも見てください。ルールの細かい所は、ルールブックに従います。',
    'このシナリオ（貼る）に出てくる判定を全部抜き出し、「場面・式・目標・成功の見込み・失敗したらどうなるか」の表にして。失敗すると話が止まる所に印を付けて。見込みは計算の式も書いて。', { tags:['体験', '最重要'] }),
  demo('分かれ道の、行き止まりを探す', 'Branch checker',
    '<div class="nx-stories-2"><label>場面と行き先（「番号: 行き先, 行き先」）<textarea class="kt-in tx" spellcheck="false" style="min-height:250px;font-family:var(--mono)"></textarea></label><div class="nx-stories-p out"></div></div>',
    (el) => { const run = () => { const g = new Map(); $(el, '.tx').value.normalize('NFKC').split('\n').forEach((l) => { const m = l.match(/^\s*([^:：]+)[:：]\s*(.*)$/); if (m) g.set(m[1].trim(), m[2].split(/[,、]/).map((x) => x.trim()).filter(Boolean)); });
        const END = /終|おわり|end/i, ks = [...g.keys()].slice(0, 60), st = ks[0], seen = new Set(st ? [st] : []), q = [...seen]; while (q.length) (g.get(q.shift()) || []).forEach((x) => { if (g.has(x) && !seen.has(x)){ seen.add(x); q.push(x); } });
        const good = new Set(ks.filter((k) => g.get(k).some((x) => END.test(x)))); for (let ch = true; ch;){ ch = false; ks.forEach((k) => { if (!good.has(k) && g.get(k).some((x) => good.has(x))){ good.add(k); ch = true; } }); }
        let bad = 0; $(el, '.out').innerHTML = ks.map((k) => { const to = g.get(k), miss = to.filter((x) => !g.has(x) && !END.test(x)), m = []; if (!seen.has(k)) m.push(`${st} からたどり着けない`); if (miss.length) m.push(`行き先 ${miss.join('・')} が書かれていない`); if (!to.length) m.push('行き先が無い'); else if (!good.has(k) && !miss.length) m.push('進んでも、終わりに着かない'); if (m.length) bad++; return `<div><b>${esc(k)}</b> → ${esc(to.join('・') || '—')}<small class="${m.length ? 'ng' : ''}">${m.length ? esc(m.join('。')) : 'よい'}</small></div>`; }).join('');
        const one = ks.filter((k) => g.get(k).length === 1 && seen.has(k)).length; verdict($(el, '.res'), !ks.length ? 'warn' : bad ? 'bad' : 'ok', !ks.length ? '「1: 2, 3」のように書きます。' : bad ? `${ks.length} 場面のうち <b>${bad} 場面</b>に、道のまちがいがあります。` : `${ks.length} 場面とも、始まりから終わりまでつながっています。選ぶ所が無い場面は ${one} つです。`); };
      $(el, '.tx').value = MAP; $(el, '.tx').oninput = run; run(); },
    '選んで進む物語（ゲームブックや、分かれ道のあるシナリオ）は、<b>書き忘れた行き先</b>と<b>だれも来ない場面</b>が必ず出ます。番号と行き先だけの表にすると、機械で見つけられます。「7: 6」を消すか、どこかの行き先に 7 を足すと、判定が変わります。',
    '次の分かれ道の一覧（貼る）を点検して。始まりからたどり着けない場面、行き先が書かれていない場面、終わりに着けない場面を表にして。どの選び方でも同じ場面に来てしまう所も教えて。場面の文は書かないで。'),
] });
NX.add('trpg', { title:'進行役の準備', note:'当日あわてないための、小さな準備です。', layout:'rows', items:[
  T('大事な手がかりは、3か所に置く', 'Redundant clues', '「見つけないと進めない物」が1つの場面にしか無いと、見のがした時に話が止まります。<b>同じ事が分かる手がかりを、場所・人・物の3つ</b>に分けて置きます。全部見つかっても困らないよう、分かる事を少しずつ変えておきます。',
    '「（分かってほしい事）」を伝える手がかりを、場所・人・物で1つずつ作って。見つけ方もちがう物に。1つだけ見つけた人には、どこまで分かるかも書いて。判定が要る物は1つだけにして。', ['最重要']),
  T('今の状態を、毎回書いてもらう', 'State block', 'AI に進行役を頼むと、<b>体力・持ち物・今いる場所</b>をまちがえていきます。返事の最後に、決まった形で「今の状態」を毎回書いてもらいます。ずれたら、その行だけを直して貼り返せば、続けられます。',
    '進行役の手伝いをお願いします。返事の最後に毎回、「場所・時刻・体力・持ち物・約束した事」を5行で書いて。私が結果を伝えるまで、数字を変えないで。前と変わった行には「変」と付けて。'),
  T('その場で使う「6つの表」を作る', 'Random tables', '聞かれそうな物を、<b>サイコロ1つで選べる表</b>にしておきます。町の人の頼み事、店の変な品、道で会う物など。当日は振って出た行を読むだけです。AI に似た物ばかり出させないよう、1行ずつ役目を変えて頼みます。',
    '（舞台）で使う表を3つ。「頼み事をする町の人」「店の変わった品」「道で起きる事」。それぞれ6行で、1行25字まで。6行のうち、助けになる物2つ・困る物2つ・どちらでもない物2つにして。'),
] });

/* ================= 権利と頼み方：出す前 ================= */
const PAPER = '「待った？」\n「今、来た」\n　うそだった。ハルの足もとには、飲み終えた缶が二つならんでいる。\n「それ、だれの」\n「さあ」\n　サワは笑って、缶を一つ持ち上げた。まだ、少しあたたかかった。';
const paper = (text, W, H) => { const rows = []; String(text).replace(/\r/g, '').replace(/\n+$/, '').split('\n').forEach((p) => { let cs = [...p]; if (!cs.length){ rows.push([]); return; } while (cs.length){ let n = Math.min(W, cs.length); while (n < cs.length && /[、。，．」』）！？ーっゃゅょッャュョ]/.test(cs[n]) && /[、。，．」』）]/.test(cs[n])) n++; rows.push(cs.slice(0, n)); cs = cs.slice(n); } }); return rows; };
const RHY = 'ハルは駅に着いた。時計を見た。もう一度見た。サワはいなかった。風が強かった。改札の前では、名前も知らない人たちが、それぞれの帰る場所に向かって、だれにもぶつからないように少しずつ体をかたむけながら、流れるように歩いていくところだった。電話が鳴った。';
const endOf = (s) => { const t = s.replace(/[。！？」』\s]+$/, ''); const m = t.match(/(ました|ません|でした|です|ます|だった|かった|ている|ていた|である|だ|た|る|い)$/); return m ? (/た$/.test(m[1]) ? 'た' : /(です|ます|ません)$/.test(m[1]) ? 'です・ます' : m[1]) : '（ほか）'; };
NX.add('ai', { before:'権利の要点', title:'出す前に、数えて整える', note:'応募の枚数と、文の調子は、目で見るより数えるほうが早く分かります。', layout:'cards lg', items:[
  demo('原稿用紙で何枚かを数える', 'Manuscript pages',
    '<div class="nx-stories-4"><label>1行の字数<input class="kt-in w" type="number" min="10" max="60" value="20"></label><label>1枚の行数<input class="kt-in h" type="number" min="5" max="60" value="20"></label><label>上限の枚数<input class="kt-in mx" type="number" min="1" max="999" value="5"></label></div><div class="nx-stories-2"><textarea class="kt-in tx" spellcheck="false" aria-label="原稿の本文" style="min-height:240px"></textarea><div><div class="nx-stories-big big"></div><div class="nx-stories-gk gk" aria-hidden="true"></div></div></div>',
    (el) => { const run = () => { const W = lim(int($(el, '.w').value, 20), 10, 60), H = lim(int($(el, '.h').value, 20), 5, 60), M = Math.max(1, int($(el, '.mx').value, 5)), t = $(el, '.tx').value, r = t.trim() ? paper(t, W, H) : [], ch = [...t.replace(/[\s　]/g, '')].length, pg = Math.ceil(r.length / H), last = r.length % H || (r.length ? H : 0), byCh = ch / (W * H);
        $(el, '.big').textContent = `${pg} 枚（最後は ${last} 行）`;
        $(el, '.gk').style.gridTemplateColumns = `repeat(${W}, minmax(0, 1fr))`; $(el, '.gk').style.display = W > 24 ? 'none' : ''; $(el, '.gk').innerHTML = r.slice(0, 7).map((x) => Array.from({ length:W }, (_, k) => `<i>${esc(k === W - 1 ? x.slice(k).join('') : x[k] || '')}</i>`).join('')).join('');
        verdict($(el, '.res'), !r.length ? 'warn' : pg > M ? 'bad' : 'ok', !r.length ? '本文を貼ります。' : `字だけなら <b>${ch} 字</b>＝${byCh.toFixed(1)} 枚分。改行と空いたマスを入れると <b>${r.length} 行</b>＝${pg} 枚です。${pg > M ? `上限の ${M} 枚を ${pg - M} 枚こえています。` : `上限の ${M} 枚に入っています。`}${r.length > byCh * H * 1.5 ? ' 短いせりふが多い原稿は、字数で計算するより枚数が増えます。' : ''}`); };
      $(el, '.tx').value = PAPER; $$(el, 'input, textarea').forEach((x) => { x.oninput = run; }); run(); },
    '「400字づめ〇枚」は、<b>字の数÷400 ではありません</b>。改行で空いたマスも1行に数えます。会話の多い話ほど、差が大きくなります。募集によって「40字×30行」や「〇万字まで」とちがうので、字数と行数を合わせてから数えます。見本は、行の頭に来る句読点や閉じかっこを、前の行に入れて数えます。',
    'この募集の決まり（貼る）から、枚数・字数・書式・締め切り・送り方・AI の使用についての決まりを抜き出して表にして。書かれていない事は「記載なし」とし、主催者に聞く質問の文も作って。', { tags:['体験', '最重要'] }),
  demo('文の長さと、終わり方の続きを見る', 'Sentence rhythm',
    '<div class="nx-stories-2"><textarea class="kt-in tx" spellcheck="false" aria-label="文章" style="min-height:260px"></textarea><div class="nx-stories-st out"></div></div>',
    (el) => { const run = () => { const s = sents($(el, '.tx').value).slice(0, 40), n = s.map((x) => [...x.replace(/\s/g, '')].length), e = s.map(endOf), run3 = s.map(() => false); for (let i = 0; i < s.length;){ let j = i; while (j < s.length && e[j] === e[i] && e[i] !== '（ほか）') j++; if (j - i >= 3) for (let k = i; k < j; k++) run3[k] = true; i = Math.max(j, i + 1); }
        const mx = Math.max(60, ...n), long = n.filter((x) => x > 60).length, rep = run3.filter(Boolean).length;
        $(el, '.out').innerHTML = s.map((x, i) => `<div class="${n[i] > 60 ? 'lg' : ''}">${run3[i] ? esc(x).replace(/([^。！？」』]{1,2})([。！？」』]*)$/, '<mark>$1</mark>$2') : esc(x)}<i style="width:${n[i] / mx * 100}%"></i><small>${n[i]} 字${run3[i] ? `・「${e[i]}」が続く` : ''}</small></div>`).join('') || '<div>文章を書きます。</div>';
        verdict($(el, '.res'), !s.length ? '' : long || rep ? 'warn' : 'ok', !s.length ? '文章を貼ります。' : [rep ? `同じ終わり方が3つ以上続く所に、<b>${rep} 文</b>あります。` : '', long ? `60字をこえる文が <b>${long} つ</b>あります。` : '', long || rep ? '短い文を重ねて急がせる、長い文でゆっくり見せる、のようにねらいがあれば、そのままでよいです。' : '長さも終わり方も、ほどよく混ざっています。'].join('')); };
      $(el, '.tx').value = RHY; $(el, '.tx').oninput = run; run(); },
    '棒が文の長さ、色の付いた字が<b>続いている終わり方</b>です。「〜た。〜た。〜た。」が続くと、読む調子が単調になります。役所の文章の手引きは、一文が50〜60字ほどになったら読みにくくないか意識するよう書いています。小説に決まりは無いので、<b>気づくための目安</b>として使います。',
    '次の文章（貼る）で、同じ終わり方が3文以上続く所と、60字をこえる文を抜き出して。直した文は書かず、「倒置・体言止め・現在形・文を分ける」のどれが合いそうかを、1か所ずつ理由と一緒に書いて。', { source:[['文化審議会：公用文作成の考え方（建議・解説）', 'https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/93651301_01.pdf']], checked:DAY }),
] });
NX.add('ai', { before:'困ったときの直し方', title:'公開する前に決めておく事', note:'権利の細かい話は<a href="licenses.html">著作権・ライセンス・AIのルール辞典</a>にあります。迷う時は、投稿先の窓口や弁護士に聞きます。', layout:'rows', items:[
  T('AI を使った作品に、印を付ける', 'AI disclosure tags', '投稿サイトの決まりは、年に何度も変わります。たとえばカクヨムは、AI の文が<b>本文の大半か・一部か・補助だけか</b>で3つのタグを分け、付けるようすすめています（2026年5月27日の更新）。コンテストでは、別の決まりになることもあります。出す日に、公式のページを読み直します。',
    'この投稿先の決まり（公式のページの文を貼る）を読んで、AI の使用について「してよい・印が要る・だめ・書かれていない」に分けて。私の使い方は（　）です。当てはまる行を引いて。最後の判断は私がします。', ['権利', '最重要'], { source:[['カクヨム：小説投稿ガイドライン', 'https://kakuyomu.jp/legal/guideline'], ['カクヨムからのお知らせ（2026年5月27日）', 'https://kakuyomu.jp/info/entry/gen_ai_guideline']], checked:DAY }),
  T('昔の物語を元にする時', 'Building on old works', '日本では、作者の<b>死後70年</b>までが原則の保護の期間です。その期間が終わった作品でも、<b>新しい訳・絵・解説</b>は別に守られていることがあります。まだ期間内の作品を映画や続編のように作りかえる時は、元の作者の了解が要ります。',
    '（昔の作品の名前）を元に話を書きたい。作者が亡くなった年、私が読んだ本の訳者と出版年を確かめるための調べ先を一覧にして。元の話から残す所と、私が新しく作る所を分ける表のひな形も作って。使ってよいかの判断はしないで。', ['権利'], { source:[['文化庁：著作権テキスト（令和7年度版）', 'https://www.bunka.go.jp/seisaku/chosakuken/seidokaisetsu/pdf/94283401_01.pdf']], checked:DAY }),
  T('身近な人や店を、モデルにする時', 'Based on real people', '名前を変えても、<b>仕事・住んでいる所・出来事</b>がそろうと、まわりの人には分かります。元にした事を3つ以上変え、その人が読んでも困らないかを考えます。病気・家族・事件の話は、とくに気をつけます。気になる時は、本人に聞くか、書くのをやめます。',
    'この場面（貼る）には、実際の人や店を元にした所があります。知っている人が読んだら分かってしまいそうな手がかりを一覧にして。それぞれ、話の意味を変えない言いかえを2つずつ出して。', ['権利']),
  T('最後は、別の目で3回読む', 'Three final passes', '1回で全部を直そうとすると見のがします。<b>1回目は話のつじつま、2回目は声と調子、3回目は字のまちがい</b>と分けます。3回目は、字の大きさや書体を変えるか、読み上げの機能で聞くと、目がすべりにくくなります。AI の点検は、その間にはさみます。',
    '原稿（貼る）の最後の点検をお願いします。今回は「字のまちがい・抜け・同じ字の重なり」だけ。見つけた所を、前後5字と一緒に表にして。言い回しや内容への意見は書かないで。'),
] });
})();

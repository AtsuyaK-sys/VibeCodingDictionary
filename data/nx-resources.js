/* resources — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const DAY = '2026年12月29日';
// R(名前, URL表示, 説明, タグ, URL, 指示例, [出典の名前, 規約のページ])
const R = (name, en, desc, tags, url, prompt, ...src) => ({ name, en, desc, tags, url, prompt, source:src, checked:DAY });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const opts = (a) => a.map((x, i) => `<option value="${i}">${x}</option>`).join('');
const CSS = `<style>
.stage:has(.nx-resources-k){ height:auto; } .stage:has(.nx-resources-k) > .stage-inner{ position:static; display:block; }
.nx-resources-k{ display:grid; grid-template-columns:minmax(0, 1fr); gap:14px; padding:16px; font-size:14px; line-height:1.7; color:var(--stage-ink); min-width:0; }
.nx-resources-f{ display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 210px), 1fr)); gap:10px 16px; }
.nx-resources-f label{ display:grid; gap:4px; font-size:13px; font-weight:700; min-width:0; }
.nx-resources-f select, .nx-resources-f input:not([type=range]):not([type=checkbox]){ width:100%; min-width:0; min-height:44px; box-sizing:border-box; padding:6px 10px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font:14px/1.5 var(--font); }
.nx-resources-f input[type=range]{ width:100%; min-height:44px; margin:0; accent-color:var(--accent); }
.nx-resources-k .c{ display:flex; align-items:center; gap:10px; min-height:44px; font-size:14px; font-weight:500; cursor:pointer; }
.nx-resources-k .c input{ flex:none; width:20px; height:20px; margin:0; accent-color:var(--accent); }
.nx-resources-b{ min-height:44px; padding:6px 18px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font:700 14px/1.4 var(--font); cursor:pointer; }
.nx-resources-b:hover{ border-color:var(--text); }
.nx-resources-o{ margin:0; padding:12px 14px; border-radius:4px; background:var(--surface); color:var(--text); }
.nx-resources-o.ok{ box-shadow:inset 4px 0 var(--ok); } .nx-resources-o.ng{ box-shadow:inset 4px 0 var(--bad); } .nx-resources-o.mid{ box-shadow:inset 4px 0 var(--warn); }
.nx-resources-k pre{ margin:0; padding:12px 14px; border-radius:4px; background:var(--surface); color:var(--text); font:13px/1.8 var(--mono); white-space:pre-wrap; overflow-wrap:anywhere; }
.nx-resources-l{ list-style:none; margin:0; padding:0; border-radius:4px; background:var(--surface); color:var(--text); }
.nx-resources-l li{ display:grid; grid-template-columns:2.2em minmax(0, 1fr); gap:0 6px; padding:9px 14px; }
.nx-resources-l li + li{ border-top:1px solid var(--border); }
.nx-resources-l i{ grid-row:span 2; font-style:normal; font-weight:700; font-size:17px; } .nx-resources-l span{ font-size:13px; color:var(--muted); }
.nx-resources-l .ok i{ color:var(--ok); } .nx-resources-l .ng i{ color:var(--bad); } .nx-resources-l .mid i{ color:var(--warn); }
.nx-resources-q{ padding:10px 14px; background:var(--surface); color:var(--text); border-radius:4px; } .nx-resources-q p{ margin:0 0 8px; } .nx-resources-q div{ display:flex; flex-wrap:wrap; gap:8px; }
.nx-resources-q .on{ color:var(--surface); } .nx-resources-q .on.ok{ background:var(--ok); border-color:var(--ok); } .nx-resources-q .on.ng{ background:var(--bad); border-color:var(--bad); }
.nx-resources-q small{ display:block; margin-top:6px; font-size:13px; } .nx-resources-q small:empty{ display:none; }
.nx-resources-p{ height:150px; border-radius:4px; border:1px solid var(--border-strong); }
</style>`;
const demo = (html) => `${CSS}<div class="nx-resources-k">${html}</div>`;
const live = (root, fn) => { const els = [...root.querySelectorAll('select, input')]; els.forEach((x) => x.addEventListener('input', fn)); fn(); return () => els.forEach((x) => x.removeEventListener('input', fn)); };
const copier = (root, text) => { const b = root.querySelector('.cp'); let t = 0; b.onclick = () => { VD.copyText(text()); b.textContent = 'コピーしました'; clearTimeout(t); t = setTimeout(() => { b.textContent = 'コピーする'; }, 1500); }; return () => { clearTimeout(t); b.onclick = null; }; };
const $ = (r, s) => r.querySelector(s);

/* ================= 規約と出典を確かめる ================= */
const LICS = [
  ['CC0・パブリックドメイン', () => ['ok', 'どの使い道でも使えます。作者の名前を書く決まりはありませんが、出どころはメモします。']],
  ['CC BY（表示）', (s) => s.credit ? ['ok', '作者・作品・ライセンスを書けば、仕事でも加工でも使えます。'] : ['ng', '作者の名前を書く事が条件です。書く場所が無いなら使えません。']],
  ['公共データ利用規約（PDL1.0）', (s) => s.credit ? ['ok', `出典を書けば、仕事でも使えます。${s.mod ? '加工した事も書きます。' : ''}`] : ['ng', '出典を書く事が条件です。']],
  ['CC BY-SA（表示・継承）', (s) => !s.credit ? ['ng', '作者の名前を書く事が条件です。'] : s.mod && !s.share ? ['ng', '加工した物は、同じ条件で公開する決まりです。社外に出せない物には向きません。'] : ['ok', s.mod ? '加工した物も、同じ CC BY-SA で公開します。' : '名前を書けば使えます。加工した時は、同じ条件で公開します。']],
  ['CC BY-ND（表示・改変禁止）', (s) => !s.credit ? ['ng', '作者の名前を書く事が条件です。'] : s.mod ? ['ng', '加工した物を公開できません。'] : ['ok', '元の形のまま、名前を書いて使います。']],
  ['CC BY-NC（表示・非営利）', (s) => !s.credit ? ['ng', '作者の名前を書く事が条件です。'] : s.use ? ['ng', '仕事や売り物には使えません。'] : ['mid', 'お金が関わらない使い方だけです。広告を付ける予定があるなら避けます。']],
  ['サイト独自の「無料・商用可」', (s) => s.use === 2 ? ['ng', '素材を配る・売る使い方は、多くのサイトで禁止です。'] : ['mid', '条件がサイトごとにちがいます。点数・加工・AIの決まりを読みます。']],
];
const TERMS = ['個人・会社、仕事・趣味のどれでも、無料で使えます。ただし、1つの作品に使えるのは10点までです。11点からは有料です。', '作者名の表記は要りません。動画で使う時だけ、説明欄にサイト名を書いてください。', '色と大きさは、自由に変えられます。人物の顔を変える加工はできません。', '素材そのもの、または加工した素材を、素材集やひな形として配る事・売る事はできません。', 'AIの学習に使う事、画像生成AIに入れて別の絵を作る事はできません。'];
const QUIZ = [
  ['会社のチラシに、イラストを3点使う', 0, '第1条。仕事でも、10点までは無料です。'],
  ['お店の紹介動画に1点使い、サイト名はどこにも書かない', 1, '第2条。動画の時だけ、説明欄に書く決まりです。「表記は要らない」だけ読むと見落とします。'],
  ['服の色を青に変えて、ブログにのせる', 0, '第3条。色を変える加工は自由です。'],
  ['イラストを並べたスライドのひな形を、無料で配る', 1, '第4条。無料でも「配る」に当たります。'],
  ['画像生成AIに読み込ませて、同じ絵柄の人物を作る', 1, '第5条。AIに入れる事が禁止されています。'],
  ['会社のパンフレット1冊に、15点を無料で使う', 1, '第1条。11点からは有料です。'],
];
const PUB = [
  ['国土数値情報（国土交通省）', '国土交通省国土数値情報ダウンロードサイト', 'https://nlftp.mlit.go.jp/ksj/'], ['国土地理院', '国土地理院ウェブサイト', 'https://www.gsi.go.jp/'],
  ['気象庁', '気象庁ホームページ', 'https://www.jma.go.jp/'], ['e-Gov データポータル', 'e-Govデータポータル', 'https://data.e-gov.go.jp/'], ['3D都市モデル PLATEAU', '国土交通省 PLATEAUウェブサイト', 'https://www.mlit.go.jp/plateau/'],
];

NX.add('tool', { before:'画像の加工・最適化', title:'規約と出典を確かめる', note:'素材を使う前と後に、さわって確かめられる道具です。最後は、使うサイトの規約の本文を読んで決めます。', layout:'cards lg', items:[
  { name:'使い道から、合うライセンスをさがす', en:'License finder', tags:['判定','最重要'], wide:true, stage:'free', h:640, replay:false, resize:false,
    desc:'使い道を選ぶと、使えるライセンスと、使えない物が分かれます。見る所は<b>「仕事か」「名前を書けるか」「加工するか」「できた物を同じ条件で公開できるか」</b>の4つです。迷った時は、条件がいちばん少ない CC0 から探すと早く決まります。',
    prompt:'会社のサイトの見出しに使う写真をさがしている。仕事で使い、色を変え、作者名はページの一番下に書ける。CC0・CC BY・CC BY-SA・CC BY-NC のうち使える物を理由つきで表にして。素材ごとに、ライセンスの表示がどこにあるかも確かめて。',
    demo:demo(`<div class="nx-resources-f"><label>使い道<select class="u">${opts(['個人の作品（お金は関わらない）', '仕事・売り物・広告つき', '素材集やひな形として配る'])}</select></label><label>作者の名前や出典を<select class="cr">${opts(['書ける', '書けない'])}</select></label><label>素材を<select class="m">${opts(['加工する（色・切り抜きなど）', 'そのまま使う'])}</select></label><label>できた物を、同じ条件で公開<select class="sh">${opts(['できない・したくない', 'してもよい'])}</select></label></div><ul class="nx-resources-l" aria-live="polite"></ul>`),
    init:(root) => live(root, () => { const s = { use:+$(root, '.u').value, credit:$(root, '.cr').value === '0', mod:$(root, '.m').value === '0', share:$(root, '.sh').value === '1' }, W = { ok:0, mid:1, ng:2 };
      $(root, '.nx-resources-l').innerHTML = LICS.map(([n, f]) => [n, ...f(s)]).sort((a, b) => W[a[1]] - W[b[1]]).map(([n, k, t]) => `<li class="${k}"><i aria-label="${{ ok:'使える', mid:'確かめる', ng:'使えない' }[k]}">${{ ok:'○', mid:'△', ng:'×' }[k]}</i><b>${n}</b><span>${t}</span></li>`).join(''); }),
    source:[['クリエイティブ・コモンズ：ライセンスの種類（英語）', 'https://creativecommons.org/share-your-work/cclicenses/'], ['デジタル庁：公共データ利用規約（第1.0版）', 'https://www.digital.go.jp/resources/open_data/public_data_license_v1.0']], checked:DAY },
  { name:'公共データの出典を組み立てる', en:'Citation for public data', tags:['組み立て'], wide:true, stage:'free', h:430, replay:false, resize:false,
    desc:'役所のデータや地図を使う時の、出典の文を作れます。決まりは2つです。<b>①出典を書く ②加工したら、加工した事も書く</b>。加工した物を、役所が作った物のように見せる事はできません。書き方の例は、それぞれのサイトの規約にのっています。',
    prompt:'このサイトで使っている公共データ（国土数値情報・気象庁）の出典を、フッターに書いて。加工した物には「加工して作成」と書き、ページの URL へリンクする。それぞれのサイトの規約にある記載例と同じ形にして。',
    demo:demo(`<div class="nx-resources-f"><label>どこのデータ？<select class="p">${opts(PUB.map((x) => x[0]))}</select></label><label>データやページの名前<input class="n" value="行政区域データ" maxlength="60"></label><label>ページの URL<input class="ur" value="" maxlength="200" inputmode="url"></label></div><label class="c"><input type="checkbox" class="md" checked>色分けや集計など、加工した</label><pre class="out" aria-live="polite"></pre><div><button type="button" class="nx-resources-b cp">コピーする</button></div>`),
    init:(root) => { const p = $(root, '.p'), ur = $(root, '.ur'), out = $(root, '.out'), set = () => { ur.value = PUB[+p.value][2]; }; set(); p.addEventListener('input', set);
      const off = live(root, () => { const w = PUB[+p.value], n = $(root, '.n').value.trim(), u = ur.value.trim() || '当該ページのURL'; out.textContent = `出典：${n ? `「${n}」` : ''}${n ? `（${w[1]}）` : w[1]}（${u}）` + ($(root, '.md').checked ? `\n${n ? `「${n}」` : ''}（${w[1]}）を加工して作成` : ''); }), c = copier(root, () => out.textContent);
      return () => { off(); c(); p.removeEventListener('input', set); }; },
    source:[['国土地理院コンテンツ利用規約', 'https://www.gsi.go.jp/kikakuchousei/kikakuchousei40182.html'], ['国土数値情報 利用規約', 'https://nlftp.mlit.go.jp/ksj/other/agreement.html'], ['気象庁ホームページについて', 'https://www.jma.go.jp/jma/kishou/info/coment.html']], checked:DAY },
  { name:'利用規約の読み取りクイズ', en:'Terms reading quiz', tags:['クイズ'], wide:true, stage:'free', h:980, replay:false, resize:false,
    desc:'架空の素材サイトの規約を読んで、使ってよいかを答えます。まちがえやすいのは、<b>「無料」「表記不要」の後ろに付いた「ただし」</b>です。点数・動画・配布・AIの4つは、短い一文で書かれている事が多いので、先にその言葉をさがします。',
    prompt:'次の利用規約を読んで、「ただし」「場合は」「除く」が付いた条件だけを抜き出して。そのあと、私の使い方（会社の動画に2点使う・色を変える）でよいかを、根拠の文を引用して答えて。書いていない事は「書いていない」と答えて。\n【規約の本文】',
    demo:demo(`<ol class="nx-resources-o" style="padding-left:2.2em">${TERMS.map((t) => `<li>${t}</li>`).join('')}</ol>${QUIZ.map(([q], i) => `<div class="nx-resources-q" data-i="${i}"><p>${i + 1}. ${q}</p><div><button type="button" class="nx-resources-b" data-j="0">そのままでよい</button><button type="button" class="nx-resources-b" data-j="1">このままではだめ</button></div><small aria-live="polite"></small></div>`).join('')}<p class="nx-resources-o sc" aria-live="polite">6問あります。</p>`),
    init:(root) => { const done = {}, click = (e) => { const b = e.target.closest('button[data-j]'); if (!b) return; const q = b.closest('.nx-resources-q'), i = +q.dataset.i, ok = +b.dataset.j === QUIZ[i][1]; q.querySelectorAll('button').forEach((x) => x.classList.remove('on', 'ok', 'ng')); b.classList.add('on', ok ? 'ok' : 'ng'); $(q, 'small').textContent = (ok ? '正解。' : 'もう一度。') + QUIZ[i][2]; done[i] = ok; const n = Object.keys(done).length, k = Object.values(done).filter(Boolean).length; $(root, '.sc').textContent = n < QUIZ.length ? `${n} / ${QUIZ.length} 問に答えました。` : `${k} / ${QUIZ.length} 問 正解です。`; };
      root.addEventListener('click', click); return () => root.removeEventListener('click', click); } },
  { name:'使える点数を数える', en:'Item limit checker', tags:['計算'], wide:true, stage:'free', h:380, replay:false, resize:false,
    desc:'無料のイラストには、1つの作品で使える<b>点数の上限</b>がある物があります。いらすとやは、仕事のデザインで21点以上（同じ絵は1点と数える）から有料です。shigureni は、仕事で5点以上から有料です。先に点数を決めると、作り直しを防げます。',
    prompt:'このスライドで使っているイラストの種類を数えて、配布元ごとに表にして。同じ絵をくり返した物は1点と数える。規約の点数の上限を超える配布元があれば、減らし方の案を3つ出して。',
    demo:demo(`<div class="nx-resources-f"><label>使い道<select class="u">${opts(['仕事（会社・お店・売り物）', '個人・学校'])}</select></label><label><span>使う種類の数：<b class="nn"></b></span><input type="range" class="n" min="1" max="30" value="8" aria-label="使う種類の数"></label></div><label class="c"><input type="checkbox" class="cv">Canva の中だけで仕上げる（いらすとや）</label><ul class="nx-resources-l" aria-live="polite"></ul>`),
    init:(root) => live(root, () => { const n = +$(root, '.n').value, biz = $(root, '.u').value === '0', cv = $(root, '.cv').checked; $(root, '.nn').textContent = n + ' 点';
      const row = (k, t, s) => `<li class="${k}"><i>${{ ok:'○', ng:'×' }[k]}</i><b>${t}</b><span>${s}</span></li>`, a = !biz || cv || n <= 20, b = !biz || n <= 4;
      $(root, '.nx-resources-l').innerHTML = row(a ? 'ok' : 'ng', 'いらすとや', !biz ? '仕事のデザインでなければ、点数の決まりは書かれていません。' : cv ? 'Canva だけで仕上げる資料なら、仕事でも点数の上限はありません。' : a ? `あと ${20 - n} 点まで、無料で使えます。` : `無料は20点までです。${n - 20} 点減らすか、有料の相談をします。`) + row(b ? 'ok' : 'ng', 'shigureni free illust', !biz ? '仕事でなければ、点数の決まりは書かれていません。' : b ? `あと ${4 - n} 点まで、無料で使えます。` : `無料は4点までです。${n - 4} 点減らすか、ライセンスを買います。`); }),
    source:[['いらすとや：ご利用について', 'https://www.irasutoya.com/p/terms.html'], ['shigureni：ご利用について', 'https://shigureni.com/terms']], checked:DAY },
  { name:'模様を自分で作る（素材をさがさない方法）', en:'CSS pattern maker', tags:['組み立て'], wide:true, stage:'free', h:520, replay:false, resize:false,
    desc:'水玉・しま・方眼のような単純な模様は、画像を使わずに CSS だけで描けます。自分で作った物なので、<b>クレジットや点数の決まりを気にせず使えます</b>。形・大きさ・色を選ぶと、そのまま写せるコードになります。文字をのせる時は、薄い色の組み合わせにします。',
    prompt:'見出しの背景に、CSS だけで描いた方眼の模様を入れて。ますの大きさは 24px、線は 1px、背景との差は薄くして、上の文字のコントラスト比が 4.5:1 を下回らないようにする。画像ファイルは使わない。',
    demo:demo(`<div class="nx-resources-f"><label>模様<select class="k">${opts(['水玉', 'ななめのしま', '方眼', '市松'])}</select></label><label>色<select class="co">${opts(['白 × 空色', 'クリーム × からし', '紺 × 青', '薄緑 × 緑'])}</select></label><label><span>大きさ：<b class="nn"></b></span><input type="range" class="n" min="12" max="60" step="2" value="28" aria-label="模様の大きさ"></label></div><div class="nx-resources-p" role="img" aria-label="できた模様"></div><pre class="out"></pre><div><button type="button" class="nx-resources-b cp">コピーする</button></div>`),
    init:(root) => { const C = [['#ffffff', '#cfe3f5'], ['#fff8e6', '#f0d48a'], ['#14233f', '#22407a'], ['#eef7ef', '#bfe0c4']], out = $(root, '.out'); let css = '';
      const off = live(root, () => { const n = +$(root, '.n').value, [a, b] = C[+$(root, '.co').value], k = +$(root, '.k').value; $(root, '.nn').textContent = n + 'px';
        const v = [[`radial-gradient(circle, ${b} 30%, transparent 31%)`, `${n}px ${n}px`], [`repeating-linear-gradient(45deg, ${b} 0 ${n / 2}px, transparent ${n / 2}px ${n}px)`, ''], [`linear-gradient(${b} 1px, transparent 1px), linear-gradient(90deg, ${b} 1px, transparent 1px)`, `${n}px ${n}px`], [`conic-gradient(${b} 25%, transparent 0 50%, ${b} 0 75%, transparent 0)`, `${n * 2}px ${n * 2}px`]][k];
        const p = $(root, '.nx-resources-p').style; p.backgroundColor = a; p.backgroundImage = v[0]; p.backgroundSize = v[1] || 'auto'; css = `.pattern{\n  background-color:${a};\n  background-image:${v[0]};${v[1] ? `\n  background-size:${v[1]};` : ''}\n}`; out.textContent = css; }), c = copier(root, () => css);
      return () => { off(); c(); }; } },
  { name:'AIに渡す、練習用の表を作る', en:'Sample CSV maker', tags:['組み立て'], wide:true, stage:'free', h:620, replay:false, resize:false,
    desc:'本物の名簿や売上をAIに渡す前に、<b>作り物の表</b>で試せます。「よごれ」を入れると、空の欄・全角の数字・日付の書き方のちがい・同じ行のくり返しが混ざります。どこがよごれているか分かっているので、AIが見落とした物に気づけます。',
    prompt:'次の CSV を整えて。空の欄・全角の数字・日付の書き方のちがい・重なった行を見つけ、直す前に「何行目の何を、どう直すか」を表で見せて。私が「よい」と答えてから直す。売上は、数 × 単価と合うかも確かめて。\n【CSV】',
    demo:demo(`<div class="nx-resources-f"><label>行の数<select class="n"><option value="6">6行</option><option value="12">12行</option><option value="24">24行</option></select></label></div><label class="c"><input type="checkbox" class="d" checked>よごれを4か所まぜる</label><pre class="out" tabindex="0" aria-label="できた表" style="max-height:230px;overflow:auto;white-space:pre"></pre><p class="nx-resources-o an" aria-live="polite"></p><div><button type="button" class="nx-resources-b cp">コピーする</button></div>`),
    init:(root) => { const out = $(root, '.out'); const off = live(root, () => { const n = +$(root, '.n').value, dirty = $(root, '.d').checked; let h = 41; const r = (m) => { h = (h * 1103515245 + 12345) >>> 0; return (h >>> 8) % m; };
        const rows = Array.from({ length:n }, (_, i) => { const it = [['りんごパン', 180], ['麦茶', 120], ['のり弁当', 450], ['みかんゼリー', 220]][r(4)], q = 2 + r(9); return [`2027-01-${String(5 + (i >> 1)).padStart(2, '0')}`, ['えきまえ店', 'うみべ店', 'みどり店'][r(3)], it[0], q, it[1], q * it[1]]; }), note = [];
        if (dirty){ rows[1][3] = ''; note.push('2行目の数が空'); rows[2][4] = String(rows[2][4]).replace(/\d/g, (c) => '０１２３４５６７８９'[c]); note.push('3行目の単価が全角'); rows[4][0] = rows[4][0].replace(/^(\d+)-0?(\d+)-0?(\d+)$/, '$1/$2/$3'); note.push('5行目の日付の書き方がちがう'); rows[n - 1] = [...rows[n - 2]]; note.push(`${n}行目が${n - 1}行目と同じ`); }
        out.textContent = '日付,店,品名,数,単価,売上\n' + rows.map((x) => x.join(',')).join('\n'); $(root, '.an').textContent = dirty ? '答え（見出しを除いて数える）：' + note.join('、') + '。' : 'よごれの無い表です。数 × 単価は、売上と合っています。'; }), c = copier(root, () => out.textContent); return () => { off(); c(); }; } },
] });

/* ================= 写真・絵：美術館・図書館 ================= */
NX.add('photo', { before:'ダミー画像（開発中）', title:'美術館・図書館の公開画像', note:'昔の絵・図鑑・ポスターが、広い条件で公開されています。作品ごとに印（CC0・Public Domain など）を確かめてから使います。', layout:'rows', items:[
  R('メトロポリタン美術館のオープンアクセス', 'metmuseum.org', '著作権が切れたと館が判断した作品の画像を、<b>CC0</b>で公開しています。仕事でも加工でも使えます。作品ページに Open Access の印がある物だけが対象です。集めてページに出すなら、<a href="free-api.html#media">無料API辞典</a>の API も使えます。', ['CC0','クレジット不要'], 'https://www.metmuseum.org/art/collection', 'メトロポリタン美術館の Open Access の作品から、花を描いた浮世絵を5点さがして。作品名・作者・年・作品ページの URL を表にし、Open Access の印があるかも1点ずつ確かめて。', ['The Met：Image and Data Resources（英語）', 'https://www.metmuseum.org/policies/image-resources']),
  R('シカゴ美術館のオープンアクセス', 'artic.edu', '5万点を超える画像を<b>CC0</b>で使えます。検索のしぼりこみで「Public Domain」を選ぶと、対象の作品だけになります。決まりではありませんが、館は「作者・作品名・年・館の名前」を添えるように頼んでいます。', ['CC0','クレジット任意'], 'https://www.artic.edu/collection?is_public_domain=1', 'シカゴ美術館の CC0 の風景画を、サイトの見出しの背景に使いたい。横長に切っても見栄えがする作品の選び方と、館が頼んでいる書き方（作者・作品名・年・館名）での説明文を書いて。', ['Art Institute of Chicago：Open Access Images（英語）', 'https://www.artic.edu/open-access/open-access-images']),
  R('クリーブランド美術館のオープンアクセス', 'clevelandart.org', '収蔵品の半分以上が、<b>CC0</b>の画像とデータで公開されています。CC0 の印が付いた物は、費用も許可も要りません。館の名前やロゴ（商標）を使う許可は、ふくまれません。', ['CC0','クレジット任意'], 'https://www.clevelandart.org/art/collection/search', 'クリーブランド美術館の CC0 の作品から、青い器の写真を3点さがして。作品ページの CC0 の印を確かめ、館がすすめる引用の形で出典を書いて。', ['Cleveland Museum of Art：Open Access（英語）', 'https://www.clevelandart.org/open-access']),
  R('アムステルダム国立美術館（Rijksmuseum）', 'rijksmuseum.nl', '多くの作品が、<b>パブリックドメインか CC0</b>です。一部は CC BY 4.0 で、その時は館の名前を書きます。作品ページの著作権の欄に、どれかが書いてあります。', ['PD・CC0','一部 CC BY'], 'https://www.rijksmuseum.nl/en/collection', 'Rijksmuseum の作品ページにある著作権の表示を読んで、Public Domain・CC0・CC BY 4.0 のどれかを答えて。CC BY の時は、必要な表記の文も作って。\n【作品ページの URL】', ['Rijksmuseum：Information and data policy（英語）', 'https://data.rijksmuseum.nl/policy/']),
  R('NDLイメージバンク', '国立国会図書館', '明治から昭和の本や雑誌の、きれいな図版・広告・図鑑の絵を見られます。のっているのは<b>著作権の保護期間が終わった画像</b>で、申し込みは要りません。出典を書くように頼まれています。', ['日本','申込不要','出典を書く'], 'https://www.ndl.go.jp/imagebank', 'NDLイメージバンクの植物の図版を、紙の質感を残して見出しの飾りに使いたい。背景の黄ばみだけを薄くする手順と、ページの下に置く出典の文（「NDLイメージバンク」と URL）を書いて。', ['NDLイメージバンク：この展示会について', 'https://www.ndl.go.jp/imagebank/about']),
  R('アメリカ議会図書館 Free to Use', 'loc.gov', '古い写真・ポスター・地図を、「灯台」「時計」「恐竜」などのお題ごとにまとめています。館が<b>自由に使える物として選んだ</b>まとまりなので、初めての人でも探しやすい入口です。', ['お題で探せる'], 'https://www.loc.gov/free-to-use/', 'アメリカ議会図書館の Free to Use のまとまりから、旅の雰囲気が出る古いポスターをさがす時の、英語の検索語を10個出して。見つけた作品ページで、権利の欄のどこを読むかも教えて。', ['Library of Congress：Free to Use and Reuse Sets（英語）', 'https://www.loc.gov/free-to-use/']),
  R('生物多様性遺産図書館（BHL）', 'biodiversitylibrary.org', '動植物の図鑑や論文を集めた図書館です。古い図鑑の細密画が見つかります。<b>条件は本ごとにちがい</b>、非営利だけの CC BY-NC-SA の物もあります。本のページの「Copyright & Usage」を必ず見ます。', ['図鑑','本ごとに確認'], 'https://www.biodiversitylibrary.org/', 'BHL で、19世紀の鳥の図鑑をさがす検索語を英語で出して。見つけた本の「Copyright & Usage」の内容を読み、仕事のポスターに使えるかを判定して。分からない時は「確認が必要」と書いて。', ['BHL：Copyright and Reuse（英語）', 'https://about.biodiversitylibrary.org/help/copyright-and-reuse/']),
] });

/* ================= イラスト・図解 ================= */
NX.into('illust', '海外のイラスト素材', [
  R('Open Doodles', 'opendoodles.com', '手描きの線で描かれた、のびのびした人物のイラスト集です。<b>CC0</b>なので、仕事でも、色を変えても、名前を書かずに使えます。説明の少ないページに、やわらかさを足せます。', ['CC0','クレジット不要'], 'https://www.opendoodles.com/', 'トップページの「使い方」の3段に、Open Doodles の人物イラストを1点ずつ入れて。線の色をサイトの文字色にそろえ、alt には絵の内容でなく、その段で伝えたい事を書いて。', ['Open Doodles：About（英語）', 'https://www.opendoodles.com/about']),
]);
NX.into('illust', '日本のイラスト素材', [
  R('ソコスト', 'soco-st.com', '人物・物・背景がそろった、線のはっきりしたイラストです。個人も会社も無料で、クレジットは要りません。<b>AIの学習に使う事、AIに読み込ませて別の素材を作る事は禁止</b>です。顔を別人に変える加工もできません。', ['日本','クレジット不要','AIへの入力は禁止'], 'https://soco-st.com/', '採用ページの4つの仕事紹介に、ソコストのイラストを1点ずつ置く配置を考えて。絵の幅はそろえ、背景は白。イラスト自体は加工しない（顔や服を変えない）前提で、余白と見出しの大きさだけで見せて。', ['ソコスト：利用規約', 'https://soco-st.com/guide']),
  R('shigureni free illust', 'shigureni.com', '暮らしの場面を描いた、女の子のイラストとアイコンです。仕事でも使えますが、<b>5点以上はライセンスを買います</b>。生成AIへの入力や学習は禁止で、LINEスタンプやTシャツなど、絵そのものを商品にする使い方もできません。', ['日本','仕事は4点まで無料','AIへの入力は禁止'], 'https://shigureni.com/', 'カフェの紹介ページに、イラストを4点だけ使う構成を考えて。同じ場所に2点以上置かず、写真と交互に見せる。仕事で使うので、点数が4点を超えていないかを最後に数えて。', ['shigureni：ご利用について', 'https://shigureni.com/terms']),
  R('Linustock（ライナストック）', 'linustock.com', '線だけで描かれたイラストのベクター素材です。登録もクレジットも要りません。絵を主役にした商品を売る事、素材のまま配る事はできません。<b>サイトの画像へ直接リンクする事も禁止</b>なので、自分の場所に置いて使います。', ['日本','ベクター','クレジット不要'], 'https://www.linustock.com/', '線画の SVG を3点、同じ線の太さに見えるようにそろえて並べて。画像は images フォルダに置き、配布元の URL を直接読み込まない。線の色は currentColor に変えて、暗い表示でも見えるようにして。', ['Linustock：利用規約', 'https://www.linustock.com/termsofuse']),
]);
NX.add('illust', { title:'図解・理科の絵', note:'しくみの説明や、発表の資料に使える絵です。', layout:'rows', items:[
  R('Servier Medical Art', 'smart.servier.com', '細胞・臓器・薬など、体と医学の絵がそろっています。<b>CC BY 4.0</b>なので、出典を書けば、仕事でも加工でも使えます。資料では、同じ絵柄でそろえると見やすくなります。', ['CC BY 4.0','要クレジット'], 'https://smart.servier.com/', '血液が体をめぐるしくみを、中学生向けの1枚の図にしたい。Servier Medical Art で探す絵の英語名を5つ出し、並べる順と矢印の向き、右下に置くクレジットの文も書いて。', ['Servier Medical Art（英語）', 'https://smart.servier.com/']),
  R('Bioicons', 'bioicons.com', '実験器具・細胞・分子などの図を、SVG で配っています。<b>ライセンスは絵ごとにちがい</b>、CC0・CC BY・CC BY-SA・MIT が混ざります。しぼりこみで、クレジットの要らない物だけを出せます。', ['SVG','絵ごとに確認'], 'https://bioicons.com/', 'Bioicons で選んだ絵の一覧から、ライセンスと作者を抜き出して表にして。クレジットが要る物だけを集め、スライドの最後に置く1枚分の表記を作って。', ['Bioicons（英語）', 'https://bioicons.com/']),
  R('Azure のアーキテクチャ アイコン', 'learn.microsoft.com', 'クラウドの構成図に使う、公式のアイコンです。使ってよいのは<b>構成図・研修の資料・説明書</b>だけと決められています。自分のアプリのボタンや、ロゴの代わりには使えません。', ['構成図だけ','商標'], 'https://learn.microsoft.com/ja-jp/azure/architecture/icons/', 'Azure の Web アプリとデータベースをつないだ構成図を、draw.io で開ける形で作って。アイコンは公式の物を使い、下に正式なサービス名を書く。形や色は変えず、切り取らない。', ['Microsoft Learn：Azure architecture icons（英語）', 'https://learn.microsoft.com/en-us/azure/architecture/icons/']),
] });

/* ================= アイコン・絵文字 ================= */
NX.into('icon', 'アイコンセット', [
  R('SVG Repo', 'svgrepo.com', '自由に使えるアイコンを、いろいろな場所から集めた大きなカタログです。<b>ライセンスはアイコンごとにちがう</b>ので、絵のページで確かめます。サイト自身の絵には、クレジットの要らない独自ライセンスが付きます。', ['SVG','絵ごとに確認'], 'https://www.svgrepo.com/', 'SVG Repo で選んだ6つのアイコンの、線の太さと角の丸みをそろえて。viewBox を 0 0 24 24 に直し、色は currentColor にする。それぞれのライセンスを、コメントで SVG の先頭に残して。', ['SVG Repo：Licensing（英語）', 'https://www.svgrepo.com/page/licensing/']),
  R('Health Icons', 'healthicons.org', '病院・薬・体・症状など、健康と医療にしぼったアイコンです。<b>パブリックドメイン</b>として公開され、仕事でも、直しても、配り直しても、名前を書かずに使えます。', ['医療','クレジット不要'], 'https://healthicons.org/', '診療所の予約ページの「内科・小児科・予防接種・受付」に、Health Icons の絵を付けて。絵だけにせず、右に文字を並べる。読み上げでは文字だけが読まれるように aria-hidden を付けて。', ['Health Icons：About（英語）', 'https://healthicons.org/about']),
]);
NX.into('icon', '日本のアイコン素材', [
  R('デジタル庁のイラスト・アイコン素材', 'digital.go.jp', '行政の手続きや暮らしの場面を表す、日本の役所向けの素材です。だれでも使え、<b>仕事でも、クレジットなしで使えます</b>。加工して公開する時は、出典と加工した事を書き、国が作ったように見せないようにします。', ['日本','クレジット不要'], 'https://www.digital.go.jp/policies/servicedesign/designsystem/Illustration_Icons', '町内会の手続きページに、デジタル庁のアイコンを使って「申請・相談・支払い」の3つの入口を作って。役所のサイトとまちがえられないように、団体名を一番上に大きく出して。', ['デジタル庁：イラストレーション・アイコン素材利用規約', 'https://www.digital.go.jp/policies/servicedesign/designsystem/Illustration_Icons/terms_of_use']),
]);
NX.add('icon', { title:'絵文字の絵', note:'スマホの絵文字は、機種で見た目が変わります。どの画面でも同じ絵にしたい時に使います。', layout:'rows', items:[
  R('OpenMoji', 'openmoji.org', '線の太さがそろった、オープンな絵文字です。<b>CC BY-SA 4.0</b>なので、仕事でも使えますが、クレジットが要ります。絵を直して公開する時は、直した絵も同じ条件で公開します。', ['CC BY-SA 4.0','要クレジット'], 'https://openmoji.org/', '天気の5つの状態を、OpenMoji の SVG で表示して。機種の絵文字は使わない。ページの下に、OpenMoji の公式の書き方どおりにクレジットを書き、絵は加工しないで使って。', ['OpenMoji：FAQ（英語）', 'https://openmoji.org/faq/']),
  R('Noto Emoji', 'github.com/googlefonts', 'Google の絵文字です。フォントは<b>SIL Open Font License 1.1</b>、道具と多くの画像は Apache License 2.0 で公開されています。Google Fonts から、色つきの物と1色の物を読み込めます。', ['OFL','Apache 2.0'], 'https://github.com/googlefonts/noto-emoji', 'このサイトの絵文字を、どの機種でも同じ見た目にしたい。Google Fonts の Noto Color Emoji を、絵文字の文字だけに当てて。使う絵文字は10個なので、text= で読み込む文字をしぼって軽くして。', ['noto-emoji の README（英語）', 'https://github.com/googlefonts/noto-emoji']),
  R('Fluent UI Emoji', 'github.com/microsoft', 'Microsoft の絵文字の絵です。立体の絵・平らな絵・線だけの絵など、同じ絵文字に<b>いくつかの描き方</b>があります。<b>MIT ライセンス</b>です。配る時は、ライセンスの文を残します。', ['MIT','SVG・PNG'], 'https://github.com/microsoft/fluentui-emoji', '習慣を記録するアプリの、達成のしるしに使う絵文字の絵を5つ選んで。Fluent UI Emoji の平らな描き方だけでそろえ、LICENSE の文を licenses フォルダに入れて。', ['fluentui-emoji（英語）', 'https://github.com/microsoft/fluentui-emoji']),
] });

/* ================= フォント ================= */
NX.into('font', 'もっと探す', [
  R('IPAex フォント', 'moji.or.jp', '文字情報技術促進協議会が配る、日本語の明朝とゴシックです。<b>IPAフォントライセンス</b>で、印刷物やデジタルの作品に、仕事でも使えます。フォントを直して配る時は、元のフォントに戻せる方法も付けるなど、細かい条件があります。', ['日本語','書類・PDF向き'], 'https://moji.or.jp/ipafont/', 'Python で日本語の PDF を作ると文字が四角になる。IPAex ゴシックを読み込んで、見出しと本文を日本語で出すコードに直して。フォントのファイルの置き場所と、一緒に置くライセンスの文書も教えて。', ['IPAフォントライセンス v1.0', 'https://moji.or.jp/ipafont/license/']),
  R('M PLUS（M+ FONTS）', 'mplusfonts.github.io', 'すっきりした形の、日本語のゴシックです。太さを細かく選べる物と、コード用の等幅があります。<b>SIL Open Font License</b>なので、仕事でも、作品にうめこんでも使えます。', ['日本語','OFL','太さが多い'], 'https://mplusfonts.github.io/', '管理画面の書体を M PLUS にして。見出しは太さ 700、本文は 400、数字の列は桁がそろう等幅の種類を使う。読み込む太さは2つまでにして、表示が遅くならないようにして。', ['M+ FONTS（日本語・英語）', 'https://mplusfonts.github.io/']),
]);

/* ================= 動画・音 ================= */
NX.into('video', 'もっと探す', [
  R('NHKクリエイティブ・ライブラリー', 'nhk.or.jp', 'NHKの番組などから切り出した、自然・動物・町の映像と音です。使った作品をブログや動画サイトに出せます。<b>売る事、公開してお金を受け取る事、宣伝や政治の活動に使う事は禁止</b>です。学校の課題や趣味の作品に向きます。', ['日本','非営利だけ'], 'https://www.nhk.or.jp/archives/creative/', '学校の発表で流す、海の生き物の60秒の動画の構成を考えて。場面を6つに分け、それぞれに探す映像の言葉を書いて。非営利の素材を使うので、公開する時に守る事も最後に3つ書いて。', ['NHKクリエイティブ・ライブラリー：利用規約', 'https://www.nhk.or.jp/archives/creative/rule.html']),
  R('ESO（ヨーロッパ南天天文台）の画像と映像', 'eso.org', '星雲・銀河・望遠鏡の写真と動画です。<b>CC BY 4.0</b>で、仕事でも使えます。クレジットは、書かれている言葉を変えずに、見える所に出します。人が写った画像は、仕事には使えません。', ['CC BY 4.0','宇宙','要クレジット'], 'https://www.eso.org/public/images/', '天文クラブの紹介ページの背景に、ESO の銀河の写真を1枚使って。クレジットは写真のページの文をそのまま写し、右下に読める大きさで置く。文字の後ろには暗い面を入れて、読みやすくして。', ['ESO：Usage of ESO Images, Videos（英語）', 'https://www.eso.org/public/outreach/copyright/']),
  R('Blender Studio の公開作品', 'studio.blender.org', 'Blender の制作チームが作った短編アニメです。特に書かれていなければ、映像・絵・3Dデータは<b>CC BY 4.0</b>です。動画の再生画面や、字幕の動きを試す時の見本に使えます。全部を見るには会員になります。', ['CC BY 4.0','アニメ'], 'https://studio.blender.org/films/', '動画プレーヤーの見本に、Blender Studio の公開作品を1本入れて。自動では再生せず、字幕と音量のボタンを付ける。説明文に作品名・制作者・CC BY 4.0 へのリンクを書いて。', ['Blender Studio：Terms and Conditions（英語）', 'https://studio.blender.org/terms-and-conditions/']),
]);
NX.into('audio', '日本の音素材', [
  R('ポケットサウンド', 'pocket-se.info', '効果音と BGM の素材です。仕事でも、加工しても、無料で使えます。条件は<b>作品にクレジットを書くか、サイトへリンクする事</b>です。書けない時は、有料の使い方があります。', ['日本','要クレジット'], 'https://pocket-se.info/', 'クイズアプリの「正解・不正解・時間切れ」に付ける効果音の、さがす言葉を3つずつ出して。音は1秒以内、大きさをそろえる。設定画面に「使った素材」の欄を作り、ポケットサウンドの名前とリンクを入れて。', ['ポケットサウンド：ご利用規約', 'https://pocket-se.info/rules/']),
]);
NX.into('audio', '海外の音素材', [
  R('ZapSplat', 'zapsplat.com', '数の多い効果音と音楽のサイトです。無料の会員は<b>MP3 だけ</b>で、使った作品に「ZapSplat」のクレジットが要ります。仕事でも使えます。登録が要り、ダウンロードの数にも決まりがあります。', ['要登録','要クレジット'], 'https://www.zapsplat.com/', 'ゲームの足音を、床の種類（木・草・砂）で切りかえたい。ZapSplat でさがす英語の言葉を出し、同じ音が続いて聞こえないように、3種類をでたらめに鳴らすコードを書いて。クレジット画面も作って。', ['ZapSplat：Standard License（英語）', 'https://www.zapsplat.com/license-type/standard-license/']),
  R('Sonniss GameAudioGDC', 'sonniss.com', 'ゲーム開発者の催しに合わせて配られる、プロの効果音の詰め合わせです。クレジットなしで、仕事の作品に何度でも使えます。<b>音だけを人に渡す事と、AIの学習に使う事は禁止</b>です。まとめて配るので、ファイルは大きめです。', ['クレジット不要','AIの学習は禁止'], 'https://sonniss.com/gameaudiogdc', '大量の効果音のフォルダから、使う音だけを選んで整理したい。ファイル名を「種類_内容_番号」にそろえ、元の名前との対応表を CSV で残すスクリプトを書いて。元のファイルは消さず、コピーで作業して。', ['Sonniss：GDC Bundle License（英語）', 'https://sonniss.com/gdc-bundle-license/']),
  R('Incompetech', 'incompetech.com', '1人の作曲家が公開している、場面ごとに探せる BGM です。<b>クレジットを書けば無料</b>（クリエイティブ・コモンズ）で、曲を選ぶと書く文が自動で作られます。書けない時は、有料のライセンスを選べます。', ['BGM','要クレジット'], 'https://incompetech.com/music/royalty-free/music.html', '3分の紹介動画に付ける BGM を選びたい。動画の流れ（静かな始まり → 盛り上がり → 落ち着く）に合う、雰囲気とテンポの条件を英語で書いて。概要欄に貼る曲のクレジットの置き場所も教えて。', ['Incompetech：Licenses（英語）', 'https://incompetech.com/music/royalty-free/licenses/']),
]);

/* ================= 3D ================= */
NX.into('3d', '3D素材', [
  R('ambientCG', 'ambientcg.com', '木・石・布・金属などの、表面の素材（PBRテクスチャ）がそろっています。<b>CC0</b>なので、仕事でも、クレジットなしで使えます。色・でこぼこ・ざらつきの画像が、1組になっています。', ['CC0','テクスチャ'], 'https://ambientcg.com/', 'Three.js の床に、ambientCG の木の板の素材を貼って。色・法線・粗さの3枚を使い、4回くり返して並べる。画像は1024px の JPG にして、スマホでも重くならないようにして。', ['ambientCG：License（英語）', 'https://docs.ambientcg.com/license/']),
  R('glTF Sample Assets', 'github.com/KhronosGroup', '3Dの形式 glTF を決めている団体の、見本のモデル集です。自分の表示プログラムが<b>正しく動くかを確かめる</b>のに向きます。条件はモデルごとにちがい、それぞれのフォルダに書いてあります。', ['glTF','モデルごとに確認'], 'https://github.com/KhronosGroup/glTF-Sample-Assets', '自作の 3D ビューアの確認用に、glTF Sample Assets から「動き・透明・金属」を試せるモデルを1つずつ選んで。フォルダの README からライセンスと作者を抜き出し、確認の手順を表にして。', ['glTF Sample Assets の README（英語）', 'https://github.com/KhronosGroup/glTF-Sample-Assets']),
  R('NASA 3D Resources', 'github.com/nasa', '探査機・人工衛星・月や小惑星の地形などの3Dモデルです。<b>無料で、著作権なし</b>と書かれています。NASA のロゴは別の決まりで守られ、NASA がすすめている商品のように見せる事もできません。', ['宇宙','ロゴは別'], 'https://github.com/nasa/NASA-3D-Resources', 'NASA 3D Resources の探査機のモデルを、GLB に変えて Web で回して見せたい。面の数を減らす手順と、スマホで 3MB 以下にする設定を教えて。NASA のロゴは画面に出さない。', ['NASA 3D Resources の README（英語）', 'https://github.com/nasa/NASA-3D-Resources'], ['NASA：Images and Media Usage Guidelines（英語）', 'https://www.nasa.gov/nasa-brand-center/images-and-media/']),
]);

/* ================= 配色・模様 ================= */
NX.into('tool', 'モックアップ・配色・見せ方のツール', [
  R('Hero Patterns', 'heropatterns.com', 'くり返して並べる SVG の模様を、色と濃さを変えて CSS で写せます。<b>CC BY 4.0</b>なので、クレジットを書いて使います。薄くして見出しの後ろに置くと、画像なしで質感が出ます。', ['SVG','CC BY 4.0','要クレジット'], 'https://heropatterns.com/', '見出しの背景に、くり返しの SVG の模様を濃さ 6% で入れて。文字の後ろは無地に近づけ、暗い表示では模様の色だけを変える。使った模様のクレジットを、フッターに1行で書いて。', ['Hero Patterns（英語）', 'https://heropatterns.com/']),
  R('Open Color', 'yeun.github.io/open-color', '画面の部品に使いやすい色を、13の色 × 10段階の明るさで並べた表です。<b>MIT ライセンス</b>です。「blue 6」のように番号で話せるので、AIへの色の頼み方がはっきりします。', ['MIT','色の表'], 'https://yeun.github.io/open-color/', 'このアプリの色を Open Color にそろえて。主役の色は teal、注意は red、文字と線は gray を使う。段階の使い分け（背景 0〜1、線 3、文字 8〜9）を CSS の変数にして、文字のコントラスト比が 4.5:1 以上か確かめて。', ['open-color（英語）', 'https://github.com/yeun/open-color']),
  R('Radix Colors', 'radix-ui.com/colors', '12段階の色の組です。<b>段階ごとに使い道</b>（背景・線・文字など）が決まっていて、明るい表示と暗い表示が対になっています。<b>MIT ライセンス</b>です。配色に自信が無い時の土台になります。', ['MIT','暗い表示つき'], 'https://www.radix-ui.com/colors', 'Radix Colors の slate と indigo で、明るい表示と暗い表示の両方を作って。背景は1〜2、部品の面は3〜5、線は6〜8、文字は11〜12 を使う。色は CSS の変数にまとめ、直に書かない。', ['radix-ui/colors（英語）', 'https://github.com/radix-ui/colors']),
]);

/* ================= 地図・公共データ ================= */
NX.add('tool', { title:'地図と公共データ', note:'地図の形や、国の数字の元になるデータです。プログラムから呼び出す方法は、<a href="free-api.html#map">無料API辞典</a>にまとまっています。', layout:'rows', items:[
  { name:'公共データ利用規約（PDL1.0）', en:'Public Data License', tags:['決まり','最重要'], url:'https://www.digital.go.jp/resources/open_data/public_data_license_v1.0',
    desc:'国のサイトの多くが使っている、共通の決まりです。<b>出典を書けば、仕事でも、加工しても使えます</b>。加工した時は、その事も書きます。国が作ったように見せる事はできません。人の写真や他社の図など、別の権利がある物は対象外なので、ページの注意書きも見ます。',
    prompt:'このデータの配布ページに「公共データ利用規約（第1.0版）」と書いてある。仕事のサイトでグラフにして出す時に、書く事・してはいけない事・対象外になりそうな物を、規約の本文を読んで表にして。', source:[['デジタル庁：公共データ利用規約（第1.0版）', 'https://www.digital.go.jp/resources/open_data/public_data_license_v1.0'], ['国土地理院コンテンツ利用規約', 'https://www.gsi.go.jp/kikakuchousei/kikakuchousei40182.html']], checked:DAY },
  R('国土数値情報', 'nlftp.mlit.go.jp', '市区町村の境目・駅・川・土地の使われ方などを、地図に重ねられる形で配っています。<b>公共データ利用規約</b>で使えます。データごとに注意書きがあるので、ダウンロードのページも読みます。', ['日本','出典を書く'], 'https://nlftp.mlit.go.jp/ksj/', '国土数値情報の行政区域データ（1つの県）を GeoJSON にして、Web の地図に市区町村の境目を重ねて。ファイルは 1MB 以下に軽くし、出典と「加工して作成」を地図の右下に書いて。', ['国土数値情報：利用規約', 'https://nlftp.mlit.go.jp/ksj/other/agreement.html']),
  R('PLATEAU（3D都市モデル）', 'mlit.go.jp/plateau', '国土交通省が進める、日本の町の立体のデータです。建物の高さや使い道の情報も持っています。サイトの内容は<b>公共データ利用規約</b>で、CC BY 4.0 に従う使い方もできます。', ['日本','3D','出典を書く'], 'https://www.mlit.go.jp/plateau/', 'PLATEAU の建物のデータを、ブラウザで立体の地図にして見せたい。1つの駅のまわり 500m だけを使い、建物の高さで色を分ける。使う道具の候補と、データの大きさの見込み、出典の書き方も教えて。', ['PLATEAU：サイトポリシー', 'https://www.mlit.go.jp/plateau/site-policy/']),
  R('e-Gov データポータル', 'data.e-gov.go.jp', '国の役所が公開しているデータを、まとめてさがせる入口です。サイトは<b>公共データ利用規約</b>ですが、データごとに別の条件が付く事があります。形式（CSV・Excel・PDF）でしぼると、使える物が早く見つかります。', ['日本','さがす入口'], 'https://data.e-gov.go.jp/', '「公園」に関する国のデータを e-Gov データポータルでさがしたい。検索語を5つ出し、見つけたデータごとに、形式・更新日・利用条件を見る場所を教えて。CSV の物を先に並べて。', ['e-Govデータポータル：利用規約', 'https://data.e-gov.go.jp/info/terms']),
  R('Natural Earth', 'naturalearthdata.com', '世界の国境・海岸線・川・都市の、地図の形のデータです。<b>パブリックドメイン</b>で、仕事でも、クレジットなしで使えます。細かさが3段階あり、世界全体を見せる図なら一番粗い物で足ります。', ['世界地図','クレジット不要'], 'https://www.naturalearthdata.com/', '世界地図に、訪れた国だけ色を付けるページを作って。形は Natural Earth の 1:110m を使い、SVG で描く。国名は日本語、色だけに頼らず、一覧の文字でも分かるようにして。', ['Natural Earth：Terms of Use（英語）', 'https://www.naturalearthdata.com/about/terms-of-use/']),
  R('OpenFreeMap', 'openfreemap.org', '自分のサイトに出す地図を、<b>登録も鍵もなし</b>で読み込めます。仕事でも使えます。クレジットの表示が必要で、MapLibre という部品を使うと自動で付きます。寄付で動いていて、保証はありません。', ['登録不要','要クレジット'], 'https://openfreemap.org/', 'お店の案内ページに、OpenFreeMap と MapLibre で地図を1つ出して。目印を1つ置き、右下のクレジットは消さない。地図が読み込めない時は、住所の文字と道順の説明が見えるようにして。', ['OpenFreeMap（英語）', 'https://openfreemap.org/'], ['OpenFreeMap：Terms of Service（英語）', 'https://openfreemap.org/tos/']),
] });

/* ================= 表・文章のデータ ================= */
NX.add('tool', { title:'AIに頼む時に使える、表と文章のデータ', note:'グラフ・検索・入力フォームを作る時の材料です。本物の個人情報の代わりに使えます。', layout:'rows', items:[
  R('郵便番号データ', '日本郵便', '全国の郵便番号と住所の表を、CSV で配っています。日本郵便は<b>著作権を主張せず、自由に配布してよい</b>と書いています。住所の自動入力を、外のサービスに頼らずに作れます。毎月変わるので、更新の方法も決めます。', ['日本','CSV','自由に配れる'], 'https://www.post.japanpost.jp/service/search/zipcode/download/', '日本郵便の郵便番号データ（CSV）を使って、郵便番号から住所を入れるフォームを作って。1つの番号に町が2つ以上ある時は選べるようにする。毎月の更新の手順と、文字コードの確かめ方も書いて。', ['日本郵便：郵便番号データの説明', 'https://www.post.japanpost.jp/service/search/zipcode/download/readme.html']),
  R('国民の祝日の CSV', '内閣府', '1955年から翌年までの、国民の祝日と休日の表です。元になる役所の表なので、<b>カレンダーの正しさを確かめる</b>のに使えます。内閣府のサイトは公共データ利用規約です。すぐ呼び出せる形がよければ、<a href="free-api.html#japan">無料API辞典</a>の祝日 API もあります。', ['日本','CSV','出典を書く'], 'https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html', '内閣府の祝日の CSV を読み、カレンダーの祝日に名前と印を付けて。文字コードが UTF-8 でない場合にも読めるようにする。来年の分がまだ無い時は、「未発表」と出して。', ['内閣府：「国民の祝日」について', 'https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html'], ['内閣府ホームページ利用規約', 'https://www.cao.go.jp/notice/rule.html']),
  R('青空文庫', 'aozora.gr.jp', '著作権が切れた日本語の作品を読める図書館です。<b>著作権の切れた作品のファイル</b>は、有料・無料を問わず、自由に写して配れます。作者の権利が残る作品も少しあり、そちらは作品ごとの条件に従います。', ['日本語の文章','作品ごとに確認'], 'https://www.aozora.gr.jp/', '青空文庫の短編を、縦書きで読めるページにして。ルビの記号を HTML の ruby に変え、文字の大きさを3段階で選べるようにする。作品名・作者・底本・入力した人の情報は、最後に残して。', ['青空文庫：収録ファイルの取り扱い規準', 'https://www.aozora.gr.jp/guide/kijyunn.html']),
  R('Our World in Data', 'ourworldindata.org', '人口・健康・エネルギーなど、世界の変化をグラフと表で見られます。サイトの図と文は<b>CC BY</b>です。データの多くは国連などの別の団体の物で、<b>元の団体の条件</b>に従います。グラフの下の出典の欄を見ます。', ['CC BY','元の出典も確認'], 'https://ourworldindata.org/', 'Our World in Data の平均寿命の CSV から、日本と、世界の平均を比べる折れ線グラフを作って。出典の欄を読み、元のデータの提供元と条件も図の下に書く。縦の軸を途中から始める時は、その事を書いて。', ['Our World in Data：FAQs（英語）', 'https://ourworldindata.org/faqs']),
  R('UCI Machine Learning Repository', 'archive.ics.uci.edu', '機械学習の練習に使われてきた、表のデータ集です。花の大きさ・ワインの成分など、小さくて分かりやすい物があります。<b>ライセンスは、データのページごと</b>に書いてあります（例：アヤメのデータは CC BY 4.0）。', ['機械学習','データごとに確認'], 'https://archive.ics.uci.edu/', 'UCI のアヤメのデータで、花の種類を当てる練習をしたい。scikit-learn で、学習用と確認用に分けて、正解率と、まちがえた例を表で出して。1行ずつ、何をしているかの説明も付けて。', ['UCI：Iris（英語）', 'https://archive.ics.uci.edu/dataset/53/iris']),
  R('ペンギンの測定データ', 'palmerpenguins', '南極の3種類のペンギンの、くちばし・つばさ・体重を測った表です。<b>CC0</b>で使えます。数と種類が混ざり、空の欄も少しあるので、グラフや集計の練習にちょうどよい大きさです。', ['CC0','練習向き'], 'https://allisonhorst.github.io/palmerpenguins/', 'palmerpenguins の表を使って、つばさの長さと体重の散布図を、種類ごとに形と色を変えて描いて。空の欄が何行あるかを先に教え、消すか残すかを私に聞いてから進めて。', ['palmerpenguins（英語）', 'https://allisonhorst.github.io/palmerpenguins/']),
  R('JMdict（日本語と英語の辞書データ）', 'edrdg.org', '日本語の見出し・読み・英語の意味をまとめた、大きな辞書のデータです。<b>CC BY-SA 4.0</b>なので、仕事でも使えますが、出典を書き、直したデータも同じ条件で公開します。単語帳や、読みがなの確認に使えます。', ['CC BY-SA 4.0','要クレジット'], 'https://www.edrdg.org/jmdict/j_jmdict.html', '英単語を入れると日本語の候補が出る、小さな辞書アプリを作って。データは JMdict から、よく使う3000語だけを取り出す。画面の下に、EDRDG の決まりどおりの出典を必ず出して。', ['EDRDG：General Dictionary Licence Statement（英語）', 'https://www.edrdg.org/edrdg/licence.html']),
  R('KanjiVG（漢字の筆順データ）', 'kanjivg.tagaini.net', '漢字を1画ずつの線に分けた、SVG のデータです。書き順の動きや、なぞり書きの練習を作れます。<b>CC BY-SA 3.0</b>なので、出典を書き、直したデータは同じ条件で公開します。', ['CC BY-SA 3.0','SVG','要クレジット'], 'https://kanjivg.tagaini.net/', '漢字を1字選ぶと、書き順を1画ずつ見せるページを KanjiVG で作って。「前の画・次の画」のボタンを付け、動きを減らす設定では番号つきの1枚で見せる。出典とライセンスを下に書いて。', ['KanjiVG（英語）', 'https://kanjivg.tagaini.net/']),
  R('Faker（偽データを作る部品）', 'fakerjs.dev', '名前・住所・日付・文章などの<b>作り物のデータ</b>を、好きな数だけ作れる JavaScript の部品です。日本語の名前も出せます。<b>MIT ライセンス</b>です。「種」の数を決めると、毎回同じデータになり、テストで比べやすくなります。', ['MIT','開発者向け'], 'https://fakerjs.dev/', '会員の一覧画面を試すために、Faker で日本語の偽データを50人分作って。種の数を固定して毎回同じ結果にし、メールは example.com だけにする。本物の人のデータは使わず、開発用の時だけ動くようにして。', ['Faker：Getting Started（英語）', 'https://fakerjs.dev/guide/']),
] });
})();

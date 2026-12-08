/* チーム開発・プロジェクト管理辞典 — A: はじめ方と役割 / 仕事を書く / 見積もりと予定 / 優先順位 / 流れを見る */
(function(){
const { $, $$, esc, seg } = KIT;
const M = TWC;
const S = (title, items, note) => ({ title, note, layout:'rows', items });
const C = (title, items, note, lg) => ({ title, note, layout:lg ? 'cards lg' : 'cards', items });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
const opts = (a, v) => a.map(x => { const [k, t] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(t)}</option>`; }).join('');
const bars = (list, total, u) => list.map(x => `<div class="r"><span title="${esc(x.n)}">${esc(x.n)}</span><div class="tk"><i class="${x.k || ''}" style="left:${(x.s || 0) / total * 100}%;width:${x.w / total * 100}%"></i></div><em>${x.t !== undefined ? x.t : x.w + u}</em></div>`).join('');
const ctl = (a) => a.map(([k, n, min, max, v, step]) => `<b>${n}</b><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step || 1}" value="${v}" aria-label="${n}"><em></em>`).join('');
// スライダーの値を読む。u:{k:単位}
const vals = (el, u) => { const o = {}; $$(el, 'input[type=range]').forEach(i => { o[i.dataset.k] = +i.value; i.nextElementSibling.textContent = i.value + (u[i.dataset.k] || ''); }); return o; };
window.TWX = { S, C, T, verdict, opts, bars, ctl, vals };

/* ================= 1. はじめ方と役割 ================= */
const WHO = ['さくら', 'はる', 'なお'];
const RT = [['何を作るか決める', ['A', 'C', 'C']], ['画面を作る', ['', 'AR', 'C']], ['データの部分を作る', ['', 'C', 'R']], ['公開する', ['A', 'A', 'R']], ['問い合わせに答える', ['', '', '']]];
const AG = [['連絡に返す時間', ['その日のうち', '1営業日以内', '2営業日以内']], ['レビューを始める時間', ['半日以内', '1営業日以内', '2営業日以内']], ['main に入れる条件', ['1人の承認＋自動テスト', '自動テストだけ', '2人の承認＋自動テスト']], ['困ったときの合図', ['30分詰まったら聞く', '1時間詰まったら聞く', '半日詰まったら聞く']], ['決めたことの置き場所', ['docs/decisions フォルダ', 'Issue', '共有ノート']], ['秘密の情報', ['パスワード管理で共有・コードに書かない', '管理者だけが持つ']]];
TABS.push({ id:'start', label:'はじめ方と役割', icon:'🤝',
  intro:'2人以上で作ると、<b>書く速さより「そろえる手間」</b>が効いてきます。最初に決めるのは、誰が決めるか、何を約束するか、どこに書くか。1人とAIだけで進める場合も、<b>AIを「もう1人のメンバー」と考えると</b>同じ考え方が使えます。1人での開発の進め方は <a href="ai-workflow.html">AI開発の進め方</a>、Git の操作は <a href="git-terminal.html">Git・ターミナル辞典</a> へ。',
  sections:[
    C('触って理解する', [
      { name:'人数と、連絡の線の数', en:'Communication paths', h:390, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="tw-ctl">' + ctl([['n', '人数', 2, 14, 4]]) + '</div><svg class="tw-svg" viewBox="-110 -110 220 220" role="img" aria-label="人と連絡の線の図"></svg><div class="kt-verdict nt"></div></div>',
        init:(el) => { const draw = () => { const { n } = vals(el, { n:'人' }), P = Array.from({ length:n }, (_, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2; return [Math.cos(a) * 88, Math.sin(a) * 88]; }); let h = ''; P.forEach((p, i) => P.slice(i + 1).forEach(q => { h += `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="var(--accent)" stroke-opacity=".5"/>`; })); $(el, 'svg').innerHTML = h + P.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="9" fill="var(--surface)" stroke="var(--accent)" stroke-width="2.5"/>`).join(''); const k = M.paths(n); verdict($(el, '.nt'), k > 30 ? 'bad' : k > 12 ? 'warn' : 'ok', `${n}人なら、連絡の線は <b>${k}本</b>。` + (k > 30 ? '全員で話すより、担当ごとに分けて「窓口」を決めます。' : k > 12 ? '全員の会議を増やすより、書いて残す方が楽になります。' : '口頭でもそろえやすい人数です。')); }; $(el, 'input').oninput = draw; draw(); },
        desc:'線の数は「人数 ×（人数 − 1）÷ 2」。<b>人が2倍になると、線は4倍ほど</b>になります。色の区切りは目安です。',
        prompt:'このチームは8人です。全員で話し合う場面を減らせるように、作業の分け方と、それぞれの窓口、書いて残すべきことを提案して。' },
      { name:'役割表の穴を見つける', en:'RACI check', h:500, wide:true, tags:['体験','診断'],
        demo:'<div class="kt"><div class="tw-scroll kt-grow"><table class="tw-tbl"></table></div><div class="tw-list ls" style="flex:none"></div></div>',
        init:(el) => { const d = RT.map(r => [r[0], [...r[1]]]), tb = $(el, '.tw-tbl'); tb.innerHTML = `<tr><th>仕事</th>${WHO.map(w => `<th>${w}</th>`).join('')}</tr>` + d.map((r, i) => `<tr data-r="${i}"><td>${r[0]}</td>${r[1].map((v, j) => `<td><select aria-label="${r[0]}の${WHO[j]}" data-j="${j}">${opts([['', '—'], ['R', 'R 実行'], ['A', 'A 決定'], ['AR', 'A＋R'], ['C', 'C 相談'], ['I', 'I 報告']], v)}</select></td>`).join('')}</tr>`).join('');
          const draw = () => { const out = []; $$(tb, 'tr[data-r]').forEach(tr => { const i = +tr.dataset.r, p = M.raci($$(tr, 'select').map(s => s.value)); tr.className = p.length ? 'ng' : 'ok'; p.forEach(x => out.push(`<div class="ng"><b>${d[i][0]}</b>：${x}</div>`)); }); $(el, '.ls').innerHTML = out.join('') || '<div class="ok">どの仕事にも、決める人が1人、動く人が1人以上います。</div>'; }; $$(tb, 'select').forEach(s => s.onchange = draw); draw(); },
        desc:'R＝手を動かす、A＝最後に決めて責任を持つ、C＝先に相談する、I＝あとで知らせる。<b>A は1つの仕事に1人だけ</b>。小さなチームなら、A と R が同じ人でかまいません。',
        prompt:'次の仕事の一覧から役割表（RACI）を作って。A は必ず1人、R は1人以上にし、誰にも割り当てられていない仕事と、1人に集まりすぎている仕事を指摘して。仕事：（ここに書く）。メンバー：（ここに書く）。' },
      { name:'チームの約束を作る', en:'Working agreement', h:470, wide:true, tags:['そのまま使える'],
        demo:'<div class="kt"><div class="tw-ctl"></div><div class="tw-code out kt-grow"></div><div class="kt-row"><button type="button" class="kt-btn pri sm cp">コピー</button></div></div>',
        init:(el) => { $(el, '.tw-ctl').innerHTML = AG.map((a, i) => `<b>${a[0]}</b><select data-i="${i}" aria-label="${a[0]}">${opts(a[1])}</select>`).join(''); const draw = () => { $(el, '.out').textContent = '# チームの約束\n\n' + AG.map((a, i) => `- ${a[0]}：${$(el, `[data-i="${i}"]`).value}`).join('\n') + '\n- この約束は、ふりかえりのたびに見直す'; }; $$(el, 'select').forEach(s => s.onchange = draw); draw(); $(el, '.cp').onclick = () => VD.copyText($(el, '.out').textContent); },
        desc:'最初に10分で決めて、リポジトリに置きます。<b>守れなかった約束は、責めずに変えます</b>。',
        prompt:'この「チームの約束」を読んで、あいまいで人によって解釈が変わる所を3つ挙げ、具体的な言い方に直して。3人の学生チームで、週に合わせて10時間ほど使えるという条件です。' },
    ]),
    S('役割の言葉', [
      T('プロダクトオーナー', 'Product Owner', '<b>何を先に作るか</b>を決める人。スクラムでは1人が担います。みんなで決めようとすると、決まらないことが増えます。', null, ['スクラム']),
      T('スクラムマスター', 'Scrum Master', '進め方がうまく回るように助ける人。<b>上司や進行係ではありません</b>。', null, ['スクラム']),
      T('開発者', 'Developers', '実際に作る人たち。スクラムでは、デザインやテストをする人も含みます。', null, ['スクラム']),
      T('テックリード', 'Tech lead', '技術の方針を決め、迷いを減らす人。<b>全部を自分で書く人ではありません</b>。', null, ['役割']),
      T('レビュアー', 'Reviewer', '変更を読んで、合格かどうかを判断する人。書いた本人とは別の人にします。', null, ['役割']),
      T('担当者と決める人を分ける', 'DRI', '1つの物事に、<b>最後まで見届ける人を1人</b>決めます（DRI と呼ぶ会社もあります）。手伝う人は何人でもかまいません。', 'この作業一覧の1件ごとに、最後まで見届ける人を1人ずつ割り当てて。1人に偏る場合は、分け直す案も出して。', ['役割']),
      T('README に「始め方」', 'Onboarding', '新しい人が<b>30分で動かせる</b>手順を README に書きます。つまずいた所は、つまずいた本人が書き足します。', 'このリポジトリを初めて開く人が、30分以内に手元で動かせるように README の「始め方」を書いて。必要なもの、手順、よくあるつまずき、聞く相手を入れて。', ['引き継ぎ']),
    ]),
  ] });

/* ================= 2. 仕事を書く ================= */
const CHK = [['だれが困っているか', /(が|は).*(困|でき(ない|ず)|わからない|分からない|ほしい|欲しい|したい)|利用者|ユーザー|お客|会員|店/], ['いまどうなっているか', /いま|今は|現在|現状|実際|なってしまう|消える|出る|表示され|エラー/], ['どうなってほしいか', /ようにする|ほしい|欲しい|期待|べき|できるようにする|表示する|なる/], ['終わったと言える条件', /完了|条件|確認|合格|テスト|- \[ \]/], ['やらないこと', /やらない|対象外|含めない|しない/]];
const ISS = [['よくある一言', '検索がおかしいので直す'], ['少し詳しい', '検索でエラーが出る。直してほしい。\n会員が困っている。'], ['十分な書き方', '会員が、ひらがなで商品を探せずに困っている。\n現状：「ぱん」で検索すると0件と表示される。\n「パン」の商品も表示されるようにする。\n完了の条件：ぱん・パン・ﾊﾟﾝ の3つで同じ結果。テストを足す。\nやらないこと：漢字の読みでの検索。']];
TABS.push({ id:'issue', label:'仕事を書く', icon:'📝',
  intro:'チームで仕事を分けるときの単位が <b>Issue（イシュー）</b>です。よい Issue は、<b>ほかの人やAIが、質問せずに始められます</b>。大きな仕事の分け方（縦に切る・横に切る）は <a href="ai-workflow.html#tasks">AI開発の進め方「作業を分けて進める」</a> に見本があります。',
  sections:[
    C('触って理解する', [
      { name:'その Issue は、始められる？', en:'Issue check', h:430, wide:true, tags:['体験','診断'],
        demo:'<div class="kt"><div class="kt-row a"></div><textarea class="tw-in" style="height:112px;resize:none;line-height:1.6" aria-label="Issue の本文"></textarea><div class="tw-list ls kt-grow"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const t = $(el, 'textarea'); const draw = () => { const r = CHK.map(([n, re]) => [n, re.test(t.value)]), k = r.filter(x => x[1]).length; $(el, '.ls').innerHTML = r.map(([n, o]) => `<div class="${o ? 'ok' : 'ng'}">${o ? '✓' : '—'} ${n}</div>`).join(''); verdict($(el, '.nt'), k === 5 ? 'ok' : k >= 3 ? 'warn' : 'bad', `<b>${k} / 5</b>　` + (k === 5 ? 'ほかの人でも始められそうです。' : 'ない所は、始める人が想像で埋めることになります。')); }; t.oninput = draw; $(el, '.a').append(seg(ISS.map(x => x[0]), i => { t.value = ISS[i][1]; draw(); }).el); },
        desc:'書きかえて試せます。判定は<b>言葉の有無だけを見る簡単なもの</b>で、内容の良しあしまでは分かりません。',
        prompt:'次の一言から、GitHub の Issue を書いて。「だれが困っているか・いまの状態・どうなってほしいか・終わったと言える条件（チェックリスト）・やらないこと」の5つを入れ、分からない所は想像で埋めずに質問として最後に並べて。一言：（ここに書く）' },
      { name:'不具合の報告を組み立てる', en:'Bug report', h:500, wide:true, tags:['そのまま使える'],
        demo:'<div class="kt"><div class="tw-ctl"><b>何をした</b><input type="text" data-k="do" value="商品を3つ入れて「購入」を押した" aria-label="何をした"><b>期待</b><input type="text" data-k="ex" value="確認画面が出る" aria-label="期待"><b>実際</b><input type="text" data-k="ac" value="真っ白な画面になる" aria-label="実際"><b>環境</b><input type="text" data-k="env" value="iPhone・Safari" aria-label="環境"><b>回数</b><select data-k="fq" aria-label="回数">' + opts(['毎回', 'ときどき', '1回だけ']) + '</select></div><div class="tw-code out kt-grow"></div><div class="kt-row"><button type="button" class="kt-btn pri sm cp">コピー</button></div></div>',
        init:(el) => { const g = (k) => $(el, `[data-k=${k}]`).value || '（未記入）'; const draw = () => { $(el, '.out').textContent = `## 起きたこと\n${g('ac')}\n\n## 期待したこと\n${g('ex')}\n\n## 再現する手順\n1. ${g('do')}\n\n## 環境\n${g('env')}／起きる回数：${g('fq')}\n\n## 画面・エラーの文\n（ここに貼る。名前やメールなどは消す）`; }; $$(el, 'input, select').forEach(i => i.oninput = draw); draw(); $(el, '.cp').onclick = () => VD.copyText($(el, '.out').textContent); },
        desc:'<b>「再現する手順」があると、直す時間が大きく減ります</b>。画面の写真には、個人の情報が写っていないか確かめます。エラー文の読み方は <a href="errors.html">エラー解決辞典</a> へ。',
        prompt:'次の報告から、再現する手順を1つずつ書き出して。足りない情報は質問にして。分かっていないことを、分かったように書かないで。報告：（ここに貼る）' },
    ]),
    { title:'GitHub で仕事を整理する道具', table:{ head:['道具', '何をするか', '使いどころ'], rows:[
      ['Issue', '仕事・不具合・相談を1件ずつ書く', 'すべての始まり'],
      ['ラベル', '種類や場所の印を付ける', '「不具合」「画面」「初心者向け」など5〜8個'],
      ['マイルストーン', '期限のあるまとまり', '「文化祭版」「v1.0」'],
      ['サブ Issue', '大きな Issue の下に小さな Issue を置く', '1つが3日を超えそうなとき'],
      ['依存関係', '「これが終わらないと始められない」を示す', '順番がある仕事'],
      ['Projects', '表・ボード・予定表で並べて見る', '全体の状況を見る'],
      ['Issue テンプレート', '書く項目をあらかじめ出す', '<code>.github/ISSUE_TEMPLATE/</code> に置く'],
      ['プルリクエストのテンプレート', '変更の説明の項目を出す', '<code>.github/pull_request_template.md</code> に置く'],
      ['Discussions', 'まだ仕事になっていない相談', '「どう思う？」の話'],
    ] } },
    S('書き方の決まり', [
      T('完成の定義', 'Definition of Done', 'すべての仕事に共通する「終わった」の条件。例：<b>動く・テストがある・文書を直した・ほかの人が見た</b>。1件ごとの「受け入れ条件」とは別に決めます。', 'このチーム向けに「完成の定義」を5項目以内で作って。誰が見ても ○×を判断できる書き方にして。', ['スクラム']),
      T('1件は1〜2日で終わる大きさ', 'Small issues', '大きいと、<b>進んでいるのか止まっているのかが外から分かりません</b>。終わりが見えない件は、調べるだけの Issue を先に作ります。', 'この Issue を、それぞれ1〜2日で終わり、終わるたびに動くものが増える順に分けて。', ['分け方']),
      T('調べるだけの仕事', 'Spike', 'やり方が分からないときは、<b>時間を決めて調べる</b>仕事を作ります（例：半日）。成果はコードではなく、分かったことのメモです。', '「〜ができるか」を半日で調べる計画を作って。確かめること3つ、調べる順番、終わったときに書くメモの形も決めて。', ['分け方']),
      T('題名は「動詞で終わる」', 'Title', '「検索」ではなく「ひらがなでも商品を探せるようにする」。一覧で読んだだけで中身が分かります。', null, ['書き方']),
      T('やらないことを書く', 'Out of scope', '範囲が広がるのを防ぐ、いちばん安い方法です。AIに頼むときも<b>余計な変更を防げます</b>。', null, ['書き方']),
      T('判断の材料を残す', 'Context', '口頭で決まったことは、<b>その場で Issue に1行</b>書きます。あとから入った人とAIは、書いてあることしか知りません。', null, ['記録']),
      T('最初の1件を用意する', 'Good first issue', '新しい人向けに、小さくて影響の少ない仕事に印を付けておきます。', null, ['引き継ぎ']),
    ]),
  ] });

/* ================= 3. 見積もりと予定 ================= */
const CP = { '設計':{ d:2, after:[] }, '画面':{ d:4, after:['設計'] }, 'データ':{ d:3, after:['設計'] }, '文章・素材':{ d:2, after:[] }, 'つなぐ':{ d:2, after:['画面', 'データ'] }, '確認・公開':{ d:2, after:['つなぐ', '文章・素材'] } };
TABS.push({ id:'plan', label:'見積もりと予定', icon:'📅',
  intro:'見積もりは<b>約束ではなく予想</b>です。1つの数字ではなく<b>幅</b>で伝え、実績で直していきます。AIに作らせる場合も、確認・直し・公開の時間は残ります。',
  sections:[
    C('触って理解する', [
      { name:'3つの数字で見積もる', en:'Three-point estimate', h:360, tags:['計算'],
        demo:'<div class="kt"><div class="tw-ctl">' + ctl([['o', 'うまくいけば', 1, 20, 2], ['m', 'たぶん', 1, 30, 4], ['p', '悪ければ', 1, 60, 14]]) + '</div><div class="kt-row"><span class="tw-big tt"></span></div><div class="tw-bars bb"></div><div class="kt-verdict nt" style="margin-top:auto"></div></div>',
        init:(el) => { const draw = () => { const v = vals(el, { o:'日', m:'日', p:'日' }), e = M.pert(v.o, v.m, v.p); if (e.error){ $(el, '.tt').textContent = '—'; $(el, '.bb').innerHTML = ''; return verdict($(el, '.nt'), 'bad', e.error); } $(el, '.tt').textContent = `約 ${e.mean}日（±${e.sd}）`; $(el, '.bb').innerHTML = bars([{ n:'幅', s:v.o, w:v.p - v.o, k:'dim', t:`${v.o}〜${v.p}` }, { n:'中心', s:Math.max(0, e.mean - e.sd), w:e.sd * 2 || .2, t:e.mean + '日' }], v.p, ''); const k = v.p / v.o; verdict($(el, '.nt'), k > 5 ? 'warn' : 'ok', k > 5 ? '幅が大きいのは、<b>分かっていないことが多い</b>しるし。先に半日調べる仕事を作ります。' : '幅が小さく、見通しが立っています。'); }; $$(el, 'input').forEach(i => i.oninput = draw); draw(); },
        desc:'（うまくいけば ＋ 4 × たぶん ＋ 悪ければ）÷ 6。「たぶん」だけで言うより、<b>遅れる側の可能性</b>が数字に入ります。',
        prompt:'この機能の作業を分け、1つずつ「うまくいけば・たぶん・悪ければ」の3つで見積もって。幅が大きいものは、何が分かっていないからかを書いて。確認と公開の作業も入れて。' },
      { name:'実績から、いつ終わるかを予想', en:'Monte Carlo forecast', h:440, tags:['体験','計算'],
        demo:'<div class="kt"><div class="tw-ctl"><b>週ごとの実績</b><input type="text" class="hs" value="3, 5, 2, 4, 0, 6" aria-label="過去の週ごとの完了数">' + ctl([['n', '残り', 1, 60, 20]]) + '</div><div class="tw-hist"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const draw = () => { const { n } = vals(el, { n:'件' }); const h = $(el, '.hs').value.split(/[,、\s]+/).filter(Boolean).map(Number).filter(x => Number.isFinite(x) && x >= 0); const f = M.forecast(h, n); if (!f){ $(el, '.tw-hist').innerHTML = ''; return verdict($(el, '.nt'), 'bad', '1件以上終わった週を、1つは入れてください。'); } const ks = Object.keys(f.hist).map(Number), a = Math.min(...ks), b = Math.min(Math.max(...ks), a + 24), mx = Math.max(...Object.values(f.hist)); $(el, '.tw-hist').innerHTML = Array.from({ length:b - a + 1 }, (_, i) => { const w = a + i, c = f.hist[w] || 0; return `<div class="${w <= f.p85 ? 'in' : ''}"><i style="height:${c / mx * 85}%"></i>${w}</div>`; }).join(''); verdict($(el, '.nt'), '', `2,000回試した結果：半分は <b>${f.p50}週</b>以内、85% は <b>${f.p85}週</b>以内、95% は ${f.p95}週以内。`); }; $$(el, 'input').forEach(i => i.oninput = draw); draw(); },
        desc:'過去の週をくじのように引いて、残りが0になるまでを繰り返します。人に伝えるときは<b>「85% の見込みで ◯週」</b>のように、幅のある言い方をします。残りの件数が増えないことが前提です。',
        prompt:'直近の週ごとの完了数は（ここに書く）、残りは◯件です。過去の週を無作為に選んで2000回試し、50%・85%・95%で終わる週数を出して。前提と、この予想が外れる場合も書いて。' },
      { name:'遅らせてはいけない道のり', en:'Critical path', h:460, wide:true, tags:['体験','計算'],
        demo:'<div class="kt"><div class="tw-ctl">' + ctl(Object.keys(CP).map(k => [k, k, 1, 8, CP[k].d])) + '</div><div class="tw-bars bb kt-grow"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const U = Object.fromEntries(Object.keys(CP).map(k => [k, '日'])); const draw = () => { const v = vals(el, U), t = {}; Object.keys(CP).forEach(k => t[k] = { d:v[k], after:CP[k].after }); const c = M.critical(t); $(el, '.bb').innerHTML = bars(c.list.map(x => ({ n:x.id, s:x.s, w:x.d, k:x.slack ? 'dim' : '', t:x.slack ? `余裕${x.slack}` : `${x.d}日` })), c.total, '日'); verdict($(el, '.nt'), '', `最短 <b>${c.total}日</b>。遅らせられない道のり：<b>${c.path.join(' → ')}</b>。灰色の仕事は、余裕の日数まで遅れても全体は遅れません。`); }; $$(el, 'input').forEach(i => i.oninput = draw); draw(); },
        desc:'濃い色が、<b>1日遅れると全体も1日遅れる</b>仕事です。人を増やすなら、まずここ。順番は「設計のあとに画面とデータ、そろったらつなぐ、文章ができたら公開」で固定しています。',
        prompt:'次の作業と順番から、最短で何日かかるか、遅らせられない作業はどれかを出して。同時に進められる作業も示し、1日縮めるならどこを縮めるのがよいか提案して。作業：（名前・日数・先に終わるべき作業）' },
    ], null, true),
    S('予定の立て方', [
      T('時間ではなく大きさで比べる', 'Relative sizing', '「あの仕事の2倍くらい」と比べる方が当たりやすいことがあります。1・2・3・5・8 の数字や S・M・L を使います。<b>点数は人の成績ではありません</b>。', null, ['見積もり']),
      T('みんなで同時に出す', 'Planning poker', '全員が同時に数字を出し、<b>いちばん大きい人と小さい人が理由を話します</b>。ずれた理由に、見落としが隠れています。', 'この Issue を見積もる前に、人によって見積もりが大きくずれそうな点を5つ挙げて。', ['見積もり']),
      T('短い区切りで回す', 'Sprint', '1〜4週間ほどの短い区切り。スクラムでは1か月以下とされ、区切りごとに<b>計画・毎日の確認・見せる会・ふりかえり</b>を行います。', null, ['スクラム']),
      T('余白を残す', 'Buffer', '予定を100%埋めると、割り込み1つで全部ずれます。学業や仕事と並行なら、<b>使えるのは予定の半分ほど</b>と考えておきます。', '私が使える時間は週◯時間です。割り込みの分を差し引き、現実的な2週間の予定を作って。', ['予定']),
      T('締め切りから逆に引く', 'Backward planning', '公開日から、確認・直し・審査・素材の締め切りを逆に並べます。アプリの審査などは <a href="app-distribution.html">スマホアプリ・配布形態辞典</a> へ。', null, ['予定']),
      T('範囲・時間・人・品質', 'Trade-off', '締め切りと人が決まっているなら、動かせるのは<b>範囲</b>です。品質を削ると、あとで時間が返ってきません。', '締め切りは動かせません。この機能一覧を「最初に要る・後でよい・なくてよい」に分け、最初に要るものだけで成り立つか確かめて。', ['考え方']),
      T('見積もりを聞かれたときの答え方', 'How to answer', 'その場で1つの数字を言わず、「<b>明日、幅で答えます</b>」。分かっていないことも一緒に伝えます。', null, ['伝え方']),
    ]),
  ] });

/* ================= 4. 優先順位 ================= */
const RI = [['検索をひらがな対応', 400, 2, 80, 2], ['新しいトップ画面', 900, 1, 50, 5], ['入力ミスの案内', 300, 3, 90, 1], ['AIチャット', 200, 3, 30, 8]];
const IN = [['本番が動かない', 1, 1], ['来週の発表の資料', 1, 1], ['テストを足す', 0, 1], ['通知への返事', 1, 0], ['色の細かい調整', 0, 0], ['手順書を書く', 0, 1]];
TABS.push({ id:'priority', label:'優先順位', icon:'⚖',
  intro:'優先順位は「大事なものを選ぶ」より、<b>「今はやらないものを決める」</b>作業です。MoSCoW と「価値と手間」の表は <a href="ai-workflow.html#plan">AI開発の進め方「作るものを決める」</a> にあるので、ここでは点数・急ぎ方・待つ損を扱います。',
  sections:[
    C('触って理解する', [
      { name:'点数で並べる', en:'RICE score', h:400, wide:true, tags:['計算','体験'],
        demo:'<div class="kt"><div class="tw-scroll kt-grow"><table class="tw-tbl"></table></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const tb = $(el, '.tw-tbl'); tb.innerHTML = '<tr><th>案</th><th>届く人数</th><th>効き目</th><th>自信%</th><th>手間(週)</th><th>点</th></tr>' + RI.map((x, i) => `<tr data-i="${i}"><td>${x[0]}</td>${[1, 2, 3, 4].map(j => `<td><input type="number" min="0" data-j="${j}" value="${x[j]}" aria-label="${x[0]} ${['', '届く人数', '効き目', '自信', '手間'][j]}"></td>`).join('')}<td class="num sc"></td></tr>`).join('');
          const draw = () => { const rs = $$(tb, 'tr[data-i]').map(tr => { const v = $$(tr, 'input').map(i => +i.value || 0), s = M.rice({ reach:v[0], impact:v[1], conf:v[2], effort:v[3] }); $(tr, '.sc').textContent = s; return [RI[+tr.dataset.i][0], s]; }).sort((a, b) => b[1] - a[1]); verdict($(el, '.nt'), '', '並べると：' + rs.map((x, i) => `<b>${i + 1}. ${x[0]}</b>（${x[1]}）`).join('　')); }; $$(tb, 'input').forEach(i => i.oninput = draw); draw(); },
        desc:'届く人数 × 効き目 × 自信 ÷ 手間。点数は<b>話し合いのきっかけ</b>で、答えではありません。数字を動かすと順位が変わる所が、確かめるべき所です。',
        prompt:'この4つの案を RICE（届く人数・効き目・自信・手間）で点数にして。数字の根拠を1行ずつ書き、根拠が弱いものは自信を下げて。1つ数字が変わると順位が入れ替わる所も教えて。' },
      { name:'急ぎと大事を分ける', en:'Urgent / Important', h:420, wide:true, tags:['体験'],
        demo:'<div class="kt"><div class="tw-scroll kt-grow"><table class="tw-tbl"></table></div><div class="tw-list ls"></div></div>',
        init:(el) => { const tb = $(el, '.tw-tbl'); tb.innerHTML = '<tr><th>仕事</th><th>急ぎ</th><th>大事</th></tr>' + IN.map((x, i) => `<tr><td>${x[0]}</td>${[1, 2].map(j => `<td><input type="checkbox" data-i="${i}" data-j="${j}" ${x[j] ? 'checked' : ''} aria-label="${x[0]}が${j === 1 ? '急ぎ' : '大事'}" style="width:auto;min-width:0"></td>`).join('')}</tr>`).join(''); const draw = () => { const g = { '11':[], '01':[], '10':[], '00':[] }; IN.forEach((x, i) => { const c = (j) => $(tb, `[data-i="${i}"][data-j="${j}"]`).checked ? 1 : 0; g[`${c(1)}${c(2)}`].push(x[0]); }); $(el, '.ls').innerHTML = [['11', 'すぐやる', 'ng'], ['01', '時間を取って予定に入れる', 'ok'], ['10', '短く済ませる・任せる', 'wr'], ['00', 'やらない', '']].map(([k, n, c]) => `<div class="${c}"><b>${n}</b>：${g[k].join('、') || '—'}</div>`).join(''); }; $$(tb, 'input').forEach(i => i.onchange = draw); draw(); },
        desc:'<b>「急ぎではないが大事」</b>（テスト、手順書、ふりかえり）は、予定に入れないと永遠に始まりません。',
        prompt:'この作業一覧を「急ぎ」と「大事」で4つに分けて。「急ぎではないが大事」なものは、今週の予定のどこに入れるかまで提案して。' },
    ]),
    { title:'決め方いろいろ', table:{ head:['決め方', '向いている場面', '注意'], rows:[
      ['1人が決める', '速さが要る、戻しやすいこと', '理由を書き残す'],
      ['担当者が決め、意見を聞く', 'ふだんの多くのこと', '聞く人を2人くらいに絞る'],
      ['反対がなければ進める', '全員の賛成が要らないこと', '期限を書く（例：明日の18時まで）'],
      ['多数決', '好みの問題（名前・色など）', '少数の不安を聞いておく'],
      ['全員が納得するまで話す', '戻せないこと、チームの約束', '時間がかかる'],
      ['小さく試して決める', '話しても分からないこと', '試す期間と、何を見て決めるかを先に書く'],
    ] } },
    S('並べるときの考え方', [
      T('戻せるか、戻せないか', 'Reversible decisions', '<b>戻せることは速く、戻せないことはゆっくり</b>決めます。色は後で変えられますが、公開した URL や集めた個人情報は簡単に戻せません。', 'これから決めることの一覧を「あとで簡単に戻せる・戻すのが大変・戻せない」に分け、戻せないものについて確かめることを書いて。', ['考え方']),
      T('待つと損が増えるか', 'Cost of delay', '「価値が大きい」だけでなく「<b>遅れると、どれだけ減るか</b>」で並べます。文化祭の案内は、終わってからでは価値がありません。', null, ['考え方']),
      T('不安なものを先に', 'Risk first', 'できるか分からない部分を最初に試します。最後に残すと、<b>締め切りの直前にだめだと分かります</b>。', 'この計画の中で「できるか分からない」部分を挙げ、先に小さく試す順番に並べ直して。', ['考え方']),
      T('上から3つだけ', 'Top three', '「全部大事」は、並べていないのと同じです。<b>今の3つ以外は「次」</b>に置きます。', null, ['続け方']),
      T('頼まれたときの断り方', 'Saying no', '「できません」ではなく「<b>これを入れるなら、どれを後にしますか</b>」と、入れ替えの形で返します。', '追加の依頼が来ました。今の予定と入れ替える案を2つ作り、相手に選んでもらう短い返事を書いて。', ['伝え方']),
      T('借金の返済も並べる', 'Technical debt', '後回しにした直しは、書き出して機能と同じ一覧に並べます。毎回の区切りで<b>少しずつ返す</b>と決めておきます。', 'コードの中の TODO と、直した方がよいのに後回しの所を集め、放っておくと困る順に並べて。', ['続け方']),
      T('AIで作るのが速くなったら', 'With AI', '作る手間が小さくなるほど、<b>「作れる」ことと「作るべき」ことの差</b>が広がります。確認・説明・直し続ける手間で考えます。', null, ['AI']),
    ]),
  ] });

/* ================= 5. 流れを見る ================= */
const KB0 = [['ログイン', 0], ['検索', 0], ['一覧', 0], ['詳細', 0], ['購入', 0], ['通知', 0]];
TABS.push({ id:'flow', label:'流れを見る', icon:'🌊',
  intro:'「みんな忙しいのに、何も終わらない」のは、<b>始めすぎ</b>が原因のことが多いです。仕事の流れを見えるようにして、終わらせることに集中します。1人用のかんばんの見本は <a href="ai-workflow.html#tasks">AI開発の進め方</a> にもあります。',
  sections:[
    C('触って理解する', [
      { name:'同時に進めるほど遅くなる', en:'Multitasking cost', h:500, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="tw-ctl">' + ctl([['n', '仕事の数', 2, 6, 4], ['d', '1つの日数', 1, 8, 3], ['c', '切り替えの損', 0, 30, 10, 5]]) + '</div><div class="kt-lbl">1つずつ終わらせる</div><div class="tw-bars a"></div><div class="kt-lbl">全部を少しずつ進める</div><div class="tw-bars b"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const draw = () => { const v = vals(el, { n:'件', d:'日', c:'%' }), p = M.parallel(v.n, v.d, v.c / 100), tot = Math.max(...p.par, ...p.seq), f = (a, k) => bars(a.map((x, i) => ({ n:'仕事' + 'ABCDEF'[i], s:0, w:x, k, t:x + '日' })), tot, '日'); $(el, '.a').innerHTML = f(p.seq, ''); $(el, '.b').innerHTML = f(p.par, 'dim'); const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length; verdict($(el, '.nt'), '', `最初の1つが終わるのは <b>${p.seq[0]}日 と ${p.par[0]}日</b>。平均では ${avg(p.seq).toFixed(1)}日 と ${avg(p.par).toFixed(1)}日。`); }; $$(el, 'input').forEach(i => i.oninput = draw); draw(); },
        desc:'同じ大きさの仕事を、1人で進める見本です。切り替えの損は「同時に持つ数が1つ増えるごとに、手間が◯%増える」という<b>仮の計算</b>です。損が0でも、<b>最初に届くのは遅くなります</b>。',
        prompt:'いま手を付けている作業がこれだけあります。終わりに近い順と、待っている人がいる順で並べ、今日は1つだけ選ぶならどれか、止めておくものはどれかを提案して。一覧：（ここに書く）' },
      { name:'数を決めたかんばん', en:'Kanban with WIP limit', h:440, wide:true, tags:['体験','本物の操作'],
        demo:'<div class="kt"><div class="tw-ctl">' + ctl([['w', '作業中の上限', 1, 6, 2]]) + '</div><div class="tw-kb"></div><div class="kt-verdict nt">カードを押すと、右へ1つ進みます。</div><div class="kt-row"><button type="button" class="kt-btn sm rs">最初から</button></div></div>',
        init:(el) => { const COL = ['これから', '作業中', '確認中', '終わり']; let d = KB0.map(x => [...x]); const nt = $(el, '.nt'); const draw = () => { const { w } = vals(el, { w:'枚' }); $(el, '.tw-kb').innerHTML = COL.map((c, i) => { const k = d.filter(x => x[1] === i), lim = i === 1 ? w : i === 2 ? w : 0; return `<div class="${lim && k.length >= lim ? 'full' : ''}"><h5>${c}${lim ? ` ${k.length}/${lim}` : ` ${k.length}`}</h5>${k.map(x => `<button type="button" data-n="${x[0]}" ${i === 3 ? 'disabled' : ''}>${x[0]}</button>`).join('')}</div>`; }).join('');
            $$(el, '.tw-kb button').forEach(b => b.onclick = () => { const x = d.find(y => y[0] === b.dataset.n), to = x[1] + 1; if (to < 3 && d.filter(y => y[1] === to).length >= w){ verdict(nt, 'warn', `「${COL[to]}」はいっぱいです。<b>新しく始めず、${COL[to]}のものを先に終わらせます</b>。`); return; } x[1] = to; draw(); const fin = d.filter(y => y[1] === 3).length; verdict(nt, fin === d.length ? 'ok' : '', fin === d.length ? 'すべて終わりました。' : `「${x[0]}」を「${COL[to]}」へ。終わり ${fin} / ${d.length}。`); }); }; $(el, 'input').oninput = draw; $(el, '.rs').onclick = () => { d = KB0.map(x => [...x]); verdict(nt, '', 'カードを押すと、右へ1つ進みます。'); draw(); }; draw(); },
        desc:'上限に当たったら、<b>手伝う・レビューする・詰まりを取る</b>のどれかをします。上限を人数より少し少なくすると、助け合いが起きます。',
        prompt:'GitHub Projects のボードを作る手順を教えて。列は「これから・作業中・確認中・終わり」、作業中と確認中には上限を付け、Issue を閉じたら自動で「終わり」に移るようにしたい。' },
      { name:'待ち時間を計算する', en:"Little's law", h:310, tags:['計算'],
        demo:'<div class="kt"><div class="tw-ctl">' + ctl([['w', '進行中の数', 1, 40, 12], ['t', '週に終わる数', 1, 20, 4]]) + '</div><div class="kt-row"><span class="kt-lbl">1件にかかる平均</span><span class="tw-big tt"></span></div><div class="kt-verdict nt" style="margin-top:auto"></div></div>',
        init:(el) => { const draw = () => { const v = vals(el, { w:'件', t:'件' }), x = M.little(v.w, v.t), h = M.little(Math.ceil(v.w / 2), v.t); $(el, '.tt').textContent = `約 ${x}週`; verdict($(el, '.nt'), '', `進行中を <b>${Math.ceil(v.w / 2)}件</b>に減らすと、同じ速さのままで約 <b>${h}週</b>になります。`); }; $$(el, 'input').forEach(i => i.oninput = draw); draw(); },
        desc:'平均の時間 ＝ 進行中の数 ÷ 終わる速さ（リトルの法則）。<b>入る量と出る量がつり合っている</b>ときの平均です。',
        prompt:'進行中の Issue が◯件、週に終わるのが◯件です。平均で何週かかる計算か、半分に減らすにはどれを止めるべきかを、Issue の一覧を見て提案して。' },
      { name:'残りの線を読む', en:'Burndown', h:400, tags:['体験'],
        demo:'<div class="kt"><div class="kt-row a"></div><svg class="tw-svg" viewBox="0 0 320 150" role="img" aria-label="残りの仕事のグラフ"></svg><div class="kt-verdict nt"></div></div>',
        init:(el) => { const D = [['順調', [20, 18, 16, 13, 11, 9], '線に沿って減っています。'], ['途中で増えた', [20, 18, 17, 22, 21, 19], '途中で仕事が足されました。<b>足した分だけ、何かを後にする</b>相談をします。'], ['最後にまとめて', [20, 20, 20, 20, 19, 19], '仕事が大きすぎて、終わりが見えません。<b>小さく分けて</b>、終わったものを見えるようにします。'], ['止まった', [20, 17, 14, 14, 14, 14], '何かに詰まっています。<b>待っているもの（返事・レビュー・権限）</b>を探します。']], DAYS = 10; const x = (i) => 24 + i * 28, y = (v) => 132 - v * 5; $(el, '.a').append(seg(D.map(q => q[0]), i => { const a = D[i][1], b = M.burn(a, DAYS); $(el, 'svg').innerHTML = `<line x1="24" y1="132" x2="310" y2="132" stroke="var(--border-strong)"/><line x1="24" y1="12" x2="24" y2="132" stroke="var(--border-strong)"/><line x1="${x(0)}" y1="${y(20)}" x2="${x(DAYS)}" y2="${y(0)}" stroke="var(--muted)" stroke-dasharray="4 4"/><polyline points="${a.map((v, j) => `${x(j)},${y(v)}`).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="3"/>${a.map((v, j) => `<circle cx="${x(j)}" cy="${y(v)}" r="3.5" fill="var(--accent)"/>`).join('')}<text x="300" y="146" font-size="10" fill="var(--muted)" text-anchor="end">${DAYS}日目</text><text x="30" y="20" font-size="10" fill="var(--muted)">残り（件）</text>`; verdict($(el, '.nt'), b.ok ? 'ok' : 'warn', D[i][2] + `　この速さだと${b.end ? `<b>${b.end}日目</b>に終わる計算` : '終わりの計算ができません'}。`); }).el); },
        desc:'点線が理想の減り方です。<b>人を責める材料ではなく、相談を始める合図</b>として使います。',
        prompt:'日ごとの残り件数は（ここに書く）、締め切りは◯日目です。このままだと何日目に終わるか、線の形から考えられる原因を3つ、今日できる手を2つ教えて。' },
    ]),
    S('流れの言葉', [
      T('進行中の数', 'WIP', '始めたけれど、まだ終わっていない仕事の数。<b>いちばん簡単に減らせて、いちばん効く</b>数字です。', null, ['かんばん']),
      T('サイクルタイム', 'Cycle time', '始めてから終わるまでの時間。<b>手を動かしている時間より、待っている時間の方が長い</b>ことがよくあります。', '直近に終わった Issue の、始めた日と終わった日から、かかった日数の中央値と、いちばん長かった3件の理由を調べて。', ['かんばん']),
      T('スループット', 'Throughput', '決まった期間に終わった件数。予想の材料になります。', null, ['かんばん']),
      T('「85%は8日以内」', 'SLE', '1件がどのくらいで終わるかを、<b>日数と確率の組</b>で示す目安。過去の実績から決めます。', null, ['かんばん']),
      T('詰まりの印', 'Blocked', '進められない仕事には印を付け、<b>何を・誰を待っているか</b>を書きます。毎日、印のあるものから話します。', null, ['続け方']),
      T('古い順に見る', 'Aging', '「作業中」に長くいるカードから声をかけます。', '作業中の Issue を、動きがない日数の長い順に並べ、それぞれ「何を待っているか」を推測ではなく記録から書いて。', ['続け方']),
      T('数字を目標にしない', "Goodhart's law", '行数・コミット数・点数を人の評価に使うと、<b>数字だけが良くなります</b>。流れの詰まりを見つけるために使います。', null, ['注意']),
    ]),
  ] });
// 出典・確認日・確認の程度
VD.annotate(TABS, {"同時に進めるほど遅くなる": {"verify": "切り替えの損は、仮に置いた数字による計算です。"}});
})();

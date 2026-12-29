/* meetings — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc, seg } = KIT;
const { T, verdict } = MTX;
const ON = '2026年12月29日', src = (...s) => ({ source:s, checked:ON });
const WHISPER = ['openai/whisper（GitHub）', 'https://github.com/openai/whisper'];
// 部品が無い時は何もしない。外す時は、付けた操作を外す
const mount = (fn) => (root) => { const el = root && $(root, '.kt'); if (!el) return () => {}; const end = fn(el); return () => { if (typeof end === 'function') end(); $$(el, 'input, textarea, button').forEach(x => { x.oninput = x.onchange = x.onclick = null; }); }; };
const CSS = `<style>
.nx-meetings-w button{ min-height:44px !important; }
.nx-meetings-w .mt-ctl input[type=range]{ height:44px; }
.nx-meetings-w textarea{ font:13.5px/1.8 var(--font); resize:vertical; field-sizing:content; min-height:120px; max-height:20lh; }
.nx-meetings-w .kt-code{ margin:0; max-height:15lh; overflow:auto; }
.nx-meetings-two{ display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:12px; }
.nx-meetings-two > label{ display:grid; grid-template-rows:auto 1fr; gap:6px; min-width:0; color:var(--stage-ink); font-size:13px; font-weight:700; }
.nx-meetings-out{ padding:12px 16px; border-radius:4px; background:var(--surface); color:var(--text); font-size:14px; line-height:1.85; white-space:pre-wrap; overflow-wrap:anywhere; }
.nx-meetings-out mark{ padding:1px 4px; border-radius:3px; background:color-mix(in srgb, var(--accent) 20%, var(--surface)); color:var(--text); }
.nx-meetings-out mark.no{ background:color-mix(in srgb, var(--bad) 18%, var(--surface)); }
.nx-meetings-out del{ color:var(--bad); }
.nx-meetings-list{ display:grid; margin:0; padding:0; list-style:none; border-radius:4px; background:var(--surface); color:var(--text); font-size:13.5px; line-height:1.65; }
.nx-meetings-list > li{ display:grid; gap:4px 12px; padding:10px 14px; overflow-wrap:anywhere; } .nx-meetings-list > li + li{ border-top:1px solid var(--border); }
.nx-meetings-list small{ color:var(--muted); font-size:13px; }
.nx-meetings-list .ok{ color:var(--ok); } .nx-meetings-list .warn{ color:var(--warn); } .nx-meetings-list .bad{ color:var(--bad); }
@media (max-width:600px){ .nx-meetings-two{ grid-template-columns:minmax(0, 1fr); } }
</style>`;
const kt = (html) => CSS + `<div class="kt nx-meetings-w">${html}</div>`;

/* ---------- はじめる：議題の時間割り ---------- */
const AG0 = [['先月の数字の報告', 15, '報告'], ['新しい受付の試し方', 20, '決める'], ['困っていることの共有', 15, '話す'], ['夏の休みの日程', 10, '決める']];
const clock = (m) => `${10 + Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
NX.into('start', '触って理解する', [
  { name:'議題の順番と時間を決める', en:'Timeboxed agenda', h:420, wide:true, tags:['体験'],
    demo:kt(`<style>
.nx-meetings-ag > li{ grid-template-columns:minmax(0, 1fr) auto; align-items:center; } .nx-meetings-ag .r{ display:flex; gap:6px; align-items:center; }
.nx-meetings-ag button{ min-width:44px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font:700 15px var(--font); cursor:pointer; } .nx-meetings-ag button:disabled{ opacity:.4; cursor:default; }
.nx-meetings-ag output{ min-width:3.4em; text-align:center; font-weight:700; } .nx-meetings-ag li.over{ background:color-mix(in srgb, var(--bad) 10%, var(--surface)); }
@media (max-width:600px){ .nx-meetings-ag > li{ grid-template-columns:minmax(0, 1fr); } }
</style><ol class="nx-meetings-list nx-meetings-ag"></ol><div class="kt-verdict res"></div>`),
    init:mount((el) => { const list = AG0.map(a => a.slice()), ol = $(el, '.nx-meetings-ag'), END = 50;
      const run = (focus) => { let t = 0; const at = list.map(a => { const s = t; t += a[1]; return s; });
        ol.innerHTML = list.map((a, i) => `<li class="${at[i] + a[1] > END ? 'over' : ''}"><span><b>${esc(a[0])}</b><br><small>${clock(at[i])}〜${clock(at[i] + a[1])}・${a[2]}${at[i] + a[1] > END ? '・<span class="bad">時間に入らない</span>' : ''}</small></span><span class="r"><button type="button" data-a="up" data-i="${i}" aria-label="${esc(a[0])}を前へ"${i ? '' : ' disabled'}>↑</button><button type="button" data-a="down" data-i="${i}" aria-label="${esc(a[0])}を後ろへ"${i < list.length - 1 ? '' : ' disabled'}>↓</button><button type="button" data-a="less" data-i="${i}" aria-label="${esc(a[0])}を5分へらす"${a[1] > 5 ? '' : ' disabled'}>−</button><output>${a[1]}分</output><button type="button" data-a="more" data-i="${i}" aria-label="${esc(a[0])}を5分ふやす">＋</button></span></li>`).join('');
        $$(ol, 'button').forEach(b => { b.onclick = () => { const i = +b.dataset.i, a = b.dataset.a, j = a === 'up' ? i - 1 : a === 'down' ? i + 1 : i; if (i !== j) [list[i], list[j]] = [list[j], list[i]]; else list[i][1] = Math.max(5, Math.min(40, list[i][1] + (a === 'more' ? 5 : -5))); run([j, a]); }; });
        if (focus){ const b = ol.querySelector(`[data-i="${focus[0]}"][data-a="${focus[1]}"]`); if (b && !b.disabled) b.focus({ preventScroll:true }); }
        const out = list.filter((a, i) => at[i] + a[1] > END), lost = out.filter(a => a[2] === '決める'), late = list.findIndex(a => a[2] === '決める') > list.findIndex(a => a[2] === '報告');
        verdict($(el, '.res'), lost.length ? 'bad' : out.length || late ? 'warn' : 'ok', `10時に始めて60分。最後の10分はまとめに使うので、議題は <b>${END} 分まで</b>。いまは <b>${t} 分</b>です。` + (lost.length ? `<br>「${lost.map(a => esc(a[0])).join('」「')}」は決める議題なのに、時間に入りません。前に動かすか、報告を資料で済ませます。` : out.length ? '<br>入らないのは、決める議題ではありません。文字で共有する方法を考えます。' : late ? '<br>報告が、決める議題より先にあります。報告がのびると、決める時間がけずられます。' : '<br>✓ 決める議題が先にあり、時間にも入っています。')); };
      run(); }),
    desc:'議題には<b>「決める・話す・報告」の種類と、分</b>を付けます。時間が足りない時に消えるのは、いつも最後の議題です。決める議題を先に置き、報告は資料で済ませられないかを先に考えます。最後の10分は、決まった事とやる事を声に出して確かめる時間に残します。',
    prompt:'来週の60分の会議の議題を組んで。話したい事は（並べる）。1つずつ「決める・話す・報告」の種類と分を付け、決める物を先に置いて。最後の10分は、決まった事とやる事の確認に空けて。時間に入らない物は、文字で済ませる方法を書いて。' },
]);
NX.add('start', { title:'会議の前に決めておくこと', note:'記録の出来は、始まる前にほとんど決まります。', layout:'rows', items:[
  T('会議のゴールを1文で書く', 'Meeting goal', '「受付の件」ではなく「<b>受付の試し方を1つに決める</b>」のように、終わった時の姿で書きます。ゴールがあると、AI に議事録を頼む時も「ゴールに対して、何が決まったか」を聞けます。1文にならない時は、議題が2つ以上まざっています。',
    '次の会議の案内文（貼る）から、ゴールを「〜を決める」「〜が分かる」の形の1文にして。1文にできない時は、いくつの話がまざっているかを教えて、分ける案を出して。', ['最重要','準備']),
  T('録音をお願いする一言', 'Consent notice', '始める前に、<b>何のために・どの道具で・だれが見て・いつ消すか</b>を伝えます。例えば「議事録を作るため、この道具で録音します。見るのは参加者だけで、1か月後に消します。困る方は教えてください」。途中から入った人にも、もう一度伝えます。',
    '社外の人もいる会議で、録音と AI での文字起こしをお願いする文を作って。案内のメールに書く3行と、始める時に口で言う15秒の2種類。目的・使う道具・見る人・消す日を入れ、断ってもよいことを書いて。', ['最重要','了解']),
  T('録音を断られた時の進め方', 'When recording is declined', '断られたら録りません。記録係を1人決め、<b>決まった事・やる事だけ</b>をその場で書き、画面に映しながら進めます。終わりの5分で読み上げて直せば、録音が無くても抜けは減ります。だまって録るのは、信用を失うもとです。',
    '録音しない会議の、手書きの記録用紙を作って。欄は「決まった事・やる事（だれが・いつまで）・決まっていない事・後で聞く事」。話を聞きながら書けるよう、欄は大きく、書く言葉は短い例を1つずつ付けて。', ['了解']),
  T('記録に残さない話を、先に分ける', 'Off the record', '人の評価、体や家族のこと、まだ外に出せない話は、<b>録音を止めてから</b>話します。会議を2つに分けると、止め忘れを防げます。止めた時刻と、また始めた時刻だけは記録に残します。後から文字起こしを消しても、要約やメールに残っていることがあります。',
    '人事の話と、仕事の進み具合の話がまざる会議を、記録する部分としない部分に分けたい。順番の案と、録音を止める時・また始める時に言う言葉、止め忘れた時にすること（録音・文字起こし・要約・メールのどこを消すか）を書いて。', ['了解']),
  T('司会・記録・時計の3つの役', 'Meeting roles', '話を進める人、記録を見る人、時間を見る人を分ける決め方です。AI が記録していても、<b>「今のは決まったことですか」と聞く人</b>は要ります。人が少ない時は、記録と時計を1人でかねます。',
    '5人の60分の会議で、司会・記録・時計の役がすることを、始まる前・話している間・終わる時に分けて表にして。AI が文字起こしをしている前提で、人がやらないと抜ける事を太字にして。', ['準備']),
] });

/* ---------- 録音 ---------- */
NX.into('record', '触って理解する', [
  { name:'録音の大きさと、分ける数を計算する', en:'Audio file size', h:420, wide:true, tags:['体験'],
    demo:kt('<div class="kt-row"><b class="mt-k">音の質</b><span class="s1"></span></div><div class="mt-ctl"><b>長さ</b><input type="range" class="mn" min="10" max="180" step="5" value="90" aria-label="録音の長さ（分）"><em></em><b>受け取れる大きさ</b><input type="range" class="lm" min="10" max="200" step="5" value="25" aria-label="道具が受け取れる大きさ（MB）"><em></em></div><div class="mt-est es"></div><div class="kt-verdict res"></div><pre class="kt-code out" aria-label="小さくする命令"></pre>'),
    init:mount((el) => { const Q = [['そのまま（WAV 44.1kHz・2ch）', 1411.2], ['スマホの録音（128kbps）', 128], ['話し声向け（64kbps・1ch）', 64], ['小さめ（32kbps・1ch）', 32]]; let k = 0;
      const mn = $(el, '.mn'), lm = $(el, '.lm'), run = () => { const m = +mn.value, L = +lm.value, mb = Q[k][1] * m * 60 / 8 / 1000, n = Math.ceil(mb / L), per = Math.floor(L * 8000 / Q[k][1] / 60); mn.nextElementSibling.textContent = m + '分'; lm.nextElementSibling.textContent = L + 'MB';
        $(el, '.es').innerHTML = `<div><small>録音の大きさ</small><b>${mb < 100 ? mb.toFixed(1) : Math.round(mb).toLocaleString()} MB</b></div><div><small>分ける数</small><b>${n} 個</b></div><div><small>1個に入る長さ</small><b>${per > 180 ? '180分以上' : per < 1 ? '1分未満' : per + ' 分'}</b></div>`;
        verdict($(el, '.res'), n === 1 ? 'ok' : n > 4 ? 'bad' : 'warn', n === 1 ? '✓ 分けずに、そのまま渡せます。' : n > 4 ? `${n} 個に分けるより、先に音の質を落とします。話し声なら、64kbps・1ch でも聞き取りに困ることは少なくなります。` : `${n} 個に分けます。文の途中で切ると、つなぎ目の言葉が抜けます。話が止まった所で切ります。`);
        $(el, '.out').textContent = k === 0 ? 'ffmpeg -i kaigi.wav -ac 1 -b:a 64k kaigi.mp3' : k === 1 ? 'ffmpeg -i kaigi.m4a -ac 1 -b:a 64k kaigi.mp3' : k === 2 ? 'ffmpeg -i kaigi.mp3 -ac 1 -b:a 32k kaigi-small.mp3' : '# これより小さくするより、話の切れ目で分けます\nffmpeg -i kaigi.mp3 -t 00:45:00 -c copy part1.mp3'; };
      mn.oninput = lm.oninput = run; $(el, '.s1').replaceWith(seg(Q.map(q => q[0]), i => { k = i; run(); }).el); }),
    desc:'大きさは <b>1秒あたりの量（kbps）× 長さ</b> で決まります。道具には受け取れる上限があり、例えば OpenAI の音声の窓口は1つ 25MB までです。会話は、左右の音を分けずに1つ（1ch）にして、質を少し落とすだけで、分けずに済むことがあります。元の録音は消さずに残します。',
    prompt:'90分の会議の録音 kaigi.wav を、文字起こしの道具に渡したい。上限は1つ 25MB。FFmpeg で1chの mp3 にして、入る大きさになる質を計算して。それでも入らない時は、話が止まった所で分ける方法を。元のファイルは残し、命令ごとに何をするか説明して。', ...src(['OpenAI API：Speech to text', 'https://developers.openai.com/api/docs/guides/speech-to-text'], ['FFmpeg Documentation', 'https://ffmpeg.org/ffmpeg.html']) },
]);
NX.into('record', '録音の要点', [
  T('録音は、個人情報になることがある', 'Recordings & personal data', '話の中身から<b>だれのことか分かる録音は、個人情報に当たります</b>（個人情報保護委員会の Q&A）。仕事で扱う時は、使う目的を知らせるか公表します。同じ Q&A は、録音していると伝える義務まではないとしていますが、信用のために伝えるのが安全です。迷う時は、社内の担当や専門家に相談します。',
    '会議の録音を仕事で扱う時の、社内の確認表を作って。使う目的を知らせたか・見られる人・置く場所・消す日・外の AI に入れてよいか、の5つ。法律の判断が要る所は「担当に確認」と書き、自分で決めないで。', ['最重要','決まり'], src(['個人情報保護委員会：Q1-10 通話内容の録音', 'https://www.ppc.go.jp/all_faq_index/faq1-q1-10/'])),
  T('予備をもう1つ録る', 'Backup recording', '電池切れ、容量不足、押し忘れは、だれにでも起きます。取材や大事な話では、<b>スマホと会議の道具の2つ</b>で録ります。始めて1分たったら、止まっていないかを1回見ます。録り直しができない話ほど、この1分が効きます。',
    '1時間の取材を録音する日の、持ち物と手順の確認表を作って。録る道具は2つ。前の日・始まる5分前・始めて1分後・終わった直後の4つに分けて、1つ15字以内で。', ['準備']),
  T('人ごとに、別々に録る', 'Separate tracks', '話す人にそれぞれマイクを付け、<b>別々のファイル</b>に録る方法です。声が重なっても混ざらないので、だれの言葉かの取りちがえが減ります。オンライン会議の道具や録音アプリに、この設定があることが多いので、会議の前に探しておきます。',
    '3人の対談を、1人ずつ別のファイルで録音した（a.wav・b.wav・c.wav）。始まりの時刻がそろっているか確かめる方法と、それぞれを文字起こしして、時刻の順に1つの会話へまとめる手順を教えて。', ['音']),
  T('小さい声と雑音を整える', 'Loudness & noise reduction', '文字起こしの前に、<b>声の大きさをそろえ、低いうなりを弱める</b>と、聞き取りが安定することがあります。FFmpeg の <code>loudnorm</code> は音の大きさをそろえ、<code>afftdn</code> は雑音を弱める部品です。強くかけると声までこもるので、1分だけ試して聞き比べます。',
    'この録音は、遠くの人の声が小さく、空調のうなりも入っている。FFmpeg の loudnorm と afftdn で整えた版を、最初の1分だけ作って。元の版・弱めにかけた版・強めにかけた版の3つを聞き比べられるようにして。', ['音'], Object.assign({ code:'ffmpeg -i kaigi.wav -t 60 -af "afftdn=nr=10,loudnorm" test.wav', codeLabel:'ターミナル' }, src(['FFmpeg Filters Documentation', 'https://ffmpeg.org/ffmpeg-filters.html']))),
]);

/* ---------- 文字起こし ---------- */
const GT0 = '今日は受け付けシステムの件です。サイトさんから、ハルノキの導入について説明があります。ハルノキは来月から試します。サイトさんの資料は、サイトに置いてあります。';
const GG0 = '受け付けシステム=受付システム\nハルノキ=春ノ樹\nサイトさん=斎藤さん';
// 用語集でまとめて直す。長い言葉から先に当てる（短い言葉が、長い言葉の中を先に変えないように）
function gloss(text, dict){
  const D = dict.split('\n').map(l => l.split(/[=＝]/).map(x => x.trim())).filter(d => d.length === 2 && d[0] && d[1] && d[0] !== d[1]).sort((a, b) => b[0].length - a[0].length), out = [], hit = {}; let i = 0, buf = '';
  while (i < text.length){ const d = D.find(([a]) => text.startsWith(a, i)); if (d){ if (buf) out.push(buf); buf = ''; out.push(d); hit[d[0]] = (hit[d[0]] || 0) + 1; i += d[0].length; } else buf += text[i++]; }
  if (buf) out.push(buf); return { out, hit, D };
}
const CA = 'それでは、来週の発表の資料は、田中さんが金曜日までに作ります。', CB = 'それでは来週の発表の資料は、棚か三が金曜日まで作ります。';
// 2つの文を1字ずつくらべる（直す回数がいちばん少ない道を選ぶ）
function cer(ref, hyp){
  const a = [...ref.replace(/[\s、。，．,.！？!?「」]/g, '')], b = [...hyp.replace(/[\s、。，．,.！？!?「」]/g, '')], n = a.length, m = b.length, d = Array.from({ length:n + 1 }, (_, i) => Array.from({ length:m + 1 }, (_, j) => i ? j ? 0 : i : j));
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  const ops = []; let i = n, j = m; while (i || j){ if (i && j && d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)){ ops.push(a[i - 1] === b[j - 1] ? ['=', a[i - 1]] : ['sub', a[i - 1], b[j - 1]]); i--; j--; } else if (i && d[i][j] === d[i - 1][j] + 1) ops.push(['del', a[--i]]); else ops.push(['ins', b[--j]]); }
  return { ops:ops.reverse(), n, wrong:d[n][m] };
}
const SP0 = '話者1：それでは、受付の件から始めます。\n話者2：先週、朝の1時間だけ試しました。待つ人は減りましたが、番号札を取り忘れる人が5人いました。\n話者3：札の置き場所が、入口から見えにくいと思います。\n話者2：では、入口の横に移して、もう1週間試します。\n話者1：お願いします。結果は次の会議で聞かせてください。';
NX.into('transcribe', '触って理解する', [
  { name:'用語集で、名前をまとめて直す', en:'Glossary replacement', h:440, wide:true, tags:['体験'],
    demo:kt('<div class="nx-meetings-two"><label>文字起こし<textarea class="kt-in a" spellcheck="false"></textarea></label><label>用語集（まちがい=正しい）<textarea class="kt-in b" spellcheck="false"></textarea></label></div><div class="nx-meetings-out out"></div><div class="kt-verdict res"></div>'),
    init:mount((el) => { const a = $(el, '.a'), b = $(el, '.b'); a.value = GT0; b.value = GG0;
      const run = () => { const r = gloss(a.value, b.value), n = Object.values(r.hit).reduce((x, y) => x + y, 0), no = r.D.filter(d => !r.hit[d[0]]), short = r.D.filter(d => [...d[0]].length <= 3 && r.hit[d[0]]);
        $(el, '.out').innerHTML = r.out.map(x => Array.isArray(x) ? `<mark title="元：${esc(x[0])}">${esc(x[1])}</mark>` : esc(x)).join('');
        verdict($(el, '.res'), short.length ? 'warn' : n ? 'ok' : '', `<b>${n} か所</b>を直しました。` + (short.length ? `「${short.map(d => esc(d[0])).join('」「')}」は短い言葉なので、<b>別の言葉まで変わっていないか</b>を見ます。「サイトさん」のように、前後の字も入れると安全です。` : n ? '色の付いた所が、直した言葉です。' : '') + (no.length ? `<br>1度も出てこなかった言葉：${no.map(d => esc(d[0])).join('・')}` : '')); };
      a.oninput = b.oninput = run; run(); }),
    desc:'同じ名前は、同じまちがい方をくり返します。<b>「まちがい=正しい」の一覧</b>にして、まとめて直すのが確実です。用語集の「サイトさん」を「サイト」に変えてみてください。「資料は、サイトに置いて」まで人の名前に変わります。短い言葉の置きかえは、あふれるものだと考えます。',
    prompt:'この文字起こし（貼る）に、用語集（貼る。まちがい=正しい の形）を当てて。長い言葉から先に置きかえ、3文字以下の言葉は1か所ずつ前後の文を見て決めて。直した場所と数、迷って直さなかった場所を表で出して。' },
  { name:'文字起こしの、まちがいの割合を出す', en:'Character error rate (CER)', h:420, wide:true, tags:['体験'],
    demo:kt('<div class="nx-meetings-two"><label>人が聞いて書いた文（正しい）<textarea class="kt-in a" spellcheck="false"></textarea></label><label>機械の文字起こし<textarea class="kt-in b" spellcheck="false"></textarea></label></div><div class="nx-meetings-out out"></div><div class="mt-est es"></div><div class="kt-verdict res"></div>'),
    init:mount((el) => { const a = $(el, '.a'), b = $(el, '.b'); a.value = CA; b.value = CB;
      const run = () => { const r = cer(a.value.slice(0, 400), b.value.slice(0, 400)), c = (k) => r.ops.filter(o => o[0] === k).length; if (!r.n){ $(el, '.out').textContent = ''; $(el, '.es').innerHTML = ''; return verdict($(el, '.res'), '', '左に、正しい文を入れます。'); }
        $(el, '.out').innerHTML = r.ops.map(o => o[0] === '=' ? esc(o[1]) : o[0] === 'sub' ? `<mark class="no"><del>${esc(o[1])}</del>${esc(o[2])}</mark>` : o[0] === 'del' ? `<mark class="no"><del>${esc(o[1])}</del></mark>` : `<mark>${esc(o[1])}</mark>`).join('');
        const p = r.wrong / r.n * 100; $(el, '.es').innerHTML = `<div><small>まちがいの割合</small><b>${p.toFixed(1)}%</b></div><div><small>ちがう字</small><b>${c('sub')}</b></div><div><small>抜けた字</small><b>${c('del')}</b></div><div><small>余分な字</small><b>${c('ins')}</b></div>`;
        verdict($(el, '.res'), r.wrong ? 'warn' : 'ok', r.wrong ? `${r.n} 字のうち、${r.wrong} 字を直すと正しい文になります。<b>割合が小さくても、直す字が名前や日付なら大きなまちがい</b>です。赤い所が、どの言葉に当たっているかを見ます。` : '✓ 句読点を除いて、同じ文です。'); };
      a.oninput = b.oninput = run; run(); }),
    desc:'<b>文字誤り率（CER）</b>は、まちがえた字・抜けた字・余分な字の合計を、正しい文の字数で割った値です。道具を選ぶ時は、宣伝の数字ではなく、<b>自分の会議の録音を3分だけ</b>人が書き起こして比べます。この見本は、句読点と空白を数えません。',
    prompt:'同じ3分の録音を、2つの道具で文字起こしした。人が書いた正しい文（貼る）と比べて、文字誤り率（CER）を Python で計算して。句読点と空白は除いて。割合のほかに、人の名前・日付・数字をまちがえた所を、道具ごとに一覧にして。' },
  { name:'話した人の名前を入れて、発言の量を見る', en:'Speaker labels & talk share', h:470, wide:true, tags:['体験'],
    demo:kt(`<style>.nx-meetings-sp{ display:grid; gap:10px; } .nx-meetings-sp > div{ display:grid; grid-template-columns:4.4em minmax(6em, 11em) minmax(0, 1fr) 3.4em; gap:10px; align-items:center; color:var(--stage-ink); font-size:13.5px; } .nx-meetings-sp input{ min-height:44px; } .nx-meetings-sp i{ display:block; height:14px; border-radius:2px; background:var(--accent); } .nx-meetings-sp em{ font:700 13.5px var(--mono); text-align:end; }
@media (max-width:480px){ .nx-meetings-sp > div{ grid-template-columns:4em minmax(0, 1fr) 3.4em; } .nx-meetings-sp .bar{ grid-column:1 / -1; grid-row:2; } }</style><textarea class="kt-in src" spellcheck="false" aria-label="話者つきの文字起こし"></textarea><div class="nx-meetings-sp"></div><div class="nx-meetings-out out"></div><div class="kt-verdict res"></div>`),
    init:mount((el) => { const ta = $(el, '.src'), box = $(el, '.nx-meetings-sp'), name = { '話者1':'司会 山口', '話者2':'受付 小川' }; ta.value = SP0; let keys = '';
      const parse = () => ta.value.split('\n').map(l => l.match(/^\s*([^：:]{1,12})[：:]\s*(.*)$/)).filter(Boolean).map(m => [m[1].trim(), m[2]]);
      const paint = () => { const L = parse(), sum = {}, turn = {}; L.forEach(([w, t]) => { sum[w] = (sum[w] || 0) + [...t].length; turn[w] = (turn[w] || 0) + 1; }); const all = Object.values(sum).reduce((a, b) => a + b, 0) || 1, ks = Object.keys(sum);
        if (ks.join('|') !== keys){ keys = ks.join('|'); box.innerHTML = ks.map(k => `<div><b>${esc(k)}</b><input class="kt-in" data-k="${esc(k)}" value="${esc(name[k] || '')}" placeholder="名前" aria-label="${esc(k)}の名前"><span class="bar"><i></i></span><em></em></div>`).join(''); $$(box, 'input').forEach(x => { x.oninput = () => { name[x.dataset.k] = x.value.trim(); paint(); }; }); }
        [...box.children].forEach((d, i) => { const p = sum[ks[i]] / all * 100; $(d, 'i').style.width = Math.max(1, p) + '%'; $(d, 'em').textContent = Math.round(p) + '%'; });
        $(el, '.out').innerHTML = L.map(([w, t]) => `<b>${esc(name[w] || w)}</b>：${esc(t)}`).join('\n'); const no = ks.filter(k => !name[k]);
        verdict($(el, '.res'), !ks.length ? '' : no.length ? 'warn' : 'ok', !ks.length ? '「話者1：〜」の形で書きます。' : no.length ? `<b>${no.map(esc).join('・')}</b> の名前がまだです。声を聞いて確かめてから入れます。話の中身だけで決めると、取りちがえます。` : `✓ ${ks.length} 人の名前が入りました。字の量は、話した長さのだいたいの目安です。少ない人に、あとで一言たずねます。`); };
      ta.oninput = paint; paint(); }),
    desc:'話者分けの機能は「話者1」のように<b>声のちがい</b>を分けるだけで、名前は人が入れます。最初に全員が名乗ると、当てはめが楽になります。発言の量は、良し悪しの点数ではありません。ほとんど話していない人がいたら、反対や心配が言えていないかもしれない、というしるしに使います。',
    prompt:'この文字起こし（話者1〜3）に名前を入れて。録音の最初で、順に山口・小川・西田と名乗っている。話の中身から見て名前が合わなそうな発言は、直さずに「要確認」の印を付けて一覧にして。発言の量の割合も出して。' },
]);
NX.into('transcribe', '文字起こしの要点', [
  T('先に、出てくる言葉を教える', 'Initial prompt', '文字起こしの道具には、<b>最初に言葉の手がかりを渡せる</b>物があります。Whisper では <code>--initial_prompt</code> に、人の名前や商品名を入れた短い文を書きます。ふつうは最初の部分にだけ効くので、長い録音では、用語集での直しも合わせて使います。',
    'この会議に出てくる名前と言葉（貼る）から、Whisper の initial_prompt に入れる文を作って。一覧ではなく、実際の会話にありそうな自然な2文にして。表記は正しい漢字で。使う命令も、日本語の指定を入れて書いて。', ['精度'], Object.assign({ code:'whisper kaigi.mp3 --language Japanese --model turbo \\\n  --initial_prompt "春ノ樹の導入について、斎藤さんと小川さんが話します。"', codeLabel:'ターミナル' }, src(WHISPER, ['whisper：transcribe.py の引数', 'https://github.com/openai/whisper/blob/main/whisper/transcribe.py']))),
  T('静かな所に出てくる、言っていない文', 'Hallucination in silence', '音声認識の AI は、<b>だれも話していない所に、それらしい文を書く</b>ことがあります。会議の前後の無音や、休憩の間に出やすく、同じ文のくり返しも目印です。長い無音を先に切り取り、不自然な文は時刻を見て聞き直します。',
    'この文字起こし（時刻つき。貼る）から、だれも話していないのに書かれたらしい所を探して。目印は、同じ文のくり返し・前後と関係の無いあいさつ・無音の後の1文。消さずに、時刻と理由の一覧にして。', ['気をつける'], src(['whisper：transcribe.py の引数（hallucination_silence_threshold）', 'https://github.com/openai/whisper/blob/main/whisper/transcribe.py'])),
  T('速いモデルと、正確なモデル', 'Model size', 'Whisper には大きさのちがうモデルがあり、<b>大きいほど正確で、遅く、メモリも要ります</b>。turbo は large を速くした物で、正確さの落ち方は小さいとされています。ただし、turbo は英語への翻訳には使えません。まず turbo で試し、大事な所だけ large でもう一度文字にします。',
    '自分のパソコン（メモリとグラフィックの部品を書く）で Whisper を動かしたい。使えるモデルを大きさの順に並べ、60分の日本語の会議なら、どれから試すとよいかを理由と一緒に教えて。3分だけ切り出して試す命令も書いて。', ['道具'], src(WHISPER)),
  T('音声だけの番組にも、文字を付ける', 'Transcript', '話した言葉を文字にしたページ（<b>トランスクリプト</b>）は、耳が聞こえない人・聞こえにくい人のほか、音を出せない人や、読むほうが早い人にも役立ちます。笑い声や拍手のような、<b>中身に関わる音</b>も［拍手］のように書きます。',
    'この番組の文字起こし（貼る）を、公開するページ用に整えて。見出しを話題ごとに付け、話す人の名前を太字に。中身に関わる音は［ ］で残し、言いまちがいの直しは最小限に。最初に、内容が分かる3行を付けて。', ['公開'], src(['W3C WAI：Transcripts', 'https://www.w3.org/WAI/media/av/transcripts/'])),
]);

/* ---------- 議事録 ---------- */
const DC0 = '受付の試しは、来週の月曜日から1週間で進めることに決まりました。\n費用は、10万円くらいかなと思います。\n番号札は、小川さんが金曜日までに用意します。\n看板の色は、次回までに考えます。\n待ち時間が短くなったという声が多くありました。\n台帳は、紙をやめて表計算にします。';
const MAYBE = /(かな|かも|くらい|ぐらい|思います|と思う|検討|考えます|考える|次回|未定|たぶん|できれば|でしょうか|\?|？)/, FIXED = /(決まりました|決まった|決定|合意|ことにします|ことになりました|をやめて|にします|で進めます|とします)/;
function sortMin(text){
  return text.replace(/\r/g, '').split(/(?<=[。？?])|\n/).map(s => s.trim()).filter(Boolean).map(s => { const a = MTC.actions(s)[0], m = s.match(MAYBE), f = s.match(FIXED);
    if (m && !(f && /決ま|決定/.test(f[0]))) return { s, k:'open', why:m[0] }; if (a && a.who) return { s, k:'todo', why:a.who, miss:a.miss }; if (f) return { s, k:'done', why:f[0] }; if (a) return { s, k:'todo', why:'〜します', miss:a.miss }; return { s, k:'talk', why:'' }; });
}
NX.into('minutes', '触って理解する', [
  { name:'「決まった」と「まだ」を分ける', en:'Decisions vs. open questions', h:460, wide:true, tags:['体験'],
    demo:kt('<textarea class="kt-in src" spellcheck="false" aria-label="会議で出た文"></textarea><ul class="nx-meetings-list out"></ul><div class="kt-verdict res"></div>'),
    init:mount((el) => { const ta = $(el, '.src'); ta.value = DC0; const G = [['done', '決まったこと', 'ok'], ['todo', 'やること', 'ok'], ['open', '決まっていないこと', 'warn'], ['talk', '話に出たこと', '']];
      const run = () => { const r = sortMin(ta.value), mark = (x) => x.why && x.s.includes(x.why) ? esc(x.s).replace(esc(x.why), `<u>${esc(x.why)}</u>`) : esc(x.s);
        $(el, '.out').innerHTML = G.map(([k, t, c]) => { const L = r.filter(x => x.k === k); return `<li><b class="${c}">${t}（${L.length}）</b>${L.map(x => `<span>・${mark(x)}${x.miss && x.miss.length ? ` <small class="warn">抜け：${x.miss.map(esc).join('・')}</small>` : ''}</span>`).join('') || '<small>なし</small>'}</li>`; }).join('');
        const o = r.filter(x => x.k === 'open').length; verdict($(el, '.res'), o ? 'warn' : r.length ? 'ok' : '', o ? `<b>${o} 件</b>は、まだ決まっていません。次に決める日と、決める人を書き足します。下線は、分ける手がかりにした言葉です。` : r.length ? '✓ あいまいな言い方の文はありません。' : '会議で出た文を入れます。'); };
      ta.oninput = run; run(); }),
    desc:'「〜かな」「〜くらい」「検討します」は、<b>まだ決まっていない</b>しるしです。人は会議の空気で分かりますが、文字だけを読む AI は「費用は10万円」と書いてしまうことがあります。会議の中で「決めます。〜で進めます」と言い切ると、記録も確かになります。この見本は、言葉の形だけで分けています。',
    prompt:'この文字起こし（貼る）を「決まったこと・やること・決まっていないこと・話に出たこと」の4つに分けて。「〜かな」「〜くらい」「検討」の付く文は、決まったことに入れないで。1件ごとに、そう分けた元の発言をそのまま1文付けて。' },
]);
NX.into('minutes', '議事録の要点', [
  T('決まったことを、1か所にためる', 'Decision log', '議事録が増えると、「いつ、なぜ決めたか」を探せなくなります。<b>日付・決めたこと・理由・決めた人</b>の4列の表を1つ作り、会議のたびに1行ずつ足します。決め直した時は、前の行を消さずに「変えた」と書いて新しい行を足します。',
    'この3回分の議事録（貼る）から、決まったことだけを抜き出して1つの表にして。列は「日付・決めたこと・理由・決めた人・元の議事録」。前の決定を変えた物は、前の行を残したまま「○月○日に変更」と書いて。理由が書かれていない物は〈理由なし〉に。', ['最重要','整理']),
  T('理由も1行残す', 'Rationale', '決めたことだけの記録は、半年後に同じ話し合いをくり返すもとになります。<b>なぜそれにしたか、何をやめたか</b>を1行だけ足します。長い経緯は要りません。「安いから」ではなく「2案のうち、1週間で試せるほうを選んだ」のように、比べた相手も書きます。',
    'この議事録（貼る）の「決まったこと」のそれぞれに、理由を1行ずつ足して。書くのは文字起こしに出てきた理由だけ。選ばなかった案があれば、その名前も入れて。理由が話に出ていない物は、作らずに「理由は話に出ていない」と書いて。', ['書き方']),
  T('会議の種類で、形を変える', 'Minutes by meeting type', '毎週の集まりは「前回のやること・進み具合・困りごと」、お客さんとの話は「相手の困りごと・約束したこと・次の連絡」、取材は「話した言葉・時刻」が中心です。<b>1つの形ですませようとすると、大事な欄が空きます</b>。',
    'うちの会議は4種類（毎週の集まり・お客さんとの打ち合わせ・1対1・取材）。それぞれの議事録の形を、見出し4つまでで作って。どの見出しも、書く例を1行付けて。4つに共通する欄は、同じ名前にして。', ['型']),
  T('始まりに、前回のやることを読む', 'Review last actions', '議事録のいちばんの使い道は、<b>次の会議の最初の3分</b>です。前回のやることを1つずつ「終わった・途中・やめる」に分けます。2回続けて「途中」の物は、小さく分けるか、やめることを決めます。',
    '前回の議事録（貼る）のやることと、今回の文字起こし（貼る）の最初の5分を突き合わせて。「終わった・途中・話に出なかった」に分けた表にして。話に出なかった物は、次に聞く文も1つずつ付けて。', ['進め方']),
  T('法律で作り方が決まっている議事録', 'Statutory minutes', '株式会社の<b>株主総会</b>（会社法318条）と<b>取締役会</b>（369条）の議事録は、作ることが法律で決まっています。書く中身も法務省令で決められ、取締役会では、書面なら出席した取締役と監査役の署名か記名押印が要ります。AI の下書きだけで済ませず、司法書士・弁護士や社内の担当に確かめます。',
    'この会議は、株式会社の取締役会に当たる。AI で下書きを作る前に、担当の人へ確かめる事を質問の形で10個並べて。法律の答えは書かず、「どの条文や社内の決まりを見ればよいか」だけを添えて。', ['決まり'], src(['e-Gov 法令検索：会社法', 'https://laws.e-gov.go.jp/law/417AC0000000086'])),
]);

/* ---------- 読み上げ ---------- */
const VO0 = '5月10日の講習会は、3Fの工房で行います。生物の先生が、30分お話しします。\n人気のため、お早めにおこしください。', VD0 = '5月10日=ごがつとおか\n3F=さんがい\n生物=せいぶつ\n工房=こうぼう';
NX.into('voice', '触って理解する', [
  { name:'読み方を指定して、秒数を出す', en:'SSML pronunciation', h:470, wide:true, tags:['体験'],
    demo:kt('<div class="nx-meetings-two"><label>読み上げる文<textarea class="kt-in a" spellcheck="false"></textarea></label><label>読み方（言葉=よみ）<textarea class="kt-in b" spellcheck="false"></textarea></label></div><div class="mt-ctl"><b>読む速さ</b><input type="range" class="sp" min="200" max="450" step="10" value="300" aria-label="1分に読む字数"><em></em></div><pre class="kt-code out" aria-label="読み上げの指定"></pre><div class="kt-verdict res"></div>'),
    init:mount((el) => { const a = $(el, '.a'), b = $(el, '.b'), sp = $(el, '.sp'); a.value = VO0; b.value = VD0;
      const run = () => { const r = gloss(a.value, b.value), v = +sp.value; sp.nextElementSibling.textContent = v + '字/分'; const say = r.out.map(x => Array.isArray(x) ? x[1] : x).join(''), n = [...say.replace(/[\s、。]/g, '')].length, stop = (say.match(/。/g) || []).length, sec = n / v * 60;
        $(el, '.out').textContent = '<speak>\n' + r.out.map(x => Array.isArray(x) ? `<sub alias="${esc(x[1])}">${esc(x[0])}</sub>` : esc(x)).join('').split('\n').map(l => '  ' + l).join('\n  <break time="500ms"/>\n') + '\n</speak>';
        const left = [...new Set(r.out.filter(x => !Array.isArray(x)).join('').match(/\d+[^\d\s、。]?|[A-Za-z]+|人気|今日|明日|行った|辛い|上手/g) || [])];
        verdict($(el, '.res'), left.length ? 'warn' : 'ok', `読むと、およそ <b>${Math.round(sec + stop * .5)} 秒</b>（${n} 字、文の切れ目 ${stop} か所）。漢字も1字と数えているので、実際は少し長くなります。` + (left.length ? `<br>読み方が分かれやすい所が残っています：<b>${left.map(esc).join('・')}</b>。聞いて確かめるか、右の欄に足します。` : '<br>✓ 数字・英字に、読み方が付いています。')); };
      a.oninput = b.oninput = sp.oninput = run; run(); }),
    desc:'<b>SSML</b> は、読み上げの声に「ここは、こう読む」「ここで間を取る」と伝える書き方です。<code>&lt;sub alias="よみ"&gt;</code> が読みかえ、<code>&lt;break&gt;</code> が間。字幕には元の漢字を残せるので、全部をひらがなに直すより扱いやすくなります。使える命令は、読み上げの道具ごとにちがいます。',
    prompt:'この原稿（貼る）を、読み上げ用の SSML にして。日付・数字・英字・読みが2つある漢字（人気、生物など）には <sub alias> で読みを付け、段落の間は0.5秒空けて。読みに自信が無い言葉は、一覧にして私に聞いて。使う道具は（名前）なので、使える命令だけで書いて。', ...src(['W3C：Speech Synthesis Markup Language (SSML) 1.1', 'https://www.w3.org/TR/speech-synthesis11/']) },
]);
NX.into('voice', '声の要点', [
  T('講演の録音は、話した人の作品', 'Copyright in speeches', '著作権法は、作品の例に<b>「講演」</b>を挙げています（第10条）。文字に起こしても、録音のままでも、公開や配布には話した人の了解が要るのがふつうです。了解は「どこに・いつまで・文字か音か」まで分けて取ります。迷う時は、社内の担当や専門家に相談します。',
    '講演の録音を、社内だけで見せる場合と、Web で公開する場合に分けて、講師にお願いする文を作って。録音・文字起こし・要約・切り抜きのそれぞれについて、よいかどうかを選べる表を付けて。公開をやめたい時の連絡先の欄も。', ['決まり'], src(['e-Gov 法令検索：著作権法', 'https://laws.e-gov.go.jp/law/345AC0000000048'])),
  T('耳で聞く原稿は、文を短くする', 'Writing for the ear', '読む文は戻って読み直せますが、聞く文は戻れません。<b>1文に1つの話</b>、いちばん言いたい事は最初に置きます。「前者・後者」「以下のとおり」「（ ）の中の説明」は、耳だと分からなくなるので、言葉を言い直します。',
    'この案内文（貼る）を、館内放送で流す30秒の原稿にして。1文は30字まで、同じ音で意味がちがう言葉は言いかえて。日時と場所は2回言って。「以下」「前者」「かっこ」は使わないで。', ['書き方']),
]);

/* ---------- 会議の道具 ---------- */
const VT0 = '0:00 それでは、受付の件から始めます。\n0:04 先週、朝の1時間だけ試しました。待つ人は減りましたが、番号札を取り忘れる人が5人いました。\n0:12 札の置き場所が、見えにくいと思います。\n0:15 では、入口の横に移します。';
const stamp = (s, c) => { const z = (n, w) => String(n).padStart(w, '0'), ms = Math.round(s * 1000); return `${z(Math.floor(ms / 36e5), 2)}:${z(Math.floor(ms / 6e4) % 60, 2)}:${z(Math.floor(ms / 1000) % 60, 2)}${c}${z(ms % 1000, 3)}`; };
NX.add('tools', { before:'道具の要点', title:'触って理解する', layout:'cards lg', items:[
  { name:'時刻つきの記録を、字幕のファイルにする', en:'Transcript to SRT / WebVTT', h:470, wide:true, tags:['体験'],
    demo:kt('<div class="kt-row"><b class="mt-k">形</b><span class="s1"></span></div><textarea class="kt-in src" spellcheck="false" aria-label="時刻つきの文字起こし"></textarea><div class="mt-ctl"><b>1行の字数</b><input type="range" class="w" min="12" max="30" step="1" value="20" aria-label="字幕1行の字数"><em></em><b>1秒に読む字数</b><input type="range" class="v" min="3" max="12" step="0.5" value="6" aria-label="1秒に読める字数の上限"><em></em></div><pre class="kt-code out" aria-label="できた字幕"></pre><div class="kt-verdict res"></div>'),
    init:mount((el) => { let vtt = false; const ta = $(el, '.src'), w = $(el, '.w'), v = $(el, '.v'); ta.value = VT0;
      const run = () => { const W = Math.max(1, +w.value || 20), V = Math.max(1, +v.value || 6); w.nextElementSibling.textContent = W + '字'; v.nextElementSibling.textContent = V + '字';
        const L = ta.value.split('\n').map(l => l.match(/^\s*(?:(\d+):)?(\d{1,2}):(\d{2})\s+(.+)$/)).filter(Boolean).map(m => ({ t:(+(m[1] || 0)) * 3600 + +m[2] * 60 + +m[3], s:m[4].trim() })), back = L.some((x, i) => i && x.t <= L[i - 1].t), fast = [], tall = [];
        const cues = L.map((x, i) => { const end = i < L.length - 1 ? L[i + 1].t : x.t + Math.max(2, [...x.s].length / V), c = [...x.s], rows = []; for (let k = 0; k < c.length; k += W) rows.push(c.slice(k, k + W).join('')); if (c.length / Math.max(.1, end - x.t) > V) fast.push(i + 1); if (rows.length > 2) tall.push(i + 1); return `${vtt ? '' : i + 1 + '\n'}${stamp(x.t, vtt ? '.' : ',')} --> ${stamp(end, vtt ? '.' : ',')}\n${rows.join('\n')}`; });
        $(el, '.out').textContent = (vtt ? 'WEBVTT\n\n' : '') + cues.join('\n\n');
        verdict($(el, '.res'), back ? 'bad' : fast.length || tall.length ? 'warn' : L.length ? 'ok' : '', back ? '<b>時刻が前へ戻っている行</b>があります。順番を直します。' : !L.length ? '「0:04 話した言葉」の形で、1行に1つ書きます。' : fast.length || tall.length ? (fast.length ? `<b>${fast.join('・')} 番目</b>は、出ている時間に読み切れません。` : '') + (tall.length ? `<b>${tall.join('・')} 番目</b>は3行以上になります。` : '') + '文を分けて、時刻をもう1つ足します。' : `✓ ${L.length} つの字幕ができました。`); };
      ta.oninput = w.oninput = v.oninput = run; $(el, '.s1').replaceWith(seg(['SRT（動画の道具）', 'WebVTT（Web のページ）'], i => { vtt = !!i; run(); }).el); }),
    desc:'字幕のファイルは、<b>始まり --&gt; 終わり</b> の時刻と、出す文を並べたただの文字です。SRT は番号が付いて時刻の区切りが <code>,</code>、WebVTT は1行目に <code>WEBVTT</code> と書いて区切りは <code>.</code> です。取りちがえると読みこめません。1秒に読む字数は、見る人に合わせて変えます。',
    prompt:'この時刻つきの文字起こし（貼る）を、WebVTT の字幕にして。1行20字まで、1つの字幕は2行まで。読み切れない所は、意味の切れ目で2つに分けて時刻を足して。言葉の途中で行を分けないで。最後に、分けた所の一覧を出して。', ...src(['MDN：WebVTT の形式', 'https://developer.mozilla.org/en-US/docs/Web/API/WebVTT_API/Web_Video_Text_Tracks_Format']) },
] });
NX.into('tools', '道具の要点', [
  T('ブラウザの音声入力は、声を外へ送ることがある', 'Browser speech recognition', 'ブラウザの音声認識（SpeechRecognition）は、<b>声をインターネットの先の窓口へ送って文字にする</b>物があります。その場合は、つながっていないと動きません。会議の声を入れる道具を AI に作ってもらう時は、声がどこへ行くかを先に聞きます。端末の中だけで処理する指定（processLocally）もありますが、使えるブラウザは限られます。',
    '声を文字にする小さな Web ページを作って。ブラウザの SpeechRecognition を使い、日本語で、途中の文も灰色で出して。声が外へ送られるかもしれないことを、始めるボタンの横に書いて。使えないブラウザでは、文字の入力欄だけを出して。', ['気をつける'], src(['MDN：SpeechRecognition', 'https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition'])),
  T('文字起こしを、ファイルで受け取る', 'Export a transcript', '会議の道具の中だけで読んでいると、会議が消えた時に一緒になくなることがあります。Teams では、会議の後に <b>.docx（文書）か .vtt（時刻つき）</b>で受け取れ、ふつうは開いた人と共同の開催者が使えます。AI に渡すなら、時刻の残る .vtt のほうが、元の発言を探せます。',
    'Teams から受け取った .vtt の文字起こし（貼る）を、読みやすい形にして。続けて同じ人が話している所は1つにまとめ、時刻は話題が変わる所だけに残して。話した言葉は変えないで。', ['道具'], src(['Microsoft サポート：Teams 会議でライブ トランスクリプトを開始、停止、ダウンロードする', 'https://support.microsoft.com/ja-jp/office/dc1a8f23-2e20-4684-885e-2152e06a4a8b'])),
  T('知らない参加者が、記録の道具のことがある', 'Meeting bots', '参加者の代わりに、<b>記録をする道具（ボット）が会議に入ってくる</b>ことがあります。名前の一覧に見なれない物があったら、だれの物か、記録がどこへ行くかを聞きます。開く人は「記録の道具を入れる時は先に知らせる」と案内に書いておきます。',
    'オンライン会議の案内に入れる、記録の道具についてのお願いを3行で書いて。記録の道具（ボット）を入れる時は先に知らせること、会議の記録はこちらで取って配ること、の2つ。強すぎない言い方で。', ['気をつける']),
]);

/* ---------- AI に頼む ---------- */
const LONG = Array.from({ length:4 }, (_, r) => SP0.split('\n').map((l, i) => l.replace(/話者(\d)/, (m, d) => ['山口', '小川', '西田'][d - 1]) + (i === 1 ? ['受付の人は、案内に回れました。', '2日目は雨で、来る人が少なめでした。', '3日目は、札の順番をまちがえた人もいました。', '4日目は、いちばん混んだ時で8人待ちでした。'][r] : ''))).flat().join('\n');
// 発言の切れ目で分ける。lap は、前の部分の終わりを次の始まりにも入れる発言の数
function chunk(text, size, lap){
  const T = text.split('\n').filter(l => l.trim()), out = []; let i = 0;
  while (i < T.length){ let n = 0, j = i; while (j < T.length && (j === i || n + T[j].length <= size)) n += T[j++].length; out.push({ from:i, to:j, n, over:T[i].length > size }); if (j >= T.length) break; i = Math.max(i + 1, j - lap); }
  return { T, out };
}
NX.into('ai', '触って理解する', [
  { name:'長い記録を、話の切れ目で分ける', en:'Chunking a long transcript', h:480, wide:true, tags:['体験'],
    demo:kt('<textarea class="kt-in src" spellcheck="false" aria-label="長い文字起こし" style="max-height:9lh"></textarea><div class="mt-ctl"><b>1つの量</b><input type="range" class="z" min="100" max="600" step="20" value="260" aria-label="1つの部分の字数"><em></em><b>重ねる発言</b><input type="range" class="p" min="0" max="3" step="1" value="1" aria-label="前の部分と重ねる発言の数"><em></em></div><ol class="nx-meetings-list out"></ol><div class="kt-verdict res"></div>'),
    init:mount((el) => { const ta = $(el, '.src'), z = $(el, '.z'), p = $(el, '.p'); ta.value = LONG;
      const run = () => { const S = +z.value, P = +p.value, r = chunk(ta.value, S, P); z.nextElementSibling.textContent = S + '字'; p.nextElementSibling.textContent = P + 'つ'; const all = r.T.reduce((a, l) => a + l.length, 0), sent = r.out.reduce((a, c) => a + c.n, 0), cut = (s) => esc([...s].slice(0, 22).join('')) + ([...s].length > 22 ? '…' : '');
        $(el, '.out').innerHTML = r.out.map((c, i) => `<li><b>${i + 1}つ目 <small>${c.to - c.from} 発言・${c.n} 字</small></b><span>${cut(r.T[c.from])} <small>〜</small> ${cut(r.T[c.to - 1])}</span></li>`).join('');
        const full = MTC.estimate(60, 300); verdict($(el, '.res'), P ? 'ok' : 'warn', `${all} 字を <b>${r.out.length} つ</b>に分けました。重ねた分を入れて、渡すのは ${sent} 字です。` + (P ? '前の終わりを少し重ねると、「それ」「さっきの件」が何のことか伝わります。' : '<b>重なりがない</b>と、質問と答えが別々の部分に分かれ、答えだけが残ることがあります。') + `<br>60分の会議は、およそ ${full.chars.toLocaleString()} 字（1分300字の目安）です。`); };
      ta.oninput = z.oninput = p.oninput = run; run(); }),
    desc:'長い記録を一度に渡すと、まん中の話が抜けることがあります。<b>発言の切れ目で分け、終わりの1〜2発言を次にも入れ</b>、部分ごとに「決まったこと・やること」を抜き出してから、最後に1つへまとめます。字数だけで切ると、発言の途中で切れて、だれの言葉か分からなくなります。',
    prompt:'この文字起こし（貼る）は長いので、2段階で進めて。1段目：発言の切れ目で5つに分け、終わりの2発言は次にも重ねて、部分ごとに「決まったこと・やること・決まっていないこと」を元の発言つきで抜き出す。2段目：重なりを除いて1つにまとめ、後の発言で変わった決定は、新しいほうだけを残す。' },
]);
NX.into('ai', '頼み方', [
  T('時刻つきで、根拠を出してもらう', 'Cite timestamps', '「予算は10万円に決定」とだけ書かれても、確かめようがありません。<b>まとめの1行ごとに、元の発言と時刻</b>を付けてもらうと、録音のその場所だけを聞けば済みます。時刻が書けない行は、AI が作った文かもしれません。',
    'この時刻つきの文字起こし（貼る）から議事録を作って。決まったこと・やることの1行ごとに、根拠の発言をそのまま1文と、時刻（00:12:30 の形）を付けて。根拠の発言が見つからない行は書かないで。', ['最重要']),
  T('名前を伏せてから渡す', 'Pseudonymize first', '個人情報保護委員会は、生成AIに個人情報を入れる時は<b>目的に必要な範囲かをよく確かめる</b>よう注意しています。仕事の記録は、名前を「参加者A」に、会社名を「取引先1」に置きかえてから渡し、対応表は手元に残します。会社で決まりがあれば、そちらが先です。',
    'この文字起こしの人の名前・会社名・電話番号・住所を、「参加者A」「取引先1」のような記号に置きかえる Python を書いて。対応表は別のファイルに保存し、AI の答えを受け取った後に元へ戻す処理も付けて。私のパソコンの中だけで動く形で。', ['気をつける'], src(['個人情報保護委員会：生成AIサービスの利用に関する注意喚起等', 'https://www.ppc.go.jp/news/careful_information/230602_AI_utilize_alert/'])),
  T('気持ちや評価は、書かせない', 'No sentiment labels', '「Aさんは不満そうだった」「やる気が低い」のような文は、<b>AI の想像</b>で、配ると人を傷つけます。書くのは、口に出された言葉と決まったことだけにします。反対の意見は「〜の心配が出た」と、人ではなく中身で書きます。',
    'この議事録の下書き（貼る）から、人の気持ち・性格・やる気を推し量った文を見つけて。消すか、「〜という心配が出た」のような中身だけの文に直して。発言した人の名前を残すべき所（約束・担当）は、そのままにして。', ['気をつける']),
  T('出ていない人のための版を作る', 'Briefing for absentees', '休んだ人が知りたいのは、話の流れより<b>「自分に関係ある所はどこか」</b>です。その人の担当や、前に気にしていた事を伝えて、関係する所だけを抜いてもらいます。返事が要る事は、最後に質問の形で並べます。',
    'この議事録（貼る）を、会議を休んだ受付係の人に送る文にして。受付に関係する決定・その人にお願いしたい事・返事がほしい質問の3つだけ。200字以内で、くわしい議事録の場所を最後に1行。', ['使い分け']),
]);
})();

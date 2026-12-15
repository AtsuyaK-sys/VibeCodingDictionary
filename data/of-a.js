/* 事務・段取り辞典 — A: はじめる / メール / 日程調整 */
(function(){
const { $, $$, esc } = KIT;
const S = (title, items, note) => ({ title, note, layout:'rows', items });
const C = (title, items, note, lg) => ({ title, note, layout:lg ? 'cards lg' : 'cards', items });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
function sorter(el, rows, opts){
  const box = $(el, '.qz'), res = $(el, '.res'); const done = {};
  box.innerHTML = rows.map(([q], i) => `<div class="of-q" data-i="${i}"><span>${q}</span><div class="of-qb">${opts.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join('')}</div><small></small></div>`).join('');
  const score = () => { const n = Object.keys(done).length, ok = Object.values(done).filter(Boolean).length; verdict(res, n < rows.length ? '' : ok === rows.length ? 'ok' : 'warn', n < rows.length ? `${n} / ${rows.length} 問に答えました。` : `<b>${ok} / ${rows.length} 問 正解</b>。${ok === rows.length ? 'すべて正解です。' : '解説を読んで、選び直せます。'}`); };
  $$(box, '.of-q').forEach(q => $$(q, 'button').forEach(b => b.onclick = () => {
    const i = +q.dataset.i, j = +b.dataset.j, r = rows[i], ok = j === r[1];
    $$(q, 'button').forEach(x => x.classList.remove('ok', 'bad')); b.classList.add(ok ? 'ok' : 'bad');
    q.classList.toggle('ok', ok); q.classList.toggle('bad', !ok);
    $(q, 'small').innerHTML = (ok ? '✓ ' : `✗ 答えは「${opts[r[1]]}」。`) + r[2]; done[i] = ok; score(); }));
  score();
}
window.OFX = { S, C, T, verdict, sorter };

/* ================= 1. はじめる ================= */
const JOB = [
  ['取引先へのお詫びメールの下書きを作ってもらう', 0, '下書きは AI に任せ、事実と言い方を自分で確かめてから送ります。'],
  ['AI に、取引先へのメールを自動で送らせる', 1, '送るのは人が確かめてから。宛先や中身のまちがいは取り消せません。'],
  ['長い手順のメモを、番号付きの手順書に整えてもらう', 0, '整えるのは AI の得意な作業です。抜けた手順がないかは自分で確かめます。'],
  ['お客さまの名前と住所の一覧を、そのまま AI に貼って並べかえてもらう', 1, '個人の情報は、会社がその AI に入れてよいと決めているかを先に確かめます。'],
  ['来週のやることを並べて、何から手をつけるかを相談する', 0, '段取りの相談相手として使えます。決めるのは自分です。'],
];
TABS.push({ id:'start', label:'はじめる', icon:'▶',
  intro:'メール・日程の調整・やることの整理・書類づくりのような<b>事務と段取り</b>は、AI がいちばん手軽に時間を減らせる仕事です。そのぶん、<b>送る・決める・個人の情報</b>の3つは、人が受け持ちます。',
  sections:[
    C('触って理解する', [
      { name:'AI に任せてよい？', en:'What to delegate', h:380, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="of-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, JOB, ['任せてよい', '人がやる']),
        desc:'<b>下書き・整理・相談</b>は AI に、<b>送る・決める・個人の情報を入れる</b>は人が受け持ちます。とくにメールの送信や予定の確定は、取り消せないことが多いので、AI に自動でさせません。',
        prompt:'来週やることを書き出すので（貼る）、急ぎ・大事の2つで分けて、何から手をつけるとよいか提案して。決めるのは私なので、理由も書いて。' },
    ], null, true),
    S('事務で AI ができること', [
      T('メールの下書き', 'Draft emails', '用件・相手・言い方を伝えると、下書きを作ってくれます。Gmail や Outlook には、メールの画面から AI に下書きを頼める機能もあります（使える契約は道具で変わります）。', null, ['最重要']),
      T('日程の候補を出す', 'Scheduling', 'みんなの空いている時間から、候補を出したり、日程の調整のメールを書いたりします。'),
      T('やることの整理', 'Prioritize', 'やることの一覧を、急ぎ・大事で分けたり、小さな手順に分けたりします。'),
      T('書類と手順書', 'Documents & SOPs', '申請書の下書き・手順書・チェックリスト・表のまとめを作ります（「書類と手順」タブ）。'),
      T('個人の情報に気をつける', 'Personal data', 'お客さまの名前・住所・電話番号を AI に入れてよいかは、会社の決まりで決まります（<a href="ai-daily.html">AIの使い方辞典</a>）。', null, ['最重要']),
    ]),
  ]});

/* ================= 2. メール ================= */
const MAIL = { subject:'打ち合わせの日程について', body:'株式会社〇〇\n田中様\n\nいつもお世話になっております。\n資料を添付しますので、ご確認ください。\n打ち合わせは、12月15日（月）の14時からでお願いします。' };
TABS.push({ id:'mail', label:'メール', icon:'✉',
  intro:'AI の下書きは、文はきれいでも、<b>日付と曜日のずれ</b>・<b>添付のし忘れ</b>・<b>期限の書き忘れ</b>のような、事務のまちがいはそのまま残ります。送る前に、ここを確かめます。',
  sections:[
    C('触って理解する', [
      { name:'送る前のチェック', en:'Pre-send check', h:420, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><label class="of-l"><b>件名</b><input class="kt-in sj"></label><label class="of-l kt-grow"><b>本文</b><textarea class="kt-in bd of-body" spellcheck="false"></textarea></label><label class="of-at"><input type="checkbox" class="at"> ファイルを付けた</label><div class="of-iss is"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { $(el, '.sj').value = MAIL.subject; $(el, '.bd').value = MAIL.body; const Y = new Date().getFullYear();
          const run = () => { const r = OFC.mail({ subject:$(el, '.sj').value, body:$(el, '.bd').value, attached:$(el, '.at').checked }, Y);
            $(el, '.is').innerHTML = r.issues.slice(1).map(i => `<p class="${i[0]}">${esc(i[1])}</p>`).join('');
            verdict($(el, '.res'), r.worst, r.issues.length ? esc(r.issues[0][1]) + (r.issues.length > 1 ? `（ほか ${r.issues.length - 1} 件）` : '') : '✓ 件名・宛名・添付・期限・曜日に、抜けは見つかりません。'); };
          $(el, '.sj').oninput = $(el, '.bd').oninput = $(el, '.at').onchange = run; run(); },
        desc:`この見本は、<b>件名・宛名・添付・期限・日付と曜日</b>を確かめます。曜日は、今年のカレンダーで計算しています。「ファイルを付けた」に印を付けたり、曜日を直したりして、判定が変わるのを試してください。AI に下書きを頼むときも、日付は<b>曜日を付けずに</b>伝え、最後に自分でカレンダーを見て足すと安全です。`,
        prompt:'取引先の田中様へのメールの下書きを作って。用件は打ち合わせの日程の確認。候補は（日付）。資料を添付する。返事は（日付）までにほしい。ていねいだが、長すぎない言い方で。件名も付けて。' },
    ], null, true),
    S('メールの要点', [
      T('用件を最初に', 'Lead with the point', 'あいさつのあとすぐに、「〇〇のお願いです」と用件を書きます。AI の下書きは前置きが長くなりがちなので、「前置きは1行で」と頼みます。', null, ['最重要']),
      T('事実は自分で入れる', 'Facts are yours', '日付・金額・人の名前・約束したことは、AI が作ると、それらしいまちがいが入ります。下書きの中の事実は、すべて自分で確かめます。'),
      T('言い方を変えてもらう', 'Adjust tone', '「もっとやわらかく」「社内向けに短く」「英語で」のように、言い方だけを直してもらうのも得意です。'),
      T('お詫びと断り', 'Apologies & refusals', '言いにくいメールほど、AI の下書きが役に立ちます。ただし、相手の事情に合っているかは、自分の言葉で直します。'),
      T('送るのは自分', 'You hit send', '宛先（とくに CC・BCC）・添付・本文を確かめてから、自分で送ります。'),
    ]),
  ]});

/* ================= 3. 日程調整 ================= */
const SLOTS = ['月 午前', '月 午後', '火 午前', '火 午後', '水 午前', '水 午後', '木 午前', '木 午後', '金 午前', '金 午後'];
const PEOPLE = [['自分', [0, 1, 3, 5, 6, 9]], ['佐藤さん', [1, 3, 4, 5, 8]], ['鈴木さん', [1, 2, 5, 7, 9]]];
TABS.push({ id:'schedule', label:'日程調整', icon:'📅',
  intro:'何人かの日程を合わせるときは、<b>空いている時間を並べて、全員がそろう所</b>を探します。そろう時間がなければ、<b>1人だけ合わない時間</b>を候補にして相談します。',
  sections:[
    C('触って理解する', [
      { name:'全員がそろう時間', en:'Find a common slot', h:370, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="of-sch sc kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const ps = PEOPLE.map(([name, f]) => ({ name, free:new Set(f.map(i => SLOTS[i])) }));
          const draw = () => { const r = OFC.common(ps, SLOTS), nearS = new Map(r.near.map(n => [n.s, n.who]));
            $(el, '.sc').innerHTML = `<table><thead><tr><th>時間</th>${ps.map(p => `<th>${p.name}</th>`).join('')}<th>結果</th></tr></thead><tbody>${SLOTS.map(s => `<tr class="${r.all.includes(s) ? 'all' : nearS.has(s) ? 'near' : ''}"><th>${s}</th>${ps.map((p, i) => `<td><button type="button" data-p="${i}" data-s="${s}" class="${p.free.has(s) ? 'on' : ''}" aria-pressed="${p.free.has(s)}" aria-label="${p.name} ${s}">${p.free.has(s) ? '○' : '×'}</button></td>`).join('')}<td>${r.all.includes(s) ? '全員' : nearS.has(s) ? `${esc(nearS.get(s).replace(/さん$/, ''))}×` : ''}</td></tr>`).join('')}</tbody></table>`;
            $$(el, '.sc button').forEach(b => b.onclick = () => { const f = ps[+b.dataset.p].free, s = b.dataset.s; f.has(s) ? f.delete(s) : f.add(s); draw(); });
            verdict($(el, '.res'), r.all.length ? 'ok' : r.near.length ? 'warn' : 'bad', r.all.length ? `全員がそろうのは <b>${r.all.join('・')}</b> です。候補は2〜3つ出して、相手に選んでもらいます。` : r.near.length ? `全員がそろう時間はありません。<b>${r.near.map(n => n.s).join('・')}</b> は1人だけ合わないので、その人に相談します。` : '全員がそろう時間がありません。週を変えるか、人数をしぼります。'); };
          draw(); },
        desc:'○ と × を押すと、空いている時間を変えられます。<b>全員がそろう時間</b>は緑、<b>1人だけ合わない時間</b>は黄色になります。Google カレンダーや Outlook には、共有された予定から空いている時間を探す機能があります。AI には、決まった候補から<b>日程の調整のメール</b>を書いてもらうと速いです。',
        prompt:'打ち合わせの候補は「12月16日 午後」「12月17日 午後」の2つ。参加者3人に、どちらがよいかを聞く短いメールを書いて。返事の期限は12月12日。日付には曜日を付けないで（私があとで足す）。' },
    ], null, true),
    S('日程調整の要点', [
      T('候補は2〜3つ', 'Offer 2–3 options', '1つだけだと合わなかったときにやり取りが増え、多すぎると相手が選びにくくなります。', null, ['最重要']),
      T('時差に気をつける', 'Time zones', '海外の人との調整では、「日本時間（JST）」のように、どの時間かを書きます。AI に「相手の国の時間も並べて」と頼めます。'),
      T('予約のページ', 'Booking pages', 'Google カレンダーの予約スケジュールのように、空いている時間を相手に選んでもらう予約のページを作れる道具もあります。'),
      T('決まったら招待を送る', 'Send the invite', '決まった日時は、メールだけでなくカレンダーの招待を送ると、忘れにくくなります。オンラインなら会議の URL も入れます（<a href="meetings.html">会議・音声・文字起こし辞典</a>）。'),
    ]),
  ]});

VD.annotate(TABS, {
  'メールの下書き': { source:[['Google：Gmail で Gemini を使ってメールを下書きする', 'https://support.google.com/mail/answer/13955415'], ['Microsoft：Outlook で Copilot を使ってメールを下書きする', 'https://support.microsoft.com/en-us/office/draft-an-email-message-with-copilot-in-outlook-3eb1d053-89b8-491c-8a6e-746015238d9b']], checked:'2026年12月15日' },
  '全員がそろう時間': { source:[['Google カレンダー：会議の時間を見つける', 'https://support.google.com/calendar/answer/6294878']], checked:'2026年12月15日' },
  '予約のページ': { source:[['Google カレンダー：予約スケジュールを作成する', 'https://support.google.com/calendar/answer/10729749']], checked:'2026年12月15日' },
});
})();

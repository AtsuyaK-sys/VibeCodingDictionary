/* admin — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
if (!window.KIT || !window.OFC || !window.OFX) return;
const { $, $$, esc } = KIT, { T, verdict } = OFX, CK = '2026年12月29日';
const F = (name, en, desc, prompt, source, tags) => T(name, en, desc, prompt, tags, source ? { source, checked:CK } : {});

/* 見本の共通の見た目。色は辞典の変数だけを使う */
const CSS = `<style>
.nx-admin-f{ display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 170px), 1fr)); gap:10px 16px; align-items:end; }
.nx-admin-f label{ display:flex; flex-direction:column; gap:4px; min-width:0; font-size:13px; font-weight:700; line-height:1.5; }
.nx-admin-f label > span{ display:flex; justify-content:space-between; gap:8px; }
.nx-admin-f output{ font-variant-numeric:tabular-nums; white-space:nowrap; }
.nx-admin-f :is(input, select).kt-in{ min-height:44px; font-size:15px; }
.nx-admin-f input[type=range]{ width:100%; min-width:0; height:44px; margin:0; accent-color:var(--accent); }
.nx-admin-l{ margin:0; padding:0; list-style:none; border-radius:4px; background:var(--surface); color:var(--text); }
.nx-admin-l > li{ display:flex; flex-wrap:wrap; gap:4px 16px; align-items:center; justify-content:space-between; min-height:44px; padding:7px 14px; font-size:14px; line-height:1.6; }
.nx-admin-l > li + li{ border-top:1px solid var(--border); }
.nx-admin-l > li > span{ flex:1 1 9em; min-width:0; overflow-wrap:anywhere; }
.nx-admin-l b{ font-variant-numeric:tabular-nums; }
.nx-admin-l small{ font-size:13px; color:var(--muted); }
.nx-admin-l .ok{ color:var(--ok); } .nx-admin-l .warn{ color:var(--warn); } .nx-admin-l .bad{ color:var(--bad); }
.nx-admin-l label{ display:flex; gap:7px; align-items:center; min-height:44px; margin:-7px 0; font-size:13px; white-space:nowrap; cursor:pointer; }
.nx-admin-l input[type=checkbox]{ width:20px; height:20px; margin:0; accent-color:var(--accent); }
.nx-admin-l select.kt-in, .nx-admin-l input[type=number].kt-in{ width:auto; min-width:5.6em; min-height:44px; font-size:14px; }
.nx-admin-l input[type=number].kt-in{ width:5.2em; min-width:0; }
.nx-admin-2{ display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:12px 20px; align-items:start; }
.nx-admin-2 textarea.kt-in{ min-height:200px; resize:none; field-sizing:content; font:14px/1.85 var(--font); }
.nx-admin-t{ padding:10px 14px; border-radius:4px; background:var(--surface); color:var(--text); font-size:14px; line-height:1.85; white-space:pre-wrap; overflow-wrap:anywhere; }
.nx-admin-t mark{ padding:1px 3px; border-radius:2px; background:color-mix(in srgb, var(--ok) 16%, var(--surface)); color:var(--ok); font-weight:700; }
@media (max-width:760px){ .nx-admin-2{ grid-template-columns:minmax(0, 1fr); } .nx-admin-2 textarea.kt-in{ min-height:0; } }
</style>`;
const D = (html) => `${CSS}<div class="kt">${html}<div class="kt-verdict res" aria-live="polite"></div></div>`;
/* 部品にまとめて登録し、片づけの関数を返す */
const watch = (el, sel, run) => { const xs = $$(el, sel); xs.forEach((x) => { x.addEventListener('input', run); x.addEventListener('change', run); }); run();
  return () => xs.forEach((x) => { x.removeEventListener('input', run); x.removeEventListener('change', run); }); };
const DAY = 86400000, WD = '日月火水木金土';
const parseDay = (s) => { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? Date.UTC(+m[1], m[2] - 1, +m[3]) : NaN; };
const showDay = (t) => { const d = new Date(t); return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日（${WD[d.getUTCDay()]}）`; };

/* ================= メール ================= */
const TO = [['田中様（A社）', 'A'], ['佐藤様（B社）', 'B'], ['会員 30人の一覧', 'many'], ['同じ課の鈴木さん', 'in'], ['上司', 'boss']], BOX = ['To', 'Cc', 'Bcc', '入れない'];
const OLD = '春の説明会のお知らせ\n\n日時：3月14日（土） 14:00〜15:30\n申しこみの締め切り：2月27日（金）\n資料の発送：3月6日（金）\n\nご参加をお待ちしています。';
NX.add('mail', { title:'宛先と日付を確かめる', note:'文の上手さより先に、取り消せない2つを見ます。', layout:'cards lg', items:[
  { name:'To・Cc・Bcc を選ぶ', en:'To, Cc or Bcc', wide:true, stage:'free', tags:['体験','最重要'],
    demo:D('<ul class="nx-admin-l ls"></ul>'),
    init:(el) => { const ls = $(el, '.ls'); if (!ls) return () => {}; const st = [0, 0, 1, 1, 2];
      ls.innerHTML = TO.map(([n], i) => `<li><span>${n}</span><select class="kt-in" data-i="${i}" aria-label="${n}の入れ方">${BOX.map((b, j) => `<option value="${j}" ${st[i] === j ? 'selected' : ''}>${b}</option>`).join('')}</select></li>`).join('');
      return watch(el, 'select', () => { const v = {}; $$(el, 'select').forEach((x) => { v[TO[+x.dataset.i][1]] = +x.value; }); const seen = (k) => v[k] < 2, outs = ['A', 'B', 'many'].filter(seen), none = Object.values(v).every((x) => x !== 0);
        const bad = seen('many') ? '会員 30人のアドレスが、<b>受け取った全員に見えます</b>。Bcc に入れるか、一斉メールのしくみで1人ずつ送ります。' : outs.length > 1 ? 'A社と B社が、<b>おたがいのアドレスを見られます</b>。別々のメールに分けます。' : '';
        verdict($(el, '.res'), bad ? 'bad' : v.boss === 2 || none ? 'warn' : 'ok', bad || (v.boss === 2 ? '上司が Bcc に入っています。上司が「全員に返信」を押すと、<b>見ていた事が相手に伝わります</b>。知らせるなら Cc か、あとで転送します。' : none ? 'To がだれもいません。だれに読んでほしいかを、1人は To に入れます。' : '✓ 社外の人どうしのアドレスは見えません。To は「してほしい人」、Cc は「知っておいてほしい人」です。')); }); },
    desc:'<b>To</b> は、してほしい人。<b>Cc</b> は、知っておいてほしい人で、アドレスは全員に見えます。<b>Bcc</b> は、ほかの人から見えません。入れ方を変えて、だれのアドレスがだれに見えるかを試してください。多くの人に送る時は、人の手で Bcc に入れるより、<b>一斉メールのしくみ</b>が安全です。',
    prompt:'お客さま（人数）人に、同じお知らせを送る。アドレスがおたがいに見えない方法を3つ、手間・まちがえやすい所・向いている人数でくらべて表にして。送る直前に、2人で確かめるチェックリストも5行で作って。アドレスは渡さないので、聞かないで。' },
  { name:'去年のお知らせの曜日を直す', en:'Fix last year’s weekdays', wide:true, stage:'free', tags:['体験'],
    demo:D('<div class="nx-admin-f"><label>送る年<select class="kt-in y"><option>2026</option><option selected>2027</option><option>2028</option></select></label></div><div class="nx-admin-2"><textarea class="kt-in src" spellcheck="false" aria-label="使い回すお知らせの文"></textarea><div class="nx-admin-t out" aria-label="曜日を直した文"></div></div>'),
    init:(el) => { const ta = $(el, '.src'), y = $(el, '.y'), out = $(el, '.out'); if (!ta || !y || !out) return () => {}; ta.value = OLD;
      return watch(el, '.src, .y', () => { const text = ta.value, r = OFC.weekday(text, +y.value); let at = 0, h = '';
        r.forEach((w) => { h += esc(text.slice(at, w.at)); h += w.ok || !w.real ? esc(w.s) : `<mark>${esc(w.s.replace(/([（(]\s*)[日月火水木金土](.*)$/, `$1${w.real}$2`))}</mark>`; at = w.at + w.s.length; }); out.innerHTML = h + esc(text.slice(at)) || '（文がありません）';
        const ng = r.filter((w) => !w.ok), hol = ng.filter((w) => w.real === '日' || w.real === '土').length;
        verdict($(el, '.res'), ng.length ? 'warn' : r.length ? 'ok' : '', ng.length ? `${r.length} つの日付のうち <b>${ng.length} つ</b>の曜日がずれていました。${ng.some((w) => !w.real) ? '無い日付があります。' : ''}${hol ? 'ただし、土日になった日は、<b>日付のほうを変える</b>かを先に決めます。' : ''}` : r.length ? '✓ この年の曜日と合っています。' : '「3月14日（土）」のような日付が見つかりません。'); }); },
    desc:'去年の文を使い回すと、<b>同じ日付でも曜日が1つか2つずれます</b>。年を変えると、カレンダーで計算した曜日に直して、緑で示します。曜日を合わせるのか、「第2土曜日」のように曜日のほうを守るのかは、自分で決めます。',
    prompt:'去年のお知らせ（貼る）を、今年用に直して。日付と曜日のある所を全部書き出し、「元」「今年のカレンダーでの曜日」「直すか、日を変えるか」の表にして。曜日はプログラムで計算して。私が決めるまで、文は書きかえないで。' },
] });
NX.add('mail', { title:'場面ごとの書き方', layout:'rows', items:[
  F('催促のメール', 'Polite reminders', '返事が来ない時は、責める言葉より<b>「何を・いつまでに・無いと何が止まるか」</b>を短く書きます。前のメールを引用し、相手がすぐ返せる形（はい・いいえ、AかB）にすると、返事が早くなります。', '（日付）に送った依頼（本文を貼る。名前は消す）に返事が無い。やわらかい催促のメールを、件名つきで120字くらいで。いつまでに要るかは（日付）、無いと止まる作業は（内容）。最後の1文は、AかBで答えられる質問にして。'),
  F('質問に番号を付けて返す', 'Answer point by point', '質問がいくつもあるメールは、<b>1つでも答え忘れると、もう1往復</b>増えます。先に質問を番号つきで抜き出し、1つずつ答えます。答えられない物は「いつ分かるか」を書きます。', '相手のメール（名前を消して貼る）から、質問とお願いを全部、番号つきで抜き出して。1文に2つ入っていたら分けて。私がそれぞれの答えを書いたら、番号順の返信に整えて。答えが無い番号があれば、送る前に教えて。', null, ['最重要']),
  F('ファイルは共有リンクで送る', 'Share a link, not a file', '添付したファイルは、送ったあとに直せません。<b>共有リンク</b>なら、中身を直しても、相手はいつも新しい物を見られ、あとから見せるのを止めることもできます。送る前に、「リンクを知っている全員」になっていないかを見ます。', '共有リンクで資料を送るメールの文を書いて。見られる人は（相手）、期間は（日付）まで。見るだけで、書きこみはできない。開けない時の連絡先も1行入れて。私が送る前に確かめる、共有の設定のチェックリストを4つ付けて。'),
  F('送信の取り消しは数秒だけ', 'Undo send', 'Gmail は、送ったあと <b>5・10・20・30秒</b>の、選んだ時間だけ取り消せます。Outlook の職場や学校のメールは、<b>同じ組織の、まだ開いていない人</b>だけが対象です。どちらも「届いたメールを消す魔法」ではないので、設定を30秒にして、送る前の確認を続けます。', '（使っているメールの道具）で、送信を取り消せる時間を長くする手順を教えて。公式のヘルプの、どのページで確かめればよいかも書いて。取り消せない場合も一覧にして。', [['Gmail ヘルプ：メールの送信または送信取り消し', 'https://support.google.com/mail/answer/2819488?hl=ja'], ['Microsoft：Outlook でメールの取り消しや置き換えを行う', 'https://support.microsoft.com/ja-jp/office/35027f88-d655-4554-b4f8-6c0729a723a0']]),
  F('送る日時を予約する', 'Schedule send', '夜中に書いたメールは、<b>翌朝に届くように予約</b>すると、相手をあわてさせません。Gmail は、最大100件まで予約できます。予約したあとに事情が変わることもあるので、大事な物は、送られる前にもう一度見ます。', '夜に書いたメールの下書き（貼る）を、明日の朝に届いて不自然でない文に直して。「先ほど」「今日」「本日中」のような、時間がずれる言葉を全部見つけて、日付に直した表も付けて。', [['Gmail ヘルプ：メールの送信日時を設定する', 'https://support.google.com/mail/answer/9214606?hl=ja']]),
  F('不在の時の自動の返信', 'Out-of-office reply', '休みの間に来たメールへ、自動で返す文です。<b>いつからいつまで・いつ返せるか・急ぎの時はだれに</b>、の3つを入れます。Gmail では「不在通知」という名前です。社外にも返るので、旅行の行き先や、くわしい理由は書きません。', '（開始日）から（終了日）まで休む時の、自動の返信の文を2つ作って。社外向けは4行、社内向けは3行。急ぎの連絡先は「部署の代表」にして、個人の番号は入れない。日付には曜日を付けず、私があとで足す。', [['Gmail ヘルプ：不在時に自動返信を送信する', 'https://support.google.com/mail/answer/25922?hl=ja']]),
  F('まちがって送った時の最初の動き', 'Misdirected email', '自分で消してもらう前に、まず<b>上司や決められた窓口に知らせます</b>。人の情報が入っていた時は、会社から個人情報保護委員会への報告が要る場合があり、「発覚したら、まずは速やかに」とされています。件数が少なくても、一人で決めません。', '社内で使う「まちがって送った時」の手順を、最初の10分・1時間・その日のうちに分けて、1枚にまとめて。だれに知らせるか、残す記録（宛先・時刻・中身の種類）、相手への連絡の文を入れて。報告が要るかの判断は「担当の部署が決める」と書いて。', [['個人情報保護委員会：漏えい等報告・本人への通知について', 'https://www.ppc.go.jp/personalinfo/legal/leakAction/']], ['最重要']),
] });

/* ================= 日程調整 ================= */
/* 内閣府の一覧（2027年まで） */
const HOL = new Map(Object.entries({ '2026-12-31':'', '2027-01-01':'元日', '2027-01-11':'成人の日', '2027-02-11':'建国記念の日', '2027-02-23':'天皇誕生日', '2027-03-21':'春分の日', '2027-03-22':'休日', '2027-04-29':'昭和の日', '2027-05-03':'憲法記念日', '2027-05-04':'みどりの日', '2027-05-05':'こどもの日', '2027-07-19':'海の日', '2027-08-11':'山の日', '2027-09-20':'敬老の日', '2027-09-23':'秋分の日', '2027-10-11':'スポーツの日', '2027-11-03':'文化の日', '2027-11-23':'勤労感謝の日' }).filter(([, v]) => v));
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const CITY = [['東京', 'Asia/Tokyo'], ['シンガポール', 'Asia/Singapore'], ['ロンドン', 'Europe/London'], ['ニューヨーク', 'America/New_York'], ['ロサンゼルス', 'America/Los_Angeles']];
const local = (t, tz) => { const p = {}; new Intl.DateTimeFormat('en-US', { timeZone:tz, year:'numeric', month:'numeric', day:'numeric', hour:'numeric', minute:'2-digit', hourCycle:'h23' }).formatToParts(new Date(t)).forEach((x) => { p[x.type] = x.value; }); return { mo:+p.month, d:+p.day, h:+p.hour, mi:p.minute }; };
NX.add('schedule', { title:'日数と時差を数える', note:'AI が数えまちがえやすい所を、計算で出します。', layout:'cards lg', items:[
  { name:'「5営業日以内」はいつまで？', en:'Business-day deadline', wide:true, stage:'free', tags:['体験','最重要'],
    demo:D('<div class="nx-admin-f"><label>始まりの日<input class="kt-in d" type="date" value="2027-04-26"></label><label><span>営業日の数<output class="no"></output></span><input aria-label="営業日の数" type="range" class="n" min="1" max="20" value="5"></label><label>会社の休み（例：4/30, 5/6）<input class="kt-in o" type="text" value="4/30"></label></div><ul class="nx-admin-l ls"></ul>'),
    init:(el) => { const d = $(el, '.d'), n = $(el, '.n'), o = $(el, '.o'), ls = $(el, '.ls'); if (!d || !n || !o || !ls) return () => {};
      return watch(el, 'input', () => { const t0 = parseDay(d.value), N = +n.value; $(el, '.no').textContent = N + ' 日'; if (isNaN(t0)) return verdict($(el, '.res'), 'warn', '始まりの日を入れてください。');
        const own = new Set((o.value.normalize('NFKC').match(/\d{1,2}\/\d{1,2}/g) || [])), skip = []; let t = t0, k = 0;
        for (let g = 0; k < N && g < 120; g++){ t += DAY; const x = new Date(t), w = x.getUTCDay(), md = `${x.getUTCMonth() + 1}/${x.getUTCDate()}`, h = HOL.get(iso(t)); if (w === 0 || w === 6 || h || own.has(md)) skip.push([showDay(t), h || (own.has(md) ? '会社の休み' : '土日')]); else k++; }
        const days = Math.round((t - t0) / DAY), sp = skip.filter((s) => s[1] !== '土日');
        ls.innerHTML = `<li><span>始まりの日</span><b>${showDay(t0)}</b></li><li><span>最後の日（${N}営業日目）</span><b class="ok">${showDay(t)}</b></li>` + sp.slice(0, 6).map(([a, b]) => `<li><span>飛ばした日：${b}</span><small>${a}</small></li>`).join('');
        const far = new Date(t).getUTCFullYear() > 2027 || t0 < Date.UTC(2026, 11, 1); verdict($(el, '.res'), far ? 'warn' : days >= N + 5 ? 'warn' : 'ok', far ? 'この見本の祝日の一覧は、2026年12月から2027年までです。ほかの年は、内閣府のページで確かめます。' : `カレンダーでは <b>${days} 日</b>あとです。${sp.length ? `祝日や会社の休みが ${sp.length} 日はさまりました。` : ''}相手には「${N}営業日」でなく、<b>「${showDay(t)}まで」</b>と書くと、まちがいません。`); }); },
    desc:'土日・祝日・会社の休みを飛ばして数えます。始まりの日の<b>次の日を1日目</b>にしていますが、当日を入れて数える決まりもあるので、書類の決まりを先に見ます。祝日は内閣府の一覧です。大型連休をはさむと、「5営業日」が10日より長くなることがあります。',
    prompt:'（日付）から数えて（数）営業日目を計算して。始まりの日は数えない。土日と日本の祝日、会社の休み（日付）を飛ばす。頭の中で数えず、プログラムで計算して、飛ばした日の一覧も見せて。最後に「〇月〇日（曜日）まで」の1行にして。',
    source:[['内閣府：「国民の祝日」について', 'https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html']], checked:CK },
  { name:'海外の人とそろう時間をさがす', en:'Overlap across time zones', wide:true, stage:'free', tags:['体験'],
    demo:D('<div class="nx-admin-f"><label>日本の日付<input class="kt-in d" type="date" value="2027-01-20"></label><label><span>日本の時刻<output class="ho"></output></span><input aria-label="日本の時刻" type="range" class="h" min="0" max="23" value="17"></label></div><ul class="nx-admin-l ls"></ul>'),
    init:(el) => { const d = $(el, '.d'), h = $(el, '.h'), ls = $(el, '.ls'); if (!d || !h || !ls) return () => {}; const on = new Set([0, 1, 2]);
      const run = () => { const day = parseDay(d.value); $(el, '.ho').textContent = h.value + ':00'; if (isNaN(day)) return verdict($(el, '.res'), 'warn', '日付を入れてください。');
        const at = (hour) => day + (hour - 9) * 3600000, work = (x) => x.h >= 9 && x.h < 18;
        ls.innerHTML = CITY.map(([n, tz], i) => { const x = local(at(+h.value), tz), ok = work(x); return `<li><label><input type="checkbox" data-i="${i}" ${on.has(i) ? 'checked' : ''}> ${n}</label><b class="${ok ? 'ok' : x.h >= 7 && x.h < 21 ? 'warn' : 'bad'}">${x.mo}月${x.d}日 ${x.h}:${x.mi}　${ok ? '仕事の時間' : x.h >= 7 && x.h < 21 ? '時間の外' : '夜中・早朝'}</b></li>`; }).join('');
        const slots = Array.from({ length:24 }, (_, i) => i + '時'), ps = [...on].sort().map((i) => ({ name:CITY[i][0], free:new Set(slots.filter((_, k) => work(local(at(k), CITY[i][1])))) }));
        if (ps.length < 2) return verdict($(el, '.res'), '', '2つ以上の都市に印を付けてください。');
        const r = OFC.common(ps, slots), far = (x) => { const v = local(at(parseInt(x.s, 10)), CITY.find((c) => c[0] === x.who)[1]).h; return v < 9 ? 9 - v : v - 17; }; r.near.sort((a, b) => far(a) - far(b));
        verdict($(el, '.res'), r.all.length ? 'ok' : r.near.length ? 'warn' : 'bad', r.all.length ? `全員が 9〜18時に入るのは、日本の <b>${r.all.join('・')}</b> 台です。` : r.near.length ? `全員はそろいません。1人だけ外れるのは、日本の <b>${r.near.slice(0, 3).map((x) => `${x.s}（${x.who}）`).join('・')}</b> です。毎回同じ人にならないよう、交代にします。` : '仕事の時間は重なりません。録画や文章でのやり取りを考えます。'); };
      const chk = (e) => { if (e.target.dataset.i == null) return; const i = +e.target.dataset.i; e.target.checked ? on.add(i) : on.delete(i); run(); const x = $$(ls, 'input').find((y) => +y.dataset.i === i); if (x) x.focus(); };
      ls.addEventListener('change', chk); const off = watch(el, '.d, .h', run); return () => { off(); ls.removeEventListener('change', chk); }; },
    desc:'都市に印を付けると、全員の<b>仕事の時間（9〜18時）が重なる所</b>をさがします。日付を7月に変えると、ロンドンやニューヨークが1時間ずれます。<b>夏時間</b>があるためです。招待を送る時は、日本時間と相手の時間を並べて書きます。',
    prompt:'東京・ロンドン・シンガポールの3人で、（月）の第3週に45分の打ち合わせをしたい。それぞれの9〜18時が重なる時間を、夏時間を計算に入れて、候補3つの表にして。列は、それぞれの現地の日付と時刻。最後に、英語の短い招待の文も付けて。' },
] });
NX.into('schedule', '日程調整の要点', [
  F('締め切りを2つ持つ', 'Internal deadline', '相手に出す日の前に、<b>自分の締め切り</b>を1つ置きます。その間に、見直し・直し・上司の確認を入れます。人に頼む時も、本当の締め切りと、ほしい日を分けて伝えると、相手も段取りできます。', '（提出する物）の締め切りは（日付）。確認する人が2人いて、それぞれ1日かかる。後ろから逆に数えて、下書き・確認・直し・提出の日を表にして。土日は除いて。どこか1日おくれた時に、どこを縮めるかも書いて。', null, ['最重要']),
  F('郵便は土日をはさんで数える', 'Mail delivery days', 'ふつうの手紙やはがきは、<b>土曜・日曜・休日には配達されません</b>。2021年10月から変わり、お届けの日数も1日くらいのびました。締め切りのある書類は、「出す日」ではなく「着く日」から逆に数え、日本郵便のページで日数を調べます。', '（日付）必着の書類を、郵便で送る。土日祝日は配達が無い前提で、いつまでに出せばよいかを、余裕2日で逆算して。書類をそろえる・印刷・確認・投函の予定も表にして。お届けの日数は私が公式のページで調べて伝えるので、先に質問して。', [['日本郵便：2021年10月からのサービスの変更', 'https://www.post.japanpost.jp/2021revision/']]),
  F('日をずらしてもらうお願い', 'Rescheduling', '予定を変えてもらう時は、<b>おわび・理由は短く1つ・新しい候補を2つか3つ</b>の順に書きます。候補を出さずに「ご都合は」と聞くと、相手の手間が増えます。前の招待は、新しい日が決まってから消します。', '（日付）の打ち合わせを、こちらの都合でずらしてもらうメールを書いて。理由は「急な予定」とだけ書く。新しい候補は（日付を3つ）。長さは150字くらい、件名に「日程変更のお願い」を入れて。言い訳に聞こえる言葉は使わないで。'),
]);

/* ================= やることの整理 ================= */
const JOBS = [['見積もりの返事', 30, 1, 1], ['企画書の下書き', 120, 0, 1], ['備品の注文', 20, 1, 0], ['週報を書く', 40, 1, 1], ['机の引き出しの整理', 45, 0, 0], ['新人への説明の準備', 60, 0, 1]];
NX.add('priority', { title:'時間に入るかを見る', note:'順番を決めても、1日の時間に入らなければ終わりません。', layout:'cards lg', items:[
  { name:'今日の時間に入る分だけ', en:'Fit tasks into a day', wide:true, stage:'free', tags:['体験','最重要'],
    demo:D('<div class="nx-admin-f"><label><span>今日、使える時間<output class="ho"></output></span><input aria-label="今日、使える時間" type="range" class="h" min="1" max="8" step="0.5" value="4"></label><label><span>見積もりより長くかかる分<output class="po"></output></span><input aria-label="見積もりより長くかかる分" type="range" class="p" min="0" max="100" step="10" value="30"></label></div><ul class="nx-admin-l ls"></ul>'),
    init:(el) => { const h = $(el, '.h'), p = $(el, '.p'), ls = $(el, '.ls'); if (!h || !p || !ls) return () => {}; const t = JOBS.map(([n, m, u, i]) => ({ n, m, u:!!u, i:!!i }));
      const run = () => { const cap = +h.value * 60, k = 1 + +p.value / 100; $(el, '.ho').textContent = h.value + ' 時間'; $(el, '.po').textContent = '＋' + p.value + ' %'; let used = 0, left = [];
        const row = t.map((x, i) => ({ ...x, i0:i, q:OFC.quad(x.u, x.i) })).sort((a, b) => a.q - b.q || a.m - b.m); row.forEach((x) => { const need = Math.round(x.m * k); x.need = need; x.fit = x.q < 3 && used + need <= cap; if (x.fit) used += need; else left.push(x.n); });
        ls.innerHTML = row.map((x) => `<li><span>${x.n}<br><small>${OFC.QUAD[x.q][0]}・見込み ${x.need} 分</small></span><label><input type="checkbox" data-i="${x.i0}" data-f="u" ${x.u ? 'checked' : ''}>急ぎ</label><label><input type="checkbox" data-i="${x.i0}" data-f="i" ${x.i ? 'checked' : ''}>大事</label><b class="${x.fit ? 'ok' : 'warn'}">${x.fit ? '今日' : x.q === 3 ? 'やめる・あとで' : '別の日へ'}</b></li>`).join('');
        const miss = row.filter((x) => !x.fit && x.q === 0); verdict($(el, '.res'), miss.length ? 'bad' : left.length ? 'warn' : 'ok', miss.length ? `「<b>${miss.map((x) => x.n).join('・')}</b>」は急ぎで大事なのに、今日の時間に入りません。だれかに頼むか、締め切りを相談します。` : left.length ? `今日は ${Math.floor(used / 60)}時間${used % 60}分ぶん。「${left.join('・')}」は、別の日に<b>時間を取って</b>おきます。` : `全部入りました（${Math.floor(used / 60)}時間${used % 60}分）。残りは、急な用事のために空けておきます。`); };
      const chk = (e) => { const { i, f } = e.target.dataset; if (f == null) return; t[+i][f] = e.target.checked; run(); const x = $$(ls, 'input').find((y) => y.dataset.i === i && y.dataset.f === f); if (x) x.focus(); };
      ls.addEventListener('change', chk); const off = watch(el, '.h, .p', run); return () => { off(); ls.removeEventListener('change', chk); }; },
    desc:'急ぎと大事で順番を決め、<b>使える時間に入る所まで</b>を「今日」にします。仕事は見積もりより長くかかりやすいので、のびる分も足せます。0％と50％をくらべると、入らない仕事が見えてきます。会議の時間は、先に引いておきます。',
    prompt:'今日のやること（名前・見込みの分・急ぎか・大事かを貼る）を、使える時間（時間）に入る分だけ選んで。どれも見込みの3割増しで計算して。入らない物は、別の日に置く案を出して。大事かどうかは変えないで。合計の分を、計算の式と一緒に見せて。' },
] });
NX.into('priority', '段取りの要点', [
  F('頼む時に伝える5つ', 'Delegation brief', '「これお願い」だけだと、やり直しが増えます。<b>何のため・できあがりの形・期限・決めてよい範囲・困った時に聞く人</b>の5つを書きます。AI に頼む時の伝え方とも同じです。', '（仕事）を後輩に頼む。目的・できあがりの形・期限・自分で決めてよい範囲・相談する相手の5つを、200字くらいの依頼文にして。書くのに足りない事があれば、先に私に質問して。受ける人が聞き返しそうな事も3つ予想して。'),
  F('短い用事をまとめて片づける', 'Batching', 'メールの返事・電話・申請のような短い用事を、来るたびにすると、<b>大きな仕事が細切れ</b>になります。1日に2回など、時間を決めてまとめます。急ぎの連絡だけは、別の道（電話など）を決めておきます。', '私の1日の用事の記録（時刻と内容を貼る）を見て、まとめられる短い用事をグループに分けて。1日2回、30分ずつの枠に入れた予定の案を作って。枠に入らない急ぎの物は、どう知らせてもらうかも提案して。'),
  F('返事を待っている物の一覧', 'Waiting-for list', '自分の作業は終わっていても、<b>相手の返事待ち</b>で止まっている物は忘れやすいです。「だれに・何を・いつ頼んだか・いつ聞き直すか」の4列だけの表にして、週に1回見ます。', '送ったメールの一覧（件名と日付だけを貼る。名前は消す）から、返事を待っていそうな物を選んで、「何を・いつ頼んだか・聞き直す日」の表にして。1週間より前の物に印を付けて。確かでない物は「要確認」と書いて。'),
  F('週に1回の見直し', 'Weekly review', '毎日の見直しでは、<b>先の予定</b>が抜けます。週に1回15分、来週の予定・締め切り・待っている物・後回しにした物を見ます。後回しが3週つづいた物は、やめるか、小さく分けます。', '1週間の見直しのための質問を7つ作って、15分で終わる順に並べて。来週の締め切り、準備が要る予定、待っている返事、3週つづけて後回しの物を入れて。私が答えたら、来週の最初にする3つを決める手伝いをして。'),
]);

/* ================= 書類と手順 ================= */
const FILES = '見積書_最新.xlsx\n2027-01-15_打ち合わせメモ.docx\n報告書 1/20 最終.pdf\n2027-01-08_見積書_A社_v2.xlsx\nコピー ~ 企画書(1).pptx';
const NOTE = '防災訓練のお知らせ\n\n1月20日（水）に防災訓練を行います。\n動きやすい服装でお集まりください。\n持ち物：ヘルメット、軍手';
const NEED = [['日付', /\d{1,2}\s*[月\/]\s*\d{1,2}/], ['時刻', /\d{1,2}\s*(?::|時)\s*\d{0,2}/], ['場所', /場所|会場|会議室|オンライン|ホール|広場|駐車場|(?:階|前|室)に集/], ['対象（だれが）', /対象|全員|の方|の皆|みなさま|各部|社員/], ['持ち物・準備', /持ち物|持参|用意|準備|服装/], ['返事や申しこみの期限', /締め切り|締切|までに|期限|申しこみは|申し込み不要|返事は不要/], ['問い合わせ先', /問い合わせ|連絡先|担当/]];
NX.add('docs', { before:'書類づくりの要点', title:'送る前・しまう前に見る', layout:'cards lg', items:[
  { name:'お知らせの抜けを見つける', en:'Notice checker', wide:true, stage:'free', tags:['体験','最重要'],
    demo:D('<div class="nx-admin-2"><textarea class="kt-in src" spellcheck="false" aria-label="お知らせの文"></textarea><ul class="nx-admin-l ls"></ul></div>'),
    init:(el) => { const ta = $(el, '.src'), ls = $(el, '.ls'); if (!ta || !ls) return () => {}; ta.value = NOTE;
      return watch(el, '.src', () => { const s = ta.value.normalize('NFKC'), r = NEED.map(([n, re]) => [n, re.test(s)]), miss = r.filter((x) => !x[1]).map((x) => x[0]), wd = OFC.weekday(ta.value, 2027).filter((w) => !w.ok);
        ls.innerHTML = r.map(([n, ok]) => `<li><span>${n}</span><b class="${ok ? 'ok' : 'bad'}">${ok ? '✓ ある' : '見つからない'}</b></li>`).join('');
        verdict($(el, '.res'), wd.length ? 'bad' : miss.length > 2 ? 'bad' : miss.length ? 'warn' : 'ok', wd.length ? `「${esc(wd[0].s)}」：${esc(wd[0].why)}。先に直します。` : miss.length ? `<b>${miss.join('・')}</b>が見つかりません。読んだ人から、同じ質問が何度も来ます。` : '✓ 7つともあります。声に出して読み、はじめて見る人にも分かるかを確かめます。'); }); },
    desc:'お知らせに要る<b>7つ</b>（日付・時刻・場所・対象・持ち物・期限・問い合わせ先）があるかを、言葉をさがして確かめます。右の「見つからない」が消えるように、文を書き足してください。日付の曜日は、2027年のカレンダーで見ています。返事が要らない時も「返事は不要です」と書くと、迷わせません。',
    prompt:'このお知らせの下書き（貼る）を、はじめて読む人のつもりで読んで。日付・時刻・場所・対象・持ち物・返事の期限・問い合わせ先のうち、書いていない物を表にして。勝手に埋めず、私に質問して。答えを聞いてから、スマホで1画面に収まる長さに整えて。' },
  { name:'ファイル名を見なおす', en:'File naming check', wide:true, stage:'free', tags:['体験'],
    demo:D('<div class="nx-admin-2"><textarea class="kt-in src" spellcheck="false" aria-label="ファイル名（1行に1つ）"></textarea><ul class="nx-admin-l ls"></ul></div>'),
    init:(el) => { const ta = $(el, '.src'), ls = $(el, '.ls'); if (!ta || !ls) return () => {}; ta.value = FILES;
      return watch(el, '.src', () => { const names = ta.value.split('\n').filter((x) => x.trim()).slice(0, 12), r = names.map((n) => { const a = []; const ng = n.match(/[<>:"\/\\|?*]/g);
          if (ng) a.push(['bad', `Windows で使えない字：${[...new Set(ng)].join(' ')}`]); if (/[ .]$/.test(n)) a.push(['bad', '最後が空白か点']); if (/最新|最終|新しい|新版|修正版/.test(n)) a.push(['warn', '「最新・最終」は、次の版で意味が変わる']); if (/コピー|\(\d+\)|（\d+）/.test(n)) a.push(['warn', 'コピーのまま']); if (!/(^|[_\-])(20\d{2}-?\d{2}-?\d{2})/.test(n)) a.push(['warn', '年からの日付が無い']); return [n, a]; });
        ls.innerHTML = r.map(([n, a]) => `<li><span><b>${esc(n)}</b><br>${a.length ? a.map(([c, x]) => `<small class="${c}">${esc(x)}</small>`).join('<br>') : '<small class="ok">✓ そのままでよい</small>'}</span></li>`).join('') || '<li><span>ファイル名を書いてください</span></li>';
        const bad = r.filter(([, a]) => a.some((x) => x[0] === 'bad')).length, all = r.filter(([, a]) => a.length).length; verdict($(el, '.res'), bad ? 'bad' : all ? 'warn' : names.length ? 'ok' : '', all ? `${names.length} 個のうち <b>${all} 個</b>に、直す所があります。「<b>2027-01-15_見積書_A社_v2</b>」のように、日付・種類・相手・版の順にそろえると、名前で並べるだけで時間の順になります。` : names.length ? '✓ 日付の順に並び、どれが新しいかも分かります。' : '1行に1つ、ファイル名を書いてください。'); }); },
    desc:'ファイル名は、<b>日付（年から）・種類・相手・版</b>の順にそろえると、並べた時に時間の順になります。「最新」「最終」は、次の版ができると、うそになります。Windows では <code>&lt; &gt; : " / \\ | ? *</code> の字は使えず、最後を空白や点にするのも避けます。',
    prompt:'次のファイル名（貼る）を、「YYYY-MM-DD_種類_相手_v番号」にそろえる案を、元と新しい名前の表にして。日付が分からない物は推測せず「要確認」と書いて。同じ名前になる物は知らせて。実際に名前を変えるのは、私が表を見てからにして。',
    source:[['Microsoft Learn：ファイル、パス、名前空間の名前付け', 'https://learn.microsoft.com/ja-jp/windows/win32/fileio/naming-a-file']], checked:CK },
] });
NX.into('docs', '書類づくりの要点', [
  F('引き継ぎ書', 'Handover document', '仕事を渡す時の書類です。手順だけでなく、<b>年間の予定・関係する人・まだ終わっていない事・よく起きる問題と直し方・ファイルの場所</b>を書きます。書いたら、受ける人に一度やってもらい、聞かれた事を足します。', '私の仕事の引き継ぎ書を作りたい。1つずつ質問して、毎日・毎週・毎月・年に1回の仕事を聞き出して。そろったら「手順」「関係する部署」「今止まっている事」「よくある問題」「ファイルの場所」の表にして。パスワードは聞かず「別に渡す」と書いて。', null, ['最重要']),
  F('決裁や申請の理由の文', 'Approval request', '会社で許可をもらう文は、<b>①何を ②いくらで ③なぜ今 ④しないとどうなる ⑤ほかの案とくらべた結果</b>の順に書くと、読む人が決めやすくなります。良い事だけでなく、困る事と、その時の対応も1つ書きます。', '（買う物・始める事）の申請の理由を書いて。金額は（円）、期間は（期間）。何を・いくらで・なぜ今・しない場合・ほかの案2つとの比較・困る事と対応、の順で400字くらい。数字は私が渡した物だけを使い、効果の数字は作らないで。'),
  F('領収書と収入印紙', 'Revenue stamps', '商売で受け取ったお金の領収書は、<b>5万円未満なら印紙は要りません</b>。5万円以上100万円以下は 200円で、金額が上がると高くなります。営業に関しない領収書は非課税です。書き方や、迷う物は、国税庁のページか税務署で確かめます。', '領収書を出す時の、社内の確認の手順を1枚にまとめて。金額で分かれる所（5万円未満と以上）を最初に書いて。税額の表は写さず、国税庁の No.7105 を見る、と書いて。迷った時は税務署か経理に聞く、の行も入れて。', [['国税庁：No.7105 金銭又は有価証券の受取書、領収書', 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/inshi/7105.htm']]),
  F('書類を取っておく年数', 'Record retention', '会社の帳簿や、注文書・契約書・領収書などは、確定申告書の提出期限の翌日から<b>7年間</b>取っておきます。赤字の年などは <b>10年間</b>になることがあります。「いらなそう」で捨てず、経理や税理士に聞いてから片づけます。', '書類の種類の一覧（貼る）を、「経理に関する物」「人に関する物」「契約」「その他」に分けて表にして。残す年数の列は空欄にし、どの決まりで確かめるかを書いて。捨てる前に確認する人の列も付けて。年数を推測で書かないで。', [['国税庁：No.5930 帳簿書類等の保存期間', 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/hojin/5930.htm']]),
  F('変えた所の記録を付ける', 'Change log', '決まりや手順書の最後に、<b>いつ・だれが・どこを・なぜ変えたか</b>の表を付けます。読む人は、変わった所だけを見れば済みます。AI に2つの版を渡すと、ちがいを抜き出せますが、数字と日付は自分でも見くらべます。', '手順書の前の版と新しい版（両方貼る）をくらべて、変わった所を「どこ・前・後・仕事への影響」の表にして。言い回しだけの変化と、中身の変化を分けて。最後に、読む人に知らせる3行の文も作って。理由は私が書くので空欄にして。'),
]);

/* ================= AI に頼む ================= */
NX.add('ai', { before:'よくあるつまずき', title:'渡す前の下ごしらえ', layout:'rows', items:[
  F('仮の名前に置きかえる', 'Pseudonyms before pasting', '会社名や人の名前を <b>A社・Bさん</b>に置きかえてから渡し、できた文で元に戻します。どれが何かの<b>対応表は、自分の手元だけ</b>に置きます。名前を消しても、日付・地名・めずらしい事情で分かることがあるので、そこも見ます。', 'これから貼る文は、名前を A社・Bさん・C市 に置きかえてある。この記号は変えずに、文だけを整えて。もし、記号になっていない名前・電話番号・住所らしい物が残っていたら、整える前に止まって教えて。', null, ['最重要']),
  F('自分の昔の文を手本にする', 'Match your own style', 'AI の文が自分らしくない時は、<b>自分が前に書いたメールを2、3通</b>（名前と中身の数字を消して）手本に渡します。「まねる所」を、文の長さ・あいさつ・しめの言葉と言葉にしてもらうと、次からはその短い決まりだけで済みます。', '私が書いたメール3通（名前を消して貼る）から、書き方のくせを、あいさつ・1文の長さ・頼み方・しめの4つにまとめて。そのくせで、（用件）のメールを書いて。手本の中の用件や数字は使わないで。最後に、くせの4行を、次に貼って使える形で出して。'),
  F('よく使う頼み方をためる', 'Reusable prompts', '同じ仕事を頼む文は、<b>変わる所を（　）にした、ひな型</b>にして、1つの場所にためます。うまくいかなかった時に足した1行も、ひな型に入れます。半年に1回、使っていない物を消します。', '私がよく頼む仕事は（仕事を3つ）。それぞれの、頼み方のひな型を作って。変わる所は（　）にして、入れる物の例を横に書いて。最後に必ず「足りない事は先に質問して」を入れて。1つ200字まで。'),
  F('数えるのはプログラムに頼む', 'Let code do the math', '日数・曜日・合計は、文章を作る AI がまちがえやすい所です。<b>「プログラムで計算して、その計算も見せて」</b>と頼むか、表計算の式を作ってもらいます。出た答えは、1つだけ自分の手で確かめます。', '次の表（貼る）の合計と、締め切りまでの日数を、頭の中で計算せず、プログラムを実行して出して。使ったコードと、行の数も見せて。実行できない時は、スプレッドシートに貼る式だけを出して、答えの数字は書かないで。'),
] });
})();

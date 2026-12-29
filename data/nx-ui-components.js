/* ui-components — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const SEEN = '2026年12月29日', H = 320;   // 出典を確かめた日、見本の高さ
const mdn = (name, path) => ['MDN ' + name, 'https://developer.mozilla.org/ja/docs/Web/' + path];
const apg = (name, path) => ['W3C WAI-ARIA APG（' + name + '）', 'https://www.w3.org/WAI/ARIA/apg/patterns/' + path + '/'];

/* ==================== ボタン・入力 ==================== */
NX.add('input', { title:'打つ手間と、打ちまちがいを減らす', note:'金額・生まれた日・電話番号・期間。毎日のように頼まれるのに、AIにまかせきりだと使いにくくなりやすい入力欄です。日本語の打ち方（全角・変換）でもこわれないように作ってあります。', items:[

/* ---------- 1. 金額 ---------- */
WD.item({
  cls:'nx-ui-components-money', h:H, name:'金額の欄（3けたごとの点・全角・「3万5千」も受ける）', en:'currency input (formatting and normalization)', tags:['お金','全角'], hint:'「3万5千」と打って Enter',
  desc:'打つそばから3けたごとに点を付け、<b>全角の数字も「3万5千」も、同じ数として受け取る</b>欄。下に「3万5,000円」と読みを出すと、0が1つ多いまちがいに気づける。直させるより、こちらで直す。<code>type="number"</code> は、点が打てず、ホイールで数が変わる事があるので使わない。',
  prompt:'立てかえた金額の入力欄を作って。打つそばから3けたごとにカンマを付け、カーソルの場所は動かさない。全角の数字・カンマ・「円」・「3万5千」も受けて、Enter か欄を出た時に「35,000」に直す。変換中は手を出さない。下に「3万5,000円」と読みを出し、50万円をこえたら理由を書いて知らせる。type="text" と inputmode="numeric" を使い、送る値はカンマ無しの整数に。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Libre+Caslon+Display&text=0123456789%2C%C2%A5&display=swap">',
  html:`
    <label for="nx-ui-components-money-in">立てかえた金額</label>
    <div class="line"><span aria-hidden="true">¥</span><input id="nx-ui-components-money-in" type="text" inputmode="numeric" autocomplete="off" value="35,000" aria-describedby="nx-ui-components-money-say"></div>
    <p id="nx-ui-components-money-say" role="status"></p>
    <footer><button type="button" data-add="1000">＋1,000</button><button type="button" data-add="5000">＋5,000</button><button type="button" data-add="10000">＋1万</button><button type="button" data-add="0">消す</button></footer>`,
  css:`
    .nx-ui-components-money{ --ink:#15251c; --bad:#a3200f; padding:26px 24px 0; background:#d9e2d5; color:var(--ink); }
    .nx-ui-components-money label{ font-size:13px; }
    .nx-ui-components-money .line{ display:flex; align-items:baseline; gap:10px; margin-top:22px; border-bottom:1px solid var(--ink); }
    .nx-ui-components-money .line span{ font:400 30px/1 "Libre Caslon Display", "Times New Roman", serif; }
    .nx-ui-components-money input{ flex:1; min-width:0; width:100%; height:92px; padding:0; border:0; outline:0; border-radius:0; background:none; color:inherit; font:400 clamp(56px, 18cqi, 84px)/92px "Libre Caslon Display", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.03em; text-align:right; caret-color:var(--bad); }
    .nx-ui-components-money .line:focus-within{ box-shadow:0 1px 0 var(--ink); }
    .nx-ui-components-money p{ min-height:22px; margin:12px 0 0; font-size:14px; line-height:22px; text-align:right; }
    .nx-ui-components-money.bad p{ color:var(--bad); font-weight:700; }
    .nx-ui-components-money footer{ position:absolute; inset:auto 16px 18px; display:flex; justify-content:space-between; }
    .nx-ui-components-money button{ min-width:52px; height:48px; padding:0 8px; border:0; background:none; color:inherit; font-size:13.5px; text-decoration:underline; text-decoration-color:#15251c66; text-underline-offset:7px; white-space:nowrap; cursor:pointer; }
    .nx-ui-components-money button:hover{ text-decoration-color:currentColor; }
    .nx-ui-components-money button:focus-visible{ outline:2px solid var(--ink); outline-offset:-2px; }`,
  js:(root) => {
    const input = root.querySelector('input'), say = root.querySelector('p'), MAX = 500000, comma = (n) => n.toLocaleString('ja-JP');
    // ここが主役：全角を半角にそろえ（NFKC）、点や「円」を取り、「万」「千」を数に直す。読めなければ NaN
    const read = (text) => {
      const s = text.normalize('NFKC').replace(/[,、\s円¥]/g, ''); if (!s) return null;
      if (!/^(\d+(\.\d+)?千?\d*万)?(\d+(\.\d+)?千)?\d*$/.test(s)) return NaN;
      const small = (x) => { const [a, b] = x.includes('千') ? x.split('千') : ['0', x]; return Number(a) * 1000 + Number(b || 0); };
      const [big, rest] = s.includes('万') ? s.split('万') : ['0', s]; return Math.round(small(big) * 10000 + small(rest));
    };
    const words = (n) => { const man = Math.floor(n / 10000), rest = n % 10000; return (man ? man + '万' : '') + (rest || !man ? comma(rest) : '') + '円'; };
    const tell = () => {
      const n = read(input.value), bad = Number.isNaN(n) || n > MAX;
      root.classList.toggle('bad', bad); input.setAttribute('aria-invalid', bad);
      say.textContent = Number.isNaN(n) ? '数字で入れてください（例：3万5千）' : n > MAX ? `1回に出せるのは、${words(MAX)}までです` : n == null ? '' : words(n);
    };
    const typing = (e) => {
      if (e.isComposing) return;   // 変換中は、手を出さない
      const plain = input.value.normalize('NFKC').replace(/,/g, '');
      if (/^\d+$/.test(plain)){
        const after = input.value.slice(input.selectionStart).normalize('NFKC').replace(/\D/g, '').length;   // カーソルより右にある数字の数を覚えて、直した後も同じ所へ
        input.value = comma(Number(plain));
        let at = input.value.length; for (let left = after; left > 0; at--) if (/\d/.test(input.value[at - 1])) left--;
        input.setSelectionRange(at, at);
      }
      tell();
    };
    const settle = () => { const n = read(input.value); if (n != null && !Number.isNaN(n)) input.value = comma(n); tell(); };
    input.addEventListener('input', typing); input.addEventListener('compositionend', () => typing({}));
    input.addEventListener('blur', settle); input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) settle(); });
    root.querySelector('footer').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const add = +b.dataset.add; input.value = add ? comma((read(input.value) || 0) + add) : ''; tell(); });
    tell();
  },
  source:[mdn('input type="number"（使うべきでない時）', 'HTML/Reference/Elements/input/number'), mdn('String.normalize()', 'JavaScript/Reference/Global_Objects/String/normalize')], checked:SEEN,
}),

/* ---------- 2. 生年月日 ---------- */
WD.item({
  cls:'nx-ui-components-birth', h:H, name:'生年月日の欄（西暦と和暦を、選んで打つ）', en:'date of birth input (three fields, Japanese era)', tags:['日付','和暦'], hint:'年を打つ。元号を替える',
  desc:'覚えている日は、カレンダーで何十年ももどらせず、<b>年・月・日の3つの欄に打ってもらう</b>のが速い。書類を見ながら打つ人のために、昭和・平成・令和でも受ける。打つと、もう一方の年と年れいが出て、まちがいに気づける。欄が埋まっても、勝手に次の欄へ動かさない。',
  prompt:'申しこみフォームの生年月日を、年・月・日の3つの数字の欄にして。上で「西暦・昭和・平成・令和」を選べるようにし、打つたびに「1984年＝昭和59年、42歳」と出す。無い日（2月30日、昭和70年など）は、理由を1文で書く。欄が埋まっても自動で次へ動かさない。fieldset と legend でまとめ、autocomplete は bday-year、bday-month、bday-day に。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gilda+Display&text=0123456789&display=swap">',
  html:`
    <fieldset class="era"><legend>生年月日</legend>
      <label><input type="radio" name="nx-ui-components-birth" value="0">西暦</label>
      <label><input type="radio" name="nx-ui-components-birth" value="1925" checked>昭和</label>
      <label><input type="radio" name="nx-ui-components-birth" value="1988">平成</label>
      <label><input type="radio" name="nx-ui-components-birth" value="2018">令和</label>
    </fieldset>
    <div class="day">
      <label class="y">年<input inputmode="numeric" maxlength="4" value="59" autocomplete="bday-year"></label>
      <label>月<input inputmode="numeric" maxlength="2" value="4" autocomplete="bday-month"></label>
      <label>日<input inputmode="numeric" maxlength="2" value="17" autocomplete="bday-day"></label>
    </div>
    <p role="status"><b></b><span></span></p>`,
  css:`
    .nx-ui-components-birth{ --ink:#3a0f22; --bad:#b01212; padding:18px 24px 0; background:linear-gradient(200deg, #f1d3cf, #e3bcc4); color:var(--ink); }
    .nx-ui-components-birth .era{ display:flex; gap:18px; min-width:0; margin:0; padding:0; border:0; }
    .nx-ui-components-birth legend{ padding:0; font-size:13px; }
    .nx-ui-components-birth .era label{ position:relative; display:grid; place-items:center; min-width:44px; height:48px; font-size:14px; cursor:pointer; }
    .nx-ui-components-birth .era label:has(:checked){ font-weight:900; background:linear-gradient(var(--ink), var(--ink)) 50% calc(50% + 15px) / 28px 1px no-repeat; }
    .nx-ui-components-birth .era input{ position:absolute; inset:0; margin:0; opacity:0; cursor:pointer; }
    .nx-ui-components-birth .era label:has(:focus-visible){ outline:2px solid var(--ink); outline-offset:-2px; }

    .nx-ui-components-birth .day{ display:grid; grid-template-columns:2fr 1.15fr 1.15fr; gap:20px; margin-top:14px; }
    .nx-ui-components-birth .day label{ min-width:0; font-size:12.5px; }
    .nx-ui-components-birth .day input{ display:block; width:100%; height:76px; margin-top:2px; padding:0; border:0; border-bottom:1px solid var(--ink); border-radius:0; outline:0; background:none; color:inherit; font:400 clamp(50px, 15cqi, 66px)/76px "Gilda Display", "Times New Roman", serif; letter-spacing:-.04em; }
    .nx-ui-components-birth .day input:focus{ box-shadow:0 2px 0 var(--ink); background:rgb(255 255 255 / .3); }
    .nx-ui-components-birth .day [aria-invalid=true]{ border-color:var(--bad); }

    .nx-ui-components-birth p{ display:flex; align-items:baseline; justify-content:space-between; gap:12px; margin:16px 0 0; font-size:13px; line-height:1.6; }
    .nx-ui-components-birth p b{ font-size:16px; }
    .nx-ui-components-birth.bad p{ color:var(--bad); font-weight:700; }`,
  js:(root) => {
    const [Y, M, D] = root.querySelectorAll('.day input'), [main, sub] = root.querySelectorAll('p > *');
    const eras = [['令和', 2018, new Date(2019, 4, 1)], ['平成', 1988, new Date(1989, 0, 8)], ['昭和', 1925, new Date(1926, 11, 25)], ['大正', 1911, new Date(1912, 6, 30)]];
    const show = (a, b, bad) => { main.textContent = a; sub.textContent = b; root.classList.toggle('bad', !!bad); [Y, M, D].forEach((x) => x.setAttribute('aria-invalid', !!bad)); };
    const check = () => {
      const [y, m, d] = [Y, M, D].map((x) => Number(x.value.normalize('NFKC').replace(/\D/g, ''))), add = +root.querySelector('.era :checked').value;
      if (!y || !m || !d) return show('', '年・月・日を入れてください');
      if (!add && y < 1900) return show('', '西暦は4けたで入れてください（例：1984）', true);
      // ここが主役：元号の年に決まった数を足して西暦にし、本当にある日かを、日付を作って確かめる
      const year = y + add, date = new Date(year, m - 1, d), today = new Date(), era = eras.find((x) => date >= x[2]);
      if (date.getMonth() !== m - 1 || date.getDate() !== d) return show('', `${m}月${d}日は、ありません`, true);
      if (add && (!era || era[1] !== add)) return show('', `その日は、${era ? era[0] : 'もっと前の元号'}です。元号を確かめてください`, true);
      if (date > today) return show('', 'まだ来ていない日です', true);
      const age = today.getFullYear() - year - (today < new Date(today.getFullYear(), m - 1, d) ? 1 : 0), n = era ? year - era[1] : 0;
      show(add ? `西暦${year}年` : era ? `${era[0]}${n === 1 ? '元' : n}年` : '', `いま ${age}歳`);
    };
    root.addEventListener('input', check); root.addEventListener('change', check); check();
  },
  source:[['GOV.UK Design System（Date input）', 'https://design-system.service.gov.uk/components/date-input/']], checked:SEEN,
}),

/* ---------- 3. 電話番号 ---------- */
WD.item({
  cls:'nx-ui-components-tel', h:H, name:'国番号つきの電話番号の欄', en:'international phone number input (E.164)', tags:['電話','海外'], hint:'国を替える。番号を打つ',
  desc:'国を選ぶと国番号が付き、<b>はじめの0を外した世界共通の形（E.164）に直して保存する</b>欄。打つ人は、ふだんの番号のまま、ハイフンも全角もそのままでよい。海外からの予約や、SMSの確認コードを送るサービスで要る。はじめの0を外すかどうかは、国によってちがう。',
  prompt:'予約フォームの電話番号を、国を選ぶ select と、type="tel" の欄の2つに分けて。はじめは日本（+81）。打った番号から全角・ハイフン・空白を取り、日本などははじめの0を外して「+819000000000」の形（E.164、数字は15けたまで）で保存する。欄の下に、保存される形をいつも出す。短すぎる時は、欄を出た後に知らせて。本番の番号の確かめには libphonenumber を使って。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@300&text=%2B0123456789&display=swap">',
  html:`
    <div class="land"><b aria-hidden="true">+81</b><label>国<select></select></label></div>
    <label class="num">電話番号<input type="tel" autocomplete="tel-national" value="090-0000-0000"></label>
    <p role="status"><span>保存される形</span><output></output></p>`,
  css:`
    .nx-ui-components-tel{ --ink:#e4ebf3; --warm:#ffc49c; padding:14px 24px 0; background:radial-gradient(120% 120% at 0 0, #2a4a6b, #122338 65%); color:var(--ink); }
    .nx-ui-components-tel .land{ position:relative; display:flex; align-items:end; justify-content:space-between; gap:12px; }
    .nx-ui-components-tel .land b{ margin-left:-.05em; font:300 clamp(86px, 28cqi, 128px)/1 "Funnel Display", "Helvetica Neue", Arial, sans-serif; letter-spacing:-.07em; }
    .nx-ui-components-tel label{ font-size:12.5px; }
    .nx-ui-components-tel select{ appearance:none; display:block; width:124px; height:48px; padding:0 22px 0 0; border:0; border-bottom:1px solid rgb(228 235 243 / .5); border-radius:0; background:linear-gradient(45deg, transparent 50%, currentColor 0 58%, transparent 0) 100% 20px / 9px 9px no-repeat; color:inherit; font-size:15px; cursor:pointer; }
    .nx-ui-components-tel option{ background:#122338; color:#e4ebf3; }
    .nx-ui-components-tel .num{ display:block; margin-top:16px; }
    .nx-ui-components-tel input{ display:block; width:100%; height:56px; padding:0; border:0; border-bottom:1px solid var(--ink); border-radius:0; outline:0; background:none; color:inherit; font:500 26px/56px "Zen Kaku Gothic New", system-ui, sans-serif; letter-spacing:.03em; }
    .nx-ui-components-tel :is(input, select):focus-visible{ outline:0; box-shadow:0 2px 0 var(--warm); border-color:var(--warm); }
    .nx-ui-components-tel p{ display:flex; align-items:baseline; justify-content:space-between; gap:12px; margin:16px 0 0; font-size:12.5px; }
    .nx-ui-components-tel output{ color:var(--warm); font:400 15px/1.4 "JetBrains Mono", ui-monospace, monospace; text-align:right; }`,
  js:(root) => {
    // [国, 国番号, 国の中でかける時に、はじめに0を付けるか]
    const lands = [['日本', 81, 1], ['韓国', 82, 1], ['台湾', 886, 1], ['タイ', 66, 1], ['フランス', 33, 1], ['オーストラリア', 61, 1], ['アメリカ', 1, 0], ['スペイン', 34, 0]];
    const select = root.querySelector('select'), input = root.querySelector('input'), big = root.querySelector('b'), label = root.querySelector('p span'), out = root.querySelector('output');
    select.innerHTML = lands.map(([name, code], i) => `<option value="${i}">${name} +${code}</option>`).join('');
    const show = (left) => {
      const [, code, zero] = lands[select.value]; big.textContent = '+' + code;
      // ここが主役：数字だけにして、はじめの0を外し、国番号を付ける
      let n = input.value.normalize('NFKC').replace(/\D/g, ''); if (zero) n = n.replace(/^0/, '');
      const all = String(code) + n, short = n && all.length < 9, long = all.length > 15;
      label.textContent = long ? 'けたが多すぎます' : left && short ? 'けたが足りません' : '保存される形';
      input.setAttribute('aria-invalid', !!(long || (left && short))); out.textContent = n ? '+' + all : '—';
    };
    root.addEventListener('input', () => show()); input.addEventListener('blur', () => show(true)); show();
  },
  source:[['ITU-T E.164（国際電話の番号の決まり）', 'https://www.itu.int/rec/T-REC-E.164/'], mdn('input type="tel"', 'HTML/Reference/Elements/input/tel')], checked:SEEN,
}),

/* ---------- 4. 期間 ---------- */
WD.item({
  cls:'nx-ui-components-span', h:H, name:'期間の早押しと、前後へのずらし', en:'date range presets with previous / next period', tags:['期間','集計'], hint:'期間を選ぶ。← で前の期間へ',
  desc:'集計やグラフの画面で、<b>「過去30日」「前の月」のような、よく使う期間を1回で選べる</b>部品。← → を押すと、同じ長さのまま前後へずれるので、先月とのくらべが速い。1年の細い線の上に、選んだ所の色が付く。細かく決めたい人には、日付の欄も残す。',
  prompt:'売り上げの画面に、期間を選ぶ部品を付けて。早押しは「7日・30日・今月・前の月・1年」の5つ。左右の矢印で、同じ長さのまま前後へずらす。きょうより先へは行けない。始めと終わりの日は type="date" でも直せて、逆になったら入れかえる。過去1年を細い線で並べ、選んだ期間だけ色を付けて。選んだ期間はURLにも残して、開き直しても同じに。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Libre+Caslon+Condensed&text=0123456789.&display=swap">',
  html:`
    <div class="quick" role="group" aria-label="よく使う期間"><button type="button" data-k="7">7日</button><button type="button" data-k="30">30日</button><button type="button" data-k="month">今月</button><button type="button" data-k="last">前の月</button><button type="button" data-k="365">1年</button></div>
    <div class="big" role="status"><button type="button" class="back" aria-label="前の期間へ">←</button><p><b></b><i></i><b></b></p><button type="button" class="next" aria-label="次の期間へ">→</button></div>
    <div class="year" aria-hidden="true"><i></i><i class="in"></i></div>
    <div class="months" aria-hidden="true"></div>
    <footer><label>始め<input type="date"></label><label>終わり<input type="date"></label></footer>`,
  css:`
    @property --nx-ui-components-span-a{ syntax:"<number>"; inherits:true; initial-value:0; }
    @property --nx-ui-components-span-b{ syntax:"<number>"; inherits:true; initial-value:1; }
    .nx-ui-components-span{ --ink:#1c1a12; --hot:#8a4b00; background:#efe3b4; color:var(--ink); }
    .nx-ui-components-span .quick{ display:flex; justify-content:space-between; padding:8px 14px 0; }
    .nx-ui-components-span button{ min-width:44px; height:48px; padding:0 6px; border:0; background:none; color:inherit; font-size:13.5px; white-space:nowrap; cursor:pointer; }
    .nx-ui-components-span .quick [aria-pressed=true]{ font-weight:900; background:linear-gradient(currentColor, currentColor) 50% calc(50% + 14px) / 24px 1px no-repeat; }
    .nx-ui-components-span button:focus-visible{ outline:2px solid var(--ink); outline-offset:-3px; }
    .nx-ui-components-span button:disabled{ opacity:.3; cursor:default; }

    .nx-ui-components-span .big{ display:grid; grid-template-columns:44px 1fr 44px; align-items:center; margin:10px 2px 0; }
    .nx-ui-components-span .big button{ font-size:18px; }
    .nx-ui-components-span .big p{ display:flex; align-items:center; justify-content:center; gap:10px; margin:0; }
    .nx-ui-components-span .big b{ font:400 clamp(44px, 15cqi, 68px)/1 "Libre Caslon Condensed", "Times New Roman", serif; letter-spacing:-.03em; }
    .nx-ui-components-span .big i{ flex:0 1 26px; height:1px; background:var(--ink); }

    /* 1年＝73本の細い線（5日に1本）。同じ線を2枚重ね、選んだ所だけ見える方に色を付ける */
    .nx-ui-components-span .year{ position:relative; height:62px; margin:16px 20px 0; --nx-ui-components-span-a:0; transition:--nx-ui-components-span-a .7s cubic-bezier(.65,0,.2,1), --nx-ui-components-span-b .7s cubic-bezier(.65,0,.2,1); }
    .nx-ui-components-span .year i{ position:absolute; inset:18px 0 0; background:repeating-linear-gradient(90deg, #a5976180 0 1px, transparent 1px calc(100% / 73)); }
    .nx-ui-components-span .year .in{ inset:0; background:repeating-linear-gradient(90deg, var(--hot) 0 1.5px, transparent 1.5px calc(100% / 146)); clip-path:inset(0 calc(100% - 100% * var(--nx-ui-components-span-b)) 0 calc(100% * var(--nx-ui-components-span-a))); }
    .nx-ui-components-span .months{ display:flex; justify-content:space-between; margin:6px 20px 0; font-size:12px; line-height:1.3; }

    .nx-ui-components-span footer{ position:absolute; inset:auto 20px 8px; display:grid; grid-template-columns:1fr 1fr; gap:18px; }
    .nx-ui-components-span footer label{ display:flex; align-items:center; gap:8px; min-width:0; font-size:12px; white-space:nowrap; }
    .nx-ui-components-span input{ flex:1; min-width:0; height:46px; padding:0; border:0; border-bottom:1px solid #1c1a1266; border-radius:0; background:none; color:inherit; font-size:13px; }
    .nx-ui-components-span input:focus-visible{ outline:2px solid var(--ink); outline-offset:0; }
    @media (prefers-reduced-motion:reduce){ .nx-ui-components-span .year{ transition:none; } }`,
  js:(root) => {
    const DAY = 864e5, day = (n) => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }, today = day(0), year = root.querySelector('.year');
    const [from, to] = root.querySelectorAll('input'), [left, right] = root.querySelectorAll('.big b'), next = root.querySelector('.next');
    const text = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, short = (d) => `${d.getMonth() + 1}.${String(d.getDate()).padStart(2, '0')}`;
    const between = (a, b) => Math.round((b - a) / DAY), move = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
    let a, b;
    const set = (x, y, key) => {
      if (x > y) [x, y] = [y, x]; if (y > today) y = today; if (x > y) x = y; a = x; b = y;
      left.textContent = short(a); right.textContent = short(b); from.value = text(a); to.value = text(b); from.max = to.max = text(today);
      const spot = (d) => Math.max(0, Math.min(1, 1 + between(today, d) / 365));
      year.style.setProperty('--nx-ui-components-span-a', spot(move(a, -1))); year.style.setProperty('--nx-ui-components-span-b', spot(b));
      next.disabled = between(b, today) < 1;
      root.querySelectorAll('.quick button').forEach((q) => q.setAttribute('aria-pressed', q.dataset.k === key));
    };
    const quick = (k) => { const y = today.getFullYear(), m = today.getMonth(); k === 'month' ? set(new Date(y, m, 1), today, k) : k === 'last' ? set(new Date(y, m - 1, 1), new Date(y, m, 0), k) : set(day(1 - k), today, k); };
    // ここが主役：いまの長さの分だけ、そのまま前や後ろへずらす
    const shift = (dir) => { const n = between(a, b) + 1; let step = n * dir; if (dir > 0) step = Math.min(step, between(b, today)); set(move(a, step), move(b, step)); };
    root.querySelector('.quick').addEventListener('click', (e) => { const q = e.target.closest('button'); if (q) quick(q.dataset.k); });
    root.querySelector('.back').addEventListener('click', () => shift(-1)); next.addEventListener('click', () => shift(1));
    [from, to].forEach((x) => x.addEventListener('change', () => { if (from.value && to.value) set(new Date(from.value + 'T00:00'), new Date(to.value + 'T00:00')); }));
    root.querySelector('.months').innerHTML = [-12, -9, -6, -3, 0].map((n) => `<span>${new Date(today.getFullYear(), today.getMonth() + n, 1).getMonth() + 1}月</span>`).join('');
    quick('last');
  },
  source:[mdn('input type="date"', 'HTML/Reference/Elements/input/date')], checked:SEEN,
}),

/* ---------- 5. 空いている時間 ---------- */
WD.item({
  cls:'nx-ui-components-free', h:H, name:'空いている時間を、なぞって塗る（日程の調整）', en:'availability picker (drag to paint time slots)', tags:['日程','表'], hint:'ますを押す・なぞる',
  desc:'曜日と時刻の表を<b>なぞって、出られる時間をまとめて塗る</b>部品。ますの濃さはほかの人の数、全員がそろう所だけ色が変わる。1ますずつ選ぶより速い。塗り始めたますが空なら塗り、塗ってあれば消す。なぞれない人のために、矢印キーと Space でも同じ事ができる。',
  prompt:'4人の打ち合わせの日を決める表を作って。横が月〜金、縦が13時〜17時。ますをマウスで押したまま動かすと続けて塗れ、塗ってあるますから始めると消える。ほかの3人の空きは数と濃さで見せ、4人そろうますだけ朱色に。role="grid" にして、Tab は1回、中は矢印キー、Space で塗る、Shift+矢印で続けて塗る。そろった時間を、下に文で出して。',
  html:`
    <table role="grid" aria-label="出られる時間"></table>
    <p role="status"></p>`,
  css:`
    .nx-ui-components-free{ --ink:#18222b; --hot:#c33a1a; padding:6px 16px 0 8px; background:#e6e8ea; color:var(--ink); user-select:none; -webkit-user-select:none; }
    .nx-ui-components-free table{ width:100%; border-spacing:3px; table-layout:fixed; }
    .nx-ui-components-free th{ padding:0; font-size:13px; font-weight:500; line-height:28px; text-align:center; }
    .nx-ui-components-free :is(thead th:first-child, tbody th){ width:40px; padding-right:4px; font-size:12px; text-align:right; vertical-align:top; line-height:1; }
    .nx-ui-components-free td{ padding:0; }
    .nx-ui-components-free button{ display:block; position:relative; width:100%; height:44px; padding:5px 0 0 7px; border:0; border-radius:0; background:rgb(24 34 43 / calc(.05 + var(--n) * .1)); color:inherit; font-size:12px; line-height:1; text-align:left; vertical-align:top; cursor:pointer; }
    .nx-ui-components-free button::after{ content:""; position:absolute; inset:auto 0 0; height:3px; background:var(--ink); transform:scaleX(0); transform-origin:0 50%; transition:transform .25s cubic-bezier(.2,.7,.1,1); }
    .nx-ui-components-free [aria-selected=true] button::after{ transform:none; }
    .nx-ui-components-free .all button{ background:var(--hot); color:#fff; font-weight:700; }
    .nx-ui-components-free button:hover{ box-shadow:inset 0 0 0 1px var(--ink); }
    .nx-ui-components-free button:focus-visible{ outline:2px solid var(--ink); outline-offset:1px; }
    .nx-ui-components-free p{ margin:9px 0 0 12px; font-size:14px; font-weight:700; }
    @media (prefers-reduced-motion:reduce){ .nx-ui-components-free button::after{ transition:none; } }`,
  js:(root) => {
    const days = '月火水木金', hours = [13, 14, 15, 16, 17], others = [[1, 2, 0, 3, 1], [2, 3, 1, 3, 2], [3, 1, 2, 2, 0], [2, 0, 3, 1, 3], [0, 1, 3, 2, 2]], mine = new Set(['1-1', '1-2', '1-3', '0-3', '3-4']);
    const table = root.querySelector('table'), say = root.querySelector('p');
    table.innerHTML = `<thead><tr><th></th>${[...days].map((d) => `<th scope="col">${d}</th>`).join('')}</tr></thead><tbody>${hours.map((h, r) => `<tr><th scope="row">${h}時</th>${others[r].map((n, c) => `<td role="gridcell"><button type="button" tabindex="-1" data-r="${r}" data-c="${c}" style="--n:${n}">${n}</button></td>`).join('')}</tr>`).join('')}</tbody>`;
    const cells = [...table.querySelectorAll('button')], at = (r, c) => cells[r * 5 + c];
    let paint = null, byMouse = false;
    const draw = () => {
      const good = [];
      cells.forEach((b) => {
        const { r, c } = b.dataset, on = mine.has(`${r}-${c}`), n = others[r][c], all = on && n === 3; if (all) good.push(`${days[c]}曜 ${hours[r]}時`);
        b.parentNode.setAttribute('aria-selected', on); b.parentNode.className = all ? 'all' : ''; b.textContent = n + (on ? 1 : 0);
        b.setAttribute('aria-label', `${days[c]}曜 ${hours[r]}時、4人中${n + (on ? 1 : 0)}人`);
      });
      say.textContent = good.length ? `4人そろう：${good.slice(0, 3).join('、')}` : '4人そろう時間は、まだありません';
    };
    const put = (b, on) => { const k = `${b.dataset.r}-${b.dataset.c}`; on ? mine.add(k) : mine.delete(k); draw(); };
    const has = (b) => mine.has(`${b.dataset.r}-${b.dataset.c}`);
    // ここが主役：はじめのますが空なら「塗る」、塗ってあれば「消す」。そのまま、通ったます全部に同じ事をする
    table.addEventListener('pointerdown', (e) => { const b = e.target.closest('button'); if (!b || e.pointerType !== 'mouse' || e.button) return; byMouse = true; paint = !has(b); put(b, paint); });
    table.addEventListener('pointerover', (e) => { const b = e.target.closest('button'); if (b && paint !== null) put(b, paint); });
    const stop = () => { paint = null; }; addEventListener('pointerup', stop);
    table.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (byMouse) byMouse = false; else put(b, !has(b)); focusOn(b); });   // 指と Space は、ここへ来る
    const focusOn = (b) => { cells.forEach((x) => { x.tabIndex = -1; }); b.tabIndex = 0; b.focus({ preventScroll:true }); };
    table.addEventListener('keydown', (e) => {
      const go = { ArrowLeft:[0, -1], ArrowRight:[0, 1], ArrowUp:[-1, 0], ArrowDown:[1, 0] }[e.key], b = e.target.closest('button'); if (!go || !b) return;
      e.preventDefault(); const r = +b.dataset.r + go[0], c = +b.dataset.c + go[1]; if (r < 0 || r > 4 || c < 0 || c > 4) return;
      const to = at(r, c); if (e.shiftKey) put(to, has(b)); focusOn(to);
    });
    at(1, 1).tabIndex = 0; draw(); return () => removeEventListener('pointerup', stop);
  },
  source:[apg('Grid', 'grid')], checked:SEEN,
}),

/* ---------- 6. AIへ頼む欄 ---------- */
WD.item({
  cls:'nx-ui-components-ask', h:H, name:'AIへ頼む欄（送る・止める・変換の Enter）', en:'AI prompt composer (send / stop, IME-safe Enter)', tags:['AI','チャット'], hint:'文を打って Enter',
  desc:'AIに文で頼む画面の入力欄。書いた分だけ高さがのび、<b>答えが出ている間は「送る」が「止める」に変わる</b>。日本語で多い失敗は、漢字を決める Enter で送られてしまう事。<code>isComposing</code> を見て、変換中は送らない。止めても、そこまでの答えと、打った文は残す。',
  prompt:'AIに質問する入力欄を作って。textarea は1行から4行まで自動でのび、Enter で送り、Shift+Enter で改行。日本語の変換を決める Enter では送らない（event.isComposing を見る）。答えが出ている間は、送るボタンを「止める」に替え、押すと途中の答えを残して止まる。空の時は送れない。読み上げには、1文字ずつでなく、終わってから答え全部を伝えて。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Old+Mincho:wght@400&display=swap">',
  html:`
    <div class="talk"><p class="q">傘を長く使うこつは？</p><p class="a"></p></div>
    <p class="done" role="status"></p>
    <form><textarea rows="1" aria-label="AIへの質問" placeholder="つづけて聞く"></textarea><div><span>Enter で送る</span><button type="submit">送る</button></div></form>`,
  css:`
    .nx-ui-components-ask{ --ink:#14213a; display:flex; flex-direction:column; background:linear-gradient(#cfd9e8, #e3e4ee); color:var(--ink); }
    .nx-ui-components-ask .talk{ flex:1; min-height:0; padding:18px 22px 0; overflow:auto; scrollbar-width:none; }
    .nx-ui-components-ask .q{ margin:0 0 10px; font-size:13px; }
    .nx-ui-components-ask .a{ margin:0; font:400 clamp(18px, 5.4cqi, 23px)/1.75 "Zen Old Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .nx-ui-components-ask .busy .a::after{ content:""; display:inline-block; width:1px; height:1em; margin-left:3px; background:currentColor; vertical-align:-.12em; }
    .nx-ui-components-ask .done{ position:absolute; clip-path:inset(50%); }

    .nx-ui-components-ask form{ margin:12px 14px 14px; padding:4px 4px 4px 16px; border-radius:4px; background:#fbfbfd; box-shadow:0 10px 26px -14px rgb(20 33 58 / .5); }
    .nx-ui-components-ask form:focus-within{ box-shadow:0 0 0 1.5px var(--ink); }
    /* ここで、書いた分だけ高さがのびる。古いブラウザでは、1行のまま中が送れる */
    .nx-ui-components-ask textarea{ display:block; width:100%; min-height:44px; max-height:116px; padding:11px 12px 0 0; border:0; outline:0; background:none; color:inherit; font-size:16px; line-height:24px; resize:none; field-sizing:content; }
    .nx-ui-components-ask form div{ display:flex; align-items:center; justify-content:space-between; }
    .nx-ui-components-ask form span{ font-size:12px; }
    .nx-ui-components-ask button{ min-width:88px; height:44px; border:0; border-radius:2px; background:var(--ink); color:#fff; font-size:14px; cursor:pointer; transition:background-color .25s; }
    .nx-ui-components-ask button:disabled{ background:#d6dbe5; color:#4d5870; cursor:default; }
    .nx-ui-components-ask button.stop{ background:#a92c10; }
    .nx-ui-components-ask button:focus-visible{ outline:2px solid var(--ink); outline-offset:2px; }`,
  js:(root) => {
    const form = root.querySelector('form'), box = root.querySelector('textarea'), button = root.querySelector('button'), talk = root.querySelector('.talk'), [q, a] = talk.children, done = root.querySelector('.done');
    const answers = ['ぬれたまま、たたまない事です。広げて陰で乾かすと、骨のさびと布のいたみが、どちらも減ります。', '見本なので、答えはいつも同じ3つです。本物では、ここにAIの返事が少しずつ届きます。', '途中で「止める」を押してみてください。そこまでの答えは、消えずに残ります。'];
    let timer = 0, count = 0;
    const state = () => { const busy = !!timer; button.textContent = busy ? '止める' : '送る'; button.classList.toggle('stop', busy); button.disabled = !busy && !box.value.trim(); talk.classList.toggle('busy', busy); };
    const finish = (word) => { clearInterval(timer); timer = 0; done.textContent = word + a.textContent; state(); };
    const answer = (text) => { let n = 0; a.textContent = ''; timer = setInterval(() => { a.textContent = text.slice(0, n += 2); talk.scrollTop = 1e4; if (n >= text.length) finish('答え：'); }, 60); state(); };
    const send = () => { if (timer) return finish('止めました。そこまでの答え：'); const text = box.value.trim(); if (!text) return; q.textContent = text; box.value = ''; answer(answers[++count % 3]); };
    form.addEventListener('submit', (e) => { e.preventDefault(); send(); });
    box.addEventListener('keydown', (e) => {
      // ここが主役：変換を決める Enter（isComposing）では送らない。229 は、変換中を表す古い印
      if (e.key !== 'Enter' || e.shiftKey || e.isComposing || e.keyCode === 229) return;
      e.preventDefault(); if (!timer) send();
    });
    box.addEventListener('input', state);
    a.textContent = answers[0]; state();
    return () => clearInterval(timer);
  },
  source:[mdn('KeyboardEvent.isComposing', 'API/KeyboardEvent/isComposing'), ['Web Platform Status（field-sizing）', 'https://webstatus.dev/features/field-sizing']], checked:SEEN,
}),

/* ---------- 7. 色を選ぶ面 ---------- */
WD.item({
  cls:'nx-ui-components-color', h:H, name:'色を選ぶ面と帯（カラーピッカー）', en:'color picker (saturation / brightness area + hue slider)', tags:['色','つまみ'], hint:'面をなぞる。下の帯で色みを替える',
  desc:'四角い面で<b>あざやかさ（横）と明るさ（縦）、帯で色み</b>を決める部品。店の色やテーマの色を選ばせる画面に。色は見た目だけでなく、数字（#から始まる6けた）でも打てるようにする。白い字と黒い字のどちらが読めるかも、いっしょに出すと、あとで困らない。',
  prompt:'店のテーマ色を選ぶカラーピッカーを作って。四角い面の横があざやかさ、縦が明るさ、下の帯が色み。面は指とマウスでなぞれ、矢印キーで1ずつ、Shift+矢印で10ずつ動く。#から始まる6けたの欄に打っても、つまみが動く。選んだ色を画面の地に使い、白い字と黒い字のコントラスト比を出して、4.5より低い方に「読みにくい」と書いて。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Big+Shoulders:wght@700&text=0123456789ABCDEF%23&display=swap">',
  html:`
    <label class="hex"><span>色の番号</span><input type="text" maxlength="7" spellcheck="false" autocomplete="off"></label>
    <div class="area" role="slider" tabindex="0" aria-label="あざやかさと明るさ" aria-valuemin="0" aria-valuemax="100"><i></i></div>
    <input class="hue" type="range" min="0" max="359" aria-label="色み">
    <p role="status"><span></span><span></span></p>`,
  css:`
    .nx-ui-components-color{ background:var(--pick); color:var(--on); }
    .nx-ui-components-color .hex{ position:absolute; left:20px; right:20px; top:14px; font-size:12.5px; }
    .nx-ui-components-color .hex input{ display:block; width:100%; height:92px; padding:0; border:0; outline:0; background:none; color:inherit; font:700 clamp(74px, 25cqi, 112px)/92px "Big Shoulders", "Arial Narrow", Impact, sans-serif; letter-spacing:-.02em; text-transform:uppercase; }
    .nx-ui-components-color .hex input:focus-visible{ box-shadow:0 2px 0 currentColor; }

    /* ここが主役：左から右へ、白が消えて色が出る。上から下へ、黒が重なる */
    .nx-ui-components-color .area{ position:absolute; left:20px; right:20px; top:138px; height:86px; background:linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(var(--hue) 100% 50%)); box-shadow:0 0 0 1px var(--on); cursor:crosshair; touch-action:none; }
    .nx-ui-components-color .area i{ position:absolute; left:calc(var(--s) * 100%); top:calc(100% - var(--v) * 100%); width:22px; height:22px; margin:-11px 0 0 -11px; border:2px solid #fff; border-radius:50%; background:var(--pick); box-shadow:0 0 0 1px #000; pointer-events:none; }
    .nx-ui-components-color .area:focus-visible{ outline:2px solid var(--on); outline-offset:4px; }

    .nx-ui-components-color .hue{ appearance:none; position:absolute; left:20px; width:calc(100% - 40px); top:230px; height:44px; margin:0; background:linear-gradient(to right, red, #ff0, lime, cyan, blue, #f0f, red) 50% / 100% 8px no-repeat; cursor:ew-resize; }
    .nx-ui-components-color .hue::-webkit-slider-thumb{ appearance:none; width:22px; height:22px; border:2px solid #fff; border-radius:50%; background:hsl(var(--hue) 100% 50%); box-shadow:0 0 0 1px #000; }
    .nx-ui-components-color .hue::-moz-range-thumb{ width:18px; height:18px; border:2px solid #fff; border-radius:50%; background:hsl(var(--hue) 100% 50%); box-shadow:0 0 0 1px #000; }
    .nx-ui-components-color .hue:focus-visible{ outline:2px solid var(--on); outline-offset:-4px; }
    .nx-ui-components-color p{ position:absolute; inset:auto 20px 16px; display:flex; justify-content:space-between; margin:0; font-size:12.5px; line-height:1.5; }`,
  js:(root) => {
    const area = root.querySelector('.area'), hue = root.querySelector('.hue'), hex = root.querySelector('.hex input'), [white, black] = root.querySelectorAll('p span');
    let h = 168, s = .62, v = .36;
    const rgb = () => [5, 3, 1].map((n) => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))); });
    const light = (c) => c.map((x) => x / 255).map((x) => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4).reduce((sum, x, i) => sum + x * [.2126, .7152, .0722][i], 0);
    const draw = (typing) => {
      const c = rgb(), L = light(c), code = '#' + c.map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase(), w = 1.05 / (L + .05), b = (L + .05) / .05;
      for (const [k, x] of Object.entries({ '--pick':code, '--on':w > b ? '#fff' : '#000', '--hue':h, '--s':s, '--v':v })) root.style.setProperty(k, x);
      if (!typing) hex.value = code; hue.value = h;
      const say = (name, n) => `${name} ${n.toFixed(1)}：${n >= 4.5 ? '読める' : '読みにくい'}`; white.textContent = say('白い字', w); black.textContent = say('黒い字', b);
      area.setAttribute('aria-valuenow', Math.round(s * 100)); area.setAttribute('aria-valuetext', `あざやかさ${Math.round(s * 100)}、明るさ${Math.round(v * 100)}`);
    };
    const one = (x) => Math.max(0, Math.min(1, x));
    const point = (e) => { const r = area.getBoundingClientRect(); s = one((e.clientX - r.left) / r.width); v = one(1 - (e.clientY - r.top) / r.height); draw(); };
    area.addEventListener('pointerdown', (e) => { area.setPointerCapture(e.pointerId); point(e); });
    area.addEventListener('pointermove', (e) => { if (area.hasPointerCapture(e.pointerId)) point(e); });
    area.addEventListener('keydown', (e) => { const d = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key]; if (!d) return; e.preventDefault(); const n = e.shiftKey ? .1 : .01; s = one(s + d[0] * n); v = one(v + d[1] * n); draw(); });
    hue.addEventListener('input', () => { h = +hue.value; draw(); });
    hex.addEventListener('input', () => {
      const m = hex.value.normalize('NFKC').match(/^#?([0-9a-f]{6})$/i); if (!m) return;
      const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255), top = Math.max(r, g, b), gap = top - Math.min(r, g, b);
      v = top; s = top ? gap / top : 0; if (gap) h = Math.round(60 * (top === r ? (g - b) / gap + 6 : top === g ? (b - r) / gap + 2 : (r - g) / gap + 4)) % 360; draw(true);
    });
    hex.addEventListener('blur', () => draw());
    draw();
  },
  source:[apg('Slider の例：Color Viewer', 'slider/examples/slider-color-viewer'), ['W3C WCAG 2.2（コントラスト 1.4.3）', 'https://www.w3.org/TR/WCAG22/#contrast-minimum']], checked:SEEN,
}),
] });
})();

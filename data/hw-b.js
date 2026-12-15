/* ハードウェア・IoT辞典 — B: つなぐ（IoT） / データを見る / 動かないとき / AI に頼む */
(function(){
const { $, $$, esc, seg } = KIT;
const { S, C, T, verdict, sorter, checklist, sliders, readS, term } = HWX;

/* ================= 6. つなぐ（IoT） ================= */
const TOPICS = ['home/living/temp', 'home/living/humid', 'home/kitchen/temp', 'home/kitchen', 'office/desk/temp', '$SYS/broker/clients'];
const NETQ = [
  ['家の中のセンサーの値を、10秒ごとにパソコンへ集めたい（数が多い・小さな通信）', 0, 'MQTT は小さな機器向けの「掲示板」方式。送る側と受け取る側が、お互いを知らなくても届きます。'],
  ['ブラウザのボタンで、USB につないだマイコンの LED を ON にしたい', 2, 'Chrome・Edge のパソコン版なら、Web Serial で USB の機器と直接やり取りできます（HTTPS の画面が必要）。'],
  ['スマホのアプリから、近くの機器の設定を変えたい（Wi-Fi がない場所）', 3, 'Bluetooth Low Energy（BLE）は近くの機器と少ない電気でつながります。'],
  ['1時間に1回、温度をクラウドの表に記録したい（数が少ない）', 1, 'たまに送るだけなら、ふつうの Web の送り方（HTTP の POST）で十分です。'],
];
TABS.push({ id:'net', label:'つなぐ（IoT）', icon:'📡',
  intro:'<b>IoT</b>（モノのインターネット）は、機器をネットワークにつなぎ、離れた場所から値を見たり動かしたりすることです。つなぎ方は、<b>Wi-Fi で Web に送る</b>・<b>MQTT</b>・<b>Bluetooth</b>・<b>USB（シリアル）</b>の4つを覚えれば、ほとんどの作品に足ります。',
  sections:[
    C('触って理解する', [
      { name:'MQTT のトピックとワイルドカード', en:'MQTT topic filters', h:330, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row"><b class="hw-k">受け取る条件</b><input class="kt-in mono kt-grow ft" value="home/+/temp" aria-label="受け取る条件（トピックフィルタ）" spellcheck="false" autocomplete="off"></div><div class="kt-row hw-chips ex"></div><div class="hw-topics tp kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const ft = $(el, '.ft');
          $(el, '.ex').innerHTML = ['home/+/temp', 'home/#', '+/+/temp', 'home/living/#', '#', 'home/#/temp'].map(x => `<button type="button" class="kt-btn sm">${x}</button>`).join('');
          $$(el, '.ex button').forEach(b => b.onclick = () => { ft.value = b.textContent; run(); });
          const run = () => { const f = ft.value.trim(), bad = HWC.mqttFilterOk(f);
            $(el, '.tp').innerHTML = TOPICS.map(t => { const m = !bad && HWC.mqttMatch(f, t); return `<div class="${m ? 'on' : ''}"><b>${m ? '✓' : '—'}</b><code>${esc(t)}</code></div>`; }).join('');
            const n = bad ? 0 : TOPICS.filter(t => HWC.mqttMatch(f, t)).length;
            verdict($(el, '.res'), bad ? 'bad' : n ? 'ok' : 'warn', bad ? esc(bad) : n ? `<b>${n} 個</b>のトピックを受け取ります。<small>${f.startsWith('+') || f.startsWith('#') ? '「$」で始まるトピック（ブローカーの情報）は、先頭のワイルドカードでは受け取りません。' : '+ は1段だけ、# はその下の全部（親の段そのものも含む）です。'}</small>` : '1つも合いません。段の数（/ の数）を見直します。'); };
          ft.oninput = run; run(); },
        desc:'<b>MQTT</b> は、機器が<b>ブローカー</b>（中継のサーバー）に「トピック」という宛名を付けて値を送り（publish）、ほしい人がトピックを指定して受け取る（subscribe）方式です。<code>+</code> は1つの段のどれでも、<code>#</code> はそれより下の全部（<b>最後にだけ</b>書けます）。家の中のセンサーをまとめるのに向いています。',
        prompt:'ESP32 で温度と湿度を測り、MQTT で home/living/temp と home/living/humid に1分ごとに送るプログラムを書いて。Wi-Fi が切れたときにつなぎ直す処理と、パスワードをコードに直接書かない方法も入れて。' },
      { name:'どのつなぎ方にする？', en:'Pick a link', h:330, tags:['クイズ'],
        demo:'<div class="kt"><div class="hw-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, NETQ, ['MQTT', 'HTTP', 'Web Serial', 'BLE']),
        desc:'たまに少し送るなら <b>HTTP</b>、たくさんの機器がこまめに送るなら <b>MQTT</b>、近くのスマホとつなぐなら <b>BLE</b>、ブラウザから USB の機器をさわるなら <b>Web Serial</b>。迷ったら、まず HTTP で動かしてから変えます。',
        prompt:null },
    ], null, true),
    S('通信の言葉', [
      T('Wi-Fi は 2.4GHz', '2.4 GHz Wi-Fi', 'ESP32 や Pico 2 W の Wi-Fi は 2.4GHz だけに対応します。ルーターが 5GHz だけの名前（SSID）しか出していないと、つながりません。', null, ['最重要']),
      T('パスワードをコードに書かない', 'Secrets', 'Wi-Fi のパスワードや API のキーは、別のファイル（例：<code>secrets.h</code>）に分けて、<b>Git に入れない</b>ようにします（<a href="security.html">セキュリティ辞典</a>）。', 'この Arduino のスケッチから Wi-Fi のパスワードとキーを別ファイルに分けて、.gitignore にも書いて。', ['注意']),
      T('ブローカー', 'MQTT broker', 'MQTT の中継のサーバー。Mosquitto を家のパソコンや Raspberry Pi で動かすか、クラウドのサービスを使います。外から入れるようにするなら、パスワードと TLS（暗号化）を必ず付けます。'),
      T('Web Serial', 'Web Serial API', 'ブラウザから USB のシリアル機器と話す仕組み。Chrome・Edge のパソコン版で使え、Firefox も 2026年に対応しました。Safari は使えません。HTTPS の画面と、利用者の許可が必要です。'),
      T('Web Bluetooth', 'Web Bluetooth API', 'ブラウザから BLE の機器と話す仕組み。Chrome・Edge（Android 含む）で使えますが、Firefox と Safari は対応していません。HTTPS が必要です。'),
      T('Home Assistant', 'Home Assistant', '家の機器をまとめて動かす無料のソフト。ESPHome を使うと、ESP32 のセンサーを、設定ファイルを書くだけで取り込めます。'),
      T('OTA 更新', 'Over-the-air update', 'USB をつながずに、Wi-Fi でプログラムを書き換える仕組み。設置した後でも直せますが、パスワードを付けないと誰でも書き換えられます。'),
    ]),
  ]});

/* ================= 7. データを見る ================= */
const RAW = HWC.sample(40);
TABS.push({ id:'data', label:'データを見る', icon:'📈',
  intro:'センサーの値は<b>ふらつき</b>ます。そのまま「30℃ を超えたら知らせる」とすると、1回のノイズで何度も通知が来ます。<b>ならす</b>・<b>続けて超えたら知らせる</b>の2つで、使える知らせになります。',
  sections:[
    C('触って理解する', [
      { name:'ならしてから知らせる', en:'Smoothing & alerts', h:470, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="hw-ctl"><b>ならす数</b><input type="range" class="n" min="1" max="10" step="1" value="5" aria-label="ならす数（移動平均の数）"><em></em><b>しきい値</b><input type="range" class="th" min="25" max="29" step="0.5" value="27.5" aria-label="しきい値"><em></em></div><div class="kt-row"><b class="hw-k">知らせる条件</b><span class="s1"></span></div><div class="hw-chart ch kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { let need = 1; const box = $(el, '.ch');
          const run = () => { const n = +$(el, '.n').value, th = +$(el, '.th').value; $(el, '.n').nextElementSibling.textContent = n + ' 個'; $(el, '.th').nextElementSibling.textContent = th + ' ℃';
            const W = Math.max(240, Math.round(box.clientWidth)), H = Math.max(120, Math.round(box.clientHeight - (box.clientWidth < 460 ? 40 : 22))), L = 28, R = 8, B = 16, lo = 23, hi = 31;
            const xs = i => L + i * (W - L - R) / (RAW.length - 1), ys = v => (H - B) - (v - lo) / (hi - lo) * (H - B - 8);
            const line = a => a.map((v, i) => (i ? 'L' : 'M') + xs(i).toFixed(1) + ' ' + ys(v).toFixed(1)).join(' ');
            const avg = HWC.movAvg(RAW, n), rawHit = HWC.alert(RAW, th, 1), hit = HWC.alert(avg, th, need);
            const grid = [24, 26, 28, 30].map(v => `<line class="g" x1="${L}" x2="${W - R}" y1="${ys(v)}" y2="${ys(v)}"/><text class="t" x="${L - 4}" y="${ys(v) + 3}" text-anchor="end">${v}</text>`).join('');
            const mk = hit >= 0 ? `<line class="hit" x1="${xs(hit)}" x2="${xs(hit)}" y1="8" y2="${H - B}"/><circle class="hitd" cx="${xs(hit)}" cy="${ys(avg[hit])}" r="4.5"/>` : '';
            box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="温度の値と、ならした線のグラフ（見本の値）">${grid}<line class="thl" x1="${L}" x2="${W - R}" y1="${ys(th)}" y2="${ys(th)}"/><path class="raw" d="${line(RAW)}"/><path class="avg" d="${line(avg)}"/>${mk}<text class="t thx" x="${L + 4}" y="${ys(th) - 5}">しきい値 ${th}℃</text><text class="t" x="${L}" y="${H - 3}">0 分</text><text class="t" x="${W - R}" y="${H - 3}" text-anchor="end">39 分</text><rect class="hov" x="${L}" y="0" width="${W - L - R}" height="${H - B}"/><g class="tip" style="display:none"><line class="cx" y1="8" y2="${H - B}"/><rect class="tb" rx="4" height="32" width="112"/><text class="tt"></text><text class="tt2"></text></g></svg><div class="hw-lg"><span><i class="a"></i>ならした値（${n} 個の平均）</span><span><i class="r"></i>そのままの値</span><span><i class="l"></i>しきい値</span><small>※見本として作った値</small></div>`;
            const svg = $(box, 'svg'), tip = $(box, '.tip');
            const show = (ev) => { const r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * W, i = Math.max(0, Math.min(RAW.length - 1, Math.round((x - L) / (W - L - R) * (RAW.length - 1)))), px = xs(i), bx = px > W - 124 ? px - 118 : px + 6;
              tip.style.display = ''; $(tip, '.cx').setAttribute('x1', px); $(tip, '.cx').setAttribute('x2', px); $(tip, '.tb').setAttribute('x', bx); $(tip, '.tb').setAttribute('y', 6);
              const t1 = $(tip, '.tt'), t2 = $(tip, '.tt2'); t1.setAttribute('x', bx + 6); t1.setAttribute('y', 19); t2.setAttribute('x', bx + 6); t2.setAttribute('y', 32); t1.textContent = `${i} 分：そのまま ${RAW[i]}℃`; t2.textContent = `ならした値 ${avg[i].toFixed(1)}℃`; };
            $(box, '.hov').onpointermove = show; $(box, '.hov').onpointerleave = () => tip.style.display = 'none';
            const early = rawHit >= 0 && (hit < 0 || rawHit < hit);
            verdict($(el, '.res'), hit < 0 ? 'warn' : 'ok', (hit < 0 ? `この間は知らせません。` : `<b>${hit} 分</b>で知らせます。`) + (early ? `<small>そのままの値なら <b>${rawHit} 分</b>で知らせていました${rawHit === 23 ? '（23 分の1回だけのはね上がり＝ノイズ）' : ''}。</small>` : '')); };
          if (window.ResizeObserver){ let w0 = 0; new ResizeObserver(() => { const w = Math.round(box.clientWidth); if (w && w !== w0){ w0 = w; run(); } }).observe(box); }
          $(el, '.s1').replaceWith(seg(['1回でも超えたら', '3回続けて超えたら'], i => { need = i ? 3 : 1; run(); }).el);
          $$(el, '.hw-ctl input').forEach(x => x.oninput = run); },
        desc:'<b>移動平均</b>は、直近いくつかの値の平均をとって、ふらつきをならす方法です。数を大きくするほどなめらかになりますが、<b>変化に気づくのが遅れます</b>。通知は「1回超えたら」ではなく「何回か続けて超えたら」にし、一度知らせたらしばらく黙る（クールダウン）ようにすると、通知が鳴りっぱなしになりません。',
        prompt:'ESP32 で温度を10秒ごとに測る。直近6回の移動平均が 28℃ を3回続けて超えたら LINE か Discord に知らせて、一度知らせたら30分は知らせないプログラムを書いて。' },
    ], null, true),
    S('値を残す・見せる', [
      T('スプレッドシートに記録する', 'Log to a sheet', 'Google スプレッドシートの Apps Script を Web アプリとして公開し、そこへ ESP32 から HTTP で値を送ると、表に1行ずつ記録できます。URL を知っている人は誰でも書きこめるので、合言葉を付けます（<a href="spreadsheet.html">表計算辞典</a>）。', 'ESP32 から温度を Google スプレッドシートに記録したい。Apps Script の受け取り側（doPost）と ESP32 の送る側を書いて。合言葉が合わないときは書きこまないようにして。'),
      T('時刻を付ける', 'Timestamps', 'マイコンは電源を切ると時刻を忘れます。Wi-Fi につながるなら NTP で時刻を合わせ、つながらないなら時計の部品（RTC）を使います。時刻は UTC で保存し、表示するときに日本時間にします。'),
      T('ダッシュボード', 'Dashboard', '値をグラフで見せる画面。Home Assistant・Grafana・Node-RED や、自分で作る Web ページ（<a href="data-analysis.html">データ分析辞典</a>）。'),
      T('時系列データベース', 'Time-series DB', '時刻と値の組を大量にためて、期間で取り出すのが得意なデータベース（InfluxDB など）。数台・数週間なら、表やふつうのデータベースで十分です。'),
      T('外れ値を捨てる', 'Outliers', 'センサーは時々ありえない値（-999 や 0）を返します。範囲の外の値は記録前に捨て、何回捨てたかも数えておくと、故障に気づけます。'),
    ]),
  ]});

/* ================= 8. 動かないとき ================= */
const DBG = [['データ通信ができる USB ケーブルを使っている（充電専用ではない）', true], ['ボードの種類とポート（COM3 など）を正しく選んだ', true], ['シリアルモニタの速さが、プログラムの Serial.begin と同じ', true], ['部品の GND と、ボードの GND がつながっている', true], ['3.3V と 5V をまちがえていない', true], ['ブレッドボードの穴に、足が奥まで入っている', false], ['書き込みのときだけ BOOT ボタンを押す必要があるボードか確かめた', false]];
const ERRS = [
  ['ポートが見つからない・灰色で選べない', 'USB ケーブルが充電専用／USB と通信する部品（CH340 など）のドライバが入っていない／別のアプリ（シリアルモニタ・Cura など）がポートを使っている。'],
  ['A fatal error occurred: Failed to connect to ESP32', 'ESP32 が書き込みを待つ状態になっていません。BOOT ボタンを押したまま書き込みを始め、「Connecting...」が出たら離します。'],
  ['シリアルモニタが文字化けする', '速さ（ボーレート）が合っていません。プログラムの <code>Serial.begin(115200)</code> と、モニタの右下の値をそろえます。'],
  ['Brownout detector was triggered', '電気が足りず、電圧が下がって再起動しています。モーターや LED を別の電源にし、太く短い USB ケーブルにします。'],
  ['I2C の部品が見つからない（値が 0・NaN・-999）', '住所（アドレス）のまちがい／SDA と SCL の入れちがい／電源の電圧ちがい。I2C スキャナーで住所の一覧を出して確かめます。'],
  ['Wi-Fi につながらない（ESP32・Pico）', '5GHz の Wi-Fi を選んでいる／パスワードの大文字・小文字／電波が弱い。2.4GHz の名前（SSID）を使います。'],
  ['書き込めたのに何も起きない', 'ピンの番号ちがい（基板の印字の番号と、プログラムの GPIO 番号がちがうボードがある）。最初に Blink とシリアルの表示で、動いているかを確かめます。'],
];
TABS.push({ id:'debug', label:'動かないとき', icon:'🔧',
  intro:'電子工作で一番時間がかかるのは、<b>動かない原因さがし</b>です。原因は、プログラムより<b>配線・ケーブル・設定</b>にあることがほとんど。上から順に確かめると早く見つかります。',
  sections:[
    C('触って理解する', [
      { name:'速さが合わないと文字化けする', en:'Baud mismatch', h:230, wide:true, tags:['体験'],
        demo:'<div class="kt"><div class="kt-row"><b class="hw-k">プログラム</b><code class="hw-c">Serial.begin(115200);</code></div><div class="kt-row"><b class="hw-k">モニタの速さ</b><span class="s1"></span></div><div class="hw-term tm kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const lines = ['Temp: 24.5 C', 'Humid: 48 %', 'Temp: 24.6 C'];
          $(el, '.s1').replaceWith(seg(HWC.BAUDS.map(String), i => { const rx = HWC.BAUDS[i], out = lines.map(l => HWC.serial(l, 115200, rx));
            term($(el, '.tm'), out.map(o => [o.ok ? 'ok' : 'err', o.text]));
            verdict($(el, '.res'), rx === 115200 ? 'ok' : 'bad', rx === 115200 ? '✓ 速さがそろって、読める文字になりました。' : `送る側は 115200、受ける側は ${rx}。1文字の区切りがずれて、<b>でたらめな記号</b>になります。プログラムの値にそろえます。`); }, 0).el); },
        desc:'<b>シリアル通信</b>は、送る側と受ける側が<b>同じ速さ（ボーレート）</b>で読むと決めておく方式です。ずれると、区切りがずれて記号だらけになります。文字化けしたら、まず速さを確かめます。',
        prompt:null },
      { name:'上から順に確かめる', en:'Checklist', h:300, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="hw-chk col ck kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => checklist(el, DBG, [(t, n) => `まず「${esc(t)}」を確かめます${n > 1 ? `（ほか ${n - 1} 件）` : ''}。ここが原因のことが一番多いです。`, '大事な点は確かめました。残りも見ていきます。', '✓ よくある原因は消えました。シリアルに途中の値を出して、どこまで動いているかを見ます。']),
        desc:'「動かない」ときは、<b>ケーブル → ボードとポート → 速さ → GND → 電圧 → 配線</b>の順に。AI に聞くときも、この確認の結果と、<b>出ているエラーの全文</b>を渡すと、答えが早くなります。',
        prompt:'ESP32 にスケッチを書き込もうとすると、次のエラーが出る（全文を貼る）。ボードは（型番）、ケーブルは（種類）、OS は Windows 11。原因の候補を、確かめやすい順に並べて、確かめ方も書いて。' },
    ], null, true),
    { title:'よくあるエラーと原因', note:'エラーの全文をコピーして、ボードの型番と一緒に AI に渡すと、候補をしぼれます。',
      table:{ head:['出たこと', 'よくある原因と直し方'], rows:ERRS.map(([a, b]) => [`<b>${a.startsWith('A ') || a.startsWith('Brownout') ? `<code>${a}</code>` : a}</b>`, b]) }},
    S('原因をさがす道具', [
      T('シリアルに途中の値を出す', 'printf debugging', '<code>Serial.println("ここまで来た")</code> と値を出して、どこまで動いているかを見ます。いちばん手軽で確実な方法です。', null, ['最重要']),
      T('I2C スキャナー', 'I2C scanner', 'つながっている I2C の部品の住所を、全部表示する小さなプログラム。「部品が見つからない」ときに最初に使います。'),
      T('テスターで電圧を測る', 'Measure voltage', '部品の電源ピンと GND の間を測り、本当に 3.3V や 5V が来ているかを見ます。'),
      T('ロジックアナライザ', 'Logic analyzer', 'I2C や UART の信号を記録して、パソコンで読める形にする道具。数千円で買えます。通信がうまくいかないときに、何が流れているかが見えます。'),
      T('Wokwi で試す', 'Simulator', 'ブラウザの中で Arduino・ESP32・Pico と部品の回路を組み、プログラムを動かせるシミュレーター。部品を買う前や、配線の確認に使えます。'),
    ]),
  ]});

/* ================= 9. AI に頼む ================= */
const AIQ = [
  ['AI が「ESP32 の GPIO 34 に LED をつなぎます」と書いた', 1, 'ESP32 の GPIO 34〜39 は<b>入力専用</b>で、出力できません。ピンの役割は、ボードのピン配置図で確かめます。'],
  ['AI が、使うライブラリ名と版を書いて、インストール方法も説明した', 0, 'ライブラリ名と版が分かれば、同じ物を入れられます。'],
  ['AI が「5V のセンサーを ESP32 にそのままつなげます」と言った', 1, 'ESP32 は 3.3V。5V の信号は分圧かレベル変換を通します。'],
  ['AI に、ボードの型番とつないだ部品の一覧を最初に渡した', 0, '型番が分かると、ピン番号や電圧のまちがいが減ります。'],
  ['AI が「コンセントにリレーをつないで電灯を動かしましょう」と配線を書いた', 1, '100V の配線は感電・火災の危険があり、資格が要る工事もあります。スマートプラグなど認証を受けた製品を使います。'],
];
TABS.push({ id:'ai', label:'AI に頼む', icon:'🤖',
  intro:'マイコンのプログラムは、AI がよく書けます。ただし AI は<b>ピンの番号や電圧を、もっともらしくまちがえる</b>ことがあり、配線のまちがいは部品を壊します。<b>プログラムは AI に、配線と電気は自分とデータシートで</b>確かめます。',
  sections:[
    C('触って理解する', [
      { name:'その答え、信じてよい？', en:'Check AI answers', h:380, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="hw-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, AIQ, ['そのまま進める', '確かめる・止める']),
        desc:'AI の答えのうち、<b>ピン番号・電圧・電流・配線</b>は、ボードのピン配置図とデータシートで必ず確かめます。とくに<b>100V・リチウムイオン電池・モーターの電源</b>は、AI が自信ありげに書いても、自分で安全を確かめてから進めます。',
        prompt:'この配線（表を貼る）とプログラム（貼る）を点検して。ボードは ESP32-DevKitC。使えないピン・電圧のちがい・電流の上限を超えるところ・GND のつなぎ忘れがないかを、ピン配置図に基づいて確かめて。' },
    ], null, true),
    S('頼み方', [
      T('型番と部品の一覧を最初に渡す', 'Give the parts list', '「ESP32-DevKitC」「BME280（I2C・3.3V）」のように、型番とつなぎ方を最初に伝えます。写真を渡すと、基板の印字から型番を読んでくれることもあります。', '使うのは ESP32-DevKitC V4、BME280 の基板（I2C）、SSD1306 の 0.96 インチ画面。これで部屋の温度と湿度を画面に出したい。配線表とプログラムを書いて。', ['最重要']),
      T('配線を表で書かせる', 'Wiring table', '「部品のピン → ボードのピン」の表にしてもらうと、1本ずつ確かめながら配線できます。', '配線を「部品・部品のピン・ボードのピン・線の色の例」の表にして。電源と GND も1行ずつ書いて。'),
      T('段階に分けて作る', 'Step by step', '①シリアルに値を出す → ②画面に出す → ③Wi-Fi で送る、のように分けて頼み、段階ごとに動かします。どこで壊れたかがすぐ分かります。'),
      T('エラーは全文を貼る', 'Paste full errors', '書き込みや作るときのエラーは、最後の1行だけでなく全文を貼ります。ボードの型番・使っている道具（Arduino IDE・PlatformIO）とその版も書きます。'),
      T('写真で配線を見てもらう', 'Photo check', 'ブレッドボードの写真を上から撮って渡すと、まちがいに気づいてもらえることがあります。ただし写真では見えない部分もあるので、最後はテスターで確かめます。'),
      T('AI エージェントに書き込みまで任せる', 'Agents + CLI', 'PlatformIO や arduino-cli を使うと、Claude Code などのエージェントが、作る・書き込む・シリアルの表示を読む、まで行えます。書き込みは機器を変える操作なので、許可は1回ずつ確かめます（<a href="ai-agents.html">AIエージェント活用辞典</a>）。'),
      T('ほかの辞典', 'Related', 'Python で値を集計するなら <a href="python.html">Python・自動化辞典</a>、値をグラフで見せるなら <a href="dataviz.html">グラフ・データ可視化辞典</a>、つまずいたエラーは <a href="errors.html">エラー対処辞典</a>。'),
    ]),
  ]});

VD.annotate(TABS, {
  'MQTT のトピックとワイルドカード': { source:[['MQTT Version 3.1.1（OASIS）4.7 節', 'https://docs.oasis-open.org/mqtt/mqtt/v3.1.1/os/mqtt-v3.1.1-os.html'], ['MQTT Version 5.0（OASIS）', 'https://docs.oasis-open.org/mqtt/mqtt/v5.0/os/mqtt-v5.0-os.html']], checked:'2026年12月15日' },
  'Web Serial': { source:[['MDN Web Serial API', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Serial_API']], checked:'2026年12月15日', verify:'対応するブラウザは変わります。使う前に MDN の対応表を確かめてください。' },
  'Web Bluetooth': { source:[['MDN Web Bluetooth API', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Bluetooth_API']], checked:'2026年12月15日' },
  'ならしてから知らせる': { verify:'グラフの値は、説明のために作った見本の値です。' },
});
})();

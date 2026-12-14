/* ハードウェア・IoT辞典 — A: はじめる / 回路の基本 / 入力と出力 / センサーとモーター / 電源と安全 */
(function(){
const { $, $$, esc, seg } = KIT;
const S = (title, items, note) => ({ title, note, layout:'rows', items });
const C = (title, items, note, lg) => ({ title, note, layout:lg ? 'cards lg' : 'cards', items });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
function sorter(el, rows, opts){
  const box = $(el, '.qz'), res = $(el, '.res'); const done = {};
  box.innerHTML = rows.map(([q], i) => `<div class="hw-q" data-i="${i}"><span>${q}</span><div class="hw-qb">${opts.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join('')}</div><small></small></div>`).join('');
  const score = () => { const n = Object.keys(done).length, ok = Object.values(done).filter(Boolean).length; verdict(res, n < rows.length ? '' : ok === rows.length ? 'ok' : 'warn', n < rows.length ? `${n} / ${rows.length} 問に答えました。` : `<b>${ok} / ${rows.length} 問 正解</b>。${ok === rows.length ? 'すべて正解です。' : '解説を読んで、選び直せます。'}`); };
  $$(box, '.hw-q').forEach(q => $$(q, 'button').forEach(b => b.onclick = () => {
    const i = +q.dataset.i, j = +b.dataset.j, r = rows[i], ok = j === r[1];
    $$(q, 'button').forEach(x => x.classList.remove('ok', 'bad')); b.classList.add(ok ? 'ok' : 'bad');
    q.classList.toggle('ok', ok); q.classList.toggle('bad', !ok);
    $(q, 'small').innerHTML = (ok ? '✓ ' : `✗ 答えは「${opts[r[1]]}」。`) + r[2]; done[i] = ok; score(); }));
  score();
}
function checklist(el, items, msgs){
  $(el, '.ck').innerHTML = items.map(([t], i) => `<label><input type="checkbox" data-i="${i}"> ${t}</label>`).join('');
  const run = () => { const off = $$(el, '.ck input').filter(x => !x.checked).map(x => items[+x.dataset.i]), heavy = off.filter(x => x[1]);
    verdict($(el, '.res'), heavy.length ? 'bad' : off.length ? 'warn' : 'ok', heavy.length ? msgs[0](heavy[0][0], heavy.length) : off.length ? msgs[1] : msgs[2]); };
  $$(el, '.ck input').forEach(x => x.onchange = run); run();
}
// スライダーの組。defs:[[key, 名前, min, max, 初期値, step, 単位]]
const sliders = (defs) => `<div class="hw-ctl">${defs.map(([k, n, mn, mx, v, st]) => `<b>${n}</b><input type="range" data-k="${k}" min="${mn}" max="${mx}" step="${st || 1}" value="${v}" aria-label="${n}"><em></em>`).join('')}</div>`;
const readS = (el, defs) => { const o = {}; $$(el, '.hw-ctl input').forEach((x, i) => { o[x.dataset.k] = +x.value; x.nextElementSibling.textContent = x.value + (defs[i][6] || ''); }); return o; };
const term = (el, lines) => { el.innerHTML = lines.map(([c, t]) => `<div class="${c}">${esc(t)}</div>`).join(''); };
const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
window.HWX = { S, C, T, verdict, sorter, checklist, sliders, readS, term, reduce };

/* ================= 1. はじめる ================= */
const PICK = ['Arduino UNO', 'ESP32', 'Pico 2 W', 'micro:bit', 'Raspberry Pi'];
const PQ = [
  ['LED を光らせて、電子工作の基本を覚えたい（5V の部品が多い入門キット）', 0, '入門書やキットの多くが Arduino UNO を前提にしています。UNO R4 は 5V で動きます。'],
  ['部屋の温度を測って、スマホから見たい（Wi-Fi が要る・安く）', 1, 'Wi-Fi と Bluetooth が付いていて安く、IoT の定番です。3.3V で動きます。'],
  ['Python に近い書き方（MicroPython）で、Wi-Fi 付きの小さな物を作りたい', 2, 'Raspberry Pi Pico 2 W は MicroPython の情報が多く、Wi-Fi と Bluetooth が付いています。'],
  ['小学生とブロックを並べるプログラムで遊びたい', 3, 'micro:bit は画面のブロック（MakeCode）で書け、LED・ボタン・センサーが最初から付いています。'],
  ['カメラの映像を AI で見分けて、結果を Web で見せたい', 4, 'Linux が動く小さなパソコンなので、カメラ・画像処理・Web サーバーを1台で動かせます。'],
];
const FLOW = [
  '<b>ボードと部品をそろえる</b><br>ボード・USB ケーブル（<b>データ通信ができる物</b>。充電専用は不可）・ブレッドボード・ジャンパー線・LED・抵抗。',
  '<b>開発の道具を入れる</b><br>Arduino なら Arduino IDE、MicroPython なら Thonny など。ボードの種類を追加します。',
  '<b>ボードと書き込み先（ポート）を選ぶ</b><br>USB でつなぎ、道具の中で「どのボードか」「どのポート（COM3 など）か」を選びます。',
  '<b>LED の点滅（Blink）を書き込む</b><br>最初は見本のプログラムで、書き込みの流れが動くかを確かめます。',
  '<b>シリアルモニタで値を見る</b><br>プログラムから送った文字をパソコンで見ます。動かないとき、何が起きているかを知る窓です。',
  '<b>部品を1つずつ足す</b><br>センサー → 表示 → 通信の順に、足すたびに動かして確かめます。',
];
TABS.push({ id:'start', label:'はじめる', icon:'▶',
  intro:'<b>マイコン</b>（小さなコンピュータの基板）に、センサー・LED・モーターをつないで、現実の物を動かすのが電子工作と IoT です。プログラムは AI に書いてもらえますが、<b>配線と電気は自分で確かめる</b>必要があります。この辞典では、AI と一緒に安全に作るための言葉と考え方を集めます。',
  sections:[
    C('触って理解する', [
      { name:'どのボードを選ぶ？', en:'Pick a board', h:380, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="hw-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, PQ, PICK),
        desc:'作りたい物によって、合うボードがちがいます。大きなちがいは <b>動く電圧（5V か 3.3V）</b>・<b>Wi-Fi や Bluetooth があるか</b>・<b>書く言葉</b>（Arduino の C++ か MicroPython か）・<b>マイコンか、Linux が動くパソコンか</b>です。下の表で比べられます。',
        prompt:'作りたい物（内容を書く）に合うマイコンのボードを、Arduino UNO R4・ESP32・Raspberry Pi Pico 2 W・micro:bit・Raspberry Pi 5 から選んで。電圧・無線・書く言葉・入手しやすさで比べて、理由も書いて。' },
      { name:'書き込みまでの流れ', en:'First upload', h:470, tags:['手順'],
        init:(el) => KIT.stepper(el, FLOW, { title:'書き込みまでの6つの手順' }),
        desc:'つまずきやすいのは、<b>充電専用の USB ケーブル</b>（データが通らない）と、<b>ボード・ポートの選びまちがい</b>です。いきなり完成品を作らず、点滅 → 値を表示 → 部品を1つずつ足す、の順に進めます。',
        prompt:'ESP32 の開発ボードを買った。Arduino IDE で LED を点滅させるまでの手順を、ボードの追加・ポートの選び方・書き込めないときの確かめ方まで教えて。私のパソコンは Windows 11。' },
    ], null, true),
    { title:'よく使うボードのちがい（2026年12月時点）', note:'ピン1本に流せる電流や細かい仕様は、ボードのデータシートで必ず確かめます。',
      table:{ head:['ボード', '動く電圧', '無線', '主な書き方', 'メモ'], rows:[
        ['Arduino UNO R4 WiFi / Minima', '<b>5V</b>', 'WiFi 版は Wi-Fi・Bluetooth（ESP32-S3）', 'Arduino（C++）', 'ピン1本は <b>8 mA まで</b>。アナログは最大 14 ビット'],
        ['ESP32 の開発ボード', '<b>3.3V</b>（5V は入れない）', 'Wi-Fi・Bluetooth', 'Arduino・MicroPython', 'アナログは 12 ビット。Wi-Fi 中は ADC2 のピンが使えない'],
        ['Raspberry Pi Pico 2 W', '<b>3.3V</b>', 'Wi-Fi（2.4GHz）・Bluetooth 5.2', 'MicroPython・C・C++', 'RP2350 というマイコン'],
        ['micro:bit V2', '<b>3.3V</b>', 'Bluetooth 5.1', 'MakeCode（ブロック）・MicroPython', 'LED・ボタン・センサーが最初から付いている'],
        ['Raspberry Pi 5', '<b>3.3V</b>（5V にたえない）', 'Wi-Fi・Bluetooth', 'Linux の上で Python など', 'マイコンではなく小さなパソコン。電源とSDカードが要る'],
      ]}},
    S('道具と言葉', [
      T('マイコン', 'Microcontroller', '1つの小さな部品にコンピュータの機能が入ったもの。電源を入れるとすぐ、書きこんだ1つのプログラムだけを動かし続けます。'),
      T('Arduino IDE', 'Arduino IDE 2', 'Arduino や ESP32 のプログラムを書いて書きこむ無料の道具（2026年12月時点は 2.3 系）。書くのは C++ に近い言葉で、プログラムを「スケッチ」と呼びます。', null, ['最重要']),
      T('MicroPython', 'MicroPython', 'マイコンの上で動く小さな Python。Pico や ESP32 で使えます。Thonny などの道具で、書いてすぐ動かせます（2026年12月時点は 1.29）。'),
      T('PlatformIO', 'PlatformIO', 'VS Code の中でマイコンの開発をする道具。ライブラリの管理がしやすく、大きめのプロジェクトや AI エージェントと組むときに便利です。'),
      T('ブレッドボード', 'Breadboard', 'はんだ付けせずに部品を差しこんで回路を作る板。中央の溝をはさんで、縦の5つの穴がつながっています（両端の長い列は電源用）。'),
      T('ライブラリ', 'Library', 'センサーや画面を動かすための、人が作ったプログラム。部品の名前（例：BME280）で探して入れます。'),
      T('データシート', 'Datasheet', '部品の仕様書。電圧・電流の上限やピンの並びが書かれています。<b>AI の答えより、データシートが正しい</b>と考えます。'),
    ]),
  ]});

/* ================= 2. 回路の基本 ================= */
const LED = [['赤', 2.0], ['黄・緑', 2.1], ['青・白', 3.0]];
TABS.push({ id:'circuit', label:'回路の基本', icon:'⚡',
  intro:'電子工作の失敗の多くは、<b>電流の流しすぎ</b>と<b>電圧のちがい</b>です。中学校の理科の<b>オームの法則</b>（電圧 ＝ 電流 × 抵抗）だけで、多くの事故を防げます。',
  sections:[
    C('触って理解する', [
      { name:'LED に付ける抵抗', en:'Current-limiting resistor', h:265, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row"><b class="hw-k">ボード</b><span class="s1"></span></div><div class="kt-row"><b class="hw-k">LED の色</b><span class="s2"></span></div><div class="hw-ctl"><b>流したい電流</b><input type="range" class="ma" min="1" max="25" step="1" value="5" aria-label="流したい電流"><em></em></div><div class="hw-led lv"><i></i><div class="eq"></div></div><div class="kt-verdict res"></div></div>',
        init:(el) => { let vs = 5, pin = 8, vf = 2.0;
          const run = () => { const ma = +$(el, '.ma').value; $(el, '.ma').nextElementSibling.textContent = ma + ' mA'; const r = HWC.ledR(vs, vf, ma, pin);
            $(el, '.lv i').style.opacity = Math.min(1, .15 + r.ma / 15);
            $(el, '.eq').innerHTML = `(<b>${vs}</b> V − <b>${vf}</b> V) ÷ <b>${ma}</b> mA ＝ <b>${HWC.fmtR(r.r)}</b> → 売っている値で <b>${HWC.fmtR(r.std)}</b>（実際は ${r.ma.toFixed(1)} mA）`;
            verdict($(el, '.res'), r.bad ? 'bad' : 'ok', r.bad ? r.warn.map(w => '⚠ ' + w).join('<br>') : `✓ ${HWC.fmtR(r.std)} の抵抗を LED と<b>直列</b>につなぎます。抵抗なしで直接つなぐと、LED やピンが壊れます。`); };
          $(el, '.s1').replaceWith(seg(['UNO R4（5V・8mA）', 'ESP32（3.3V）'], i => { vs = i ? 3.3 : 5; pin = i ? 20 : 8; run(); }).el);
          $(el, '.s2').replaceWith(seg(LED.map(x => x[0]), i => { vf = LED[i][1]; run(); }).el);
          $(el, '.ma').oninput = run; run(); },
        desc:'LED は、決まった電圧（<b>順方向電圧</b>、赤で約 2V・青や白で約 3V）を超えると急に電流が流れるので、<b>抵抗で電流をしぼります</b>。抵抗 ＝（電源の電圧 − LED の電圧）÷ 電流。売っている抵抗の値（E12 系列）から、計算より<b>大きい方</b>を選びます。ピン1本に流せる電流にも上限があります（UNO R4 は 8 mA）。',
        prompt:'5V の Arduino UNO R4 で赤い LED を光らせたい。ピン1本の上限 8 mA を超えないように、付ける抵抗の値を計算して。計算の式と、つなぎ方（どの足をどこへ）も書いて。' },
      { name:'電圧を下げる（分圧）', en:'Voltage divider', h:290, tags:['体験'],
        demo:'<div class="kt"><div class="hw-ctl"><b>入る電圧</b><input type="range" class="vi" min="3.3" max="12" step="0.1" value="5" aria-label="入る電圧"><em></em><b>R1（上）</b><input type="range" class="r1" min="1" max="47" step="1" value="10" aria-label="R1"><em></em><b>R2（下）</b><input type="range" class="r2" min="1" max="47" step="1" value="20" aria-label="R2"><em></em></div><div class="hw-div dv kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const run = () => { const vi = +$(el, '.vi').value, r1 = +$(el, '.r1').value, r2 = +$(el, '.r2').value; $(el, '.vi').nextElementSibling.textContent = vi + ' V'; $(el, '.r1').nextElementSibling.textContent = r1 + ' kΩ'; $(el, '.r2').nextElementSibling.textContent = r2 + ' kΩ';
            const d = HWC.divider(vi, r1 * 1000, r2 * 1000);
            $(el, '.dv').innerHTML = `<div><span>${vi} V</span><i class="r">R1 ${r1} kΩ</i><b>${d.vout.toFixed(2)} V → ピンへ</b><i class="r">R2 ${r2} kΩ</i><span>GND 0 V</span></div>`;
            const v = d.vout.toFixed(2);
            verdict($(el, '.res'), d.vout > 3.6 ? 'bad' : d.vout > 3.4 ? 'warn' : d.vout >= 2.5 ? 'ok' : 'warn', d.vout > 3.6 ? `<b>${v} V</b> は 3.3V のピンには高すぎます（ESP32 の上限は 3.6V）。R2 を小さく（または R1 を大きく）します。` : d.vout > 3.4 ? `<b>${v} V</b>。上限の 3.6V に近く、電源の電圧が少し上がると超えます。もう少し下げます。` : d.vout >= 2.5 ? `✓ <b>${v} V</b>。3.3V のピンに入れても安全で、「HIGH（1）」と読まれる範囲です。` : `<b>${v} V</b>。安全ですが、ESP32 は約 2.5V（電源の 75%）より低いと「HIGH（1）」と読まないことがあります。`); };
          $$(el, 'input').forEach(x => x.oninput = run); run(); },
        desc:'2本の抵抗をつなぐと、間の電圧は<b>入る電圧 × R2 ÷（R1 ＋ R2）</b>になります。5V を 10kΩ と 20kΩ で分けると約 3.33V です。5V の部品の信号を、3.3V のボード（ESP32・Pico など）に入れるときに使います。速い信号や双方向の信号には、専用の<b>レベル変換</b>の部品を使います。',
        prompt:'5V で動く距離センサーの ECHO ピンを、3.3V の ESP32 につなぎたい。分圧の抵抗の組み合わせを計算して、配線を表で示して。' },
      { name:'抵抗の色の帯を読む', en:'Resistor color code', h:270, tags:['体験'],
        demo:'<div class="kt"><div class="hw-bands bd"></div><div class="hw-res rs"><i></i><i></i><i></i><i class="gold"></i></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const v = [4, 7, 2], HEX = ['#111', '#7a4a1e', '#d22', '#f08a00', '#f2d000', '#1a9a3a', '#1f5fd0', '#7b3fb5', '#888', '#f4f4f4'];
          $(el, '.bd').innerHTML = ['1本目', '2本目', '3本目（0 の数）'].map((n, k) => `<label>${n}<select class="kt-in" data-k="${k}" aria-label="${n}">${HWC.COLORS.map((c, i) => `<option value="${i}" ${i === v[k] ? 'selected' : ''}>${c}</option>`).join('')}</select></label>`).join('');
          const run = () => { $$(el, '.bd select').forEach(s => v[+s.dataset.k] = +s.value); $$(el, '.rs i').forEach((b, k) => { if (k < 3) b.style.background = HEX[v[k]]; });
            const r = HWC.colorCode(v[0], v[1], v[2]); verdict($(el, '.res'), '', `${HWC.COLORS[v[0]]}・${HWC.COLORS[v[1]]}・${HWC.COLORS[v[2]]}・金 ＝ <b>${HWC.fmtR(r)}</b>（誤差 ±5%）。<br><small>${v[0]}${v[1]} の後ろに 0 を ${v[2]} 個。色が読みにくいときは、テスターで測るのが確実です。</small>`); };
          $$(el, 'select').forEach(s => s.onchange = run); run(); },
        desc:'抵抗の値は、色の帯で書かれています。黒0・茶1・赤2・橙3・黄4・緑5・青6・紫7・灰8・白9。<b>1本目と2本目が数字、3本目が後ろに付ける 0 の数</b>、4本目（金）が誤差です。',
        prompt:null },
    ], null, true),
    S('回路の言葉', [
      T('オームの法則', "Ohm's law", '電圧（V）＝ 電流（A）× 抵抗（Ω）。電流を mA で考えるときは、1000 で割って A にします。', null, ['最重要']),
      T('GND をそろえる', 'Common ground', '2つの機器をつなぐときは、<b>GND（0V の基準）どうしもつなぎます</b>。つながないと、信号が正しく伝わりません。動かないときに一番多い原因のひとつです。', null, ['最重要']),
      T('直列と並列', 'Series / parallel', '直列は1本の道に並べる（同じ電流が流れる）、並列は道を分ける（同じ電圧がかかる）。LED をいくつも光らせるときは、1つずつ抵抗を付けて並列にします。'),
      T('ショート', 'Short circuit', '電源と GND が抵抗なしで直接つながること。大きな電流が流れ、熱・故障・発火の原因になります。電源を入れる前に配線を確かめます。', null, ['注意']),
      T('テスター', 'Multimeter', '電圧・電流・抵抗・導通を測る道具。「本当に 3.3V 出ているか」「線がつながっているか」を目で確かめられます。'),
      T('はんだ付け', 'Soldering', '部品を金属で固定してつなぐ作業。ブレッドボードで動いてから行います。こて先は 300℃ 以上になるので、換気とやけどに注意します。'),
    ]),
  ]});

/* ================= 3. 入力と出力 ================= */
TABS.push({ id:'io', label:'入力と出力', icon:'⇅',
  intro:'マイコンのピンは、<b>ON と OFF（デジタル）</b>と、<b>その間の量（アナログ）</b>を扱います。LED の明るさを変える <b>PWM</b>、センサーの電圧を数にする <b>ADC</b>、ボタンの<b>チャタリング</b>の3つを体験します。',
  sections:[
    C('触って理解する', [
      { name:'明るさを変える PWM', en:'PWM', h:245, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="hw-ctl"><b>デューティ比</b><input type="range" class="du" min="0" max="100" step="5" value="25" aria-label="デューティ比"><em></em></div><svg class="hw-pwm pw" viewBox="0 0 300 70" preserveAspectRatio="none" aria-hidden="true"><path class="ax" d="M0 60H300"/><path class="wv"/></svg><div class="kt-row"><div class="hw-bulb bl"></div><code class="hw-c cd"></code></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const run = () => { const d = +$(el, '.du').value; $(el, '.du').nextElementSibling.textContent = d + ' %';
            let p = 'M0 60'; for (let k = 0; k < 6; k++){ const x = k * 50, w = d / 100 * 50; p += d === 0 ? ` H${x + 50}` : d === 100 ? ` V10 H${x + 50}` : ` V10 H${x + w} V60 H${x + 50}`; }
            $(el, '.wv').setAttribute('d', p); $(el, '.bl').style.opacity = .08 + d / 100 * .92;
            $(el, '.cd').textContent = `analogWrite(9, ${Math.round(d / 100 * 255)});  // 0〜255`;
            verdict($(el, '.res'), '', `1秒に何百回も ON と OFF を切り替え、<b>ON の割合（${d}%）</b>で明るさを決めます。5V のピンなら、平均で約 <b>${(5 * d / 100).toFixed(2)} V</b> 分の明るさに見えます。`); };
          $(el, '.du').oninput = run; run(); },
        desc:'デジタルのピンは本当は ON か OFF しか出せません。<b>PWM</b> は、とても速く ON・OFF を切り替え、<b>ON の時間の割合（デューティ比）</b>で、LED の明るさやモーターの速さを変えます。Arduino では <code>analogWrite(ピン, 0〜255)</code>。',
        prompt:'Arduino で LED を、2秒かけてだんだん明るく・だんだん暗くする（呼吸するように）プログラムを、PWM で書いて。delay を使わず millis() で。' },
      { name:'電圧を数にする ADC', en:'Analog to digital', h:250, tags:['体験'],
        demo:'<div class="kt"><div class="kt-row"><span class="s1"></span></div><div class="hw-ctl"><b>センサーの電圧</b><input type="range" class="vv" min="0" max="5" step="0.01" value="1.65" aria-label="センサーの電圧"><em></em></div><div class="hw-adc ad kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { let bits = 10, vref = 5;
          const run = () => { const v = +$(el, '.vv').value; $(el, '.vv').nextElementSibling.textContent = v.toFixed(2) + ' V'; const r = HWC.adc(v, bits, vref);
            $(el, '.ad').innerHTML = `<div class="bar"><i style="width:${r.n / r.max * 100}%"></i></div><b>${r.n}</b><small>/ ${r.max}（${bits} ビット・基準 ${vref} V）</small>`;
            verdict($(el, '.res'), r.over ? 'bad' : '', r.over ? `<b>${vref} V を超えています</b>。読み取りは最大値で止まり、3.3V のボードなら<b>ピンが壊れる</b>おそれがあります。` : `1目盛りは約 <b>${(r.step * 1000).toFixed(2)} mV</b>。数から電圧に戻すと ${r.back.toFixed(3)} V。`); };
          $(el, '.s1').replaceWith(seg(['UNO R3（10ビット・5V）', 'ESP32（12ビット・3.3V）', 'UNO R4（14ビット・5V）'], i => { bits = [10, 12, 14][i]; vref = [5, 3.3, 5][i]; run(); }).el);
          $(el, '.vv').oninput = run; run(); },
        desc:'<b>ADC</b> はアナログの電圧を、0〜最大値の<b>数</b>に変えます。10 ビットなら 0〜1023、12 ビットなら 0〜4095。ビット数が多いほど細かく測れます。UNO R4 は初期設定では 10 ビットで、<code>analogReadResolution(14)</code> で 14 ビットにできます。ESP32 の ADC は端のほうで値がずれやすいので、精度が要るときは専用の部品を使います。',
        prompt:'ESP32 で、ボリューム（可変抵抗）の値を読んで 0〜100% に直してシリアルに表示するプログラムを書いて。値がふらつく場合のならし方も入れて。' },
      { name:'ボタンのチャタリング', en:'Debounce', h:310, tags:['体験'],
        demo:'<div class="kt"><div class="kt-row"><b class="hw-k">待つ時間</b><span class="s1"></span></div><svg class="hw-sig sg" viewBox="0 0 320 118" preserveAspectRatio="none" aria-hidden="true"></svg><div class="kt-verdict res"></div></div>',
        init:(el) => { const sig = HWC.pressSignal(80);
          const path = (a, y0) => { let p = ''; a.forEach((v, i) => { const x = i * 4, y = y0 - v * 30; p += (i ? ` H${x} V${y}` : `M0 ${y}`); }); return p + ' H320'; };
          const run = (w) => { const r = HWC.bounce(sig, w);
            $(el, '.sg').innerHTML = `<text x="4" y="11">押した信号（生）</text><path class="raw" d="${path(sig, 52)}"/><text x="4" y="70">プログラムが受け取る値</text><path class="db" d="${path(r.out, 110)}"/>`;
            verdict($(el, '.res'), r.presses === 1 ? 'ok' : 'bad', r.presses === 1 ? `✓ 1回押して、<b>1回</b>と数えました。値が ${w} ms 続いてから変化を認めています。` : `1回押しただけなのに、<b>${r.presses} 回</b>と数えました。金属の接点がはね返り、ON と OFF が何度も入れ替わるためです。`); };
          $(el, '.s1').replaceWith(seg(['0 ms（そのまま）', '5 ms 待つ', '20 ms 待つ'], i => run([0, 5, 20][i])).el); },
        desc:'ボタンを押した瞬間、金属がはね返って ON・OFF が細かく入れ替わります（<b>チャタリング</b>）。そのまま数えると、1回押しても何回も押したことになります。<b>しばらく同じ値が続いてから認める</b>（デバウンス）ことで防ぎます。<code>INPUT_PULLUP</code> で、つないでいないときの値も決めておきます。',
        prompt:'Arduino でボタンを押すたびに LED の ON と OFF が切り替わるプログラムを書いて。INPUT_PULLUP を使い、チャタリングを millis() で防いで。' },
    ], null, true),
    S('入出力の言葉', [
      T('デジタル入出力', 'digitalWrite / digitalRead', '<code>digitalWrite(13, HIGH)</code> で電圧を出し、<code>digitalRead(2)</code> で ON・OFF を読みます。MicroPython なら <code>Pin(25, Pin.OUT).value(1)</code>。'),
      T('プルアップ', 'Pull-up', 'つないでいないピンの値は、ふらふら決まりません（浮いている）。内部の抵抗で電源側に引き上げておくと、ボタンを押していないときは HIGH、押すと LOW になります。'),
      T('delay を使いすぎない', 'millis()', '<code>delay(1000)</code> の間、マイコンは何もできません。ボタンを見ながら LED を点滅させるには、<code>millis()</code> で時間を比べる書き方にします。', null, ['最重要']),
      T('割り込み', 'Interrupt', 'ピンの変化をきっかけに、すぐ決まった処理を動かす仕組み。中の処理は短くし、重い処理は外で行います。'),
      T('map で範囲を変える', 'map()', '<code>map(値, 0, 1023, 0, 100)</code> で、0〜1023 の値を 0〜100 に直します。'),
    ]),
  ]});

/* ================= 4. センサーとモーター ================= */
const DEV = HWC.I2C.map(d => d.id);
TABS.push({ id:'parts', label:'センサーとモーター', icon:'🌡',
  intro:'温度・距離・明るさを測る<b>センサー</b>と、物を動かす<b>モーター</b>。センサーの多くは <b>I2C</b> という2本の線でつなぎます。モーターは電流が大きいので、<b>マイコンのピンから直接動かさない</b>のが決まりです。',
  sections:[
    C('触って理解する', [
      { name:'I2C の住所がぶつかる', en:'I2C address conflict', h:290, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="hw-i2c ic kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const st = { bme280:[true, 0], sht31:[false, 0], oled:[true, 0], mpu6050:[true, 0], rtc:[true, 0] };
          const run = () => { const list = DEV.filter(k => st[k][0]).map(k => ({ id:k, pick:st[k][1] })), r = HWC.i2c(list), bad = new Set(r.clash.flatMap(c => c.who.map(w => w.id)));
            $(el, '.ic').innerHTML = HWC.I2C.map(d => { const u = r.used.find(x => x.id === d.id); return `<div class="${bad.has(d.id) ? 'bad' : ''} ${st[d.id][0] ? '' : 'off'}"><label><input type="checkbox" data-k="${d.id}" ${st[d.id][0] ? 'checked' : ''}> ${d.name}</label><span>${d.addr.length > 1 ? `<button type="button" class="kt-btn sm" data-a="${d.id}">${r.hex(d.addr[st[d.id][1]])}</button>` : `<code>${r.hex(d.addr[0])}</code>`}</span></div>`; }).join('');
            $$(el, '.ic input').forEach(x => x.onchange = () => { st[x.dataset.k][0] = x.checked; run(); });
            $$(el, '.ic [data-a]').forEach(b => b.onclick = () => { st[b.dataset.a][1] ^= 1; run(); });
            verdict($(el, '.res'), r.clash.length ? 'bad' : 'ok', r.clash.length ? r.clash.map(c => `<b>${r.hex(c.addr)}</b> を ${c.who.map(w => w.name).join(' と ')} が使っています。片方の住所を変えるか（ボタンで切り替え）、別の線（I2C の2つ目の系統・マルチプレクサ）に分けます。`).join('<br>') : `✓ ${r.used.length} 個の部品が、別々の住所で同じ2本の線を使えます。`); };
          run(); },
        desc:'<b>I2C</b> は、SDA と SCL の2本の線に、いくつもの部品をつなげる方式です。部品ごとに<b>住所（アドレス）</b>があり、同じ住所の部品が2つあると区別できません。多くの部品は、ピンやはんだの切り替えで住所を変えられます（例：0x68 → 0x69）。つながっているか分からないときは「I2C スキャナー」のプログラムで住所の一覧を出します。',
        prompt:'ESP32 に BME280 と SSD1306 の画面と MPU-6050 を I2C でつなぎたい。それぞれの住所と、ぶつからないかを確かめて。配線表と、つながった部品の住所を表示する I2C スキャナーのプログラムも書いて。' },
    ], null, true),
    { title:'よく使う部品と注意', note:'型番が同じでも、基板（モジュール）によって電圧や住所がちがうことがあります。買った物の説明を確かめます。',
      table:{ head:['部品', 'つなぎ方', '注意'], rows:[
        ['温湿度（BME280・SHT31 など）', 'I2C', '基板によって 3.3V 専用の物と 5V 対応の物がある'],
        ['距離（超音波 HC-SR04）', 'デジタル2本', '5V で動く物が多い。3.3V のボードには ECHO を分圧してつなぐ'],
        ['人感（PIR）', 'デジタル1本', '電源を入れてしばらく（数十秒）は値が安定しない'],
        ['明るさ（フォトレジスタ・照度センサー）', 'アナログ / I2C', 'フォトレジスタは抵抗と組んで分圧にする'],
        ['小さな画面（OLED SSD1306）', 'I2C', '住所は 0x3C か 0x3D'],
        ['サーボモーター', 'PWM 1本＋電源', '電源はマイコンと別にし、GND はつなぐ'],
        ['DC モーター', 'モータードライバ経由', 'ピンから直接は動かさない。止めたときの逆向きの電気にも注意'],
        ['リレー', 'トランジスタ・モジュール経由', '<b>コンセントの 100V はつながない</b>（下の「電源と安全」）'],
      ]}},
    S('動かす部品の言葉', [
      T('モータードライバ', 'Motor driver', 'マイコンの小さな信号で、モーターの大きな電流を切り替える部品。向きと速さ（PWM）を決められます。', 'ESP32 で DC モーター2個を前後に動かしたい。使うモータードライバの選び方と、電源・GND・信号線の配線表、速さを PWM で変えるプログラムを書いて。', ['最重要']),
      T('サーボモーター', 'Servo', '角度を指定して止まるモーター。ロボットの腕などに使います。動き出すときに電流が大きいので、別の電源を用意します。'),
      T('ステッピングモーター', 'Stepper', '決まった角度ずつ回るモーター。3D プリンタなど、正確な位置合わせに使います。専用のドライバが要ります。'),
      T('トランジスタで切り替える', 'Transistor / MOSFET', 'ピンの電流では足りない物（LED テープ・ファン）を、トランジスタや MOSFET を通して ON・OFF します。'),
      T('逆起電力とダイオード', 'Flyback diode', 'モーターやリレーのコイルは、電気を切った瞬間に逆向きの高い電圧を出し、部品を壊すことがあります。ダイオードを並べて逃がします（モジュールに入っていることが多い）。', null, ['注意']),
      T('I2C・SPI・UART', 'Buses', 'I2C は2本で多数、SPI は4本で速い（画面・SD カード）、UART は2本で1対1（GPS・別のマイコン）。部品の説明に、どれでつなぐかが書いてあります。'),
    ]),
  ]});

/* ================= 5. 電源と安全 ================= */
const BAT = [['mah', '電池の容量', 200, 5000, 2000, 100, ' mAh'], ['act', '起きている間の電流', 10, 250, 80, 5, ' mA'], ['every', '何秒ごとに測る', 5, 3600, 600, 5, ' 秒']];
const SAFE = [['コンセントの 100V を、自作の回路に直接つながない', true], ['リチウムイオン電池（LiPo）は、保護回路付きの物と専用の充電器を使う', true], ['電源を入れる前に、電源と GND がショートしていないか確かめた', true], ['3.3V のボードに 5V の信号を入れていない', true], ['日本で使う無線の機器に、技適マークがあるか確かめた', true], ['熱くなる部品・においがしたら、すぐ電源を抜くと決めている', false]];
TABS.push({ id:'power', label:'電源と安全', icon:'🔋',
  intro:'電子工作のけがや火事は、ほとんどが<b>電源</b>から起きます。電池でどれだけ動くかの見積もりと、<b>やってはいけないこと</b>をまとめます。日本では、無線の機器に<b>技適</b>という決まりもあります。',
  sections:[
    C('触って理解する', [
      { name:'電池でどれだけ動く？', en:'Battery life', h:285, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt">' + sliders(BAT) + '<div class="kt-row"><b class="hw-k">測っていない間</b><span class="s1"></span></div><div class="hw-big bg kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { let sleep = true;
          const run = () => { const v = readS(el, BAT), r = HWC.battery(v.mah, v.act, 2, sleep ? 10 : v.act * 1000, v.every);
            $(el, '.bg').innerHTML = `<div><small>平均の電流</small><b>${r.avg < 1 ? r.avg.toFixed(3) : r.avg.toFixed(1)} mA</b></div><div><small>動く時間の目安</small><b>${r.days >= 2 ? Math.floor(r.days) + ' 日' : r.hours.toFixed(1) + ' 時間'}</b></div>`;
            verdict($(el, '.res'), sleep ? 'ok' : 'warn', sleep ? `測る2秒だけ起きて、あとは<b>ディープスリープ</b>（約 10 µA）で眠らせています。起きている時間が短いほど長く動きます。` : `ずっと起きていると、電池はすぐなくなります。「眠らせる」に切り替えて比べてください。`) ; };
          $(el, '.s1').replaceWith(seg(['眠らせる（ディープスリープ）', 'ずっと起きている'], i => { sleep = i === 0; run(); }).el);
          $$(el, '.hw-ctl input').forEach(x => x.oninput = run); run(); },
        desc:'電池で長く動かすコツは、<b>平均の電流を下げる</b>こと。Wi-Fi を使うマイコンは起きている間に数十〜百 mA 以上を使いますが、<b>ディープスリープ</b>（深い眠り）では µA（1000分の1 mA）の単位まで下がります。計算は目安で、実際は電池の温度や、ボードに付いた LED・電源の部品でも変わります（ここでは容量の 80% が使えるとしています）。',
        prompt:'ESP32 で温度を10分ごとに測って送り、あとはディープスリープで眠るプログラムを書いて。単3電池2本か LiPo でどのくらい持つかの見積もりと、ボード側で電気を食う部品（電源の LED など）の減らし方も教えて。' },
      { name:'電源を入れる前の点検', en:'Safety checklist', h:300, tags:['体験','注意'],
        demo:'<div class="kt"><div class="hw-chk col ck kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => checklist(el, SAFE, [(t, n) => `<b>まだ電源を入れない</b>：「${esc(t)}」${n > 1 ? `ほか ${n - 1} 件` : ''}。`, '大事な点は済みました。', '✓ 電源を入れてよい状態です。']),
        desc:'AI のプログラムは何度でも直せますが、<b>燃えた部品や けがは戻りません</b>。とくに<b>コンセントの 100V</b>・<b>リチウムイオン電池</b>・<b>ショート</b>の3つは、AI が「大丈夫」と言っても自分で確かめます。',
        prompt:null },
    ], null, true),
    S('電源と決まり', [
      T('USB の 5V', 'USB power', 'パソコンの USB から取れる電流は限られます。モーターや LED テープなど電気を多く使う物は、別の電源（AC アダプタ）を使い、GND をつなぎます。'),
      T('3.3V と 5V', 'Logic levels', '3.3V で動くボード（ESP32・Pico・Raspberry Pi）に 5V の信号を入れると壊れることがあります。分圧かレベル変換を通します。', null, ['最重要']),
      T('リチウムイオン電池', 'LiPo / Li-ion', '小さくて大容量ですが、つぶす・ショート・まちがった充電で発火することがあります。保護回路付きの物と専用の充電器を使い、捨てるときは自治体の決まりに従います。', null, ['注意']),
      T('コンセントの 100V', 'Mains voltage', '感電・火災の危険があり、家の配線の工事には電気工事士の資格が要ります。家電を ON・OFF したいときは、市販のスマートプラグなど<b>認証を受けた製品</b>を使います。', null, ['注意']),
      T('技適', 'Japanese radio certification', '日本で Wi-Fi や Bluetooth の電波を出す機器には、技術基準に合っている印（<b>技適マーク</b>）が必要です。ないまま使うと電波法の違反になりえます。基板やモジュールのマーク・番号を確かめます。', null, ['注意']),
      T('技適のない機器の実験の特例', 'Experimental special provision', '海外の基準（FCC など）に合う Wi-Fi・Bluetooth の機器を、総務省に<b>届け出て</b>、実験のために<b>最長 180 日</b>使える制度があります（2019年11月から）。製品として使い続けることはできません。くわしい条件は総務省の案内で確かめます。'),
    ]),
  ]});

VD.annotate(TABS, {
  'LED に付ける抵抗': { source:[['Arduino UNO R4 Minima データシート（ピンの電流）', 'https://docs.arduino.cc/resources/datasheets/ABX00080-datasheet.pdf']], checked:'2026年12月15日', verify:'LED の電圧は色や製品で変わる目安です。買った LED の説明を確かめてください。' },
  '電圧を下げる（分圧）': { source:[['ESP32 データシート（DC 特性）', 'https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf']], checked:'2026年12月15日', verify:'判定は ESP32 の値（入力は電源＋0.3V まで、HIGH は電源の 75% 以上）です。ほかのボードはデータシートで確かめてください。' },
  '電圧を数にする ADC': { source:[['ESP32 データシート', 'https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf'], ['Arduino UNO R4 WiFi', 'https://docs.arduino.cc/hardware/uno-r4-wifi/']], checked:'2026年12月15日' },
  '技適のない機器の実験の特例': { source:[['総務省の資料（特例制度）', 'https://www.soumu.go.jp/main_content/000649124.pdf']], checked:'2026年12月15日', verify:'総務省の案内のページは自動では開けず、資料と報道で確かめました。制度の見直しが議論されているので、使う前に最新の案内を確かめてください。' },
});
})();

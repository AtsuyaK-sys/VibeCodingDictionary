/* free-api — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const D = '2026年12月29日', $ = (el, s) => el.querySelector(s), $$ = (el, s) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const A = (o, source) => Object.assign(API(o), { source, checked:D });
const P = 'nx-free-api-';
/* 見本の枠は、中身の高さに合わせる（data/free-api-d.css の .fs と同じ考え方） */
const CSS = `<style>
.stage:has(> .stage-inner > .${P}box){ height:auto; min-height:0; display:grid; }
.stage:has(> .stage-inner > .${P}box) > .stage-inner{ position:static; min-width:0; place-items:stretch; }
.${P}box{ display:flex; flex-direction:column; gap:14px; min-width:0; padding:16px 18px; color:var(--stage-ink); font-size:14px; line-height:1.7; text-align:left; }
.${P}box p{ margin:0; }
.${P}f{ display:grid; grid-template-columns:repeat(auto-fit, minmax(min(170px, 100%), 1fr)); gap:10px 14px; }
.${P}f label{ display:grid; align-content:end; gap:4px; font-size:13px; font-weight:700; line-height:1.5; }
.${P}f :is(input, select){ width:100%; min-width:0; min-height:44px; padding:6px 10px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font:500 15px/1.4 var(--font); }
.${P}b{ display:flex; flex-wrap:wrap; gap:8px; }
.${P}b button{ min-height:44px; padding:8px 16px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font:700 14px/1.4 var(--font); cursor:pointer; }
.${P}b button:is([aria-pressed="true"], .go){ border-color:var(--accent); background:var(--accent); color:var(--accent-ink); }
.${P}b button[disabled]{ opacity:.55; cursor:default; }
.${P}box :focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
.${P}out{ display:grid; gap:8px; min-width:0; padding:14px 16px; border-radius:4px; background:var(--surface); color:var(--text); }
.${P}out > b:first-child{ font-size:18px; line-height:1.5; }
.${P}code{ font:500 13px/1.8 var(--mono); overflow-wrap:anywhere; white-space:pre-wrap; }
.${P}t{ overflow-x:auto; min-width:0; border-radius:4px; background:var(--surface); color:var(--text); }
.${P}t table{ width:100%; border-collapse:collapse; font-size:13.5px; line-height:1.6; }
.${P}t :is(th, td){ padding:8px 12px; border-top:1px solid var(--border); text-align:left; vertical-align:top; white-space:nowrap; }
.${P}t thead th{ border-top:0; color:var(--muted); font-size:13px; }
.${P}t tr.off td, .${P}t tr.off th{ color:var(--faint); text-decoration:line-through; }
.${P}ok{ color:var(--ok); } .${P}warn{ color:var(--warn); } .${P}bad{ color:var(--bad); }
.${P}bar{ height:12px; border-radius:4px; background:var(--surface-2); overflow:hidden; }
.${P}bar i{ display:block; height:100%; background:var(--accent); }
.${P}tree{ padding:8px 12px; border-radius:4px; background:var(--surface); color:var(--text); font:500 13px/1.7 var(--mono); }
.${P}tree div{ padding:3px 0; overflow-wrap:anywhere; }
.${P}tree button{ min-height:44px; min-width:44px; margin:2px 0; padding:6px 12px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface-2); color:var(--text); font:700 13px/1.4 var(--mono); cursor:pointer; }
.${P}tree button[aria-pressed="true"]{ border-color:var(--accent); background:var(--accent); color:var(--accent-ink); }
@media (max-width:480px){ .${P}box{ padding:14px 12px; } .${P}tree{ padding:8px; } }
</style>`;
const box = (html) => `${CSS}<div class="${P}box">${html}</div>`;

/* ---- 見本1：URLの組み立て ---- */
const urlDemo = (root) => {
  const q = $(root, '[name=q]'), n = $(root, '[name=n]'), out = $(root, '.res');
  const rows = (u) => [...new URL(u).searchParams].map(([k, v]) => `<tr><td>${esc(k) || '（名前なし）'}</td><td>${esc(v) || '（空）'}</td></tr>`).join('');
  const draw = () => {
    const base = 'https://api.example.com/search', word = q.value, lim = n.value;
    const bad = `${base}?q=${word}&limit=${lim}`, good = `${base}?${new URLSearchParams({ q:word, limit:lim })}`;
    const broken = new URL(bad).searchParams.get('q') !== word;
    out.innerHTML = [['そのままつなぐ', bad, broken], ['URLSearchParams で組み立てる', good, false]].map(([t, u, ng]) => `<div class="${P}out"><b class="${ng ? P + 'bad' : P + 'ok'}">${ng ? '×' : '○'} ${t}</b><div class="${P}code">${esc(u)}</div><div class="${P}t" tabindex="0" role="group" aria-label="${t}：届いた中身"><table><thead><tr><th scope="col">サーバーに届いた名前</th><th scope="col">値</th></tr></thead><tbody>${rows(u)}</tbody></table></div></div>`).join('')
      + `<p>${broken ? '「&amp;」「#」「+」は、URLの中で特別な意味を持つ記号です。そのままつなぐと、言葉がとちゅうで切れたり、変わったりします。' : 'この言葉には特別な記号が無いので、どちらも同じ値が届きました。「&amp;」や「#」を入れてみてください。'}</p>`;
  };
  q.oninput = n.oninput = draw; draw();
};

/* ---- 見本2：回数の上限 ---- */
const calls = ({ u, v, c, k, m, lim }) => { const raw = u * v * c, max = m > 0 ? k * Math.ceil(1440 / m) * c : Infinity, used = Math.min(raw, max); return { raw, used, rate:used / lim * 100 }; };
const limitDemo = (root) => {
  const f = $(root, 'form'), out = $(root, '.res'), num = (x) => Math.round(x).toLocaleString('ja-JP');
  const draw = () => {
    const o = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, Math.max(0, +v || 0)])); o.lim = Math.max(1, o.lim);
    const r = calls(o), ok = r.rate <= 70, mid = r.rate <= 100;
    out.innerHTML = `<b class="${P}${ok ? 'ok' : mid ? 'warn' : 'bad'}">${ok ? '○ 余裕があります' : mid ? '△ 上限が近いです' : '× 上限をこえます'}（上限の ${num(r.rate)}%）</b>
      <div class="${P}bar"><i style="width:${Math.min(100, r.rate)}%"></i></div>
      <p>1日に呼ぶ回数：<b>${num(r.used)}回</b>（答えを使い回さないと ${num(r.raw)}回）</p>
      <p>${ok ? '利用者が増えた時のために、上限の7割で知らせる仕組みを付けておきます。' : o.m < 60 ? '使い回す時間をのばすか、画面を開くたびに呼ぶのをやめると減ります。' : '有料プランにするか、別のAPIと分け合う事を考えます。'}</p>`;
  };
  f.oninput = f.onchange = draw; f.onsubmit = (e) => e.preventDefault(); draw();
};

/* ---- 見本3：JSON の道案内 ---- */
const SAMPLE = { place:'みなと市', daily:{ time:['12-29', '12-30'], temp_max:[9.4, 11.2] }, alerts:[{ title:'強風注意報', until:null }] };
const pathDemo = (root) => {
  const tree = $(root, `.${P}tree`), out = $(root, '.res'), list = [];
  const walk = (v, path, key, d) => {
    const pad = `style="padding-left:${d * 14}px"`, name = key === '' ? '' : `${esc(key)}：`;
    if (v && typeof v === 'object'){ const arr = Array.isArray(v); return `<div ${pad}>${name}${arr ? '[ 配列' : '{ まとまり'}</div>` + Object.entries(v).map(([k, x]) => walk(x, path.concat(arr ? +k : k), arr ? `${k}番` : k, d + 1)).join('') + `<div ${pad}>${arr ? ']' : '}'}</div>`; }
    list.push({ v, path }); return `<div ${pad}>${name}<button type="button" data-i="${list.length - 1}" aria-pressed="false">${esc(JSON.stringify(v))}</button></div>`;
  };
  tree.innerHTML = walk(SAMPLE, [], '', 0);
  const pick = (i) => {
    const { v, path } = list[i]; $$(tree, 'button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.i === i)));
    const plain = 'data' + path.map((k) => typeof k === 'number' ? `[${k}]` : '.' + k).join(''), safe = 'data' + path.map((k) => typeof k === 'number' ? `?.[${k}]` : '?.' + k).join('') + " ?? '—'";
    out.innerHTML = `<b>値：${esc(JSON.stringify(v))}</b><p>取り出す道</p><div class="${P}code">${esc(plain)}</div><p>とちゅうが無くても止まらない書き方</p><div class="${P}code">${esc(safe)}</div>${v === null ? '<p>null は「値が無い」という印です。この書き方なら、画面には「—」が出ます。</p>' : ''}`;
  };
  tree.onclick = (e) => { const b = e.target.closest('button'); if (b) pick(+b.dataset.i); };
  pick(3);
};

/* ---- 見本4：失敗した時の表示（押した時だけ、外を呼ぶ） ---- */
const CASES = {
  ok:['うまくいく', 'https://api.frankfurter.dev/v1/latest?base=USD&symbols=JPY'],
  none:['住所のまちがい', 'https://api.frankfurter.dev/v1/nonexistent'],
  slow:['答えが遅い', 'https://httpbin.org/delay/8'],
  gone:['相手がいない', 'https://api.example.invalid/'],
};
const SAY = {
  ok:['データを表示します', '答えを画面に出します。'], http:['今は表示できません', 'この部分だけ、少し時間をおいてからもう一度開いてください。'],
  time:['時間がかかっています', '3秒待ちましたが、答えがありませんでした。「もう一度」を押してください。'], net:['つながりませんでした', '通信の状態を確かめて、「もう一度」を押してください。'],
};
const failDemo = (root) => {
  const out = $(root, '.res'), bs = $$(root, 'button'); let ctrl = null, dead = false;
  const show = (kind, log, ms, note) => { const [t, d] = SAY[kind]; out.innerHTML = `<b class="${P}${kind === 'ok' ? 'ok' : 'warn'}">利用者に見せる文：${t}</b><p>${d}</p><p>自分が見る記録${note || ''}</p><div class="${P}code">${esc(log)}${ms == null ? '' : `（${ms}ミリ秒）`}</div>`; };
  show('time', 'AbortError：3000ミリ秒で打ち切り', null, '（例。まだ何も呼んでいません）');
  bs.forEach((b) => { b.onclick = async () => {
    const [, url] = CASES[b.dataset.k], t0 = performance.now(), ms = () => Math.round(performance.now() - t0); let late = false; ctrl = new AbortController();
    bs.forEach((x) => { x.disabled = true; x.setAttribute('aria-pressed', String(x === b)); }); out.innerHTML = '<b>呼び出しています…</b><p>3秒で打ち切ります。</p>';
    const timer = setTimeout(() => { late = true; ctrl.abort(); }, 3000);
    try{ const r = await fetch(url, { signal:ctrl.signal }); if (!r.ok) show('http', `HTTP ${r.status} ${url}`, ms()); else { const j = await r.json(); if (!dead) show('ok', `HTTP ${r.status} ${JSON.stringify(j)}`, ms()); } }
    catch(e){ if (!dead) show(late ? 'time' : 'net', late ? `AbortError：3000ミリ秒で打ち切り ${url}` : `${e.name}：${url}`, ms()); }
    finally{ clearTimeout(timer); if (!dead) bs.forEach((x) => { x.disabled = false; }); }
  }; });
  return () => { dead = true; if (ctrl) ctrl.abort(); };
};

/* ---- 見本5：条件で選ぶ。値は、下の各項目の出典で確かめた物だけ ---- */
const PICK = [   // 名前, ブラウザから直接, 商用, 出典の表示がいらない, ひとこと
  ['気象庁のアメダス・防災XML', 1, 1, 0, '公共データ利用規約'], ['Open-Meteo（過去の天気・波）', 1, 0, 0, '無料は非商用だけ'], ['重ねるハザードマップ', 1, 1, 0, '商用・非商用どちらも可'],
  ['OSRM 道順のデモ', 1, 0, 0, '非商用・1秒1回まで'], ['シェアサイクルの空き台数', 1, 1, 0, 'CC BY 4.0'], ['Geolonia 住所データ', 1, 1, 0, 'CC BY 4.0'],
  ['e-Gov データポータル', 0, 1, 0, '公共データ利用規約'], ['TVmaze（海外ドラマ）', 1, 1, 0, 'CC BY-SA'], ['Radio Browser（ラジオ局）', 1, 1, 1, '集めたデータは公有'],
  ['クリーブランド美術館（CC0の作品）', 1, 1, 1, 'CC0'], ['Wikipedia の閲覧数', 1, 1, 1, 'CC0'],
];
const pickDemo = (root) => {
  const bs = $$(root, 'button'), tb = $(root, 'tbody'), sum = $(root, '.sum');
  const draw = () => { const on = bs.map((b) => b.getAttribute('aria-pressed') === 'true'); let n = 0;
    tb.innerHTML = PICK.map(([name, a, b, c, memo]) => { const hit = [a, b, c].every((v, i) => !on[i] || v); n += hit; return `<tr class="${hit ? '' : 'off'}"><th scope="row">${name}</th><td>${a ? '○' : '×'}</td><td>${b ? '○' : '×'}</td><td>${c ? 'いらない' : '要る'}</td><td>${memo}</td></tr>`; }).join('');
    sum.innerHTML = `<b>${n} / ${PICK.length}</b> が条件に合います。合わない物には線を引いています。`; };
  bs.forEach((b) => { b.onclick = () => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); draw(); }; }); draw();
};

/* ---- 見本6：パスワードの漏えい確認（見本の言葉だけ。値は SHA-1） ---- */
const WORDS = { password:'5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8', '123456':'7C4A8D09CA3762AF61E59520943DC26494F8941B', qwerty:'B1B3773A05C0ED0176787A4F1574FF0075F7521E', sakura:'6435F683AB44DC5A30AFA7A4523115585991EB42' };
const pwDemo = (root) => {
  const bs = $$(root, '[data-w]'), go = $(root, '.go'), out = $(root, '.res'); let w = 'password', ctrl = null, dead = false;
  const draw = () => { const h = WORDS[w]; bs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.w === w)));
    out.innerHTML = `<b>送るのは、はじめの5文字だけ</b><div class="${P}code"><b class="${P}bad">${h.slice(0, 5)}</b>${h.slice(5)}</div><p>元の言葉も、残りの35文字も送りません。答えには同じ5文字で始まる物が2,000件ほど並び、その中から自分の手元で探します。</p>`; };
  bs.forEach((b) => { b.onclick = () => { w = b.dataset.w; draw(); }; });
  go.onclick = async () => { const h = WORDS[w], word = w; go.disabled = true; ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 8000);
    try{ const r = await fetch('https://api.pwnedpasswords.com/range/' + h.slice(0, 5), { signal:ctrl.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); const rows = (await r.text()).trim().split(/\r?\n/), hit = rows.find((x) => x.startsWith(h.slice(5)));
      if (!dead) out.innerHTML = `<b class="${P}bad">「${word}」は ${hit ? (+hit.split(':')[1]).toLocaleString('ja-JP') : 0}回、漏えいの中にありました</b><p>届いた ${rows.length.toLocaleString('ja-JP')}件の中から、残りの35文字が同じ物を探しました。この言葉は、パスワードに使えません。</p>`; }
    catch(e){ if (!dead) out.innerHTML = '<b>今は確かめられません</b><p>通信ができないか、時間がかかりすぎました。少し待って、もう一度押してください。</p>'; }
    finally{ clearTimeout(t); if (!dead) go.disabled = false; } };
  draw(); return () => { dead = true; if (ctrl) ctrl.abort(); };
};

/* ==== APIの基本 ==== */
NX.add('basics', { title:'選ぶ・組み立てる・読む', note:'APIを決める前と、最初に呼び出す時に役立つ見本です。外を呼ぶ見本は、ボタンを押した時だけ動きます。', items:[
  { name:'条件に合うAPIを探す', en:'Filter by terms', wide:true, tags:['体験'], hint:'条件を押す', desc:'「無料」でも、<b>広告を付けたアプリや仕事では使えない</b>APIがあります。使い方を先に決めて、合う物だけを残します。表は、この辞典の項目の出典で確かめた物です。決まりは変わるので、公開の前にもう一度見ます。',
    prompt:'広告を1つ付けた天気アプリを公開します。キー不要・商用で使える・ブラウザから直接呼べる、の3つを満たすAPIの候補を3つ挙げて。それぞれ、利用規約のURLと、条件が書かれた所の要点、出典の書き方を表にして。確かめられない物は「不明」と書いて。',
    demo:box(`<div class="${P}b" role="group" aria-label="条件"><button type="button" aria-pressed="false">ブラウザから直接呼ぶ</button><button type="button" aria-pressed="true">広告や仕事で使う</button><button type="button" aria-pressed="false">出典を書く場所が無い</button></div><p class="sum" aria-live="polite"></p><div class="${P}t" tabindex="0" role="group" aria-label="APIの条件の表"><table><thead><tr><th scope="col">API</th><th scope="col">直接</th><th scope="col">商用</th><th scope="col">出典の表示</th><th scope="col">決まり</th></tr></thead><tbody></tbody></table></div>`), init:pickDemo,
    source:[['気象庁 利用規約', 'https://www.jma.go.jp/jma/kishou/info/coment.html'], ['Open-Meteo Terms', 'https://open-meteo.com/en/terms'], ['ハザードマップポータル オープンデータ', 'https://disaportal.gsi.go.jp/hazardmapportal/hazardmap/copyright/opendata.html'], ['OSRM Demo server', 'https://github.com/Project-OSRM/osrm-backend/wiki/Demo-server'], ['TVmaze API', 'https://www.tvmaze.com/api'], ['Radio Browser API', 'https://api.radio-browser.info/']], checked:D },
  { name:'URLの「?」のあとを組み立てる', en:'URLSearchParams', wide:true, tags:['体験'], hint:'言葉を変えてみる', desc:'日本語や「&amp;」を含む言葉は、<b>URLSearchParams</b> にまかせると正しく送れます。文字をそのままつなぐと、言葉がとちゅうで切れても、エラーは出ません。「検索結果がなぜか違う」時に、まず見る所です。',
    prompt:'このコードの、APIのURLを文字列の足し算で作っている所を、全部 URLSearchParams に書きかえて。「桜 & 春」「C#」「1+1」の3つで呼び、サーバーに届いた値が元と同じか確かめるテストも書いて。',
    demo:box(`<div class="${P}f"><label>探す言葉<input name="q" value="桜 &amp; 春" autocomplete="off"></label><label>件数<input name="n" type="number" min="1" max="50" value="10"></label></div><div class="res" aria-live="polite" style="display:grid;gap:10px;min-width:0"></div>`), init:urlDemo },
  { name:'JSONの値を指して、取り出す道を知る', en:'Property path', tags:['体験'], hint:'値を押す', desc:'答えの中のほしい値を押すと、<b>取り出すための書き方</b>が出ます。配列は0番から数えます。<code>?.</code> と <code>??</code> を使うと、とちゅうが無い日でも画面が止まりません。',
    prompt:'次のJSONから、明日の最高気温と、注意報の名前を取り出す関数を書いて。値が無い時は「—」を返し、エラーで止めないで。配列が空、項目が無い、値が null の3つのテストも付けて。【ここにJSONを貼る】',
    demo:box(`<div class="${P}tree"></div><div class="${P}out res" aria-live="polite"></div>`), init:pathDemo },
  { name:'1日の回数は、上限におさまるか', en:'Rate limit budget', tags:['体験','計算'], hint:'数を変える', desc:'利用者の数から、APIを呼ぶ回数を計算します。<b>答えをサーバーに少しの間とっておく（キャッシュ）</b>と、人が増えても呼ぶ回数はほとんど増えません。「種類」は、東京と大阪のように、別々に取るデータの数です。',
    prompt:'天気APIの答えを、都市ごとに30分だけサーバーに保存して使い回して。30分以内の2回目は外を呼ばないこと。1日に外を呼んだ回数を数え、上限10,000回の7割をこえたら記録に残して。',
    demo:box(`<form class="${P}f"><label>1日の利用者（人）<input name="u" type="number" min="0" value="500"></label><label>1人が開く回数<input name="v" type="number" min="0" value="6"></label><label>1回で呼ぶAPIの数<input name="c" type="number" min="1" value="4"></label><label>データの種類<input name="k" type="number" min="1" value="5"></label><label>答えを使い回す時間<select name="m"><option value="0">使い回さない</option><option value="10">10分</option><option value="30">30分</option><option value="60">1時間</option><option value="1440">1日</option></select></label><label>1日の上限（回）<input name="lim" type="number" min="1" value="10000"></label></form><div class="${P}out res" aria-live="polite"></div>`), init:limitDemo },
  { name:'失敗した時の見せ方を、本当に試す', en:'Error states', tags:['体験','通信する'], hint:'押すと外を呼ぶ', desc:'4つの失敗を、本物の通信で試します。<b>利用者に見せる文と、自分が見る記録は分けます。</b>「HTTP 404」と画面に出しても、使う人には何をすればよいか伝わりません。',
    prompt:'外部APIを呼ぶ関数を1つにまとめて。3秒で打ち切り、うまくいった・HTTPのエラー・時間切れ・つながらない、の4つを分けて返して。画面には、次に何をすればよいかを1文で出し、くわしい理由は console にだけ書いて。4つとも試すテストを付けて。',
    demo:box(`<div class="${P}b" role="group" aria-label="試す場面">${Object.entries(CASES).map(([k, [t]]) => `<button type="button" data-k="${k}" aria-pressed="false">${t}</button>`).join('')}</div><div class="${P}out res" aria-live="polite"></div>`), init:failDemo },
  { name:'ページ送りのあるAPI', en:'Pagination', desc:'一覧のAPIは、全部を1度に返しません。<b>「何ページ目」を数で送る形</b>と、<b>「次はここから」の印（カーソル）を送る形</b>があります。1ページ目だけを見て「全部で20件」と思いこむまちがいが多いので、全体の件数の欄も見ます。',
    prompt:'このAPIの一覧を、最後のページまで取得する関数を書いて。1回ごとに1秒あけ、10ページで必ず止めて。とちゅうで失敗したら、それまでに取れた分と、次に始める場所を返して。' },
  { name:'APIの時刻と、日本時間のずれ', en:'UTC / time zone', desc:'海外のAPIは、多くが<b>世界の基準の時刻（UTC）</b>で返します。最後に <code>Z</code> か <code>+00:00</code> が付いていれば UTC で、日本時間より9時間おくれています。日付だけを切り取ると、朝9時より前のデータが前の日になります。',
    prompt:'APIが返す時刻「2026-12-28T21:49:47+00:00」を、日本時間の「12月29日 6:49」と表示する関数を書いて。文字の切り取りは使わず Intl.DateTimeFormat で timeZone を Asia/Tokyo にして。日付が変わる境目のテストも付けて。', code:"new Intl.DateTimeFormat('ja-JP', {\n  timeZone: 'Asia/Tokyo',\n  month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'\n}).format(new Date('2026-12-28T21:49:47+00:00'))", codeLabel:'JavaScript' },
] });

/* ==== 天気・自然・宇宙 ==== */
const JMA = ['気象庁 利用規約', 'https://www.jma.go.jp/jma/kishou/info/coment.html'], OM = ['Open-Meteo Terms', 'https://open-meteo.com/en/terms'];
NX.into('weather', '天気・気象', [
  A({ name:'アメダスの今の値（気温・雨・風・雪）', host:'www.jma.go.jp/bosai/amedas', jp:true, free:'無料（仕様書は無く、変わる事がある）', cors:true, terms:'出典の表示が必要', url:'https://www.jma.go.jp/bosai/amedas/', ep:'https://www.jma.go.jp/bosai/amedas/data/latest_time.txt',
    desc:'全国の観測所の<b>10分ごとの実測</b>が取れます。まず最新の時刻を取り、その時刻を14けたの数にして <code>data/map/（時刻）.json</code> を呼びます。値は <code>[7.6, 0]</code> のように「値と、品質の印」の組です。観測所の名前は <code>const/amedastable.json</code> にあります。',
    prompt:'気象庁のアメダスのJSONで、今いちばん寒い観測所10か所を表にして。先に latest_time.txt を取り、その時刻のファイルを1回だけ呼ぶこと。気温の無い観測所は除き、「出典：気象庁ホームページ」と、観測の時刻を画面に出して。' }, [JMA, ['アメダス 最新の時刻（実際に呼び出して確認）', 'https://www.jma.go.jp/bosai/amedas/data/latest_time.txt']]),
  A({ name:'気象庁防災情報XML（注意報・警報・地震の発表）', host:'www.data.jma.go.jp/developer/xml', jp:true, free:'無料。1日10GB以上のダウンロードは遮断される', cors:true, terms:'出典の表示が必要', url:'https://xml.kishou.go.jp/xmlpull.html', ep:'https://www.data.jma.go.jp/developer/xml/feed/regular.xml',
    desc:'気象庁が<b>公式に説明を出している</b>配り方です。毎分新しくなる一覧（Atomフィード）を見て、必要な電文だけを取りに行きます。定時・随時・地震火山・その他の4つに分かれています。命にかかわる用途では、これだけに頼りません。',
    prompt:'気象庁防災情報XMLの「随時」の高頻度フィードを5分おきに見て、東京都の気象警報が新しく出た時だけ、題名と時刻を Discord に送る Node.js のプログラムを書いて。一度見た電文のidを保存し、同じ物を2回取らないで。' }, [['気象庁防災情報XML（PULL型）', 'https://xml.kishou.go.jp/xmlpull.html'], JMA]),
  A({ name:'Open-Meteo 過去の天気', host:'archive-api.open-meteo.com', free:'非商用は無料（1日10,000回まで）', cors:true, terms:'クレジットの表示が必要', url:'https://open-meteo.com/en/docs/historical-weather-api', ep:'https://archive-api.open-meteo.com/v1/archive?latitude=35.68&longitude=139.76&start_date=2025-01-01&end_date=2025-01-07&daily=temperature_2m_max,precipitation_sum&timezone=Asia%2FTokyo',
    desc:'場所と期間を決めると、<b>過去の気温や雨の量</b>が日ごと・時間ごとに取れます。「売上と気温」のように、自分の記録と重ねる分析に向きます。観測所の値ではなく、計算で補った値なので、公式の記録とは少しずれます。',
    prompt:'Open-Meteo の過去の天気で、東京の2025年の日ごとの最高気温を取り、私のCSV（日付,売上）と日付でつないで散布図にして。気温の欠けた日は除き、除いた日数を画面に出して。データの出典も下に書いて。' }, [OM]),
  A({ name:'Open-Meteo 海の波', host:'marine-api.open-meteo.com', free:'非商用は無料（1日10,000回まで）', cors:true, terms:'クレジットの表示が必要', url:'https://open-meteo.com/en/docs/marine-weather-api', ep:'https://marine-api.open-meteo.com/v1/marine?latitude=35.0&longitude=140.0&current=wave_height,wave_period,wave_direction&timezone=Asia%2FTokyo',
    desc:'波の高さ・間隔・向きの予報です。釣り・サーフィン・海辺の写真のアプリに使えます。岸のすぐ近くでは実際とずれるので、<b>海に出るかどうかの判断には使わず</b>、気象庁や海上保安庁の情報を見ます。',
    prompt:'Open-Meteo の海の波のAPIで、選んだ3か所の今後2日の波の高さを、1つの折れ線グラフにして。凡例の代わりに線の右はしへ場所の名前を書き、「判断は公式の警報で」と注意も出して。' }, [OM]),
]);
NX.into('weather', '宇宙', [
  A({ name:'ロケットの打ち上げ予定（Launch Library 2）', host:'ll.thespacedevs.com', free:'キーなしは1時間15回まで', cors:true, url:'https://thespacedevs.com/llapi', ep:'https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=2&mode=list',
    desc:'世界のロケットの打ち上げの、予定日時・ロケット・場所が分かります。<b>1時間に15回だけ</b>なので、開くたびに呼ばず、サーバーで1時間とっておきます。予定はよく変わるため、「最終の更新時刻」も出します。',
    prompt:'Launch Library 2 で、次の打ち上げ5件を、日本時間のカウントダウンで見せるページを作って。答えは1時間保存し、その間は外を呼ばないで。日時が未定の物は、秒を出さずに「日付のみ」と書いて。' }, [['The Space Devs：Launch Library', 'https://thespacedevs.com/llapi']]),
]);

/* ==== 地図・位置 ==== */
NX.into('map', '地図を表示する', [
  A({ name:'重ねるハザードマップのデータ（洪水・津波・土砂）', host:'disaportaldata.gsi.go.jp', jp:true, free:'無料', cors:true, terms:'商用・非商用どちらも可。出典の表示が必要', url:'https://disaportal.gsi.go.jp/hazardmapportal/hazardmap/copyright/opendata.html', try:{ url:'https://disaportaldata.gsi.go.jp/raster/01_flood_l2_shinsuishin_data/15/29104/12903.png', image:true, label:'▶ 1枚だけ表示する' },
    desc:'国の<b>ハザードマップの絵を、自分の地図に重ねられます</b>。地図の画像と同じように <code>{z}/{x}/{y}.png</code> の形で読みます。色の付いていない所が、安全という意味ではありません。まだ調べていない所もあると、必ず書きます。',
    prompt:'Leaflet の地図に、国土地理院の淡色地図と、重ねるハザードマップの「洪水浸水想定区域（想定最大規模）」を60%の濃さで重ねて。色と深さの凡例、出典、「色が無い所も安全とは限りません」の注意を画面に出して。タイルのURLは公式ページで確かめて。' }, [['ハザードマップポータル オープンデータ配信', 'https://disaportal.gsi.go.jp/hazardmapportal/hazardmap/copyright/opendata.html']]),
  A({ name:'Googleマップを開くリンク（Maps URLs）', host:'www.google.com/maps', free:'無料（キーも請求先の登録もいらない）', cors:'リンクなので関係ない', url:'https://developers.google.com/maps/documentation/urls/get-started', try:false, tags:['リンクだけ'],
    desc:'地図を画面に埋めこまず、<b>「地図で開く」リンクを作るだけ</b>の方法です。スマホではアプリが開きます。<code>api=1</code> は必ず付けます。道案内や、場所の検索もできます。URLは2,048文字までです。',
    prompt:'お店の一覧の各行に「地図で開く」と「ここへの道順」のリンクを付けて。Google の Maps URLs を使い、api=1 を付け、住所は URLSearchParams で組み立てること。APIキーは使わないで。',
    code:"const map = 'https://www.google.com/maps/search/?' +\n  new URLSearchParams({ api: '1', query: '東京駅' });\nconst route = 'https://www.google.com/maps/dir/?' +\n  new URLSearchParams({ api: '1', destination: '東京駅', travelmode: 'walking' });", codeLabel:'JavaScript' }, [['Google：Maps URLs', 'https://developers.google.com/maps/documentation/urls/get-started']]),
]);
NX.into('map', '住所・位置の変換', [
  A({ name:'緯度・経度から町の名前（国土地理院）', host:'mreversegeocoder.gsi.go.jp', jp:true, free:'無料（公式の説明ページは見つけられていない）', cors:true, tags:['△ 仕様の説明なし'], ep:'https://mreversegeocoder.gsi.go.jp/reverse-geocoder/LonLatToAddress?lat=35.6812&lon=139.7671',
    desc:'スマホの現在地から「丸の内一丁目」のような町の名前を出せます。返るのは<b>市区町村の番号（<code>muniCd</code>）と町名</b>で、「千代田区」の文字は付きません。番号と名前の対応表を別に用意します。急に変わっても困らないように、失敗した時は緯度・経度を出します。',
    prompt:'現在地のボタンを押したら、国土地理院の逆ジオコーディングで町の名前を出して。muniCd を市区町村名に直す表は1つのファイルに分け、見つからない時は番号を出さず「場所の名前が分かりません」と書いて。位置は保存しないで。' }, [['実際に呼び出した窓口', 'https://mreversegeocoder.gsi.go.jp/reverse-geocoder/LonLatToAddress?lat=35.6812&lon=139.7671']]),
  A({ name:'2点の距離と方角を正確に測る（国土地理院）', host:'vldb.gsi.go.jp', jp:true, free:'無料。同じIPアドレスから10秒間に10回まで', cors:false, url:'https://vldb.gsi.go.jp/sokuchi/surveycalc/api_help.html',
    desc:'地球の丸みを入れて、<b>2つの場所の距離と方角</b>を計算します。答えの単位はメートルです。ざっくりでよい時は、呼び出さずに自分で計算（ハーバサインの式）した方が速く、回数も気になりません。',
    prompt:'2点の緯度・経度から距離を出す関数を、ハーバサインの式で書いて。東京（35.681, 139.767）と大阪（34.702, 135.495）で試し、国土地理院の測量計算APIの答え 403908.201m とのずれを、メートルと%で出して。',
    code:"https://vldb.gsi.go.jp/sokuchi/surveycalc/surveycalc/bl2st_calc.pl\n  ?outputType=json&ellipsoid=GRS80\n  &latitude1=35.681&longitude1=139.767\n  &latitude2=34.702&longitude2=135.495\n// → geoLength: 403908.201（メートル）", codeLabel:'呼び出し例と答え' }, [['国土地理院 測量計算サイト API', 'https://vldb.gsi.go.jp/sokuchi/surveycalc/api_help.html']]),
  A({ name:'車の道順と時間（OSRM デモ）', host:'router.project-osrm.org', free:'試し用。非商用で、1秒に1回まで', cors:true, tags:['△ 公開アプリには不向き'], url:'https://github.com/Project-OSRM/osrm-backend/wiki/Demo-server', ep:'https://router.project-osrm.org/route/v1/driving/139.7671,35.6812;139.7006,35.6896?overview=false',
    desc:'2点をつなぐ<b>道のりの長さと時間</b>が分かります。順番は「経度,緯度」です。この窓口は試し用で、止まらない約束がありません。人に使ってもらう時は、同じ道具を自分のサーバーで動かすか、有料のサービスを使います。',
    prompt:'地図で2か所を押すと、OSRM のデモで道順を取り、線・距離（km）・時間（分）を出して。座標は経度が先。1秒に1回より多く呼ばないようにし、道が見つからない時の文も用意して。' }, [['OSRM Demo server', 'https://github.com/Project-OSRM/osrm-backend/wiki/Demo-server']]),
  A({ name:'全国の市区町村と町の一覧（Geolonia 住所データ v2）', host:'japanese-addresses-v2.geoloniamaps.com', jp:true, free:'無料（今は制限なし。変わる事があると公式が案内）', cors:true, terms:'CC BY 4.0。出典の表示が必要', url:'https://github.com/geolonia/japanese-addresses-v2', ep:'https://japanese-addresses-v2.geoloniamaps.com/api/ja/%E6%9D%B1%E4%BA%AC%E9%83%BD/%E5%8D%83%E4%BB%A3%E7%94%B0%E5%8C%BA.json',
    desc:'「都道府県 → 市区町村 → 町」と選ぶ入力欄を作る時に使えます。デジタル庁の住所データ（アドレス・ベース・レジストリ）が元です。<b>前の版（v2の付かない物）は、更新が止まりました</b>。古い記事のURLには気をつけます。',
    prompt:'都道府県・市区町村・町の3つの選ぶ欄を作って。Geolonia の住所データ v2 を使い、上を選んだ時に下の一覧だけを読むこと。読み込み中の表示と、キーボードだけの操作も確かめて。出典（CC BY 4.0）を画面の下に書いて。' }, [['geolonia/japanese-addresses-v2', 'https://github.com/geolonia/japanese-addresses-v2'], ['前の版（更新の終わりの案内）', 'https://github.com/geolonia/japanese-addresses']]),
  A({ name:'郵便番号・デジタルアドレスAPI（日本郵便の公式）', host:'日本郵便', key:'必要（組織の登録）', jp:true, free:'無料（公式の案内）', url:'https://lp-api.da.pf.japanpost.jp/',
    desc:'日本郵便が出している<b>公式の郵便番号のAPI</b>です。郵便番号のほか、7けたの英数字で住所を表す「デジタルアドレス」からも住所が引けます。2026年3月19日から版が変わり、会社の情報も返せるようになりました。',
    prompt:'住所の入力欄を、日本郵便の「郵便番号・デジタルアドレスAPI」で自動入力にする計画を立てて。キーはサーバーの環境変数に置き、ブラウザからは自分のサーバーだけを呼ぶ形で。登録に要る物、回数の上限、出典の書き方は、公式ページのどこを見ればよいかも書いて。' }, [['郵便番号・デジタルアドレスAPI', 'https://lp-api.da.pf.japanpost.jp/'], ['郵便番号・デジタルアドレス for Biz', 'https://guide-biz.da.pf.japanpost.jp/api/']]),
]);

/* ==== 日本の公共データ ==== */
const ODPT = ['ODPT：ドコモ・バイクシェア', 'https://ckan.odpt.org/dataset/c_bikeshare_gbfs-d-bikeshare'];
NX.into('japan', 'すぐ使える（キー不要）', [
  A({ name:'シェアサイクルの空き台数（GBFS）', host:'api-public.odpt.org', jp:true, free:'無料・登録不要', cors:true, terms:'CC BY 4.0。提供者の名前の表示が必要', url:'https://ckan.odpt.org/dataset/c_bikeshare_gbfs-d-bikeshare', ep:'https://api-public.odpt.org/api/v4/gbfs/docomo-cycle-tokyo/gbfs.json',
    desc:'東京のシェアサイクルの、<b>置き場ごとの「借りられる台数」と「返せる数」</b>が取れます。場所の名前（<code>station_information</code>）と、今の数（<code>station_status</code>）が別のファイルなので、置き場の番号でつなぎます。GBFS は、世界で使われている共通の形です。',
    prompt:'GBFS の station_information と station_status を station_id でつなぎ、地図に「借りられる台数」を数字で出して。0台は色だけでなく「なし」と書いて。データの ttl の秒数より早く取り直さないで。CC BY 4.0 の表示も入れて。' }, [ODPT, ['ODPT：ハローサイクリング', 'https://ckan.odpt.org/dataset/c_bikeshare_gbfs-openstreet']]),
  A({ name:'国民の祝日のCSV（内閣府）', host:'www8.cao.go.jp', jp:true, free:'無料', cors:false, tags:['CSV'], url:'https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html',
    desc:'祝日の<b>大元のデータ</b>です。1955年から2027年までが、1つのCSVに入っています。文字の形が Shift_JIS なので、そのまま読むと文字が化けます。翌年の分は、前の年の2月に足されます。自分の側に写しを置き、年に1回だけ取り直す使い方が合います。',
    prompt:'内閣府の祝日のCSV（Shift_JIS）を読み、{ "2027-01-01": "元日" } の形のJSONに直す Node.js のスクリプトを書いて。日付を2けたにそろえ、行の数と、最後の年を表示して。毎年2月に GitHub Actions で動かし、変わった時だけ知らせて。',
    code:"const buf = await (await fetch('https://www8.cao.go.jp/chosei/shukujitsu/syukujitsu.csv')).arrayBuffer();\nconst text = new TextDecoder('shift_jis').decode(buf);", codeLabel:'Node.js' }, [['内閣府「国民の祝日」について', 'https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html']]),
  A({ name:'e-Govデータポータルの検索（国のオープンデータ）', host:'data.e-gov.go.jp', jp:true, free:'無料', cors:false, terms:'出典の表示が必要。データごとの条件も見る', url:'https://data.e-gov.go.jp/info/terms',
    desc:'国のオープンデータを、<b>言葉で探せる窓口</b>です。返るのはデータの一覧で、中身はCSVやExcelのファイルへのリンクです。CKAN という共通の仕組みなので、東京都のカタログなど、多くの自治体でも同じ書き方が使えます。',
    prompt:'「AED」のデータを e-Govデータポータルで探し、題名・提供元・ファイルの形・更新日を表にする Python を書いて。1回20件まで、続きは start で送ること。CSVだけに絞る選び方も付けて。',
    code:'https://data.e-gov.go.jp/data/api/3/action/package_search?q=AED&rows=20\n# 東京都も、同じ形で呼べる\nhttps://catalog.data.metro.tokyo.lg.jp/api/3/action/package_search?q=AED&rows=20', codeLabel:'呼び出し例' }, [['e-Govデータポータル 利用規約', 'https://data.e-gov.go.jp/info/terms'], ['東京都オープンデータカタログサイト', 'https://portal.data.metro.tokyo.lg.jp/']]),
]);

/* ==== お金・経済 ==== */
NX.into('money', '経済の統計・推移', [
  A({ name:'日本銀行 時系列統計データ API', host:'www.stat-search.boj.or.jp', jp:true, free:'無料・登録不要。1回で250系列・60,000件まで', cors:false, terms:'決まったクレジットの表示と、公開した時の連絡が必要', url:'https://www.boj.or.jp/statistics/outline/notice_2026/not260218a.htm',
    desc:'<b>2026年2月18日に始まった</b>公式のAPIです。為替・金利・企業の物価など、日銀の統計をJSONかCSVで取れます。キーはいりません。データの種類（<code>db</code>）と、系列の番号（<code>code</code>）で指定します。短い間に何度も呼ぶと、止められる事があります。',
    prompt:'日本銀行の時系列統計データAPIで、ドル円の東京市場17時（db=FM08、code=FXERD04）を、2026年1月から取り、月の平均を折れ線グラフにして。サーバー側で1日1回だけ呼び、答えを保存して。利用上の留意点にあるクレジットの文を、そのまま画面に出して。',
    code:'https://www.stat-search.boj.or.jp/api/v1/getDataCode\n  ?format=json&lang=jp&db=FM08&code=FXERD04\n  &startDate=202611&endDate=202612', codeLabel:'呼び出し例' }, [['日本銀行：API機能の提供開始', 'https://www.boj.or.jp/statistics/outline/notice_2026/not260218a.htm'], ['API機能利用マニュアル（PDF）', 'https://www.stat-search.boj.or.jp/info/api_manual.pdf'], ['利用時の留意点（PDF）', 'https://www.stat-search.boj.or.jp/info/api_notice.pdf']]),
]);

/* ==== 知識 ==== */
NX.into('knowledge', '百科事典・知識', [
  A({ name:'Wikipediaの閲覧数（どれだけ読まれたか）', host:'wikimedia.org/api/rest_v1', free:'無料', cors:true, terms:'データは CC0', url:'https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/documentation/access-policy.html', ep:'https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/ja.wikipedia/all-access/user/%E5%AF%8C%E5%A3%AB%E5%B1%B1/daily/20261201/20261207',
    desc:'記事が<b>1日に何回読まれたか</b>が分かります。話題の移り変わりを見るグラフに使えます。サーバーから呼ぶ時は、どのアプリかが分かる名前を User-Agent に入れる決まりです。機械の閲覧を除くには <code>user</code> を選びます。',
    prompt:'記事の名前を3つ入れると、日本語版 Wikipedia の過去30日の閲覧数を、折れ線で比べるページを作って。日付は YYYYMMDD。記事が無い時は、どの名前が見つからないかを書いて。' }, [['Wikimedia Analytics API：Access policy', 'https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/documentation/access-policy.html']]),
]);
NX.into('knowledge', '本・論文', [
  A({ name:'OpenAlex（論文の検索と引用のつながり）', host:'api.openalex.org', free:'キーなしは少しだけ。無料のキーで1日の枠が10倍', cors:true, tags:['キーなしでも試せる'], url:'https://help.openalex.org/api/authentication/', ep:'https://api.openalex.org/works?search=cherry%20blossom&per-page=2&select=id,title,publication_year,cited_by_count',
    desc:'世界の論文・著者・研究機関を探せます。<b>引用された回数</b>や、だれとだれが一緒に書いたかも分かります。キーなしの枠は、同じネットワークの人と分け合う形なので、続けて使う時は無料のキーを作ります。',
    prompt:'OpenAlex で「cherry blossom phenology」の論文を、引用の多い順に20件探し、題名・年・引用の数・DOIのリンクを表にして。要約は、題名からの想像で書かないこと。キーは環境変数から読んで。' }, [['OpenAlex：Authentication', 'https://help.openalex.org/api/authentication/']]),
]);

/* ==== 画像・エンタメ ==== */
NX.into('media', '美術館・アーカイブ', [
  A({ name:'クリーブランド美術館 Open Access API', host:'openaccess-api.clevelandart.org', free:'無料・キー不要', cors:true, terms:'CC0 の作品は、商用も自由', url:'https://openaccess-api.clevelandart.org/', ep:'https://openaccess-api.clevelandart.org/api/artworks/?q=ukiyo-e&limit=1&cc0=1&has_image=1&fields=title,creation_date,images,share_license_status',
    desc:'6万点をこえる収蔵品の情報と、37,000点以上の画像があります。<code>cc0=1</code> を付けると、<b>自由に使える作品だけ</b>にしぼれます。画像ごとに、<code>share_license_status</code> が CC0 かどうかを確かめてから使います。日本の浮世絵も入っています。',
    prompt:'クリーブランド美術館のAPIで、CC0で画像のある浮世絵を12点取り、同じ高さの行に並べて。押すと、題名・年代・公式ページへのリンクを大きく見せて。share_license_status が CC0 でない物は出さないで。' }, [['Cleveland Museum of Art Open Access API', 'https://openaccess-api.clevelandart.org/']]),
]);
NX.into('fun', 'ゲーム・アニメ・映画', [
  A({ name:'TVmaze（海外ドラマの放送と話の一覧）', host:'api.tvmaze.com', free:'無料・キー不要。少なくとも10秒に20回', cors:true, terms:'CC BY-SA。TVmaze へのリンクが必要', url:'https://www.tvmaze.com/api', ep:'https://api.tvmaze.com/singlesearch/shows?q=space',
    desc:'ドラマの題名から、<b>放送の曜日・話の一覧・出演者</b>が分かります。中身は英語が中心です。CC BY-SA は、データを足して配る時に、同じ条件で公開する決まりです。429が返ったら、数秒待ちます。',
    prompt:'見ているドラマを登録すると、TVmaze で次に放送される話の日付を調べ、近い順に並べる表を作って。終わった作品は「完結」と書いて。TVmaze へのリンクを各行に付けて。' }, [['TVmaze API', 'https://www.tvmaze.com/api']]),
]);
NX.into('fun', '音楽', [
  A({ name:'Radio Browser（世界のネットラジオ局）', host:'api.radio-browser.info', free:'無料・キー不要', cors:true, terms:'集めたデータは公有。有料のアプリでも可', url:'https://api.radio-browser.info/', ep:'https://de1.api.radio-browser.info/json/stations/bycountrycodeexact/JP?limit=2&hidebroken=true',
    desc:'国・言葉・分野で、ネットラジオ局を探せます。返るのは<b>局の名前と放送のURL</b>です。局の情報は自由に使えますが、流れる音楽そのものの権利は別です。録音して配る使い方はしません。',
    prompt:'Radio Browser で日本の局を20件取り、押すと audio タグで流れるラジオを作って。自動では鳴らさず、つながらない局は「今は聞けません」と書いて次へ進めるように。音量は30%から始めて。' }, [['Radio Browser API', 'https://api.radio-browser.info/']]),
]);
NX.into('fun', '動物・ランダム・クイズ', [
  A({ name:'YouTube Data API v3', host:'www.googleapis.com/youtube/v3', key:'必要（Google Cloud で発行）', free:'無料。検索は1日100回、ほかは合わせて1日10,000ユニット', cors:'○（キーの制限を必ず付ける）', tags:['動画'], url:'https://developers.google.com/youtube/v3/getting-started',
    desc:'動画の題名・再生数・チャンネルの新着が取れます。<b>検索（search.list）は1日100回まで</b>で、すぐに使い切ります。チャンネルの新着だけなら、検索ではなく再生リストの一覧（1回1ユニット）を使います。動画の題名だけなら、キーのいらない oEmbed で足ります。',
    prompt:'自分のチャンネルの新しい動画10件を、サイトに並べたい。YouTube Data API で search.list を使わず、アップロードの再生リストから playlistItems.list で取って。サーバーで1時間保存し、キーはサーバーの外に出さないで。1日に使うユニットの計算も書いて。' }, [['YouTube Data API の概要', 'https://developers.google.com/youtube/v3/getting-started'], ['割り当て費用', 'https://developers.google.com/youtube/v3/determine_quota_cost']]),
]);

/* ==== 開発 ==== */
NX.add('dev', { title:'作ったものを点検するAPI', note:'部品の古さ、弱点、サービスの障害、サイトの設定を、プログラムから確かめる窓口です。', layout:'rows', items:[
  A({ name:'endoflife.date（いつまで使える版か）', host:'endoflife.date', free:'無料・キー不要', cors:true, url:'https://endoflife.date/', ep:'https://endoflife.date/api/v1/products/nodejs/',
    desc:'Node.js・Python・PHP・OSなどの、<b>版ごとのサポートが終わる日</b>をまとめています。有志が作っているので、最後は公式の発表も見ます。毎月1回調べて、終わる3か月前に知らせる使い方ができます。',
    prompt:'package.json の engines と、Dockerfile に書いた版を読み、endoflife.date でサポートの終わる日を調べて。90日以内に終わる物があれば、GitHub の Issue を1つだけ作るワークフローを書いて。同じ題の Issue があれば作らないで。' }, [['endoflife.date', 'https://endoflife.date/']]),
  A({ name:'OSV（部品の弱点を調べる）', host:'api.osv.dev', free:'無料・キー不要（今は回数の制限なし）', cors:true, url:'https://google.github.io/osv.dev/api/', tags:['POST'], try:{ url:'https://api.osv.dev/v1/query', opts:{ method:'POST', body:JSON.stringify({ package:{ name:'lodash', ecosystem:'npm' }, version:'4.17.15' }) } },
    desc:'部品の名前と版を送ると、<b>見つかっている弱点</b>の一覧が返ります。npm・PyPI・Go など、多くの種類に対応します。空の答え（<code>{}</code>）は「知られている弱点は無い」という意味で、安全の保証ではありません。',
    prompt:'package-lock.json の部品を、OSV の querybatch でまとめて調べ、弱点のある物を「名前・今の版・直った版・説明のリンク」の表にして。直接入れた部品と、つられて入った部品を分けて並べて。' }, [['OSV API', 'https://google.github.io/osv.dev/api/'], ['OSV FAQ', 'https://google.github.io/osv.dev/faq/']]),
  A({ name:'ステータスページのAPI（サービスの障害を知る）', host:'（各社）/api/v2/status.json', free:'無料・キー不要', cors:true, url:'https://www.githubstatus.com/api', ep:'https://www.githubstatus.com/api/v2/status.json',
    desc:'「自分が悪いのか、相手が止まっているのか」を見分けられます。GitHub など、同じ会社の仕組みで作られた障害のお知らせページは、<b>住所の後ろに <code>/api/v2/status.json</code> を付けるだけ</b>で読めます。<code>indicator</code> が none なら、障害は出ていません。',
    prompt:'自動デプロイが失敗した時に、GitHub の status.json を見て、障害中なら「相手側の障害の可能性」、そうでなければ失敗した手順の名前を Slack に送る処理を足して。status.json が読めない時も、通知は必ず送って。' }, [['GitHub Status API', 'https://www.githubstatus.com/api']]),
  A({ name:'HTTP Observatory（サイトの守りの採点）', host:'observatory-api.mdn.mozilla.net', free:'無料・キー不要。同じサイトは1分に1回', cors:true, url:'https://github.com/mdn/mdn-http-observatory', tags:['POST'], try:{ url:'https://observatory-api.mdn.mozilla.net/api/v2/scan?host=example.com', opts:{ method:'POST' }, label:'▶ example.com を採点する' },
    desc:'自分のサイトの<b>守りの設定（HTTPヘッダー）をAからFで採点</b>します。公開のたびに動かし、前より下がったら知らせる使い方が向きます。点が高くても、ログインや権限の作りが正しいかまでは分かりません。',
    prompt:'公開が終わったら、MDN の HTTP Observatory で自分のサイトを採点し、B より下なら GitHub Actions を失敗にして。どの項目で点が下がったかを、詳しい結果のURLと一緒に記録に残して。' }, [['mdn/mdn-http-observatory', 'https://github.com/mdn/mdn-http-observatory']]),
  A({ name:'DNSをブラウザから調べる（Google Public DNS）', host:'dns.google/resolve', free:'無料・キー不要', cors:true, url:'https://developers.google.com/speed/public-dns/docs/doh/json', ep:'https://dns.google/resolve?name=example.com&type=A',
    desc:'ドメインの設定が<b>世界に行き渡ったか</b>を、画面から確かめられます。<code>type</code> を MX にするとメール、TXT にすると持ち主の確認の印が見えます。<code>Status</code> の0は成功、3は「その名前は無い」です。',
    prompt:'ドメインを入れると、A・CNAME・MX・TXT を dns.google で調べ、「サイトの行き先」「メールの行き先」のように、やさしい言葉の表にするページを作って。Status が3の時は「この名前は登録されていません」と書いて。' }, [['Google Public DNS：JSON API', 'https://developers.google.com/speed/public-dns/docs/doh/json']]),
  A({ name:'npm のダウンロード数', host:'api.npmjs.org/downloads', free:'無料・キー不要', cors:true, url:'https://github.com/npm/registry/blob/main/docs/download-counts.md', ep:'https://api.npmjs.org/downloads/range/last-week/react',
    desc:'JavaScriptの部品が、どれだけ使われているかの目安になります。2つの部品を比べる時は、<b>1日の数ではなく、数か月の動き</b>を見ます。自動の作業でも数が増えるので、利用者の人数ではありません。土日は減ります。',
    prompt:'部品の名前を3つ入れると、npm の過去1年の週ごとのダウンロード数を折れ線で比べるページを作って。日ごとの値を7日ずつ足し、足りない週は捨てて。最後の更新日も、npm の registry から取って並べて。' }, [['npm：download counts', 'https://github.com/npm/registry/blob/main/docs/download-counts.md']]),
  A({ name:'PyPI の部品の情報', host:'pypi.org/pypi', free:'無料・キー不要', cors:true, url:'https://docs.pypi.org/api/json/', ep:'https://pypi.org/pypi/sampleproject/json',
    desc:'Pythonの部品の<b>最新の版・対応する Python・更新日</b>が分かります。AIがすすめた部品が本当にあるかを確かめる時にも使えます。<code>downloads</code> の欄は使われていません（いつも -1）。',
    prompt:'requirements.txt の部品を1つずつ PyPI の JSON で調べ、「無い名前」「最後の更新が2年より前」「新しい版がある」の3つに分けて出して。1件ごとに0.5秒あけて。' }, [['PyPI JSON API', 'https://docs.pypi.org/api/json/']]),
  A({ name:'Stack Exchange API（質問と答えの検索）', host:'api.stackexchange.com', free:'キーなしは1日300回、無料のキーで1日10,000回', cors:true, url:'https://api.stackexchange.com/docs/throttle', ep:'https://api.stackexchange.com/2.3/questions?order=desc&sort=votes&tagged=css&site=stackoverflow&pagesize=2',
    desc:'Stack Overflow などの質問を、札や票の数で探せます。答えに <code>backoff</code> という欄があれば、<b>その秒数だけ待つ決まり</b>です。守らないと止められます。残りの回数は <code>quota_remaining</code> で分かります。',
    prompt:'エラーの文を入れると、Stack Overflow で票の多い順に5件を探すコマンドを Node.js で書いて。backoff があればその秒数待ち、quota_remaining が20を切ったら知らせて。答えの本文は写さず、題名とリンクだけを出して。' }, [['Stack Exchange API：Throttles', 'https://api.stackexchange.com/docs/throttle']]),
  A({ name:'YouTubeなどの埋め込み情報（oEmbed）', host:'www.youtube.com/oembed', free:'無料・キー不要', cors:true, url:'https://oembed.com/', ep:'https://www.youtube.com/oembed?url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DjNQXAC9IVRw&format=json',
    desc:'動画のURLから、<b>題名・作者・小さい画像・埋め込み用のHTML</b>をもらえます。YouTube のほかにも、同じ決まりで答えるサービスが多くあります。返ってきたHTMLは、知っているサービスの物だけを画面に入れます。',
    prompt:'記事の中にYouTubeのURLだけの行があったら、oEmbed で題名と画像を取り、押すまで動画を読みこまないカードに変えて。埋め込みは16:9にし、iframe には動画の題名を title として付けて。' }, [['oEmbed', 'https://oembed.com/']]),
] });
NX.into('dev', '作ったものを点検するAPI', [
  { name:'漏れたパスワードか、送らずに確かめる（Pwned Passwords）', en:'k-anonymity / api.pwnedpasswords.com', tags:['体験','通信する','キー不要'], hint:'見本の言葉を選ぶ', desc:'過去に漏れたパスワードかどうかを、<b>パスワードを送らずに</b>調べる仕組みです。計算した印（SHA-1）の5文字だけを送り、残りは手元で比べます。登録の画面で「よく漏れている言葉です」と知らせる時に使えます。ここでは見本の言葉だけを使います。',
    meta:[['APIキー', '不要'], ['ブラウザ直接', '○（CORS対応）'], ['料金', '無料']], url:'https://haveibeenpwned.com/API/v3',
    prompt:'新規登録の画面で、パスワードを SHA-1 にして先頭5文字だけを api.pwnedpasswords.com/range/ に送り、残りが答えの一覧にあれば「よく漏れている言葉です。別の物にしてください」と出して。パスワードも計算した値の全部も、送らない・記録に残さない事。APIが失敗した時は、登録を止めないで。',
    demo:box(`<div class="${P}b" role="group" aria-label="見本の言葉">${Object.keys(WORDS).map((w) => `<button type="button" data-w="${w}" aria-pressed="false">${w}</button>`).join('')}</div><div class="${P}out res" aria-live="polite"></div><div class="${P}b"><button type="button" class="go">5文字だけで問い合わせる</button></div>`), init:pwDemo,
    source:[['Pwned Passwords', 'https://haveibeenpwned.com/Passwords'], ['Have I Been Pwned API v3', 'https://haveibeenpwned.com/API/v3']], checked:D },
]);

/* ==== 点検 ==== */
NX.add('status', { title:'終わったAPI・条件が変わったAPI', note:'2026年12月29日に、公式のページで確かめた物です。古い記事やAIの答えに出てきたら、代わりを探します。', layout:'rows', items:[
  { name:'Google Custom Search JSON API（ウェブ検索）', en:'2027年1月1日で終了', tags:['× 新規は不可'], desc:'Google の検索結果をプログラムで取る公式の方法でしたが、<b>新しい人はもう始められません</b>。前から使っている人も、2027年1月1日までに移る必要があります。自分のサイトの中だけを探すなら、検索の部品を入れる方法で足ります。',
    prompt:'このアプリは Google Custom Search JSON API で検索しています。終了するので、(1) 自分のサイトの中だけを探す (2) ほかの検索APIに移る、の2案を、費用・手間・規約の3つで比べて。検索結果のページを自動で読み取る案は出さないで。', source:[['Custom Search JSON API の概要', 'https://developers.google.com/custom-search/v1/overview']], checked:D },
  { name:'Bing Search API', en:'2025年8月11日で終了', tags:['× 終了'], desc:'Microsoft の検索APIは、<b>2025年8月11日に終わりました</b>。AIに「検索できるチャットを作って」と頼むと、今でもこの名前のコードが出る事があります。動かない時は、キーの設定を疑う前に、サービスがまだあるかを見ます。',
    prompt:'このコードに出てくる外部のAPIを全部挙げ、それぞれ今も提供されているかを公式ページで確かめて、表にして。終わった物は、終わった日と、代わりの候補を1つずつ書いて。', source:[['Microsoft：Bing Search APIs の終了', 'https://learn.microsoft.com/en-us/lifecycle/announcements/bing-search-api-retirement']], checked:D },
  { name:'Tenor API（GIFの検索）', en:'2026年6月30日で終了', tags:['× 終了'], desc:'チャットにGIFを入れる時の定番でしたが、<b>2026年6月30日に廃止</b>されました。新しい登録は、その前の1月13日に止まっています。すでに入れた機能も動きません。代わりに、別のGIFのサービスか、自分で用意した絵にします。',
    prompt:'チャットのGIF検索が Tenor の終了で動かなくなりました。ボタンを消さずに「今は使えません」と出す応急の直しと、別のサービスへ移す直しを、2つのコミットに分けて。移す先の候補は、料金と表示の決まりも並べて。', source:[['Google：Tenor API サービスの終了', 'https://support.google.com/tenor/answer/10455265']], checked:D },
  { name:'X（旧Twitter）API', en:'使った分だけ払う形', tags:['△ 従量課金'], desc:'前もって買った残高から、<b>1件ごとに料金が引かれる形</b>になりました。月ぎめの料金ではありません。投稿を1件読むと0.005ドルなので、1,000件で5ドルです。自分のサイトに投稿を並べるだけなら、公式の埋め込みで足りる事が多いです。',
    prompt:'X の投稿を集める機能の、1か月の費用を計算して。1日に読む件数を【200】、1件0.005ドル、1ドル【150】円とし、上限を月【1,000】円にするには1日何件までかも出して。上限に着いたら止まる作りも書いて。', source:[['X API pricing', 'https://docs.x.com/x-api/getting-started/pricing']], checked:D },
] });

/* 前からある項目のうち、今回直した物の出典 */
NX.cite({
  'GitHub Models':{ source:[['GitHub Docs：GitHub Models', 'https://docs.github.com/en/github-models']], checked:D },
  'Mistral AI':{ source:[['Mistral：Usage limits', 'https://docs.mistral.ai/admin/billing-usage/usage-limits']], checked:D },
  'Hugging Face Inference':{ source:[['Inference Providers：Pricing', 'https://huggingface.co/docs/inference-providers/pricing']], checked:D },
  'Open-Meteo 地名検索（ジオコーディング）':{ source:[['Geocoding API（実際に呼び出して確認）', 'https://open-meteo.com/en/docs/geocoding-api']], checked:D },
  'ipapi.co（IPから地域推定）':{ source:[['ipapi.co', 'https://ipapi.co/']], checked:D },
  'ReqRes':{ source:[['ReqRes', 'https://reqres.in/']], checked:D },
});
})();

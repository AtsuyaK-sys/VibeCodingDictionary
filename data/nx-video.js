/* video — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const DAY = '2026年12月29日', q = (el, s) => el.querySelector(s), qa = (el, s) => [...el.querySelectorAll(s)], esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const T = (name, en, desc, prompt, tags, source, more) => Object.assign({ name, en, desc, prompt, tags }, source ? { source, checked:DAY } : {}, more || {});
/* 出典（全部、公式の説明） */
const YT = 'https://support.google.com/youtube/answer/', NF = ['Netflix：日本語の字幕の作り方', 'https://partnerhelp.netflixstudios.com/hc/en-us/articles/215767517-Japanese-Timed-Text-Style-Guide'], FF = ['FFmpeg：フィルターの説明', 'https://ffmpeg.org/ffmpeg-filters.html'],
  OM = ['Google：Gemini Omni Flash の説明', 'https://aistudio.google.com/docs/omni'], GV = ['Google：動画生成モデルの一覧', 'https://aistudio.google.com/docs/video'], SR = ['OpenAI：Sora の終了について', 'https://help.openai.com/en/articles/20001152-what-to-know-about-the-sora-discontinuation'],
  RW = ['Runway：使える動画モデルの一覧', 'https://docs.dev.runwayml.com/guides/models/'], RP = ['Runway Academy：指示の書き方', 'https://academy.runwayml.com/prompt-guide'], KL = ['Kling：VIDEO 3.0 の公開のお知らせ', 'https://kling.ai/release-note/release-notes/whbvu8hsip?type=dialog'],
  YE = ['YouTube ヘルプ：推奨のアップロード設定', YT + '1722171?hl=ja'], YS = ['YouTube ヘルプ：3分のショート', YT + '15424877?hl=ja'];

/* ---- 見本の部品（この辞典は kit.css を読まないので、ここで決める） ---- */
const CSS = `<style>
.stage:has(> .stage-inner > .nx-video-k){ height:auto; min-height:0; } .stage:has(> .stage-inner > .nx-video-k) > .stage-inner{ position:static; display:block; }
.nx-video-k{ display:grid; gap:12px; padding:16px; font:500 13.5px/1.6 var(--font); color:var(--stage-ink); min-width:0; } .nx-video-k > *{ min-width:0; }
.nx-video-k label{ display:grid; gap:4px; font-weight:700; }
.nx-video-two{ display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:16px; } .nx-video-two > *{ min-width:0; display:grid; gap:10px; align-content:start; }
.nx-video-row{ display:flex; flex-wrap:wrap; gap:6px; align-items:center; }
.nx-video-row button{ min-height:44px; min-width:44px; padding:6px 14px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font:700 13px/1.4 var(--font); cursor:pointer; }
.nx-video-row button[aria-pressed=true]{ background:var(--text); border-color:var(--text); color:var(--surface); }
.nx-video-k :is(button, input, select, textarea):focus-visible{ outline:3px solid var(--accent); outline-offset:2px; }
.nx-video-k :is(textarea, select){ width:100%; box-sizing:border-box; min-width:0; min-height:44px; padding:8px 10px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font:500 14px/1.6 var(--font); }
.nx-video-k input[type=range]{ width:100%; height:44px; margin:0; accent-color:var(--accent); }
.nx-video-v{ padding:10px 14px; border-radius:4px; background:var(--surface); color:var(--text); border-left:5px solid var(--border-strong); font-size:13.5px; } .nx-video-v.ok{ border-color:var(--ok); } .nx-video-v.warn{ border-color:var(--warn); } .nx-video-v.bad{ border-color:var(--bad); }
.nx-video-o{ margin:0; padding:10px 14px; border-radius:4px; background:var(--surface); color:var(--text); font:12.5px/1.7 var(--mono); white-space:pre-wrap; overflow-wrap:anywhere; }
.nx-video-p{ display:block; width:100%; height:auto; border-radius:4px; background:#1f2328; }
.nx-video-cuts{ display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:8px; } .nx-video-cuts > div{ display:grid; gap:4px; font-weight:700; } .nx-video-cuts .on svg{ box-shadow:0 0 0 3px var(--accent); }
@media (max-width:640px){ .nx-video-two{ grid-template-columns:minmax(0, 1fr); } .nx-video-k{ padding:12px; } .nx-video-cuts{ grid-template-columns:repeat(2, minmax(0, 1fr)); } }
</style>`;
const box = (h) => CSS + `<div class="nx-video-k">${h}</div>`, verdict = (el, c, h) => { el.className = 'nx-video-v v ' + c; el.innerHTML = h; };
const pick = (el, labels, fn, start = 0) => { el.classList.add('nx-video-row'); el.setAttribute('role', 'group'); el.innerHTML = labels.map((l, i) => `<button type="button" aria-pressed="${i === start}">${l}</button>`).join('');
  const on = (e) => { const b = e.target.closest('button'); if (!b) return; const bs = qa(el, 'button'); bs.forEach((x) => x.setAttribute('aria-pressed', x === b)); fn(bs.indexOf(b)); }; el.addEventListener('click', on); return () => el.removeEventListener('click', on); };
// 1こまごとに呼ぶ。t は秒。止める関数を返す
const loop = (fn) => { let id = 0, last = performance.now(), t = 0; const go = (now) => { t += Math.min(.1, (now - last) / 1000); last = now; fn(t); id = requestAnimationFrame(go); }; id = requestAnimationFrame(go); return () => cancelAnimationFrame(id); };
const svg = (w, h, inner, label, cls = '') => `<svg class="nx-video-p ${cls}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${inner}</svg>`;
const man = (x, y, s, c = '#d6532f') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12-42h10V0h-12zM2-42h10L14 0H2z" fill="#2e4a86"/><path d="M-19-88q0-14 14-14H5q14 0 14 14l3 48h-44z" fill="${c}"/><path d="M-20-86l-6 36M20-86l6 36" stroke="${c}" stroke-width="8" stroke-linecap="round"/><circle cy="-119" r="17" fill="#f3cbae"/><path d="M-18-117q-2-22 18-22t18 22q-4-10-18-11t-18 11" fill="#2a2f3a"/></g>`;
const town = (w = 320) => `<path d="M0 0h${w}v180H0z" fill="#a9d3e6"/><path d="M0 122l50-40 44 30 60-52 58 48 44-30 64 44v60H0z" fill="#6fa3b0"/><path d="M0 140h${w}v40H0z" fill="#8bae62"/><path d="M20 96h42v44H20zM232 86h50v54h-50z" fill="#f0e4d2"/><path d="M14 98l27-22 27 22zM226 88l31-24 31 24z" fill="#a2543a"/>`;

/* ---- 1：テロップの読める長さ ---- */
const D1 = { name:'テロップの長さが足りるか計算する', en:'Reading speed checker', wide:true, replay:false, tags:['体験','字幕','読みやすさ'],
  desc:'文字数を秒数で割ると、読む速さが出ます。Netflix の日本語の決まりは、外国語の訳の字幕が<b>1秒に4文字まで</b>、耳の聞こえにくい人向けの字幕が<b>1秒に7文字まで</b>。文と秒数を変えて、間に合うかを見ます。',
  prompt:'この字幕データを調べて、1秒に4文字をこえる行を表にして。直し方は「言葉を短くする」を先にし、次に「表示を前後にのばす」。直した文は、意味が変わっていないか分かるように、元の文と並べて見せて。', source:[NF], checked:DAY,
  demo:box('<label>テロップの文<textarea class="tx" rows="2">駅から歩いて5分の\n小さなパン屋を紹介します</textarea></label><label>出しておく時間 <span class="n"></span><input type="range" class="sec" min="0.5" max="8" step="0.5" value="3"></label><div class="v" aria-live="polite"></div>'),
  init:(root) => { const tx = q(root, '.tx'), r = q(root, '.sec'), v = q(root, '.v'); const run = () => { const ls = (tx.value || tx.textContent).split('\n').filter(Boolean), n = [...ls.join('')].reduce((a, c) => a + (/[\x20-\x7e]/.test(c) ? .5 : 1), 0), s = +r.value, k = n / s, long = ls.some((l) => [...l].length > 16);
      q(root, '.n').textContent = s + '秒'; verdict(v, k <= 4 ? 'ok' : k <= 7 ? 'warn' : 'bad', `<b>${n}文字 ÷ ${s}秒 ＝ 1秒に${k.toFixed(1)}文字。</b> ${k <= 4 ? 'ゆっくり読めます。' : k <= 7 ? '急いで読む速さです。声と同じ言葉の字幕なら、ついていけます。' : '読み終わる前に消えます。'}<br>1秒4文字にするなら、${Math.ceil(n / 4 * 2) / 2}秒出します。${long ? '<br>1行が16文字をこえています。意味の切れ目で改行します。' : ''}${ls.length > 2 ? '<br>3行以上あります。2行までに分けます。' : ''}`); };
    tx.oninput = r.oninput = run; run(); return () => { tx.oninput = r.oninput = null; }; } };

/* ---- 2：字幕の時間をずらす ---- */
const SRT = '1\n00:00:01,200 --> 00:00:03,600\nおはようございます。\n\n2\n00:00:04,000 --> 00:00:07,000\n今日は、朝のパンを焼きます。';
const D2 = { name:'字幕の時間を、まとめてずらす', en:'Subtitle time shift', wide:true, replay:false, tags:['体験','SRT','字幕'],
  desc:'字幕が全部同じだけ早い・おそい時は、<b>時間を足し引きするだけ</b>で直ります。SRT は「番号、始まり --> 終わり、文」の3つをくり返す文字だけのファイル。つまみを動かすと、時間の書きかえ方が見えます。',
  prompt:'この SRT ファイルの時間を、全部 0.8 秒おそくして。番号と文は1文字も変えない。0秒より前になる行があれば、0秒にして教えて。直したあと、最初と最後の3つを、直す前と並べて見せて。', source:[['YouTube ヘルプ：字幕ファイルの形式', YT + '2734698?hl=ja']], checked:DAY,
  demo:box('<label>ずらす時間 <span class="n"></span><input type="range" class="r" min="-2" max="5" step="0.1" value="0.8"></label><pre class="nx-video-o o"></pre><div class="v"></div>'),
  init:(root) => { const r = q(root, '.r'); const run = () => { const d = Math.round(+r.value * 1000); let cut = 0; const out = SRT.replace(/(\d\d):(\d\d):(\d\d),(\d\d\d)/g, (m, h, mi, s, ms) => { let x = ((+h * 60 + +mi) * 60 + +s) * 1000 + +ms + d; if (x < 0){ x = 0; cut++; } const p = (n, w = 2) => String(n).padStart(w, '0'); return `${p(Math.floor(x / 3600000))}:${p(Math.floor(x / 60000) % 60)}:${p(Math.floor(x / 1000) % 60)},${p(x % 1000, 3)}`; });
      q(root, '.n').textContent = `${d > 0 ? '＋' : d < 0 ? '−' : ''}${Math.abs(d / 1000).toFixed(1)}秒`; q(root, '.o').textContent = out; verdict(q(root, '.v'), cut ? 'warn' : 'ok', cut ? '<b>0秒より前になる時間があります。</b>0秒で止めました。' : d ? `<b>全部の行を ${Math.abs(d / 1000).toFixed(1)}秒 ${d > 0 ? 'おそく' : '早く'}しました。</b>だんだんずれていく時は、この方法では直りません。フレームレートのちがいを調べます。` : '<b>元のままです。</b>'); };
    r.oninput = run; run(); return () => { r.oninput = null; }; } };

/* ---- 3：拍に合わせたカットの長さ ---- */
const D3 = { name:'曲の速さから、カットの長さを決める', en:'Cutting to the beat', wide:true, replay:false, tags:['体験','テンポ','BGM'],
  desc:'曲の速さ（BPM）は、1分に打つ拍の数。<b>60÷BPM</b> が1拍の秒数です。4拍・8拍ごとに切ると、映像と音がそろいます。見本は、色の変わる所がカット、上の点が拍です。',
  prompt:'このBGMは 120 BPM。4拍ごとにカットを変える編集表を作って。動画は30秒。列は、カット番号、始まり、終わり、長さ、入れる映像。サビに入る所だけ2拍ごとにして。30fps で切れる秒数に丸めて、ずれが1コマより大きい所に印を付けて。',
  demo:box('<div class="p"></div><label>曲の速さ <span class="n"></span><input type="range" class="r" min="60" max="180" step="5" value="120"></label><div class="b"></div><div class="v"></div>'),
  init:(root) => { let beats = 4, stop = null; const r = q(root, '.r'), COL = ['#2f6690', '#d6913a', '#4f8a6b', '#b5533c'];
    const draw = () => { const bpm = +r.value, one = 60 / bpm, len = one * beats, W = 320, sec = 8; q(root, '.n').textContent = bpm + ' BPM';
      const cuts = Array.from({ length:Math.ceil(sec / len) }, (_, i) => `<rect x="${i * len / sec * W}" y="34" width="${Math.min(len, sec - i * len) / sec * W}" height="40" fill="${COL[i % 4]}" stroke="#1f2328" stroke-width="1.5"/>`).join(''), dots = Array.from({ length:Math.ceil(sec / one) }, (_, i) => `<circle cx="${i * one / sec * W + 4}" cy="20" r="${i % beats ? 2.2 : 4.5}" fill="#fff"/>`).join('');
      q(root, '.p').innerHTML = svg(W, 90, cuts + dots + '<path class="h" d="M0 8v74" stroke="#ffd866" stroke-width="3"/><text x="314" y="87" text-anchor="end" font-size="11" fill="#fff">8秒</text>', `${bpm}BPM で${beats}拍ごとに切った帯`);
      verdict(q(root, '.v'), len < .4 ? 'warn' : '', `<b>1拍 ${one.toFixed(2)}秒、${beats}拍で ${len.toFixed(2)}秒。</b>30秒の動画なら、カットは約${Math.round(30 / len)}個。30fps では1カット ${(len * 30).toFixed(1)} コマ。${len < .4 ? '<br>明るい絵と暗い絵を交互に置くと、点滅に見えます。明るさの近い絵を並べます。' : ''}`); };
    const off = pick(q(root, '.b'), ['1拍ごと', '2拍ごと', '4拍ごと', '8拍ごと'], (i) => { beats = [1, 2, 4, 8][i]; draw(); }, 2); r.oninput = draw; draw();
    if (!calm()) stop = loop((t) => { const h = q(root, '.h'); if (h) h.setAttribute('transform', `translate(${t % 8 / 8 * 320} 0)`); }); return () => { off(); r.oninput = null; if (stop) stop(); }; } };

/* ---- 4：書き出しの大きさ ---- */
const BR = [['720p', 5, 7.5], ['1080p', 8, 12], ['1440p', 16, 24], ['4K', 40, 60]];
const D4 = { name:'書き出したファイルの大きさを見積もる', en:'File size estimator', wide:true, replay:false, tags:['体験','書き出し','ビットレート'],
  desc:'ファイルの大きさは、<b>（映像＋音声のビットレート）×秒数÷8</b> で決まります。映像の数字は YouTube がすすめる値（4K は幅の中ほど）、音声はステレオの384kbps で計算します。長さと画質を変えて、送る時間も見ます。',
  prompt:'12分の動画を、メールで送れる 200MB より小さくしたい。1080p・30fps のままで、映像と音声のビットレートを計算し、2回通し（2-pass）の FFmpeg コマンドを書いて。書き出したあと、本当の大きさと、画質が落ちやすい場面を教えて。', source:[YE], checked:DAY,
  demo:box('<label>長さ <span class="n"></span><input type="range" class="r" min="1" max="60" value="10"></label><div class="a"></div><div class="b"></div><div class="v"></div>'),
  init:(root) => { let a = 1, b = 0; const r = q(root, '.r'); const run = () => { const m = +r.value, mb = (BR[a][1 + b] + .384) * m * 60 / 8, up = mb * 8 / 20 / 60; q(root, '.n').textContent = m + '分'; verdict(q(root, '.v'), mb > 4000 ? 'warn' : 'ok', `<b>約 ${mb >= 1000 ? (mb / 1000).toFixed(1) + 'GB' : Math.round(mb) + 'MB'}</b>（映像 ${BR[a][1 + b]}Mbps ＋ 音声 0.384Mbps）<br>上り 20Mbps の回線なら、送るのに約 ${up < 1 ? Math.max(1, Math.round(up * 60)) + '秒' : Math.round(up) + '分'}。${b ? '60fps は、30fps の1.5倍くらいになります。' : ''}`); };
    const x = pick(q(root, '.a'), BR.map((z) => z[0]), (i) => { a = i; run(); }, 1), y = pick(q(root, '.b'), ['24〜30fps', '48〜60fps'], (i) => { b = i; run(); }); r.oninput = run; run(); return () => { x(); y(); r.oninput = null; }; } };

/* ---- 5：横の動画を縦にする ---- */
const D5 = { name:'横の動画を縦に切る、3つの方法', en:'Reframing 16:9 to 9:16', wide:true, replay:false, tags:['動く','体験','縦動画'],
  desc:'横16:9 を縦9:16 に切ると、残る幅は<b>もとの約3分の1</b>。まん中で固定すると、動く人が外に出ます。<b>人を追う・上下に余白を付けて全部見せる</b>とくらべて、映像に合う方法を選びます。黄色い枠が、縦の画面に入る所です。',
  prompt:'この横動画を、縦9:16（1080×1920）にして。話している人の顔が、いつも画面の中央から左右15%の中に入るように、枠をゆっくり動かして追いかけて。枠の動きは急に止めず、画面の字幕は切れる前に消して、縦用に付け直して。',
  demo:box('<div class="b"></div><div class="nx-video-two" style="grid-template-columns:minmax(0, 1fr) minmax(0, .36fr)"><div class="p"></div><div class="s"></div></div><label>時間<input type="range" class="r" min="0" max="100" value="12"></label><div class="v"></div>'),
  init:(root) => { let k = 0, u = .12, stop = null; const r = q(root, '.r'), SAY = ['<b>まん中で固定。</b>人が左右に動くと、画面から出ます。動かない物の紹介向き。', '<b>人を追う。</b>人はいつも見えます。左右の様子は切れます。話す人・歩く人向き。', '<b>全部入れて、上下に余白。</b>切れませんが、人は小さくなります。画面の説明・図の動画向き。余白には題名を置けます。'];
    const draw = () => { const x = 160 + Math.sin(u * Math.PI * 2) * 112, w = 101.25, cx = k === 1 ? Math.max(w / 2, Math.min(320 - w / 2, x)) : 160, art = town() + man(x, 172, .82), f = k === 2 ? '<rect x="2" y="2" width="316" height="176" fill="none" stroke="#ffd866" stroke-width="4"/>' : `<path fill-rule="evenodd" d="M0 0h320v180H0zM${cx - w / 2} 0v180h${w}V0z" fill="#101418" opacity=".6"/><rect x="${cx - w / 2}" y="2" width="${w}" height="176" fill="none" stroke="#ffd866" stroke-width="4"/>`;
      q(root, '.p').innerHTML = svg(320, 180, art + f, '横の動画と、切り取る枠'); q(root, '.s').innerHTML = k === 2 ? svg(101.25, 180, `<path d="M0 0h102v180H0z" fill="#26313d"/><text x="50.6" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">町を歩く</text><svg x="0" y="61.5" width="101.25" height="57" viewBox="0 0 320 180">${art}</svg>`, '縦の画面：全部入れた時') : `<svg class="nx-video-p" viewBox="${cx - w / 2} 0 ${w} 180" role="img" aria-label="縦の画面に見える所">${art}</svg>`; };
    const say = () => verdict(q(root, '.v'), '', SAY[k]); const off = pick(q(root, '.b'), ['まん中で固定', '人を追う', '全部入れる'], (i) => { k = i; say(); draw(); }); r.oninput = () => { u = +r.value / 100; if (stop){ stop(); stop = null; } draw(); }; say(); draw();
    if (!calm()) stop = loop((t) => { u = (.12 + t / 7) % 1; r.value = u * 100; draw(); }); return () => { off(); r.oninput = null; if (stop) stop(); }; } };

/* ---- 6：絵コンテを、仮の動画として流す ---- */
const CUT = [['引き', '町の全景', town() + man(160, 160, .3)], ['中くらい', '店に入る人', town() + man(170, 176, 1)], ['寄り', '焼けたパン', '<path d="M0 0h320v180H0z" fill="#e8d3b4"/><path d="M0 128h320v52H0z" fill="#a9764a"/><ellipse cx="160" cy="112" rx="96" ry="46" fill="#c98238"/><path d="M104 96q16 22 8 44M150 82q18 26 8 60M200 88q14 22 6 48" stroke="#f0cd92" stroke-width="7" fill="none" stroke-linecap="round"/>'], ['寄り', '笑う人', '<path d="M0 0h320v180H0z" fill="#f0e4d2"/>' + man(160, 330, 2.1)]];
const D6 = { name:'絵コンテを、仮の動画として流す', en:'Animatic player', wide:true, replay:false, tags:['動く','体験','絵コンテ'],
  desc:'絵コンテに秒数を入れて順に流すと、<b>撮る前にテンポが分かります</b>。これを「Vコン」と呼びます。4つのカットの長さを変えて流し、長すぎる所をさがします。1つのカットで見せる物は1つにすると、短くても伝わります。',
  prompt:'この絵コンテ表（貼り付け）から、仮の動画を作るHTMLを書いて。各カットは、線だけの簡単な絵、カット番号、秒数、せりふを出す。再生・停止・1カットずつ送るボタンを付ける。合計が30秒をこえたら、こえた秒数を赤で出して。',
  demo:box('<div class="p"></div><div class="c nx-video-cuts"></div><div class="nx-video-row"><button type="button" class="go">流す</button></div><div class="v" aria-live="polite"></div>'),
  init:(root) => { const sec = [3, 3, 2, 2]; let id = 0, on = -1; const show = (i) => { on = i; q(root, '.p').innerHTML = svg(320, 180, CUT[Math.max(0, i)][2] + `<path d="M0 156h320v24H0z" fill="#101418" opacity=".78"/><text x="12" y="173" font-size="13" font-weight="700" fill="#fff">カット${Math.max(0, i) + 1}　${CUT[Math.max(0, i)][0]}：${CUT[Math.max(0, i)][1]}</text>`, '仮の動画の画面'); qa(root, '.c > div').forEach((d, j) => d.classList.toggle('on', j === i)); };
    const list = () => { q(root, '.c').innerHTML = CUT.map((c, i) => `<div>${svg(320, 180, c[2], c[1])}<span>${i + 1}・${c[0]}　${sec[i]}秒</span><span class="nx-video-row"><button type="button" data-i="${i}" data-d="-0.5" aria-label="カット${i + 1}を短くする">−</button><button type="button" data-i="${i}" data-d="0.5" aria-label="カット${i + 1}を長くする">＋</button></span></div>`).join('');
      const a = sec.reduce((x, y) => x + y, 0); verdict(q(root, '.v'), a <= 10 ? 'ok' : 'warn', `<b>合計 ${a}秒。</b>${a <= 10 ? '目標の10秒に入っています。' : `目標の10秒より ${a - 10}秒 長いです。同じ事を2回見せているカットから短くします。`}`); };
    const stop = () => { clearTimeout(id); id = 0; q(root, '.go').textContent = '流す'; }; const step = (i) => { if (i >= CUT.length){ stop(); show(0); return; } show(i); id = setTimeout(() => step(i + 1), sec[i] * 1000); };
    const click = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('go')){ if (id) stop(); else { b.textContent = '止める'; step(0); } return; } const i = +b.dataset.i, d = +b.dataset.d; sec[i] = Math.max(.5, Math.min(8, sec[i] + d)); list(); const nb = q(root, `.c [data-i="${i}"][data-d="${b.dataset.d}"]`); if (nb && nb.focus) nb.focus(); show(Math.max(0, on)); };
    const k = q(root, '.nx-video-k'); k.addEventListener('click', click); list(); show(0); return () => { stop(); k.removeEventListener('click', click); }; } };

/* ---- 7：1カットの指示を、秒で組み立てる ---- */
const CAM = ['カメラは固定', 'カメラがゆっくり近づく', 'カメラが横から並んで動く'], ACT = ['いすに座っている', '窓の外に気づいて顔を上げる', '立ち上がる', '窓を開ける', '風で髪がゆれ、少し笑う'];
const D7 = { name:'1カットの動きを、秒で組み立てる', en:'Timed prompt builder', wide:true, replay:false, tags:['体験','生成AI','指示'],
  desc:'動画生成AIには、<b>動きを順番に、秒を付けて</b>書く方法があります。Runway の説明では、おおよその時刻を付けた書き方で、動きの順番を調整できます。長さに対して動きが多すぎると、とばされます。動きの数と長さのつり合いを見ます。',
  prompt:'次の内容で、8秒の動画の指示を書いて。カメラは固定。0〜3秒：女性がいすに座り、本を読む。3〜5秒：窓の外の音に気づいて顔を上げる。5〜8秒：本を閉じて、少し笑う。1つの部屋、1人だけ、カットは変えない。光は左の窓からの午後の光。', source:[RP], checked:DAY,
  demo:box('<div class="c"></div><label>長さ <span class="n"></span><input type="range" class="r" min="4" max="15" value="8"></label><label>動きの数 <span class="m"></span><input type="range" class="a" min="1" max="5" value="3"></label><pre class="nx-video-o o"></pre><div class="v"></div>'),
  init:(root) => { let c = 0; const r = q(root, '.r'), a = q(root, '.a'); const run = () => { const s = +r.value, n = Math.round(+a.value), one = s / n, f = (x) => { const y = Math.round(x * 2) / 2; return y % 1 ? y.toFixed(1) : String(y); }; q(root, '.n').textContent = s + '秒'; q(root, '.m').textContent = n + 'つ';
      q(root, '.o').textContent = `${CAM[c]}。カットは変えない。\n` + ACT.slice(0, n).map((t, i) => `${f(i * one)}〜${f((i + 1) * one)}秒：女性が${t.replace(/^風で/, '窓辺に立ち、風で')}。`).join('\n') + '\n場所：午後の光が左から入る、木の部屋。人物は1人だけ。';
      verdict(q(root, '.v'), one >= 2 ? 'ok' : one >= 1.5 ? 'warn' : 'bad', `<b>動き1つに ${one.toFixed(1)}秒。</b>${one >= 2 ? '1つずつ見せられる長さです。' : one >= 1.5 ? '少しいそがしい長さです。大事でない動きを1つ外します。' : 'つめこみすぎです。2つのカットに分けて作り、編集でつなぎます。'}（見本の目安で、モデルの決まりではありません）`); };
    const off = pick(q(root, '.c'), CAM, (i) => { c = i; run(); }); r.oninput = a.oninput = run; run(); return () => { off(); r.oninput = a.oninput = null; }; } };

/* ================= 企画 ================= */
NX.add('plan', { before:'公開・改善', title:'撮る前に、紙の上で直す', note:'撮り直しより、紙の上の直しの方が早く済みます。', items:[ D6,
  T('ひとことで言う（ログライン）', 'Logline', '「だれが、何に困り、どう変わるか」を<b>1文で書いた物</b>。1文にできない時は、伝えたい事が2つ以上ある。台本より先に決め、カットを残すか迷った時の物差しに使う。', '30秒の動画の内容（貼り付け）を、「だれが・何に困り・どう変わるか」の1文にして。40文字以内で3案。次に、この1文に関係のない場面を台本から選んで、削ってよい理由を付けて。', ['企画','構成']),
  T('予備のカットを決めておく', 'Safety shots / coverage', 'つなぎに困った時の「逃げ道」の映像。<b>手もと、横顔、部屋の全体、外の景色</b>を、それぞれ10秒くらい多めに撮る。言いまちがいを切った所にかぶせると、つなぎ目が見えない。', 'この台本（貼り付け）の撮影で、予備に撮るカットを10個選んで。どの場面のつなぎを助けるか、サイズ、撮る秒数を表にして。撮影時間が足りない時に、先に撮る順番も付けて。', ['撮影','編集']),
  T('画面録画の段取り', 'Screen recording plan', 'アプリの使い方を見せる動画では、録る前に<b>見せたい操作・見せない物・文字の大きさ</b>を決める。通知、本名、メールアドレス、ほかのタブが写りやすい。録画用の見本データを作り、同じ操作を2回録ると安心。', 'このアプリの紹介動画（45秒）の画面録画の手順を作って。操作は3つまで。録る前の準備（通知を切る、見本データに変える、画面の拡大率を上げる）も書く。写ってはいけない物の確かめ表も付けて。', ['アプリ紹介','注意']),
  T('素材のファイル名と置き場所', 'Footage naming', '映像・音・画像・書き出しを、<b>最初に4つのフォルダに分ける</b>。名前は「日付_場面_カット_回数」。編集を始めたあとで動かすと、編集ソフトが素材を見失う。元の素材は上書きしない。', '動画の素材を整理するフォルダの形を決めて。映像、音、画像、編集ファイル、書き出しに分ける。名前は「20261229_01_03_2」の形。今あるファイルを移す計画を表で見せて、私がよいと言うまで動かさないで。同じ名前があれば止めて。', ['整理','ファイル']),
  T('音を消して見ても伝わるか', 'Sound-off check', '電車の中などでは、音を出さずに見る人がいる。音を消して最後まで流し、<b>だれが何をしているか、次に何をすればよいか</b>が分かるかを見る。逆に、画面を見ずに音だけでも聞いてみる。', 'この台本（貼り付け）を、音が出ない時の目で調べて。声だけで伝えている大事な事を全部さがし、画面の文字・動き・図のどれで補うかを表にして。文字は1画面に16文字×2行まで。', ['字幕','確かめ方']),
] });

/* ================= 編集 ================= */
NX.add('edit', { title:'つなぎを自然にする', note:'見ている人に「切れた」と感じさせないための工夫です。', items:[
  T('動きの途中で切る', 'Cutting on action', '座る、ドアを開ける、ふり向く。<b>動いている最中に</b>次のカットへ変えると、目が動きを追うので、つなぎ目に気づきにくい。同じ動きを、引きと寄りで2回撮っておく。', '2つの映像（引きと寄り）をつないで。いすに座る動きの途中、腰が下がり始めた所で切り、寄りの同じ瞬間から始める。手の位置が合う組み合わせを3つ候補に出し、前後10コマずつの一覧の画像も作って。', ['カット','自然']),
  T('カットの間で、物の位置をそろえる', 'Continuity', 'カットが変わったら、コップの中身が増えている。こういう食いちがいは目立つ。<b>手に持つ物、時計、飲み物の量、髪、光の向き</b>を、カットの始まりと終わりで見くらべる。AIで作った映像では、とくに起きやすい。', 'つながる2つのカットの、終わりの1枚と始まりの1枚を取り出して、左右に並べた画像を作って。場所のちがう物、持ち物、服、時計、光の向きを表にして。直せる方法（切る位置を変える、別のカットをはさむ）も書いて。', ['確かめ方','生成AI']),
  T('前後に「のりしろ」を残す', 'Handles', '使う所の前と後ろに、<b>1秒くらい余分な映像</b>を残しておく。クロスディゾルブのように2つの絵を重ねるつなぎは、この余分が無いと作れない。AIで動画を作る時も、使う長さより少し長く作る。', '使う場面を切り出すコマンドを書いて。表（貼り付け）の始まりと終わりに、前後1秒ずつの余分を付ける。動画の先頭や最後で足りない時は、足りるだけにして記録する。元のファイルは変えないで。', ['切り出し','準備']),
  T('場所を見せ直す', 'Re-establishing shot', '寄りのカットが続くと、<b>人の位置関係が分からなくなる</b>。場面の途中で、もう一度、部屋の全体を見せる。新しい人が入って来た時、席を立った時が入れどころ。', 'この会話の場面（カット表を貼り付け）を見て、部屋の全体を見せ直すカットを入れる場所を選んで。寄りが4つ以上続く所と、人の位置が変わる所を優先して。入れる長さは2秒くらい。理由も1行で書いて。', ['カット','会話']),
  T('書き出す前に、通して1回見る', 'Final watch-through', '直した所だけを見ていると、全体の流れのおかしさに気づかない。<b>止めずに最後まで見て、気になった時刻だけを書く</b>。次に、スマホの大きさ、音なし、音だけの3回を見る。', '書き出した動画を調べて。1コマだけの黒い画面、音が無い所、音割れ、同じ映像のくり返しを、FFmpeg で見つけて時刻の表にして。機械では分からない「話の流れ・字幕の誤字・権利」は、私が見る項目として分けて書いて。', ['確かめ方','書き出し'], [FF], { code:'# 黒い画面と、音の無い所をさがす\nffmpeg -i video.mp4 -vf blackdetect=d=0.1 -af silencedetect=n=-50dB:d=1 -f null -', codeLabel:'FFmpegコマンド' }),
] });

/* ================= 字幕 ================= */
NX.add('telop', { title:'字幕を、読める形にする', note:'秒数・切れ目・ファイルの形の3つをそろえます。', items:[ D1, D2,
  T('字幕は、意味の切れ目で改行する', 'Line breaks by meaning', '「パン屋／さんへ行く」のように、<b>言葉の途中で改行すると読み直しが起きる</b>。文字数で機械的に切らず、「〜は」「〜を」「、」のあとで切る。人の名前、数と単位は分けない。', 'この字幕（貼り付け）の改行を直して。1行16文字まで、最大2行。言葉の途中、名前、「5 分」のような数と単位の間では切らない。2行に入らない時は、文を2枚に分ける。変えた所だけを、前と後で並べて見せて。', ['改行','日本語'], [NF]),
  T('焼き込む字幕と、切り替えられる字幕', 'Open captions vs closed captions', '<b>焼き込み</b>は、映像に文字を描く方法。どこでも同じに見えるが、消せず、直すには書き出し直しになる。<b>切り替え式</b>は、字幕ファイルを別に付ける方法。見る人が消したり、翻訳したりできる。長い動画は切り替え式が向く。', '同じ字幕ファイル subs.srt から、2つの動画を作って。①映像に焼き込んだ物（SNSの短い動画用） ②字幕を切り替えられる物（MP4の中に入れる）。元の映像の画質をなるべく落とさないコマンドにして、ちがいも説明して。', ['字幕','FFmpeg'], [FF], { code:'# 焼き込む（映像を作り直す）\nffmpeg -i input.mp4 -vf "subtitles=subs.srt" -c:a copy burned.mp4\n# 切り替え式にして入れる（映像はそのまま）\nffmpeg -i input.mp4 -i subs.srt -map 0 -map 1 -c copy -c:s mov_text soft.mp4', codeLabel:'FFmpegコマンド' }),
  T('だれの声か、何の音かも書く字幕', 'SDH subtitles', '耳の聞こえにくい人や、音を出せない人のための字幕。せりふに加えて、<b>話している人の名前、電話の音、拍手</b>なども書く。Netflix の日本語の決まりでは、1行16文字、2行まで、1秒に7文字まで。', 'この字幕に、音の情報を足して。画面に顔が写っていない人のせりふには（名前）を付ける。話に関係のある音だけを［ドアが開く音］のように書く。BGMは、雰囲気が変わる所だけ。1行16文字、2行まで。', ['アクセシビリティ','字幕'], [NF]),
  T('字幕と、画面の文字が重なる時', 'Subtitle collision', '名前のテロップや商品の説明の上に、字幕が重なると両方読めない。<b>その間だけ字幕を上に動かす</b>か、テロップの方を先に消す。いつもの場所は下の中央に決め、動かすのは必要な所だけにする。', '字幕（SRT）とテロップの表（出る時刻、消える時刻、場所）を見くらべて、重なる所を全部見つけて。重なる時間が1秒より短ければ、テロップを早く消す。長ければ、字幕を上へ動かす。直した表と、動かした数を教えて。', ['配置','確かめ方'], [NF]),
] });

/* ================= 音 ================= */
NX.add('audio', { title:'音を仕上げる手順', note:'録る → そろえる → 確かめる、の順に進めます。', items:[ D3,
  T('音割れ（クリッピング）', 'Clipping', '入る音が大きすぎて、<b>波の頭が平らに切れた</b>状態。バリバリという音になり、あとから元には戻しにくい。録る前に一番大きな声を出し、目もりの上に余裕を残す。割れた所は、撮り直すか、別の回の声に差し替える。', '録音した voice.wav を調べて。音割れの疑いがある所を、時刻と長さの表にして。つづけて、静かすぎる所も同じ表に入れて。直す前に、撮り直した方がよい所と、処理で目立たなくできる所を分けて。', ['録音','失敗']),
  T('音量を2回に分けてそろえる', 'Two-pass loudness normalization', '1回目で動画全体の大きさを<b>測り</b>、2回目でその数字を使って<b>そろえる</b>方法。FFmpeg の loudnorm は、1回でも動くが、測った値を渡すと、全体を同じ割合で上げ下げするので、静かな所が急に大きくなりにくい。', 'input.mp4 の音量を2回通しでそろえて。1回目で測った値を表で見せ、2回目のコマンドに入れて。目標は -14 LUFS、トゥルーピークは -1。映像は作り直さずにコピー。最後にもう一度測って、目標との差を教えて。', ['音量','FFmpeg'], [FF], { code:'# 1回目：測る（最後に JSON で数が出る）\nffmpeg -i input.mp4 -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null -\n# 2回目：測った数を入れる（下の数は例）\nffmpeg -i input.mp4 -af loudnorm=I=-14:TP=-1:LRA=11:measured_I=-20.3:measured_TP=-4.1:measured_LRA=6.2:measured_thresh=-30.6:linear=true -ar 48000 -c:v copy output.mp4', codeLabel:'FFmpegコマンド' }),
  T('1分をこえるショートの音楽', 'Music in Shorts over one minute', 'YouTube では、<b>1分をこえるショートに Content ID の申し立てが付くと、世界中で再生できなくなる</b>。3分のショートでも、多くの曲は使える長さが90秒まで。長いショートは、オーディオライブラリの曲か、許可のある曲を使う。', 'このショート動画（2分10秒）で使っている曲を表にして。曲名、手に入れた場所、使ってよい条件、使っている秒数、証拠になるページ。条件が分からない曲には印を付け、YouTube オーディオライブラリからさがす時の言葉を3つ出して。', ['権利','ショート'], [YS]),
] });

/* ================= 書き出しと公開 ================= */
NX.add('spec', { title:'縦横・書き出し・公開の決まり', note:'公開先の決まりは変わります。確認日を見て、投稿の前に公式の説明を開いてください。', items:[ D5, D4,
  T('YouTube に上げる時の書き出し設定', 'YouTube upload settings', '入れ物は <b>MP4</b>、映像は H.264、音は AAC-LC の48kHz。フレームレートは<b>撮った時のまま</b>にする。MP4 の目次（moov atom）を先頭に置く faststart も、公式の案内に入っている。', 'この動画を YouTube 用に書き出して。MP4、H.264（High）、撮った時と同じフレームレート、色は BT.709、音は AAC 48kHz 384kbps、目次を先頭に。書き出したあと、ffprobe で1つずつ確かめて、合わない所を表にして。', ['書き出し','YouTube'], [YE], { code:'ffmpeg -i master.mov -c:v libx264 -profile:v high -crf 18 -pix_fmt yuv420p \\\n  -c:a aac -b:a 384k -ar 48000 -movflags +faststart youtube.mp4', codeLabel:'FFmpegコマンド' }),
  T('ショートとして扱われる条件', 'What counts as a Short', 'YouTube では、<b>3分以内で、正方形か縦長</b>の動画がショートになる。ふつうの動画として出したい短い動画は、16:9 の横長にすれば、ショートに入らない。', 'この3本の動画（長さと大きさを貼り付け）が、YouTube でショートに入るかを公式の条件で判定して。理由と、反対の扱いにしたい時に変える所を表にして。公式ヘルプのページと、調べた日も書いて。', ['ショート','YouTube'], [YS]),
  T('チャプターが出ない時に見る所', 'Chapter requirements', '説明欄に時刻を書いても、条件がそろわないとチャプターにならない。<b>最初が 00:00、3つ以上を早い順に、1つが10秒以上</b>。この3つを順に見る。', 'この説明欄の時刻（貼り付け）が、YouTube のチャプターの条件に合うか調べて。最初が 00:00 か、3つ以上あるか、早い順か、どれも10秒以上あるか。だめな行を直し、見出しは12文字以内にして。', ['YouTube','説明欄'], [['YouTube ヘルプ：動画チャプター', YT + '9884579?hl=ja']]),
  T('終わりの画面のために、最後を空ける', 'End screen space', 'YouTube の終了画面は、<b>最後の5〜20秒</b>に出せる。動画の長さは25秒以上が必要。最後まで話や文字がつまっていると、ボタンが重なる。はじめから、動きの少ない絵を置く時間を台本に入れる。', '動画の最後に、12秒の終わりの場面を足す台本にして。右側に次の動画、左下に登録のボタンを置く予定なので、その2か所には文字と顔を置かない。話は最初の4秒で終わらせて、残りは静かな映像と音楽にして。', ['YouTube','構成'], [['YouTube ヘルプ：終了画面', YT + '6388789?hl=ja']]),
  T('サムネイルのテストは、何で勝ちが決まるか', 'Thumbnail test metric', 'YouTube の比較テストは、<b>最大3つ</b>のタイトルとサムネイルをくらべ、<b>総再生時間</b>が一番長い物を選ぶ。クリックの多さではない。ショートは対象外。中身とちがう大げさな絵は、押されてもすぐ閉じられるので、この方法では勝ちにくい。', 'この動画のサムネイルを、テスト用に3案作る。1案ごとに変える所を1つだけにして（顔の有無、文字の数、背景の色）。動画の中に無い物は入れない。結果を見る時に、何が分かれば次に生かせるかも書いて。', ['YouTube','くらべる'], [['YouTube ヘルプ：タイトルとサムネイルのテスト', YT + '13861714?hl=ja']]),
  T('光の点滅を、1秒に3回までにする', 'Flash safety', '強い点滅は、発作を起こす人がいる。Web の決まり（WCAG）は、<b>どの1秒を取っても、点滅は3回まで</b>。フラッシュ、ストロボ、白黒の速い切り替えに注意する。FFmpeg の photosensitivity は点滅を弱めるが、安全を保証する道具ではない。', 'この動画で、明るさが急に変わる所を1秒ごとに数えて。1秒に3回をこえる所の時刻を表にして。直し方は、①切り替えを遅くする ②明るさの差を小さくする ③その場面を外す、の順で。直したあと、もう一度数えて。', ['安全','アクセシビリティ'], [['W3C：3回の閃光（WCAG 2.2）', 'https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html'], FF]),
  T('サイトの背景に流す動画', 'Background video', '自動で流すには、<b>音を消す（muted）</b>のが条件。iPhone で全画面に開かないようにするには playsinline も付ける。文字の後ろに置く時は、止めるボタンと、動きを減らす設定の人に見せる静止画を用意する。', 'トップの背景に動画を流して。muted・loop・playsinline・poster を付け、止めるボタンを右下に置く。動きを減らす設定の人には、動画を読みこまず静止画だけにする。文字の下には暗い色を重ね、どの場面でも読めるかを5か所で確かめて。', ['Web','HTML'], [['WebKit：iOS の動画の決まり', 'https://webkit.org/blog/6784/new-video-policies-for-ios/'], ['MDN：video 要素', 'https://developer.mozilla.org/ja/docs/Web/HTML/Reference/Elements/video']], { code:'<video autoplay muted loop playsinline poster="first.jpg" aria-hidden="true">\n  <source src="bg.mp4" type="video/mp4">\n</video>', codeLabel:'HTML' }),
] });

/* ================= 動画生成AI ================= */
NX.add('ai', { before:'カメラの動き', title:'動画生成AIの今と、頼み方の手順', note:'サービスの終了・名前・長さは変わりやすい所です。<b>2026年12月29日に公式のページで確かめた内容</b>を書いています。', items:[ D7,
  T('終わったサービスと、代わりを調べる', 'Service shutdowns', 'OpenAI の <b>Sora は、アプリとWebが2026年4月26日、APIが9月24日に終わった</b>。Google の Gemini API でも、Veo 3.1 の Preview 版が10月22日に終わり、Gemini Omni Flash への移行をすすめている。古い記事の手順は、まず今も使えるかを確かめる。', 'この記事の手順（貼り付け）が、今も使えるか調べて。出てくるサービスとモデルの名前ごとに、公式ページで「使える・終わった・名前が変わった」を確かめ、ページのアドレスと日付を表にして。公式ページで見つからない物は「不明」と書いて。', ['最新','注意'], [SR, GV]),
  T('1回で作れる長さは、モデルで違う', 'Clip length limits', '「AIの動画は数秒だけ」とは限らない。Gemini Omni Flash と Kling 3.0 は<b>3〜15秒</b>。Runway の一覧には、60秒まで選べるモデルもある。長く作れても、人や物の形は後半でくずれやすいので、短いカットをつなぐ考え方は変わらない。', '30秒の紹介動画を、生成AIのカットに分けて。1カットは4〜8秒、1カットに動きは1つ。使うモデルで選べる長さと縦横比を公式ページで調べ、表の先頭に書いて。前後1秒ののりしろも足して、合計で何秒作るかを出して。', ['長さ','計画'], [OM, KL, RW]),
  T('最初の絵と、最後の絵を渡す', 'First and last frame', '始まりと終わりの2枚を渡し、<b>間の動きを作らせる</b>方法。つぼみから花、空の机から片づいた机など、変化を見せる時に向く。Gemini Omni Flash では3〜10秒の時に使える。2枚の構図・光・縦横比をそろえるほど、自然につながる。', '1枚目（つぼみ）から始まり、2枚目（開いた花）で終わる、6秒の動画にして。カメラは固定。花びらが外側から1枚ずつ、ゆっくり開く。背景、はち、光の向きは最初から最後まで同じ。途中でカットを変えないで。', ['画像から動画','変化'], [OM]),
  T('参考の画像で、同じ人を保つ', 'Character references', '人物の画像を何枚か渡し、カットが変わっても<b>同じ人に見せる</b>。Gemini Omni Flash は、画像を6枚まで、1人に3枚まで、2人まで。Kling 3.0 は、3〜8秒の動画から人物を登録できる。本人の許可の無い写真は使わない。', '添付の3枚は、同じ架空の人物の正面・横・全身。この人物の顔、髪、黄色い上着を保って、カフェで席に着く5秒の動画を作って。参考の画像の背景は使わない。できたら、顔・髪・服を参考の画像とくらべて、ちがう所を教えて。', ['人物','シリーズ'], [OM, KL]),
  T('作った動画の、続きを作る', 'Extending a clip', '1本目の<b>最後の1枚を取り出し</b>、次の動画の最初の絵にする。Runway も、この方法でつなぐ手順を案内している。くり返すと色や顔が少しずつ変わるので、3回くらいで、元の参考画像に戻って作り直す。', '1本目の動画の最後の1枚を PNG で取り出すコマンドを書いて。次に、その絵から始まる続きの指示を作って。カメラの速さ、光、服は同じ。動きは「歩き出す」だけ。つないだ所で色が変わっていないか、前後の1枚を並べて見せて。', ['長い動画','つなぎ'], [RP], { code:'# 最後の1枚を取り出す（終わりの0.1秒前から）\nffmpeg -sseof -0.1 -i clip1.mp4 -update 1 -q:v 1 last.png', codeLabel:'FFmpegコマンド' }),
  T('日本語のせりふを話させる', 'Japanese dialogue', '音も作れるモデルでは、せりふを「 」で囲み、<b>だれが、どんな声で言うか</b>を書く。Kling 3.0 は、日本語・英語・中国語・韓国語・スペイン語に対応と案内している。漢字の読みまちがいを防ぐため、名前や数字はひらがなでも書く。', '店の人（30代の女性、落ち着いた明るい声）が、カメラを見て話す6秒の動画。せりふは「おはようございます。今日のパンは、くるみです。」だけ。話し終わったら、口を閉じて軽くおじぎをする。BGMは入れず、店の静かな音だけにして。', ['音声','せりふ'], [KL]),
  T('頼んだ動きが起きない時', 'Motion not happening', '絵がほとんど動かない時は、<b>「何が・どちらへ・どのくらいの速さで」</b>が足りない。「動かして」ではなく「右手でカップを持ち上げ、口もとまで運ぶ」と書く。カメラの動きと人の動きを、別の文に分ける。元の絵が動きと合わない時（座っている絵で走らせる）は、絵から作り直す。', 'この指示（貼り付け）では、人がほとんど動かない。次の順で直した指示を3つ作って。①人の動きを、体の場所と向きと速さで書く ②カメラを固定にする ③動きを1つだけにする。1つずつ試すので、どれで直ったかを書く表も付けて。', ['失敗の直し方'], [RP, OM]),
  T('手や物が、とけるように変わる時', 'Morphing artifacts', '速い動き、重なった手、たくさんの人、細かい模様で起きやすい。<b>動きを遅く、写る物を少なく、手を大きく写さない</b>。だめな所が後半だけなら、作り直さず、そこで切って別のカットをはさむ。', 'この動画を1秒に4枚の画像に分けて、手・顔・持ち物の形が変わる所をさがして。時刻と、何が変わったかを表にして。使える所だけを残す切り方と、間にはさむカット（手もと、窓の外など）の案を出して。', ['失敗の直し方','編集']),
  T('AIで作った動画だと知らせる', 'Synthetic content disclosure', 'YouTube では、実際には無かった事を<b>本物のように見せる映像</b>は、投稿の時に知らせる必要がある。実在の人が言っていない事を言う、実在の町に災害が起きる、など。アニメのように現実でないと分かる物や、色の調整、字幕づくりは対象外。', 'この動画の内容（貼り付け）が、YouTube の「改変または合成されたコンテンツ」に当たるか、公式ヘルプの例と1つずつくらべて。当たる所、当たらない所、迷う所に分ける。迷う所は、知らせる方に入れて。説明欄に書く文も1つ作って。', ['公開前','表示'], [['YouTube ヘルプ：改変または合成されたコンテンツの開示', YT + '14328491?hl=ja']]),
] });
})();

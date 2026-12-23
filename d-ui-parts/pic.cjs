#!/usr/bin/env node
/* 動く見本を、時刻をずらした連続写真（コンタクトシート）にして、目で確かめる道具。画面なしの Edge / Chrome を使う。
   使い方:  node tools/sheet.js <ページ.html> <タブのid> [--out フォルダ] [--w 幅] [--t 0,.4,.8,…] [--only 名前の一部] [--port 9600] [--dark] [--reduce] [--perf] [--press]
   - 1項目 = 1行。data/mx-core.js の見本は時刻を直接進めるので、遅いPCでも毎回同じ絵になる。CSS・WAAPI の動きも同じ時刻に合わせる
   - あわせて、エラー・はみ出し（横）・動いていない見本（全部のコマが同じ）を文字で出す。--only なしで動かし、最後に「問題 0 件」になることを確かめる
   - --perf：写真の代わりに、1コマの計算と描画にかかる時間を測る（CPU を4倍遅くして、弱いスマホに近づける）。16ms を超える物に印を付ける。ほかの重い作業をしていないときに測る
   - --press：写真の代わりに、見本のボタンとつまみを1つずつ動かし、エラーが出ないか・絵が変わるかを確かめる
   ブラウザの場所は環境変数 VD_BROWSER で変えられる */
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process'), os = require('os'), crypto = require('crypto');
const root = 'C:\\Myapp\\VCD-mx-d-ui', A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; }, flag = (k) => A.includes('--' + k);
const page = 'motion-3d.html', tab = 'ui'; if (0){ console.error('例: node tools/sheet.js motion-machines.html vehicle'); process.exit(1); }
const Ws = opt('w', '1000').split(',').map(Number); let W = Ws[0]; const T = [], only = opt('only', ''); // --port は前の書き方のために受け取るだけ（番号は自動で選ぶ）
const OUT = path.resolve(opt('out', path.join(os.tmpdir(), 'vd-sheet'))); fs.mkdirSync(OUT, { recursive:true });
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.webmanifest':'application/json' };
const { open, sleep } = require('C:/Myapp/VCD-motion-3d/tools/headless.js');
let PROF = '';
(async () => {
  const srv = http.createServer((q, s) => { let f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); const vr = opt('ver', ''), vm = vr && /mx-d-ui\.(js|css)$/.exec(f); if (vm){ s.writeHead(200, { 'Content-Type':MIME['.' + vm[1]] + ';charset=utf-8', 'Cache-Control':'no-store' }); return s.end(fs.readFileSync('C:/Myapp/_review/mx/d-ui-parts/ver/' + vr + '.' + vm[1], 'utf8').replace(/ S\.auto = \[\[/g, ' S.box._e = (x) => eval(x); S.auto = [[')); } if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type':(MIME[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8', 'Cache-Control':'no-store' }); if (/mx-d-ui\.js$/.test(f)) return s.end(fs.readFileSync(f, 'utf8').replace(/ S\.auto = \[\[/g, ' S.box._e = (x) => eval(x); S.auto = [[')); fs.createReadStream(f).pipe(s); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + srv.address().port + '/';
  let bad = 0; const logs = [], B = await open({ perf:flag('perf'), limitMin:6 }), send = B.send;
  const done = async (c) => { srv.close(); await B.close(); process.exit(c); };
  process.on('unhandledRejection', async (e) => { console.error(e); await done(1); });
  B.on((m, p) => { if (m === 'Runtime.exceptionThrown') logs.push('例外: ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n').slice(0, 3).join(' | ')); if (m === 'Runtime.consoleAPICalled' && /error/.test(p.type)) logs.push('console.error: ' + p.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 400)); });
  const { targetId } = await send('Target.createTarget', { url:'about:blank' }), { sessionId:S } = await send('Target.attachToTarget', { targetId, flatten:true });
  const js = async (e) => { const r = await send('Runtime.evaluate', { expression:`(async()=>{${e}})()`, awaitPromise:true, returnByValue:true }, S); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await send('Page.enable', {}, S); await send('Runtime.enable', {}, S);
  let tot = 0; const o0 = opt('o', 'p'); const made = []; for (W of Ws){
  await send('Emulation.setDeviceMetricsOverride', { width:W, height:900, deviceScaleFactor:W < 600 ? 2 : 1, mobile:W < 600 }, S);
  await send('Emulation.setEmulatedMedia', { features:[{ name:'prefers-color-scheme', value:flag('dark') ? 'dark' : 'light' }, { name:'prefers-reduced-motion', value:flag('reduce') ? 'reduce' : 'no-preference' }] }, S);
  await send('Page.navigate', { url:base + page + '?w=' + W + '#' + tab }, S); await sleep(400);
  for (let i = 0; i < 100; i++){ if (await js('return document.readyState==="complete" && !!document.querySelector(".panel.on article")').catch(() => 0)) break; await sleep(200); }   // 項目が並ぶまで待つ（遅いPC・遅い通信のため）
  const L = await js(`await document.fonts.ready; return [...document.querySelectorAll('.panel.on article')].map((a,i)=>({i,n:a.querySelector('h4')?.textContent||'',st:!!a.querySelector('.stage')})).filter(x=>x.st)`);
  // node pic.cjs 名前の一部 --w 幅 --o 出力名 --s "手順;手順;…"   手順：数字＝その秒数だけ進めて撮る　=数字＝進めるだけ　それ以外＝JS（$・$$・put(要素,値)・go(秒) が使える）
  const name = opt('n', ''), steps = opt('s', '0').split(';;'), o = opt('o', 'p');
  const it = L.find(x => x.n.includes(name)); if (!it){ console.log('項目が無い', L.map(x => x.n)); return done(1); }
  const sel = `const a=document.querySelectorAll('.panel.on article')[${it.i}],st=a.querySelector('.stage'),box=st.querySelector('.mx-d-ui-app'),$=(s)=>box.querySelector(s),$$=(s)=>[...box.querySelectorAll(s)],put=(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},K=(k,v)=>put(box.querySelector('input[data-k='+k+']'),v),pick=(s,i)=>{const r=$$(s)[i];r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))},touch=()=>box.dispatchEvent(new Event('pointerdown',{bubbles:true})),go=(s)=>{for(const m of MX._live) if(m.box.isConnected&&st.contains(m.box)) m.adv(s)},w=(ms)=>new Promise(r=>setTimeout(r,ms));`;
  await js(`${sel} st.scrollIntoView({block:'center',behavior:'instant'}); MX._freeze(true); for(let k=0;k<300&&!st.querySelector('.mx-box')?.dataset.ready;k++) await new Promise(r=>setTimeout(r,100)); st.querySelector('.replay')?.click(); await new Promise(r=>setTimeout(r,300)); for(let k=0;k<300&&!st.querySelector('.mx-box')?.dataset.ready;k++) await new Promise(r=>setTimeout(r,100));`);
  let n = 0; for (const s0 of steps){ const s = s0.trim(); if (!s) continue;
    if (/^!/.test(s)){ const [k, c = 1] = s.slice(1).split('*'), code = { Tab:9, Enter:13, Space:32, ArrowLeft:37, ArrowUp:38, ArrowRight:39, ArrowDown:40, Home:36, End:35 }[k], key = k === 'Space' ? ' ' : k, tx = k === 'Enter' ? '\r' : k === 'Space' ? ' ' : undefined; for (let i = 0; i < +c; i++){ await send('Input.dispatchKeyEvent', { type:tx ? 'keyDown' : 'rawKeyDown', key, code:k, windowsVirtualKeyCode:code, text:tx }, S); await send('Input.dispatchKeyEvent', { type:'keyUp', key, code:k, windowsVirtualKeyCode:code }, S); } continue; } if (/^=[\d.]+$/.test(s)){ await js(sel + `go(${s.slice(1)})`); continue; } if (!/^[\d.]+$/.test(s)){ const v = await js(sel + s); if (v !== undefined) console.log(typeof v === 'string' ? v : JSON.stringify(v)); continue; }
    const r = await js(sel + `go(${s}); await w(60); const b=st.getBoundingClientRect(); return {x:b.left+scrollX,y:b.top+scrollY,width:b.width,height:b.height-(st.classList.contains('has-spd')?32:0)}`);
    const c = await send('Page.captureScreenshot', { format:'jpeg', quality:90, captureBeyondViewport:true, clip:{ ...r, scale:1 } }, S), f = path.join('C:/Myapp/_review/mx/d-ui-photos/wip', `${o}-${W}-${++n}.jpg`); fs.writeFileSync(f, Buffer.from(c.data, 'base64')); made.push(f); }
  tot += n; }
  if (logs.length) console.log('エラー', logs.slice(0, 4).join('\n').slice(0, 2500)); fs.writeFileSync('C:/Myapp/_review/mx/d-ui-photos/wip/' + o0 + '.txt', made.join('\n')); console.log(tot + '枚'); await done(0);
})().catch(e => { console.error(e); process.exit(1); });

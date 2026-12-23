#!/usr/bin/env node
/* 動く見本を、時刻をずらした連続写真（コンタクトシート）にして、目で確かめる道具。画面なしの Edge / Chrome を使う。
   使い方:  node tools/sheet.js <ページ.html> <タブのid> [--out フォルダ] [--w 幅] [--t 0,.4,.8,…] [--only 名前の一部] [--port 9600] [--dark] [--reduce] [--perf] [--press]
   - 1項目 = 1行。data/mx-core.js の見本は時刻を直接進めるので、遅いPCでも毎回同じ絵になる。CSS・WAAPI の動きも同じ時刻に合わせる
   - あわせて、エラー・はみ出し（横）・動いていない見本（全部のコマが同じ）を文字で出す。--only なしで動かし、最後に「問題 0 件」になることを確かめる
   - --perf：写真の代わりに、1コマの計算と描画にかかる時間を測る（CPU を4倍遅くして、弱いスマホに近づける）。16ms を超える物に印を付ける。ほかの重い作業をしていないときに測る
   - --press：写真の代わりに、見本のボタンとつまみを1つずつ動かし、エラーが出ないか・絵が変わるかを確かめる
   ブラウザの場所は環境変数 VD_BROWSER で変えられる */
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process'), os = require('os'), crypto = require('crypto');
const root = path.normalize('C:/Myapp/VCD-mx-s-ui'), A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; }, flag = (k) => A.includes('--' + k);
const page = A[0], tab = A[1]; if (!page || !tab){ console.error('例: node tools/sheet.js motion-machines.html vehicle'); process.exit(1); }
const W = +opt('w', 1000), T = opt('t', '0,.5,1,1.5,2,2.5,3,4').split(',').map(Number), only = opt('only', ''); // --port は前の書き方のために受け取るだけ（番号は自動で選ぶ）
const OUT = path.resolve(opt('out', path.join('C:/Users/USERNAME_HERE/AppData/Local/Temp/claude/00003740d6db8cc8/425e385e-a0a4-4f19-af6c-073234da5555/scratchpad', 'vd-sheet'))); fs.mkdirSync(OUT, { recursive:true });
const BR = process.env.VD_BROWSER || ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.webmanifest':'application/json' };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let br0 = null;
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type':(MIME[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8', 'Cache-Control':'no-store' }); fs.createReadStream(f).pipe(s); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const prof = fs.mkdtempSync(path.join('C:/Users/USERNAME_HERE/AppData/Local/Temp/claude/00003740d6db8cc8/425e385e-a0a4-4f19-af6c-073234da5555/scratchpad', 'vd-sheet-prof-')); fs.writeFileSync(path.join(prof, 'owner.json'), JSON.stringify({ node:process.pid }));
  const br = cp.spawn(BR, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + prof, '--no-first-run', '--mute-audio', '--hide-scrollbars', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...(flag('perf') ? ['--use-angle=d3d11'] : []), 'about:blank'], { stdio:'ignore' });
  br0 = br; let bad = 0, bpid = 0; const gone = () => { try{ process.kill(bpid, 0); return false; }catch(e){ return true; } };

  // ポートは空いている番号をブラウザに選ばせ、自分のプロフィールから読む（前に残った別のブラウザにつながらないように）
  let ver; for (let i = 0; i < 200 && !ver; i++){ try{ const p = +fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0]; ver = await (await fetch(`http://127.0.0.1:${p}/json/version`)).json(); }catch(e){ await sleep(200); } }
  if (!ver){ console.error('ブラウザが起動しませんでした'); br.kill();  process.exit(1); }
  const ws = new WebSocket(ver.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const pend = new Map(), logs = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id){ const p = pend.get(d.id); pend.delete(d.id); if (p) d.error ? p[1](new Error(d.error.message)) : p[0](d.result); return; }
    if (d.method === 'Runtime.exceptionThrown') logs.push('例外: ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).split('\n').slice(0, 3).join(' | '));
    if (d.method === 'Runtime.consoleAPICalled' && /error/.test(d.params.type)) logs.push('console.error: ' + d.params.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 400)); };
  function send(method, params = {}, sessionId){ return new Promise((a, b) => { const i = ++id; pend.set(i, [a, b]); ws.send(JSON.stringify({ id:i, method, params, sessionId })); }); }
  bpid = ((await send('SystemInfo.getProcessInfo')).processInfo.find(p => p.type === 'browser') || {}).id || 0;
  const { targetId } = await send('Target.createTarget', { url:'about:blank' }), { sessionId:S } = await send('Target.attachToTarget', { targetId, flatten:true });
  const js = async (e) => { const r = await send('Runtime.evaluate', { expression:`(async()=>{${e}})()`, awaitPromise:true, returnByValue:true }, S); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await send('Page.enable', {}, S); await send('Runtime.enable', {}, S);
  await send('Emulation.setDeviceMetricsOverride', { width:W, height:900, deviceScaleFactor:1, mobile:W < 600 }, S);
  await send('Emulation.setEmulatedMedia', { features:[{ name:'prefers-color-scheme', value:flag('dark') ? 'dark' : 'light' }, { name:'prefers-reduced-motion', value:flag('reduce') ? 'reduce' : 'no-preference' }] }, S);
  await send('Page.navigate', { url:base + page + '#' + tab }, S); await sleep(400);
  for (let i = 0; i < 100; i++){ if (await js('return document.readyState==="complete" && !!document.querySelector(".panel.on article")').catch(() => 0)) break; await sleep(200); }   // 項目が並ぶまで待つ（遅いPC・遅い通信のため）
  const L = await js(`await document.fonts.ready; return [...document.querySelectorAll('.panel.on article')].map((a,i)=>({i,n:a.querySelector('h4')?.textContent||'',st:!!a.querySelector('.stage')})).filter(x=>x.st)`);
  const pre = (n) => `const a=[...document.querySelectorAll('.panel.on article')].find(x=>x.querySelector('.mx-s-ui-${n}')),st=a.querySelector('.stage'),bx=st.querySelector('.mx-s-ui-app'),$=(s)=>bx.querySelector(s),$$=(s)=>[...bx.querySelectorAll(s)],go=(s)=>{for(let q=0;q<s*60;q++) for(const m of MX._live) if(m.box.isConnected&&st.contains(m.box)) m.adv(1/60)},w=(ms)=>new Promise(r=>setTimeout(r,ms)),txt=(s)=>$(s).textContent,put=(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};`;
  const run = (n, code) => js(pre(n) + '{' + code + '}');
  const NM = { thunder:'雷まで', breaker:'家電の合計', wifi:'無線', split:'割合', subs:'字幕', pleat:'録音', chart:'知らせ', gate:'水門', chores:'用事' };
  const open = async (n) => { await js(`const a=[...document.querySelectorAll('.panel.on article')].find(x=>x.querySelector('h4').textContent.includes('${NM[n]}')); for(let i=0;i<60&&!a.querySelector('.mx-s-ui-app');i++){ a.scrollIntoView({block:'center',behavior:'instant'}); await new Promise(r=>setTimeout(r,100)); }`); await run(n, `st.scrollIntoView({block:'center',behavior:'instant'}); MX._freeze(true); await w(500); bx.dispatchEvent(new Event('pointerdown',{bubbles:true})); go(.1);`); };
  const mouse = async (n, sel, cnt) => { const r = await run(n, `const r=$$('${sel}').find(x=>x.offsetParent).getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]`); for (let c = 1; c <= cnt; c++) for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x:r[0], y:r[1], button:'left', clickCount:c }, S); };
  const hold = async (key, code, times, text) => { for (let i = 0; i < times; i++) await send('Input.dispatchKeyEvent', { type:'keyDown', key, code:key, windowsVirtualKeyCode:code, autoRepeat:i > 0, ...(text ? { text } : {}) }, S); await send('Input.dispatchKeyEvent', { type:'keyUp', key, code:key, windowsVirtualKeyCode:code }, S); };
  const P = (n, v) => console.log(n + '：', typeof v === 'string' ? v : JSON.stringify(v));
  const part = opt('part', 'all'), on = (n) => part === 'all' || part.split(',').includes(n);
  const fsx = require('fs'), OUT = 'C:/Myapp/_review/mx/c3-fix2/ui/last/';
  const shot = async (n, f) => {
    const q = await run(n, `await w(250); const r=st.getBoundingClientRect(); return [r.left+scrollX,r.top+scrollY,r.width,r.height]`);
    const c = await send('Page.captureScreenshot', { format:'jpeg', quality:85, captureBeyondViewport:true, clip:{ x:q[0], y:q[1], width:q[2], height:q[3], scale:1 } }, S);
    fsx.writeFileSync(OUT + 'after-' + W + (flag('reduce') ? '-reduce' : '') + '-' + f + '.jpg', Buffer.from(c.data, 'base64'));
    P(f, await run(n, `const b=st.querySelector('.mx-s-ui-bar button').getBoundingClientRect(); return [...bx.querySelectorAll('p')].filter(e=>e.offsetParent&&!e.closest('.page')).map(e=>e.textContent).join(' | ').slice(0,300)+' ## 帯のボタン '+Math.round(b.width)+'x'+Math.round(b.height)`));
  };
  if (on('chores')){
    await open('chores'); await mouse('chores', '.mix', 1); await run('chores', `go(3)`); await shot('chores', 'chores');
    P('28日で一回り', await run('chores', `const e=$('input'),L=[]; $('.run').click(); let last=''; for(let i=0;i<5000&&L.length<90;i++){ go(1/60); const t=txt('.day'); if(t!==last){ L.push(t); last=t; } } let bad=0; for(let i=28;i<L.length;i++) if(L[i]!==L[i-28]) bad++; return {days:L.length,bad,around:L.filter(x=>/^(27|28|1|2)日目/.test(x)).slice(0,6)}`));
  }
  if (on('chores')){ await run('chores', `$('.run').click(); go(.3); put($('input'),2); go(1)`); await shot('chores', 'chores-d2'); await run('chores', `put($('input'),13); go(1)`); await shot('chores', 'chores-d13'); }
  if (on('subs')){
    await open('subs'); await run('subs', `const [b,a]=$$('input'); put(b,20); put(a,30); go(.5)`); await shot('subs', 'subs-late');
    await run('subs', `const [b,a]=$$('input'); put(b,-60); put(a,-30); go(.5)`); await shot('subs', 'subs-early');
    await mouse('subs', '.fit', 1); await run('subs', `go(6)`); await shot('subs', 'subs-fit');
  }
  if (on('thunder')){
    await open('thunder'); await run('thunder', `window._d=window._d||Date.now; window._o=0; Date.now=()=>window._d()+window._o`);
    const one = async (sec, f) => { await mouse('thunder', '.go', 1); await run('thunder', `go(.8); window._o+=${sec * 1000}; go(.1)`); await mouse('thunder', '.go', 1); await run('thunder', `go(2)`); await shot('thunder', f); };
    await one(1, 'thunder-near'); await one(20.4, 'thunder-7km'); await one(3, 'thunder-1km');
    await mouse('thunder', '.go', 1); await run('thunder', `window._o+=31000; go(.5)`); await shot('thunder', 'thunder-lost');
  }
  if (on('hint')) for (const n of Object.keys(NM)){ await open(n); P('下の文 ' + n, await run(n, `const p=st.querySelector('.mx-s-ui-bar'),a=p.firstElementChild.getBoundingClientRect(),b=p.getBoundingClientRect(); return Math.round(a.height)+'/'+Math.round(b.height)+(a.height>b.height?' はみ出し':'')`)); }

  if (logs.length) P('エラー', logs);
  try{ await Promise.race([send('Browser.close'), sleep(1500)]); }catch(e){}
  br.kill(); srv.close(); process.exit(0);
})().catch(e => { console.error(e); br0 && br0.kill(); process.exit(1); });

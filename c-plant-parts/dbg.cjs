#!/usr/bin/env node
/* 動く見本を、時刻をずらした連続写真（コンタクトシート）にして、目で確かめる道具。画面なしの Edge / Chrome を使う。
   使い方:  node tools/sheet.js <ページ.html> <タブのid> [--out フォルダ] [--w 幅] [--t 0,.4,.8,…] [--only 名前の一部] [--port 9600] [--dark] [--reduce] [--perf] [--press]
   - 1項目 = 1行。data/mx-core.js の見本は時刻を直接進めるので、遅いPCでも毎回同じ絵になる。CSS・WAAPI の動きも同じ時刻に合わせる
   - あわせて、エラー・はみ出し（横）・動いていない見本（全部のコマが同じ）を文字で出す。--only なしで動かし、最後に「問題 0 件」になることを確かめる
   - --perf：写真の代わりに、1コマの計算と描画にかかる時間を測る（CPU を4倍遅くして、弱いスマホに近づける）。16ms を超える物に印を付ける。ほかの重い作業をしていないときに測る
   - --press：写真の代わりに、見本のボタンとつまみを1つずつ動かし、エラーが出ないか・絵が変わるかを確かめる
   ブラウザの場所は環境変数 VD_BROWSER で変えられる */
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process'), os = require('os'), crypto = require('crypto');
const root = path.resolve(process.env.ROOT), A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; }, flag = (k) => A.includes('--' + k);
const page = A[0], tab = A[1]; if (!page || !tab){ console.error('例: node tools/sheet.js motion-machines.html vehicle'); process.exit(1); }
const W = +opt('w', 1000), T = opt('t', '0,.5,1,1.5,2,2.5,3,4').split(',').map(Number), only = opt('only', ''), PORT = +opt('port', 9600);
const OUT = path.resolve(opt('out', path.join(os.tmpdir(), 'vd-sheet'))); fs.mkdirSync(OUT, { recursive:true });
const BR = process.env.VD_BROWSER || ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.webmanifest':'application/json' };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type':(MIME[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8', 'Cache-Control':'no-store' }); fs.createReadStream(f).pipe(s); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'vd-sheet-prof-'));
  const br = cp.spawn(BR, ['--headless=new', '--remote-debugging-port=' + PORT, '--user-data-dir=' + prof, '--no-first-run', '--mute-audio', '--hide-scrollbars', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...(flag('perf') ? ['--use-angle=d3d11','--disable-accelerated-2d-canvas'] : []), 'about:blank'], { stdio:'ignore' });
  let bad = 0; const done = async (c) => { try{ await send('Browser.close'); }catch(e){} await sleep(400); br.kill(); srv.close(); try{ fs.rmSync(prof, { recursive:true, force:true, maxRetries:5 }); }catch(e){} process.exit(c); };
  let ver; for (let i = 0; i < 300 && !ver; i++){ try{ ver = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); }catch(e){ await sleep(200); } }
  if (!ver){ console.error('ブラウザが起動しませんでした（ポート ' + PORT + ' が使われていないか確かめる）'); br.kill(); process.exit(1); }
  const ws = new WebSocket(ver.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const pend = new Map(), logs = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id){ const p = pend.get(d.id); pend.delete(d.id); if (p) d.error ? p[1](new Error(d.error.message)) : p[0](d.result); return; }
    if (d.method === 'Runtime.exceptionThrown') logs.push('例外: ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).split('\n').slice(0, 3).join(' | '));
    if (d.method === 'Runtime.consoleAPICalled' && /error/.test(d.params.type)) logs.push('console.error: ' + d.params.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 400)); };
  function send(method, params = {}, sessionId){ return new Promise((a, b) => { const i = ++id; pend.set(i, [a, b]); ws.send(JSON.stringify({ id:i, method, params, sessionId })); }); }
  const { targetId } = await send('Target.createTarget', { url:'about:blank' }), { sessionId:S } = await send('Target.attachToTarget', { targetId, flatten:true });
  const T0=Date.now(); const js = async (e) => { console.error(Date.now()-T0, e.slice(0,60).replace(/\n/g,' ')); const r = await send('Runtime.evaluate', { expression:`(async()=>{${e}})()`, awaitPromise:true, returnByValue:true }, S); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await send('Page.enable', {}, S); await send('Runtime.enable', {}, S);
  await send('Emulation.setDeviceMetricsOverride', { width:W, height:900, deviceScaleFactor:1, mobile:W < 600 }, S);
  await send('Emulation.setEmulatedMedia', { features:[{ name:'prefers-color-scheme', value:flag('dark') ? 'dark' : 'light' }, { name:'prefers-reduced-motion', value:flag('reduce') ? 'reduce' : 'no-preference' }] }, S);
  await send('Page.navigate', { url:base + page + '#' + tab }, S); await sleep(400);
  for (let i = 0; i < 100; i++){ if (await js('return document.readyState==="complete" && !!document.querySelector(".panel.on article")').catch(() => 0)) break; await sleep(200); }   // 項目が並ぶまで待つ（遅いPC・遅い通信のため）
  const L = await js(`await document.fonts.ready; return [...document.querySelectorAll('.panel.on article')].map((a,i)=>({i,n:a.querySelector('h4')?.textContent||'',st:!!a.querySelector('.stage')})).filter(x=>x.st)`);
  const cells = [];
  for (const it of L){ if (only && !it.n.includes(only)) continue;
    const sel = `const a=document.querySelectorAll('.panel.on article')[${it.i}],st=a.querySelector('.stage'),bx=st.querySelector('.mx-box');`;
    const rdy = await js(`${sel} st.scrollIntoView({block:'center',behavior:'instant'}); if(window.MX) MX._freeze(true); if(bx) for(let k=0;k<200&&!bx.dataset.ready;k++) await new Promise(r=>setTimeout(r,100)); st.querySelector('.replay')?.click(); await new Promise(r=>setTimeout(r,250)); const b2=st.querySelector('.mx-box'); if(b2) for(let k=0;k<200&&!b2.dataset.ready;k++) await new Promise(r=>setTimeout(r,100)); st.getAnimations({subtree:true}).forEach(x=>{x.pause()}); return !b2||!!b2.dataset.ready||!(window.MX&&[...MX._live].some(m=>m.box===b2));`); if (!rdy){ console.log('✗ 舞台が用意できていない（three.js の読み込みが間に合わない。撮り直す）：' + it.n); bad++; }
    if (flag("perf")){ await send("Emulation.setCPUThrottlingRate", { rate:4 }, S); const m = await js(`${sel} const g=[...(window.MX?MX._live:[])].filter(m=>m.box.isConnected&&st.contains(m.box)); if(!g.length) return null; const px=document.createElement("canvas").getContext("2d"); const ms=[],js=[],bs=[]; for(let i=0;i<70;i++){ const t=performance.now(); g.forEach(m=>m.adv(1/60)); js.push(performance.now()-t); const c=st.querySelector("canvas"); if(c){ px.drawImage(c,0,0,1,1); px.getImageData(0,0,1,1); } ms.push(performance.now()-t); if(i%10===9) await new Promise(r=>setTimeout(r,0)); } for(let i=0;i<30;i++){ const c=st.querySelector("canvas")||px.canvas,t=performance.now(); c.getContext("2d").fillRect(0,0,1,1); px.drawImage(c,0,0,1,1); px.getImageData(0,0,1,1); bs.push(performance.now()-t); } bs.sort((x,y)=>x-y); ms.splice(0,10); js.splice(0,10); js.sort((x,y)=>x-y); const mean=ms.reduce((a,b)=>a+b)/60; ms.sort((x,y)=>x-y); return [ms[30],ms[54],js[30],bs[15],mean]`); await send("Emulation.setCPUThrottlingRate", { rate:1 }, S); if(m) console.log("  計"+m[0].toFixed(1)+" JS"+m[2].toFixed(1)+" 土台"+m[3].toFixed(1)+" 平均"+m[4].toFixed(1)+" 90%"+m[1].toFixed(1)+" "+it.n); else console.log(m ? `${m[0] > 16 ? "△" : "✓"} ${m[0].toFixed(1)}ms（遅いとき ${m[1].toFixed(1)}ms） ${it.n}` : "－ 測れない（CSS・WAAPI の見本） " + it.n); continue; }
    if (flag('press')){   // 操作の確認：はじめからやり直す → 部品を1つ動かす → 進める。動かさなかった時の絵と比べる
      const act = (k) => js(`${sel} const w=(ms)=>new Promise(r=>setTimeout(r,ms)); st.querySelector('.replay')?.click(); await w(250); const b2=st.querySelector('.mx-box'); if(b2) for(let k=0;k<200&&!b2.dataset.ready;k++) await w(100); const L=[...st.querySelectorAll('button,input,select,[role=slider],[role=switch],[tabindex="0"]')].filter(x=>!x.closest('.replay,.mx-bar')&&!x.disabled&&x.offsetParent), go=(s)=>{for(let q=0;q<s*20;q++) for(const m of (window.MX?MX._live:[])) if(m.box.isConnected&&st.contains(m.box)) m.adv(.05)}; go(.5); const x=L[${k}]; let on=false; if(x){ on=x.getAttribute('aria-pressed')==='true'; if(x.type==='range'){ x.value=+x.value>(+x.min+ +x.max)/2?x.min:x.max; x.dispatchEvent(new Event('input',{bubbles:true})); x.dispatchEvent(new Event('change',{bubbles:true})); } else x.click(); x.blur(); } await w(60); go(2); st.getAnimations({subtree:true}).forEach(y=>{try{y.pause();y.currentTime=5000}catch(e){}}); await w(60); const r=st.getBoundingClientRect(); return {n:L.map(y=>y.getAttribute('aria-label')||y.textContent.trim().slice(0,20)||y.labels?.[0]?.textContent||y.type||y.tagName),on,x:r.left+scrollX,y:r.top+scrollY,width:r.width,height:r.height}`);
      const pic = async (r) => crypto.createHash('md5').update((await send('Page.captureScreenshot', { format:'png', clip:{ x:r.x, y:r.y, width:r.width, height:r.height, scale:1 } }, S)).data).digest('hex');
      const r0 = await act(-1), h0 = await pic(r0), sure = await pic(await act(-1)) === h0, same = []; for (let k = 0; k < r0.n.length; k++){ const r = await act(k); if (!r.on && await pic(r) === h0) same.push(r0.n[k]); }
      console.log(`${same.length ? '△' : '✓'} 操作 ${r0.n.length} 個${same.length ? '・動かしても絵が変わらない：' + same.join('、') : ''}${sure ? '' : '（毎回絵が変わるので、エラーだけを確かめた）'} … ${it.n}`); while (logs.length){ console.log('✗ ' + it.n + '：' + logs.shift()); bad++; } cells.push(0); continue; }
    const shots = []; let prev = 0; const t0 = Date.now();
    for (const t of T){
      const r = await js(`${sel} for(const m of (window.MX?MX._live:[])) if(m.box.isConnected&&st.contains(m.box)) m.adv(${t - prev}); if(${!flag("reduce")}) st.getAnimations({subtree:true}).forEach(x=>{try{x.pause();x.currentTime=${t * 1000}}catch(e){}}); await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,20))); const b=st.getBoundingClientRect(); return {x:b.left+scrollX,y:b.top+scrollY,width:b.width,height:b.height,over:document.documentElement.scrollWidth-innerWidth}`);
      prev = t; if (r.over > 0 && t === T[0]){ console.log('✗ はみ出し +' + r.over + 'px：' + it.n); bad++; }
      const c = await send('Page.captureScreenshot', { format:'jpeg', quality:82, clip:{ x:r.x, y:r.y, width:r.width, height:r.height, scale:1 } }, S); shots.push(c.data);
    }
    if (!flag('reduce') && new Set(shots.map(x => crypto.createHash('md5').update(x).digest('hex'))).size === 1){ console.log('△ 動いていない（操作してから動く見本なら問題ない）：' + it.n); }
    while (logs.length){ console.log('✗ ' + it.n + '：' + logs.shift()); bad++; }
    cells.push({ n:it.n, shots, ms:Date.now() - t0 });
  }
  if (flag('press')){ console.log(`${cells.length} 項目・問題 ${bad} 件`); return done(bad ? 1 : 0); }
  // まとめて1枚の絵にする（2項目ずつ）
  const per = Math.min(T.length, W < 600 ? 6 : 3), files = [];
  for (let i = 0; i < cells.length; i += 2){
    const html = `<body style="margin:0;background:#fff;font:700 15px sans-serif;color:#111;width:1600px">` + cells.slice(i, i + 2).map(c => `<div style="padding:8px 10px"><div>${c.n}</div><div style="display:grid;grid-template-columns:repeat(${per},1fr);gap:5px">${c.shots.map((s, j) => `<div style="position:relative"><img style="width:100%;display:block" src="data:image/jpeg;base64,${s}"><span style="position:absolute;left:4px;top:4px;background:#fff;font-size:11px;padding:0 4px">${T[j]}s</span></div>`).join('')}</div></div>`).join('') + '</body>';
    await send('Emulation.setDeviceMetricsOverride', { width:1600, height:900, deviceScaleFactor:1, mobile:false }, S); const { frameTree } = await send('Page.getFrameTree', {}, S); await send('Page.setDocumentContent', { frameId:frameTree.frame.id, html }, S); await sleep(300);
    const hh = await js('return Math.ceil(document.body.getBoundingClientRect().height)'), c = await send('Page.captureScreenshot', { format:'jpeg', quality:80, captureBeyondViewport:true, clip:{ x:0, y:0, width:1600, height:hh, scale:1 } }, S), f = path.join(OUT, `${tab}-${W}${flag('dark') ? '-dark' : ''}${flag('reduce') ? '-reduce' : ''}${only ? '-only' : ''}-${files.length + 1}.jpg`); fs.writeFileSync(f, Buffer.from(c.data, 'base64')); files.push(f);
  }
  files.forEach(f => console.log('写真: ' + f)); console.log(`${cells.length} 項目・問題 ${bad} 件`); await done(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

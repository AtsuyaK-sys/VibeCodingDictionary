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
  if (on('thunder')){
    await open('thunder'); await mouse('thunder', '.go', 2); P('雷 ダブルクリック後', await run('thunder', `go(.2); return txt('.cap')+' / '+txt('.go')`));
    await run('thunder', `$('.no').click(); $('.go').focus()`); await hold('Enter', 13, 12, '\r'); P('雷 Enter押しっぱなし後', await run('thunder', `go(.5); return txt('.go')`));
  }
  if (on('breaker')){
    await open('breaker'); P('ブレーカー', await run('breaker', `const A=[2.5,6.6,2.1,13,12,15],N=['冷蔵庫','エアコン','テレビ','炊飯器','ドライヤー','電子レンジ'],T=$$('button.tag'),G=$$('.seg button'); let n=0,bad=[],adv=0,none=[]; for(let c=0;c<3;c++){ G[c].click(); const cap=20+c*10; for(let m=0;m<32;m++){ T.forEach((b,i)=>{ if((b.getAttribute('aria-checked')==='true')!==!!(m>>i&1)) b.click(); }); go(2.2); let t=A[0]; for(let i=0;i<5;i++) if(m>>i&1) t+=A[i+1]; t=Math.round(t*10)/10; const s=txt('.msg'),shown=parseFloat(txt('.num')),off=s.includes('切れます'); n++; if(shown!==t||off!==(t>cap)) bad.push([cap,m,shown,t,s]); if(off){ const f=s.match(/切れます。(.+)を止めると([0-9.]+)A/); if(f){ adv++; const ids=f[1].split('と').map(x=>N.indexOf(x)); const left=Math.round((t-ids.reduce((q,i)=>q+(A[i]??NaN),0))*10)/10; if(!(left<=cap)||left!==parseFloat(f[2])||ids.some(i=>i<1||!(m>>(i-1)&1))) bad.push([cap,m,s,left]); } else none.push(s); } } } return {n,adv,none:none.length,noneEx:none.slice(0,2),bad:bad.slice(0,6)}`));
  }
  if (on('wifi')){
    await open('wifi'); P('無線', await run('wifi', `const D=$('.door'),B=$$('button').filter(b=>b!==D&&b.offsetParent&&['居間のすみ','廊下','寝室の窓','台所'].includes(b.textContent.trim())),o=[]; for(const op of [true,false]) for(const b of B){ if((D.getAttribute('aria-checked')==='true')!==op) D.click(); b.click(); go(6.5); o.push([op?'開':'閉',b.textContent.trim(),txt('.num'),txt('.msg')]); } return o`));
  }
  if (on('gate')){
    await open('gate'); P('水門', await run('gate', `const a=$('.a'),b=$('.b'); let bad=[]; const read=()=>[+a.value,+b.value,+txt('.num').match(/平均 ([0-9]+)/)[1]]; const V={}; for(let i=0;i<=14;i++) for(let j=i+2;j<=16;j++){ put(a,0); put(b,16); put(b,j); put(a,i); const r=read(); if(r[0]!==i||r[1]!==j) bad.push([i,j,r]); V[i+'-'+j]=r[2]; } let badBest=[]; for(let L=2;L<=16;L++){ put(a,0); put(b,16); put(b,L); $('.best').click(); go(5); const r=read(),m=Math.min(...Object.keys(V).filter(k=>{const q=k.split('-');return q[1]-q[0]===L}).map(k=>V[k])); if(r[1]-r[0]!==L||r[2]!==m) badBest.push([L,r,m]); } put(a,0);put(b,4);put(a,16); const cross=read(); put(b,0); return {n:Object.keys(V).length,bad,badBest,cross,rev:read()}`));
  }
  if (on('split')){
    await open('split'); await run('split', `$('input').focus(); put($('input'),200)`); const o = []; for (let i = 0; i < 11; i++){ o.push(await run('split', `$('input').dispatchEvent(new Event('change')); go(2); return txt('.num')+' '+txt('.msg')`)); await hold('ArrowRight', 39, 1); } P('弦 右矢印', o);
    P('弦 全位置', await run('split', `const e=$('input'); let bad=[],n=0,clean=0; for(let v=200;v<=667;v++){ put(e,v); e.dispatchEvent(new Event('change')); go(2.5); const u=txt('.num'),m=txt('.msg'); n++; if(!$('.num').hasAttribute('data-off')){ clean++; const [p,q]=u.split(':').map(Number); if(!m.includes('左に'+p+'つ、右に'+q+'つ')) bad.push([v,u,m]); } else if(!m.includes('1つも残りません')) bad.push([v,u,m]); } return {n,clean,badN:bad.length,bad:bad.slice(0,8)}`));
  }
  if (on('subs')){
    await open('subs'); await mouse('subs', '.fit', 2); P('字幕', await run('subs', `go(6); const [b,a]=$$('input'),x=txt('.num'); put(b,60); put(a,30); const y=txt('.num'); $('.fit').click(); go(1); put(a,-30); go(5); const z=txt('.num'); $('.fit').click(); go(6); return {double:x,worst:y,interrupted:z,after:txt('.num'),msg:txt('.msg')}`));
  }
  if (on('pleat')){
    await open('pleat'); P('録音 32通り・合わない物', await run('pleat', `const e=$('input'),G=[.3,1.8,.6,2.8,.7,3.2,.3]; let bad=[]; for(let v=3;v<=34;v++){ put(e,v); go(2); const k=v/10,t=24-G.reduce((s,g)=>s+Math.max(0,g-k),0),n=G.filter(g=>g>k+1e-6).length,b=$('.num b'),s=b?+b.textContent:24; if(Math.abs(s-t)>.051||(n&&!txt('.msg').startsWith(n+'か所'))||$('.raw').disabled!==!n) bad.push([v,s,t,n,txt('.msg')]); } put(e,7); go(2); $('.raw').focus(); return bad`));
    await hold('Enter', 13, 9, '\r'); P('録音 Enter押しっぱなし', await run('pleat', `go(3); return txt('.num')+' '+txt('.raw')`));
    P('録音 途中の札の合計', await run('pleat', `const C=CanvasRenderingContext2D.prototype,o=C.fillText,di=C.drawImage; let t=[]; C.drawImage=function(...q){ if(q.length===5&&q[1]===0&&q[2]===0&&q[3]>200) t=[]; return di.apply(this,q); }; C.fillText=function(x,...q){ t.push(String(x)); return o.call(this,x,...q); }; let bad=[],n=0; const see=(w)=>{ const s=t.filter(x=>/^−[0-9.]+秒$/.test(x)).reduce((a,x)=>a+parseFloat(x.slice(1)),0),b=$('.num b'),d=b?24-parseFloat(b.textContent):0,l=t.find(x=>/短い/.test(x)); n++; if(Math.abs(s-d)>.01||(l&&Math.abs(parseFloat(l)-s)>.01)) bad.push([w,s,d,l]); }; const e=$('input'); for(let v=34;v>=3;v--){ put(e,v); for(let i=0;i<4;i++){ t=[]; go(.05); see(v); } } for(const k of [0,1]){ $('.raw').click(); for(let i=0;i<40;i++){ t=[]; go(.05); see('raw'+k); } } C.fillText=o; C.drawImage=di; return {n,bad:bad.slice(0,5),num:txt('.num')}`));
    await mouse('pleat', '.raw', 2); P('録音 ダブルクリック', await run('pleat', `const b=txt('.raw'); go(3); return b+' '+txt('.num')`)); await mouse('pleat', '.raw', 1); P('録音 もう1回', await run('pleat', `go(3); return txt('.raw')+' '+txt('.num')`));
  }
  if (on('chart')){
    await open('chart'); P('記録紙', await run('chart', `const [a,b]=$$('input'),o=[]; for(const [x,y] of [[80,0],[80,16],[90,0],[60,30],[90,30]]){ put(a,x); put(b,y); o.push(txt('.num')+' '+txt('.msg')); } return o`));
  }
  if (on('chores')){
    await open('chores'); await mouse('chores', '.mix', 1); P('用事', await run('chores', `go(2.5); const e=$('input'),c=[]; for(let d=1;d<=28;d++){ put(e,d); go(.5); const t=e.getAttribute('aria-valuetext').split('。')[1]; c.push(t==='用事なし'?0:t.split('、').length); } return [txt('.num'),txt('.msg'),c.join(' '),Math.max(...c)]`));
    await run('chores', `$('.mix').focus()`); await hold('Enter', 13, 9, '\r'); P('用事 Enter押しっぱなし', await run('chores', `go(3); return txt('.num')+' '+txt('.mix')`)); await mouse('chores', '.mix', 2); P('用事 ダブルクリック', await run('chores', `go(3); return txt('.num')+' '+txt('.mix')`));
  }
  if (logs.length) P('エラー', logs);
  try{ await Promise.race([send('Browser.close'), sleep(1500)]); }catch(e){}
  br.kill(); srv.close(); process.exit(0);
})().catch(e => { console.error(e); br0 && br0.kill(); process.exit(1); });

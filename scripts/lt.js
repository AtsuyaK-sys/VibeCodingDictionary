#!/usr/bin/env node
/* タブを開いた時に、画面が固まる時間を測る： bash u.sh lt <作業フォルダ> "ページ.html#タブ,…" [--w 390] [--cpu 4] [--scroll]
   長い処理（50ミリ秒をこえる物）の、合計と一番長い1つを出す。--scroll：下まで送って、作り残しが無いかも見る */
const fs = require('fs'), path = require('path'), http = require('http');
const A = process.argv.slice(2), root = path.resolve(A[0]), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; };
const { open, sleep } = require(path.join(root, 'tools/headless.js')), MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.webmanifest':'application/json' };
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); fs.readFile(f, (e, b) => { s.writeHead(e ? 404 : 200, { 'Content-Type':(MIME[path.extname(f)] || 'text/plain') + ';charset=utf-8', 'Cache-Control':'no-store' }); s.end(b); }); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + srv.address().port + '/', B = await open({ limitMin:8 });
  try{
    const { targetId } = await B.send('Target.createTarget', { url:'about:blank' }), S = (await B.send('Target.attachToTarget', { targetId, flatten:true })).sessionId, logs = [];
    B.on((m, p) => { if (m === 'Runtime.exceptionThrown') logs.push((p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n')[0]); if (m === 'Runtime.consoleAPICalled' && p.type === 'error') logs.push('error ' + p.args.map((a) => a.value || a.description).join(' ').slice(0, 160)); });
    const js = async (e) => { const r = await B.send('Runtime.evaluate', { expression:`(async()=>{${e}})()`, awaitPromise:true, returnByValue:true }, S); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    await B.send('Page.enable', {}, S); await B.send('Runtime.enable', {}, S);
    await B.send('Page.addScriptToEvaluateOnNewDocument', { source:`window.__lt=[];new PerformanceObserver((l)=>l.getEntries().forEach((e)=>__lt.push([Math.round(e.startTime),Math.round(e.duration)]))).observe({type:'longtask',buffered:true})` }, S);
    const w = +opt('w', 390); await B.send('Emulation.setDeviceMetricsOverride', { width:w, height:800, deviceScaleFactor:w < 600 ? 3 : 1, mobile:w < 600 }, S);
    for (const cpu of String(opt('cpu', '1')).split(',')) for (const u of A[1].split(',')){
      await B.send('Emulation.setCPUThrottlingRate', { rate:+cpu }, S); await B.send('Page.navigate', { url:'about:blank' }, S); await sleep(150); await B.send('Page.navigate', { url:base + u }, S); await sleep(3500 + 1500 * cpu);
      const sum = (l) => `合計 ${l.reduce((a, x) => a + x[1], 0)}ms・最長 ${Math.max(0, ...l.map((x) => x[1]))}ms（${l.length}回）`;
      const all = await js('return __lt'), count = () => js(`return [...document.querySelectorAll('.panel.on .stage')].filter(e=>e.offsetParent).map(e=>[e.closest('article')?.querySelector('h4')?.textContent,e.querySelector('.stage-inner').childElementCount])`), c0 = await count();
      console.log(`${u} CPU1/${cpu} 開いた時：${sum(all)}　作った見本 ${c0.filter((x) => x[1]).length}/${c0.length}`);
      if (A.includes('--scroll')){
        const n = all.length; await js(`for(let y=0;y<document.documentElement.scrollHeight;y+=60){ scrollTo({top:y,behavior:'instant'}); await new Promise(r=>requestAnimationFrame(r)); if(y%600===0) await new Promise(r=>setTimeout(r,350)); }`); await sleep(500);
        const after = (await js('return __lt')).slice(n), c1 = await count(); console.log(`   下まで送った時：${sum(after)}　作った見本 ${c1.filter((x) => x[1]).length}/${c1.length}${c1.filter((x) => !x[1]).length ? '　残り：' + c1.filter((x) => !x[1]).map((x) => x[0]).slice(0, 6).join('、') : ''}`);
      }
      while (logs.length) console.log('   ✗ ' + logs.shift());
    }
  } finally { await B.close(); srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });

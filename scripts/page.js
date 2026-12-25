#!/usr/bin/env node
/* ページを写真に撮る。 node page.js <作業フォルダ> <ページ.html[#タブ]> … --out <フォルダ> [--w 1280,375] [--h 900] [--dark] [--reduce] [--full 最大の高さ] [--act "JS"] [--name 名前] [--y 位置] [--init "JS（ページより先に動かす）"] [--eval "JS（値を文字で出す）"]
   1回の実行でブラウザは1つ。tools/headless.js の順番待ちを通る */
const fs = require('fs'), path = require('path'), http = require('http');
const A = process.argv.slice(2), root = path.resolve(A[0]), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; }, flag = (k) => A.includes('--' + k);
const pages = []; for (let i = 1; i < A.length && !A[i].startsWith('--'); i++) pages.push(A[i]);
const { open, sleep } = require(path.join(root, 'tools/headless.js')), OUT = path.resolve(opt('out', '.')); fs.mkdirSync(OUT, { recursive:true });
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.webmanifest':'application/json' };
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type':(MIME[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8', 'Cache-Control':'no-store' }); fs.createReadStream(f).pipe(s); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + srv.address().port + '/', B = await open({ limitMin:+opt('limit', 15) }), logs = [];
  let S; try{
  B.on((m, p) => { if (m === 'Runtime.exceptionThrown') logs.push('例外: ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n').slice(0, 2).join(' | ')); if (m === 'Runtime.consoleAPICalled' && p.type === 'error') logs.push('console.error: ' + p.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 300)); });
  const { targetId } = await B.send('Target.createTarget', { url:'about:blank' }); S = (await B.send('Target.attachToTarget', { targetId, flatten:true })).sessionId;
  const js = async (e) => { const r = await B.send('Runtime.evaluate', { expression:`(async()=>{${e}})()`, awaitPromise:true, returnByValue:true }, S); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await B.send('Page.enable', {}, S); await B.send('Runtime.enable', {}, S); if (opt('init')) await B.send('Page.addScriptToEvaluateOnNewDocument', { source:opt('init') }, S);
  await B.send('Emulation.setEmulatedMedia', { features:[{ name:'prefers-color-scheme', value:flag('dark') ? 'dark' : 'light' }, { name:'prefers-reduced-motion', value:flag('reduce') ? 'reduce' : 'no-preference' }] }, S);
  for (const w of opt('w', '1280').split(',').map(Number)) for (const pg of pages){
    const h = +opt('h', w < 600 ? 812 : 900); await B.send('Emulation.setDeviceMetricsOverride', { width:w, height:h, deviceScaleFactor:1, mobile:w < 600 }, S);
    await B.send('Page.navigate', { url:'about:blank' }, S); await sleep(100); await B.send('Page.navigate', { url:base + pg }, S); await sleep(500);
    for (let i = 0; i < 60; i++){ if (await js('return document.readyState==="complete"').catch(() => 0)) break; await sleep(200); }
    await js('await document.fonts.ready').catch(() => 0); await sleep(+opt('wait', 700));
    if (opt('act')) { const v = await js(opt('act')); if (v !== undefined) console.log(pg, w, JSON.stringify(v)); await sleep(+opt('after', 500)); }
    const over = await js('return document.documentElement.scrollWidth-innerWidth'); if (over > 0) console.log(`✗ はみ出し +${over}px ${pg} ${w}`);
    if (opt('eval')) console.log(pg, w, JSON.stringify(await js(opt('eval'))));
    const y = +opt('y', 0), H = flag('full') ? Math.min(+opt('full', 4000), await js('return document.documentElement.scrollHeight') - y) : h;
    if (!flag('noshot')){ const c = await B.send('Page.captureScreenshot', { format:'jpeg', quality:80, captureBeyondViewport:flag('full'), ...(flag('full') ? { clip:{ x:0, y, width:w, height:H, scale:1 } } : {}) }, S), f = path.join(OUT, `${opt('name', '')}${pg.replace(/[^\w-]+/g, '_')}-${w}${flag('dark') ? '-dark' : ''}.jpg`); fs.writeFileSync(f, Buffer.from(c.data, 'base64')); console.log(f); }
    while (logs.length) console.log('✗', pg, w, logs.shift());
  } }catch(e){ console.error(e); process.exitCode = 1; } srv.close(); await B.close(); process.exit(process.exitCode || 0);
})();

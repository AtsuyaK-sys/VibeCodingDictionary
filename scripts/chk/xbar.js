// 実践例集の段階の帯の高さを、全部の見本・全部の段階・4つの幅で測る。 u.sh ../../shots/chk/xbar <作業フォルダ>
const fs = require('fs'), path = require('path'), http = require('http');
const root = path.resolve(process.argv[2]), { open, sleep } = require(path.join(root, 'tools/headless.js'));
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png' };
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type':(MIME[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8' }); fs.createReadStream(f).pipe(s); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + srv.address().port + '/', B = await open({ limitMin:20 });
  try{
    const { targetId } = await B.send('Target.createTarget', { url:'about:blank' }), S = (await B.send('Target.attachToTarget', { targetId, flatten:true })).sessionId, cdp = (m, p) => B.send(m, p || {}, S);
    const js = async (e) => { const r = await cdp('Runtime.evaluate', { expression:'(async()=>{' + e + '})()', awaitPromise:true, returnByValue:true }); return r.exceptionDetails ? '✗式 ' + (r.exceptionDetails.exception || {}).description : r.result.value; };
    await cdp('Page.enable');
    for (const w of [701, 768, 1000, 1280, 1600]) for (const t of ['shop', 'app', 'read', 'event', 'learn', 'data', 'work', 'site']){
      await cdp('Emulation.setDeviceMetricsOverride', { width:w, height:900, deviceScaleFactor:1, mobile:false }); await cdp('Page.navigate', { url:'about:blank' }); await cdp('Page.navigate', { url:base + 'showcase.html#' + t }); await sleep(1800);
      console.log(w, t, await js(`const out = []; for (const x of document.querySelectorAll('.panel.on .xs')){ x.scrollIntoView({ block:'start', behavior:'instant' }); await new Promise((r) => setTimeout(r, 120)); const L = []; for (const b of x.querySelectorAll('.xs-steps button')){ b.click(); await new Promise((r) => setTimeout(r, 90)); const n = x.querySelector('.xs-now'); L.push(x.querySelector('.xs-bar').offsetHeight + (x.querySelector('.xs-bar').scrollWidth > x.querySelector('.xs-bar').clientWidth ? '✗' : '')); } out.push(L.join(',')); } return out.join(' | ')`));
    }
  } finally { await B.close(); srv.close(); }
})().catch((e) => { console.error('失敗', e.message); process.exit(1); });

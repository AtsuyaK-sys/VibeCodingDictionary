// 折りたたんだ指示文：コピーに全部入るか。u.sh ../../shots/chk/foldcopy <作業フォルダ> <辞典,…>
const fs = require('fs'), path = require('path'), http = require('http');
const [rootA, names] = process.argv.slice(2), root = path.resolve(rootA);
const { open, sleep } = require(path.join(root, 'tools/headless.js'));
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png' };
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type':(MIME[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8' }); fs.createReadStream(f).pipe(s); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port + '/', B = await open({ limitMin:5 });
  try{
    const { targetId } = await B.send('Target.createTarget', { url:'about:blank' }), S = (await B.send('Target.attachToTarget', { targetId, flatten:true })).sessionId;
    const js = async (e) => { const r = await B.send('Runtime.evaluate', { expression:e, awaitPromise:true, returnByValue:true }, S); return r.exceptionDetails ? '例外 ' + (r.exceptionDetails.exception || {}).description : r.result.value; };
    await B.send('Page.enable', {}, S);
    for (const nm of names.split(',')) for (const w of [1000, 320]){
      await B.send('Emulation.setDeviceMetricsOverride', { width:w, height:800, deviceScaleFactor:1, mobile:false }, S);
      await B.send('Page.navigate', { url:base + nm + '.html#use' }, S); await sleep(2500);
      console.log(nm, w, JSON.stringify(await js(`(async () => {
        let got = ''; Object.defineProperty(navigator, 'clipboard', { configurable:true, value:{ writeText:async (t) => { got = t; } } });
        const out = []; const L = [...document.querySelectorAll('.panel.on .item')];
        for (const it of L){ const p = it.querySelector('.prompt'), d = p.querySelector('.prompt-more'); got = ''; p.querySelector('.copy').click(); await new Promise(r => setTimeout(r, 30));
          const shown = [...p.querySelectorAll(':scope > p')].map(x => x.textContent).join('\\n') + (d ? '\\n' + d.querySelector('p').textContent : '');
          let op = '-'; if (d){ const a = p.offsetHeight; d.querySelector('summary').click(); await new Promise(r => setTimeout(r, 30)); op = d.open && p.offsetHeight > a + 100 ? '開く' : '✗開かない'; d.open = false; }
          out.push((got === shown ? '○' : '✗ちがう') + got.length + op); }
        return { 件:L.length, out, 横:document.documentElement.scrollWidth - innerWidth }; })()`)));
    }
  } finally { await B.close(); srv.close(); }
})().catch(e => { console.error('失敗', e.message); process.exit(1); });

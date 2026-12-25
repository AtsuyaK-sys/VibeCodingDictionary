// 「AIへの指示例」の見え方。u.sh ../../shots/chk/promptshot <作業フォルダ> <辞典> <何件目（0から）> <幅,…>
const fs = require('fs'), path = require('path'), http = require('http');
const [rootA, nm, iA, wA] = process.argv.slice(2), root = path.resolve(rootA);
const { open, sleep } = require(path.join(root, 'tools/headless.js'));
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png' };
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type':(MIME[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8' }); fs.createReadStream(f).pipe(s); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port + '/', B = await open({ limitMin:5 });
  try{
    const { targetId } = await B.send('Target.createTarget', { url:'about:blank' }), S = (await B.send('Target.attachToTarget', { targetId, flatten:true })).sessionId;
    const js = async (e) => (await B.send('Runtime.evaluate', { expression:e, awaitPromise:true, returnByValue:true }, S)).result.value;
    await B.send('Page.enable', {}, S);
    for (const w of wA.split(',').map(Number)){
      await B.send('Emulation.setDeviceMetricsOverride', { width:w, height:900, deviceScaleFactor:1, mobile:false }, S);
      await B.send('Page.navigate', { url:base + nm + '.html#use' }, S); await sleep(2500);
      const r = await js(`(() => { const L = [...document.querySelectorAll('.panel.on .item')]; const it = L[${iA}]; const p = it && it.querySelector('.prompt'); if (!p) return { n:L.length }; const b = p.getBoundingClientRect(); return { n:L.length, x:0, y:b.top + scrollY - 40, h:b.height + 120, pw:b.width, ph:b.height, t:it.querySelector('h4') && it.querySelector('h4').textContent.slice(0, 30), all:document.documentElement.scrollHeight }; })()`);
      console.log(w, JSON.stringify(r)); if (r.y === undefined) continue;
      const s = await B.send('Page.captureScreenshot', { format:'jpeg', quality:80, captureBeyondViewport:true, clip:{ x:0, y:r.y, width:w, height:Math.min(r.h, 2600), scale:1 } }, S);
      fs.writeFileSync(`B:/Myapp/_review/shots/chk/prompt-${process.argv[6] || ""}${nm}-${iA}-${w}.jpg`, Buffer.from(s.data, 'base64'));
    }
  } finally { await B.close(); srv.close(); }
})().catch(e => { console.error('失敗', e.message); process.exit(1); });

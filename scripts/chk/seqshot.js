// 決まった部品だけを、辞典ごとに全部のタブから探して撮る。 u.sh ../../shots/chk/seqshot <作業フォルダ> <辞典,…> <幅> <部品のセレクタ> <出力フォルダ> [最後まで進めるか 1/0]
const fs = require('fs'), path = require('path'), http = require('http');
const [root, books, W, sel, out, adv] = process.argv.slice(2), { open, sleep } = require(path.resolve(root) + '/tools/headless.js');
const M = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml' };
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!fs.existsSync(f) || !fs.statSync(f).isFile()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type':(M[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8' }); s.end(fs.readFileSync(f)); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const B = await open({ limitMin:20 }), send = B.send;
  try{
    const { targetId } = await send('Target.createTarget', { url:'about:blank' }), { sessionId:S } = await send('Target.attachToTarget', { targetId, flatten:true });
    const js = async (e) => (await send('Runtime.evaluate', { expression:`(async()=>{${e}})()`, awaitPromise:true, returnByValue:true }, S)).result.value;
    await send('Page.enable', {}, S); await send('Runtime.enable', {}, S);
    await send('Emulation.setDeviceMetricsOverride', { width:+W, height:900, deviceScaleFactor:1, mobile:+W < 600 }, S);
    fs.mkdirSync(out, { recursive:true });
    for (const b of books.split(',')){
      await send('Page.navigate', { url:`http://127.0.0.1:${srv.address().port}/${b}.html` }, S);
      for (let i = 0; i < 80 && !await js('return !!document.querySelector(".panel.on .item, .panel.on .sec")'); i++) await sleep(100);
      const tabs = await js('return [...document.querySelectorAll("[role=tab][id^=t-], .tabs [role=tab], .tab")].map(x=>x.id||x.getAttribute("aria-controls")||x.textContent)') || [];
      const n = await js('return document.querySelectorAll(".panel").length');
      let k = 0;
      for (let t = 0; t < n; t++){
        await js(`const p=[...document.querySelectorAll('.panel')][${t}]; location.hash='#'+(p.dataset.id||p.id.replace(/^(p|panel)-/,''));`); await sleep(500);
        const c = await js(`return document.querySelectorAll('.panel.on ${sel}').length`) || 0;
        for (let i = 0; i < c; i++){
          await js(`const e=document.querySelectorAll('.panel.on ${sel}')[${i}]; e.scrollIntoView({block:'start',behavior:'instant'}); scrollBy(0,-130);`); await sleep(500);
          if (+adv) await js(`const e=document.querySelectorAll('.panel.on ${sel}')[${i}], b=e.querySelector('.next'); for(let z=0;z<9&&b&&!/最初/.test(b.textContent);z++) b.click();`);
          await sleep(400);
          const r = await js(`const e=document.querySelectorAll('.panel.on ${sel}')[${i}].getBoundingClientRect(); return {x:Math.max(0,e.left-6),y:e.top+scrollY-6,width:Math.min(innerWidth,e.width+12),height:Math.min(1400,e.height+12)}`);
          const { data } = await send('Page.captureScreenshot', { format:'jpeg', quality:86, clip:{ ...r, scale:1 }, captureBeyondViewport:true }, S);
          fs.writeFileSync(`${out}/${b}-${W}-${++k}.jpg`, Buffer.from(data, 'base64'));
        }
      }
      console.log(b, W, 'タブ', n, '見つけた数', k);
    }
  }catch(e){ console.error(e); }finally{ srv.close(); await B.close(); process.exit(0); }
})();

// 選んだ分類の札が、送りボタンの下に隠れていないかを、幅と分類を変えて数える。u.sh ../../shots/chk/tabsee <作業フォルダ> <辞典,…> <幅,…>
const fs = require('fs'), path = require('path'), http = require('http');
const [root, list, ws] = process.argv.slice(2), { open, sleep } = require(path.resolve(root) + '/tools/headless.js');
const M = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml' };
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!fs.existsSync(f) || !fs.statSync(f).isFile()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type':(M[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8' }); s.end(fs.readFileSync(f)); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const B = await open({ limitMin:15 }), send = B.send;
  try{
    const { targetId } = await send('Target.createTarget', { url:'about:blank' }), { sessionId:S } = await send('Target.attachToTarget', { targetId, flatten:true });
    const js = async (e) => { const r = await send('Runtime.evaluate', { expression:`(async()=>{${e}})()`, awaitPromise:true, returnByValue:true }, S); if (r.exceptionDetails) console.log('✗', JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result && r.result.value; };
    await send('Page.enable', {}, S); await send('Runtime.enable', {}, S);
    const see = () => js(`const b=document.querySelector('nav.tabs [aria-selected=true]'), n=document.querySelector('nav.tabs'), a=b.getBoundingClientRect(), v=(s)=>{ const e=n.querySelector(s); return e&&getComputedStyle(e).display!=='none'?e.getBoundingClientRect():null }, l=v('.tabs-more.l'), r=v('.tabs-more.r'), N=n.getBoundingClientRect(); return [b.textContent.trim(), Math.round(Math.max(0,(l?l.right:N.left)-a.left, a.right-(r?r.left:N.right)))]`);
    for (const b of list.split(',')) for (const w of ws.split(',')){
      await send('Emulation.setDeviceMetricsOverride', { width:+w, height:900, deviceScaleFactor:1, mobile:false }, S);
      await send('Page.navigate', { url:'about:blank' }, S); await sleep(100);
      await send('Page.navigate', { url:`http://127.0.0.1:${srv.address().port}/${b}.html` }, S);
      for (let i = 0; i < 80 && !await js('return !!document.querySelector("nav.tabs [role=tab]")'); i++) await sleep(100);
      const ids = await js('return [...document.querySelectorAll("nav.tabs [role=tab]")].map(e=>e.id.replace(/^tab-/,""))'), bad = [];
      for (const id of ids){
        await send('Page.navigate', { url:'about:blank' }, S); await send('Page.navigate', { url:`http://127.0.0.1:${srv.address().port}/${b}.html#${id}` }, S);
        for (let i = 0; i < 80 && !await js('return !!document.querySelector("nav.tabs [aria-selected=true]")'); i++) await sleep(60);
        await sleep(700); const [n, h] = await see(); if (h > 1) bad.push(`直接${n}${h}px`);
      }
      for (let i = 0; i < ids.length; i++){ await js(`document.querySelectorAll('nav.tabs [role=tab]')[${i}].click()`); await sleep(120); const [n, h] = await see(); if (h > 1) bad.push(`押す${n}${h}px`); }
      console.log(`${b} ${w}px 分類${ids.length}：隠れる ${bad.length} ${bad.join('、')}`);
    }
  }catch(e){ console.error(e); }finally{ srv.close(); await B.close(); process.exit(0); }
})();

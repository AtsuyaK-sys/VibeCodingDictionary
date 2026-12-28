// 端まで送った後の指の横送りで、ブラウザの「もどる」が動くかを見る（採点用の一時ファイル）
const fs = require('fs'), path = require('path'), http = require('http');
const root = path.resolve(process.argv[2]), w = +process.argv[3], css = process.argv[4] || '';
const { open, sleep } = require(path.join(root, 'tools/headless.js'));
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml' };
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type':(MIME[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8' }); fs.createReadStream(f).pipe(s); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + srv.address().port + '/', B = await open({ limitMin:5 });
  try{
    const { targetId } = await B.send('Target.createTarget', { url:'about:blank' }), S = (await B.send('Target.attachToTarget', { targetId, flatten:true })).sessionId;
    const js = async (e) => (await B.send('Runtime.evaluate', { expression:`(async()=>{${e}})()`, awaitPromise:true, returnByValue:true }, S)).result.value;
    await B.send('Page.enable', {}, S); await B.send('Emulation.setDeviceMetricsOverride', { width:w, height:900, deviceScaleFactor:1, mobile:w < 600 }, S);
    for (const [cls, box, toEnd, dx] of [['wd-tate', '.book', 'e.scrollLeft=-9999', 1], ['wd-stick', '.scroll', 'e.scrollLeft=0', 1], ['wd-tate', '.book', 'e.scrollLeft=0', -1]]){
      await B.send('Page.navigate', { url:base + 'start.html' }, S); await sleep(1500); await B.send('Page.navigate', { url:base + 'web-design.html#layout' }, S); await sleep(3500);
      await js(`const st=document.createElement('style');st.textContent=${JSON.stringify(css)};document.head.append(st);`);
      const p = await js(`const r=document.querySelector('.panel.on .${cls}'); r.scrollIntoView({block:'center',behavior:'instant'}); await new Promise(r=>setTimeout(r,2500)); const e=r.querySelector('${box}'); e.style.scrollBehavior='auto'; ${toEnd}; await new Promise(r=>setTimeout(r,600)); const b=e.getBoundingClientRect(); return {x:b.x,y:b.y+b.height/2,w:b.width,s:Math.round(e.scrollLeft)}`);
      for (const len of [120, 200, 260]){
        const x0 = dx > 0 ? p.x + 15 : p.x + p.w - 15, before = await js('return location.pathname');
        await B.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ x:x0, y:p.y }] }, S);
        for (let i = 1; i <= 16; i++){ await B.send('Input.dispatchTouchEvent', { type:'touchMove', touchPoints:[{ x:x0 + dx * len * i / 16, y:p.y }] }, S); await sleep(12); }
        await B.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] }, S); await sleep(1500);
        const h = await B.send('Page.getNavigationHistory', {}, S);
        console.log(`${w}px ${cls} ${dx > 0 ? '右' : '左'}へ${len}px（scrollLeft ${p.s}）：${before} → ${await js('return location.pathname')}　履歴 ${h.currentIndex + 1}/${h.entries.length}`);
        if (before !== await js('return location.pathname')) break;
      }
    }
  }catch(e){ console.error(e); }
  srv.close(); await B.close(); process.exit(0);
})();

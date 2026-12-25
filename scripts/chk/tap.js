// 指で押した時に、値や理由が出るかを調べて撮る。 u.sh ../../shots/chk/tap <作業フォルダ> <出力>
const fs = require('fs'), path = require('path'), http = require('http');
const [root, out] = process.argv.slice(2), { open, sleep } = require(path.resolve(root) + '/tools/headless.js');
const M = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml' };
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!fs.existsSync(f) || !fs.statSync(f).isFile()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type':(M[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8' }); s.end(fs.readFileSync(f)); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const B = await open({ limitMin:20 }), send = B.send;
  try{
    const { targetId } = await send('Target.createTarget', { url:'about:blank' }), { sessionId:S } = await send('Target.attachToTarget', { targetId, flatten:true });
    const js = async (e) => { const r = await send('Runtime.evaluate', { expression:`(async()=>{${e}})()`, awaitPromise:true, returnByValue:true }, S); if (r.exceptionDetails) console.log('✗ページの誤り', JSON.stringify(r.exceptionDetails.exception && r.exceptionDetails.exception.description).slice(0, 300)); return r.result && r.result.value; };
    await send('Page.enable', {}, S); await send('Runtime.enable', {}, S);
    await send('Emulation.setDeviceMetricsOverride', { width:375, height:900, deviceScaleFactor:1, mobile:true }, S);
    await send('Emulation.setTouchEmulationEnabled', { enabled:true, maxTouchPoints:5 }, S);
    fs.mkdirSync(out, { recursive:true });
    const go = async (u) => { await send('Page.navigate', { url:'about:blank' }, S); await send('Page.navigate', { url:`http://127.0.0.1:${srv.address().port}/${u}` }, S); for (let i = 0; i < 80 && !await js('return !!document.querySelector(".panel.on .item, .panel.on .sec")'); i++) await sleep(100); await sleep(900); };
    const item = (nm) => `[...document.querySelectorAll('.panel.on .item')].find(i=>i.textContent.includes(${JSON.stringify(nm)}))`;
    const tap = async (x, y) => { await send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ x, y }] }, S); await sleep(60); await send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] }, S); await sleep(500); };
    const at = async (nm, sel, k, fx = .5, fy = .5) => { await js(`const e=${item(nm)}.querySelectorAll(${JSON.stringify(sel)})[${k}]; e.scrollIntoView({block:'center',behavior:'instant'});`); await sleep(500); return js(`const r=${item(nm)}.querySelectorAll(${JSON.stringify(sel)})[${k}].getBoundingClientRect(); return [r.left+r.width*${fx}, r.top+r.height*${fy}]`); };
    const shot = async (n) => { const { data } = await send('Page.captureScreenshot', { format:'jpeg', quality:86 }, S); fs.writeFileSync(`${out}/${n}.jpg`, Buffer.from(data, 'base64')); };
    const tips = `return [...document.querySelectorAll('.panel.on .dv-tip')].filter(t=>!t.hidden).map(t=>t.innerText.replace(/\\n/g,' / '))`;
    await go('dataviz.html#more'); await tap(...await at('タイルグリッド地図', '.dv-tiles div', 0)); console.log('地図の北海道を押す', JSON.stringify(await js(tips))); await shot('map');
    await tap(...await at('タイルグリッド地図', '.dv-ramp', 0)); console.log('ほかの所を押す', JSON.stringify(await js(tips)));
    await go('dataviz.html#basic'); const n = await js(`return [...document.querySelectorAll('.panel.on .item')].filter(i=>i.querySelector('.hit')).map(i=>i.querySelector('h3,h4,.nm')?.textContent)[0]`); console.log('折れ線の見本', n);
    const p = await js(`const e=document.querySelector('.panel.on .hit'); e.scrollIntoView({block:'center',behavior:'instant'}); await new Promise(r=>setTimeout(r,400)); const r=e.getBoundingClientRect(); return [r.left+r.width*.6,r.top+r.height*.4]`); await tap(...p); console.log('折れ線を押す', JSON.stringify(await js(tips))); await shot('line');
    await go('ux-writing.html'); console.log('はじめ', await js(`return ${item('読みやすさチェッカー')}.querySelector('.ux-why').innerText`));
    await tap(...await at('読みやすさチェッカー', 'mark', 0, .2, .5)); console.log('印を押す', await js(`return ${item('読みやすさチェッカー')}.querySelector('.ux-why').innerText`)); await shot('ux');
    await js(`const t=${item('読みやすさチェッカー')}.querySelector('.tx'); t.value='短い文です。'; t.dispatchEvent(new Event('input',{bubbles:true}));`); await sleep(400); console.log('直した後', await js(`return ${item('読みやすさチェッカー')}.querySelector('.ux-why').innerText`));
    await js(`const t=${item('読みやすさチェッカー')}.querySelector('.tx'); t.value=''; t.dispatchEvent(new Event('input',{bubbles:true}));`); await sleep(400); console.log('空', await js(`return ${item('読みやすさチェッカー')}.querySelector('.ux-why').innerText`));
    await go('web-design.html#scroll'); await at('count up number', '.s-box', 0); await sleep(1900); console.log('数字', JSON.stringify(await js(`return [...${item('count up number')}.querySelectorAll('.s-count')].map(n=>n.textContent)`))); await shot('count');
    await js(`${item('count up number')}.querySelector('.s-box').scrollTo({top:999,behavior:'instant'})`); await sleep(1900); console.log('下まで送る', JSON.stringify(await js(`return [...${item('count up number')}.querySelectorAll('.s-count')].map(n=>n.textContent)`)));
  }catch(e){ console.error(e); }finally{ srv.close(); await B.close(); process.exit(0); }
})();

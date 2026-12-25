// 3Dの最後の2つ：箱の打ち直しと、取り置きの後の Shift+Tab。 u.sh ../../shots/chk/dlast <作業フォルダ>
const fs = require('fs'), path = require('path'), http = require('http');
const root = path.resolve(process.argv[2]);
const { open, sleep } = require(path.join(root, 'tools/headless.js'));
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png' };
(async () => {
  const srv = http.createServer((q, s) => {
    const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()){ s.writeHead(404); return s.end(); }
    s.writeHead(200, { 'Content-Type':(MIME[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8' }); fs.createReadStream(f).pipe(s);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port + '/', B = await open({ limitMin:20 });
  try{
    const { targetId } = await B.send('Target.createTarget', { url:'about:blank' }), S = (await B.send('Target.attachToTarget', { targetId, flatten:true })).sessionId;
    const cdp = (m, p) => B.send(m, p || {}, S);
    const js = async (e) => { const r = await cdp('Runtime.evaluate', { expression:'(async()=>{' + e + '})()', awaitPromise:true, returnByValue:true }); return r.exceptionDetails ? '✗式 ' + (r.exceptionDetails.exception || {}).description : r.result.value; };
    const KEY = { Enter:[13, '\r'], Tab:[9, ''] };
    const key = async (k, mod = 0) => { const [c, text] = KEY[k]; await cdp('Input.dispatchKeyEvent', { type:text ? 'keyDown' : 'rawKeyDown', key:k, code:k, windowsVirtualKeyCode:c, modifiers:mod, ...(text ? { text } : {}) }); await cdp('Input.dispatchKeyEvent', { type:'keyUp', key:k, code:k, windowsVirtualKeyCode:c, modifiers:mod }); };
    await cdp('Page.enable');
    const PRE = (cls) => `const host = [...document.querySelectorAll('.panel.on .item *')].find((e) => e.usGo && e.usItem.cls === '${cls}'), it = host.closest('.item'), root = it.querySelector('.us-root'); const wait = (ms) => new Promise((r) => setTimeout(r, ms));`;
    const type = async (t) => { await js(PRE('ud-box') + `root.querySelectorAll('.dims input:not([type=range])')[2].select()`); for (const c of String(t)){ await cdp('Input.insertText', { text:c }); await sleep(120); } };
    const say = () => js(PRE('ud-box') + `return root.querySelector('.d2').textContent + '｜' + (root.innerText.match(/図は、[^。]*。/) || ['（文なし）'])[0]`);
    for (const w of [1000, 320]){
      await cdp('Emulation.setDeviceMetricsOverride', { width:w, height:w === 320 ? 640 : 800, deviceScaleFactor:1, mobile:false });
      await cdp('Page.navigate', { url:'about:blank' }); await cdp('Page.navigate', { url:base + 'motion-3d.html#use' }); await sleep(3000);
      for (let t = 1; t <= 2; t++){
        await js(PRE('ud-box') + `host.usGo(0); for (let k = 0; k < 160 && it.querySelector('.us-view').dataset.ready !== '0'; k++) await wait(50); const i = it.querySelectorAll('.us-root .dims input:not([type=range])')[2]; i.scrollIntoView({ block:'center', behavior:'instant' }); i.focus()`); await sleep(300);
        await type(30); const a = await say(); await sleep(1500); await type(200); console.log(w, t, '30と打つ', a, '→ 1.5秒後に200', await say());
        await sleep(1500); await type(25); await sleep(1500); await type(0); console.log('   25 → 0', await say());
        await js(PRE('ud-pot') + `host.usGo(0); for (let k = 0; k < 160 && it.querySelector('.us-view').dataset.ready !== '0'; k++) await wait(50); const b = it.querySelector('.us-root button'); b.scrollIntoView({ block:'center', behavior:'instant' }); b.focus()`); await sleep(400);
        await key('Enter'); await sleep(1300); await js(PRE('ud-pot') + `root.querySelector('.hold2').focus()`); await key('Enter'); await sleep(500);
        const f = () => js(PRE('ud-pot') + `const a = document.activeElement; return a.tagName + ' ' + (a.textContent.trim() || a.getAttribute('aria-label') || '').slice(0, 18)`), L = [await f()];
        await key('Tab', 8); await sleep(150); L.push('S+Tab ' + await f()); for (let k = 0; k < 9; k++){ await key('Tab'); await sleep(80); L.push(await f()); } for (let k = 0; k < 9; k++){ await key('Tab', 8); await sleep(80); L.push('S ' + await f()); }
        console.log('   取り置き', L.join(' → '));
      }
    }
  } finally { await B.close(); srv.close(); }
})().catch((e) => { console.error('失敗', e.message); process.exit(1); });

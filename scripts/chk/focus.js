#!/usr/bin/env node
/* 焦点の移った先が、上の帯・分類の列にかくれないか。下の方から Shift+Tab でもどって、1つずつ測る。
   u.sh ../../shots/chk/focus <作業フォルダ> <辞典,…> <幅,…> [回数] */
const fs = require('fs'), path = require('path'), http = require('http');
const [rootA, namesA, wA, nA] = process.argv.slice(2), root = path.resolve(rootA), N = +(nA || 60);
const { open, sleep } = require(path.join(root, 'tools/headless.js'));
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png' };
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type':(MIME[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8' }); fs.createReadStream(f).pipe(s); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port + '/', B = await open({ limitMin:10 });
  try{
    const { targetId } = await B.send('Target.createTarget', { url:'about:blank' }), S = (await B.send('Target.attachToTarget', { targetId, flatten:true })).sessionId;
    const js = async (e) => (await B.send('Runtime.evaluate', { expression:e, awaitPromise:true, returnByValue:true }, S)).result.value;
    await B.send('Page.enable', {}, S);
    for (const nm of namesA.split(',')) for (const w of wA.split(',').map(Number)){
      await B.send('Emulation.setDeviceMetricsOverride', { width:w, height:800, deviceScaleFactor:1, mobile:false }, S);
      await B.send('Page.navigate', { url:base + nm + '.html' }, S); await sleep(1800);
      await js('(() => { const a = [...document.querySelectorAll(".panel.on button, .panel.on a, .panel.on summary")].filter(e => e.getClientRects().length); const e = a[Math.min(a.length - 1, ' + (N + 10) + ')]; e.focus(); return 1; })()');
      await sleep(300); let bad = 0, n = 0; const ex = [];
      for (let i = 0; i < N; i++){
        for (const type of ['rawKeyDown', 'keyUp']) await B.send('Input.dispatchKeyEvent', { type, key:'Tab', code:'Tab', windowsVirtualKeyCode:9, modifiers:8 }, S);
        await sleep(60);
        const r = await js(`(() => { const e = document.activeElement; if (!e || e === document.body || e.closest('.topbar, nav.tabs')) return null; const nv = document.querySelector('nav.tabs'), t = document.querySelector('.topbar').getBoundingClientRect().bottom, nb = nv && getComputedStyle(nv).display !== 'none' && nv.getBoundingClientRect().width > innerWidth * .6 ? nv.getBoundingClientRect().bottom : 0, c = Math.max(t, nb), b = e.getBoundingClientRect(); return { hide:Math.round(c - b.top), h:Math.round(b.height), t:(e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 16) }; })()`);
        if (!r) continue; n++; if (r.hide > 1){ bad++; if (ex.length < 4) ex.push(r.t + ' ' + r.hide + '/' + r.h + 'px'); }
      }
      console.log(nm, w + 'px', '測った', n, 'かくれた', bad, ex.join('｜'));
    }
  } finally { await B.close(); srv.close(); }
})().catch(e => { console.error('失敗', e.message); process.exit(1); });

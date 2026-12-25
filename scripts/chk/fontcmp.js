// 入力欄の書体を直した影響を測る。u.sh ../../shots/chk/fontcmp <作業フォルダ> <辞典,…> <幅,…>
// 直した後（いまの形）と、元の書体に戻した形で、欄の大きさ・見本の高さ・字のあふれを比べる
const fs = require('fs'), path = require('path'), http = require('http');
const [rootA, names, widths] = process.argv.slice(2), root = path.resolve(rootA);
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
    const js = async (e) => { const r = await B.send('Runtime.evaluate', { expression:'(async()=>{' + e + '})()', awaitPromise:true, returnByValue:true }, S); return r.exceptionDetails ? '✗式 ' + (r.exceptionDetails.exception || {}).description : r.result.value; };
    await B.send('Page.enable', {}, S);
    for (const nm of names.split(',')) for (const w of widths.split(',').map(Number)){
      await B.send('Emulation.setDeviceMetricsOverride', { width:w, height:800, deviceScaleFactor:1, mobile:false }, S);
      await B.send('Page.navigate', { url:'about:blank' }, S); await B.send('Page.navigate', { url:base + nm + '.html#use' }, S); await sleep(3000);
      const out = await js(`
        const wait = (ms) => new Promise((r) => setTimeout(r, ms)), out = []; let n = 0;
        const old = document.createElement('style'); old.textContent = ':where(.us-root) :is(input, select, textarea){ font:revert; color:revert; }';
        const look = (root) => ({ h:root.offsetHeight, f:[...root.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]), select, textarea')].filter((e) => e.offsetWidth > 2).map((e) => { const c = getComputedStyle(e); return { q:e.tagName + '.' + (e.className || e.name || e.type), w:e.offsetWidth, h:e.offsetHeight, o:e.scrollWidth - e.clientWidth, ff:c.fontFamily.split(',')[0], s:c.fontSize, l:c.lineHeight, c:c.color }; }) });
        for (const it of document.querySelectorAll('.panel.on .item')){
          const host = [...it.querySelectorAll('*')].find((e) => e.usGo); if (!host) continue; it.scrollIntoView({ block:'start', behavior:'instant' }); await wait(150);
          const st = (host.usItem.states || [0]).length, seen = new Set();
          for (let i = 0; i < st; i++){
            host.usGo(i); for (let k = 0; k < 160; k++){ if (it.querySelector('.us-view').dataset.ready === String(i)) break; await wait(50); } await wait(350);
            const root = it.querySelector('.us-root'), a = look(root); document.head.append(old); await wait(60); const b = look(root); old.remove();
            n += a.f.length;
            a.f.forEach((x, k) => { const y = b.f[k]; if (!y) return; const d = []; if (Math.abs(x.w - y.w) > 1 || Math.abs(x.h - y.h) > 1) d.push('大きさ ' + y.w + 'x' + y.h + '→' + x.w + 'x' + x.h); if (x.o > 1) d.push('字があふれる ' + y.o + '→' + x.o); if (x.s !== y.s) d.push('字の大きさ ' + y.s + '→' + x.s); if (x.c !== y.c) d.push('色 ' + y.c + '→' + x.c);
              const key = x.q + d.join(); if (d.length && !seen.has(key)){ seen.add(key); out.push(host.usItem.cls + ' 状態' + i + ' ' + x.q + '：' + d.join('、')); } });
            if (Math.abs(a.h - b.h) > 1) out.push(host.usItem.cls + ' 状態' + i + ' 見本の高さ ' + b.h + '→' + a.h);
          } }
        return { 欄:n, 変わった所:out };`);
      console.log(nm, w, typeof out === 'string' ? out : '見た欄 ' + out.欄 + '\n   ' + (out.変わった所.join('\n   ') || '変わりなし'));
    }
  } finally { await B.close(); srv.close(); }
})().catch((e) => { console.error('失敗', e.message); process.exit(1); });

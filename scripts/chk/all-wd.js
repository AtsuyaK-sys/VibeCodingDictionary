// 全ページと、見本の多い5冊の全タブを、下まで送って点検する（手元でも本番でも）
// bash u.sh chk/all-wd <作業フォルダ> local|live pages|tabs <幅,幅> [--dark] [--reduce] [--only ページ.html,…]
const fs = require('fs'), path = require('path'), http = require('http'), A = process.argv.slice(2), root = path.resolve(A[0]), [, where, mode, ws] = A, flag = (k) => A.includes('--' + k), only = A.includes('--only') ? A[A.indexOf('--only') + 1].split(',') : null;
const { open, sleep } = require(path.join(root, 'tools/headless.js')), MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.webmanifest':'application/json' };
(async () => {
  const srv = http.createServer((q, s) => { let u = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (u === '/') u = '/index.html'; const f = path.join(root, u); if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type':(MIME[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8', 'Cache-Control':'no-store' }); fs.createReadStream(f).pipe(s); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const U = where === 'live' ? 'https://atsuyak-sys.github.io/VibeCodingDictionary/' : `http://127.0.0.1:${srv.address().port}/`;
  const B = await open({ limitMin:30 }), bad = []; let now = '', ng = 0, n = 0, items = 0;
  try{
    B.on((m, p) => {
      if (m === 'Runtime.exceptionThrown') bad.push(now + ' 例外 ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n').slice(0, 2).join(' '));
      if (m === 'Runtime.consoleAPICalled' && p.type === 'error') bad.push(now + ' console ' + (p.args[0]?.value || p.args[0]?.description || '').slice(0, 160));
      if (m === 'Network.responseReceived' && p.response.status >= 400) bad.push(now + ' ' + p.response.status + ' ' + p.response.url.slice(0, 120));
    });
    const { targetId } = await B.send('Target.createTarget', { url:'about:blank' }), S = (await B.send('Target.attachToTarget', { targetId, flatten:true })).sessionId, cdp = (m, p) => B.send(m, p || {}, S);
    const js = async (e) => { const r = await cdp('Runtime.evaluate', { expression:'(async()=>{' + e + '})()', awaitPromise:true, returnByValue:true }); return r.exceptionDetails ? '✗式 ' + (r.exceptionDetails.exception || {}).description : r.result.value; };
    const go = async (u) => { await cdp('Page.navigate', { url:'about:blank' }); await sleep(60); await cdp('Page.navigate', { url:U + u }); for (let i = 0; i < 150; i++){ await sleep(100); if (await js(`return document.readyState === 'complete' && !!document.querySelector('h1')`) === true) break; } await sleep(350); };
    await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Network.enable');
    await cdp('Emulation.setEmulatedMedia', { features:[{ name:'prefers-color-scheme', value:flag('dark') ? 'dark' : 'light' }, { name:'prefers-reduced-motion', value:flag('reduce') ? 'reduce' : 'no-preference' }] });
    for (const w of ws.split(',').map(Number)){
      await cdp('Emulation.setDeviceMetricsOverride', { width:w, height:w < 600 ? 812 : 900, deviceScaleFactor:1, mobile:w < 600 });
      if (mode === 'pages') for (const f of fs.readdirSync(root).filter((f) => f.endsWith('.html') && (!only || only.includes(f)))){
        now = f + ' ' + w; await go(f === 'index.html' ? '' : f); n++;
        const r = await js(`return [document.querySelector('h1')?.textContent.trim().slice(0, 40), document.documentElement.scrollWidth - innerWidth]`); if (!Array.isArray(r) || !r[0] || r[1] > 0){ ng++; console.log('✗', now, JSON.stringify(r)); }
      }
      else for (const f of only || ['web-design.html', 'ui-components.html', 'dataviz.html', 'color-typography.html', '3d.html']){
        now = f + ' ' + w; await go(f);
        const tabs = await js(`return [...document.querySelectorAll('.panel')].map((p) => p.id.replace(/^(panel|p)-/, ''))`), ids = Array.isArray(tabs) ? tabs : []; if (!ids.length){ ng++; console.log('✗ タブが見つからない', now, tabs); }
        for (const t of ids){
          now = f + '#' + t + ' ' + w; await go(f + '#' + t); n++;
          const r = await js(`const e = document.documentElement; for (let y = 0; y < e.scrollHeight; y += 500){ scrollTo({ top:y, behavior:'instant' }); await new Promise((r) => setTimeout(r, 120)); } await new Promise((r) => setTimeout(r, 900)); const P = document.querySelector('.panel.on'), L = [...P.querySelectorAll('.stage-inner')].filter((x) => x.wdItem); const lost = ${f === '3d.html'} ? [...P.querySelectorAll('canvas')].filter((c) => (c.getContext('webgl2') || c.getContext('webgl'))?.isContextLost()).length : 0; return [P.id, L.length, L.filter((x) => !(x.firstElementChild?.offsetHeight > 100)).map((x) => x.wdItem.name || x.wdItem.cls), e.scrollWidth - innerWidth, lost]`);
          if (!Array.isArray(r) || r[2].length || r[3] > 0 || r[4]){ ng++; console.log('✗', now, JSON.stringify(r)); } else items += r[1];
        }
      }
      console.log('幅', w, 'まで：見た', n, '／ だめ', ng, '／ 見本', items);
    }
    console.log([...new Set(bad)].join('\n') || 'エラー・読めないファイル 0');
  } finally { srv.close(); await B.close(); }
  process.exit(0);
})().catch((e) => { console.error('失敗', e.message); process.exit(1); });

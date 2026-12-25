// どのボタンも、焦点を置いて Enter を5回続ける。焦点が「物が無くなる側」や body へ移った所だけを出す
// u.sh ../../shots/chk/enter5 <作業フォルダ> <ページ#タブ,…> [幅]
const fs = require('fs'), path = require('path'), http = require('http');
const [rootA, pages, wA] = process.argv.slice(2), root = path.resolve(rootA), W = Number(wA || 1000);
const { open, sleep } = require(path.join(root, 'tools/headless.js'));
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png' };
const BAD = '外す|消す|削除|取りやめ|やめる|断る|片づけ|出す|空にする|捨てる';
(async () => {
  const srv = http.createServer((q, s) => {
    const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()){ s.writeHead(404); return s.end(); }
    s.writeHead(200, { 'Content-Type':(MIME[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8' }); fs.createReadStream(f).pipe(s);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port + '/', B = await open({ limitMin:25 });
  let where = '';
  try{
    B.on((m, p) => { if (m === 'Runtime.exceptionThrown') console.log('✗例外', where, ((p.exceptionDetails.exception || {}).description || p.exceptionDetails.text).slice(0, 300)); });
    const { targetId } = await B.send('Target.createTarget', { url:'about:blank' }), S = (await B.send('Target.attachToTarget', { targetId, flatten:true })).sessionId;
    const cdp = (m, p) => B.send(m, p || {}, S);
    const js = async (e) => { const r = await cdp('Runtime.evaluate', { expression:'(async()=>{' + e + '})()', awaitPromise:true, returnByValue:true }); if (r.exceptionDetails) console.log('✗式', (r.exceptionDetails.exception || {}).description); return r.result && r.result.value; };
    const enter = async () => { await cdp('Input.dispatchKeyEvent', { type:'keyDown', key:'Enter', code:'Enter', windowsVirtualKeyCode:13, text:'\r' }); await cdp('Input.dispatchKeyEvent', { type:'keyUp', key:'Enter', code:'Enter', windowsVirtualKeyCode:13 }); };
    await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Emulation.setFocusEmulationEnabled', { enabled:true });
    await cdp('Emulation.setDeviceMetricsOverride', { width:W, height:800, deviceScaleFactor:1, mobile:false });
    // 画面の中の道具
    const LIB = `
      window.T5 = {
        boxes:() => [...document.querySelectorAll('.panel.on .item')].filter((a) => a.querySelector('.us-root, .xs-app')),
        root:(k) => T5.boxes()[k].querySelector('.us-root, .xs-app'),
        host:(k) => [...T5.boxes()[k].querySelectorAll('*')].find((e) => e.usGo),
        states:(k) => { const h = T5.host(k); return h ? (h.usItem.states || [0]).length : 1; },
        name:(k) => { const a = T5.boxes()[k]; const h = a.querySelector('h3, h4'); return h ? h.textContent.trim().slice(0, 22) : String(k); },
        async set(k, i){ const h = T5.host(k); if (h){ h.usGo(i); for (let n = 0; n < 160; n++){ const v = T5.boxes()[k].querySelector('.us-view'); if (v && v.dataset.ready === String(i)) break; await new Promise((r) => setTimeout(r, 50)); } }
          else { const b = T5.boxes()[k].querySelectorAll('.xs-steps button'); b[b.length - 1].click(); await new Promise((r) => setTimeout(r, 900)); } },
        list:(k) => [...T5.root(k).querySelectorAll('button')].filter((b) => !b.disabled && b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden'),
        lab:(b) => (b.getAttribute('aria-label') || b.textContent || b.className || '').trim().replace(/\\s+/g, ' ').slice(0, 26),
        kind:(b) => (b.className || '') + '|' + (b.textContent || '').trim().replace(/[0-9０-９,]+/g, '#').slice(0, 12),
        now:(k) => { const a = document.activeElement; if (!a || a === document.body) return 'body'; return (T5.root(k).contains(a) ? '' : '〈外〉') + a.tagName + ':' + T5.lab(a); },
      };`;
    for (const pg of pages.split(',')){
      await cdp('Page.navigate', { url:'about:blank' }); await cdp('Page.navigate', { url:base + pg.replace('#', '.html#') }); await sleep(3000);
      await js(LIB); const n = await js('return T5.boxes().length'); let tried = 0, hit = 0;
      for (let k = 0; k < n; k++){
        const nm = await js(`return T5.name(${k})`), st = await js(`return T5.states(${k})`), seen = new Set();
        await js(`T5.boxes()[${k}].scrollIntoView({ block:'start', behavior:'instant' })`); await sleep(500);
        for (let i = 0; i < st; i++){
          await js(`await T5.set(${k}, ${i})`);
          const L = await js(`return T5.list(${k}).map(T5.kind)`) || [];
          for (let j = 0; j < L.length; j++){
            if (seen.has(L[j])) continue; seen.add(L[j]); tried++;
            await js(`await T5.set(${k}, ${i})`); where = `${pg} ${nm} 状態${i} ${L[j]}`;
            const first = await js(`const b = T5.list(${k})[${j}]; if (!b) return null; b.focus(); return T5.now(${k})`); if (!first) continue;
            const seq = [first]; for (let c = 0; c < 5; c++){ await enter(); await sleep(620); seq.push(await js(`return T5.now(${k})`)); }
            // 途中から「無くなる側」へ移ったか、body へ落ちたか
            const bad = seq.some((s, q) => q && s !== seq[q - 1] && (s === 'body' || (new RegExp(BAD).test(s) && !new RegExp(BAD).test(seq[q - 1]))));
            if (bad){ hit++; console.log('△', pg, nm, '状態' + i, seq.join(' → ')); }
          }
        }
        console.log('  ', pg, k + 1 + '/' + n, nm, 'ボタンの種類', seen.size);
      }
      console.log('■', pg, '試したボタン', tried, '△', hit);
    }
  } finally { await B.close(); srv.close(); }
})().catch((e) => { console.error('失敗', e.message); process.exit(1); });

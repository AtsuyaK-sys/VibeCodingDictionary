// デザイン確認の指摘の直し：①読み込みの見本 ②止めたままの見本 ③768pxの段階の帯 ④タブの帯の端
// u.sh ../../shots/chk/dfix <作業フォルダ>
const fs = require('fs'), path = require('path'), http = require('http');
const root = path.resolve(process.argv[2]), OUT = 'B:/Myapp/_review/shots/chk/';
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
    const size = (w, h) => cdp('Emulation.setDeviceMetricsOverride', { width:w, height:h, deviceScaleFactor:1, mobile:false });
    const go = async (u) => { await cdp('Page.navigate', { url:'about:blank' }); await cdp('Page.navigate', { url:base + u }); await sleep(2800); };
    const shot = async (n) => { const { data } = await cdp('Page.captureScreenshot', { format:'jpeg', quality:85 }); fs.writeFileSync(OUT + 'dfix-' + n + '.jpg', Buffer.from(data, 'base64')); };
    const click = async (x, y) => { await cdp('Input.dispatchMouseEvent', { type:'mouseMoved', x, y }); await cdp('Input.dispatchMouseEvent', { type:'mousePressed', x, y, button:'left', buttons:1, clickCount:1 }); await cdp('Input.dispatchMouseEvent', { type:'mouseReleased', x, y, button:'left', clickCount:1 }); };
    await cdp('Page.enable');
    const PRE = (cls) => `const host = [...document.querySelectorAll('.panel.on .item *')].find((e) => e.usGo && e.usItem.cls === '${cls}'), it = host.closest('.item'), root = it.querySelector('.us-root'); const wait = (ms) => new Promise((r) => setTimeout(r, ms));`;
    // ①
    for (const w of [1000, 320]){
      await size(w, 800); await go('motion-creatures.html#use');
      await js(PRE('uc-skel') + `it.scrollIntoView({ block:'start', behavior:'instant' })`); await sleep(2600);
      console.log('①', w, '開いて2.6秒', await js(PRE('uc-skel') + `return root.querySelector('.say p').textContent + ' / 行 ' + root.querySelectorAll('.runs li').length + ' / ' + root.querySelector('.runs').className`)); await shot('skel-open-' + w);
      const st = await js(PRE('uc-skel') + `return host.usItem.states.map((s) => s.t)`);
      for (let i = 0; i < st.length; i++){
        const a = await js(PRE('uc-skel') + `host.usGo(${i}); for (let k = 0; k < 160 && it.querySelector('.us-view').dataset.ready !== '${i}'; k++) await wait(50); return it.querySelector('.us-root .say p').textContent`);
        const p = await js(PRE('uc-skel') + `const e = root.querySelector('[value="14"]').parentElement; e.scrollIntoView({ block:'center', behavior:'instant' }); await wait(200); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]`);
        await click(p[0], p[1]); await sleep(2300);
        console.log('  ', st[i], '：', a, '→ 14日を押して2.3秒', await js(PRE('uc-skel') + `return root.querySelector('.say p').textContent + ' / 行 ' + root.querySelectorAll('.runs:not([hidden]) li').length`));
      }
    }
    // ②
    await size(1000, 800); await go('motion-creatures.html#use');
    console.log('② 会話', await js(PRE('uc-chat') + `const i = host.usItem.states.findIndex((s) => s.t === '続けて2つ送った'); host.usGo(i); for (let k = 0; k < 160 && it.querySelector('.us-view').dataset.ready !== String(i); k++) await wait(50); const R = it.querySelector('.us-root'); return i + ' 止めた後の値 ' + (R.dataset.post || '無し') + ' / 送信中 ' + (R.innerText.match(/送信中/g) || []).length`));
    console.log('② 候補', await js(PRE('uc-combo') + `return 'あり'`).catch(() => ''));
    const SK = await js(`return [...document.querySelectorAll('.panel.on .item *')].filter((e) => e.usGo).map((e) => e.usItem.cls)`);
    for (const cls of SK){ const r = await js(PRE(cls) + `const i = host.usItem.states.findIndex((s) => s.t === 'さがしている'); if (i < 0) return ''; host.usGo(i); for (let k = 0; k < 160 && it.querySelector('.us-view').dataset.ready !== String(i); k++) await wait(50); const R = it.querySelector('.us-root'), q = R.querySelector('input'); const a = R.dataset.wait || '無し'; q.value = 'てーぷ'; q.dispatchEvent(new Event('input', { bubbles:true })); await wait(1200); return '止めた後の値 ' + a + ' / 候補 ' + R.querySelectorAll('[role=option]').length`); if (r) console.log('② さがしている', cls, r); }
    await go('motion-signals.html#use');
    console.log('② 音声', await js(`const host = [...document.querySelectorAll('.panel.on .item *')].find((e) => e.usGo && e.usItem.states.some((s) => s.t === '読み込み中')), it = host.closest('.item'), wait = (ms) => new Promise((r) => setTimeout(r, ms)); const i = host.usItem.states.findIndex((s) => s.t === '読み込み中'); host.usGo(i); for (let k = 0; k < 160 && it.querySelector('.us-view').dataset.ready !== String(i); k++) await wait(50); const R = it.querySelector('.us-root'), a = R.innerText.replace(/\\s+/g, ' ').slice(0, 160); R.querySelectorAll('.play')[2].click(); await wait(1500); return host.usItem.cls + '｜' + (R.dataset.wait || '無し') + '｜' + a + ' ⇒ ' + R.innerText.replace(/\\s+/g, ' ').slice(0, 200)`));
    // ③
    for (const w of [701, 768, 900, 1000, 1280]){
      await size(w, 700); await go('showcase.html#site');
      console.log('③', w, JSON.stringify(await js(`const L = [...document.querySelectorAll('.panel.on .xs')]; const out = []; for (const x of L){ x.scrollIntoView({ block:'start', behavior:'instant' }); await new Promise((r) => setTimeout(r, 250)); const n = x.querySelector('.xs-now'), b = x.querySelector('.xs-bar'); out.push(b.offsetHeight + '/' + Math.round(n.offsetHeight / (parseFloat(getComputedStyle(n).lineHeight) || 18)) + '行'); } return out`)));
      await js(`const x = document.querySelector('.panel.on .xs'); x.scrollIntoView({ block:'start', behavior:'instant' })`); await sleep(500); await shot('bar-' + w);
    }
    // ④
    for (const [pg, w] of [['showcase.html#site', 375], ['showcase.html#game', 375], ['motion-signals.html#use', 320], ['showcase.html#work', 768]]){
      await size(w, 500); await go(pg); await js(`document.querySelector('nav.tabs').scrollIntoView({ block:'start', behavior:'instant' })`); await sleep(400);
      console.log('④', pg, w, await js(`const n = document.querySelector('nav.tabs'), a = n.querySelector('[aria-selected=true]').getBoundingClientRect(); return n.className + ' 選んだタブ ' + Math.round(a.left) + '〜' + Math.round(a.right) + ' / 幅 ' + innerWidth`)); await shot('tab-' + pg.replace(/\W+/g, '_') + '-' + w);
    }
  } finally { await B.close(); srv.close(); }
})().catch((e) => { console.error('失敗', e.message); process.exit(1); });

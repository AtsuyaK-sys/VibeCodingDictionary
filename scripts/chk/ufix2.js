// 画面の演出：料金表・Cookie・行き止まりの直しを、本物のマウスとキーで確かめる
// u.sh ../../shots/chk/ufix2 <作業フォルダ>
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
    const shot = async (n) => { const { data } = await cdp('Page.captureScreenshot', { format:'jpeg', quality:85 }); fs.writeFileSync(OUT + 'ufix2-' + n + '.jpg', Buffer.from(data, 'base64')); };
    const press = async (x, y) => { await cdp('Input.dispatchMouseEvent', { type:'mouseMoved', x, y }); await cdp('Input.dispatchMouseEvent', { type:'mousePressed', x, y, button:'left', buttons:1, clickCount:1 }); await sleep(30); await cdp('Input.dispatchMouseEvent', { type:'mouseReleased', x, y, button:'left', clickCount:1 }); };
    const KEY = { Enter:[13, 'Enter', '\r'], Tab:[9, 'Tab', ''] };
    const key = async (k, mod = 0) => { const [c, code, text] = KEY[k]; await cdp('Input.dispatchKeyEvent', { type:text ? 'keyDown' : 'rawKeyDown', key:k, code, windowsVirtualKeyCode:c, modifiers:mod, ...(text ? { text } : {}) }); await cdp('Input.dispatchKeyEvent', { type:'keyUp', key:k, code, windowsVirtualKeyCode:c, modifiers:mod }); };
    await cdp('Page.enable');
    const PRE = (cls) => `const host = [...document.querySelectorAll('.panel.on .item *')].find((e) => e.usGo && e.usItem.cls === '${cls}'), it = host.closest('.item'), root = it.querySelector('.us-root'); const wait = (ms) => new Promise((r) => setTimeout(r, ms));`;
    const state = async (cls, i) => { await js(PRE(cls) + `host.usGo(${i}); for (let k = 0; k < 160 && it.querySelector('.us-view').dataset.ready !== '${i}'; k++) await wait(50); it.querySelector('.us-root').scrollIntoView({ block:'center', behavior:'instant' }); await wait(200);`); await sleep(400); };
    const at = (cls, find) => js(PRE(cls) + `const e = ${find}; if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]`);
    const click = async (cls, find, bring = true) => { if (bring) await js(PRE(cls) + `(${find}).scrollIntoView({ block:'center', behavior:'instant' })`); await sleep(120); const p = await at(cls, find); if (!p || p[0] === undefined) return console.log('  押せない', find, p); await press(p[0], p[1]); };
    const P = 'uu-price', told = () => js(PRE(P) + `const a = document.activeElement; return root.querySelector('.done p').textContent + ' ｜選び直す：' + (root.querySelector('.swap').hidden ? '無し' : root.querySelector('.swap').textContent) + ' ｜取り消す：' + !root.querySelector('.no').hidden + ' ｜焦点：' + (a.textContent.trim().slice(0, 14) || a.value || a.tagName)`);
    const btn = (t) => `[...root.querySelectorAll('button')].find((b) => !b.hidden && b.textContent.trim() === '${t}')`;
    const type = async (v) => { await js(PRE(P) + `const i = root.querySelector('.step input'); i.scrollIntoView({ block:'center', behavior:'instant' }); i.focus(); i.select()`); await cdp('Input.insertText', { text:String(v) }); await sleep(80); };
    const swapAt = `root.querySelector('.swap')`, noAt = `root.querySelector('.no')`;
    const real = async (v) => { await click(P, `root.querySelector('.step input')`); await sleep(80); await cdp('Input.insertText', { text:String(v) }); await sleep(80); return js(PRE(P) + `return root.querySelector('.step input').value`); };
    for (const [w, h] of [[1000, 800], [768, 800], [320, 640], [320, 360]]){
      await size(w, h); await go('motion-design.html#use'); console.log('== ', w, h);
      for (const gap of [450, 600, 1000]) for (let t = 1; t <= 2; t++){                                   // (1) 選び直しを2回
        await state(P, 6); await js(PRE(P) + `(${swapAt}).scrollIntoView({ block:'center', behavior:'instant' })`); await sleep(150);
        const p = await at(P, swapAt); await press(p[0], p[1]); await sleep(gap); await press(p[0], p[1]); await sleep(500); const x = await told();
        if (t === 1 || !/取り消す：true/.test(x)) console.log('(1)', gap, t, x.slice(0, 40), '…', x.split('｜').slice(1).join('｜'));
      }
      await shot('done-' + w + '-' + h);
      for (const v of [30, 5, 400, 120]) for (let t = 1; t <= 2; t++){                                       // (2) 打ってすぐ「取り消す」
        await state(P, 5); await js(PRE(P) + `const i = root.querySelector('.step input'); i.focus({ preventScroll:true }); i.select()`); await cdp('Input.insertText', { text:String(v) }); await sleep(80);
        await js(PRE(P) + `(${noAt}).scrollIntoView({ block:'center', behavior:'instant' })`); await sleep(150); const p = await at(P, noAt); await press(p[0], p[1]); await sleep(500);
        if (t === 1) console.log('(2)', v, (await told()).slice(0, 130));
      }
      for (const place of ['center', 'end', 'start']){                                                     // 打ってすぐプランを押す
        await state(P, 0); await js(PRE(P) + `const i = root.querySelector('.step input'); i.focus({ preventScroll:true }); i.select()`); await cdp('Input.insertText', { text:'48' }); await sleep(80);
        const f = `root.querySelectorAll('.plan button')[1]`; await js(PRE(P) + `(${f}).scrollIntoView({ block:'${place}', behavior:'instant' })`); await sleep(150); const p = await at(P, f); await press(p[0], p[1]); await sleep(700);
        const a = await js(PRE(P) + `const b = ${f}, r = b.getBoundingClientRect(); return b.textContent + ' ' + Math.round(r.top) + '〜' + Math.round(r.bottom) + (b.scrollWidth > b.clientWidth ? ' ✗切れる' : '')`); await click(P, f); await sleep(700); console.log('(3)', place, a, '⇒', (await told()).slice(0, 60));
      }
      await state(P, 0); console.log('(4) 欄を押して5', await real(5)); await key('Enter'); await sleep(300); console.log('   もう一度押して12', await real(12)); await key('Enter');
      await type(400); await key('Enter'); await sleep(200); await click(P, `root.querySelector('[data-d="1"]')`); await sleep(500); const say = () => js(PRE(P) + `return root.querySelector('.step input').value + ' ' + root.querySelector('.tell').textContent + ' 印 ' + root.querySelector('.step input').getAttribute('aria-invalid')`); console.log('(5) 400の後に＋', await say()); await sleep(500); await click(P, `root.querySelector('[data-d="1"]')`); await sleep(500); console.log('   もう一度＋', await say());
      await js(PRE(P) + `root.querySelector('.step input').focus()`); for (const [k, c] of [['ArrowUp', 38], ['ArrowUp', 38], ['ArrowDown', 40]]){ await cdp('Input.dispatchKeyEvent', { type:'rawKeyDown', key:k, code:k, windowsVirtualKeyCode:c }); await cdp('Input.dispatchKeyEvent', { type:'keyUp', key:k, code:k, windowsVirtualKeyCode:c }); await sleep(120); } console.log('(6) ↑↑↓', await say());
      const C = 'uu-consent'; await js(PRE(C) + `it.querySelector('.us-root').scrollIntoView({ block:'start', behavior:'instant' })`); await sleep(900);      // Cookie の保存の後
      await click(C, `root.querySelector('.more')`); await sleep(900); await click(C, `root.querySelector('.save')`); await sleep(2200); await click(C, `root.querySelector('.save')`, false); await sleep(2400);
      console.log('(7) Cookie 保存の後', await js(PRE(C) + `const r = root.querySelector('.row').getBoundingClientRect(), t = document.querySelector('nav.tabs').getBoundingClientRect(); return root.querySelector('.row').innerText.replace(/\\s+/g, ' ') + ' ' + Math.round(r.top) + '〜' + Math.round(r.bottom) + ' 帯の下 ' + Math.round(t.bottom) + ' / ' + innerHeight`));
    }
    await size(375, 812); await go('motion-design.html#use'); await js(PRE('uu-story') + `it.querySelector('.us-root').scrollIntoView({ block:'center', behavior:'instant' })`); await sleep(600); await shot('story-375');
  } finally { await B.close(); srv.close(); }
})().catch((e) => { console.error('失敗', e.message); process.exit(1); });

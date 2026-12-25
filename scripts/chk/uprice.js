// 画面の演出：料金表・Cookie・行き止まりの直しを、本物のマウスとキーで確かめる
// u.sh ../../shots/chk/uprice <作業フォルダ>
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
    const shot = async (n) => { const { data } = await cdp('Page.captureScreenshot', { format:'jpeg', quality:85 }); fs.writeFileSync(OUT + 'uprice-' + n + '.jpg', Buffer.from(data, 'base64')); };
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
    for (const w of [1000, 320]){
      await size(w, w === 1000 ? 800 : 640); await go('motion-design.html#use'); console.log('== 幅', w);
      for (let t = 1; t <= 2; t++){
        await state(P, 0); await click(P, btn('スタンダードに変える')); await sleep(600); await type(200); await key('Enter'); await sleep(500); await type(400); await key('Enter'); await sleep(500);
        console.log('A', t, '400で：', await told()); await click(P, `root.querySelector('.swap')`); await sleep(600); console.log('   押した後：', await told()); if (t === 1) await shot('A-' + w);
        await type(200); await key('Enter'); await sleep(500); await click(P, btn('チェーンに変える')); await sleep(600); console.log('   200に直して「チェーンに変える」：', await told());
        await state(P, 0); await click(P, `root.querySelector('[value=y]')`); await sleep(500); await click(P, `root.querySelector('.plan button')`); await sleep(600); await type(200); await key('Enter'); await sleep(500);
        const before = await told(); await type(40); await click(P, `root.querySelector('.swap')`, false); await sleep(700);
        console.log('B', t, before, '\n   40と打って選び直すを押した：', await told()); await sleep(300); await click(P, `root.querySelector('.swap')`); await sleep(600); console.log('   もう一度押した：', await told());
      }
      for (const [name, prep, find] of [['スタンダード', 0, btn('スタンダードに変える')], ['チェーン', 0, btn('チェーンに変える')], ['年払い', 1, btn('年払いに変える')], ['選び直す', 6, `root.querySelector('.swap')`], ['取り消す', 5, `root.querySelector('.no')`]]) for (const gap of [450, 620]){
        await state(P, prep); await js(PRE(P) + `const b = ${find}; b.scrollIntoView({ block:'center', behavior:'instant' }); b.focus()`); await sleep(200); const out = [];
        for (let k = 0; k < 5; k++){ await key('Enter'); await sleep(gap); out.push(await js(PRE(P) + `return !root.querySelector('.no').hidden ? '予約' : 'なし'`)); }
        const f = await told(); await key('Tab'); await sleep(150);
        console.log('Enter5', name, gap, out.join('・'), '｜', f.split('｜焦点：')[1], '→Tab→', await js(`return document.activeElement.textContent.trim().slice(0, 14)`), '｜見える', await js(PRE(P) + `const r = root.querySelector('.done p').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight`));
        if (name === 'スタンダード' && gap === 450) await shot('enter-' + w);
      }
    }
    // 320×360 で、まちがった数の Enter の後、わけが全部見えるか
    await size(320, 360); await go('motion-design.html#use'); await state(P, 0); await type(400); await key('Enter'); await sleep(900);
    console.log('320×360 まちがいのわけ', await js(PRE(P) + `const r = root.querySelector('.err').getBoundingClientRect(); return Math.round(r.top) + '〜' + Math.round(r.bottom) + ' / 360'`)); await shot('err-360');
    // Cookie：保存に失敗した後のボタン
    for (const h of [640, 360, 800]) for (let t = 1; t <= 2; t++){
      await size(h === 800 ? 1000 : 320, h); await go('motion-design.html#use'); const C = 'uu-consent';
      await js(PRE(C) + `it.querySelector('.us-root').scrollIntoView({ block:'start', behavior:'instant' })`); await sleep(900);
      await click(C, `root.querySelector('.more')`); await sleep(900); await click(C, `root.querySelector('.save')`); await sleep(2200);
      console.log('Cookie', h, t, await js(PRE(C) + `const r = root.querySelector('.save').getBoundingClientRect(), e = root.querySelector('.err').getBoundingClientRect(); return root.querySelector('.save').textContent + ' ' + Math.round(r.top) + '〜' + Math.round(r.bottom) + ' 文 ' + Math.round(e.top) + '〜' + Math.round(e.bottom) + ' / ' + innerHeight`)); if (t === 1) await shot('cookie-' + h);
    }
    // 行き止まり：5席目
    for (const [w, h] of [[320, 640], [320, 360], [1000, 800]]){
      await size(w, h); await go('motion-design.html#use'); const D = 'uu-dead', i = await js(PRE(D) + `return host.usItem.states.findIndex((s) => /席/.test(s.t))`);
      await state(D, i); const n = await js(PRE(D) + `return root.querySelectorAll('.seats input:checked').length`);
      for (let k = n; k < 5; k++){ await click(D, `[...root.querySelectorAll('.seats input')].filter((e) => !e.checked && !e.disabled)[0].closest('label')`, k === n); await sleep(500); }
      await sleep(700); console.log('5席目', w, h, await js(PRE(D) + `const e = root.querySelector('.err'), r = e.getBoundingClientRect(); return host.usItem.states[${i}].t + ' ' + e.textContent + ' ' + Math.round(r.top) + '〜' + Math.round(r.bottom) + ' / ' + innerHeight + ' 選んだ席 ' + root.querySelectorAll('.seats input:checked').length`)); await shot('seat-' + w + '-' + h);
    }
  } finally { await B.close(); srv.close(); }
})().catch((e) => { console.error('失敗', e.message); process.exit(1); });

// 機械の採点5回目の指摘の直し：①取り込みの片づけ ②板の「いっぱい」 ③長い番号の「戻す」 ④ドラムの続けてEnter ⑤速さの帯
// u.sh ../../shots/chk/m5fix <作業フォルダ>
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
  const base = 'http://127.0.0.1:' + srv.address().port + '/', B = await open({ limitMin:20 }); let ng = 0;
  const ok = (n, v, more) => { if (!v) ng++; console.log(v ? '○' : '✗', n, more === undefined ? '' : more); };
  try{
    const { targetId } = await B.send('Target.createTarget', { url:'about:blank' }), S = (await B.send('Target.attachToTarget', { targetId, flatten:true })).sessionId;
    const cdp = (m, p) => B.send(m, p || {}, S);
    const js = async (e) => { const r = await cdp('Runtime.evaluate', { expression:'(async()=>{' + e + '})()', awaitPromise:true, returnByValue:true }); return r.exceptionDetails ? '✗式 ' + (r.exceptionDetails.exception || {}).description : r.result.value; };
    const size = (w, h) => cdp('Emulation.setDeviceMetricsOverride', { width:w, height:h, deviceScaleFactor:1, mobile:false });
    const go = async (u) => { await cdp('Page.navigate', { url:'about:blank' }); await cdp('Page.navigate', { url:base + u }); await sleep(2800); };
    const shot = async (n) => { const { data } = await cdp('Page.captureScreenshot', { format:'jpeg', quality:85 }); fs.writeFileSync(OUT + 'm5fix-' + n + '.jpg', Buffer.from(data, 'base64')); };
    const mouse = (type, x, y, b) => cdp('Input.dispatchMouseEvent', { type, x, y, button:'left', buttons:b ? 1 : 0, clickCount:type === 'mouseMoved' ? 0 : 1 });
    const click = async (p) => { await cdp('Input.dispatchMouseEvent', { type:'mouseMoved', x:p[0], y:p[1] }); await mouse('mousePressed', p[0], p[1], 1); await mouse('mouseReleased', p[0], p[1], 0); };
    const K = { Enter:['Enter', 'Enter', 13, '\r'], Space:[' ', 'Space', 32, ' '], Left:['ArrowLeft', 'ArrowLeft', 37], Right:['ArrowRight', 'ArrowRight', 39] };
    const key = async (n) => { const [k, code, v, text] = K[n]; await cdp('Input.dispatchKeyEvent', { type:text ? 'keyDown' : 'rawKeyDown', key:k, code, windowsVirtualKeyCode:v, text }); await cdp('Input.dispatchKeyEvent', { type:'keyUp', key:k, code, windowsVirtualKeyCode:v }); };
    const pre = (cls) => `const host = [...document.querySelectorAll('.panel.on .item *')].find((e) => e.usGo && e.usItem.cls === '${cls}'), it = host.closest('.item'), root = it.querySelector('.us-root'), $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)]; const wait = (ms) => new Promise((r) => setTimeout(r, ms));`;
    const pos = (cls, q, block = 'center') => js(pre(cls) + `const e = ${q}; e.scrollIntoView({ block:'${block}', behavior:'instant' }); await wait(150); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]`);
    const reset = (cls) => js(pre(cls) + `host.usGo(0); await wait(400); it.scrollIntoView({ block:'start', behavior:'instant' }); await wait(150)`);
    await cdp('Page.enable');

    // ① 取り込み：終わるまで大きいボタンに焦点を置いたまま、Enter を続ける
    for (const [w, h] of [[1000, 800], [320, 640]]) for (let n = 1; n <= 2; n++){
      await size(w, h); await go('motion-machines.html#use'); const c = 'um-import';
      await js(pre(c) + `window.max = 0; window.bad100 = 0; setInterval(() => { document.querySelectorAll('.um-import .list .run .st').forEach((e) => { if (e.textContent.startsWith('100%')) window.bad100++; }); }, 40);`);
      await click(await pos(c, `$('.demo')`));
      await js(pre(c) + `for (let i = 0; i < 200 && $('.all').textContent !== '切れた物をやり直す'; i++) await wait(100)`); await sleep(500);
      await click(await pos(c, `$('.all')`));
      await js(pre(c) + `for (let i = 0; i < 200 && $('.all').textContent !== '一覧を片づける'; i++) await wait(60)`);
      if (n === 2) await sleep(700);
      const L = []; for (let i = 0; i < 5; i++){ await key('Enter'); await sleep(n === 1 ? 150 : 600); L.push(await js(pre(c) + `return $$('.list li').length`)); }
      const who = await js(pre(c) + `const a = document.activeElement, r = a.getBoundingClientRect(); return a.className + '「' + a.textContent.slice(0, 24) + '」 見える ' + (r.top >= 0 && r.bottom <= innerHeight)`);
      ok(`① ${w}×${h} ${n}回目 Enter5回で一覧が残る`, L.every((x) => x === 6), L.join() + ' 焦点 ' + who); if (n === 2) await shot('imp-' + w);
      ok('   「100%」と出ない', await js('return window.bad100') === 0);
      await click(await pos(c, `$('.all')`)); await sleep(300);
      ok('   自分で「一覧を片づける」を押せば片づく', await js(pre(c) + `return !$$('.list li').length`), await js(pre(c) + `return $('.sum').textContent`));
    }

    // ② 板：いまある列に「いっぱい」を出さない
    for (const [w, h] of [[1000, 800], [320, 640]]) for (let n = 1; n <= 2; n++){
      await size(w, h); await go('motion-machines.html#use'); const c = 'um-board', card = (no) => `$$('.card').find((x) => x.querySelector('b').textContent === '${no}')`;
      await js(pre(c) + `it.scrollIntoView({ block:'start', behavior:'instant' }); ${card('208')}.focus()`);
      await key('Space'); await sleep(600); await key('Right'); await sleep(500); await key('Space'); await sleep(700);
      await js(pre(c) + `${card('206')}.focus()`); await key('Space'); await sleep(600); await key('Left'); await sleep(600);
      const s = await js(pre(c) + `const col = $$('.col')[1]; return [col.querySelectorAll('.card').length, col.querySelectorAll('.why').length, [...root.querySelectorAll('.why')].map((e) => e.closest('.col').querySelector('h3').textContent + '：' + e.textContent).join(' / '), $('.say p').textContent]`);
      ok(`② ${w}×${h} ${n}回目 修理中に入った札の列に「いっぱい」が無い`, s[0] === 3 && s[1] === 0, JSON.stringify(s)); if (n === 1) await shot('full-' + w);
      await key('Space'); await sleep(500); ok('   スペースで置ける', await js(pre(c) + `return !$('.card[aria-pressed=true]') && $$('.col')[1].querySelectorAll('.card').length === 3`), await js(pre(c) + `return $('.say p').textContent + '｜' + $('.undo').textContent`));
      // 受けつけの札を選ぶと、いっぱいの列には、前のとおり理由が出る
      await js(pre(c) + `${card('214')}.focus()`); await key('Space'); await sleep(600);
      ok('   受けつけの札には、いっぱいの理由が出る', await js(pre(c) + `return $$('.col')[1].querySelectorAll('.why').length === 1`));
    }

    // ③ 長い番号
    for (const [w, h] of [[320, 640], [320, 360], [360, 640], [1000, 800]]){
      await size(w, h); await go('motion-machines.html#use'); const c = 'um-board';
      await js(pre(c) + `$$('.card').find((x) => x.querySelector('b').textContent === '212').querySelector('b').textContent = '4901234567894'`);
      await click(await pos(c, `$$('.card').find((x) => x.querySelector('b').textContent.length > 9)`)); await sleep(700);
      await click(await pos(c, `$$('.col')[2].querySelector('.here')`)); await sleep(900);
      const s = await js(pre(c) + `const a = $('.undo').getBoundingClientRect(), b = $('.say').getBoundingClientRect(), p = $('.say p').getBoundingClientRect(); return [$('.undo').textContent, Math.round(a.right), Math.round(b.right), Math.round(p.width), Math.round(b.height), document.documentElement.scrollWidth - innerWidth]`);
      ok(`③ ${w}×${h}「戻す」が帯の中`, s[1] <= s[2] && s[5] <= 0, JSON.stringify(s)); await shot('long-' + w + '-' + h);
      await click(await pos(c, `$('.undo')`)); await sleep(500); ok('   押すと戻る', await js(pre(c) + `return $$('.col')[1].querySelectorAll('.card').length === 3`));
    }
    // 引いて置いた後、焦点の札が画面の中にある
    for (const [w, h] of [[1000, 800], [320, 640], [320, 360]]){
      await size(w, h); await go('motion-machines.html#use'); const c = 'um-board';
      const a = await pos(c, `$$('.card').find((x) => x.querySelector('b').textContent === '212').querySelector('.grip')`);
      await mouse('mousePressed', a[0], a[1], 1); for (let i = 1; i <= 6; i++){ await cdp('Input.dispatchMouseEvent', { type:'mouseMoved', x:a[0] - i * 2, y:a[1] + i * 3, button:'left', buttons:1 }); await sleep(30); }
      const t = await js(pre(c) + `const r = $$('.col')[2].getBoundingClientRect(); return [r.left + 60, Math.min(r.top + 70, innerHeight - 8)]`);
      for (let i = 1; i <= 10; i++){ await cdp('Input.dispatchMouseEvent', { type:'mouseMoved', x:a[0] + (t[0] - a[0]) * i / 10, y:a[1] + (t[1] - a[1]) * i / 10, button:'left', buttons:1 }); await sleep(40); }
      for (let i = 0; i < 40; i++){ const over = await js(pre(c) + `const r = $$('.col')[2].getBoundingClientRect(), b = $('.say').getBoundingClientRect(); return r.top + 30 < Math.min(b.top, innerHeight) - 20 ? [r.left + 60, r.top + 40] : null`); if (over){ await cdp('Input.dispatchMouseEvent', { type:'mouseMoved', x:over[0], y:over[1], button:'left', buttons:1 }); await sleep(120); await mouse('mouseReleased', over[0], over[1], 0); break; } await sleep(120); if (i === 39) await mouse('mouseReleased', t[0], t[1], 0); }
      await sleep(800);
      const s = await js(pre(c) + `const e = document.activeElement, r = e.getBoundingClientRect(), b = $('.say').getBoundingClientRect(); return [e.className, e.closest('.col')?.querySelector('h3').textContent, Math.round(r.top), Math.round(r.bottom), Math.round(b.top), innerHeight, $('.say p').textContent]`);
      ok(`③b ${w}×${h} 引いて置いた札が見える`, s[0] === 'card' && s[2] >= 0 && s[3] <= Math.min(s[4], s[5]) + 1, JSON.stringify(s));
    }

    // ④ ドラム：「24日の空きを見る」で Enter を続ける
    for (const [w, h] of [[1000, 800], [320, 640]]) for (const gap of [600, 1000]){
      await size(w, h); await go('motion-machines.html#use'); const c = 'um-drum';
      await click(await pos(c, `$$('.days input')[2].closest('label')`)); await sleep(500);
      await js(pre(c) + `$('.go').focus()`); const was = await js(pre(c) + `return $('.go').textContent`); await key('Enter'); await sleep(gap); await key('Enter'); await sleep(gap); await key('Enter'); await sleep(1300);
      const s = await js(pre(c) + `return [$('.go').textContent, $('.mine').textContent, document.activeElement.className]`);
      ok(`④ ${w}×${h} ${gap}ms 続けて Enter でも予約しない`, was.includes('空きを見る') && /で予約する$/.test(s[0]) && s[2].includes('drum'), JSON.stringify([was, ...s]));
      await click(await pos(c, `$('.go')`)); await sleep(1400); ok('   押せば予約できる', await js(pre(c) + `return $('.go').textContent`) === '予約しました');
    }

    // ⑤ 速さの帯：実務のUIには無く、ほかのタブには前のとおりある。長押しも効く
    await size(1000, 800);
    for (const pg of ['machines', 'creatures', 'signals', '3d', 'design']){
      await go('motion-' + pg + '.html#use'); await js(`for (const e of document.querySelectorAll('.panel.on .item')){ e.scrollIntoView({ block:'center', behavior:'instant' }); await new Promise((r) => setTimeout(r, 350)); }`);
      const u = await js(`const p = document.querySelector('.panel.on'); return [p.id, p.querySelectorAll('.us').length, p.querySelectorAll('.spd').length, p.querySelectorAll('.has-spd').length]`);
      await go('motion-' + pg + '.html'); await js(`for (const e of [...document.querySelectorAll('.panel.on .item')].slice(0, 6)){ e.scrollIntoView({ block:'center', behavior:'instant' }); await new Promise((r) => setTimeout(r, 500)); }`);
      const o = await js(`const p = document.querySelector('.panel.on'); return [p.id, p.querySelectorAll('.spd').length]`);
      ok('⑤ ' + pg, u[1] === 10 && u[2] === 0 && u[3] === 0, '実務 ' + JSON.stringify(u) + ' / はじめのタブ ' + JSON.stringify(o));
    }
    await go('motion-machines.html#use'); const p = await pos('um-hold', `$$('li button')[0]`); await mouse('mousePressed', p[0], p[1], 1); await sleep(1500); await mouse('mouseReleased', p[0], p[1], 0); await sleep(700);
    ok('⑤ 長押しで消える', await js(pre('um-hold') + `return root.innerText.includes('元に戻す')`)); await shot('hold');
    console.log(ng ? '✗ ' + ng + '件' : '全部 ○');
  } finally { await B.close(); srv.close(); }
})().catch((e) => { console.error('失敗', e.message); process.exit(1); });

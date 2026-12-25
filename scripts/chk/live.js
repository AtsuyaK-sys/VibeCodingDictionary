// 本番のページを開いて、見出し・エラー・はみ出し・読めないファイルを見る。大事なページは写真も撮る
// u.sh ../../shots/chk/live <作業フォルダ>
const fs = require('fs'), path = require('path');
const root = path.resolve(process.argv[2]), OUT = 'B:/Myapp/_review/shots/chk/', U = 'https://atsuyak-sys.github.io/VibeCodingDictionary/';
const { open, sleep } = require(path.join(root, 'tools/headless.js'));
(async () => {
  const B = await open({ limitMin:20 }), bad = []; let now = '', ng = 0;
  try{
    B.on((m, p) => {
      if (m === 'Runtime.exceptionThrown') bad.push(now + ' 例外 ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n')[0]);
      if (m === 'Runtime.consoleAPICalled' && p.type === 'error') bad.push(now + ' console ' + (p.args[0]?.value || p.args[0]?.description || '').slice(0, 160));
      if (m === 'Network.responseReceived' && p.response.status >= 400) bad.push(now + ' ' + p.response.status + ' ' + p.response.url.slice(0, 120));
    });
    const { targetId } = await B.send('Target.createTarget', { url:'about:blank' }), S = (await B.send('Target.attachToTarget', { targetId, flatten:true })).sessionId;
    const cdp = (m, p) => B.send(m, p || {}, S);
    const js = async (e) => { const r = await cdp('Runtime.evaluate', { expression:'(async()=>{' + e + '})()', awaitPromise:true, returnByValue:true }); return r.exceptionDetails ? '✗式 ' + (r.exceptionDetails.exception || {}).description : r.result.value; };
    const shot = async (n) => { const { data } = await cdp('Page.captureScreenshot', { format:'jpeg', quality:85 }); fs.writeFileSync(OUT + 'live-' + n + '.jpg', Buffer.from(data, 'base64')); };
    await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Network.enable');
    await cdp('Emulation.setEmulatedMedia', { features:[{ name:'prefers-color-scheme', value:'light' }] });
    const L = fs.readdirSync(root).filter((f) => f.endsWith('.html'));
    for (const w of [1280, 375]) for (const f of L){
      await cdp('Emulation.setDeviceMetricsOverride', { width:w, height:w < 600 ? 812 : 900, deviceScaleFactor:1, mobile:w < 600 });
      now = f + ' ' + w; await cdp('Page.navigate', { url:'about:blank' }); await cdp('Page.navigate', { url:U + (f === 'index.html' ? '' : f) });
      for (let i = 0; i < 60; i++){ await sleep(100); if (await js(`return document.readyState === 'complete' && !!document.querySelector('h1')`) === true) break; } await sleep(350);
      const r = await js(`return [document.querySelector('h1')?.textContent.trim().slice(0, 40), document.documentElement.scrollWidth - innerWidth, document.querySelectorAll('.item').length]`);
      if (!Array.isArray(r) || !r[0] || r[1] > 0){ ng++; console.log('✗', now, JSON.stringify(r)); }
      if (['index.html', 'motion-machines.html', 'showcase.html', 'start.html', 'ui-components.html'].includes(f)) await shot(f.replace('.html', '') + '-' + w);
    }
    // 実務のUI：本番で、新しいタブが開いて動く
    await cdp('Emulation.setDeviceMetricsOverride', { width:1280, height:900, deviceScaleFactor:1, mobile:false });
    for (const f of ['motion-machines', 'motion-creatures', 'motion-signals', 'motion-3d', 'motion-design']){
      now = f + '#use'; await cdp('Page.navigate', { url:'about:blank' }); await cdp('Page.navigate', { url:U + f + '.html#use' }); await sleep(3000);
      const r = await js(`const L = [...document.querySelectorAll('.panel.on .item')], out = []; for (const e of L){ e.scrollIntoView({ block:'start', behavior:'instant' }); await new Promise((r) => setTimeout(r, 500)); const h = [...e.querySelectorAll('*')].find((x) => x.usGo); out.push(h && e.querySelector('.us-root')?.offsetHeight > 100 ? 1 : 0); } return [L.length, out.join('')]`);
      console.log(f, '実務のUI', JSON.stringify(r)); if (r[1] !== '1111111111') ng++;
      await js(`document.querySelectorAll('.panel.on .item')[1].scrollIntoView({ block:'start', behavior:'instant' })`); await sleep(500); await shot(f + '-use');
    }
    for (const t of ['work', 'site']){ now = 'showcase#' + t; await cdp('Page.navigate', { url:'about:blank' }); await cdp('Page.navigate', { url:U + 'showcase.html#' + t }); await sleep(2500); console.log(now, await js(`const p = document.querySelector('.panel.on'); return p.id + ' ' + p.querySelectorAll('.xs').length`)); await js(`document.querySelector('.panel.on .xs').scrollIntoView({ block:'start', behavior:'instant' })`); await sleep(700); await shot('showcase-' + t); }
    // 検索：新しい項目が一覧から見つかる
    now = '検索'; await cdp('Page.navigate', { url:U }); await sleep(2500);
    console.log('検索「ドラム」', await js(`const i = document.querySelector('#find'); i.focus(); i.value = '時刻のドラム'; i.dispatchEvent(new Event('input', { bubbles:true })); await new Promise((r) => setTimeout(r, 2500)); return document.body.innerText.includes('満席を飛ばして止まる')`));
    console.log([...new Set(bad)].join('\n') || 'エラー・読めないファイル 0'); console.log('見たページ', L.length * 2, '／ だめ', ng);
  } finally { await B.close(); }
})().catch((e) => { console.error('失敗', e.message); process.exit(1); });

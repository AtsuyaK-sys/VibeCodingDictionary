// 本番のWebデザイン辞典の全タブと、全ページ・検索を見る：u.sh chk/live-wd <作業フォルダ> tabs|pages <幅>
const fs = require('fs'), path = require('path'), root = path.resolve(process.argv[2]), mode = process.argv[3], w = +process.argv[4], U = 'https://atsuyak-sys.github.io/VibeCodingDictionary/', OUT = 'B:/Myapp/_review/shots/wd-own/';
const { open, sleep } = require(path.join(root, 'tools/headless.js'));
(async () => {
  const B = await open({ limitMin:20 }), bad = []; let now = '', ng = 0, n = 0;
  try{
    B.on((m, p) => {
      if (m === 'Runtime.exceptionThrown') bad.push(now + ' 例外 ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n')[0]);
      if (m === 'Runtime.consoleAPICalled' && p.type === 'error') bad.push(now + ' console ' + (p.args[0]?.value || p.args[0]?.description || '').slice(0, 160));
      if (m === 'Network.responseReceived' && p.response.status >= 400) bad.push(now + ' ' + p.response.status + ' ' + p.response.url.slice(0, 120));
    });
    const { targetId } = await B.send('Target.createTarget', { url:'about:blank' }), S = (await B.send('Target.attachToTarget', { targetId, flatten:true })).sessionId, cdp = (m, p) => B.send(m, p || {}, S);
    const js = async (e) => { const r = await cdp('Runtime.evaluate', { expression:'(async()=>{' + e + '})()', awaitPromise:true, returnByValue:true }); return r.exceptionDetails ? '✗式 ' + (r.exceptionDetails.exception || {}).description : r.result.value; };
    const shot = async (f) => fs.writeFileSync(OUT + f + '.jpg', Buffer.from((await cdp('Page.captureScreenshot', { format:'jpeg', quality:85 })).data, 'base64'));
    const go = async (u) => { await cdp('Page.navigate', { url:'about:blank' }); await cdp('Page.navigate', { url:U + u }); for (let i = 0; i < 80; i++){ await sleep(100); if (await js(`return document.readyState === 'complete' && !!document.querySelector('h1')`) === true) break; } await sleep(400); };
    await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Network.enable'); await cdp('Emulation.setDeviceMetricsOverride', { width:w, height:w < 600 ? 812 : 900, deviceScaleFactor:1, mobile:w < 600 });
    if (mode === 'pages') for (const f of fs.readdirSync(root).filter((f) => f.endsWith('.html'))){
      now = f + ' ' + w; await go(f === 'index.html' ? '' : f); n++;
      const r = await js(`return [document.querySelector('h1')?.textContent.trim().slice(0, 40), document.documentElement.scrollWidth - innerWidth]`); if (!Array.isArray(r) || !r[0] || r[1] > 0){ ng++; console.log('✗', now, JSON.stringify(r)); }
    }
    else {
      let wd = 0;
      for (const t of ['style', 'anim', 'hover', 'scroll', 'text', 'bg', 'loading', 'easing', 'layout', 'css', 'libs']){
        now = '#' + t + ' ' + w; await go('web-design.html#' + t); n++;
        const r = await js(`const e = document.documentElement; for (let y = 0; y < e.scrollHeight; y += 600){ scrollTo({ top:y, behavior:'instant' }); await new Promise((r) => setTimeout(r, 90)); } const P = document.querySelector('.panel.on'), L = [...P.querySelectorAll('.stage-inner')].filter((x) => x.wdItem); return [P.querySelectorAll('.stage-inner').length, L.length, L.filter((x) => x.firstElementChild?.offsetHeight > 100).length, e.scrollWidth - innerWidth]`);
        if (!Array.isArray(r) || r[1] !== r[2] || r[3] > 0){ ng++; console.log('✗'); } wd += r[1]; console.log(now, JSON.stringify(r));
        if (['hover', 'layout'].includes(t)){ await js(`[...document.querySelectorAll('.panel.on .stage-inner')].find((x) => x.wdItem).scrollIntoView({ block:'center', behavior:'instant' })`); await sleep(1200); await shot('live-' + t + '-' + w); }
      }
      console.log('足した見本（スタイルを除く）', wd);
      now = 'スタイル'; await go('web-design.html#style'); console.log('スタイルの数', await js(`return ['バウハウス','昭和レトロ','リソグラフ印刷','ドット絵','青図','アールデコ','切り絵','黒板とチョーク'].filter((n) => [...document.querySelectorAll('.panel.on button')].some((b) => b.textContent.includes(n))).length`));
      now = '検索'; await go('');
      for (const q of ['フルブリード', '等高線', 'アンカー配置', 'コマ送り']) console.log('検索「' + q + '」', await js(`const i = document.querySelector('#find'); i.focus(); i.value = '${q}'; i.dispatchEvent(new Event('input', { bubbles:true })); await new Promise((r) => setTimeout(r, 1500)); return [...document.querySelectorAll('a[href*="web-design"]')].some((a) => a.textContent.includes('${q}'))`));
    }
    console.log([...new Set(bad)].join('\n') || 'エラー・読めないファイル 0'); console.log('見たページ', n, '／ だめ', ng);
  } finally { await B.close(); }
})().catch((e) => { console.error('失敗', e.message); process.exit(1); });

// 動きを減らす設定で、見本が1.2秒で止まるか、触ると動くかを調べて撮る。 u.sh ../../shots/chk/calm <作業フォルダ> <辞典#タブ,…> <reduce|none> <出力フォルダ>
const fs = require('fs'), path = require('path'), http = require('http');
const [root, list, mode, out] = process.argv.slice(2), { open, sleep } = require(path.resolve(root) + '/tools/headless.js');
const M = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml' };
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!fs.existsSync(f) || !fs.statSync(f).isFile()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type':(M[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8' }); s.end(fs.readFileSync(f)); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const B = await open({ limitMin:20 }), send = B.send;
  try{
    const { targetId } = await send('Target.createTarget', { url:'about:blank' }), { sessionId:S } = await send('Target.attachToTarget', { targetId, flatten:true });
    const js = async (e) => { const r = await send('Runtime.evaluate', { expression:`(async()=>{${e}})()`, awaitPromise:true, returnByValue:true }, S); if (r.exceptionDetails) console.log('✗ページの誤り', r.exceptionDetails.exception && r.exceptionDetails.exception.description); return r.result.value; };
    await send('Page.enable', {}, S); await send('Runtime.enable', {}, S);
    await send('Emulation.setEmulatedMedia', { features:[{ name:'prefers-reduced-motion', value:mode === 'reduce' ? 'reduce' : 'no-preference' }] }, S);
    await send('Emulation.setDeviceMetricsOverride', { width:1280, height:1600, deviceScaleFactor:1, mobile:false }, S);
    fs.mkdirSync(out, { recursive:true });
    for (const it of list.split(',')){
      const [b, tab] = it.split('#');
      await send('Page.navigate', { url:'about:blank' }, S);
      await send('Page.navigate', { url:`http://127.0.0.1:${srv.address().port}/${b}.html${tab ? '#' + tab : ''}` }, S);
      for (let i = 0; i < 80 && !await js('return !!document.querySelector(".panel.on .item, .panel.on .sec")'); i++) await sleep(100);
      await js('const p=document.querySelector(".panel.on"); p.scrollIntoView({block:"start",behavior:"instant"});'); await sleep(2600);
      const count = () => js(`const L=[...document.querySelectorAll('.panel.on .stage')].filter(s=>s.offsetParent);
        const run=(s)=>s.getAnimations({subtree:true}).filter(a=>a.playState==='running'&&(!a.timeline||a.timeline===document.timeline)&&a.effect.getComputedTiming().endTime===Infinity).length;
        return {枠:L.length, 道具:L.filter(s=>s.querySelector('.spd')).length, 止まった:L.filter(s=>s.querySelector('.spd-pause[aria-pressed=true]')).length, 動いている:L.filter(run).map(s=>(s.closest('.item')||s).querySelector('h3,h4,.nm')?.textContent.slice(0,20)), 固定:L.filter(s=>s.querySelector('.spd-fixed')).length}`);
      console.log(it, mode, JSON.stringify(await count()));
      const { data } = await send('Page.captureScreenshot', { format:'jpeg', quality:84 }, S); fs.writeFileSync(`${out}/${b}-${tab || 'top'}-${mode}.jpg`, Buffer.from(data, 'base64'));
      if (mode === 'reduce'){
        // 1つ目の止まった見本の▶を押す → 動く。もう1つは中を触る → 動く
        const r = await js(`const L=[...document.querySelectorAll('.panel.on .stage')].filter(s=>s.offsetParent&&s.querySelector('.spd-pause[aria-pressed=true]')); if(!L.length) return 0;
          const q=(e)=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}; L[0].querySelector('.spd-pause').scrollIntoView({block:'center',behavior:'instant'}); window.__L=L; return {a:q(L[0].querySelector('.spd-pause'))}`);
        if (r){
          const click = async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button:'left', clickCount:1 }, S); };
          await click(...r.a); await sleep(200);
          const a = await js(`return __L[0].querySelector('.spd-pause').getAttribute('aria-pressed')`); await sleep(2500);
          const a2 = await js(`return __L[0].querySelector('.spd-pause')?.getAttribute('aria-pressed')`);
          let b1 = '（見本が1つ）';
          if (await js('return __L.length>1')){ const p = await js(`const s=__L[1]; s.scrollIntoView({block:'center',behavior:'instant'}); const r=s.querySelector('.stage-inner').getBoundingClientRect(); return [r.left+6,r.top+6]`); await click(...p); await sleep(300); b1 = await js(`return __L[1].querySelector('.spd-pause')?.getAttribute('aria-pressed')`); }
          console.log('   ▶を押した後の止まり', a, '2.5秒後', a2, '／中を触った後', b1);
        }
      }
    }
  }catch(e){ console.error(e); }finally{ srv.close(); await B.close(); process.exit(0); }
})();

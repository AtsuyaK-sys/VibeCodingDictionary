// 触らずに8秒待ったあと、まだ動いている見本を数える。動きを減らす設定では 0 になり、触ると動き出すか。
// u.sh ../../shots/chk/hold <作業フォルダ> <辞典,…> <reduce|none>
const fs = require('fs'), path = require('path'), http = require('http');
const [root, list, mode] = process.argv.slice(2), { open, sleep } = require(path.resolve(root) + '/tools/headless.js');
const M = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml' };
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!fs.existsSync(f) || !fs.statSync(f).isFile()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type':(M[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8' }); s.end(fs.readFileSync(f)); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const B = await open({ limitMin:20 }), send = B.send;
  try{
    const { targetId } = await send('Target.createTarget', { url:'about:blank' }), { sessionId:S } = await send('Target.attachToTarget', { targetId, flatten:true });
    const js = async (e) => { const r = await send('Runtime.evaluate', { expression:`(async()=>{${e}})()`, awaitPromise:true, returnByValue:true }, S); if (r.exceptionDetails) console.log('✗ページの誤り', JSON.stringify(r.exceptionDetails.exception && r.exceptionDetails.exception.description).slice(0, 300)); return r.result && r.result.value; };
    await send('Page.enable', {}, S); await send('Runtime.enable', {}, S);
    await send('Page.addScriptToEvaluateOnNewDocument', { source:'window.__err=[]; addEventListener("error",e=>__err.push(e.message));' }, S);
    await send('Emulation.setEmulatedMedia', { features:[{ name:'prefers-reduced-motion', value:mode === 'reduce' ? 'reduce' : 'no-preference' }] }, S);
    // 高い画面にして、1つのタブの見本をできるだけ全部、画面の中に入れる（見えてから動く見本もあるため）
    await send('Emulation.setDeviceMetricsOverride', { width:1280, height:6000, deviceScaleFactor:1, mobile:false }, S);
    const moving = () => js(`const L=[...document.querySelectorAll('.panel.on .stage')].filter(s=>s.offsetParent), hit=new Map();
      const sum=(c)=>{ try{ const g=document.createElement('canvas'); g.width=48; g.height=32; const x=g.getContext('2d'); x.drawImage(c,0,0,48,32); return x.getImageData(0,0,48,32).data.join() }catch(e){ return '' } };
      const cv=L.flatMap(s=>[...s.querySelectorAll('canvas')].map(c=>[s,c,sum(c)]));
      const mo=new MutationObserver(ms=>ms.forEach(m=>{ const s=(m.target.nodeType===1?m.target:m.target.parentElement)?.closest('.stage'); if(s && !m.target.closest?.('.spd')) hit.set(s,(hit.get(s)||0)+1) }));
      L.forEach(s=>mo.observe(s,{subtree:true,childList:true,attributes:true,characterData:true}));
      await new Promise(r=>setTimeout(r,3200)); mo.disconnect();
      cv.forEach(([s,c,v])=>{ if(sum(c)!==v) hit.set(s,(hit.get(s)||0)+1000) });
      L.forEach(s=>{ if(s.getAnimations({subtree:true}).some(a=>a.playState==='running'&&(!a.timeline||a.timeline===document.timeline))) hit.set(s,(hit.get(s)||0)+100000) });
      window.__hit=[...hit.keys()];
      return { 枠:L.length, 動いている:[...hit].map(([s,n])=>((s.closest('.item')||s).querySelector('h3,h4,.nm')?.textContent||'?').slice(0,22)+'×'+n) }`);
    for (const b of list.split(',')){
      await send('Page.navigate', { url:`http://127.0.0.1:${srv.address().port}/${b}.html` }, S);
      for (let i = 0; i < 80 && !await js('return !!document.querySelector(".panel.on .item, .panel.on .sec")'); i++) await sleep(100);
      const n = await js('return document.querySelectorAll(".panel").length');
      for (let t = 0; t < n; t++){
        await js(`const p=[...document.querySelectorAll('.panel')][${t}]; location.hash='#'+(p.dataset.id||p.id.replace(/^(p|panel)-/,''));`); await sleep(8000);
        const r = await moving(), nm = await js(`return document.querySelector('[role=tab][aria-selected=true]')?.textContent`);
        const held = await js(`const H=[...document.querySelectorAll('.panel.on .stage')].filter(s=>s.offsetParent&&(s.querySelector('.spd-pause[aria-pressed=true]')||s.querySelector('.spd[data-held]'))); window.__H=H; return H.length`);
        let again = '';
        if (mode === 'reduce' && held){
          // 止まった見本を全部、左上のすみで1回ずつ触る → 動き出すか
          await js(`__H.forEach(s=>{ const e=s.querySelector('.stage-inner')||s; for(const t of ['pointerdown','pointerup']) e.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:2,clientY:2})); });`); await sleep(700);
          const m = await moving(); again = `／触った後に動く ${m.動いている.length} 件`;
        }
        console.log(`${b} [${(nm || '').trim()}] 枠${r.枠} 止めた${held} ８秒後も動く${r.動いている.length}：${r.動いている.join('、')}${again}`);
      }
      const er = await js('return window.__err'); if (er && er.length) console.log('✗', b, er.slice(0, 5).join(' | '));
    }
  }catch(e){ console.error(e); }finally{ srv.close(); await B.close(); process.exit(0); }
})();

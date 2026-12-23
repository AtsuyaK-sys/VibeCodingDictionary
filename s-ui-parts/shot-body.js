  const pre = (n) => `const a=[...document.querySelectorAll('.panel.on article')].find(x=>x.querySelector('.mx-s-ui-${n}')),st=a.querySelector('.stage'),bx=st.querySelector('.mx-s-ui-app'),$=(s)=>bx.querySelector(s),$$=(s)=>[...bx.querySelectorAll(s)],go=(s)=>{for(let q=0;q<s*60;q++) for(const m of MX._live) if(m.box.isConnected&&st.contains(m.box)) m.adv(1/60)},w=(ms)=>new Promise(r=>setTimeout(r,ms)),txt=(s)=>$(s).textContent,put=(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};`;
  const run = (n, code) => js(pre(n) + '{' + code + '}');
  const NM = { thunder:'雷まで', breaker:'家電の合計', wifi:'無線', split:'割合', subs:'字幕', pleat:'録音', chart:'知らせ', gate:'水門', chores:'用事' };
  const open = async (n) => { await js(`const a=[...document.querySelectorAll('.panel.on article')].find(x=>x.querySelector('h4').textContent.includes('${NM[n]}')); for(let i=0;i<60&&!a.querySelector('.mx-s-ui-app');i++){ a.scrollIntoView({block:'center',behavior:'instant'}); await new Promise(r=>setTimeout(r,100)); }`); await run(n, `st.scrollIntoView({block:'center',behavior:'instant'}); MX._freeze(true); await w(500); bx.dispatchEvent(new Event('pointerdown',{bubbles:true})); go(.1);`); };
  const mouse = async (n, sel, cnt) => { const r = await run(n, `const r=$$('${sel}').find(x=>x.offsetParent).getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]`); for (let c = 1; c <= cnt; c++) for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x:r[0], y:r[1], button:'left', clickCount:c }, S); };
  const hold = async (key, code, times, text) => { for (let i = 0; i < times; i++) await send('Input.dispatchKeyEvent', { type:'keyDown', key, code:key, windowsVirtualKeyCode:code, autoRepeat:i > 0, ...(text ? { text } : {}) }, S); await send('Input.dispatchKeyEvent', { type:'keyUp', key, code:key, windowsVirtualKeyCode:code }, S); };
  const P = (n, v) => console.log(n + '：', typeof v === 'string' ? v : JSON.stringify(v));
  const part = opt('part', 'all'), on = (n) => part === 'all' || part.split(',').includes(n);
  const fsx = require('fs'), OUT = 'C:/Myapp/_review/mx/c3-fix2/ui/last/';
  const shot = async (n, f) => {
    const q = await run(n, `await w(250); const r=st.getBoundingClientRect(); return [r.left+scrollX,r.top+scrollY,r.width,r.height]`);
    const c = await send('Page.captureScreenshot', { format:'jpeg', quality:85, captureBeyondViewport:true, clip:{ x:q[0], y:q[1], width:q[2], height:q[3], scale:1 } }, S);
    fsx.writeFileSync(OUT + 'after-' + W + (flag('reduce') ? '-reduce' : '') + '-' + f + '.jpg', Buffer.from(c.data, 'base64'));
    P(f, await run(n, `const b=st.querySelector('.mx-s-ui-bar button').getBoundingClientRect(); return [...bx.querySelectorAll('p')].filter(e=>e.offsetParent&&!e.closest('.page')).map(e=>e.textContent).join(' | ').slice(0,300)+' ## 帯のボタン '+Math.round(b.width)+'x'+Math.round(b.height)`));
  };
  if (on('chores')){
    await open('chores'); await mouse('chores', '.mix', 1); await run('chores', `go(3)`); await shot('chores', 'chores');
    P('28日で一回り', await run('chores', `const e=$('input'),L=[]; $('.run').click(); let last=''; for(let i=0;i<5000&&L.length<90;i++){ go(1/60); const t=txt('.day'); if(t!==last){ L.push(t); last=t; } } let bad=0; for(let i=28;i<L.length;i++) if(L[i]!==L[i-28]) bad++; return {days:L.length,bad,around:L.filter(x=>/^(27|28|1|2)日目/.test(x)).slice(0,6)}`));
  }
  if (on('chores')){ await run('chores', `$('.run').click(); go(.3); put($('input'),2); go(1)`); await shot('chores', 'chores-d2'); await run('chores', `put($('input'),13); go(1)`); await shot('chores', 'chores-d13'); }
  if (on('subs')){
    await open('subs'); await run('subs', `const [b,a]=$$('input'); put(b,20); put(a,30); go(.5)`); await shot('subs', 'subs-late');
    await run('subs', `const [b,a]=$$('input'); put(b,-60); put(a,-30); go(.5)`); await shot('subs', 'subs-early');
    await mouse('subs', '.fit', 1); await run('subs', `go(6)`); await shot('subs', 'subs-fit');
  }
  if (on('thunder')){
    await open('thunder'); await run('thunder', `window._d=window._d||Date.now; window._o=0; Date.now=()=>window._d()+window._o`);
    const one = async (sec, f) => { await mouse('thunder', '.go', 1); await run('thunder', `go(.8); window._o+=${sec * 1000}; go(.1)`); await mouse('thunder', '.go', 1); await run('thunder', `go(2)`); await shot('thunder', f); };
    await one(1, 'thunder-near'); await one(20.4, 'thunder-7km'); await one(3, 'thunder-1km');
    await mouse('thunder', '.go', 1); await run('thunder', `window._o+=31000; go(.5)`); await shot('thunder', 'thunder-lost');
  }
  if (on('hint')) for (const n of Object.keys(NM)){ await open(n); P('下の文 ' + n, await run(n, `const p=st.querySelector('.mx-s-ui-bar'),a=p.firstElementChild.getBoundingClientRect(),b=p.getBoundingClientRect(); return Math.round(a.height)+'/'+Math.round(b.height)+(a.height>b.height?' はみ出し':'')`)); }

  if (logs.length) P('エラー', logs);
  try{ await Promise.race([send('Browser.close'), sleep(1500)]); }catch(e){}
  br.kill(); srv.close(); process.exit(0);
})().catch(e => { console.error(e); br0 && br0.kill(); process.exit(1); });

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

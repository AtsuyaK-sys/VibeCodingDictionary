p='tests-body.js'; s=open(p,encoding='utf8').read()
a=s.index('  const open = '); b=s.index('\n',a)
s=s[:a]+"""  const NM = { thunder:'雷まで', breaker:'家電の合計', wifi:'無線', split:'割合', subs:'字幕', pleat:'録音', chart:'知らせ', gate:'水門', chores:'用事' };
  const open = async (n) => { await js(`const a=[...document.querySelectorAll('.panel.on article')].find(x=>x.querySelector('h4').textContent.includes('${NM[n]}')); for(let i=0;i<60&&!a.querySelector('.mx-s-ui-app');i++){ a.scrollIntoView({block:'center',behavior:'instant'}); await new Promise(r=>setTimeout(r,100)); }`); await run(n, `st.scrollIntoView({block:'center',behavior:'instant'}); MX._freeze(true); await w(500); go(.1);`); };"""+s[b:]
open(p,'w',encoding='utf8').write(s)

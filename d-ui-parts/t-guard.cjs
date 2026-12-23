// でたらめな順番と間隔で30万回押して、決まりがやぶれないかを見る
const s=require('fs').readFileSync(__dirname+'/80-guard.js','utf8');const {mkGuard}=new Function(s.slice(s.indexOf('// [GUARD'),s.indexOf('// GUARD]'))+';return {mkGuard}')();
let bad=0,sent=0,cancel=0,late=0,wrong=0;const R=Math.random;
for(let run=0;run<30000;run++){const g=mkGuard();let time=0,tCover=-99,tPush=-99,open=false,log=[];
 for(let k=0;k<10;k++){const a=R();const pm=g.m;
  if(a<.4){g.cover();if(pm==='shut'&&g.m==='open')tCover=time;}else if(a<.8){const ok=g.push();if(ok){if(pm!=='open'||time-tCover<.5-1e-6)bad++;tPush=time;}else if(g.m!==pm)bad++;}else{g.cancel();if(pm==='count'){if(g.m!=='shut')bad++;cancel++;}else if(g.m!==pm)bad++;}
  const w=R()<.5?R()*.3:R()*8;let left=w;while(left>0){const d=Math.min(left,1/60);const p=g.m;g.tick(d);time+=d;left-=d;if(p!==g.m){if(g.m==='sent'){sent++;if(p!=='count'||time-tPush<5-1e-3)bad++;}else if(g.m==='shut'){late++;if(p!=='open'||time-tCover<g.WAIT-1e-3)bad++;}else bad++;}}
  if(g.m==='open'&&time-tCover>g.WAIT+.05)bad++;}
}
// 同じ所の連打：ふたのボタンだけを何回押しても送られない
for(let n=1;n<40;n++){const g=mkGuard();for(let i=0;i<n;i++){g.cover();g.tick(.12);}for(let i=0;i<900;i++)g.tick(1/60);if(g.m==='sent'||g.m==='count')wrong++;}
console.log('送った',sent,'取り消した',cancel,'自動で閉じた',late,'決まりやぶり',bad,'連打で送られた',wrong);

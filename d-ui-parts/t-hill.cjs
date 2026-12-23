const s=require('fs').readFileSync(__dirname+'/40-hill.js','utf8');const blk=s.slice(s.indexOf('// [HILL'),s.indexOf('// HILL]'));
const {roads,route}=new Function(blk+';return {roads,route}')();const E=roads();
E.forEach(e=>console.log(e.a+e.b,e.len+'m','up',e.up.toFixed(1),'dn',e.dn.toFixed(1),'max',e.max.toFixed(2)));
// 別の計算：同じ所を2回通らない道を全部ならべて、いちばん短いものとくらべる
const all=(f,t,lim)=>{let best=1e9;const go=(u,seen,len)=>{if(u===t){best=Math.min(best,len);return;}for(const e of E){if(e.max>lim)continue;const v=e.a===u?e.b:e.b===u?e.a:null;if(!v||seen.includes(v))continue;go(v,[...seen,v],len+e.len);}};go(f,[f],0);return best;};
for(const [f,t] of [['S','H'],['H','S']])for(let l=2;l<=20;l++){const r=route(E,l,f,t),b=all(f,t,l);if(!r){console.log(f,l,'なし',b===1e9?'一致':'ちがう');continue;}const L=r.reduce((a,[i])=>a+E[i].len,0),up=r.reduce((a,[i,w])=>a+(w?E[i].up:E[i].dn),0);console.log(f,l+'%',r.map(([i])=>E[i].a+E[i].b).join('-'),L+'m','上り',up.toFixed(1),'急',Math.max(...r.map(([i])=>E[i].max)).toFixed(1),L===b?'一致':'ちがう '+b);}

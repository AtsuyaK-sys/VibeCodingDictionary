const D=[2,3,4,5,7,14],N=28;const cnt=s=>{const c=Array(N).fill(0);D.forEach((d,i)=>{for(let t=s[i];t<N;t+=d)c[t]++});return c};
const key=c=>{const m=Math.max(...c);return[m,c.filter(x=>x===m).length,c.filter(x=>x===0).length]};
let best=null,b=null,hist={};const rec=(i,s)=>{if(i===D.length){const k=key(cnt(s));hist[k[0]]=(hist[k[0]]||0)+1;if(!best||k[0]<best[0]||(k[0]===best[0]&&(k[1]<best[1]||(k[1]===best[1]&&k[2]<best[2])))){best=k;b=[...s]}return}for(let v=0;v<D[i];v++){s[i]=v;rec(i+1,s)}};
rec(0,[]);console.log('同じ日',key(cnt([0,0,0,0,0,0])),cnt([0,0,0,0,0,0]).join(' '));console.log('最小',best,b,cnt(b).join(' '));console.log('最大件数の分布',hist);

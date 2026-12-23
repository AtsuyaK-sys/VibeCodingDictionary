const P=[2,3,4,5,7,14],N=['水やり','洗濯','掃除','買い物','寝具','肥料'],s=[0,1,1,3,0,3];
const on=d=>P.map((p,i)=>d>=s[i]&&(d-s[i])%p===0?i:-1).filter(i=>i>=0);
let h={},first={};for(let d=0;d<420;d++){const n=on(d).length;h[n]=(h[n]||0)+1;if(!first[n]||(n>=4&&first[n].length<8))(first[n]=first[n]||[]).push((d+1)+':'+on(d).map(i=>N[i]).join('・'))}
console.log(h,first[4],first[5],first[6]);
// 全部の始め方で、420日の最大の最小
let best=9,cnt=0,early=0;const rec=(i,a)=>{if(i===6){const c=new Uint8Array(420);a.forEach((v,k)=>{for(let d=v;d<420;d+=P[k])c[d]++});const m=Math.max(...c);if(m<best){best=m;cnt=0}if(m===best)cnt++;const f=c.findIndex(x=>x>=4);if(f>early)early=f;return}for(let v=0;v<P[i];v++)rec(i+1,[...a,v])};rec(0,[]);
console.log('420日の最大の最小',best,cnt,'4件が最初に来るのがいちばん遅い始め方',early+1);

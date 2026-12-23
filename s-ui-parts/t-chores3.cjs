// 用事：28の約数だけの間かく。全部の始め方を数える
const P=[2,4,4,7,7,14],per=(s,D)=>{const c=Array(D).fill(0);P.forEach((p,i)=>{for(let d=s[i];d<D;d+=p)c[d]++});return c};
let n=0,h={},best=null,bk=1e9;(function r(i,s){if(i===6){n++;const c=per(s,28),m=Math.max(...c);h[m]=(h[m]||0)+1;const k=m*1e4+c.filter(x=>x===m).length*100+c.filter(x=>!x).length;if(k<bk){bk=k;best=[...s]}return}for(let v=0;v<P[i];v++)r(i+1,[...s,v])})(0,[]);
const z=per([0,0,0,0,0,0],28);console.log(n,h,best,per(best,28).join(' '),'同じ日:',Math.max(...z),z.filter(x=>x>=3).length,z.join(' '));
const L=per(best,2800);let ok=true;for(let d=0;d<2800;d++)if(L[d]!==L[d%28])ok=false;console.log('2800日 28日ごとに同じ',ok,Math.max(...L));

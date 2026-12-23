// 全時刻で、羊（胴から鼻先まで 1.24m）どうし・石垣・柱・戸・犬とのすき間を測る。負の数はめり込み（m）
const {load}=require('./run.js'); const hy=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v;
const r=.30,z0=-.22,z1=.42, seg=(p,q,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=cl(((p-a[0])*dx+(q-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return hy(p-a[0]-dx*t,q-a[1]-dz*t);};
const cross=(a,b,c,d)=>{const o=(p,q,s)=>(q[0]-p[0])*(s[1]-p[1])-(q[1]-p[1])*(s[0]-p[0]);return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0;};
const ss=(a,b,c,d)=>cross(a,b,c,d)?0:Math.min(seg(...a,c,d),seg(...b,c,d),seg(...c,a,b),seg(...d,a,b));
const box=(a,b,x0,x1,y0,y1)=>{const P=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];for(const p of[a,b])if(p[0]>x0&&p[0]<x1&&p[1]>y0&&p[1]<y1)return 0;let m=9;for(let i=0;i<4;i++)m=Math.min(m,ss(a,b,P[i],P[(i+1)%4]));return m;};
for(const [W,H] of [[1000,470],[320,560],[271,560]]){const S=load('93-sheep.js',W,H),N=S.dbg('N'),P=S.dbg('P'),A=S.dbg('A'),RUN=S.dbg('RUN'); let dt='',ws=9,wt='',ww=9,wd=9,n1=0,n5=0,tot=0,all=[],thr=[]; let done=null,cap='';
 for(let t=0;t<RUN*4;t+=1/20){S.sim(1/20);const E=[];for(let i=0;i<N;i++){const s=Math.sin(A[i]),c=Math.cos(A[i]);E.push([[P[i*2]+s*z0,P[i*2+1]+c*z0],[P[i*2]+s*z1,P[i*2+1]+c*z1]]);}
  for(let i=0;i<N;i++){for(let j=i+1;j<N;j++){if(hy(P[i*2]-P[j*2],P[i*2+1]-P[j*2+1])>1.6)continue;const g=ss(...E[i],...E[j])-2*r;tot++;if(g<-.01)n1++;if(g<-.05)n5++;if(g<ws){ws=g;wt=t.toFixed(2);}}
   for(const s of[-1,1]){const f=(a,b)=>s>0?[a,b]:[-b,-a];const w=Math.min(box(...E[i],...f(1.67,30),-.36,.36),box(...E[i],...f(1.25,1.71),-.29,.29),s>0?box(...E[i],1.55,3.7,.39,.45):9)-r;ww=Math.min(ww,w);}
   const D=S.dbg('D'),da=S.dbg('da');{const g=ss(...E[i],[D[0]-Math.sin(da)*.6,D[2]-Math.cos(da)*.6],[D[0]+Math.sin(da)*.5,D[2]+Math.cos(da)*.5])-r-.15;if(g<wd){wd=g;dt=t.toFixed(2)+' '+D[0].toFixed(1)+','+D[2].toFixed(1);}}}
  const th=S.dbg('through'),uu=S.dbg('u');if(th===N&&done===null){done=uu;thr.push(uu.toFixed(1));}if(uu<1)done=null;}
 console.log(W,'頭数',N,'羊どうし',ws.toFixed(3),'(t='+wt+')','1cm超',n1,'5cm超',n5,'/',tot,' 石垣・柱・戸',ww.toFixed(3),' 犬',wd.toFixed(3),dt,' 全部抜けた秒',thr.join(),'/',RUN);}

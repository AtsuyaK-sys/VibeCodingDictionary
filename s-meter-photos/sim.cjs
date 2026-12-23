const TAU=Math.PI*2,lerp=(a,b,k)=>a+(b-a)*k,mod=(a,b)=>((a%b)+b)%b,K=[[0,1014],[6,992],[12,968],[13.6,968],[19,992],[24.6,1014],[26,1014]];
const pr=t=>{t=mod(t+2.45,26);let i=0;while(t>K[i+1][0])i++;let k=(t-K[i][0])/(K[i+1][0]-K[i][0]);k=lerp(k,.5-Math.cos(Math.PI*k)/2,.5);return lerp(K[i][1],K[i+1][1],k)};
for(const dt of [1/60,1/30]){let x=1014,v=0,fr=1,last=99,old=1014,wait=0,over=0,moved=false,prev='';const w0=TAU*1.9;
for(let t=0;t<54;t+=dt){const p=pr(t);wait=Math.abs(p-x)>9&&Math.abs(v)<.5?wait+dt:0;last+=dt;if(wait>.15&&last>2){last=0;old=x;fr=0}fr=last<1.7?.01:Math.min(1,fr+dt*3);
for(let i=0;i<6;i++){const H=dt/6,f=w0*w0*(p-x),lim=w0*w0*11*fr;if(Math.abs(v)<.6&&Math.abs(f)<lim)v=0;else{v+=(f-.2*w0*v)*H;const k=w0*w0*.5*fr*H;v=Math.abs(v)<k?0:v-Math.sign(v)*k}x+=v*H}
if(v){moved=true;over=0}else if(moved){moved=false;over=Math.max(0,Math.sign(x-old)*(x-p))}
const d=p-x,past=Math.sign(x-old)*(x-p),s=last<1.9?'tap':over>1&&past>1&&past<over+1.5?'OVER':Math.abs(d)>1?(d<0?'down':'up'):'match';if(s!==prev)console.log(dt.toFixed(3),t.toFixed(2),s,p.toFixed(1),x.toFixed(1));prev=s}}

const rng=(s)=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const HW=2.75,V=1.25;
function init(seed,N,HP){const r=rng(seed),A=[];for(let i=0;i<N;i++){const d=i%5===1||i%5===3?-1:1;A.push({d,x:((i+.5)/N*2-1)*HP+(r()-.5)*1.2,z:(r()*2-1)*(HW-.6),v:V*(1+(r()-.5)*.16),vx:d*V,vz:0});}
 for(let k=0;k<80;k++)for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const a=A[i],b=A[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.sqrt(dx*dx+dz*dz)||.01;if(d<1.15){const f=(1.15-d)/d*.3;a.x-=dx*f;b.x+=dx*f;a.z=clamp(a.z-dz*f,-HW+.5,HW-.5);b.z=clamp(b.z+dz*f,-HW+.5,HW-.5);}}return A;}
function step(A,h,HP,C){const N=A.length;for(const a of A){a.fx=(a.d*a.v-a.vx)/.5;a.fz=-a.vz/.5;}
 for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const a=A[i],b=A[j];let dx=b.x-a.x,dz=b.z-a.z;if(dx>HP)dx-=2*HP;else if(dx<-HP)dx+=2*HP;const ax=Math.abs(dx),az=Math.abs(dz);if(ax>6.5)continue;const d=Math.sqrt(dx*dx+dz*dz)||.01;
  if(d<1.4){const f=Math.min(5.2*Math.exp((.82-d)/.16),16),nx=dx/d,nz=dz/d;a.fx-=nx*f*.6;a.fz-=nz*f;b.fx+=nx*f*.6;b.fz+=nz*f;}
  const s=az>.02?Math.sign(dz):(i+j)%2?1:-1;
  if(a.d!==b.d){const t=dx*a.d/2.5; if(t>-.4&&t<2.6&&az<C.need){const f=(C.need-az)/C.need*C.kp/(Math.max(t,0)+.6);a.fz-=s*f;b.fz+=s*f;}}
  else if(ax>.5&&ax<C.rf&&az<C.rz){const k=clamp(dz,-.6,.6)*C.kf*(1-ax/C.rf);const q=dx*a.d>0?a:b,o=q===a?b:a,g=q===a?1:-1;q.fz+=g*k;o.fz-=g*k*C.back;}
 }
 for(const a of A){const e=HW-.5;a.fz+=6*Math.exp((-e-a.z)/.16)-6*Math.exp((a.z-e)/.16);a.vx+=a.fx*h;a.vz+=clamp(a.fz,-9,9)*h;const sp=Math.hypot(a.vx,a.vz),m=a.v*1.3;if(sp>m){a.vx*=m/sp;a.vz*=m/sp;}a.x+=a.vx*h;a.z=clamp(a.z+a.vz*h,-HW+.3,HW-.3);if(a.x>HP)a.x-=2*HP;if(a.x<-HP)a.x+=2*HP;}}
function lanes(A){const S=[...A].sort((p,q)=>p.z-q.z);let ch=0,g=9;for(let i=1;i<S.length;i++)if(S[i].d!==S[i-1].d){ch++;g=Math.min(g,S[i].z-S[i-1].z);}return[ch+1,g];}
module.exports={init,step,lanes};
if(require.main===module){const HP=10.5,C={need:1.45,kp:7,rf:5,rz:2,kf:3,back:.6};for(const N of [30,35]){const good=[];for(let s=1;s<=1500;s++){const A=init(s,N,HP),l0=lanes(A)[0];let t3=null;for(let k=0;k<780;k++){step(A,1/60,HP,C);const[l,g]=lanes(A);if(l<=4&&l>1&&g>1){if(t3===null)t3=(k+1)/60;}else t3=null;}
 if(t3===null||t3>5||t3<2)continue;const w=A.filter(a=>a.d<0).map(a=>a.z),mn=Math.min(...w),mx=Math.max(...w),up=A.filter(a=>a.d>0&&a.z<mn).length,dn=A.filter(a=>a.d>0&&a.z>mx).length;if(lanes(A)[0]===3&&Math.min(up,dn)>=N*.27)good.push([s,l0,+t3.toFixed(1),up,dn,+lanes(A)[1].toFixed(2),+(mx-mn).toFixed(2)]);}
 console.log(N,good.length,JSON.stringify(good.sort((a,b)=>b[1]-a[1]).slice(0,14)));}}

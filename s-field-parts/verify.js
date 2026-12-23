const fs=require('fs'),src=fs.readFileSync('40-paper.js','utf8'),head=fs.readFileSync('00-head.js','utf8');
const pre=src.slice(0,src.indexOf('items.push('));
const PI=Math.PI,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const core=fs.readFileSync('C:/Myapp/VCD-mx-s-field/data/mx-core.js','utf8').split('\n').slice(35,44).join('\n');
const {LAND,landAt}=new Function('PI','clamp','lerp','sm','smoothstep','TAU',core+pre+';return {LAND,landAt}')(PI,clamp,lerp,sm,sm,2*PI);
for(const [w,h,nar] of [[1000,430,0],[320,430,1],[271,430,1]]){const D=nar?LAND.tall:LAND.wide,sy=nar?Math.max(D.h*h/(h-108),D.w*1.09*h/w):Math.max(D.h*1.1,D.w*1.07*h/w),sx=sy*w/h,dx=(D.w-sx)/2,dy=(D.h-sy)*(nar?.63:.5),nx=640,ny=Math.round(nx*sy/sx),A=new Float32Array(nx*ny);
for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)A[j*nx+i]=landAt(D,dx+(i+.5)/nx*sx,dy+(j+.5)/ny*sy);
const cnt=(L,up,min)=>{const s=new Uint8Array(nx*ny);let n=0,edge=0;for(let k=0;k<nx*ny;k++){if(s[k]||(A[k]>L)!==up)continue;n++;const st=[k];s[k]=1;let e=0,sz=0;while(st.length){const q=st.pop(),x=q%nx,y=q/nx|0;sz++;if(!x||!y||x===nx-1||y===ny-1)e=1;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=nx||Y>=ny)continue;const r=Y*nx+X;if(!s[r]&&(A[r]>L)===up){s[r]=1;st.push(r)}}}if(e)edge++;}return [n,edge]};
let was='',o=[];for(let L=.26;L<=.631;L+=.005){const a=cnt(L,true),b=cnt(L,false);const t=`島${a[0]}(端${a[1]}) くぼ地・湖${b[0]-b[1]}`;if(t!==was){o.push(L.toFixed(3)+':'+t);was=t}}console.log(w,ny,o.join(' | '));}
// 風
for(const [w,h] of [[1000,430],[320,430],[271,430]]){const nar=w<600,q=nar?.66:1,R0=44*q,VM=250*q,SPD=nar?66:80,GAP=nar?720:820,X0=w*.5,bend=y=>X0+(nar?8:24)*Math.sin((h*.5-y)/h*1.5);
const W=(x,y,t)=>{let u=0,v=0;for(const k of [-1,0,1]){const cy=h*.86-((t*SPD)%GAP)+k*GAP,cx=bend(cy),dx=x-cx,dy=y-cy,r=Math.hypot(dx,dy)+.01;if(r>=480)continue;const s=r/R0,V=VM*2.1*s/Math.pow(1+s*s,.84)*.62*(1-sm(nar?220:270,nar?400:480,r)),a=.36*sm(.6,2.2,s);const vt=V*Math.cos(a)/r,vn=V*Math.sin(a)/r;u+=vt*dy-vn*dx;v+=-vt*dx-vn*dy-SPD*.66*V/VM;}return [u,v]};
const y=nar?h*.53:h*.52,xs=[nar?Math.max(w*.17,56):w*.345,nar?w-Math.max(w*.17,56):w*.655];
xs.forEach((x,i)=>{let best=0,bt=0,turn=0,p=null,mx=0;for(let t=0;t<GAP/SPD;t+=.02){const cy=h*.86-t*SPD,[u,v]=W(x,y,t),s=Math.hypot(u,v)/VM*40;if(s>best){best=s;bt=cy-y}const a=Math.atan2(-u,v);if(cy<y+150&&cy>y-200){if(p!==null){let d=a-p;d=((d+PI)%(2*PI)+2*PI)%(2*PI)-PI;turn+=d;}p=a}else p=null;}
const at=W(x,y,(h*.86-y)/SPD);console.log(w,i?'右':'左','最大',best.toFixed(1),'その時の目の位置(下が+)',bt.toFixed(0),'px 真横',(Math.hypot(...at)/VM*40).toFixed(1),'回った角度',(turn*180/PI).toFixed(0))})}

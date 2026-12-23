// 角の式を、少しずつ動かす総当たり（場所3cm・向き3度の升目を、となりへだけ進む）と比べる
const {max,min,sin,cos,PI,SQRT2}=Math, solve=(x,y,w)=>{const a=max(x,y),b=min(x,y);return max(w-a,min(w,SQRT2*w-a/2)-b)};
function bfs(a,b,w){ const g=3,NT=60,M=Math.ceil((w+a+30)/g),N=M*M*NT,seen=new Uint8Array(N); // p,q = 外がわの角からの中心の位置
  const free=(p,q,t)=>{const c=Math.abs(cos(t)),s=Math.abs(sin(t)),hx=a/2*c+b/2*s,hy=a/2*s+b/2*c; if(p-hx<-.01||q-hy<-.01) return false; // 外の壁
    // 内がわの角の四角（p>w かつ q>w）と重ならない：角の点 (w,w) が、四角の左下の境目より外
    if(p+hx<=w+.01||q+hy<=w+.01) return true; // どちらかの廊下に収まる
    // 四角を、向きのままの座標で見て、p>w,q>w の4分の1平面と交わるか：四角の頂点を切り取って調べる
    const C=cos(t),S=sin(t),P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[p+i*a/2*C-j*b/2*S,q+i*a/2*S+j*b/2*C]); let poly=P; for(const k of [0,1]){const o=[];for(let i=0;i<poly.length;i++){const u=poly[i],v=poly[(i+1)%poly.length],du=u[k]-w-.01,dv=v[k]-w-.01;if(du>0)o.push(u);if(du>0!==dv>0){const r=du/(du-dv);o.push([u[0]+(v[0]-u[0])*r,u[1]+(v[1]-u[1])*r]);}}poly=o;if(!poly.length)return true;} return poly.length<3; };
  const id=(i,j,k)=>(i*M+j)*NT+k,Q=[]; const push=(i,j,k)=>{if(i<0||j<0||i>=M||j>=M)return;k=(k+NT)%NT;const n=id(i,j,k);if(seen[n])return;if(!free(i*g,j*g,k*PI/NT))return;seen[n]=1;Q.push([i,j,k]);};
  for(let j=0;j<M;j++) for(let k=0;k<NT;k++) if((M-1)*g>w+0) push(M-1,j,k); for(let h=0;h<Q.length;h++){const [i,j,k]=Q[h]; if(j===M-1&&i*g<w) return true; for(const [x,y,z] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]) push(i+x,j+y,k+z);} return false; }
let n=0,bad=0,skip=0; let r=1; const rnd=()=>{r=(r*1103515245+12345)%2147483648;return r/2147483648};
for(let i=0;i<220;i++){ const a=65+5*Math.floor(rnd()*36),b=65+5*Math.floor(rnd()*10),w=70+5*Math.floor(rnd()*13),m=solve(a,b,w); const A=max(a,b),B=min(a,b); if(Math.abs(m)<7){skip++;continue;} n++; const t=bfs(A,B,w); if(t!==(m>=0)){bad++;console.log('ちがう',A,B,w,m.toFixed(1),t);} }
console.log('比べた',n,'ちがう',bad,'きわどいので外した',skip);

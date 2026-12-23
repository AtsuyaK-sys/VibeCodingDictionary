touch(); const T=window.THREE||MX.THREE, q=box._e('({ S, dirOf, lit, BODY, pass, TSEAT })'), S=q.S, R=S.R; go(.1);
// 影を落とす物（人は除く）へ、体の9点から太陽の向きに線をのばす
const TT=S.T, rc=new TT.Raycaster(), man=[]; let ms=[]; R.W.traverse(o=>{ if(o.isMesh&&o.castShadow&&o.visible) ms.push(o); });
const inMan=(o)=>{for(let p=o;p;p=p.parent) if(p.isGroup) return true; return false}; ms=ms.filter(o=>!inMan(o)); R.W.updateMatrixWorld(true);
let n=0,bad=0,pt=0,pb=0,ex=[];
for(const d of [0,1]) for(let dep=360;dep<=1020;dep+=60) for(let i=0;i<90;i+=15){ const v=q.dirOf(dep+i,d).v; for(let s=0;s<4;s++){ const z=q.TSEAT[s][2]; let c=0,c2=0; for(const b of q.BODY){ const p=[b[0],b[1],z+b[2]]; const a=v[1]>0&&(rc.set(new TT.Vector3(...p),new TT.Vector3(...v)),rc.near=.001,rc.intersectObjects(ms,false).length===0), e=q.pass(p,v); c+=a;c2+=e; pt++; if(a!==e) pb++; } n++; if((c>=3)!==(c2>=3)){bad++; if(ex.length<8) ex.push([d,dep+i,s,c,c2]);} } }
return JSON.stringify({meshes:ms.length,n,bad,pt,pb,ex});

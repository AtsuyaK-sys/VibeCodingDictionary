const mk=(W,H,o)=>{const g=[];for(let y=0;y<H;y++){let s='';for(let x=0;x<W;x++){const E=(cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;let c='.';for(const f of o){const k=f(x,y,E);if(k)c=k;}s+=c;}g.push(s);}return g;};
const wide=mk(28,17,[(x,y,E)=>{ // 尾：上・中・下
  const t=x-16;if(t<0||t>11)return;for(const [a,w] of [[-.62,2.1],[0.02,1.5],[.62,2.1]]){const c=8.5+a*t;if(Math.abs(y-c)<=.6+w*Math.sin(Math.PI*Math.min(1,t/11*.86+.08)))return t>8.6?'r':'#';}},
 (x,y,E)=>x>=8&&x<=14&&y<=4&&y>=(x-8)*.0+Math.max(0,1.6-(x-8)*.55)+(x>12?x-12:0)*1.0?(y<1?'r':'#'):0, // 背びれ
 (x,y,E)=>E(8.5,15,1.6,1.9)||E(13,14.6,1.6,1.7)?'r':0,
 (x,y,E)=>E(10,8.8,8.1,5.6)?'#':0,
 (x,y,E)=>E(10.5,11.6,3.6,.7)?'R':0,
 (x,y,E)=>E(3.5,6.5,3.4,3.4)?'#':0,(x,y,E)=>E(3.5,6.5,2.2,2.2)?'o':0,(x,y,E)=>E(3.5,6.5,.8,.8)?'#':0]);
const nar=mk(22,12,[(x,y,E)=>{const t=x-12;if(t<0||t>9)return;for(const [a,w] of [[-.55,1.3],[.55,1.3]]){const c=6+a*t;if(Math.abs(y-c)<=.5+w*Math.sin(Math.PI*Math.min(1,t/9*.86+.08)))return t>6.6?'r':'#';}},
 (x,y,E)=>x>=6&&x<=10&&y<=2&&y>=(x>9?1:0)?(y<1?'r':'#'):0,(x,y,E)=>E(7.5,11,1.6,1)?'r':0,
 (x,y,E)=>E(7.2,6.2,6.2,4.4)?'#':0,(x,y,E)=>E(2.5,4.5,2.6,2.6)?'#':0,(x,y,E)=>E(2.5,4.5,1.7,1.7)?'o':0,(x,y,E)=>E(2.5,4.5,.8,.8)?'#':0]);
if(process.argv[2])console.log(JSON.stringify({wide:wide.join('/'),nar:nar.join('/')}));else console.log(wide.join('\n')+'\n\n'+nar.join('\n'));

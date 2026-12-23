// 席ごとの分数を、別に書いた計算（総当たりの細かい刻み）でくらべ、全部の設定を表にする
const s=require('fs').readFileSync(__dirname+'/30-train.js','utf8');
const {sin,cos,tan,asin,atan2,PI,abs,min,max,floor}=Math,TAU=2*PI,D2R=PI/180,clamp=(v,a,b)=>v<a?a:v>b?b:v,mod=(a,n)=>((a%n)+n)%n;
const TSEAT=eval(s.match(/const TSEAT = (.*);/)[1]);
const sunAt=eval('('+s.match(/const sunAt = (.*);\r?\n/)[1]+')');
const blk=s.slice(s.indexOf('const PX = 1'),s.indexOf('const env = room'));
const F=new Function('sin','cos','abs','min','max','mod','D2R','TSEAT','sunAt',blk+';return {dirOf,lit,BODY,BOX,WIN,HW,PX}');
const G=F(sin,cos,abs,min,max,mod,D2R,TSEAT,sunAt);
// 別の数え方：線を2mmずつ進めて、窓の外へ出るか、背もたれに入るかを見る
const slow=(z,v)=>{let n=0;for(const b of G.BODY){const p=[b[0],b[1],z+b[2]];let ok=0;if(v[1]>0)for(let t=0;t<12;t+=.002){const x=p[0]+v[0]*t,y=p[1]+v[1]*t,w=p[2]+v[2]*t;if(abs(w)>=G.HW){const c=x-Math.round(x);ok=(y>=G.WIN.y0&&y<=G.WIN.y1&&abs(c)<=G.WIN.x)?1:0;break;}if(y>2.2)break;if(t>.002&&G.BOX.some(q=>x>q[0]&&x<q[3]&&y>q[1]&&y<q[4]&&w>q[2]&&w<q[5]))break;}n+=ok;}return n>=3;};
let bad=0,tot=0;
for(const d of [0,1]){console.log(d?'帰り':'行き');for(let dep=360;dep<=1020;dep+=30){const n=TSEAT.map(([, ,z])=>{let c=0;for(let i=0;i<90;i++){const v=G.dirOf(dep+i,d).v,a=G.lit(z,v);c+=a;if(i%9===0){tot++;if(a!==slow(z,v))bad++;}}return c;});console.log(floor(dep/60)+':'+String(dep%60).padStart(2,'0'),n.join(' '));}}
console.log('くらべた',tot,'ちがう',bad);

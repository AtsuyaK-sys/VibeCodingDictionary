const fs=require('fs'),D=__dirname+'/';const core=fs.readFileSync('C:/Myapp/VCD-mx-d-material/data/mx-core.js','utf8');
let head=fs.readFileSync(D+'00-head.js','utf8'),silk=fs.readFileSync(D+'40-silk.js','utf8');
const cls=head.slice(head.indexOf('class Cloth'),head.indexOf('// 布の点の絵から'));
const sm=head.match(/const sm = .*;/)[0];
const noise=core.slice(core.indexOf('function noise('),core.indexOf('\n}',core.indexOf('function noise('))+2);
const pre=core.slice(0,core.indexOf('function noise('));
const a=silk.indexOf('    const PH = .46'),b=silk.indexOf('// 布\n'),c=silk.indexOf('    const U = { uC:');
const consts='const PH=.46,PR=.5,Y0=PH+.285,R1=.30,R2=.125,HH=.42,B=(R1-R2)/HH,A=Math.sqrt(1-B*B);';
const src=`const PI=Math.PI,TAU=PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,inv=(a,b,v)=>clamp((v-a)/(b-a)),mod=(a,b)=>((a%b)+b)%b,ease={inOutQuad:t=>t<.5?2*t*t:1-(2-2*t)**2/2};
const T={DataTexture:class{constructor(d){this.image={data:d}}},Vector2:class{}};${core.match(/const (P|perm)[^\n]*rng[^\n]*/)?'':''}
const noise=(x,y=0,z=0)=>Math.sin(x*1.3+y*2.1+z);
${sm}\n${cls}\n${consts}\n${silk.slice(b,c)}
const prof={}; const wrap=(o,k)=>{const f=o[k];o[k]=function(...z){const t=performance.now();const r=f.apply(this,z);prof[k]=(prof[k]||0)+performance.now()-t;return r}}; wrap(cl,'step');
for(const [u0,name] of [[.2,'still'],[1.8,'slide'],[3.6,'pool']]){ while(u<u0){ u+=1/60; pinch(); phase(1/60);} prof.step=0; let mx=0; const t=performance.now(); for(let i=0;i<60;i++){ u+=1/60; pinch(); phase(1/60);} console.log(name,((performance.now()-t)/60).toFixed(2),'step',(prof.step/60).toFixed(2)); }
let h=0; for(let i=0;i<cl.p.length;i++) h+=cl.p[i]; console.log('sum',h.toFixed(3));`;
fs.writeFileSync(D+'_b.js',src); require(D+'_b.js');

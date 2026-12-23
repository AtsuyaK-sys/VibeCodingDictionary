// 2D の見本の描く命令の数を、直す前と後で数える（ブラウザなし）
const fs=require('fs'),vm=require('vm');
const core=fs.readFileSync('C:/Myapp/VCD-mx-c-plant/data/mx-core.js','utf8');
function run(dir,file,key,T=6){let n={},on=false;const ctx=()=>new Proxy({},{get:(o,k)=>k in o?o[k]:(k==='createLinearGradient'||k==='createRadialGradient')?()=>({addColorStop(){}}):(...a)=>{if(on)n[k]=(n[k]||0)+1},set:(o,k,v)=>{o[k]=v;return true}});
class P2{constructor(){return new Proxy({},{get:()=>()=>{if(on)n.path=(n.path||0)+1}})}}
const mk=()=>{const c=ctx();return{width:0,height:0,style:{},getContext:()=>c,append(){},setAttribute(){},prepend(){},querySelector:()=>null,classList:{add(){}}}};
let S;const sb={console,document:{createElement:mk},Path2D:P2,getComputedStyle:()=>({fontFamily:'x'}),window:{},VD:{annotate(){}},TABS:[],performance,matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},requestAnimationFrame(){},IntersectionObserver:class{observe(){}},ResizeObserver:class{observe(){}}};sb.window=sb;sb.globalThis=sb;vm.createContext(sb);
vm.runInContext(core.replace(/^const MX/m,'var MX').replace(/^\s*let MX/m,'var MX'),sb);
sb.MX.view2=(el,f)=>{S={g:ctx(),w:985,h:400,dpr:1,t:0,box:mk(),offs:[]};f(S);return()=>{}};sb.MX.panel=()=>({});
const head=fs.readFileSync(dir+'/00-head.js','utf8'),part=fs.readFileSync(dir+'/'+file,'utf8');
vm.runInContext(head+part+`;globalThis.I=items;})();`,sb);sb.I[key](mk());const F=60*T;let js=0;for(let i=0;i<F;i++){const dt=1/60;S.t+=dt;on=i>10;const a=performance.now();if(S.sim)S.sim(dt,S.t);S.frame(dt,S.t);if(on)js+=performance.now()-a}
const tot=Object.values(n).reduce((a,b)=>a+b,0);return{per:Math.round(tot/(F-11)),draw:Math.round((n.drawImage||0)/(F-11)),path:Math.round((n.path||0)/(F-11))}}
for(const[f,k]of[['40-fern.js','fern'],['50-sun.js','sun'],['80-fluff.js','fluff']])console.log(k,'前',JSON.stringify(run('C:/Myapp/_review/mx/c-plant-old',f,k)),'後',JSON.stringify(run('C:/Myapp/_review/mx/c-plant-parts',f,k)));

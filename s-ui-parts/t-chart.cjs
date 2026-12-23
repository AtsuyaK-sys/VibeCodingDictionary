const fs=require('fs');const src=fs.readFileSync('70-chart.js','utf8').split('\nconst CHART =')[0];
const rng=eval(process.argv[2]||'(s)=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}');
const f=new Function('rng',src+';return {COOL,alarms}')(rng);
console.log(Math.min(...f.COOL).toFixed(2),Math.max(...f.COOL).toFixed(2));
for(const hi of [6,7,7.5,8,8.5,9]){console.log(hi,[0,.2,.4,.6,.8,1,1.2,1.4,1.6,1.8,2,2.5,3].map(g=>{const a=f.alarms(hi,g);return g+':'+a.length+'回'+a.reduce((s,x)=>s+x[1]-x[0],0)+'分'}).join(' '))}
let bad=0;for(let hi=60;hi<=90;hi++){let p=1e9,l=-1;for(let g=0;g<=30;g++){const a=f.alarms(hi/10,g/10),n=a.length,q=a.reduce((s,x)=>s+x[1]-x[0],0);if(n>p||q<l)bad++;p=n;l=q}}console.log('幅で回数が増える/長さが減る例',bad);

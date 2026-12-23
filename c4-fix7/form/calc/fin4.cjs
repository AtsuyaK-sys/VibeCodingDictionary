// 本番の 20-slice.js の WAY と位置の式で、全時刻（0.01秒ごと）の重なりを測る
const fs=require('fs'),W=require('./way3.cjs'),t=fs.readFileSync(process.argv[2],'utf8').replace(/\r/g,'');const P=nar=>{const w=new Function('nar','return '+t.match(/const WAY = ([\s\S]*?);\n/)[1])(nar),o=[0,1,2,3,4,5,6,7].map(i=>Object.fromEntries([...'dyzcfabre'].map(k=>[k,w[k][i]])));o.D=w.D;return o};
for(const n of[false,true]){const r=W.report(W.scene(n),P(n));console.log(n?'スマホ':'パソコン','最大の重なり',r.mx,r.bad.join(' | '))}

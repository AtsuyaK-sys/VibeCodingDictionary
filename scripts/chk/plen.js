// 各 -use.js の prompt の字数
const fs=require('fs'),path=require('path');const root=process.argv[2];
for(const n of ['m','c','s','d','u']){const s=fs.readFileSync(path.join(root,`data/mx-${n}-use.js`),'utf8');const L=[...s.matchAll(/prompt:\s*(`(?:\\.|[^`])*`|'(?:\\.|[^'])*'|"(?:\\.|[^"])*")/g)].map(m=>m[1].length-2);console.log(n,L.length,L.join(' '));}

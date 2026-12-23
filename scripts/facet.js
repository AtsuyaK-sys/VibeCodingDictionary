// node facet.js <page> <letter> <表ファイル>  表: "タブ名|略=札,札/描き方;…"
const fs=require('fs'),vm=require('vm');const [page,L,tbl]=process.argv.slice(2);
const T={};for(const l of fs.readFileSync(tbl,'utf8').trim().split('\n')){const [t,r]=l.split('|');T[t]=r.split(';').map(x=>x.trim().split('='));}
const names=JSON.parse(fs.readFileSync('assets/search-index.js','utf8').replace(/^[\s\S]*?window.VD_INDEX=/,'').replace(/;\s*$/,''));
let out='',bad=0,n=0;const all=[];
for(const [t,rows] of Object.entries(T)){const src=fs.readFileSync(`data/mx-${L}-${t}.js`,'utf8');
 // name の並びを取る（VD.render と同じ順）
 const nm=[...src.matchAll(/(?:^|[\s{,(])name\s*:\s*(['"`])((?:(?!\1).)+)\1\s*,\s*(?:\r?\n\s*)?en\s*:/g)].map(m=>m[2]).concat([...src.matchAll(/(?:^|\n)\s*K\('([^']+)'/g)].map(m=>m[1]));
 out+=`    /* ${t} */\n`;for(const [k,v] of rows){const h=nm.filter(x=>x.includes(k));if(h.length!==1){bad++;console.log('当たらない',t,k,h.length,nm.join('/'));continue;}const [a,b]=v.split('/');out+=`    '${h[0].replace(/\s+/g,' ').trim()}': [${[...a.split(','),b].map(x=>`'${x}'`).join(', ')}],\n`;all.push(h[0]);n++;}
 for(const x of nm)if(!all.includes(x)){bad++;console.log('札なし',t,x);}}
if(bad)process.exit(1);
const f='data/mx-facets.js';let s=fs.readFileSync(f,'utf8');const re=new RegExp(`\\n  add\\('${page}'[\\s\\S]*?\\n  \\}\\);`);s=s.replace(re,'');s=s.replace(/\n\}\)\(\);\s*$/,()=>`\n\n  add('${page}', {\n${out}  });\n})();\n`);fs.writeFileSync(f,s);console.log('入れた',n);

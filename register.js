// node register.js '<JSON>'  … 新しい表現集を DICTS・区分の group・TOC・LIVE・MARKS・README・CONTRIBUTING に登録する（リポジトリの直下で実行）
const fs=require('fs');const o=JSON.parse(process.argv[2]);const rd=f=>fs.readFileSync(f,'utf8'),wr=(f,s)=>fs.writeFileSync(f,s);const G='動きと3Dの表現集',id=o.file.replace('.html','');
const rep=(s,a,b,w)=>{if(!s.includes(a))throw new Error('見つからない: '+(w||a).slice(0,60));return s.replace(a,()=>b)};
let d=rd('assets/dict.js');
if(!d.includes(`'作るもの・使う部品', '${G}'`))d=rep(d,"'見た目と言葉', '作るもの・使う部品']",`'見た目と言葉', '作るもの・使う部品', '${G}']`);
if(!d.includes(`file:'${o.file}'`)){const rows=[...d.matchAll(new RegExp(`\\n  \\{ file:'[^\\n]*group:'(?:作るもの・使う部品|${G})'[^\\n]*`,'g'))];const last=rows[rows.length-1];const at=last.index+last[0].length;
 d=d.slice(0,at)+`\n  { file:'${o.file}', icon:'${o.icon}', group:'${G}', accent:'${o.accent}', title:'${o.title}', short:'${o.short}', desc:'${o.desc}', when:'${o.when}', use:'${o.use}' },`+d.slice(at);}
wr('assets/dict.js',d);
let i=rd('index.html');if(!i.includes(`'${o.file}':[`))i=i.replace(/(\n    '3d\.html':\[)/,(m)=>`\n    '${o.file}':${JSON.stringify(o.toc).replace(/"/g,"'")},`+m);if(!i.includes(`'${o.file}':'LIVE'`))i=rep(i,"const LIVE = { ",`const LIVE = { '${o.file}':'LIVE', `);if(!i.includes(`'${o.file}':[`))throw new Error('TOC');wr('index.html',i);
let l=rd('assets/learn.js');if(!l.includes(`'${id}':`)){const k=l.indexOf("'resources':'素'"),e=l.indexOf(' };',k);if(k<0||e<0)throw new Error('MARKS');l=l.slice(0,e)+`, '${id}':'${o.mark}'`+l.slice(e);}wr('assets/learn.js',l);
let r=rd('README.md');if(!r.includes(`](${o.file})`)){const n=+r.match(/全 \*\*(\d+) 冊\*\*/)[1];r=r.replace(`全 **${n} 冊**`,`全 **${n+1} 冊**`).replace(/①本編（(\d+)冊）/,(m,x)=>`①本編（${+x+1}冊）`).replace(/(① \*\*本編\*\*（バイブコーディング辞典） \| )(\d+)/,(m,a,x)=>a+(+x+1));
 const row=`| [${o.title}](${o.file}) | ${o.desc} |`;if(r.includes('#### '+G)){const k=r.indexOf('#### '+G),e=r.indexOf('\n\n',r.indexOf('|---|',k));r=r.slice(0,e)+'\n'+row+r.slice(e);}else{const k=r.indexOf('### ② ');r=r.slice(0,k)+`#### ${G}\n\n| 辞典 | 内容 |\n|---|---|\n${row}\n\n`+r.slice(k);}wr('README.md',r);}
let c=rd('CONTRIBUTING.md');if(!c.includes('`'+o.file+'`'))c=rep(c,'| `web-basics.html` |',`| \`${o.file}\` | \`mx-core.js\`（共通の舞台） \`mx.css\` \`mx-${o.letter}-*.js\` \`mx-${o.letter}-*.css\`（1タブ1ファイル。作り方：\`docs/design/motion-cycles.md\`） |\n| \`web-basics.html\` |`);wr('CONTRIBUTING.md',c);
console.log('登録しました: '+o.file);

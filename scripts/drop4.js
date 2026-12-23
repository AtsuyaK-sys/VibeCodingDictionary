// 採点で届かなかった3件（水鉢・雨の橋・玉のれん）を外す。消す所は _review/mx/dropped/ に残す
const fs=require('fs'),cp=require('child_process'),D='C:/Myapp/_review/mx/dropped/';fs.mkdirSync(D,{recursive:true});
const R=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cut(s,a,b,name){const i=s.indexOf(a);if(i<0||s.indexOf(a,i+1)>=0)throw '始め '+a;const j=s.indexOf(b,i+a.length);if(j<0)throw '終わり '+b;fs.writeFileSync(D+name,s.slice(i,j));return s.slice(0,i)+s.slice(j);}
function line(s,re){const n=s.split('\n'),k=n.filter(l=>!re.test(l));if(n.length-k.length!==1)throw '行 '+re+(n.length-k.length);return k.join('\n');}
let f='data/mx-d-light.js',s=R(f);s=cut(s,'/* ---------- 水鉢の一滴',process.argv[2],'light-water.js');s=line(s,/^  \[nm\.water\]:/);
s=s.replace(/, ?'water'/g,'').replace(/'water', ?/g,'');console.log('light 残り:',(s.match(/.*(水鉢|'water'|nm\.water).*/g)||[]).map(x=>x.slice(0,160)));fs.writeFileSync(f,s);
f='data/mx-d-particle.js';s=R(f);s=cut(s,'/* ---------- 雨の橋','/* ---------- 粒のしま','particle-bridge.js');s=cut(s,'/* ---------- 木の玉のれん','/* ---------- 1本の糸の絵','particle-noren.js');s=line(s,/^  '雨の橋：/);s=line(s,/^  '玉のれん：/);
console.log('particle 残り:',(s.match(/.*(雨の橋|玉のれん|和傘|金魚).*/g)||[]).map(x=>x.slice(0,160)));fs.writeFileSync(f,s);

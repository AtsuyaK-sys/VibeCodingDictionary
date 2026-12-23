const fs=require('fs'),D=__dirname,O='C:/Myapp/VCD-mx-d-space/data/';
const f=fs.readdirSync(D).filter(n=>/^\d\d.*\.js$/.test(n)).sort(),c=fs.readdirSync(D).filter(n=>/^\d\d.*\.css$/.test(n)).sort();
fs.writeFileSync(O+'mx-d-space.js',f.map(n=>fs.readFileSync(D+'/'+n,'utf8').trimEnd()).join('\n\n')+'\n');
fs.writeFileSync(O+'mx-d-space.css','/* 3Dの動き表現集 — 空間とカメラ（mx-d-space 接頭辞） */\n'+c.map(n=>fs.readFileSync(D+'/'+n,'utf8').trimEnd()).join('\n')+'\n');
require('child_process').execFileSync('node',['--check',O+'mx-d-space.js'],{stdio:'inherit'});

const fs=require('fs'),D=__dirname,O='C:/Myapp/VCD-mx-d-light/data/';
const f=fs.readdirSync(D).filter(n=>/^\d\d.*\.js$/.test(n)).sort(),c=fs.readdirSync(D).filter(n=>/^\d\d.*\.css$/.test(n)).sort();
fs.writeFileSync(O+'mx-d-light.js',f.map(n=>fs.readFileSync(D+'/'+n,'utf8').trimEnd()).join('\n\n')+'\n');
fs.writeFileSync(O+'mx-d-light.css','/* 3Dの動き表現集 — 光と影（mx-d-light 接頭辞） */\n'+c.map(n=>fs.readFileSync(D+'/'+n,'utf8').trimEnd()).join('\n')+'\n');
require('child_process').execFileSync('node',['--check',O+'mx-d-light.js'],{stdio:'inherit'});

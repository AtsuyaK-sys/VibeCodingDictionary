const fs=require('fs'),path=require('path'),d=__dirname,out='C:/Myapp/VCD-mx-u-cut/data/mx-u-cut';
const L=(e)=>fs.readdirSync(d).filter(f=>/^\d\d.*/.test(f)&&f.endsWith(e)).sort().map(f=>fs.readFileSync(path.join(d,f),'utf8').split('\r').join('').trimEnd()).join('\n\n')+'\n';
fs.writeFileSync(out+'.js',L('.js'));fs.writeFileSync(out+'.css',L('.css'));

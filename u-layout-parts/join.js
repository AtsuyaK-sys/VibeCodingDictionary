const fs=require('fs'),path=require('path'),d=__dirname,out='C:/Myapp/VCD-mx-u-layout/data/mx-u-layout';
const L=(e)=>fs.readdirSync(d).filter(f=>/^\d\d.*/.test(f)&&f.endsWith(e)).sort().map(f=>fs.readFileSync(path.join(d,f),'utf8').trimEnd()).join('\n\n')+'\n';
fs.writeFileSync(out+'.js',L('.js'));fs.writeFileSync(out+'.css',L('.css'));

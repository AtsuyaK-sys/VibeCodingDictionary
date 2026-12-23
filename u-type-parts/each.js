// 1件ずつ commit する：まだ入れていない項目は、HEAD の版のまま組む
const fs=require('fs'),cp=require('child_process'),d=__dirname,R='C:/Myapp/VCD-mx-u-type',G=(a)=>cp.execFileSync('git',['-C',R,...a],{encoding:'utf8',maxBuffer:1e8});
const T=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),P=(e)=>fs.readdirSync(d).filter(f=>/^\d\d-/.test(f)&&f.endsWith(e)).sort(),old={},neu={};
for(const e of ['.js','.css']){ const src=G(['show','HEAD:data/mx-u-type'+e]).trimEnd(),fs_=P(e); neu[e]=fs_.map(f=>[f,fs.readFileSync(d+'/'+f,'utf8').trimEnd()]);
  const pos=neu[e].map(([f,t])=>{const h=t.split('\n')[0].slice(0,f.startsWith('99')?22:(t.split('\n')[0].match(/^\/\* -+ .*? -+/)||[t.split('\n')[0].slice(0,14)])[0].length);const i=src.indexOf(h);if(i<0)throw f+' '+h;return i;}); pos.forEach((p,i)=>{if(i&&p<=pos[i-1])throw 'order '+fs_[i];});
  old[e]=neu[e].map(([f],i)=>[f,src.slice(pos[i],pos[i+1]).trimEnd()]); if(old[e].map(x=>x[1]).join('\n\n')!==src)throw 'split '+e; }
for(const [k,msg] of T){ for(const e of ['.js','.css']){ old[e].forEach((x,i)=>{ if(k.match(/../g).includes(x[0].slice(0,2))) x[1]=neu[e][i][1]; }); fs.writeFileSync(R+'/data/mx-u-type'+e,old[e].map(x=>x[1]).join('\n\n')+'\n'); }
  cp.execFileSync('node',['--check',R+'/data/mx-u-type.js']); if(!G(['status','--porcelain','data/mx-u-type.js','data/mx-u-type.css']).trim()){console.log('変わりなし',msg);continue;}
  G(['add','data/mx-u-type.js','data/mx-u-type.css']); G(['commit','-qm','画面の演出 表現集：'+msg]); console.log(G(['log','-1','--oneline']).trim()); console.log(cp.execFileSync('C:/Program Files/Git/bin/bash.exe',['-c','cd /c/Myapp/VCD-mx-u-type && git auto push origin mx/u-type 2>&1 | tail -1'],{encoding:'utf8'}).trim()); }

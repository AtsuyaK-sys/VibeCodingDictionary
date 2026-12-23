const fs=require('fs');const src=fs.readFileSync(__dirname+'/30-wifi.js','utf8');
const {ROOM,field}=new Function('TAU',src.split('\nconst WIFI =')[0]+';return {ROOM,field}')(Math.PI*2);
const run=(x,y,open)=>{ROOM.spots[0]=['t',x,y];const f=field();f.plan(open);f.step(0,500);return ROOM.devs.map(d=>Math.round(f.level(d[2],d[3])))};
for(let y=30;y<=70;y+=5) for(const x of [55,59,63]) console.log(x,y,run(x,y,1).join(' '),'/ shut',run(x,y,0).join(' '));

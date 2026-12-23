const fs=require('fs');const src=fs.readFileSync(__dirname+'/30-wifi.js','utf8').split('/*FIELD-END*/')[0];
const {ROOM,field}=new Function('TAU',src.split('\nconst WIFI =')[0]+';return {ROOM,field}')(Math.PI*2);
for(const open of [1,0]) for(let s=0;s<4;s++){const f=field();f.plan(open);const o=[];for(let k=0;k<6;k++){f.step(s,90);o.push(ROOM.devs.map(d=>f.level(d[2],d[3]).toFixed(0)).join(' '));}
 console.log(open?'open':'shut',ROOM.spots[s][0],o.join(' | '),'max',Math.max(...f.u).toFixed(2));}

// 使い方: node fontlink.js <repo> [名前の一部]   写したコードに付く書体の <link> を、ページごとに書き出す
const [,, W, only] = process.argv; const fs=require('fs'), vm=require('vm'), path=require('path');
for(const p of ['web-design.html','ui-components.html','dataviz.html','color-typography.html','3d.html']){ const html=fs.readFileSync(path.join(W,p),'utf8');
 const hrefs=[...html.matchAll(/<link rel="stylesheet" href="(https:\/\/fonts[^"]+)"/g)].map(m=>m[1].replace(/&amp;/g,'&')); const srcs=[...html.matchAll(/<script src="(data\/[^"]+plus[^"]*\.js)"/g)].map(m=>m[1]);
 const got=[]; const any=new Proxy(function(){}, {get:(t,k)=>k===Symbol.toPrimitive?()=>'':k===Symbol.iterator?function*(){}:any, apply:()=>any, construct:()=>any});
 const doc={querySelectorAll:()=>hrefs.map(h=>({getAttribute:()=>h})),addEventListener(){}}; const TABS=[]; TABS.find=()=>({sections:[]}); const sb={document:doc,TABS,VD:any,WD_STYLES:[],WD_STYLE_ROWS:[],console,matchMedia:()=>({matches:false}),PAGE:{},navigator:{},location:{},addEventListener(){}}; sb.window=sb; vm.createContext(sb);
 vm.runInContext(fs.readFileSync(path.join(W,'data/web-design-core.js'),'utf8'),sb); sb.WD.add=(t,s)=>got.push(...(s.items||[]));
 for(const f of srcs) try{ vm.runInContext(fs.readFileSync(path.join(W,f),'utf8'),sb);}catch(e){console.log('!',f,e.message);}
 const c={}; got.filter(i=>i.code&&(!only||i.name.includes(only))).forEach(i=>{ const L=(i.code.match(/<link[^>]+>/g)||[]).map(l=>decodeURIComponent(l.replace(/.*css2\?/,'').replace(/&(amp;)?display.*|">/g,'')).slice(0,170)); if(only) console.log(i.name,L); const k=L.length?L[0].split('&').map(q=>q.replace('family=','').split(':')[0]).join('+'):'(なし)'; c[k]=(c[k]||0)+1; });
 console.log('#',p,got.length,c); }

// 「UIに生かす」を開いてから「実務のUI」へ移り、書体が後から届いた事にして、もどった時に見本がこわれていないかを確かめる
const fs=require('fs'),path=require('path'),http=require('http'),root=process.argv[2],{open,sleep}=require(path.resolve(root)+'/tools/headless.js');
const M={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'};
(async()=>{const srv=http.createServer((q,s)=>{const f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!fs.existsSync(f)||!fs.statSync(f).isFile()){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':(M[path.extname(f)]||'application/octet-stream')+';charset=utf-8'});s.end(fs.readFileSync(f))});await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const B=await open({limitMin:20}),send=B.send;let errs=[];B.on((m,p)=>{if(m==='Runtime.exceptionThrown')errs.push((p.exceptionDetails.exception?.description||p.exceptionDetails.text).split('\n').slice(0,2).join(' ').slice(0,200));if(m==='Runtime.consoleAPICalled'&&p.type==='error')errs.push('console '+JSON.stringify(p.args[0]?.description||p.args[0]?.value).slice(0,200))});
try{const {targetId}=await send('Target.createTarget',{url:'about:blank'}),{sessionId:S}=await send('Target.attachToTarget',{targetId,flatten:true});
const js=async e=>{const r=await send('Runtime.evaluate',{expression:`(async()=>{${e}})()`,awaitPromise:true,returnByValue:true},S);if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description);return r.result.value};
await send('Page.enable',{},S);await send('Runtime.enable',{},S);
for(const P of ['motion-machines','motion-creatures','motion-signals'])for(const W of [1280,375]){errs=[];await send('Emulation.setDeviceMetricsOverride',{width:W,height:860,deviceScaleFactor:1,mobile:W<600},S);await send('Page.navigate',{url:`http://127.0.0.1:${srv.address().port}/${P}.html`},S);await sleep(2500);
for(let i=0;i<50&&!await js('return !!document.querySelector(".panel.on")');i++)await sleep(200);
const r=await js(`const T=[...document.querySelectorAll('nav.tabs .tab')],w=(ms)=>new Promise(r=>setTimeout(r,ms));const go=(n)=>T.find(t=>t.textContent.includes(n)).click();
go('UIに生かす');await w(400);const pan=document.querySelector('.panel.on'),items=[...pan.querySelectorAll('.item')];for(const it of items){it.scrollIntoView({block:'center',behavior:'instant'});await w(700)}
const cv=()=>[...pan.querySelectorAll('canvas')].map(c=>c.width+'x'+c.height);const a=cv(),h1=items.map(i=>Math.round(i.getBoundingClientRect().height));
go('実務のUI');await w(500);document.fonts.dispatchEvent(new Event('loadingdone'));await w(600);const mid=cv();go('UIに生かす');await w(400);for(const it of items){it.scrollIntoView({block:'center',behavior:'instant'});await w(300)}const b=cv();
return {n:items.length,canvas:a.length,zeroMid:mid.filter(x=>/^0x|x0$/.test(x)).length,zeroBack:b.filter(x=>/^0x|x0$/.test(x)).length,same:a.join()===b.join()}`);
console.log(P,W,JSON.stringify(r),'エラー',errs.length,errs.slice(0,4).join(' || '))}
}catch(e){console.error(e)}finally{srv.close();await B.close();process.exit(0)}})();

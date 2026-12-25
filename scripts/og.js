// 共有の画像とアイコンを作る：node og.js <作業フォルダ>
const W=process.argv[2],path=require('path'),fs=require('fs'),{open}=require(path.join(W,'tools/headless.js'));
global.window={};require(path.join(W,'assets/covers.js'));const C=window.VD_COVERS;
const cv=(k,w)=>{const c=C[k];return `<div class="c" style="background:${c.g};color:${c.i};width:${w}px;height:${Math.round(w*1.4)}px"><b style="font-size:${w*.105}px">${c.t.join('<br>')}</b><svg viewBox="0 0 400 400">${c.art}</svg></div>`};
const F='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700;900&display=swap">';
const cols=[['3d','color-typography','security'],['errors','motion','ui-components','spreadsheet'],['database','web-design','sound']];
const og=`<!doctype html><meta charset=utf-8>${F}<style>*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:#fff;color:#1f2328;font-family:"Zen Kaku Gothic New";position:relative}
.t{position:absolute;left:64px;top:0;height:630px;display:flex;flex-direction:column;justify-content:center;width:620px}p{font-weight:700;font-size:28px}h1{font-size:70px;line-height:1.28;font-weight:900;margin:22px 0 26px;letter-spacing:-.02em;white-space:nowrap}
.w{position:absolute;right:-60px;top:-90px;display:flex;gap:16px}.w>div{display:flex;flex-direction:column;gap:16px}.w>div:nth-child(2){margin-top:-120px}.w>div:nth-child(3){margin-top:-40px}
.c{position:relative;overflow:hidden;border-radius:3px}.c b{position:absolute;left:9%;top:6%;line-height:1.3;font-weight:900;z-index:1}.c svg{position:absolute;left:0;bottom:0;width:100%;display:block}</style>
<div class=t><p>Vibe Coding 辞典</p><h1>AIと作るための、<br>名前と見本の辞典。</h1><p>動く見本と日本語の指示文。全65冊、無料。</p></div><div class=w>${cols.map(c=>`<div>${c.map(k=>cv(k,176)).join('')}</div>`).join('')}</div>`;
const mark=fs.readFileSync(path.join(W,'assets/favicon.svg'),'utf8');
const ic=(n)=>`<!doctype html><meta charset=utf-8><style>*{margin:0}body{width:${n}px;height:${n}px;background:#fff}svg{display:block;width:${n}px;height:${n}px}</style>${mark}`;
(async()=>{const b=await open({limitMin:2});const {targetId}=await b.send('Target.createTarget',{url:'about:blank'});const {sessionId:s}=await b.send('Target.attachToTarget',{targetId,flatten:true});
 await b.send('Page.enable',{},s);
 for(const [f,w,h,html] of [['og.png',1200,630,og],['apple-touch-icon.png',180,180,ic(180)],['icon-192.png',192,192,ic(192)],['icon-512.png',512,512,ic(512)]]){
  await b.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false},s);
  const {frameTree}=await b.send('Page.getFrameTree',{},s);await b.send('Page.setDocumentContent',{frameId:frameTree.frame.id,html},s);
  await new Promise(r=>setTimeout(r,f==='og.png'?2500:300));await b.send('Runtime.evaluate',{expression:'document.fonts.ready',awaitPromise:true},s);
  const {data}=await b.send('Page.captureScreenshot',{format:'png'},s);fs.writeFileSync(path.join(W,'assets',f),Buffer.from(data,'base64'));console.log(f)}
 await b.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});

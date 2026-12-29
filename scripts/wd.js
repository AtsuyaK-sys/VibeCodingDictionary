#!/usr/bin/env node
/* Webデザイン・アニメーション辞典の、あとから足した項目（data/web-design-core.js の WD.item）を、写真に撮って点検する道具。必ず u.sh を通して動かす。
   bash u.sh wd <作業フォルダ> <タブid> --out <フォルダ> [--only 名前の一部] [--w 1280,1000,320] [--t 0,.3,.6,1,1.6,2.4] [--do "操作"] [--alone] [--dark] [--reduce] [--zoom 2] [--file 写真の名前]
   ・何も付けないと：見本を作り直してから、--t の時刻（本物の時間。±0.1秒）で撮り、点検する（エラー・はみ出し・切れた字・押す所の大きさ・名前の無いボタン・文字の濃さ・12px未満の字・動きの有無）
   ・--alone：コピーされるコードを1つのHTMLファイルとして開いて、同じ事をする（幅は 1000,360 が標準）
   ・--do：本物のマウス・キーで操作する。命令は ; で区切る。セレクタは見本の中で探す
       shot 名前            … いまの様子を撮る            wait 300            … ミリ秒待つ
       hover .a [.5 .2]     … 乗せる（要素の中の位置 0〜1）  leave               … 見本の外へ出す
       click .a [.5 .5]     … 押して離す                  down .a / up        … 押す／離す
       move 120 0 600       … 今の所から、600ミリ秒かけて動かす（down の後なら、引く）
       tap .a               … 指でさわる（タッチ）
       swipe .a 0 -120 300  … 指で押したまま、300ミリ秒かけて動かして離す（0 -120 なら上へ120px）
       wheel .a 200         … その上でホイールを回す（正の数で下へ）   key Tab / key Enter / key ArrowRight / key Escape
       type 文字            … 文字を打つ                  js 式               … R（見本の一番外）を使って値を見る。出力される
       burst 6 120          … 120ミリ秒おきに6枚撮る        check 名前          … 今の状態で、もう一度点検する
   ✗ は必ず直す。△ は写真を見て、理由があればよい */
const fs = require('fs'), path = require('path'), http = require('http');
const A = process.argv.slice(2), root = path.resolve(A[0]), tab = A[1], opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; }, flag = (k) => A.includes('--' + k);
if (!tab || tab.startsWith('--')){ console.error('例: bash u.sh wd . hover --out 写真'); process.exit(1); }
const page = opt('page', 'web-design.html'), { open, sleep } = require(path.join(root, 'tools/headless.js')), OUT = path.resolve(opt('out', '.')); fs.mkdirSync(OUT, { recursive:true });
const W = opt('w', flag('alone') ? '1000,360' : '1280,320').split(',').map(Number), only = opt('only', ''), T = opt('t', '0,.3,.6,1,1.6,2.4').split(',').map(Number), DO = opt('do', ''), Z = +opt('zoom', 1);
const src = fs.readFileSync(path.join(__dirname, 'use.js'), 'utf8'), a = src.indexOf('const TEST = `') + 14, TEST = new Function('return `' + src.slice(a, src.indexOf('`;', a)) + '`')();
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.webmanifest':'application/json' };
const KEYS = { Tab:9, Enter:13, Escape:27, ' ':32, Space:32, ArrowLeft:37, ArrowUp:38, ArrowRight:39, ArrowDown:40, Home:36, End:35, PageUp:33, PageDown:34, Backspace:8 };
(async () => {
  let alone = '', bad = 0, warn = 0; const logs = [];
  const srv = http.createServer((q, s) => { const u = new URL(q.url, 'http://x').pathname; if (u === '/__alone.html'){ s.writeHead(200, { 'Content-Type':'text/html;charset=utf-8', 'Cache-Control':'no-store' }); return s.end(alone); } const f = path.join(root, decodeURIComponent(u)); if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type':(MIME[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8', 'Cache-Control':'no-store' }); fs.createReadStream(f).pipe(s); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + srv.address().port + '/', B = await open({ limitMin:+opt('limit', 20) });
  const say = (k, s) => { if (k === '✗') bad++; else warn++; console.log(k + ' ' + s); };
  try{
    const { targetId } = await B.send('Target.createTarget', { url:'about:blank' }), S = (await B.send('Target.attachToTarget', { targetId, flatten:true })).sessionId;
    B.on((m, p) => { if (m === 'Runtime.exceptionThrown') logs.push('例外 ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n').slice(0, 3).join(' | ')); if (m === 'Runtime.consoleAPICalled' && p.type === 'error') logs.push('console.error ' + p.args.map((x) => x.value ?? x.description ?? '').join(' ').slice(0, 300)); });
    const js = async (e) => { const r = await B.send('Runtime.evaluate', { expression:`(async()=>{${e}})()`, awaitPromise:true, returnByValue:true }, S); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    const go = async (u) => { await B.send('Page.navigate', { url:'about:blank' }, S); await sleep(100); await B.send('Page.navigate', { url:base + u }, S); await sleep(400); for (let i = 0; i < 100; i++){ if (await js('return document.readyState==="complete"').catch(() => 0)) break; await sleep(150); } await js('await document.fonts.ready').catch(() => 0); await sleep(300); };
    await B.send('Page.addScriptToEvaluateOnNewDocument', { source:`addEventListener('error',(e)=>{ if(/ResizeObserver/.test(e.message)) console.error(e.message); })` }, S); await B.send('Page.enable', {}, S); await B.send('Runtime.enable', {}, S);
    await B.send('Emulation.setEmulatedMedia', { features:[{ name:'prefers-color-scheme', value:flag('dark') ? 'dark' : 'light' }, { name:'prefers-reduced-motion', value:flag('reduce') ? 'reduce' : 'no-preference' }] }, S);
    const FIND = `const L=[...document.querySelectorAll('.panel.on article')].map((a)=>({a,st:a.querySelector('.stage'),el:a.querySelector('.stage-inner')})).filter((x)=>x.el&&x.el.wdItem);`;
    for (const w of W){
      const small = w < 600, size = () => B.send('Emulation.setDeviceMetricsOverride', { width:w, height:900, deviceScaleFactor:Z, mobile:small }, S), rows = [];
      await size(); await go(page + '#' + tab); await js(`for(let y=0;y<document.documentElement.scrollHeight;y+=700){ scrollTo({top:y,behavior:'instant'}); await new Promise(r=>setTimeout(r,60)); } window.VD&&VD.wakeAll&&VD.wakeAll();`);
      const over = await js('return document.documentElement.scrollWidth-innerWidth'); if (over > 0) say('✗', `ページが横にはみ出す +${over}px（${w}px）`);
      const list = await js(`${FIND} return L.map((x,i)=>({i,n:x.el.wdItem.name,code:${flag('alone')}?WD.file(x.el.wdItem):''}))`); if (!list.length) say('✗', 'WD.item の項目が見つからない（#' + tab + '）');
      for (const it of list){
        if (only && !it.n.includes(only)) continue;
        const ROOT = flag('alone') ? `const R=document.querySelector('body > div'),ST=R;` : `${FIND} const ST=L[${it.i}].st,R=ST.querySelector('.stage-inner').firstElementChild;`, tag = `${it.n}［${flag('alone') ? 'コピーしたコード ' : ''}${w}px］`, shots = [];
        if (flag('alone')){ alone = it.code; if (DO) await go('__alone.html'); }
        else await js(`${ROOT} ST.scrollIntoView({block:'center',behavior:'instant'})`);
        await sleep(150);
        const rect = () => js(`${ROOT} const r=ST.getBoundingClientRect(); return {x:r.x+scrollX,y:r.y+scrollY,w:r.width,h:r.height}`);
        const shot = async (t) => { const r = await rect(); shots.push([t, (await B.send('Page.captureScreenshot', { format:'jpeg', quality:88, captureBeyondViewport:false, clip:{ x:r.x, y:r.y, width:r.w, height:Math.min(r.h, 1600), scale:1 } }, S)).data]); };
        const check = async (when) => { for (const [k, s] of await js(`${ROOT} return (${TEST})(R, ${small})`)) say(k, `${tag}${when ? '（' + when + '）' : ''}${s}`); while (logs.length) say('✗', `${tag}${when ? '（' + when + '）' : ''}${logs.shift()}`); };
        const at = (q, fx = .5, fy = .5) => js(`${ROOT} const e=R.matches(${JSON.stringify(q)})?R:R.querySelector(${JSON.stringify(q)}); if(!e) throw new Error('見つからない：'+${JSON.stringify(q)}); let b=e.getBoundingClientRect(); if(b.top<0||b.bottom>innerHeight){ e.scrollIntoView({block:'center',behavior:'instant'}); b=e.getBoundingClientRect(); } return [b.x+b.width*${fx},b.y+b.height*${fy}]`);
        let P = [2, 2], held = false; const mouse = (type, o = {}) => B.send('Input.dispatchMouseEvent', { type, x:P[0], y:P[1], button:held || o.button ? 'left' : 'none', buttons:held ? 1 : 0, pointerType:'mouse', ...o }, S);
        if (DO){
          for (const raw of DO.split(';').map((x) => x.trim()).filter(Boolean)){
            const c = raw.split(/\s+/)[0], rest = raw.slice(c.length).trim(), n = rest.split(/\s+/); let q = rest, fx, fy; { const m = rest.match(/^(.*?)\s+(-?[\d.]+)\s+(-?[\d.]+)$/); if (m && ['hover', 'click', 'down', 'tap'].includes(c)){ q = m[1]; fx = +m[2]; fy = +m[3]; } }
            if (c === 'shot') await shot(rest || `${shots.length + 1}`); else if (c === 'wait') await sleep(+rest); else if (c === 'check') await check(rest);
            else if (c === 'hover'){ const to = await at(q, fx, fy), from = P; for (let k = 1; k <= 6; k++){ P = [from[0] + (to[0] - from[0]) * k / 6, from[1] + (to[1] - from[1]) * k / 6]; await mouse('mouseMoved'); } }
            else if (c === 'leave'){ const r = await rect(); P = [r.x + r.w / 2, 1]; await mouse('mouseMoved'); }
            else if (c === 'click' || c === 'down'){ P = await at(q, fx, fy); await mouse('mouseMoved'); held = true; await mouse('mousePressed', { button:'left', clickCount:1 }); if (c === 'click'){ await sleep(40); held = false; await mouse('mouseReleased', { button:'left', clickCount:1 }); } }
            else if (c === 'up'){ held = false; await mouse('mouseReleased', { button:'left', clickCount:1 }); }
            else if (c === 'move'){ const from = P, ms = +(n[2] || 300), k = Math.max(2, Math.round(ms / 16)); for (let i = 1; i <= k; i++){ P = [from[0] + +n[0] * i / k, from[1] + +(n[1] || 0) * i / k]; await mouse('mouseMoved'); await sleep(10); } }
            else if (c === 'tap'){ const p = await at(q, fx, fy); await B.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ x:p[0], y:p[1] }] }, S); await sleep(50); await B.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] }, S); }
            else if (c === 'swipe'){ const m = rest.match(/^(.*?)\s+(-?\d+)\s+(-?\d+)(?:\s+(\d+))?$/), p = await at(m[1]), k = Math.max(3, Math.round((+m[4] || 300) / 16)); await B.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ x:p[0], y:p[1] }] }, S); for (let i = 1; i <= k; i++){ await B.send('Input.dispatchTouchEvent', { type:'touchMove', touchPoints:[{ x:p[0] + +m[2] * i / k, y:p[1] + +m[3] * i / k }] }, S); await sleep(12); } await B.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] }, S); }
            else if (c === 'wheel'){ const m = rest.match(/^(.*?)\s+(-?\d+)$/); P = await at(m[1]); await mouse('mouseMoved'); await B.send('Input.dispatchMouseEvent', { type:'mouseWheel', x:P[0], y:P[1], deltaX:0, deltaY:+m[2] }, S); }
            else if (c === 'key'){ const k = rest === 'Space' ? ' ' : rest.replace('Shift+', ''), v = KEYS[rest.replace('Shift+', '')] || k.toUpperCase().charCodeAt(0), o = { key:k, code:k === ' ' ? 'Space' : k, windowsVirtualKeyCode:v, modifiers:rest.startsWith('Shift+') ? 8 : 0 }; await B.send('Input.dispatchKeyEvent', { type:'keyDown', ...o, ...(k === 'Enter' ? { text:'\r' } : k === ' ' ? { text:' ' } : {}) }, S); await B.send('Input.dispatchKeyEvent', { type:'keyUp', ...o }, S); }
            else if (c === 'type') await B.send('Input.insertText', { text:rest }, S);
            else if (c === 'js') console.log(`  ${tag} ${rest} → ` + JSON.stringify(await js(`${ROOT} return (${rest})`)));
            else if (c === 'burst'){ const t0 = Date.now(); for (let i = 0; i < +n[0]; i++){ const d = t0 + i * +n[1] - Date.now(); if (d > 0) await sleep(d); await shot(((Date.now() - t0) / 1000).toFixed(2) + '秒'); } }
            else say('✗', '知らない命令：' + raw);
          }
          await check('操作の後');
        } else {
          if (flag('alone')) await go('__alone.html'); else await js(`${ROOT} ST.querySelector('.replay')?.click()`);
          const t0 = Date.now(); for (const t of T){ const d = t0 + t * 1000 - Date.now(); if (d > 0) await sleep(d); await shot(((Date.now() - t0) / 1000).toFixed(2) + '秒'); }
          await check('');
          if (flag('alone')){ const order = []; for (let k = 0; k < 30; k++){ for (const type of ['keyDown', 'keyUp']) await B.send('Input.dispatchKeyEvent', { type, key:'Tab', code:'Tab', windowsVirtualKeyCode:9 }, S); await sleep(40); const f = await js(`const e=document.activeElement; if(!e||e===document.body) return null; const i=(window.__n||(window.__n=new Map())); if(i.has(e)) return 'end'; i.set(e,1); const near=[e,e.parentElement,e.nextElementSibling].filter(Boolean).some((z)=>{const k=getComputedStyle(z);return (k.outlineStyle!=='none'&&parseFloat(k.outlineWidth)>=2)||k.boxShadow!=='none'}); return [(e.getAttribute('aria-label')||(e.labels&&e.labels[0]&&e.labels[0].textContent)||e.textContent||e.value||e.tagName).trim().replace(/\\s+/g,' ').slice(0,18),near]`); if (!f || f === 'end') break; order.push(f[0]); if (!f[1]) say('△', `${tag}キーボードの枠が見えない：${f[0]}`); } if (order.length) console.log(`  Tab の順番 ${tag}${order.join(' → ')}`); }
        }
        rows.push({ n:`${it.n}　${w}px`, shots }); await js(`${ROOT} document.activeElement&&document.activeElement.blur()`).catch(() => 0); P = [2, 2]; held = false; await mouse('mouseMoved');
      }
      const cell = opt('cell') ? +opt('cell') : flag('alone') && !small ? 520 : 310, per = +opt('per', 3), key = opt('file') || `${tab}${only ? '-' + only.replace(/[\\/:*?"<>|\s]/g, '') : ''}${flag('alone') ? '-alone' : ''}${DO ? '-do' : ''}${flag('dark') ? '-dark' : ''}${flag('reduce') ? '-reduce' : ''}`;
      if (!flag('noshot')) for (let i = 0; i < rows.length; i += per){
        const html = `<!DOCTYPE html><body style="margin:0;background:#fff;font:700 15px sans-serif;color:#111;width:1600px">` + rows.slice(i, i + per).map((c) => `<div style="padding:8px 10px${rows.every((z) => z.shots.length < 3) ? `;display:inline-block;vertical-align:top;width:${(cell + 10) * c.shots.length + 20}px` : ''}"><div>${c.n}</div><div style="display:grid;grid-template-columns:repeat(auto-fill,${cell}px);gap:10px;align-items:start">${c.shots.map(([t, d]) => `<div><div style="font:400 13px sans-serif;margin:2px 0">${t}</div><img style="width:100%;display:block;outline:1px solid #999" src="data:image/jpeg;base64,${d}"></div>`).join('')}</div></div>`).join('') + '</body>', file = path.join(OUT, `${key}-${w}${rows.length > per ? '-' + (i / per + 1) : ''}.jpg`);
        await B.send('Emulation.setDeviceMetricsOverride', { width:1600, height:900, deviceScaleFactor:1, mobile:false }, S); await go('__blank'); const { frameTree } = await B.send('Page.getFrameTree', {}, S); await B.send('Page.setDocumentContent', { frameId:frameTree.frame.id, html }, S); await sleep(400);
        const hh = await js('return Math.ceil(document.body.getBoundingClientRect().height)'); fs.writeFileSync(file, Buffer.from((await B.send('Page.captureScreenshot', { format:'jpeg', quality:84, captureBeyondViewport:true, clip:{ x:0, y:0, width:1600, height:Math.max(hh, 50), scale:1 } }, S)).data, 'base64')); console.log('写真: ' + file.replace(/\\/g, '/'));
      }
      if (!rows.length) say('✗', `幅 ${w}px：当てはまる項目が無い（--only は題の一部を1つだけ書く）`); console.log(`幅 ${w}px：${rows.length} 項目`);
    }
  }catch(e){ console.error(e); bad++; }
  console.log(`✗ ${bad} 件・△ ${warn} 件`); srv.close(); await B.close(); process.exit(bad ? 1 : 0);
})();

#!/usr/bin/env node
/* 「実務のUI」（data/mx-use-core.js の US.item）を、写真に撮って点検する道具。
   node use.js <作業フォルダ> <ページ.html> <タブid> --out <フォルダ> [--only 名前の一部] [--w 1000,320] [--state 番号,番号] [--dark] [--reduce] [--noshot]
     … 全部の状態を1枚に並べて撮り、点検する（エラー・はみ出し・切れた字・押す所の大きさ・名前の無いボタン・文字の濃さ・小さい字・id の重なり）
   … --state 2 --seq 0,.1,.2,.4,.8   その状態を押した直後の動きを、時刻ごとに撮る（本物の時間で撮るので、±0.03秒ずれる）
   … --alone    コピーされるコードを1つのHTMLファイルとして開き、エラー・はみ出し・Tab キーの順番・キーボードの枠を確かめて撮る
   ✗ は必ず直す。△ は写真を見て、理由があればよい。最後に「✗ 0 件」になることを確かめる。ブラウザは tools/headless.js（PC全体で同時に3つまで）を通る */
const fs = require('fs'), path = require('path'), http = require('http');
const A = process.argv.slice(2), root = path.resolve(A[0]), page = A[1], tab = A[2], opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; }, flag = (k) => A.includes('--' + k);
if (!page || !tab){ console.error('例: node use.js . motion-machines.html use --out 写真'); process.exit(1); }
const { open, sleep } = require(path.join(root, 'tools/headless.js')), OUT = path.resolve(opt('out', '.')); fs.mkdirSync(OUT, { recursive:true });
const W = opt('w', flag('alone') ? '1000,360' : '1000,320').split(',').map(Number), only = opt('only', ''), pick = opt('state') ? opt('state').split(',').map(Number) : null, seq = opt('seq') ? opt('seq').split(',').map(Number) : null;
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.webmanifest':'application/json' };

/* ページの中で動かす点検。返り値は [重さ, 文] の並び */
const TEST = `(R, small) => {
  const out = [], push = (k, s) => { if (!out.some((x) => x[1] === s)) out.push([k, s]); }, box = R.getBoundingClientRect();
  const label = (e) => (e.getAttribute('aria-label') || e.textContent || e.value || e.tagName).trim().replace(/\\s+/g, ' ').slice(0, 24) || e.className || e.tagName;
  const vis = (e) => { if (e.closest('[hidden],[aria-hidden=true],[inert]')) return false; const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (r.width < 2 || r.height < 2 || c.visibility === 'hidden') return false; for (let p = e; p && p !== R.parentElement; p = p.parentElement) if (+getComputedStyle(p).opacity < .1 || getComputedStyle(p).display === 'none') return false; return true; };
  const cut = (e) => { for (let p = e.parentElement; p && p !== R; p = p.parentElement){ const c = getComputedStyle(p); if (/auto|scroll|hidden|clip/.test(c.overflowX + c.overflowY)) return p; } return null; };
  const cx = document.createElement('canvas').getContext('2d', { willReadFrequently:true }), rgb = (s) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = s; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), lum = (c) => { const f = c.slice(0, 3).map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const all = [...R.querySelectorAll('*')].filter((e) => !(e instanceof SVGElement) || e.tagName === 'text'), ids = {};
  if (document.documentElement.scrollWidth > innerWidth + 1) push('✗', 'ページが横にはみ出す +' + (document.documentElement.scrollWidth - innerWidth) + 'px');
  for (const e of all){
    if (e.id){ if (ids[e.id]) push('✗', 'id が2つある：' + e.id); ids[e.id] = 1; }
    if (!vis(e)) continue;
    const r = e.getBoundingClientRect(), c = getComputedStyle(e), own = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
    if ((r.right > box.right + 1 || r.left < box.left - 1) && !cut(e)) push('✗', '横にはみ出す：' + label(e));
    if (own && !/^(SELECT|OPTION|TEXTAREA|SCRIPT|STYLE)$/.test(e.tagName)){
      if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth && /hidden|clip/.test(c.overflowX)) push(c.textOverflow === 'ellipsis' ? '△' : '✗', '字が切れる：' + label(e));
      const px = parseFloat(c.fontSize); if (px < 12) push('✗', '字が小さい（' + px + 'px）：' + label(e));
      if (!e.closest(':disabled,[aria-disabled=true]')){
        let bg = [255, 255, 255, 1], st = [], img = false; for (let p = e; p; p = p.parentElement){ const k = getComputedStyle(p); if (k.backgroundImage !== 'none') img = true; const b = rgb(k.backgroundColor); if (b[3] > 0) st.push(b); if (b[3] === 1 || img) break; if (p === R) break; }
        for (const b of st.reverse()) bg = over(b, bg);
        const fg = over(rgb(e.tagName === 'text' ? c.fill : c.color), bg), v = ratio(fg, bg), big = px >= 24 || (px >= 18.6 && +c.fontWeight >= 700);
        if (v < (big ? 3 : 4.5)) push(img || e.tagName === 'text' ? '△' : '✗', '文字がうすい（' + v.toFixed(1) + '：1）：' + label(e));
      }
    }
    if (e.matches('button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button],[role=slider],[role=switch],[role=tab],[role=option],[role=menuitem]')){
      const lab = e.labels && e.labels[0], q = lab ? [r, lab.getBoundingClientRect()].reduce((m, z) => ({ width:Math.max(m.width, z.width), height:Math.max(m.height, z.height) })) : r;
      if (q.height < 23.5 || q.width < 23.5) push('✗', '押す所が24pxより小さい（' + Math.round(q.width) + '×' + Math.round(q.height) + '）：' + label(e)); else if (small && (q.height < 43.5 || q.width < 43.5)) push('△', '押す所が44pxより小さい（' + Math.round(q.width) + '×' + Math.round(q.height) + '）：' + label(e));
      if (e.matches('button,[role=button],[role=tab]') && e.textContent.trim().length < 14){ const g = document.createRange(); let lines = 0; for (const n of [e, ...e.querySelectorAll('*')]) for (const k of n.childNodes) if (k.nodeType === 3 && k.data.trim()){ g.selectNodeContents(k); lines = Math.max(lines, new Set([...g.getClientRects()].map((z) => Math.round(z.top / 4))).size); } if (lines > 1) push('△', 'ボタンの字が折れる：' + label(e)); }
      const by = (e.getAttribute('aria-labelledby') || '').split(/\\s+/).map((i) => document.getElementById(i)?.textContent || '').join('');
      const name = e.getAttribute('aria-label') || by || (e.labels && [...e.labels].map((l) => l.textContent).join('')) || (/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) ? e.title : e.textContent) || e.title || [...e.querySelectorAll('[aria-label],title,img[alt]')].map((x) => x.getAttribute('aria-label') || x.getAttribute('alt') || x.textContent).join('');
      if (!String(name || '').trim()) push('✗', '名前が無い：<' + e.tagName.toLowerCase() + ' class="' + e.className + '">');
    }
  }
  return out;
}`;

(async () => {
  let alone = '';   // --alone で開く、コピーされるコード
  const srv = http.createServer((q, s) => { const u = new URL(q.url, 'http://x').pathname; if (u === '/__alone.html'){ s.writeHead(200, { 'Content-Type':'text/html;charset=utf-8', 'Cache-Control':'no-store' }); return s.end(alone); } const f = path.join(root, decodeURIComponent(u)); if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type':(MIME[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8', 'Cache-Control':'no-store' }); fs.createReadStream(f).pipe(s); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + srv.address().port + '/', B = await open({ limitMin:+opt('limit', 20) }), logs = []; let bad = 0, warn = 0; const frames = [];
  const say = (k, s) => { if (k === '✗') bad++; else warn++; console.log(k + ' ' + s); };
  try{
    const { targetId } = await B.send('Target.createTarget', { url:'about:blank' }), S = (await B.send('Target.attachToTarget', { targetId, flatten:true })).sessionId;
    B.on((m, p) => { if (m === 'Runtime.exceptionThrown') logs.push('例外 ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n').slice(0, 3).join(' | ')); if (m === 'Runtime.consoleAPICalled' && p.type === 'error') logs.push('console.error ' + p.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300)); if (m === 'Page.screencastFrame'){ frames.push([p.metadata.timestamp, p.data]); B.send('Page.screencastFrameAck', { sessionId:p.sessionId }, S).catch(() => 0); } });
    const js = async (e) => { const r = await B.send('Runtime.evaluate', { expression:`(async()=>{${e}})()`, awaitPromise:true, returnByValue:true }, S); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    const shot = async (r) => (await B.send('Page.captureScreenshot', { format:'jpeg', quality:84, captureBeyondViewport:true, clip:{ x:r.x, y:r.y, width:r.w, height:Math.min(r.h, 2400), scale:1 } }, S)).data;
    const go = async (u) => { await B.send('Page.navigate', { url:'about:blank' }, S); await sleep(100); await B.send('Page.navigate', { url:base + u }, S); await sleep(400); for (let i = 0; i < 100; i++){ if (await js('return document.readyState==="complete"').catch(() => 0)) break; await sleep(150); } await js('await document.fonts.ready').catch(() => 0); await sleep(300); };
    const montage = async (file, rows, cell) => {
      const html = `<body style="margin:0;background:#fff;font:700 15px sans-serif;color:#111;width:1600px">` + rows.map((c) => `<div style="padding:8px 10px"><div>${c.n}</div><div style="display:grid;grid-template-columns:repeat(auto-fill,${cell}px);gap:10px;align-items:start">${c.shots.map(([t, d, r]) => `<div><div style="font:400 13px sans-serif;margin:2px 0">${t}</div>${r ? `<div style="width:${cell}px;height:${Math.round(r.h * cell / r.w)}px;overflow:hidden;border:1px solid #999"><img style="width:${Math.round(r.vw * cell / r.w)}px;margin:-${Math.round(r.y * cell / r.w)}px 0 0 -${Math.round(r.x * cell / r.w)}px;display:block" src="data:image/jpeg;base64,${d}"></div>` : `<img style="width:100%;display:block;outline:1px solid #999" src="data:image/jpeg;base64,${d}">`}</div>`).join('')}</div></div>`).join('') + '</body>';
      await B.send('Emulation.setDeviceMetricsOverride', { width:1600, height:900, deviceScaleFactor:1, mobile:false }, S); await go('__blank'); const { frameTree } = await B.send('Page.getFrameTree', {}, S); await B.send('Page.setDocumentContent', { frameId:frameTree.frame.id, html }, S); await sleep(300);
      const hh = await js('return Math.ceil(document.body.getBoundingClientRect().height)'); fs.writeFileSync(file, Buffer.from((await B.send('Page.captureScreenshot', { format:'jpeg', quality:82, captureBeyondViewport:true, clip:{ x:0, y:0, width:1600, height:Math.max(hh, 50), scale:1 } }, S)).data, 'base64')); console.log('写真: ' + file);
    };
    await B.send('Page.enable', {}, S); await B.send('Runtime.enable', {}, S);
    await B.send('Emulation.setEmulatedMedia', { features:[{ name:'prefers-color-scheme', value:flag('dark') ? 'dark' : 'light' }, { name:'prefers-reduced-motion', value:flag('reduce') ? 'reduce' : 'no-preference' }] }, S);
    const FIND = `const L=[...document.querySelectorAll('.panel.on article')].map((a)=>({a,el:a.querySelector('.stage-inner')})).filter((x)=>x.el&&x.el.usItem);`;
    for (const w of W){
      const small = w < 600, size = () => B.send('Emulation.setDeviceMetricsOverride', { width:w, height:900, deviceScaleFactor:1, mobile:small }, S), tag = `${tab}-${only ? only.replace(/[\\/:*?"<>|\s]/g, '') + '-' : ''}${w}${flag('dark') ? '-dark' : ''}${flag('reduce') ? '-reduce' : ''}`;
      await size(); await go(page + '#' + tab);
      const list = await js(`${FIND} return L.map((x,i)=>({i,n:x.el.usItem.name,states:(x.el.usItem.states||[{t:'ふつう'}]).map((s)=>s.t)}))`), rows = [];
      if (!list.length) say('✗', 'US.item の項目が見つからない（' + page + ' #' + tab + '）');
      for (const it of list){
        if (only && !it.n.includes(only)) continue;
        const here = `${FIND} const x=L[${it.i}],v=x.el.querySelector('.us-view'),R=v.firstElementChild;`, shots = [];
        if (flag('alone')){
          alone = await js(`${here} return US.file(x.el.usItem)`); await go('__alone.html'); const cls = await js(`return document.querySelector('body > div').className`);
          while (logs.length) say('✗', `${it.n}［コピーしたコード ${w}px］${logs.shift()}`);
          for (const [k, s] of await js(`return (${TEST})(document.querySelector('body > div'), ${small})`)) say(k, `${it.n}［コピーしたコード ${w}px］${s}`);
          const order = []; for (let k = 0; k < 40; k++){ for (const type of ['keyDown', 'keyUp']) await B.send('Input.dispatchKeyEvent', { type, key:'Tab', code:'Tab', windowsVirtualKeyCode:9 }, S); await sleep(30); const f = await js(`const e=document.activeElement; if(!e||e===document.body) return null; const i=(window.__n||(window.__n=new Map())); if(i.has(e)) return 'end'; i.set(e,1); const c=getComputedStyle(e), near=[e,e.parentElement,e.nextElementSibling].filter(Boolean).some((z)=>{const k=getComputedStyle(z);return (k.outlineStyle!=='none'&&parseFloat(k.outlineWidth)>=2)||k.boxShadow!=='none'}); return [(e.getAttribute('aria-label')||(e.labels&&e.labels[0]&&e.labels[0].textContent)||e.textContent||e.value||e.tagName).trim().replace(/\\s+/g,' ').slice(0,18),near]`); if (!f || f === 'end') break; order.push(f[0]); if (!f[1]) say('✗', `${it.n}［${w}px］キーボードの枠が見えない：${f[0]}`); }
          console.log(`  Tab の順番［${w}px］${it.n}：${order.join(' → ') || '（なし）'}`); await js('document.activeElement&&document.activeElement.blur()');
          const r = await js(`const r=document.querySelector('body > div').getBoundingClientRect(); return {x:r.x+scrollX,y:r.y+scrollY,w:r.width,h:r.height}`); shots.push(['コピーしたコード（.' + cls + '）', await shot(r)]); rows.push({ n:it.n, shots }); await size(); await go(page + '#' + tab); continue;
        }
        for (let k = 0; k < it.states.length; k++){
          if (pick && !pick.includes(k)) continue;
          await js(`${here} x.a.scrollIntoView({block:'start',behavior:'instant'}); v.scrollIntoView({block:'center',behavior:'instant'})`); await sleep(120);
          if (seq){
            await js(`${here} x.el.usGo(0)`); await sleep(400); const r = await js(`${here} const r=v.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:Math.min(r.height,900-Math.max(0,r.y)),vw:innerWidth}`);
            frames.length = 0; await B.send('Page.startScreencast', { format:'jpeg', quality:80, everyNthFrame:1 }, S); await sleep(150); const t0 = await js(`${here} x.el.usGo(${k}); return Date.now()/1000`); await sleep(Math.max(...seq) * 1000 + 200); await B.send('Page.stopScreencast', {}, S);
            for (const t of seq){ const f = [...frames].reverse().find((z) => z[0] <= t0 + t + .008) || frames[0]; if (f) shots.push([`${it.states[k]} ${t}秒`, f[1], r]); }
            while (logs.length) say('✗', `${it.n}［${it.states[k]} ${w}px］${logs.shift()}`); continue;
          }
          await js(`${here} x.el.usGo(${k}); for(let n=0;n<300&&v.dataset.ready!==${JSON.stringify(String(k))};n++) await new Promise((r)=>setTimeout(r,50)); if(v.dataset.ready!==${JSON.stringify(String(k))}) console.error('状態が15秒たっても終わらない');`); await sleep(+opt('after', 450));
          for (const [m, s] of await js(`${FIND} return (${TEST})(L[${it.i}].el.querySelector('.us-view').firstElementChild, ${small})`)) say(m, `${it.n}［${it.states[k]} ${w}px］${s}`);
          while (logs.length) say('✗', `${it.n}［${it.states[k]} ${w}px］${logs.shift()}`);
          if (!flag('noshot')){ const r = await js(`${here} const r=v.getBoundingClientRect(); return {x:r.x+scrollX,y:r.y+scrollY,w:r.width,h:r.height}`); shots.push([`${k} ${it.states[k]}`, await shot(r)]); }
        }
        rows.push({ n:it.n, shots });
      }
      if (!flag('noshot')){ const per = seq || only || flag('alone') ? 4 : 2; for (let i = 0; i < rows.length; i += per) await montage(path.join(OUT, `${tag}${flag('alone') ? '-alone' : seq ? '-seq' : ''}-${i / per + 1}.jpg`), rows.slice(i, i + per), small ? 300 : seq ? 385 : 780); }
      console.log(`幅 ${w}px：${rows.length} 項目`);
    }
  }catch(e){ console.error(e); bad++; }
  console.log(`✗ ${bad} 件・△ ${warn} 件`); srv.close(); await B.close(); process.exit(bad ? 1 : 0);
})();

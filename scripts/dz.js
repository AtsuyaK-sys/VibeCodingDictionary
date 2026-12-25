#!/usr/bin/env node
/* 1冊ずつのデザインの検証。全部のタブを開いて、点検（はみ出し・見本の切れ・文字の濃さ・エラー）し、4タブずつ1枚にまとめた写真を作る。
   node dz.js <作業フォルダ> <辞典 辞典 …> --out <フォルダ> [--w 1280,375] [--dark] [--noshot] [--tabs id,id] [--max 1タブの写真の高さ(既定2600)] [--scale .5] */
const fs = require('fs'), path = require('path'), http = require('http');
const A = process.argv.slice(2), root = path.resolve(A[0]), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; }, flag = (k) => A.includes('--' + k);
const names = []; for (let i = 1; i < A.length && !A[i].startsWith('--'); i++) names.push(A[i].replace(/\.html$/, ''));
const { open, sleep } = require(path.join(root, 'tools/headless.js')), OUT = path.resolve(opt('out', '.')); fs.mkdirSync(OUT, { recursive:true });
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.webmanifest':'application/json' };
const SHOTS = new Map();
const PROBE = `(() => {
  const out = [], W = innerWidth, seen = new Set(), add = (k, t) => { const m = k + ' ' + t; if (!seen.has(m)){ seen.add(m); out.push(m); } };
  const name = (e) => { const it = e.closest('.item'); const n = it && it.querySelector('.name, h4, h3'); return (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\\s+/).slice(0, 2).join('.') : e.tagName.toLowerCase()) + (n ? '〔' + n.textContent.trim().slice(0, 24) + '〕' : ''); };
  if (document.documentElement.scrollWidth > W) add('✗はみ出し', '+' + (document.documentElement.scrollWidth - W) + 'px');
  const P = (c) => { const m = c.match(/[\\d.]+/g); return m ? m.map(Number) : [0,0,0,0]; };
  const lum = (c) => { const v = c.slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const mixc = (a, b, t) => [0, 1, 2].map(i => a[i] * t + b[i] * (1 - t));
  const root = document.querySelector('.panel.on') || document.querySelector('main');
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden'; };
  const scope = [document.querySelector('.topbar'), document.querySelector('.hero'), document.querySelector('.guide'), document.querySelector('nav.tabs'), root, document.querySelector('.related'), document.querySelector('.foot')].filter(Boolean);
  let n = 0;
  scope.forEach(S => { S.querySelectorAll('*').forEach(e => {
    if (!vis(e) || e.closest('svg, canvas, iframe')) return;
    const shut = e.closest('details:not([open])'); if (shut && e !== shut && !e.closest('summary')) return;   // 閉じた折りたたみの中は、見えていない
    const cs = getComputedStyle(e), r = e.getBoundingClientRect();
    if (r.right > W + 1 && r.left < W && S === root){ let p = e.parentElement, clip = false; while (p && p !== document.body){ const o = getComputedStyle(p); if (/(auto|scroll|hidden|clip)/.test(o.overflowX)){ clip = true; break; } p = p.parentElement; } if (!clip) add('✗右へ出る', name(e)); }
    const own = [...e.childNodes].filter(x => x.nodeType === 3 && x.data.trim()).map(x => x.data.trim()).join('');
    if (!own) return;
    n++;
    const st = e.closest('.stage-inner');
    if (st){ const q = st.getBoundingClientRect(); const oy = Math.max(r.bottom - q.bottom, q.top - r.top), ox = Math.max(r.right - q.right, q.left - r.left); let p = e.parentElement, sc = false; while (p && p !== st){ if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(p).overflow)){ sc = true; break; } p = p.parentElement; } if (!sc && (oy > 3 || ox > 3) && oy < r.height + 200 && !/absolute|fixed/.test(cs.position)) add('△見本の中で切れる', name(e) + '「' + own.slice(0, 14) + '」' + Math.round(Math.max(oy, ox)) + 'px'); }
    if (/(hidden|clip)/.test(cs.overflow) && (e.scrollWidth > e.clientWidth + 2) && cs.textOverflow !== 'ellipsis' && e.clientWidth > 0) add('△字が切れる', name(e) + '「' + own.slice(0, 14) + '」');
    if (parseFloat(cs.fontSize) < 10.5) add('△字が小さい', name(e) + ' ' + cs.fontSize);
    // 文字の濃さ（背景が絵やグラデーションの所は測らない）
    let p = e, bg = null, layers = [], skip = parseFloat(cs.opacity) < .99; while (p){ const c = getComputedStyle(p); if (c.backgroundImage !== 'none' || c.mixBlendMode !== 'normal' || c.backdropFilter !== 'none' && c.backdropFilter){ skip = true; break; } if (p !== e && parseFloat(c.opacity) < .99){ skip = true; break; } const b = P(c.backgroundColor), al = b.length > 3 ? b[3] : 1; if (/color\\(|oklch|lab/.test(c.backgroundColor)){ const k = P(c.backgroundColor.replace(/^[^(]+\\(\\w*/, '(')); layers.push([k.slice(0, 3).map(x => x * 255), k.length > 3 ? k[3] : 1]); if ((k.length > 3 ? k[3] : 1) >= .99) break; } else if (al > 0){ layers.push([b, al]); if (al >= .99) break; } if (/absolute|fixed/.test(c.position) && p !== e && al === 0){ skip = true; break; } p = p.parentElement; }
    if (skip || cs.webkitBackgroundClip === 'text' || cs.backgroundClip === 'text' || /absolute/.test(cs.position)) return;
    let base = [255, 255, 255]; layers.reverse().forEach(([c, a]) => { base = mixc(c, base, a); });
    const fg0 = /color\\(/.test(cs.color) ? P(cs.color.replace(/^[^(]+\\(\\w*/, '(')).map((x, i) => i < 3 ? x * 255 : x) : P(cs.color), fg = mixc(fg0, base, fg0.length > 3 ? fg0[3] : 1), a = lum(fg), b = lum(base), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), big = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.6 && +cs.fontWeight >= 700);
    if (k < (big ? 3 : 4.5) && !e.closest('[disabled], [aria-disabled=true]')) add('△文字が薄い' + k.toFixed(1), name(e) + '「' + own.slice(0, 14) + '」');
  }); });
  return { n, out };
})()`;
(async () => {
  const srv = http.createServer((q, s) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (SHOTS.has(u)){ s.writeHead(200, { 'Content-Type':'image/jpeg' }); return s.end(SHOTS.get(u)); } if (u === '/__blank'){ s.writeHead(200, { 'Content-Type':'text/html' }); return s.end('<!doctype html><body>'); } const f = path.join(root, u); if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type':(MIME[path.extname(f)] || 'application/octet-stream') + ';charset=utf-8' }); fs.createReadStream(f).pipe(s); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + srv.address().port + '/', B = await open({ limitMin:+opt('limit', 15) }), logs = []; let S, total = 0;
  try{
    B.on((m, p) => { if (m === 'Runtime.exceptionThrown') logs.push('例外: ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n').slice(0, 2).join(' | ')); });
    const { targetId } = await B.send('Target.createTarget', { url:'about:blank' }); S = (await B.send('Target.attachToTarget', { targetId, flatten:true })).sessionId;
    const js = async (e) => { const r = await B.send('Runtime.evaluate', { expression:e, awaitPromise:true, returnByValue:true }, S); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    await B.send('Page.enable', {}, S); await B.send('Runtime.enable', {}, S);
    await B.send('Emulation.setEmulatedMedia', { features:[{ name:'prefers-color-scheme', value:flag('dark') ? 'dark' : 'light' }] }, S);
    const MAX = +opt('max', 2600), SC = +opt('scale', .5);
    for (const nm of names) for (const w of opt('w', '1280,375').split(',').map(Number)){
      const h = w < 600 ? 812 : 900; await B.send('Emulation.setDeviceMetricsOverride', { width:w, height:h, deviceScaleFactor:1, mobile:w < 600 }, S);
      await B.send('Page.navigate', { url:base + nm + '.html' }, S); await sleep(400);
      for (let i = 0; i < 60; i++){ if (await js('document.readyState==="complete" && !!document.querySelector("nav.tabs, main")').catch(() => 0)) break; await sleep(150); }
      await js('document.fonts.ready.then(() => 1)').catch(() => 0); await sleep(400);
      let tabs = await js('[...document.querySelectorAll("nav.tabs [role=tab]")].map((t, i) => [i, t.textContent.trim()])'); if (!tabs.length) tabs = [[-1, 'ページ']];
      const only = opt('tabs'); if (only) tabs = tabs.filter(t => only.split(',').includes(String(t[0])));
      const shots = [];
      for (const [i, t] of tabs){
        if (i >= 0) await js(`document.querySelectorAll("nav.tabs [role=tab]")[${i}].click(); scrollTo(0, 0); 1`);
        await sleep(flag('noshot') ? 260 : 600);
        const r = await js(PROBE); r.out.forEach(x => { total++; console.log(`${nm} ${w}${flag('dark') ? '暗' : ''} [${i} ${t}] ${x}`); });
        while (logs.length){ total++; console.log(`${nm} ${w} [${i} ${t}] ✗${logs.shift()}`); }
        if (!flag('noshot')){
          const y = await js(i > 0 ? 'Math.max(0, Math.round((document.querySelector(".panel.on")||document.querySelector("main")).getBoundingClientRect().top + scrollY - 20))' : '0'), H = Math.min(MAX, await js('document.documentElement.scrollHeight') - y);
          const c = await B.send('Page.captureScreenshot', { format:'jpeg', quality:82, captureBeyondViewport:true, clip:{ x:0, y, width:w, height:H, scale:w < 600 ? Math.min(1, SC * 1.7) : SC } }, S);
          const k = `/__shot/${nm}-${w}-${i}.jpg`; SHOTS.set(k, Buffer.from(c.data, 'base64')); shots.push([k, i + ' ' + t]);
        }
      }
      if (shots.length){
        const per = w < 600 ? 5 : w < 900 ? 4 : 3, cw = Math.round(w * (w < 600 ? Math.min(1, SC * 1.7) : SC));
        for (let a = 0, pg = 1; a < shots.length; a += per, pg++){
          const g = shots.slice(a, a + per), W2 = (cw + 16) * g.length + 16;
          await B.send('Emulation.setDeviceMetricsOverride', { width:W2, height:800, deviceScaleFactor:1, mobile:false }, S); await B.send('Page.navigate', { url:base + '__blank' }, S); await sleep(150);
          await js(`document.body.style.cssText='margin:0;padding:16px;background:#888;display:flex;gap:16px;align-items:flex-start;font:700 15px sans-serif;color:#fff'; Promise.all(${JSON.stringify(g)}.map(([u, t]) => new Promise(ok => { const d = document.createElement('div'); d.style.cssText='width:${cw}px;flex:none'; d.textContent = t; const im = new Image(); im.style.cssText='display:block;width:100%;margin-top:6px'; im.onload = im.onerror = ok; im.src = u; d.append(im); document.body.append(d); }))).then(() => 1)`);
          const H = await js('document.body.scrollHeight'), c = await B.send('Page.captureScreenshot', { format:'jpeg', quality:80, captureBeyondViewport:true, clip:{ x:0, y:0, width:W2, height:H, scale:1 } }, S);
          const f = path.join(OUT, `${nm}-${w}${flag('dark') ? '-dark' : ''}-${pg}.jpg`); fs.writeFileSync(f, Buffer.from(c.data, 'base64')); console.log('写真', f);
        }
        SHOTS.clear();
      }
    }
    console.log(`おわり：${names.length}冊、気になる所 ${total} 件`);
  }catch(e){ console.error(e); process.exitCode = 1; } srv.close(); await B.close(); process.exit(process.exitCode || 0);
})();

// 使い方: node names.js <repo> <page.html...>  ページごとに、タブ→項目名（英語名）を書き出す
const [,, W, ...ps] = process.argv; const { loadPage, strip } = require(W + '/tools/build-search-index.js');
ps.forEach(p => { const { cfg } = loadPage(p); if(!cfg){console.log('# '+p+' (no cfg)');return;} let t=0; const L=[];
 (cfg.tabs||[]).forEach(tb=>{ let n=0; const o=[]; (tb.sections||[]).forEach(s=>{ const it=(s.items||[]).map(i=>strip(i.name)); if(s.table&&s.table.rows) s.table.rows.forEach(r=>Array.isArray(r)&&it.push('〔'+strip(r[0])+'〕')); n+=it.length; if(it.length) o.push('  ・'+strip(s.title||'')+'：'+it.join('／')); }); t+=n; L.push(' ['+tb.id+'] '+strip(tb.label)+' '+n+'\n'+o.join('\n')); });
 console.log('# '+p+' '+t+'\n'+L.join('\n')); });

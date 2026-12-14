/* ブラウザ拡張辞典 — 判定と計算のしくみ（画面に依存しない。node でも試せる）
   EXC.match     … マッチパターン（どのページで動かすか）と URL の判定
   EXC.PERMS     … よく使う権限と、入れるときの警告のおおよその意味
   EXC.review    … 選んだ権限から、警告の強さと、減らし方を出す
   EXC.manifest  … 選んだ部品から manifest.json の見本を作る
   EXC.Worker    … Manifest V3 の service worker が止まる・起きるようすの見本 */
(function(root){
const EXC = {};

/* ---------- マッチパターン ---------- */
EXC.parsePattern = function(p){
  p = String(p).trim();
  if (p === '<all_urls>') return { all:true };
  const m = p.match(/^(\*|https?|file):\/\/([^/]*)(\/.*)?$/);
  if (!m) return { error:'「スキーム://ホスト/パス」の形になっていません（例：https://example.com/*）' };
  const [, scheme, host, path] = m;
  if (!path) return { error:'パスがありません。最後に「/*」などを付けます' };
  if (scheme === 'file' && host) return { error:'file のときは file:///… のようにホストを空にします' };
  if (scheme !== 'file' && !host) return { error:'ホストがありません' };
  if (host !== '*' && host.indexOf('*') > 0) return { error:'ホストの「*」は先頭（*.example.com）にしか置けません' };
  if (host.startsWith('*') && host !== '*' && !host.startsWith('*.')) return { error:'ホストの「*」の後には「.」が要ります（*.example.com）' };
  return { scheme, host, path };
};
const glob = (pat, s) => new RegExp('^' + pat.split('*').map(x => x.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$').test(s);
EXC.match = function(pattern, url){
  const p = EXC.parsePattern(pattern);
  if (p.error) return { ok:false, error:p.error };
  let u; try { u = new URL(url); } catch (e){ return { ok:false, error:'URL の形になっていません' }; }
  const scheme = u.protocol.replace(':', '');
  if (p.all) return ['http', 'https', 'file'].includes(scheme) ? { ok:true, why:'<all_urls> は、http・https・file のすべての URL に合います' } : { ok:false, why:`${scheme}: の URL には合いません` };
  if (p.scheme === '*' ? !['http', 'https'].includes(scheme) : p.scheme !== scheme) return { ok:false, why:p.scheme === '*' ? 'スキームの「*」は http と https だけに合います' : `スキームが ${p.scheme} ではありません` };
  if (p.scheme !== 'file'){
    const h = u.hostname;
    if (p.host === '*'){ /* どのホストでも */ }
    else if (p.host.startsWith('*.')){ const base = p.host.slice(2); if (h !== base && !h.endsWith('.' + base)) return { ok:false, why:`${base} でも、そのサブドメインでもありません` }; }
    else if (h !== p.host) return { ok:false, why:`ホストが ${p.host} ではありません（${h}）` };
  }
  const path = u.pathname + u.search;
  if (!glob(p.path, path)) return { ok:false, why:`パス「${path}」が「${p.path}」に合いません` };
  return { ok:true, why:'スキーム・ホスト・パスがすべて合いました' };
};

/* ---------- 権限 ---------- */
// level：0 警告なし / 1 弱い / 2 中くらい / 3 強い（見るだけで、ほとんどのことが分かる）
EXC.PERMS = {
  activeTab:{ level:0, warn:null, note:'拡張のボタンなどを押したときだけ、そのタブに一時的に入れる' },
  storage:{ level:0, warn:null, note:'設定やデータを保存する' },
  scripting:{ level:0, warn:null, note:'スクリプトを差しこむ（どのサイトに入れるかは、ホストの権限か activeTab で決まる）' },
  contextMenus:{ level:0, warn:null, note:'右クリックのメニューに項目を足す' },
  alarms:{ level:0, warn:null, note:'決まった時刻やくり返しで処理を起こす' },
  sidePanel:{ level:0, warn:null, note:'ブラウザの横に、自分の画面を出す' },
  notifications:{ level:1, warn:'通知を表示する', note:'デスクトップの通知を出す' },
  tabs:{ level:2, warn:'閲覧の履歴（開いているタブの URL や題名）を読める', note:'全部のタブの URL と題名を読む。activeTab で足りることが多い' },
  bookmarks:{ level:2, warn:'ブックマークを読んで、変えられる', note:'ブックマークを読み書きする' },
  history:{ level:3, warn:'閲覧の履歴を読んで、変えられる', note:'過去に見たページを全部読める' },
  'https://example.com/*':{ level:2, warn:'example.com のデータを読んで、変えられる', note:'決まったサイトにだけ入れる' },
  '<all_urls>':{ level:3, warn:'すべてのサイトのデータを読んで、変えられる', note:'どのサイトでも中身を読み書きできる。一番強い' },
};
EXC.review = function(list){
  const ps = list.map(n => Object.assign({ name:n }, EXC.PERMS[n] || { level:1, warn:'（不明な権限）' }));
  const max = ps.reduce((a, p) => Math.max(a, p.level), 0), warns = ps.filter(p => p.warn);
  const tips = [];
  if (list.includes('<all_urls>') && !list.includes('activeTab')) tips.push('押したときのタブだけで足りるなら、<all_urls> をやめて activeTab にします。警告が消えます。');
  if (list.includes('<all_urls>') && list.includes('https://example.com/*')) tips.push('<all_urls> があると、決まったサイトの権限は意味がなくなります。どちらかにします。');
  if (list.includes('tabs')) tips.push('今のタブの URL がほしいだけなら、tabs ではなく activeTab で読めます。');
  if (list.includes('history')) tips.push('履歴が本当に要るかを見直します。要るなら、使うときだけ求める「optional_permissions」にします。');
  return { max, warns, tips };
};

/* ---------- manifest.json ---------- */
EXC.manifest = function(o){
  const m = { manifest_version:3, name:o.name || 'My Extension', version:'1.0.0', description:o.desc || '' };
  const perms = new Set(), hosts = new Set();
  if (o.popup) m.action = { default_popup:'popup.html' };
  if (o.background) m.background = { service_worker:'background.js' };
  if (o.content){ m.content_scripts = [{ matches:[o.match || 'https://example.com/*'], js:['content.js'] }]; }
  if (o.menu){ perms.add('contextMenus'); if (!o.background) m.background = { service_worker:'background.js' }; }
  if (o.storage) perms.add('storage');
  if (o.panel){ perms.add('sidePanel'); m.side_panel = { default_path:'panel.html' }; }
  if (o.inject){ perms.add('activeTab'); perms.add('scripting'); if (!m.action) m.action = {}; }
  if (perms.size) m.permissions = [...perms];
  if (hosts.size) m.host_permissions = [...hosts];
  // 短い文字の並び（["a", "b"]）は1行にまとめて、読みやすくする
  return JSON.stringify(m, null, 2).replace(/\[\n\s+("[^"\n]*"(?:,\n\s+"[^"\n]*")*)\n\s+\]/g, (_, x) => '[' + x.split(/,\n\s+/).join(', ') + ']');
};

/* ---------- service worker ---------- */
EXC.IDLE = 30;
EXC.Worker = function(){ this.t = 0; this.alive = false; this.last = 0; this.mem = 0; this.store = 0; this.log = []; };
EXC.Worker.prototype.event = function(name){
  const woke = !this.alive;
  if (woke){ this.alive = true; this.mem = 0; this.log.push({ t:this.t, kind:'wake', text:'起動（変数は 0 から）' }); }
  this.mem++; this.store++; this.last = this.t;
  this.log.push({ t:this.t, kind:'event', text:name });
  return woke;
};
EXC.Worker.prototype.wait = function(sec){
  const end = this.t + sec;
  if (this.alive && end - this.last >= EXC.IDLE){ this.alive = false; this.log.push({ t:this.last + EXC.IDLE, kind:'stop', text:`${EXC.IDLE} 秒なにもないので停止` }); }
  this.t = end;
};

root.EXC = EXC;
if (typeof module !== 'undefined') module.exports = EXC;
})(typeof window !== 'undefined' ? window : globalThis);

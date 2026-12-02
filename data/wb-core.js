/* Webのしくみ辞典 — 判定のしくみ（Cookie・CORS・キャッシュ・オリジン・見本サーバー・速さの見積もり） */
(function(){
// 「持ち主が違う」区切りの例（本物の一覧は Public Suffix List）
const SUFFIX = ['co.jp', 'ne.jp', 'or.jp', 'ac.jp', 'go.jp', 'co.uk', 'github.io', 'vercel.app', 'netlify.app', 'pages.dev', 'web.app'];
function siteHost(host){ if (/^[\d.]+$/.test(host) || host === 'localhost') return host; const p = host.split('.'); if (p.length < 2) return host; const two = p.slice(-2).join('.'); return SUFFIX.includes(two) ? p.slice(-3).join('.') : two; }
const PORT = { 'http:':'80', 'https:':'443' };
function compare(a, b){ const x = new URL(a), y = new URL(b); const port = (u) => u.port || PORT[u.protocol] || '';
  const r = { scheme:x.protocol === y.protocol, host:x.hostname === y.hostname, port:port(x) === port(y) };
  r.origin = r.scheme && r.host && r.port; r.site = r.scheme && siteHost(x.hostname) === siteHost(y.hostname); r.sa = siteHost(x.hostname); r.sb = siteHost(y.hostname); return r; }

// Cookie を送るか。c:{domain,path,secure,samesite:'Strict|Lax|None|'}, host:設定したホスト。q:{url, from:'same'|'typed'|'link'|'post'|'embed'}
function cookie(c, host, q){ const u = new URL(q.url); const no = (why) => ({ send:false, why });
  if (c.samesite === 'None' && !c.secure) return no('<code>SameSite=None</code> なのに <code>Secure</code> がないため、<b>そもそも保存されません</b>');
  const h = u.hostname; if (c.domain){ if (h !== c.domain && !h.endsWith('.' + c.domain)) return no('<code>Domain</code> の範囲の外です'); } else if (h !== host) return no('<code>Domain</code> がないので、設定した <b>' + host + '</b> だけに送られます');
  const p = c.path || '/'; if (!(u.pathname === p || u.pathname.startsWith(p.endsWith('/') ? p : p + '/'))) return no('<code>Path=' + p + '</code> の外です');
  if (c.secure && u.protocol !== 'https:') return no('<code>Secure</code> は https のときだけ送られます');
  const ss = c.samesite || 'Lax'; const def = c.samesite ? '' : '（指定がないので <code>Lax</code> とみなす場合）';
  if (q.from === 'link' || q.from === 'post' || q.from === 'embed'){
    if (ss === 'Strict') return no('別サイトからの移動・通信では送られません（<code>Strict</code>）');
    if (ss === 'Lax' && q.from === 'post') return no('別サイトからの POST では送られません（<code>Lax</code>）' + def);
    if (ss === 'Lax' && q.from === 'embed') return no('別サイトの中の通信・埋め込みでは送られません（<code>Lax</code>）' + def);
    if (q.from === 'embed') return { send:true, maybe:true, why:'<code>None</code> なので対象ですが、<b>ブラウザがサードパーティ Cookie を止めていれば送られません</b>' };
    return { send:true, why:ss === 'Lax' ? 'リンクでの移動（GET）は <code>Lax</code> でも送られます' + def : '<code>None</code> は別サイトからでも送られます' };
  }
  return { send:true, why:'条件をすべて満たしています' };
}

// CORS。r:{origin, method, json, auth, cred}, s:{origin:''|'*'|'https://…', methods:[], headers:[], cred}
function cors(r, s){ const steps = []; const simpleM = ['GET', 'HEAD', 'POST'].includes(r.method); const need = []; if (!simpleM) need.push(r.method + ' メソッド'); if (r.json) need.push('Content-Type: application/json'); if (r.auth) need.push('Authorization ヘッダー');
  const pre = need.length > 0; const okO = s.origin === r.origin || (s.origin === '*' && !r.cred);
  const bad = (t) => { steps.push([false, t]); return { ok:false, pre, need, steps, reached:!pre }; };
  if (pre){ steps.push([null, '事前確認（<code>OPTIONS</code>）を送る。理由：' + need.join('、')]);
    if (!s.origin) return bad('<code>Access-Control-Allow-Origin</code> がないので、ブラウザが止める。本番のリクエストは<b>送られない</b>');
    if (!okO) return bad(s.origin === '*' ? 'Cookie を付けるときは <code>*</code> が使えない。本番のリクエストは<b>送られない</b>' : '許可されているのは <code>' + s.origin + '</code> だけ。本番のリクエストは<b>送られない</b>');
    if (r.cred && !s.cred) return bad('<code>Access-Control-Allow-Credentials: true</code> がない。本番のリクエストは<b>送られない</b>');
    if (!simpleM && !s.methods.includes(r.method)) return bad('<code>Access-Control-Allow-Methods</code> に ' + r.method + ' がない。本番のリクエストは<b>送られない</b>');
    if (r.json && !s.headers.includes('Content-Type')) return bad('<code>Access-Control-Allow-Headers</code> に Content-Type がない。本番のリクエストは<b>送られない</b>');
    if (r.auth && !s.headers.includes('Authorization')) return bad('<code>Access-Control-Allow-Headers</code> に Authorization がない。本番のリクエストは<b>送られない</b>');
    steps.push([true, '事前確認に合格']); }
  steps.push([null, '本番の <code>' + r.method + '</code> を送る' + (r.cred ? '（Cookie 付き）' : '') + '。サーバーは<b>処理する</b>']);
  if (!s.origin) return bad('返事に <code>Access-Control-Allow-Origin</code> がない。<b>処理は済んでいるが</b>、JavaScript は返事を読めない');
  if (!okO) return bad((s.origin === '*' ? 'Cookie を付けたときは <code>*</code> が使えない' : '許可されているのは <code>' + s.origin + '</code> だけ') + '。<b>処理は済んでいるが</b>、JavaScript は返事を読めない');
  if (r.cred && !s.cred) return bad('<code>Access-Control-Allow-Credentials: true</code> がない。<b>処理は済んでいるが</b>、JavaScript は返事を読めない');
  steps.push([true, 'JavaScript が返事を読める']); return { ok:true, pre, need, steps, reached:true };
}

// キャッシュ。cc:Cache-Control の種類, t:前回もらってからの秒数, changedAt:サーバーの中身が変わった秒数
function cache(cc, t, changedAt = 100){ const changed = t >= changedAt; const ask = () => changed ? { code:200, net:'full', old:false, why:'中身が変わっていたので、新しいものを全部もらう' } : { code:304, net:'small', old:false, why:'変わっていないので <code>304 Not Modified</code>（中身は送られない）' };
  if (cc === 'no-store') return { code:200, net:'full', old:false, why:'保存しない設定なので、毎回ぜんぶもらう' };
  if (cc === 'no-cache') return Object.assign(ask(), { asked:true });
  const age = { 'max-age=60':60, 'max-age=60, stale-while-revalidate=120':60, 'max-age=31536000, immutable':31536000 }[cc];
  if (t < age) return { code:0, net:'none', old:changed, why:'期限内なので、<b>サーバーに聞かずに</b>手元のコピーを使う' + (changed ? '。でも中身は古い！' : '') };
  if (cc.includes('stale-while-revalidate') && t < age + 120) return { code:0, net:'back', old:changed, why:'期限切れだが猶予の間なので、まず手元のコピーを出し、<b>裏で</b>新しいものを取りに行く' };
  return Object.assign(ask(), { asked:true });
}

// 見本の API サーバー
function server(){ let todos = [{ id:1, title:'牛乳を買う', done:false }, { id:2, title:'本を返す', done:true }], next = 3;
  const TXT = { 200:'OK', 201:'Created', 204:'No Content', 400:'Bad Request', 401:'Unauthorized', 404:'Not Found', 405:'Method Not Allowed', 422:'Unprocessable Content' };
  const res = (code, body, headers = {}) => ({ code, text:TXT[code], headers:Object.assign(body === undefined ? {} : { 'Content-Type':'application/json; charset=utf-8' }, headers), body:body === undefined ? '' : JSON.stringify(body, null, 2) });
  return { get todos(){ return todos; }, send(method, path, body, auth){ const m = /^\/todos(?:\/(\d+))?$/.exec(path);
    if (path === '/me') return auth ? res(200, { name:'さくら' }) : res(401, { error:'ログインしてください' }, { 'WWW-Authenticate':'Bearer' });
    if (!m) return res(404, { error:'そのURLはありません' });
    const id = m[1] ? +m[1] : null, t = todos.find(x => x.id === id); let data = {};
    if (['POST', 'PUT', 'PATCH'].includes(method)){ try{ data = JSON.parse(body); }catch(e){ return res(400, { error:'JSON の形が正しくありません' }); } }
    if (id === null){ if (method === 'GET') return res(200, todos); if (method === 'POST'){ if (!data.title) return res(422, { error:'title は必須です' }); const n = { id:next++, title:String(data.title), done:false }; todos = [...todos, n]; return res(201, n, { Location:'/todos/' + n.id }); } return res(405, { error:'この URL では使えません' }, { Allow:'GET, POST' }); }
    if (method === 'POST') return res(405, { error:'この URL では使えません' }, { Allow:'GET, PUT, PATCH, DELETE' });
    if (!t) return res(404, { error:'その番号の項目はありません' });
    if (method === 'GET') return res(200, t);
    if (method === 'DELETE'){ todos = todos.filter(x => x !== t); return res(204); }
    if (method === 'PUT'){ if (!data.title) return res(422, { error:'title は必須です' }); Object.assign(t, { title:String(data.title), done:!!data.done }); return res(200, t); }
    if ('title' in data) t.title = String(data.title); if ('done' in data) t.done = !!data.done; return res(200, t); } };
}

// ページが出るまでの見積もり（しくみを見るための例）
function journey(o){ const rtt = o.cdn ? 10 : 60, L = []; let t = 0; const add = (n, ms, k) => { L.push({ n, s:t, ms, k }); t += ms; };
  add('DNS（名前→番号）', o.again ? 0 : 40, 'dns');
  if (o.again){ add('接続（使い回し）', 0, 'tcp'); } else if (o.h3) add('接続＋暗号化（HTTP/3）', rtt, 'tcp'); else { add('接続（TCP）', rtt, 'tcp'); add('暗号化の準備（TLS）', rtt, 'tls'); }
  add('リクエスト → 最初の返事', rtt + (o.cdn ? 5 : 120), 'ttfb'); add('HTML を受け取る', 20, 'dl'); add('CSS・JS・画像を受け取る', o.again ? 10 : rtt + 120, 'res'); add('画面に描く', 50, 'paint');
  return { list:L, total:t }; }

// HTTP の版ごとの読み込み（n個のファイル）。返り値は [開始, 長さ, 待ち] の並び
function load(ver, n, loss){ const R = 60, X = 5, out = []; if (ver === 1){ for (let i = 0; i < n; i++){ const b = Math.floor(i / 6); out.push({ s:b * (R + 6 * X), w:R + (i % 6 + 1) * X, stall:0 }); } if (loss) { const k = 0; out.forEach((x, i) => { if (i % 6 === k){ if (i === k) x.stall = 60; else x.s += 60; } }); } }
  else for (let i = 0; i < n; i++) out.push({ s:0, w:R + (i + 1) * X, stall:loss ? (ver === 2 ? (i >= 2 ? 60 : 0) : (i === 2 ? 60 : 0)) : 0 });
  return { list:out, total:Math.max(...out.map(x => x.s + x.w + x.stall)) }; }

// DNS の変更が行き渡るまで。frac:変更の時点で、保存期間のどこまで過ぎていたか
const seesNew = (ttl, frac, elapsed) => elapsed >= ttl * (1 - frac);

(typeof window !== 'undefined' ? window : globalThis).WBC = { compare, siteHost, cookie, cors, cache, server, journey, load, seesNew };
})();

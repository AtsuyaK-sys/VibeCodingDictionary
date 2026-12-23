#!/usr/bin/env node
/* 外部リンクのリンク切れを点検する（ネットが必要）。
   使い方:  node tools/check-links.js            … すべての外部 URL を確かめる（数分かかる）
            node tools/check-links.js 50         … 最初の 50 件だけ
   結果は画面に出し、docs/link-report.md にも書く。
   404・410・名前が引けない、などを「切れている」、403・429・時間切れは「確かめられなかった」に分ける
   （ロボットを拒むサイトもあるので、「確かめられなかった」は人がブラウザで開いて確かめる）。
   学内など、プロキシを通す所では:  NODE_USE_ENV_PROXY=1 HTTPS_PROXY=http://… node tools/check-links.js */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const files = fs.readdirSync(path.join(root, 'data')).filter(f => f.endsWith('.js')).map(f => 'data/' + f)
  .concat(fs.readdirSync(root).filter(f => f.endsWith('.html')), ['assets/dict.js', 'README.md']);
const where = new Map();
files.forEach(f => {
  const s = fs.readFileSync(path.join(root, f), 'utf8');
  for (const m of s.matchAll(/https?:\/\/[^\s"'`<>\]\\]+/g)){
    // 住所の中の ( ) は残す（例 …/Ratchet_(device)）。開くかっこの無い ) は、文や CSS の url() の終わりなので、そこで切る
    let u = m[0], n = 0; for (let i = 0; i < u.length; i++){ if (u[i] === '(') n++; else if (u[i] === ')' && --n < 0){ u = u.slice(0, i); break; } }
    u = u.replace(/[.,;:。、）]+$/, '');
    // 見本の中の架空の URL（.example・〇〇・ユーザー名など）と、読み込み先の入口（preconnect）は確かめない
    if (/\.example\b|example\.(com|org|net)|localhost|127\.0\.0\.1|192\.168\.|\$\{|…|atsuyak-sys\.github\.io|your-|xxx|<|\{|\*|\/you\/|\/user\/repo|1234567890|[^\x00-\x7f]/.test(u)) continue;
    if (/^https:\/\/fonts\.(googleapis|gstatic)\.com\/?$/.test(u)) continue;
    // SVG・XML の名前空間（xmlns）は、開くための URL ではない
    if (/^http:\/\/www\.w3\.org\/(2000\/svg|1999\/xlink|1999\/xhtml)(%22)?$/.test(u)) continue;
    // 読み込み先のフォルダ（中のファイルを読む）・POST で使う API の入口・見本の中の架空のサイトは、開いて確かめる物ではない
    if (/^https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/.+\/$|^https:\/\/graphql\.|^https:\/\/ntfy\.sh\/my-|^https:\/\/[ab]\.github\.io/.test(u)) continue;
    if (!where.has(u)) where.set(u, new Set());
    where.get(u).add(f);
  }
});
const urls = [...where.keys()].slice(0, Number(process.argv[2]) || Infinity);
console.log(`${urls.length} 件の外部 URL を確かめます…`);
const UA = 'Mozilla/5.0 (link check for VibeCodingDictionary)';
async function check(u){
  for (const method of ['HEAD', 'GET']){
    try{
      const r = await fetch(u, { method, redirect:'follow', signal:AbortSignal.timeout(12000), headers:{ 'User-Agent':UA } });
      // HEAD を受け付けない API やサイトは、HEAD に 404 や 403 を返すことがある。HEAD で失敗したら、GET で確かめ直す
      if (method === 'HEAD' && r.status >= 400) continue;
      return r.status;
    }catch(e){ if (method === 'GET') return e.cause && e.cause.code || e.name; }
  }
}
(async () => {
  const res = []; let i = 0;
  const worker = async () => { while (i < urls.length){ const u = urls[i++]; res.push([u, await check(u)]); } };
  await Promise.all(Array.from({ length:8 }, worker));
  // 名前が引けなかったものは、一時的な失敗のことがあるので、少し待って1件ずつ確かめ直す
  for (const r of res) if (r[1] === 'ENOTFOUND' || r[1] === 'TimeoutError'){ await new Promise(ok => setTimeout(ok, 300)); r[1] = await check(r[0]); }
  const broken = res.filter(([, s]) => s === 404 || s === 410 || s === 'ENOTFOUND');
  const unknown = res.filter((r) => !(typeof r[1] === 'number' && r[1] < 400) && !broken.includes(r));
  const line = ([u, s]) => `- ${s} ${u} （${[...where.get(u)].join('、')}）`;
  const md = `# 外部リンクの点検結果\n\n${new Date().toISOString().slice(0, 10)} に \`node tools/check-links.js\` で確かめた結果。${res.length} 件中、切れている ${broken.length} 件、確かめられなかった ${unknown.length} 件。\n\n## 切れている（404・410・名前が引けない）\n\n${broken.map(line).join('\n') || 'なし'}\n\n## 確かめられなかった（403・429・時間切れなど。ブラウザで開いて確かめる）\n\n${unknown.map(line).join('\n') || 'なし'}\n`;
  fs.mkdirSync(path.join(root, 'docs'), { recursive:true });
  fs.writeFileSync(path.join(root, 'docs/link-report.md'), md);
  console.log(md.split('\n').slice(0, 3).join('\n'));
  process.exit(broken.length ? 1 : 0);
})();

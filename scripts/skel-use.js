// 実務のUIのタブの読み込みを、5冊と実践例集のページ・一覧へ足す
const fs = require('fs'); const root = process.argv[2];
const K = { m:'motion-machines', c:'motion-creatures', s:'motion-signals', d:'motion-3d', u:'motion-design' };
const put = (f, fn) => { const p = root + '/' + f, a = fs.readFileSync(p, 'utf8'), b = fn(a); if (a === b) console.log('変わらない', f); fs.writeFileSync(p, b); };
for (const [k, n] of Object.entries(K)) put(n + '.html', (s) => {
  if (s.includes('mx-use-core')) return s;
  s = s.replace(/<link rel="stylesheet" href="data\/mx\.css">\n/, (m) => m + '<link rel="stylesheet" href="data/mx-use-core.css">\n');
  s = s.replace(/<script src="data\/mx-core\.js"><\/script>\n/, (m) => m + '<script src="data/mx-use-core.js"></script>\n');
  const all = [...s.matchAll(new RegExp(`<script src="data/mx-${k}-[a-z]+\\.js"></script>\\n`, 'g'))], last = all[all.length - 1][0];
  return s.replace(last, last + `<script src="data/mx-${k}-use.js"></script>\n`);
});
put('showcase.html', (s) => s.includes('mx-x-work') ? s : s.replace('<link rel="stylesheet" href="data/mx-x-data.css">\n', (m) => m + '<link rel="stylesheet" href="data/mx-x-work.css">\n<link rel="stylesheet" href="data/mx-x-site.css">\n').replace('<script src="data/mx-x-data.js"></script>\n', (m) => m + '<script src="data/mx-x-work.js"></script>\n<script src="data/mx-x-site.js"></script>\n'));
for (const [k, n] of Object.entries(K)) if (!fs.existsSync(`${root}/data/mx-${k}-use.js`)) fs.writeFileSync(`${root}/data/mx-${k}-use.js`, `/* 実務のUI（制作中） */\n`);
for (const t of ['work', 'site']) for (const e of ['js', 'css']) if (!fs.existsSync(`${root}/data/mx-x-${t}.${e}`)) fs.writeFileSync(`${root}/data/mx-x-${t}.${e}`, `/* 実践例集：${t === 'work' ? '仕事の画面' : 'お店と会社のサイト'}（制作中） */\n`);

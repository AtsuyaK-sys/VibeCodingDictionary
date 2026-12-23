// node mkpage.js <file> <letter> <title> <icon> <accent> <en> <lead> <howtoJSON> tab:label ...   辞典の骨組みを作る
const fs=require('fs');const [file,L,title,icon,accent,en,lead,howto,...tabs]=process.argv.slice(2);const src=fs.readFileSync('3d.html','utf8');
const im=src.match(/<script type="importmap">[\s\S]*?<\/script>/)[0],font=src.match(/<link rel="stylesheet" href="https:\/\/fonts[^\n]*/)[0];const ids=tabs.map(t=>t.split(':'));
const css=ids.map(([i])=>`<link rel="stylesheet" href="data/mx-${L}-${i}.css">`).join('\n'),js=ids.map(([i])=>`<script src="data/mx-${L}-${i}.js"></script>`).join('\n');
fs.writeFileSync(file,`<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | Vibe Coding 辞典</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${font}
<link rel="stylesheet" href="assets/dict.css">
<link rel="stylesheet" href="data/mx.css">
${css}
<!-- three.js は必要になったときに読み込む（import map で場所を指定） -->
${im}
</head>
<body>
<script src="assets/dict.js"></script>
<script src="data/levels.js"></script>
<script src="data/mx-facets.js"></script>
<script src="data/mx-core.js"></script>
<script>window.TABS = [];</script>
${js}
<script>
VD.render({
  id: '${file.replace('.html','')}',
  icon: '${icon}',
  en: '${en}',
  title: '${title}',
  accent: '${accent}',
  lead: '${lead}',
  howto: ${howto},
  tabs: TABS,
});
</script>
</body>
</html>
`);
for(const [i,l] of ids){const j=`data/mx-${L}-${i}.js`,c=`data/mx-${L}-${i}.css`;if(!fs.existsSync(j))fs.writeFileSync(j,`/* ${title} — ${l} */\n`);if(!fs.existsSync(c))fs.writeFileSync(c,`/* ${title} — ${l}（mx-${L}-${i} 接頭辞） */\n`);}

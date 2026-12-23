const fs=require('fs');const R=(f)=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cut(s,a,b){const i=s.indexOf(a),j=s.indexOf(b,i+a.length);if(i<0||j<0||s.indexOf(a,i+1)>=0)throw a;return s.slice(0,i)+s.slice(j);}
let f='data/mx-c-ui.js',s=R(f);
s=cut(s,'/* ================= 5. 砂丘のなだれ','/* ================= 6. チョウゲンボウ');
s=s.replace("'fern', 'dune', 'seeds'","'fern', 'seeds'");if(/dune/.test(s))console.log('残り',s.match(/.*dune.*/g));fs.writeFileSync(f,s);
f='data/mx-c-ui.css';s=R(f);s=cut(s,'/* 5. 積みすぎがくずれる予定','/* 6. 読んでいる行');s=s.split('\n').filter(l=>!/mx-c-ui-dune/.test(l)||(console.log('css残り',l),true)).join('\n');fs.writeFileSync(f,s);
f='data/mx-facets.js';s=R(f);const n=s.split('\n');const k=n.filter(l=>!/積みすぎがくずれる1週間/.test(l));if(n.length-k.length!==1)throw 'facet';fs.writeFileSync(f,k.join('\n'));
f='docs/design/motion-cycles.md';s=R(f);s=s.replace("サイクル2は63件を作り、2回直しても平均3.4だった「てんとう虫の折りたたみ羽」を外しました（コードは `422f701` の `data/mx-c-small.js`）。","サイクル2は63件を作り、2回直しても平均3.4だった2件（てんとう虫の折りたたみ羽・積みすぎがくずれる1週間）を外しました。**てんとう虫**（コードは `422f701` の `data/mx-c-small.js`）：").replace(/(透明な面は1枚までにする。)/,"$1 **積みすぎ**（コードは `2517043` の `data/mx-c-ui.js` の dune）：8時間の上限の線を絵に入れ、粒が落ちる間に「10時間 → 8時間」と超えた瞬間を見せる。「元に戻す」で白い輪と札が消える（`put` が粒の元の日を書きかえる）のを直す。");
fs.writeFileSync(f,s);

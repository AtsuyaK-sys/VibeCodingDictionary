f='40-hill.js'; s=open(f,encoding='utf-8').read()
def r(a,b):
    global s
    assert a in s,a
    s=s.replace(a,b)
r("fov:21, pos:[3.4, 15.4, 19.2], tgt:[0, .5, .05], shift:[.165, 0]","fov:21, pos:[3.0, 17.6, 17.0], tgt:[0, .4, .12], shift:[.165, .01]")
r("fov:27, pos:[3, 17, 18], tgt:[0, .5, .1]","fov:25.5, pos:[2.4, 21, 15.5], tgt:[0, .4, .15]")
r("const pos = (e, x, y, z, o = 1) => {","const L = []; const pos = (e, x, y, z, o = 1) => {")
r("translate(-50%, -100%)`; e.style.opacity = o; };","translate(-50%, ${L.some(p => abs(p[0] - a) < w + 24 && abs(p[1] - b) < 30) ? '14px' : '-100%'})`; e.style.opacity = o; L.push([a, b]); };")
i=s.index("IT.hill =")
s=s[:i]+r'''IT.hill = { name:'坂をさけて道をえらび直す丘', en:'Gentler Way Home', wide:true, h:510, init:hill, tags:['道さがし', '積んだ板', '糸をはり直す'],
  desc:'うすい板を積んだ丘の上に、駅と家をつなぐ赤い糸がかかる。坂の上限をせまくすると、通れなくなった道に赤い横線が入り、糸が別の道へはり直される。ベビーカーや自転車で、近い道とゆるい道のどちらを行くかを、長さ・上りの合計・いちばん急な所でくらべられる。',
  recipe:[['丘', '高さの式から等高線を取り、板を切り出して積む。1枚が高さ2m'], ['縦の強調', '見やすいように、高さだけ約3倍'], ['道', '16本。1mおきの点を持ち、20mごとの平均で傾きを数える'], ['道のえらび方', '上限より急な所がある道を外し、残りでいちばん短い道（ダイクストラ法）'], ['歩く時間', '1分に80m'], ['糸', '半径1.9m分の管。1.3秒で始点からのび、前の糸は同じ向きにほどける'], ['光', '左の低い所から1つ。板の段に長い影を作る'], ['断面図', '糸と同じ高さの列を、そのまま線にする']],
  reduce:'糸がのびる途中を見せず、選び直した道をすぐに出します。',
  prompt:'坂の上限を決めると、駅から家までの道をえらび直す地図を作ってください。左に操作、右に立体の丘を置きます。丘は、明るい木の合板を等高線の形に切って積んだ模型にします。1枚が高さ2m、高さは見やすいように約3倍にします。台は濃い紺、背景は青ねずみ色、白い小さな家と深緑の丸い木、糸だけを赤にしてください。\n光は左の低い所から1つ、少し黄色い朝の光です。板の段に影ができるようにします。カメラは画角21度で、手前の高い所から見下ろします。\n道は交わる点と曲線で持ち、1mおきに高さを調べて、20mごとの平均の傾きを計算してください。つまみ「通れる坂の上限」（3〜20%、1%きざみ）より急な所がある道は使わず、残りでいちばん短い道をダイクストラ法で探します。使えない急な所には、道の上に赤い横線を入れます。\n結果として、道の長さ、歩く時間（1分80m）、上りの合計、いちばん急な所の傾きと場所、高さの変わり方の断面図を出してください。上りの合計から下りを引いてはいけません。向きを逆にする札も付けます。行ける道がない時は、線を消して「何%まで広げると行けるか」を文で伝えます。\n道が変わったら、赤い糸が1.3秒かけて始点からのび、前の糸は同じ向きに消えます。スマホでは丘を上、操作を下に置きます。キーボードだけで動かせるようにし、結果は読み上げにも入れてください。動きを減らす設定では、糸を途中なしで切り替えます。',
  code:`// 上限より急な道を外して、いちばん短い道を探す
function findRoute(roads, limit, from, to){
  const dist = { [from]: 0 }, prev = {}, done = new Set();
  while (true){
    const here = Object.keys(dist).filter(k => !done.has(k))
      .sort((a, b) => dist[a] - dist[b])[0];
    if (here === undefined) return null;          // 行ける道がない
    if (here === to) break;
    done.add(here);
    for (const r of roads){
      if (r.steepest > limit || (r.a !== here && r.b !== here)) continue;
      const next = r.a === here ? r.b : r.a, d = dist[here] + r.length;
      if (dist[next] === undefined || d < dist[next]){ dist[next] = d; prev[next] = r; }
    }
  }
  const path = [];                                 // 終点から、もどってたどる
  for (let p = to; p !== from; ){ const r = prev[p]; path.unshift(r); p = r.a === p ? r.b : r.a; }
  return path;
}

// 傾き（%）は、20m先との高さの差で数える。heights は1mおき
const steepest = (h) => Math.max(...h.slice(20).map((v, i) => Math.abs(v - h[i]) / 20 * 100));

// 上りの合計：上がった分だけを足す（下りは引かない）
const climb = (h) => h.reduce((sum, v, i) => sum + (i ? Math.max(0, v - h[i - 1]) : 0), 0);` };
NOTE.hill = { source:[['Wikipedia：Cumulative elevation gain（上りの合計の数え方）', 'https://en.wikipedia.org/wiki/Cumulative_elevation_gain'], ['大阪市：歩道の構造の基準（PDF）', 'https://www.city.osaka.lg.jp/kensetsu/cmsfiles/contents/0000521/521837/01R03031110080.pdf']], checked:CK, verify:'丘・道・建物は、見本のために作った架空の地図です。いちばん短い道は、全部の道順を数え上げた結果とも一致しました。参考に、大阪市の基準では、歩道と車道をつなぐ所の縦の傾きは5%以下、場所の都合でやむを得ない時は8%以下です。本物の地図では、傾きに加えて、階段・歩道の幅・横の傾き・路面も調べてください。' };
'''
open(f,'w',encoding='utf-8',newline='\n').write(s)

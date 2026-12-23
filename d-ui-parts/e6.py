from ed2 import ed
# 見本のコードから計測用の行をのぞき、代わりに撮影の道具だけが、配る時に確かめ用の入口（box._e）を足す
ed('30-train.js', [(" S.box._t3 = { S, dirOf, lit, BODY, pass, TSEAT };", "")])
ed('70-water.js', [("S.reset(); S.st = st;", "S.reset();")])
ed('20-seat.js', [
    (" S.look = look;", ""),
    ("'両はしを見るには、顔を左右に向けます。' : ''", "'両はしは、顔を向けると見えます。' : ''"),
    ("「両はしを見るには、顔を左右に向けます。」", "「両はしは、顔を向けると見えます。」"),
    ("'5人とも、頭から足もとまで見えます。'", "'5人とも、足もとまで見えます。'"),
    ("'前の人の頭が、少しだけ重なります。'", "'前の人の頭が、少し重なります。'"),
    ("'2階の手すりが、足もとをかくします。'", "'手すりに、足がかくれます。'"),
    ("'舞台のふちが、足もとをかくします。'", "'舞台のふちに、足がかくれます。'"),
])
s = open('20-seat.css', encoding='utf8').read()
s += "@media (max-width:300px){ .mx-d-ui-seat .row span{ width:18px; } }\n"
open('20-seat.css', 'w', encoding='utf8', newline='\n').write(s)
ed('pic.cjs', [("fs.createReadStream(f).pipe(s); });", "if (/mx-d-ui\\.js$/.test(f)) return s.end(fs.readFileSync(f, 'utf8').replace(/ S\\.auto = \\[\\[/g, ' S.box._e = (x) => eval(x); S.auto = [[')); fs.createReadStream(f).pipe(s); });")])
s = open('pic.sh', encoding='utf8').read().replace('timeout 400 node', 'node')
open('pic.sh', 'w', encoding='utf8', newline='\n').write(s)
s = open('ray.js', encoding='utf8').read().replace("q=box._t3, S=q.S,", "q=box._e('({ S, dirOf, lit, BODY, pass, TSEAT })'), S=q.S,")
open('ray.js', 'w', encoding='utf8', newline='\n').write(s)

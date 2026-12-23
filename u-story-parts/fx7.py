exec(open('fx2.py', encoding='utf-8').read().split("J = '80-hitotsubu.js'")[0])
ed('40-manga.js', [("g.fillText('ゴロ', x - go - j * gs,", "if (x - go - j * gs > 6) g.fillText('ゴロ', x - go - j * gs,")])
ed('41-manga-text.js', [("間を2コマずつ2段にする。", "間を2コマずつ2段にする。すきまの「ゴロ ゴロ ゴロ」は10.5pxで出し、題「ころがる。」は、ボタンの上に1行とって置く（どちらも消さない）。")])

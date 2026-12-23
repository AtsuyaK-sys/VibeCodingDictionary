from ed2 import ed
ed('40-hill.js', [("tgt:[0, .55, .1], shift:[.165, 0]", "tgt:[0, .1, .1], shift:[.165, 0]"), ("tgt:[.05, .6, .1]", "tgt:[.05, .15, .1]"),
("line([sd(k + 4, .155), sd(k + 9, .155), sd(k + 5, -.155), sd(k, -.155)])", "line([sd(k + 4, .16), sd(k + 10, .16), sd(k + 6, -.16), sd(k, -.16)])"), ("k + 9 <= j", "k + 10 <= j")])
ed('30-train.js', [("put(way, S.small ? .02 : -.35,", "put(way, S.small ? .2 : -.35,")])

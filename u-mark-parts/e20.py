from ed import ed
ed('90-yaki.js',[
("(.55 + 1.15 * noise(u * .045, v * .11, 61) + .5 * (noise(u * .02, v * .5, 7) - .5))","max(.45, 1 + .55 * noise(u * .05, v * .10, 61) + .22 * noise(u * .05, v * .42, 7))"),
("PL = nar ? 5 : 4","PL = 4"),
])
ed('90-yaki.css',[("bottom:98px; font-size:min(32px, 9vw);","bottom:87px; font-size:min(32px, 9vw);"),("right:auto; bottom:40px; font-size:13px;","right:auto; bottom:30px; font-size:13px;"),("bottom:150px;","bottom:144px;")])
ed('91-yaki-text.js',[
("(.55 + 1.15 * uneven);","(1 + .55 * uneven);"),
("// ゆるいむら。横に少し長い","// ゆるいむら（−1〜1）。横に少し長い"),
])

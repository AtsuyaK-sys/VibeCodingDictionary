from ed2 import ed
ed('10-sofa.js',[
("<text class=\"e\" x=\"${(+b[0] - (S.small ? 10 : 18)).toFixed(1)}\" y=\"${((+a[1] + +b[1]) / 2 + 5).toFixed(1)}\">残り ${cm(CEIL - L)}cm</text>`;",
 "${(+b[0] < 92 ? [['残り', -3], [cm(CEIL - L) + 'cm', 13]] : [[`残り ${cm(CEIL - L)}cm`, 5]]).map(([s, y]) => `<text class=\"e\" x=\"${(+b[0] - (S.small ? 10 : 18)).toFixed(1)}\" y=\"${((+a[1] + +b[1]) / 2 + y).toFixed(1)}\">${s}</text>`).join('')}`;"),
])
ed('80-guard.js',[("SW = nar ? 2.45 : 2.2,","SW = nar ? 2.45 * clamp(320 / S.w, 1, 1.18) : 2.2,"),("SX = nar ? .3 : 0,","SX = nar ? .3 + 1.2 * clamp(320 / S.w - 1, 0, .18) : 0,")])

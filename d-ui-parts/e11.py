from ed2 import ed
ed('40-hill.js',[
("fov:S.w < 300 ? 24.6 : 20.4","fov:20.6 * max(1, 1.24 / S.v.asp)"),
("if (hitL.length) a = min(...hitL.map(p => p[0] - p[3])) - w;","if (hitL.length){ const l = min(...hitL.map(p => p[0] - p[3])) - w; if (l > (S.small ? w : 316 + w)) a = l; else b = min(...hitL.map(p => p[1])) - 25; }"),
])

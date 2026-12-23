exec(open('ed.py',encoding='utf-8').read())
E('30-letter.js',[
("for (let i = 0; i < N; i++){ const y = (i + .5) / N * H; const add = (a, b) => B.push([(a[0] + a[1]) / 2, y, (b[0] + b[1]) / 2, a[1] - a[0], b[1] - b[0], i]);",
 "for (let i = 0; i < N; i++) for (let k3 = 0, K = i / N * H < 1 ? 6 : 1; k3 < K; k3++){ const y = (i + (k3 + .5) / K) / N * H; const add = (a, b) => B.push([(a[0] + a[1]) / 2, y, (b[0] + b[1]) / 2, a[1] - a[0], b[1] - b[0], i, K]); // 曲がる足とはねの高さだけ、板1枚を6つに分けて、ふちをなめらかにする\n     "),
("vK = position.y; vO",f"vK = fract(vP.y / ${{(H / N).toFixed(5)}}) - .5; vO"),
("move:'vP = (instanceMatrix * vec4(position, 1.)).xyz; vK = fract(vP.y / ${(H / N).toFixed(5)}) - .5; vO = normal;'","move:'vP = (instanceMatrix * vec4(position, 1.)).xyz; vO = normal;'"),
("varying vec3 vP, vO; varying float vK;', move","varying vec3 vP, vO;', move"),
("varying vec3 vP, vO; varying float vK; uniform","varying vec3 vP, vO; uniform"),
("color:`float ly = floor(vP.y / ${(H / N).toFixed(5)});","color:`float ly = floor(vP.y / ${(H / N).toFixed(5)}), vK = fract(vP.y / ${(H / N).toFixed(5)}) - .5;"),
("new T.Vector3(b[3], H / N, b[4])","new T.Vector3(b[3], H / N / b[6], b[4])"),
])

from ed2 import ed
ed('60-cake.js', [
("R.add(tube(T, [[0, .165, .95], [0, .225, 1.2], [0, .285, 1.45]], .062, 16, 14), skin(S, { color:'#24361f', roughness:.45 }), serv); }",
 "const grip = skin(S, { color:'#24361f', roughness:.45 }); R.add(tube(T, [[0, .165, .95], [0, .225, 1.2], [0, .285, 1.45]], .062, 16, 14), grip, serv); for (const [y, z] of [[.165, .95], [.285, 1.45]]) R.add(new T.SphereGeometry(.0625, 16, 12), grip, serv).position.set(0, y, z); }"),
])

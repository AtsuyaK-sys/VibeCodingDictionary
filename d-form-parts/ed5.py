exec(open('ed.py',encoding='utf-8').read())
E('10-evert.js',[
("mvPosition.z + .0013,","mvPosition.z + lw0,"),
("s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\\n' + o.vert).replace('#include <begin_vertex>', 'vec3 objectNormal; vec3 tr","s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\\nuniform float lw0;' + o.vert).replace('#include <begin_vertex>', 'vec3 objectNormal; vec3 tr"),
("la0:{ value:1 }, sc:","la0:{ value:1 }, lw0:{ value:0 }, sc:"),
("line.visible = A < 2.2;","line.visible = A < 1.98; U.lw0.value = .0014 * sm(1.98, 1.5, A); { const u = 70 * sm(1.98, 2.2, A); m.polygonOffset = s < 0; m2.polygonOffset = s > 0; m.polygonOffsetUnits = m2.polygonOffsetUnits = u; } // 2枚がふれそうに近い間は、中の面を少し奥へ（点々のちらつきを防ぐ）\n     "),
("R = 1.42 - .05 * sm(4, 2.5, A)","R = (nar ? 1.62 : 1.29) * (1 - .035 * sm(4, 2.5, A))"),
])

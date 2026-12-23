from ed import F
f=F('00-base.js'); R=f.R
R("0, nar ? .42 : .1)","0, nar ? .2 : .1)"); R("for (let k = 0; k < 66; k++){ u += 1 / 30; path();","for (let k = 0; k < (nar ? 76 : 66); k++){ u += 1 / 30; path();")
R("gone ? (nar ? .85 : 1.5)","gone ? (nar ? 1.1 : 1.5)"); R("スマホ幅では約3倍","スマホ幅では約4倍")
R("B[0] + dx + K.R * .18, B[1] + dx * .12 - K.R * .16","B[0] + dx + K.R * .42, B[1] + dx * .12 - K.R * .46"); R("K.R * 1.12);","K.R * 1.75);"); R(".82 * smoothstep(1., .25, d)",".62 * smoothstep(1., .15, d)")
R("s.scale.set(.30, .26, 1)","s.scale.set(.44, .36, 1)")
f.save()
f=F('91-arch.js'); R=f.R
R("const red = new T.MeshStandardMaterial({ color:'#c8331a', roughness:.55 });","const red = tweak(new T.MeshStandardMaterial({ color:'#c8331a', roughness:.55 }), {}, 'varying float wy;', 'varying float wy;', [['#include <begin_vertex>', '#include <begin_vertex>\\nwy = (modelMatrix * vec4(position, 1.)).y;']], [['#include <map_fragment>', 'if (wy < -.01) discard;']]);")
f.save()

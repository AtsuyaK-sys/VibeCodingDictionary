exec(open('ed.py',encoding='utf-8').read())
E('10-evert.js',[
("studio(S, ['#8f8378', '#4a3a30'], [[-6, 5, 3, 5, 7, '#fff6e8', 9]","studio(S, ['#6d7478', '#33383b'], [[-6, 5, 3, 5, 7, '#fff6e8', 9]"),
("say = caption(S, '#1d1510')","say = caption(S, '#f1ebe0')"),
("sweep(S, '#c9b8a3', { pool:[-.5, .5, nar ? 9 : 7, nar ? .62 : .3], back:-7 })","sweep(S, '#5f686c', { pool:[-.5, .5, nar ? 9 : 7, nar ? .62 : .3], back:-7 })"),
("bg:'#c9b8a3', still:6.4","bg:'#5f686c', still:6.4"),
("vUVv = position.xy; vAo","vUVv = position.xy; vSt = vec3(cos(H) * cos(F), cos(H) * sin(F), sin(H)); vAo"),
("vert:'varying vec2 vUVv; varying float vAo; uniform","vert:'varying vec2 vUVv; varying vec3 vSt; varying float vAo; uniform"),
("roughness:.36, clearcoat:1, clearcoatRoughness:.06, side, shadowSide:T.DoubleSide }), { ...o, frag:'varying vec2 vUVv; varying float vAo;', color:`","roughness:.42, clearcoat:.8, clearcoatRoughness:.13, side, shadowSide:T.DoubleSide }), { ...o, frag:GLZ, color:`"),
("vec3 cc = ${c}; diffuseColor.rgb = mix(cc, cc * .38, ln);`","${c} float pool = 1. - smoothstep(0., .05 + lw * 1.5, lx), rim = smoothstep(.03, .075, lx) * (1. - smoothstep(.075, .15, lx)); float fade = smoothstep(1.5, 1.2, abs(vUVv.y)) * (1. - smoothstep(.02, .12, lw)); cc = mix(cc, deep, max(pool * .55 * fade, ln * .7)); diffuseColor.rgb = mix(cc, thin, rim * .3 * fade);`, normal:'{ float e = .02; vec3 p = vSt * 5.; float a = vns(p); vec3 dx = dFdx(vSt), dy = dFdy(vSt); normal = normalize(normal - (dFdx(vViewPosition) * -1. * 0. + vec3(vns(p + vec3(e, 0., 0.)) - a, vns(p + vec3(0., e, 0.)) - a, vns(p + vec3(0., 0., e)) - a) / e) * .035); nonPerturbedNormal = normal; }'"),
("k = mix(.16, 1., k)","k = mix(.5, 1., k)"),
("const m = glaze(T.FrontSide, 'vec3(.50, .035, .015)'), m2 = glaze(T.BackSide, 'vec3(.40, .60, .52)');","""const RED = 'float n1 = vns(vSt * 2.3) * .65 + vns(vSt * 7. + 3.) * .35, n2 = vns(vSt * vec3(34., 34., 9.)); vec3 deep = vec3(.105, .006, .006), thin = vec3(.62, .17, .08), cc = mix(vec3(.24, .012, .010), vec3(.52, .045, .018), smoothstep(.25, .75, n1)); cc *= .84 + .32 * n2;',
      CEL = 'float n1 = vns(vSt * 2.1 + 7.) * .65 + vns(vSt * 6. + 1.) * .35; vec3 deep = vec3(.10, .24, .20), thin = vec3(.66, .74, .64), cc = mix(vec3(.27, .46, .39), vec3(.45, .62, .53), smoothstep(.25, .75, n1)); cc = mix(cc, vec3(.13, .20, .16), crk(vSt * 5.5) * .5); cc = mix(cc, vec3(.20, .13, .07), smoothstep(.80, .86, vns(vSt * 46.)) * .45);';
    const m = glaze(T.FrontSide, RED), m2 = glaze(T.BackSide, CEL);"""),
("color:'#4a0b05', side:T.BackSide","color:'#e9dcc4', side:T.BackSide"),("mvPosition.z + .007,","mvPosition.z + .0028,"),
("items.push({ name:'球の裏返し","""// うわぐすり：むらのノイズと、青磁の細かいひび（貫入）。場所は、はじめの球の上の点で決めるので、形が変わっても模様が付いていく
const GLZ = `varying vec2 vUVv; varying vec3 vSt; varying float vAo;
  float h3(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float vns(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1., 0., 0.)), f.x), mix(h3(i + vec3(0., 1., 0.)), h3(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(h3(i + vec3(0., 0., 1.)), h3(i + vec3(1., 0., 1.)), f.x), mix(h3(i + vec3(0., 1., 1.)), h3(i + 1.), f.x), f.y), f.z); }
  float crk(vec3 p){ vec3 i = floor(p), f = p - i; float a = 9., b = 9.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++){ vec3 g = vec3(x, y, z), q = g + vec3(h3(i + g), h3(i + g + 17.), h3(i + g + 41.)) - f; float d = dot(q, q); if (d < a){ b = a; a = d; } else if (d < b) b = d; } float e = sqrt(b) - sqrt(a), w = fwidth(length(p)) + length(fwidth(p)) * .5; return (1. - smoothstep(.008, .02 + w * .9, e)) * (1. - smoothstep(.08, .3, w)); }`;
items.push({ name:'球の裏返し"""),
])
s=open('10-evert.js',encoding='utf-8',newline='').read()
s=s.replace("vec3 dx = dFdx(vSt), dy = dFdy(vSt); normal = normalize(normal - (dFdx(vViewPosition) * -1. * 0. + vec3(","normal = normalize(normal - vec3(").replace("- a) / e) * .035)","- a) / e * .035)")
open('10-evert.js','w',encoding='utf-8',newline='').write(s)

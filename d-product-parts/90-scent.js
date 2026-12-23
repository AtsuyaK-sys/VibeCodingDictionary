/* ---------- 9. 香水びん（厚いガラスと、遅れてゆれる液） ---------- 単位は cm */
items.push({ name:'香水びん：びんが止まっても、中の液はまだゆれる', en:'Glass and Amber', h:480, wide:true, tags:['3D', '商品', 'ガラス', '揺れて止まる'],
  desc:'香水びんが、横へすべりながら90度回って、きゅっと止まります。<b>硬いびんはすぐ止まるのに、中の液だけが行き過ぎて、何度かゆれてから水平にもどる</b>ので、ガラスの重さと液のやわらかさが分かります。本物では速すぎて見えないので、4倍ゆっくりにしています。厚いガラスのふちが黒い線で引きしまるのは、画面の外の左右に置いた黒い板が曲がって見えているためです。びん・グラス・水ものの商品に。',
  recipe:[['動かし方', '3.6秒ごとに、横へ4cmすべりながら90度回る（右、左、右、左）。1.3秒のうち、はじめの7割で速くなり、残り3割で止まる。スマホは3.2cm'], ['液のゆれ', '横へ押される力から計算。1往復は正面で約0.9秒、横向きで約0.55秒。約1.7秒でゆれが半分になる。かたむきは最大で約28度'], ['ゆっくりさ', '本物の4倍ゆっくり。幅3.8cm・深さ3.3cmの液は、本物では1往復が約0.22秒'], ['ガラス', '屈折率1.5。外は5.2×7.5×2.6cm、角の丸み0.34cm。中の部屋との間に、横0.7cm・底1.6cmの厚み。上は、半径0.46cmの首の穴でふたの下までつながる'], ['液', '屈折率1.36。長く通るほど濃くなる琥珀色（赤 .10・緑 .52・青 1.75 の割合で光が減る）。濃さに上限をつけ、正面と横の色の差を小さくする'], ['計算', '画素ごとに、光が曲がる・はね返る道を最大9回たどる。ふちをなめらかにするため3か所の平均'], ['灯り', '後ろの大きな白い面。左右に黒い板。手前に細長い白い灯り2本'], ['ふた', '黒い漆のようなつや（clearcoat 1・粗さ .03）と、きざみの入った真ちゅうの輪'], ['カメラ', '画角19度、距離38cm。動かさない'], ['1周', '14.4秒（90度 × 4回）']],
  reduce:'びんが止まった直後の、液がかたむいた1枚で止めます。',
  prompt:`three.js で、架空の香水びんが少しずつ回る場面を作ってください。文字・ブランド名・ロゴは入れません。
・決めの1枚：明るい灰白の背景。まん中が明るく、ふちへ向かって灰色に落ちる。白い床に、厚いガラスの四角いびんを1つ。中に琥珀色の液が6割。ガラスのふちには黒い線、床には琥珀色のすけた影が手前へのびる（びんが横を向いた時は、びんと同じだけ細くなる）。
・形：外は 5.2×7.5×2.6cm の角を丸めた四角。中に、角の大きく丸い四角の部屋（3.8×5.2×1.5cm）を作り、底を1.6cmと厚くする。部屋の上に半径0.46cmの首の穴を開け、びんの口までなめらかにつなぐ（部屋を閉じない）。まん中の細い管は、この穴を通ってふたの下まで届かせる。首にきざみ入りの真ちゅうの輪、その上に角の丸い黒いふた。
・ガラスの描き方：transmission は使わず、シェーダーで光の道を計算する。表面で曲がる（屈折率1.5）→ 中の部屋に当たったら、液（1.36）か空気かで曲がり方を変える → 液の表面でも曲がる → 外へ出た向きに「後ろの白い面・左右の黒い板・床」のどれがあるかで色を決める。曲がりきれない時ははね返す。液の中を長く通るほど、青と緑を減らす。ただし濃さに上限をつけ、薄い正面と厚い横とで、色が変わりすぎないようにする。
・灯り：主役の後ろに大きな白い面。その左右、画面に入らない所に黒い板を立てる（ガラスのふちが黒く引きしまる）。手前の左右に細長い白い灯りを置き、ふたと面に縦の光の線を出す。灯りは近い距離（14cm）にあるものとして計算し、びんが回ると、光の帯が面の上を横へすべるようにする。
・動き（1周14.4秒、本物の4倍ゆっくり）：3.6秒ごとに、1.3秒かけて横へ4cmすべらせながら90度回す（右、左、右、左）。ゆっくり動きだし、きゅっと止める。その場で回すだけでは液は横へ押されないので、必ず横へも動かす。液の表面は、横へ押される力（重力の何倍か）へ向かうばねにする（1往復は正面で約0.9秒、だんだん小さく）。4倍ゆっくりなので、画面の加速を16倍して使う。止まった後、液だけが何度かゆれて水平にもどるのを見せる。
・カメラ：画角19度、びんの少し上から。動かさない。
・スマホ：画角を27度に広げ、すべる幅を3.2cmにちぢめる。
・動きを減らす設定：びんが止まった直後の、液がかたむいた1枚で止める。`,
  code:`// 液の表面：びんが横へ加速した分だけ押される、ばね（4倍ゆっくりなので、力は 4 × 4 倍）
const push = (slide - lastSlide) / dt * 16 / 981;  // 重力の何倍か（cm と秒）
tiltSpeed += ((push - tilt) * 50 - .8 * tiltSpeed) * dt;   // 50 は、器の幅と液の深さから
tilt += tiltSpeed * dt;                    // びんが止まっても、まだ動く
// GLSL：ガラスの表面で曲げ、曲がりきれなければはね返す
vec3 r = refract(dir, normal, 1.5);         // ガラス → 空気
dir = dot(r, r) < .1 ? reflect(dir, normal) : r;
// 液の中を長く通るほど、青と緑が減って琥珀色になる。濃くなり方には上限をつけ、向きで色が変わりすぎないようにする
float depth = 2.4 * distanceInLiquid / (distanceInLiquid + .9);
light *= exp(-vec3(.10, .52, 1.75) * depth);`,
  init:(el) => MX.view3(el, (S) => {
    const { T } = S, nar = S.w < 600, env = room(S, '#dfe4e3', '#8f9796', [[-9, 3, 3, 1.6, 14, '#ffffff', 7, .35], [9, 3, 1, 2.4, 14, '#ffffff', 4, .5], [0, 4, -9, 14, 9, '#ffffff', 2.4, .6], [-4.5, 2, 9, 4, 14, '#0c0e0f', 1, .5], [4, 2, 9, 5, 14, '#141718', 1, .5]]);
    const R = studio(S, { fov:19, pos:[0, 8.4, 38], tgt:[0, 5.0, 0], nar:{ fov:27, pos:[0, 9, 38], tgt:[0, 5.4, 0] }, env, envK:1, key:{ at:[-7, 20, -12], to:[0, 4, 0], color:'#ffffff', k:1.6, soft:.6, box:9, bias:.0012, nb:.02 }, ap:0, ao:[.5, .6], exp:1, vig:.16, glow:.05, drag:30, far:140, near:6 });
    const U = { uR:{ value:new T.Vector2(1, 0) }, uN:{ value:new T.Vector3(0, 1, 0) }, uLv:{ value:4.9 }, uT:{ value:0 }, uRp:{ value:0 }, uX:{ value:0 } };
    // 舞台：後ろの大きな明るい面、左右の黒い板、白い床。ガラスを通った光も、この式で色を決める
    const WORLD = NOISE + `uniform vec2 uR; uniform vec3 uN; uniform float uLv, uT, uRp, uX;
      vec2 rot(vec2 p){ return vec2(uR.x * p.x - uR.y * p.y, uR.y * p.x + uR.x * p.y); }   // 世界 → びん
      vec2 unrot(vec2 p){ return vec2(uR.x * p.x + uR.y * p.y, -uR.y * p.x + uR.x * p.y); }
      float bx2(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
      vec3 wallC(vec2 p){ vec2 q = (p - vec2(0., 8.)) / vec2(17., 13.); float g = exp(-dot(q, q) * 1.5); return mix(vec3(.30, .335, .34), vec3(1.04, 1.05, 1.03), g); }
      vec3 floorC(vec2 p){ float k = smoothstep(5., -14., p.y); vec3 c = mix(vec3(.52, .555, .555), wallC(vec2(p.x, 0.)), k * .92 + .04); c *= 1. - .22 * smoothstep(6., 20., abs(p.x)) * (1. - k);
        p.x -= uX; vec2 b = rot(p); float w = bx2(b, vec2(2.6, 1.3), .35); c *= 1. - .62 * exp(-max(w, 0.) * 1.6);
        // びんを通ってきた光：手前へのびる影と、液の色の明るい筋
        float hw = 2.85 * abs(uR.x) + .35 * abs(uR.y), z = p.y, f = smoothstep(.3, 1.6, z) * smoothstep(9.5, 2.5, z), x = p.x / (hw * (1. + z * .045)); float in1 = smoothstep(1.12, .92, abs(x)); vec3 am = vec3(1.02, .60, .20); float wob = n2(vec2(p.x * 1.3 + uN.x * 9., z * .35 - uN.z * 5. + uT * .15)); float ca = smoothstep(.0, 1., n2(vec2(p.x * 1.1 + wob * .7 + uN.x * 7., z * .22 + wob * .6 + uN.z * 4. + uT * .12))); vec3 t = am * (1.10 + .42 * ca * smoothstep(1., .45, abs(x))); t = mix(t, vec3(.22), smoothstep(.72, .95, abs(x)) * .75); c = mix(c, c * t, in1 * f * .9); return c; }`;
    { const VS = 'varying vec3 p; void main(){ vec4 q = modelMatrix * vec4(position, 1.); p = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }'; const w = new T.Mesh(new T.PlaneGeometry(120, 80), new T.ShaderMaterial({ uniforms:U, vertexShader:VS, fragmentShader:WORLD + 'varying vec3 p; void main(){ gl_FragColor = vec4(wallC(p.xy), 1.); }' })); w.position.set(0, 20, -14); const f = new T.Mesh(new T.PlaneGeometry(120, 60), new T.ShaderMaterial({ uniforms:U, vertexShader:VS, fragmentShader:WORLD + 'varying vec3 p; void main(){ gl_FragColor = vec4(floorC(p.xz), 1.); }' })); f.rotation.x = -PI / 2; f.position.z = 16; R.W.add(w, f); }
    /* --- ガラス：外の形は本物の面。中は、光の道を1本ずつたどって色を決める --- */
    const BW = 2.6, BH = 3.75, BD = 1.3, BR = .34, turn = R.group(), glass = new T.ShaderMaterial({ uniforms:U, vertexShader:'varying vec3 p, n, c; void main(){ p = position; n = normal; c = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader:WORLD + `varying vec3 p, n, c;
      const vec3 OB = vec3(${BW}, ${BH}, ${BD}), CB = vec3(1.92, 2.62, .74); const vec3 OC = vec3(0., ${BH}, 0.), CC = vec3(0., 4.18, 0.); const float OR = ${BR}, CR = .62;
      float rb(vec3 q, vec3 b, float r){ q = abs(q) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
      float sO(vec3 q){ return rb(q - OC, OB, OR); } float sC(vec3 q){ float a = rb(q - CC, CB, CR), b = max(length(q.xz) - .46, abs(q.y - 6.9) - .9), h = max(.22 - abs(a - b), 0.) / .22; return min(a, b) - h * h * .055; }   // 部屋と、口まで通る首の穴を、なめらかにつなぐ
      vec3 gO(vec3 q){ vec2 e = vec2(.004, 0.); return normalize(vec3(sO(q + e.xyy) - sO(q - e.xyy), sO(q + e.yxy) - sO(q - e.yxy), sO(q + e.yyx) - sO(q - e.yyx))); }
      vec3 gC(vec3 q){ vec2 e = vec2(.004, 0.); return normalize(vec3(sC(q + e.xyy) - sC(q - e.xyy), sC(q + e.yxy) - sC(q - e.yxy), sC(q + e.yyx) - sC(q - e.yyx))); }
      vec3 NL; float lvl(vec3 q){ float rp = uRp * .035 * sin(q.x * 5. + uT * 13.) * cos(q.z * 6. - uT * 9.); return dot(q - vec3(0., uLv, 0.), NL) + rp; }
      // びんの外へ出た光が、最後に当たる物
      vec3 outC(vec3 q, vec3 d){ q.xz = unrot(q.xz); q.x += uX; d.xz = unrot(d.xz); if (d.y < 0.){ float t = -q.y / d.y; vec3 f = q + d * t; if (f.z > -14.) { vec3 fc = floorC(f.xz); return fc * (d.z < 0. ? 1. : .55); } } if (d.z < -.02){ float t = (-9. - q.z) / d.z; vec2 w = q.xy + d.xy * t; float fl = smoothstep(7.6, 6.6, abs(w.x)); t = (-14. - q.z) / d.z; vec3 b = wallC(q.xy + d.xy * t) * 1.06; b *= smoothstep(24., 17., q.y + d.y * t); return mix(vec3(.018, .020, .021), b, fl); } float st = smoothstep(.10, .06, abs(d.x + .72)) * step(abs(d.y), .75); return vec3(.05, .056, .058) + st * 1.5; }
      // 手前の白い灯りは、14cm 先に立つ板。面のどこで見るかで映る場所がずれるので、面ぜんたいが急に白くならず、光の帯が横へすべる
      vec3 refl(vec3 d, vec3 q){ q.xz = unrot(q.xz); q.x += uX; d.xz = unrot(d.xz); vec3 b = vec3(.10, .11, .112) + .25 * smoothstep(.2, 1., d.y); vec2 w = q.xy + d.xy / max(d.z, .05) * 14.; float s1 = smoothstep(1.5, .5, abs(w.x + 9.6 + w.y * .12)) * smoothstep(17., 12., abs(w.y)) * step(.05, d.z), s2 = smoothstep(1.0, .4, abs(w.x - 15.4)) * smoothstep(17., 12., abs(w.y)) * step(.05, d.z); if (d.z < 0.) b = mix(b, vec3(.95), smoothstep(-.1, -.7, d.z)); return b + s1 * 4.2 + s2 * 3.; }
      vec3 trace(vec3 p, vec3 v, vec3 N){ float cs = clamp(-dot(v, N), 0., 1.), F = .04 + .96 * pow(1. - cs, 5.); vec3 rc = refl(reflect(v, N), p);
        vec3 q = p - N * .004, d = refract(v, N, 1. / 1.5), T0 = vec3(1.), col = vec3(0.); int m = 0; bool done = false; float LQ = 0.;
        for (int k = 0; k < 9; k++){
          if (m == 0){ float t = 0.; float a = 1., b = 1.; bool inC = false; for (int i = 0; i < 26; i++){ vec3 r = q + d * t; a = -sO(r); b = sC(r); float s = min(a, b); if (s < .0025) break; t += s; } q += d * t; T0 *= exp(-vec3(.030, .014, .018) * t);
            if (b < a){ vec3 g = gC(q); bool li = lvl(q) < 0.; vec3 r = refract(d, g, li ? 1.5 / 1.36 : 1.5); if (dot(r, r) < .1){ d = reflect(d, g); q += g * .008; } else { d = r; q -= g * .008; m = li ? 2 : 1; } }
            else { vec3 g = gO(q); vec3 r = refract(d, -g, 1.5); if (dot(r, r) < .1){ d = reflect(d, -g); q -= g * .008; } else { float f = .04 + .96 * pow(1. - clamp(dot(r, g), 0., 1.), 5.); col = outC(q, r) * (1. - f); done = true; break; } } }
          else { float t = 0.; for (int i = 0; i < 22; i++){ float s = -sC(q + d * t); if (s < .0025) break; t += s; } float h0 = lvl(q), dn = dot(d, NL), tp = -h0 / dn; bool sf = tp > .004 && tp < t && abs(dn) > 1e-4;
            // まん中の細い管
            float A = dot(d.xz, d.xz), B = dot(q.xz, d.xz), C = dot(q.xz, q.xz) - .0121, D = B * B - A * C; if (D > 0. && C > 0.){ float tt = (-B - sqrt(D)) / A; vec3 h = q + d * tt; if (tt > 0. && tt < (sf ? tp : t) && h.y > 1.95){ if (m == 2) LQ += (sf ? tp : t); vec3 g = vec3(h.xz / .11, 0.).xzy; float ed = smoothstep(.0, .75, -dot(normalize(vec3(d.x, 0., d.z)), g)), li = float(m == 2); col = outC(h, refract(d, g, m == 2 ? .93 : .74)) * mix(mix(.30, .86, ed), mix(.52, .90, ed), li); col *= 1. - .6 * smoothstep(.09, .02, abs(lvl(h))); done = true; break; } }
            float tt = sf ? tp : t; if (m == 2) LQ += tt; q += d * tt; if (q.y > 7.42){ col = mix(vec3(.10, .07, .035), vec3(.62, .47, .26), smoothstep(.46, .1, length(q.xz))); done = true; break; }   // 首の穴の上は、輪とふたの内がわ
            if (sf){ vec3 g = NL * (dn < 0. ? 1. : -1.); vec3 r = refract(d, g, m == 2 ? 1.36 : 1. / 1.36); if (dot(r, r) < .1){ d = reflect(d, g); q += g * .008; } else { d = r; q -= g * .008; m = 3 - m; } }
            else { vec3 g = -gC(q); vec3 r = refract(d, g, m == 2 ? 1.36 / 1.5 : 1. / 1.5); if (dot(r, r) < .1){ d = reflect(d, g); q += g * .008; } else { d = r; q -= g * .008; m = 0; } } } }
        if (!done) col = outC(q, d) * .6; T0 *= exp(-vec3(.10, .52, 1.75) * 2.4 * LQ / (LQ + .9)); return min(mix(col * T0, rc, F), vec3(3.)); }
      // 1つの画素を3か所で計算して平均する（ふちの細い線をなめらかに）
      void main(){ NL = normalize(uN); vec3 N = normalize(n), dx = dFdx(p), dy = dFdy(p), nx = dFdx(n), ny = dFdy(n), s = vec3(0.); for (int i = 0; i < 3; i++){ vec2 o = i == 0 ? vec2(-.33, -.12) : i == 1 ? vec2(.12, .33) : vec2(.24, -.28); vec3 q = p + dx * o.x + dy * o.y; s += trace(q, normalize(q - c), normalize(n + nx * o.x + ny * o.y)); } gl_FragColor = vec4(s / 3., 1.); }` });
    { const N = 26, g = new T.BoxGeometry(2, 2, 2, N, N, N), P = g.attributes.position, Nn = g.attributes.normal, c = new T.Vector3(), q = new T.Vector3(), B = [BW - BR, BH - BR, BD - BR], nl = (t) => { const a = abs(t), k = .72; return Math.sign(t) * (a < k ? a / k * 0 + a / k : 1); }; for (let i = 0; i < P.count; i++){ // 平らな面には点を置かず、丸い角へ点を集める
        const v = [P.getX(i), P.getY(i), P.getZ(i)], o = [0, 1, 2].map(k => { const a = abs(v[k]), s = Math.sign(v[k]); return a < .55 ? [s * a / .55 * B[k], 0] : [s * B[k], s * Math.tan((a - .55) / .45 * PI / 4)]; }); c.set(o[0][0], o[1][0], o[2][0]); q.set(o[0][1], o[1][1], o[2][1]); q.normalize(); Nn.setXYZ(i, q.x, q.y, q.z); P.setXYZ(i, c.x + q.x * BR, c.y + q.y * BR + BH, c.z + q.z * BR); } const b = new T.Mesh(g, glass); b.castShadow = false; turn.add(b); }
    /* --- 首の輪とふた --- */
    const brass = skin(S, { color:'#c9a56a', roughness:.22, metalness:1 }, { rough:'roughnessFactor = .16 + .16 * n2(vec2(vO.y * 60., 1.));' }), lac = skin(S, { color:'#0d0e0f', roughness:.35, clearcoat:1, clearcoatRoughness:.03 });
    R.add(lathe(T, [[0, 7.44], [1.16, 7.44, .04], [1.20, 7.52, .04], [1.20, 7.72, .04], [1.10, 7.78, .03], [1.02, 7.80], [1.02, 8.0]], 96), brass, turn); { const L = []; for (let i = 0; i < 72; i++){ const a = i / 72 * TAU; L.push([new T.CylinderGeometry(.028, .028, .16, 6), mtx(T, cos(a) * 1.20, 7.62, sin(a) * 1.20)]); } R.add(merge(T, L), brass, turn); }
    { const n = 5, seg = 96, cap = loft(T, 60, seg, (u, v, o) => { const P = [[0, 0], [.10, 0], [.115, .015], [.13, .05], [.80, .94], [.86, .985], [.90, 1], [1, 1]]; let y, r; if (u < .08){ r = u / .08; y = 0; } else if (u < .14){ const t = (u - .08) / .06 * PI / 2; r = 1; y = (1 - cos(t)) * .02; } else if (u < .80){ y = lerp(.02, .90, (u - .14) / .66); r = 1; } else if (u < .93){ const t = (u - .80) / .13 * PI / 2; r = lerp(1, .86, 1 - cos(t)); y = .90 + .10 * sin(t); } else { r = .86 * (1 - (u - .93) / .07); y = 1 + .012 * (1 - pow(r / .86, 2)); } const a = v * TAU, c = cos(a), s = sin(a), k = pow(pow(abs(c), n) + pow(abs(s), n), -1 / n) * 1.22 * r * (1 - .06 * y); o[0] = c * k; o[2] = -s * k; o[1] = 7.84 + y * 2.35; }); R.add(cap, lac, turn); }
    /* --- 動き --- 90度ずつ回して止める。液は、回りはじめと止まる時に押され、ばねのようにゆれてから水平にもどる */
    const LOOP = 14.4, ST = LOOP / 4, SX = nar ? 1.6 : 2, say = caption(S, '#1d2324'), v3 = new T.Vector3(); let u = 0, tx = 0, tz = 0, vx = 0, vz = 0, w0 = 0, rp = 0, w = 0; const go = (t) => t < .7 ? t * t / .7 : 1 - (1 - t) * (1 - t) / .3, ph = (t) => { const i = floor(t / ST); return [i, go(inv(.3, 1.6, t - i * ST))]; }, ang = (t) => { const [i, k] = ph(t); return (i + k) * PI / 2 - .32; }, xAt = (t) => { const [i, k] = ph(t); return (i % 2 ? 1 : -1) * SX * (1 - 2 * k); }; // ゆっくり動きだし、きゅっと止まる
    // 液のかたむき：横へ押される力（重力の何倍か）へ向かうばね。硬さは、器の幅と液の深さの式から。4倍ゆっくりなので、力は16倍、硬さは1/16
    S.sim = (dt) => { if (!dt) return; const a0 = ang(u), x0 = xAt(u); u += dt; const v = (xAt(u) - x0) / dt; w = (ang(u) - a0) / dt; if (u >= LOOP) u -= LOOP; const g = (v - w0) / dt * 16 / 981, a = ang(u), gx = g * cos(a), gz = g * sin(a); w0 = v;
      for (let i = 0; i < 2; i++){ const h = dt / 2; vx += (-(tx - gx) * 50 - vx * .8) * h; tx += vx * h; vz += (-(tz - gz) * 130 - vz * .8) * h; tz += vz * h; } rp = damp(rp, clamp(hypot(vx, vz * .4) * .26), 2.4, dt); };
    S.frame = (dt) => { const a = ang(u); turn.rotation.y = a; turn.position.x = U.uX.value = xAt(u); U.uR.value.set(cos(a), sin(a)); const wx = tx, wz = tz; { const c = cos(a), s = sin(a); v3.set(c * wx - s * wz, 1, s * wx + c * wz); U.uN.value.copy(v3).normalize(); } U.uT.value = S.t; U.uRp.value = rp;
      R.render(dt);
      const tl = hypot(tx, tz); say(abs(w) > .12 ? '横へすべりながら、90度回る' : tl > .05 || hypot(vx, vz) > .4 ? '止まっても、液はまだゆれる' : u > .5 ? '液が、水平にもどる' : '厚いガラスと、琥珀色の液'); };
  }, { sun:false, orbit:false, still:5.3, bg:'#d9dedd', cls:'mx-d-product-scent', label:'明るい灰白の舞台で、琥珀色の液が入った厚いガラスの香水びんが、横へすべりながら90度ずつ回り、止まった後も液がゆれる' }),
});

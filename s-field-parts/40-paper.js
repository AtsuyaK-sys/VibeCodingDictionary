
/* ---------- 4. 等高線の切り紙（シェーダー） ---------- 高さの表を1枚作り、「同じ高さで切った紙」を重ねて見せる。海面だけが動く */
const LAND = {   // 山：[横, 縦, 高さ, 幅, 奥行き, 向き]。長さは画面の高さが1
  wide:{ w:2.5, h:1, p:[[.435, .394, .769, .22, .115, .855], [.804, .71, .768, .162, .097, -.777], [1.29, .274, .962, .183, .159, -.363], [1.583, .71, .705, .116, .192, -.022], [2.122, .319, .793, .231, .107, -.58], [1.25, .5, .3, .9, .24, 0]] },
  tall:{ w:1, h:1.32, p:[[.334, .202, 1.005, .203, .167, .665], [.766, .474, .879, .138, .129, .064], [.384, .773, .739, .167, .145, -.48], [.853, .918, .87, .136, .107, .373], [.306, 1.027, 1.02, .143, .066, .228], [.5, .66, .12, .3, .5, 0]] } };
const landAt = (D, x, y) => { let s = -.16; for (const [a, b, h, u, v, r] of D.p){ const dx = x - a, dy = y - b, c = Math.cos(r), q = Math.sin(r), X = (dx * c + dy * q) / u, Y = (-dx * q + dy * c) / v; s += h * Math.exp(-.5 * (X * X + Y * Y)); } return s + .05 * noise(x * 5.3 + 3, y * 5.3 + 7) + .022 * noise(x * 11 + 1, y * 11); };
items.push({ name:'等高線の切り紙：峠が沈むと、島が1つふえる', en:'Contours Split at a Saddle', h:430, wide:true, tags:['シェーダー', '切り紙', '等高線', '地図'],
  desc:'同じ高さで切った紙を重ねて、海に浮かぶ山なみを作りました。海面が上がると、岸の線がだんだん細くなり、<b>いちばん低い峠が沈んだ瞬間に、1つの島が2つに切れます</b>。くぼ地が無ければ、水の上の「山の数 − 峠の数」が、いつでも島の数です。下の式が、その場で数えています。形が「つながる・切れる」瞬間は、地図、地区の区分け、しきい値で色分けする図の見せ場になります。',
  init:(el) => { let man = -99, want = .3, now = 0, inp = null, free = null;
    const off = MX.shade(el, `
      uniform sampler2D tH;
      float hh(vec2 q){ vec2 r = uTex, p = q / uSpan * r - .5, i = floor(p), f = p - i; f = f * f * (3. - 2. * f) * .35 + f * .65; return mix(mix(texture2D(tH, (i + .5) / r).r, texture2D(tH, (i + vec2(1.5, .5)) / r).r, f.x), mix(texture2D(tH, (i + vec2(.5, 1.5)) / r).r, texture2D(tH, (i + 1.5) / r).r, f.x), f.y); }
      // その高さは、下から何枚目の紙か。海の紙（深い・中・浅い）は海面といっしょに動く
      float lay(float h){ return h < uL - .17 ? 0. : h < uL - .07 ? 1. : h < uL ? 2. : 3.4 + floor(h / uStep) - floor(uL / uStep); }
      float n21(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(n21(i), n21(i + vec2(1., 0.)), f.x), mix(n21(i + vec2(0., 1.)), n21(i + 1.), f.x), f.y); }
      vec3 col(float h){
        if (h < uL - .17) return vec3(.055, .165, .275); if (h < uL - .07) return vec3(.075, .255, .375); if (h < uL) return vec3(.13, .40, .48);
        float k = clamp((floor(h / uStep) * uStep - .1) / .85, 0., 1.);
        vec3 a = vec3(.955, .905, .79), b = vec3(.91, .74, .49), c = vec3(.80, .47, .27), d = vec3(.56, .24, .18);
        return k < .33 ? mix(a, b, k * 3.) : k < .66 ? mix(b, c, k * 3. - 1.) : mix(c, d, min(1., k * 3. - 2.));
      }
      void mainImage(out vec4 o, in vec2 p){
        float px = uSpan.y / uRes.y; vec2 q = vec2(p.x, uRes.y - p.y) * px; float h = hh(q), z = lay(h), w = max(fwidth(h), 1e-4);
        // 紙のふちをなめらかに：1段下の紙の色と混ぜる
        float e = h < uL - .17 ? 1. : h < uL - .07 ? (h - uL + .17) / w : h < uL ? (h - uL + .07) / w : min((h - uL) / w, h - uL > w * 1.2 ? (fract(h / uStep) * uStep) / w : 9.);
        vec3 c = col(h), lo = col(h - w * (e + .6)); c = mix(lo, c, clamp(e, 0., 1.));
        // 影：光の来る左上へたどり、上の紙がせり出していれば暗くする
        float sh = 0.; vec2 dir = normalize(vec2(-.62, -.78)); float j = n21(p) * .5;
        for (int i = 0; i < 12; i++){ float d = (float(i) + .6 + j) * .0052; float up = lay(hh(q + dir * d)) - z; sh = max(sh, clamp((up * .0125 - d * .62) / .006, 0., 1.) * (1. - d * 7.)); }
        c *= mix(vec3(1.), vec3(.42, .40, .50), sh * .78);
        // 紙の切り口：光の当たる側だけ、細く明るい
        float lit = lay(hh(q + dir * px * 1.6 * uRes.y / 430. * .6)); c += (lit < z - .5 ? .16 : 0.) * vec3(1., .96, .88) * (h > uL ? 1. : .45);
        float f = vn(p * vec2(.35, .9)) * .5 + vn(p * vec2(1.7, .5) + 9.) * .3 + n21(floor(p)) * .2; c *= .945 + .11 * f;
        c *= 1.04 - .16 * length((q / uSpan - .5) * vec2(1.1, 1.));
        // 切れた・つながった所の輪
        if (uHit.z < 1.6){ float r = length(q - uHit.xy), R = .02 + .13 * (1. - exp(-uHit.z * 2.6)), a = 1. - uHit.z / 1.6; c = mix(c, vec3(1., .98, .93), smoothstep(.0052, .0028, abs(r - R)) * a); }
        o = vec4(c, 1.);
      }`,
      { dpr:2, uniforms:{ uL:.2, uStep:.085, uSpan:[2.5, 1], uTex:[640, 256], uHit:[0, 0, 9] }, still:5.4, cls:'mx-s-field-paper', label:'切り紙を重ねた山なみの島。海面が上がると、峠の所で島が切れて、1つが5つに分かれていく',
        setup:(S) => { const { T, U } = S, w = S.box.clientWidth, h = S.box.clientHeight, nar = w < 600, D0 = nar ? LAND.tall : LAND.wide, D = { ...D0 }, say = caption(S, '#fff6e2');
          // 画面の縦横比に合わせる（高さ1に対する幅）
          const sy = nar ? Math.max(D.h * h / (h - 108), D.w * 1.09 * h / w) : Math.max(D.h * 1.1, D.w * 1.07 * h / w), sx = sy * w / h, dx = (D.w - sx) / 2, dy = (D.h - sy) * (nar ? .63 : .5); U.uSpan.value.set(sx, sy); const nx = 640, ny = Math.round(nx * sy / sx); U.uTex.value.set(nx, ny);
          const A = new Float32Array(nx * ny), F = new Uint16Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++){ const v = landAt(D, dx + (i + .5) / nx * sx, dy + (j + .5) / ny * sy); A[j * nx + i] = v; F[j * nx + i] = T.DataUtils.toHalfFloat(v); }
          const tex = new T.DataTexture(F, nx, ny, T.RedFormat, T.HalfFloatType); tex.minFilter = tex.magFilter = T.NearestFilter; tex.needsUpdate = true; U.tH = { value:tex }; free = () => tex.dispose();
          // 山と峠をさがす：まわり8つと比べて、高い・低いが何回入れかわるか（0回＝山、4回＝峠）
          const RN = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([a, b]) => [a * 3, b * 3]), pk = [], pq = [];
          for (let j = 4; j < ny - 4; j++) for (let i = 4; i < nx - 4; i++){ const v = A[j * nx + i]; if (v < .1) continue; let c = 0, was = A[(j + RN[7][1]) * nx + i + RN[7][0]] > v, one = was; for (const [a, b] of RN){ const q = A[(j + b) * nx + i + a] > v; if (q !== was) c++; was = q; } if (c && c < 4 || !c && one) continue; const L = c ? pq : pk, x = (i + .5) / nx * sx, y = (j + .5) / ny * sy, o = L.find(o => Math.hypot(o.x - x, o.y - y) < .07); if (!o) L.push({ x, y, v, n:1, X:x, Y:y, V:v }); else { o.n++; o.X += x; o.Y += y; o.V += v; o.v = c ? o.V / o.n : Math.max(o.v, v); if (c){ o.x = o.X / o.n; o.y = o.Y / o.n; } else if (v === o.v){ o.x = x; o.y = y; } } }
          const ps = pq.filter(o => !pk.some(k => Math.hypot(k.x - o.x, k.y - o.y) < .06));      // 山のすぐ上の見まちがいを外す
          const px = h / sy, box = document.createElement('div'); box.className = 'mx-s-field-marks'; box.setAttribute('aria-hidden', 'true'); box.innerHTML = '<svg></svg><p class="mx-s-field-sum"><span>山 <b></b></span><i>−</i><span>峠 <b></b></span><i>＝</i><span>島 <b></b></span></p>'; S.box.append(box); const svg = box.firstChild, nb = box.querySelectorAll('b');
          svg.innerHTML = pk.map(o => `<path d="M${o.x * px} ${o.y * px - 7}l7 12h-14z"/>`).join('') + ps.map(o => `<g transform="translate(${o.x * px} ${o.y * px})"><path d="M-7 -5q7 5 14 0M-7 5q7 -5 14 0"/></g>`).join(''); const mk = [...svg.children], LV = [...ps].map(o => o.v).sort((a, b) => a - b), top = LV[LV.length - 1];
          // 海面の台本：峠の高さに近づくと、ゆっくりになる
          const lo = .26, hi = top + .07, seq = []; { let L = lo; while (L < hi){ const d = Math.min(...LV.map(v => Math.abs(v - L))); L += (.024 + .1 * sm(.0, .045, d)) / 60; seq.push(L); } for (let i = 0; i < 90; i++) seq.push(hi); while (L > lo){ const d = Math.min(...LV.map(v => Math.abs(v - L))); L -= (.05 + .16 * sm(.0, .045, d)) / 60; seq.push(L); } for (let i = 0; i < 30; i++) seq.push(lo); }
          let L = seq[0], prev = L, hit = 9, msg = '海面が上がっていく', hold = 0, cnt = -1, back = 0;
          const N = (v) => { const a = pk.filter(o => o.v > v).length, b = ps.filter(o => o.v > v).length; return [a, b, a - b]; };
          S.sim = (dt, t) => { now = t; const hand = t - man < 7, goal = seq[Math.floor(t * 60) % seq.length]; if (hand){ L = damp(L, want, 5, dt); back = 1; } else if (back){ L = damp(L, goal, 3, dt); if (Math.abs(L - goal) < .01) back = 0; } else L = goal;
            for (const o of ps) if ((o.v - L) * (o.v - prev) < 0 || o.v === L){ U.uHit.value.set(o.x, o.y, 0); hit = 0; { const k = N(L)[2]; msg = L > prev ? `峠が沈んだ。島は${k}つになる` : `峠が出た。島は${k}つにつながる`; }; hold = 1.5; }
            hold -= dt; if (hold <= 0){ const c = Math.min(...LV.map(v => L > prev + 1e-6 && v > L ? v - L : L < prev - 1e-6 && v < L ? L - v : 9)); msg = c < .045 ? (L > prev ? '岸の線が、峠でくびれる' : '峠が、もうすぐ顔を出す') : Math.abs(L - prev) < 1e-6 ? (L > .5 ? '山だけが、島になって残る' : '全部つながって、1つの島') : L > prev ? '海面が上がっていく' : '海面が下がっていく'; }
            hit += dt; U.uHit.value.z = hit; prev = L; U.uL.value = L; say(msg); const k = N(L), key = k[0] * 100 + k[1]; if (key !== cnt){ cnt = key; k.forEach((v, i) => nb[i].textContent = v); mk.forEach((m, i) => m.setAttribute('class', (i < pk.length ? pk[i].v : ps[i - pk.length].v) > L ? 'on' : '')); }
            const s = Math.round(L * 100); if (inp && !hand && +inp.value !== s){ inp.value = s; inp.nextElementSibling.textContent = s + 'm'; } };
          S.sim(0, 0);
        } });
    MX.panel(el, [['l', '海面の高さ', 15, 85, 1, 26, v => v + 'm']], (st) => { want = st.l / 100; man = now; }); inp = el.querySelector('.mx-ctl input');
    return () => { off(); if (free) free(); }; },
  recipe:[['紙の段', '高さ8.5ごとに1枚。海は「深い・中・浅い」の3枚で、海面といっしょに動く'], ['海面', '高さ26 → 63 を約7秒で上がり、1.5秒止まって、約4秒で26へ戻る。つまみでは15〜85まで動かせる'], ['タメ', '峠の高さに近づくと、速さを約5分の1に落とす'], ['切れる順番', '低い峠から1つずつ。島は 1 → 2 → 3 → 4 → 5'], ['数え方', '山は、まわりが全部低い所。峠は、まわりを1周すると高い・低いが4回入れかわる所'], ['色', '海 #0e2a46・#134160・#216679、陸は生成り #f4e7c9 → 赤茶 #8f3d2e']],
  reduce:'島が4つに切れて、最後の峠がくびれている1枚で止めます。',
  prompt:`等高線で切った色紙を重ねた立体地図で、海面が上がると島が切れていく見本を、WebGL のシェーダー1枚で作ってください。上から見た図、光は左上。
・地形：高さの表を1枚（640×275くらい）作ってテクスチャにする。なだらかな山を5つ、向きと細長さを変えて置き、低い尾根でつなぐ。くぼ地は作らない。山と山のあいだの峠は、高さを1つずつ変える（34・42・49・56くらい）。
・紙：高さ8.5ごとに1段。段の色は、下から生成り #f4e7c9 → 山吹 → 赤茶 #8f3d2e。海は深い所から #0e2a46・#134160・#216679 の3枚で、海面の高さといっしょに形が変わる。
・影：それぞれの点から光の来る左上へ少しずつたどり、上の段の紙がせり出していれば暗くする。段が高いほど影を長く。光の当たる切り口には、細い明るい線を入れる。紙の繊維のざらつきも少し。
・動き：海面を26から63まで約7秒で上げ、1.5秒止め、約4秒で26へ戻す。いちばん大事なのは、岸の線が峠でくびれて切れる瞬間。海面が峠の高さに近づいたら、速さを5分の1に落とし、切れた所に白い輪を1つ広げる。
・山に小さな白い三角、峠に )( の印。沈んだら消す。
・左下に「山 5 − 峠 2 ＝ 島 3」の式を大きく出し、その場で数えた値を入れる。くぼ地が無い地形では、この式がいつも成り立つ。
・下に「海面の高さ」のつまみ。スマホの幅では、山を縦に並べた別の地形を使い、式は下に置く。`,
  code:`// 紙が何枚目か。海の3枚は海面 L といっしょに動き、陸の段は動かない
float layer(float h){
  return h < L - .17 ? 0. : h < L - .07 ? 1. : h < L ? 2.
       : 3.4 + floor(h / STEP) - floor(L / STEP);
}
// 影：光の来る方へ少しずつ進み、上の紙がせり出しているかを見る
for (int i = 0; i < 12; i++){
  float d = (float(i) + .6) * .005;
  float up = layer(height(p + toLight * d)) - layer(height(p));
  shade = max(shade, clamp((up * .0125 - d * .62) / .006, 0., 1.));
}` });

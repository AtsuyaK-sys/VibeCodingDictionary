/* ---------- 湖の氷（中を走るひび） ---------- 目の高さ .42。氷の中を、浅い所から深い所へ層に分けて調べる */
items.push({ name:'湖の氷：ひびが、奥からこちらへ走る', en:'Cracking Lake Ice', h:460, wide:true, tags:['シェーダー', '氷', '透ける奥行き', 'ためて放す'],
  desc:'透きとおった湖の氷に、奥から3回、ひびが走ってきます。1回ごとに<b>足もとへ近づく</b>ので、音がなくても身がまえます。ひびは表面の線ではなく、氷の中へ立つ白いうすい面です。面の下のほうほど青緑に沈むので、氷の厚さが伝わります。氷を押すと、そこから星の形に割れます。冬の旅や自然の案内、緊張が高まる場面の切り替えに向いています。',
  init:(el) => { let tex = null; const off = MX.shade(el, `uniform sampler2D uTx;` + NOISE + TONE + `
    vec2 toUv(vec2 q){ float d = max(-q.y, .05); return vec2(q.x / (1.1 + d * .95) * .5 + .5, log(d / .30) / log(16. / .30)); }
    float ridgeM(float x, float s){ return n2(vec2(x * 2.1 + s, s)) * .55 + n2(vec2(x * 5.3 + s, s * 2.)) * .28 + n2(vec2(x * 13. + s, 3.)) * .12; }
    const vec3 SUN = normalize(vec3(.34, .085, -1.));
    vec3 sky(vec3 d, float bl){ float h = max(d.y, 0.); vec3 c = mix(vec3(.92, .50, .28), vec3(.44, .50, .55), smoothstep(0., .16, h)); c = mix(c, vec3(.12, .25, .40), smoothstep(.10, .55, h)); float s = max(dot(normalize(vec3(d.x, h, d.z)), SUN), 0.); c += vec3(1., .72, .40) * (pow(s, 900.) * 9. + pow(s, 60.) * .5 + pow(s, 9.) * .13);
      float a = atan(d.x, -d.z), m1 = .018 + .072 * ridgeM(a * 1.6, 3.), m2 = .006 + .040 * ridgeM(a * 2.8, 8.); vec3 far = mix(vec3(.42, .44, .55), vec3(.95, .74, .62), n2(vec2(a * 30., h * 160.)) * .5), near = vec3(.17, .21, .29); c = mix(c, mix(far, c, .35), smoothstep(.002 + bl, -.002 - bl, h - m1)); c = mix(c, near, smoothstep(.0015 + bl, -.0015 - bl, h - m2)); return c; }
    void mainImage(out vec4 o, in vec2 px){
      vec2 u = (px - .5 * uRes) / uRes.y; float pt = uNar > .5 ? -.30 : -.27; vec3 ro = vec3(0., .42 + uJolt, 0.), w = normalize(vec3(0., pt, -1.)), U = vec3(1., 0., 0.), V = cross(U, w); vec3 d = normalize(w * (uNar > .5 ? 1.25 : 1.12) + U * u.x + V * u.y); vec3 col;
      if (d.y > -.004) col = sky(d, 0.);
      else { float t = -ro.y / d.y; vec3 p = ro + d * t; vec2 q = p.xz; float dist = t, px1 = dist * 1.2 / uRes.y;
        // 表面：ごく弱いうねりと、こまかい傷
        float e = .02 + px1; float hw = fb2(q * vec2(1.1, .5)), hx = fb2((q + vec2(e, 0.)) * vec2(1.1, .5)) - hw, hz = fb2((q + vec2(0., e)) * vec2(1.1, .5)) - hw; vec3 n = normalize(vec3(-hx / e * .030, 1. + dist * .22, -hz / e * .030));
        float scr = smoothstep(.80, .97, n2(vec2(dot(q, vec2(.94, .34)) * 90., dot(q, vec2(-.34, .94)) * 2.2))) * smoothstep(.45, .8, n2(q * 1.3)) + smoothstep(.84, .98, n2(vec2(dot(q, vec2(.5, -.87)) * 70., dot(q, vec2(.87, .5)) * 1.6))) * .7 * smoothstep(.5, .85, n2(q * 1.1 + 9.)); scr *= smoothstep(9., 1., dist);
        float F = .02 + .98 * pow(1. - max(dot(-d, n), 0.), 5.); vec3 r = refract(d, n, 1. / 1.31); vec2 sl = r.xz / -r.y; float len = 1. / -r.y;
        // 氷の中：層ごとに、ひびの面と泡があるかを調べて、手前から重ねる
        vec3 A = vec3(1.7, .34, .30), acc = vec3(0.); float T = 1.; float jit = .5, top = 0.; const float ZM = .62;
        for (int i = 0; i < 34; i++){ float k = (float(i) + jit) / 34., z = ZM * k * k + .003, dz = ZM * (2. * k) / 34.; vec2 s = q + sl * z; vec2 wob = (vec2(n2(vec2(s.y * 1.4, z * 3.)), n2(vec2(s.x * 1.4 + 7., z * 3.))) - .5) * z * .42; vec2 tq = toUv(s + wob + (vec2(n2(s * 5.), n2(s * 5. + 31.)) - .5) * .11 + (vec2(n2(s * 23.), n2(s * 23. + 11.)) - .5) * .016); vec4 c = texture2D(uTx, tq); float D = c.r * .16 + .0035 * n2(s * 60.), at = c.g * 12., dp = c.b * .62; float on = smoothstep(0., .05, uCr - at) * step(.004, c.g) * step(tq.y, .985) * step(abs(tq.x - .5), .49);
          float al = s.x * .8 + s.y * .6, fib = n2(vec2(al * 34., z * 7. + 3.)), fl2 = fb2(vec2(al * 6., z * 9.)); float hwd = .004 + px1 + dz * length(sl) * .55, sheet = smoothstep(hwd, hwd * .35, D) * on * smoothstep(dp, dp * .35, z + dp * .75 * (fl2 - .35)); float tex = .04 + 2.2 * pow(fl2 * 1.25, 3.) * (.45 + fib); float hot = exp(-max(uCr - at, 0.) * 5.) * on;
          float a = clamp(sheet * (.05 + .62 * tex) * smoothstep(dp * 1.1, 0., z), 0., .92); float ln = smoothstep(.0030 + px1 * .9, 0., D) * on * step(float(i), .5) * (.55 + .45 * n2(s * 7.)); a += ln * .8; top += ln;      // 表面に見える、細い線
          vec3 lit = vec3(.90, .99, 1.) * (1.05 + 1.5 * hot) * mix(vec3(1.), vec3(1., .84, .66), .35);
          // 泡：深さのちがう平たい白い円
          for (int j = 0; j < 1; j++){ float ly = floor(k * 5.), zz = ZM * pow((ly + .5) / 5., 2.); vec2 b = q + sl * zz, g = floor(b * 2.6), f = fract(b * 2.6) - .5; float h0 = h2(g + 3.7), has = step(.62, h0) * step(h2(g + ly * 11.3), .75) * smoothstep(7., 3., dist); vec2 ce = (vec2(h2(g + 1.1), h2(g + 8.2)) - .5) * .42 + (vec2(h2(g + ly), h2(g + ly + 4.)) - .5) * .06; float R = (.05 + .15 * h2(g + 5.)) * (.6 + .4 * h2(g + ly * 3.)); float bd = length(f - ce) - R * (.80 + .45 * n2(b * 5. + ly * 3.)); float ba = has * (smoothstep(.02 + px1 * 2., -.03, bd) * (.42 + .30 * n2(b * 22.))); a += ba * step(abs(k - (ly + .5) / 5.), .5 / 34.) * (1. - a); }
          a = clamp(a, 0., 1.); acc += T * a * lit * exp(-A * z * (len + 1.6)); T *= 1. - a; if (T < .02) break; }
        vec3 deep = mix(vec3(.002, .020, .030), vec3(.006, .085, .098), smoothstep(.2, .8, fb2(q * .8 + sl * .5))); acc += T * deep;
        vec3 R = reflect(d, n); R.y = abs(R.y); vec3 rf = sky(R, .012 + .05 * smoothstep(1., 12., dist)); float sp = pow(max(dot(normalize(R + vec3((n2(q * vec2(60., 24.)) - .5) * .10 * smoothstep(8., 2., dist), 0., 0.)), SUN), 0.), 300.); rf += vec3(1., .70, .38) * sp * 3.; col = mix(acc, rf, clamp(F * 1.05, 0., 1.)); col = mix(col, vec3(1.15, 1.08, 1.0), clamp(top, 0., 1.) * .8); col += vec3(1., .93, .85) * scr * .07;
        // ところどころの雪と、吹いてくる地ふぶき
        float sn = smoothstep(.60, .74, fb2(q * vec2(.55, .9) + 20.) + .05 * n2(q * 14.)) * smoothstep(1.2, 3., dist); vec2 wq = vec2(q.x * .55 - uT * 1.9, q.y * 1.7 + .3 * sin(q.x * .7 + uT * .5)); float fl = fb2(wq * 1.7) * .62 + fb2(wq * vec2(2.4, 7.) + vec2(-uT * 1.2, 0.)) * .5; float cov = smoothstep(1.02 - uSnow * 1.05, 1.16 - uSnow * .75, fl + uSnow * .12); cov = max(cov, smoothstep(.93, 1., uSnow)); vec3 sc = mix(vec3(.60, .70, .82), vec3(1.05, .84, .70), smoothstep(.2, .9, fl)); col = mix(col, sc, clamp(max(sn * .85, cov), 0., 1.)); 
        col = mix(col, vec3(.98, .74, .56), smoothstep(5., 40., dist) * .55); }
      col *= 1. - .20 * dot(u, u); o = vec4(tone(col * 1.02), 1.); }`,
    { cls:'mx-d-material-ice', bg:'#17555c', still:5.4, label:'夕方の凍った湖。透きとおった青緑の氷の中を、白いひびが奥からこちらへ走り、枝分かれする', uniforms:{ uCr:0, uSnow:0, uJolt:0, uNar:0 },
      setup:(S) => { const { T, U } = S, say = caption(S, '#12303a'); U.uNar.value = S.box.clientWidth < 600 ? 1 : 0; const N = 1024, far = 16, near = .30, LG = Math.log(far / near), base = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) base[i * 4] = 255;
        const uv = (x, y) => { const d = Math.max(-y, .05); return [(x / (1.1 + d * .95) * .5 + .5) * N, Math.log(d / near) / LG * N]; };
        // 1本の線分を書きこむ：r＝線までの距離、g＝届く時刻、b＝深さ
        const seg = (buf, x0, y0, x1, y1, t0, t1, dep) => { const RAD = .16, a = uv(x0, y0), b = uv(x1, y1), dm = Math.max(.12, Math.min(-y0, -y1)), pu = RAD / (1.1 + dm * .95) * .5 * N + 1, pv = RAD / dm / LG * N + 1; const i0 = Math.max(0, Math.floor(Math.min(a[0], b[0]) - pu)), i1 = Math.min(N - 1, Math.ceil(Math.max(a[0], b[0]) + pu)), j0 = Math.max(0, Math.floor(Math.min(a[1], b[1]) - pv)), j1 = Math.min(N - 1, Math.ceil(Math.max(a[1], b[1]) + pv)), ex = x1 - x0, ey = y1 - y0, L2 = ex * ex + ey * ey || 1e-9;
          for (let j = j0; j <= j1; j++){ const d = near * Math.exp((j + .5) / N * LG), sc = 1.1 + d * .95; for (let i = i0; i <= i1; i++){ const x = ((i + .5) / N * 2 - 1) * sc, px = x - x0, py = -d - y0, k = clamp((px * ex + py * ey) / L2), qx = px - ex * k, qy = py - ey * k, ds = Math.sqrt(qx * qx + qy * qy) / RAD * 255; const o = (j * N + i) * 4; if (ds < buf[o]){ buf[o] = ds; buf[o + 1] = clamp((t0 + (t1 - t0) * k) / 12 * 255, 2, 255); buf[o + 2] = dep * 255; buf[o + 3] = 255; } } } };
        // ひび：少しずつ向きを変えて進み、所々で枝を出す。t は一気に走る時間
        const run = (buf, R, x, y, a, len, t, sp, dep, lv, bend = 0, to = null) => { const st = .16; let n = Math.ceil(len / st), w = 0; for (let i = 0; i < n; i++){ w = w * .72 + (R() - .5) * .34; if (to){ const g = Math.atan2(to[1] - y, to[0] - x); a += Math.atan2(Math.sin(g - a), Math.cos(g - a)) * .3; if (Math.hypot(to[0] - x, to[1] - y) < .2) break; } const aa = a + w + bend * i / n, x1 = x + Math.cos(aa) * st, y1 = y + Math.sin(aa) * st, t1 = t + st / sp; if (y1 > -.12) break; seg(buf, x, y, x1, y1, t, t1, dep * (1 - .5 * (i / n) * (lv > 0 ? 1 : 0))); if (lv < 3 && i > 2 && R() < [.20, .16, .10][lv]) run(buf, R, x1, y1, aa + (R() < .5 ? -1 : 1) * (.55 + R() * .6), len * (.16 + R() * .26), t1 + .02 + R() * .12, sp * .8, dep * (.5 + R() * .35), lv + 1); x = x1; y = y1; t = t1; } return [x, y, t]; };
        { const R = rng(37); run(base, R, -5.2, -5.6, -.10, 11, .02, 1e4, .42, 2, .25);      // 前からある、古いひび
          // 主役：右の奥から、3回に分けて手前の左へ
          let p = run(base, R, 2.7, -9, 2.0, 9, 1.0, 22, .95, 0, 0, [.95, -3.5]); p = run(base, R, p[0], p[1], 2.1, 5, 2.3, 16, 1, 0, 0, [-.42, -2.05]); const q = p; p = run(base, R, p[0], p[1], 1.3, 5, 3.5, 11, 1, 1, 0, [.28, -.95]); run(base, R, p[0], p[1], 1.8, 3, 3.66, 9, 1, 2, 0, [-.25, -.1]); run(base, R, q[0], q[1], .1, 5, 4.2, 11, .85, 1, 0, [2.6, -1.5]); run(base, R, p[0], p[1], 2.9, 5, 4.6, 10, .9, 1, 0, [-2.2, -1.25]); }
        const buf = base.slice(); tex = new T.DataTexture(buf, N, N); tex.minFilter = tex.magFilter = T.LinearFilter; tex.needsUpdate = true; U.uTx = { value:tex };
        const LOOP = 12, BURST = [1.0, 2.3, 3.5, 4.2, 4.6]; let u = 0, tm = 0, dirty = false, jolt = 0, jv = 0, hit = -9, seed = 5;
        S.box.style.cursor = 'pointer'; S.box.addEventListener('pointerdown', (e) => { if (e.target.closest('button') || u > 8.6) return; const b = S.box.getBoundingClientRect(), H = b.height, ux = (e.clientX - b.left - b.width / 2) / H, uy = -(e.clientY - b.top - H / 2) / H, f = U.uNar.value ? 1.25 : 1.12, pt = U.uNar.value ? -.30 : -.27, l = Math.hypot(pt, 1), wy = pt / l, wz = -1 / l, dy = wy * f + -wz * uy, dz = wz * f + wy * uy, dx = ux; if (dy > -.03) return; const t = -.42 / dy, x = dx * t, z = dz * t; if (z < -9) return; const R = rng(seed++), a0 = R() * TAU, n = 7; for (let i = 0; i < n; i++) run(buf, R, x, z, a0 + i / n * TAU + (R() - .5) * .5, (.5 + R() * .9) * Math.min(2.2, .5 - z * .4), u + .02, 9, .7, 1); tex.needsUpdate = true; dirty = true; hit = tm; jv -= .10; });
        S.sim = (dt) => { tm += dt; const u1 = u + dt; for (const b of BURST) if (u < b && u1 >= b) jv -= b < 3 ? .10 : .16; if (u < 9.9 && u1 >= 9.9 && dirty){ buf.set(base); tex.needsUpdate = true; dirty = false; } u = mod(u1, LOOP); jv += (-jolt * 900 - jv * 16) * dt; jolt += jv * dt; U.uJolt.value = jolt; U.uCr.value = u < 9.9 ? u : .1; U.uSnow.value = sm(8.2, 9.7, u) * (1 - sm(10.1, 11.7, u));
          say(U.uSnow.value > .3 ? '地ふぶきのあとに、新しい氷' : tm - hit < 2 ? '押した所から、星の形に割れる' : u < 1 || u > 10.5 ? '静かな湖。氷は透けている' : u < 5 ? '奥から、ひびが一気に走る' : 'ひびは、深くまで続く白い面'); }; } }); return () => { if (tex) tex.dispose(); off(); }; },
  recipe:[['走り方', '1.0秒・2.3秒・3.5秒に、毎秒22・16・11の速さで一気に進んで止まる。4.2秒と4.6秒に横へ枝分かれ。間の1秒は何も動かさない'], ['氷の中', '1つの点につき、浅い所から深い所（.62）まで34段を調べる。視線は表面で曲げる（屈折率1.31）'], ['色の沈み方', '深さで赤 1.7・緑 .34・青 .30 の割合で光を減らす。白い面が、深い所では青緑になる'], ['ひびの面', '白（少し水色）。にごりはすじ状のむらで変え、下のほうほどうすくする。表面には細い線'], ['光', '正面右奥の低い太陽（高さ約5度）。空は橙から青へ。氷に映る量は、遠くほど多い'], ['ゆれ', '割れるたびに、目の高さ .42 を .003〜.005 だけ沈めて、すぐ戻す'], ['1周', '12秒。5秒から8秒まで見せ、地ふぶきで画面をおおって、割れていない氷に戻す']],
  reduce:'ひびが足もとまで届いて、面の奥行きが見える1枚で止めます。',
  prompt:`three.js の1枚の面とシェーダー（点ごとに色を計算する小さなプログラム）で、凍った湖にひびが走る場面を作ってください。写真のような夕方の光にします。
・カメラ：氷の上0.42の低い位置から、15度ほど下を見る広い画角（縦約48度）。地平線は画面の上から5分の1。遠くに低い山を2重に置く。
・光と空：太陽は正面の右奥、高さ約5度。空は地平線が淡い橙、上がくすんだ青。氷には空と太陽を映し、足もとほど映りこみを減らして中が見えるようにする。
・氷：透きとおった濃い青緑（#02141e〜#06555f）。視線を屈折率1.31で曲げ、深さ0.62まで34段に分けて調べる。深いほど赤い光から先に消す。中に、平たい白い泡が5段に重なった柱を、まばらに置く。表面にはごく細い傷。
・ひび：先に、ひびの道すじを折れ線で作る（少しずつ向きを変え、10〜20％の割合で枝を出す）。1024×1024の絵に「線までの距離・届く時刻・深さ」を書きこむ。シェーダーでは、その線の真下へ続く、白いうすい面として描く。面はすじ状にむらのある白で、下へ行くほどうすく青緑になる。ふちはまっすぐにせず、細かくゆらす。
・動き（1周12秒）：1秒まで静か。1.0秒に奥から手前へ走って止まる、2.3秒に続きがさらに近くまで、3.5秒に足もとを通りぬける。4.2秒に右、4.6秒に左へ枝分かれ。走る時間は毎回0.4秒以下、間は動かさない。割れた瞬間だけカメラを小さく沈める。8秒まで見せ、8.2秒から右へ流れる地ふぶきでおおい、11.7秒に割れていない氷へ戻す。
・押した所から、7本のひびが星の形に広がるようにする。
・スマホでは手前のひびがまん中に来るようにする。動きを減らす設定では、ひびが全部入った1枚で止める。`,
  code:`// 氷の中を、浅い所から深い所へ調べて、ひびの面を重ねる
vec3 r = refract(ray, normal, 1. / 1.31);        // 氷に入ると、視線が曲がる
for (int i = 0; i < 34; i++){
  float k = (float(i) + .5) / 34., z = .62 * k * k;   // 浅い所ほど細かく
  vec2 s = q + r.xz / -r.y * z;                  // その深さで見ている場所
  vec4 c = texture2D(cracks, toUv(s));           // 距離・届く時刻・深さ
  float on = smoothstep(0., .05, time - c.g * 12.);   // ひびが届いた所だけ
  float a = sheet(c.r) * on * streaks(s, z) * fade(z, c.b);
  color += left * a * white * exp(-vec3(1.7, .34, .30) * z * 2.8);  // 深いほど青緑
  left *= 1. - a;
}` });

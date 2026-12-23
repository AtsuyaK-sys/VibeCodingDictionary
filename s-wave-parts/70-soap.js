
/* ---------- シャボン膜の色の帯（シェーダー＋流れの計算） ---------- 厚さ（ナノメートル）を流れで動かし、厚さから色を計算する */
items.push({ name:'シャボン膜：色の帯が下り、上から黒くなる', en:'Draining Soap Film', h:460, wide:true, tags:['シェーダー', '流れの計算', '薄い膜の色', 'なぞる'],
  desc:'膜の表と裏ではね返った光が重なると、厚さごとに決まった色だけが強まります。重さで液が下りるので、<b>色の帯は下へ動きながら広がり、いちばん薄い上のはしから黒くなります</b>。黒は「はね返る光が打ち消し合った」色で、膜はまだそこにあります。下と左右のふちでは、先に薄くなった所が軽くなって、煙のように昇ります。最後は黒い所から割れ、棒が新しい膜を張り直します。膜をなぞると、色が混ざります。時間とともに落ち着いていく色は、待ち時間や、深呼吸の画面に向いています。',
  init:(el) => shade(el, `uniform sampler2D uH, uL; uniform vec4 uF; uniform vec3 uHole; uniform vec4 uPp;` + NS + `
    vec4 cub(float v){ vec4 n = vec4(1., 2., 3., 4.) - v, s = n * n * n; float x = s.x, y = s.y - 4. * s.x, z = s.z - 4. * s.y + 6. * s.x; return vec4(x, y, z, 6. - x - y - z) / 6.; }
    // 4×4 のますから、角のない厚さを読む
    float thick(vec2 uv){ vec2 g = vec2(uGX, uGY), c = uv * g - .5, f = fract(c); c -= f; vec4 a = cub(f.x), b = cub(f.y); vec4 s = vec4(a.xz + a.yw, b.xz + b.yw), o = c.xxyy + vec2(-.5, 1.5).xyxy + vec4(a.yw, b.yw) / s; o /= g.xxyy; float sx = s.x / (s.x + s.y), sy = s.z / (s.z + s.w); return mix(mix(texture2D(uH, o.yw).x, texture2D(uH, o.xw).x, sx), mix(texture2D(uH, o.yz).x, texture2D(uH, o.xz).x, sx), sy); }
    void mainImage(out vec4 o, in vec2 px){ float d = uRes.x / uW0; vec2 p = px / d; p.y = uRes.y / d - p.y; vec2 uv = (p - uF.xy) / uF.zw; vec3 c = mix(vec3(.02, .022, .026), vec3(.045, .047, .052), smoothstep(1.1, 0., length((p - vec2(uW0 * .5, uRes.y / d)) / uRes.y * d)));
      vec2 e = abs(uv - .5) * uF.zw - uF.zw * .5; float inn = max(e.x, e.y);
      if (inn < 0. && p.x < uRod){ float hd = length(p - uHole.xy) - uHole.z, wob = 6. * (ns(p * .07) - .5); hd += uHole.z > 0. ? wob : 0.; if (uHole.z <= 0. || hd > 0.){ float h = thick(uv), gx = thick(uv + vec2(1.5 / uGX, 0.)) - h; float lum = .2 + 1.05 * exp(-pow((uv.x - .37 + (uv.y - .5) * .16) / .3, 2.)) * (1. - .35 * uv.y) + .5 * exp(-pow((uv.x - .9 + uv.y * .05) / .07, 2.)); vec3 k = texture2D(uL, vec2(h / 1500., .5)).rgb; k = mix(vec3(dot(k, vec3(.25, .62, .13))), k, .84); k *= lum * clamp(1. + gx * .004, .6, 1.5); c = 1. - exp(-k * 1.25) + vec3(.0016, .0019, .0024); c = pow(max(c, 0.), vec3(.4545));
          c += vec3(.55, .6, .65) * smoothstep(9., 0., -inn) * .16; if (uHole.z > 0.) c = mix(c, vec3(.95, .97, 1.), smoothstep(10., 1., hd) * .92); } }
      // 割れたふちに集まった液が、しずくになって飛ぶ
      if (uPp.x > 0.) for (int i = 0; i < 26; i++){ float f = float(i), t0 = .03 + .24 * h1(vec2(f, 3.)), t = uPp.x - t0; if (t < 0.) continue; float a = f * 2.4, R = uPp.y * pow(t0 / .34, 1.1); vec2 q = uHole.xy + vec2(cos(a), sin(a)) * (R + 260. * t) + vec2(0., 520. * t * t); vec2 b = abs(q - uF.xy - uF.zw * .5) - uF.zw * .5; if (max(b.x, b.y) > 0.) continue; float r = 1.2 + 2. * h1(vec2(f, 9.)); c = mix(c, vec3(.86, .92, .97), smoothstep(r + .8, r - .8, length(p - q)) * smoothstep(.75, .3, t)); }
      o = vec4(c + (h1(floor(px)) - .5) * .012, 1.); }`,
    { dpr:1.5, uniforms:{ uW0:1000, uGX:150, uGY:70, uRod:4000 }, still:7.5, cls:'mx-s-wave-soap', label:'黒い部屋の四角い枠に張ったシャボン膜。うずまく色が横じまの帯に落ち着き、下へ流れて、上のはしから黒くなる',
      setup:(S) => { const { T, U, box } = S, w = box.clientWidth, h = box.clientHeight, nar = w < 600, d = Math.min(2, devicePixelRatio || 1), m = nar ? 16 : 40, top = nar ? 74 : 62, F = [m, top, w - m * 2, h - top - (nar ? 26 : 30)], say = caption(box, 'mx-s-wave-lt'); U.uW0.value = w; U.uF = { value:new T.Vector4(...F) }; U.uHole = { value:new T.Vector3(0, 0, 0) }; U.uPp = { value:new T.Vector4(0, Math.max(w, h) * 1.25, 0, 0) };
        const GX = nar ? 84 : 168, GY = Math.round(GX * F[3] / F[2]), N = GX * GY; U.uGX.value = GX; U.uGY.value = GY;
        // 厚さから色へ：表と裏の光の重なりを、波長ごとに足して、目の感じ方で赤緑青にする
        const LN = 1024, lut = halfTex(T, LN, 1), G = (x, a, m0, s1, s2) => a * Math.exp(-.5 * ((x - m0) / (x < m0 ? s1 : s2)) ** 2); let wx = 0, wy = 0, wz = 0; const spec = []; for (let l = 385; l <= 720; l += 5){ const X = G(l, 1.056, 599.8, 37.9, 31) + G(l, .362, 442, 16, 26.7) - G(l, .065, 501.1, 20.4, 26.2), Y = G(l, .821, 568.8, 46.9, 40.5) + G(l, .286, 530.9, 16.3, 31.1), Z = G(l, 1.217, 437, 11.8, 36) + G(l, .681, 459, 26, 13.8); spec.push([l, X, Y, Z]); wx += X; wy += Y; wz += Z; }
        for (let i = 0; i < LN; i++){ const th = i / LN * 1500; let X = 0, Y = 0, Z = 0; for (const [l, a, b, c] of spec){ const r = Math.sin(TAU * 1.33 * th / l) ** 2; X += a * r; Y += b * r; Z += c * r; } X *= .9505 / wx; Y /= wy; Z *= 1.089 / wz; lut.put(i, Math.max(0, 3.2406 * X - 1.5372 * Y - .4986 * Z), Math.max(0, -.9689 * X + 1.8758 * Y + .0415 * Z), Math.max(0, .0557 * X - .204 * Y + 1.057 * Z), 1); } lut.t.needsUpdate = true; U.uL = { value:lut.t };
        // 流れ：厚い所は重くて沈み、薄い所は軽くて昇る
        let u = new Float32Array(N), v = new Float32Array(N), q = new Float32Array(N), u2 = new Float32Array(N), v2 = new Float32Array(N), q2 = new Float32Array(N); const p = new Float32Array(N), dv = new Float32Array(N), tex = halfTex(T, GX, GY); U.uH = { value:tex.t }; S.offs.push(() => { tex.t.dispose(); lut.t.dispose(); });
        const target = (y, a) => { const z = Math.max(0, y - a * .46); return 5 + (1080 - 560 * a) * Math.pow(z, 1.08) * (1 + .25 * a); }; let age = 0, seed = 1, z0 = 0;
        const fill = (s) => { for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++){ const k = j * GX + i, x = i / GX * F[2] / F[3], y = j / GY; q[k] = 430 + y * 430 + 230 * fbm(x * 2.6 + s * 7, y * 1.7, s, 3) + 200 * noise(x * 5 + s, y * .9, 4); u[k] = v[k] = p[k] = 0; } };
        const adv = (A, B, dt) => { for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++){ const k = j * GX + i; let x = i - u[k] * dt, y = j - v[k] * dt; x = x < 0 ? 0 : x > GX - 1.001 ? GX - 1.001 : x; y = y < 0 ? 0 : y > GY - 1.001 ? GY - 1.001 : y; const a = x | 0, b = y | 0, fx = x - a, fy = y - b, o = b * GX + a; B[k] = (A[o] * (1 - fx) + A[o + 1] * fx) * (1 - fy) + (A[o + GX] * (1 - fx) + A[o + GX + 1] * fx) * fy; } };
        const step = (dt) => { age += dt; const a = clamp((age - .5) / 13), dmp = Math.exp(-dt * lerp(.5, 1.5, a)), R0 = GY / 100;
          for (let j = 0; j < GY; j++){ let s = 0; const o = j * GX; for (let i = 0; i < GX; i++) s += q[o + i]; s /= GX; for (let i = 0; i < GX; i++){ v[o + i] = (v[o + i] + dt * (q[o + i] - s) * 1.25 * R0) * dmp; u[o + i] *= dmp; } }
          if (S.ptr.over){ const X = (S.ptr.px - F[0]) / F[2] * GX, Y = (S.ptr.py - F[1]) / F[3] * GY, L = S.ptr.lx == null ? [X, Y] : [S.ptr.lx, S.ptr.ly], vx = (X - L[0]) / dt, vy = (Y - L[1]) / dt; S.ptr.lx = X; S.ptr.ly = Y; const r = 5; for (let j = Math.max(1, Y - r | 0); j < Math.min(GY - 1, Y + r); j++) for (let i = Math.max(1, X - r | 0); i < Math.min(GX - 1, X + r); i++){ const g = Math.exp(-((i - X) ** 2 + (j - Y) ** 2) / 9) * .5, k = j * GX + i; u[k] = lerp(u[k], clamp(vx, -60, 60), g); v[k] = lerp(v[k], clamp(vy, -60, 60), g); } } else S.ptr.lx = null;
          for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++){ const k = j * GX + i; dv[k] = ((i < GX - 1 ? u[k + 1] : 0) - (i ? u[k - 1] : 0) + (j < GY - 1 ? v[k + GX] : 0) - (j ? v[k - GX] : 0)) * .5; }
          for (let n = 0; n < 12; n++) for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++){ const k = j * GX + i, c = p[k]; p[k] = c + 1.6 * (((i ? p[k - 1] : c) + (i < GX - 1 ? p[k + 1] : c) + (j ? p[k - GX] : c) + (j < GY - 1 ? p[k + GX] : c) - dv[k]) * .25 - c); }
          for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++){ const k = j * GX + i, c = p[k]; u[k] = i && i < GX - 1 ? u[k] - ((p[k + 1]) - (p[k - 1])) * .5 : 0; v[k] = j && j < GY - 1 ? v[k] - (p[k + GX] - p[k - GX]) * .5 : 0; }
          adv(u, u2, dt); adv(v, v2, dt); adv(q, q2, dt); [u, u2, v, v2, q, q2] = [u2, u, v2, v, q2, q];
          // 全体は、決まった速さで薄くなる。下と左右のふちでは、ところどころが先に薄くなる
          const k1 = 1 - Math.exp(-dt * lerp(.16, .75, sm(0, .5, a)));
          const kb = 1 - Math.exp(-dt * .1);
          for (let j = 0; j < GY; j++){ const y = (j + .5) / GY, H = target(y, a), eL = noise(y * 9, age * .9, 1), eR = noise(y * 9, age * .9, 8); let mean = 0; for (let i = 0; i < GX; i++) mean += q[j * GX + i]; const sh = (H - mean / GX) * k1; for (let i = 0; i < GX; i++){ const k = j * GX + i; q[k] = Math.max(4, q[k] + sh + (H - q[k]) * kb); const eg = Math.min(i, GX - 1 - i), fl = GY - 1 - j, s = eg < 4 ? (i < 4 ? eL : eR) : fl < 5 ? noise(i / GY * 5, age * .5, 15) : 0; if (s > .1) q[k] += (H * .55 - q[k]) * dt * 11 * (1 - Math.min(eg < 4 ? eg / 4 : 9, fl / 5, 1)) * Math.min(1, (s - .1) * 3.4); } } };
        const upl = () => { for (let k = 0; k < N; k++) tex.d[k * 4] = T.DataUtils.toHalfFloat(q[k]); tex.t.needsUpdate = true; };
        // 枠と、膜を張る棒
        const px = (W, H, f) => { const c = sprite(W, H, d, f); c.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`; box.append(c); return c; };
        px(w, h, (g) => { const wire = (lw, col, o) => { g.strokeStyle = col; g.lineWidth = lw; g.strokeRect(F[0] + o, F[1] + o, F[2], F[3]); }; wire(5, '#1b1e21', 0); wire(3.4, '#7e878d', 0); wire(1.1, '#e9eef0', -.8); g.strokeStyle = '#7e878d'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(w / 2, F[1] + F[3]); g.lineTo(w / 2, h); g.stroke(); g.strokeStyle = '#e9eef0'; g.lineWidth = 1; g.beginPath(); g.moveTo(w / 2 - .8, F[1] + F[3]); g.lineTo(w / 2 - .8, h); g.stroke();
          for (const s of [.18, .43, .71, .9]){ g.fillStyle = 'rgba(190,205,212,.35)'; g.beginPath(); g.ellipse(F[0] + F[2] * s, F[1] + F[3] + 3, 9, 3.4, 0, 0, TAU); g.fill(); } });
        const rod = px(10, F[3] + 22, (g) => { const q = g.createLinearGradient(1, 0, 9, 0); q.addColorStop(0, '#4c5357'); q.addColorStop(.35, '#f4f7f8'); q.addColorStop(.6, '#9aa3a8'); q.addColorStop(1, '#2c3134'); g.fillStyle = q; g.beginPath(); g.roundRect(1, 0, 8, F[3] + 22, 4); g.fill(); });
        const LIFE = 14.2, POP = .34, WAIT = .08, DRAW = 1.35, CYC = LIFE + POP + WAIT + DRAW; let acc = 0, t0 = 0, black = 0, cy = 0; fill(1); for (let i = 0; i < 46; i++) step(1 / 30); const A0 = age; upl();
        const hole = [F[0] + F[2] * .63, F[1] + F[3] * .16];
        S.sim = (dt, time) => { t0 += dt; if (t0 >= CYC) t0 -= CYC; const s = t0;
          const pop = s - LIFE, dr = s - LIFE - POP - WAIT; U.uPp.value.x = pop > 0 && pop < 1.1 ? pop : 0; U.uHole.value.set(...hole, pop > 0 && dr < 0 ? 2 + Math.max(w, h) * 1.25 * Math.pow(clamp(pop / POP), 1.1) : 0);
          if (dr >= 0){ if (cy === 0){ cy = 1; age = 0; fill(++seed); } const k = ease.inOutSine(clamp(dr / DRAW)); U.uRod.value = F[0] + F[2] * k; rod.style.opacity = sm(0, .08, dr) * (1 - sm(DRAW - .06, DRAW, dr)); rod.style.transform = `translate(${U.uRod.value - 5}px,${F[1] - 11}px)`; } else { cy = 0; U.uRod.value = 4000; rod.style.opacity = 0; }
          acc += dt; if (acc >= 1 / 30 && !(pop > 0 && dr < 0)){ acc = Math.min(acc - 1 / 30, 1 / 30); step(1 / 30); upl(); let b = 0; for (let k = 0; k < N; k += 7) if (q[k] < 30) b += 7; black = b / N; }
          say(pop > 0 && dr < 0 ? '黒い所から、割れる' : dr >= 0 ? '棒が、新しい膜を張る' : black < .04 ? '厚い所は沈み、薄い所は昇る<small>膜をなぞると、色が混ざる</small>' : `黒い膜：全体の ${Math.round(black * 100)}%<small>なくなったのではない。色の帯より、ずっと薄い膜</small>`); }; S.sim(0, 0); } }),
  recipe:[['色', '厚さ d の膜で強まる光の量は sin²(2π×1.33×d÷波長)。385〜720nm を足して赤緑青にする'], ['厚さ', '張った時は約430〜860nm。13秒かけて、上のはし 約5nm、下のはし約350nm まで薄くなる'], ['流れ', '168×約80の格子（スマホ84×約97）を1秒に30回解く。厚い所は沈み、薄い所は昇る'], ['黒く見える所', '厚さ30nm より薄い所を数えて、割合を出す'], ['割れ方', '0.34秒で穴が広がり、ふちの液がしずくになって飛ぶ。すぐに棒が1.35秒で左から右へ張り直す'], ['1周', '約16秒']],
  reduce:'色の帯が並び、上が黒くなりはじめた1枚で止めます。',
  prompt:`黒い部屋に置いた四角い針金の枠に、シャボン膜が張ってある画面を、WebGL のシェーダーと簡単な流れの計算で作ってください。
・主役：厚さで決まる色の帯が、下へ動きながら広がり、上のはしから黒くなること。
・色は手で選ばず、計算で出す。厚さ d（ナノメートル）で、波長 L の光がはね返る量は sin²(2π×1.33×d/L)。385〜720nm の波長を足して、人の目の感じ方で赤・緑・青に直し、厚さ0〜1500nm の色の表を作る。0nm の近くは黒、100nm くらいが白、その下が黄・赤紫・青・緑とくり返す。
・厚さの分布は、168×80 くらいの格子で流れを解いて動かす。その段の平均より厚い所は下へ、薄い所は上へ押す。張ったばかりの時は、厚さ430〜860nm のむらがあって、色がうずを巻く。だんだん横じまに落ち着く。下と左右のふちでは、ところどころ先に薄くなった所が、煙のように昇る。
・13秒かけて、上は約5nm、下は約350nm まで薄くする。黒い所が上から増える。
・14.2秒で、黒い所に穴があき、0.34秒で全体が割れる。穴のふちは太く明るくし、しずくを26個ほど飛ばす。すぐに、金属の棒が左から右へ1.35秒で動き、うしろに新しい膜を張る。
・明かりは左寄りの大きな柔らかい明かり1つと、右はしの細い明かり。枠は細い銀の針金で、下の真ん中の細い柱で立てる。背景は #050608。
・膜をなぞると、その場所の流れが押されて、色が混ざる。左上には、黒い膜の割合を出す。`,
  code:`// 厚さ d(nm) から色へ：表と裏の光の重なりを、波長ごとに足す
for (let L = 385; L <= 720; L += 5){
  const r = Math.sin(2 * PI * 1.33 * d / L) ** 2;   // 0 に近い厚さでは、どの色も 0 ＝ 黒
  X += eyeX(L) * r; Y += eyeY(L) * r; Z += eyeZ(L) * r;
}
// 流れ：同じ高さの平均より厚ければ沈み、薄ければ昇る
vy[k] += dt * (thickness[k] - rowMean[y]) * lift;
thickness[k] += (target(y, age) - thickness[k]) * rate;` });

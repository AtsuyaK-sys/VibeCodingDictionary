/* ---------- 銭湯 ---------- 湯がたまる水面が、桶にのせた時刻を運んでくる */
IT.bath = { name:'銭湯に湯がたまり、浮いた桶が回って、開店の時刻を見せる', en:'Filling the Bath', h:540, wide:true, tags:['タイル', '水面', '屈折', '開店の知らせ'],
  init:(el) => heroGL(el, 'bath', 7.4, `
    <h3 class="sr-only">うきぐも湯。きょうは15時から。</h3>
    <div class="bk" aria-hidden="true"><p class="fa">準備中</p><p class="fb">15:00<small>から</small></p></div>
    <div class="pl"><p class="nm">うきぐも湯</p><p class="ad">大人 480円　薪で沸かしています</p><button type="button" aria-expanded="false">道順を見る</button><p class="rt">鳴瀬川ぞいに、駅から歩いて6分</p></div>`, `
uniform sampler2D tx; uniform float uRip[2];
float h1(float p){ return fract(sin(p * 127.1) * 43758.5453); }
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ return n2(p) * .55 + n2(p * 2.1 + 7.) * .28 + n2(p * 4.3 + 3.) * .17; }
// 水面の高さ（p.x は画素、上が+）
float wave(float x, float k){ return uA * (3.2 * sin(x * .021 + uT * 2.6) + 2.2 * sin(x * .047 - uT * 3.9 + 1.) + 1.2 * sin(x * .11 + uT * 5.3) + 9. * k * exp(-abs(x - uSx) * .012) * sin(abs(x - uSx) * .09 - uT * 11.)); }
// タイルの壁。q は画素（左上から）
vec3 tiles(vec2 q){
  vec2 c = q / uTile, i = floor(c), f = fract(c); float r = h2(i), bl = 0.; vec2 m = i - uOrg; if (m.x >= 0. && m.y >= 0. && m.x < 19. && m.y < 20.) bl = step(.5, texture2D(tx, (m + .5) / vec2(19., 20.)).r);
  vec3 wh = mix(vec3(.925, .935, .915), vec3(.985, .985, .965), r), nv = mix(vec3(.075, .16, .36), vec3(.12, .24, .47), r * r), col = mix(wh, nv, bl);
  float px = 1.5 / uTile, e = min(min(f.x, 1. - f.x), min(f.y, 1. - f.y)), g = smoothstep(.028, .028 + px, e);
  col += (smoothstep(.12, .04, f.y) + .5 * smoothstep(.1, .04, f.x)) * mix(.05, .16, bl) * g; col -= (smoothstep(.12, .03, 1. - f.y) + .5 * smoothstep(.1, .03, 1. - f.x)) * .09 * g;
  vec2 u = (q + (r - .5) * 9.) / uH; float win = smoothstep(.0, .05, sin((u.x * 1.2 + u.y * .9) * 3. + 2.1) - .86); col += win * mix(.05, .13, bl);   // 高い窓の写りこみ
  return mix(vec3(.80, .81, .78), col, g);
}
// 桶。q は桶の中心からの画素（上が+）。a が 0 なら桶の外
vec4 tub(vec2 q){
  float R = uB, H = uB * .82, y = q.y / H, hw = R * (1. + .07 * y), ry = R * .13; vec2 t = vec2(q.x / hw, (q.y - H * .5) / ry); float top = length(t), body = step(abs(q.x), hw) * step(-H * .5 - ry * .7 * sqrt(max(0., 1. - t.x * t.x)), q.y) * step(q.y, H * .5);
  if (top > 1. && body < .5) return vec4(0.);
  float s = asin(clamp(t.x, -1., 1.)), th = s + uSpin, k = th * 3.5, id = floor(k), f = fract(k), gr = fb(vec2(id * 9. + f * 2.5, q.y * .02)) ;
  vec3 wood = mix(vec3(.80, .60, .37), vec3(.93, .77, .54), h1(id) * .6 + gr * .5); wood *= .93 + .07 * sin((f * 7. + gr * 9.)); wood *= 1. - .3 * smoothstep(.06, .0, min(f, 1. - f) * cos(s));
  float lit = .5 + .56 * pow(max(0., cos(s + .55)), .8); wood *= lit;
  float cv = ry * .7 * sqrt(max(0., 1. - t.x * t.x)), yy = q.y + cv; for (int i = 0; i < 2; i++){ float hy = i == 0 ? H * .36 : -H * .30, d = abs(yy - hy) / (H * .05); if (d < 1.){ vec3 cu = mix(vec3(.50, .27, .15), vec3(.95, .68, .46), pow(max(0., cos(s + .7)), 5.)); wood = cu * (1. - .35 * d * d) * (.75 + .25 * lit); } else wood *= 1. - .22 * smoothstep(2., 1., d) * step(yy, hy); }
  if (top < 1.){ vec3 rim = vec3(.96, .83, .62) * (.86 + .14 * lit), in_ = mix(vec3(.34, .21, .12), vec3(.66, .46, .28), smoothstep(-1., 1., t.y) * .8 + t.x * .15); wood = mix(in_, rim, smoothstep(.86, .885, top)); }
  return vec4(wood, 1.);
}
vec4 tubAt(vec2 p){ vec2 q = p - uBp; float c = cos(uTilt), s = sin(uTilt); return tub(vec2(c * q.x + s * q.y, -s * q.x + c * q.y)); }
void mainImage(out vec4 o, in vec2 fc){
  float sc = uRes.y / uH; vec2 p = fc / sc; float W = uRes.x / sc, H = uH; vec2 q = vec2(p.x, H - p.y);
  float s0 = uL + wave(p.x, uF), band = uH * .032, back = s0 + band + uA * 2. * sin(p.x * .03 - uT * 2.);
  vec3 c = tiles(q); c *= .97 + .05 * smoothstep(0., 1., p.y / H);
  // 湯口から落ちる湯
  float sx = p.x - uSx, sw = uB * .11 * (1. - .22 * smoothstep(H, uL, p.y)), st = step(abs(sx), sw + 1.4 * sin(p.y * .05 + uT * 13.)) * step(uL, p.y) * step(H * 1.02 - uFall * H * 1.05, p.y) * step(p.y, H * uEnd);
  vec4 b = tubAt(p); float sh = tubAt(p + vec2(-uB * .1, uB * .06)).a;
  if (p.y > s0){
    c *= 1. - .16 * sh; if (st > .5){ float v = sx / sw, a = n2(vec2(v * 3., p.y * .013 + uT * 7.)), d = pow(abs(v), 3.); vec3 wt = tiles(q + vec2(v * 16., 0.)); c = mix(wt * vec3(.78, .93, .93), vec3(1.), .25 + .5 * smoothstep(.55, .8, a) + .2 * d); }
    if (p.y < back && uL > 2.){ float v = (p.y - s0) / band; vec2 m = vec2(q.x + 7. * uA * sin(p.y * .6 + uT * 3. + p.x * .02), H - (uL + band + (1. - v) * band * 9.)); vec3 rf = tiles(m); vec4 br = tubAt(vec2(m.x, uL + band + (1. - v) * uB * .5)); rf = mix(rf, br.rgb, br.a * .8); c = mix(vec3(.30, .60, .61), rf, .42 + .25 * v); c += .3 * smoothstep(.75, 1., n2(vec2(p.x * .05 + uT * .7, v * 3. + uT))) ; }
    c = mix(c, b.rgb, b.a);
    if (p.y < s0 + 2.2 && uL > 2.) c = mix(c, vec3(1.), .75);
  } else {
    float d = (s0 - p.y), near = exp(-d * .012), k = .35 + uA * .65; vec2 u = q;
    u.x += k * (uH * .030 + uH * .016 * sin(p.y * .055 + uT * 2.1) * (.5 + near) + 5. * sin(p.y * .13 - uT * 3.3 + p.x * .01)); u.y += k * (4. * sin(p.x * .03 + uT * 1.7) + 3. * sin(p.x * .07 - uT * 2.4)) - d * .1;
    c = tiles(u); vec4 bb = tubAt(vec2(p.x + (u.x - q.x) * .55 - uH * .016, p.y)); float bs = tubAt(vec2(p.x + (u.x - q.x) - uB * .12, p.y + uB * .1)).a; c *= 1. - .22 * bs;
    // 湯の底でゆれる光：2枚のむらの差が小さい所だけ明るくする
    vec2 w = p * .021; float a1 = fb(w + vec2(uT * .23, uT * .11)), a2 = fb(w * 1.07 + vec2(-uT * .19, uT * .16) + 5.), ca = pow(1. - clamp(abs(a1 - a2) * 5.5, 0., 1.), 5.); c += ca * .30 * (.35 + .65 * exp(-d * .004)) * (1. - bs * .6);
    c = mix(c, bb.rgb, bb.a); float dp = clamp(d / H, 0., 1.); c *= mix(vec3(.74, .95, .93), vec3(.33, .70, .74), pow(dp * 1.9, .7)); c += vec3(.02, .05, .05);
    float f = abs(sx) / (uB * .3); if (uF > .01 && f < 1.){ float z = n2(vec2(sx * .12, p.y * .06 + uT * 5.)) * n2(vec2(sx * .3 + 3., p.y * .16 + uT * 7.)); c = mix(c, vec3(.93, 1., .99), uF * smoothstep(.22, .5, z * (1.2 - f)) * exp(-d * .02)); }
    c = mix(c, vec3(.16, .42, .45), .55 * smoothstep(5., 0., d));
  }
  // 湯気
  float y = p.y - uL, sg = fb(vec2(p.x * .006 + .3 * sin(uT * .3), y * .009 - uT * .16)) * fb(vec2(p.x * .013 + 4., y * .012 - uT * .27)); c = mix(c, vec3(.98, .99, .975), uSt * smoothstep(.16, .5, sg) * smoothstep(-6., 60., y) * smoothstep(uH * .62, uH * .1, y));
  o = vec4(c, 1.);
}`.replace('uniform float uRip[2];', ''), { uH:540, uTile:21.6, uOrg:[3, 3], uL:0, uA:0, uB:100, uBp:[0, 0], uTilt:0, uSpin:0, uSx:0, uFall:0, uEnd:2, uF:0, uSt:0 }, (S) => {
    const { T:T3, w, h, nar, $, set } = S, YU = '........####.......|.........###.......|.###.....###.......|####....#######....|####..###########..|###..#############.|########.####.####.|#######..####..####|######...####..####|#####....####..####|####..#..####..####|####.###.####..####|####.#############.|####..############.|####...##########..|.###...########....|.......####........|......#####........|......####.........|.......##..........'.split('|');
    const px = new Uint8Array(19 * 20 * 4); YU.forEach((s, y) => [...s].forEach((c, x) => { px[(y * 19 + x) * 4] = c === '#' ? 255 : 0; px[(y * 19 + x) * 4 + 3] = 255; })); const tx = new T3.DataTexture(px, 19, 20); tx.magFilter = tx.minFilter = T3.NearestFilter; tx.needsUpdate = true; S.U.tx = { value:tx }; S.offs2 = tx;
    const tile = nar ? w / 21 : w / 44, B = nar ? 64 : 112, bh = B * .82, bx = w * (nar ? .5 : .72), full = h * (nar ? .33 : .44), sx = w * (nar ? .88 : .925);
    set('uH', h); set('uTile', tile); set('uOrg', nar ? 1 : 3, nar ? 3 : 3); set('uB', B); set('uSx', sx);
    const bk = $('.bk'), pl = $('.pl'), btn = $('button'), rt = $('.rt'), tl = new Spring(0, .62, .16), by = new Spring(0, 1.1, .3); bk.style.setProperty('--r', B * .98 + 'px'); let bump = 0;
    btn.onclick = () => { S.skip(); const p = btn.getAttribute('aria-expanded') !== 'true'; btn.setAttribute('aria-expanded', p); rt.classList.toggle('on', p); };
    S.reset = () => { tl.x = tl.v = 0; bump = 0; };
    S.draw = (t, dt) => {
      const L = full * track([[.55, 0], [5.4, 1, ease.inOutSine]], t), F = sm(.5, .8, t) * (1 - sm(5.0, 5.5, t)), draft = bh * .30, floorY = bh * .5 + B * .09 + 4, fl = L + bh * .5 - draft, on = sm(0, 26, fl - floorY + 13), A = sm(.5, 1.4, t) * lerp(1, .32, sm(5.2, 7.2, t)); // 底についている間は floorY、浮いたら水面に従う
      if (dt){ tl.to = on * (.05 * sin(t * 1.5) * A - .05 * F); if (on > .3 && !bump){ bump = 1; tl.v += .55; } tl.step(dt); }
      const y = max(floorY, fl) + on * A * 5 * sin(t * 2.1), x = bx + on * (nar ? 5 : 14) * sin(t * .8 - 1) - on * F * 6, sp = pr(t, 3.0, 2.5, ease.inOutSine) * PI + on * .05 * sin(t * .9);
      set('uL', L); set('uA', A); set('uF', F); set('uBp', x, y); set('uTilt', tl.x); set('uSpin', sp); set('uFall', clamp((t - .2) / .38)); set('uEnd', 1.05 - 1.1 * clamp((t - 5) / .4) * (1)); set('uSt', .85 * sm(1.4, 5.5, t));
      bk.style.transform = `translate(${x}px, ${h - y}px) rotate(${-tl.x}rad)`; bk.style.setProperty('--a', sp + 'rad');
      const k = pr(t, 5.5, .9, ease.outQuint); pl.style.transform = `translateY(${(1 - k) * -120}%)`; pl.style.visibility = k > 0 ? 'visible' : 'hidden'; };
  }) };

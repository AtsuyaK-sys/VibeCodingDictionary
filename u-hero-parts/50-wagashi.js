/* ---------- 和菓子屋 ---------- 丸い生地を少しずつ回し、へらで筋を1本ずつ入れると花になる */
IT.wagashi = { name:'和菓子屋：へらが16本の筋を入れて、丸い生地が菊になる', en:'Sixteen Presses', h:540, wide:true, tags:['和菓子', '縦書き', '手の仕事', '刻む'],
  init:(el) => heroGL(el, 'wagashi', 6.6, `
    <h3 class="sr-only">十六の筋で、菊になる。</h3><p class="h" aria-hidden="true">十六の<span>筋で、</span><br>菊になる。</p>
    <p class="nm">菓子処　くるみ坂</p>
    <fieldset><legend class="sr-only">今月の三つ</legend>${[['菊', '十六筋'], ['梅', '五筋'], ['柚子', '八筋']].map(([a, b], i) => `<label><input type="radio" name="wg${floor(performance.now())}" value="${i}"${i ? '' : ' checked'}><span><b>${a}</b>${b}</span></label>`).join('')}</fieldset>
    <p class="ld">今月の主菓子は、三つ。<br>一つ三百八十円、朝十時から。</p>`, `
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ return n2(p) * .55 + n2(p * 2.1 + 7.) * .28 + n2(p * 4.3 + 3.) * .17; }
// いちばん近い筋からの、角度の近さ（1＝筋の底、0＝花びらの真ん中）と、その筋の深さ
vec2 groove(vec2 q){ float seg = 6.2831853 / uN, a = atan(q.y, q.x) - uRot, k = floor(a / seg + .5), id = mod(k, uN), dep = clamp(uDone - id, 0., 1.); return vec2(1. - abs(a - k * seg) / (seg * .5), dep * uDeep); }
// 高さ。半径1の、つぶれた玉
float core(vec2 q){ float r = length(q) / .19; return r < 1. ? uCore * (.085 * sqrt(1. - r * r) + .05 * n2(q * 46.) + .03 * n2(q * 90.)) : 0.; }
float hgt(vec2 q){
  float r = length(q); if (r > 1.08) return 0.; vec2 g = groove(q); float v = g.x * g.x * g.x, rr = r * (1. + .085 * g.y * pow(g.x, 5.)); if (rr >= 1.) return 0.;
  float h = .56 * sqrt(1. - pow(rr, 2.7)); h *= 1. - .40 * g.y * v * smoothstep(.0, .42, r); h -= .10 * uDim * exp(-r * r * 26.); return h + core(q);
}
const vec3 L = vec3(-.62, .55, .56);
float shade(vec2 q, float z){ float s = 1., t = .03; for (int i = 0; i < 15; i++){ float d = z + L.z * t - hgt(q + L.xy * t); s = min(s, .5 + 7. * d / (t + .12)); t += .055 + t * .05; } return clamp(s, 0., 1.); }
void mainImage(out vec4 o, in vec2 fc){
  float sc = uRes.y / uH; vec2 p = fc / sc, q = (p - uC) / uR; float e = 1.4 / uR, r = length(q);
  // 敷いた紙：小豆色。うすい繊維のむらと、上から落ちる光
  float fib = fb(vec2(p.x * .02 + 3. * n2(p * .012), p.y * .22)) * .5 + fb(vec2(p.x * .3, p.y * .018)) * .5; vec3 pa = mix(vec3(.345, .118, .135), vec3(.415, .152, .165), fib); pa *= .80 + .42 * smoothstep(1.5, -.2, length((p / vec2(uRes.x / sc, uH)) - vec2(.30, .86)));
  // 皿：黒に近い漆。ふちだけが光る
  vec2 pc = q - vec2(.02, -.03); float pr = length(pc), PR = 1.30; vec3 bg = pa; float dsh = smoothstep(1.34, 1.0, length(pc - vec2(.10, -.12)) / 1.10); bg *= 1. - .55 * dsh;
  if (pr < PR){ vec2 pn = pc / pr; float edge = smoothstep(PR - .10, PR - .03, pr), lit = dot(pn, normalize(L.xy)); vec3 lac = vec3(.075, .045, .045) + vec3(.10, .055, .05) * smoothstep(1.3, -.6, length(pc - vec2(-.7, .75))); lac = mix(lac, vec3(.13, .07, .065) + vec3(.55, .42, .36) * pow(max(0., -lit), 3.) * .35 + vec3(.6, .48, .42) * pow(max(0., lit), 5.) * .5, edge * (1. - smoothstep(PR - .02, PR, pr)) ); bg = mix(lac, bg, smoothstep(PR - e, PR, pr)); }
  float z = hgt(q), s = shade(q + (z > 0. ? vec2(0.) : vec2(0.)), z); vec3 c;
  if (z > 0.){
    vec2 g = groove(q); vec3 n = normalize(vec3(hgt(q - vec2(e, 0)) - hgt(q + vec2(e, 0)), hgt(q - vec2(0, e)) - hgt(q + vec2(0, e)), 2. * e)); float gr = n2(p * 1.5) - .5; n = normalize(n + vec3(gr, n2(p * 1.5 + 9.) - .5, 0.) * .05);
    vec3 al = mix(uCa, uCb, smoothstep(.12, .95, r + .10 * (fb(q * 3.) - .5))); al = mix(al, uCa * vec3(1., .86, .86), .35 * g.y * pow(g.x, 6.)); bool co = length(q) < .185 && uCore > .02; if (co) al = mix(uCc * .95, uCc * 1.3, n2(q * 60.));
    float d = max(0., dot(n, L)), w = max(0., (dot(n, L) + .45) / 1.45), ao = 1. - .34 * g.y * pow(g.x, 3.) * smoothstep(0., .4, r); vec3 warm = mix(vec3(1.), vec3(1., .72, .66), .75);
    c = al * (vec3(1.0, .965, .90) * d * s * .50 + warm * w * .26 * (.5 + .5 * s) + vec3(.47, .42, .43) * ao * (.5 + .5 * n.z)); c += al * vec3(.55, .16, .12) * (smoothstep(.0, .6, 1. - s) * .30 + .20 * g.y * pow(g.x, 3.)) * (.4 + w);   // 影の中へ、色がにじむ
    vec3 hv = normalize(L + vec3(0., 0., 1.)); c += .10 * pow(max(0., dot(n, hv)), 22.) * s; float ed = smoothstep(1., .985, r * (1. + .085 * g.y * pow(g.x, 5.))); c = mix(bg * .4, c, ed);
  } else c = bg * (.32 + .68 * s);
  // へら：先が細く薄く、腹がふくらみ、手もとでまた細くなる。少し反らせる。先が筋に当たり、離れるほど影が遠くなる
  vec2 dir = vec2(cos(uTa), sin(uTa)); for (int k = 0; k < 2; k++){ vec2 b = q - (k == 0 ? vec2(.10, -.10) * (1. + uLift * 5.) : vec2(-.03, .05) * uLift * 2.); float x = dot(b, dir) - uTx, y = dot(b, vec2(-dir.y, dir.x)) + .085 * smoothstep(.1, 1.5, x) * x, hw = (1. + .10 * uLift) * mix(mix(.022, .128, smoothstep(0., .50, x)), .074, smoothstep(.55, 1.15, x)), bl = k == 0 ? .03 + .10 * uLift : e; float m = smoothstep(hw + bl, hw - bl * .2, abs(y)) * smoothstep(0. - bl, bl, x);
    if (k == 0) c *= 1. - .55 * m * (1. - .4 * uLift); else { float gr = fb(vec2(x * 2.2, y * 34.)), up = step(0., y); vec3 wd = mix(vec3(.70, .50, .30), vec3(.88, .70, .47), gr); float tip = 1. - smoothstep(.10, .52, x), rd = abs(y) / hw, rl = sqrt(max(0., 1. - rd * rd)); wd *= mix(mix(.62, 1.12, smoothstep(-1., .9, y / hw)), 1.16 - .22 * smoothstep(.0, .5, x), tip); wd += .13 * pow(rl, 3.) * smoothstep(.45, .1, abs(y / hw - .38)) * (1. - tip); wd *= 1. - .34 * smoothstep(.72, 1., rd); c = mix(c, wd, m); } }
  o = vec4(pow(clamp(c, 0., 1.), vec3(.92)), 1.);
}`, { uH:540, uC:[0, 0], uR:200, uN:16, uDone:0, uDeep:1, uRot:0, uCore:0, uDim:0, uTa:-.62, uTx:0, uLift:0, uCa:[0, 0, 0], uCb:[0, 0, 0], uCc:[0, 0, 0] }, (S) => {
    const { w, h, nar, $, $$, set } = S, R = nar ? w * .435 : min(h * .375, w * .23), TA = nar ? -.95 : -.62, hx = (s) => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
    set('uH', h); set('uR', R); set('uC', nar ? w * .5 : w * .63, nar ? h * .345 : h * .5); set('uTa', TA);
    const K = [{ n:16, a:'#ee9aa4', b:'#fdf6ee', c:'#e8b338' }, { n:5, a:'#f3b9bd', b:'#d9566e', c:'#f0c558' }, { n:8, a:'#f6c33e', b:'#fbe08a', c:'#6f8f3f' }].map(o => ({ ...o, a:hx(o.a), b:hx(o.b), c:hx(o.c) }));
    // 1本ごとの時間：はじめの2本はゆっくり、だんだん速く
    const plan = (n, t0, slow) => { const at = []; let t = t0; for (let i = 0; i < n; i++){ const d = max(slow ? .2 : .19, (slow ? .52 : .3) - i * .06); at.push([t, d]); t += d; } return { at, end:t }; };
    let kind = 0, prev = 0, pl = plan(16, .55, true), born = -9; const first = pl;
    S.end = first.end + 1.9;
    $$('input').forEach(e => e.onchange = () => { S.skip(); prev = kind; kind = +e.value; title(); born = S.T; pl = plan(K[kind].n, S.T + .5, false); if (S.rm){ S.T += pl.end - S.T + 1.2; } S.redraw(); });
    const TT = $('.h'), H3 = $('h3'), NM = [['十六', '菊'], ['五つ', '梅'], ['八つ', '柚子']], title = () => { const [a, b] = NM[kind]; TT.innerHTML = `${a}の<span>筋で、</span><br>${b}になる。`; TT.classList.toggle('lg', b.length > 1); H3.textContent = `${a}の筋で、${b}になる。`; }, rest = [$('.nm'), $('.ld'), $('fieldset')];
    S.reset = () => { kind = 0; born = -9; pl = first; $$('input')[0].checked = true; title(); };
    S.draw = (t) => {
      const fresh = t - born < .42 && born > 0, k = K[fresh ? prev : kind], A = pl.at, N = k.n, seg = TAU / N; let done = 0, rot = 0, lift = 1, near = 0;
      if (!fresh){ for (let i = 0; i < N; i++){ const [a, d] = A[i], u = clamp((t - a) / d); const press = sm(.18, .5, u), turn = i < N - 1 ? ease.inOutQuad(clamp((u - .62) / .38)) : 0; done += press; rot += turn * seg; if (t >= a && t < a + d) lift = u < .5 ? 1 - sm(0, .42, u) : sm(.52, .8, u); } near = pr(t, A[0][0] - .5, .42) * (1 - pr(t, pl.end + .05, .5, ease.inCubic)); if (t > pl.end) lift = 1; }
      const e = pl.end, deep = fresh ? 1 - sm(0, .36, t - born) : 1;
      set('uN', N); set('uDone', fresh ? N : done); set('uDeep', deep); set('uRot', (fresh ? 0 : -rot) + TA); set('uTx', .10 + (1 - near) * 2.6); set('uLift', lift * .55 + (1 - near) * .4);
      const co = fresh ? deep : pr(t, e + .35, .5, (x) => ease.outBack(x, 1.4)); set('uCore', co); set('uDim', fresh ? deep : sm(.3, .9, done / N) );
      const mx = born > 0 && !fresh ? sm(.42, .7, t - born) : 1, P0 = K[prev]; for (const [u, q] of [['uCa', 'a'], ['uCb', 'b'], ['uCc', 'c']]) set(u, ...k[q].map((v, i) => lerp(born > 0 ? P0[q][i] : v, v, mx)));
      const T1 = born > 0 ? 1 : 0; rest.forEach((x, i) => { const v = T1 || pr(t, first.end + .55 + i * .18, .7); x.style.opacity = v; x.style.visibility = v > 0 ? 'visible' : 'hidden'; }); };
  }) };

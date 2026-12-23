
/* ---------- 2. しまの重なり（シェーダー・2色刷り） ---------- 刷った絵のしまを場所ごとに少しずつずらしておくと、まっすぐなしま板との差が大きな絵になる */
items.push({ name:'しまの重なり：1本分のずれが、大きな波になる', en:'Moiré Magnification', h:430, wide:true, tags:['シェーダー', 'モアレ', '2色刷り', '錯覚'],
  desc:'青いしまを刷った紙に、朱色のまっすぐなしまを刷った透明な板を重ねました。板が右へ動くのは、1.6秒にしま<b>わずか1本分</b>（5.5px）。それだけで、日の輪が1つ外へ進み（白い点が、同じ輪を追いかけます）、光のすじが回り、波が動きます。左へ戻すと、全部が同じ道を戻ります。板を上へ抜くと、紙の絵は少しも動いていなかったと分かります。大きく動いて見えるのは、2枚のしまの重なり方だけです。静かな表紙の背景や、少しの操作に大きく応える画面に使えます。',
  init:(el) => { let man = -9, now = 0, val = 0, inp = null;
    const off = MX.shade(el, `

      float tri(float x){ return abs(fract(x) - .5) * 2.; }                       // 0（しまの真ん中）〜1
      float line(float ph, float w){ float f = max(fwidth(ph) * 2., 1e-4); return 1. - smoothstep(w - f, w + f, 1. - tri(ph)); }
      // 刷った絵：しまを何本分ずらしておくか
      float pic(vec2 q){
        vec2 s = q - uSun.xy; float r = length(s), a = atan(s.y, s.x), hz = uSun.w;
        float sky = 12. * a / 6.2831853 + .5, sun = -r / uSun.z * 4.2;
        float d = max(q.y - hz, 0.) / uPit, wob = .42 * sin(q.x * .118 / uPit + d * .16) + .2 * sin(q.x * .27 / uPit - d * .3 + 1.);
        float sea = -3.4 * log(1. + d * .1) + wob * smoothstep(0., 9., d);       // 手前ほど波の幅が広い
        return q.y > hz ? sea : r < uSun.z ? sun : sky;
      }
      vec3 look(vec2 q, float zoom){
        vec3 paper = vec3(.957, .937, .886);
        float g = fract(sin(dot(floor(q * 1.3), vec2(12.99, 78.23))) * 43758.5); paper *= 1. - .035 * g;
        vec3 c = paper; vec2 m = min(q - uCard.xy, uCard.zw - q); float in1 = smoothstep(-.6, .6, min(m.x, m.y));
        float ph = q.x / uPit + pic(q);
        float e = 0.; { float hz = uSun.w, r = length(q - uSun.xy); e = max(smoothstep(1.6, .8, abs(q.y - hz)), smoothstep(1.6, .8, abs(r - uSun.z)) * step(q.y, hz)); }
        // 位相が急に変わる境目（日のふち・水平線）では、しまの太さを直接計算し直す
        float th = q.y > uSun.w ? .51 : length(q - uSun.xy) < uSun.z ? .5 : .54, A = 1. - smoothstep(th - uAA / zoom, th + uAA / zoom, 1. - tri(ph)); A = mix(1. - A, 1., e * .85) ; A = clamp(A, 0., 1.);      // 青い線の太さ：空46%・海49%・日50%
        c *= mix(vec3(1.), vec3(.13, .24, .60), A * in1 * (.95 + .05 * g));
        // しま板
        vec2 f = q - vec2(uOff, uUp), n = min(f - uFilm.xy, uFilm.zw - f); float cut = step(uCard.y, q.y), in2 = cut * smoothstep(-.6, .6, min(n.x, n.y));      // 板は、文の下の紙のふちへ差しこまれるように抜ける
        float B = smoothstep(.5 - uAA / zoom, .5 + uAA / zoom, 1. - tri(f.x / uPit)), inn = cut * smoothstep(-.6, .6, min(min(n.x - 0., n.y), uFilm.w - f.y - uFoot));
        c = mix(c, vec3(.96, .40, .28) * (1. - .04 * g), B * inn * .95);      // 下が透けない朱色：青が隠れた所は紙と朱だけで明るく、はみ出した所は暗い
        c *= mix(vec3(1.), vec3(.985, .985, .97), in2);
        float edge = in2 * (1. - smoothstep(.8, 1.8, min(n.x, n.y))); c = mix(c, vec3(1.), edge * .75);
        float sh = smoothstep(9., 0., max(max(-n.x, -n.y - 2.), 0.) ) * (1. - in2) * cut; c *= 1. - .16 * sh * step(-9., min(n.x, n.y));
        // 板の下の目もり：しま1本ごとの印
        float tk = in2 * step(uFilm.w - f.y, uFoot); c = mix(c, vec3(.99, .97, .93), tk * .82);
        return c;
      }
      void mainImage(out vec4 o, in vec2 p){
        float k = uRes.x / uW; vec2 q = vec2(p.x, uRes.y - p.y) / k; vec3 c = look(q, 1.);
        // 虫めがね
        vec2 l = q - uLens.xy; float r = length(l), R = uLens.z;
        c *= 1. - .3 * smoothstep(R + 14., R, length(l - vec2(3., 6.)));
        if (r < R + 5.){ vec3 z = look(uAt + l / uLens.w, uLens.w); z *= 1. - .22 * smoothstep(R * .7, R, r); vec3 rim = mix(vec3(.10, .11, .16), vec3(.42, .43, .48), smoothstep(-R, R, -l.x - l.y)); c = mix(c, mix(z, rim, smoothstep(R - .7, R + .7, r)), smoothstep(R + 5., R + 4., r)); }
        else { // どこを拡大しているか：元の場所の丸と、虫めがねへの線
          vec2 d = uLens.xy - uAt, e = normalize(d); float R2 = R / uLens.w + 1.5, s = dot(q - uAt, e), ln = s > R2 && s < length(d) - R - 4. ? abs(dot(q - uAt, vec2(-e.y, e.x))) : 9., m = min(ln, abs(length(q - uAt) - R2)); c = mix(c, vec3(.07, .09, .20), smoothstep(3.6, 2.6, m)); c = mix(c, vec3(1., .98, .93), smoothstep(1.7, .9, m)); }
        o = vec4(c, 1.);
      }`,
      { dpr:2, uniforms:{ uW:1000, uPit:7, uAA:.16, uOff:0, uUp:0, uFoot:0, uSun:[0, 0, 0, 0], uCard:[0, 0, 0, 0], uFilm:[0, 0, 0, 0], uLens:[0, 0, 0, 0], uAt:[0, 0] }, still:2.2, cls:'mx-s-field-moire', label:'青いしまを刷った紙に朱色のしまの板を重ねると、太陽の輪と光のすじと波が大きく動いて見える',
        setup:(S) => { const w = S.box.clientWidth, h = S.box.clientHeight, nar = w < 600, U = S.U, pit = nar ? 5 : 5.5, say = caption(S, '#16224a');
          U.uW.value = w; U.uPit.value = pit; U.uAA.value = 1 / pit / Math.min(2, devicePixelRatio || 1) * 1.1;
          const T = nar ? 62 : 58, m = nar ? 12 : 24; U.uCard.value.set(m, T, w - m, h - (nar ? 14 : 22)); const ch = h - T - 22;
          nar ? U.uSun.value.set(w * .5, h * .38, Math.min(86, w * .3), h * .62) : U.uSun.value.set(w * .57, T + ch * .43, 114, T + ch * .66);
          U.uFilm.value.set(m + 14, T + 10, w - m - 14, h - (nar ? 26 : 34));
          const R = nar ? 52 : 74; U.uLens.value.set(nar ? w - R - 22 : 122, nar ? h - R - 24 : h - R - 40, R, nar ? 5 : 5.6); U.uAt.value.set(nar ? w * .3 : w * .29, nar ? h * .76 : h * .52);
          const LOOP = 18, up = (t) => track([[0, 0], [11.6, 0], [13, -h - 30, ease.inOutCubic], [15, -h - 30], [16.6, 0, ease.inOutCubic], [LOOP, 0]], t);
          // 板の動き：右へ3本分、止まって、同じ道を左へ3本分もどる。どこでも飛ばない（1.6秒で1本分）
          const go = (t, a) => { const q = clamp(t - a, 0, 5.2), r = .4; return (q < r ? q * q / 2 / r : q > 5.2 - r ? 4.8 - (5.2 - q) ** 2 / 2 / r : q - r / 2) / 1.6; }, xs = (t) => go(t, 0) - go(t, 5.8);
          let o = 0, uy = 0, back = 0;
          const dot = document.createElement('i'); dot.className = 'mx-s-field-dot'; dot.setAttribute('aria-hidden', 'true'); S.box.append(dot);
          S.sim = (dt, t) => { now = t; const u = mod(t, LOOP), hand = t - man < 6, X = hand ? val : xs(u), Y = hand ? 0 : up(u); if (hand) back = 1; else if (back) back = Math.max(0, back - dt / 1.6);
            if (hand || back){ const k = hand ? 12 : lerp(30, 3, back); o = damp(o, X, k, dt); uy = damp(uy, Y, k, dt); } else { o = X; uy = Y; } U.uOff.value = o * pit; U.uUp.value = uy;
            say(uy < -h * .8 ? '板が無いと、絵は止まったまま' : uy < -4 ? (u < 14 ? '板をまっすぐ上へ抜く' : '板を戻す') : hand ? '板を動かした分だけ、絵が大きく動く' : u < 5 ? '板が右へ1本分ずれるたび、輪が1つ広がる' : u < 5.9 || u > 10.8 ? '板を止めると、絵も止まる' : '左へ戻すと、輪も同じだけ縮む');
            // 白い点は、同じ輪を追いかける
            const s = U.uSun.value, q = o > -.8 ? o : o + 3; dot.style.transform = `translate(${s.x}px,${s.y - (1 + q) * s.z / 4.2}px)`; dot.style.opacity = uy < -4 ? 0 : o > -.8 ? sm(-.8, -.6, o) : 1 - sm(-1, -.8, o);
            if (inp && !hand && Math.abs(inp.value - o) > .024){ inp.value = o; inp.nextElementSibling.textContent = (o > .04 ? '+' : '') + (Math.abs(o) < .05 ? 0 : o).toFixed(1) + '本'; } };
          S.sim(0, 0);
        } });
    const st = MX.panel(el, [['x', '板を横へ', -3, 3, .05, 0, v => (v > 0 ? '+' : '') + v.toFixed(1) + '本']], (s) => { val = s.x; man = now; });
    inp = el.querySelector('.mx-ctl input'); return off; },
  recipe:[['しまの間隔', '5.5px（スマホの幅では5px）。線とすき間は半分ずつ'], ['板の速さ', '1.6秒で1本分。横へ5.5px動く間に、日の輪は約27px外へ進む（約5倍）'], ['時間', '1周18秒。0〜5.2秒 右へ3本分、5.8〜11秒 左へ戻る、11.6〜13秒 上へ抜く、15〜16.6秒 板を戻す'], ['しまのずらし方', '日の中は中心から遠いほど（4.2本分）、空は角度で（1周12本分）、海は手前ほどゆるく'], ['白い点', '同じ1つの輪を追いかける目じるし。板が1本分進むと、輪も1つ分外へ動く'], ['虫めがね', '5.6倍（スマホの幅では5倍）。本当の動きの小ささを見せる。元の場所に小さな丸を置き、線でつなぐ'], ['色', '紙 #f4efe2、青いインク #213d99、朱色のインク #f56647。朱色は下が透けない塗り。青が隠れた所は明るく、はみ出した所は暗くなり、大きな絵の明暗になる']],
  reduce:'日の輪と波がはっきり見える1枚で止めます。',
  prompt:`2枚のしまを重ねて、小さなずれが大きな動きに見える「モアレ」の絵を、WebGL のシェーダー1枚で作ってください。2色刷りの版画のような見た目。紙 #f4efe2、青 #213d99、朱色 #f56647。
・1枚目（紙の絵・止まったまま）：間隔5.5pxのたてじま。ただし場所ごとに、しまを pic(x,y) 本分だけずらして刷る。
　- 丸い日の中：pic = −4.2 × 中心からの距離 ÷ 半径（114px）
　- 空：pic = 12 × 中心から見た角度 ÷ 1周
　- 海：pic = −3.4 × log(1 + 0.1 × 水平線からの距離 ÷ 5.5) ＋ 横に波うつ小さなゆれ
・2枚目（透明な板）：同じ5.5pxの、まっすぐなたてじま。朱色で、下が透けない塗り（掛け算にすると、重なりが黒くつぶれて絵が弱くなる）。しまの間は透明。
・板を右へ、1.6秒で5.5px（しま1本分）の速さで3本分動かし、少し止めて、同じ速さで左へ戻す。急に元の位置へ飛ばさない。すると、しまがそろう所が、日では輪になって広がり、空では回るすじになり、海では寄せる波になる。絵のほうは動かさない。
・日の輪の1つに白い点を乗せ、同じ輪を追わせる。しまが1本分動くたび、輪が1つ分外へ進むと分かるようにする。
・ずらす量の変わり方は、ゆるくする（しま1本が進む間に4本以上のしまが入るくらい）。急だと、ただの細かい模様に見える。
・戻りきったら（11.6秒）、しまと同じ向き（上）へまっすぐ抜く。板は紙の上のふちで切り、左上の文に重ねない。紙の絵が止まっていたと分かるようにし、2秒見せてから戻す。
・左下に虫めがね（半径74px・5.6倍）を置き、本物のしまの小さな動きを見せる。拡大している元の場所には小さな丸を描き、虫めがねと線でつなぐ。線のふちは、画面の細かさに合わせてなめらかにする。
・下に「板を横へ」のつまみ（−3〜＋3本）。左上に、いま起きていることを1行。
・スマホの幅では、日を上、海を下、虫めがねを右下に置く。`,
  code:`// 紙のしま：場所ごとに pic() 本分ずらして刷る（動かない）
float ink = step(.5, fract(p.x / pitch + pic(p)));
// 板のしま：まっすぐ。offset だけを 0 → pitch へ動かす
float film = step(.5, fract((p.x - offset) / pitch));
color = mix(paper * mix(vec3(1.), blue, ink), coral, film);   // 朱色は透けない塗り
// 2つがそろう所は pic() + offset / pitch が整数の所。だから pic() の等高線が動いて見える` });

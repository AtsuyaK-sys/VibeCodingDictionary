/* ================= 家族の水が、棚を埋めていく =================
   人数×日数×3L を、2Lのボトルの本数に直して、棚へ1本ずつ置く。棚は「横＝日、たて＝人数」。1日分を縦の1列にまとめるので、残った列の数が残りの日数になる。1＝10cm */
const WATER = `<div class="side"><p class="ttl">水のそなえを、棚で見る</p><p class="num"></p><p class="msg"></p>${slider('p', '人数', 1, 6, 1, 4)}${slider('d', 'そなえる日数', 3, 7, 1, 7)}${slider('u', '使った日数', 0, 7, 1, 0)}</div><div class="days" aria-hidden="true">${'<b></b>'.repeat(7)}</div><b class="half" aria-hidden="true">半分（1L）</b><b class="ht" aria-hidden="true">棚の高さ120cm</b>`;
// 1人1日3L。ボトルは2Lなので、足りない分は切り上げる
const wNeed = (p, d) => { const L = p * d * 3; return { L, n:ceil(L / 2) }; };
// k日目（0から）の列に置く本数。人数が奇数の時は、1本を次の日と半分ずつ使う
const wDay = (p, k) => wNeed(p, k + 1).n - wNeed(p, k).n;
function water(el){ return app(el, 'water', '家族の水のそなえが、棚をどれだけ使うかをたしかめる画面', '棚の縦1列が、1日分です。', WATER, (S) => {
  const { T } = S, qp = $(S.box, 'input[data-k=p]'), qd = $(S.box, 'input[data-k=d]'), qu = $(S.box, 'input[data-k=u]'), num = $(S.box, '.num'), msg = $(S.box, '.msg');
  const days = $$(S.box, '.days b'), half = $(S.box, '.half'), ht = $(S.box, '.ht');
  const NX = 7, NZ = 3, NY = 3, PX = 1.36, PZ = 1.06, SY = 4, W = NX * PX + .2, D = NZ * PZ + .3;   // 横に7日分、奥へ3本、3段。1日分の列に9本まで（6人分）
  const env = room(S, '#fff3df', '#8a6b52', [[0, 4, -8, 11, 9, '#fff6e2', 4.2, .5], [-8, 5, 4, 5, 8, '#ffffff', 1.6, .8], [8, 3, 5, 4, 8, '#ffe2c4', 1.1, .8]]);
  const R = cine(S, { bg:'#e2a27e', fov:24.5, pos:[-9.5, 9.5, 34], tgt:[1.7, 5.3, 0], shift:[.165, 0], nar:{ fov:26, pos:[-9, 9.5, 34], tgt:[.5, 5.2, 0], shift:[0, 0], vig:.05 }, env, envK:.6, key:{ at:[-9, 17, 15], color:'#ffeccb', k:3.3, soft:.02, box:11.5, bias:.0007, nb:.03 }, ao:[.5, 1], exp:1.03, vig:.16, near:10, far:90 });
  { const wall = R.add(new T.PlaneGeometry(120, 80), skin(S, { color:'#d98d68', roughness:.95 }, { color:'diffuseColor.rgb *= .95 + .07 * fb2(vW.xy * 1.3) + .03 * n2(vW.xy * 22.);' }), null, false); wall.position.set(0, 0, -D / 2 - .2); const g = new T.PlaneGeometry(120, 40); g.rotateX(-PI / 2); R.add(g, skin(S, { color:'#c98a5e', roughness:.8 }, { color:'diffuseColor.rgb *= .86 + .2 * n2(vec2(vW.x * .8, vW.z * 9.)); diffuseColor.rgb *= mix(.6, 1., smoothstep(.0, .05, abs(fract(vW.z / 2.4) - .5)));' }), null, false).position.set(0, -.35, 18); }
  // 棚：白木の板3枚と、鉄の細い脚
  const pine = skin(S, { color:'#f0dcb8', roughness:.6 }, { color:'float g = fb2(vec2(vO.x * .7, vO.z * 6. + vO.y * 9.)); diffuseColor.rgb *= .84 + .3 * g;' }), iron = skin(S, { color:'#26322f', roughness:.5, metalness:.4 });
  for (let k = 0; k <= NY; k++){ const b = R.add(rbox(S, W + .5, .22, D + .1, .05), pine); b.position.set(0, k * SY - .11, 0); } for (const x of [-1, 1]) for (const z of [-1, 1]){ const m = R.add(new T.CylinderGeometry(.09, .09, NY * SY + .45, 14), iron); m.position.set(x * (W / 2 + .12), NY * SY / 2 - .125, z * (D / 2 - .1)); }
  // ボトル：2Lの角ばった形（断面は角の丸い四角）。水は中の色、キャップは白
  const sq = (t, r, k) => { const c = cos(t), s = sin(t), e = 2 / k; return [Math.sign(c) * pow(abs(c), e) * r, Math.sign(s) * pow(abs(s), e) * r]; };
  const F1 = 2.42, F5 = 1.22, prof = [[0, .3, 4], [.02, .4, 5], [.1, .445, 6], [.5, .45, 6], [.56, .43, 6], [.62, .45, 6], [1.0, .45, 6], [1.06, .43, 6], [1.12, .45, 6], [1.55, .45, 6], [1.62, .425, 5.5], [1.7, .45, 5.5], [2.15, .445, 5], [2.4, .38, 3.4], [2.62, .24, 2.4], [2.76, .15, 2], [2.92, .14, 2]], bottle = loft(T, 16, 28, (u, v, o) => { const f = u * (prof.length - 1), i = min(prof.length - 2, floor(f)), t = f - i, a = prof[i], b = prof[i + 1], [x, z] = sq(v * TAU, lerp(a[1], b[1], t), lerp(a[2], b[2], t)); o[0] = x; o[1] = lerp(a[0], b[0], t); o[2] = -z; });
  const cap = lathe(T, [[0, 2.86], [.165, 2.86, .01], [.165, 3.06, .02], [0, 3.06]], 14), N = NX * NZ * NY, bm = skin(S, { color:'#9fd4d8', roughness:.1, clearcoat:1, clearcoatRoughness:.08 }, { vpars:'attribute float lv; varying float vL;', vpos:'vL = lv;', pars:'varying float vL;', color:`float y = vO.y; vec3 V = normalize(cameraPosition - vW), nn = normalize(vON); float fc = abs(dot(V, normalize(vec3(nn.x, nn.y * .3, nn.z)))), rim = pow(1. - fc, 1.3); vec3 wa = mix(vec3(.13, .5, .55), vec3(.01, .13, .2), rim); wa = mix(wa, vec3(.62, .9, .88), smoothstep(.06, 0., abs(vO.x - .2 + .02 * sin(y * 7.))) * .55); wa *= .72 + .5 * n2(vec2(vO.x * 9. + 2., y * 3.)); wa = mix(wa, vec3(.02, .2, .26), smoothstep(.09, .0, y)); float air = smoothstep(vL, vL + .02, y); vec3 c = mix(wa, mix(vec3(.5, .66, .64) * (.35 + .75 * fc), vec3(.93, .86, .76) * (.5 + .6 * fc), step(vL, 2.3)), air); c = mix(c, vec3(.75, .97, .95), (1. - smoothstep(.0, .035, abs(y - vL))) * step(vL, 2.3)); float lb = step(1.72, y) * step(y, 2.12); c = mix(c, vec3(.96, .95, .9), lb); c = mix(c, vec3(.06, .33, .42), lb * step(1.79, y) * step(y, 1.88)); diffuseColor.rgb = c;`, rough:'if (vO.y > 1.72 && vO.y < 2.12) roughnessFactor = .6;', glow:'if (vO.y < vL && (vO.y < 1.72 || vO.y > 2.12)) totalEmissiveRadiance += vec3(.01, .09, .1) * smoothstep(.2, .9, abs(normalize(vON).z));' });
  const bot = R.many(bottle, bm, N), caps = R.many(cap, skin(S, { color:'#fbfaf5', roughness:.45 }), N);
  const lvA = new T.InstancedBufferAttribute(new Float32Array(N).fill(F1), 1); bottle.setAttribute('lv', lvA);
  // 大きさの目安に、ふつうの高さのいす（座る所43cm・背82cm）を横に置く
  if (!R.nar){ const g = R.group(), m = skin(S, { color:'#7c4a2c', roughness:.55 }, { color:'diffuseColor.rgb *= .82 + .3 * n2(vec2(vO.x * 3. + vO.z * 3., vO.y * 14.));' }); g.position.set(W / 2 + 4.3, -.35, 1); g.rotation.y = -.42; R.add(merge(T, [[rbox(S, 4.2, .35, 4, .1), mtx(T, 0, 4.12, 0)], ...[-1, 1].flatMap(x => [[new T.CylinderGeometry(.17, .13, 4.1, 14), mtx(T, x * 1.8, 2.05, 1.7)], [new T.CylinderGeometry(.17, .13, 8.2, 14), mtx(T, x * 1.8, 4.1, -1.7)]]), ...[5.7, 7.4].map(y => [rbox(S, 3.8, .75, .22, .08), mtx(T, 0, y, -1.7)])]), m, g); }
  const st = { on:new Uint8Array(N), a:new Float32Array(N), w:new Float32Array(N), z:new Float32Array(N), zt:new Float32Array(N), l:new Float32Array(N).fill(1), lt:new Float32Array(N).fill(1), hs:-1, t:9 }, mt = new T.Matrix4(), q0 = new T.Quaternion(), p0 = new T.Vector3(), s1 = new T.Vector3(1, 1, 1), eu = new T.Euler();
  // i＝日×9＋その日の何本目。1つの段は手前にそろえ、奥から先に入れる
  const X = (k) => (k - (NX - 1) / 2) * PX, Z = (r) => (r - 1) * PZ;
  const read = () => { const p = +qp.value, d = +qd.value; if (+qu.max !== d){ if (+qu.value > d) qu.value = d; qu.max = d; } const u = +qu.value, { L, n } = wNeed(p, d), rest = n * 2 - p * u * 3, left = ceil(rest / 2); text(qp.previousElementSibling, p + '人'); text(qd.previousElementSibling, d + '日分'); text(qu.previousElementSibling, u + '日'); st.hs = -1; st.left = 0;
    for (let k = 0; k < NX; k++){ const m = k < d ? wDay(p, k) : 0, sh = 3 * floor((m - 1) / 3), open = k === u - 1 && p * u % 2 === 1; for (let j = 0; j < 9; j++){ const i = k * 9 + j, c = min(3, m - 3 * floor(j / 3)), half = open && j === sh; st.on[i] = (k >= u && j < m) || half ? 1 : 0; st.left += st.on[i]; if (j < m){ st.zt[i] = Z(3 - c + j % 3); st.lt[i] = half ? 0 : 1; } if (half) st.hs = i; } days[k].hidden = k >= d; days[k].dataset.s = k < u ? 'used' : ''; }
    html(num, u ? `<small>残り</small>${left}<small>本</small>` : `<small>2Lを</small>${n}<small>本</small>`); const a = !u ? `1人1日3Lで、合計${L}L。` : u < d ? `水は${rest}L。あと${d - u}日分です。` : `${d}日分を使いました。${rest ? `残りは${rest}Lだけです。` : ''}`, how = !u ? `6本入りで${ceil(n / 6)}箱、重さは約${n * 2}kg。` : u < d ? (rest % 2 ? '1本は、半分使った物です。' : '') : '次の分を買い足してください。'; html(msg, u ? lines(a, how) : lines(a, how, '棚の耐荷重も確かめてください。')); S.dirty = true; return `${p}人の${d}日分は${n}本。${u ? `${u}日使って、残り${left}本。` : ''}${a}${how}`; };
  // 出入りの順番：入れる時は1日目の奥から、使う時は1日目の手前から。とちゅうの物は待たせない
  const upd = () => { S.say(read()); st.t = 0; let c = 0; for (let i = 0; i < N; i++) if (st.on[i] !== st.a[i]) c++; const gap = min(.03, 1.2 / max(1, c)); c = 0; for (let k = 0; k < NX; k++) for (let j = 0; j < 9; j++){ const i = k * 9 + j, h = k * 9 + 8 - j; for (const e of [st.on[i] ? i : -1, st.on[h] ? -1 : h]) if (e >= 0 && st.on[e] !== st.a[e]){ st.w[e] = st.a[e] > 0 && st.a[e] < 1 ? 0 : c * gap; c++; } } S.set(); };
  [qp, qd, qu].forEach(e => e.addEventListener('input', () => { if (e !== qu) qu.value = 0; upd(); }));   // 人数や日数を変えたら、使う前にもどす
  // 1本に0.42秒。30ミリ秒ずつずらして、前から差し入れる。半分使う1本は、水面だけが下がる
  S.sim = (dt) => { let on = false; st.t += dt; for (let i = 0; i < N; i++){ if (st.a[i] <= 0){ st.z[i] = st.zt[i]; st.l[i] = st.on[i] ? st.lt[i] : 1; } else { for (const [v, t] of [['z', 'zt'], ['l', 'lt']]) if (st[v][i] !== st[t][i] && st.on[i]){ on = true; const x = damp(st[v][i], st[t][i], v === 'z' ? 9 : 5, dt); st[v][i] = abs(x - st[t][i]) < .004 ? st[t][i] : x; } } if (st.a[i] === st.on[i]) continue; on = true; if (st.t < st.w[i]) continue; st.a[i] = st.on[i] ? min(1, st.a[i] + dt / .42) : max(0, st.a[i] - dt / .34); } return on; };
  const put = (e, a, b, c, dx = 0, dy = 0) => { const [x, y] = R.at(a, b, c); e.style.transform = `translate(${(x + dx).toFixed(1)}px, ${(y + dy).toFixed(1)}px) translate(-50%, -50%)`; };
  S.draw = () => { let n = 0; for (let i = 0; i < N; i++){ const a = st.a[i]; if (a <= 0) continue; const e = st.on[i] ? 1 - pow(1 - a, 3) : a * a * (3 - 2 * a), o = 1 - e; p0.set(X(floor(i / 9)), floor(i % 9 / 3) * SY + .35 * sin(PI * min(1, o * 1.2)) + 1.5 * sm(.55, 1, o), st.z[i] + o * 5.2); q0.setFromEuler(eu.set(-.22 * sin(PI * o), 0, 0)); mt.compose(p0, q0, s1.setScalar(min(1, a * 5))); bot.setMatrixAt(n, mt); lvA.setX(n, lerp(F5, F1, st.l[i])); caps.setMatrixAt(n++, mt); } for (const m of [bot, caps]){ m.count = n; m.instanceMatrix.needsUpdate = true; } lvA.needsUpdate = true;
    R.look(); days.forEach((e, k) => { put(e, X(k), -.22, D / 2 + .1, S.small && !k ? -5 : 0, S.small ? 13 : 17); text(e, S.w < 700 && k ? k + 1 : k + 1 + '日目'); }); S.small ? put(ht, 0, NY * SY, D / 2, 0, -11) : put(ht, W / 2 + .3, NY * SY, D / 2, 60, 2); const h = st.hs; half.style.opacity = h >= 0 && st.l[h] < .05 ? 1 : 0; if (h >= 0) put(half, X(floor(h / 9)), floor(h % 9 / 3) * SY + 3.05, st.zt[h], 0, -11); };
  S.reset = () => { qp.value = 4; qd.value = 7; qu.max = 7; qu.value = 0; read(); st.a.set(st.on); st.z.set(st.zt); st.l.fill(1); st.t = 9; }; S.reset();
  S.auto = [[1, S.slide(qu, 4, 3000)], [6.4, S.slide(qp, 3, 700)], [9.4, S.slide(qu, 3, 2600)], [15, S.slide(qp, 6, 1500)], [19.4, S.slide(qp, 4, 800)]]; S.period = 23;
}); }
IT.water = { name:'家族の水が埋めていく棚', en:'Water on the Shelf', wide:true, h:510, init:water, tags:['置き場所', '1本ずつ置く', '同じ縮尺'],
  desc:'家族の人数と日数を決めると、必要な水が2Lボトルになって、棚へ1本ずつ入る。棚の縦1列が1日分なので、残った列を数えれば、あと何日もつかが分かる。1日ずつ使うと列が空き、半分だけ使った1本は水面が下がって残る。',
  recipe:[['水の量', '1人1日3L。人数×日数×3L'], ['本数', '2Lで割って、はんぱは切り上げ。27Lなら14本'], ['残り', '買った本数×2Lから、使った分を引く'], ['棚', '縦1列が1日分。1段に奥へ3本、3段で9本（6人分）まで。横に7日分'], ['半分の1本', '人数が奇数なら、1本を次の日と半分ずつ。水面を半分の高さにする'], ['大きさの目安', '棚の高さは120cm、ボトルは31cm。横のいすは座る所が43cm'], ['置く順', '1日目の列から、下の段の奥を先に。取る時は上の段の手前から'], ['入る動き', '1本0.42秒、30ミリ秒ずつずらす'], ['ボトルの色', '見る角度で、ふちを濃く、中を明るく。すける計算はしない'], ['光', '左手前から1つ。壁に棚の影を落とす']],
  reduce:'ボトルが出入りする途中を見せず、置き終わった棚をすぐに出します。',
  prompt:'災害にそなえる水の量を、棚の絵で確かめる画面を作ってください。左に操作、右に立体の棚を置きます。壁はれんが色のしっくい、棚は白木の板と黒い細い鉄の脚、ボトルは青緑の水が入った2Lの角形です。光は左手前から暖かい色を1つ当て、壁に棚の影をななめに落とします。カメラは画角24.5度で、少し左の上から見て、棚の全体を必ず入れます。大きさの目安に、ふつうのいすを横に置き、棚の高さ120cmも書きます。\n操作は「人数」（1〜6人）、「そなえる日数」（3〜7日）、「使った日数」（0〜そなえる日数）の3つのつまみです。水は1人1日3Lとし、2Lで割って、はんぱは切り上げて本数を出してください。残りの量は、買った本数×2Lから、使った分を引いて計算します。人数や日数を変えたら、使った日数は0へもどします。\n棚の縦1列を1日分にし、列の下に「1日目」〜「7日目」と書きます。1列は、1段に奥へ3本、3段で9本までです。人数が奇数の時は、1本を次の日と半分ずつ使うので、その日が終わったら、その1本だけを棚に残して水面を半分まで下げ、「半分（1L）」と札を付けます。\n増えたボトルは、手前の少し上から棚へ1本0.42秒、30ミリ秒ずつずらして入れます（全部で1.2秒をこえる時は間をつめる）。ボトルと棚は同じ縮尺にしてください。\n文字では、本数、合計のL、6本入りの箱の数、重さ（「棚の耐荷重も確かめてください。」と添える）、残りで何日過ごせるかを出します。\nスマホでは棚を上、操作を下に置きます。キーボードで動かせるようにし、結果は読み上げにも入れてください。動きを減らす設定では、置き終わった形をすぐに出します。',
  code:`// 必要な水と、使ったあとの残り。1人1日3L、ボトルは2L
function water(people, days, used = 0){
  const liters = people * days * 3;
  const bottles = Math.ceil(liters / 2);           // はんぱは切り上げ
  const rest = bottles * 2 - people * used * 3;    // 買った量から引く
  return { liters, bottles, rest, left: Math.ceil(rest / 2),
    boxes: Math.ceil(bottles / 6), kg: bottles * 2 };
}

// 棚の縦1列＝1日分。k日目（0から）の列に置く本数
const total = (k) => Math.ceil(people * k * 3 / 2);
const inColumn = (k) => total(k + 1) - total(k);   // 奇数の人数なら 5本・4本・5本…

// u日使い終えた時、半分だけ残る1本があるか
const hasHalf = (people * u * 3) % 2 === 1;        // あれば、水面を半分に下げて残す

// 30ミリ秒ずつずらして差し入れる（t は秒）
const enter = (i, t) => {
  const p = Math.min(1, Math.max(0, (t - i * 0.03) / 0.42));
  return 1 - (1 - p) ** 3;                         // 0＝棚の外、1＝置いた
};` };
NOTE.water = { source:[['農林水産省：災害時にそなえた食品ストックガイド（水）', 'https://www.maff.go.jp/j/zyukyu/foodstock/imadoki/imadoki02_10.html']], checked:CK, verify:'1人1日3Lは、飲む水と調理に使う水の目安です（上の案内では最低3日分）。手洗いや洗い物に使う水は入っていません。赤ちゃん・お年寄り・ペットのいる家や、暑い時期は、もっと必要になることがあります。棚に置ける重さは、使う棚の説明で必ず確かめてください。' };

import re
p='70-water.js'; s=open(p,encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r('棚へ1本ずつ置く。1日ずつ使うと、使った分だけ棚から減る。1＝10cm */','棚へ1本ずつ置く。棚は「横＝日、たて＝人数」。1日分を縦の1列にまとめるので、残った列の数が残りの日数になる。1＝10cm */')
r("${slider('u', '使った日数', 0, 7, 1, 0)}</div>`;","${slider('u', '使った日数', 0, 7, 1, 0)}</div><div class=\"days\" aria-hidden=\"true\">${'<b></b>'.repeat(7)}</div><b class=\"half\" aria-hidden=\"true\">半分（1L）</b><b class=\"ht\" aria-hidden=\"true\">高さ120cm</b>`;")
r("const wNeed = (p, d) => { const L = p * d * 3; return { L, n:ceil(L / 2) }; };","const wNeed = (p, d) => { const L = p * d * 3; return { L, n:ceil(L / 2) }; };\n// k日目（0から）の列に置く本数。人数が奇数の時は、1本を次の日と半分ずつ使う\nconst wDay = (p, k) => wNeed(p, k + 1).n - wNeed(p, k).n;")
r("人数と日数で、棚の本数が変わります。","棚の縦1列が、1日分です。")
r("const NX = 9, NZ = 3, NY = 3, PX = 1.02, PZ = 1.06, SY = 4.05, BH = 3.1, W = NX * PX + .5, D = NZ * PZ + .3;   // 1段に9本×奥へ3本、3段で81本",
"const days = $$(S.box, '.days b'), half = $(S.box, '.half'), ht = $(S.box, '.ht');\n  const NX = 7, NZ = 3, NY = 3, PX = 1.36, PZ = 1.06, SY = 4, W = NX * PX + .2, D = NZ * PZ + .3;   // 横に7日分、奥へ3本、3段。1日分の列に9本まで（6人分）")
a=s.index("  const R = cine(S, { bg:'#e2a27e'"); b=s.index("  { const wall = R.add",a)
s=s[:a]+"""  const R = cine(S, { bg:'#e2a27e', fov:24.5, pos:[-9.5, 9.5, 34], tgt:[1.7, 5.3, 0], shift:[.165, 0], nar:{ fov:26, pos:[-9, 9.5, 34], tgt:[.5, 5.2, 0], shift:[0, 0], vig:.05 }, env, envK:.6, key:{ at:[-9, 17, 15], color:'#ffeccb', k:3.3, soft:.02, box:11.5, bias:.0007, nb:.03 }, ao:[.5, 1], exp:1.03, vig:.16, near:10, far:90 });
"""+s[b:]
# bottle
r("const prof = [","const F1 = 2.42, F5 = 1.22, prof = [")
r("bottle = loft(T, 60, 32, (u, v, o)","bottle = loft(T, 16, 28, (u, v, o)")
r("[0, 3.06]], 24), N = NX * NZ * NY, bm","[0, 3.06]], 14), N = NX * NZ * NY, bm")
r("{ color:`float y = vO.y; vec3 V","{ vpars:'attribute float lv; varying float vL;', vpos:'vL = lv;', pars:'varying float vL;', color:`float y = vO.y; vec3 V")
r("float air = smoothstep(2.42, 2.44, y); vec3 c = mix(wa, vec3(.5, .66, .64) * (.35 + .75 * fc), air); float lb = step(1.13, y) * step(y, 1.54); c = mix(c, vec3(.96, .95, .9), lb); c = mix(c, vec3(.06, .33, .42), lb * step(1.2, y) * step(y, 1.29));",
"float air = smoothstep(vL, vL + .02, y); vec3 c = mix(wa, mix(vec3(.5, .66, .64) * (.35 + .75 * fc), vec3(.93, .86, .76) * (.5 + .6 * fc), step(vL, 2.3)), air); c = mix(c, vec3(.75, .97, .95), (1. - smoothstep(.0, .035, abs(y - vL))) * step(vL, 2.3)); float lb = step(1.72, y) * step(y, 2.12); c = mix(c, vec3(.96, .95, .9), lb); c = mix(c, vec3(.06, .33, .42), lb * step(1.79, y) * step(y, 1.88));")
r("rough:'if (vO.y > 1.13 && vO.y < 1.54) roughnessFactor = .6;', glow:'if (vO.y < 1.13 || (vO.y > 1.54 && vO.y < 2.42)) total","rough:'if (vO.y > 1.72 && vO.y < 2.12) roughnessFactor = .6;', glow:'if (vO.y < vL && (vO.y < 1.72 || vO.y > 2.12)) total")
a=s.index("  const st = { v:new Float32Array(N)"); b=s.index("}); }\nIT.water")
s=s[:a]+"""  const lvA = new T.InstancedBufferAttribute(new Float32Array(N).fill(F1), 1); bottle.setAttribute('lv', lvA);
  // 大きさの目安に、ふつうの高さのいす（座る所43cm・背82cm）を横に置く
  if (!R.nar){ const g = R.group(), m = skin(S, { color:'#7c4a2c', roughness:.55 }, { color:'diffuseColor.rgb *= .82 + .3 * n2(vec2(vO.x * 3. + vO.z * 3., vO.y * 14.));' }); g.position.set(W / 2 + 3.6, 0, .5); g.rotation.y = -.42; R.add(merge(T, [[rbox(S, 4.2, .35, 4, .1), mtx(T, 0, 4.12, 0)], ...[-1, 1].flatMap(x => [[new T.CylinderGeometry(.17, .13, 4.1, 14), mtx(T, x * 1.8, 2.05, 1.7)], [new T.CylinderGeometry(.17, .13, 8.2, 14), mtx(T, x * 1.8, 4.1, -1.7)]]), ...[5.7, 7.4].map(y => [rbox(S, 3.8, .75, .22, .08), mtx(T, 0, y, -1.7)])]), m, g); }
  const st = { on:new Uint8Array(N), a:new Float32Array(N), w:new Float32Array(N), z:new Float32Array(N), zt:new Float32Array(N), l:new Float32Array(N).fill(1), lt:new Float32Array(N).fill(1), hs:-1, t:9 }, mt = new T.Matrix4(), q0 = new T.Quaternion(), p0 = new T.Vector3(), s1 = new T.Vector3(1, 1, 1), eu = new T.Euler();
  // i＝日×9＋その日の何本目。1つの段は手前にそろえ、奥から先に入れる
  const X = (k) => (k - (NX - 1) / 2) * PX, Z = (r) => (r - 1) * PZ;
  const read = () => { const p = +qp.value, d = +qd.value; if (+qu.max !== d){ if (+qu.value > d) qu.value = d; qu.max = d; } const u = +qu.value, { L, n } = wNeed(p, d), rest = n * 2 - p * u * 3, left = ceil(rest / 2); text(qp.previousElementSibling, p + '人'); text(qd.previousElementSibling, d + '日分'); text(qu.previousElementSibling, u + '日'); st.hs = -1; st.left = 0;
    for (let k = 0; k < NX; k++){ const m = k < d ? wDay(p, k) : 0, sh = 3 * floor((m - 1) / 3), open = k === u - 1 && p * u % 2 === 1; for (let j = 0; j < 9; j++){ const i = k * 9 + j, c = min(3, m - 3 * floor(j / 3)), half = open && j === sh; st.on[i] = (k >= u && j < m) || half ? 1 : 0; st.left += st.on[i]; if (j < m){ st.zt[i] = Z(3 - c + j % 3); st.lt[i] = half ? 0 : 1; } if (half) st.hs = i; } days[k].hidden = k >= d; days[k].dataset.s = k < u ? 'used' : ''; }
    html(num, u ? `<small>残り</small>${left}<small>本</small>` : `<small>2Lを</small>${n}<small>本</small>`); const a = !u ? `1人1日3Lで、合計${L}L。` : u < d ? `水は${rest}L。あと${d - u}日分です。` : `${d}日分を使いました。${rest ? `残りは${rest}Lだけです。` : ''}`, how = !u ? `6本入りで${ceil(n / 6)}箱、重さは約${n * 2}kg。` : u < d ? (rest % 2 ? '1本は、半分使った物です。' : '') : '次の分を買い足します。'; html(msg, lines(a, how)); S.dirty = true; return `${p}人の${d}日分は${n}本。${u ? `${u}日使って、残り${left}本。` : ''}${a}${how}`; };
  // 出入りの順番：入れる時は1日目の奥から、使う時は1日目の手前から。とちゅうの物は待たせない
  const upd = () => { S.say(read()); st.t = 0; let c = 0; for (let i = 0; i < N; i++) if (st.on[i] !== st.a[i]) c++; const gap = min(.03, 1.2 / max(1, c)); c = 0; for (let k = 0; k < NX; k++) for (let j = 0; j < 9; j++){ const i = k * 9 + j, h = k * 9 + 8 - j; for (const e of [st.on[i] ? i : -1, st.on[h] ? -1 : h]) if (e >= 0 && st.on[e] !== st.a[e]){ st.w[e] = st.a[e] > 0 && st.a[e] < 1 ? 0 : c * gap; c++; } } S.set(); };
  [qp, qd, qu].forEach(e => e.addEventListener('input', () => { if (e !== qu) qu.value = 0; upd(); }));   // 人数や日数を変えたら、使う前にもどす
  // 1本に0.42秒。30ミリ秒ずつずらして、前から差し入れる。半分使う1本は、水面だけが下がる
  S.sim = (dt) => { let on = false; st.t += dt; for (let i = 0; i < N; i++){ if (st.a[i] <= 0){ st.z[i] = st.zt[i]; st.l[i] = st.on[i] ? st.lt[i] : 1; } else { for (const [v, t] of [['z', 'zt'], ['l', 'lt']]) if (st[v][i] !== st[t][i] && st.on[i]){ on = true; const x = damp(st[v][i], st[t][i], v === 'z' ? 9 : 5, dt); st[v][i] = abs(x - st[t][i]) < .004 ? st[t][i] : x; } } if (st.a[i] === st.on[i]) continue; on = true; if (st.t < st.w[i]) continue; st.a[i] = st.on[i] ? min(1, st.a[i] + dt / .42) : max(0, st.a[i] - dt / .34); } return on; };
  const put = (e, a, b, c, dx = 0, dy = 0) => { const [x, y] = R.at(a, b, c); e.style.transform = `translate(${(x + dx).toFixed(1)}px, ${(y + dy).toFixed(1)}px) translate(-50%, -50%)`; };
  S.draw = () => { let n = 0; for (let i = 0; i < N; i++){ const a = st.a[i]; if (a <= 0) continue; const e = st.on[i] ? 1 - pow(1 - a, 3) : a * a * (3 - 2 * a), o = 1 - e; p0.set(X(floor(i / 9)), floor(i % 9 / 3) * SY + .35 * sin(PI * min(1, o * 1.2)), st.z[i] + o * 5.2); q0.setFromEuler(eu.set(-.22 * sin(PI * o), 0, 0)); mt.compose(p0, q0, s1.setScalar(min(1, a * 5))); bot.setMatrixAt(n, mt); lvA.setX(n, lerp(F5, F1, st.l[i])); caps.setMatrixAt(n++, mt); } for (const m of [bot, caps]){ m.count = n; m.instanceMatrix.needsUpdate = true; } lvA.needsUpdate = true;
    R.look(); days.forEach((e, k) => { put(e, X(k), -.22, D / 2 + .1, 0, S.small ? 13 : 17); text(e, S.w < 700 && k ? k + 1 : k + 1 + '日目'); }); put(ht, W / 2 + .3, NY * SY, D / 2, S.small ? 40 : 46, 2); const h = st.hs; half.style.opacity = h >= 0 && st.l[h] < .05 ? 1 : 0; if (h >= 0) put(half, X(floor(h / 9)), floor(h % 9 / 3) * SY + 3.05, st.zt[h], 0, -11); };
  S.reset = () => { qp.value = 4; qd.value = 7; qu.max = 7; qu.value = 0; read(); st.a.set(st.on); st.z.set(st.zt); st.l.fill(1); st.t = 9; }; S.reset(); S.st = st;
  S.auto = [[1, S.slide(qu, 4, 3000)], [6.4, S.slide(qp, 3, 700)], [9.4, S.slide(qu, 3, 2600)], [15, S.slide(qp, 6, 1500)], [19.4, S.slide(qp, 4, 800)]]; S.period = 23;
"""+s[b:]
r("desc:'家族の人数と日数を決めると、必要な水が2Lボトルになって、棚へ1本ずつ入る。使った日数を進めると、手前から順に取り出されて減っていく。「3人で3日分」と言われてもうかばない量を、家のどれだけの場所を取るかで確かめられる。'",
"desc:'家族の人数と日数を決めると、必要な水が2Lボトルになって、棚へ1本ずつ入る。棚の縦1列が1日分なので、残った列を数えれば、あと何日もつかが分かる。1日ずつ使うと列が空き、半分だけ使った1本は水面が下がって残る。'")
r("['棚', '1段に9本×奥へ3列、3段で81本。ボトルは幅9cm・高さ31cm'], ['置く順', '下の段から、奥の列を先に。取る時は手前から']","['棚', '縦1列が1日分。1段に奥へ3本、3段で9本（6人分）まで。横に7日分'], ['半分の1本', '人数が奇数なら、1本を次の日と半分ずつ。水面を半分の高さにする'], ['大きさの目安', '棚の高さは120cm、ボトルは31cm。横のいすは座る所が43cm'], ['置く順', '1日目の列から、下の段の奥を先に。取る時は上の段の手前から']")
a=s.index("  prompt:'"); b=s.index("  code:`",a)
s=s[:a]+"""  prompt:'災害にそなえる水の量を、棚の絵で確かめる画面を作ってください。左に操作、右に立体の棚を置きます。壁はれんが色のしっくい、棚は白木の板と黒い細い鉄の脚、ボトルは青緑の水が入った2Lの角形です。光は左手前から暖かい色を1つ当て、壁に棚の影をななめに落とします。カメラは画角24.5度で、少し左の上から見て、棚の全体を必ず入れます。大きさの目安に、ふつうのいすを横に置き、棚の高さ120cmも書きます。\\n操作は「人数」（1〜6人）、「そなえる日数」（3〜7日）、「使った日数」（0〜そなえる日数）の3つのつまみです。水は1人1日3Lとし、2Lで割って、はんぱは切り上げて本数を出してください。残りの量は、買った本数×2Lから、使った分を引いて計算します。人数や日数を変えたら、使った日数は0へもどします。\\n棚の縦1列を1日分にし、列の下に「1日目」〜「7日目」と書きます。1列は、1段に奥へ3本、3段で9本までです。人数が奇数の時は、1本を次の日と半分ずつ使うので、その日が終わったら、その1本だけを棚に残して水面を半分まで下げ、「半分（1L）」と札を付けます。\\n増えたボトルは、手前から棚へ1本0.42秒、30ミリ秒ずつずらして入れます（全部で1.2秒をこえる時は間をつめる）。ボトルと棚は同じ縮尺にしてください。\\n文字では、本数、合計のL、6本入りの箱の数、重さ、残りで何日過ごせるかを出します。\\nスマホでは棚を上、操作を下に置きます。キーボードで動かせるようにし、結果は読み上げにも入れてください。動きを減らす設定では、置き終わった形をすぐに出します。',
"""+s[b:]
a=s.index("// i 番目のボトルの場所"); b=s.index("// 30ミリ秒ずつずらして",a)
s=s[:a]+"""// 棚の縦1列＝1日分。k日目（0から）の列に置く本数
const total = (k) => Math.ceil(people * k * 3 / 2);
const inColumn = (k) => total(k + 1) - total(k);   // 奇数の人数なら 5本・4本・5本…

// u日使い終えた時、半分だけ残る1本があるか
const hasHalf = (people * u * 3) % 2 === 1;        // あれば、水面を半分に下げて残す

"""+s[b:]
open(p,'w',encoding='utf8',newline='\n').write(s)
p='70-water.css'; s=open(p,encoding='utf8').read()
r(".mx-d-ui-water .num{ font-size:60px;",""".mx-d-ui-water .days, .mx-d-ui-water .half, .mx-d-ui-water .ht{ position:absolute; left:0; top:0; pointer-events:none; } .mx-d-ui-water .days b, .mx-d-ui-water .half, .mx-d-ui-water .ht{ font-size:12px; font-weight:700; line-height:18px; white-space:nowrap; border-radius:4px; } .mx-d-ui-water .days b{ position:absolute; padding:0 3px; border:1.5px solid #0f2f35; background:#0f2f35; color:#fff6e6; } .mx-d-ui-water .days b[data-s=used]{ background:#f3dcc6; color:#0f2f35; text-decoration:line-through; } .mx-d-ui-water .days b[hidden]{ display:none; }
.mx-d-ui-water .half{ padding:0 6px; background:#fff6e6; color:#0b2328; transition:opacity .15s; } .mx-d-ui-water .ht{ color:#0b2328; }
.mx-d-ui-water .num{ font-size:60px;""")
r("height:648px","height:706px"); r("height:262px","height:320px"); r("top:262px","top:320px"); r("height:672px","height:730px")
open(p,'w',encoding='utf8',newline='\n').write(s)

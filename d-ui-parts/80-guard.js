/* ================= ふたを上げないと送れないレバー =================
   取り返しのつかない操作（一斉送信）を、ふた→レバーの2つに分ける。ふたは放っておくと閉じ、閉じるとレバーも切れる。送る前に5秒だけ取り消せる。
   決まりは mkGuard() の中だけに書き、立体と文字とボタンは、その状態を写すだけにする */
// [GUARD
const mkGuard = () => { const g = { m:'shut', t:0, note:'', WAIT:7, HOLD:.5, UNDO:5,
  to(m, note = ''){ g.m = m; g.t = 0; g.note = note; },
  cover(){ if (g.m === 'shut') g.to('open'); else g.to('shut', g.m === 'count' ? 'cancel' : g.m === 'open' ? 'close' : ''); },   // 送る前なら、ふたを閉じても取り消しになる
  push(){ if (g.m !== 'open' || g.t < g.HOLD) return false; g.to('count'); return true; },
  cancel(){ if (g.m !== 'count') return false; g.to('shut', 'cancel'); return true; },
  tick(dt){ g.t += dt; if (g.m === 'open' && g.t >= g.WAIT) g.to('shut', 'late'); else if (g.m === 'count' && g.t >= g.UNDO) g.to('sent'); } }; return g; };
// GUARD]
const GUARD = `<div class="side"><div><p class="num"></p><p class="msg"></p></div><div class="bts"><button type="button" class="cv" aria-expanded="false">ふたを上げる</button><button type="button" class="go" disabled>レバーを入れる</button><button type="button" class="no" disabled>取り消す</button></div></div><b class="lb l0">一斉送信</b><b class="lb l1">待ち時間</b><b class="lb l2"></b><b class="lb io">入</b><b class="lb io">切</b><b class="lb l5">送信の状態</b>`;
function guard(el){ return app(el, 'guard', '会員全員へメールを送る前に、まちがいを止めるスイッチ', '下のボタンを、ふた、レバーの順に押します。', GUARD, (S) => {
  const { T } = S, G = mkGuard(), num = $(S.box, '.num'), msg = $(S.box, '.msg'), cv = $(S.box, '.cv'), go = $(S.box, '.go'), no = $(S.box, '.no'), lb = $$(S.box, '.lb'), nar = S.small, TX = nar ? -2.7 : -4.3, LX = nar ? -.75 : -.3, LS = nar ? .68 : .95, NX = nar ? 3.7 : 6.1;
  const env = room(S, '#d9dde0', '#3c3e42', [[-5, 7, -7, 5, 3, '#fff6ea', 9, .5], [6, 7, -5, 7, 2.5, '#ffffff', 3.4, .4], [0, 5, 9, 12, 4, '#f3efe8', 1.2, .8]]);
  const R = cine(S, { bg:'#a9abad', fov:18.6, pos:[-3.4, 14.2, 19.4], tgt:[.75, 1.25, -.55], nar:{ fov:2 * atan(.267 / S.v.asp) / D2R, pos:[-2.4, 15, 18], tgt:[.45, 1.2, -.3], vig:.05 }, env, envK:.85, key:{ at:[-6, 10, 3.4], color:'#fff4e4', k:2.7, soft:.035, box:8, bias:.0009, nb:.016 }, ao:[.55, 1.1], exp:.98, vig:.3, near:5, far:60, ap:1.1, maxB:6 });
  // ヘアラインの銀の板。ふたの下には、すけた赤が落ちる
  const uo = { value:0 }, plateM = skin(S, { color:'#b6b8ba', roughness:.36, metalness:.86 }, { uniforms:{ uo }, color:`float h = n2(vec2(vW.x * .22, vW.z * 26.)) * .5 + n2(vec2(vW.x * .5 + 9., vW.z * 62.)) * .5; diffuseColor.rgb *= .74 + .5 * h; vec2 q = abs(vW.xz - vec2(${TX.toFixed(2)} + .3, -.15)) - vec2(.75, 1.45); float rd = (1. - uo) * smoothstep(1.15, .1, length(max(q, 0.))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .03, .02), rd * .24);`, rough:'roughnessFactor = .24 + .2 * n2(vec2(vW.x * .22, vW.z * 26.));', normal:'normal = normalize(normal + vec3(0., (n2(vec2(vW.x * .5 + 9., vW.z * 62.)) - .5) * .12, 0.));' });
  { const g = new T.PlaneGeometry(60, 60); g.rotateX(-PI / 2); R.add(g, plateM, null, false); }
  const steel = skin(S, { color:'#e4e5e6', roughness:.16, metalness:1 }), black = skin(S, { color:'#17181a', roughness:.42 }), satin = skin(S, { color:'#8e9194', roughness:.35, metalness:1 });
  // レバー：座金・六角・じゃばら・こん棒の形のにぎり
  const sw = R.group(); sw.position.set(TX, 0, 0); { const b = R.add(plate(T, rr(T, -1.25, -2.3, 2.5, 4.4, .22), .12, .03), black, sw); b.rotation.x = -PI / 2; const w = R.add(lathe(T, [[.55, .1], [.98, .1, .02], [.98, .2, .03], [.55, .2]], 60), satin, sw); const hx = shape(T, Array.from({ length:6 }, (_, i) => [cos(i * PI / 3 + .2) * .82, sin(i * PI / 3 + .2) * .82])), n = R.add(plate(T, hx, .34, .05), steel, sw); n.rotation.x = -PI / 2; n.position.y = .2; R.add(lathe(T, [[0, .5], [.46, .5, .02], [.46, .78, .04], [.36, .84, .04], [.36, .92, .04], [0, .92]], 48), satin, sw); }
  const lev = R.group(sw); lev.position.y = .74; R.add(lathe(T, [[0, 0], [.17, 0], [.15, .5, .2], [.2, 1.2, .5], [.3, 1.75, .3], [.27, 2.02, .16], [.12, 2.12, .1], [0, 2.13]], 48), steel, lev);
  // 赤いふた：横から見た輪郭を、厚みのある帯と2枚の側板にする。蝶番は奥
  const HZ = -1.95, HY = .42, cvG = R.group(sw), prof = [[.0, -.14], [-.08, .9], [.12, 1.9], [.6, 2.62], [1.35, 2.86], [2.7, 2.78], [3.35, 2.45], [3.75, 1.6], [3.9, .4], [3.92, -.12]]; cvG.position.set(0, HY, HZ); { const c = new T.CatmullRomCurve3(prof.map(([z, y]) => new T.Vector3(z, y, 0)), false, 'centripetal').getPoints(60).map(p => [p.x, p.y]), t = .11, inn = c.map((p, i) => { const a = c[max(0, i - 1)], b = c[min(c.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]); return [p[0] + (b[1] - a[1]) / l * t, p[1] - (b[0] - a[0]) / l * t]; }), w = 2.02;
    const skinG = plate(T, shape(T, [...c, ...[...inn].reverse()]), w, .03, 2), sideG = () => plate(T, shape(T, inn), .1, .01, 1), fix = (g, x) => { g.rotateY(-PI / 2); g.translate(x, 0, 0); return g; }, gg = merge(T, [[fix(skinG, w / 2)], [fix(sideG(), w / 2 - .01)], [fix(sideG(), -w / 2 + .11)]]);
    const red = (side) => skin(S, { color:'#e0140c', roughness:.08, clearcoat:1, clearcoatRoughness:.04, transparent:true, depthWrite:false, side }, { glow:'totalEmissiveRadiance += vec3(.16, .004, .0);', last:`float f = pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.); diffuseColor.a = ${side === T.BackSide ? '.34' : 'mix(.42, .9, f)'}; float hl = max(outgoingLight.g, outgoingLight.b); diffuseColor.a = max(diffuseColor.a, min(1., hl * 1.2));` });
    const a = R.add(gg, red(T.BackSide), cvG, false), b = R.add(gg, red(T.FrontSide), cvG, false); a.receiveShadow = b.receiveShadow = false; a.renderOrder = 2; b.renderOrder = 3; const pin = R.add(new T.CylinderGeometry(.13, .13, 2.5, 20), steel, sw); pin.rotation.z = PI / 2; pin.position.set(0, HY, HZ); for (const s of [-1, 1]){ const e = R.add(rbox(S, .16, .62, .6, .06), black, sw); e.position.set(s * 1.17, .33, HZ); } }
  // 5つの灯り（1つ＝1秒）と、送信の状態を出す平らな表示灯（押す物に見えないよう、板とほぼ同じ高さにする）
  const lampU = Array.from({ length:5 }, () => ({ value:0 })); lampU.forEach((u, i) => { const x = LX + i * LS, z = -.2; const r = R.add(lathe(T, [[.2, 0], [.33, 0, .02], [.33, .14, .05], [.22, .16, .02], [.2, .05]], 40), steel); r.position.set(x, 0, z); const d = R.add(new T.SphereGeometry(.225, 30, 16, 0, TAU, 0, PI / 2), skin(S, { color:'#5a3a14', roughness:.18, clearcoat:1 }, { uniforms:{ u }, glow:'totalEmissiveRadiance += vec3(1.9, .62, .04) * u * (.45 + .5 * vO.y / .225);' })); d.position.set(x, .1, z); });
  const SX = nar ? .3 + 1.2 * clamp(320 / S.w - 1, 0, .18) : 0, sgC = { value:new T.Vector3() }, SW = nar ? 2.45 * clamp(320 / S.w, 1, 1.18) : 2.2, SD = nar ? 1.05 : .95; { const a = R.add(rbox(S, SW + .24, .16, SD + .24, .05), black); a.position.set(NX + SX, .08, -.1); const b = R.add(rbox(S, SW, .06, SD, .025), skin(S, { color:'#1c1e21', roughness:.3 }, { uniforms:{ sgC }, glow:'totalEmissiveRadiance += sgC;' })); b.position.set(NX + SX, .17, -.1); }
  for (const [x, z] of (nar ? [] : [[-7.4, -3.4], [8.6, -3.4], [-7.4, 3.6], [8.6, 3.6]])){ const s = R.add(lathe(T, [[0, .02], [.36, .02, .02], [.33, .13, .06], [.14, .16, .02], [.13, .08], [0, .08]], 6), satin); s.position.set(x, 0, z); }
  const spC = new Spring(0, 1.7, .62), spL = new Spring(0, 5, .6); st0();
  function st0(){ spC.x = spC.v = spL.x = spL.v = 0; }
  let last = ''; const N = '12,480人';
  const words = () => { const c = ceil(G.WAIT - G.t), u = ceil(G.UNDO - G.t); return { shut:['まだ送っていません', { cancel:'取り消しました。だれにも届いていません。', late:'時間が過ぎたので、ふたが閉じました。', close:'ふたを閉じました。' }[G.note] || `${N}への一斉送信です。ふたを上げると、レバーにさわれます。`], open:[`${N}へ送れます`, `レバーを入れなければ、あと${c}秒でふたが閉じます。`], count:[`あと${max(1, u)}秒で送ります`, `${N}への送信は、まだ取り消せます。`], sent:[`${N}へ送りました`, 'もう取り消せません。ふたを閉じると、はじめにもどります。'] }[G.m]; };
  const sync = () => { const [a, b] = words(), up = G.m !== 'shut', ready = G.m === 'open' && G.t >= G.HOLD, cn = G.m === 'count'; text(num, a); text(msg, b); text(cv, up ? 'ふたを閉じる' : 'ふたを上げる'); cv.setAttribute('aria-expanded', up); const f = document.activeElement; if (go.disabled === ready) go.disabled = !ready; if (no.disabled === cn) no.disabled = !cn;
    if (f === go && !ready && G.m !== 'open') (cn ? no : cv).focus({ preventScroll:true }); if (f === no && !cn) cv.focus({ preventScroll:true });
    if (G.m !== last){ last = G.m; if (S.byUser) S.say(`${a}。${G.m === 'open' ? `${G.WAIT}秒のうちにレバーを入れなければ、ふたが閉じます。` : G.m === 'count' ? `${G.UNDO}秒のあいだ、取り消せます。` : b}`); } };
  const act = (fn) => { fn(); sync(); S.set(); }, A = { cover:() => act(() => G.cover()), push:() => act(() => G.push()), cancel:() => act(() => G.cancel()) };
  cv.onclick = A.cover; go.onclick = A.push; no.onclick = A.cancel; once(cv, go, no);
  // 残り時間は、動きを減らす設定でも本当の時間で進める（結果へ早送りしない）
  let iv = 0; if (S.rm) iv = setInterval(() => { if (G.m === 'open' || G.m === 'count'){ G.tick(.1); sync(); S.set(); } }, 100); S.free = () => clearInterval(iv);
  S.sim = (dt) => { if (!S.rm && (G.m === 'open' || G.m === 'count')) G.tick(dt); const o = G.m === 'shut' ? 0 : 1, l = G.m === 'count' || G.m === 'sent' ? 1 : 0; let on = G.m === 'open' || G.m === 'count' ; for (const [s, g] of [[spC, o], [spL, l]]){ if (S.rm){ s.x = g; s.v = 0; continue; } s.to = g; s.step(dt); if (abs(s.x - g) > .0006 || abs(s.v) > .004) on = true; else { s.x = g; s.v = 0; } } if (spC.x < 0){ spC.x = -spC.x * .3; spC.v = abs(spC.v) * .25; } return on; };
  S.draw = () => { sync(); const o = spC.x; cvG.rotation.x = -o * 1.8; uo.value = clamp(o * 1.4); lev.rotation.x = lerp(.4, -.4, min(spL.x, clamp(o * 1.5))); sgC.value.set(...{ count:[1.5, .62, .05], sent:[.12, 1.15, .32] }[G.m] || [.012, .013, .015]); lb[2].dataset.s = G.m; text(lb[2], { count:'送信待ち', sent:'送信ずみ' }[G.m] || '未送信'); lampU.forEach((u, i) => { u.value = G.m === 'count' ? clamp((G.UNDO - G.t - i) * 6) : 0; }); R.look(); const pt = (e, x, z) => { const [a, b] = R.at(x, 0, z); e.style.transform = `translate(${a.toFixed(1)}px, ${b.toFixed(1)}px) translate(-50%, 0)`; }; pt(lb[0], TX, 2.35); pt(lb[1], LX + LS * 2, .5); { const [a, b] = R.at(NX + SX, .2, .02); lb[2].style.transform = `translate(${a.toFixed(1)}px, ${b.toFixed(1)}px) translate(-50%, -50%)`; } pt(lb[5], NX + SX, .8); const on = spL.x > .5; const ox = TX + (nar ? -1.75 : 1.68); pt(lb[3], ox, -1.75); pt(lb[4], ox, .55); lb[3].classList.toggle('on', on); lb[4].classList.toggle('on', !on); };
  S.reset = () => { G.to('shut'); st0(); sync(); }; S.reset();
  S.auto = [[.9, () => S.tap(cv, A.cover)], [3.4, () => S.tap(go, A.push)], [7, () => S.tap(no, A.cancel)], [10.2, () => S.tap(cv, A.cover)]]; S.period = 20;
}); }
IT.guard = { name:'ふたを上げないと送れないレバー', en:'Guarded Send Switch', wide:true, h:510, init:guard, tags:['2段階の操作', 'すける赤いふた', 'ばね'],
  desc:'会員12,480人への一斉送信を、赤いふたの下のレバーに置いた。ふたを上げてからレバーを入れると、5つの灯りが1秒に1つずつ消え、全部消えるまでは取り消せる。1か所を連打しても送られず、ふたを上げたまま放っておくと7秒で閉じるので、取り返しのつかない操作のまちがいを止められる。',
  recipe:[['ふた', '上げてから0.5秒は、レバーを受け付けない。7秒で自動で閉じる'], ['取り消せる時間', '5秒。ふたを閉じても取り消しになる'], ['ボタンの場所', '3つを別の場所に固定。状態が変わっても動かさない'], ['ふたの動き', '1秒に1.7回ゆれる強さのばね。蝶番は奥、開く角度は約100度'], ['ふたの材料', '赤いすける樹脂。ふちほど濃く、厚み1.1mm'], ['押す所', '立体は見るだけで、押すのは下の3つのボタン。立体を押せるようにすると、ふたとレバーが同じ場所になり、連打で送れてしまうため'], ['ふたの影', '足もとにだけ、すけた赤をうすく落とす'], ['板', '銀のヘアライン。横に長いノイズで、色とつやを変える'], ['表示灯', '未送信は消灯、送信待ちはだいだい #ffb02e、送信ずみは緑。板とほぼ同じ高さの四角にして、押すボタンに見せない'], ['レバー', 'ふたが開いている時だけ奥（入）へたおれ、閉じると手前（切）へもどる。横に「入」「切」の札']],
  reduce:'ふたとレバーは途中を見せずに切り替えます。残り時間は、本当の秒数のまま進みます。',
  prompt:'会員全員へのメール送信のような、取り返しのつかない操作のためのスイッチを作ってください。画面の上に立体の操作盤、下に黒い帯で文字とボタンを置きます。操作盤は横にヘアラインの入った銀の板で、左に赤いすける樹脂のふたが付いた金属のレバー、中央に小さな灯り5つ、右に「未送信／送信待ち／送信ずみ」の平らな表示灯があります（待ちはだいだい、送った後は緑）。光は左奥の細長い照明で、板に横長の光の筋を出します。カメラは画角19度の接写で、手前の左から見下ろします。立体は状態を見せるだけにし、押すのは下の3つのボタンにします（ふたとレバーは同じ場所にあるので、立体を押せると連打で送れてしまいます）。\n決まりは次のとおりです。(1)「ふたを上げる」を押すと、ふたがばねで開く。(2)開いて0.5秒たつまで、レバーは受け付けない。(3)「レバーを入れる」を押すと5秒の待ち時間に入り、灯りが1秒に1つずつ消える。(4)その間は「取り消す」でもふたを閉じても取り消せる。(5)レバーを入れないまま7秒たつと、ふたは自動で閉じる。(6)送った後は取り消せないと、はっきり書く。\n3つのボタンは別々の場所に固定し、状態が変わっても位置と大きさを変えないでください。連打や、押しっぱなしのキーで送られないようにします。使えないボタンは本物の disabled にし、送る人数と残りの秒数をいつも文字で出します。\nスマホでは操作盤を上、文字とボタンを下に置き、ボタンの高さは50px以上にします。状態が変わった時だけ読み上げてください。動きを減らす設定では、ふたの途中を見せませんが、待ち時間は短くしないでください。',
  code:`// 決まりはここだけに書き、画面はこの状態を写すだけにする
const makeGuard = () => ({
  mode: 'shut', time: 0,                       // shut / open / count / sent
  go(mode){ this.mode = mode; this.time = 0; },
  cover(){ this.go(this.mode === 'shut' ? 'open' : 'shut'); },   // 途中で閉じれば取り消し
  lever(){ if (this.mode === 'open' && this.time >= 0.5) this.go('count'); },
  cancel(){ if (this.mode === 'count') this.go('shut'); },
  tick(dt){
    this.time += dt;
    if (this.mode === 'open' && this.time >= 7) this.go('shut'); // 上げたまま忘れた時
    if (this.mode === 'count' && this.time >= 5){ this.go('sent'); sendMail(); }
  }
});

function show(guard){
  leverButton.disabled = !(guard.mode === 'open' && guard.time >= 0.5);
  cancelButton.disabled = guard.mode !== 'count';
  coverButton.setAttribute('aria-expanded', guard.mode !== 'shut');
}

// キーの押しっぱなしを1回と数える
coverButton.addEventListener('keydown', e => { if (e.repeat) e.preventDefault(); });` };
NOTE.guard = { source:[['APEM：トグルスイッチ用のふた（スイッチガード）', 'https://www.apem.com/news/switch-guards-deliver-security-for-toggle-switches'], ['Nielsen Norman Group：確認の画面の使い方', 'https://www.nngroup.com/articles/confirmation-dialog/']], checked:CK, verify:'ふたを開け、レバーを動かし、ふたを閉じるとレバーがもどる形は、本物のスイッチガードと同じです。確認の手間は、めったに使わない重大な操作だけに付けます。よく使う操作に付けると、読まずに進むくせがつきます。人数と宛先は架空です。本物では、送る前の取り消しの時間を、サーバーの側でも守ってください。' };

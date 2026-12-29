/* life — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
if (!window.KIT || !window.LFC || !window.LFX) return;
const { $, $$, esc } = KIT, { S, C, T, verdict } = LFX, CK = '2026年12月29日';
const F = (name, en, desc, prompt, source, tags) => T(name, en, desc, prompt, tags, source ? { source, checked:CK } : {});

/* 見本の共通の見た目。色は辞典の変数だけを使う */
const CSS = `<style>
.nx-life-f{ display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 170px), 1fr)); gap:10px 16px; align-items:end; }
.nx-life-f label{ display:flex; flex-direction:column; gap:4px; min-width:0; font-size:13px; font-weight:700; line-height:1.5; }
.nx-life-f label > span{ display:flex; justify-content:space-between; gap:8px; }
.nx-life-f output{ font-variant-numeric:tabular-nums; white-space:nowrap; }
.nx-life-f :is(input, select).kt-in{ min-height:44px; font-size:15px; }
.nx-life-f input[type=range]{ width:100%; min-width:0; height:44px; margin:0; accent-color:var(--accent); }
.nx-life-l{ margin:0; padding:0; list-style:none; border-radius:4px; background:var(--surface); color:var(--text); }
.nx-life-l > li{ display:flex; flex-wrap:wrap; gap:2px 16px; align-items:center; justify-content:space-between; min-height:44px; padding:7px 14px; font-size:14px; line-height:1.6; }
.nx-life-l > li + li{ border-top:1px solid var(--border); }
.nx-life-l b{ font-variant-numeric:tabular-nums; }
.nx-life-l small{ font-size:13px; color:var(--muted); }
.nx-life-l label{ display:flex; flex:1; gap:10px; align-items:center; min-height:44px; margin:-7px 0; cursor:pointer; }
.nx-life-l input[type=checkbox]{ width:22px; height:22px; margin:0; flex:none; accent-color:var(--accent); }
.nx-life-l li.off :is(span, b){ color:var(--muted); text-decoration:line-through; }
.nx-life-l li.bad b{ color:var(--bad); } .nx-life-l li.ok b{ color:var(--ok); }
.nx-life-b{ display:flex; flex-wrap:wrap; gap:6px; }
.nx-life-b button{ min-height:44px; padding:6px 16px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font:700 14px/1.4 var(--font); cursor:pointer; }
.nx-life-b button[aria-pressed=true]{ border-color:var(--accent); background:var(--accent); color:var(--accent-ink); }
.nx-life-2{ display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:12px 20px; align-items:start; }
.nx-life-2 textarea.kt-in{ min-height:210px; resize:none; field-sizing:content; font:14px/1.85 var(--font); }
.nx-life-w{ display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:4px; }
.nx-life-w > div{ display:flex; flex-direction:column; align-items:center; gap:6px; padding:12px 10px; border-radius:4px; background:var(--surface); color:var(--text); font-size:13px; line-height:1.55; text-align:center; }
.nx-life-w svg{ width:64px; height:60px; fill:none; stroke:currentColor; stroke-width:2.6; stroke-linejoin:round; stroke-linecap:round; }
.nx-life-w svg text{ fill:currentColor; stroke:none; font:700 17px var(--font); text-anchor:middle; }
.nx-life-w svg .dot{ fill:currentColor; stroke:none; }
@media (max-width:760px){ .nx-life-2{ grid-template-columns:minmax(0, 1fr); } .nx-life-2 textarea.kt-in{ min-height:0; } .nx-life-w{ grid-template-columns:repeat(2, minmax(0, 1fr)); } }
</style>`;
const D = (html) => `${CSS}<div class="kt">${html}<div class="kt-verdict res" aria-live="polite"></div></div>`;
const est = (rows) => rows.map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join('');
const yen = (v) => Math.round(v).toLocaleString() + ' 円';
/* 入力の部品にまとめて登録し、片づけの関数を返す */
const watch = (el, sel, run) => { const xs = $$(el, sel); xs.forEach((x) => { x.addEventListener('input', run); x.addEventListener('change', run); }); run();
  return () => xs.forEach((x) => { x.removeEventListener('input', run); x.removeEventListener('change', run); }); };
const DAY = 86400000, WD = '日月火水木金土';
const parseDay = (s) => { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? Date.UTC(+m[1], m[2] - 1, +m[3]) : NaN; };
const showDay = (t) => { const d = new Date(t); return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日（${WD[d.getUTCDay()]}）`; };
const today = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
const iso = (t) => new Date(t).toISOString().slice(0, 10);

/* ================= 料理 ================= */
const DISH = [
  ['肉じゃが', [['じゃがいも', 3, '個'], ['玉ねぎ', 1, '個'], ['牛こま肉', 150, 'g'], ['しょうゆ', 2, '大さじ']]],
  ['カレー', [['じゃがいも', 2, '個'], ['玉ねぎ', 1, '個'], ['にんじん', 1, '本'], ['鶏もも肉', 200, 'g']]],
  ['豚のしょうが焼き', [['玉ねぎ', 0.5, '個'], ['豚ロース肉', 200, 'g'], ['しょうゆ', 1.5, '大さじ'], ['しょうが', 1, 'かけ']]],
];
NX.add('cook', { title:'買い物と食品の安全', note:'買う前に計算し、保存と加熱の目安は公的な情報で確かめます。', layout:'cards lg', items:[
  { name:'献立から買い物リスト', en:'Shopping list from a menu', wide:true, stage:'free', tags:['体験'],
    demo:D('<div class="nx-life-b dishes" role="group" aria-label="作る料理"></div><div class="nx-life-f"><label><span>作る人数<output class="no"></output></span><input aria-label="作る人数" type="range" class="n" min="1" max="8" value="4"></label></div><ul class="nx-life-l ls"></ul>'),
    init:(el) => { const box = $(el, '.dishes'), ls = $(el, '.ls'), n = $(el, '.n'); if (!box || !ls || !n) return () => {};
      const on = new Set([0, 1]), have = new Set(['しょうゆ']);
      box.innerHTML = DISH.map(([d], i) => `<button type="button" data-i="${i}">${d}</button>`).join('');
      const run = () => { $(el, '.no').textContent = n.value + ' 人分'; const sum = new Map();
        $$(box, 'button').forEach((b) => b.setAttribute('aria-pressed', on.has(+b.dataset.i)));
        [...on].forEach((i) => DISH[i][1].forEach(([a, q, u]) => { const k = a + '/' + u; sum.set(k, { a, u, q:(sum.get(k) || { q:0 }).q + q, c:(sum.get(k) || { c:0 }).c + 1 }); }));
        const rows = [...sum.values()], text = rows.map((r) => /さじ$/.test(r.u) ? `${r.a} ${r.u}${r.q}` : `${r.a} ${r.q}${r.u}`).join('\n'), out = LFC.scale(text, 2, +n.value);
        ls.innerHTML = rows.map((r, i) => `<li class="${have.has(r.a) ? 'off' : ''}"><label><input type="checkbox" data-a="${esc(r.a)}" ${have.has(r.a) ? 'checked' : ''}><span>${esc(out[i].out)}</span></label><small>${r.c > 1 ? r.c + ' つの料理で使う' : '家にあれば印を付ける'}</small></li>`).join('');
        const buy = rows.filter((r) => !have.has(r.a)).length;
        verdict($(el, '.res'), !rows.length ? 'warn' : 'ok', rows.length ? `買う物は <b>${buy} つ</b>。同じ材料を1行にまとめ、家にある物を外しました。小さすぎる・大きすぎる袋を買わないよう、お店では内容量も見ます。` : '料理を1つ以上選んでください。'); };
      const pick = (e) => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; on.has(i) ? on.delete(i) : on.add(i); run(); };
      const chk = (e) => { const a = e.target.dataset.a; if (!a) return; e.target.checked ? have.add(a) : have.delete(a); run(); const x = $$(ls, 'input').find((y) => y.dataset.a === a); if (x) x.focus(); };
      box.addEventListener('click', pick); ls.addEventListener('change', chk); const off = watch(el, '.n', run);
      return () => { off(); box.removeEventListener('click', pick); ls.removeEventListener('change', chk); }; },
    desc:'料理と人数を選ぶと、<b>同じ材料を足し合わせた</b>買い物リストになります。家にある物に印を付けると、買う数が減ります。AI に頼む時は、献立だけでなく<b>人数・日数・家にある物</b>を一緒に渡すと、買いすぎを防げます。',
    prompt:'平日5日分の夕食の献立と、買い物リストを作って。大人2人と小学生1人。家にあるのは（材料）。食べられない物は（食品）。同じ材料は1行にまとめ、野菜・肉と魚・調味料の順に並べて、どの料理で使うかも書いて。' },
  { name:'100g あたりの値段をくらべる', en:'Unit price', wide:true, stage:'free', tags:['体験'],
    demo:D('<div class="nx-life-f"><label>小さい袋の値段（円）<input class="kt-in p1" type="number" min="1" value="198" inputmode="numeric"></label><label>小さい袋の量（g）<input class="kt-in g1" type="number" min="1" value="200" inputmode="numeric"></label><label>大きい袋の値段（円）<input class="kt-in p2" type="number" min="1" value="398" inputmode="numeric"></label><label>大きい袋の量（g）<input class="kt-in g2" type="number" min="1" value="500" inputmode="numeric"></label><label><span>大きい袋を捨てる分<output class="wo"></output></span><input aria-label="大きい袋を捨てる分" type="range" class="w" min="0" max="60" step="5" value="25"></label></div><div class="lf-est es"></div>'),
    init:(el) => { const v = (s) => +($(el, s) || {}).value || 0; if (!$(el, '.es')) return () => {};
      return watch(el, 'input', () => { const w = v('.w') / 100, a = v('.p1') / v('.g1') * 100, b = v('.p2') / v('.g2') * 100, c = v('.p2') / (v('.g2') * (1 - w)) * 100; $(el, '.wo').textContent = v('.w') + ' %';
        if (![a, b, c].every((x) => isFinite(x) && x > 0)) return verdict($(el, '.res'), 'warn', '値段と量に、1 以上の数を入れてください。');
        $(el, '.es').innerHTML = est([['小さい袋 100g', yen(a)], ['大きい袋 100g', yen(b)], ['食べた分の 100g', yen(c)]]);
        const f = a / b; verdict($(el, '.res'), c < a ? 'ok' : 'warn', c < a ? `捨てる分を入れても、<b>大きい袋のほうが割安</b>です（食べた分の 100g で ${yen(a - c)} の差）。` : b < a ? `札の値段では大きい袋が割安ですが、${v('.w')} % を捨てると<b>小さい袋のほうが割安</b>になります。境目は、捨てる分が ${Math.floor((1 - 1 / f) * 100)} % くらいの所です。` : '量あたりでも、小さい袋のほうが割安です。'); }); },
    desc:'量のちがう品物は、<b>100g あたり</b>にそろえるとくらべられます。大きい袋は割安に見えても、<b>使い切れずに捨てる分</b>を入れると逆になることがあります。つまみを動かして、入れかわる所を探してください。',
    prompt:'次の品物（名前・値段・量を貼る）を、100g あたりの値段にそろえて、安い順の表にして。単位が ml や個の物は分けて。さらに、2割を捨てた場合の値段も列に足して。計算の式も1つ見せて。' },
] });
NX.add('cook', { title:'保存・加熱・段取り', layout:'rows', items:[
  F('消費期限と賞味期限', 'Use-by and best-before', '<b>消費期限</b>は安全に食べられる期限、<b>賞味期限</b>はおいしく食べられる期限です。どちらも、袋を<b>開けずに、書かれた方法で保存した時</b>の話です。開けた後は、期限に関係なく早めに食べます。', '冷蔵庫の食品の一覧（名前・消費期限か賞味期限か・日付・開けたかどうか）を貼る。先に使う順に並べて、3日分の献立にして。期限をすぎた物を食べてよいかは判断しないで、「表示を確認」と書いて。', [['農林水産省：消費期限と賞味期限', 'https://www.maff.go.jp/j/syokuiku/kodomo_navi/featured/abc2.html']], ['最重要']),
  F('食中毒を防ぐ温度の目安', 'Safe temperatures', '厚生労働省の目安は、冷蔵庫が <b>10℃以下</b>、冷凍庫が <b>−15℃以下</b>、加熱は<b>中心部が 75℃で1分以上</b>です。残り物は浅い容器に小分けして早く冷まし、温め直しは 75℃以上にします。AI のレシピの加熱の時間は、目安として使います。', 'このレシピ（貼る）の手順に、食中毒を防ぐための確認を足して。肉の中心まで火が通ったかを確かめる所、生の肉に使った道具を分ける所、残りを冷ます所に印を付けて。温度は厚生労働省の「6つのポイント」に合わせて。', [['厚生労働省：家庭でできる食中毒予防の6つのポイント', 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/01_00006.html']], ['最重要']),
  F('はちみつは1歳を過ぎてから', 'No honey before age one', '<b>1歳未満の赤ちゃん</b>には、はちみつや、はちみつ入りの飲み物・お菓子を与えません。乳児ボツリヌス症になることがあり、<b>ふつうの加熱や調理では菌は死にません</b>。AI が出した離乳食や取り分けの案は、材料を1つずつ見ます。', '大人の夕食（献立を貼る）から、小さい子に取り分ける案を出して。子どもは（月齢）。材料を全部書き出し、その月齢で与えてよいか公的な情報で確かめる物に「要確認」と付けて。はちみつは使わないで。', [['厚生労働省：ハチミツを与えるのは1歳を過ぎてから', 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000161461.html']]),
  F('3品を同時に仕上げる', 'Cooking timeline', '何品か作る時は、レシピを1つずつ読むより、<b>1本の時間の表</b>にまとめると手が止まりません。コンロの数と、火を使わない作業（切る・漬ける・冷ます）を伝えると、待ち時間に別の作業が入ります。', '次の3つのレシピ（貼る）を、18時30分に同時にできあがるように、1つの時間の表にまとめて。コンロは2口、作る人は1人。5分きざみで、火を使う作業と使わない作業を分けて。最後に、おくれやすい所を1つ教えて。'),
  F('代わりの材料', 'Ingredient substitutes', '足りない材料は「何のために入れるか」で考えます。<b>とろみ・酸味・甘み・うまみ</b>のどれかを聞いてから代わりを選ぶと、失敗しにくくなります。アレルギーのある人が食べる時は、代わりの材料の表示も見ます。', 'このレシピ（貼る）で、（材料）が無い。その材料の役目を1文で説明して、家にある（材料の一覧）で代わりになる物を2つ。味がどう変わるかと、量の目安も書いて。（食べられない物）は使わないで。'),
] });

/* ================= おでかけ ================= */
const LEG = [['家から駅', 12], ['電車（待つ時間も）', 38], ['駅から集合の場所', 10]];
const clock = (m) => { m = ((m % 1440) + 1440) % 1440; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
NX.add('trip', { title:'出発の前に計算する', note:'時刻と、飛行機に持ちこめる電池は、出かける前に数字で確かめます。', layout:'cards lg', items:[
  { name:'家を出る時刻を逆算する', en:'When to leave', wide:true, stage:'free', tags:['体験'],
    demo:D(`<div class="nx-life-f"><label>集合の時刻<input class="kt-in at" type="time" value="10:00"></label>${LEG.map(([a, m], i) => `<label>${a}（分）<input class="kt-in lg" data-i="${i}" type="number" min="0" max="600" value="${m}" inputmode="numeric"></label>`).join('')}<label><span>ゆとり<output class="yo"></output></span><input aria-label="ゆとり" type="range" class="y" min="0" max="60" step="5" value="15"></label></div><ul class="nx-life-l ls"></ul>`),
    init:(el) => { const at = $(el, '.at'), ls = $(el, '.ls'), y = $(el, '.y'); if (!at || !ls || !y) return () => {};
      return watch(el, 'input', () => { const m = String(at.value).match(/^(\d{1,2}):(\d{2})/), legs = $$(el, '.lg').map((x) => Math.max(0, Math.round(+x.value || 0))), gap = +y.value; $(el, '.yo').textContent = gap + ' 分';
        if (!m) return verdict($(el, '.res'), 'warn', '集合の時刻を入れてください。');
        const goal = +m[1] * 60 + +m[2], sum = legs.reduce((a, b) => a + b, 0); let t = goal - gap - sum; const leave = t;
        ls.innerHTML = `<li class="ok"><span>家を出る</span><b>${clock(t)}</b></li>` + LEG.map(([a], i) => { t += legs[i]; return `<li><span>${a}<small>（${legs[i]} 分）</small></span><b>${clock(t)}</b></li>`; }).join('') + `<li><span>集合</span><b>${clock(goal)}</b></li>`;
        if (leave < 0) return verdict($(el, '.res'), 'warn', `前の日の <b>${clock(leave)}</b> に出ることになります。集合の時刻と、移動の時間を見直します。`);
        const r = LFC.trip([{ name:'家', start:clock(leave), stay:0, move:sum }, { name:'集合', start:clock(goal) }])[0];
        verdict($(el, '.res'), r.lv, `<b>${clock(leave)}</b> に出ると、${r.arrive} に着きます。${r.lv === 'ok' ? `1本乗りおくれても、${gap} 分までは取りもどせます。` : 'ゆとりが 15 分より短いので、乗りかえを1回まちがえると、おくれます。'}`); }); },
    desc:'集合の時刻から、<b>後ろから順に引いて</b>、家を出る時刻を出します。駅の中を歩く時間と、電車を待つ時間を忘れやすいので、分けて入れます。電車の時刻は AI に聞かず、<b>乗りかえ案内や鉄道会社のページ</b>で当日の物を見ます。',
    prompt:'10時に（場所）の入口に集合。家から駅まで歩いて12分、電車は（路線）で38分くらい。駅から入口まで10分。ゆとり15分を入れて、家を出る時刻と、とちゅうの通過の時刻を表にして。電車の時刻は「当日に確認」と書いて。' },
  { name:'飛行機に持ちこめる電池か', en:'Power bank on a plane', wide:true, stage:'free', tags:['体験','最重要'],
    demo:D('<div class="nx-life-f"><label>容量（mAh）<input class="kt-in a" type="number" min="1" step="100" value="20000" inputmode="numeric"></label><label>電圧（V）<input class="kt-in v" type="number" min="1" step="0.1" value="3.7" inputmode="decimal"></label><label>持っていく個数<input class="kt-in n" type="number" min="1" max="20" value="2" inputmode="numeric"></label></div><div class="lf-est es"></div>'),
    init:(el) => { const g = (s) => +($(el, s) || {}).value || 0; if (!$(el, '.es')) return () => {};
      return watch(el, 'input', () => { const wh = g('.a') * g('.v') / 1000, n = Math.round(g('.n')); if (!(wh > 0) || n < 1) return verdict($(el, '.res'), 'warn', '本体に書いてある数を入れてください。');
        $(el, '.es').innerHTML = est([['1個の大きさ', `${Math.round(wh * 10) / 10} Wh`], ['上限', '160 Wh'], ['個数（上限 2個）', `${n} 個`]]);
        const over = wh > 160, many = n > 2; verdict($(el, '.res'), over || many ? 'bad' : wh > 100 ? 'warn' : 'ok', over ? `<b>160Wh をこえる</b>ので、持ちこめません。` : many ? `大きさは範囲の中ですが、<b>1人2個まで</b>です。` : wh > 100 ? '国の決まりの範囲の中です。ただし、2027年1月1日から <b>100Wh 以下</b>にしぼる航空会社があるので、乗る会社に確かめます。' : '国の決まりの範囲の中です。<b>預ける荷物には入れず</b>、機内に持ちこみます。機内では、充電にも使えません。'); }); },
    desc:'モバイルバッテリーは、<b>mAh × V ÷ 1000</b> で Wh（ワット時）に直します。2026年4月24日から、国内のルールは<b>1人2個まで（160Wh 以下）</b>、機内での<b>本体への充電も、スマホなどへの充電もしない</b>、になりました。預ける荷物には入れられません。航空会社のほうがきびしいこともあります。',
    prompt:'飛行機に乗る。モバイルバッテリーの表示は（mAh と V を写す）で、（個数）個。Wh に直す式を見せて計算して。国土交通省と（航空会社）の公式ページで確かめる点を、チェックリストにして。答えは断定せず、確かめる場所を書いて。',
    source:[['国土交通省：モバイルバッテリーの機内持込みの新たなルール（2026年4月14日）', 'https://www.mlit.go.jp/report/press/kouku10_hh_000310.html'], ['国土交通省：機内持込・お預け手荷物における危険物の代表例', 'https://www.mlit.go.jp/koku/koku_fr2_000007.html']], checked:CK },
] });
NX.into('trip', 'おでかけの要点', [
  F('持ち物リストを条件で作る', 'Packing list', '「旅行の持ち物」とだけ頼むと、だれにでも当てはまる長い一覧になります。<b>日数・行き先の気温・子どもの有無・する事</b>を伝え、「必ず」「あれば便利」「現地で買える」に分けてもらうと、荷物が減ります。', '2泊3日で（行き先）へ行く。大人2人と4歳1人。予定は水族館と海辺の散歩。洗濯は1回できる。持ち物を「必ず」「あれば便利」「現地で買える」に分けて、数も書いて。薬・保険証・充電の道具の抜けが無いかも見て。'),
  F('海外の危険情報は4段階', 'Travel advisory levels', '外務省の危険情報は、<b>レベル1「十分注意」・2「不要不急の渡航は止める」・3「渡航は止める」・4「退避する」</b>の4つです。同じ国でも地域でちがいます。AI の答えは古いことがあるので、出発の前と当日に、公式のページで見ます。', '（国・都市）へ（時期）に行く。外務省の海外安全ホームページで確かめる項目（危険情報・感染症・入国の手続き・大使館の連絡先）を、チェックリストにして。今のレベルは推測で書かず、私が書きこむ欄を空けて。', [['外務省：危険情報の説明', 'https://www.anzen.mofa.go.jp/masters/risk.html']], ['最重要']),
  F('たびレジ', 'Tabi-Reg', '外務省の、海外へ行く人のためのメール配信です。日程と行き先を登録すると、<b>その国の安全の情報</b>がメールで届きます。日本にいる家族のメールアドレスも一緒に登録できます。登録は、公式のページから自分で行います。', '海外旅行（国・日程）の前にする事を、出発の1か月前・1週間前・前日に分けて表にして。たびレジの登録、パスポートの残りの期間の確認、海外旅行の保険、クレジットカードの連絡先の控えを入れて。', [['外務省：たびレジ', 'https://www.ezairyu.mofa.go.jp/tabireg/index.html']]),
  F('旅のしおりを1枚にする', 'One-page itinerary', '決まった予定は、<b>スマホで1画面に収まる表</b>にして、一緒に行く人に送ります。予約の番号は入れず、「だれが持っているか」だけを書くと、画面を見られても安心です。', '決まった予定（貼る）を、スマホで読める1枚のしおりにして。時刻・場所・移動・予約した人の列を作り、1日15行まで。予約番号や電話番号は書かず「○○さんが保管」にして。雨の日に変える所に印を付けて。'),
  F('一緒に行く人に合わせる', 'Plan for everyone', 'ベビーカーや車いすの人、長く歩けない人がいる時は、<b>段差・エレベーター・休む所・トイレ</b>を先に伝えます。AI は設備の有無をまちがえやすいので、駅と施設の公式のバリアフリーの案内で確かめます。', '車いすの家族と（場所）へ日帰りで行く。1日の移動は3か所まで、1時間に1回は休む。段差・エレベーター・多目的トイレを、公式ページで確かめるための質問の一覧と、行けなかった時の代わりの案を作って。'),
]);

/* ================= お金 ================= */
const WHO4 = ['あおい', 'はる', 'そら', 'りん'], PAID = [12000, 3600, 0, 0];
const settle = (paid) => { const n = paid.length, total = paid.reduce((a, b) => a + b, 0), base = Math.floor(total / n), rest = total - base * n, bal = paid.map((p, i) => p - base - (i < rest ? 1 : 0)), out = [];
  for (let k = 0; k < 20; k++){ const hi = bal.indexOf(Math.max(...bal)), lo = bal.indexOf(Math.min(...bal)), v = Math.min(bal[hi], -bal[lo]); if (v <= 0) break; bal[hi] -= v; bal[lo] += v; out.push([lo, hi, v]); }
  return { total, base, rest, out }; };
const revolve = (balance, pay, rate) => { let b = balance, fee = 0, m = 0; while (b > 0 && m < 600){ const i = Math.floor(b * rate / 1200); if (pay <= i) return { never:true, first:i }; fee += i; b = b + i - Math.min(pay, b + i); m++; } return { m, fee, total:balance + fee, never:b > 0 }; };
NX.add('money', { title:'払う前に計算する', note:'金額はどれも例えです。自分の数字に変えて使います。', layout:'cards lg', items:[
  { name:'割り勘の精算', en:'Split the bill', wide:true, stage:'free', tags:['体験'],
    demo:D(`<div class="nx-life-f">${WHO4.map((w, i) => `<label>${w}さんが払った（円）<input class="kt-in p" data-i="${i}" type="number" min="0" step="100" value="${PAID[i]}" inputmode="numeric"></label>`).join('')}</div><ul class="nx-life-l ls"></ul>`),
    init:(el) => { const ls = $(el, '.ls'); if (!ls) return () => {};
      return watch(el, '.p', () => { const r = settle($$(el, '.p').map((x) => Math.max(0, Math.round(+x.value || 0))));
        ls.innerHTML = r.out.length ? r.out.map(([a, b, v]) => `<li><span>${WHO4[a]}さん → ${WHO4[b]}さん</span><b>${yen(v)}</b></li>`).join('') : '<li><span>だれも払わなくてよい状態です</span></li>';
        verdict($(el, '.res'), r.out.length ? 'ok' : '', r.total ? `合計 ${yen(r.total)}、1人 <b>${yen(r.base)}</b>${r.rest ? `（割り切れない ${r.rest} 円は、前の人から1円ずつ）` : ''}。お金のやり取りは <b>${r.out.length} 回</b>で終わります。` : '払った金額を入れてください。'); }); },
    desc:'立てかえた金額を入れると、<b>だれがだれに、いくら渡すか</b>が、少ない回数で出ます。人によって食べた物がちがう時や、とちゅうで帰った人がいる時は、AI に条件を文で伝えて、<b>合計が元の金額と合うか</b>を確かめます。',
    prompt:'4人の旅行の精算をして。立てかえは（だれが・何に・いくら）。2日目の昼食は（名前）を除いた3人で割る。だれがだれにいくら渡すかを、やり取りが少ない形で。最後に、全員の負担の合計が、払った合計と合うかを確かめる計算も見せて。' },
  { name:'リボ払いの手数料をたしかめる', en:'Revolving payment cost', wide:true, stage:'free', tags:['体験','最重要'],
    demo:D('<div class="nx-life-f"><label><span>使った金額<output class="bo"></output></span><input aria-label="使った金額" type="range" class="b" min="50000" max="500000" step="10000" value="200000"></label><label><span>毎月払う額<output class="po"></output></span><input aria-label="毎月払う額" type="range" class="p" min="3000" max="50000" step="1000" value="5000"></label><label><span>手数料の率（年）<output class="ro"></output></span><input aria-label="手数料の率（年）" type="range" class="r" min="5" max="18" step="0.5" value="15"></label></div><div class="lf-est es"></div>'),
    init:(el) => { const g = (s) => +($(el, s) || {}).value || 0; if (!$(el, '.es')) return () => {};
      return watch(el, 'input', () => { const b = g('.b'), p = g('.p'), rt = g('.r'), r = revolve(b, p, rt), r2 = revolve(b, p * 2, rt);
        $(el, '.bo').textContent = yen(b); $(el, '.po').textContent = yen(p); $(el, '.ro').textContent = rt + ' %';
        if (r.never){ $(el, '.es').innerHTML = est([['終わるまで', '終わらない'], ['最初の月の手数料', yen(r.first || 0)], ['払う合計', '—']]); return verdict($(el, '.res'), 'bad', '毎月払う額が手数料より少ないので、<b>元の金額が減りません</b>。'); }
        const y = Math.floor(r.m / 12), mo = r.m % 12; $(el, '.es').innerHTML = est([['終わるまで', `${y ? y + '年' : ''}${mo ? mo + 'か月' : ''}`], ['手数料の合計', yen(r.fee)], ['払う合計', yen(r.total)]]);
        verdict($(el, '.res'), r.fee > b * 0.2 ? 'bad' : r.fee > b * 0.08 ? 'warn' : 'ok', `手数料は、使った金額の <b>${Math.round(r.fee / b * 100)} %</b> です。毎月の額を2倍にすると、手数料は ${yen(r2.fee)} になります。`); }); },
    desc:'リボ払いは、毎月の支払いが一定で、<b>手数料が「残高」に応じてかかる</b>方式です。月の額が小さいほど、長く払い、手数料がふくらみます。これは、手数料を毎月の額にふくめる形の、小さな再現です。本当の率と計算は、カード会社の明細と規約で確かめます。',
    prompt:'残高（金額）、年率（%）、毎月の支払い（金額・手数料をふくむ）で、支払いが終わるまでの表を、最初の6か月と最後の1か月だけ見せて。月の手数料＝残高×年率÷12。毎月の額を1.5倍・2倍にした時の、合計の差も出して。どうするかは私が決めるので、すすめないで。',
    source:[['日本クレジット協会：クレジットの支払方法', 'https://www.j-credit.or.jp/customer/basis/payment.html']], checked:CK },
  { name:'電気代の目安を計算する', en:'Electricity cost', wide:true, stage:'free', tags:['体験'],
    demo:D('<div class="nx-life-f"><label>消費電力（W）<input class="kt-in w" type="number" min="1" step="10" value="1000" inputmode="numeric"></label><label><span>1日に使う時間<output class="ho"></output></span><input aria-label="1日に使う時間" type="range" class="h" min="0.5" max="24" step="0.5" value="4"></label><label><span>1か月に使う日<output class="do"></output></span><input aria-label="1か月に使う日" type="range" class="d" min="1" max="30" value="30"></label><label>1kWh の単価（円）<input class="kt-in u" type="number" min="1" step="0.1" value="31" inputmode="decimal"></label></div><div class="lf-est es"></div>'),
    init:(el) => { const g = (s) => +($(el, s) || {}).value || 0; if (!$(el, '.es')) return () => {};
      return watch(el, 'input', () => { const h = g('.h'), d = g('.d'), day = g('.w') * h / 1000 * g('.u'); $(el, '.ho').textContent = h + ' 時間'; $(el, '.do').textContent = d + ' 日';
        $(el, '.es').innerHTML = est([['1時間', yen(h ? day / h : 0)], ['1日', yen(day)], ['1か月', yen(day * d)]]);
        verdict($(el, '.res'), day * d >= 3000 ? 'warn' : 'ok', `${g('.w').toLocaleString()} W ÷ 1000 × ${h} 時間 × ${d} 日 × ${g('.u')} 円 ＝ <b>${yen(day * d)}</b>。1日 1時間へらすと、1か月で ${yen(Math.min(h, 1) * g('.w') / 1000 * g('.u') * d)} 下がります。`); }); },
    desc:'電気代は <b>W ÷ 1000 × 時間 × 単価</b>です。W は本体の表示に書いてあります。家電の公正取引協議会が決めた目安の単価は <b>31円／kWh（税込）</b>で、本当の単価は契約で変わります。エアコンや冷蔵庫は動きが強くなったり弱くなったりするので、この計算より低くなることがあります。',
    prompt:'家電の一覧（名前・W・1日に使う時間を貼る）から、1か月の電気代を高い順の表にして。単価は（検針票の金額）円／kWh。式も書いて。W の数字が無い物は推測で埋めず「本体の表示を確認」と書いて。',
    source:[['全国家庭電気製品公正取引協議会：よくある質問（目安単価）', 'https://www.eftc.or.jp/qa/']], checked:CK },
] });
NX.into('money', 'お金の要点', [
  F('医療費控除の下ごしらえ', 'Medical expense records', '1年に払った医療費から、保険などで<b>もどった額と 10万円</b>（総所得金額等が200万円未満の人は、その5％）を引いた金額が、控除の対象です（最高200万円）。もどる税金の額ではありません。AI には<b>集計の表づくり</b>だけを頼み、当てはまるかは国税庁のページか税務署で確かめます。', '医療費の領収書のメモ（日付・病院や薬局・金額・もどった額を貼る。名前は消してある）を、人ごと・病院ごとの表にまとめて、合計を出して。同じ日の同じ金額は「重なりかも」と印を付けて。対象になるかは判断せず、確かめる物を一覧にして。', [['国税庁：No.1120 医療費を支払ったとき（医療費控除）', 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1120.htm']]),
  F('注文の最後の画面を撮る', 'Save the final screen', '通販の最後の確認画面には、<b>分量・値段・支払いの時期・引き渡しの時期・解約の決まり</b>を出すことが、法律で決まっています。注文の前にここを読み、画面を撮っておくと、「1回だけのつもりが定期だった」に気づけます。', '通販の最後の画面の文（名前と住所は消して貼る）から、「1回だけか、続くか」「全部でいくらか」「いつまでに、どうやめるか」「返品できるか」を表にして。書いていない事は「記載なし」と書いて。', [['消費者庁 特定商取引法ガイド：通信販売', 'https://www.no-trouble.caa.go.jp/what/mailorder/']], ['最重要']),
  F('毎月決まって出るお金から見る', 'Fixed costs first', '家賃・保険・通信・会員費のように<b>毎月同じだけ出るお金</b>は、1回見直すと、その後ずっと効きます。食費などの毎日がまんする物より先に見ます。AI には、金額ではなく「いつ・どこで変えられるか」の整理を頼みます。', '毎月決まって出るお金の一覧（名前と金額だけを貼る）を、大きい順に並べて。それぞれに「変えられる時期」「変えるのにかかるお金」「確かめる相手」の空欄を作って。どれをやめるべきかは言わず、私が考えるための質問を5つ出して。'),
]);

/* ================= 読み解く ================= */
const COOL = [['訪問販売', 8], ['電話での勧誘', 8], ['エステ・語学教室・学習塾など、長く続く契約', 8], ['家に来た業者が物を買い取る', 8], ['連鎖販売（人を誘うと収入になる）', 20], ['内職・モニターの仕事をうたう契約', 20], ['ネット通販・カタログ通販', 0]];
const LETTER = '〇〇市 保育課からのお知らせ\n\n一時預かりの利用登録の更新について\n更新を希望する方は、2月14日（日）までに申請してください。\n更新手数料は 1,200円です。\n必要なもの：申請書、本人確認書類の写し、写真1枚\n問い合わせ先：保育課 0000-00-0000（平日 8:30〜17:00）';
const pull = (text) => { const s = String(text).normalize('NFKC'), all = (re) => [...new Set((s.match(re) || []).map((x) => x.trim()))];
  return [['いつまで', all(/(?:(?:令和\d+|\d{4})年)?\d{1,2}月\d{1,2}日(?:\([日月火水木金土]\))?(?:必着|消印有効|まで)?/g)], ['いくら', all(/\d[\d,]*円/g)], ['何が要るか', all(/(?:必要なもの|必要書類|持ち物|添付書類)\s*[::]\s*[^\n]+/g).map((x) => x.replace(/^[^::]+[::]\s*/, ''))], ['聞く相手', all(/0\d{1,4}-\d{1,4}-\d{3,4}/g)]]; };
/* 洗濯表示。形は JIS L 0001 の基本の記号（おけ・三角・四角と円・アイロン）を、線だけで描く */
const X = '<path d="M10 8 L54 52 M54 8 L10 52"/>', dots = (n, y) => Array.from({ length:n }, (_, i) => `<circle class="dot" cx="${32 + (i - (n - 1) / 2) * 9}" cy="${y}" r="3"/>`).join('');
const TUB = (t, bars, no) => `<svg viewBox="0 0 64 60" aria-hidden="true"><path d="M6 12 L13 42 H51 L58 12"/><path d="M8.5 20 q6 -5 11.7 0 t11.7 0 t11.7 0 t11.7 0"/>${no ? X : `<text x="32" y="38">${t}</text>`}${bars > 0 ? '<path d="M14 49 H50"/>' : ''}${bars > 1 ? '<path d="M14 55 H50"/>' : ''}</svg>`;
const TRI = (k) => `<svg viewBox="0 0 64 60" aria-hidden="true"><path d="M32 8 L58 52 H6 Z"/>${k === 1 ? '<path d="M27 52 L42 25 M38 52 L49 37"/>' : k === 2 ? X : ''}</svg>`;
const DRY = (k) => `<svg viewBox="0 0 64 60" aria-hidden="true"><rect x="9" y="7" width="46" height="46"/><circle cx="32" cy="30" r="19"/>${k < 2 ? dots(2 - k, 30) : X}</svg>`;
const IRON = (k) => `<svg viewBox="0 0 64 60" aria-hidden="true"><path d="M18 14 H48 L56 48 H6 Q8 30 24 28 H50"/>${k < 3 ? dots(3 - k, 39) : X}</svg>`;
const opt = (a) => a.map((x, i) => `<option value="${i}">${x}</option>`).join('');
NX.add('read', { title:'期限と記号を読む', note:'書類の期限と、服の表示を、自分の手で読み取る練習です。', layout:'cards lg', items:[
  { name:'クーリング・オフの最後の日', en:'Cooling-off deadline', wide:true, stage:'free', tags:['体験','最重要'],
    demo:D(`<div class="nx-life-f"><label>契約のしかた<select class="kt-in k">${COOL.map(([a], i) => `<option value="${i}">${a}</option>`).join('')}</select></label><label>契約の書面を受け取った日<input class="kt-in d" type="date"></label></div><div class="lf-est es"></div>`),
    init:(el) => { const k = $(el, '.k'), d = $(el, '.d'); if (!k || !d || !$(el, '.es')) return () => {}; d.value = iso(today() - 3 * DAY);
      return watch(el, '.k, .d', () => { const [name, n] = COOL[+k.value], t = parseDay(d.value); if (isNaN(t)) return verdict($(el, '.res'), 'warn', '受け取った日を入れてください。');
        if (!n){ $(el, '.es').innerHTML = est([['クーリング・オフ', 'なし'], ['見る所', '返品の決まり'], ['相談', '188']]); return verdict($(el, '.res'), 'bad', '通信販売には、クーリング・オフの制度は<b>ありません</b>。返品できるかは、お店の返品の決まりで決まります。'); }
        const end = t + (n - 1) * DAY, left = Math.round((end - today()) / DAY); $(el, '.es').innerHTML = est([['1日目', showDay(t)], ['期間', n + ' 日間'], ['最後の日', showDay(end)]]);
        verdict($(el, '.res'), left < 0 ? 'bad' : left <= 2 ? 'warn' : 'ok', left < 0 ? '数えた期間は<b>過ぎています</b>。書面に不備がある時などは、過ぎていてもできる場合があるので、188 に相談します。' : `あと <b>${left} 日</b>です。はがきや書面、メールや専用フォームで知らせ、<b>送った記録</b>を残します。`); }); },
    desc:'期間は、契約の書面を<b>受け取った日を1日目</b>として数えます。訪問販売や電話での勧誘は <b>8日間</b>、連鎖販売などは <b>20日間</b>。<b>通信販売にはありません</b>。条件で変わるので、これは数え方の練習です。迷ったら、早めに消費者ホットライン <b>188</b> へ。',
    prompt:'訪問販売で契約した。書面を受け取ったのは（日付）。クーリング・オフを知らせる文の下書きを作って。契約した日・商品名・金額・会社名・知らせた日を入れる欄は空けて。できるかどうかの判断はせず、188 に電話して聞く事を3つにまとめて。',
    source:[['国民生活センター：クーリング・オフ', 'https://www.kokusen.go.jp/soudan_now/data/coolingoff.html']], checked:CK },
  { name:'お知らせから4つを抜き出す', en:'Pull out the key facts', wide:true, stage:'free', tags:['体験'],
    demo:D('<div class="nx-life-2"><textarea class="kt-in src" spellcheck="false" aria-label="お知らせの文"></textarea><ul class="nx-life-l ls"></ul></div>'),
    init:(el) => { const ta = $(el, '.src'), ls = $(el, '.ls'); if (!ta || !ls) return () => {}; ta.value = LETTER;
      return watch(el, '.src', () => { const r = pull(ta.value), none = r.filter(([, v]) => !v.length).map(([a]) => a), id = /(?:^|\D)\d{4}[ -]?\d{4}[ -]?\d{4}(?!\d)/.test(ta.value.normalize('NFKC'));
        ls.innerHTML = r.map(([a, v]) => `<li class="${v.length ? '' : 'bad'}"><small>${a}</small><b>${v.length ? v.map(esc).join('<br>') : '見つからない'}</b></li>`).join('');
        verdict($(el, '.res'), id ? 'bad' : none.length ? 'warn' : 'ok', id ? '<b>12けたの番号</b>があります。マイナンバーかもしれません。AI に渡す前に消します。' : none.length ? `「<b>${none.join('・')}</b>」が見つかりません。別の紙や裏面を見て、無ければ窓口に聞きます。` : '✓ 4つともそろいました。期限はカレンダーに入れ、元の紙も取っておきます。'); }); },
    desc:'役所や学校からの紙は、<b>いつまで・いくら・何が要る・だれに聞く</b>の4つを抜き出すと、する事が決まります。文を消したり、期限を書きかえたりしてみてください。この見本は決まった書き方だけを探すので、AI に頼む時も、<b>元の紙と1つずつ見くらべます</b>。',
    prompt:'次のお知らせ（名前と番号を消して貼る）から、「いつまでに」「いくら」「何が要る」「だれに聞く」「しないとどうなる」を表にして。元の文をそのまま写した列も付けて。書いていない事は推測せず「記載なし」と書いて。' },
  { name:'洗濯表示を組み立てる', en:'Care labels', wide:true, stage:'free', tags:['体験'],
    demo:D(`<div class="nx-life-f"><label>洗い方<select class="kt-in a">${opt(['洗濯機（ふつう）', '洗濯機（弱い）', '洗濯機（とても弱い）', '家で洗えない'])}</select></label><label>水の温度の上限<select class="kt-in t"><option>30</option><option selected>40</option><option>50</option><option>60</option></select></label><label>漂白<select class="kt-in b">${opt(['どちらの漂白剤も使える', '酸素系だけ使える', '漂白できない'])}</select></label><label>タンブル乾燥<select class="kt-in d">${opt(['高い温度でできる', '低い温度でできる', 'できない'])}</select></label><label>アイロン<select class="kt-in i">${opt(['210℃まで', '160℃まで', '120℃まで', 'かけられない'])}</select></label></div><div class="nx-life-w ws"></div>`),
    init:(el) => { const g = (s) => +($(el, s) || {}).value || 0, ws = $(el, '.ws'); if (!ws) return () => {}; $(el, '.a').value = 1; $(el, '.b').value = 1; $(el, '.d').value = 2; $(el, '.i').value = 1;
      return watch(el, 'select', () => { const a = g('.a'), t = g('.t'), none = a === 2 && t > 40;
        ws.innerHTML = [[a === 3 ? TUB(0, 0, true) : TUB(t, a), a === 3 ? '家では洗えない' : `${t}℃まで。線が${['無い＝ふつう', '1本＝弱く', '2本＝とても弱く'][a]}`], [TRI(g('.b')), ['塩素系も酸素系もよい', '酸素系だけ', '漂白しない'][g('.b')]], [DRY(g('.d')), ['点2つ＝高い温度（80℃まで）', '点1つ＝低い温度（60℃まで）', '乾燥機に入れない'][g('.d')]], [IRON(g('.i')), ['点3つ＝210℃まで', '点2つ＝160℃まで', '点1つ＝120℃まで', 'アイロンをかけない'][g('.i')]]].map(([s, x]) => `<div>${s}<span>${x}</span></div>`).join('');
        verdict($(el, '.res'), none ? 'warn' : 'ok', none ? `「とても弱く」の記号は、30℃と40℃にだけあります。${t}℃では、ふつうか、弱くの2つです。` : `${a === 3 ? '家では洗わず、クリーニングのお店に相談する服です' : `<b>${t}℃までの水で、${['ふつうに', '弱く', 'とても弱く'][a]}</b>洗える服です`}。${g('.d') === 2 ? '乾燥機には入れず、干します。' : ''}${g('.b') === 1 ? '漂白剤は、酸素系だけを使います。' : g('.b') === 2 ? '漂白剤は使いません。' : ''}数字は上限、線が多いほど弱く、点が多いほど熱い、と読みます。`); }); },
    desc:'服の表示は、<b>おけ＝洗う、三角＝漂白、四角＝乾かす、アイロン、円＝クリーニング</b>の5つが元です。数字は水の温度の上限、下の線は弱さ、点は熱さを表します。書いてあるのは「<b>ここまでならよい</b>」という上限なので、それより弱く洗うのはかまいません。',
    prompt:'服の洗濯表示の写真を見せる。記号を左から順に、読み取った物と意味を表にして。読めない記号は「読めない」と書いて。一緒に洗ってよい服の組み分けも、いちばん弱い物に合わせて提案して。',
    source:[['消費者庁：新しい洗濯表示（令和6年8月20日以降）', 'https://www.caa.go.jp/policies/policy/representation/household_goods/guide/wash_02.html']], checked:CK },
] });
NX.add('read', { title:'住まいと片づけの手続き', layout:'rows', items:[
  F('引っ越しの届け出', 'Moving notifications', 'ほかの市区町村へ移る時は、<b>前の所で転出届</b>、<b>移った日から14日以内に新しい所で転入届</b>を出します。マイナンバーカードがあれば、転出届はマイナポータルから出せます。転入届は、新しい市区町村の窓口へ行きます。', '（日付）に（市）から（市）へ引っ越す。大人2人と小学生1人。役所・電気・ガス・水道・ネット・学校・郵便の手続きを、「1か月前」「1週間前」「当日」「14日以内」に分けて表にして。市のページで確かめる物には「要確認」と付けて。', [['総務省：住所の異動届は正しく行われていますか？', 'https://www.soumu.go.jp/menu_kyotsuu/important/topics081127.html'], ['デジタル庁：引越し手続オンラインサービス', 'https://www.digital.go.jp/policies/moving_onestop_service']]),
  F('原状回復（部屋を返す時）', 'Restoring a rental', '国土交通省のガイドラインでは、原状回復は<b>「借りた時の状態に戻すこと」ではありません</b>。ふつうに住んで古くなった分は家賃にふくまれ、不注意などで付けた傷や汚れを直す分が、借りた人の負担です。契約の内容が先なので、まず契約書を読みます。', '部屋を出る時の請求書（名前と住所を消して貼る）を、項目ごとの表にして。「場所」「理由」「金額」と、入居した時の写真で確かめる所の列を付けて。払うべきかは判断せず、管理会社に聞く質問を5つ作って。もめた時の相談先は188。', [['国土交通省：「原状回復をめぐるトラブルとガイドライン」について', 'https://www.mlit.go.jp/jutakukentiku/house/jutakukentiku_house_tk3_000020.html']]),
  F('家電4品目の捨て方', 'Recycling home appliances', '<b>エアコン・テレビ・冷蔵庫と冷凍庫・洗濯機と衣類乾燥機</b>は、家電リサイクル法の対象です。捨てる人が、収集運搬の料金とリサイクル料金を払い、お店などに引き取ってもらいます。買いかえる時は、新しい物を買うお店に先に聞きます。', '（家電の種類・大きさ・買った年）を手放したい。買いかえる場合と、捨てるだけの場合に分けて、連絡する相手・聞く事・用意する物を表にして。料金は推測で書かず、「お店とメーカーのページで確認」と書いて。', [['環境省：家電リサイクル法の概要', 'https://www.env.go.jp/recycle/kaden/gaiyo.html']]),
  F('電池と、電池の入った物の捨て方', 'Disposing of batteries', 'モバイルバッテリー・コードレスの掃除機・ハンディ扇風機などの<b>リチウムイオン電池</b>は、衝撃や高い温度で火が出ることがあり、ごみ処理の施設で火災が起きています。ふつうのごみに混ぜず、<b>住んでいる市区町村のルール</b>で出します。', '捨てたい物の一覧（貼る）から、充電して使う物を見つけて印を付けて。私は（市区町村）に住んでいる。市の公式ページで調べる言葉と、出す前に確かめる事（本体から外せるか・ふくらんでいないか）をまとめて。', [['環境省：リチウムイオン電池関係', 'https://www.env.go.jp/recycle/waste/lithium_1/index.html']], ['最重要']),
] });

/* ================= 相談先（もしもの備え） ================= */
NX.add('ai', { before:'触って理解する', title:'もしもの備え', note:'災害の時は、AI より先に、公式の情報と家族の約束が役に立ちます。', layout:'cards lg', items:[
  { name:'家の備蓄を数える', en:'Emergency stock', wide:true, stage:'free', tags:['体験','最重要'],
    demo:D('<div class="nx-life-f"><label><span>家族の人数<output class="no"></output></span><input aria-label="家族の人数" type="range" class="n" min="1" max="8" value="3"></label><label><span>備える日数<output class="do"></output></span><input aria-label="備える日数" type="range" class="d" min="1" max="7" value="3"></label><label>今ある水（2L のボトルの本数）<input class="kt-in w" type="number" min="0" value="6" inputmode="numeric"></label><label>今ある食料（食分）<input class="kt-in f" type="number" min="0" value="12" inputmode="numeric"></label></div><div class="lf-est es"></div>'),
    init:(el) => { const g = (s) => +($(el, s) || {}).value || 0; if (!$(el, '.es')) return () => {};
      return watch(el, 'input', () => { const n = g('.n'), d = g('.d'), L = n * d * 3, bt = Math.ceil(L / 2), food = n * d * 3, lw = Math.max(0, bt - g('.w')), lf = Math.max(0, food - g('.f')), days = Math.floor(Math.min(g('.w') * 2 / (n * 3), g('.f') / (n * 3)) * 10) / 10;
        $(el, '.no').textContent = n + ' 人'; $(el, '.do').textContent = d + ' 日'; $(el, '.es').innerHTML = est([['水', `${L} L（${bt} 本）`], ['食料', `${food} 食`], ['今の備えで', `${days} 日分`]]);
        verdict($(el, '.res'), !lw && !lf ? (d < 3 ? 'warn' : 'ok') : days < 1 ? 'bad' : 'warn', !lw && !lf ? (d < 3 ? '入れた日数は足りていますが、目安は<b>最低3日分</b>です。' : '✓ 足りています。ふだん使って、使った分を買い足すと、古くなりません。') : `あと ${[lw ? `水 <b>${lw} 本</b>` : '', lf ? `食料 <b>${lf} 食</b>` : ''].filter(Boolean).join('と、')} です。一度に買わず、買い物のたびに1つずつ足します。`); }); },
    desc:'水は、飲む分と調理の分を合わせて<b>1人1日 3L</b>、<b>最低3日分</b>が目安です（農林水産省）。食料は1日3食で数えています。ほかに、携帯トイレ・明かり・電池・ふだん飲む薬・赤ちゃんやペットの物も、家に合わせて足します。',
    prompt:'家族（人数・年齢・食べられない物）の、災害の備えを3日分で表にして。水は1人1日3L。「ふだんも使う物」を多めにして、使ったら買い足す形にして。カセットこんろが使える時と使えない時の食事の案も。薬は「かかりつけに相談」と書いて。',
    source:[['農林水産省：大事な水、どうやって備えますか？', 'https://www.maff.go.jp/j/zyukyu/foodstock/imadoki/imadoki02_10.html']], checked:CK },
] });
NX.add('ai', { before:'触って理解する', title:'災害と、急な困りごとの連絡先', note:'かける前に、番号と受付の時間を、それぞれの公式のページで確かめます。', layout:'rows', items:[
  F('警戒レベル4までに避難する', 'Evacuate by level 4', '避難の情報は5段階です。<b>レベル3は高齢者等避難、レベル4は避難指示</b>。レベル5は、もう安全に逃げられないかもしれない段階なので、<b>4までに必ず避難</b>します。2026年5月の下旬からは、大雨などの情報にも「レベル4」のような数字が付きました。', 'わが家の避難の計画を、レベル2・3・4の時にする事に分けて表にして。家族は（人数・年齢・歩く速さ）。避難先は（場所）で歩いて（分）。だれが何を持つか、だれに連絡するかも入れて。今の警報は、気象庁と市のページで見るので書かないで。', [['内閣府：避難情報に関するガイドライン', 'https://www.bousai.go.jp/oukyu/hinanjouhou/r3_hinanjouhou_guideline/']], ['最重要']),
  F('ハザードマップ', 'Hazard maps', '国の「ハザードマップポータルサイト」では、住所や今いる場所から、<b>洪水・土砂災害・高潮・津波</b>の危険を地図に重ねて見られます。家だけでなく、学校・仕事場・よく通る道も見ます。危険があるかどうかを、AI に聞いて決めません。', '家と学校の、ハザードマップの結果（洪水・土砂・高潮・津波の色を自分で写す）を貼る。家族に説明するための1枚にまとめて。雨の時に通らない道、集まる場所を2つ、確かめる日を入れて。分からない所は空欄にして。', [['国土交通省・国土地理院：ハザードマップポータルサイト', 'https://disaportal.gsi.go.jp/']]),
  F('災害用伝言ダイヤル 171', 'Disaster message dial', '大きな地震などで電話がつながりにくい時に始まる、<b>声の伝言板</b>です。ふだんは使えませんが、体験利用の日があります。家族で「どの電話番号で録音するか」を先に決めておくと、離れていても無事を伝えられます。', '家族（人数と、昼にいる場所の種類だけ）で、災害の時の連絡の約束を1枚にまとめて。171で使う電話番号を書く空欄、集まる場所、30分つながらない時にする事、遠くの親せきに伝える事を入れて。財布に入る大きさで。', [['NTT東日本：災害用伝言ダイヤル（171）', 'https://www.ntt-east.co.jp/saigai/voice171/']]),
  F('詐欺かもしれない時は #9110', 'Police consultation line', '「お金を急がせる」「だれにも言うなと言う」「画面を見せたまま操作させる」電話やメッセージは、いったん切ります。不安な時は、<b>警察相談専用窓口 #9110</b> に相談できます。今まさに危ない時は 110 です。AI に「本物か」を決めさせず、<b>自分で調べた番号</b>にかけ直します。', 'とどいたメッセージ（リンクと番号を消して貼る）を、「急がせる言葉」「お金や番号を求める言葉」「名のっている相手」に分けて印を付けて。本物かどうかは決めないで。公式の連絡先を自分で探す手順と、家族に話す時の短い説明を書いて。', [['警察庁：SOS47 特殊詐欺対策ページ', 'https://www.npa.go.jp/bureau/safetylife/sos47/']], ['最重要']),
  F('法律の困りごとの案内（法テラス）', 'Legal support', '「どこに相談すればよいか分からない」法律の困りごとは、<b>法テラス・サポートダイヤル 0570-078374</b> で、相談の窓口や制度を案内してもらえます。AI には、法律の判断ではなく、<b>起きた事を日付の順に並べる</b>作業を頼みます。', '法律の相談の前に、起きた事（名前は A・B にして貼る）を、日付の順の表にまとめて。「だれが・何をした・証拠になる物」の列を付けて。事実と、私の気持ちは分けて。最後に、相談で聞きたい事を3つに整理して。勝てるかどうかは書かないで。', [['法テラス（日本司法支援センター）', 'https://www.houterasu.or.jp/']]),
  F('中毒110番（のみこんだ時）', 'Poison control', '洗剤・たばこ・薬・植物などを<b>口に入れて、中毒の心配がある時</b>の電話です。大阪 <b>072-727-2499</b>、つくば <b>029-852-9999</b>（どちらも365日24時間）。意識が無い・けいれんがある時は、迷わず 119。AI に聞いている時間を作らず、すぐ電話します。', '小さい子のいる家で、手の届く所に置かない物を、部屋ごとのチェックリストにして（台所・洗面所・居間・寝室）。冷蔵庫に貼る、緊急の連絡先の紙の形も作って。電話番号は私が公式のページから写すので、空欄にして。', [['日本中毒情報センター：中毒110番・電話サービス', 'https://www.j-poison-ic.jp/110serviece/']]),
  F('DV 相談ナビ #8008', 'Domestic violence helpline', '配偶者などからの暴力に悩み、どこに相談してよいか分からない時の、全国共通の番号です。<b>#8008</b> で、近くの配偶者暴力相談支援センターにつながります（受付の時間は窓口で変わります）。身の危険がある時は 110。同じ端末を見られるおそれがある時は、履歴も気にかけます。', '相談の電話をする前に、伝える事を短くまとめたい。いつごろから・どんな事があったか・今いちばん困っている事・安全に連絡できる時間、の4つを質問して。答えは責めずに整理して。相手の気持ちの推測や、どうすべきかの判断は書かないで。', [['内閣府 男女共同参画局：DV相談について', 'https://www.gender.go.jp/policy/no_violence/dv_navi/index.html']]),
  F('子どもの虐待かもと思ったら 189', 'Child abuse hotline', '<b>189</b> は、近くの児童相談所につながる全国共通の番号で、<b>通話料は無料</b>です。確かでなくても、名前を言わなくても相談できます。だれが知らせたか、何を話したかの秘密は守られます。子育てがつらい時の、自分の相談にも使えます。', '気になる子の事で 189 に電話する前に、見た事を整理したい。日時・場所・見た事と聞いた事を分けて書く、短いメモの形を作って。推測と事実を分ける欄を付けて。子どもの名前や学校名は、AI には書かないので空欄にして。', [['こども家庭庁：児童相談所虐待対応ダイヤル「189」について', 'https://www.cfa.go.jp/policies/jidougyakutai/gyakutai-taiou-dial']]),
  F('気持ちがつらい時の相談先', 'Mental health support', '厚生労働省の「<b>まもろうよ こころ</b>」に、電話や SNS で話せる窓口がまとまっています。24時間の窓口もあります。AI は話を整理する助けにはなりますが、<b>つらさが続く時や、消えたいと思う時は、人につながる</b>のが先です。周りの人に付きそってもらって電話してもかまいません。', '今の気持ちを人に話す前に、短くまとめるのを手伝って。私が話した言葉をなるべくそのまま使って、「今いちばんつらい事」「いつからか」「してほしい事」の3行にして。助言や診断はしないで。電話や SNS で話せる公式の窓口を探す言葉も教えて。', [['厚生労働省：まもろうよ こころ', 'https://www.mhlw.go.jp/mamorouyokokoro/']], ['最重要']),
  F('診察で渡すメモを作る', 'Notes for the doctor', '症状は、<b>いつから・どこが・どのくらい・どう変わったか</b>の順に書くと、診察の短い時間で伝わります。AI には並べかえだけを頼み、病気の名前や薬を決めてもらいません。飲んでいる薬は、お薬手帳をそのまま見せるのがいちばん確かです。', '診察で見せるメモにして。箇条書き（症状・始まった日・熱の記録・食べた物・飲んでいる薬を貼る。名前は書かない）を、時間の順に10行以内で。病名の推測や、薬の提案はしないで。先生に聞きたい事を3つ、最後に並べて。'),
] });
})();

/* リアルタイム通信辞典 — 判定と計算のしくみ（画面に依存しない。node でも試せる）
   RTC.poll      … ポーリングの回数と、届くまでの待ち時間
   RTC.sseParse  … Server-Sent Events の文字の流れを、イベントに分ける
   RTC.backoff   … つなぎ直す間隔（指数バックオフとゆらぎ）
   RTC.herd      … 大勢が同時につなぎ直すときの山
   RTC.CLOSE     … WebSocket の閉じたときの番号
   RTC.natPath   … WebRTC がどの道でつながるか
   RTC.mergeLWW / mergeSet … 同時編集の合わせ方（後勝ち と CRDT ふう）
   RTC.presence  … 合図（ハートビート）からオンラインかを決める
   RTC.fanout    … 人数と送る回数から、1秒に流れるメッセージの数 */
(function(root){
const RTC = {};

/* ---------- ポーリング ---------- */
RTC.poll = function(intervalSec, users){
  const perDay = Math.round(86400 / intervalSec) * users;
  return { perDay, perMonth:perDay * 30, avgDelay:intervalSec / 2, maxDelay:intervalSec };
};

/* ---------- SSE ---------- */
// 仕様の考え方に合わせた小さな読み取り。空行で1つのイベント。「:」で始まる行は注釈
RTC.sseParse = function(text){
  const events = [], notes = []; let cur = { data:[] }, lastId = '', retry = null;
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const flush = () => { if (cur.data.length){ events.push({ event:cur.event || 'message', data:cur.data.join('\n'), id:lastId }); } cur = { data:[] }; };
  lines.forEach((ln, i) => {
    if (ln === ''){ flush(); return; }
    if (ln[0] === ':'){ notes.push({ line:i + 1, kind:'comment', text:ln.slice(1).trim() }); return; }
    const k = ln.indexOf(':'), f = k < 0 ? ln : ln.slice(0, k); let v = k < 0 ? '' : ln.slice(k + 1); if (v[0] === ' ') v = v.slice(1);
    if (f === 'data') cur.data.push(v);
    else if (f === 'event') cur.event = v;
    else if (f === 'id'){ if (!v.includes('\0')) lastId = v; }
    else if (f === 'retry'){ if (/^\d+$/.test(v)) retry = +v; else notes.push({ line:i + 1, kind:'bad', text:'retry は数字だけ' }); }
    else notes.push({ line:i + 1, kind:'bad', text:`「${f}」は使えない名前（無視される）` });
  });
  // 最後に空行がないイベントは、まだ届いていない扱い
  const pending = cur.data.length > 0;
  return { events, notes, lastId, retry, pending };
};

/* ---------- つなぎ直し ---------- */
// 決まった並びの「ゆらぎ」（毎回同じ結果）
const rnd = (seed) => { let h = seed >>> 0; return () => { h = (h * 1103515245 + 12345) >>> 0; return (h % 10000) / 10000; }; };
RTC.backoff = function(tries, base, cap, jitter, seed){
  const r = rnd(seed || 1), out = [];
  for (let i = 0; i < tries; i++){ const d = Math.min(cap, base * Math.pow(2, i)); out.push(jitter ? Math.round(d * (0.5 + 0.5 * r()) * 10) / 10 : d); }
  return out;
};
// n 人が同時に切れたとき、最初のつなぎ直しが何秒目に集まるか（width 秒ごとの人数）
RTC.herd = function(n, base, jitter, buckets, width){
  const r = rnd(7), hist = new Array(buckets).fill(0);
  for (let i = 0; i < n; i++){ const t = jitter ? base * (0.5 + 0.5 * r()) : base; hist[Math.min(buckets - 1, Math.floor(t / width + 1e-9))]++; }
  return { hist, peak:Math.max(...hist) };
};

/* ---------- WebSocket ---------- */
RTC.CLOSE = {
  1000:['ふつうに閉じた', 'ok', '用事が終わって、どちらかが閉じた。つなぎ直さなくてよい。'],
  1001:['去っていく', 'ok', 'ページを閉じた・サーバーが止まるなど。サーバー側なら、少し待ってつなぎ直す。'],
  1006:['理由なく切れた', 'bad', '閉じる合図なしに切れた（ネットの切断・プロキシ・サーバーの落ち）。この番号は送られず、ブラウザが付ける。つなぎ直す。'],
  1008:['決まりに反した', 'bad', 'サーバーが受け入れなかった（ログインの切れ・許可のない操作など）。同じままつなぎ直しても切られる。'],
  1009:['大きすぎる', 'bad', '1回に送る量が、相手の上限を超えた。分けて送る。'],
  1011:['サーバーの中のエラー', 'bad', 'サーバーが思わぬエラーで閉じた。サーバーのログを見る。少し待ってつなぎ直す。'],
};

/* ---------- WebRTC ---------- */
// a, b: 'open'（直接届く） | 'nat'（ふつうの家のルーター） | 'sym'（会社・携帯回線などの厳しい NAT） | 'block'（UDP が通らない）
RTC.natPath = function(a, b){
  if (a === 'block' || b === 'block') return { path:'turn', note:'UDP が通らない場所があるので、TURN サーバーが中継します（TCP や 443 番で通す）。' };
  if (a === 'sym' && b === 'sym') return { path:'turn', note:'両方が厳しい NAT なので、直接はつながりません。TURN サーバーが中継します。' };
  if (a === 'sym' || b === 'sym') return { path:'maybe', note:'片方が厳しい NAT。直接つながることもありますが、失敗に備えて TURN を用意します。' };
  if (a === 'open' && b === 'open') return { path:'direct', note:'お互いに直接届く住所を持っているので、そのままつながります。' };
  return { path:'stun', note:'STUN サーバーで「外から見た自分の住所」を調べ、それを交換して直接つながります。' };
};

/* ---------- 同時編集 ---------- */
// base:最初のリスト  a, b:{add:[], del:[]}（それぞれが手元でした変更）  later:'a'|'b'（あとで保存した人）
RTC.applyOps = (base, o) => base.filter(x => !o.del.includes(x)).concat(o.add.filter(x => !base.includes(x)));
RTC.mergeLWW = function(base, a, b, later){ const A = RTC.applyOps(base, a), B = RTC.applyOps(base, b); return later === 'a' ? A : B; };
RTC.mergeSet = function(base, a, b){
  const del = new Set([...a.del, ...b.del]); const out = base.filter(x => !del.has(x));
  [...a.add, ...b.add].forEach(x => { if (!out.includes(x)) out.push(x); }); return out;
};
RTC.lost = function(base, a, b, merged){ const want = RTC.mergeSet(base, a, b); return { missing:want.filter(x => !merged.includes(x)), revived:merged.filter(x => !want.includes(x)) }; };

/* ---------- プレゼンス ---------- */
// beats:最後の合図からの秒数  every:合図の間隔(秒)
RTC.presence = function(since, every){ return since <= every * 1.5 ? 'online' : since <= every * 4 ? 'away' : 'offline'; };

/* ---------- 流れる量 ---------- */
// users:同じ部屋の人数  hz:1人が1秒に送る回数（カーソルなど）
RTC.fanout = function(users, hz){ const inMsg = users * hz, outMsg = inMsg * Math.max(0, users - 1); return { inMsg, outMsg, perHour:outMsg * 3600 }; };

root.RTC = RTC;
if (typeof module !== 'undefined') module.exports = RTC;
})(typeof window !== 'undefined' ? window : globalThis);

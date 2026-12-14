/* 学習・語学辞典 — 判定と計算のしくみ（画面に依存しない。node でも試せる）
   LGC.next    … 単語カードの箱（ライトナー方式）：答えた結果から、次の箱と、次に出す日を決める
   LGC.cloze   … 【 】で囲んだ言葉を、穴埋め問題にする。答え合わせもする
   LGC.diff    … 自分の文と、直してもらった文の差を出す（英語は単語ごと、日本語は1字ごと）
   LGC.plan    … 試験の日までの日数と、1日の時間から、単元ごとの時間と、復習の日を出す */
(function(root){
const LGC = {};

/* ---------- 単語カードの箱 ---------- */
LGC.DAYS = [1, 2, 4, 8, 16, 32];          // 箱 0〜5 の、次に出すまでの日数
LGC.next = function(box, ok){
  const b = ok ? Math.min(box + 1, LGC.DAYS.length - 1) : 0;
  return { box:b, days:LGC.DAYS[b] };
};

/* ---------- 穴埋め ---------- */
LGC.cloze = function(text){
  const answers = []; let html = '';
  const parts = String(text).split(/(【[^】\n]{1,30}】)/);
  parts.forEach(p => { const m = p.match(/^【(.+)】$/); if (m){ answers.push(m[1].trim()); html += '\u0000' + (answers.length - 1) + '\u0000'; } else html += p; });
  return { answers, template:html };
};
const norm = (s) => String(s).normalize('NFKC').replace(/\s+/g, '').toLowerCase();
LGC.grade = function(answers, given){
  return answers.map((a, i) => ({ a, g:given[i] || '', ok:norm(a) === norm(given[i] || '') }));
};

/* ---------- 差分 ---------- */
const tok = (s) => /[a-zA-Z]/.test(s) && !/[぀-ヿ一-鿿]/.test(s) ? (s.match(/[A-Za-z0-9'’-]+|[^\sA-Za-z0-9]|\s+/g) || []) : [...s];
LGC.diff = function(a, b){
  const x = tok(a), y = tok(b), n = x.length, m = y.length;
  const L = Array.from({ length:n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0;
  const push = (t, s) => { const last = out[out.length - 1]; if (last && last.t === t) last.s += s; else out.push({ t, s }); };
  while (i < n && j < m){ if (x[i] === y[j]){ push('=', x[i]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) push('-', x[i++]); else push('+', y[j++]); }
  while (i < n) push('-', x[i++]); while (j < m) push('+', y[j++]);
  let changes = 0; out.forEach((o, k) => { if (o.t !== '=' && o.s.trim() && !(k > 0 && out[k - 1].t !== '=')) changes++; });
  return { parts:out, changes };
};

/* ---------- 計画 ---------- */
LGC.plan = function(days, hoursPerDay, units, reviewRate){
  const total = Math.max(0, days) * Math.max(0, hoursPerDay);
  const review = total * (reviewRate == null ? 0.3 : reviewRate);
  const learn = total - review;
  const perUnit = units > 0 ? learn / units : 0;
  const finishDay = units > 0 && hoursPerDay > 0 ? Math.ceil(learn / hoursPerDay) : 0;
  return { total, review, learn, perUnit, finishDay, tight:perUnit > 0 && perUnit < 1.5, none:total === 0 };
};

root.LGC = LGC;
if (typeof module !== 'undefined') module.exports = LGC;
})(typeof window !== 'undefined' ? window : globalThis);

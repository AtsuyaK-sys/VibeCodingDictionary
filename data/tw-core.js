/* チーム開発・プロジェクト管理辞典 — 計算のしくみ（役割表・見積もり・予測・道のり・優先順位・流れ・レビュー・会議・属人化） */
(function(){
const r = (n, d = 1) => +n.toFixed(d);
// 決まった順番の乱数（同じ種なら同じ結果）
function rng(seed){ let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// 連絡の線の数
const paths = (n) => n * (n - 1) / 2;

// 役割表。row は人ごとの '' 'R' 'A' 'C' 'I' 'AR'
function raci(row){ const A = row.filter(x => x.includes('A')).length, R = row.filter(x => x.includes('R')).length, p = []; if (A === 0) p.push('決める人（A）がいない'); if (A > 1) p.push(`決める人（A）が ${A} 人いる`); if (R === 0) p.push('手を動かす人（R）がいない'); if (row.filter(x => x.includes('C')).length > 2) p.push('相談先（C）が多い'); return p; }

// 三点見積もり
function pert(o, m, p){ if (!(o <= m && m <= p)) return { error:'「うまくいけば」≦「たぶん」≦「悪ければ」の順にしてください' }; return { mean:r((o + 4 * m + p) / 6, 2), sd:r((p - o) / 6, 2) }; }

// 過去の1週間ごとの完了数から、残り n 個が何週で終わるかを何度も試す
function forecast(hist, n, trials = 2000, seed = 7){ if (!hist.some(x => x > 0)) return null; const R = rng(seed), out = []; for (let i = 0; i < trials; i++){ let left = n, w = 0; while (left > 0 && w < 520){ left -= hist[Math.floor(R() * hist.length)]; w++; } out.push(w); } out.sort((a, b) => a - b); const q = (p) => out[Math.min(out.length - 1, Math.ceil(p * out.length) - 1)]; const hg = {}; out.forEach(w => hg[w] = (hg[w] || 0) + 1); return { p50:q(.5), p85:q(.85), p95:q(.95), hist:hg }; }

// 順番のある作業の最短日数。t:{id:{d, after:[]}}
function critical(t){ const es = {}, ids = Object.keys(t), seen = {}; let loop = false; const end = (id) => { if (es[id] !== undefined) return es[id] + t[id].d; if (seen[id]){ loop = true; return 0; } seen[id] = true; es[id] = Math.max(0, ...t[id].after.filter(x => t[x]).map(end)); return es[id] + t[id].d; };
  const total = Math.max(0, ...ids.map(end)); if (loop) return { error:'順番がぐるりと輪になっています' }; const late = {}; const lf = (id) => { if (late[id] !== undefined) return late[id]; const nx = ids.filter(k => t[k].after.includes(id)); return late[id] = nx.length ? Math.min(...nx.map(k => lf(k) - t[k].d)) : total; };
  const list = ids.map(id => ({ id, s:es[id], d:t[id].d, slack:lf(id) - es[id] - t[id].d })); return { total, list, path:list.filter(x => x.slack === 0).map(x => x.id) }; }

// 優先順位（RICE）
const rice = (x) => x.effort > 0 ? r(x.reach * x.impact * (x.conf / 100) / x.effort, 1) : 0;

// 同時に進める数（リトルの法則）と、切り替えの損（見本の仮定：1つ増えるごとに cost）
const little = (wip, perWeek) => perWeek > 0 ? r(wip / perWeek, 2) : Infinity;
// 同じ大きさの仕事 n 個を、1つずつ／全部少しずつ進めたときの終わる日
function parallel(n, days, cost){ const per = days * (1 + cost * (n - 1)); return { seq:Array.from({ length:n }, (_, i) => r(days * (i + 1))), par:Array.from({ length:n }, (_, i) => r(per * (n - 1) + per / n * (i + 1))) }; }

// 残りの仕事の線。left:日ごとの残り
function burn(left, days){ const t = left.length - 1; if (t < 1) return { pace:0, end:null }; const pace = (left[0] - left[t]) / t; return { pace:r(pace, 2), end:pace > 0 ? Math.ceil(left[0] / pace) : null, ok:pace > 0 && Math.ceil(left[0] / pace) <= days }; }

// マージしてよいか。s:{approvals, need, ci, conflict, unresolved, selfApprove, behind, ownerOk}
function merge(s){ const b = []; if (s.approvals < s.need) b.push(`承認が足りない（${s.approvals} / ${s.need}）`); if (s.owner && !s.ownerOk) b.push('担当者（CODEOWNERS）の承認がない'); if (s.ci === 'fail') b.push('自動テストが失敗している'); if (s.ci === 'run') b.push('自動テストが終わっていない'); if (s.conflict) b.push('ぶつかり（コンフリクト）がある'); if (s.resolve && s.unresolved > 0) b.push(`返事をしていない指摘が ${s.unresolved} 件ある`); return { ok:!b.length, why:b }; }

// 同じファイルを2人以上が触る見込み（全員が files 個のうち k 個を選ぶ見本の計算）
function clash(people, files, k){ if (k > files) return 1; let p = 1; for (let i = 1; i < people; i++) for (let j = 0; j < k; j++){ const free = files - i * k - j; if (free <= 0) return 1; p *= free / (files - j); } return r(1 - p, 4); }

// 会議の時間
const meeting = (people, min, perWeek) => ({ once:r(people * min / 60, 2), week:r(people * min * perWeek / 60, 1), year:Math.round(people * min * perWeek * 50 / 60) });

// 属人化。map:{作業:[できる人]}
function bus(map){ const all = [...new Set(Object.values(map).flat())], lost = (gone) => Object.entries(map).filter(([, ps]) => ps.every(p => gone.includes(p))).map(([k]) => k); return { single:Object.entries(map).filter(([, ps]) => ps.length === 1).map(([k, ps]) => [k, ps[0]]), none:Object.entries(map).filter(([, ps]) => !ps.length).map(([k]) => k), risk:all.map(p => [p, lost([p])]), lost }; }

// 人を足したとき（見本）。now:今の人数, add:足す人数, left:残りの仕事(人日), learn:覚える日数, teach:教える側が使う割合, path:連絡1本あたりの損
function brooks(now, add, left, learn, teach, path){ const eff = (n) => n * Math.max(.1, 1 - path * (n - 1)); const alone = Math.ceil(left / eff(now)); let done = 0, d = 0; while (done < left && d < 2000){ d++; done += (add && d <= learn) ? Math.max(.1, eff(now) - add * teach) : eff(now + add); } return { alone, added:d }; }

// 仕事を分けたとき、ファイルが重ならないか。jobs:[{name, files:[]}]
function overlap(jobs){ const out = []; jobs.forEach((a, i) => jobs.slice(i + 1).forEach(b => { const f = a.files.filter(x => b.files.includes(x)); if (f.length) out.push([a.name, b.name, f]); })); return out; }

// 重なる仕事を順番に回す。重ならないものは同時に（早い者から詰める）
function waves(jobs){ const w = []; jobs.forEach(j => { const k = w.find(g => g.every(x => !x.files.some(f => j.files.includes(f)))); k ? k.push(j) : w.push([j]); }); return w.map(g => g.map(x => x.name)); }

(typeof window !== 'undefined' ? window : globalThis).TWC = { rng, paths, raci, pert, forecast, critical, rice, little, parallel, burn, merge, clash, meeting, bus, brooks, overlap, waves };
})();

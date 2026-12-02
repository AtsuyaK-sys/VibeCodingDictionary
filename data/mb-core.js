/* スマホUI・レスポンシブ辞典 — 計算のしくみ（clamp・画像の選び方・押せる大きさ・スワイプ判定・高さの単位・列の数） */
(function(){
const r = (n, d = 2) => +n.toFixed(d);

// 画面幅 minW〜maxW の間で、min〜max（px）までなめらかに変わる clamp() を作る
function clampOf(min, max, minW, maxW, root = 16){
  if (!(maxW > minW)) return { error:'「広い画面」は「狭い画面」より大きくしてください' };
  const a = (max - min) / (maxW - minW), b = min - a * minW;
  const at = (w) => Math.min(Math.max(min, max), Math.max(Math.min(min, max), b + a * w));
  const lo = Math.min(min, max), hi = Math.max(min, max), v = r(a * 100, 3), c = r(b / root, 4);
  const mid = v === 0 ? c + 'rem' : (c === 0 ? '' : c + 'rem ' + (v < 0 ? '- ' : '+ ')) + Math.abs(v) + 'vw';
  return { css:`clamp(${r(lo / root, 4)}rem, ${mid}, ${r(hi / root, 4)}rem)`, at };
}

// srcset/sizes から選ぶ（見本：必要な幅以上で、いちばん小さいもの。実際の選び方はブラウザに任されている）
function pick(cands, slot, dpr){ const need = slot * dpr; const s = [...cands].sort((x, y) => x - y); const hit = s.find(w => w >= need); return { need:Math.round(need), w:hit || s[s.length - 1], short:!hit }; }
// sizes の例："(min-width: 800px) 400px, 100vw"
function slotOf(sizes, vw){ for (const part of sizes.split(',').map(x => x.trim())){ const m = /^\((min|max)-width:\s*(\d+)px\)\s+(.+)$/.exec(part); if (m){ if (m[1] === 'min' ? vw >= +m[2] : vw <= +m[2]) return len(m[3], vw); } else return len(part, vw); } return vw; }
function len(s, vw){ const m = /^([\d.]+)(px|vw)$/.exec(s.trim()); return m ? (m[2] === 'px' ? +m[1] : vw * m[1] / 100) : vw; }

// WCAG 2.2 の 2.5.8。t:{x,y,w,h}（中心ではなく左上）。24px 未満なら、中心に直径24pxの円を置いて隣と重ならないか
function targets(list, min = 24){
  const c = (t) => ({ x:t.x + t.w / 2, y:t.y + t.h / 2 }); const small = (t) => t.w < min || t.h < min;
  const hitRect = (p, t) => { const dx = Math.max(t.x - p.x, 0, p.x - (t.x + t.w)), dy = Math.max(t.y - p.y, 0, p.y - (t.y + t.h)); return Math.hypot(dx, dy) < min / 2; };
  return list.map((t, i) => { if (!small(t)) return { ok:true, why:'size' };
    const p = c(t); const bad = list.findIndex((u, j) => j !== i && (hitRect(p, u) || (small(u) && Math.hypot(p.x - c(u).x, p.y - c(u).y) < min)));
    return bad < 0 ? { ok:true, why:'space' } : { ok:false, why:'near', j:bad }; });
}

// 1本指の動きの判定。dx,dy:px, ms:時間, width:部品の幅
function swipe(dx, dy, ms, width, o = {}){
  const need = o.ratio === undefined ? .4 : o.ratio, flick = o.flick === undefined ? .5 : o.flick; const ax = Math.abs(dx), ay = Math.abs(dy);
  if (ax < 10 && ay < 10) return { type:ms >= 500 ? 'long' : 'tap', v:0 };
  if (ay > ax) return { type:'scroll', v:0 };
  const v = ms > 0 ? ax / ms : 0;
  if (ax >= width * need) return { type:'swipe', by:'distance', v, dir:dx < 0 ? 'left' : 'right' };
  if (v >= flick && ax >= 30) return { type:'swipe', by:'speed', v, dir:dx < 0 ? 'left' : 'right' };
  return { type:'back', v };
}

// 高さの単位。s:{screen, status, top, bottom, home} すべて px。bars: バーが出ているか
function heights(s, bars){ const large = s.screen - s.status - s.home, small = large - s.top - s.bottom; return { lvh:large, svh:small, dvh:bars ? small : large, vh:large, visible:bars ? small : large }; }
// キーボード。mode:'resizes-visual' | 'resizes-content' | 'overlays-content'
function keyboard(h, kb, mode){ return { layout:mode === 'resizes-content' ? h - kb : h, visual:mode === 'overlays-content' ? h : h - kb, hidden:mode === 'resizes-content' ? 0 : kb }; }

// auto-fit / auto-fill の列の数
function columns(W, min, gap, n, fill){ const k = Math.max(1, Math.floor((W + gap) / (min + gap))); const cols = fill ? k : Math.min(k, n); return { cols, each:r((W - gap * (cols - 1)) / cols, 1), overflow:min > W }; }

(typeof window !== 'undefined' ? window : globalThis).MBC = { clampOf, pick, slotOf, targets, swipe, heights, keyboard, columns };
})();

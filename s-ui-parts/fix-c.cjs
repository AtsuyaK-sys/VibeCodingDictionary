// 採点後の直し（1回だけ動かす）：家電・割合
const fs = require('fs'), D = __dirname + '/';
const patch = (file, list) => { let s = fs.readFileSync(D + file, 'utf8'); const eol = s.includes('\r\n'); if (eol) s = s.replace(/\r\n/g, '\n'); let bad = 0; list.forEach(([a, b], i) => { const n = s.split(a).length - 1; if (n !== 1){ console.log(file, i, '見つかった数', n, a.slice(0, 50)); bad++; } else s = s.replace(a, () => b); }); if (!bad){ fs.writeFileSync(D + file, eol ? s.replace(/\n/g, '\r\n') : s); console.log(file, 'ok', list.length); } };
patch('20-breaker.js', [
  ["  function say(){ const t = want(), o = over(t); num", "  // 文：レバーがまだ「切」の間は、もどる途中だと書く\n  const line = (t, o) => o ? `${A(t - st.cap)}Aこえて、ブレーカーが切れます。${advice(t)}` : `切れません。あと${A(st.cap - t)}A使えます。`;\n  function say(){ const t = want(), o = over(t); num"],
  ["msg.textContent = o ? `${A(t - st.cap)}Aこえて、ブレーカーが切れます。${advice(t)}` : `切れません。あと${A(st.cap - t)}A使えます。`;", "msg.textContent = !o && st.lev > .5 ? '線より下がりました。レバーが「入」にもどります。' : line(t, o);"],
  ["S.say(`合計${A(want())}アンペア。${msg.textContent}`);", "S.say(`合計${A(want())}アンペア。${line(want(), over())}`);"],
  ["st.dark += (off - st.dark) * Math.min(1, dt * 9);", "st.dark += (off - st.dark) * Math.min(1, dt * 9); const up = st.lev > .5; if (up !== st.up){ st.up = up; say(); }"],
  ["b.style.transform = `translate(${px(i) - b.offsetWidth / 2}px, ${hy(i) + seat + 6}px)`; });", "b.style.transform = `translate(${px(i) - b.offsetWidth / 2}px, ${hy(i) + seat + 6}px) rotate(${(small ? 4 : 7) * (1 - clamp(st.y[i] / LOADS[i][1]))}deg)`; });   // 使っていない札は、ななめに休む"],
  ["使う家電の札を押すと、札の重さでひもが引きこまれ、", "使う家電の札を押すと、ななめに休んでいた札がまっすぐ下がり、その重さでひもが引きこまれて、"],
  ["['ひものしま',", "['入り切りの形', '使っていない札は7度かたむけて休ませ、使う札はまっすぐ下げる。色が分からなくても見分けられる'], ['ひものしま',"],
  ["押すと、札がアンペア数×3px 下がり、", "使っていない札は7度かたむけておき、押すと、まっすぐになってアンペア数×3px 下がり、"],
]);
patch('20-breaker.css', [
  ["will-change:transform; }", "will-change:transform; transform-origin:50% 0; }"],
  [".mx-s-ui-breaker .tag i small{ display:none; }", ".mx-s-ui-breaker .tag i small{ letter-spacing:0; }"],
]);
patch('40-split.js', [
  ["pc = $(pic, 'canvas'); S.size(S.box);", "pc = $(pic, 'canvas'), hd = $(S.box, '.hd'), body = $(S.box, '.hd + p'); S.size(S.box);\n  // 文章は、紙面に入る行数までにして、続きを「…」で示す（字が途中で切れない）\n  const LH = parseFloat(getComputedStyle(body).lineHeight), ROOM_H = page.clientHeight - (small ? 24 : 32) - 6, fit = () => { if (st.lp === st.p) return; st.lp = st.p; const n = Math.max(1, Math.floor((ROOM_H - hd.offsetHeight) / LH)); if (n !== st.ln) body.style.webkitLineClamp = st.ln = n; }; S.refont = () => { st.lp = -1; };"],
  ["pc.style.transform = `translateX(${(p * L - PW) * .5}px)`;", "pc.style.transform = `translateX(${(p * L - PW) * .5}px)`; fit();"],
]);
patch('40-split.css', [
  [".mx-s-ui-split .tx p{ word-break:normal; line-break:strict; }", ".mx-s-ui-split .tx p{ word-break:normal; line-break:strict; } .mx-s-ui-split .tx .hd{ word-break:auto-phrase; } .mx-s-ui-split .tx .hd + p{ display:-webkit-box; -webkit-box-orient:vertical; overflow:hidden; }"],
]);

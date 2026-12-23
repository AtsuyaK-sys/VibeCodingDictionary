# 公開前の仕上げ（雷・字幕・用事）。1回だけ動かす
D = 'C:/Myapp/_review/mx/s-ui-parts/'
def load(f): return open(D + f, encoding='utf8', newline='').read()
def save(f, s): open(D + f, 'w', encoding='utf8', newline='').write(s)
def rep(s, a, b, n=1):
    assert s.count(a) == n, (s.count(a), a[:70])
    return s.replace(a, b)

# ---- 雷 ----
s = load('10-thunder.js')
s = rep(s, "音が聞こえたら、すぐ中へ。", "光が見えたら、音がしなくても中へ。")
s = rep(s, "鳴りやんでから20分以上たつまで、中で待つ。`", "鳴りやんでから30分以上たつまで、中で待つ。`")
s = rep(s, "「鳴りやんでから20分以上たつまで、中で待つ」も書きます", "「鳴りやんでから30分以上たつまで、中で待つ」も書きます（米国気象局の目安）")
s = rep(s, "「『鳴った』が押されていません。距離は分かりません」と書きます", "「『鳴った』が押されていません。距離は分かりません。光が見えたら、音がしなくても中へ」と書きます")
s = rep(s, "と名札を付けます。安全な場所に", "と名札を、輪がどんなに小さくても、大きくても付けます。前の記録の札とは重ならないように置きます。安全な場所に")
s = rep(s, "['米国気象局：雷の音のしくみ（英語）', 'https://www.weather.gov/safety/lightning-science-thunder']", "['米国気象局：雷の安全の目安（英語）', 'https://www.weather.gov/safety/lightning-tips'], ['米国気象局：雷の音のしくみ（英語）', 'https://www.weather.gov/safety/lightning-science-thunder']")
s = rep(s, "鉄筋の建物や車の中が比較的安全なこと、やんでから20分以上たつまで動かないことは資料で読みました（20分は、外で身を低くして避けた人が安全な場所へ移る時の目安として書かれています）。", "鉄筋の建物や車の中が比較的安全なことは資料で読みました。「30分以上」は、米国気象局の「最後の雷鳴を聞いてから少なくとも30分は、安全な建物や車の中にいる」という目安です。気象庁のページにある「20分以上」は、近くに建物がなく外で避けている人が、安全な所へ移る前に待つ時間なので、ここでは使っていません。")
# 札の置き方
a = s.index("  const chip = (txt, a, R, bg, fg, sz = 13) =>"); b = s.index("\n", a)
s = s[:a] + """  // 札：置いた所を used に覚えて、次の札が重ならないようにする
  let used = []; const X0 = small ? 4 : 330, wide = (txt, sz) => { g.font = `700 ${sz}px ${SANS}`; return g.measureText(txt).width + 14; };
  const plate = (txt, x, y, bg, fg, sz) => { const w = wide(txt, sz), h = sz + 9; x = clamp(x, X0 + w / 2, W - 4 - w / 2); y = clamp(y, 4 + h / 2, MH - 4 - h / 2); used.push([x - w / 2, y - h / 2, w, h]); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = bg; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.fill(); g.fillStyle = fg; g.fillText(txt, x, y + .5); };
  // 前の記録の札：輪の上の好きな角度から始めて、枠に入り、ほかの札と重ならない所をさがす。無ければ輪から離して、線で結ぶ
  const PREF = small ? [-2.2, -1, .75, 2.4] : [-2.6, -.5, .7, 2.5], hits = (x, y, w, h) => used.some(u => x < u[0] + u[2] + 3 && x + w + 3 > u[0] && y < u[1] + u[3] + 3 && y + h + 3 > u[1]);
  function record(q, i, rr, bg, fg){ const out = rr > Math.hypot((W - X0) / 2, MH / 2) - 14, txt = `${q.at}　${km(q.d)}km${out ? '（枠の外）' : ''}`, w = wide(txt, 12), h = 21, ok = (a, e) => { const x = cx + Math.cos(a) * (rr + e), y = cy + Math.sin(a) * (rr + e); return rr + e > 0 && x - w / 2 >= X0 && x + w / 2 <= W - 4 && y - h / 2 >= 4 && y + h / 2 <= MH - 4 && !hits(x - w / 2, y - h / 2, w, h); };
    if (!q.p || !ok(...q.p)){ q.p = null; find: for (let e = 0; e <= 320; e += 8) for (let k = 0; k < 48; k++) for (const v of e ? [e, -e] : [0]){ const a = PREF[i % 4] + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * TAU / 48; if (ok(a, v)){ q.p = [a, v]; break find; } } }
    const [a, e] = q.p || [PREF[i % 4], 0], x = cx + Math.cos(a) * (rr + e), y = cy + Math.sin(a) * (rr + e); if (e && !out){ g.strokeStyle = fg; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); g.lineTo(x, y); g.stroke(); } plate(txt, x, y, bg, fg, 12); }""" + s[b:]
a = s.index("g.setLineDash([2, 6]);"); b = s.index("\n", a)
line = s[a:b]
line = rep(line, "tags.push([`${q.at}　${km(q.d)}km`, a, rr, rr < R ? '#4a2609' : '#3a4252', rr < R ? '#fff3dc' : '#f1ede2', 12]);", "tags.push([q, i, rr, rr < R ? '#4a2609' : '#3a4252', rr < R ? '#fff3dc' : '#f1ede2']);")
s = s[:a] + line + s[b:]
s = rep(s, "const a = (small ? [-2.2, -1, .75, 2.4] : [-2.6, -.5, .7, 2.5])[i % 4], rr = q.d * st.k;", "const rr = q.d * st.k;")
s = rep(s, "chip(`いま　${km(st.R)}km`, 1.57, R, '#ffd21f', '#1b1f29', 14);", "now = true;")
s = rep(s, "    const tags = [];", "    const tags = []; let now = false; used = [[cx - 9, cy - 9, 18, 18]]; if (!small) used.push([W - 48, 0, 48, 48]);")
a = s.index("    tags.forEach(q => chip(...q));"); b = s.index("    // 自分の場所\n") if "    // 自分の場所\n" in s else s.index("    // 自分の場所\r\n")
s = s[:a] + """    // 輪の中の名札：安全な場所に見えないように、輪の大きさにかかわらず、いつも書く（光った絵が消えてから出る）
    if (now) plate(`いま　${km(st.R)}km`, cx, cy + Math.max(R, 24), '#ffd21f', '#1b1f29', 14);
    if (R > .5 && !st.lost){ g.globalAlpha = st.mode === 'count' && !S.rm ? clamp(1 - st.bolt * 1.6, 0, 1) : 1; plate('音が通った所（安全ではない）', cx, cy - clamp(R * .5, 28, small ? 32 : 70), '#fff3dc', '#5a2c06', small ? 12 : 13); g.globalAlpha = 1; }
    tags.forEach(q => record(...q));
""" + s[b:]
# 測り直す時は、札の場所を選び直す
s = rep(s, "lost:false, ring:0, bolt:1 });", "lost:false, ring:0, bolt:1 }); st.hist.forEach(q => { q.p = null; });")
save('10-thunder.js', s)

# ---- 字幕 ----
s = load('50-subs.js')
s = rep(s, "PS = L / (SEC / ROWS),", "PS = L / (SEC / ROWS + 2.9),")
s = rep(s, "// X0〜X0+L：60秒の帯（せまい画面は30秒ずつ2段）。", "// X0〜X0+L：60秒の帯（せまい画面は30秒ずつ2段）。右に2.9秒ぶん空けて、はみ出した字幕も最後まで見せる。")
s = rep(s, "for (const [t, a] of wave) if (t >= t0 - 1 && t < t1)", "for (const [t, a] of wave) if (t >= t0 && t < t1)")
s = rep(s, "      // 声の波形\n" if "      // 声の波形\n" in s else "      // 声の波形\r\n", "      // この段で話し始める物だけを、字幕まで丸ごと描く\n      const HERE = SPOKE.filter(q => q[0] >= t0 && q[0] < t1);\n      // 声の波形\n")
s = rep(s, "for (const [a, b] of SPOKE){ g.moveTo(X(a), y1); g.lineTo(X(b), y1);", "for (const [a, b] of HERE){ g.moveTo(X(a), y1); g.lineTo(X(b), y1);")
s = rep(s, "for (const [a, b] of SPOKE) g.rect(", "for (const [a, b] of HERE) g.rect(")
s = rep(s, "for (const [a] of SPOKE){ g.moveTo(X(a), y0);", "for (const [a] of HERE){ g.moveTo(X(a), y0);")
s = rep(s, "g.lineTo(X(at(a)), y2 + TH); } g.stroke(); g.restore(); }", """g.lineTo(X(at(a)), y2 + TH); } g.stroke();
      // つまみで大きくずらして枠の外へ出た時は、切り口を見せず、うすく消す
      const F = small ? 14 : 28, fade = (x, w) => { const q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, 'rgba(246,240,225,0)'); q.addColorStop(1, PAPER); g.fillStyle = q; g.fillRect(Math.min(x, x + w), y1 + 1, F, BH + TH + 2); }; if (X(at(HERE[HERE.length - 1][1])) > X0 + L) fade(X0 + L - F + 2, F); if (X(at(HERE[0][0])) < X0 - 2) fade(X0 + F - 2, -F); g.restore(); }""")
# 4秒をこえた時は、絵の代わりに言葉
s = rep(s, "g.fillStyle = BLUE; g.fillRect(cx - 2, by - 3, 4, small ? 16 : 22); g.strokeStyle = PINK;", "const over = Math.abs(d) > 4; if (over){ g.fillStyle = '#b51e45'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${small ? 12 : 13}px ${SANS}`; g.fillText(d > 0 ? '4秒より先→' : '←4秒より前', cx, by + (small ? 6 : 9)); } else { g.fillStyle = BLUE; g.fillRect(cx - 2, by - 3, 4, small ? 16 : 22); g.strokeStyle = PINK;")
s = rep(s, "g.fillRect(px - 1, by + (small ? 0 : 2), 2, small ? 10 : 13);", "g.fillRect(px - 1, by + (small ? 0 : 2), 2, small ? 10 : 13); } g.fillStyle = INK;")
s = rep(s, "1秒は約14px（せまい画面は約7px）", "1秒は約14px（せまい画面は約6〜7px）")
save('50-subs.js', s)

# ---- 用事 ----
s = load('90-chores.js')
s = rep(s, "いつかは重なる日が増えます。", "重なる日が増えることがあります。")
s = rep(s, "g.scale(k, k * SP); g.drawImage(shade,", "const v = lerp(.6, 1.1, st.lit[i]); g.scale(k * v, k * v * SP); g.drawImage(shade,")
s = rep(s, "for (const [x, , z] of B){", "for (const [x, , z, i] of B){")
s = rep(s, "k = per(z), d = BR * 3 * k; g.strokeStyle", "on = st.lit[i], k = per(z) * lerp(.58, 1.12, on), d = BR * 3 * k; g.strokeStyle")
s = rep(s, "g.drawImage(ball[i], sx - d / 2, sy - d / 2, d, d); }", "g.drawImage(ball[i], sx - d / 2, sy - d / 2, d, d); if (on < .98){ g.globalAlpha = .5 * (1 - on); g.fillStyle = '#c9bce6'; g.beginPath(); g.arc(sx, sy, BR * k + .5, 0, TAU); g.fill(); g.globalAlpha = 1; } }")
s = rep(s, "    const B = JOBS.map((j, i) => {", "    // 用事の日の球だけ、大きく・こく・白いふちにする。ほかの球は、小さく・うすくする（手前の近くに来ただけの日と見分けるため）\n    const B = JOBS.map((j, i) => {")
s = rep(s, "球が手前の受け皿に来ると、皿がその色になり、下の表にも札が積まれています。", "球が手前の受け皿まで来た日が用事の日で、その球だけが大きく、白いふちになります。皿もその色になり、下の表にも札が積まれています。")
s = rep(s, "['日の速さ',", "['用事の日の球', '大きさ1.12倍・こい色・白いふち。ほかの日は0.58倍でうすい色。大きさでも分かるので、色だけに頼らない'], ['日の速さ',")
s = rep(s, "その日だけ用事の色にします。", "その日だけ用事の色にします。用事の日の球は1.12倍の大きさで白いふちを付け、ほかの日の球は0.58倍で色をうすくして、大きさでも見分けられるようにします。")
save('90-chores.js', s)
print('ok')

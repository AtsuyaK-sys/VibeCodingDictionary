from ed2 import ed
ed('80-guard.js', [("rd * .34);`", "rd * .24);`")])
# 撮影の道具に「!キー*回数」の手順を足す（本物のキー入力）
ed('pic.cjs', [("let n = 0; for (const s0 of steps){ const s = s0.trim(); if (!s) continue;", """let n = 0; for (const s0 of steps){ const s = s0.trim(); if (!s) continue;
    if (/^!/.test(s)){ const [k, c = 1] = s.slice(1).split('*'), code = { Tab:9, Enter:13, Space:32, ArrowLeft:37, ArrowUp:38, ArrowRight:39, ArrowDown:40, Home:36, End:35 }[k], key = k === 'Space' ? ' ' : k, tx = k === 'Enter' ? '\\r' : k === 'Space' ? ' ' : undefined; for (let i = 0; i < +c; i++){ await send('Input.dispatchKeyEvent', { type:tx ? 'keyDown' : 'rawKeyDown', key, code:k, windowsVirtualKeyCode:code, text:tx }, S); await send('Input.dispatchKeyEvent', { type:'keyUp', key, code:k, windowsVirtualKeyCode:code }, S); } continue; }""")])
s = open('pic.cjs', encoding='utf8').read()
# 名前をカンマで並べると、同じブラウザのまま順に動かす
open('pic.cjs', 'w', encoding='utf8', newline='\n').write(s)

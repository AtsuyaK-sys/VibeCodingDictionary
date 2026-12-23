from ed2 import ed
ed('10-sofa.js',[
("const v = min(near, 9) * 4 + inn * 7","{ const a = X / K - x, b = Y / K - z; far = hypot(max(0, abs(a * c - b * s) * K - ha * K - bh), max(0, abs(a * s + b * c) * K - hb * K - bh)); } const v = min(near, 9) * 4 + inn * 7 - far * 1.5"),
("let near = 99, inn = 0;","let near = 99, inn = 0, far = 0;"),
("なるべくソファの上。","なるべくソファの上か、すぐそば。"),
("<path class=\"ld\" d=\"M${a}L${P2(lerp(near[0], x, .4), L, lerp(near[1], z, .4))}\"/>","${hypot(near[0] - rx, near[1] + w) < .8 ? `<path class=\"ld\" d=\"M${a}L${P2(lerp(near[0], x, .4), L, lerp(near[1], z, .4))}\"/>` : ''}"),
])

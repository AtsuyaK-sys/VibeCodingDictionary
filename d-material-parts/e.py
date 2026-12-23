from ed import ed
ed('50-ice.js',[
("lv, bend = 0, to = null) => { const st = .16;","lv, bend = 0, to = null, dead = false) => { const st = .16;"),
("if (y1 > -.12) break; seg(buf, x, y, x1, y1, t, t1, dep *","if (y1 > -.12) break; let ex = x1, ey = y1; if (buf.push && !dead){ if (lv > 0 && !to){ const c = cross(x, y, x1, y1); if (c < 1){ ex = lerp(x, x1, c); ey = lerp(y, y1, c); dead = true; } } if (!to || lv > 0 || i) SEG.push([x, y, ex, ey]); }      // 枝は、先にあるひびに当たると、そこで止まる\n           if (!dead || ex !== x1) seg(buf, x, y, ex, ey, t, t1, dep *"),
("dep * (.86 + R() * .14), lv + 1); x = x1;","dep * (.86 + R() * .14), lv + 1, 0, null, dead); x = x1;"),
("        const run = (buf, R,","        const SEG = [], cross = (x, y, x1, y1) => { let b = 1; const rx = x1 - x, ry = y1 - y; for (const [ax, ay, bx, by] of SEG){ const sx = bx - ax, sy = by - ay, d = rx * sy - ry * sx; if (Math.abs(d) < 1e-9) continue; const k = ((ax - x) * sy - (ay - y) * sx) / d, m = ((ax - x) * ry - (ay - y) * rx) / d; if (k > .04 && k < b && m >= 0 && m <= 1) b = k; } return b; };\n        const run = (buf, R,"),
("float l0 = .0008 + .0014 * n2(s * 4.) + px1 * .95","float l0 = (.0008 + .0014 * n2(s * 4.)) * mix(.5, 2.1, smoothstep(.72, 1., c.b)) + px1 * mix(.55, 1.05, smoothstep(.62, .95, c.b))"),
])

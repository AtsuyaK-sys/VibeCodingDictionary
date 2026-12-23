from ed2 import ed
ed('10-sofa.js', [
("const K = clamp(26 / max(o.m, .01), 90, 220),", "const K = clamp(17 / max(o.m, .01), 60, 180),"),
("{ const e = min(gl + 22, 42); ls.setAttribute('x', clamp(ux * e, -34, 34).toFixed(1)); ls.setAttribute('y', (clamp(uz * e, -34, 34) + 5).toFixed(1)); }",
 "{ const e = (gl + 56) / 2, k = ux > 0 ? 18 : -18; ls.setAttribute('x', (ux * e + uz * k * (ux > 0 ? 1 : 1)).toFixed(1)); ls.setAttribute('y', (uz * e - ux * k + 4).toFixed(1)); }"),
("v += `<text class=\"r\" x=\"${(+c[0] + 6).toFixed(1)}\" y=\"${(+c[1] + 5).toFixed(1)}\">天井 ${CEIL * 100}cm</text>`;",
 "if (+c[0] + 88 > W){ const g = P2(rx + .77, CEIL, -w); v += `<text style=\"text-anchor:end\" x=\"${W - 8}\" y=\"${(+g[1] - 16).toFixed(1)}\">天井 ${CEIL * 100}cm</text>`; } else v += `<text class=\"r\" x=\"${(+c[0] + 6).toFixed(1)}\" y=\"${(+c[1] + 5).toFixed(1)}\">天井 ${CEIL * 100}cm</text>`;"),
("`立てても幅${cmUp(o.b)}cm。廊下より${cmUp(o.b - w)}cm広いです。`", "`立てても幅${cmUp(o.b)}cmで、${cmUp(o.b - w)}cm入りません。`"),
("o.enter ? -w : XR + .45;", "o.enter ? -w : XR + .7;"),
("lx2 = S.small ? C[0] + 8 : W - 156, ly2 = S.small ? C[1] + 12 : Hh - 190;", "lx2 = S.small ? C[0] + 8 : W - 160, ly2 = S.small ? C[1] + 12 : Hh - 204;"),
("倍率は、すき間が約26pxになる大きさ（1cm＝0.9〜2.2px）。", "倍率は、すき間が約17pxになる大きさ（1cm＝0.6〜1.8px）。"),
])
ed('10-sofa.css', [
(".mx-d-ui-sofa .loupe svg{ display:block; width:116px; height:116px;", ".mx-d-ui-sofa .loupe svg{ display:block; width:130px; height:130px;"),
(".mx-d-ui-sofa .loupe{ position:absolute; left:0; top:0; width:128px;", ".mx-d-ui-sofa .loupe{ position:absolute; left:0; top:0; width:136px;"),
(".mx-d-ui-sofa .loupe text{ font:900 13px var(--fs);", ".mx-d-ui-sofa .loupe text{ font:900 12px var(--fs);"),
(".mx-d-ui-sofa .loupe i{ display:block; font:700 12px/17px var(--fs); color:#16212f; white-space:nowrap; }", ".mx-d-ui-sofa .loupe i{ display:inline-block; margin-bottom:2px; padding:0 6px; border-radius:4px; background:#f3efe7; font:700 12px/17px var(--fs); color:#16212f; white-space:nowrap; }"),
(".mx-d-ui-sofa .loupe text{ font-size:15px; }", ".mx-d-ui-sofa .loupe text{ font-size:14px; }"),
])
s=open('10-sofa.js',encoding='utf8').read().replace("uz * k * (ux > 0 ? 1 : 1)","uz * k"); open('10-sofa.js','w',encoding='utf8',newline='\n').write(s)

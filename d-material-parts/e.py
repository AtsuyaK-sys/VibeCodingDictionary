s=open('60-glass.js',encoding='utf8').read()
def rep(a,b,c=1):
    global s
    assert a in s,a[:90]; s=s.replace(a,b,c)
# 炉：壁から張り出した、煙突つきの炉
i=s.index("float o = smoothstep(.345, .335, r);"); j=s.index("return mix(c, fire * fl, o); }")
s=s[:i]+"""vec2 hq = q - ${HO}; float an = atan(hq.y, hq.x);
        // 炉：うすい色の耐火れんがを積んだ、壁から張り出した箱。上に煙突、右に側面、まん中にアーチ形の口、下に鉄の台、右へ開いた鉄のとびら
        { float bx = smoothstep(.505, .500, abs(hq.x)) * smoothstep(.500, .495, hq.y), sd = step(.500, hq.x) * smoothstep(.590, .585, hq.x) * smoothstep(.500, .495, hq.y + (hq.x - .5) * .5), ch = smoothstep(.215, .210, abs(hq.x)) * step(.49, hq.y), cs = step(.21, hq.x) * smoothstep(.265, .260, hq.x) * step(.49, hq.y); vec2 fb = hq * vec2(3.9, 7.4) + vec2(.25, .1); fb.x += .5 * mod(floor(fb.y), 2.); vec2 ff = abs(fract(fb) - .5); float mj = max(smoothstep(.465, .485, ff.x), smoothstep(.43, .465, ff.y));
          vec3 blk = mix(vec3(.42, .27, .17), vec3(.09, .050, .032), mj) * (.72 + .5 * h2(floor(fb) + 9.)) * (.8 + .4 * n2(hq * 34.)); float ht = exp(-max(r - .22, 0.) * 4.2); vec3 lb = vec3(.085, .050, .034) + vec3(1.15, .36, .075) * ht; vec3 fc = blk * lb; fc *= 1. - .55 * smoothstep(.12, .30, hq.y) * exp(-abs(hq.x) * 5.) * (1. - step(.49, hq.y)); c = mix(c, blk * vec3(.030, .020, .016), max(sd, cs)); c = mix(c, fc * mix(1., .55, step(.5, hq.y)), max(bx, ch)); c = mix(c, vec3(.050, .040, .036) * (.6 + .8 * ht), bx * max(smoothstep(.022, .016, abs(hq.y - .430)), smoothstep(.022, .016, abs(hq.y + .52)))); }
        float ay = max(hq.y - .02, 0.), ar = length(vec2(hq.x, ay)), arch = max(ar - .235, -.215 - hq.y), o = smoothstep(.006, -.006, arch); c = mix(c, vec3(.060, .046, .040) + vec3(.75, .22, .040) * smoothstep(.050, .0, arch), smoothstep(.052, .046, arch) * (1. - o));
        { float sl = smoothstep(.335, .330, abs(hq.x)) * smoothstep(.032, .027, abs(hq.y + .250)); c = mix(c, vec3(.10, .070, .055) + vec3(1.7, .62, .16) * exp(-abs(hq.x) * 5.) * smoothstep(-.275, -.222, hq.y), sl); vec2 dq = hq - vec2(.355, -.03); dq.y -= dq.x * .22 * sign(dq.y); float dr = smoothstep(.066, .061, abs(dq.x)) * smoothstep(.215, .210, abs(dq.y)); c = mix(c, vec3(.028, .024, .023) + vec3(.60, .17, .030) * smoothstep(.02, -.066, dq.x), dr); }
        float bk = max(length(vec2(hq.x - .045, max(hq.y - .005, 0.))) - .165, -.165 - hq.y), dp = smoothstep(.010, -.010, bk); vec3 side = mix(vec3(1.35, .42, .060), vec3(.50, .095, .014), smoothstep(.0, .075, bk)) * (.70 + .6 * n2(vec2(an * 5., r * 12.))); float fm = n2(vec2(hq.x * 13., hq.y * 7. - t * 2.2)) * .6 + n2(vec2(hq.x * 27., hq.y * 13. - t * 3.6)) * .4; vec3 core = mix(vec3(1.25, .34, .045), vec3(2.7, 1.45, .52), smoothstep(.62, .20, fm * .55 + (hq.y + .165) * 1.25)); vec3 fire = mix(side, core, dp); """+s[j:]
# 回る向きを竿と合わせ、むら・泡を回す
rep("vC = vec2(a + uRt, s);","vC = vec2(a - uRt, s);")
rep("uniform float uHt, uHl, uT;","uniform float uHt, uHl, uT, uPf;")
rep("uRt:{ value:0 }, uB:","uRt:{ value:0 }, uPf:{ value:-1 }, uB:")
rep("void main(){ vec3 n = normalize(vN); n = normalize(n + (vec3(","void main(){ vec3 n = normalize(vN); float tw = vC.x + vS * 2.6; vec3 mt = vec3(cos(tw), sin(tw), vS * 2.4); float sw = n3(mt * 1.5 + 2.) * .62 + n3(mt * vec3(3.4, 3.4, 2.2) + 7.) * .38; n = normalize(n + (vec3(")
i=s.index("float T = clamp(uHt * (1. + .14"); j=s.index("vec3 hot = mix(",i)
s=s[:i]+"float T = clamp(uHt * (.86 + 1.05 * (sw - .5) + .16 * smoothstep(.35, 1., vS) - cool * 1.3), 0., 1.);      // 色のむら：竿の近くは先に冷める。ねじれた筋は、竿と一緒に回る\n          "+s[j:]
rep("c += hot * pow(T, 1.2) * (.34 + 1.15 * chord + .55 * edge);","c += hot * pow(T, 1.3) * (.10 + .74 * chord + .40 * edge) * (1. + 1.1 * exp(-pow((vS - uPf) / .11, 2.)));")
i=s.index("{ vec2 bq = vec2(vC.x * 2.2"); j=s.index("\n",i)
s=s[:i]+"{ vec2 bq = vec2(fract(vC.x / 6.28318) * 13., vS * 8.); vec2 bi = floor(bq), bf = fract(bq) - .5; float hs = h2(bi + 3.); vec2 bo = bf - (vec2(h2(bi), h2(bi + 9.)) - .5) * .6; float bz = .05 + .07 * h2(bi + 5.), bd = length(bo * vec2(1., .55)) / bz, sh = step(.70, hs), ring = smoothstep(1.05, .85, bd) * smoothstep(.45, .85, bd); c *= 1. - sh * op * .45 * smoothstep(1.05, .7, bd); c += sh * ring * mix(vec3(.13, .145, .145) * uHl, vec3(1.3, .70, .24) * (.4 + .6 * T), op) + sh * op * vec3(1.6, 1.1, .6) * smoothstep(.34, .12, length(bo * vec2(1., .55) / bz - vec2(-.3, .3))); }"+s[j:]
# 竿の持ち手：ななめのしまの布。回っているのが見える
rep("      const U = { uP:{","      { const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 64; const g2 = cv2.getContext('2d'); g2.fillStyle = '#e9e0cc'; g2.fillRect(0, 0, 64, 64); g2.fillStyle = '#8e2f1d'; for (let y = -64; y < 64; y += 64){ g2.beginPath(); g2.moveTo(0, y + 64); g2.lineTo(64, y); g2.lineTo(64, y + 26); g2.lineTo(0, y + 90); g2.fill(); } g2.beginPath(); g2.moveTo(0, 0); g2.lineTo(0, 26); g2.lineTo(26, 0); g2.fill(); const tx = new T.CanvasTexture(cv2); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(1, nar ? 1.6 : 2.4); tx.colorSpace = T.SRGBColorSpace; S.offs.push(() => tx.dispose()); const m = new T.Mesh(new T.CylinderGeometry(.047, .047, nar ? .22 : .36, 32), new T.MeshStandardMaterial({ map:tx, roughness:.85, emissive:'#ffffff', emissiveMap:tx, emissiveIntensity:.10 })); m.rotation.z = PI / 2; m.position.x = nar ? .33 : .47; pipe.add(m); }\n      const U = { uP:{",1)
# 息：竿を押す反動と、ふくらんでから少しもどるゆれ
rep("const q = ease.inOutSine(inv(a, b, age)); k += d * q;","const x = Math.max(0, age - a); k += d * (1 - Math.exp(-4.6 * x) * (Math.cos(6.4 * x) + .55 * Math.sin(6.4 * x))); if (x > 0 && x < 1) pf = -.1 + 1.4 * x / .6, kick += Math.sin(PI * Math.min(1, x / .42)) * (x < .42 ? 1 : 0);")
rep("let k = 0, bl = 0;","let k = 0, bl = 0, pf = -1, kick = 0;")
rep("o.U.uRt.value = o.rot;","o.U.uRt.value = o.rot; o.U.uPf.value = pf; o.kick = kick;")
rep("A.g.position.set(X0 + go * 3.4,","A.g.position.set(X0 + go * 3.4 + .050 * A.kick,")
rep("(slow > .5 ? .1 : 1.5)","(slow > .5 ? .1 : 2.4)")
rep("'回すと、まん中へもどる'","'回すと、ゆれながらまん中へもどる'")
open('60-glass.js','w',encoding='utf8',newline='\n').write(s)

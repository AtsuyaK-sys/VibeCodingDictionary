from ed import F
f=F('80-string.js'); f.R("[[.030, -.085], [.047, -.070], [.051, 0], [.047, .070], [.030, .085]]","[[.030, -.050], [.038, -.042], [.040, 0], [.038, .042], [.030, .050]]"); f.save()
f=F('40-knit.js'); f.R("kx = .90 + .10 * i / nt;","kx = .955 + .06 * i / nt;"); f.R("new T.SphereGeometry(BR * .97, 24, 16), new T.MeshStandardMaterial({ color:'#7d6b55'","new T.SphereGeometry(BR * .93, 24, 16), new T.MeshStandardMaterial({ color:'#8f7a5e'"); f.save()
f=F('60-petals.js')
f.R("const tx = fl[i * 2], tz = fl[i * 2 + 1];","const tx = fl[i * 2], tz = fl[i * 2 + 1]; if (mob > .5){ const s = nar ? z + 5.7 : x + 6.5, sd = turn % 2 ? -1 : 1, e = nar ? x - sd * (1.15 * Math.sin(s * .62 + .4) - .1) : z - sd * (1.35 * Math.sin(s * .42 + .5) - .15) - .1, q = Math.abs(e); if (q < 1){ const k = clamp(e * 8, -1, 1) * (1 - q) * 1.5 * h; if (nar) vx[i] -= k; else vz[i] -= k; } }   // 舟が通った道へ、両わきから寄せて閉じる")
f.save()

cd /c/Myapp/VCD-mx-d-material; O=C:/Myapp/_review/mx/c4-fix/material
for a in "--w 1000" "--w 320" "--w 271"; do node tools/sheet.js motion-3d.html material --out $O $a 2>&1 | tail -1; node tools/sheet.js motion-3d.html material --out $O/late --t 5,6,7,8,9,10,11,12,13 $a 2>&1 | tail -1; done
node tools/sheet.js motion-3d.html material --out $O/reduce --reduce 2>&1 | tail -1
node tools/sheet.js motion-3d.html material --press 2>&1 | tail -1
for n in 湖の氷 うわぐすり 金箔 絹; do node tools/sheet.js motion-3d.html material --only $n --perf 2>&1 | grep ms; done
node tools/check.js 2>&1 | grep -n "✗\|×\|問題" | head
echo FIN

cd /c/Myapp/VCD-mx-d-material
for a in "" "--w 320" "--w 271"; do echo "== $a"; node tools/sheet.js motion-3d.html material --out C:/Myapp/_review/mx/c4-fix/material $a 2>&1 | tail -14; done
echo == reduce; mkdir -p C:/Myapp/_review/mx/c4-fix/material/reduce; node tools/sheet.js motion-3d.html material --out C:/Myapp/_review/mx/c4-fix/material/reduce --reduce 2>&1 | tail -3
echo == press; node tools/sheet.js motion-3d.html material --press 2>&1 | tail -12
for n in シンバル はちみつ 金箔 絹 ベルベット 湖の氷 吹きガラス うわぐすり 厚い絵の具; do node tools/sheet.js motion-3d.html material --only $n --perf 2>&1 | grep ms; done
node tools/check.js 2>&1 | tail -5

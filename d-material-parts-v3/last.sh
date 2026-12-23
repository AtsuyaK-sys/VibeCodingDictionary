cd /c/Myapp/VCD-mx-d-material; O=C:/Myapp/_review/mx/c4-fix2/material
r(){ echo "== $*"; node tools/sheet.js motion-3d.html material "$@" 2>&1 | grep -v 写真; }
r --w 1000 --t 0,1,2,3.2,4.5,6,7.5,9 --out $O
r --w 320 --t 0,1,2,3.2,4.5,6,7.5,9 --out $O
r --w 271 --t 0,1,2,3.2,4.5,6,7.5,9 --out $O
r --reduce --out $O/reduce
r --press --out $O/press
for n in シンバル はちみつ 金箔 絹 ベルベット 湖の氷 吹きガラス うわぐすり 厚い絵の具; do node tools/sheet.js motion-3d.html material --only $n --perf 2>&1 | grep -v 写真; done
echo FIN

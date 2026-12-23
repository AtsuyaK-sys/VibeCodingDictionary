P=/c/Myapp/_review/mx/d-material-parts; cd /c/Myapp/VCD-mx-d-material; O=C:/Myapp/_review/mx/c4-fix2/material
for a in "--w 1000" "--w 320" "--w 271"; do echo "$a: $(node tools/sheet.js motion-3d.html material $a --out $O 2>&1 | tail -1)"; done
for a in --reduce --press; do echo "$a 絹: $(node tools/sheet.js motion-3d.html material --only 絹 $a --out $O/reduce 2>&1 | tail -1)"; done
sh $P/ab.sh 絹 うわぐすり 金箔 はちみつ 吹きガラス 湖の氷

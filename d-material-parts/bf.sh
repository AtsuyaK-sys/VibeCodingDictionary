cd /c/Myapp/VCD-mx-d-material; O=C:/Myapp/_review/mx/c4-fix5/material/before
s(){ n=$1; t=$2; w=$3; node tools/sheet.js motion-3d.html material --only $n --t $t --w $w --out $O/$n 2>&1 | grep -v 写真; }
s はちみつ 0,3.5,3.7,3.9,4.1,4.4,7,11,14 1000

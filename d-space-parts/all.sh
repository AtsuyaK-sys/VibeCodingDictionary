#!/bin/bash
cd /c/Myapp/_review/mx/d-space-parts && node join.js && cd /c/Myapp/VCD-mx-d-space
P=C:/Myapp/_review/mx/d-space-photos
run(){ echo "== $1"; node tools/sheet.js motion-3d.html space --out $P/$1 "${@:2}" 2>&1 | grep -v "^$" | tail -12; }
run tab1000 --w 1000 --t 0,3,7.6,12
run tab320 --w 320 --t 0,3,7.6,12
run tab271 --w 271 --t 0,3,7.6,12
run dark --w 1000 --dark --t 1
run reduce --w 1000 --reduce --t 0
run press --press

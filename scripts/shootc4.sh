#!/bin/bash
# shootc.sh <フォルダ> <タブ…>
cd /c/Myapp/VCD-motion-3d; O=C:/Myapp/_review/mx/$1; mkdir -p $O; shift; P=${PT:-9810}
for t in "$@"; do P=$((P+2)); for w in 1000 320; do timeout 550 node tools/sheet.js motion-3d.html $t --w $w --t 0,1,2,3.5,5,7,9,12,15 --out $O --port $P 2>&1 | grep -v "^写真" | sed "s/^/$t $w: /"; done; done
node "$TEMP/mkeval.js" motion-3d.html $O; ls $O | head -60

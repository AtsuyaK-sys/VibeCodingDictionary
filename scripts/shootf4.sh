#!/bin/bash
# shootf.sh <出力名> <key:tab:項目名…>  1項目ずつ別のフォルダに撮る（2つ並行）
cd /c/Myapp/VCD-motion-3d; O=C:/Myapp/_review/mx/$1; shift; mkdir -p $O; n=0
for x in "$@"; do IFS=: read k t nm <<<"$x"; ( for w in 1000 320; do timeout 240 node tools/sheet.js motion-3d.html $t --only "$nm" --w $w --t 0,1,2,3.5,5,7,9,12,15,18,21 --out $O/$t-$k 2>&1 | grep -v "^写真" | sed "s/^/$t-$k $w: /"; done ) & n=$((n+1)); [ $((n%2)) = 0 ] && wait; done; wait
node "$TEMP/mkeval.js" motion-3d.html $O; echo DONE

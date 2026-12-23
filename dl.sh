#!/bin/bash
# 使い方: dl.sh 名前の一部 幅 時刻… 追加
cd /c/Myapp/_review/mx/d-light-parts && node join.js || exit 1
cd /c/Myapp/VCD-mx-d-light && timeout 500 node tools/sheet.js motion-3d.html light --only "$1" --w "$2" --t "$3" --out "C:/Myapp/_review/mx/d-light-photos/${4:-tmp}" ${@:5}

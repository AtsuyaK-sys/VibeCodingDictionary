#!/bin/bash
# 使い方: sh.sh 名前の一部 幅 時刻 出力先 追加…
cd /c/Myapp/_review/mx/d-space-parts && node join.js || exit 1
cd /c/Myapp/VCD-mx-d-space && timeout 550 node tools/sheet.js motion-3d.html space --only "$1" --w "$2" --t "$3" --out "C:/Myapp/_review/mx/d-space-photos/${4:-tmp}" ${@:5}

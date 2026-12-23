#!/bin/bash
# shot.sh 名前 "時刻" [ほかの引数]
bash /c/Myapp/_review/mx/c-small-parts/build.sh || exit 1
cd /c/Myapp/VCD-mx-c-small && node tools/sheet.js motion-creatures.html small --out C:/Myapp/_review/mx/c-small-photos --port 9725 --only "$1" --t "$2" "${@:3}"

#!/bin/sh
# shot.sh 項目 時刻 [ほかの引数]
/c/Myapp/_review/mx/s-sound-parts/build.sh && cd /c/Myapp/VCD-mx-s-sound && O=C:/Myapp/_review/mx/c3-fix2/sound && n="$1" && t="$2" && shift 2 && timeout 280 node tools/sheet.js motion-signals.html sound --out $O --t $t --only "$n" "$@"

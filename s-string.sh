#!/bin/sh
# 使い方: s-string.sh 名前の一部 時刻 [ほかの引数]
cd /c/Myapp/VCD-mx-s-string && node --check data/mx-s-string.js || exit 1; n="$1"; t="$2"; shift 2; node tools/sheet.js motion-signals.html string --out /c/Myapp/_review/mx/c3-fix2/string/last --only "$n" --t "$t" "$@"

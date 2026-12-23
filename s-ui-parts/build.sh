#!/bin/bash
# まとめる→構文→写真。使い方: build.sh ／ build.sh 名前の一部 時刻 [その他]
P=/c/Myapp/_review/mx/s-ui-parts; R=/c/Myapp/VCD-mx-s-ui
cat $P/[0-9]*.js > $R/data/mx-s-ui.js && cat $P/[0-9]*.css > $R/data/mx-s-ui.css && node --check $R/data/mx-s-ui.js || exit 1
cd $R; if [ -n "$1" ]; then n=$1; t=$2; shift 2; timeout 170 node tools/sheet.js motion-signals.html ui --out C:/Myapp/_review/mx/s-ui-photos --only "$n" --t $t "$@"; fi

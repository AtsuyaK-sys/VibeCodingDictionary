#!/bin/bash
# まとめる→構文→写真。使い方: build.sh ／ build.sh 名前の一部 時刻 [その他]
P=/c/Myapp/_review/mx/c-ui-parts; R=/c/Myapp/VCD-mx-c-ui
for f in $P/[0-9]*.js; do node --check $f 2>/dev/null; done
cat $P/[0-9]*.js > $R/data/mx-c-ui.js && cat $P/[0-9]*.css > $R/data/mx-c-ui.css && node --check $R/data/mx-c-ui.js || exit 1
cd $R; if [ -n "$1" ]; then n=$1; t=$2; shift 2; node tools/sheet.js motion-creatures.html ui --out C:/Myapp/_review/mx/c2-fix2/ui --only "$n" --t $t "$@"; fi

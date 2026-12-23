#!/bin/bash
# 部品を1つにまとめる → 構文を確かめる。使い方: build.sh ／ shot: build.sh 名前 時刻 [その他]
P=/c/Myapp/_review/mx/c-plant-parts; R=/c/Myapp/VCD-mx-c-plant
cat $P/[0-9]*.js > $R/data/mx-c-plant.js && node --check $R/data/mx-c-plant.js || exit 1
cd $R; if [ -n "$1" ]; then n=$1; t=$2; shift 2; node tools/sheet.js motion-creatures.html plant --out C:/Myapp/_review/mx/c-plant-photos --only $n --t $t "$@"; fi

#!/bin/bash
# shoot.sh <出力フォルダ名> <タブ> [項目名の一部 …]  採点用の写真を1つずつ撮る（項目を書かなければ全部）。1000 と 320
# 置き場所はどこでもよい。WT=作業フォルダ PG=ページ.html を付けて使う
MX=$(cd "$(dirname "$0")/.." && pwd -W); cd "${WT:-$MX/../../VibeCodingDictionary}"; O=$MX/$1; t=$2; shift 2; mkdir -p "$O"
run(){ for w in 1000 320; do node tools/sheet.js ${PG:-motion-3d.html} $t "$@" --w $w 2>&1 | grep -v "^写真" | sed "s/^/$t $w: /"; done; }
if [ $# = 0 ]; then run --t 0,1,2,3.5,5,7,9,12,15 --out "$O"; else for n in "$@"; do echo "[$n]"; run --only "$n" --t 0,1,2,3.5,5,7,9,12,15,18,21 --out "$O/$t-$n"; done; fi
node "$MX/scripts/mkeval.js" ${PG:-motion-3d.html} "$O"; echo DONE

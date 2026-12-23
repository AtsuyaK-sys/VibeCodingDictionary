#!/bin/bash
# pf.sh <作業フォルダ> <ページ> tab:名前 …  1件ずつ順番に重さを測る（同時に動かさない）
cd $1; p=$2; shift 2; for x in "$@"; do t=${x%%:*}; n=${x#*:}; r=$(timeout 50 node tools/sheet.js $p $t --only "$n" --perf --w 1000 --port 9790 2>&1 | grep -oE "[0-9.]+ ?ms.*" | head -1); echo "$t $n: $r"; done

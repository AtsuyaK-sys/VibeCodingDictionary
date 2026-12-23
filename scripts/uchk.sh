#!/bin/bash
# uchk.sh <port> <作業フォルダ> <ページ> <タブ> <出力> 見方…  1系列で順番に点検
P=$1; cd $2; p=$3; t=$4; O=$5; shift 5
for k in "$@"; do case $k in w1000) a="--w 1000";; w320) a="--w 320";; w271) a="--w 271";; dark) a="--w 1000 --dark";; reduce) a="--w 320 --reduce";; press) a="--w 320 --press";; esac
P=$((P+2)); r=$(timeout 300 node tools/sheet.js $p $t $a --t 1,4,8 --out $O/$k --port $P 2>&1 | grep -v "^写真"); echo "$t $k: $(echo "$r" | tail -1)"; echo "$r" | grep "✗\|△" | head -5; done

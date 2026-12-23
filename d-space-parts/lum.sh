#!/bin/bash
# lum.sh 名前 幅 時刻… ：時刻ごとの原寸の写真を d-space-photos\lum\ に置く
cd /c/Myapp/_review/mx/d-space-parts; n=$1; w=$2; shift 2; mkdir -p ../d-space-photos/lum; for t in "$@"; do bash sn.sh $n $t lum/$n-$w-$t $w 1 | grep -v "0 件"; done

#!/bin/bash
# runall.sh 出力名 幅 "名前|時刻[|ほか]" ... を1つずつ撮る
o=$1; w=$2; shift 2
for x in "$@"; do IFS='~' read -r n t e <<< "$x"; bash /c/Myapp/_review/mx/u-type-parts/go.sh "$n" "$t" $w --out "$o-$(echo $n|head -c 6)" $e | grep -v 待; done

#!/bin/bash
# デザインの写真：shot2.sh <出力> <ページ…>  PC(1280)とスマホ(375)を同時に
O=$1; shift; U="bash /b/Myapp/_review/mx/scripts/u.sh"; W=B:/Myapp/VibeCodingDictionary/.claude/worktrees/${WT:-design}; T=/b/Myapp/_review/tmp
$U page $W "$@" --w 1280 --full ${H1:-2400} --wait 600 --out $O $X > $T/s1-$$.txt 2>&1 & $U page $W "$@" --w 375 --full ${H2:-2400} --wait 600 --out $O $X > $T/s2-$$.txt 2>&1 & wait
grep -hv 待って $T/s1-$$.txt $T/s2-$$.txt

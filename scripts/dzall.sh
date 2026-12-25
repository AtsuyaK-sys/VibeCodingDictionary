#!/bin/bash
# 65冊の自動点検だけを3つに分けて同時に動かす：dzall.sh <名前> [--w 幅 --dark など]
T=/b/Myapp/_review/tmp; W=B:/Myapp/VibeCodingDictionary/.claude/worktrees/${WT:-git-repository-check-375f85}; n=$1; shift
for k in 0 1 2; do bash /b/Myapp/_review/mx/scripts/u.sh dz $W $(awk "NR%3==$k" ${L:-$T/all.txt}) --noshot "$@" > $T/all-$n-$k.txt 2>&1 & done; wait; cat $T/all-$n-[012].txt | grep -v 待 > $T/all-$n.txt; grep -c "✗\|△" $T/all-$n.txt

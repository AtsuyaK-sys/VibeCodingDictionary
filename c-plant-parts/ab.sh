#!/bin/bash
# ab.sh 項目 回数 : 直す前(37299a3)と今を、2D を CPU で描く設定で交互に測る
O=/c/Users/USERNAME_HERE/AppData/Local/Temp/claude/00003740d6db8cc8/425e385e-a0a4-4f19-af6c-073234da5555/scratchpad
cd /c/Myapp/_review/mx; m(){ for t in 1 2 3; do ROOT=$(cygpath -w $1) node c-plant-parts/perf.cjs motion-creatures.html plant --perf --only $2 >$O/r.txt 2>/dev/null; if grep -q 計 $O/r.txt; then grep 計 $O/r.txt; return; fi; done; echo 失敗; }
w(){ c-plant-parts/clean.sh; sleep 1; }
for k in $(seq $2); do echo -n 前; m $O/old $1; echo -n 後; m ${3:-/c/Myapp/VCD-mx-c-plant} $1; done

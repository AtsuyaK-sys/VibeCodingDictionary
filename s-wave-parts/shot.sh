#!/bin/sh
# shot.sh 出力先 時刻 項目 [ほかの引数]
S=C:/Users/USERNAME_HERE/AppData/Local/Temp/claude/00003740d6db8cc8/425e385e-a0a4-4f19-af6c-073234da5555/scratchpad/swave
/c/Myapp/_review/mx/s-wave-parts/build.sh && cd /c/Myapp/VCD-mx-s-wave && node tools/sheet.js motion-signals.html wave --out $S/$1 --t $2 --only $3 $4 $5 $6 | grep -v 写真

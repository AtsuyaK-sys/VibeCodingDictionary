#!/bin/bash
# fly.sh 名前 時刻 [その他]
cd /c/Myapp/VCD-mx-c-fly; n=$1; t=$2; shift 2; node tools/sheet.js motion-creatures.html fly --out C:/Myapp/_review/mx/c-fly-photos --port 9723 --only $n --t $t "$@"

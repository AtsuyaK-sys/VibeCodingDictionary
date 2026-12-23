#!/bin/sh
# s.sh 名前の一部 時刻 [ほか]
sh /c/Myapp/_review/mx/c-weather-parts/b.sh || exit 1
cd /c/Myapp/VCD-mx-c-weather; n="$1"; t="$2"; shift 2
node tools/sheet.js motion-creatures.html weather --out C:/Myapp/_review/mx/c2-fix2/weather/wip --port 9724 --only "$n" --t "$t" "$@"

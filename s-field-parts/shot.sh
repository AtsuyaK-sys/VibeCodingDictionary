# sh shot.sh 名前の一部 時刻 [ほかの引数]
cd /c/Myapp/VCD-mx-s-field && n="$1"; t="$2"; shift 2; node tools/sheet.js motion-signals.html field --only "$n" --t "$t" --out "C:/Myapp/_review/mx/s-field-photos/wip" "$@" 2>&1 | tail -8

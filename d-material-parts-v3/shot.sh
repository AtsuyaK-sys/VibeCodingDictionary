# sh shot.sh 名前の一部 時刻 出力名 [ほかの引数]
sh /c/Myapp/_review/mx/d-material-parts/build.sh || exit 1
cd /c/Myapp/VCD-mx-d-material && n="$1"; t="$2"; f="$3"; shift 3; O=/c/Myapp/_review/mx/d-material-photos/wip; rm -f $O/material-*only-1.jpg; node ../_review/mx/d-material-parts/touch.js motion-3d.html material --only "$n" --t "$t" --out "C:/Myapp/_review/mx/d-material-photos/wip" "$@" 2>&1 | grep -v 写真 | tail -12; mv $O/material-*only-1.jpg $O/$f.jpg 2>/dev/null; true

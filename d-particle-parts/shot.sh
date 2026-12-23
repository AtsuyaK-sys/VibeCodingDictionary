# sh shot.sh 名前の一部 時刻 出力名 [ほかの引数]
sh /c/Myapp/_review/mx/d-particle-parts/build.sh || exit 1
cd /c/Myapp/VCD-mx-d-particle && n="$1"; t="$2"; f="$3"; shift 3; O=/c/Myapp/_review/mx/d-particle-photos/wip; rm -f $O/particle-*only-1.jpg; node tools/sheet.js motion-3d.html particle --only "$n" --t "$t" --out "C:/Myapp/_review/mx/d-particle-photos/wip" "$@" 2>&1 | grep -v 写真 | tail -12; mv $O/particle-*only-1.jpg $O/$f.jpg 2>/dev/null; true

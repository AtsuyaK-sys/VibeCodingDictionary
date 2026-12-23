# sh shot.sh 名前の一部 時刻 出力名 [ほかの引数]
sh /c/Myapp/_review/mx/d-form-parts/build.sh || exit 1
cd /c/Myapp/VCD-mx-d-form && n="$1"; t="$2"; f="$3"; shift 3; O=/c/Myapp/_review/mx/d-form-photos/wip; rm -f $O/form-*only-1.jpg $O/$f.jpg
for k in 1 2; do timeout 75 node tools/sheet.js motion-3d.html form --only "$n" --t "$t" --out "C:/Myapp/_review/mx/d-form-photos/wip" "$@" 2>&1 | tail -8 | cut -c1-900; mv $O/form-*only-1.jpg $O/$f.jpg 2>/dev/null && break; echo retry; done

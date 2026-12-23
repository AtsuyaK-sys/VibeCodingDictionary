# sh shot.sh 名前の一部 時刻 出力名 [ほかの引数]
sh /c/Myapp/_review/mx/d-ui-parts/build.sh || exit 1
cd /c/Myapp/VCD-mx-d-ui && n="$1"; t="$2"; f="$3"; shift 3; O=/c/Myapp/_review/mx/d-ui-photos/wip
for k in 1 2; do timeout 170 node tools/sheet.js motion-3d.html ui --only "$n" --t "$t" --out "C:/Myapp/_review/mx/d-ui-photos/wip" "$@" 2>&1 | tail -${TL:-8} | cut -c1-${CUT:-1500}; mv -f $O/ui-*only-1.jpg $O/$f.jpg 2>/dev/null && break; case "$*" in *--perf*|*--press*) break;; esac; echo retry; done

sh /c/Myapp/_review/mx/s-video-parts/build.sh || exit 1
cd /c/Myapp/VCD-mx-s-video && n="$1"; t="$2"; shift 2; node tools/sheet.js motion-signals.html video --only "$n" --t "$t" --out "C:/Myapp/_review/mx/s-video-photos/wip" "$@" 2>&1 | tail -8

# ph.sh 名前 時刻 [印] … c3-fix2/ui/last へ写真
bash /c/Myapp/_review/mx/s-ui-parts/build.sh || exit 1
cd /c/Myapp/VCD-mx-s-ui; n=$1; t=$2; shift 2; timeout 170 node tools/sheet.js motion-signals.html ui --out C:/Myapp/_review/mx/c3-fix2/ui/last --only "$n" --t $t "$@"

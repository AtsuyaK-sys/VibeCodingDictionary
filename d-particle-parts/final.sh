P=/c/Myapp/_review/mx/d-particle-parts
cd /c/Myapp/VCD-mx-d-particle; O=C:/Myapp/_review/mx/c4-fix2/particle
run(){ d=$1; shift; mkdir -p "$O/$d"; echo "== $d"; node tools/sheet.js motion-3d.html particle --out "$O/$d" "$@" 2>&1 | tail -12; }

echo "== press"; node tools/sheet.js motion-3d.html particle --press 2>&1 | tail -9
echo "== check"; node tools/check.js 2>&1 | tail -6
echo "== contrast"; node tools/check-contrast.js 2>&1 | tail -4
run 1000 --t 0,1.2,2.4,3.6,5,7.4,9.4,12
run 320 --w 320 --t 0,2.4,5,9.4
run 271 --w 271 --t 0,2.4,5,9.4
run reduce --reduce --t 0,2
for i in 1 2 3; do echo "== perf $i"; sh $P/perf.sh 雨の橋 つむじ風 花いかだ 玉のれん; done
echo "== perf rest"; sh $P/perf.sh 粒のしま ドミノ 毛糸 糸の絵
echo "== end"

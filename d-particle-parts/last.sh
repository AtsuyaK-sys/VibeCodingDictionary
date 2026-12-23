cd /c/Myapp/VCD-mx-d-particle; O=C:/Myapp/_review/mx/c4-fix/particle
run(){ d=$1; shift; mkdir -p "$O/$d"; echo "== $d"; node tools/sheet.js motion-3d.html particle --out "$O/$d" "$@" 2>&1 | tail -12; }
run 1000 --t 0,1.2,2.4,3.6,5,7.4,9.4,12
P=/c/Myapp/_review/mx/d-particle-parts
echo "== press"; node tools/sheet.js motion-3d.html particle --press 2>&1 | tail -9
echo "== check"; node tools/check.js 2>&1 | tail -6
echo "== contrast"; node tools/check-contrast.js 2>&1 | tail -4
echo "== prof"; for n in 玉のれん 花いかだ 糸の絵 毛糸 ドミノ; do sh $P/prof.sh $n 2>&1 | tail -2; done
echo "== perf"; sh $P/perf.sh
echo "== end"

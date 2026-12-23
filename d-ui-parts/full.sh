cd /c/Myapp/VCD-mx-d-ui || exit 1
O=C:/Myapp/_review/mx/d-ui-photos
for w in 1000 320 271; do echo "== $w"; timeout 500 node tools/sheet.js motion-3d.html ui --w $w --t 0,4.4,9.6,14.6 --out $O/w$w 2>&1 | tail -14 | cut -c1-300; done
echo "== reduce"; timeout 500 node tools/sheet.js motion-3d.html ui --w 320 --reduce --t 0,4 --out $O/reduce 2>&1 | tail -14 | cut -c1-300
echo "== dark"; timeout 500 node tools/sheet.js motion-3d.html ui --w 1000 --dark --t 0,4 --out $O/dark 2>&1 | tail -14 | cut -c1-300
echo "== press"; timeout 500 node tools/sheet.js motion-3d.html ui --press --out $O/press 2>&1 | tail -40 | cut -c1-400
echo "== 終わり"

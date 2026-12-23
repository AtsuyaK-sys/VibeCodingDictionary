F="C:/Users/USERNAME_HERE/AppData/Local/Temp/claude/00003740d6db8cc8/425e385e-a0a4-4f19-af6c-073234da5555/tasks/b12ifwkii.output"
i=0; while [ $(grep -c "ms（" "$F") -lt 18 ] && [ $i -lt 60 ]; do sleep 5; i=$((i+1)); done; sleep 8
P=/c/Myapp/_review/mx/d-product-parts; cd /c/Myapp/VCD-mx-d-product
one(){ node tools/sheet.js motion-3d.html product --only "$1" --perf 2>&1 | grep -o "[0-9.]*ms（[^）]*）"; }
for n in チョコ 革靴 急須 口紅 香水 折りたたみ 冷えた缶 腕時計; do for k in 1 2; do
git show 75968e6:data/mx-d-product.js > data/mx-d-product.js; echo "旧 $n $(one $n)"; sh $P/build.sh >/dev/null; echo "新 $n $(one $n)"; done; done
sh $P/build.sh; grep "ms（" "$F" | tail -6

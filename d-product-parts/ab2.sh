P=/c/Myapp/_review/mx/d-product-parts; cd /c/Myapp/VCD-mx-d-product
one(){ node tools/sheet.js motion-3d.html product --only "$1" --perf 2>&1 | grep -o "[0-9.]*ms（[^）]*）"; }
old(){ git show 75968e6:data/mx-d-product.js > data/mx-d-product.js; echo "旧 $1 $(one $1)"; }
new(){ sh $P/build.sh >/dev/null; echo "新 $1 $(one $1)"; }
for n in "$@"; do new $n; old $n; new $n; old $n; done; sh $P/build.sh

cd /c/Myapp/VCD-mx-d-material; D=data/mx-d-material.js; cp $D /c/Myapp/_review/mx/now.js; cat ../_review/mx/d-material-parts-v2/00-head.js ../_review/mx/d-material-parts-v2/[1-9]*.js ../_review/mx/d-material-parts-v2/zz-tail.js > /c/Myapp/_review/mx/old.js
m(){ node tools/sheet.js motion-3d.html material --only $1 --perf 2>&1 | grep ms; }
for r in 1 2 3; do for n in $*; do cp /c/Myapp/_review/mx/old.js $D; echo "前 $(m $n)"; cp /c/Myapp/_review/mx/now.js $D; echo "今 $(m $n)"; done; done; cmp $D /c/Myapp/_review/mx/now.js && echo FIN

cd /c/Myapp/VCD-mx-d-product; for k in 1 2; do node tools/sheet.js motion-3d.html product --only "$1" --perf 2>&1 | grep ms; done

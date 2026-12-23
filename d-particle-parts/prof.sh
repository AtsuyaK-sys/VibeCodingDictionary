for n in $@; do node /c/Myapp/_review/mx/d-particle-parts/prof.js motion-3d.html particle --only $n --perf 2>&1 | grep -v 写真 | head -3; done

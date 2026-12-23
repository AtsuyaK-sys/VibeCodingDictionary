#!/bin/sh
/c/Myapp/_review/mx/s-wave-parts/build.sh && cd /c/Myapp/VCD-mx-s-wave && git add data/mx-s-wave.js data/mx-s-wave.css && git commit -qm "波・弦・信号の動き表現集：$1" && git auto push -q origin mx/s-wave 2>&1 | tail -3; git log --oneline | head -1

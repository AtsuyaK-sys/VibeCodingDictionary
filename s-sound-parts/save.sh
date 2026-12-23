#!/bin/sh
/c/Myapp/_review/mx/s-sound-parts/build.sh && cd /c/Myapp/VCD-mx-s-sound && git add data/mx-s-sound.js data/mx-s-sound.css && git commit -qm "波・弦・信号の動き表現集：$1" && git auto push -q origin mx/s-sound 2>&1 | tail -3; git log --oneline | head -1

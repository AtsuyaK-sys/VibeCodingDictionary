#!/bin/bash
# save.sh "題"  … まとめて commit・push
cd /c/Myapp/_review/mx/u-hero-parts && node join.js && cd /c/Myapp/VCD-mx-u-hero && node --check data/mx-u-hero.js && git add data/mx-u-hero.js data/mx-u-hero.css && git commit -qm "画面の演出 表現集：$1" && git auto push origin mx/u-hero 2>&1 | tail -2

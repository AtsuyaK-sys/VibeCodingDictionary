#!/bin/bash
cd /c/Myapp/_review/mx/u-cut-parts && node join.js && cd /c/Myapp/VCD-mx-u-cut && node --check data/mx-u-cut.js && git add data/mx-u-cut.js data/mx-u-cut.css && git commit -qm "画面の演出 表現集：$1" && git auto push origin mx/u-cut 2>&1 | tail -2

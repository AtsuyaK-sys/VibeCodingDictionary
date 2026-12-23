#!/bin/bash
cd /c/Myapp/_review/mx/u-mark-parts && node join.js && cd /c/Myapp/VCD-mx-u-mark && node --check data/mx-u-mark.js && git add data/mx-u-mark.js data/mx-u-mark.css && git commit -qm "画面の演出 表現集：$1" && git auto push origin mx/u-mark 2>&1 | tail -2

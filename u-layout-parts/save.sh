#!/bin/bash
cd /c/Myapp/_review/mx/u-layout-parts && node join.js && cd /c/Myapp/VCD-mx-u-layout && node --check data/mx-u-layout.js && git add data/mx-u-layout.js data/mx-u-layout.css && git commit -qm "画面の演出 表現集：$1" && git auto push origin mx/u-layout 2>&1 | tail -2

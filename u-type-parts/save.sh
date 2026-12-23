#!/bin/bash
cd /c/Myapp/_review/mx/u-type-parts && node join.js && cd /c/Myapp/VCD-mx-u-type && node --check data/mx-u-type.js && git add data/mx-u-type.js data/mx-u-type.css && git commit -qm "画面の演出 表現集：$1" && git auto push origin mx/u-type 2>&1 | tail -2

#!/bin/bash
cd /c/Myapp/_review/mx/u-data-parts && node join.js && cd /c/Myapp/VCD-mx-u-data && node --check data/mx-u-data.js && git add data/mx-u-data.js data/mx-u-data.css && git commit -qm "画面の演出 表現集：$1" && git auto push origin mx/u-data 2>&1 | tail -2

#!/bin/bash
# 1枚を細かく撮る： sn.sh 名前 時刻 出力 [幅] [dpr]
cd /c/Myapp/_review/mx/d-space-parts && node join.js || exit 1
echo "me.adv($2); return JSON.stringify(F?F.info:0)+' '+(F?F.count+'v '+F.tris+'t':'');" > /c/Myapp/_review/mx/d-space-parts/sn.txt
timeout 110 node probe.js motion-3d.html space --only "$1" --perf --js sn.txt --w ${4:-1000} --dpr ${5:-1.6} --shot "C:/Myapp/_review/mx/d-space-photos/$3.png" --sc 1

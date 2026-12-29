#!/bin/bash
# 時計係：1分おきに時刻を見て clock.txt に書く。 bash clock.sh <何分間>
D=$(cd "$(dirname "$0")" && pwd); END=$(date -d '2026-12-29 22:00:00' +%s)
for i in $(seq 1 ${1:-9}); do
  L=$(( (END - $(date +%s) + 59) / 60 ))
  if [ $L -gt 45 ]; then P="制作してよい（使える量が残り少ない。まだの辞典は1冊12〜15件に絞る）"; elif [ $L -gt 35 ]; then P="新しい辞典は始めない。いまの項目を仕上げて保存する"; elif [ $L -gt 0 ]; then P="部下は終わる。リーダーは点検・直し・保存だけ"; else P="時間切れ。書きかけを動く状態にして保存し、報告して終わる"; fi
  echo "$(date +%H:%M) 残り${L}分：$P" | tee "$D/clock.txt"; [ $i -lt ${1:-9} ] && sleep 60
done

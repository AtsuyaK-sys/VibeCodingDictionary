# r.sh 出力名 引数… ：起動に失敗したら、間をおいて3回までやり直す
O=/c/Myapp/_review/mx/c2-fix2/weather/wip; n=$1; shift; cd /c/Myapp/VCD-mx-c-weather
for k in 1 2 3; do timeout ${TL:-90} node tools/sheet.js motion-creatures.html weather --port 9724 --out C:/Myapp/_review/mx/c2-fix2/weather${SUB-/wip} "$@" > $O/$n.log 2>&1; grep -q "起動しませんでした" $O/$n.log || break; sleep 6; done; echo "$n: $(tail -n 1 $O/$n.log)"

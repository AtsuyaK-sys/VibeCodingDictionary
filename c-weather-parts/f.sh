# f.sh 札 タブ 名前 幅 時刻 [ほか]
O=/c/Myapp/_review/mx/c2-fix3; n=$1 tab=$2 nm=$3 w=$4 t=$5; shift 5; cd /c/Myapp/VCD-mx-c-weather
rm -f $O/wip/$tab-*only-1.jpg; for k in 1 2 3; do timeout 90 node tools/sheet.js motion-creatures.html $tab --out C:/Myapp/_review/mx/c2-fix3/wip --only "$nm" --w $w --t $t "$@" > $O/wip/$n.log 2>&1; grep -q "起動しませんでした" $O/wip/$n.log || break; sleep 5; done
f=$(ls -t $O/wip/$tab-*only-1.jpg | head -1); cp $f $O/${D-}$n-$w.jpg; echo "$n $w: $(tail -1 $O/wip/$n.log)"; grep "✗" $O/wip/$n.log

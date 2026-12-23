P=/c/Myapp/_review/mx/d-product-parts; O=/c/Myapp/_review/mx/c4-fix/product; W=/c/Myapp/_review/mx/d-product-photos/wip
run(){ n="$1"; t="$2"; k="$3"; for w in 1000 320 271; do echo "== $k $w"; TL=2 sh $P/shot.sh "$n" "$t" f --w $w | grep -v "写真\|^ok"; cp $W/f.jpg $O/$k-$w.jpg; done; echo "== $k reduce"; TL=2 sh $P/shot.sh "$n" 1,3 f --reduce | grep 問題; cp $W/f.jpg $O/$k-reduce.jpg; echo "== $k press"; TL=3 sh $P/shot.sh "$n" 1,3 f --press | grep "問題\|△"; cp $W/f.jpg $O/$k-press.jpg 2>/dev/null; }
run 口紅 0,1.6,3.4,5,8 lip
run 冷えた缶 0.5,3,5,8 can
sh $P/ab2.sh 冷えた缶
grep -c . /dev/null; cd /c/Myapp/VCD-mx-d-product; git status --short; true

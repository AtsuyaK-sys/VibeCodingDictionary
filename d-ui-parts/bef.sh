# sh bef.sh 版(a|b|空) 出力の頭：4件を同じ操作・同じ時刻で撮る
V=${1:+--ver $1}; H=$2; shift 2; L="${*:-sofa cake train hill}"
for k in $L; do case $k in
sofa) sh pic.sh ソファ $H-sofa "1000,320" "0;;touch();pick('[data-k=up] input',1);;=2;;0;;K('L',150);K('d',65);K('w',110);;=2;;\$('.go').click();;=1.9;;0;;=9;;K('d',110);K('L',240);K('w',70);;=3;;0" $V;;
cake) sh pic.sh 皿にのる $H-cake "1000,320" "0;;3.5;;5.5;;1.5;;1.5" $V;;
train) sh pic.sh 列車 $H-train "1000,320" "0;;touch();K('dep',360);K('now',10);;=2;;0;;K('dep',960);K('now',80);pick('.seats input',3);;=2;;0;;pick('[data-k=dir] input',1);;=2;;0" $V;;
hill) sh pic.sh 坂をさけ $H-hill "1000,320" "0;;touch();K('lim',7);;=2;;0;;K('lim',4);;=2;;0;;K('lim',20);;=2;;0" $V;;
esac; cp ../d-ui-photos/wip/$H-$k.jpg /c/Myapp/_review/mx/c4-fix5/ui/; done

# sh shots.sh 版(c|空) 頭 [hill sofa cake shelf seat guard scale]
V=${1:+--ver $1}; H=$2; shift 2
for k in $*; do case $k in
hill) sh pic.sh 坂をさけ $H-hill "1000,320" "0;;touch();K('lim',4);;=2;;0;;K('lim',3);;=2;;0;;K('lim',7);;=2;;0;;K('lim',20);;=2;;0" $V;;
sofa) sh pic.sh ソファ $H-sofa "1000,320" "touch();K('L',200);K('d',110);K('w',130);pick('[data-k=up] input',1);;=3;;0;;K('L',120);K('w',130);K('d',80);;=3;;0;;K('L',240);;=3;;0;;K('L',180);K('w',90);pick('[data-k=up] input',0);\$('.go').click();;1.2;;1.4" $V;;
cake) sh pic.sh 皿にのる $H-cake "1000,320" "touch();K('n',2);\$\$('[type=radio]')[2].click();;=2;;\$('.go').click();;=.9;;.3;;.3;;.35;;=3;;K('n',12);;=2;;0;;\$('.go').click();;=1.2;;0" $V;;
shelf) sh pic.sh 埋めていく棚 $H-shelf "1000,271" "touch();0;;K('d',90);;=2;;0;;K('p',99);;=2;;0" $V;;
seat) sh pic.sh 劇場 $H-seat "1000,320,271" "0" $V;;
guard) sh pic.sh レバー $H-guard "1000,320" "0;;touch();\$\$('.bts button')[0].click();;=1;;\$\$('.bts button')[1].click();;1.5;;=5;;0" $V;;
scale) sh pic.sh 天びん $H-scale "1000,320" "0;;touch();K('p',150);;=4;;0;;K('p',300);K('y',5);;=5;;0" $V;;
esac; cp ../d-ui-photos/wip/$H-$k.jpg /c/Myapp/_review/mx/c4-fix6/ui/; done

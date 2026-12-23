cd /c/Myapp/VCD-mx-d-ui || exit 1
O=C:/Myapp/_review/mx/d-ui-photos; P=/c/Myapp/_review/mx/d-ui-parts; sh $P/build.sh
for w in 1000 320 271; do echo "== $w"; timeout 900 node tools/sheet.js motion-3d.html ui --w $w --t 0,2,3.5,6,9,13 --out $O/w$w 2>&1 | tail -1; done
echo "== 道具の計測"; for n in 劇場 列車 えらび直す丘 角を曲がれるか 並ぶ箱 皿にのるケーキ 埋めていく棚 インクをのせる 送れないレバー; do timeout 170 node tools/sheet.js motion-3d.html ui --perf --only "$n" --out $O/wip 2>&1 | grep ms; done
echo "== 15秒"; for n in 劇場 列車 えらび直す丘 角を曲がれるか 並ぶ箱 皿にのるケーキ 埋めていく棚 インクをのせる 送れないレバー; do timeout 170 node $P/perf15.cjs motion-3d.html ui --perf --only "$n" --out $O/wip 2>&1 | grep ms; done
echo "== 全部終わり"

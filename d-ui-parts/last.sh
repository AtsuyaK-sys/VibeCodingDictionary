cd /c/Myapp/VCD-mx-d-ui || exit 1
O=C:/Myapp/_review/mx/d-ui-photos
sh /c/Myapp/_review/mx/d-ui-parts/perf.sh
echo "== 15秒・CPU4倍遅く"
for n in 劇場 列車 えらび直す丘 角を曲がれるか 並ぶ箱 皿にのるケーキ 埋めていく棚 インクをのせる 送れないレバー; do timeout 170 node /c/Myapp/_review/mx/d-ui-parts/perf15.cjs motion-3d.html ui --perf --only "$n" --out $O/wip 2>&1 | grep ms | cut -c1-200; done
for w in 1000 320 271; do echo "== $w"; timeout 900 node tools/sheet.js motion-3d.html ui --w $w --t 0,2,3.5,6,9,13 --out $O/w$w 2>&1 | tail -3 | cut -c1-300; done
echo "== 全部終わり"

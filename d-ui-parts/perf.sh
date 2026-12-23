cd /c/Myapp/VCD-mx-d-ui
for n in 劇場 列車 えらび直す丘 角を曲がれるか 並ぶ箱 皿にのるケーキ 埋めていく棚 インクをのせる 送れないレバー; do timeout 170 node tools/sheet.js motion-3d.html ui --perf --only "$n" --out C:/Myapp/_review/mx/d-ui-photos/wip 2>&1 | grep -v 写真 | cut -c1-240; done; echo 終わり

# bash s.sh 名前 時刻 [ほかの引数]
cd /c/Myapp/VCD-mx-s-meter && timeout 115 node /c/Myapp/_review/mx/s-meter-parts/shot.cjs motion-signals.html meter --out C:/Myapp/_review/mx/s-meter-photos --only "$1" --t "$2" "${@:3}" 2>&1 | tail -12

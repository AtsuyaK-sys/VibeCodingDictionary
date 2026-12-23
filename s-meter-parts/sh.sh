# bash sh.sh 出力 名前 時刻 [引数]
bash /c/Myapp/_review/mx/s-meter-parts/s.sh "$2" "$3" "${@:4}" | grep -v "写真"; W=1000; for a in "$@"; do case $a in 320|271) W=$a;; esac; done; cp /c/Myapp/_review/mx/s-meter-photos/meter-$W-only-1.jpg /c/Myapp/_review/mx/s-meter-photos/$1.jpg

#!/bin/bash
# go.sh 出力名 項目 時刻 [--w 320 …]：1項目を撮って、名前を付けて残す
D=/c/Myapp/_review/mx/c2-fix2/small; bash /c/Myapp/_review/mx/c-small-parts/shot.sh "$2" "$3" "${@:4}" | grep -v 写真; f=$(ls -t $D/small-*only-1.jpg | head -1); mv "$f" "$D/$1.jpg"

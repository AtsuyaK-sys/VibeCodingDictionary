# two.sh 名前 時刻 … 1000 と 320 を続けて撮る
bash /c/Myapp/_review/mx/s-ui-parts/build.sh "$1" $2; bash /c/Myapp/_review/mx/s-ui-parts/build.sh "$1" ${3:-$2} --w 320

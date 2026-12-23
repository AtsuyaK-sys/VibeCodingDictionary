# one.sh 保存名 幅 名前の一部 時刻 … 撮って、名前を付けて残す
O=/c/Myapp/_review/mx/c3-fix2/video/wip
sh shot.sh "$3" "$4" --w $2 | tail -1; ls -t $O/video-$2*-only-1.jpg | head -1 | xargs -I{} cp {} $O/$1-$2.jpg

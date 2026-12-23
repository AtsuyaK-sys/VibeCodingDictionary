#!/bin/bash
# m.sh 名前 PCの時刻 スマホの時刻 : 1000・320・271 と 1000/271 の reduce を撮って、1枚にまとめる
cd /c/Myapp/_review/mx/u-cut-parts
bash go.sh "$1" "$2" 1000 --cols 2 --out a | grep -v photos; bash go.sh "$1" "$3" 320 --cols 5 --out b | grep -v photos; bash go.sh "$1" "${4:-1,9}" 271 --cols 5 --out c | grep -v photos; bash go.sh "$1" 0 1000 --reduce --cols 2 --out d| grep -v photos; bash go.sh "$1" 0 271 --reduce --cols 5 --out e| grep -v photos
cd ../u-cut-photos; python -c "
from PIL import Image
L=[Image.open(f+'.jpg') for f in 'abcde']; crop=[L[2].crop((0,0,640,L[2].height)),L[3].crop((0,0,800,L[3].height)),L[4].crop((0,0,320,L[4].height))]
h=max(i.height for i in crop); o=Image.new('RGB',(1600,L[1].height+h),'white'); o.paste(L[1],(0,0)); x=0
o.paste(crop[0],(0,L[1].height)); o.paste(crop[2],(640,L[1].height)); o.paste(crop[1].resize((640,int(crop[1].height*.8))),(960,L[1].height)); o.save('m2.jpg')"

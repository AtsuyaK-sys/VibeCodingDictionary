#!/bin/bash
# shot.sh 印 名前の一部 時刻 幅 置き場所(before か .) [ほかの指定]  … 今の data を1項目だけ撮って、印の名前で置く
O=C:/Myapp/_review/mx/c5-fix1/hero/$5
cd /c/Myapp/VCD-mx-u-hero && node tools/sheet.js motion-design.html hero --only "$2" --t "$3" --w $4 --out "$O" "${@:6}" | grep -v 写真 | grep -v 待っ
r=""; [ "$6" = "--reduce" ] && r="-reduce"
mv "$O/hero-$4$r-only-1.jpg" "$O/$1-$4$r.jpg"

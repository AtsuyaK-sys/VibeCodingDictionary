#!/bin/bash
# go.sh <名前の一部> <時刻> [幅] [ほかの指定]  … まとめて1項目だけ撮る
cd /c/Myapp/VCD-mx-u-hero && node C:/Myapp/_review/mx/u-hero-parts/join.js && node --check data/mx-u-hero.js && node tools/sheet.js motion-design.html hero --only "$1" --t "$2" --w ${3:-1000} --out C:/Myapp/_review/mx/u-hero-photos "${@:4}"

#!/bin/bash
# 撮影と点検の道具は、必ずこれを通して動かす（順番待ちの札を置く場所を、全員で同じにするため）
#   bash u.sh use   <作業フォルダ> <ページ.html> <タブid> --out <フォルダ> …   実務のUI（use.js の先頭に使い方）
#   bash u.sh page  <作業フォルダ> <ページ.html> … --out <フォルダ> …          ページの写真（page.js）
#   bash u.sh sheet <作業フォルダ> <ページ.html> <タブid> …                    tools/sheet.js
#   bash u.sh xsteps|xlinks|cmpw|xperf <作業フォルダ> …                         実践例集（x-guide.md）
export TEMP='B:\Myapp\_review\tmp' TMP='B:\Myapp\_review\tmp'
H=$(cd "$(dirname "$0")" && pwd -W); k=$1; shift
if [ "$k" = sheet ]; then cd "$1" || exit 1; shift; exec node tools/sheet.js "$@"; fi
exec node "$H/$k.js" "$@"

# sh pic.sh 名前の一部 出力名 "幅,幅" "手順;;手順"   → 出力名.jpg（1000は2列、スマホは4列にまとめた1枚）
sh /c/Myapp/_review/mx/d-ui-parts/build.sh || exit 1
n="$1"; o="$2"; w="$3"; s="$4"; shift 4; timeout 400 node C:/Myapp/_review/mx/d-ui-parts/pic.cjs --n "$n" --o "$o" --w "$w" --s "$s" "$@" 2>&1 | cut -c1-3000; python /c/Myapp/_review/mx/d-ui-parts/join.py "$o" "$w"

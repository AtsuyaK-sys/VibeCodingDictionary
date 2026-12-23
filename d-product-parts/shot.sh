# sh shot.sh 名前の一部 時刻 出力名 [ほかの引数]（run-rules.md：1つずつ。timeout なし）
sh /c/Myapp/_review/mx/d-product-parts/build.sh || exit 1
cd /c/Myapp/VCD-mx-d-product; n="$1"; t="$2"; f="$3"; shift 3; O=/c/Myapp/_review/mx/c4-fix5/product; mkdir -p $O; rm -f $O/product-*only-1.jpg
node tools/sheet.js motion-3d.html product --only "$n" --t "$t" --out "C:/Myapp/_review/mx/c4-fix5/product" "$@" 2>&1 | tail -4 | cut -c1-600; mv $O/product-*only-1.jpg $O/$f.jpg 2>/dev/null; true

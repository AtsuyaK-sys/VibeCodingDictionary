# sh all.sh 出力名 [引数] … タブ全体（順番待ちがあるので timeout は付けない）
cd /c/Myapp/VCD-mx-d-form && f="$1"; shift; O=C:/Myapp/_review/mx/c4-fix6/form/$f; mkdir -p "$O"; node tools/sheet.js motion-3d.html form --out "$O" "$@" 2>&1 | tail -40 | cut -c1-400

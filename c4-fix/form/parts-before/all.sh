# sh all.sh 出力名 [引数] … タブ全体
cd /c/Myapp/VCD-mx-d-form && f="$1"; shift; O=C:/Myapp/_review/mx/d-form-photos/$f; mkdir -p "$O"; timeout 560 node tools/sheet.js motion-3d.html form --out "$O" "$@" 2>&1 | tail -40 | cut -c1-400; ls "$O"

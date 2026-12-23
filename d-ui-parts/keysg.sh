# sh keysg.sh [--reduce]：レバーを Tab・Enter・Space だけで通す（取り消し1回、送信1回）
G="const e=document.activeElement;return (box.contains(e)?'':'【外】')+e.textContent+' | 枠'+getComputedStyle(e).outlineWidth+' | '+\$('.num').textContent+' / '+\$('.msg').textContent"
if [ "$1" = --reduce ]; then H="await w(800);;=.1"; L="await w(5600);;=.1"; else H="=.8"; L="=5.4"; fi
sh pic.sh ふた key 1000 "touch();\$('.cv').focus();$G;;!Enter;;$H;;$G;;!Tab;;$G;;!Space;;=.1;;$G;;!Space;;=.3;;$G;;!Enter;;$H;;!Tab;;!Enter;;=.1;;$G;;$L;;$G;;!Enter;;=.4;;$G;;1" $1 2>&1 | grep -a -E '\||エラー|例外|枚|Error'

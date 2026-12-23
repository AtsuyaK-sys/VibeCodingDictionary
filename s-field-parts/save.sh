# sh save.sh "メッセージ"
sh /c/Myapp/_review/mx/s-field-parts/build.sh && cd /c/Myapp/VCD-mx-s-field && git add data/mx-s-field.js data/mx-s-field.css && git commit -qm "波・弦・信号の動き表現集：$1" && git auto push origin mx/s-field 2>&1 | tail -2

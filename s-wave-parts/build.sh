#!/bin/sh
# 部品をつないで見本のファイルにする
P=/c/Myapp/_review/mx/s-wave-parts; D=/c/Myapp/VCD-mx-s-wave/data
cat $P/00-head.js $P/[1-8]*.js $P/99-tail.js > $D/mx-s-wave.js; cat $P/style.css > $D/mx-s-wave.css; node --check $D/mx-s-wave.js && echo ok

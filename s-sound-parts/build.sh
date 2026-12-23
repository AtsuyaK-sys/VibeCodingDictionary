#!/bin/sh
P=/c/Myapp/_review/mx/s-sound-parts; D=/c/Myapp/VCD-mx-s-sound/data
cat $P/00-head.js $P/[1-9]0-*.js $P/99-tail.js > $D/mx-s-sound.js; cat $P/style.css > $D/mx-s-sound.css; node --check $D/mx-s-sound.js && echo ok

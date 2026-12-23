#!/bin/bash
# go.sh <名前の一部> <時刻> [幅] [ほか --cols 2 --zoom 2 --dark --reduce --do "2.0:js|3:js"]
cd /c/Myapp/VCD-mx-u-mark && node C:/Myapp/_review/mx/u-mark-parts/join.js && node --check data/mx-u-mark.js && node C:/Myapp/_review/mx/u-mark-parts/shot.js "$1" --t "$2" --w ${3:-1000} "${@:4}"

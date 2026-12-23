#!/bin/bash
# go.sh <名前の一部> <時刻> [幅] [ほか --cols 2 --zoom 2 --dark --reduce --do "2.0:js|3:js"]
cd /c/Myapp/VCD-mx-u-cut && node C:/Myapp/_review/mx/u-cut-parts/join.js && node --check data/mx-u-cut.js && node C:/Myapp/_review/mx/u-cut-parts/shot.js "$1" --t "$2" --w ${3:-1000} "${@:4}"

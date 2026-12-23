#!/bin/bash
# go.sh <名前の一部> <時刻> [幅] [ほか --cols 2 --zoom 2 --dark --reduce]
cd /c/Myapp/VCD-mx-u-layout && node C:/Myapp/_review/mx/u-layout-parts/join.js && node --check data/mx-u-layout.js && node C:/Myapp/_review/mx/u-layout-parts/shot.js "$1" --t "$2" --w ${3:-1000} "${@:4}"

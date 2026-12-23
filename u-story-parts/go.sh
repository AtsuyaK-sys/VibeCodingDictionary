#!/bin/bash
# go.sh <名前の一部> <時刻> [幅] [ほか --cols 2 --zoom 2 --dark --reduce]
cd /c/Myapp/VCD-mx-u-story && node C:/Myapp/_review/mx/u-story-parts/join.js && node --check data/mx-u-story.js && node C:/Myapp/_review/mx/u-story-parts/shot.js "$1" --t "$2" --w ${3:-1000} "${@:4}"

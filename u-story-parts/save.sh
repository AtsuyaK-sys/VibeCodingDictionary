#!/bin/bash
cd /c/Myapp/_review/mx/u-story-parts && node join.js && cd /c/Myapp/VCD-mx-u-story && node --check data/mx-u-story.js && git add data/mx-u-story.js data/mx-u-story.css && git commit -qm "画面の演出 表現集：$1" && git auto push origin mx/u-story 2>&1 | tail -2

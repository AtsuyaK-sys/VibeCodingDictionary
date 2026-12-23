#!/bin/bash
# 1件ずつ重さを測る（道具を途中で止めない）
cd /c/Myapp/VCD-mx-d-space; for n in "$@"; do node tools/sheet.js motion-3d.html space --only $n --perf 2>&1 | grep "ms\|✗\|問題"; done

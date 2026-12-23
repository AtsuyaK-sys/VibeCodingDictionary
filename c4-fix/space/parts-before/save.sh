#!/bin/bash
cd /c/Myapp/_review/mx/d-space-parts && node join.js && cd /c/Myapp/VCD-mx-d-space && git add data/mx-d-space.js data/mx-d-space.css && git commit -qm "3Dの動き表現集：$1" && git auto push origin mx/d-space 2>&1 | tail -2

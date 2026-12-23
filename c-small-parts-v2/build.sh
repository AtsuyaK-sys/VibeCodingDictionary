#!/bin/bash
cd /c/Myapp/_review/mx/c-small-parts && cat [0-9]*.js > /c/Myapp/VCD-mx-c-small/data/mx-c-small.js && node --check /c/Myapp/VCD-mx-c-small/data/mx-c-small.js && cp style.css /c/Myapp/VCD-mx-c-small/data/mx-c-small.css

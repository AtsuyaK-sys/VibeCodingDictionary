sh /c/Myapp/_review/mx/d-ui-parts/build.sh && cd /c/Myapp/VCD-mx-d-ui && git add data/mx-d-ui.js data/mx-d-ui.css && git commit -qm "3Dの動き表現集：$1" && git auto push -u origin mx/d-ui 2>&1 | tail -2

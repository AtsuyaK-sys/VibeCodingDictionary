cd /c/Myapp/VCD-mx-d-particle
for n in ${@:-雨の橋 粒のしま ドミノ 毛糸 つむじ風 花いかだ 玉のれん 糸の絵}; do L=$(powershell -NoProfile -Command "(Get-CimInstance Win32_Processor).LoadPercentage"); echo "負荷$L% $(node tools/sheet.js motion-3d.html particle --only $n --perf 2>&1 | grep ms)"; done

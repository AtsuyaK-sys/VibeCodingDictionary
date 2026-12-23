cd /c/Myapp/VCD-mx-d-form; for n in らせんの帯 本結び 裏返し 月の彫刻; do node tools/sheet.js motion-3d.html form --only "$n" --perf 2>&1 | grep -v "^写真" | cut -c1-200; done

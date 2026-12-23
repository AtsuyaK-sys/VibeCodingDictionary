cd /c/Myapp/VCD-mx-d-form; for n in 切り込みの板 地図がひらく らせんの帯 ねじれて縮む 本結び 球の裏返し 石の立方体 月の彫刻; do node tools/sheet.js motion-3d.html form --only "$n" --perf 2>&1 | grep -v "^写真" | cut -c1-200; done

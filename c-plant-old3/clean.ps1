# 自分のポート 9726 のブラウザだけを片付ける（ほかの担当の物にはさわらない）
Get-CimInstance Win32_Process -Filter "name='msedge.exe'" | Where-Object { $_.CommandLine -match 'remote-debugging-port=9726\b' -and $_.CommandLine -match 'vd-sheet-prof' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }

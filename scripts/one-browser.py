# 自作の撮影道具を、順番待ちの部品（tools/headless.js）を使う形に直す。  python one-browser.py ファイル…
import sys,re
for p in sys.argv[1:]:
    s=open(p,encoding='utf-8',newline='').read().replace('\r\n','\n')
    if 'headless.js' in s: print('済',p); continue
    a=s.index("const BR = process.env.VD_BROWSER"); s=s[:a]+s[s.index("const MIME = "):]
    a=s.index("// 残ったブラウザを片づける。"); b=re.search(r"^(let (cleanUp|PROF)\b.*\n)?\(async \(\) => \{",s[a:],re.M).start()+a; s=s[:a]+s[b:]
    s=re.sub(r"^const sleep = .*\n","const { open, sleep } = require('C:/Myapp/VCD-motion-3d/tools/headless.js');\n",s,flags=re.M)
    s=s.replace("  sweep();\n","",1)
    a=s.index("  const prof = fs.mkdtempSync"); b=s.index("  const { targetId } = await send('Target.createTarget'")
    lim='6'
    s=s[:a]+"""  let bad = 0; const logs = [], B = await open({ perf:flag('perf'), limitMin:"""+lim+""" }), send = B.send;
  const done = async (c) => { srv.close(); await B.close(); process.exit(c); };
  process.on('unhandledRejection', async (e) => { console.error(e); await done(1); });
  B.on((m, p) => { if (m === 'Runtime.exceptionThrown') logs.push('例外: ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\\n').slice(0, 3).join(' | ')); if (m === 'Runtime.consoleAPICalled' && /error/.test(p.type)) logs.push('console.error: ' + p.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 400)); });
"""+s[b:]
    s=re.sub(r"\(\)\.catch\((async )?\(?e\)? => \{ console\.error\(e\);.*process\.exit\(1\); \}\);","().catch(e => { console.error(e); process.exit(1); });",s)
    open(p,'w',encoding='utf-8',newline='\n').write(s); print('直した',p)

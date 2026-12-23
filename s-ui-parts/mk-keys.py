# sheet.js の「ブラウザを開いてページを出す」所だけを借りて、操作の確認の道具 keys.cjs を作る（片づけの処理は入れない）
import re, sys
s = open('C:/Myapp/VCD-mx-s-ui/tools/sheet.js', encoding='utf8').read()
body = open('C:/Myapp/_review/mx/s-ui-parts/tests-body.js', encoding='utf8').read()
s = s[:s.index('  const cells = [];')]
a = s.index('// 残ったブラウザを片づける'); b = s.index('(async () => {')
s = s[:a] + 'let br0 = null;\n' + s[b:]
s = s.replace('  sweep();\n', '')
s = s.replace("path.join(__dirname, '..')", "path.normalize('C:/Myapp/VCD-mx-s-ui')")
s = s.replace('os.tmpdir()', repr(sys.argv[1]))
s = re.sub(r'^  const done = .*$', '', s, flags=re.M)
s = s.replace('killProfiles([path.basename(prof)]);', '')
s = s.replace('  let bad = 0', '  br0 = br; let bad = 0', 1)
open('C:/Myapp/_review/mx/s-ui-parts/keys.cjs', 'w', encoding='utf8').write(s + body)
print('rmSync' in s, 'killProfiles' in s, 'sweep' in s)

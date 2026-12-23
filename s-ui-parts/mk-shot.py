# 操作した後の写真の道具 shot.cjs を作る：tests-body.js の始めと終わりを借りて、間に shot-mid.js を入れる
import subprocess, sys
D = 'C:/Myapp/_review/mx/s-ui-parts/'
t = open(D + 'tests-body.js', encoding='utf8').read().split('\n')
i = next(k for k, l in enumerate(t) if "if (on('thunder'))" in l)
j = next(k for k, l in enumerate(t) if 'if (logs.length)' in l)
mid = open(D + 'shot-mid.js', encoding='utf8').read()
open(D + 'shot-body.js', 'w', encoding='utf8').write('\n'.join(t[:i]) + '\n' + mid + '\n' + '\n'.join(t[j:]))
s = open(D + 'mk-keys.py', encoding='utf8').read().replace('tests-body.js', 'shot-body.js').replace('keys.cjs', 'shot.cjs')
exec(compile(s, 'mk-shot', 'exec'))

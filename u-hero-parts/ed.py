"""ed.py <ファイル> <直しの一覧.txt>：一覧は「<<<」古い文「===」新しい文「>>>」のくり返し"""
import sys,re
f,l=sys.argv[1:3]
s=open(f,encoding='utf8').read()
for a,b in re.findall(r'<<<\n(.*?)\n===\n(.*?)\n?>>>',open(l,encoding='utf8').read(),re.S):
    if s.count(a)!=1: print('NG',s.count(a),a[:70]); sys.exit(1)
    s=s.replace(a,b)
open(f,'w',encoding='utf8').write(s)

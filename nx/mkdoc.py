import io,subprocess,re,glob,os
R='.'; out=subprocess.run(['bash','/b/Myapp/_review/nx/count.sh'],capture_output=True).stdout.decode('utf-8')
rows=re.findall(r'^([a-z0-9-]+)：足した項目 (\d+)（動く見本 (\d+)・出典つき (\d+)）',out,re.M)
s=io.open('assets/dict.js',encoding='utf-8').read(); T=dict(re.findall(r"file:'([a-z0-9-]+)\.html'.*?title:'([^']+)'",s))
order=re.findall(r"file:'([a-z0-9-]+)\.html'",s); D={r[0]:r for r in rows}
order=[p for p in dict.fromkeys(order) if os.path.exists('data/nx-%s.js'%p)]
done=[p for p in order if p in D]; left=[p for p in order if p not in D]
doc=lambda p: '[候補](../expand/%s.md)'%p if os.path.exists('docs/expand/%s.md'%p) else 'まだ'
n=sum(int(D[p][1]) for p in done); L=['## 進み具合（2026年12月29日、作業を終えた時点）','',
 '- **試作：%d冊・%s項目**（動く見本 %d・出典つき %d）。辞典全体は%s項目。'%(len(done),format(n,','),sum(int(D[p][2]) for p in done),sum(int(D[p][3]) for p in done),'11,579'),
 '- `tools/check.js` は問題0件。足した項目だけの点検（`_review/nx/nx-check.js`）も0件。','- 公開（`main`）はしていない。','',
 '| 辞典 | 足した項目 | 動く見本 | 出典つき | 残りの候補 |','|---|--:|--:|--:|---|']
L+=['| %s | %s | %s | %s | %s |'%(T.get(p,p),D[p][1],D[p][2],D[p][3],doc(p)) for p in done]
L+=['','### まだ試作が無い%d冊'%len(left),'','| 辞典 | 候補の文書 |','|---|---|']+['| %s | %s |'%(T.get(p,p),doc(p)) for p in left]
tail=io.open('/b/Myapp/_review/nx/tail.md'.replace('/b/','B:/'),encoding='utf-8').read()
p='docs/design/expand-all.md'; d=io.open(p,encoding='utf-8',newline='').read(); d=d[:d.index('## 進み具合')]+'\n'.join(L)+'\n\n'+tail
io.open(p,'w',encoding='utf-8',newline='\n').write(d); print(len(done),n,len(left),left)

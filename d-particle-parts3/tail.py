import sys
f='99-tail.js'; s=open(f,encoding='utf8',newline='').read()
name,src,url,ver=sys.argv[1:5]
assert name not in s
i=s.rindex("\n});"); s=s[:i]+",\n  '%s': { source:[['%s', '%s']], checked:D, verify:'%s' }"%(name,src,url,ver)+s[i:]
open(f,'w',encoding='utf8',newline='').write(s)

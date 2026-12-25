import re
p='assets/covers.js'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
rep('d="M140 36v284l-100 56v-396z"','d="M140 36v284l-100 56v-324z"'); rep('cx="66" cy="196" r="15"','cx="66" cy="216" r="15"')
i=s.index("  sound:{"); j=s.index("\n",i)
s=s[:i]+"sound:{ t:['サウンド'], g:shu, i:shiro, a:'#c2321b', art:`<g fill=\"none\" stroke-width=\"26\"><circle cx=\"150\" cy=\"236\" r=\"200\" stroke=\"${karashi}\"/><circle cx=\"150\" cy=\"236\" r=\"156\" stroke=\"${momo}\"/></g><circle cx=\"150\" cy=\"236\" r=\"114\" fill=\"${sumi}\"/><circle cx=\"150\" cy=\"236\" r=\"76\" fill=\"${shiro}\"/><circle cx=\"150\" cy=\"236\" r=\"34\" fill=\"${sumi}\"/>` },".rjust(0)+s[j:]
s=s.replace("\nsound:{","\n  sound:{")
rep("[[300, sumi, '#0f1114'], [226, gunjo, sumi], [152, shiro, sora], [78, shu, enji]]","[[330, sumi, '#0f1114'], [262, gunjo, sumi], [194, shiro, sora], [126, shu, enji]]")
s=re.sub(r"M20 \$\{y\}l180 90 180-90v34l-180 90-180-90z","M24 ${y}l176 84 176-84v34l-176 84-176-84z",s); s=re.sub(r"M200 \$\{y - 90\}l180 90-180 90-180-90z","M200 ${y - 84}l176 84-176 84-176-84z",s)
rep('d="M120-10v420"','d="M120 64v360"'); rep('d="M120 60c0 70 110 40 110 110v60c0 70-110 40-110 110"','d="M120 70c0 66 110 40 110 106v64c0 70-110 40-110 110"'); rep('cx="120" cy="40" r="26"','cx="120" cy="60" r="28"')
rep('<path fill="${shiro}" d="M302 86h48v200h-48z"/><path fill="${sumi}" d="M260 286h150v76h-150z"/>','<path fill="${shiro}" d="M304 86h44v190h-44z"/><circle cx="326" cy="310" r="58" fill="${shiro}"/><path fill="${karashi}" d="M304 306h44v80h-44z"/>')
rep('<path fill="${seiji}" d="M240 330h180v90h-180z"/>','')
rep('M232 290h60v130l-30-24-30 24zM300 290h60v130l-30-24-30 24z','M234 290h56v130h-56zM302 290h56v130h-56z')
i=s.index("  video:{"); j=s.index("\n",i)
s=s[:i]+"video:{ t:['動画制作'], g:sumi, i:shiro, a:'#b8331d', art:`<path fill=\"${karashi}\" d=\"M150 316L420 20v330z\"/><path fill=\"${momo}\" d=\"M250 60h170v220h-170z\"/><circle cx=\"326\" cy=\"140\" r=\"36\" fill=\"${shu}\"/><path fill=\"${enji}\" d=\"M250 280v-56l62-36 52 32 56-28v88z\"/><circle cx=\"30\" cy=\"226\" r=\"44\" fill=\"${shu}\"/><circle cx=\"118\" cy=\"210\" r=\"44\" fill=\"${shu}\"/><circle cx=\"30\" cy=\"226\" r=\"16\" fill=\"${sumi}\"/><circle cx=\"118\" cy=\"210\" r=\"16\" fill=\"${sumi}\"/><path fill=\"${shiro}\" d=\"M-10 262h140v34h34v40h-34v34h-140zM30 370h44v40h-44z\"/>` },"+s[j:]
s=s.replace("\nvideo:{","\n  video:{")
rep("夜空にのぼる、公開のロケット…の代わりに、岸から出る船","岸から出る船"); rep("荷物を持ったまま動くクレーン…の代わりに、かみ合う2枚の歯車","かみ合う2枚の歯車")
open(p,'w',encoding='utf-8',newline='\n').write(s)
p='assets/dict.js'; s=open(p,encoding='utf-8').read()
rep("n + (ch.charCodeAt(0) < 256 ? .6 : 1)","n + (ch.charCodeAt(0) > 255 ? 1 : /[A-Z]/.test(ch) ? .72 : .58)")
open(p,'w',encoding='utf-8',newline='\n').write(s)
p='assets/learn.js'; s=open(p,encoding='utf-8').read()
rep("    if (cur.intro) body.append(H('p', { class:'learn-intro', html:cur.intro }));","    if (cur.intro) body.append(H('p', { class:'learn-intro', html:cur.intro }), ST.opt.grow ? null : H('p', { class:'learn-intro learn-now' }, '今は、完成した見た目で表示しています。段階ごとの変わり方は、上の「見た目を見比べる」で見られます。'));")
open(p,'w',encoding='utf-8',newline='\n').write(s)

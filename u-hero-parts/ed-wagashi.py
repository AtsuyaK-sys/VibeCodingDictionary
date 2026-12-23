f='C:/Myapp/_review/mx/u-hero-parts/50-wagashi.js'
s=open(f,encoding='utf8').read()
def r(a,b):
    global s
    assert s.count(a)>=1,(s.count(a),a[:50])
    s=s.replace(a,b)
r("""${'十六の<span>筋で、</span><br>菊になる。'}""","""十六の<span>筋で、</span><br>菊になる。""")
r("const TT = $('.h'), rest","const TT = $('.h'), H3 = $('h3'), NM = [['十六', '菊'], ['五つ', '梅'], ['八つ', '柚子']], title = () => { const [a, b] = NM[kind]; TT.innerHTML = `${a}の<span>筋で、</span><br>${b}になる。`; TT.classList.toggle('lg', b.length > 1); H3.textContent = `${a}の筋で、${b}になる。`; }, rest")
r("kind = +e.value; born","kind = +e.value; title(); born")
r("$$('input')[0].checked = true; }","$$('input')[0].checked = true; title(); }")
r("TT.style.opacity = 1; ","")
i=s.index("    S.reset = "); j=s.index("    const TT = "); k=s.index("\n",j)+1
s=s[:i]+s[j:k]+s[i:j]+s[k:]
open(f,'w',encoding='utf8').write(s)
f='C:/Myapp/_review/mx/u-hero-parts/50-wagashi.css'
s=open(f,encoding='utf8').read()
r("  .mx-u-hero-wagashi .nm{ left:14px","  .mx-u-hero-wagashi .lg{ font-size:35px; }\n  .mx-u-hero-wagashi .nm{ left:14px")
open(f,'w',encoding='utf8').write(s)

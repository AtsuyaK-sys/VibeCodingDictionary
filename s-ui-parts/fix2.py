p='tests-body.js'; s=open(p,encoding='utf8').read()
s=s.replace("js(pre(n) + code)","js(pre(n) + '{' + code + '}')").replace("await w(500); go(.1);","await w(500); bx.dispatchEvent(new Event('pointerdown',{bubbles:true})); go(.1);")
open(p,'w',encoding='utf8').write(s)
p='40-split.js'; s=open(p,encoding='utf8').read()
a="const gam = (n) => .1 + .004 * n * n +"; assert a in s
s=s.replace(a,"const gam = (n) => .1 + .004 * n * n + (n > 5 ? 2 : 0) +")
a="だけが残り、4秒たっても半分より大きくゆれている"; assert a in s
s=s.replace(a,a+"。6つ以上の細かい山は、指の太さで早く消える")
a="の速さで弱めます"; assert a in s
s=s.replace(a,"の速さで弱めます（6つ以上の細かい山には、さらに毎秒2を足します）")
open(p,'w',encoding='utf8').write(s)

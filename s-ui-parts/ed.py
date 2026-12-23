# 操作した後の写真の場面を、最後の仕上げ用に替える（1回だけ）
D = 'C:/Myapp/_review/mx/s-ui-parts/'
t = open(D + 'shot-mid.js', encoding='utf8').read()
i = t.index("  if (on('subs')){"); j = t.index("  if (on('hint'))")
t = t[:i] + r'''  if (on('chores')){ await run('chores', `$('.run').click(); go(.3); put($('input'),2); go(1)`); await shot('chores', 'chores-d2'); await run('chores', `put($('input'),13); go(1)`); await shot('chores', 'chores-d13'); }
  if (on('subs')){
    await open('subs'); await run('subs', `const [b,a]=$$('input'); put(b,20); put(a,30); go(.5)`); await shot('subs', 'subs-late');
    await run('subs', `const [b,a]=$$('input'); put(b,-60); put(a,-30); go(.5)`); await shot('subs', 'subs-early');
    await mouse('subs', '.fit', 1); await run('subs', `go(6)`); await shot('subs', 'subs-fit');
  }
  if (on('thunder')){
    await open('thunder'); await run('thunder', `window._d=window._d||Date.now; window._o=0; Date.now=()=>window._d()+window._o`);
    const one = async (sec, f) => { await mouse('thunder', '.go', 1); await run('thunder', `go(.8); window._o+=${sec * 1000}; go(.1)`); await mouse('thunder', '.go', 1); await run('thunder', `go(2)`); await shot('thunder', f); };
    await one(1, 'thunder-near'); await one(20.4, 'thunder-7km'); await one(3, 'thunder-1km');
    await mouse('thunder', '.go', 1); await run('thunder', `window._o+=31000; go(.5)`); await shot('thunder', 'thunder-lost');
  }
''' + t[j:]
open(D + 'shot-mid.js', 'w', encoding='utf8', newline='').write(t)
m = open(D + 'mont.py', encoding='utf8').read()
m = m.replace('c3-fix2/ui/', 'c3-fix2/ui/last/').replace("['chores','subs-1','subs-2','chart','thunder-far','thunder-lost']", "['chores','chores-d2','chores-d13','subs-late','subs-early','subs-fit','thunder-near','thunder-7km','thunder-1km','thunder-lost']").replace('cols=6', 'cols=5')
open(D + 'mont.py', 'w', encoding='utf8').write(m)

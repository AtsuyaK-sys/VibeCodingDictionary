// 仕事の画面：ミシンの当たり（320・360・1000）と、5けたの年
const { run } = require('../eval-xw5/exw5-lib.js');
const KEYS = ['ito', 'hari', 'osae', 'bobin', 'pedal', 'hontai'];
const DAYS = ['12027-05-25', '2027-05-10', '2027-05-11', '2029-05-11', '2029-05-12'];
run(async (P) => {
  for (const W of [320, 360, 1000]){
    await P.go('toiawase', W, 640);
    console.log(W, await P.ev("return $$('.misin .ate').map(a=>{const r=a.getBoundingClientRect(); return a.dataset.b+':'+r.width.toFixed(1)+'x'+r.height.toFixed(1)}).join(' ')"));
    for (const k of KEYS){
      const res = [], other = k === 'ito' ? 'hari' : 'ito';
      for (const [fx, fy] of [[.5, .5], [.06, .1], [.94, .9]]){
        await P.click("$('.bu input[value=\"" + other + "\"]').nextElementSibling", { wait:700 });
        await P.click("$('.misin .ate[data-b=\"" + k + "\"]')", { wait:900, fx, fy });
        res.push(await P.ev("return $('.bu input:checked').value"));
      }
      console.log('  ', k, res.join(' '), res.every((x) => x === k) ? '○' : '✗');
    }
    P.flush('misin');
  }
  for (const W of [320, 1000]){
    await P.go('kokyaku', W, 640);
    for (const v of DAYS){
      await P.ev("const t=$('textarea'); t.value='電話した'; t.dispatchEvent(new Event('input',{bubbles:true})); const d=$('input[type=date]'); d.value='" + v + "'; d.dispatchEvent(new Event('input',{bubbles:true})); d.dispatchEvent(new Event('change',{bubbles:true}));");
      const has = await P.ev("return $('input[type=date]').value");
      await P.click("$$('button').find(b=>b.textContent.includes('記録を足す'))", { wait:900 });
      console.log(W, v, '欄=' + has, await P.ev("return root.innerText.split('\\n').filter(s=>/すぎています|きょうです|2年より先|記録を足しました/.test(s)).join(' / ')"));
    }
    P.flush('kokyaku');
  }
});

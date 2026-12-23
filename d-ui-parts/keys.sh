# sh keys.sh 名前 [--reduce]：先頭の操作から、Tab と矢印・Space だけで最後の操作まで動かし、値と読み上げの言葉を出す
W="const e=document.activeElement,l=e.getAttribute('aria-label')||e.labels?.[0]?.textContent||e.textContent.split('\\n')[0];const f=getComputedStyle(e.nextElementSibling&&e.type==='radio'?e.nextElementSibling:e);return (box.contains(e)?'':'【外】')+l.trim().slice(0,26)+' | '+(e.getAttribute('aria-valuetext')||e.checked||'')+' | 枠 '+f.outlineWidth+' | '+\$('.num').textContent+' '+(\$('.msg')?.textContent||'').slice(0,40)"
F="touch();const c=box.querySelector('input:checked,input[type=range],button:not(.mx-play)');c.focus();$W"
A="!ArrowRight;;=1.5;;$W;;!Tab;;$W;;"
sh pic.sh "$1" key 1000 "$F;;$A$A$A$A$A;=2" $2 2>&1 | grep '|'

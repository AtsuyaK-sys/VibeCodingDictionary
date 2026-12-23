sh b.sh || exit 1
python - <<'P'
p='C:/Myapp/VCD-mx-c-weather/data/mx-c-weather.js'; s=open(p,encoding='utf8',newline='').read(); a=" : 0), 0));"; assert s.count(a)==1
open(p,'w',encoding='utf8',newline='').write(s.replace(a,a+" console.error('HIT', hits.length, T0, [9,9.5,10,11,12,13.2,15,18].map(t => t + ':' + spread(t).toFixed(2)).join(' '));"))
P
for w in 1000 320; do D=wip/ sh f.sh cloud weather 入道雲 $w 8.4,8.8,9.2,9.6,10,10.6,11.4,13.2,16; grep -h "HIT" ../c2-fix3/wip/cloud.log | head -1; done; sh b.sh

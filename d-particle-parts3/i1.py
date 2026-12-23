from ed import F
f=F('00-base.js'); R=f.R
R("GROW = nar ? .24 : .46","GROW = nar ? .42 : .74")
R("V0 = nar ? 1.5 : 1.75; fresh","V0 = nar ? .52 : .60; fresh")
R("K.rest -= d; left -= d; K.g.quaternion.premultiply(q1.setFromAxisAngle(cw, d * 1.35)); continue;","K.rest -= d; left -= d; K.g.quaternion.premultiply(q1.setFromAxisAngle(cw, d * K.tw)).premultiply(q1.setFromAxisAngle(aw, d * 1.1)); continue;")
R("if (K.b >= WR){ K.b = 0; K.rest = 1.5; }","if (K.b >= WR){ /* 束ごとに、向きも、糸のさわる場所も変える。だから輪の中心がそろわない */ K.b = 0; K.rest = .9 + r() * .8; K.tw = (r() < .5 ? -1 : 1) * (1.0 + r() * .5); }")
R("const WR = 9, offOf = (K) => clamp((K.b - 4) * RR * 1.6 / K.R, -.88, .88);","const WR = 3, offOf = (K) => clamp((K.b - 1) * RR * 1.75 / K.R, -.88, .88);")
R("rest:0, out:0 }; };","rest:0, tw:1.2, out:0 }; };")
R("半径は目の幅の約1.2倍から1.95倍（スマホ幅では1.15倍から1.75倍）まで太る。","3巻きごとに、玉の向きと糸のさわる場所を変えるので、輪の中心がそろわない。半径は目の幅の約0.85倍から1.95倍（スマホ幅では0.8倍から1.75倍）まで、約30秒（スマホ幅では約23秒）で太る。")
R("9巻きごとに玉の向きを変える。","3巻きごとに玉の向きと糸のさわる場所を大きく変え、輪が同心円（的のもよう）にならないようにする。")
f.save()
c=F('particle.css'); c.R(".mx-d-particle-cap.sh{ text-shadow:0 1px 3px rgba(0,0,0,.75), 0 0 14px rgba(0,0,0,.55); }",".mx-d-particle-cap.sh{ padding:5px 11px; background:rgba(34,22,14,.80); border-radius:3px; font-size:13px; }\n@media (max-width:640px){ .mx-d-particle-cap.sh{ padding:4px 9px; font-size:12px; } }"); c.save()

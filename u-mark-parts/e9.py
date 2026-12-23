from ed import ed
ed('20-hari.js',[("-V([.17, .17, .19, .25, .27], v) * R","-V([.17, .17, .19, .24, .23], v) * R")])
p='70-okojo.css'; s=open(p,encoding='utf8').read()
a=s.index(".mx-u-mark-okojo .bg{"); b=s.index(".mx-u-mark-okojo .lk{")
s=s[:a]+""".mx-u-mark-okojo .bg{ position:absolute; right:58px; top:38px; writing-mode:vertical-rl; font-size:38px; font-weight:500; line-height:1.6; letter-spacing:.05em; white-space:nowrap; }
.mx-u-mark-okojo .bg span{ display:block; }
.mx-u-mark-okojo .bg span + span{ padding-top:1.1em; }
.mx-u-mark-okojo .sb{ position:absolute; left:46px; top:392px; font-size:15px; font-weight:500; line-height:1.9; letter-spacing:.04em; white-space:nowrap; }
.mx-u-mark-okojo .sb span{ display:block; }
"""+s[b:]
s=s.replace("width:50px; height:62px;","width:50px; height:76px;").replace("width:36px; height:45px;","width:32px; height:48px;").replace("right:46px; top:60px; bottom:auto;","left:46px; right:auto; top:130px; bottom:auto;").replace("left:auto; left:46px","left:46px")
a=s.index("  .mx-u-mark-okojo .bg{ position"); b=s.index("  .mx-u-mark-okojo .lk{ left")
s=s[:a]+"""  .mx-u-mark-okojo .bg{ left:18px; right:auto; top:14px; writing-mode:horizontal-tb; font-size:min(24px, 7.1vw); line-height:1.5; letter-spacing:.03em; }
  .mx-u-mark-okojo .bg span + span{ padding:0; }
  .mx-u-mark-okojo .sb{ left:18px; top:90px; font-size:12.5px; line-height:1.6; letter-spacing:.02em; }
"""+s[b:]
s=s.replace("background:#e9eaeb; color","background:#e2e5e9; color")
open(p,'w',encoding='utf8',newline='\n').write(s)

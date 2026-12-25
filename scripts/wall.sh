#!/bin/bash
# 表紙を壁に並べて撮る：wall.sh <出力名> <列> <辞典 辞典 …>（無指定＝全部を22冊ずつ3枚）
W=B:/Myapp/VibeCodingDictionary/.claude/worktrees/${WT:-design}; O=B:/Myapp/_review/shots/wall; n=$1; c=${2:-6}; shift 2; k=$(printf "'%s'," "$@")
bash /b/Myapp/_review/mx/scripts/u.sh page $W index.html --name $n- --w 1320 --full 1700 --wait 300 --out $O --act "const ks=[$k]; const all=ks.length&&ks[0]?ks:VD.DICTS.map(d=>d.file.replace('.html','')); document.body.innerHTML='<div id=ww style=\"display:grid;grid-template-columns:repeat($c,1fr);gap:20px;padding:20px\"></div>'; all.slice(${A:-0},${B:-99}).forEach(k=>ww.append(VD.cover(k)));"

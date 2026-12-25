#!/bin/bash
# 本番のページが、手元の公開した中身と同じかを、全ページ・全ファイルで比べる：live.sh <作業フォルダ> <コミット>
U=https://atsuyak-sys.github.io/VibeCodingDictionary; cd "$1" || exit 1; C=$2; T=B:/Myapp/_review/tmp/live; mkdir -p $T
for i in $(seq 1 40); do
  curl -s -H 'Cache-Control: no-cache' "$U/assets/dict.js?t=$i" -o $T/dict.js
  git show $C:assets/dict.js > $T/dict-want.js
  if cmp -s $T/dict.js $T/dict-want.js; then echo "反映された（$i 回目） $(date +%H:%M:%S)"; break; fi
  sleep 10
done
ok=0; ng=0
for f in $(git ls-tree -r --name-only $C | grep -E '^[^/]+\.(html|xml|txt|webmanifest)$|^(assets|data)/'); do
  curl -s -w '%{http_code}' "$U/$f" -o $T/one > $T/code; git show "$C:$f" > $T/want
  if [ "$(cat $T/code)" = 200 ] && cmp -s $T/one $T/want; then ok=$((ok+1)); else ng=$((ng+1)); echo "✗ $f $(cat $T/code)"; fi
done
echo "同じ $ok ファイル、ちがう・無い $ng ファイル"

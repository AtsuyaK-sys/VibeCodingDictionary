#!/bin/bash
# take.sh <枝の印> <件名>：use-<印> の枝と書きかけを、今いる作業フォルダへ取り込む（use-<印> は読むだけ）
set -e
k=$1; git merge --no-ff -m "$2" mx/use-$k 2>&1 | tail -1
git -C ../use-$k diff --binary > "$TEMP/u$k.patch"
[ -s "$TEMP/u$k.patch" ] && git apply --check "$TEMP/u$k.patch" && git apply "$TEMP/u$k.patch"
git -C ../use-$k status --short
for f in $(git -C ../use-$k diff --name-only new/practical-ui); do cmp $f ../use-$k/$f && echo "同じ $f"; done
git log -1 --format='%h %ae %ce %s'

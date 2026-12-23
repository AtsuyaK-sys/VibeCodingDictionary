#!/bin/bash
# mg.sh <ブランチ> "<件名>"  … サイクル5の統合用フォルダに取り込んで push
cd /c/Myapp/VCD-motion-design || exit 1
echo "coauthor: $(git log HEAD..$1 --format=%B | grep -ci co-authored)  files: $(git diff --name-only HEAD...$1 | tr '\n' ' ')"
git merge --no-ff -q "$1" -m "$2" || exit 1
for f in data/mx-u-*.js data/mx-facets.js; do node --check $f || exit 1; done
git auto push origin HEAD:new/motion-design 2>&1 | grep -v "^remote:" | tail -1

#!/bin/bash
# 作業メモと道具（写真は除く）を、Git の work/motion-notes に保存する。  bash save-notes.sh "<件名の続き>"
set -e; R=/c/Myapp/VibeCodingDictionary; cd /c/Myapp/_review/mx
export GIT_DIR=$(git -C $R rev-parse --path-format=absolute --git-common-dir) GIT_WORK_TREE=$(pwd -W) GIT_INDEX_FILE=$TEMP/vd-notes.index
rm -f "$GIT_INDEX_FILE"
if grep -rlE "$USERNAME|[A-Za-z0-9._-]+@(gmail|yahoo|outlook)|ghp_[A-Za-z0-9]{8}|AIza[A-Za-z0-9_-]{8}" --exclude='*.jpg' --exclude='*.png' . ; then echo "↑ 名前やメールなどが入っているので、保存しませんでした"; exit 1; fi
find . -type f ! -name '*.jpg' ! -name '*.jpeg' ! -name '*.png' ! -name '*.log' -print0 | git add -f --pathspec-from-file=- --pathspec-file-nul 2>/dev/null
P=$(git rev-parse -q --verify refs/heads/work/motion-notes || true); T=$(git write-tree)
if [ -n "$P" ] && [ "$(git rev-parse $P^{tree})" = "$T" ]; then echo "変わりなし"; else C=$(git commit-tree $T ${P:+-p $P} -m "作業メモ：$1"); git update-ref refs/heads/work/motion-notes $C; fi
unset GIT_WORK_TREE GIT_INDEX_FILE; rm -f "$TEMP/vd-notes.index"; git auto push origin work/motion-notes 2>&1 | grep -v '^remote' | tail -1

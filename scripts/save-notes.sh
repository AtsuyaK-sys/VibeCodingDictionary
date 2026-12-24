#!/bin/bash
# 作業メモと道具（写真は除く）を、Git の work/motion-notes に保存する。  bash save-notes.sh "<件名の続き>"
# 置き場所はどこでもよい（<親>/_review/mx と <親>/VibeCodingDictionary が並んでいること。違う時は VCD=辞典のフォルダ を付ける）
set -e; HERE=$(cd "$(dirname "$0")/.." && pwd); R=${VCD:-$HERE/../../VibeCodingDictionary}; cd "$HERE"; B=work/motion-notes
# もう1台のPCで先に保存した物を、上書きしない
git -C "$R" auto fetch -q origin $B 2>/dev/null; O=$(git -C "$R" rev-parse -q --verify refs/remotes/origin/$B || true); P=$(git -C "$R" rev-parse -q --verify refs/heads/$B || true)
if [ -n "$O" ] && { [ -z "$P" ] || ! git -C "$R" merge-base --is-ancestor $O $P; }; then echo "↑ 別のPCで保存した新しいメモがあります。docs/HANDOFF.md の「作業メモを取り出す」をしてから、もう一度保存してください"; exit 1; fi
export GIT_DIR=$(git -C "$R" rev-parse --path-format=absolute --git-common-dir) GIT_WORK_TREE=$(pwd -W) GIT_INDEX_FILE=$TEMP/vd-notes.index
rm -f "$GIT_INDEX_FILE"
if grep -rlE "$USERNAME|[A-Za-z0-9._-]+@(gmail|yahoo|outlook)|ghp_[A-Za-z0-9]{8}|AIza[A-Za-z0-9_-]{8}" --exclude='*.jpg' --exclude='*.png' . ; then echo "↑ 名前やメールなどが入っているので、保存しませんでした"; exit 1; fi
find . -type f ! -name '*.jpg' ! -name '*.jpeg' ! -name '*.png' ! -name '*.log' -print0 | git add -f --pathspec-from-file=- --pathspec-file-nul 2>/dev/null
T=$(git write-tree)
if [ -n "$P" ] && [ "$(git rev-parse $P^{tree})" = "$T" ]; then echo "変わりなし"; C=$P; else C=$(git commit-tree $T ${P:+-p $P} -m "作業メモ：$1"); fi
git update-ref refs/heads/$B $C
unset GIT_WORK_TREE GIT_INDEX_FILE; rm -f "$TEMP/vd-notes.index"; git auto push origin $B 2>&1 | grep -v '^remote' | tail -1

#!/bin/bash
# 決めたファイルだけを、点検してからコミットして送る。 bash B:/Myapp/_review/nx/save.sh "短い辞典名：変えた内容" data/nx-python.js docs/expand/python.md …
cd /b/Myapp/VibeCodingDictionary/.claude/worktrees/git-repository-check-375f85 || exit 1; M=$1; shift; [ $# -gt 0 ] || { echo "ファイルを書いてください"; exit 1; }
case "$M" in *：*) ;; *) echo "件名は「短い辞典名：変えた内容」"; exit 1;; esac
for f in "$@"; do [ -f "$f" ] || { echo "無い：$f"; exit 1; }; sed -i 's/\r$//' "$f"; case "$f" in *.js) node --check "$f" || exit 1;; esac
  if grep -nE "$USERNAME"'|B:[\\/]+Myapp|C:[\\/]+Users[\\/]+[A-Za-z]|[A-Za-z0-9._%+-]+@(gmail|yahoo|outlook|icloud)|sk-[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,}' "$f"; then echo "↑ 個人情報やキーの形があるので、保存しませんでした"; exit 1; fi; done
L=/b/Myapp/_review/nx/save.lock; for i in $(seq 1 90); do mkdir $L 2>/dev/null && break; [ $i = 90 ] && { echo "順番待ちが長すぎます。少し待ってもう一度"; exit 1; }; sleep 1; done; trap 'rmdir $L' EXIT
[ "$(git branch --show-current)" = new/expand ] || { echo "枝が new/expand ではありません"; exit 1; }
git add -- "$@" 2>/dev/null; git commit -q -m "$M" -- "$@" 2>&1 | tail -2; git log -1 --format='%h %s'; git push -q origin new/expand 2>&1 | grep -v '^remote' | tail -1; cat /b/Myapp/_review/nx/clock.txt 2>/dev/null; true

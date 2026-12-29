#!/bin/bash
# 書きかけでも失わないように、動く状態のファイルだけを10分おきに保存する。 bash autosave.sh <回数>
cd /b/Myapp/VibeCodingDictionary/.claude/worktrees/git-repository-check-375f85 || exit 1
for i in $(seq 1 ${1:-1}); do F=()
  for f in $(git status --short -uall -- data docs/expand | cut -c4-); do [ -f "$f" ] || continue; sed -i 's/\r$//' "$f"
    case "$f" in *.js) node --check "$f" 2>/dev/null || { echo "書きかけなので今回は見送り：$f"; continue; };; esac
    grep -qE "$USERNAME"'|B:[\\/]+Myapp|C:[\\/]+Users[\\/]+[A-Za-z]|[A-Za-z0-9._%+-]+@(gmail|yahoo|outlook|icloud)|sk-[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,}' "$f" && { echo "個人情報の形があるので見送り：$f"; continue; }; F+=("$f"); done
  if [ ${#F[@]} -gt 0 ]; then bash /b/Myapp/_review/nx/save.sh "共通：拡充の試作の一時保存（$(date +%H時%M分)）" "${F[@]}" | head -2; fi
  [ $i -lt ${1:-1} ] && sleep 600; done

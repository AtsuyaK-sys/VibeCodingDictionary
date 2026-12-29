#!/bin/bash
cd /b/Myapp/VibeCodingDictionary/.claude/worktrees/git-repository-check-375f85; node B:/Myapp/_review/nx/nx-check.js $(ls data/nx-*.js | sed 's#data/nx-##;s#\.js##' | grep -v '^core$') 2>/dev/null | grep "足した項目 [1-9]\|^合計\|^時計"

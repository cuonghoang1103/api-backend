#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ -z "$(git -C team status --porcelain)" ] || fail "Trong team còn thay đổi chưa commit" "There are changes in team that are not committed"
ra=$(bash checkout.sh 2>&1) || fail "Bản lấy về kiểu Windows vẫn hỏng: $(printf '%s' "$ra" | tail -1 | tr -d '\r')" "The Windows checkout still fails"
[ "$ra" = 'labels printed: 12' ] || fail "Script in ra: $ra" "The script prints: $ra"
cr=$(printf '\r')
grep -q "$cr" laptop-win/README.txt || fail "README.txt phải vẫn theo kiểu Windows, luật chỉ dành cho script" "README.txt must still have Windows line ends, the rule is for scripts only"
[ "$(git -C team log --oneline | wc -l | tr -d ' ')" -ge 2 ] || fail "Luật mới phải nằm trong một commit" "The new rule must be in a commit"
echo "fresh Windows checkout: $ra"
git -C team show --stat --format=%s HEAD | head -1
echo ĐẠT

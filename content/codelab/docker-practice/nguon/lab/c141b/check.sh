#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ -f tools.sh ] || fail "Không thấy tools.sh" "tools.sh is missing"
source ./tools.sh
ra=$(node22 card.js "An Nhien" "Bao Long" 2>/dev/null)
[ "$(printf '%s\n' "$ra" | head -1)" = '2 cards' ] || fail "Hai cái tên phải ra hai tấm thiệp: $(printf '%s' "$ra" | head -1)" "Two names must give two cards: $(printf '%s' "$ra" | head -1)"
[ "$(printf '12\n30\n' | node22 sum.js 2>/dev/null)" = 'total 42' ] || fail "Dữ liệu qua dấu | chưa tới được Node" "Input through the pipe does not reach Node"
printf '\n' | node22 sum.js >/dev/null 2>&1; ma=$?
[ "$ma" = 3 ] || fail "sum.js thoát mã 3 mà node22 trả về $ma" "sum.js ends with code 3, node22 returns $ma"
printf '%s\n' "$ra"
echo "pipe: total 42, exit code passed on: $ma"
echo ĐẠT

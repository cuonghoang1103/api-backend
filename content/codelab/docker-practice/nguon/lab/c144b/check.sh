#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
ra=$(docker compose run --rm -T app 2>/dev/null) || fail "Ứng dụng báo: $ra" "The app says: $ra"
[ "$ra" = 'Hello from mini-1b' ] || fail "Mặc định phải hỏi mini-1b, đang ra: $ra" "By default it must ask mini-1b, it says: $ra"
ra2=$(docker compose run --rm -T -e LLM_URL=http://large:11434/v1 -e LLM_MODEL=large-8b app 2>/dev/null)
[ "$ra2" = 'Hello from large-8b' ] || fail "Đổi LLM_URL và LLM_MODEL mà ứng dụng vẫn báo: $ra2" "With another LLM_URL and LLM_MODEL the app says: $ra2"
ra3=$(docker compose run --rm -T -e LLM_URL= app 2>&1); [ $? != 0 ] || fail "Thiếu LLM_URL mà ứng dụng không báo lỗi" "Without LLM_URL the app must stop with an error"
echo "$ra"; echo "$ra2"
echo ĐẠT

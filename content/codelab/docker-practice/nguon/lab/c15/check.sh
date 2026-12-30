#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
[ -s answer.txt ] || fail "Chưa có answer.txt trong thư mục này" "answer.txt is not in this folder"
ten=$(tr -d '[:space:]' < answer.txt); ten=${ten#/}
pid=$(xem "$ten" '{{.State.Pid}}') || fail "Không có container nào tên '$ten'" "There is no container called '$ten'"
[ "$pid" = "$(tr -d '[:space:]' < alert.txt)" ] || fail "Tiến trình chính của $ten có PID $pid, khác PID trong alert.txt" "The main process of $ten has PID $pid, not the one in alert.txt"
echo "$ten: PID $pid"
echo ĐẠT

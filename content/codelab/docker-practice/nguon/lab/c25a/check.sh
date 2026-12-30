#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
ten=dkp-c25a-report
cs=$(xem $ten '{{.HostConfig.RestartPolicy.Name}}') || fail "Mất container $ten rồi. Đề yêu cầu giữ lại" "$ten is gone, but the task asks you to keep it"
[ "$cs" = no ] || fail "Chính sách vẫn là $cs" "The policy is still $cs"
[ "$(xem $ten '{{.State.Status}}')" = exited ] || fail "$ten chưa dừng hẳn" "$ten has not stopped"
grep -q CONFIG_URL failure.log 2>/dev/null || fail "failure.log chưa có dòng lỗi" "failure.log does not contain the error"
echo "restart=$cs status=exited, failure.log: $(sort -u failure.log)"
echo ĐẠT

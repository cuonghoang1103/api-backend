#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
that=$(xem dkp-c92b-worker-1 '{{.HostConfig.Memory}} {{.HostConfig.NanoCpus}} {{.HostConfig.RestartPolicy.Name}}') || fail "Không thấy container dkp-c92b-worker-1" "The container dkp-c92b-worker-1 is missing"
case $that in "67108864 "*) ;; *) fail "RAM chưa phải 64M. Docker đang ghi: $that" "Memory is not 64M. Docker has: $that" ;; esac
case $that in *" 500000000 "*) ;; *) fail "CPU chưa phải nửa nhân. Docker đang ghi: $that" "CPU is not half a core. Docker has: $that" ;; esac
case $that in *" unless-stopped") ;; *) fail "Chính sách bật lại chưa đúng: $that" "The restart policy is not right: $that" ;; esac
[ "$(xem dkp-c92b-worker-1 '{{.State.Status}}')" = running ] || fail "Dịch vụ worker chưa chạy" "The service worker is not running"
[ "$(cat limits.txt 2>/dev/null)" = "$that" ] || fail "limits.txt chưa có hoặc khác với Docker: $that" "limits.txt is missing or differs from Docker: $that"
echo "$that"
echo ĐẠT

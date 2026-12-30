#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
[ -f compose.prod.yaml ] || fail "Không thấy compose.prod.yaml trong thư mục này" "There is no compose.prod.yaml in this folder"
grep -q 'DEBUG_TOKEN: open-sesame' compose.yaml || fail "compose.yaml phải giữ nguyên" "Keep compose.yaml as it was"
that=$(xem dkp-c95b-api-1 '{{len .Mounts}} {{.HostConfig.Memory}} {{.HostConfig.RestartPolicy.Name}}') || fail "Dịch vụ api chưa chạy" "The service api is not running"
[ "$that" = '0 67108864 unless-stopped' ] || fail "Số phép gắn, RAM, chính sách bật lại đang là: $that" "Mounts, memory and restart policy are: $that"
bien=$(docker exec dkp-c95b-api-1 env) || fail "api không chạy" "The api is not running"
case $bien in *DEBUG_TOKEN*) fail "DEBUG_TOKEN vẫn còn trong container" "DEBUG_TOKEN is still in the container" ;; esac
case $bien in *LOG_LEVEL=info*) ;; *) fail "LOG_LEVEL=info bị mất" "LOG_LEVEL=info is gone" ;; esac
echo "$that · LOG_LEVEL=info"
echo ĐẠT

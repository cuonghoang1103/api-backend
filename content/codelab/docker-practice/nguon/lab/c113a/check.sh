#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect dkp-c113a-new --format "$1" 2>/dev/null; }
[ -n "$(xem '{{.Id}}')" ] || fail "Chưa có container dkp-c113a-new" "There is no container dkp-c113a-new yet"
co=$(xem '{{.HostConfig.LogConfig.Type}} {{index .HostConfig.LogConfig.Config "max-size"}} {{index .HostConfig.LogConfig.Config "max-file"}}')
[ "$co" = 'json-file 1m 2' ] || fail "Cấu hình log đang là: $co" "The log settings are: $co"
dau=$(docker logs dkp-c113a-new 2>/dev/null | head -1 | cut -d ' ' -f 1) cuoi=$(docker logs dkp-c113a-new 2>/dev/null | tail -1 | cut -d ' ' -f 1)
[ "$cuoi" = 30000 ] || fail "Dòng cuối là ${cuoi:-không có}, bộ quét chưa in hết" "The last line is ${cuoi:-missing}, the scanner has not finished"
[ "$dau" != 00001 ] || fail "Log chưa xoay vòng, dòng đầu vẫn còn" "The log has not rotated, the first line is still there"
printf 'old  lines %s to 30000\nnew  lines %s to %s\n' "$(docker logs dkp-c113a-old | head -1 | cut -d ' ' -f 1)" "$dau" "$cuoi"
echo ĐẠT

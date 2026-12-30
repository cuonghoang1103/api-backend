#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
docker inspect dkp-c113a-writer -f '{{.HostConfig.LogConfig.Type}} {{index .HostConfig.LogConfig.Config "max-size"}} {{index .HostConfig.LogConfig.Config "max-file"}}' | grep -x 'json-file 1m 2' || fail "Sai driver hoặc giới hạn" "Wrong driver or limits"
docker logs dkp-c113a-writer | tail -1 | grep -q '^30000 ' || fail "Thiếu dòng cuối" "Missing last line"
if docker logs dkp-c113a-writer | grep -q '^00001 '; then fail "Chưa xoay log" "No rotation"; fi
echo ĐẠT

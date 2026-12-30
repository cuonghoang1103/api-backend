#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

grep -Fq '$$ZONE' compose.yaml || fail 'Giữ biến cho shell trong container / Keep variable for inner shell'
[ "$(docker logs dkp-c94a-job-1)" = west ] && [ "$(cat zone.txt)" = west ] || fail 'Kiểm tra zone.txt / Check zone.txt'
echo ĐẠT

#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- '# check=error=true' Dockerfile || fail 'Bật chặn lỗi' 'Enable strict checks'
grep -Fxq -- 'FROM alpine:3.20 AS base' Dockerfile || fail 'Kiểm AS' 'Check AS'
grep -Fxq -- 'ENV APP_ENV=production' Dockerfile || fail 'Dùng dấu bằng' 'Use equals'
grep -Fxq -- 'RUN --mount=type=secret,id=token,env=TOKEN,required=true test -n "$TOKEN"' Dockerfile || fail 'Giữ secret mount' 'Preserve secret mount'
echo ĐẠT

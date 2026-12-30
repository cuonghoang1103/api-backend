#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
bat() { docker compose up -d --wait >/dev/null 2>&1 || fail "docker compose up không lên được" "docker compose up does not come up"; }
bat; docker compose down >/dev/null 2>&1; bat
log=$(docker compose logs --no-log-prefix model)
case $log in *downloading*) fail "Tạo lại container là mô hình bị tải lại" "A new container downloads the model again" ;; *'found mini-1b on disk'*) ;; *) fail "Log lạ: $log" "Unexpected log: $log" ;; esac
[ "$(docker inspect dkp-c144a-model-1 -f '{{range .Mounts}}{{if eq .Destination "/models"}}{{.Name}}{{end}}{{end}}')" = dkp-c144a_models ] || fail "/models phải nằm trong volume tên models" "/models must be in the volume called models"
[ "$(docker port dkp-c144a-model-1 11434 | sort -u)" = 127.0.0.1:28144 ] || fail "API chỉ được mở cho máy bạn, ở cổng 28144" "The API may only be open to your machine, at port 28144"
printf '%s\n' "$log"
echo ĐẠT

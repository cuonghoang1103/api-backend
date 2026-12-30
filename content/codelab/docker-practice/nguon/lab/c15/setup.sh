#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần / The image this lab needs
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
# 2. Hai container giống hệt nhau, và một cảnh báo / Two look-alikes and one alert
docker run -d --name dkp-c15-mail --label dkp.lab=c15 alpine:3.20 sleep 1d
docker run -d --name dkp-c15-sync --label dkp.lab=c15 alpine:3.20 sleep 1d
docker container inspect dkp-c15-sync --format '{{.State.Pid}}' > alert.txt
echo "alert: high CPU, PID $(cat alert.txt)"

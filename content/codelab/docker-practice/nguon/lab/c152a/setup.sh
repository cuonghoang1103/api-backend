#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c152a)$(docker network ls -q --filter name=dkp-c152a)$(docker volume ls -q --filter name=dkp-c152a)$(docker images -q --filter 'reference=dkp-c152a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c152a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c152a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Bốn container do bốn người bật / Four containers started by four people
docker run -d --name dkp-c152a-shop --label dkp.lab=c152a alpine:3.20 sleep 3600 >/dev/null
docker run -d --name dkp-c152a-mail --label dkp.lab=c152a -u 1000:1000 --cap-drop ALL alpine:3.20 sleep 3600 >/dev/null
docker run -d --name dkp-c152a-tool --label dkp.lab=c152a --security-opt seccomp=unconfined alpine:3.20 sleep 3600 >/dev/null
docker run -d --name dkp-c152a-cron --label dkp.lab=c152a --cap-drop ALL --read-only alpine:3.20 sleep 3600 >/dev/null
printf 'name uid seccomp caps\n' > audit.txt
docker ps --filter name=dkp-c152a --format '{{.Names}}'

#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c81b)$(docker volume ls -q --filter name=dkp-c81b)$(docker network ls -q --filter name=dkp-c81b)" ]; then
  echo "Đã có thứ mang tên dkp-c81b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c81b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Mạng thường, app đang chạy trong đó / A normal network with the running app
docker network create --label dkp.lab=c81b dkp-c81b-web
docker run -d --name dkp-c81b-app --label dkp.lab=c81b --network dkp-c81b-web alpine:3.20 sleep 1d

#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c83a)$(docker volume ls -q --filter name=dkp-c83a)$(docker network ls -q --filter name=dkp-c83a)" ]; then
  echo "Đã có thứ mang tên dkp-c83a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c83a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Bản 1 của api, có thêm tên api trên mạng / Version 1, with the extra name api on the network
docker network create --label dkp.lab=c83a dkp-c83a-net
docker run -d --name dkp-c83a-v1 --label dkp.lab=c83a --network dkp-c83a-net --network-alias api alpine:3.20 nc -lk -p 4000 -e echo version 1
docker run -d --name dkp-c83a-app --label dkp.lab=c83a --network dkp-c83a-net alpine:3.20 sleep 1d

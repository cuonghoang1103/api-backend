#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=nginx:1.27-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c84b)$(docker volume ls -q --filter name=dkp-c84b)$(docker network ls -q --filter name=dkp-c84b)" ]; then
  echo "Đã có thứ mang tên dkp-c84b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c84b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. api mở cổng 28242 cho máy bạn, app gọi api bằng localhost
#    The api is published on 28242, the app calls it through localhost
docker network create --label dkp.lab=c84b dkp-c84b-net
docker run -d --name dkp-c84b-api --label dkp.lab=c84b --network dkp-c84b-net -p 127.0.0.1:28242:80 nginx:1.27-alpine
docker run -d --name dkp-c84b-app --label dkp.lab=c84b --network dkp-c84b-net -e API_URL=http://localhost:28242 nginx:1.27-alpine sleep 1d

#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=nginx:1.27-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c85a)$(docker volume ls -q --filter name=dkp-c85a)$(docker network ls -q --filter name=dkp-c85a)" ]; then
  echo "Đã có thứ mang tên dkp-c85a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c85a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. app và api nằm ở hai mạng / The app and the api are in two networks
docker network create --label dkp.lab=c85a dkp-c85a-shop
docker network create --label dkp.lab=c85a dkp-c85a-old
docker run -d --name dkp-c85a-api --label dkp.lab=c85a --network dkp-c85a-old nginx:1.27-alpine \
  sh -c 'echo "server { listen 8090; location / { return 200 ready; } }" > /etc/nginx/conf.d/default.conf && exec nginx -g "daemon off;"'
docker run -d --name dkp-c85a-app --label dkp.lab=c85a --network dkp-c85a-shop nginx:1.27-alpine sleep 1d
# 3. Địa chỉ mà app đang gọi / The address the app calls
echo http://dkp-c85a-api:8080 > url.txt

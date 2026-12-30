#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=nginx:1.27-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c85b)$(docker volume ls -q --filter name=dkp-c85b)$(docker network ls -q --filter name=dkp-c85b)" ]; then
  echo "Đã có thứ mang tên dkp-c85b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c85b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. api đọc cấu hình từ api.conf / The api reads its settings from api.conf
docker network create --label dkp.lab=c85b dkp-c85b-net
cat > api.conf <<'CONF'
server {
  listen 127.0.0.1:8090;
  location / {
    return 200 "ready\n";
  }
}
CONF
docker run -d --name dkp-c85b-api --label dkp.lab=c85b --network dkp-c85b-net -p 127.0.0.1:28252:8090 \
  -v "$PWD/api.conf:/etc/nginx/conf.d/default.conf:ro" nginx:1.27-alpine
docker run -d --name dkp-c85b-app --label dkp.lab=c85b --network dkp-c85b-net nginx:1.27-alpine sleep 1d

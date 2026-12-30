#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=nginx:1.27-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c83b)$(docker volume ls -q --filter name=dkp-c83b)$(docker network ls -q --filter name=dkp-c83b)" ]; then
  echo "Đã có thứ mang tên dkp-c83b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c83b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Hai mạng: web cho bên ngoài, inner cho bên trong / Two networks, web outside and inner inside
docker network create --label dkp.lab=c83b dkp-c83b-web
docker network create --label dkp.lab=c83b dkp-c83b-inner
# 3. api chỉ ở mạng trong, proxy mới chỉ ở mạng ngoài / The api is inside, the proxy only outside so far
docker run -d --name dkp-c83b-api --label dkp.lab=c83b --network dkp-c83b-inner nginx:1.27-alpine
cat > proxy.conf <<'CONF'
server {
  listen 80;
  location / {
    proxy_pass http://127.0.0.1:8080;
  }
}
CONF
docker run -d --name dkp-c83b-proxy --label dkp.lab=c83b --network dkp-c83b-web -p 127.0.0.1:28232:80 \
  -v "$PWD/proxy.conf:/etc/nginx/conf.d/default.conf:ro" nginx:1.27-alpine

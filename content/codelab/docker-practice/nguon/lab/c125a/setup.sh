#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in node:22-alpine nginx:1.27-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c125a)$(docker network ls -q --filter name=dkp-c125a)$(docker images -q --filter 'reference=dkp-c125a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c125a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c125a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Hai bản của ứng dụng, một nginx đứng trước / Two releases of the app, with nginx in front
mkdir -p app conf
cat > app/server.js <<'TXT'
const release = process.env.RELEASE
require('http').createServer((req, res) => {
  console.log(req.method + ' ' + req.url)
  if (req.url === '/health') return res.end(release + '\n')
  res.statusCode = req.url === '/report' && release === 'v2' ? 401 : 404
  res.end()
}).listen(3000)
TXT
cat > app/Dockerfile <<'DOCKER'
FROM node:22-alpine
COPY server.js /server.js
ARG RELEASE
ENV RELEASE=$RELEASE
USER node
CMD ["node", "/server.js"]
DOCKER
docker build --label dkp.lab=c125a -q --build-arg RELEASE=v1 -t dkp-c125a:v1 app
docker build --label dkp.lab=c125a -q --build-arg RELEASE=v2 -t dkp-c125a:v2 app
cat > conf/site.conf <<'TXT'
server {
  listen 80;
  location / { proxy_pass http://api:3000; }
}
TXT
cat > compose.yaml <<'YAML'
name: dkp-c125a

services:
  api:
    image: dkp-c125a:v1
    labels: [dkp.lab=c125a]

  nginx:
    image: nginx:1.27-alpine
    labels: [dkp.lab=c125a]
    ports: ["127.0.0.1:28125:80"]
    volumes: ["./conf:/etc/nginx/conf.d:ro"]
    depends_on: [api]

networks:
  default:
    labels: [dkp.lab=c125a]
YAML
echo 'Release v2 is live since 18:00. New page: /report, for signed-in staff only.' > release.txt
docker compose up -d
for i in {1..20}; do curl -fsS http://127.0.0.1:28125/health >/dev/null 2>&1 && break; sleep 1; done

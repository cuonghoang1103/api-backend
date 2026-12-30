#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=node:22-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c114a)$(docker network ls -q --filter name=dkp-c114a)$(docker images -q --filter 'reference=dkp-c114a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c114a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c114a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Bản good chạy tốt, bản bad trả lỗi 500 / The release good works, the release bad answers 500
mkdir -p app
cat > app/server.js <<'TXT'
require('http').createServer((req, res) => {
  if (process.env.RELEASE === 'bad') res.statusCode = 500
  res.end(process.env.RELEASE + '\n')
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
docker build --label dkp.lab=c114a -q --build-arg RELEASE=good -t dkp-c114a:good app
docker build --label dkp.lab=c114a -q --build-arg RELEASE=bad -t dkp-c114a:bad app
cat > compose.yaml <<'YAML'
name: dkp-c114a

services:
  price:
    image: dkp-c114a:${TAG:-good}
    labels: [dkp.lab=c114a]
    ports: ["127.0.0.1:28114:3000"]
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1:3000"]
      interval: 1s
      timeout: 3s
      retries: 3

networks:
  default:
    labels: [dkp.lab=c114a]
YAML
cat > deploy.sh <<'TXT'
#!/usr/bin/env bash
# bash deploy.sh <tag>. deployed.txt giữ tag tốt gần nhất / deployed.txt holds the last good tag
export TAG=$1
docker compose up -d
echo "$TAG" > deployed.txt
TXT
docker compose up -d --wait
echo good > deployed.txt

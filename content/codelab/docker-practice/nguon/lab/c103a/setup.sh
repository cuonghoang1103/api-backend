#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=node:22-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c103a)$(docker network ls -q --filter name=dkp-c103a)$(docker images -q --filter 'reference=dkp-c103a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c103a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c103a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Một ảnh chứa ba script / One image with three scripts
mkdir -p app
echo "require('http').createServer((req, res) => res.end('bill\n')).listen(3000, () => console.log('api listens on 3000'))" > app/api.js
echo "console.log('worker waits for jobs'); setInterval(() => {}, 1000)" > app/worker.js
echo "console.log('table bills is ready')" > app/migrate.js
cat > app/Dockerfile <<'DOCKER'
FROM node:22-alpine
WORKDIR /app
COPY *.js ./
USER node
CMD ["node", "api.js"]
DOCKER
docker build --label dkp.lab=c103a -q -t dkp-c103a:one app
# 3. Bản nháp: cả ba dịch vụ đều đang chạy lệnh mặc định / The draft: all three services run the default command
cat > compose.yaml <<'YAML'
name: dkp-c103a

services:
  migrate:
    image: dkp-c103a:one
    labels: [dkp.lab=c103a]
  api:
    image: dkp-c103a:one
    labels: [dkp.lab=c103a]
  worker:
    image: dkp-c103a:one
    labels: [dkp.lab=c103a]

networks:
  default:
    labels: [dkp.lab=c103a]
YAML

#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=node:22-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c104a)$(docker images -q --filter 'reference=dkp-c104a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c104a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c104a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Trang nhỏ, build.js thay biến giống hệt cách Next.js làm / A tiny site, build.js replaces variables the way Next.js does
mkdir -p shop/public
echo "fetch(process.env.NEXT_PUBLIC_API_URL + '/teas')" > shop/page.js
echo '<svg xmlns="http://www.w3.org/2000/svg"/>' > shop/public/mark.svg
echo "require('http').createServer((req, res) => res.end('page')).listen(3000)" > shop/server.js
cat > shop/build.js <<'TXT'
// next build: tên biến NEXT_PUBLIC_ trong mã trình duyệt được thay bằng giá trị / names are replaced by values
const fs = require('fs')
const url = JSON.stringify(process.env.NEXT_PUBLIC_API_URL)
fs.mkdirSync('.next/static', { recursive: true })
fs.mkdirSync('.next/standalone', { recursive: true })
fs.writeFileSync('.next/static/page.js', fs.readFileSync('page.js', 'utf8').replaceAll('process.env.NEXT_PUBLIC_API_URL', url))
fs.copyFileSync('server.js', '.next/standalone/server.js')
TXT
cat > shop/Dockerfile <<'DOCKER'
FROM node:22-alpine AS build
WORKDIR /app
COPY . .
ARG NEXT_PUBLIC_API_URL
RUN node build.js

FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
USER node
CMD ["node", "server.js"]
DOCKER
docker build --label dkp.lab=c104a -q --build-arg NEXT_PUBLIC_API_URL=https://old.example -t dkp-c104a:old shop

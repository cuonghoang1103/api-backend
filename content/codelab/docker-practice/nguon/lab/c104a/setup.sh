#!/usr/bin/env bash
set -eu
for anh in node:22-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
for type in network volume; do
  [ -z "$(docker "$type" ls -q --filter name=dkp-c104a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c104a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c104a:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
cat > Dockerfile <<'END_FILE'
FROM node:22-alpine AS build
WORKDIR /app
ARG NEXT_PUBLIC_API_URL
COPY build.js ./
docker run --label dkp.lab=c104a --pull=never --memory 128m --cpus 0.5 --name dkp-c104a- node build.js
FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
USER node
CMD ["node","server.js"]
END_FILE
cat > build.js <<'END_FILE'
const fs=require('fs')
for(const d of ['.next/standalone','.next/static','public'])fs.mkdirSync(d,{recursive:true})
fs.writeFileSync('public/mark.svg','<svg/>')
fs.writeFileSync('.next/standalone/server.js','console.log(process.env.NEXT_PUBLIC_API_URL);require("./.next/static/page.js")')
fs.writeFileSync('.next/static/page.js','console.log('+JSON.stringify(process.env.NEXT_PUBLIC_API_URL)+')')
END_FILE
docker build --network=none --pull=false --label dkp.lab=c104a -t dkp-c104a:old --build-arg NEXT_PUBLIC_API_URL=https://old.example .

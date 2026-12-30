#!/usr/bin/env bash
set -eu
for anh in node:22-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
[ -z "$(docker ps -aq --filter name=dkp-c161a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c161a:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
[ -d src ] || mkdir src
echo '{"name":"clinic"}' > package.json
echo 'console.log("clinic:slots")' > src/index.js
cat > Dockerfile <<'END_FILE'
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json ./
FROM deps AS build
COPY src ./dist
FROM node:22-alpine AS runtime
WORKDIR /app
COPY --from=build --chown=node:node /app/dist ./dist
USER root
CMD ["node", "src/index.js"]
END_FILE

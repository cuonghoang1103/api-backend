#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in node:22-alpine postgres:17-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c131b)$(docker network ls -q --filter name=dkp-c131b)$(docker volume ls -q --filter name=dkp-c131b)$(docker images -q --filter 'reference=dkp-c131b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c131b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c131b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Dự án có sẵn cơ sở dữ liệu, nạp dữ liệu mẫu mất vài giây / A project with a database whose seed takes some seconds
mkdir -p app seed
cat > app/connect.js <<'TXT'
const s = require('net').connect(5432, 'db')
s.on('connect', () => { console.log('db:5432 open'); process.exit(0) })
s.on('error', e => { console.log(e.code); process.exit(1) })
TXT
cat > seed/01.sql <<'TXT'
CREATE TABLE shelf (book text);
INSERT INTO shelf VALUES ('Dune'), ('Emma');
SELECT pg_sleep(4);
TXT
cat > compose.yaml <<'YAML'
name: dkp-c131b

services:
  app:
    image: node:22-alpine
    labels: [dkp.lab=c131b]
    init: true
    volumes: ["./app:/workspaces/app:ro"]
    depends_on: [db]

  db:
    image: postgres:17-alpine
    labels: [dkp.lab=c131b]
    environment:
      POSTGRES_HOST_AUTH_METHOD: trust   # chỉ để tập / practice only
    volumes: ["./seed:/docker-entrypoint-initdb.d:ro"]
    tmpfs: [/var/lib/postgresql/data]

networks:
  default:
    labels: [dkp.lab=c131b]
YAML
# 3. Trình soạn thảo làm ba việc này khi mở dự án / What the editor does when it opens the project
cat > open.sh <<'TXT'
docker compose up -d || exit 1
echo "+ postCreateCommand: node connect.js"
docker compose exec -T -w /workspaces/app app node connect.js || { echo "postCreateCommand failed. Skipping any further commands."; exit 1; }
echo "+ npm ci, extensions, terminal: the room is ready"
TXT
bash open.sh || true

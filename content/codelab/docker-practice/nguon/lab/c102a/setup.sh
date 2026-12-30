#!/usr/bin/env bash
set -eu
for anh in postgres:17-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
for type in network volume; do
  [ -z "$(docker "$type" ls -q --filter name=dkp-c102a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c102a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c102a:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
cat > init.sql <<'END_FILE'
CREATE TABLE shelf(id integer);
END_FILE
cat > compose.yaml <<'END_FILE'
name: dkp-c102a
services:
  db:
    image: postgres:17-alpine
    labels: {dkp.lab: c102a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    environment:
      POSTGRES_PASSWORD: demo
      POSTGRES_DB: stock
      PGDATA: /tmp/main
    volumes: ["data:/var/lib/postgresql/data", "./init.sql:/docker-entrypoint-initdb.d/01.sql:ro"]
    healthcheck:
      test: ["CMD", "pg_isready", "-d", "stock", "-U", "postgres"]
      interval: 1s
      timeout: 2s
      retries: 15
    networks: [back]
networks:
  back:
    name: dkp-c102a-back
    labels: {dkp.lab: c102a}
    internal: true
volumes:
  data:
    name: dkp-c102a-data
    labels: {dkp.lab: c102a}
END_FILE
docker compose --project-name dkp-c102a up -d --pull never --no-build --wait
for i in {1..15}; do
  if docker compose --project-name dkp-c102a exec -T db pg_isready -h 127.0.0.1 -U postgres -d stock; then exit 0; fi
  sleep 1
done
exit 1

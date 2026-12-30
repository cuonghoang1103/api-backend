#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=postgres:17-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c102a)$(docker volume ls -q --filter name=dkp-c102a)$(docker network ls -q --filter name=dkp-c102a)" ]; then
  echo "Đã có thứ mang tên dkp-c102a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c102a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Kho Postgres có volume, nhưng PGDATA lại trỏ ra ngoài volume đó
#    A Postgres store with a volume, but PGDATA points outside that volume
echo 'CREATE TABLE shelf (id integer);' > init.sql
cat > compose.yaml <<'YAML'
name: dkp-c102a

services:
  db:
    image: postgres:17-alpine
    labels: [dkp.lab=c102a]
    environment:
      POSTGRES_HOST_AUTH_METHOD: trust   # chỉ để tập, máy thật phải có mật khẩu / practice only
      POSTGRES_DB: stock
      PGDATA: /pgdata
    volumes:
      - data:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/01.sql:ro
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "postgres", "-d", "stock"]
      interval: 1s
      timeout: 3s
      retries: 30

volumes:
  data:
    labels: [dkp.lab=c102a]

networks:
  default:
    labels: [dkp.lab=c102a]
YAML
docker compose up -d --wait

#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in postgres:17-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c133a)$(docker network ls -q --filter name=dkp-c133a)$(docker volume ls -q --filter name=dkp-c133a)$(docker images -q --filter 'reference=dkp-c133a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c133a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c133a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Cơ sở dữ liệu để thử, và một bài thử đang đỏ / A test database, and a test that is red
mkdir -p seed
cat > seed/01.sql <<'TXT'
CREATE TABLE booking (
  court  int  NOT NULL,
  starts text NOT NULL
);
INSERT INTO booking VALUES (1, '18:00');
TXT
cat > compose.yaml <<'YAML'
name: dkp-c133a

services:
  db:
    image: postgres:17-alpine
    labels: [dkp.lab=c133a]
    environment:
      POSTGRES_HOST_AUTH_METHOD: trust   # chỉ để tập / practice only
      POSTGRES_DB: courts
    volumes:
      - ./seed:/docker-entrypoint-initdb.d:ro
      - data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "postgres", "-d", "courts"]
      interval: 1s
      timeout: 2s
      retries: 60

volumes:
  data:
    labels: [dkp.lab=c133a]

networks:
  default:
    labels: [dkp.lab=c133a]
YAML
cat > test.sh <<'TXT'
# bash test.sh   bật cơ sở dữ liệu, thử đặt trùng sân, rồi tắt / start, try a double booking, stop
docker compose up -d --wait >/dev/null 2>&1 || { echo "database did not start"; exit 2; }
out=$(docker compose exec -T db psql -h 127.0.0.1 -U postgres -d courts -v VERBOSITY=verbose \
  -c "INSERT INTO booking VALUES (1, '18:00')" 2>&1)
docker compose down >/dev/null 2>&1
case $out in
  *23505*) echo "ok    a second booking of court 1 at 18:00 is refused" ;;
  *) echo "FAIL  a second booking of court 1 at 18:00 went through"; exit 1 ;;
esac
TXT
bash test.sh || true

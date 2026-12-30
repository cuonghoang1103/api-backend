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
if [ -n "$(docker ps -aq --filter name=dkp-c133b)$(docker network ls -q --filter name=dkp-c133b)$(docker volume ls -q --filter name=dkp-c133b)$(docker images -q --filter 'reference=dkp-c133b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c133b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c133b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Hai bộ thử của một rạp phim và một script chạy chúng / Two test suites of a cinema and a script that runs them
cat > seats.sql <<'TXT'
CREATE TABLE seat (hall int, no int, UNIQUE (hall, no));
INSERT INTO seat VALUES (1, 7), (1, 8);
SELECT count(*) AS seats FROM seat;
TXT
cat > broken.sql <<'TXT'
CREATE TABLE seat (hall int, no int, UNIQUE (hall, no));
INSERT INTO seat VALUES (1, 7), (1, 7);
TXT
cat > suite.sh <<'TXT'
# bash suite.sh <name> <file.sql>   một bộ thử, một Postgres riêng / one suite, its own Postgres
set -eu
db=dkp-c133b-db
docker run -d --name "$db" --label dkp.lab=c133b --tmpfs /var/lib/postgresql/data:size=96m \
  -e POSTGRES_HOST_AUTH_METHOD=trust -p 127.0.0.1:28135:5432 postgres:17-alpine >/dev/null
until docker exec "$db" pg_isready -q -h 127.0.0.1 -U postgres; do sleep 0.5; done
echo "$1 uses $(docker port "$db" 5432)"
docker exec -i "$db" psql -h 127.0.0.1 -U postgres -v ON_ERROR_STOP=1 < "$2"
docker rm -f -v "$db" >/dev/null
TXT

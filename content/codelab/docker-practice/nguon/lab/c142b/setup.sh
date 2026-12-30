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
if [ -n "$(docker ps -aq --filter name=dkp-c142b)$(docker network ls -q --filter name=dkp-c142b)$(docker volume ls -q --filter name=dkp-c142b)$(docker images -q --filter 'reference=dkp-c142b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c142b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c142b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Cửa hàng hoa, bản sao lưu lúc nửa đêm, rồi một buổi sáng lỡ tay / A flower shop, a backup at midnight, and a slip in the morning
docker run -d --name dkp-c142b-db --label dkp.lab=c142b -e POSTGRES_HOST_AUTH_METHOD=trust -e POSTGRES_DB=flowers --tmpfs /var/lib/postgresql/data:size=96m postgres:17-alpine >/dev/null
until docker exec dkp-c142b-db pg_isready -q -h 127.0.0.1 -U postgres -d flowers; do sleep 0.5; done
cat > start.sql <<'TXT'
CREATE TABLE prices (flower text PRIMARY KEY, thousand int NOT NULL);
INSERT INTO prices VALUES ('rose', 25), ('lotus', 15), ('tulip', 40);
CREATE TABLE orders (id int PRIMARY KEY, flower text NOT NULL);
INSERT INTO orders VALUES (1, 'rose'), (2, 'tulip');
TXT
docker exec -i dkp-c142b-db psql -q -h 127.0.0.1 -U postgres -d flowers < start.sql
docker exec dkp-c142b-db pg_dump -U postgres -d flowers -Fc > night.dump
docker exec dkp-c142b-db psql -q -U postgres -d flowers -c "INSERT INTO orders VALUES (3, 'lotus')" -c 'DROP TABLE prices'

#!/usr/bin/env bash
set -eu
for anh in postgres:17-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
[ -z "$(docker ps -aq --filter name=dkp-c164a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
docker run --pull=never --label dkp.lab=c164a --name dkp-c164a-db --network=none -d --memory 256m --tmpfs /var/lib/postgresql/data:size=96m -e POSTGRES_PASSWORD=demo -e POSTGRES_DB=clinic postgres:17-alpine
for i in {1..20}; do
  if docker exec dkp-c164a-db pg_isready -h 127.0.0.1 -U postgres -d clinic; then break; fi
  sleep 1
done
docker exec dkp-c164a-db pg_isready -h 127.0.0.1 -U postgres -d clinic
docker exec dkp-c164a-db psql -U postgres -d clinic -c "CREATE TABLE bookings(id int primary key, slot text); INSERT INTO bookings VALUES (1,'08:00'),(3,'09:00')"

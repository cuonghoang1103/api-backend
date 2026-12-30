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
if [ -n "$(docker ps -aq --filter name=dkp-c164a)$(docker network ls -q --filter name=dkp-c164a)$(docker volume ls -q --filter name=dkp-c164a)$(docker images -q --filter 'reference=dkp-c164a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c164a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c164a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Cơ sở dữ liệu của thư viện, và bản sao lưu tối qua / The database of the library, and last night's backup
docker run -d --name dkp-c164a-db --label dkp.lab=c164a -e POSTGRES_HOST_AUTH_METHOD=trust -e POSTGRES_DB=library --tmpfs /var/lib/postgresql/data:size=120m postgres:17-alpine >/dev/null
for i in $(seq 1 30); do sleep 1; docker exec dkp-c164a-db pg_isready -q -h 127.0.0.1 && break; done
docker exec -i dkp-c164a-db psql -q -v ON_ERROR_STOP=1 -U postgres library <<'TXT'
create table loans (id serial primary key, book text, taken_at timestamptz);
insert into loans (book, taken_at) values
  ('Dune', '2026-10-01 14:10+07'), ('Emma', '2026-10-02 06:30+07'), ('Kim', '2026-10-02 09:00+07');
TXT
mkdir -p backup
cat > backup.sh <<'TXT'
# Mỗi đêm chạy một lần / Runs once every night
docker exec dkp-c164a-db pg_dump -U postgres -Fc library > backup/latest.dump
echo "backup done"
TXT
bash backup.sh

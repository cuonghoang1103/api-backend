#!/usr/bin/env bash
set -eu
cat > backup.sh <<'TXT'
# Mỗi đêm chạy một lần / Runs once every night
set -eu
new=backup/new.dump
trap 'rm -f "$new"' EXIT
docker exec dkp-c164a-db pg_dump -U postgres -Fc library > "$new"
docker exec -i dkp-c164a-db pg_restore --list < "$new" > /dev/null
mv "$new" backup/latest.dump
echo "backup done"
TXT
bash backup.sh

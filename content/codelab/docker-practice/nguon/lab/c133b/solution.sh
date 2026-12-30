#!/usr/bin/env bash
set -eu
cat > suite.sh <<'TXT'
# bash suite.sh <name> <file.sql>   một bộ thử, một Postgres riêng / one suite, its own Postgres
set -eu
db=dkp-c133b-$1
trap 'docker rm -f -v "$db" >/dev/null' EXIT
docker run -d --name "$db" --label dkp.lab=c133b --tmpfs /var/lib/postgresql/data:size=96m \
  -e POSTGRES_HOST_AUTH_METHOD=trust -p 127.0.0.1::5432 postgres:17-alpine >/dev/null
until docker exec "$db" pg_isready -q -h 127.0.0.1 -U postgres; do sleep 0.5; done
echo "$1 uses $(docker port "$db" 5432)"
docker exec -i "$db" psql -h 127.0.0.1 -U postgres -v ON_ERROR_STOP=1 < "$2"
TXT
bash suite.sh a seats.sql

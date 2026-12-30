#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir try && cd try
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
      PGDATA: /var/lib/postgresql/data/main
    volumes:
      - data:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/01.sql:ro
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "postgres", "-d", "stock"]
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
} >&2
khoi ready
chay "docker compose logs --no-log-prefix db | grep -E 'listening on|running /docker|ready to accept' | sed 's/.*LOG:/LOG:/'"
{
echo 'INSERT INTO shelf VALUES (7);' > second.sql
cat > compose.yaml <<'YAML'
name: dkp-c102a

services:
  db:
    image: postgres:17-alpine
    labels: [dkp.lab=c102a]
    environment:
      POSTGRES_HOST_AUTH_METHOD: trust   # chỉ để tập, máy thật phải có mật khẩu / practice only
      POSTGRES_DB: stock
      PGDATA: /var/lib/postgresql/data/main
    volumes:
      - data:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/01.sql:ro
      - ./second.sql:/docker-entrypoint-initdb.d/02.sql:ro
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "postgres", "-d", "stock"]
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
} >&2
khoi again
chay 'docker compose exec db ls /docker-entrypoint-initdb.d'
chay "docker compose logs --no-log-prefix db | grep -E 'Skipping|running /docker'"
chay "docker compose exec db psql -U postgres -d stock -Atc 'SELECT count(*) FROM shelf'"
im 'docker compose down -v -t 1'
cd ..
hoc

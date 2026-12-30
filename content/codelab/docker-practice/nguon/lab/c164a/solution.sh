#!/usr/bin/env bash
set -eu
docker exec dkp-c164a-db pg_dump -U postgres -Fc clinic > clinic.dump
docker run --pull=never --label dkp.lab=c164a --name dkp-c164a-proof --network=none -d --memory 256m --tmpfs /var/lib/postgresql/data:size=96m -e POSTGRES_PASSWORD=demo -e POSTGRES_DB=clinic postgres:17-alpine
for i in {1..20}; do
  if docker exec dkp-c164a-proof pg_isready -h 127.0.0.1 -U postgres -d clinic; then break; fi
  sleep 1
done
docker exec dkp-c164a-proof pg_isready -h 127.0.0.1 -U postgres -d clinic
docker exec -i dkp-c164a-proof pg_restore -U postgres -d clinic < clinic.dump

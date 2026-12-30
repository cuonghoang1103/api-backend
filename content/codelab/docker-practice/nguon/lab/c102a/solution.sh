#!/usr/bin/env bash
set -eu
sed 's|/tmp/main|/var/lib/postgresql/data/main|;s|"pg_isready",|"pg_isready", "-h", "127.0.0.1",|' compose.yaml > edited
cat edited > compose.yaml
docker compose --project-name dkp-c102a up -d --pull never --no-build --wait
docker compose --project-name dkp-c102a exec -T db psql -U postgres -d stock -Atc 'INSERT INTO shelf VALUES (42)'
docker compose --project-name dkp-c102a up -d --pull never --no-build --force-recreate --wait

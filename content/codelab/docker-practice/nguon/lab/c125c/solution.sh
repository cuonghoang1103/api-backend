#!/usr/bin/env bash
set -eu
docker compose --project-name dkp-c125c ps -a
docker inspect dkp-c125c-ledger-1 -f '{{.State.ExitCode}} {{json .Mounts}}'
docker logs dkp-c125c-ledger-1
docker compose --project-name dkp-c125c run --rm --no-deps --name dkp-c125c-restore restore < handover.txt
awk '/^  ledger:/{in_ledger=1} in_ledger && /^    networks:/{print "    volumes: [\"data:/book\"]"} {print}' compose.yaml > edited
cat edited > compose.yaml
cat > gate.sh <<'END_FILE'
set -eu
docker compose --project-name dkp-c125c exec -T ledger cat /book/day | cmp - handover.txt
END_FILE
docker compose --project-name dkp-c125c up -d --pull never --no-build ledger
bash gate.sh
docker compose --project-name dkp-c125c up -d --pull never --no-build --force-recreate ledger
bash gate.sh

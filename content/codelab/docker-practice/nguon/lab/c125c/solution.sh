#!/usr/bin/env bash
set -eu
docker compose ps -a
docker compose logs ledger
docker inspect dkp-c125c-ledger-1 -f '{{range .Mounts}}{{.Type}} {{.Destination}}{{println}}{{end}}'
sed 's|data:/books|data:/book|' compose.yaml > compose.new && cat compose.new > compose.yaml
docker compose up -d
docker compose exec -T ledger sh -c 'cat > /book/day' < handover.txt
cat > gate.sh <<'TXT'
docker compose exec -T ledger cat /book/day | cmp - handover.txt
TXT
bash gate.sh
docker compose up -d --force-recreate
bash gate.sh
echo 'The volume was mounted at /books, the app writes to /book. gate.sh compares the book after a new container.' > incident.txt

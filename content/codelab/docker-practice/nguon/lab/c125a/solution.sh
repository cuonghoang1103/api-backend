#!/usr/bin/env bash
set -eu
docker compose ps -a
curl -s http://127.0.0.1:28125/health
cat release.txt
docker inspect dkp-c125a-api-1 -f '{{.Config.Image}}'
docker compose logs --tail 3 api
sed 's|dkp-c125a:v1|dkp-c125a:v2|' compose.yaml > compose.new && cat compose.new > compose.yaml
docker compose up -d api
docker compose exec -T nginx nginx -s reload
sleep 2
cat > gate.sh <<'TXT'
# bash gate.sh <url>
set -eu
[ "$(curl -fsS "$1/health")" = v2 ]
[ "$(curl -s -o /dev/null -w '%{http_code}' "$1/report")" = 401 ]
TXT
bash gate.sh http://127.0.0.1:28125
echo 'compose.yaml still named v1, so /report did not exist. gate.sh now checks the release and /report.' > incident.txt

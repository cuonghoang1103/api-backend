#!/usr/bin/env bash
set -eu
docker compose --project-name dkp-c125a ps -a
docker inspect dkp-c125a-api-1 -f '{{.State.ExitCode}} {{.State.OOMKilled}} {{.Config.Image}}'
docker logs dkp-c125a-api-1 --tail 5
docker compose --project-name dkp-c125a exec -T nginx wget -qO- http://api:3000/health
cat > gate.sh <<'END_FILE'
set -eu
base=http://127.0.0.1:28125
[ "$(curl -fsS "$base/health")" = v2 ]
[ "$(curl -sS -o /dev/null -w '%{http_code}' "$base/report")" = 401 ]
END_FILE
if bash gate.sh; then exit 1; fi
sed 's|dkp-c125a:v1|dkp-c125a:v2|g' compose.yaml > edited
cat edited > compose.yaml
docker compose --project-name dkp-c125a up -d --pull never --no-build api
docker compose --project-name dkp-c125a exec -T nginx nginx -t
docker compose --project-name dkp-c125a exec -T nginx nginx -s reload
for i in {1..20}; do
  if bash gate.sh 2>/dev/null; then break; fi
  sleep 1
done
cat > incident.txt <<'END_FILE'
Bản v1 thiếu /report. Kiểm v2 và mã 401 trước khi chốt.
v1 lacked /report. Require v2 and 401 before approval.
END_FILE

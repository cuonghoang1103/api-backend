#!/usr/bin/env bash
set -eu
docker compose --project-name dkp-c125b ps -a
docker inspect dkp-c125b-api-1 -f '{{.State.ExitCode}} {{.State.OOMKilled}} {{.Config.Image}}'
docker logs dkp-c125b-api-1 --tail 5
docker compose --project-name dkp-c125b exec -T api wget -qO- http://127.0.0.1:3000/api/story
sed 's|3000/;|3000;|g' conf/site.conf > edited
cat edited > conf/site.conf
cat > gate.sh <<'END_FILE'
set -eu
base=http://127.0.0.1:28126
[ "$(curl -fsS "$base/")" = home ]
[ "$(curl -fsS "$base/api/story")" = story ]
END_FILE
docker compose --project-name dkp-c125b exec -T nginx nginx -t
docker compose --project-name dkp-c125b exec -T nginx nginx -s reload
for i in {1..20}; do
  if bash gate.sh 2>/dev/null; then break; fi
  sleep 1
done

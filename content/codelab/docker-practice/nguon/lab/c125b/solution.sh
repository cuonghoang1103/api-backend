#!/usr/bin/env bash
set -eu
docker compose ps -a
docker compose exec -T api wget -qO- http://127.0.0.1:3000/api/story
docker compose logs --tail 5 api
docker compose logs --tail 5 nginx
sed 's|location = /api/|location /api/|' conf/site.conf > site.new && cat site.new > conf/site.conf
docker compose exec -T nginx nginx -t
docker compose exec -T nginx nginx -s reload
sleep 1
cat > gate.sh <<'TXT'
# bash gate.sh <url>
set -eu
curl -fsS "$1/" | grep -q 'Welcome to nginx'
curl -fsS "$1/api/story" | grep -q river
TXT
bash gate.sh http://127.0.0.1:28126
echo 'location = /api/ matched only that exact path, so nginx looked for a file. gate.sh now asks for a story.' > incident.txt

#!/usr/bin/env bash
set -eu
cat > deploy.sh <<'TXT'
# bash deploy.sh <tag>
set -u
new=$1 old=$(sed -n 's/^TAG=//p' .env)
# Trên máy chủ thật, dòng này là: TAG=$new docker compose pull -q
# On a real server this line is: TAG=$new docker compose pull -q
docker image inspect "dkp-c163a:$new" >/dev/null 2>&1 || { echo "there is no image $new, nothing changed"; exit 1; }
start() { echo "TAG=$1" > .env; docker compose up -d --wait && bash smoke.sh; }
if start "$new"; then echo "now running $new"; exit 0; fi
docker compose logs --no-log-prefix --tail 5 api
echo "$new failed, going back to $old"
start "$old"
exit 1
TXT
bash deploy.sh v2
bash deploy.sh v3 || true

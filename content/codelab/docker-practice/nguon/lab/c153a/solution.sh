#!/usr/bin/env bash
set -eu
cat > roll.sh <<'TXT'
# bash roll.sh <bản phát hành / release>
set -eu
echo "$1" > release/current
for w in web1 web2; do
  docker compose restart "$w"
  ok=
  for i in 1 2 3 4 5 6 7 8 9 10; do
    sleep 1
    if [ "$(docker compose exec -T "$w" wget -qO- -T 1 http://127.0.0.1:8000/ 2>/dev/null)" = "release $1" ]; then ok=yes; break; fi
  done
  [ -n "$ok" ] || { echo "$w does not come up with release $1, stopping here"; exit 1; }
done
TXT
bash watch.sh 2

#!/usr/bin/env bash
set -eu
docker exec dkp-c85b-app curl -sS -m 3 http://dkp-c85b-api:8090 || true
docker exec dkp-c85b-api curl -sS -m 3 http://127.0.0.1:8090
docker exec dkp-c85b-api netstat -lnt
cat > api.conf <<'CONF'
server {
  listen 8090;
  location / {
    return 200 "ready\n";
  }
}
CONF
docker restart -t 1 dkp-c85b-api
sleep 1
docker exec dkp-c85b-app curl -sS -m 3 http://dkp-c85b-api:8090
curl -sS -m 3 http://127.0.0.1:28252

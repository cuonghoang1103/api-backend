#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker exec dkp-c85b-web netstat -lnt | grep ':8080 ' > before.txt
docker exec dkp-c85b-call getent hosts dkp-c85b-web
docker exec dkp-c85b-call nc -w 2 dkp-c85b-web 8080 </dev/null || true
docker rm -f dkp-c85b-web
docker run --label dkp.lab=c85b --name dkp-c85b-web -d --network dkp-c85b-net alpine:3.20 sh -c 'echo green > index.html; httpd -f -p 0.0.0.0:8080'
for attempt in 1 2 3 4 5; do
  if docker exec dkp-c85b-call wget -qO- -T 2 http://dkp-c85b-web:8080/ > page.txt; then break; fi
  sleep 1
done

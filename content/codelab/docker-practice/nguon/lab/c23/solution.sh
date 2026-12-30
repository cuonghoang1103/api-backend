#!/usr/bin/env bash
set -eu
docker exec dkp-c23-web sh -c 'echo "Maintenance at 22:00" > /usr/share/nginx/html/index.html'
docker exec dkp-c23-web cat /usr/share/nginx/html/index.html
curl -s http://127.0.0.1:28231/

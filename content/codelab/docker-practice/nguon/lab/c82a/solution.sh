#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker run --label dkp.lab=c82a --name dkp-c82a-web -d -p 127.0.0.1:28204:80 -v "$PWD/site:/usr/share/nginx/html:ro" nginx:1.27-alpine
docker port dkp-c82a-web 80
curl --retry 4 --retry-connrefused -fsS http://127.0.0.1:28204/

#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir menu
echo "<h1>Menu</h1>" > menu/index.html
printf 'FROM nginx:1.27-alpine\nCOPY index.html /usr/share/nginx/html/\n' > menu/Dockerfile
docker build -q -t dkp-c45b:menu menu
} >&2
khoi doc
chay 'cat menu/Dockerfile'
chay "docker image inspect nginx:1.27-alpine --format '{{json .Config.Entrypoint}} {{json .Config.Cmd}}'"
chay "docker image inspect dkp-c45b:menu --format '{{json .Config.Entrypoint}} {{json .Config.Cmd}}'"
im 'docker image rm dkp-c45b:menu'
im 'bash setup.sh; docker build -q -t dkp-c45b:ok shop; docker run -d --name dkp-c45b-thu dkp-c45b:ok; sleep 2'
khoi truoc
chay "docker exec dkp-c45b-thu curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1/orders"
im 'bash cleanup.sh --yes'
hoc

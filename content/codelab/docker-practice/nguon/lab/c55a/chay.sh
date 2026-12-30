#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir -p menu
echo "pho" > menu/menu.txt
cat > menu/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY $SRC /menu/
CMD ["cat", "/menu/menu.txt"]
DOCKER
} >&2
khoi doc
chay 'docker build --check menu; echo "exit $?"'
im 'bash setup.sh; docker build -q -t dkp-c55a:ok tag'
khoi truoc
chay 'docker build --check tag 2>&1 | grep WARNING'
chay 'docker run --rm dkp-c55a:ok ls /card'
im 'bash cleanup.sh --yes'
hoc

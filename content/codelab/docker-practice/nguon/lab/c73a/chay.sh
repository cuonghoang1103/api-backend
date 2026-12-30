#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir conf
echo old > rule.txt
} >&2
khoi doc
chay 'ls -A conf | wc -l'
chay 'docker run --rm --name dkp-c73a-web -v "$PWD/conf:/etc/nginx:ro" nginx:1.27-alpine ls /etc/nginx | wc -l'
chay 'docker run --rm --name dkp-c73a-web nginx:1.27-alpine ls /etc/nginx | wc -l'
khoi doan
im 'docker run -d --name dkp-c73a-one -v "$PWD/rule.txt:/rule.txt:ro" alpine:3.20 sleep 1d'
chay 'echo new > next.txt && mv next.txt rule.txt'
chay 'docker exec dkp-c73a-one cat /rule.txt'
chay 'docker restart -t 1 dkp-c73a-one'
chay 'docker exec dkp-c73a-one cat /rule.txt'
im 'docker rm -f dkp-c73a-one'
hoc

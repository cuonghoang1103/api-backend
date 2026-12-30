#!/usr/bin/env bash
DON="dkp-c32a-old"
DON_ANH="dkp-c32a-web:latest dkp-c32a-web:v1 dkp-c32a-web:v2"
source "$(dirname "$0")/../_chay.sh"
im 'docker tag alpine:3.20 dkp-c32a-web:v1; docker tag alpine:3.20 dkp-c32a-web:latest'
im 'docker run -d --name dkp-c32a-old dkp-c32a-web:latest sleep 1d'
sleep 2
khoi doc
im 'docker tag nginx:1.27-alpine dkp-c32a-web:v2; docker tag nginx:1.27-alpine dkp-c32a-web:latest'
chay 'docker images --filter reference=dkp-c32a-web'
chay "docker container inspect dkp-c32a-old --format '{{.Image}}'"
khoi lai
chay "docker container inspect dkp-c32a-old --format '{{.Image}}'"
chay 'docker tag dkp-c32a-web:v2 dkp-c32a-web:latest'
chay 'docker restart -t 1 dkp-c32a-old'
chay "docker container inspect dkp-c32a-old --format '{{.Image}}'"
hoc

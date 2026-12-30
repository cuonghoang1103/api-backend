#!/usr/bin/env bash
DON_ANH="dkp-c31a-app:1.4 dkp-c31a-app:stable dkp-c31a-app:2.0"
source "$(dirname "$0")/../_chay.sh"
im 'docker tag alpine:3.20 dkp-c31a-app:1.4; docker tag alpine:3.20 dkp-c31a-app:stable; docker tag nginx:1.27-alpine dkp-c31a-app:2.0'
khoi doc
chay "docker images --filter reference=dkp-c31a-app"
im 'docker image rm dkp-c31a-app:1.4; docker image rm dkp-c31a-app:stable; docker image rm dkp-c31a-app:2.0'
hoc

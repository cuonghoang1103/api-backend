#!/usr/bin/env bash
DON_ANH="dkp-c32b:v1 dkp-c32b:v2 dkp-c32b:latest"
source "$(dirname "$0")/../_chay.sh"
im 'docker tag alpine:3.20 dkp-c32b:v1; docker tag nginx:1.27-alpine dkp-c32b:v2; docker tag nginx:1.27-alpine dkp-c32b:latest'
khoi doc
chay 'docker images --filter reference=dkp-c32b'
chay 'docker tag dkp-c32b:v1 dkp-c32b:latest'
chay 'docker images --filter reference=dkp-c32b'

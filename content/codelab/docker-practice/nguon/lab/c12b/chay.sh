#!/usr/bin/env bash
DON="dkp-c12b-binh dkp-c12b-an dkp-c12b-1 dkp-c12b-2 dkp-c12b-3"
source "$(dirname "$0")/../_chay.sh"
im 'docker run -d --name dkp-c12b-binh alpine:3.20 sleep 1d; docker run -d --name dkp-c12b-an alpine:3.20 sleep 1d'
im "docker exec dkp-c12b-binh sh -c 'echo 3 > /tmp/retry.conf'"
sleep 2
khoi doc
chay 'docker ps --filter name=dkp-c12b'
chay 'docker exec dkp-c12b-binh cat /tmp/retry.conf'
chay 'docker exec dkp-c12b-an cat /tmp/retry.conf'
chay 'docker diff dkp-c12b-binh'
chay 'docker diff dkp-c12b-an'
im 'docker rm -f dkp-c12b-binh dkp-c12b-an'
im 'for i in 1 2 3; do docker run -d --name dkp-c12b-$i node:22-alpine sleep 1d; done'
sleep 2
khoi dia
chay 'docker ps --size --filter name=dkp-c12b'

#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
docker volume create --label dkp.lab=c75b dkp-c75b-night
docker run -d --name dkp-c75b-shop -v dkp-c75b-night:/data alpine:3.20 sleep 1d
docker exec dkp-c75b-shop sh -c 'echo order > /data/orders.csv'
} >&2
khoi loi
chay 'docker exec dkp-c75b-shop cat /data/order.csv | gzip > night.gz; echo "exit=$?"'
chay 'gzip -dc night.gz | wc -c'
khoi pipefail
chay 'set -o pipefail; docker exec dkp-c75b-shop cat /data/order.csv | gzip > night.gz; echo "exit=$?"'
set +o pipefail
im 'docker rm -f dkp-c75b-shop'
im 'docker volume rm dkp-c75b-night'
hoc

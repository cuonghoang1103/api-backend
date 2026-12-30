#!/usr/bin/env bash
set -eu
docker logs dkp-c13-backup
docker run -d --name dkp-c13-fixed --label dkp.lab=c13 alpine:3.20 sh -c 'cp /data/orders.csv /tmp/ && echo finished'
docker wait dkp-c13-fixed
docker logs dkp-c13-fixed

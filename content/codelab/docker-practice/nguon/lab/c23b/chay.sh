#!/usr/bin/env bash
DON="dkp-c23b-report"
source "$(dirname "$0")/../_chay.sh"
im 'docker run -d --name dkp-c23b-report --user 1001 alpine:3.20 sleep 1d'
sleep 1
khoi doc
chay 'docker exec dkp-c23b-report id'
chay 'docker exec dkp-c23b-report touch /var/log/report.txt'
chay 'docker exec dkp-c23b-report touch /tmp/report.txt'
chay 'docker exec dkp-c23b-report ls -ld /var/log /tmp'

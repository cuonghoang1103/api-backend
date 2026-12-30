#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
docker network create --label dkp.lab=c81b dkp-c81b-trial
docker run --label dkp.lab=c81b --name dkp-c81b-stay -d --network dkp-c81b-trial alpine:3.20 sleep 1d
khoi loi
chay 'docker network rm dkp-c81b-trial'
chay 'docker network inspect dkp-c81b-trial -f '\''{{range .Containers}}{{.Name}}{{end}}'\'''
im 'docker rm -f dkp-c81b-stay'
im 'docker network rm dkp-c81b-trial'
hoc

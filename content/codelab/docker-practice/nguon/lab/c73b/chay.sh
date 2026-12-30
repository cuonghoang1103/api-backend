#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir reports
docker run -d --name dkp-c73b-app -v "$PWD/reports:/reports:ro" alpine:3.20 sleep 1d
} >&2
khoi loi
chay 'docker exec dkp-c73b-app id -u'
chay 'docker exec dkp-c73b-app touch /reports/day.csv'
chay "docker inspect dkp-c73b-app -f '{{range .Mounts}}{{.Type}} {{.Destination}} RW={{.RW}}{{end}}'"
im 'docker rm -f dkp-c73b-app'
hoc

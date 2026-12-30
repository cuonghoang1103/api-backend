#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
docker network create --label dkp.lab=c81b dkp-c81b-spring
docker run -d --name dkp-c81b-old --network dkp-c81b-spring alpine:3.20 sleep 1d
} >&2
khoi loi
chay 'docker network rm dkp-c81b-spring'
chay "docker network inspect dkp-c81b-spring -f '{{range .Containers}}{{.Name}}{{end}}'"
chay "docker ps --filter name=dkp-c81b-old --format '{{.Names}} · {{.Image}} · {{.Status}}'"
im 'docker rm -f dkp-c81b-old'
im 'docker network rm dkp-c81b-spring'
hoc

#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh; sleep 2'
khoi dung
chay 'docker exec dkp-c161b-api ps -o pid,user,args | grep -v ps'
chay 'docker exec dkp-c161b-api sh -c "echo // changed >> index.js; tail -1 index.js"'
chay "docker inspect dkp-c161b-api -f '{{if .Config.Healthcheck}}checked{{else}}no health check{{end}}'"
im 'bash cleanup.sh --yes'
hoc

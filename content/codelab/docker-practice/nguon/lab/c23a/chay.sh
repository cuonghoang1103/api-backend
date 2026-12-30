#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
hoc
khoi doc
chay 'docker exec dkp-c23a-batch bash -c "ls /app"'
chay 'docker exec dkp-c23a-batch sh -c "ls /app"'
khoi cwd
chay "docker exec dkp-c23a-batch sh -c 'cd /tmp && pwd'"
chay 'docker exec dkp-c23a-batch pwd'

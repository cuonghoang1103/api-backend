#!/usr/bin/env bash
set -eu
cat alert.txt
docker container inspect dkp-c15-mail dkp-c15-sync --format '{{.State.Pid}} {{.Name}}'
echo dkp-c15-sync > answer.txt

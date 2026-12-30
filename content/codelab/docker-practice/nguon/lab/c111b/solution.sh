#!/usr/bin/env bash
set -eu
docker update --restart unless-stopped dkp-c111b-meter
docker inspect dkp-c111b-meter -f '{{.HostConfig.RestartPolicy.Name}} {{.State.StartedAt}}'
cat before.txt

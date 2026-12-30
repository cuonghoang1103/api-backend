#!/usr/bin/env bash
set -eu
docker inspect dkp-c122a-old -f '{{.State.Status}} {{.State.ExitCode}}'
head -1 send.sh | od -c
tr -d '\r' < send.sh > edited
cat edited > send.sh
chmod +x send.sh
bash retry.sh

#!/usr/bin/env bash
set -eu
docker inspect dkp-c122b-old -f '{{.State.Status}} {{.State.ExitCode}}'
docker logs dkp-c122b-old
sed 's|/empty:|/rates.txt:|g' retry.sh > edited
cat edited > retry.sh
bash retry.sh

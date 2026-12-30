#!/usr/bin/env bash
set -eu
bash run.sh
docker inspect dkp-c112a-leak -f '{{.State.ExitCode}} {{.State.OOMKilled}}'

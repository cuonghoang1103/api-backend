#!/usr/bin/env bash
set -eu
docker inspect dkp-c121b-camera -f '{{.State.Status}} {{.State.ExitCode}} {{.State.OOMKilled}}'
cat action.txt
docker logs dkp-c121b-camera
echo SIGTERM > signal.txt

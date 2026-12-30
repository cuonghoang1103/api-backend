#!/usr/bin/env bash
set -eu
docker ps -a --filter name=dkp-c121b
docker inspect dkp-c121b-camera -f 'ExitCode={{.State.ExitCode}} OOMKilled={{.State.OOMKilled}}' | tee evidence.txt
cat shift.txt
echo SIGTERM > signal.txt
docker start dkp-c121b-camera

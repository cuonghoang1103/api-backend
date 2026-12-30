#!/usr/bin/env bash
set -eu
docker exec dkp-c12-base sh -c 'echo hello > /motd.txt'
docker commit dkp-c12-base dkp-c12:motd
docker image inspect alpine:3.20 --format '{{len .RootFS.Layers}}'
docker image inspect dkp-c12:motd --format '{{len .RootFS.Layers}}'

#!/usr/bin/env bash
set -eu
docker container inspect dkp-c35-old --format '{{.Name}} {{.State.Status}}'
docker rm dkp-c35-old
docker ps -a --size --filter name=dkp-c35

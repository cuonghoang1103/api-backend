#!/usr/bin/env bash
set -eu
docker image inspect dkp-c34:base --format '{{.Os}}/{{.Architecture}}' > platform.txt
cat platform.txt

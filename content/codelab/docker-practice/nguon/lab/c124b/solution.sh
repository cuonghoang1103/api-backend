#!/usr/bin/env bash
set -eu
echo '!rates.csv' >> .dockerignore
bash build.sh
docker run --label dkp.lab=c124b --pull=never --memory 128m --cpus 0.5 --name dkp-c124b-list --rm dkp-c124b:final ls /input

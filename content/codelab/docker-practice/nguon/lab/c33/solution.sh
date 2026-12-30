#!/usr/bin/env bash
set -eu
docker save -o web.tar dkp-c33:v1
docker image rm dkp-c33:v1
docker load -i web.tar > load.txt
cat load.txt

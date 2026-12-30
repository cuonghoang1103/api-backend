#!/usr/bin/env bash
set -eu
dang_chay=$(docker container inspect dkp-c32-api --format '{{.Image}}')
echo "$dang_chay"
docker image inspect dkp-c32:latest --format '{{.Id}}'
docker tag "$dang_chay" dkp-c32:release

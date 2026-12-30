#!/usr/bin/env bash
set -eu
docker tag dkp-c31:v1 dkp-c31.example:5000/shop/api:rc2
docker image inspect dkp-c31:v1 --format '{{.Id}}'
docker image inspect dkp-c31.example:5000/shop/api:rc2 --format '{{.Id}}'

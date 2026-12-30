#!/usr/bin/env bash
set -eu
docker tag dkp-c32a:v1 dkp-c32a:latest
docker rm -f dkp-c32a-app
docker run -d --name dkp-c32a-app --label dkp.lab=c32a dkp-c32a:latest sleep 1d
docker container inspect dkp-c32a-app --format '{{.Image}}'

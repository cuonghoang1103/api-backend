#!/usr/bin/env bash
set -eu
docker volume ls --filter label=dkp.lab=c115a
docker volume inspect dkp-c115a-archive
docker volume inspect dkp-c115a-scratch
docker volume rm dkp-c115a-scratch
docker volume inspect dkp-c115a-archive

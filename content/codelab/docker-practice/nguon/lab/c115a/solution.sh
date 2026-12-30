#!/usr/bin/env bash
set -eu
docker volume ls --filter label=dkp.lab=c115a --format '{{.Name}}  team={{.Label "team"}}'
docker run --rm --name dkp-c115a-look --label dkp.lab=c115a -v dkp-c115a-one:/one:ro -v dkp-c115a-two:/two:ro alpine:3.20 ls -l /one /two
docker volume rm dkp-c115a-two
docker volume ls --filter label=dkp.lab=c115a

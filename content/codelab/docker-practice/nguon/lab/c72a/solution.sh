#!/usr/bin/env bash
set -eu
docker volume create --label dkp.lab=c72a --label team=books dkp-c72a-receipts
docker volume inspect dkp-c72a-receipts
docker volume ls --filter label=dkp.lab=c72a --filter label=team=books --format '{{.Name}} {{.Driver}}' > books.txt
cat books.txt

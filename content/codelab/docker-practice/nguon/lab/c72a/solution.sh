#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker volume create --driver local --label dkp.lab=c72a --label team=books dkp-c72a-books
docker volume ls --filter label=dkp.lab=c72a --filter label=team=books --filter driver=local --format '{{.Name}} {{.Driver}}' > shelf.txt
cat shelf.txt

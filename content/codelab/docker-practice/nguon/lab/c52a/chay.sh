#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir -p guide
printf 'b 2\na 1\n' > guide/prices.txt; echo "first draft" > guide/readme.txt
printf 'FROM alpine:3.20\nCOPY . /src\nRUN sleep 3 && sort /src/prices.txt > /sorted.txt\n' > guide/Dockerfile
docker build -q -t dkp-c52a:guide guide
} >&2
khoi doc
chay 'cat guide/Dockerfile'
chay "echo 'second draft $RANDOM' > guide/readme.txt"
chay "docker build --progress=plain -t dkp-c52a:guide guide 2>&1 | grep -E '^#[0-9]+ (\[[0-9]|CACHED|DONE)'"
im 'docker image rm dkp-c52a:guide'
hoc

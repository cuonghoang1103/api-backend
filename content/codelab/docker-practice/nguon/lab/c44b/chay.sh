#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir region
printf 'FROM alpine:3.20\nARG REGION\nRUN echo "deploy to: $REGION" > /target.txt\nCMD ["cat", "/target.txt"]\n' > region/Dockerfile
} >&2
khoi loi
chay 'cat region/Dockerfile'
chay 'docker build -q --build-arg REGOIN=east -t dkp-c44b:region region'
chay 'docker run --rm dkp-c44b:region'
im 'docker image rm dkp-c44b:region'
im 'bash setup.sh'
khoi truoc
chay "docker history dkp-c44b:old --no-trunc --format '{{.CreatedBy}}' | head -3"
im 'bash cleanup.sh --yes'
khoi thieu
im 'bash setup.sh; bash solution.sh'
chay 'docker build --no-cache -t dkp-c44b:ok gate 2>&1 | tail -1'
im 'bash cleanup.sh --yes'
hoc

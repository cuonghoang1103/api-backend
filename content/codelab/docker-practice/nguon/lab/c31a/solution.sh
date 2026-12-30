#!/usr/bin/env bash
set -eu
docker run --rm --pull=never --name dkp-c31a-try dkp-c31a echo ok || true
docker tag dkp-c31a:v1 dkp-c31a:latest
docker run --rm --pull=never --name dkp-c31a-try dkp-c31a echo ok

#!/usr/bin/env bash
set -eu
docker run -d --init --name dkp-c15a-fast --label dkp.lab=c15a alpine:3.20 sleep 1d
time docker stop dkp-c15a-slow
time docker stop dkp-c15a-fast

#!/usr/bin/env bash
set -eu
ls -ln out
docker run --rm --name dkp-c73b-fix --label dkp.lab=c73b -v "$PWD/out:/out" alpine:3.20 chown -R "$(id -u):$(id -g)" /out
docker run -d --name dkp-c73b-job --label dkp.lab=c73b -u "$(id -u):$(id -g)" -v "$PWD/out:/out" alpine:3.20 sleep 1d
docker exec dkp-c73b-job sh -c 'echo July > /out/july.txt'
echo checked >> out/june.txt
ls -ln out

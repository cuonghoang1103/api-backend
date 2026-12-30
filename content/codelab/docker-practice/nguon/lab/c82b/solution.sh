#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker run --label dkp.lab=c82b --name dkp-c82b-game -d -p 127.0.0.1:28205:7000/tcp -p 127.0.0.1:28205:7000/udp alpine:3.20 sleep 1d
docker port dkp-c82b-game > ports.txt
cat ports.txt

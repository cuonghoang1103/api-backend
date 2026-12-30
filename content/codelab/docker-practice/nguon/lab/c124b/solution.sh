#!/usr/bin/env bash
set -eu
tail -5 failed.txt
cat rates/.dockerignore
echo '!rates.csv' >> rates/.dockerignore
docker build --label dkp.lab=c124b -q -t dkp-c124b:final rates
docker run --rm --name dkp-c124b-look --label dkp.lab=c124b dkp-c124b:final ls /input

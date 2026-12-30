#!/usr/bin/env bash
set -eu
printf '*\n!public\n' > site/.dockerignore
docker build --label dkp.lab=c41b -t dkp-c41b:ok site
docker run --rm dkp-c41b:ok

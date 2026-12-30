#!/usr/bin/env bash
set -eu
docker build --label dkp.lab=c51a -t dkp-c51a:new book
docker run --rm dkp-c51a:new
docker build --label dkp.lab=c51a --no-cache-filter=stamp -t dkp-c51a:new book
docker run --rm dkp-c51a:new

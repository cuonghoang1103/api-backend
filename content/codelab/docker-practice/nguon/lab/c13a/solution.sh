#!/usr/bin/env bash
set -eu
docker unpause dkp-c13a-api
docker start dkp-c13a-worker
docker ps --filter name=dkp-c13a

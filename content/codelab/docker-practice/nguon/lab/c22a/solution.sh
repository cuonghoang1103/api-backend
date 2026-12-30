#!/usr/bin/env bash
set -eu
docker logs --tail 3 dkp-c22a-import > tail.txt 2>&1
cat tail.txt

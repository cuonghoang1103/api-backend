#!/usr/bin/env bash
set -eu
docker start -a dkp-c11a-report
docker logs dkp-c11a-report > report.txt
cat report.txt

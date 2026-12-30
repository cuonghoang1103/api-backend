#!/usr/bin/env bash
set -eu
docker stats --no-stream dkp-c22-api dkp-c22-worker dkp-c22-cron
echo dkp-c22-worker > heavy.txt

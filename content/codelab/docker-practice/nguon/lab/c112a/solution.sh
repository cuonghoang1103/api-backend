#!/usr/bin/env bash
set -eu
docker run --name dkp-c112a-old --label dkp.lab=c112a --memory 64m --memory-swap 64m -v "$PWD/report.js:/report.js:ro" node:22-alpine node /report.js || echo "exit code $?"
docker inspect dkp-c112a-old -f 'ExitCode={{.State.ExitCode}} OOMKilled={{.State.OOMKilled}}'
docker run --name dkp-c112a-new --label dkp.lab=c112a --memory 256m --memory-swap 256m -v "$PWD/report.js:/report.js:ro" node:22-alpine node /report.js

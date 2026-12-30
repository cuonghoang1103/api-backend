#!/usr/bin/env bash
set -eu
cat > api/.dockerignore <<'TXT'
node_modules
.git
.env*
!.env.example
TXT
docker build --label dkp.lab=c161a -t dkp-c161a:api api
docker run --rm --name dkp-c161a-try --label dkp.lab=c161a dkp-c161a:api

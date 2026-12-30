#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
hoc
im 'mkdir -p pool/vendor/bell && echo "module.exports = () => \"ding \"" > pool/vendor/bell/index.js'
im 'sed "1i const bell = require(\"bell\")" pool/src/server.js > moi && cat moi > pool/src/server.js'
khoi cu
chay 'ls pool/vendor'
chay 'docker build -q --label dkp.lab=c132a -t dkp-c132a:dev pool >/dev/null'
chay 'docker compose up -d'
im 'sleep 2'
chay 'docker compose exec -T api ls node_modules'
chay "docker compose logs --no-log-prefix api | grep -m1 Error:"

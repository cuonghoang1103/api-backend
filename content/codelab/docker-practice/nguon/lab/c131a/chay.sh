#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi loi
chay 'bash devup.sh'
im 'sed "s/alpine:3.20/node:22-alpine/" app/.devcontainer/devcontainer.json > moi && mv moi app/.devcontainer/devcontainer.json'
im 'bash devup.sh'
im 'docker exec -d dkp-c131a-dev node index.js; sleep 1'
khoi doc
chay 'grep forwardPorts app/.devcontainer/devcontainer.json'
chay 'docker exec dkp-c131a-dev wget -qO- http://127.0.0.1:3000'
chay "docker ps --filter name=dkp-c131a-dev --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'"
im 'bash cleanup.sh --yes'
hoc

#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
DON=dkp-c112a-sim
im "docker run -d --name dkp-c112a-sim --label dkp.lab=c112a --memory 64m node:22-alpine sleep 60"
khoi limit
chay "docker inspect dkp-c112a-sim -f 'Memory={{.HostConfig.Memory}} MemorySwap={{.HostConfig.MemorySwap}}'"
im 'docker rm -f dkp-c112a-sim'
hoc

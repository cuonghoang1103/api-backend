#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi truoc
chay 'docker compose -f compose.yaml -f prod.yaml config -q && echo valid'
chay 'bash look.sh | cut -d " " -f 1-3'
im 'bash cleanup.sh --yes'
khoi oom
im 'docker run --name dkp-c162b-worker --label dkp.lab=c162b --memory 100m --memory-swap 100m node:22-alpine node -e "const a = []; setInterval(() => a.push(Buffer.alloc(2e7, 1)), 100)"'
chay "docker inspect dkp-c162b-worker -f 'worker: exit code {{.State.ExitCode}}, OOMKilled {{.State.OOMKilled}}'"
chay "docker logs dkp-c162b-worker 2>&1 | wc -l"
im 'docker rm -f dkp-c162b-worker'
hoc

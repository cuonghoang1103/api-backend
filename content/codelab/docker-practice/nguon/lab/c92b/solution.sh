#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
sed '/^    mem_limit:/d; /^    cpus:/d; /^    image:/a\
    restart: unless-stopped\
    deploy:\
      resources:\
        limits: {memory: 128m, cpus: "0.5"}
' compose.yaml > next.yaml
mv next.yaml compose.yaml
docker compose -p dkp-c92b up -d --pull never --no-build
docker inspect dkp-c92b-batch-1 -f '{{.HostConfig.Memory}} {{.HostConfig.NanoCpus}}' > limits.txt

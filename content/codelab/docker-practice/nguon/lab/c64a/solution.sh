#!/usr/bin/env bash
set -eu
cat > batch/Dockerfile <<'DOCKER'
FROM alpine:3.20
USER 10001:10001
CMD ["grep", "-E", "^(Uid|CapEff|NoNewPrivs|Seccomp):", "/proc/self/status"]
DOCKER
docker build --label dkp.lab=c64a -t dkp-c64a:ok batch
docker run --name dkp-c64a-job --label dkp.lab=c64a --cap-drop=ALL --security-opt no-new-privileges dkp-c64a:ok

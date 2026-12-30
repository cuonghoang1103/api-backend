#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
COPY probe /probe
USER 10001:10001
CMD ["sh","/probe"]
EOF
docker build --progress=plain --label dkp.lab=c64a -t dkp-c64a:ok ctx
docker run --rm --pull=never --name dkp-c64a-run --label dkp.lab=c64a --cap-drop=ALL --security-opt no-new-privileges dkp-c64a:ok > status.txt
cat status.txt

#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
ENV SHIFT=early
CMD ["sh","-c","exec echo \"$SHIFT\""]
EOF
docker build --progress=plain --label dkp.lab=c43a -t dkp-c43a:ok ctx
docker run --rm --pull=never --name dkp-c43a-run --label dkp.lab=c43a -e SHIFT=late dkp-c43a:ok

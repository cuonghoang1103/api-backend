#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
RUN dd if=/dev/zero of=/temp bs=1024 count=256 && echo done > /receipt && rm /temp
CMD ["cat","/receipt"]
EOF
docker build --progress=plain --label dkp.lab=c63a -t dkp-c63a:ok ctx
docker run --rm --pull=never --name dkp-c63a-run --label dkp.lab=c63a dkp-c63a:ok

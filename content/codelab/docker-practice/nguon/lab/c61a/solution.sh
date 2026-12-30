#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20 AS prep
RUN echo ready > /label
FROM prep AS test
RUN false
FROM alpine:3.20
COPY --from=prep /label /label
CMD ["cat","/label"]
EOF
if docker build --progress=plain --label dkp.lab=c61a -t dkp-c61a:ok --target test ctx; then exit 1; fi
docker build --progress=plain --label dkp.lab=c61a -t dkp-c61a:ok ctx
docker run --rm --pull=never --name dkp-c61a-run --label dkp.lab=c61a dkp-c61a:ok

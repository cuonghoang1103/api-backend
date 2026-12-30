#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20 AS certs
FROM scratch
COPY tool /tool
COPY --from=certs /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt
EOF
docker build --progress=plain --label dkp.lab=c45a -t dkp-c45a:ok ctx
docker history dkp-c45a:ok

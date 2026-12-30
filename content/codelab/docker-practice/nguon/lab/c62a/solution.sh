#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20 AS tools
FROM scratch
COPY --from=tools /bin/busybox /tool
COPY --from=tools /lib/ld-musl-* /lib/
CMD ["/tool","echo","ready"]
EOF
docker build --progress=plain --label dkp.lab=c62a -t dkp-c62a:ok ctx
docker run --rm --pull=never --name dkp-c62a-run --label dkp.lab=c62a dkp-c62a:ok

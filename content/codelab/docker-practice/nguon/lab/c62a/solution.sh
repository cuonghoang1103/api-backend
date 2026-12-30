#!/usr/bin/env bash
set -eu
docker run --rm --name dkp-c62a-xem --label dkp.lab=c62a alpine:3.20 sh -c 'ldd /bin/busybox; ls /lib/ld-musl-*'
cat > mini/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS tools

FROM scratch
COPY --from=tools /bin/busybox /busybox
COPY --from=tools /lib/ld-musl-*.so.1 /lib/
CMD ["/busybox", "echo", "hello from an empty image"]
DOCKER
docker build --label dkp.lab=c62a -t dkp-c62a:ok mini
docker run --rm dkp-c62a:ok

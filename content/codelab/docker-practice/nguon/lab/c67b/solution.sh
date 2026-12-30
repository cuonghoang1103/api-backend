#!/usr/bin/env bash
set -eu
cat > checker/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS tools

FROM scratch
COPY --from=tools /bin/busybox /busybox
COPY --from=tools /lib/ld-musl-*.so.1 /lib/
LABEL component=busybox
USER 10001:10001
CMD ["/busybox", "id", "-u"]
DOCKER
docker build --label dkp.lab=c67b -t dkp-c67b:ok checker
docker run --rm --read-only --cap-drop=ALL --security-opt no-new-privileges dkp-c67b:ok
docker image inspect dkp-c67b:ok --format '{{.Id}} {{index .Config.Labels "component"}}' > inventory.txt
cat inventory.txt

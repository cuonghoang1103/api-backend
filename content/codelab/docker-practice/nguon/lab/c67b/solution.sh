#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20 AS tools
FROM scratch
COPY --from=tools /bin/busybox /tool
COPY --from=tools /lib/ld-musl-* /lib/
USER 10001:10001
LABEL component=busybox
CMD ["/tool","id","-u"]
EOF
docker build --progress=plain --label dkp.lab=c67b -t dkp-c67b:ok ctx
docker run --rm --pull=never --name dkp-c67b-run --label dkp.lab=c67b --read-only --cap-drop=ALL --security-opt no-new-privileges dkp-c67b:ok
docker run --rm --pull=never --name dkp-c67b-run --label dkp.lab=c67b dkp-c67b:ok /tool ls /lib
docker image inspect dkp-c67b:ok --format '{{.Id}} {{index .Config.Labels "component"}}' > inventory.txt

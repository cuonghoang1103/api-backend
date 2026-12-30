#!/usr/bin/env bash
set -eu
cat > counter/start.sh <<'TXT'
#!/bin/sh
set -eu
[ -s /desk/edition ] || { echo "/desk/edition is empty" >&2; exit 1; }
echo "ready" >&2
exec "$@"
TXT
cat > counter/Dockerfile <<'DOCKER'
FROM alpine:3.20
WORKDIR /desk
COPY --chmod=755 start.sh ./
ARG EDITION
RUN printf '%s' "$EDITION" > edition
ENV SHIFT=day
ENTRYPOINT ["/desk/start.sh"]
CMD ["sh", "-c", "echo \"edition $(cat edition)\"; echo \"shift $SHIFT\""]
DOCKER
docker build --label dkp.lab=c47b --build-arg EDITION=42 -t dkp-c47b:ok counter
docker run --rm dkp-c47b:ok
docker run --rm -e SHIFT=night dkp-c47b:ok
docker run --rm dkp-c47b:ok printf '<%s>' "job one"; echo

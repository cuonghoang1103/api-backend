#!/usr/bin/env bash
set -eu
cat > ctx/start <<'EOF'
#!/bin/sh
set -e
test -s edition
echo ready >&2
exec "$@"
EOF
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
WORKDIR /desk
ARG EDITION
RUN test -n "$EDITION" && echo "$EDITION" > edition
ENV SHIFT=day
COPY --chmod=755 start ./
ENTRYPOINT ["./start"]
CMD ["sh","-c","cat edition; echo \"$SHIFT\""]
EOF
docker build --progress=plain --label dkp.lab=c47b -t dkp-c47b:ok --build-arg EDITION=42 ctx
docker run --rm --pull=never --name dkp-c47b-run --label dkp.lab=c47b -e SHIFT=night dkp-c47b:ok
docker run --rm --pull=never --name dkp-c47b-run --label dkp.lab=c47b dkp-c47b:ok printf "<%s>" "job one"

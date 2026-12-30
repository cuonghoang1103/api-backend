#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
COPY names /names
RUN --mount=type=cache,id=dkp-c53a,target=/work sort /names > /result
CMD ["cat","/result"]
EOF
docker build --progress=plain --label dkp.lab=c53a -t dkp-c53a:ok ctx
docker run --rm --pull=never --name dkp-c53a-run --label dkp.lab=c53a dkp-c53a:ok

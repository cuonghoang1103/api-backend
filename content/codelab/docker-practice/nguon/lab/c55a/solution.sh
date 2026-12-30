#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
ARG SOURCE=card
RUN echo "$SOURCE"
COPY $SOURCE /card
CMD ["cat","/card"]
EOF
docker build --progress=plain --label dkp.lab=c55a -t dkp-c55a:ok --check ctx
docker build --progress=plain --label dkp.lab=c55a -t dkp-c55a:ok ctx
docker run --rm --pull=never --name dkp-c55a-run --label dkp.lab=c55a dkp-c55a:ok

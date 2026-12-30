#!/usr/bin/env bash
set -eu
cat > gate/Dockerfile <<'DOCKER'
FROM alpine:3.20
RUN --mount=type=secret,id=permit,required=true \
    test -s /run/secrets/permit && echo "approved" > /status.txt
CMD ["cat", "/status.txt"]
DOCKER
docker build --label dkp.lab=c44b --secret id=permit,src=permit.txt -t dkp-c44b:ok gate
docker run --rm dkp-c44b:ok
docker history dkp-c44b:ok --no-trunc

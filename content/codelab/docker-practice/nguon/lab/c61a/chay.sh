#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir shop
cat > shop/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS build
RUN echo "shop 1.0" > /app.txt

FROM build AS test
RUN echo "1 test failed" && exit 1

FROM alpine:3.20
COPY --from=build /app.txt /app.txt
DOCKER
} >&2
khoi doc
chay 'cat shop/Dockerfile'
chay "docker build --progress=plain -t dkp-c61a:shop shop 2>&1 | grep -E '^#[0-9]+ (\[[a-z]|DONE|ERROR)'; echo \"exit \${PIPESTATUS[0]}\""
im 'docker image rm dkp-c61a:shop'
hoc

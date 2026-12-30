#!/usr/bin/env bash
set -eu
cat > tariff/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS prep
COPY . /src
RUN sort /src/raw.txt > /tariff.txt

FROM prep AS test
RUN cmp /tariff.txt /src/expected.txt

FROM alpine:3.20
COPY --from=test --chown=10001:10001 /tariff.txt /tariff.txt
USER 10001:10001
CMD ["cat", "/tariff.txt"]
DOCKER
docker build --label dkp.lab=c67a --target test -t dkp-c67a:test tariff
docker build --label dkp.lab=c67a -t dkp-c67a:prod tariff
docker history dkp-c67a:prod
docker run --rm --read-only --cap-drop=ALL dkp-c67a:prod

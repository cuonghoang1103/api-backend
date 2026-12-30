#!/usr/bin/env bash
set -eu
cat > shop/Dockerfile <<'DOCKER'
# check=error=true
FROM alpine:3.20
COPY fetch.sh /fetch.sh
ARG PRICES_DATE
RUN --mount=type=secret,id=token sh /fetch.sh > /prices.txt
CMD ["cat", "/prices.txt"]
DOCKER
bash build.sh partner.txt 0902
docker run --rm --name dkp-c151b-try --label dkp.lab=c151b dkp-c151b:shop

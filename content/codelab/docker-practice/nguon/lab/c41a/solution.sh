#!/usr/bin/env bash
set -eu
cat > work/api/Dockerfile <<'DOCKER'
FROM alpine:3.20
WORKDIR /app
COPY api/report.sh ./
COPY shared/tax.txt ./
CMD ["sh", "report.sh"]
DOCKER
docker build --label dkp.lab=c41a -t dkp-c41a:ok -f work/api/Dockerfile work
docker run --rm dkp-c41a:ok

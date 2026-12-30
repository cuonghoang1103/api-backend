#!/usr/bin/env bash
set -eu
cat > race/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS prep
COPY numbers.txt /numbers.txt
RUN sort -n /numbers.txt > /out.txt

FROM prep AS test
COPY expected.txt /expected.txt
RUN cmp /out.txt /expected.txt

FROM alpine:3.20
COPY --from=test /out.txt /out.txt
CMD ["cat", "/out.txt"]
DOCKER
docker build --label dkp.lab=c61a -t dkp-c61a:ok race
docker run --rm dkp-c61a:ok

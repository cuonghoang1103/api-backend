#!/usr/bin/env bash
set -eu
cat > pair/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS left
RUN sleep 3 && echo "label A" > /left.txt

FROM alpine:3.20 AS right
RUN sleep 3 && echo "label B" > /right.txt

FROM alpine:3.20
COPY --from=left /left.txt /
COPY --from=right /right.txt /
CMD ["cat", "/left.txt", "/right.txt"]
DOCKER
time docker build --label dkp.lab=c55b --no-cache -t dkp-c55b:ok pair
docker run --rm dkp-c55b:ok

#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
RUN sleep 1 && echo left > /left
FROM alpine:3.20 AS right
RUN sleep 1 && echo right > /right
FROM alpine:3.20
COPY --from=0 /left /left
COPY --from=right /right /right
CMD ["cat","/left","/right"]
EOF
time docker build --progress=plain --label dkp.lab=c55b -t dkp-c55b:ok --no-cache ctx
docker run --rm --pull=never --name dkp-c55b-run --label dkp.lab=c55b dkp-c55b:ok

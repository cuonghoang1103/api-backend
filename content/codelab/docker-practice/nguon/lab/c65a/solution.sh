#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
COPY list /list
CMD ["awk","$2 == \"tiny\"","/list"]
EOF
docker build --progress=plain --label dkp.lab=c65a -t dkp-c65a:ok ctx
docker run --rm --pull=never --name dkp-c65a-run --label dkp.lab=c65a dkp-c65a:ok

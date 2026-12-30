#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
COPY prices /data/prices
RUN sort /data/prices > /sorted
COPY description /data/description
CMD ["cat","/sorted","/data/description"]
EOF
docker build --progress=plain --label dkp.lab=c57a -t dkp-c57a:ok --no-cache ctx > cold.log 2>&1
docker build --progress=plain --label dkp.lab=c57a -t dkp-c57a:ok ctx > warm.log 2>&1
printf '%s\n' 'winter' > ctx/description
docker build --progress=plain --label dkp.lab=c57a -t dkp-c57a:ok ctx > edit.log 2>&1
grep -E "RUN sort|CACHED|DONE" cold.log warm.log edit.log
docker run --rm --pull=never --name dkp-c57a-run --label dkp.lab=c57a dkp-c57a:ok
